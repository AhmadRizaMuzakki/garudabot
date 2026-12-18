use std::fs;
use std::sync::Arc;

use firmata_rs::{Board, Firmata};
use serialport::{ClearBuffer, DataBits, Parity, StopBits, FlowControl};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_shell::ShellExt;

use crate::app::mrt_boot;
use crate::app::serial_monitor::{self, SerialMonitorState};
use crate::app::state::AppState;
use crate::arduino_cli;
use crate::ble::ota as ble_ota;

/// Jumlah percobaan avrdude untuk board Uno/Mrtxuno (tiap percobaan ~6 detik).
const AVRDUDE_UPLOAD_TRIES: u32 = 3;

/// Keluarga board ATmega32 (MRT 3 / MRT X / Huna Robo v2) — platform racero:avr.
pub(crate) fn is_avr32_family(fqbn: &str) -> bool {
    fqbn.starts_with("racero:avr:32")
}

/// Hanya bila FQBN eksplisit `bootloader=mrt` — coba protokol MRT (#/MRT) dulu.
/// Tanpa itu (seperti v1.0.1 / Huna urclock): langsung arduino-cli upload.
fn prefers_mrt_bootloader(fqbn: &str) -> bool {
    is_avr32_family(fqbn) && fqbn.contains("bootloader=mrt")
}

pub(crate) fn is_ipv4_address(value: &str) -> bool {
    let parts: Vec<&str> = value.split('.').collect();
    if parts.len() != 4 {
        return false;
    }
    parts.iter().all(|part| part.parse::<u8>().is_ok())
}

pub(crate) fn is_network_serial_port(port: &str) -> bool {
    port.starts_with("net:")
}

pub(crate) fn looks_like_ip_and_port(port: &str) -> bool {
    let Some((host, port_num)) = port.rsplit_once(':') else {
        return false;
    };
    is_ipv4_address(host) && port_num.parse::<u16>().is_ok()
}

pub(crate) fn normalize_upload_port(port: &str, fqbn: &str, ota_password: &str) -> (String, Vec<String>) {
    // ESP32 wireless OTA: IP saja + protocol network (bukan net:IP:8266 / ESP-01)
    if fqbn.contains("esp32")
        && (is_network_serial_port(port) || looks_like_ip_and_port(port) || is_ipv4_address(port))
    {
        let address = port.strip_prefix("net:").unwrap_or(port);
        let host = address.split(':').next().unwrap_or(address);
        return (
            host.to_string(),
            vec![
                "--protocol".to_string(),
                "network".to_string(),
                "--discovery-timeout".to_string(),
                "30s".to_string(),
                "--upload-field".to_string(),
                format!("password={}", ota_password),
            ],
        );
    }

    if is_network_serial_port(port) {
        return (port.to_string(), Vec::new());
    }

    if looks_like_ip_and_port(port) {
        return (format!("net:{}", port), Vec::new());
    }

    (port.to_string(), Vec::new())
}

pub(crate) async fn run_arduino_cli_with_logs(app: &AppHandle, args: Vec<String>) -> Result<i32, String> {
    arduino_cli::run_with_logs(app, args, arduino_cli::QuietPhase::Verbose).await
}

pub(crate) async fn run_arduino_cli_quiet(
    app: &AppHandle,
    args: Vec<String>,
    phase: arduino_cli::QuietPhase,
) -> Result<i32, String> {
    arduino_cli::run_with_logs(app, args, phase).await
}

pub(crate) async fn board_install_firmata(app: &AppHandle, port: &String, fqbn: &String) -> Result<String, String> {
    // Live Mode USB butuh Firmata (+ servo/display) di sketchbook terisolasi.
    arduino_cli::ensure_live_mode_libraries(app).await?;

    let firmware_code = include_str!("../firmware/StandardFirmata.ino");

    let sketch_dir = std::env::temp_dir().join("StandardFirmata");
    std::fs::create_dir_all(&sketch_dir).map_err(|e| e.to_string())?;

    let sketch_path = sketch_dir.join("StandardFirmata.ino");
    std::fs::write(&sketch_path, firmware_code).map_err(|e| e.to_string())?;

    let sidecar = app.shell()
        .sidecar("arduino-cli")
        .map_err(|e| format!("filed to create sidecar: {}", e))?;

    let safe_fqbn = arduino_cli::fqbn_with_safe_upload_speed(fqbn);
    let mut args = vec![
        "compile".to_string(),
        "--upload".to_string(),
        "--fqbn".to_string(),
        safe_fqbn,
        "--port".to_string(),
        port.clone(),
    ];
    // Bundel GarudabotBleOta / WeELF hanya untuk ESP32.
    // Uno memakai Servo.h bawaan core AVR. Folder arduino-libraries berisi
    // WeeeMakeDrive (architectures dulu `*`) dengan src/utility/Servo.h;
    // --libraries mengalahkan Servo core sehingga #include <Servo.h> gagal.
    if fqbn.contains("esp32") {
        arduino_cli::append_libraries(app, &mut args);
    }
    args.push(sketch_dir.to_str().unwrap().to_string());

    let isolated_user = arduino_cli::isolated_sketchbook_dir();
    let output = sidecar
        .env("ARDUINO_DIRECTORIES_USER", &isolated_user)
        .args(args)
        .output()
        .await
        .map_err(|e| format!("{}", e))?;

    if output.status.success() {
        Ok(format!("firmata flashed to {} successfully!", port))
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr);
        let stdout = String::from_utf8_lossy(&output.stdout);
        let msg = if stderr.trim().is_empty() {
            stdout.to_string()
        } else {
            stderr.to_string()
        };
        Err(msg)
    }
}

#[tauri::command]
pub async fn board_compile_ble_live(
    app: AppHandle,
    fqbn: String,
    port: String,
    ble_device_name: Option<String>,
) -> Result<String, String> {
    if !ble_ota::is_ble_port(&port) {
        return Err("board_compile_ble_live membutuhkan target ble:<id>.".to_string());
    }
    if !fqbn.contains("esp32") {
        return Err("Live Mode BLE hanya untuk ESP32.".to_string());
    }
    let peripheral_id = ble_ota::peripheral_id_from_port(&port)?;
    ble_ota::prepare_ble_live_payload(
        &app,
        &fqbn,
        &peripheral_id,
        ble_device_name.as_deref(),
    )
    .await
}

#[tauri::command]
pub async fn board_connect(app: AppHandle, address: String, fqbn: String, state: State<'_, AppState>) -> Result<String, String> {
    if let Some(sm) = app.try_state::<SerialMonitorState>() {
        serial_monitor::force_close_if_port_notify(&app, &sm, &address);
    }

    match board_install_firmata(&app, &address, &fqbn).await {
        Ok(msg) => println!("Arduino CLI: {}", msg),
        Err(e) => return Err(format!("Arduino CLI: {}", e)),
    }

    println!("SERIALPORT: connecting to {} ({})", address, fqbn);
    let mut port = serialport::new(&address, 57_600)
        .data_bits(DataBits::Eight)
        .parity(Parity::None)
        .stop_bits(StopBits::One)
        .flow_control(FlowControl::None)
        .timeout(std::time::Duration::from_millis(2000))
        .open()
        .map_err(|e| format!("SERIALPORT: failed to open serial port {}: {}", address, e))?;

    port.write_data_terminal_ready(true).unwrap_or(());
    println!("SERIALPORT: successfully connected to {} ({})", address, fqbn);

    // ESP32 resets slower than UNO on DTR
    let sleep_ms = if fqbn.contains("esp32") { 3000 } else { 1500 };
    println!("FIRMATA: waiting for {} ({}) to finish sleeping", address, fqbn);
    std::thread::sleep(std::time::Duration::from_millis(sleep_ms));
    port.clear(ClearBuffer::All).unwrap_or(());

    // Satu handle saja — try_clone + baca/tulis paralel sering picu Windows error 121.
    println!("FIRMATA: initializing connection with {} ({})", address, fqbn);
    let board = Board::new(Box::new(port))
        .map_err(|e| format!("FIRMATA: initialization failed: {:?}", e))?;

    {
        let mut connection_state = state.connection.lock().unwrap();
        *connection_state = Some(board);
    }

    // Pump messages until pins are populated
    let start = std::time::Instant::now();
    loop {
        if start.elapsed().as_secs() > 5 {
            return Err("FIRMATA: timed out waiting for board capability response".to_string());
        }

        {
            let mut connection_state = state.connection.lock().unwrap();
            if let Some(board) = connection_state.as_mut() {
                let _ = board.read_and_decode();
                if !board.pins.is_empty() {
                    println!("FIRMATA: board ready with {} pins", board.pins.len());
                    break;
                }
            }
        }

        std::thread::sleep(std::time::Duration::from_millis(10));
    }

    // Only start background thread AFTER board is confirmed ready
    let thread_connection = Arc::clone(&state.connection);
    std::thread::spawn(move || {
        loop {
            if let Ok(mut lock) = thread_connection.try_lock() {
                if let Some(b) = lock.as_mut() {
                    let _ = b.read_and_decode();
                }
            }
            std::thread::sleep(std::time::Duration::from_millis(10));
        }
    });

    Ok(format!("FIRMATA: successfully connected to {} ({})", address, fqbn))
}

#[tauri::command]
pub fn board_disconnect(state: State<'_, AppState>) -> Result<(), String> {
    // Lepas Firmata — kalau handle tertinggal, COM tetap "busy".
    {
        let mut connection_state = state.connection.lock().unwrap();
        *connection_state = None;
    }
    // Reset dedupe motor supaya connect berikutnya kirim perintah awal.
    if let Ok(mut guard) = crate::app::firmata::LAST_MOTOR.lock() {
        *guard = None;
    }
    Ok(())
}

#[tauri::command]
pub async fn board_install_esp01_bridge(app: AppHandle, port: String) -> Result<String, String> {
    let _ = run_arduino_cli_with_logs(
        &app,
        vec![
            "core".to_string(),
            "install".to_string(),
            "esp8266:esp8266".to_string(),
        ],
    ).await;

    let firmware_code = include_str!("../firmware/Esp01ArduinoBridge.ino");
    let sketch_dir = std::env::temp_dir().join("Esp01ArduinoBridge");
    fs::create_dir_all(&sketch_dir).map_err(|e| e.to_string())?;
    fs::write(sketch_dir.join("Esp01ArduinoBridge.ino"), firmware_code)
        .map_err(|e| e.to_string())?;

    let fqbn = "esp8266:esp8266:esp01_1m";
    let exit_code = run_arduino_cli_with_logs(
        &app,
        vec![
            "compile".to_string(),
            "--upload".to_string(),
            "--fqbn".to_string(),
            fqbn.to_string(),
            "--port".to_string(),
            port,
            sketch_dir.to_str().unwrap().to_string(),
        ],
    ).await?;

    if exit_code == 0 {
        Ok(format!(
            "Firmware bridge terpasang. Hotspot: Garudabot-Bridge / 12345678, port TCP {}.",
            8266
        ))
    } else {
        Err(format!(
            "Gagal flash ESP-01 (exit code {}). Pastikan USB-TTL 3.3V terhubung dan core esp8266 terpasang.",
            exit_code
        ))
    }
}

pub(crate) fn fqbn_with_safe_upload_speed(fqbn: &str) -> String {
    arduino_cli::fqbn_with_safe_upload_speed(fqbn)
}

/// Port USB nyata untuk upload (bukan Bluetooth SPP / phantom COM).
struct UsbSerialCandidate {
    address: String,
    label: String,
}

fn is_bluetoothish_label(label: &str) -> bool {
    let l = label.to_ascii_lowercase();
    l.contains("bluetooth") || l.contains("standard serial over bluetooth")
}

fn list_usb_serial_candidates() -> Vec<UsbSerialCandidate> {
    serialport::available_ports()
        .unwrap_or_default()
        .into_iter()
        .filter_map(|p| {
            let address = p.port_name;
            // Hanya USB nyata. Bluetooth SPP di Windows sering "Unknown" / BluetoothPort
            // dan tidak bisa dipakai esptool.
            let label = match &p.port_type {
                serialport::SerialPortType::UsbPort(info) => {
                    let product = info.product.clone().unwrap_or_default();
                    if product.is_empty() {
                        address.clone()
                    } else {
                        format!("{} ({})", address, product)
                    }
                }
                _ => return None,
            };
            if is_bluetoothish_label(&label) {
                return None;
            }
            let u = address.to_ascii_uppercase();
            if !(u.starts_with("COM") || u.starts_with("/DEV/TTY") || u.starts_with("/DEV/CU.")) {
                return None;
            }
            Some(UsbSerialCandidate { address, label })
        })
        .collect()
}

/// Windows COM10+ sering perlu prefix \\.\ agar bisa dibuka.
/// Nama port polos (`COM17`) tanpa prefix `\\.\`. avrdude/urclock gagal membuka
/// port berprefix ("unable to open programmer urclock").
fn plain_port_name(port: &str) -> &str {
    port.trim_start_matches(r"\\.\")
}

/// Hasil probe jalur serial ke board Uno/Mrtxuno setelah upload avrdude gagal.
#[derive(Debug, PartialEq, Eq)]
enum UnoLineProbe {
    /// Bootloader STK500 menjawab `14 10`.
    Bootloader,
    /// Byte yang dikirim kembali persis (TX tersambung ke RX / kontak konektor salah).
    Echo,
    /// Tidak ada byte sama sekali dari board.
    Silent,
    /// Byte lain yang bukan jawaban STK500.
    Unknown(Vec<u8>),
    /// Port tidak bisa dibuka.
    OpenError(String),
}

/// Klasifikasi byte yang diterima setelah mengirim sync STK500 (`30 20`).
fn classify_uno_probe(sent_pairs: usize, received: &[u8]) -> UnoLineProbe {
    if received.is_empty() {
        return UnoLineProbe::Silent;
    }
    if received.windows(2).any(|w| w == [0x14, 0x10]) {
        return UnoLineProbe::Bootloader;
    }
    let echo: Vec<u8> = [0x30u8, 0x20u8].repeat(sent_pairs);
    if received.len() <= echo.len()
        && received
            .iter()
            .zip(echo.iter())
            .all(|(a, b)| a == b)
    {
        return UnoLineProbe::Echo;
    }
    UnoLineProbe::Unknown(received.iter().take(16).copied().collect())
}

/// Kirim sync STK500 beberapa kali di 115200 dan baca balasan (blocking, ~1,5 detik).
fn probe_uno_line_blocking(port: &str) -> UnoLineProbe {
    use std::io::{Read, Write};
    use std::time::{Duration, Instant};

    const PAIRS: usize = 10;
    let mut sp = match serialport::new(port, 115_200)
        .data_bits(DataBits::Eight)
        .parity(Parity::None)
        .stop_bits(StopBits::One)
        .flow_control(FlowControl::None)
        .timeout(Duration::from_millis(50))
        .open()
    {
        Ok(p) => p,
        Err(e) => return UnoLineProbe::OpenError(e.to_string()),
    };
    let _ = sp.write_data_terminal_ready(false);
    let _ = sp.write_request_to_send(false);
    let _ = sp.clear(ClearBuffer::All);

    let mut received: Vec<u8> = Vec::new();
    let mut buf = [0u8; 64];
    for _ in 0..PAIRS {
        let _ = sp.write_all(&[0x30, 0x20]);
        let _ = sp.flush();
        let end = Instant::now() + Duration::from_millis(150);
        while Instant::now() < end {
            match sp.read(&mut buf) {
                Ok(n) if n > 0 => received.extend_from_slice(&buf[..n]),
                _ => {}
            }
        }
    }
    classify_uno_probe(PAIRS, &received)
}

/// Teks diagnosis untuk log upload Uno/Mrtxuno berdasarkan hasil probe.
fn uno_probe_hint(probe: &UnoLineProbe, port: &str) -> String {
    match probe {
        UnoLineProbe::Bootloader => format!(
            "Diagnosis: bootloader di {} MENJAWAB. Kabel dan jalur serial sehat.\n\
             Upload gagal hanya karena waktu: tekan RESET lalu upload lagi, \
             dan pastikan konektor download terpasang penuh.",
            port
        ),
        UnoLineProbe::Echo => format!(
            "Diagnosis: byte yang dikirim ke {} kembali persis (echo). \
             Jalur TX downloader menempel ke RX-nya sendiri, bukan ke chip board.\n\
             Konektor download belum duduk penuh atau urutan pin berbeda. \
             Cabut-pasang sampai segitiga kabel sejajar dengan segitiga soket, \
             lalu coba lagi.",
            port
        ),
        UnoLineProbe::Silent => format!(
            "Diagnosis: {} terbuka tapi chip board TIDAK mengirim satu byte pun.\n\
             Penyebab yang mungkin: (1) kontak/urutan pin port download salah, \
             (2) pin GND kabel tidak sampai ke GND board, (3) chip tanpa bootloader Arduino Uno \
             115200. Tes cepat: bunyikan multimeter (continuity) dari cangkang USB downloader \
             ke minus baterai board. Tidak bunyi = pin salah.",
            port
        ),
        UnoLineProbe::Unknown(bytes) => format!(
            "Diagnosis: ada balasan di {} tapi bukan STK500 ({:02X?}). \
             Kemungkinan bootloader/baud lain, bukan protokol Uno.",
            port, bytes
        ),
        UnoLineProbe::OpenError(e) => format!(
            "Diagnosis: {} tidak bisa dibuka ({}). Tutup program lain yang memakai COM ini.",
            port, e
        ),
    }
}

fn windows_port_path(port: &str) -> String {
    let u = port.to_ascii_uppercase();
    if let Some(num) = u.strip_prefix("COM") {
        if let Ok(n) = num.parse::<u32>() {
            if n >= 10 && !port.starts_with(r"\\.\") {
                return format!(r"\\.\{}", port);
            }
        }
    }
    port.to_string()
}

fn probe_serial_port(port: &str) -> Result<(), String> {
    let path = windows_port_path(port);
    match serialport::new(&path, 115_200)
        .timeout(std::time::Duration::from_millis(300))
        .open()
    {
        Ok(p) => {
            let _ = p.clear(ClearBuffer::All);
            drop(p);
            Ok(())
        }
        Err(e) => Err(e.to_string()),
    }
}

/// Cek COM USB; prefer port yang diminta user. Probe gagal ≠ batalkan upload
/// (Windows sering "device not functioning" sementara — biarkan esptool mencoba).
fn resolve_usb_serial_port(app: &AppHandle, requested: &str) -> Result<String, String> {
    let candidates = list_usb_serial_candidates();
    let all_raw: Vec<String> = serialport::available_ports()
        .unwrap_or_default()
        .into_iter()
        .map(|p| p.port_name)
        .collect();

    let _ = app.emit(
        "compiler-log",
        format!(
            "Port USB: {}{}\n",
            requested,
            if candidates
                .iter()
                .any(|c| c.address.eq_ignore_ascii_case(requested))
            {
                String::new()
            } else if candidates.is_empty() {
                " (tidak terdeteksi sebagai USB)".to_string()
            } else {
                format!(
                    " → kandidat: {}",
                    candidates
                        .iter()
                        .map(|c| c.address.as_str())
                        .collect::<Vec<_>>()
                        .join(", ")
                )
            }
        ),
    );

    // Port yang dipilih user + tipe USB → pakai itu (esptool yang final).
    if let Some(c) = candidates
        .iter()
        .find(|c| c.address.eq_ignore_ascii_case(requested))
    {
        match probe_serial_port(&c.address) {
            Ok(()) => return Ok(c.address.clone()),
            Err(err) => {
                let _ = app.emit(
                    "compiler-log",
                    format!(
                        "Peringatan: {} belum bisa dibuka ({}) — tetap coba upload ke {}...\n",
                        c.address, err, c.address
                    ),
                );
                return Ok(c.address.clone());
            }
        }
    }

    let mut openable: Vec<&UsbSerialCandidate> = candidates
        .iter()
        .filter(|c| probe_serial_port(&c.address).is_ok())
        .collect();

    if openable.len() == 1 {
        let alt = openable[0].address.clone();
        if !alt.eq_ignore_ascii_case(requested) {
            let _ = app.emit(
                "compiler-log",
                format!(
                    "Port {} tidak di daftar USB — otomatis pakai {}.\n",
                    requested, alt
                ),
            );
        }
        return Ok(alt);
    }

    if openable.is_empty() {
        let has_usb_candidate = !candidates.is_empty();
        return Err(format!(
            "Tidak ada port USB ESP32 yang siap.\n\n\
             Yang diminta: {}.\n\
             Port di sistem: {}.\n\
             Kandidat USB: {}.\n\n\
             {}\
             Cabut-colok kabel USB data, tutup Serial Monitor lain, lalu Board → Connect lagi.",
            requested,
            if all_raw.is_empty() {
                "(kosong)".to_string()
            } else {
                all_raw.join(", ")
            },
            if candidates.is_empty() {
                "(tidak ada)".to_string()
            } else {
                candidates
                    .iter()
                    .map(|c| c.address.as_str())
                    .collect::<Vec<_>>()
                    .join(", ")
            },
            if has_usb_candidate {
                "Port USB terdaftar tapi Windows menolak dibuka (sering setelah BLE/reset).\n"
            } else {
                "COM3/COM4 sering Bluetooth PC — bukan upload USB.\n"
            }
        ));
    }

    openable.sort_by_key(|c| {
        let l = c.label.to_ascii_lowercase();
        let score = if l.contains("esp")
            || l.contains("silicon")
            || l.contains("cp210")
            || l.contains("ch340")
            || l.contains("usb-serial")
            || l.contains("uart")
        {
            0
        } else {
            1
        };
        (score, c.address.clone())
    });
    let alt = openable[0].address.clone();
    let _ = app.emit(
        "compiler-log",
        format!(
            "Beberapa port USB — memakai {} ({}).\n",
            alt,
            openable[0].label
        ),
    );
    Ok(alt)
}

async fn resolve_usb_serial_port_with_retry(
    app: &AppHandle,
    requested: &str,
    attempts: u32,
) -> Result<String, String> {
    let mut last_err = String::new();
    for i in 1..=attempts {
        match resolve_usb_serial_port(app, requested) {
            Ok(p) => return Ok(p),
            Err(e) => {
                last_err = e;
                if i < attempts {
                    let _ = app.emit(
                        "compiler-log",
                        format!("Menunggu port USB… ({}/{})\n", i, attempts),
                    );
                    tokio::time::sleep(std::time::Duration::from_millis(800)).await;
                }
            }
        }
    }
    Err(last_err)
}

#[tauri::command]
pub async fn board_compile_and_flash(
    app: AppHandle,
    code: String,
    fqbn: String,
    port: String,
    ota_password: Option<String>,
    ble_device_name: Option<String>,
) -> Result<String, String> {
    if let Some(sm) = app.try_state::<SerialMonitorState>() {
        serial_monitor::force_close_if_port_notify(&app, &sm, &port);
    }

    let sketch_name = "racero_project";

    let mut sketch_dir = std::env::temp_dir();
    sketch_dir.push(sketch_name);
    if !sketch_dir.exists() {
        fs::create_dir_all(&sketch_dir).map_err(|e| format!("Arduino CLI: {}", e))?;
    }

    let sketch_file_path = sketch_dir.join(format!("{}.ino", sketch_name));
    let is_esp32 = fqbn.contains("esp32");
    // Upload wireless ESP32: target `ble:<id>` (Bluetooth native), bukan WiFi SoftAP.
    let is_ble_ota = ble_ota::is_ble_port(&port);

    if is_esp32
        && !is_ble_ota
        && (is_network_serial_port(&port) || looks_like_ip_and_port(&port) || is_ipv4_address(&port))
    {
        return Err(
            "ESP32 wireless upload sekarang lewat BLE, bukan WiFi SoftAP.\n\
             Connect ke perangkat BLE, atau pakai USB COM."
                .to_string(),
        );
    }

    let password_input = ota_password.unwrap_or_default();
    let ble_name = ble_ota::sanitize_ble_device_name(ble_device_name.as_deref());
    // Setiap compile ESP32 (USB maupun BLE) menyertakan GarudabotBleOta agar board
    // tetap bisa di-discover / di-OTA ulang setelah flash.
    let sketch_code = if is_esp32 {
        let injected = ble_ota::inject_ble_ota_support(&code, Some(&ble_name));
    // begin(name) → pastikan flag false ikut tersimpan di sketch inject.
    let begin_marker = format!("GarudabotBleOta::begin(\"{}\", false)", ble_name);
        let ok = injected.contains(&begin_marker);
        // USB: diam jika OK; hanya log jika gagal. BLE: tetap ringkas.
        if !ok {
            let _ = app.emit(
                "compiler-log",
                format!(
                    "PERINGATAN: inject nama BLE \"{}\" gagal — board mungkin tetap Garudabot.\n",
                    ble_name
                ),
            );
        } else if is_ble_ota {
            let _ = app.emit(
                "compiler-log",
                format!("BLE inject: begin(\"{}\").\n", ble_name),
            );
        }
        injected
    } else {
        code
    };
    fs::write(&sketch_file_path, &sketch_code).map_err(|e| format!("Arduino CLI: {}", e))?;

    let sketch_path = sketch_dir.to_str().unwrap().to_string();

    // Cabang Bluetooth: compile → JSON firmware; frontend kirim lewat BLE native.
    // Cabang USB: lanjut arduino-cli upload seperti biasa di bawah.
    if is_ble_ota {
        if !is_esp32 {
            return Err("Upload BLE hanya untuk board ESP32.".to_string());
        }
        let peripheral_id = ble_ota::peripheral_id_from_port(&port)?;
        return ble_ota::prepare_ble_ota_payload(
            &app,
            sketch_path,
            &sketch_dir,
            &fqbn,
            &peripheral_id,
        )
        .await;
    }

    let (mut upload_port, extra_args) = normalize_upload_port(&port, &fqbn, &password_input);

    if fqbn.contains("esp32") && is_ipv4_address(&upload_port) {
        return Err(
            "Upload OTA WiFi ESP32 sudah diganti ke BLE. Sambungkan BLE atau USB."
                .to_string(),
        );
    }

    let is_net = is_network_serial_port(&upload_port) || looks_like_ip_and_port(&port);

    // Build path tetap di sketch temp → upload ke-2+ reuse cache core ESP32.
    let build_path = sketch_dir.join("build");
    let _ = fs::create_dir_all(&build_path);

    // 1) Compile saja dulu (tanpa buka COM) — compile lama, COM bisa berubah di tengah.
    let mut compile_args = vec![
        "compile".to_string(),
        "--fqbn".to_string(),
        fqbn_with_safe_upload_speed(&fqbn),
    ];
    if is_avr32_family(&fqbn) {
        compile_args.push("--build-property".to_string());
        compile_args.push("compiler.cpp.extra_flags=-DTIMSK1=TIMSK -DTIFR1=TIFR".to_string());
    }
    arduino_cli::append_compile_speed_args(&mut compile_args, Some(&build_path));
    // Folder arduino-libraries isinya library ESP32. Untuk AVR, Servo.h
    // harus dari core (WeeeMakeDrive punya salinan Servo.h di src/utility).
    if is_esp32 {
        arduino_cli::append_libraries_quiet(&app, &mut compile_args);
    }
    arduino_cli::append_mrtxuno_libraries(&app, &mut compile_args, &sketch_code);
    compile_args.push(sketch_path.clone());

    let compile_phase = if is_avr32_family(&fqbn) {
        arduino_cli::QuietPhase::AvrCompile
    } else {
        arduino_cli::QuietPhase::Compile
    };
    let compile_code = run_arduino_cli_quiet(&app, compile_args, compile_phase).await?;
    if compile_code != 0 {
        if is_avr32_family(&fqbn) {
            mrt_boot::emit_stage(&app, "error", 0, 0, "Compile gagal");
        }
        return Err(format!("Compile gagal (exit code {}).", compile_code));
    }

    if is_avr32_family(&fqbn) {
        let _ = app.emit("compiler-log", "Loading\n");
        let _ = app.emit("compiler-log", format!("{}\n", sketch_path));
    }

    // 2) Sebelum upload: lepas handle COM lagi (Firmata/Live) lalu resolve port.
    let avr32_usb = is_avr32_family(&fqbn) && !is_net;
    if !is_net {
        if !avr32_usb {
            let _ = app.emit("compiler-log", "Menyiapkan port USB...\n");
        }
        {
            let state = app.state::<AppState>();
            let _ = board_disconnect(state);
        }
        tokio::time::sleep(std::time::Duration::from_millis(600)).await;
        if avr32_usb {
            // MRT/Huna: jangan probe port (bootloader peka), pakai COMn polos.
            upload_port = plain_port_name(&upload_port).to_string();
        } else {
            upload_port = resolve_usb_serial_port_with_retry(&app, &upload_port, 4).await?;
            upload_port = if is_esp32 {
                // COM10+ di Windows: esptool lebih andal dengan \\.\COM11
                windows_port_path(&upload_port)
            } else {
                // Board avrdude (Uno/Mrtxuno): awalan \\.\ membuat avrdude gagal membuka port.
                plain_port_name(&upload_port).to_string()
            };
        }
    }

    // 3) Keluarga ATmega32 (MRT 3 / MRT X / Huna). Board `bootloader=mrt` memakai
    //    protokol MRT-X (38400 + XMODEM) dan tidak jatuh ke urclock; board lain
    //    langsung lewat arduino-cli (urclock).
    let hex_path = build_path.join(format!("{}.ino.hex", sketch_name));
    if avr32_usb {
        if !hex_path.is_file() {
            mrt_boot::emit_stage(&app, "error", 0, 0, "HEX tidak ditemukan");
            return Err(format!("File HEX tidak ditemukan: {}", hex_path.display()));
        }
        app.state::<arduino_cli::CompileJobState>().reset_cancel();
        if prefers_mrt_bootloader(&fqbn) {
            // Selalu berakhir dengan return: sukses, atau error tanpa fallback urclock.
            match mrt_boot::flash_hex(&app, &upload_port, &hex_path).await {
                Ok(mrt_boot::MrtOutcome::Flashed) => {
                    return Ok("Compilation cycle complete.".to_string());
                }
                Ok(mrt_boot::MrtOutcome::NoBootloader) => {
                    mrt_boot::emit_stage(
                        &app,
                        "error",
                        0,
                        0,
                        "MRT-X tidak menjawab. Tekan reset saat dialog.",
                    );
                    return Err(
                        "Bootloader MRT-X tidak menjawab di port ini.\n\
                         Tutup app MRT-X resmi, pilih COM yang sama, lalu upload lagi \
                         sambil menekan tombol reset saat diminta."
                            .to_string(),
                    );
                }
                Err(e) => return Err(e.to_string()),
            }
        }
    }

    let mut upload_args = vec![
        "upload".to_string(),
        "--fqbn".to_string(),
        fqbn_with_safe_upload_speed(&fqbn),
        "--port".to_string(),
        upload_port.clone(),
        "--input-dir".to_string(),
        build_path.to_string_lossy().into_owned(),
    ];
    upload_args.extend(extra_args);

    if is_net {
        let _ = app.emit(
            "compiler-log",
            format!(
                "Upload WiFi ke Arduino via {} — pastikan PC sudah join hotspot ESP.\n",
                upload_port
            ),
        );
    } else if !avr32_usb {
        let _ = app.emit(
            "compiler-log",
            format!("Upload ke {}...\n", plain_port_name(&upload_port)),
        );
    }

    if avr32_usb {
        // Jalur urclock: tidak perlu menekan reset seperti MRT-X.
        mrt_boot::emit_stage(&app, "downloading", 0, 0, mrt_boot::MSG_DOWNLOADING);
        let _ = app.emit(
            "compiler-log",
            format!("Upload urclock ke {}...\n", plain_port_name(&upload_port)),
        );
    }
    let upload_phase = if avr32_usb {
        arduino_cli::QuietPhase::AvrUpload
    } else {
        arduino_cli::QuietPhase::Upload
    };
    // Uno/Mrtxuno lewat avrdude: tanpa auto-reset (DTR) bootloader hanya terbuka
    // sesaat setelah tombol RESET ditekan, jadi beri beberapa kesempatan.
    let manual_reset_tries = !(avr32_usb || is_net || is_esp32);
    let max_tries = if manual_reset_tries { AVRDUDE_UPLOAD_TRIES } else { 1 };
    let mut upload_result = Ok(0);
    for attempt in 1..=max_tries {
        if manual_reset_tries {
            let _ = app.emit(
                "compiler-log",
                format!(
                    "Percobaan {}/{}: tekan tombol RESET di board sekarang (jika tidak reset otomatis).\n",
                    attempt, max_tries
                ),
            );
        }
        upload_result = run_arduino_cli_quiet(&app, upload_args.clone(), upload_phase).await;
        if !matches!(upload_result, Ok(code) if code != 0) {
            break; // sukses, atau error/dibatalkan: jangan diulang
        }
    }
    if avr32_usb {
        if let Err(e) = &upload_result {
            if !e.contains("dibatalkan") {
                mrt_boot::emit_stage(&app, "error", 0, 0, e);
            }
        }
    }
    let exit_code = upload_result?;

    if exit_code != 0 && avr32_usb {
        // Huna (bootloader=urclock): setelah urclock gagal, boleh coba MRT.
        // MRT X gaya v1.0.1: jangan fallback MRT (itu yang bikin error '#').
        if fqbn.contains("bootloader=urclock") {
            let _ = app.emit(
                "compiler-log",
                "Urclock gagal — menunggu bootloader MRT (tekan tombol reset board)...\n",
            );
            app.state::<arduino_cli::CompileJobState>().reset_cancel();
            match mrt_boot::flash_hex(&app, &upload_port, &hex_path).await {
                Ok(mrt_boot::MrtOutcome::Flashed) => {
                    return Ok("Compilation cycle complete.".to_string());
                }
                Ok(mrt_boot::MrtOutcome::NoBootloader) => {}
                Err(e) => return Err(e.to_string()),
            }
        }
        mrt_boot::emit_stage(&app, "error", 0, 0, "Download error");
        return Err(format!(
            "Upload gagal di {} (avrdude/urclock).\n\
             Tutup Serial Monitor, pastikan COM benar, cabut-pasang USB, lalu coba lagi.",
            plain_port_name(&upload_port)
        ));
    }

    // Uno/Mrtxuno lewat avrdude gagal: probe jalur serial supaya penyebabnya jelas
    // (echo = kontak salah, diam = tidak ada UART/bootloader, balasan = hanya soal waktu).
    let mut probe_hint = String::new();
    if exit_code != 0 && manual_reset_tries {
        let port_for_probe = plain_port_name(&upload_port).to_string();
        let _ = app.emit("compiler-log", "Memeriksa jalur serial ke board...\n");
        tokio::time::sleep(std::time::Duration::from_millis(400)).await;
        let probe_port = port_for_probe.clone();
        let probe = tokio::task::spawn_blocking(move || probe_uno_line_blocking(&probe_port))
            .await
            .unwrap_or_else(|e| UnoLineProbe::OpenError(e.to_string()));
        probe_hint = uno_probe_hint(&probe, &port_for_probe);
        let _ = app.emit("compiler-log", format!("{}\n", probe_hint));
    }

    if exit_code != 0 {
        let hint = if is_net {
            "\nTips WiFi Arduino+ESP-01:\n\
             - PC harus terhubung ke hotspot ESP (mis. Garudabot-Bridge atau ESPTest 2)\n\
             - Cek IP ESP (biasanya 192.168.4.1) dan port bridge (8266 atau 23)\n\
             - GPIO2 ESP harus ke RESET Arduino lewat kapasitor 100nF\n\
             - Flash firmware bridge ke ESP-01 sekali via USB-TTL 3.3V"
        } else {
            "\nTips USB:\n\
             - \"programmer is not responding\": board tidak menjawab. Pastikan saklar daya board ON, \
kabel downloader tertancap di port download, lalu tekan tombol reset saat upload\n\
             - Cabut-colok kabel USB, lalu Board → Connect ke COM yang muncul\n\
             - Tutup Arduino IDE / Serial Monitor yang memakai port yang sama\n\
             - Untuk ESP32: tahan tombol BOOT saat upload jika perlu"
        };
        let probe_block = if probe_hint.is_empty() {
            String::new()
        } else {
            format!("\n{}", probe_hint)
        };
        return Err(format!(
            "Upload gagal (exit code {}).{}{}",
            exit_code, probe_block, hint
        ));
    }

    if avr32_usb {
        mrt_boot::emit_stage(&app, "done", 1, 1, mrt_boot::MSG_DONE);
    }
    Ok("Compilation cycle complete.".to_string())
}

/// Compile sketch saja (uji kode) — tanpa upload/flash ke board.
#[tauri::command]
pub async fn board_compile_only(
    app: AppHandle,
    code: String,
    fqbn: String,
    ble_device_name: Option<String>,
) -> Result<String, String> {
    let sketch_name = "racero_project";
    let mut sketch_dir = std::env::temp_dir();
    sketch_dir.push(sketch_name);
    if !sketch_dir.exists() {
        fs::create_dir_all(&sketch_dir).map_err(|e| format!("Arduino CLI: {}", e))?;
    }

    let sketch_file_path = sketch_dir.join(format!("{}.ino", sketch_name));
    let is_esp32 = fqbn.contains("esp32");
    let ble_name = ble_ota::sanitize_ble_device_name(ble_device_name.as_deref());

    let sketch_code = if is_esp32 {
        ble_ota::inject_ble_ota_support(&code, Some(&ble_name))
    } else {
        code
    };
    fs::write(&sketch_file_path, &sketch_code).map_err(|e| format!("Arduino CLI: {}", e))?;

    let sketch_path = sketch_dir.to_str().unwrap().to_string();
    let build_path = sketch_dir.join("build");
    let _ = fs::create_dir_all(&build_path);

    let _ = app.emit(
        "compiler-log",
        format!("Uji compile (tanpa upload) — FQBN: {}\n", fqbn),
    );

    let mut compile_args = vec![
        "compile".to_string(),
        "--fqbn".to_string(),
        fqbn_with_safe_upload_speed(&fqbn),
    ];
    if is_avr32_family(&fqbn) {
        compile_args.push("--build-property".to_string());
        compile_args.push("compiler.cpp.extra_flags=-DTIMSK1=TIMSK -DTIFR1=TIFR".to_string());
    }
    arduino_cli::append_compile_speed_args(&mut compile_args, Some(&build_path));
    if is_esp32 {
        arduino_cli::append_libraries_quiet(&app, &mut compile_args);
    }
    arduino_cli::append_mrtxuno_libraries(&app, &mut compile_args, &sketch_code);
    compile_args.push(sketch_path);

    let compile_phase = if is_avr32_family(&fqbn) {
        arduino_cli::QuietPhase::AvrCompile
    } else {
        arduino_cli::QuietPhase::Compile
    };
    let compile_code = run_arduino_cli_quiet(&app, compile_args, compile_phase).await?;
    if compile_code != 0 {
        return Err(format!(
            "Compile gagal (exit code {}). Perbaiki kode lalu Run lagi.",
            compile_code
        ));
    }

    let _ = app.emit(
        "compiler-log",
        "Compile OK — siap di-Upload ke board.\n",
    );
    Ok("Compile OK.".to_string())
}


#[cfg(test)]
mod uno_probe_tests {
    use super::{classify_uno_probe, UnoLineProbe};

    #[test]
    fn silent_when_nothing_received() {
        assert_eq!(classify_uno_probe(10, &[]), UnoLineProbe::Silent);
    }

    #[test]
    fn bootloader_when_stk_insync_ok() {
        assert_eq!(classify_uno_probe(10, &[0x14, 0x10]), UnoLineProbe::Bootloader);
    }

    #[test]
    fn echo_when_bytes_come_back() {
        let sent: Vec<u8> = [0x30u8, 0x20u8].repeat(10);
        assert_eq!(classify_uno_probe(10, &sent), UnoLineProbe::Echo);
        assert_eq!(classify_uno_probe(10, &sent[..6]), UnoLineProbe::Echo);
    }

    #[test]
    fn unknown_for_other_bytes() {
        assert_eq!(
            classify_uno_probe(10, &[0xFF, 0x00]),
            UnoLineProbe::Unknown(vec![0xFF, 0x00])
        );
    }
}
