const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

const {
    boards,
    PinCapability,
    getBoardPinsMenu,
    resolveBoardName
} = require('racero-boards');

const formatMessage = require('format-message');

const iconURI = "data:image/png;base64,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";

/**
 * Kelas dasar extension Pins.
 *
 * Bisa dipakai langsung, atau diwarisi oleh wrapper board-specific
 * seperti Pins UNO / Pins ESP32 lewat opsi:
 * - extensionId / extensionName: identitas kategori di toolbox
 * - forcedBoardName: kunci board agar menu pin tidak berubah
 * - defaultPins: nilai default pin untuk tiap jenis blok
 */
class RaceroPins {
    /**
     * @param {object} runtime Runtime Racero VM.
     * @param {object} [options] Opsi konfigurasi board/extension.
     */
    constructor (runtime, options = {}) {
        this.runtime = runtime;
        this.extensionId = options.extensionId || 'pins';
        this.extensionName = options.extensionName || 'Pins';
        this.forcedBoardName = options.forcedBoardName || null;
        this.defaultPins = Object.assign({
            digital: 0,
            pwm: 0,
            analogWrite: 0,
            servo: 0,
            buzzer: 0,
            digitalRead: 0,
            analogRead: 0,
            trig: 0,
            echo: 0
        }, options.defaultPins || {});

        if (this.forcedBoardName) {
            this.boardName = this.forcedBoardName;
            // Jangan timpa boardConfig kalau user sudah pilih board ESP32 lain.
            // Hanya set default saat belum ada.
            if (!this.runtime.boardConfig) {
                this.runtime.boardConfig = {name: this.boardName};
            } else if (!/esp32/i.test(this.runtime.boardConfig.name || '')) {
                this.runtime.boardConfig.name = this.boardName;
            }
        } else if (this.runtime.boardConfig && this.runtime.boardConfig.name) {
            this.boardName = resolveBoardName(this.runtime.boardConfig.name);
            this.runtime.boardConfig.name = this.boardName;
        } else {
            this.boardName = "Arduino Uno";
            this.runtime.boardConfig = {
                name: this.boardName
            };
        }

        if (!this.forcedBoardName) {
            this.runtime.on('PROJECT_LOADED', () => {
                if (this.runtime.boardConfig) {
                    this.changeBoard(this.runtime.boardConfig.name);
                }
            });
        }

    }
    /**
     * Ganti board aktif. Diabaikan jika extension dikunci ke satu board
     * (contoh: Pins UNO / Pins ESP32).
     * @param {string} boardName Nama board baru.
     */
    changeBoard(boardName) {
        if (this.forcedBoardName) return;
        boardName = resolveBoardName(boardName);
        if (this.boardName === boardName) return;
        this.boardName = boardName;
        this.runtime.boardConfig.name = boardName;

        this.runtime.requestBlocksUpdate();
    }

    /**
     * Ambil pin default untuk jenis blok tertentu.
     * @param {string} kind Jenis pin (digital, pwm, servo, dll).
     * @returns {number} Nomor pin default.
     */
    getDefaultPin(kind) {
        return this.defaultPins[kind] ?? 0;
    }
    getInfo() {
        return {
            id: this.extensionId,
            name: this.extensionName,
            color1: '#D84315',
            color2: '#BF360C',
            color3: '#8E2400',
            menuIconURI: iconURI,
            blocks: [
                {
                    opcode: 'boardStart',
                    blockType: BlockType.HAT,
                    text: formatMessage({
                        id: 'pins.boardStart',
                        default: 'when board started',
                        description: 'when board started'
                    }),
                    isEdgeActivated: false
                },
                {
                    opcode: 'digitalWrite',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'pins.digitalWrite',
                        default: 'write digital pin [PIN] to [VALUE]',
                        description: 'write value to digital pin'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'digitalOutputPinsMenu',
                            defaultValue: this.getDefaultPin('digital')
                        },
                        VALUE: {
                            type: ArgumentType.NUMBER,
                            menu: 'digitalValueMenu',
                            defaultValue: 1
                        }
                    }
                },
                {
                    opcode: 'pwmWrite',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'pins.pwmWrite',
                        default: 'write pwm pin [PIN] to [VALUE]',
                        description: 'write value to pwm pin'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'pwmPinsMenu',
                            defaultValue: this.getDefaultPin('pwm')
                        },
                        VALUE: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: 'analogWrite',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'pins.analogWrite',
                        default: 'write analog pin [PIN] to [VALUE]',
                        description: 'write value to analog pin'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'analogOutputPinsMenu',
                            defaultValue: this.getDefaultPin('analogWrite')
                        },
                        VALUE: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: 'servoWrite',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'pins.servoWrite',
                        default: 'set servo [PIN] rotation to [VALUE]',
                        description: 'set servo rotation'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'servoPinsMenu',
                            defaultValue: this.getDefaultPin('servo')
                        },
                        VALUE: {
                            type: ArgumentType.ANGLE,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: 'buzzerWrite',
                    blockType: BlockType.COMMAND,
                    text: formatMessage({
                        id: 'pins.buzzerWrite',
                        default: 'play tone [PIN] of note [NOTE] & beat [BEAT]',
                        description: 'set servo rotation'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'digitalOutputPinsMenu',
                            defaultValue: this.getDefaultPin('buzzer')
                        },
                        NOTE: {
                            type: ArgumentType.NUMBER,
                            menu: 'buzzerNoteMenu'
                        },
                        BEAT: {
                            type: ArgumentType.NUMBER,
                            menu: 'buzzerBeatMenu'
                        }
                    }
                },
                {
                    opcode: 'digitalRead',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'pins.digitalRead',
                        default: 'read digital pin [PIN]',
                        description: 'turn a motor on for some time'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'digitalInputPinsMenu',
                            defaultValue: this.getDefaultPin('digitalRead')
                        }
                    }
                },
                {
                    opcode: 'analogRead',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'pins.analogRead',
                        default: 'read analog pin [PIN]',
                        description: 'turn a motor on for some time'
                    }),
                    arguments: {
                        PIN: {
                            type: ArgumentType.NUMBER,
                            menu: 'analogInputPinsMenu',
                            defaultValue: this.getDefaultPin('analogRead')
                        }
                    }
                },
                {
                    opcode: 'ultrasonicRead',
                    blockType: BlockType.REPORTER,
                    text: 'distance (cm) trig [TRIG] echo [ECHO]',
                    arguments: {
                        TRIG: {
                            type: ArgumentType.NUMBER,
                            menu: 'digitalOutputPinsMenu',
                            defaultValue: this.getDefaultPin('trig')
                        },
                        ECHO: {
                            type: ArgumentType.NUMBER,
                            menu: 'digitalInputPinsMenu',
                            defaultValue: this.getDefaultPin('echo')
                        }
                    }
                },
                {
                    opcode: 'map',
                    blockType: BlockType.REPORTER,
                    text: formatMessage({
                        id: 'pins.map',
                        default: 'map [VALUE] from [FROM1] ~ [TO1] to [FROM2] ~ [TO2]',
                        description: 'map value from one range to another'
                    }),
                    arguments: {
                        VALUE: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        FROM1: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        TO1: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 1023
                        },
                        FROM2: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        TO2: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 255
                        },
                    }
                },
            ],
            menus: {
                digitalValueMenu: {
                    acceptReporters: true,
                    items: [
                        { text: 'high', value: '1'},
                        { text: 'low', value: '0'}
                    ]
                },
                digitalInputPinsMenu: {
                    acceptReporters: true,
                    items: 'getDigitalInputPins'
                },
                digitalOutputPinsMenu: {
                    acceptReporters: true,
                    items: 'getDigitalOutputPins'
                },
                pwmPinsMenu: {
                    acceptReporters: true,
                    items: 'getPwmPins'
                },
                servoPinsMenu: {
                    acceptReporters: true,
                    items: 'getServoPins'
                },
                analogInputPinsMenu: {
                    acceptReporters: true,
                    items: 'getAnalogInputPins'
                },
                analogOutputPinsMenu: {
                    acceptReporters: true,
                    items: 'getAnalogOutputPins'
                },
                buzzerNoteMenu: {
                    acceptReporters: false,
                    items: 'getBuzzerNote'
                },
                buzzerBeatMenu: {
                    acceptReporters: false,
                    items: [
                        {text: 'Whole', value: '1000'},
                        {text: 'Half', value: '500'},
                        {text: 'Quarter', value: '250'},
                        {text: 'Eighth', value: '125'},
                    ]
                }
            }
        };
    }
    boardStart (args) {
    }
    _invokePin (name, payload) {
        const reportError = err => {
            let error = err instanceof Error ? err : new Error(String(err));
            if (/FIRMATA:\s*Board is not connected/i.test(error.message) ||
                /board is not connected/i.test(error.message)) {
                error = new Error(
                    'Sesi Live Mode putus.\n\nTurn Live Mode Off → On lagi, tunggu selesai, lalu green flag.'
                );
            } else if (/semaphore timeout|os error 121|koneksi serial timeout/i.test(error.message)) {
                error = new Error(
                    'Koneksi USB ke board timeout.\n\nCabut-colok kabel USB, lalu Turn Live Mode Off → On, tunggu selesai, baru green flag.'
                );
            }
            console.error('[Live]', name, payload, error);
            if (typeof window !== 'undefined' && !window.__garudabotLiveErrorShown) {
                window.__garudabotLiveErrorShown = true;
                window.alert(
                    'Green flag jalan, tapi perintah ke board gagal:\n\n' + error.message
                );
            }
            return error;
        };

        const tryInvoke = () => {
            const bleLive = typeof window !== 'undefined' ? window.__garudabotBleLive : null;
            if (bleLive && typeof bleLive.isActive === 'function' && bleLive.isActive()) {
                return bleLive.invoke(name, payload);
            }
            const session = typeof window !== 'undefined' ? window.__garudabotBleLiveSession : null;
            if (session && session.active && typeof session.invoke === 'function') {
                return session.invoke(name, payload);
            }
            const transport = typeof window !== 'undefined' ? window.__garudabotLiveTransport : null;
            if (transport === 'usb') {
                const tauri = window.__TAURI__;
                if (!tauri) {
                    return Promise.reject(new Error('Live Mode USB belum siap.'));
                }
                return tauri.core.invoke(name, payload);
            }
            const target = typeof window !== 'undefined' ? window.__garudabotConnectedDevice : null;
            if (target && String(target).startsWith('ble:')) {
                return Promise.reject(new Error(
                    'Sesi BLE Live belum siap.\n\nTurn Live Mode On lagi, tunggu dialog hilang.'
                ));
            }
            return Promise.reject(new Error(
                'Live Mode belum aktif.\n\nBoard → Turn Live Mode On, tunggu selesai, baru green flag.'
            ));
        };

        const ensure = typeof window !== 'undefined' ? window.__garudabotEnsureLiveMode : null;
        const bleLive = typeof window !== 'undefined' ? window.__garudabotBleLive : null;
        const session = typeof window !== 'undefined' ? window.__garudabotBleLiveSession : null;
        const alreadyLive = (bleLive && bleLive.isActive && bleLive.isActive()) ||
            (session && session.active) ||
            (typeof window !== 'undefined' && window.__garudabotLiveTransport === 'usb');

        if (alreadyLive) {
            return tryInvoke().catch(err => Promise.reject(reportError(err)));
        }
        if (typeof ensure === 'function') {
            return ensure()
                .then(() => tryInvoke())
                .catch(err => Promise.reject(reportError(err)));
        }
        const liveOn = typeof window !== 'undefined' && window.__garudabotLiveModeOn;
        return Promise.reject(reportError(new Error(
            liveOn ?
                'Menu Live Mode On, tapi sesi putus.\n\nTurn Live Mode Off → On lagi, lalu green flag.' :
                'Live Mode belum aktif.\n\nBoard → Turn Live Mode On, tunggu selesai, baru green flag.'
        )));
    }
    digitalWrite (args) {
        const pin = Number(args.PIN);
        const value = Number(args.VALUE);
        return this._invokePin('pin_digital_write', {
            pin: pin,
            value: value
        });
    }
    pwmWrite (args) {
        const pin = Number(args.PIN);
        const value = Number(args.VALUE);
        return this._invokePin('pin_pwm_write', {
            pin: pin,
            value: value
        });
    }
    analogWrite (args) {
        const pin = Number(args.PIN);
        const value = Number(args.VALUE);
        return this._invokePin('pin_analog_write', {
            pin: pin,
            value: value
        });
    }
    servoWrite (args) {
        const pin = Number(args.PIN);
        const value = Number(args.VALUE);
        return this._invokePin('pin_servo_write', {
            pin: pin,
            value: value
        });
    }
    buzzerWrite (args) {
        const pin = Number(args.PIN);
        const note = Number(args.NOTE);
        const beat = Number(args.BEAT);
        return this._invokePin('pin_tone', {
            pin: pin,
            frequency: note,
            duration: beat
        });
    }
    digitalRead (args) {
        const pin = Number(args.PIN);
        return this._invokePin('pin_digital_read', {
            pin: pin
        }).then(value => {
            return value;
        }).catch(() => 0);
    }
    analogRead (args) {
        const pin = Number(args.PIN);
        return this._invokePin('pin_analog_read', {
            pin: pin
        }).then(value => {
            return value;
        }).catch(err => {
            console.error(err);
            return 0;
        });
    }
    ultrasonicRead (args) {
        const trig = Number(args.TRIG);
        const echo = Number(args.ECHO);
        return this._invokePin('pin_ultrasonic_read', {
            trig: trig,
            echo: echo,
        }).then(value => {
            return value;
        }).catch(err => {
            console.error(err);
            return 0;
        });

    }
    map (args) {
        const value = Number(args.VALUE);
        const from1 = Number(args.FROM1);
        const from2 = Number(args.FROM2);
        const to1 = Number(args.TO1);
        const to2 = Number(args.TO2);

        return ((value - from1) / (to1 - from1)) * (to2 - from2);
    }

    getDigitalInputPins () {
        const pins = getBoardPinsMenu(this.boardName, PinCapability.INPUT | PinCapability.DIGITAL);
        return pins;
    }

    getDigitalOutputPins () {
        console.log(boards);
        console.log(this.boardName);
        console.log(boards[this.boardName]);
        const pins = getBoardPinsMenu(this.boardName, PinCapability.OUTPUT | PinCapability.DIGITAL);
        return pins;
    }

    getPwmPins () {
        const pins = getBoardPinsMenu(this.boardName, PinCapability.OUTPUT | PinCapability.PWM);
        return pins;
    }

    getServoPins () {
        const pins = getBoardPinsMenu(this.boardName, PinCapability.OUTPUT | PinCapability.SERVO);
        return pins;
    }

    getAnalogInputPins () {
        const pins = getBoardPinsMenu(this.boardName, PinCapability.INPUT | PinCapability.ANALOG);
        return pins;
    }

    getAnalogOutputPins () {
        const pins = getBoardPinsMenu(this.boardName, PinCapability.OUTPUT | PinCapability.ANALOG);
        return pins;
    }

    getBuzzerNote () {
        return [
            // Octave 2
            {text: 'C2', value: '65'}, {text: 'D2', value: '73'},
            {text: 'E2', value: '82'}, {text: 'F2', value: '87'},
            {text: 'G2', value: '98'}, {text: 'A2', value: '110'},
            {text: 'B2', value: '123'},
            // Octave 3
            {text: 'C3', value: '131'}, {text: 'D3', value: '147'},
            {text: 'E3', value: '165'}, {text: 'F3', value: '175'},
            {text: 'G3', value: '196'}, {text: 'A3', value: '220'},
            {text: 'B3', value: '247'},
            // Octave 4
            {text: 'C4', value: '262'}, {text: 'D4', value: '294'},
            {text: 'E4', value: '330'}, {text: 'F4', value: '349'},
            {text: 'G4', value: '392'}, {text: 'A4', value: '440'},
            {text: 'B4', value: '494'},
            // Octave 5
            {text: 'C5', value: '523'}, {text: 'D5', value: '587'},
            {text: 'E5', value: '659'}, {text: 'F5', value: '698'},
            {text: 'G5', value: '784'}, {text: 'A5', value: '880'},
            {text: 'B5', value: '988'},
            // Octave 6
            {text: 'C6', value: '1047'}, {text: 'D6', value: '1175'},
            {text: 'E6', value: '1319'}, {text: 'F6', value: '1397'},
            {text: 'G6', value: '1568'}, {text: 'A6', value: '1760'},
            {text: 'B6', value: '1976'},
            // Octave 7
            {text: 'C7', value: '2093'}, {text: 'D7', value: '2349'},
            {text: 'E7', value: '2637'}, {text: 'F7', value: '2794'},
            {text: 'G7', value: '3136'}, {text: 'A7', value: '3520'},
            {text: 'B7', value: '3951'},
            // Octave 8
            {text: 'C8', value: '4186'}, {text: 'D8', value: '4699'}
        ];
    }
}

module.exports = RaceroPins;
