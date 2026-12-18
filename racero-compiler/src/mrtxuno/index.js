/**
 * Compiler blok Mrtxuno.
 *
 * Opcode katalog (`mrtxuno_Set_led`, `mrtxuno_Rain_sensor`, ...) mengeluarkan
 * panggilan library asli MRTFriends. Sketch yang berisi `MRT_Friends` membuat
 * backend menambahkan folder `mrtxuno-libraries` saat compile AVR.
 *
 * Opcode camelCase lama (`mrtxuno_setLed`, ...) tetap dikenali, lalu memakai
 * handler katalog yang sama. Runtime ringkas `xuno_*` tidak dipakai lagi.
 *
 * Yang harus tetap sama dengan generator MRTFriends:
 * - `MRT_Friends_init()` di setup
 * - gyro dan remote IR dibaca di awal loop lewat `loopTops`
 * - Serial1 di Uno jatuh ke Serial karena core Uno tidak mendefinisikan UBRR1H
 */

import { compileMainHat } from '../core/main-hat.js';

function menuField (block) {
    const fieldName = Object.keys(block.fields || {})[0];
    return fieldName ? `${block.fields[fieldName].value}` : '0';
}

// Salinan fungsi joystick BLE dari generator MRTFriends. Dipakai blok update dan gerak remote.
const BLE_REMOTE = `void bleremote(void) {
    int speed = sqrt_binary(bleKey1 * bleKey1 + bleKey2 * bleKey2) * 3;
    if (abs(speed) < 20) speed = 0;
    if (bleKey1 >= 0) {
        if (bleKey2 >= 0) {
            if (bleKey2 * 0.7 < bleKey1) {
                DC_Motor(1, speed);
                DC_Motor(2, -speed);
                DC_Motor(3, speed);
                DC_Motor(4, -speed);
            } else {
                DC_Motor(1, speed);
                DC_Motor(2, speed);
                DC_Motor(3, speed);
                DC_Motor(4, speed);
            }
        } else if (-bleKey2 * 0.7 < bleKey1) {
            DC_Motor(1, speed);
            DC_Motor(2, -speed);
            DC_Motor(3, speed);
            DC_Motor(4, -speed);
        } else {
            DC_Motor(1, -speed);
            DC_Motor(2, -speed);
            DC_Motor(3, -speed);
            DC_Motor(4, -speed);
        }
    } else if (bleKey2 >= 0) {
        if (bleKey2 * 0.7 < -bleKey1) {
            DC_Motor(1, -speed);
            DC_Motor(2, speed);
            DC_Motor(3, -speed);
            DC_Motor(4, speed);
        } else {
            DC_Motor(1, speed);
            DC_Motor(2, speed);
            DC_Motor(3, speed);
            DC_Motor(4, speed);
        }
    } else if (-bleKey2 * 0.7 < -bleKey1) {
        DC_Motor(1, -speed);
        DC_Motor(2, speed);
        DC_Motor(3, -speed);
        DC_Motor(4, speed);
    } else {
        DC_Motor(1, -speed);
        DC_Motor(2, -speed);
        DC_Motor(3, -speed);
        DC_Motor(4, -speed);
    }
}`;

const READ = '#include <MRT_Friends_ReadWrite.h>';

export const methods = {
    ensureLib (...headers) {
        if (this.previewMode) return;
        this.includes.add('#include <MRT_Friends.h>');
        headers.forEach(header => this.includes.add(header));
        this.setups.add('MRT_Friends_init();');
    },

    // setup/global/loop hanya ditambah sekali karena memakai Set.
    prepare (headers, setup, extra = {}) {
        this.ensureLib(...headers);
        if (setup) this.setups.add(setup);
        if (extra.globals) this.globals.add(extra.globals);
        if (extra.loop) this.loopTops.add(extra.loop);
        if (extra.procedure) this.procedures.add(extra.procedure);
    },

    menu (block, name, fallback) {
        const value = this.getMenuValue(block, name, fallback);
        return value === '' || value === undefined || value === null ? fallback : value;
    },

    input (block, name, fallback) {
        const value = this.getInput(block, name);
        return value === '' || value === undefined || value === null ? fallback : value;
    },

    // Sensor yang hanya beda header dan nama fungsi memakai helper ini.
    portRead (block, header, fn, pin = 'MODE') {
        this.ensureLib(header);
        return `${fn}(${this.menu(block, pin, '1')})`;
    },

    thresholdRead (block) {
        this.ensureLib(READ);
        return `MRT_Friends_AnalogRead_threshold(${this.menu(block, 'MODE', '1')}, 1, ${this.input(block, 'NUMBER', '500')})`;
    },

    serialName (block) {
        return this.menu(block, 'SELECT', 'Serial') === 'Serial1' ? 'Serial1' : 'Serial';
    },

    serialCall (port, statement) {
        if (port === 'Serial1') {
            return `#if defined(UBRR1H)\nSerial1.${statement}\n#else\nSerial.${statement}\n#endif\n`;
        }
        return `Serial.${statement}\n`;
    },

    ensurePulse () {
        this.prepare(['#include <Wire.h>', '#include <MRT_Friends_Heart_Rate_Blood_Oxygen.h>'], 'Wire.begin();');
    },

    ensureAir () {
        this.prepare(['#include <MRT_Friends_Air_Temperature.h>'], 'SHT30T_init();');
    },

    ensureMatrix () {
        this.prepare(['#include <MRT_Friends_LED_Matrix_Function.h>', '#include <Wire.h>'], 'MRT_Friends_LED_Matrix_init();\nWire.begin();');
    },

    ensureBle (withMotor) {
        const headers = ['#include <MRT_Friends_Ble.h>'];
        if (withMotor) headers.push('#include <MRT_Friends_Motor.h>');
        this.prepare(headers, null, {globals: 'int8_t bleKey1, bleKey2;\nint sta;'});
    },

    ensureLine () {
        this.prepare(['#include <MRT_Friends_LineTracking.h>'], 'Init_track();');
    },

    ensureHumanoid () {
        this.prepare(['#include <MRT_Friends_lsmMotor.h>'], 'Serial.begin(1000000);');
    },

    handleMain (block) {
        this.ensureLib(READ);
        return compileMainHat(this, block);
    },

    handleSetLed (block) {
        this.ensureLib(READ);
        return `MRT_Friends_DigitalWrite(${this.menu(block, 'PIN1', '1')}, ${this.menu(block, 'MODE', '1')});\n`;
    },

    handleSetPump (block) {
        this.ensureLib('#include <MRT_Friends_Motor.h>');
        return `setPump(${this.menu(block, 'PIN1', '1')}, ${this.menu(block, 'MODE', '1')});\n`;
    },

    handleSetBuzzer (block) {
        this.ensureLib('#include <MRT_Friends_Buzzer.h>');
        return `setBuzzerTone(${this.menu(block, 'PIN1', '1')}, 1, ${this.input(block, 'NUM', '500')});\n`;
    },

    handleSetBuzzerFrequency (block) {
        this.ensureLib('#include <MRT_Friends_Buzzer.h>');
        return `setBuzzerFreq(11, ${this.input(block, 'NUM', '500')}, ${this.input(block, 'NUM1', '1000')});\n`;
    },

    handleSetServo (block) {
        this.ensureLib('#include <MRT_Friends_Servo.h>');
        const pin = this.menu(block, 'PIN1', 'OUT4');
        this.setups.add(`servoAttach(${pin});`);
        return `setServoAngle(${pin}, ${this.input(block, 'NUM', '45')});\n`;
    },

    handleSetMp3 (block) {
        this.ensureLib(READ);
        return `Voice(${this.menu(block, 'PIN1', '4')}, ${this.menu(block, 'NUM', '2')});\n`;
    },

    handleSetMotor (block) {
        this.ensureLib('#include <MRT_Friends_Motor.h>');
        return `setDcMotor(${this.menu(block, 'PIN1', '1')}, ${this.menu(block, 'MODE', '0')}, ${this.input(block, 'SPEED', '100')});\n`;
    },

    handleSetMatrix (block) {
        this.ensureMatrix();
        return `LED_SledType1Fun${this.menu(block, 'FLAG', '1')}();\n`;
    },

    handleSetMatrixChar (block) {
        this.ensureMatrix();
        return `LED_showChar(String(${this.input(block, 'DATA', "'A'")}).charAt(0));\n`;
    },

    handleSetSpeaker (block) {
        this.ensureLib('#include <MRT_Friends_Buzzer.h>');
        return `setBuzzerTone(${this.menu(block, 'PIN1', '1')}, ${this.menu(block, 'MODE', '1')}, ${this.menu(block, 'BEAT', '500')});\ndelay(500);\n`;
    },

    handleSetRgb (block) {
        this.prepare(['#include <MRT_Friends_RGB_Value.h>'], 'RGB_init();');
        return `setRGBValue(${this.menu(block, 'PIN1', 'OUT4')}, ${this.input(block, 'NUM1', '255')}, ${this.input(block, 'NUM2', '0')}, ${this.input(block, 'NUM3', '0')}, ${this.menu(block, 'MODE', '1')});\n`;
    },

    handleSetOled (block) {
        this.prepare(['#include <MRT_Friends_OLED.h>'], `OLED_Init(${this.menu(block, 'MODE', '1')});`);
        const col = this.input(block, 'NUM1', '1');
        const row = this.input(block, 'NUM2', '1');
        const data = this.input(block, 'DATA', '0');
        const flag = this.menu(block, 'FLAG', 'number');
        if (flag === 'string') return `OLED_DisplayString(${col}, ${row}, (char *)String(${data}).c_str());\n`;
        if (flag === 'float1') return `OLED_DisplayFloat(${col}, ${row}, ${data});\n`;
        return `OLED_DisplayNum(${col}, ${row}, ${data});\n`;
    },

    handleOledClear (block) {
        this.prepare(['#include <MRT_Friends_OLED.h>'], `OLED_Init(${this.menu(block, 'MODE', '1')});`);
        return 'OLED_Clear();\n';
    },

    handleBloodUpdate () {
        this.ensurePulse();
        return 'heart_rate_blood_oxygen_update();\n';
    },

    handleHeart () {
        this.ensurePulse();
        return 'getHeartRate()';
    },

    handleOxygen () {
        this.ensurePulse();
        return 'getBloodOxygen()';
    },

    handleUltrasonic () {
        this.prepare(['#include <MRT_Friends_Ultrasonic.h>'], 'ultrasonic_init();');
        return 'getUltrasonic()';
    },

    handleAirTemp () {
        this.ensureAir();
        return 'getAirTemperature()';
    },

    handleAirHumidity () {
        this.ensureAir();
        return 'getAirHumidity()';
    },

    handlePressureAir () {
        this.prepare(['#include <SPL06-007.h>'], 'SPL_init();');
        return 'get_pcomp()';
    },

    handleGyro (block) {
        this.prepare(['#include <MRT_Friends_Gyro_qmi8658.h>'], 'qmi8658_init();', {loop: 'update_gyro_data();'});
        return `get_gyro_data(${this.menu(block, 'MODE', '1')})`;
    },

    handleKeypad () {
        this.ensureLib('#include <MRT_Friends_Numeric_Keypad.h>');
        return 'getNumeric_Keypad()';
    },

    handleKeyValue (block) {
        return `${this.menu(block, 'MODE', '1')}`;
    },

    handleGesture () {
        this.prepare(['#include <Adafruit_APDS9960.h>'], 'apds.begin();\napds.enableProximity(true);\napds.enableGesture(true);', {
            globals: 'Adafruit_APDS9960 apds;'
        });
        return 'apds.readGesture()';
    },

    handleGestureValue (block) {
        this.ensureLib('#include <Adafruit_APDS9960.h>');
        return `${this.menu(block, 'MODE', 'APDS9960_UP')}`;
    },

    handleColorValue () {
        this.ensureLib('#include <MRT_Friends_Color2.h>');
        return 'get_color_sensor_data2()';
    },

    handleColorSensor (block) {
        this.ensureLib('#include <MRT_Friends_Color_TCS34725.h>');
        return `(get_color_sensor_data() == ${this.menu(block, 'STATE', '1')})`;
    },

    handleColorSensor2 (block) {
        this.ensureLib('#include <MRT_Friends_Color2.h>');
        return `(get_color_sensor_data2() == ${this.menu(block, 'STATE', '1')})`;
    },

    handleRemote (block) {
        this.prepare(['#include <MRT_Friends_IRremote.h>'], 'irrecv1.enableIRIn();\nrecommon_flag = 1;', {
            globals: 'IRrecv irrecv1(2);\nint remote_button;',
            loop: 'remote_button = irrecv1.mrtRemoteLoop();'
        });
        return `irrecv1.mrtRemoteStateCheck(remote_button, ${this.menu(block, 'MODE', '53')})`;
    },

    handleRemoteUpdate () {
        this.ensureBle(true);
        this.setups.add('bluetooth_setting();\nSerial.begin(115200);');
        this.procedures.add(BLE_REMOTE);
        return 'sta = read_ble_key(&bleKey1, &bleKey2);\n';
    },

    handleRemoteJoystick () {
        this.ensureBle(true);
        this.procedures.add(BLE_REMOTE);
        return 'bleremote();\n';
    },

    handleRemoteBle (block) {
        this.ensureBle(false);
        return `${this.menu(block, 'MODE', 'sta')}`;
    },

    handleRemoteConst (block) {
        this.ensureLib('#include <MRT_Friends_Ble.h>');
        return `${this.menu(block, 'MODE', '1')}`;
    },

    handleCodeSwitch (block) {
        this.prepare(['#include <MRT_Friends_SoftServo_Code_Switch.h>'], 'softServo_Code_Switch_init();');
        return `getCodeSwitch(${this.menu(block, 'MODE', '1')})`;
    },

    handleBodySensor (block) {
        this.ensureLib(READ);
        return `(MRT_Friends_DigitalRead(${this.menu(block, 'MODE', '1')}) == ${this.menu(block, 'BODYSTATE', '1')})`;
    },

    handleBoardButton (block) {
        this.ensureLib(READ);
        return `(getBoardStartButtonClick() == ${this.menu(block, 'BODYSTATE', '1')})`;
    },

    handleLineThreshold () {
        this.ensureLine();
        return 'detect_line_track_connection(2);\n';
    },

    handleLineMode (block) {
        this.ensureLine();
        return `startend(${this.menu(block, 'MODE', '1')});\n`;
    },

    handlePidInit () {
        this.ensureLine();
        return 'MRT_Friends_PID_init();\n';
    },

    handlePidTrack () {
        this.ensureLine();
        return 'MRT_Friends_line_track_pid();\n';
    },

    handleLineIr (block) {
        this.ensureLine();
        return `get_line_ir(${this.menu(block, 'MODE', '2')})`;
    },

    handlePidValues (block) {
        this.ensureLine();
        return `MRT_Friends_set_PID_param(${this.input(block, 'VALUE1', '2')}, ${this.input(block, 'VALUE2', '0.1')}, ${this.input(block, 'VALUE3', '0.1')});\n`;
    },

    handlePidSpeed (block) {
        this.ensureLine();
        return `MRT_Friends_set_PID_Motor_speed(${this.input(block, 'VALUE1', '35')}, ${this.input(block, 'VALUE2', '70')});\n`;
    },

    handleDrive (block) {
        this.ensureLine();
        return `DC_leftright_Motor(${this.input(block, 'NUMBER1', '100')}, ${this.input(block, 'NUMBER2', '100')});\n`;
    },

    handleDriveTime (block) {
        this.ensureLine();
        return `DC_leftright_Motor_time(${this.input(block, 'NUMBER1', '100')}, ${this.input(block, 'NUMBER2', '100')}, ${this.input(block, 'NUMBER3', '50')});\n`;
    },

    handleTurnFlag (block) {
        this.ensureLine();
        return `Line_Sensor_Turn_4Motor(${this.input(block, 'NUMBER1', '100')}, ${this.input(block, 'NUMBER2', '100')}, ${this.menu(block, 'MODE', '2')}, ${this.input(block, 'NUMBER3', '1')}, ${this.input(block, 'NUMBER4', '50')});\n`;
    },

    handleTurnFlags (block) {
        this.ensureLine();
        return `Line_Sensor_Turn_four(${this.input(block, 'NUMBER1', '100')}, ${this.input(block, 'NUMBER2', '100')}, ${this.menu(block, 'MODE1', '0')}, ${this.menu(block, 'MODE2', '1')}, ${this.input(block, 'NUMBER4', '50')});\n`;
    },

    handleLineState (block) {
        this.ensureLine();
        return `Line_Sensor_JudgeState(${this.menu(block, 'MODE1', '0')}, ${this.menu(block, 'MODE2', '0')}, ${this.menu(block, 'MODE3', '0')}, ${this.menu(block, 'MODE4', '0')}, ${this.menu(block, 'MODE5', '0')})`;
    },

    handleLineSpeed (block) {
        this.ensureLine();
        const args = [];
        for (let i = 1; i <= 10; i++) args.push(this.input(block, `NUMBER${i}`, '0'));
        return `line_track_4mode(${args.join(', ')});\n`;
    },

    handleHumMove (block) {
        this.ensureHumanoid();
        return `moveTposition(${this.menu(block, 'MODE2', '1')}, ${this.input(block, 'NUMBER1', '0')}, ${this.input(block, 'NUMBER2', '100')});\n`;
    },

    handleHumWheel (block) {
        this.ensureHumanoid();
        return `wheelMode(${this.menu(block, 'MODE2', '1')}, ${this.menu(block, 'MODE3', '1')}, ${this.input(block, 'NUMBER1', '100')});\n`;
    },

    handleHumLed (block) {
        this.ensureHumanoid();
        return `ledControl(${this.menu(block, 'MODE2', '1')}, ${this.input(block, 'NUMBER1', '200')}, ${this.input(block, 'NUMBER2', '0')}, ${this.input(block, 'NUMBER3', '0')});\n`;
    },

    handleHumId (block) {
        this.ensureHumanoid();
        return `setID(${this.menu(block, 'MODE2', '1')});\n`;
    },

    handleHumStop (block) {
        this.ensureHumanoid();
        return `activeStop(${this.menu(block, 'MODE2', '1')});\n`;
    },

    handleReadDigital () {
        this.ensureLib();
        this.setups.add('pinMode(8, INPUT);');
        return 'digitalRead(8)';
    },

    // Blok boolean dan analog MRTFriends sama-sama membaca ADC port.
    handleReadAnalog (block) {
        this.ensureLib(READ);
        const mode = this.menu(block, 'MODE', '1');
        this.setups.add(`pinMode(${mode}, INPUT);`);
        return `MRT_Friends_AnalogRead(${mode})`;
    },

    handleSetDigital (block) {
        this.ensureLib(READ);
        const pin = this.menu(block, 'PIN1', '1');
        this.setups.add(`pinMode(${pin}, OUTPUT);`);
        return `MRT_Friends_DigitalWrite(${pin}, ${this.menu(block, 'MODE', '1')});\n`;
    },

    handleSerialInit (block) {
        return this.serialCall(this.serialName(block), `begin(${this.menu(block, 'BAUDRATE', '115200')});`);
    },

    handleSerialOutput (block) {
        this.ensureLib();
        const port = this.serialName(block);
        const mode = this.menu(block, 'MODE', 'println');
        const data = this.input(block, 'DATA', '0');
        if (this.menu(block, 'FLAG', 'number') === 'string') {
            return this.serialCall(port, `${mode}(String(${data}).c_str());`);
        }
        return this.serialCall(port, `${mode}(${data});`);
    },

    handleDelay (block) {
        this.ensureLib();
        const value = this.input(block, 'VALUE', '1000');
        if (this.menu(block, 'TIME', 'ms') === 'us') return `delayMicroseconds(${value});\n`;
        return `delay(${value});\n`;
    }
};

const catalogHandlers = {
    main: methods.handleMain,
    Set_led: methods.handleSetLed,
    Set_pump: methods.handleSetPump,
    Set_Buzzer: methods.handleSetBuzzer,
    Set_Buzzerfrequency: methods.handleSetBuzzerFrequency,
    Set_servo: methods.handleSetServo,
    Set_mp3: methods.handleSetMp3,
    Set_motor: methods.handleSetMotor,
    SET_LED_juzhen: methods.handleSetMatrix,
    Set_LED_juzhenone: methods.handleSetMatrixChar,
    Set_BuzzerTone: methods.handleSetSpeaker,
    Set_RGB: methods.handleSetRgb,
    Set_OLED: methods.handleSetOled,
    Set_OLED_clear: methods.handleOledClear,
    Set_blood_update: methods.handleBloodUpdate,
    get_HeartRate: methods.handleHeart,
    get_BloodOxygen: methods.handleOxygen,
    Rain_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Rain.h>', 'getRain'); },
    pressuree_sensor (block) { return this.portRead(block, READ, 'MRT_Friends_AnalogRead'); },
    gas_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Gas.h>', 'getGas'); },
    ir_anagle_sensor (block) { return this.portRead(block, READ, 'MRT_Friends_AnalogRead'); },
    cds_anagle_sensor (block) { return this.portRead(block, READ, 'MRT_Friends_AnalogRead'); },
    Volume_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Potentiometer.h>', 'getPotentiometer'); },
    CodeSwitch_sensor: methods.handleCodeSwitch,
    Ultrasonic_sensor: methods.handleUltrasonic,
    SoilHumidity_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Soil_Humidity.h>', 'getSoilHumidity'); },
    SoilTemperature_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Soil_Temperature.h>', 'getSoilTemperature'); },
    AirTemperature_sensor: methods.handleAirTemp,
    AirHumidity_sensor: methods.handleAirHumidity,
    press_sensor: methods.handlePressureAir,
    GYRO_sensor: methods.handleGyro,
    Keypad_sensor: methods.handleKeypad,
    Read_keynum: methods.handleKeyValue,
    gesture_sensor: methods.handleGesture,
    Read_gesturenum: methods.handleGestureValue,
    color_sensor3: methods.handleColorValue,
    Remote_sensor: methods.handleRemote,
    Remote_updateble: methods.handleRemoteUpdate,
    Remote_func: methods.handleRemoteJoystick,
    Remote_ble: methods.handleRemoteBle,
    Remote_MODE: methods.handleRemoteConst,
    Remote_NUMBER: methods.handleRemoteConst,
    Touch_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Touch.h>', 'getTouch', 'PIN1'); },
    Touchpp_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Touch.h>', 'getTouch'); },
    Magnetic_sensor (block) { return this.portRead(block, '#include <MRT_Friends_Magnetic.h>', 'getMagnetic'); },
    flame_sensor (block) { return this.portRead(block, READ, 'MRT_Friends_DigitalRead'); },
    tile_sensor (block) { return this.portRead(block, READ, 'MRT_Friends_DigitalRead'); },
    IR_sensor: methods.thresholdRead,
    CDS_sensor: methods.thresholdRead,
    MIC_sensor: methods.thresholdRead,
    color_sensor: methods.handleColorSensor,
    color_sensor2: methods.handleColorSensor2,
    body_sensor: methods.handleBodySensor,
    touch_bord: methods.handleBoardButton,
    Set_line_number: methods.handleLineThreshold,
    set_line_mode: methods.handleLineMode,
    PID_Line_init: methods.handlePidInit,
    PID_Line: methods.handlePidTrack,
    getlineir_num: methods.handleLineIr,
    PID_setnumber: methods.handlePidValues,
    PID_setDCnumber: methods.handlePidSpeed,
    set_line_DCmotor: methods.handleDrive,
    set_line_DCmotor_time: methods.handleDriveTime,
    set_line_flag: methods.handleTurnFlag,
    set_line_flag2: methods.handleTurnFlags,
    get_line_state: methods.handleLineState,
    set_line_dcspeed: methods.handleLineSpeed,
    set_hum_motor: methods.handleHumMove,
    set_hum_motordiection: methods.handleHumWheel,
    set_hum_motorled: methods.handleHumLed,
    set_hum_motoridnum: methods.handleHumId,
    set_hum_stop: methods.handleHumStop,
    Read_digital: methods.handleReadDigital,
    Read_digital_bool: methods.handleReadAnalog,
    Read_anagle: methods.handleReadAnalog,
    Set_digital: methods.handleSetDigital,
    serialInit: methods.handleSerialInit,
    serialOutput1: methods.handleSerialOutput,
    delay: methods.handleDelay
};

// Proyek lama menyimpan opcode camelCase. Arahkan ke blok katalog yang setara.
const legacyAliases = {
    setLed: 'Set_led',
    setPump: 'Set_pump',
    setBuzzer: 'Set_Buzzer',
    setBuzzerFrequency: 'Set_Buzzerfrequency',
    setServo: 'Set_servo',
    setMp3: 'Set_mp3',
    setMotor: 'Set_motor',
    setMatrix: 'SET_LED_juzhen',
    setMatrixChar: 'Set_LED_juzhenone',
    setSpeaker: 'Set_BuzzerTone',
    colorSensor: 'color_sensor',
    bodySensor: 'body_sensor',
    boardButton: 'touch_bord',
    lineThreshold: 'Set_line_number',
    lineMode: 'set_line_mode',
    pidInit: 'PID_Line_init',
    pidTrack: 'PID_Line',
    pidValues: 'PID_setnumber',
    pidSpeed: 'PID_setDCnumber',
    drive: 'set_line_DCmotor',
    driveTime: 'set_line_DCmotor_time',
    turnFlag: 'set_line_flag',
    turnFlags: 'set_line_flag2',
    lineState: 'get_line_state'
};

const menuNames = [
    'OUT_PIN', 'IN_PIN', 'IN_portPIN', 'OUT_digitalPIN', 'OUT_MP3PIN',
    'OUT_BUZZERPIN', 'OUT_BUZZERPINbord', 'OUT_gyrolcd', 'oled_pin', 'color2_pin',
    'BEAT_NUM', 'LEDjuzhen_SELECT', 'MP3_SELECT', 'IN_digitalPIN', 'COLOR_STATE',
    'COLOR_STATE2', 'SERIAL_SELECT', 'SERIAL_BAUDRATE', 'SERIAL_OUTPUTMODE',
    'FLAG_OUTPUTMODE', 'FLAG_OUTPUTMODE1', 'MOTOR_PIN', 'Pump_PIN', 'hummotor_PIN',
    'humid_PIN', 'hummotor_direction', 'LINE_state', 'LINE_flag', 'GYRO_flag',
    'SENSOR_flag', 'SENSOR_flag_anagle1', 'MOTOR_DIR', 'LED_LEVEL', 'INOUT_LEVEL',
    'gesture_LEVEL', 'BODY_STATE', 'Line_Sign', 'U_SPORT', 'Remote_touch',
    'Remote_string', 'Remote_mode', 'Remote_number', 'key_touch', 'BUEEZR_rhythm',
    'TIMES', 'TONE_SELECT'
];

export const handlers = {};

Object.keys(catalogHandlers).forEach(opcode => {
    handlers[`mrtxuno_${opcode}`] = catalogHandlers[opcode];
});

Object.keys(legacyAliases).forEach(opcode => {
    handlers[`mrtxuno_${opcode}`] = catalogHandlers[legacyAliases[opcode]];
});

menuNames.forEach(name => {
    handlers[`mrtxuno_menu_${name}`] = menuField;
});

export const setupEntryOpcodes = ['mrtxuno_main'];
