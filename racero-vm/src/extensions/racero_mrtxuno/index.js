const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

/**
 * Katalog blok Mrtxuno. Opcode di sini harus sama dengan compiler
 * `racero-compiler/src/mrtxuno/index.js`, karena VM menambahkan prefix `mrtxuno_`.
 * Nama extension Mrtxuno dan warna biru dipertahankan. Extension ini bisa dihapus.
 */
class RaceroMrtXuno {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getInfo () {
        return {
            id: 'mrtxuno',
            name: 'Mrtxuno',
            color1: '#4C97FF',
            color2: '#3373CC',
            color3: '#2E5AA8',
            blocks: [
                {
                    opcode: 'main',
                    blockType: BlockType.HAT,
                    text: ['setup', 'loop'],
                    branchCount: 2,
                    isTerminal: true,
                    isEdgeActivated: false
                },
                '---',
                {
                    opcode: 'Set_led',
                    blockType: BlockType.COMMAND,
                    text: 'Set LED port [PIN1] state [MODE]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_PIN', defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'LED_LEVEL', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Set_pump',
                    blockType: BlockType.COMMAND,
                    text: 'Set pump port [PIN1] state [MODE]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'Pump_PIN', defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'LED_LEVEL', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Set_Buzzer',
                    blockType: BlockType.COMMAND,
                    text: 'Set buzzer port [PIN1] time [NUM] milliseconds',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_BUZZERPIN', defaultValue: '1'},
                        NUM: {type: ArgumentType.NUMBER, defaultValue: '500'},
                    }
                },
                {
                    opcode: 'Set_Buzzerfrequency',
                    blockType: BlockType.COMMAND,
                    text: 'Set buzzer port [PIN1] frequency [NUM] time [NUM1] milliseconds',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_BUZZERPINbord', defaultValue: '11'},
                        NUM: {type: ArgumentType.NUMBER, defaultValue: '500'},
                        NUM1: {type: ArgumentType.NUMBER, defaultValue: '1000'},
                    }
                },
                {
                    opcode: 'Set_servo',
                    blockType: BlockType.COMMAND,
                    text: 'Set servo port [PIN1] angle [NUM]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_digitalPIN', defaultValue: 'OUT4'},
                        NUM: {type: ArgumentType.STRING, defaultValue: '45'},
                    }
                },
                {
                    opcode: 'Set_mp3',
                    blockType: BlockType.COMMAND,
                    text: 'Set MP3 port [PIN1] play [NUM] music',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_MP3PIN', defaultValue: '4'},
                        NUM: {type: ArgumentType.STRING, menu: 'MP3_SELECT', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'Set_motor',
                    blockType: BlockType.COMMAND,
                    text: 'Set port [PIN1] direction [MODE] speed [SPEED]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'MOTOR_PIN', defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'MOTOR_DIR', defaultValue: '0'},
                        SPEED: {type: ArgumentType.STRING, defaultValue: '100'},
                    }
                },
                {
                    opcode: 'SET_LED_juzhen',
                    blockType: BlockType.COMMAND,
                    text: 'Set matrix LED sensor port [MODE] perform [FLAG]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                        FLAG: {type: ArgumentType.STRING, menu: 'LEDjuzhen_SELECT', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Set_LED_juzhenone',
                    blockType: BlockType.COMMAND,
                    text: 'Set matrix LED sensor port [MODE] display single character [DATA]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                        DATA: {type: ArgumentType.STRING, defaultValue: 'A'},
                    }
                },
                {
                    opcode: 'Set_BuzzerTone',
                    blockType: BlockType.COMMAND,
                    text: 'Set speaker port [PIN1] tone [MODE] beat [BEAT]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_PIN', defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'BUEEZR_rhythm', defaultValue: '1'},
                        BEAT: {type: ArgumentType.STRING, menu: 'BEAT_NUM', defaultValue: '500'},
                    }
                },
                {
                    opcode: 'Set_RGB',
                    blockType: BlockType.COMMAND,
                    text: 'Set RGB port [PIN1] R [NUM1] G [NUM2] B [NUM3] state [MODE]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_digitalPIN', defaultValue: 'OUT4'},
                        NUM1: {type: ArgumentType.STRING, defaultValue: '255'},
                        NUM2: {type: ArgumentType.STRING, defaultValue: '0'},
                        NUM3: {type: ArgumentType.STRING, defaultValue: '0'},
                        MODE: {type: ArgumentType.STRING, menu: 'LED_LEVEL', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Set_OLED',
                    blockType: BlockType.COMMAND,
                    text: 'Set OLED port [MODE] column [NUM1] row [NUM2] display [FLAG] [DATA]',
                    arguments: {
                        NUM1: {type: ArgumentType.STRING, defaultValue: '1'},
                        NUM2: {type: ArgumentType.STRING, defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'oled_pin', defaultValue: '1'},
                        FLAG: {type: ArgumentType.STRING, menu: 'FLAG_OUTPUTMODE1', defaultValue: 'number'},
                        DATA: {type: ArgumentType.STRING, defaultValue: '0'},
                    }
                },
                {
                    opcode: 'Set_OLED_clear',
                    blockType: BlockType.COMMAND,
                    text: 'Set OLED port [MODE] clear screen',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'oled_pin', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Set_blood_update',
                    blockType: BlockType.COMMAND,
                    text: 'Set update heart rate and blood oxygen data'
                },
                '---',
                {
                    opcode: 'get_HeartRate',
                    blockType: BlockType.REPORTER,
                    text: 'Get heart rate sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'get_BloodOxygen',
                    blockType: BlockType.REPORTER,
                    text: 'Get blood oxygen sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'Rain_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get water level sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'pressuree_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get pressure sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'gas_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get gas sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'ir_anagle_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get infrared sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'cds_anagle_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get light sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Volume_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get potentiometer sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'CodeSwitch_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get encoder switch sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Ultrasonic_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get ultrasonic sensor port [USPORT]',
                    arguments: {
                        USPORT: {type: ArgumentType.STRING, menu: 'U_SPORT', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'SoilHumidity_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get soil humidity sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'SoilTemperature_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get soil temperature sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'AirTemperature_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get ambient temperature sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'AirHumidity_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get ambient humidity sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'press_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get air pressure sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'GYRO_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get gyro sensor port [USPORT] [MODE]',
                    arguments: {
                        USPORT: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'GYRO_flag', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Keypad_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get numeric keypad sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'Read_keynum',
                    blockType: BlockType.REPORTER,
                    text: 'Numeric keypad [MODE] value',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'key_touch', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'gesture_sensor',
                    blockType: BlockType.REPORTER,
                    text: 'Get gesture sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'Read_gesturenum',
                    blockType: BlockType.REPORTER,
                    text: 'Gesture [MODE] value',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'gesture_LEVEL', defaultValue: 'APDS9960_UP'},
                    }
                },
                {
                    opcode: 'color_sensor3',
                    blockType: BlockType.REPORTER,
                    text: 'Get new color sensor value port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'color2_pin', defaultValue: '2'},
                    }
                },
                '---',
                {
                    opcode: 'Remote_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'When IR remote [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Remote_touch', defaultValue: '53'},
                    }
                },
                {
                    opcode: 'Remote_updateble',
                    blockType: BlockType.COMMAND,
                    text: 'Update Bluetooth remote value',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Remote_touch', defaultValue: '53'},
                    }
                },
                {
                    opcode: 'Remote_func',
                    blockType: BlockType.COMMAND,
                    text: 'Use joystick mode',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Remote_touch', defaultValue: '53'},
                    }
                },
                {
                    opcode: 'Remote_ble',
                    blockType: BlockType.REPORTER,
                    text: 'Bluetooth remote [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Remote_string', defaultValue: 'sta'},
                    }
                },
                {
                    opcode: 'Remote_MODE',
                    blockType: BlockType.REPORTER,
                    text: 'Use [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Remote_mode', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Remote_NUMBER',
                    blockType: BlockType.REPORTER,
                    text: '[MODE] key',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Remote_number', defaultValue: '127'},
                    }
                },
                '---',
                {
                    opcode: 'Touch_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get touch sensor port [PIN1]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Touchpp_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get touch sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Magnetic_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get magnetic sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'flame_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get flame sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_portPIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'tile_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get tilt sensor port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'IR_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get infrared sensor port [MODE] threshold [NUMBER]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        NUMBER: {type: ArgumentType.NUMBER, defaultValue: '500'},
                    }
                },
                {
                    opcode: 'CDS_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get light sensor port [MODE] threshold [NUMBER]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        NUMBER: {type: ArgumentType.STRING, defaultValue: '500'},
                    }
                },
                {
                    opcode: 'MIC_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get sound sensor port [MODE] threshold [NUMBER]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        NUMBER: {type: ArgumentType.STRING, defaultValue: '500'},
                    }
                },
                {
                    opcode: 'color_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get color sensor port [MODE] recognized [STATE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_gyrolcd', defaultValue: '2'},
                        STATE: {type: ArgumentType.STRING, menu: 'COLOR_STATE', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'color_sensor2',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get new color sensor port [MODE] recognized [STATE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'color2_pin', defaultValue: '2'},
                        STATE: {type: ArgumentType.STRING, menu: 'COLOR_STATE2', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'body_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Get body sensor port [MODE] recognized [BODYSTATE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_portPIN', defaultValue: '1'},
                        BODYSTATE: {type: ArgumentType.STRING, menu: 'BODY_STATE', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'touch_bord',
                    blockType: BlockType.BOOLEAN,
                    text: 'Press Start',
                    arguments: {
                        BODYSTATE: {type: ArgumentType.STRING, menu: 'BODY_STATE', defaultValue: '1'},
                    }
                },
                '---',
                {
                    opcode: 'Set_line_number',
                    blockType: BlockType.COMMAND,
                    text: 'Set line tracking threshold'
                },
                {
                    opcode: 'set_line_mode',
                    blockType: BlockType.COMMAND,
                    text: 'Line tracking mode state [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'LED_LEVEL', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'PID_Line_init',
                    blockType: BlockType.COMMAND,
                    text: 'PID line tracking initialization'
                },
                {
                    opcode: 'PID_Line',
                    blockType: BlockType.COMMAND,
                    text: 'PID line tracking'
                },
                {
                    opcode: 'getlineir_num',
                    blockType: BlockType.REPORTER,
                    text: 'Get line tracking board [MODE] value',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'Line_Sign', defaultValue: '2'},
                    }
                },
                {
                    opcode: 'PID_setnumber',
                    blockType: BlockType.COMMAND,
                    text: 'Set PID values: P [VALUE1], I [VALUE2], D [VALUE3]',
                    arguments: {
                        VALUE1: {type: ArgumentType.STRING, defaultValue: '2'},
                        VALUE2: {type: ArgumentType.STRING, defaultValue: '0.1'},
                        VALUE3: {type: ArgumentType.STRING, defaultValue: '0.1'},
                    }
                },
                {
                    opcode: 'PID_setDCnumber',
                    blockType: BlockType.COMMAND,
                    text: 'Set PID base speed: minimum [VALUE1], maximum [VALUE2]',
                    arguments: {
                        VALUE1: {type: ArgumentType.STRING, defaultValue: '35'},
                        VALUE2: {type: ArgumentType.STRING, defaultValue: '70'},
                    }
                },
                '---',
                {
                    opcode: 'set_line_DCmotor',
                    blockType: BlockType.COMMAND,
                    text: 'Motor left speed [NUMBER1], right speed [NUMBER2]',
                    arguments: {
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '100'},
                    }
                },
                {
                    opcode: 'set_line_DCmotor_time',
                    blockType: BlockType.COMMAND,
                    text: 'Motor left speed [NUMBER1], right speed [NUMBER2], time [NUMBER3] milliseconds',
                    arguments: {
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER3: {type: ArgumentType.STRING, defaultValue: '50'},
                    }
                },
                {
                    opcode: 'set_line_flag',
                    blockType: BlockType.COMMAND,
                    text: 'Turn left [NUMBER1], right [NUMBER2], flag [MODE], times [NUMBER3], time [NUMBER4] milliseconds',
                    arguments: {
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '100'},
                        MODE: {type: ArgumentType.STRING, menu: 'LINE_flag', defaultValue: '2'},
                        NUMBER3: {type: ArgumentType.STRING, defaultValue: '1'},
                        NUMBER4: {type: ArgumentType.STRING, defaultValue: '50'},
                    }
                },
                {
                    opcode: 'set_line_flag2',
                    blockType: BlockType.COMMAND,
                    text: 'Turn left [NUMBER1], right [NUMBER2], flags [MODE1][MODE2], time [NUMBER4] milliseconds',
                    arguments: {
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '100'},
                        MODE1: {type: ArgumentType.STRING, menu: 'LINE_flag', defaultValue: '0'},
                        MODE2: {type: ArgumentType.STRING, menu: 'LINE_flag', defaultValue: '1'},
                        NUMBER4: {type: ArgumentType.STRING, defaultValue: '50'},
                    }
                },
                {
                    opcode: 'get_line_state',
                    blockType: BlockType.BOOLEAN,
                    text: 'Line tracking from left to right [MODE1][MODE2][MODE3][MODE4][MODE5]',
                    arguments: {
                        MODE1: {type: ArgumentType.STRING, menu: 'LINE_state', defaultValue: '0'},
                        MODE2: {type: ArgumentType.STRING, menu: 'LINE_state', defaultValue: '0'},
                        MODE3: {type: ArgumentType.STRING, menu: 'LINE_state', defaultValue: '0'},
                        MODE4: {type: ArgumentType.STRING, menu: 'LINE_state', defaultValue: '0'},
                        MODE5: {type: ArgumentType.STRING, menu: 'LINE_state', defaultValue: '0'},
                    }
                },
                {
                    opcode: 'set_line_dcspeed',
                    blockType: BlockType.COMMAND,
                    text: 'Recognize white-black-white [NUMBER1][NUMBER2], black-black-white [NUMBER3][NUMBER4], white-white-black [NUMBER5][NUMBER6], white-black-black [NUMBER7][NUMBER8], white-white-black [NUMBER9][NUMBER10]',
                    arguments: {
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER3: {type: ArgumentType.STRING, defaultValue: '0'},
                        NUMBER4: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER5: {type: ArgumentType.STRING, defaultValue: '0'},
                        NUMBER6: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER7: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER8: {type: ArgumentType.STRING, defaultValue: '0'},
                        NUMBER9: {type: ArgumentType.STRING, defaultValue: '100'},
                        NUMBER10: {type: ArgumentType.STRING, defaultValue: '0'},
                    }
                },
                '---',
                {
                    opcode: 'set_hum_motor',
                    blockType: BlockType.COMMAND,
                    text: 'Humanoid servo move mode port [MODE1][MODE2] position [NUMBER1] speed [NUMBER2]',
                    arguments: {
                        MODE1: {type: ArgumentType.STRING, menu: 'hummotor_PIN', defaultValue: '1'},
                        MODE2: {type: ArgumentType.STRING, menu: 'humid_PIN', defaultValue: '1'},
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '0'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '100'},
                    }
                },
                {
                    opcode: 'set_hum_motordiection',
                    blockType: BlockType.COMMAND,
                    text: 'Humanoid servo gear mode port [MODE1][MODE2] direction [MODE3] speed [NUMBER1]',
                    arguments: {
                        MODE1: {type: ArgumentType.STRING, menu: 'hummotor_PIN', defaultValue: '1'},
                        MODE2: {type: ArgumentType.STRING, menu: 'humid_PIN', defaultValue: '1'},
                        MODE3: {type: ArgumentType.STRING, menu: 'hummotor_direction', defaultValue: '1'},
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '100'},
                    }
                },
                {
                    opcode: 'set_hum_motorled',
                    blockType: BlockType.COMMAND,
                    text: 'Humanoid servo LED mode port [MODE1][MODE2] red [NUMBER1] green [NUMBER2] blue [NUMBER3]',
                    arguments: {
                        MODE1: {type: ArgumentType.STRING, menu: 'hummotor_PIN', defaultValue: '1'},
                        MODE2: {type: ArgumentType.STRING, menu: 'humid_PIN', defaultValue: '1'},
                        NUMBER1: {type: ArgumentType.STRING, defaultValue: '200'},
                        NUMBER2: {type: ArgumentType.STRING, defaultValue: '0'},
                        NUMBER3: {type: ArgumentType.STRING, defaultValue: '0'},
                    }
                },
                {
                    opcode: 'set_hum_motoridnum',
                    blockType: BlockType.COMMAND,
                    text: 'Humanoid servo set ID mode port [MODE1][MODE2]',
                    arguments: {
                        MODE1: {type: ArgumentType.STRING, menu: 'hummotor_PIN', defaultValue: '1'},
                        MODE2: {type: ArgumentType.STRING, menu: 'humid_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'set_hum_stop',
                    blockType: BlockType.COMMAND,
                    text: 'Humanoid servo actively stop ID [MODE2]',
                    arguments: {
                        MODE2: {type: ArgumentType.STRING, menu: 'humid_PIN', defaultValue: '1'},
                    }
                },
                '---',
                {
                    opcode: 'Read_digital',
                    blockType: BlockType.REPORTER,
                    text: 'Read digital value from port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'OUT_MP3PIN', defaultValue: '4'},
                    }
                },
                {
                    opcode: 'Read_digital_bool',
                    blockType: BlockType.BOOLEAN,
                    text: 'Read digital value from port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_portPIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Read_anagle',
                    blockType: BlockType.REPORTER,
                    text: 'Read analog value from port [MODE]',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'Set_digital',
                    blockType: BlockType.COMMAND,
                    text: 'Set digital port [PIN1] output [MODE]',
                    arguments: {
                        PIN1: {type: ArgumentType.STRING, menu: 'OUT_PIN', defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'INOUT_LEVEL', defaultValue: '1'},
                    }
                },
                {
                    opcode: 'serialInit',
                    blockType: BlockType.COMMAND,
                    text: 'Initialize [SELECT] baud rate to [BAUDRATE]',
                    arguments: {
                        SELECT: {type: ArgumentType.STRING, menu: 'SERIAL_SELECT', defaultValue: 'Serial'},
                        BAUDRATE: {type: ArgumentType.STRING, menu: 'SERIAL_BAUDRATE', defaultValue: '115200'},
                    }
                },
                {
                    opcode: 'serialOutput1',
                    blockType: BlockType.COMMAND,
                    text: 'Set [SELECT] [MODE] [FLAG] [DATA]',
                    arguments: {
                        SELECT: {type: ArgumentType.STRING, menu: 'SERIAL_SELECT', defaultValue: 'Serial'},
                        MODE: {type: ArgumentType.STRING, menu: 'SERIAL_OUTPUTMODE', defaultValue: 'println'},
                        FLAG: {type: ArgumentType.STRING, menu: 'FLAG_OUTPUTMODE', defaultValue: 'number'},
                        DATA: {type: ArgumentType.STRING, defaultValue: '0'},
                    }
                },
                {
                    opcode: 'delay',
                    blockType: BlockType.COMMAND,
                    text: 'Delay [VALUE] [TIME]',
                    arguments: {
                        TIME: {type: ArgumentType.STRING, menu: 'TIMES', defaultValue: 'ms'},
                        VALUE: {type: ArgumentType.STRING, defaultValue: '1000'},
                    }
                },
            ],
            menus: {
                OUT_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Output 1', value: '1'},
                        {text: 'Output 2', value: '2'},
                        {text: 'Output 3', value: '3'},
                        {text: 'Output 4', value: '4'},
                        {text: 'Output 5', value: '5'},
                    ]
                },
                IN_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Input 1', value: '1'},
                        {text: 'Input 2', value: '2'},
                        {text: 'Input 3', value: '3'},
                        {text: 'Input 4', value: '4'},
                        {text: 'Input 5', value: '5'},
                    ]
                },
                IN_portPIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Input 1', value: '1'},
                        {text: 'Input 2', value: '2'},
                        {text: 'Input 3', value: '3'},
                    ]
                },
                OUT_digitalPIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Output 4', value: 'OUT4'},
                        {text: 'Input 1', value: 'IN1'},
                        {text: 'Input 2', value: 'IN2'},
                        {text: 'Input 3', value: 'IN3'},
                    ]
                },
                OUT_MP3PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Output 4', value: '4'},
                    ]
                },
                OUT_BUZZERPIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Output 1', value: '1'},
                        {text: 'Output 2', value: '2'},
                        {text: 'Output 3', value: '3'},
                        {text: 'Output 4', value: '4'},
                        {text: 'Output 5', value: '5'},
                        {text: 'On-board', value: '11'},
                    ]
                },
                OUT_BUZZERPINbord: {
                    acceptReporters: true,
                    items: [
                        {text: 'On-board', value: '11'},
                    ]
                },
                OUT_gyrolcd: {
                    acceptReporters: true,
                    items: [
                        {text: 'Multifunctional 1', value: '1'},
                        {text: 'Multifunctional 2', value: '2'},
                    ]
                },
                oled_pin: {
                    acceptReporters: true,
                    items: [
                        {text: 'Ultrasonic (Multifunctional 3)', value: '2'},
                        {text: 'Multifunctional 1', value: '1'},
                    ]
                },
                color2_pin: {
                    acceptReporters: true,
                    items: [
                        {text: 'Ultrasonic (Multifunctional 3)', value: '2'},
                    ]
                },
                BEAT_NUM: {
                    acceptReporters: true,
                    items: [
                        {text: 'Half', value: '500'},
                        {text: 'Quarter', value: '250'},
                        {text: 'Eighth', value: '125'},
                    ]
                },
                LEDjuzhen_SELECT: {
                    acceptReporters: true,
                    items: [
                        {text: 'Row scan', value: '1'},
                        {text: 'Flashing light', value: '2'},
                        {text: 'Chasing light', value: '3'},
                        {text: 'Breathing light', value: '4'},
                    ]
                },
                MP3_SELECT: {
                    acceptReporters: true,
                    items: [
                        {text: 'Silence', value: '1'},
                        {text: 'Water sound', value: '2'},
                        {text: 'Duck quack', value: '3'},
                        {text: 'Train sound', value: '4'},
                        {text: 'Sorry', value: '5'},
                        {text: 'Scream', value: '6'},
                        {text: 'Motor sound', value: '7'},
                        {text: 'Dog bark', value: '8'},
                        {text: 'Chicken crow', value: '9'},
                        {text: 'Horse neigh', value: '10'},
                        {text: 'Cat meow', value: '11'},
                        {text: 'Cow moo', value: '12'},
                        {text: 'Frog croak', value: '13'},
                        {text: 'Drum sound 1', value: '14'},
                        {text: 'Drum sound 2', value: '15'},
                        {text: 'Cannon sound', value: '16'},
                        {text: 'Gunshot', value: '17'},
                        {text: 'Crying sound', value: '18'},
                        {text: 'Laughter', value: '19'},
                        {text: 'Bullet shell sound', value: '20'},
                        {text: 'Lion roar', value: '21'},
                        {text: 'Mouse squeak', value: '22'},
                        {text: 'Loading', value: '23'},
                    ]
                },
                IN_digitalPIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Input 1', value: '14'},
                        {text: 'Input 2', value: '15'},
                        {text: 'Input 3', value: '16'},
                        {text: 'Input 4', value: '20'},
                        {text: 'Input 5', value: '21'},
                    ]
                },
                COLOR_STATE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Red', value: '1'},
                        {text: 'Yellow', value: '2'},
                        {text: 'Green', value: '3'},
                        {text: 'Cyan', value: '4'},
                        {text: 'Blue', value: '5'},
                        {text: 'Orange', value: '6'},
                        {text: 'Purple', value: '7'},
                        {text: 'Other', value: '0'},
                    ]
                },
                COLOR_STATE2: {
                    acceptReporters: true,
                    items: [
                        {text: 'Red', value: '1'},
                        {text: 'Green', value: '2'},
                        {text: 'Blue', value: '3'},
                        {text: 'Other', value: '0'},
                    ]
                },
                SERIAL_SELECT: {
                    acceptReporters: true,
                    items: [
                        {text: 'Serial port 0', value: 'Serial'},
                        {text: 'Serial port 1', value: 'Serial1'},
                    ]
                },
                SERIAL_BAUDRATE: {
                    acceptReporters: true,
                    items: [
                        {text: '9600', value: '9600'},
                        {text: '14400', value: '14400'},
                        {text: '19200', value: '19200'},
                        {text: '38400', value: '38400'},
                        {text: '56000', value: '56000'},
                        {text: '57600', value: '57600'},
                        {text: '115200', value: '115200'},
                        {text: '128000', value: '128000'},
                        {text: '256000', value: '256000'},
                    ]
                },
                SERIAL_OUTPUTMODE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Print', value: 'print'},
                        {text: 'Print with newline', value: 'println'},
                        {text: 'Send data', value: 'write'},
                    ]
                },
                FLAG_OUTPUTMODE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Number', value: 'number'},
                        {text: 'String', value: 'string'},
                    ]
                },
                FLAG_OUTPUTMODE1: {
                    acceptReporters: true,
                    items: [
                        {text: 'Integer', value: 'number'},
                        {text: 'Floating point', value: 'float1'},
                        {text: 'String', value: 'string'},
                    ]
                },
                MOTOR_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Left motor 1', value: '1'},
                        {text: 'Right motor 1', value: '2'},
                        {text: 'Left motor 2', value: '3'},
                        {text: 'Right motor 2', value: '4'},
                    ]
                },
                Pump_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Left motor 1', value: '1'},
                        {text: 'Left motor 2', value: '3'},
                    ]
                },
                hummotor_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'Bluetooth port', value: '1'},
                    ]
                },
                humid_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'ID1', value: '1'},
                        {text: 'ID2', value: '2'},
                        {text: 'ID3', value: '3'},
                        {text: 'ID4', value: '4'},
                        {text: 'ID5', value: '5'},
                    ]
                },
                hummotor_direction: {
                    acceptReporters: true,
                    items: [
                        {text: 'Forward', value: '1'},
                        {text: 'Reverse', value: '2'},
                    ]
                },
                LINE_state: {
                    acceptReporters: true,
                    items: [
                        {text: 'White', value: '0'},
                        {text: 'Black', value: '1'},
                        {text: 'Ignore', value: '2'},
                    ]
                },
                LINE_flag: {
                    acceptReporters: true,
                    items: [
                        {text: 'Leftmost', value: '0'},
                        {text: 'Left', value: '1'},
                        {text: 'Middle', value: '2'},
                        {text: 'Right', value: '3'},
                        {text: 'Rightmost', value: '4'},
                    ]
                },
                GYRO_flag: {
                    acceptReporters: true,
                    items: [
                        {text: 'Angular velocity X', value: '1'},
                        {text: 'Angular velocity Y', value: '2'},
                        {text: 'Angular velocity Z', value: '3'},
                        {text: 'Acceleration X', value: '4'},
                        {text: 'Acceleration Y', value: '5'},
                        {text: 'Acceleration Z', value: '6'},
                    ]
                },
                SENSOR_flag: {
                    acceptReporters: true,
                    items: [
                        {text: 'Flame sensor', value: 'flame'},
                        {text: 'Touch sensor', value: 'touch'},
                        {text: 'Touch sensor', value: 'touchpp'},
                        {text: 'Magnetic sensor', value: 'Magnetic'},
                        {text: 'Tilt sensor', value: 'tilt'},
                    ]
                },
                SENSOR_flag_anagle1: {
                    acceptReporters: true,
                    items: [
                        {text: 'Air pressure sensor', value: 'AirPressure'},
                    ]
                },
                MOTOR_DIR: {
                    acceptReporters: true,
                    items: [
                        {text: 'Forward', value: '0'},
                        {text: 'Backward', value: '1'},
                    ]
                },
                LED_LEVEL: {
                    acceptReporters: true,
                    items: [
                        {text: 'On', value: '1'},
                        {text: 'Off', value: '0'},
                    ]
                },
                INOUT_LEVEL: {
                    acceptReporters: true,
                    items: [
                        {text: 'High level', value: '1'},
                        {text: 'Low level', value: '0'},
                    ]
                },
                gesture_LEVEL: {
                    acceptReporters: true,
                    items: [
                        {text: 'Up', value: 'APDS9960_UP'},
                        {text: 'Down', value: 'APDS9960_DOWN'},
                        {text: 'Left', value: 'APDS9960_LEFT'},
                        {text: 'Right', value: 'APDS9960_RIGHT'},
                    ]
                },
                BODY_STATE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Sensing', value: '1'},
                        {text: 'Not sensing', value: '0'},
                    ]
                },
                Line_Sign: {
                    acceptReporters: true,
                    items: [
                        {text: 'Middle', value: '2'},
                        {text: 'Leftmost', value: '0'},
                        {text: 'Left', value: '1'},
                        {text: 'Right', value: '3'},
                        {text: 'Rightmost', value: '4'},
                    ]
                },
                U_SPORT: {
                    acceptReporters: true,
                    items: [
                        {text: 'Ultrasonic', value: '1'},
                    ]
                },
                Remote_touch: {
                    acceptReporters: true,
                    items: [
                        {text: 'Release', value: '53'},
                        {text: 'Up', value: '44'},
                        {text: 'Down', value: '62'},
                        {text: 'Left', value: '63'},
                        {text: 'Right', value: '61'},
                        {text: 'Upper left', value: '54'},
                        {text: 'Lower left', value: '51'},
                        {text: 'Upper right', value: '60'},
                        {text: 'Lower right', value: '57'},
                        {text: 'F1', value: '50'},
                        {text: 'F2', value: '35'},
                        {text: 'F3', value: '52'},
                        {text: 'F4', value: '37'},
                        {text: 'F5', value: '38'},
                        {text: 'F6', value: '55'},
                    ]
                },
                Remote_string: {
                    acceptReporters: true,
                    items: [
                        {text: 'Key value 1', value: 'bleKey1'},
                        {text: 'Key value 2', value: 'bleKey2'},
                        {text: 'Status', value: 'sta'},
                    ]
                },
                Remote_mode: {
                    acceptReporters: true,
                    items: [
                        {text: 'Button', value: '1'},
                        {text: 'Joystick', value: '2'},
                    ]
                },
                Remote_number: {
                    acceptReporters: true,
                    items: [
                        {text: 'Up', value: '1'},
                        {text: 'Down', value: '3'},
                        {text: 'Left', value: '4'},
                        {text: 'Right', value: '2'},
                        {text: 'Release', value: '127'},
                    ]
                },
                key_touch: {
                    acceptReporters: true,
                    items: [
                        {text: 'Keyboard 0', value: '0'},
                        {text: 'Keyboard 1', value: '1'},
                        {text: 'Keyboard 2', value: '2'},
                        {text: 'Keyboard 3', value: '3'},
                        {text: 'Keyboard 4', value: '4'},
                        {text: 'Keyboard 5', value: '5'},
                        {text: 'Keyboard 6', value: '6'},
                        {text: 'Keyboard 7', value: '7'},
                        {text: 'Keyboard 8', value: '8'},
                        {text: 'Keyboard 9', value: '9'},
                        {text: 'Cancel', value: '10'},
                        {text: 'Confirm', value: '11'},
                        {text: 'Release', value: '12'},
                    ]
                },
                BUEEZR_rhythm: {
                    acceptReporters: true,
                    items: [
                        {text: 'Do', value: '1'},
                        {text: 'Re', value: '2'},
                        {text: 'Mi', value: '3'},
                        {text: 'Fa', value: '4'},
                        {text: 'So', value: '5'},
                        {text: 'La', value: '6'},
                        {text: 'Xi', value: '7'},
                    ]
                },
                TIMES: {
                    acceptReporters: true,
                    items: [
                        {text: 'Millisecond', value: 'ms'},
                    ]
                },
            }
        };
    }

    main () {}
    Set_led () {}
    Set_pump () {}
    Set_Buzzer () {}
    Set_Buzzerfrequency () {}
    Set_servo () {}
    Set_mp3 () {}
    Set_motor () {}
    SET_LED_juzhen () {}
    Set_LED_juzhenone () {}
    Set_BuzzerTone () {}
    Set_RGB () {}
    Set_OLED () {}
    Set_OLED_clear () {}
    Set_blood_update () {}
    get_HeartRate () { return 0; }
    get_BloodOxygen () { return 0; }
    Rain_sensor () { return 0; }
    pressuree_sensor () { return 0; }
    gas_sensor () { return 0; }
    ir_anagle_sensor () { return 0; }
    cds_anagle_sensor () { return 0; }
    Volume_sensor () { return 0; }
    CodeSwitch_sensor () { return 0; }
    Ultrasonic_sensor () { return 0; }
    SoilHumidity_sensor () { return 0; }
    SoilTemperature_sensor () { return 0; }
    AirTemperature_sensor () { return 0; }
    AirHumidity_sensor () { return 0; }
    press_sensor () { return 0; }
    GYRO_sensor () { return 0; }
    Keypad_sensor () { return 0; }
    Read_keynum () { return 0; }
    gesture_sensor () { return 0; }
    Read_gesturenum () { return 0; }
    color_sensor3 () { return 0; }
    Remote_sensor () { return false; }
    Remote_updateble () {}
    Remote_func () {}
    Remote_ble () { return 0; }
    Remote_MODE () { return 0; }
    Remote_NUMBER () { return 0; }
    Touch_sensor () { return false; }
    Touchpp_sensor () { return false; }
    Magnetic_sensor () { return false; }
    flame_sensor () { return false; }
    tile_sensor () { return false; }
    IR_sensor () { return false; }
    CDS_sensor () { return false; }
    MIC_sensor () { return false; }
    color_sensor () { return false; }
    color_sensor2 () { return false; }
    body_sensor () { return false; }
    touch_bord () { return false; }
    Set_line_number () {}
    set_line_mode () {}
    PID_Line_init () {}
    PID_Line () {}
    getlineir_num () { return 0; }
    PID_setnumber () {}
    PID_setDCnumber () {}
    set_line_DCmotor () {}
    set_line_DCmotor_time () {}
    set_line_flag () {}
    set_line_flag2 () {}
    get_line_state () { return false; }
    set_line_dcspeed () {}
    set_hum_motor () {}
    set_hum_motordiection () {}
    set_hum_motorled () {}
    set_hum_motoridnum () {}
    set_hum_stop () {}
    Read_digital () { return 0; }
    Read_digital_bool () { return false; }
    Read_anagle () { return 0; }
    Set_digital () {}
    serialInit () {}
    serialOutput1 () {}
    delay () {}
}

module.exports = RaceroMrtXuno;
