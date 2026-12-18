# MRT-X v1.4 download — meniru MRT-X.exe (form frm_Download) lewat System.IO.Ports.
# Harus dijalankan dengan Windows PowerShell 5.1 (.NET Framework).
#
# Output (dibaca aplikasi):  STAGE <nama> | PROGRESS <sekarang> <total> | ERROR <pesan>
# Exit code: 0 = sukses, 1 = gagal, 2 = board tidak menjawab 'C' (reset belum ditekan).
param(
    [Parameter(Mandatory = $true)][string]$Port,
    [Parameter(Mandatory = $true)][string]$HexPath,
    [int]$TimeoutSec = 45
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8

# Byte kontrol XMODEM dan parameter protokol.
$ACK = 6
$NAK = 21
$CAN = 24
$BlockSize = 128
$MaxBlockTries = 16
$PadByte = 0x1A                      # pengisi blok terakhir, sama seperti frm_Download
$DownloadKey = [byte[]]@(0x12, 0x0F, 0x02, 0x0F, 0x14, 0x09, 0x03, 0x13, 0x1F, 0x0D, 0x12, 0x14, 0x1F, 0x18)

function Write-Line([string]$text) { Write-Output $text; [Console]::Out.Flush() }
function Write-Stage([string]$name) { Write-Line "STAGE $name" }
function Write-ErrLine([string]$message) { Write-Line "ERROR $message" }

# CRC16-XMODEM (poly 0x1021), sama dengan frm_Download.calcrc. Memakai [int] agar aman di PowerShell.
function Get-CalCrc([byte[]]$data, [int]$offset, [int]$count) {
    $crc = 0
    for ($j = 0; $j -lt $count; $j++) {
        $crc = ($crc -bxor ([int]$data[$offset + $j] -shl 8)) -band 0xFFFF
        for ($bit = 0; $bit -lt 8; $bit++) {
            if (($crc -band 0x8000) -ne 0) {
                $crc = (($crc -shl 1) -bxor 0x1021) -band 0xFFFF
            } else {
                $crc = ($crc -shl 1) -band 0xFFFF
            }
        }
    }
    return $crc
}

# HEX ala MRT-X.exe: gabungkan data tiap record (alamat diabaikan) sampai record EOF.
function Read-HexImage([string]$path) {
    $sb = New-Object System.Text.StringBuilder
    foreach ($line in [IO.File]::ReadAllLines($path)) {
        $line = $line.Trim()
        if (-not $line.StartsWith(':')) { continue }
        if ($line.Length -ge 9 -and $line.Substring(1, 8) -eq '00000001') { break }
        if ($line.Length -lt 11) { continue }
        # Buang ":LLAAAATT" di depan dan checksum di belakang.
        [void]$sb.Append($line.Substring(9, $line.Length - 11))
    }
    $hex = $sb.ToString()
    if ($hex.Length -eq 0 -or ($hex.Length % 2) -ne 0) {
        throw "HEX image kosong/invalid"
    }
    $image = New-Object byte[] ($hex.Length / 2)
    for ($i = 0; $i -lt $image.Length; $i++) {
        $image[$i] = [Convert]::ToByte($hex.Substring($i * 2, 2), 16)
    }
    return ,$image
}

# Baca 1 byte dari board; -1 bila tidak ada dalam $timeoutMs.
function Wait-ReplyByte($sp, [int]$timeoutMs) {
    $start = [datetime]::UtcNow
    while (([datetime]::UtcNow - $start).TotalMilliseconds -lt $timeoutMs) {
        if ($sp.BytesToRead -gt 0) { return [int]$sp.ReadByte() }
        Start-Sleep -Milliseconds 5
    }
    return -1
}

function Clear-Rx($sp) {
    while ($sp.BytesToRead -gt 0) { [void]$sp.ReadByte() }
}

# Tulis satu paket XMODEM: SOH | blok | ~blok | 128 data | CRC hi | CRC lo.
function Send-XmodemBlock($sp, [byte]$blockNo, [byte[]]$data) {
    $sp.Write([byte[]]@(0x01), 0, 1)
    $sp.Write([byte[]]@($blockNo, [byte](255 - $blockNo)), 0, 2)
    $sp.Write($data, 0, $BlockSize)
    $crc = Get-CalCrc $data 0 $BlockSize
    $sp.Write([byte[]]@([byte](($crc -shr 8) -band 0xFF), [byte]($crc -band 0xFF)), 0, 2)
}

# Kirim satu blok dan tunggu ACK. Bootloader butuh waktu menulis flash, jadi ACK ditunggu
# sampai 5 detik per percobaan. NAK memicu kirim ulang; 'C' atau noise diabaikan.
function Send-BlockWithAck($sp, [int]$blockNo, [byte[]]$data) {
    $lastRx = -1
    for ($try = 0; $try -lt $MaxBlockTries; $try++) {
        Send-XmodemBlock $sp ([byte]$blockNo) $data
        $start = [datetime]::UtcNow
        while (([datetime]::UtcNow - $start).TotalMilliseconds -lt 5000) {
            $reply = Wait-ReplyByte $sp 200
            if ($reply -lt 0) { continue }
            $lastRx = $reply
            if ($reply -eq $ACK) { return }
            if ($reply -eq $NAK) { break }
            if ($reply -eq $CAN) { throw "Board CAN (batal XMODEM)" }
        }
        Start-Sleep -Milliseconds 50
    }
    throw ("XMODEM blok {0} tidak di-ACK (RX terakhir={1})." -f $blockNo, $lastRx)
}

# Kirim kunci berulang sampai board menjawab 'C' (67). $false bila waktu habis.
function Wait-ForBoard($sp, [int]$timeoutSec) {
    $deadline = [datetime]::UtcNow.AddSeconds($timeoutSec)
    while ([datetime]::UtcNow -lt $deadline) {
        if ($sp.BytesToRead -eq 0) {
            $sp.Write($DownloadKey, 0, $DownloadKey.Length)
            Start-Sleep -Milliseconds 100
        } elseif ($sp.ReadByte() -eq 67) {
            return $true
        }
    }
    return $false
}

$sp = $null
try {
    Write-Stage "wait_reset"

    if (-not (Test-Path -LiteralPath $HexPath)) {
        throw "HEX tidak ditemukan: $HexPath"
    }

    # Terima "COM17" maupun "\\.\COM17".
    $portName = $Port
    if ($Port -match '(COM\d+)') { $portName = $Matches[1] }

    $image = Read-HexImage $HexPath

    $sp = New-Object System.IO.Ports.SerialPort
    $sp.PortName = $portName
    $sp.BaudRate = 38400
    $sp.DataBits = 8
    $sp.Parity = [System.IO.Ports.Parity]::None
    $sp.StopBits = [System.IO.Ports.StopBits]::One
    $sp.Handshake = [System.IO.Ports.Handshake]::None
    $sp.RtsEnable = $true
    $sp.DtrEnable = $false
    $sp.NewLine = "`r"
    $sp.ReadTimeout = 2000
    $sp.WriteTimeout = 5000
    $sp.Open()

    if (-not (Wait-ForBoard $sp $TimeoutSec)) {
        Write-Stage "error"
        Write-ErrLine "MRT-X tidak menjawab 'C' di $portName. Tekan reset saat menunggu."
        exit 2
    }

    # Buang 'C' ekstra agar tidak tertukar dengan ACK.
    Start-Sleep -Milliseconds 30
    Clear-Rx $sp

    Write-Stage "downloading"
    $total = [int][Math]::Ceiling($image.Length / $BlockSize)
    for ($idx = 1; $idx -le $total; $idx++) {
        # Nomor blok mulai 1 dan berputar di 255 -> 0. Blok terakhir diisi $PadByte.
        $blockNo = $idx % 256
        $offset = ($idx - 1) * $BlockSize
        $count = [Math]::Min($BlockSize, $image.Length - $offset)

        $data = New-Object byte[] $BlockSize
        for ($i = 0; $i -lt $BlockSize; $i++) { $data[$i] = $PadByte }
        [Array]::Copy($image, $offset, $data, 0, $count)

        Send-BlockWithAck $sp $blockNo $data
        Write-Line "PROGRESS $idx $total"
        Start-Sleep -Milliseconds 20   # jeda kecil seperti overhead UI MRT-X.exe
    }

    # Akhiri transfer dengan EOT (04).
    $eotAcked = $false
    for ($try = 0; $try -lt 10 -and -not $eotAcked; $try++) {
        $sp.Write([byte[]]@(0x04), 0, 1)
        $eotAcked = ((Wait-ReplyByte $sp 3000) -eq $ACK)
    }
    if (-not $eotAcked) { throw "EOT tidak di-ACK" }

    Write-Stage "done"
    exit 0
}
catch {
    Write-Stage "error"
    Write-ErrLine $_.Exception.Message
    if ($_.Exception.InnerException) {
        Write-ErrLine $_.Exception.InnerException.Message
    }
    exit 1
}
finally {
    try {
        if ($sp -and $sp.IsOpen) { $sp.Close() }
        if ($sp) { $sp.Dispose() }
    } catch {}
}
