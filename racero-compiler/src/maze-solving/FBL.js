// FBL maze-solving library (embedded for MRT codegen). Source: FBL.h / ero_fbl.h
export const FBL_COMPAT = `
#ifndef ir_Modul
#define ir_Modul(n, t, s) mrt_ir((n), (t), (s))
#endif
/* FBL memakai threshold sendiri (beda dari MRT_X IR_THRESHOLD 750). */
#ifdef IR_THRESHOLD
#undef IR_THRESHOLD
#endif
`;

export const FBL_HEADER = `
// ========================================================
// ero_fbl.h
// Library Maze Solving Line Follower - GARIS HITAM
// Robot : 2 motor DC (kiri & kanan) + 5 sensor IR
// Skala speed : 0 - 10
// ========================================================

// ========================================================
// PENGERTIAN FUNGSI / FUNCTION DESCRIPTION
// ========================================================

// 🇮🇩 INDONESIA
// FBL_sensor()                           = Untuk kalibrasi sensor IR (bip makin tinggi = makin banyak sensor kena garis)
// FBL_start()                            = Menunggu sensor tengah kena garis, lalu start
// FBL_straight(speed1, speed2, delay)    = Untuk menjalankan Line Follower
// FBL_spinL(speed1, speed2, delay)       = Untuk memutar ke kiri saat ada persimpangan
// FBL_spinR(speed1, speed2, delay)       = Untuk memutar ke kanan saat ada persimpangan
// FBL_turnL(speed1, speed2, delay)       = Untuk belok kiri di persimpangan
// FBL_turnR(speed1, speed2, delay)       = Untuk belok kanan di persimpangan
// FBL_blind(speed)                       = Maju tanpa membaca garis sampai simpang
// FBL_box(speed1, speed2)                = Maju di antara dua garis paralel sampai simpang
// FBL_finish(speed)                      = Untuk menghentikan robot di garis finish
// FBL_uturn(speed, arah)                 = Putar balik 180 derajat (arah: ARAH_KIRI / ARAH_KANAN)
// FBL_deadEnd(speed1, speed2)            = Ikuti garis sampai buntu, lalu putar balik
// FBL_mazeStep(speed1, speed2, aturan)   = Satu langkah maze (ATURAN_KIRI / ATURAN_KANAN)
// FBL_mazeSolve(speed1, speed2, aturan)  = Jelajahi maze sampai finish sambil mencatat jalur
// FBL_mazeFast(speed1, speed2)           = Jalankan jalur tercepat hasil FBL_mazeSolve

// 🇲🇾 MELAYU
// FBL_sensor()                           = Untuk menentukur sensor IR (bunyi bip makin tinggi = makin banyak sensor kena garisan)
// FBL_start()                            = Menunggu sensor tengah kena garisan, kemudian mula
// FBL_straight(speed1, speed2, delay)    = Untuk menjalankan Line Follower
// FBL_spinL(speed1, speed2, delay)       = Untuk berpusing ke kiri apabila terdapat persimpangan
// FBL_spinR(speed1, speed2, delay)       = Untuk berpusing ke kanan apabila terdapat persimpangan
// FBL_turnL(speed1, speed2, delay)       = Untuk membelok ke kiri di persimpangan
// FBL_turnR(speed1, speed2, delay)       = Untuk membelok ke kanan di persimpangan
// FBL_blind(speed)                       = Maju tanpa membaca garisan sehingga persimpangan
// FBL_box(speed1, speed2)                = Maju di antara dua garisan selari sehingga persimpangan
// FBL_finish(speed)                      = Untuk menghentikan robot di garisan penamat
// FBL_uturn(speed, arah)                 = Pusing balik 180 darjah
// FBL_deadEnd(speed1, speed2)            = Ikut garisan sehingga buntu, kemudian pusing balik
// FBL_mazeStep(speed1, speed2, aturan)   = Satu langkah maze (peraturan kiri / kanan)
// FBL_mazeSolve(speed1, speed2, aturan)  = Jelajah maze sehingga penamat sambil merekod laluan
// FBL_mazeFast(speed1, speed2)           = Jalankan laluan terpantas hasil FBL_mazeSolve

// 🇹🇭 THAILAND
// FBL_sensor()                           = สำหรับปรับเทียบเซ็นเซอร์ IR (เสียงบี๊บสูงขึ้น = เซ็นเซอร์เจอเส้นมากขึ้น)
// FBL_start()                            = สำหรับรอให้เซ็นเซอร์กลางเจอเส้นแล้วเริ่มวิ่ง
// FBL_straight(speed1, speed2, delay)    = สำหรับการทำงานแบบ Line Follower
// FBL_spinL(speed1, speed2, delay)       = สำหรับหมุนซ้ายเมื่อพบทางแยก
// FBL_spinR(speed1, speed2, delay)       = สำหรับหมุนขวาเมื่อพบทางแยก
// FBL_turnL(speed1, speed2, delay)       = สำหรับเลี้ยวซ้ายที่ทางแยก
// FBL_turnR(speed1, speed2, delay)       = สำหรับเลี้ยวขวาที่ทางแยก
// FBL_blind(speed)                       = สำหรับวิ่งตรงโดยไม่อ่านเส้นจนถึงทางแยก
// FBL_box(speed1, speed2)                = สำหรับวิ่งระหว่างเส้นคู่ขนานจนถึงทางแยก
// FBL_finish(speed)                      = สำหรับหยุดหุ่นยนต์ที่เส้นชัย
// FBL_uturn(speed, dir)                  = สำหรับกลับตัว 180 องศา
// FBL_deadEnd(speed1, speed2)            = สำหรับตามเส้นจนถึงทางตันแล้วกลับตัว
// FBL_mazeStep(speed1, speed2, rule)     = สำหรับเดินเขาวงกต 1 ขั้นตอน (กฎมือซ้าย/ขวา)
// FBL_mazeSolve(speed1, speed2, rule)    = สำหรับสำรวจเขาวงกตจนถึงเส้นชัยและบันทึกเส้นทาง
// FBL_mazeFast(speed1, speed2)           = สำหรับวิ่งตามเส้นทางที่สั้นที่สุดที่บันทึกไว้

// 🇻🇳 VIỆT NAM
// FBL_sensor()                           = Dùng để hiệu chỉnh cảm biến IR (tiếng bíp càng cao = càng nhiều cảm biến thấy vạch)
// FBL_start()                            = Dùng để chờ cảm biến giữa thấy vạch rồi bắt đầu chạy
// FBL_straight(speed1, speed2, delay)    = Dùng để chạy Line Follower
// FBL_spinL(speed1, speed2, delay)       = Dùng để quay trái khi gặp giao lộ
// FBL_spinR(speed1, speed2, delay)       = Dùng để quay phải khi gặp giao lộ
// FBL_turnL(speed1, speed2, delay)       = Dùng để rẽ trái tại giao lộ
// FBL_turnR(speed1, speed2, delay)       = Dùng để rẽ phải tại giao lộ
// FBL_blind(speed)                       = Dùng để chạy thẳng không đọc vạch cho tới giao lộ
// FBL_box(speed1, speed2)                = Dùng để chạy giữa hai vạch song song cho tới giao lộ
// FBL_finish(speed)                      = Dùng để dừng robot tại vạch đích
// FBL_uturn(speed, dir)                  = Dùng để quay đầu 180 độ
// FBL_deadEnd(speed1, speed2)            = Dùng để bám vạch tới ngõ cụt rồi quay đầu
// FBL_mazeStep(speed1, speed2, rule)     = Dùng để đi một bước trong mê cung (quy tắc tay trái/phải)
// FBL_mazeSolve(speed1, speed2, rule)    = Dùng để khám phá mê cung tới đích và ghi nhớ đường đi
// FBL_mazeFast(speed1, speed2)           = Dùng để chạy theo đường ngắn nhất đã lưu

#ifndef TRUE
#define TRUE  1
#endif
#ifndef FALSE
#define FALSE 0
#endif

// ========================================================
// 0. KONFIGURASI (semua angka yang perlu di-tuning ada di sini)
// ========================================================

// --- Hardware ---
#define PIN_BUZZER            6
#define IR_THRESHOLD          50
#define SPEED_MAKS            10      // skala speed 0..10
#define MS_MAKS               999     // batas durasi untuk mundur_milidetik()

// --- Bit sensor: bit0 = paling KANAN ... bit4 = paling KIRI ---
#define SENSOR_KANAN_LUAR     (1 << 0)   // s1
#define SENSOR_KANAN          (1 << 1)   // s2
#define SENSOR_TENGAH         (1 << 2)   // s3
#define SENSOR_KIRI           (1 << 3)   // s4
#define SENSOR_KIRI_LUAR      (1 << 4)   // s5

// --- Waktu & kecepatan (tuning) ---
#define KECEPATAN_CARI        5       // speed saat mencari garis
#define KECEPATAN_SCAN        4       // speed saat maju memindai simpang (maze)
#define REM_MS                25      // durasi rem aktif (lurus)
#define REM_PUTAR_MS          15      // durasi rem aktif (putar)
#define TIMEOUT_CARI_MS       1500    // batas waktu cari garis
#define TIMEOUT_LEPAS_MS      300     // batas waktu lepas dari garis lama
#define TIMEOUT_BUTA_MS       3000    // batas waktu maju buta
#define TIMEOUT_BOX_MS        5000    // batas waktu jalan di antara garis paralel
#define MUNDUR_SPIN_MS        100     // mundur sebelum spin (0 = nonaktif)
#define MAJU_SIMPANG_MS       120     // maju agar as roda tepat di tengah simpang (maze)
#define UTURN_LEPAS_MS        300     // putar buta awal saat putar balik
#define BUNTU_MS              40      // garis hilang selama ini = buntu
#define KALIBRASI_MS          5000    // durasi FBL_sensor()
#define START_STABIL_MS       100     // sensor tengah harus stabil selama ini saat start
#define FINISH_MIN_SENSOR     5       // jumlah sensor hitam saat scan = area finish

// --- Line follower ---
#define TURBO_MIN_LURUS       50      // lurus berapa siklus sebelum turbo aktif
#define TURBO_MAKS_HITUNG     1000    // batas hitungan (cegah overflow int)
#define TURBO_TAMBAHAN        2       // tambahan speed turbo
#define TAJAM_PASANGAN_TENGAH 0       // 1 = s3+s2 / s3+s4 dianggap tikungan tajam (perilaku lama)

// --- Maze ---
#define MAX_JEJAK             40      // kapasitas catatan jalur

// ========================================================
// Kode aksi, arah, hasil
// ========================================================
#define LURUS_I     0
#define BELOK_L     1
#define BELOK_R     2
#define PUTAR_R     3
#define PUTAR_L     4
#define TAJAM_R     5
#define TAJAM_L     6
#define BERHENTI    7

#define ARAH_KIRI   (-1)
#define ARAH_TENGAH 0
#define ARAH_KANAN  1

#define KEJADIAN_SIMPANG  1
#define KEJADIAN_BUNTU    2

#define ATURAN_KIRI   0      // left-hand rule
#define ATURAN_KANAN  1      // right-hand rule

#define SIMPANG_KIRI    0x01
#define SIMPANG_LURUS   0x02
#define SIMPANG_KANAN   0x04

#define MODE_JELAJAH  0
#define MODE_CEPAT    1

#define HASIL_SIMPANG 0
#define HASIL_BUNTU   1
#define HASIL_FINISH  2
#define HASIL_ERROR   3

// Makro pembantu
#define MOTOR_L(arah, spd)  dc_motor(LEFT_MOTOR_1,  (arah), (spd))
#define MOTOR_R(arah, spd)  dc_motor(RIGHT_MOTOR_1, (arah), (spd))
#define TUNDA_MS(x)         delay(0, 0, 0, (x))

// Variabel global (memori & riwayat kontrol robot)
int arah_terakhir = 0;     // 1 = terakhir ke kanan, -1 = ke kiri, 0 = lurus
int hitung_lurus  = 0;

// Catatan jalur maze
char          jejak[MAX_JEJAK];
unsigned char jumlah_jejak  = 0;
unsigned char indeks_replay = 0;

// ========================================================
// 1. SENSOR (BINER)
// ========================================================

unsigned char baca_semua_sensor_hitam(void) {
    unsigned char hasil = 0;
    if (ir_Modul(1, IR_THRESHOLD, SENSE) == FALSE) hasil |= SENSOR_KANAN_LUAR;
    if (ir_Modul(2, IR_THRESHOLD, SENSE) == FALSE) hasil |= SENSOR_KANAN;
    if (ir_Modul(3, IR_THRESHOLD, SENSE) == FALSE) hasil |= SENSOR_TENGAH;
    if (ir_Modul(4, IR_THRESHOLD, SENSE) == FALSE) hasil |= SENSOR_KIRI;
    if (ir_Modul(5, IR_THRESHOLD, SENSE) == FALSE) hasil |= SENSOR_KIRI_LUAR;
    return hasil;
}

unsigned char periksa_sensor_tengah_hitam(void) {
    return (ir_Modul(3, IR_THRESHOLD, SENSE) == FALSE) ? TRUE : FALSE;
}

unsigned char hitung_sensor_hitam(unsigned char sensor_byte) {
    unsigned char jumlah = 0;
    unsigned char i;
    for (i = 0; i < 5; i++) {
        if (sensor_byte & (1 << i)) jumlah++;
    }
    return jumlah;
}

// Simpang = minimal 3 dari 5 sensor kena hitam
unsigned char periksa_kondisi_break_hitam(unsigned char sensor_byte) {
    return (hitung_sensor_hitam(sensor_byte) >= 3) ? TRUE : FALSE;
}

// Garis hilang = semua sensor putih
unsigned char periksa_garis_hilang(unsigned char sensor_byte) {
    return (sensor_byte == 0) ? TRUE : FALSE;
}

// Baca ulang sebentar untuk memastikan simpang bukan noise
unsigned char simpang_terkonfirmasi(void) {
    TUNDA_MS(2);
    return periksa_kondisi_break_hitam(baca_semua_sensor_hitam());
}

// Tikungan tajam: garis menempel di sisi luar
unsigned char periksa_tikungan_tajam_45(unsigned char sensor_byte) {
    unsigned char s1 = (sensor_byte & SENSOR_KANAN_LUAR) ? 1 : 0;
    unsigned char s2 = (sensor_byte & SENSOR_KANAN)      ? 1 : 0;
    unsigned char s3 = (sensor_byte & SENSOR_TENGAH)     ? 1 : 0;
    unsigned char s4 = (sensor_byte & SENSOR_KIRI)       ? 1 : 0;
    unsigned char s5 = (sensor_byte & SENSOR_KIRI_LUAR)  ? 1 : 0;

    if ((s1 + s2 + s3 + s4 + s5) == 2) {
        if (s1 && s2) return TAJAM_R;
        if (s4 && s5) return TAJAM_L;
        if (s3 && s1) return TAJAM_R;
        if (s3 && s5) return TAJAM_L;
#if TAJAM_PASANGAN_TENGAH
        if (s3 && s2) return TAJAM_R;
        if (s3 && s4) return TAJAM_L;
#endif
    }
    return LURUS_I;
}

// ========================================================
// 2. SAFETY INPUT, MOTOR & PENGEREMAN
// ========================================================

char batasi_speed(char speed) {
    if (speed > SPEED_MAKS) return SPEED_MAKS;
    if (speed < 0) return 0;
    return speed;
}

int batasi_ms(int ms) {
    if (ms > MS_MAKS) return MS_MAKS;
    if (ms < 0) return 0;
    return ms;
}

void berhenti_motor(void) {
    MOTOR_L(STOP_DIRECTION, 0);
    MOTOR_R(STOP_DIRECTION, 0);
}

// Rem untuk gerak lurus: dorong mundur sebentar
void rem_aktif(char speed_terakhir) {
    char speed_sentak = batasi_speed(speed_terakhir);
    if (speed_sentak == 0) {
        berhenti_motor();
        return;
    }
    MOTOR_L(BACKWARD_DIRECTION, speed_sentak);
    MOTOR_R(BACKWARD_DIRECTION, speed_sentak);
    TUNDA_MS(REM_MS);
    berhenti_motor();
}

// Rem untuk gerak putar: putar balik arah sebentar
// arah = arah putaran yang SEDANG berjalan
void rem_putar(int arah, char speed) {
    speed = batasi_speed(speed);
    if (speed == 0) {
        berhenti_motor();
        return;
    }
    if (arah == ARAH_KANAN) {          // sedang putar kanan -> rem dengan putar kiri
        MOTOR_L(BACKWARD_DIRECTION, speed);
        MOTOR_R(FORWARD_DIRECTION,  speed);
    } else {                           // sedang putar kiri -> rem dengan putar kanan
        MOTOR_L(FORWARD_DIRECTION,  speed);
        MOTOR_R(BACKWARD_DIRECTION, speed);
    }
    TUNDA_MS(REM_PUTAR_MS);
    berhenti_motor();
}

void eksekusi_aksi_robot(unsigned char aksi, char speed) {
    speed = batasi_speed(speed);

    switch (aksi) {
        case LURUS_I:
            MOTOR_L(FORWARD_DIRECTION, speed);
            MOTOR_R(FORWARD_DIRECTION, speed);
            break;
        case BELOK_L:
            MOTOR_L(STOP_DIRECTION, 0);
            MOTOR_R(FORWARD_DIRECTION, speed);
            break;
        case BELOK_R:
            MOTOR_L(FORWARD_DIRECTION, speed);
            MOTOR_R(STOP_DIRECTION, 0);
            break;
        case PUTAR_L:
            MOTOR_L(BACKWARD_DIRECTION, speed);
            MOTOR_R(FORWARD_DIRECTION, speed);
            break;
        case PUTAR_R:
            MOTOR_L(FORWARD_DIRECTION, speed);
            MOTOR_R(BACKWARD_DIRECTION, speed);
            break;
        case TAJAM_L:
            MOTOR_L(BACKWARD_DIRECTION, speed / 2);
            MOTOR_R(FORWARD_DIRECTION, speed);
            break;
        case TAJAM_R:
            MOTOR_L(FORWARD_DIRECTION, speed);
            MOTOR_R(BACKWARD_DIRECTION, speed / 2);
            break;
        default:
            berhenti_motor();
            break;
    }
}

void putar_di_tempat(int arah, char speed) {
    if (arah == ARAH_KANAN) eksekusi_aksi_robot(PUTAR_R, speed);

    if (arah == ARAH_KIRI)

                        eksekusi_aksi_robot(PUTAR_L, speed);
}

// ========================================================
// 3. AUDIO (bip & musik)
// ========================================================

void bip_simpang_dua_kali(void) {
    tone(PIN_BUZZER, 900, 40);
    TUNDA_MS(50);
    tone(PIN_BUZZER, 900, 40);
}

void bip_error(void) {
    tone(PIN_BUZZER, 300, 400);
}

void mainkan_musik_pembuka(void) {
    tone(PIN_BUZZER, 523, 100);  TUNDA_MS(120);
    tone(PIN_BUZZER, 659, 100);  TUNDA_MS(120);
    tone(PIN_BUZZER, 784, 100);  TUNDA_MS(120);
    tone(PIN_BUZZER, 1047, 250); TUNDA_MS(300);
}

void mainkan_musik_penutup(void) {
    tone(PIN_BUZZER, 784, 80);   TUNDA_MS(100);
    tone(PIN_BUZZER, 784, 80);   TUNDA_MS(100);
    tone(PIN_BUZZER, 784, 80);   TUNDA_MS(100);
    tone(PIN_BUZZER, 1047, 300); TUNDA_MS(350);
}

// ========================================================
// 4. KOREKSI PINTAR & NAVIGASI MODULAR
// ========================================================

// Mencari garis berdasarkan arah_terakhir. Berhenti saat sensor tengah kena hitam.
// (Perilaku sama dengan versi lama, tetapi rem sesuai jenis gerakan.)
void cari_garis_pintar(char speed_cari) {
    int arah = arah_terakhir;      // simpan, karena akan di-reset di akhir
    int counter = 0;
    speed_cari = batasi_speed(speed_cari);

    tone(PIN_BUZZER, 600, 100);

    while (1) {
        if (periksa_sensor_tengah_hitam() == TRUE) {
            if (arah == ARAH_TENGAH) rem_aktif(speed_cari);
            else                     rem_putar(arah, speed_cari);
            break;
        }

        if (counter >= TIMEOUT_CARI_MS) {
            bip_error();
            berhenti_motor();
            break;
        }

        if (arah == ARAH_KANAN) {
            eksekusi_aksi_robot(PUTAR_R, speed_cari);
        } else if (arah == ARAH_KIRI) {
            eksekusi_aksi_robot(PUTAR_L, speed_cari);
        } else {
            eksekusi_aksi_robot(LURUS_I, speed_cari / 2);
        }

        TUNDA_MS(1);
        counter++;
    }
    arah_terakhir = ARAH_TENGAH;
}

// Putar di tempat sampai sensor tengah menemukan garis.
// lepas_dulu = TRUE : jika sensor tengah sedang di atas garis, putar dulu sampai lepas,
//                     baru cari garis berikutnya (dipakai maze & putar balik).
// return TRUE jika garis ditemukan, FALSE jika timeout.
unsigned char putar_sampai_garis(int arah, char speed, unsigned char lepas_dulu) {
    int counter = 0;
    speed = batasi_speed(speed);

    if (lepas_dulu == TRUE) {
        while (periksa_sensor_tengah_hitam() == TRUE) {
            if (counter >= TIMEOUT_LEPAS_MS) break;
            putar_di_tempat(arah, speed);
            TUNDA_MS(1);
            counter++;
        }
    }

    counter = 0;
    while (periksa_sensor_tengah_hitam() == FALSE) {
        if (counter >= TIMEOUT_CARI_MS) {
            berhenti_motor();
            bip_error();
            return FALSE;
        }
        putar_di_tempat(arah, speed);
        TUNDA_MS(1);
        counter++;
    }

    rem_putar(arah, speed);
    return TRUE;
}

void mundur_milidetik(char speed, int durasi_ms) {
    speed = batasi_speed(speed);
    durasi_ms = batasi_ms(durasi_ms);
    if (speed == 0 || durasi_ms == 0) return;

    MOTOR_L(BACKWARD_DIRECTION, speed);
    MOTOR_R(BACKWARD_DIRECTION, speed);
    TUNDA_MS(durasi_ms);
    berhenti_motor();
}

// Maju tanpa membaca garis sampai ketemu simpang.
// Jika saat mulai masih berada di atas simpang, keluar dulu agar tidak langsung berhenti.
void maju_buta_sampai_simpang_hitam(char speed) {
    int counter = 0;
    speed = batasi_speed(speed);

    eksekusi_aksi_robot(LURUS_I, speed);

    // Fase 1: keluar dari simpang yang sedang diinjak
    while (periksa_kondisi_break_hitam(baca_semua_sensor_hitam()) == TRUE) {
        if (counter >= TIMEOUT_BUTA_MS) break;
        TUNDA_MS(1);
        counter++;
    }

    // Fase 2: maju sampai simpang berikutnya
    while (1) {
        if (periksa_kondisi_break_hitam(baca_semua_sensor_hitam()) == TRUE &&
            simpang_terkonfirmasi() == TRUE) break;

        if (counter >= TIMEOUT_BUTA_MS) {
            bip_error();
            break;
        }
        TUNDA_MS(1);
        counter++;
    }
    rem_aktif(speed);
    arah_terakhir = ARAH_TENGAH;
}

// Maju di antara dua garis paralel (s1 dan s5 menempel di garis kiri-kanan) sampai simpang
void maju_garis_paralel_sampai_simpang_hitam(char speed_lurus, char speed_koreksi) {
    int memori_paralel = 0;
    int counter = 0;
    unsigned char sensor, s1, s5;

    speed_lurus   = batasi_speed(speed_lurus);
    speed_koreksi = batasi_speed(speed_koreksi);

    while (1) {
        sensor = baca_semua_sensor_hitam();
        if (periksa_kondisi_break_hitam(sensor) == TRUE &&
            simpang_terkonfirmasi() == TRUE) break;

        if (counter >= TIMEOUT_BOX_MS) {
            bip_error();
            break;
        }

        s1 = (sensor & SENSOR_KANAN_LUAR) ? TRUE : FALSE;
        s5 = (sensor & SENSOR_KIRI_LUAR)  ? TRUE : FALSE;

        if (s1 == TRUE && s5 == TRUE) {
            eksekusi_aksi_robot(LURUS_I, speed_lurus);
            memori_paralel = 0;
        }
        else if (s1 == TRUE && s5 == FALSE) {
            eksekusi_aksi_robot(BELOK_L, speed_lurus);
            memori_paralel = -1;
        }
        else if (s1 == FALSE && s5 == TRUE) {
            eksekusi_aksi_robot(BELOK_R, speed_lurus);
            memori_paralel = 1;
        }
        else {
            if (memori_paralel == -1)      eksekusi_aksi_robot(PUTAR_L, speed_koreksi);
            else if (memori_paralel == 1)  eksekusi_aksi_robot(PUTAR_R, speed_koreksi);
            else                           eksekusi_aksi_robot(LURUS_I, speed_lurus / 2);
        }

        TUNDA_MS(1);
        counter++;
    }
    rem_aktif(speed_lurus);
    arah_terakhir = ARAH_TENGAH;
}

// ========================================================
// 5. KALIBRASI SENSOR
// ========================================================

void jalankan_kalibrasi_sensor_hitam(void) {
    unsigned char jumlah = hitung_sensor_hitam(baca_semua_sensor_hitam());
    if (jumlah > 0) {
        tone(PIN_BUZZER, 600 + (jumlah * 100), 30);   // makin banyak sensor kena = makin tinggi
        TUNDA_MS(40);
    }
}

void FBL_sensor(void) {
    int sisa_ms = KALIBRASI_MS;
    unsigned char jumlah;

    mainkan_musik_pembuka();

    // Hitung berdasarkan waktu nyata (bukan jumlah putaran loop)
    while (sisa_ms > 0) {
        jumlah = hitung_sensor_hitam(baca_semua_sensor_hitam());
        if (jumlah > 0) {
            tone(PIN_BUZZER, 600 + (jumlah * 100), 30);
            TUNDA_MS(40);
            sisa_ms -= 40;
        } else {
            TUNDA_MS(1);
            sisa_ms -= 1;
        }
    }
    mainkan_musik_penutup();
}

// ========================================================
// 6. START & FINISH
// ========================================================

void FBL_start(void) {
    int stabil = 0;

    berhenti_motor();
    tone(PIN_BUZZER, 1000, 150);

    // Sensor tengah harus kena garis dan stabil sebelum start (anti false-trigger)
    while (stabil < START_STABIL_MS) {
        if (periksa_sensor_tengah_hitam() == TRUE) stabil++;
        else                                       stabil = 0;
        TUNDA_MS(1);
    }

    tone(PIN_BUZZER, 800, 80);  TUNDA_MS(100);
    tone(PIN_BUZZER, 900, 80);  TUNDA_MS(100);
    tone(PIN_BUZZER, 1200, 200);
    delay(0, 0, 1, 0);
}

void kondisi_finish(void) {
    while (1) {
        berhenti_motor();
        TUNDA_MS(10);
    }
}

// ========================================================
// 7. CORE LINE FOLLOWER (VERSI TURBO)
// ========================================================

// Versi yang menerima data sensor (tidak baca ulang -> loop lebih cepat & konsisten)
void jalankan_line_follower_sensor(unsigned char sensor, char speed1, char speed2) {
    unsigned char cek_tajam;
    unsigned char s1, s2, s3, s4, s5;
    char speed_turbo;

    speed1 = batasi_speed(speed1);
    speed2 = batasi_speed(speed2);

    cek_tajam = periksa_tikungan_tajam_45(sensor);
    if (cek_tajam != LURUS_I) {
        hitung_lurus = 0;
        eksekusi_aksi_robot(cek_tajam, speed1);
        arah_terakhir = (cek_tajam == TAJAM_R) ? ARAH_KANAN : ARAH_KIRI;
        return;
    }

    s1 = (sensor & SENSOR_KANAN_LUAR) ? TRUE : FALSE;
    s2 = (sensor & SENSOR_KANAN)      ? TRUE : FALSE;
    s3 = (sensor & SENSOR_TENGAH)     ? TRUE : FALSE;
    s4 = (sensor & SENSOR_KIRI)       ? TRUE : FALSE;
    s5 = (sensor & SENSOR_KIRI_LUAR)  ? TRUE : FALSE;

    if (s3 == TRUE && s2 == FALSE && s4 == FALSE) {
        if (hitung_lurus < TURBO_MAKS_HITUNG) hitung_lurus++;   // cegah overflow
        speed_turbo = speed2;
        if (hitung_lurus > TURBO_MIN_LURUS) {
            speed_turbo = batasi_speed(speed2 + TURBO_TAMBAHAN);
        }
        eksekusi_aksi_robot(LURUS_I, speed_turbo);
        arah_terakhir = ARAH_TENGAH;
    }
    else if (s2 == TRUE) {
        hitung_lurus = 0;
        eksekusi_aksi_robot(BELOK_R, speed2);
        arah_terakhir = ARAH_KANAN;
    }
    else if (s4 == TRUE) {
        hitung_lurus = 0;
        eksekusi_aksi_robot(BELOK_L, speed2);
        arah_terakhir = ARAH_KIRI;
    }
    else if (s1 == TRUE) {
        hitung_lurus = 0;
        eksekusi_aksi_robot(PUTAR_R, speed1);
        arah_terakhir = ARAH_KANAN;
    }
    else if (s5 == TRUE) {
        hitung_lurus = 0;
        eksekusi_aksi_robot(PUTAR_L, speed1);
        arah_terakhir = ARAH_KIRI;
    }
    else {
        hitung_lurus = 0;
        if (arah_terakhir == ARAH_KANAN)      eksekusi_aksi_robot(BELOK_R, speed2);
        else if (arah_terakhir == ARAH_KIRI)  eksekusi_aksi_robot(BELOK_L, speed2);
        else                                  eksekusi_aksi_robot(LURUS_I, speed2 / 2);
    }
}

void jalankan_line_follower_hitam(char speed1, char speed2) {
    jalankan_line_follower_sensor(baca_semua_sensor_hitam(), speed1, speed2);
}

// Ikuti garis sampai ada kejadian.
// cek_buntu = TRUE : berhenti juga jika garis hilang (buntu).
// return KEJADIAN_SIMPANG atau KEJADIAN_BUNTU.
unsigned char ikuti_garis(char speedTurn, char speedStraight, unsigned char cek_buntu) {
    int hitung_hilang = 0;
    unsigned char sensor;

    while (1) {
        sensor = baca_semua_sensor_hitam();

        if (periksa_kondisi_break_hitam(sensor) == TRUE &&
            simpang_terkonfirmasi() == TRUE) {
            return KEJADIAN_SIMPANG;
        }

        if (cek_buntu == TRUE) {
            if (periksa_garis_hilang(sensor) == TRUE) {
                hitung_hilang++;
                if (hitung_hilang >= BUNTU_MS) return KEJADIAN_BUNTU;
                TUNDA_MS(1);
            } else {
                hitung_hilang = 0;
            }
        }

        jalankan_line_follower_sensor(sensor, speedTurn, speedStraight);
    }
}

// ========================================================
// 8. FUNGSI STRATEGI NAVIGASI (FBL)
// ========================================================

void FBL_straight(char speedTurn, char speedStraight, int mseconds) {
    ikuti_garis(speedTurn, speedStraight, TRUE);
    // Set gerak lurus dulu, supaya robot tidak ngawur selama bip berbunyi
    eksekusi_aksi_robot(LURUS_I, speedStraight);
    bip_simpang_dua_kali();
    if (mseconds > 0) TUNDA_MS(mseconds);
}

void FBL_turnR(char speedTurn, char speedStraight, int mseconds) {
    ikuti_garis(speedTurn, speedStraight, TRUE);
    rem_aktif(speedStraight);
    bip_simpang_dua_kali();
    arah_terakhir = ARAH_KANAN;
    eksekusi_aksi_robot(BELOK_R, speedStraight);
    if (mseconds > 0) TUNDA_MS(mseconds);
    cari_garis_pintar(KECEPATAN_CARI);
}

void FBL_turnL(char speedTurn, char speedStraight, int mseconds) {
    ikuti_garis(speedTurn, speedStraight, TRUE);
    rem_aktif(speedStraight);
    bip_simpang_dua_kali();
    arah_terakhir = ARAH_KIRI;
    eksekusi_aksi_robot(BELOK_L, speedStraight);
    if (mseconds > 0) TUNDA_MS(mseconds);
    cari_garis_pintar(KECEPATAN_CARI);
}

void FBL_spinR(char speedTurn, char speedStraight, int mseconds) {
    ikuti_garis(speedTurn, speedStraight, FALSE);
    rem_aktif(speedStraight);
    bip_simpang_dua_kali();
    if (MUNDUR_SPIN_MS > 0) mundur_milidetik(KECEPATAN_CARI, MUNDUR_SPIN_MS);
    arah_terakhir = ARAH_KANAN;
    eksekusi_aksi_robot(PUTAR_R, speedStraight);
    if (mseconds > 0) TUNDA_MS(mseconds);
    cari_garis_pintar(KECEPATAN_CARI);
}

void FBL_spinL(char speedTurn, char speedStraight, int mseconds) {
    ikuti_garis(speedTurn, speedStraight, FALSE);
    rem_aktif(speedStraight);
    bip_simpang_dua_kali();
    if (MUNDUR_SPIN_MS > 0) mundur_milidetik(KECEPATAN_CARI, MUNDUR_SPIN_MS);
    arah_terakhir = ARAH_KIRI;
    eksekusi_aksi_robot(PUTAR_L, speedStraight);
    if (mseconds > 0) TUNDA_MS(mseconds);
    cari_garis_pintar(KECEPATAN_CARI);
}

void FBL_blind(char speed) {
    maju_buta_sampai_simpang_hitam(speed);
}

void FBL_box(char speedTurn, char speedStraight) {
    maju_garis_paralel_sampai_simpang_hitam(speedTurn, speedStraight);
}

void FBL_finish(char speed) {
    rem_aktif(speed);
    tone(PIN_BUZZER, 1200, 500);
    kondisi_finish();
}

// ========================================================
// 9. FUNGSI BARU : PUTAR BALIK & BUNTU
// ========================================================

// Putar balik 180 derajat di tempat sampai sensor tengah menemukan garis.
// Menggantikan fungsi lama mundur(int,int) yang bermasalah.
// arah = ARAH_KIRI atau ARAH_KANAN. return TRUE jika berhasil.
void FBL_uturn(char speed, int arah) {
    speed = batasi_speed(speed);
    putar_di_tempat(arah, speed);
    TUNDA_MS(UTURN_LEPAS_MS);                      // lepas dari garis/ujung buntu
    putar_sampai_garis(arah, speed, TRUE);
}

// Ikuti garis; jika garis habis (buntu) langsung putar balik.
// return KEJADIAN_BUNTU (sudah putar balik) atau KEJADIAN_SIMPANG (berhenti di simpang).
void FBL_deadEnd(char speedTurn, char speedStraight) {
    unsigned char kejadian = ikuti_garis(speedTurn, speedStraight, TRUE);
    rem_aktif(speedStraight);

    if (kejadian == KEJADIAN_BUNTU) {
        tone(PIN_BUZZER, 400, 200);
        FBL_uturn(speedTurn, ARAH_KIRI);
    } else {
        bip_simpang_dua_kali();
    }
    (void)kejadian;
}

// ========================================================
// 10. FUNGSI BARU : MAZE SOLVER + JALUR TERCEPAT
// ========================================================
//
// Alur FBL_mazeStep():
//   1. Ikuti garis sampai simpang atau buntu.
//   2. Maju pelan MAJU_SIMPANG_MS sambil memindai: sensor luar kiri/kanan
//      menandakan cabang kiri/kanan, sensor tengah di akhir menandakan jalan lurus.
//   3. Pilih langkah (aturan tangan kiri / kanan) dan putar di tempat.
//   4. Catat langkah. Setiap ada pola X-B-Y (putar balik di tengah)
//      dipersingkat otomatis -> jalur tercepat.
// Catatan: MAJU_SIMPANG_MS harus di-tuning sampai as roda tepat di tengah simpang.

// Sudut tiap langkah untuk simplifikasi jalur
int sudut_langkah(char langkah) {
    if (langkah == 'L') return 270;
    if (langkah == 'R') return 90;
    if (langkah == 'B') return 180;
    return 0;                       // 'S'
}

// Dipanggil setelah langkah baru dicatat. Jika pola X-B-Y, ganti dengan satu langkah.
void sederhanakan_jejak(void) {
    int total;
    unsigned char i;
    char baru;

    if (jumlah_jejak < 3) return;
    if (jejak[jumlah_jejak - 2] != 'B') return;

    total = 0;
    for (i = 1; i <= 3; i++) {
        total += sudut_langkah(jejak[jumlah_jejak - i]);
    }
    total = total % 360;

    if (total == 0)        baru = 'S';
    else if (total == 90)  baru = 'R';
    else if (total == 180) baru = 'B';
    else                   baru = 'L';

    jumlah_jejak -= 2;
    jejak[jumlah_jejak - 1] = baru;
}

void catat_langkah(char langkah) {
    if (jumlah_jejak >= MAX_JEJAK) {
        bip_error();                // memori jalur penuh
        return;
    }
    jejak[jumlah_jejak] = langkah;
    jumlah_jejak++;
    sederhanakan_jejak();
}

void FBL_mazeReset(void) {
    jumlah_jejak  = 0;
    indeks_replay = 0;
}

// Maju pelan melewati simpang sambil mengumpulkan data sensor.
// return gabungan (OR) semua pembacaan sensor; sensor_akhir = pembacaan setelah berhenti.
unsigned char scan_simpang(char speed, unsigned char *sensor_akhir) {
    unsigned char acc = 0;
    int t;

    eksekusi_aksi_robot(LURUS_I, speed);
    for (t = 0; t < MAJU_SIMPANG_MS; t++) {
        acc |= baca_semua_sensor_hitam();
        TUNDA_MS(1);
    }
    rem_aktif(speed);
    *sensor_akhir = baca_semua_sensor_hitam();
    return acc;
}

// Ubah hasil scan menjadi pilihan jalan (bitmask SIMPANG_*)
unsigned char klasifikasi_simpang(unsigned char acc, unsigned char sensor_akhir) {
    unsigned char opsi = 0;
    if (acc & SENSOR_KIRI_LUAR)        opsi |= SIMPANG_KIRI;
    if (acc & SENSOR_KANAN_LUAR)       opsi |= SIMPANG_KANAN;
    if (sensor_akhir & SENSOR_TENGAH)  opsi |= SIMPANG_LURUS;
    return opsi;
}

// Pilih langkah: 'L', 'S', 'R' atau 'B'
char pilih_langkah(unsigned char opsi, unsigned char aturan) {
    if (aturan == ATURAN_KIRI) {
        if (opsi & SIMPANG_KIRI)  return 'L';
        if (opsi & SIMPANG_LURUS) return 'S';
        if (opsi & SIMPANG_KANAN) return 'R';
    } else {
        if (opsi & SIMPANG_KANAN) return 'R';
        if (opsi & SIMPANG_LURUS) return 'S';
        if (opsi & SIMPANG_KIRI)  return 'L';
    }
    return 'B';
}

char ambil_langkah_replay(void) {
    if (indeks_replay >= jumlah_jejak) return 0;
    return jejak[indeks_replay++];
}

unsigned char eksekusi_langkah(char langkah, char speedTurn) {
    switch (langkah) {
        case 'S': return TRUE;
        case 'L': return putar_sampai_garis(ARAH_KIRI,  speedTurn, TRUE);
        case 'R': return putar_sampai_garis(ARAH_KANAN, speedTurn, TRUE);
        case 'B': return putar_sampai_garis(ARAH_KIRI,  speedTurn, TRUE);
    }
    return FALSE;
}

// Satu langkah maze (internal, mendukung mode jelajah & mode cepat)
unsigned char maze_langkah(char speedTurn, char speedStraight, unsigned char aturan, unsigned char mode) {
    unsigned char kejadian, acc, akhir, opsi;
    unsigned char hasil = HASIL_SIMPANG;
    char langkah;

    kejadian = ikuti_garis(speedTurn, speedStraight, (mode == MODE_JELAJAH) ? TRUE : FALSE);
    rem_aktif(speedStraight);

    if (kejadian == KEJADIAN_BUNTU) {
        tone(PIN_BUZZER, 400, 200);
        langkah = 'B';
        hasil = HASIL_BUNTU;
    } else {
        bip_simpang_dua_kali();
        acc = scan_simpang(KECEPATAN_SCAN, &akhir);

        if (hitung_sensor_hitam(akhir) >= FINISH_MIN_SENSOR) {
            berhenti_motor();
            return HASIL_FINISH;
        }

        if (mode == MODE_JELAJAH) {
            opsi = klasifikasi_simpang(acc, akhir);
            langkah = pilih_langkah(opsi, aturan);
        } else {
            langkah = ambil_langkah_replay();
            if (langkah == 0) {             // catatan jalur habis tapi finish belum ketemu
                berhenti_motor();
                bip_error();
                return HASIL_ERROR;
            }
        }
    }

    if (mode == MODE_JELAJAH) catat_langkah(langkah);

    if (eksekusi_langkah(langkah, speedTurn) == FALSE) {
        return HASIL_ERROR;
    }
    arah_terakhir = ARAH_TENGAH;
    return hasil;
}

// Satu langkah penjelajahan maze. return HASIL_SIMPANG / HASIL_BUNTU / HASIL_FINISH / HASIL_ERROR
unsigned char FBL_mazeStep(char speedTurn, char speedStraight, unsigned char aturan) {
    return maze_langkah(speedTurn, speedStraight, aturan, MODE_JELAJAH);
}

// Jelajahi maze sampai finish. Jalur tercepat tersimpan otomatis di jejak[].
// return HASIL_FINISH jika berhasil, HASIL_ERROR jika gagal.
unsigned char FBL_mazeSolve(char speedTurn, char speedStraight, unsigned char aturan) {
    unsigned char hasil;

    FBL_mazeReset();
    while (1) {
        hasil = FBL_mazeStep(speedTurn, speedStraight, aturan);
        if (hasil == HASIL_FINISH || hasil == HASIL_ERROR) break;
    }
    berhenti_motor();
    if (hasil == HASIL_FINISH) mainkan_musik_penutup();
    return hasil;
}

// Jalankan jalur tercepat (letakkan robot kembali di start, panggil FBL_start() dulu).
// speed boleh dinaikkan dibanding saat menjelajah.
unsigned char FBL_mazeFast(char speedTurn, char speedStraight) {
    unsigned char hasil;

    indeks_replay = 0;
    while (1) {
        hasil = maze_langkah(speedTurn, speedStraight, ATURAN_KIRI, MODE_CEPAT);
        if (hasil == HASIL_FINISH || hasil == HASIL_ERROR) break;
    }
    berhenti_motor();
    if (hasil == HASIL_FINISH) mainkan_musik_penutup();
    return hasil;
}
`;
