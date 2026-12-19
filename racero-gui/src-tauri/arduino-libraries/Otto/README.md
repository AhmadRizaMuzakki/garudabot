# Otto

Salinan [OttoDIYLib](https://github.com/OttoDIY/OttoDIYLib) dari Otto Blockly, dipakai extension **Otto**.

`Oscillator` berlisensi GPL (Juan Gonzalez-Gomez / Obijuan). `Otto_matrix` diadaptasi dari MaxMatrix
(Oscar Kin-Chung Au). Otto Blockly sendiri dibagikan dengan GPL v2.

## Perubahan GarudaBot

- `Otto.h` tidak lagi membocorkan makro pendek (`zero`, `one`, `wave`, ...) ke sketch; pakai `MOUTH_smile`, dst.
- `jump()` mengikuti jumlah `steps`.
- Kalibrasi tersimpan di ESP32 (`EEPROM.begin` / `commit`), dan nilai di luar +/-45 derajat diabaikan.
- Gestur aman dijalankan tanpa LED matrix.
- `writeText()` menerima huruf kecil dan teks kosong.
