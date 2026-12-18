const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

/**
 * Katalog blok MRT X — mencakup fitur Input/Output board MRT X.
 * Opcode harus sama dengan `racero-compiler/src/mrtx/index.js`
 * (VM menambah prefix `mrtx_`).
 */
class RaceroMrtX {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getInfo () {
        return {
            id: 'mrtx',
            name: 'MRT X',
            color1: '#E85830',
            color2: '#C44520',
            color3: '#A33818',
            blocks: [
                // HAT
                {
                    opcode: 'main',
                    blockType: BlockType.HAT,
                    text: ['setup', 'loop'],
                    branchCount: 2,
                    isTerminal: true,
                    isEdgeActivated: false
                },
                '---',
                // COMMAND
                {
                    opcode: 'Set_motor',
                    blockType: BlockType.COMMAND,
                    text: 'DC motor [MOTOR] [DIR] speed [SPEED]',
                    arguments: {
                        MOTOR: {type: ArgumentType.STRING, menu: 'MOTOR', defaultValue: '0'},
                        DIR: {type: ArgumentType.STRING, menu: 'MOTOR_DIR', defaultValue: '1'},
                        SPEED: {type: ArgumentType.SLIDER_MRTX, defaultValue: 0}
                    }
                },
                {
                    opcode: 'Set_servo',
                    blockType: BlockType.COMMAND,
                    text: 'Servo motor port [PIN] angle [ANGLE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'SERVO_PIN', defaultValue: '1'},
                        ANGLE: {type: ArgumentType.NUMBER, defaultValue: '90'}
                    }
                },
                {
                    opcode: 'Set_lsm',
                    blockType: BlockType.COMMAND,
                    text: 'LSM id [ID] setId [SETID] mode [MODE] position [POS] speed [SPEED] R [R] G [G] B [B]',
                    arguments: {
                        ID: {type: ArgumentType.STRING, menu: 'LSM_ID', defaultValue: '1'},
                        SETID: {type: ArgumentType.NUMBER, defaultValue: '1'},
                        MODE: {type: ArgumentType.STRING, menu: 'LSM_MODE', defaultValue: '0'},
                        POS: {type: ArgumentType.NUMBER, defaultValue: '0'},
                        SPEED: {type: ArgumentType.NUMBER, defaultValue: '50'},
                        R: {type: ArgumentType.NUMBER, defaultValue: '0'},
                        G: {type: ArgumentType.NUMBER, defaultValue: '0'},
                        B: {type: ArgumentType.NUMBER, defaultValue: '0'}
                    }
                },
                {
                    opcode: 'Set_led',
                    blockType: BlockType.COMMAND,
                    text: 'LED port [PIN] state [STATE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'OUT_PIN', defaultValue: '1'},
                        STATE: {type: ArgumentType.STRING, menu: 'ON_OFF', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Set_rgb',
                    blockType: BlockType.COMMAND,
                    text: 'RGB LED port [PIN] R [R] G [G] B [B]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'OUT_PIN', defaultValue: '1'},
                        R: {type: ArgumentType.NUMBER, defaultValue: '255'},
                        G: {type: ArgumentType.NUMBER, defaultValue: '0'},
                        B: {type: ArgumentType.NUMBER, defaultValue: '0'}
                    }
                },
                {
                    opcode: 'Set_buzzer',
                    blockType: BlockType.COMMAND,
                    text: 'Buzzer on-board [STATE]',
                    arguments: {
                        STATE: {type: ArgumentType.STRING, menu: 'ON_OFF', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Set_buzzer_tone',
                    blockType: BlockType.COMMAND,
                    text: 'Buzzer port [PIN] duration [MS] ms frequency [FREQ] Hz',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'OUT_PIN_BOARD', defaultValue: '6'},
                        MS: {type: ArgumentType.NUMBER, defaultValue: '200'},
                        FREQ: {type: ArgumentType.NUMBER, defaultValue: '1000'}
                    }
                },
                {
                    opcode: 'Lcd_command',
                    blockType: BlockType.COMMAND,
                    text: 'LCD command [CMD]',
                    arguments: {
                        CMD: {type: ArgumentType.STRING, menu: 'LCD_CMD', defaultValue: '0'}
                    }
                },
                {
                    opcode: 'Lcd_string',
                    blockType: BlockType.COMMAND,
                    text: 'LCD column [X] line [Y] text [TEXT]',
                    arguments: {
                        X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                        Y: {type: ArgumentType.STRING, menu: 'LCD_LINE', defaultValue: '0'},
                        TEXT: {type: ArgumentType.STRING, defaultValue: 'Hello'}
                    }
                },
                {
                    opcode: 'Lcd_value',
                    blockType: BlockType.COMMAND,
                    text: 'LCD column [X] line [Y] value [VALUE]',
                    arguments: {
                        X: {type: ArgumentType.NUMBER, defaultValue: '0'},
                        Y: {type: ArgumentType.STRING, menu: 'LCD_LINE', defaultValue: '0'},
                        VALUE: {type: ArgumentType.NUMBER, defaultValue: '0'}
                    }
                },
                {
                    opcode: 'Oled_clear',
                    blockType: BlockType.COMMAND,
                    text: 'OLED clear screen'
                },
                {
                    opcode: 'Oled_string',
                    blockType: BlockType.COMMAND,
                    text: 'OLED line [LINE] text [TEXT] size [SIZE]',
                    arguments: {
                        LINE: {type: ArgumentType.STRING, menu: 'OLED_LINE', defaultValue: '0'},
                        TEXT: {type: ArgumentType.STRING, defaultValue: 'Hello'},
                        SIZE: {type: ArgumentType.STRING, menu: 'OLED_SIZE', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Digital_write',
                    blockType: BlockType.COMMAND,
                    text: 'Digital write port [PIN] state [STATE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'OUT_PIN', defaultValue: '1'},
                        STATE: {type: ArgumentType.STRING, menu: 'ON_OFF', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Set_remocon_id',
                    blockType: BlockType.COMMAND,
                    text: 'Set remocon ID [ID]',
                    arguments: {
                        ID: {type: ArgumentType.NUMBER, defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Color_init',
                    blockType: BlockType.COMMAND,
                    text: 'Color sensor init'
                },
                {
                    opcode: 'Color_white_balance',
                    blockType: BlockType.COMMAND,
                    text: 'Color sensor white balance'
                },
                {
                    opcode: 'Delay',
                    blockType: BlockType.COMMAND,
                    text: 'Delay [NUM] [UNIT]',
                    arguments: {
                        NUM: {type: ArgumentType.NUMBER, defaultValue: '500'},
                        UNIT: {type: ArgumentType.STRING, menu: 'DELAY_UNIT', defaultValue: '3'}
                    }
                },
                '---',
                // BOOLEAN
                {
                    opcode: 'Remocon',
                    blockType: BlockType.BOOLEAN,
                    text: 'Remocon button [BUTTON]',
                    arguments: {
                        BUTTON: {type: ArgumentType.STRING, menu: 'REMOCON', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'IR_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'IR port [PIN] [CMP] [VALUE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        CMP: {type: ArgumentType.STRING, menu: 'SENSE_NONE', defaultValue: '1'},
                        VALUE: {type: ArgumentType.NUMBER, defaultValue: '500'}
                    }
                },
                {
                    opcode: 'Touch',
                    blockType: BlockType.BOOLEAN,
                    text: 'Touch port [PIN] [STATE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        STATE: {type: ArgumentType.STRING, menu: 'PRESS', defaultValue: '0'}
                    }
                },
                {
                    opcode: 'Cds',
                    blockType: BlockType.BOOLEAN,
                    text: 'Cds port [PIN] [LIGHT] threshold [VALUE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        LIGHT: {type: ArgumentType.STRING, menu: 'LIGHT_DARK', defaultValue: '1'},
                        VALUE: {type: ArgumentType.NUMBER, defaultValue: '500'}
                    }
                },
                {
                    opcode: 'Mic',
                    blockType: BlockType.BOOLEAN,
                    text: 'Mic port [PIN] [CMP]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        CMP: {type: ArgumentType.STRING, menu: 'SENSE_NONE', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Ultrasonic_less',
                    blockType: BlockType.BOOLEAN,
                    text: 'Distance is less than [V] cm',
                    arguments: {
                        V: {type: ArgumentType.NUMBER, defaultValue: '10'}
                    }
                },
                {
                    opcode: 'Ultrasonic_more',
                    blockType: BlockType.BOOLEAN,
                    text: 'Distance is more than [V] cm',
                    arguments: {
                        V: {type: ArgumentType.NUMBER, defaultValue: '10'}
                    }
                },
                {
                    opcode: 'Ultrasonic_between',
                    blockType: BlockType.BOOLEAN,
                    text: 'Distance is between [V1] and [V2] cm',
                    arguments: {
                        V1: {type: ArgumentType.NUMBER, defaultValue: '10'},
                        V2: {type: ArgumentType.NUMBER, defaultValue: '50'}
                    }
                },
                {
                    // Blok lama: disembunyikan dari palette, tetap ada agar proyek lama bisa dibuka.
                    opcode: 'Ultrasonic_compare',
                    blockType: BlockType.BOOLEAN,
                    hideFromPalette: true,
                    text: 'Ultrasonic [MODE] min [V1] max [V2] cm',
                    arguments: {
                        MODE: {type: ArgumentType.STRING, menu: 'ULTRA_MODE', defaultValue: '3'},
                        V1: {type: ArgumentType.NUMBER, defaultValue: '10'},
                        V2: {type: ArgumentType.NUMBER, defaultValue: '50'}
                    }
                },
                {
                    opcode: 'Color_sensor',
                    blockType: BlockType.BOOLEAN,
                    text: 'Color is [COLOR]',
                    arguments: {
                        COLOR: {type: ArgumentType.STRING, menu: 'COLOR', defaultValue: '0'}
                    }
                },
                {
                    opcode: 'Line_judge',
                    blockType: BlockType.BOOLEAN,
                    text: 'Line OL [OL] L [L] M [M] R [R] OR [OR]',
                    arguments: {
                        OL: {type: ArgumentType.STRING, menu: 'LINE_STATE', defaultValue: '1'},
                        L: {type: ArgumentType.STRING, menu: 'LINE_STATE', defaultValue: '1'},
                        M: {type: ArgumentType.STRING, menu: 'LINE_STATE', defaultValue: '1'},
                        R: {type: ArgumentType.STRING, menu: 'LINE_STATE', defaultValue: '1'},
                        OR: {type: ArgumentType.STRING, menu: 'LINE_STATE', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Digital_read',
                    blockType: BlockType.BOOLEAN,
                    text: 'Digital read port [PIN] is [STATE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        STATE: {type: ArgumentType.STRING, menu: 'HIGH_LOW', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Analog_compare',
                    blockType: BlockType.BOOLEAN,
                    text: 'Analog port [PIN] [CMP] [VALUE]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'},
                        CMP: {type: ArgumentType.STRING, menu: 'SENSE_NONE', defaultValue: '1'},
                        VALUE: {type: ArgumentType.NUMBER, defaultValue: '500'}
                    }
                },
                {
                    opcode: 'Key_on_board',
                    blockType: BlockType.BOOLEAN,
                    text: 'Start key [STATE]',
                    arguments: {
                        STATE: {type: ArgumentType.STRING, menu: 'PRESS', defaultValue: '0'}
                    }
                },
                '---',
                // REPORTER
                {
                    opcode: 'Ultrasonic',
                    blockType: BlockType.REPORTER,
                    text: 'Ultrasonic distance cm'
                },
                {
                    opcode: 'Color_sensor2',
                    blockType: BlockType.REPORTER,
                    text: 'Color sensor2 value [COLOR]',
                    arguments: {
                        COLOR: {type: ArgumentType.STRING, menu: 'COLOR2', defaultValue: '1'}
                    }
                },
                {
                    opcode: 'Gyro',
                    blockType: BlockType.REPORTER,
                    text: 'Gyro [AXIS]',
                    arguments: {
                        AXIS: {type: ArgumentType.STRING, menu: 'GYRO_AXIS', defaultValue: 'Angle_X'}
                    }
                },
                {
                    opcode: 'Line_value',
                    blockType: BlockType.REPORTER,
                    text: 'Line sensor value'
                },
                {
                    opcode: 'Analog_read',
                    blockType: BlockType.REPORTER,
                    text: 'Analog read port [PIN]',
                    arguments: {
                        PIN: {type: ArgumentType.STRING, menu: 'IN_PIN', defaultValue: '1'}
                    }
                }
            ],
            menus: {
                OUT_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'OUT 1', value: '1'},
                        {text: 'OUT 2', value: '2'},
                        {text: 'OUT 3', value: '3'},
                        {text: 'OUT 4', value: '4'},
                        {text: 'OUT 5', value: '5'}
                    ]
                },
                OUT_PIN_BOARD: {
                    acceptReporters: true,
                    items: [
                        {text: 'OUT 1', value: '1'},
                        {text: 'OUT 2', value: '2'},
                        {text: 'OUT 3', value: '3'},
                        {text: 'OUT 4', value: '4'},
                        {text: 'OUT 5', value: '5'},
                        {text: 'On-board', value: '6'}
                    ]
                },
                SERVO_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'OUT 1', value: '1'},
                        {text: 'OUT 2', value: '2'},
                        {text: 'OUT 3', value: '3'},
                        {text: 'OUT 4', value: '4'},
                        {text: 'OUT 5', value: '5'}
                    ]
                },
                IN_PIN: {
                    acceptReporters: true,
                    items: [
                        {text: 'IN 1', value: '1'},
                        {text: 'IN 2', value: '2'},
                        {text: 'IN 3', value: '3'},
                        {text: 'IN 4', value: '4'},
                        {text: 'IN 5', value: '5'}
                    ]
                },
                MOTOR: {
                    acceptReporters: true,
                    items: [
                        {text: 'L1_Motor', value: '0'},
                        {text: 'R1_Motor', value: '1'},
                        {text: 'L2_Motor', value: '2'},
                        {text: 'R2_Motor', value: '3'}
                    ]
                },
                MOTOR_DIR: {
                    acceptReporters: true,
                    items: [
                        {text: 'forward', value: '1'},
                        {text: 'backward', value: '-1'}
                    ]
                },
                ON_OFF: {
                    acceptReporters: true,
                    items: [
                        {text: 'ON', value: '1'},
                        {text: 'OFF', value: '0'}
                    ]
                },
                HIGH_LOW: {
                    acceptReporters: true,
                    items: [
                        {text: 'High', value: '1'},
                        {text: 'Low', value: '0'}
                    ]
                },
                PRESS: {
                    acceptReporters: true,
                    items: [
                        {text: 'Pressed', value: '0'},
                        {text: 'Released', value: '1'}
                    ]
                },
                SENSE_NONE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Sensed', value: '1'},
                        {text: 'None', value: '0'}
                    ]
                },
                LIGHT_DARK: {
                    acceptReporters: true,
                    items: [
                        {text: 'Light', value: '1'},
                        {text: 'Dark', value: '0'}
                    ]
                },
                DELAY_UNIT: {
                    acceptReporters: true,
                    items: [
                        {text: 'milliseconds', value: '3'},
                        {text: 'seconds', value: '2'},
                        {text: 'minutes', value: '1'},
                        {text: 'hours', value: '0'},
                        {text: 'microseconds', value: '4'}
                    ]
                },
                REMOCON: {
                    acceptReporters: true,
                    items: [
                        {text: 'Button 1', value: '1'},
                        {text: 'Button 2', value: '2'},
                        {text: 'Button 3', value: '3'},
                        {text: 'Button 4', value: '4'},
                        {text: 'Button 5', value: '5'},
                        {text: 'Button 6', value: '6'},
                        {text: 'Button 7', value: '7'},
                        {text: 'Button 8', value: '8'}
                    ]
                },
                ULTRA_MODE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Less than', value: '0'},
                        {text: 'More than', value: '1'},
                        {text: 'Between', value: '2'},
                        {text: 'Stadiometry', value: '3'}
                    ]
                },
                COLOR: {
                    acceptReporters: true,
                    items: [
                        {text: 'Red', value: '0'},
                        {text: 'Green', value: '1'},
                        {text: 'Blue', value: '2'},
                        {text: 'Cyan', value: '3'},
                        {text: 'Magenta', value: '4'},
                        {text: 'Yellow', value: '5'},
                        {text: 'Unknown', value: '6'}
                    ]
                },
                COLOR2: {
                    acceptReporters: true,
                    items: [
                        {text: 'RED', value: '1'},
                        {text: 'YELLOW', value: '2'},
                        {text: 'GREEN', value: '3'},
                        {text: 'CYAN', value: '4'},
                        {text: 'BLUE', value: '5'},
                        {text: 'ORANGE', value: '6'},
                        {text: 'PURPLE', value: '7'}
                    ]
                },
                GYRO_AXIS: {
                    acceptReporters: true,
                    items: [
                        {text: 'Accel X', value: 'Accel_X'},
                        {text: 'Accel Y', value: 'Accel_Y'},
                        {text: 'Accel Z', value: 'Accel_Z'},
                        {text: 'Gyro X', value: 'Gyro_X'},
                        {text: 'Gyro Y', value: 'Gyro_Y'},
                        {text: 'Gyro Z', value: 'Gyro_Z'},
                        {text: 'Angle X', value: 'Angle_X'},
                        {text: 'Angle Y', value: 'Angle_Y'},
                        {text: 'Angle Z', value: 'Angle_Z'}
                    ]
                },
                LINE_STATE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Black', value: '1'},
                        {text: 'White', value: '0'},
                        {text: 'Indeterminate', value: '2'}
                    ]
                },
                LCD_CMD: {
                    acceptReporters: true,
                    items: [
                        {text: 'Clear', value: '0'},
                        {text: 'Backlight On', value: '1'},
                        {text: 'Backlight Off', value: '2'},
                        {text: 'Display On', value: '3'},
                        {text: 'Display Off', value: '4'},
                        {text: 'Find Address', value: '5'}
                    ]
                },
                LCD_LINE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Line 1', value: '0'},
                        {text: 'Line 2', value: '1'}
                    ]
                },
                OLED_LINE: {
                    acceptReporters: true,
                    items: [
                        {text: 'Line 1', value: '0'},
                        {text: 'Line 2', value: '1'},
                        {text: 'Line 3', value: '2'},
                        {text: 'Line 4', value: '3'},
                        {text: 'Line 5', value: '4'},
                        {text: 'Line 6', value: '5'},
                        {text: 'Line 7', value: '6'},
                        {text: 'Line 8', value: '7'}
                    ]
                },
                OLED_SIZE: {
                    acceptReporters: true,
                    items: [
                        {text: '6x8', value: '1'},
                        {text: '8x16', value: '2'}
                    ]
                },
                LSM_ID: {
                    acceptReporters: true,
                    items: Array.from({length: 18}, (_, i) => ({
                        text: `ID${i + 1}`,
                        value: `${i + 1}`
                    }))
                },
                LSM_MODE: {
                    acceptReporters: true,
                    items: [
                        {text: 'model1', value: '1'},
                        {text: 'model2', value: '0'}
                    ]
                }
            }
        };
    }
}

module.exports = RaceroMrtX;
