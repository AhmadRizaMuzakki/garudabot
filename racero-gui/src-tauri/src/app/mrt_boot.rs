//! Uploader board MRT X (ATmega32 pabrik).
//!
//! Protokol mengikuti MRT-X v1.4 (`MRT-X.exe`, form `frm_Download`):
//! 1. Serial **38400** 8N1, RTS on, DTR off.
//! 2. User menekan reset; PC mengirim kunci 14-byte berulang sampai board
//!    menjawab `'C'` (XMODEM-CRC).
//! 3. Image dikirim lewat **XMODEM** paket 128-byte + CRC16 (poly 0x1021).
//!
//! Di Windows pengiriman dilakukan skrip PowerShell (`System.IO.Ports`, stack
//! yang sama dengan MRT-X.exe). Jalur native Rust dipakai sebagai cadangan.

use std::fs;
use std::io::{BufRead, BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::thread;
use std::time::{Duration, Instant};

use serde::Serialize;
use serialport::{ClearBuffer, DataBits, FlowControl, Parity, SerialPort, StopBits};
use tauri::{AppHandle, Emitter, Manager};

use crate::arduino_cli::CompileJobState;

/// Nama event Tauri untuk dialog Download bergaya MRT di frontend.
pub const EVENT_NAME: &str = "mrt-download";

/// Teks yang tampil di dialog Download (dipakai juga oleh `board.rs`).
pub const MSG_WAIT_RESET: &str = "Please press reset button...";
pub const MSG_DOWNLOADING: &str = "Downloading...";
pub const MSG_DONE: &str = "Please reset board to run program";

/// Pesan error bawaan bila skrip gagal tanpa menyebut alasan.
const DEFAULT_UPLOAD_ERROR: &str = "MRT-X upload gagal.";

/// Kunci unduh MRT-X v1.4 (`frm_Download.key`).
const MRTX_DOWNLOAD_KEY: [u8; 14] = [
    0x12, 0x0F, 0x02, 0x0F, 0x14, 0x09, 0x03, 0x13, 0x1F, 0x0D, 0x12, 0x14, 0x1F, 0x18,
];

/// Baud rate bootloader MRT-X.
const MRTX_BAUD: u32 = 38_400;

/// Batas tunggu 'C' dari board, dalam putaran 100 ms (~45 detik).
const SYNC_MAX_ROUNDS: u32 = 450;

/// Byte kontrol XMODEM.
const SOH: u8 = 0x01;
const EOT: u8 = 0x04;
const ACK: u8 = 0x06;
const CAN: u8 = 0x18;
const XMODEM_BLOCK: usize = 128;

#[derive(Serialize, Clone)]
pub struct MrtDownloadEvent {
    /// `wait_reset` | `downloading` | `fallback` | `done` | `error`
    pub stage: &'static str,
    pub progress: u32,
    pub total: u32,
    pub message: String,
}

pub fn emit_stage(app: &AppHandle, stage: &'static str, progress: u32, total: u32, message: &str) {
    let _ = app.emit(
        EVENT_NAME,
        MrtDownloadEvent {
            stage,
            progress,
            total,
            message: message.to_string(),
        },
    );
}

/// Kirim satu baris ke log kompilasi di UI.
fn log(app: &AppHandle, text: &str) {
    let _ = app.emit("compiler-log", format!("{}\n", text));
}

/// Hasil percobaan upload lewat bootloader MRT.
pub enum MrtOutcome {
    /// Program masuk ke board.
    Flashed,
    /// Board tidak mengirim 'C' dalam batas waktu (reset tidak ditekan, COM salah, dsb.).
    NoBootloader,
}

/// Error upload MRT. `Cancelled` dipisah agar UI tidak menampilkan dialog error.
#[derive(Debug)]
pub enum MrtError {
    Cancelled,
    Hex(String),
    Comm(String),
}

impl std::fmt::Display for MrtError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            MrtError::Cancelled => write!(f, "Upload dibatalkan."),
            MrtError::Hex(m) => write!(f, "HEX error: {}", m),
            MrtError::Comm(m) => write!(f, "{}", m),
        }
    }
}

// ---------------------------------------------------------------------------
// Parsing HEX
// ---------------------------------------------------------------------------

/// Ratakan Intel HEX menjadi byte array dari alamat 0 (cadangan bila format MRT-X gagal).
pub fn parse_intel_hex(text: &str) -> Result<Vec<u8>, String> {
    let mut image: Vec<u8> = Vec::new();
    let mut upper: u32 = 0;

    for (line_no, raw) in text.lines().enumerate() {
        let line = raw.trim();
        if line.is_empty() {
            continue;
        }
        if !line.starts_with(':') {
            return Err(format!("baris {} tidak diawali ':'", line_no + 1));
        }
        let hex = &line[1..];
        if hex.len() < 10 || hex.len() % 2 != 0 {
            return Err(format!("baris {} terlalu pendek", line_no + 1));
        }
        let bytes: Result<Vec<u8>, _> = (0..hex.len())
            .step_by(2)
            .map(|i| u8::from_str_radix(&hex[i..i + 2], 16))
            .collect();
        let bytes = bytes.map_err(|_| format!("baris {} bukan heksadesimal", line_no + 1))?;

        let len = bytes[0] as usize;
        if bytes.len() != len + 5 {
            return Err(format!("panjang record baris {} salah", line_no + 1));
        }
        let sum: u8 = bytes.iter().fold(0u8, |acc, b| acc.wrapping_add(*b));
        if sum != 0 {
            return Err(format!("checksum baris {} salah", line_no + 1));
        }

        let addr = ((bytes[1] as u32) << 8) | bytes[2] as u32;
        let kind = bytes[3];
        let data = &bytes[4..4 + len];
        match kind {
            0x00 => {
                let start = (upper + addr) as usize;
                let end = start + len;
                if end > image.len() {
                    image.resize(end, 0);
                }
                image[start..end].copy_from_slice(data);
            }
            0x01 => break,
            0x02 => {
                if len != 2 {
                    return Err("record segment address rusak".to_string());
                }
                upper = (((data[0] as u32) << 8) | data[1] as u32) << 4;
            }
            0x04 => {
                if len != 2 {
                    return Err("record linear address rusak".to_string());
                }
                upper = (((data[0] as u32) << 8) | data[1] as u32) << 16;
            }
            0x03 | 0x05 => {}
            other => return Err(format!("tipe record 0x{:02X} tidak didukung", other)),
        }
    }

    if image.is_empty() {
        return Err("HEX kosong".to_string());
    }
    Ok(image)
}

/// HEX ala MRT-X.exe: gabungkan payload data tiap record, abaikan alamat.
fn parse_mrtx_hex_concat(text: &str) -> Result<Vec<u8>, String> {
    let mut hex = String::new();
    for (line_no, raw) in text.lines().enumerate() {
        let line = raw.trim();
        if line.is_empty() {
            continue;
        }
        if !line.starts_with(':') {
            return Err(format!("baris {} tidak diawali ':'", line_no + 1));
        }
        // Record end-of-file (`:00000001FF`).
        if line.len() >= 9 && &line[1..9] == "00000001" {
            break;
        }
        if line.len() < 11 {
            continue;
        }
        // Buang ":LLAAAATT" di depan dan checksum di belakang.
        hex.push_str(&line[9..line.len() - 2]);
    }
    if hex.is_empty() || hex.len() % 2 != 0 {
        return Err("HEX MRT-X kosong/invalid".into());
    }
    (0..hex.len())
        .step_by(2)
        .map(|i| {
            u8::from_str_radix(&hex[i..i + 2], 16)
                .map_err(|_| format!("HEX tidak valid di offset {}", i))
        })
        .collect()
}

// ---------------------------------------------------------------------------
// Serial port & XMODEM (jalur native)
// ---------------------------------------------------------------------------

fn open_port(port: &str, baud: u32) -> Result<Box<dyn SerialPort>, String> {
    let name = port.trim_start_matches(r"\\.\").to_string();
    // Samakan dengan .NET SerialPort: DTR off, RTS on setelah open.
    let mut sp = serialport::new(&name, baud)
        .data_bits(DataBits::Eight)
        .parity(Parity::None)
        .stop_bits(StopBits::One)
        .flow_control(FlowControl::None)
        .dtr_on_open(false)
        .timeout(Duration::from_millis(500))
        .open()
        .map_err(|e| format!("Port {} tidak bisa dibuka: {}", name, e))?;
    let _ = sp.write_request_to_send(true);
    let _ = sp.write_data_terminal_ready(false);
    Ok(sp)
}

/// CRC16 XMODEM (poly 0x1021) — sama dengan `frm_Download.calcrc`.
fn xmodem_crc(data: &[u8]) -> u16 {
    let mut crc: u16 = 0;
    for &b in data {
        crc ^= u16::from(b) << 8;
        for _ in 0..8 {
            crc = if crc & 0x8000 != 0 {
                (crc << 1) ^ 0x1021
            } else {
                crc << 1
            };
        }
    }
    crc
}

/// Baca semua byte yang tersedia tanpa menunggu.
fn read_available(port: &mut Box<dyn SerialPort>) -> Vec<u8> {
    let n = port.bytes_to_read().unwrap_or(0) as usize;
    if n == 0 {
        return Vec::new();
    }
    let mut buf = vec![0u8; n];
    match port.read(&mut buf) {
        Ok(read) => {
            buf.truncate(read);
            buf
        }
        Err(_) => Vec::new(),
    }
}

/// Kumpulkan balasan sampai `min_len` byte terpenuhi (dan RX diam 30 ms) atau timeout.
fn read_reply(port: &mut Box<dyn SerialPort>, min_len: usize, timeout: Duration) -> Vec<u8> {
    let start = Instant::now();
    let mut out: Vec<u8> = Vec::new();
    let mut last_rx = Instant::now();
    loop {
        let chunk = read_available(port);
        if !chunk.is_empty() {
            out.extend_from_slice(&chunk);
            last_rx = Instant::now();
        }
        if out.len() >= min_len && last_rx.elapsed() >= Duration::from_millis(30) {
            break;
        }
        if start.elapsed() >= timeout {
            break;
        }
        thread::sleep(Duration::from_millis(10));
    }
    out
}

fn send(port: &mut Box<dyn SerialPort>, bytes: &[u8]) -> Result<(), MrtError> {
    port.write_all(bytes)
        .and_then(|_| port.flush())
        .map_err(|e| MrtError::Comm(format!("Gagal kirim ke board: {}", e)))
}

fn check_cancel(job: &CompileJobState) -> Result<(), MrtError> {
    if job.is_cancelled() {
        Err(MrtError::Cancelled)
    } else {
        Ok(())
    }
}

/// Sinkronisasi MRT-X, sama dengan `frm_Download`:
/// RX kosong -> kirim kunci lalu tunggu 100 ms; ada data -> baca 1 byte, `'C'` = siap.
fn sync_mrtx_xmodem(
    port: &mut Box<dyn SerialPort>,
    job: &CompileJobState,
) -> Result<bool, MrtError> {
    for _ in 0..SYNC_MAX_ROUNDS {
        check_cancel(job)?;
        if port.bytes_to_read().unwrap_or(0) == 0 {
            send(port, &MRTX_DOWNLOAD_KEY)?;
            thread::sleep(Duration::from_millis(100));
            continue;
        }
        let mut one = [0u8; 1];
        match port.read(&mut one) {
            Ok(1) if one[0] == b'C' => return Ok(true),
            Ok(_) => {}
            Err(_) => thread::sleep(Duration::from_millis(10)),
        }
    }
    Ok(false)
}

/// Susun satu paket XMODEM-CRC: SOH | blok | ~blok | 128 data | CRC hi | CRC lo.
fn build_xmodem_packet(block_no: u8, data: &[u8]) -> Vec<u8> {
    let crc = xmodem_crc(data);
    let mut packet = Vec::with_capacity(3 + data.len() + 2);
    packet.push(SOH);
    packet.push(block_no);
    packet.push(!block_no);
    packet.extend_from_slice(data);
    packet.push((crc >> 8) as u8);
    packet.push((crc & 0xFF) as u8);
    packet
}

/// Kirim image via XMODEM-CRC 128-byte. Blok terakhir dilengkapi nol.
fn xmodem_send(
    app: &AppHandle,
    port: &mut Box<dyn SerialPort>,
    job: &CompileJobState,
    image: &[u8],
) -> Result<(), MrtError> {
    let total = ((image.len() + XMODEM_BLOCK - 1) / XMODEM_BLOCK).max(1) as u32;
    emit_stage(app, "downloading", 0, total, MSG_DOWNLOADING);

    for (idx, chunk) in image.chunks(XMODEM_BLOCK).enumerate() {
        check_cancel(job)?;
        // Nomor blok mulai dari 1 dan berputar di 255 -> 0.
        let block_no = (idx as u8).wrapping_add(1);

        let mut data = vec![0u8; XMODEM_BLOCK];
        data[..chunk.len()].copy_from_slice(chunk);
        let packet = build_xmodem_packet(block_no, &data);

        let mut acked = false;
        for _ in 0..10 {
            send(port, &packet)?;
            let reply = read_reply(port, 1, Duration::from_millis(1500));
            match reply.first().copied() {
                Some(ACK) => {
                    acked = true;
                    break;
                }
                Some(CAN) => {
                    return Err(MrtError::Comm(
                        "Board membatalkan XMODEM (CAN). Coba reset lagi.".into(),
                    ));
                }
                // NAK atau balasan lain: kirim ulang paket yang sama.
                _ => {}
            }
        }
        if !acked {
            return Err(MrtError::Comm(format!(
                "XMODEM blok {} tidak di-ACK.",
                block_no
            )));
        }
        emit_stage(app, "downloading", idx as u32 + 1, total, MSG_DOWNLOADING);
    }

    // Akhiri transfer dengan EOT.
    for _ in 0..10 {
        send(port, &[EOT])?;
        let reply = read_reply(port, 1, Duration::from_millis(1500));
        if reply.first() == Some(&ACK) {
            return Ok(());
        }
    }
    Err(MrtError::Comm(
        "XMODEM selesai tetapi EOT tidak di-ACK.".into(),
    ))
}

// ---------------------------------------------------------------------------
// Jalur Windows: skrip PowerShell (System.IO.Ports)
// ---------------------------------------------------------------------------

/// Lokasi skrip uploader: folder proyek (dev) atau resource aplikasi (rilis).
fn resolve_mrtx_script(app: &AppHandle) -> Option<PathBuf> {
    let mut candidates =
        vec![PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("scripts/mrtx_xmodem_upload.ps1")];
    if let Ok(res) = app.path().resource_dir() {
        candidates.push(res.join("scripts/mrtx_xmodem_upload.ps1"));
    }
    candidates.into_iter().find(|p| p.is_file())
}

/// Wajib Windows PowerShell 5.1 (.NET Framework + System.IO.Ports).
/// `powershell` di PATH bisa jadi pwsh 7 yang tidak punya assembly itu.
#[cfg(target_os = "windows")]
fn windows_powershell() -> PathBuf {
    std::env::var_os("SystemRoot")
        .map(|root| {
            PathBuf::from(root)
                .join("System32")
                .join("WindowsPowerShell")
                .join("v1.0")
                .join("powershell.exe")
        })
        .filter(|p| p.is_file())
        .unwrap_or_else(|| PathBuf::from("powershell.exe"))
}

/// Terjemahkan satu baris output skrip (`STAGE` / `PROGRESS` / `ERROR`) menjadi event UI.
#[cfg(target_os = "windows")]
fn handle_script_line(app: &AppHandle, line: &str, last_err: &mut String) {
    if let Some(stage) = line.strip_prefix("STAGE ") {
        match stage {
            "wait_reset" => emit_stage(app, "wait_reset", 0, 0, MSG_WAIT_RESET),
            "downloading" => emit_stage(app, "downloading", 0, 0, MSG_DOWNLOADING),
            "done" => emit_stage(app, "done", 1, 1, MSG_DONE),
            // Detail error datang lewat baris `ERROR`.
            "error" => {}
            other => log(app, other),
        }
    } else if let Some(progress) = line.strip_prefix("PROGRESS ") {
        let mut parts = progress.split_whitespace();
        let current: u32 = parts.next().and_then(|s| s.parse().ok()).unwrap_or(0);
        let total: u32 = parts.next().and_then(|s| s.parse().ok()).unwrap_or(0);
        emit_stage(app, "downloading", current, total, MSG_DOWNLOADING);
    } else if let Some(msg) = line.strip_prefix("ERROR ") {
        *last_err = msg.to_string();
        log(app, msg);
    } else {
        log(app, line);
    }
}

/// Upload lewat skrip PowerShell. `Ok(None)` bila skrip tidak tersedia.
#[cfg(target_os = "windows")]
fn flash_via_dotnet_ports(
    app: &AppHandle,
    port_name: &str,
    hex_path: &Path,
    job: &CompileJobState,
) -> Result<Option<MrtOutcome>, MrtError> {
    let Some(script) = resolve_mrtx_script(app) else {
        return Ok(None);
    };
    emit_stage(app, "wait_reset", 0, 0, MSG_WAIT_RESET);
    log(app, &format!("MRT-X download via System.IO.Ports ({})...", port_name));

    let mut child = Command::new(windows_powershell())
        .args([
            "-NoProfile",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            script.to_str().unwrap_or_default(),
            "-Port",
            port_name,
            "-HexPath",
            &hex_path.to_string_lossy(),
            "-TimeoutSec",
            "45",
        ])
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| MrtError::Comm(format!("Gagal jalankan uploader MRT-X: {}", e)))?;

    // stderr dibaca di thread terpisah agar pipa tidak penuh dan menahan skrip.
    let stderr_reader = child.stderr.take().map(|err| {
        thread::spawn(move || {
            BufReader::new(err)
                .lines()
                .map_while(Result::ok)
                .map(|l| l.trim().to_string())
                .filter(|l| !l.is_empty())
                .collect::<Vec<_>>()
                .join(" ")
        })
    });

    let mut last_err = String::from(DEFAULT_UPLOAD_ERROR);
    let mut cancelled = false;
    if let Some(out) = child.stdout.take() {
        for line in BufReader::new(out).lines().map_while(Result::ok) {
            if job.is_cancelled() {
                cancelled = true;
                let _ = child.kill();
                break;
            }
            let line = line.trim();
            if !line.is_empty() {
                handle_script_line(app, line, &mut last_err);
            }
        }
    }

    let status = child
        .wait()
        .map_err(|e| MrtError::Comm(format!("Uploader MRT-X crash: {}", e)))?;

    // Pesan stderr dipakai sebagai alasan gagal bila skrip tidak memberi `ERROR`.
    let stderr_text = stderr_reader
        .and_then(|handle| handle.join().ok())
        .unwrap_or_default();
    if !stderr_text.is_empty() {
        log(app, &stderr_text);
        if last_err == DEFAULT_UPLOAD_ERROR {
            last_err = stderr_text;
        }
    }

    if cancelled || job.is_cancelled() {
        return Err(MrtError::Cancelled);
    }
    match status.code() {
        Some(0) => Ok(Some(MrtOutcome::Flashed)),
        // Kode 2 = skrip tidak menerima 'C' dari board.
        Some(2) => Ok(Some(MrtOutcome::NoBootloader)),
        _ => Err(MrtError::Comm(last_err)),
    }
}

#[cfg(not(target_os = "windows"))]
fn flash_via_dotnet_ports(
    _app: &AppHandle,
    _port_name: &str,
    _hex_path: &Path,
    _job: &CompileJobState,
) -> Result<Option<MrtOutcome>, MrtError> {
    Ok(None)
}

// ---------------------------------------------------------------------------
// Titik masuk
// ---------------------------------------------------------------------------

fn flash_blocking(
    app: &AppHandle,
    port_name: &str,
    hex_path: &Path,
    image: &[u8],
) -> Result<MrtOutcome, MrtError> {
    let job = app.state::<CompileJobState>();

    // Windows: System.IO.Ports (sama stack dengan MRT-X.exe).
    if let Some(outcome) = flash_via_dotnet_ports(app, port_name, hex_path, &job)? {
        return Ok(outcome);
    }

    // Cadangan native: 38400 + kunci + XMODEM-CRC.
    let mut port = open_port(port_name, MRTX_BAUD).map_err(MrtError::Comm)?;
    thread::sleep(Duration::from_millis(100));

    emit_stage(app, "wait_reset", 0, 0, MSG_WAIT_RESET);
    if !sync_mrtx_xmodem(&mut port, &job)? {
        return Ok(MrtOutcome::NoBootloader);
    }

    emit_stage(app, "downloading", 0, 0, MSG_DOWNLOADING);
    xmodem_send(app, &mut port, &job, image)?;
    let _ = port.clear(ClearBuffer::All);
    emit_stage(app, "done", 1, 1, MSG_DONE);
    Ok(MrtOutcome::Flashed)
}

/// Upload `hex_path` ke board MRT X di `port`.
pub async fn flash_hex(app: &AppHandle, port: &str, hex_path: &Path) -> Result<MrtOutcome, MrtError> {
    let text = fs::read_to_string(hex_path)
        .map_err(|e| MrtError::Hex(format!("{}: {}", hex_path.display(), e)))?;
    // Image XMODEM = gabungan data record seperti MRT-X.exe (bukan flat per alamat).
    let image = parse_mrtx_hex_concat(&text)
        .or_else(|_| parse_intel_hex(&text))
        .map_err(MrtError::Hex)?;

    let app_handle = app.clone();
    let task_app = app.clone();
    let port = port.to_string();
    let hex_path = hex_path.to_path_buf();
    let result = tokio::task::spawn_blocking(move || flash_blocking(&task_app, &port, &hex_path, &image))
        .await
        .map_err(|e| MrtError::Comm(format!("Thread upload MRT gagal: {}", e)))?;

    // Pembatalan tidak menampilkan dialog error; kegagalan lain ya.
    if let Err(err) = &result {
        if !matches!(err, MrtError::Cancelled) {
            emit_stage(&app_handle, "error", 0, 0, &err.to_string());
        }
    }
    result
}

#[cfg(test)]
mod tests {
    use super::{build_xmodem_packet, parse_intel_hex, parse_mrtx_hex_concat, xmodem_crc};

    #[test]
    fn parse_simple_hex() {
        let hex = ":020000000C945E\n:0400040001020304EE\n:00000001FF\n";
        let img = parse_intel_hex(hex).unwrap();
        assert_eq!(img, vec![0x0C, 0x94, 0, 0, 1, 2, 3, 4]);
    }

    #[test]
    fn reject_bad_checksum() {
        assert!(parse_intel_hex(":020000000C945F\n:00000001FF\n").is_err());
    }

    #[test]
    fn mrtx_hex_concatenates_record_data() {
        let hex = ":020000000C945E\n:0400040001020304EE\n:00000001FF\n";
        assert_eq!(
            parse_mrtx_hex_concat(hex).unwrap(),
            vec![0x0C, 0x94, 1, 2, 3, 4]
        );
    }

    #[test]
    fn xmodem_crc_empty_is_zero() {
        assert_eq!(xmodem_crc(&[]), 0);
    }

    #[test]
    fn xmodem_packet_layout() {
        let packet = build_xmodem_packet(2, &[0u8; 128]);
        assert_eq!(packet.len(), 133);
        assert_eq!(&packet[..3], &[0x01, 2, 253]);
    }
}
