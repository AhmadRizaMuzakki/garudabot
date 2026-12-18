import { MRT_X_INCLUDES, MRT_X_HEADER, MRT_X_RUNTIME } from "../maze-solving/MRT_X.js";
import { compileMainHat } from "../core/main-hat.js";

/**
 * Compiler blok MRT X.
 * Opcode katalog (`mrtx_Set_led`, ...) memakai runtime MRT_X (+ stub fitur lengkap).
 */
function menuField (block) {
    const keys = Object.keys(block.fields || {});
    if (!keys.length) return '0';
    return `${block.fields[keys[0]].value}`;
}

const EXTRA_STUBS = `
_Bool Digital_Read(uint8_t Inputn, _Bool state) {
    int pin = mrt_in_pin(Inputn);
    if (pin < 0) return 0;
    pinMode(pin, INPUT);
    _Bool level = ::digitalRead(pin) ? 1 : 0;
    return (level == state) ? 1 : 0;
}

_Bool Touch(uint8_t Inputn, _Bool state) {
    int pin = mrt_in_pin(Inputn);
    if (pin < 0) return 0;
    pinMode(pin, INPUT_PULLUP);
    _Bool pressed = (::digitalRead(pin) == LOW) ? 1 : 0;
    if (state == Pressed) return pressed;
    return pressed ? 0 : 1;
}

_Bool Key_On_Board(_Bool state) {
    /* libMRT_X: tombol on-board = PC2 (D18), aktif HIGH (tanpa pull-up). */
    const int pin = 18;
    pinMode(pin, INPUT);
    _Bool pressed = (::digitalRead(pin) == HIGH) ? 1 : 0;
    if (state == Pressed) return pressed;
    return pressed ? 0 : 1;
}

_Bool Mic(uint8_t Inputn, _Bool state) {
    return Analog_Read(Inputn, state, 500);
}

_Bool Cds(uint8_t Inputn, _Bool state, uint16_t value) {
    uint16_t mentah = Analog_Read_basis(Inputn);
    if (state == Light) return mentah >= value ? 1 : 0;
    return mentah < value ? 1 : 0;
}

static uint8_t mrtx_remocon_id = 1;
void Set_Local_Remocon(uint16_t id) {
    if (id >= 1 && id <= 8) mrtx_remocon_id = (uint8_t)id;
}

_Bool Remocon(uint8_t value) {
    (void)mrtx_remocon_id;
    /* Stub: hardware remocon IR board-spesifik. */
    (void)value;
    return 0;
}

/*
 * Jarak ultrasonik dalam cm, 9999 bila tidak ada echo.
 * Pin sama dengan libMRT_X (register langsung): trigger = PD5, echo = PA5.
 */
uint16_t Distance_compute(void) {
    const uint32_t batas_us = 30000;   /* lewat dari ini dianggap tanpa echo */

    DDRA &= ~0x20;                     /* PA5 = echo (input) */
    DDRD |= 0x20;                      /* PD5 = trigger (output) */

    /* Pulsa trigger 20 us. */
    PORTD &= ~0x20;
    delayMicroseconds(4);
    PORTD |= 0x20;
    delayMicroseconds(20);
    PORTD &= ~0x20;

    /* Tunggu echo naik, lalu ukur lebarnya. */
    uint32_t t0 = micros();
    while (!(PINA & 0x20)) {
        if ((uint32_t)(micros() - t0) > batas_us) return 9999;
    }
    uint32_t mulai = micros();
    while (PINA & 0x20) {
        if ((uint32_t)(micros() - mulai) > batas_us) return 9999;
    }
    uint32_t lebar_us = (uint32_t)(micros() - mulai);
    return (uint16_t)(lebar_us / (uint32_t)58);   /* 58 us per cm (pulang-pergi) */
}

/*
 * Perbandingan jarak, aturan sama dengan libMRT_X:
 *   More_than: jarak > value_M   Less_than: jarak < value_L
 *   Between:   value_M < jarak < value_L   Stadiometry: kembalikan jarak.
 */
uint16_t Ultrasonic(uint16_t value_M, uint8_t state, uint16_t value_L) {
    uint16_t d = Distance_compute();
    if (state == Stadiometry) return d;
    if (state == Less_than) return d < value_L ? 1 : 0;
    if (state == More_than) return d > value_M ? 1 : 0;
    if (state == Between) return (d > value_M && d < value_L) ? 1 : 0;
    return d;
}

char Gyro_GetData_Enable = 0;
Gyro_Data gyro_Data = {0};
Gyro_Data MPU6050_GET_Data(void) {
    Gyro_GetData_Enable = 1;
    return gyro_Data;
}

void Color_Sensor_Init(void) {}
void White_Balance(void) {}
uint8 Color_Sensor(Color color_data) {
    (void)color_data;
    return 0;
}
int Color_Sensor2(int vcolor) {
    (void)vcolor;
    return 0;
}

void RGB_LED(uint8 OUT, uint8 red_value, uint8 green_value, uint8 blue_value) {
    (void)OUT; (void)red_value; (void)green_value; (void)blue_value;
}

void LCD_Command(uint8_t Commands) { (void)Commands; }
void LCD_display_string(unsigned char x, _Bool y, char *s) { (void)x; (void)y; (void)s; }
void LCD_display_value(unsigned char x, _Bool y, unsigned int value) { (void)x; (void)y; (void)value; }
void OLED_CLS(void) {}
void OLED_ShowString(uint8_t Line, char ch[], uint8_t TextSize) { (void)Line; (void)ch; (void)TextSize; }

void Robotmotor(Robotmotor_ID ID, uint8_t SETID, Robotmotor_model mode, uint16_t TARGET_POSITION, uint16_t SPEED, uint8_t LSM_RED, uint8_t LSM_GREEN, uint8_t LSM_BLUE) {
    (void)ID; (void)SETID; (void)mode; (void)TARGET_POSITION; (void)SPEED;
    (void)LSM_RED; (void)LSM_GREEN; (void)LSM_BLUE;
}

uint8_t Line_Sensor_GetValue(void) {
    uint8_t bits = 0;
    for (uint8_t i = 0; i < 5; i++) {
        uint16_t v = Analog_Read_basis(IN1 + i);
        uint16_t thr = status_kalibrasi_aktif ? (uint16_t)threshold_sensor[i] : (uint16_t)IR_THRESHOLD;
        if (v < thr) bits |= (1 << i);
    }
    return bits;
}

_Bool Line_Sensor_JudgeState(SensorState OutLeftState, SensorState LeftState, SensorState MiddleState, SensorState RightState, SensorState OutRightState) {
    uint8_t bits = Line_Sensor_GetValue();
    SensorState want[5] = {OutLeftState, LeftState, MiddleState, RightState, OutRightState};
    for (uint8_t i = 0; i < 5; i++) {
        if (want[i] == Indeterminate) continue;
        SensorState got = (bits & (1 << i)) ? Black : White;
        if (got != want[i]) return 0;
    }
    return 1;
}
`;

function escapeCString (s) {
    return String(s)
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"')
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '');
}

export const methods = {
    menu (block, name, fallback) {
        if (block.fields && block.fields[name]) return `${block.fields[name].value}`;
        const input = this.getInput && this.getInput(block, name);
        if (input !== null && input !== undefined && input !== '') return input;
        return fallback;
    },

    input (block, name, fallback) {
        const v = this.getInput(block, name);
        return v === null || v === undefined || v === '' ? fallback : v;
    },

    ensureMrtx () {
        this.mrtxActive = true;
        if (this.previewMode) return;
        this.includes.add(MRT_X_INCLUDES);
        this.includes.add(MRT_X_HEADER);
        this.globals.add(MRT_X_RUNTIME);
        this.globals.add(EXTRA_STUBS);
        this.setups.add('MCU_Initialization();');
    },

    handleMain (block) {
        this.ensureMrtx();
        return compileMainHat(this, block);
    },

    handleSetMotor (block) {
        this.ensureMrtx();
        const dir = this.menu(block, 'DIR', '1');
        // Clamp speed to 0..20; forward => +speed, backward => -speed
        const speed = `constrain((int)(${this.input(block, 'SPEED', '0')}), 0, 20)`;
        return `DC_Motor(${this.menu(block, 'MOTOR', '0')}, (${dir}) * ${speed});\n`;
    },

    handleSetServo (block) {
        this.ensureMrtx();
        return `Servo_Motor(${this.menu(block, 'PIN', '1')}, ${this.input(block, 'ANGLE', '90')});\n`;
    },

    handleSetLsm (block) {
        this.ensureMrtx();
        return `Robotmotor((Robotmotor_ID)${this.menu(block, 'ID', '1')}, ${this.input(block, 'SETID', '1')}, (Robotmotor_model)${this.menu(block, 'MODE', '0')}, ${this.input(block, 'POS', '0')}, ${this.input(block, 'SPEED', '50')}, ${this.input(block, 'R', '0')}, ${this.input(block, 'G', '0')}, ${this.input(block, 'B', '0')});\n`;
    },

    handleSetLed (block) {
        this.ensureMrtx();
        return `MRT_LED(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'STATE', '1')});\n`;
    },

    handleSetBuzzer (block) {
        this.ensureMrtx();
        return `Buzzer(${this.menu(block, 'STATE', '1')});\n`;
    },

    handleSetBuzzerTone (block) {
        this.ensureMrtx();
        return `Buzzer_Tone(${this.menu(block, 'PIN', '6')}, ${this.input(block, 'MS', '200')}, ${this.input(block, 'FREQ', '1000')}, 10);\n`;
    },

    handleSetRgb (block) {
        this.ensureMrtx();
        return `RGB_LED(${this.menu(block, 'PIN', '1')}, ${this.input(block, 'R', '255')}, ${this.input(block, 'G', '0')}, ${this.input(block, 'B', '0')});\n`;
    },

    handleLcdCommand (block) {
        this.ensureMrtx();
        return `LCD_Command(${this.menu(block, 'CMD', '0')});\n`;
    },

    handleLcdString (block) {
        this.ensureMrtx();
        const text = escapeCString(this.input(block, 'TEXT', 'Hello'));
        return `LCD_display_string(${this.input(block, 'X', '0')}, ${this.menu(block, 'Y', '0')}, "${text}");\n`;
    },

    handleLcdValue (block) {
        this.ensureMrtx();
        return `LCD_display_value(${this.input(block, 'X', '0')}, ${this.menu(block, 'Y', '0')}, ${this.input(block, 'VALUE', '0')});\n`;
    },

    handleOledClear () {
        this.ensureMrtx();
        return `OLED_CLS();\n`;
    },

    handleOledString (block) {
        this.ensureMrtx();
        const text = escapeCString(this.input(block, 'TEXT', 'Hello'));
        return `OLED_ShowString(${this.menu(block, 'LINE', '0')}, "${text}", ${this.menu(block, 'SIZE', '1')});\n`;
    },

    handleDigitalWrite (block) {
        this.ensureMrtx();
        return `Digital_Write(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'STATE', '1')});\n`;
    },

    handleDelay (block) {
        this.ensureMrtx();
        return `Delay(${this.menu(block, 'UNIT', '3')}, ${this.input(block, 'NUM', '500')});\n`;
    },

    handleRemocon (block) {
        this.ensureMrtx();
        return `Remocon(${this.menu(block, 'BUTTON', '1')})`;
    },

    handleSetRemoconId (block) {
        this.ensureMrtx();
        return `Set_Local_Remocon(${this.input(block, 'ID', '1')});\n`;
    },

    handleIrSensor (block) {
        this.ensureMrtx();
        return `IR(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'CMP', '1')}, ${this.input(block, 'VALUE', '500')})`;
    },

    handleTouch (block) {
        this.ensureMrtx();
        return `Touch(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'STATE', '0')})`;
    },

    handleCds (block) {
        this.ensureMrtx();
        return `Cds(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'LIGHT', '1')}, ${this.input(block, 'VALUE', '500')})`;
    },

    handleMic (block) {
        this.ensureMrtx();
        return `Mic(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'CMP', '1')})`;
    },

    handleUltrasonic () {
        this.ensureMrtx();
        return `Distance_compute()`;
    },

    // Blok lama (mode + dua angka), hanya untuk proyek tersimpan; palette memakai tiga blok di bawah.
    handleUltrasonicCompare (block) {
        this.ensureMrtx();
        return `Ultrasonic(${this.input(block, 'V1', '10')}, ${this.menu(block, 'MODE', '3')}, ${this.input(block, 'V2', '50')})`;
    },

    // Tiga blok jarak di bawah memanggil Ultrasonic(min, mode, max); angka yang
    // tidak dipakai mode tersebut diisi 0. Mode: 0 = Less_than, 1 = More_than, 2 = Between.
    handleUltrasonicLess (block) {
        this.ensureMrtx();
        return `Ultrasonic(0, 0, ${this.input(block, 'V', '10')})`;
    },

    handleUltrasonicMore (block) {
        this.ensureMrtx();
        return `Ultrasonic(${this.input(block, 'V', '10')}, 1, 0)`;
    },

    handleUltrasonicBetween (block) {
        this.ensureMrtx();
        return `Ultrasonic(${this.input(block, 'V1', '10')}, 2, ${this.input(block, 'V2', '50')})`;
    },

    handleColorInit () {
        this.ensureMrtx();
        return `Color_Sensor_Init();\n`;
    },

    handleColorWhiteBalance () {
        this.ensureMrtx();
        return `White_Balance();\n`;
    },

    handleColorSensor (block) {
        this.ensureMrtx();
        return `Color_Sensor((Color)${this.menu(block, 'COLOR', '0')})`;
    },

    handleColorSensor2 (block) {
        this.ensureMrtx();
        return `Color_Sensor2(${this.menu(block, 'COLOR2', '1')})`;
    },

    handleGyro (block) {
        this.ensureMrtx();
        const axis = this.menu(block, 'AXIS', 'Angle_X');
        return `MPU6050_GET_Data().${axis}`;
    },

    handleLineValue () {
        this.ensureMrtx();
        return `Line_Sensor_GetValue()`;
    },

    handleLineJudge (block) {
        this.ensureMrtx();
        return `Line_Sensor_JudgeState((SensorState)${this.menu(block, 'OL', '1')}, (SensorState)${this.menu(block, 'L', '1')}, (SensorState)${this.menu(block, 'M', '1')}, (SensorState)${this.menu(block, 'R', '1')}, (SensorState)${this.menu(block, 'OR', '1')})`;
    },

    handleDigitalRead (block) {
        this.ensureMrtx();
        return `Digital_Read(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'STATE', '1')})`;
    },

    handleAnalogRead (block) {
        this.ensureMrtx();
        return `Analog_Read_basis(${this.menu(block, 'PIN', '1')})`;
    },

    handleAnalogCompare (block) {
        this.ensureMrtx();
        return `Analog_Read(${this.menu(block, 'PIN', '1')}, ${this.menu(block, 'CMP', '1')}, ${this.input(block, 'VALUE', '500')})`;
    },

    handleKeyOnBoard (block) {
        this.ensureMrtx();
        return `Key_On_Board(${this.menu(block, 'STATE', '0')})`;
    }
};

const catalogHandlers = {
    main: methods.handleMain,
    Set_motor: methods.handleSetMotor,
    Set_servo: methods.handleSetServo,
    Set_lsm: methods.handleSetLsm,
    Set_led: methods.handleSetLed,
    Set_buzzer: methods.handleSetBuzzer,
    Set_buzzer_tone: methods.handleSetBuzzerTone,
    Set_rgb: methods.handleSetRgb,
    Lcd_command: methods.handleLcdCommand,
    Lcd_string: methods.handleLcdString,
    Lcd_value: methods.handleLcdValue,
    Oled_clear: methods.handleOledClear,
    Oled_string: methods.handleOledString,
    Digital_write: methods.handleDigitalWrite,
    Delay: methods.handleDelay,
    Remocon: methods.handleRemocon,
    Set_remocon_id: methods.handleSetRemoconId,
    IR_sensor: methods.handleIrSensor,
    Touch: methods.handleTouch,
    Cds: methods.handleCds,
    Mic: methods.handleMic,
    Ultrasonic: methods.handleUltrasonic,
    Ultrasonic_compare: methods.handleUltrasonicCompare,
    Ultrasonic_less: methods.handleUltrasonicLess,
    Ultrasonic_more: methods.handleUltrasonicMore,
    Ultrasonic_between: methods.handleUltrasonicBetween,
    Color_init: methods.handleColorInit,
    Color_white_balance: methods.handleColorWhiteBalance,
    Color_sensor: methods.handleColorSensor,
    Color_sensor2: methods.handleColorSensor2,
    Gyro: methods.handleGyro,
    Line_value: methods.handleLineValue,
    Line_judge: methods.handleLineJudge,
    Digital_read: methods.handleDigitalRead,
    Analog_read: methods.handleAnalogRead,
    Analog_compare: methods.handleAnalogCompare,
    Key_on_board: methods.handleKeyOnBoard
};

const menuNames = [
    'OUT_PIN', 'OUT_PIN_BOARD', 'SERVO_PIN', 'IN_PIN', 'MOTOR', 'MOTOR_DIR', 'ON_OFF',
    'HIGH_LOW', 'PRESS', 'SENSE_NONE', 'LIGHT_DARK', 'DELAY_UNIT',
    'REMOCON', 'ULTRA_MODE', 'COLOR', 'COLOR2', 'GYRO_AXIS', 'LINE_STATE',
    'LCD_CMD', 'LCD_LINE', 'OLED_LINE', 'OLED_SIZE', 'LSM_ID', 'LSM_MODE'
];

export const handlers = {};

Object.keys(catalogHandlers).forEach(opcode => {
    handlers[`mrtx_${opcode}`] = catalogHandlers[opcode];
});

menuNames.forEach(name => {
    handlers[`mrtx_menu_${name}`] = menuField;
});

export const setupEntryOpcodes = ['mrtx_main'];
