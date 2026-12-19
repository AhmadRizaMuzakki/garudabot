/**
 * Extension Otto: robot berkaki dua (4 servo, buzzer, LED matrix MAX7219).
 *
 * Blok dikompilasi ke library Otto (src-tauri/arduino-libraries/Otto) lewat
 * racero-compiler/src/otto, jadi hanya bekerja lewat Upload, bukan Live Mode.
 *
 * Extension ini tidak menambah board. Menu pin mengikuti board yang dipilih
 * (Arduino Uno atau ESP32).
 */

const formatMessage = require('format-message');

const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

const {
    PinCapability,
    getBoardPinsMenu
} = require('racero-boards');

/* eslint-disable max-len */
const menuIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect x="8" y="4" width="24" height="15" rx="3" fill="#4759F5"/><circle cx="15" cy="11" r="3.5" fill="#fff"/><circle cx="25" cy="11" r="3.5" fill="#fff"/><rect x="10" y="20" width="20" height="8" rx="2" fill="#7C8AFF"/><path d="M13 28h4v5h-4zM23 28h4v5h-4z" fill="#3342C4"/><rect x="8" y="32" width="11" height="5" rx="2" fill="#4759F5"/><rect x="21" y="32" width="11" height="5" rx="2" fill="#4759F5"/></svg>';
/* eslint-enable max-len */
const menuIconURI = `data:image/svg+xml,${encodeURIComponent(menuIcon)}`;

/** Pin bawaan. Samakan dengan DEFAULT_PINS di racero-compiler/src/otto. */
const DEFAULT_PINS = {
    uno: {LL: 2, RL: 3, LF: 4, RF: 5, BUZZER: 13, DIN: 17, CS: 16, CLK: 15},
    esp32: {LL: 25, RL: 26, LF: 27, RF: 32, BUZZER: 33, DIN: 23, CS: 19, CLK: 18}
};

/**
 * Teks blok: Inggris sebagai bawaan, terjemahan di racero-l10n/editor/extensions.
 * @param {string} id Id pesan tanpa awalan `otto.`.
 * @param {string} text Teks bahasa Inggris.
 * @returns {string} Teks sesuai bahasa aktif.
 */
const msg = (id, text) => formatMessage({id: `otto.${id}`, default: text, description: `Otto: ${text}`});

class RaceroOtto {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getBoardName () {
        return (this.runtime.boardConfig && this.runtime.boardConfig.name) || 'Arduino Uno';
    }

    getInfo () {
        const pins = /esp32/i.test(this.getBoardName()) ? DEFAULT_PINS.esp32 : DEFAULT_PINS.uno;
        const pin = name => ({type: ArgumentType.STRING, menu: 'pinMenu', defaultValue: `${pins[name]}`});
        const number = value => ({type: ArgumentType.NUMBER, defaultValue: value});
        const choice = (menu, value) => ({type: ArgumentType.STRING, menu: menu, defaultValue: value});
        const command = (opcode, text, args) => ({
            opcode: opcode,
            blockType: BlockType.COMMAND,
            text: msg(opcode, text),
            arguments: args || {}
        });

        return {
            id: 'otto',
            name: 'Otto',
            menuIconURI: menuIconURI,
            color1: '#4759F5',
            color2: '#3B4BD8',
            color3: '#3342C4',
            blocks: [
                `label:${msg('label.setup', 'Setup')}`,
                command('init', 'set up Otto: left leg [LL] right leg [RL] left foot [LF] right foot [RF] buzzer [BUZZER]', {
                    LL: pin('LL'),
                    RL: pin('RL'),
                    LF: pin('LF'),
                    RF: pin('RF'),
                    BUZZER: pin('BUZZER')
                }),
                command('initMatrix', 'set up mouth: DIN [DIN] CS [CS] CLK [CLK] rotation [ROTATION]', {
                    DIN: pin('DIN'),
                    CS: pin('CS'),
                    CLK: pin('CLK'),
                    ROTATION: choice('rotationMenu', '1')
                }),
                command('home', 'stand still'),
                '---',
                `label:${msg('label.move', 'Movement')}`,
                command('walk', 'walk [DIR] [STEPS] steps speed [SPEED]', {
                    DIR: choice('walkMenu', 'FORWARD'),
                    STEPS: number(4),
                    SPEED: choice('speedMenu', '1000')
                }),
                command('turn', 'turn [DIR] [STEPS] steps speed [SPEED]', {
                    DIR: choice('sideMenu', 'LEFT'),
                    STEPS: number(4),
                    SPEED: choice('speedMenu', '1000')
                }),
                command('bend', 'bend [DIR] [STEPS] times speed [SPEED]', {
                    DIR: choice('sideMenu', 'LEFT'),
                    STEPS: number(1),
                    SPEED: choice('speedMenu', '1000')
                }),
                command('shakeLeg', 'shake [DIR] leg [STEPS] times speed [SPEED]', {
                    DIR: choice('sideMenu', 'RIGHT'),
                    STEPS: number(1),
                    SPEED: choice('speedMenu', '2000')
                }),
                command('jump', 'jump [STEPS] times speed [SPEED]', {
                    STEPS: number(1),
                    SPEED: choice('speedMenu', '500')
                }),
                command('dance', 'dance [DANCE] [STEPS] times speed [SPEED] size [SIZE]', {
                    DANCE: choice('danceMenu', 'moonwalkerLEFT'),
                    STEPS: number(2),
                    SPEED: choice('speedMenu', '1000'),
                    SIZE: choice('sizeMenu', '25')
                }),
                command('moveLegs', 'move in [TIME] ms: left leg [LL] right leg [RL] left foot [LF] right foot [RF]', {
                    TIME: number(500),
                    LL: number(90),
                    RL: number(90),
                    LF: number(90),
                    RF: number(90)
                }),
                '---',
                `label:${msg('label.expression', 'Expression')}`,
                command('gesture', 'play gesture [GESTURE]', {
                    GESTURE: choice('gestureMenu', 'OttoHappy')
                }),
                command('mouth', 'show mouth [MOUTH]', {
                    MOUTH: choice('mouthMenu', 'MOUTH_smile')
                }),
                command('writeText', 'scroll text [TEXT] on mouth', {
                    TEXT: {type: ArgumentType.STRING, defaultValue: 'OTTO'}
                }),
                command('brightness', 'set mouth brightness to [LEVEL] (0-15)', {
                    LEVEL: number(8)
                }),
                command('clearMouth', 'clear mouth'),
                '---',
                `label:${msg('label.sound', 'Sound')}`,
                command('sing', 'play sound [SOUND]', {
                    SOUND: choice('soundMenu', 'S_happy')
                }),
                command('playNote', 'play note [NOTE] for [DURATION] ms', {
                    NOTE: choice('noteMenu', '262'),
                    DURATION: number(250)
                }),
                '---',
                `label:${msg('label.calibration', 'Calibration')}`,
                command('setTrims', 'calibrate left leg [LL] right leg [RL] left foot [LF] right foot [RF]', {
                    LL: number(0),
                    RL: number(0),
                    LF: number(0),
                    RF: number(0)
                }),
                command('saveTrims', 'save calibration')
            ],
            menus: this.getMenus()
        };
    }

    getMenus () {
        const item = (value, id, text) => ({value: value, text: msg(`menu.${id}`, text)});
        const emoji = (value, icon, id, text) => ({value: value, text: `${icon} ${msg(`menu.${id}`, text)}`});

        return {
            pinMenu: {acceptReporters: false, items: 'getOutputPins'},
            rotationMenu: {acceptReporters: false, items: ['1', '2', '3', '4']},
            walkMenu: {
                acceptReporters: false,
                items: [
                    item('FORWARD', 'forward', 'forward'),
                    item('BACKWARD', 'backward', 'backward')
                ]
            },
            sideMenu: {
                acceptReporters: false,
                items: [
                    item('LEFT', 'left', 'left'),
                    item('RIGHT', 'right', 'right')
                ]
            },
            speedMenu: {
                acceptReporters: false,
                items: [
                    item('3000', 'verySlow', 'very slow'),
                    item('2000', 'slow', 'slow'),
                    item('1000', 'normal', 'normal'),
                    item('750', 'fast', 'fast'),
                    item('500', 'veryFast', 'very fast')
                ]
            },
            sizeMenu: {
                acceptReporters: false,
                items: [
                    item('10', 'small', 'small'),
                    item('25', 'medium', 'medium'),
                    item('40', 'big', 'big')
                ]
            },
            danceMenu: {
                acceptReporters: false,
                items: [
                    item('moonwalkerLEFT', 'moonwalkLeft', 'moonwalk left'),
                    item('moonwalkerRIGHT', 'moonwalkRight', 'moonwalk right'),
                    item('crusaitoLEFT', 'crusaitoLeft', 'crusaito left'),
                    item('crusaitoRIGHT', 'crusaitoRight', 'crusaito right'),
                    item('flappingFORWARD', 'flappingForward', 'flapping forward'),
                    item('flappingBACKWARD', 'flappingBackward', 'flapping backward'),
                    item('swing', 'swing', 'swing'),
                    item('tiptoeSwing', 'tiptoeSwing', 'tiptoe swing'),
                    item('updown', 'updown', 'up and down'),
                    item('jitter', 'jitter', 'jitter'),
                    item('ascendingTurn', 'ascendingTurn', 'ascending turn')
                ]
            },
            gestureMenu: {
                acceptReporters: false,
                items: [
                    emoji('OttoHappy', '🙂', 'happy', 'happy'),
                    emoji('OttoSuperHappy', '😃', 'superHappy', 'super happy'),
                    emoji('OttoSad', '🙁', 'sad', 'sad'),
                    emoji('OttoSleeping', '😴', 'sleeping', 'sleeping'),
                    emoji('OttoConfused', '😕', 'confused', 'confused'),
                    emoji('OttoLove', '😍', 'love', 'love'),
                    emoji('OttoAngry', '😡', 'angry', 'angry'),
                    emoji('OttoFretful', '😰', 'fretful', 'fretful'),
                    emoji('OttoMagic', '🤩', 'magic', 'magic'),
                    emoji('OttoWave', '👋', 'wave', 'wave'),
                    emoji('OttoVictory', '😎', 'victory', 'victory'),
                    emoji('OttoFail', '😞', 'fail', 'fail'),
                    emoji('OttoFart', '💨', 'fart', 'fart')
                ]
            },
            mouthMenu: {
                acceptReporters: false,
                items: [
                    emoji('MOUTH_smile', '😊', 'smile', 'smile'),
                    emoji('MOUTH_happyOpen', '😃', 'happyOpen', 'happy open'),
                    emoji('MOUTH_happyClosed', '🙂', 'happyClosed', 'happy closed'),
                    emoji('MOUTH_heart', '💖', 'heart', 'heart'),
                    emoji('MOUTH_smallSurprise', '😮', 'smallSurprise', 'small surprise'),
                    emoji('MOUTH_bigSurprise', '😲', 'bigSurprise', 'big surprise'),
                    emoji('MOUTH_tongueOut', '😛', 'tongueOut', 'tongue out'),
                    emoji('MOUTH_lineMouth', '😑', 'line', 'line'),
                    emoji('MOUTH_confused', '😕', 'confused', 'confused'),
                    emoji('MOUTH_sad', '🙁', 'sad', 'sad'),
                    emoji('MOUTH_angry', '😡', 'angry', 'angry'),
                    emoji('MOUTH_vamp1', '🦇', 'vampire', 'vampire'),
                    emoji('MOUTH_okMouth', '✅', 'ok', 'OK'),
                    emoji('MOUTH_xMouth', '❌', 'cross', 'cross'),
                    emoji('MOUTH_interrogation', '❓', 'question', 'question mark'),
                    emoji('MOUTH_thunder', '⚡', 'thunder', 'thunder'),
                    {value: 'MOUTH_zero', text: '0'},
                    {value: 'MOUTH_one', text: '1'},
                    {value: 'MOUTH_two', text: '2'},
                    {value: 'MOUTH_three', text: '3'},
                    {value: 'MOUTH_four', text: '4'},
                    {value: 'MOUTH_five', text: '5'},
                    {value: 'MOUTH_six', text: '6'},
                    {value: 'MOUTH_seven', text: '7'},
                    {value: 'MOUTH_eight', text: '8'},
                    {value: 'MOUTH_nine', text: '9'}
                ]
            },
            soundMenu: {
                acceptReporters: false,
                items: [
                    emoji('S_happy', '🙂', 'happy', 'happy'),
                    emoji('S_superHappy', '😃', 'superHappy', 'super happy'),
                    emoji('S_happy_short', '😊', 'happyShort', 'short happy'),
                    emoji('S_sad', '🙁', 'sad', 'sad'),
                    emoji('S_confused', '😕', 'confused', 'confused'),
                    emoji('S_cuddly', '🤗', 'cuddly', 'cuddly'),
                    emoji('S_surprise', '😲', 'surprise', 'surprise'),
                    emoji('S_OhOoh', '😮', 'ohOoh', 'oh ooh'),
                    emoji('S_OhOoh2', '😯', 'ohOoh2', 'oh ooh 2'),
                    emoji('S_sleeping', '😴', 'sleeping', 'sleeping'),
                    emoji('S_connection', '🤖', 'connection', 'connected'),
                    emoji('S_disconnection', '🤖', 'disconnection', 'disconnected'),
                    emoji('S_buttonPushed', '👇', 'button', 'button'),
                    emoji('S_mode1', '🎵', 'mode1', 'mode 1'),
                    emoji('S_mode2', '🎵', 'mode2', 'mode 2'),
                    emoji('S_mode3', '🎵', 'mode3', 'mode 3'),
                    emoji('S_fart1', '💨', 'fart1', 'fart 1'),
                    emoji('S_fart2', '💨', 'fart2', 'fart 2'),
                    emoji('S_fart3', '💨', 'fart3', 'fart 3')
                ]
            },
            noteMenu: {
                acceptReporters: false,
                items: [
                    {value: '262', text: 'C4 (Do)'},
                    {value: '294', text: 'D4 (Re)'},
                    {value: '330', text: 'E4 (Mi)'},
                    {value: '349', text: 'F4 (Fa)'},
                    {value: '392', text: 'G4 (Sol)'},
                    {value: '440', text: 'A4 (La)'},
                    {value: '494', text: 'B4 (Si)'},
                    {value: '523', text: 'C5 (Do)'},
                    {value: '587', text: 'D5 (Re)'},
                    {value: '659', text: 'E5 (Mi)'},
                    {value: '698', text: 'F5 (Fa)'},
                    {value: '784', text: 'G5 (Sol)'},
                    {value: '880', text: 'A5 (La)'},
                    {value: '988', text: 'B5 (Si)'}
                ]
            }
        };
    }

    /** Semua pin output board aktif, termasuk A0-A5 pada Uno. */
    getOutputPins () {
        return getBoardPinsMenu(this.getBoardName(), PinCapability.OUTPUT) ||
            [{text: 'NONE!', value: '-1'}];
    }

    // Gerakan Otto berjalan di board setelah Upload; di Live Mode blok ini diam.
    init () {}
    initMatrix () {}
    home () {}
    walk () {}
    turn () {}
    bend () {}
    shakeLeg () {}
    jump () {}
    dance () {}
    moveLegs () {}
    gesture () {}
    mouth () {}
    writeText () {}
    brightness () {}
    clearMouth () {}
    sing () {}
    playNote () {}
    setTrims () {}
    saveTrims () {}
}

module.exports = RaceroOtto;
