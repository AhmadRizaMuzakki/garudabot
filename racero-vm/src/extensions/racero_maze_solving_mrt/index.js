const formatMessage = require('format-message');
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

/**
 * Maze Solving MRT — blok dikelompokkan dan dirapikan agar mudah dipahami.
 */
const menuIconURI = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
    '<rect width="40" height="40" rx="8" fill="#1B4F72"/>' +
    '<path d="M8 8h8v8H8zm16 0h8v8h-8zM8 24h8v8H8zm16 0h8v8h-8z" fill="none" stroke="#F4D03F" stroke-width="2"/>' +
    '<path d="M16 12h8M12 16v8M28 16v8M16 28h8" fill="none" stroke="#5DADE2" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="12" cy="12" r="2.2" fill="#E74C3C"/>' +
    '<circle cx="28" cy="28" r="2.2" fill="#2ECC71"/>' +
    '</svg>'
);

class RaceroMazeSolvingMrt {
    constructor (runtime) {
        this.runtime = runtime;
    }

    getInfo () {
        return {
            id: 'mazesolvingmrt',
            name: formatMessage({
                id: 'mazesolvingmrt.categoryName',
                default: 'Maze Solving MRT',
                description: 'Name of the Maze Solving MRT extension category'
            }),
            menuIconURI: menuIconURI,
            color1: '#E74C3C',
            color2: '#C0392B',
            color3: '#922B21',
            blocks: [
                'label:Persiapan',
                {
                    opcode: 'uploadProgram',
                    blockType: BlockType.HAT,
                    text: formatMessage({
                        id: 'mazesolvingmrt.uploadProgram',
                        default: 'Generate Program',
                        description: 'Hat block marking the maze program stack to compile and upload'
                    }),
                    isEdgeActivated: false
                },
                {
                    opcode: 'MCU_Initialization',
                    blockType: BlockType.COMMAND,
                    text: 'inisialisasi MCU'
                },
                {
                    opcode: 'kalibrasi_dan_cek_sensor',
                    blockType: BlockType.COMMAND,
                    text: 'kalibrasi & cek sensor'
                },
                {
                    opcode: 'Tunggu_Start',
                    blockType: BlockType.COMMAND,
                    text: 'tunggu start'
                },
                '---',
                'label:Fungsi Misi',
                {
                    opcode: 'definisi_fungsi',
                    blockType: BlockType.HAT,
                    text: 'void [nama] ()',
                    isEdgeActivated: false,
                    arguments: {
                        nama: {
                            type: ArgumentType.STRING,
                            defaultValue: 'misi_1'
                        }
                    }
                },
                {
                    opcode: 'panggil_fungsi',
                    blockType: BlockType.COMMAND,
                    text: 'jalankan [nama] ()',
                    arguments: {
                        nama: {
                            type: ArgumentType.STRING,
                            defaultValue: 'misi_1'
                        }
                    }
                },
                '---',
                'label:Gerak & Suara',
                {
                    opcode: 'maju',
                    blockType: BlockType.COMMAND,
                    text: 'maju [speedKiri] [speedKanan] [pause] ms',
                    arguments: {
                        speedKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedKanan: {type: ArgumentType.NUMBER, defaultValue: 8},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 250}
                    }
                },
                {
                    opcode: 'mundur',
                    blockType: BlockType.COMMAND,
                    text: 'mundur [speedKiri] [speedKanan] [pause] ms',
                    arguments: {
                        speedKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedKanan: {type: ArgumentType.NUMBER, defaultValue: 8},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 250}
                    }
                },
                {
                    opcode: 'kanan',
                    blockType: BlockType.COMMAND,
                    text: 'belok kanan [speedMotorKiri] [speedMotorKanan] [pause] ms',
                    arguments: {
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 5},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 250}
                    }
                },
                {
                    opcode: 'kiri',
                    blockType: BlockType.COMMAND,
                    text: 'belok kiri [speedMotorKiri] [speedMotorKanan] [pause] ms',
                    arguments: {
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 5},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 8},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 250}
                    }
                },
                {
                    opcode: 'stop',
                    blockType: BlockType.COMMAND,
                    text: 'stop [time] ms',
                    arguments: {
                        time: {type: ArgumentType.NUMBER, defaultValue: 100}
                    }
                },
                {
                    opcode: 'beep',
                    blockType: BlockType.COMMAND,
                    text: 'bunyi beep'
                },
                '---',
                'label:FBL Maze Solving',
                {
                    opcode: 'FBL_straight',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_straight [speed1] [speed2] [delay]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        delay: {type: ArgumentType.NUMBER, defaultValue: 0}
                    }
                },
                {
                    opcode: 'FBL_spinL',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_spinL [speed1] [speed2] [delay]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        delay: {type: ArgumentType.NUMBER, defaultValue: 0}
                    }
                },
                {
                    opcode: 'FBL_spinR',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_spinR [speed1] [speed2] [delay]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        delay: {type: ArgumentType.NUMBER, defaultValue: 0}
                    }
                },
                {
                    opcode: 'FBL_turnL',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_turnL [speed1] [speed2] [delay]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        delay: {type: ArgumentType.NUMBER, defaultValue: 0}
                    }
                },
                {
                    opcode: 'FBL_turnR',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_turnR [speed1] [speed2] [delay]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        delay: {type: ArgumentType.NUMBER, defaultValue: 0}
                    }
                },
                {
                    opcode: 'FBL_blind',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_blind [speed]',
                    arguments: {
                        speed: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'FBL_box',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_box [speed1] [speed2]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'FBL_finish',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_finish [speed]',
                    arguments: {
                        speed: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'FBL_deadEnd',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_deadEnd [speed1] [speed2]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'FBL_mazeStep',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_mazeStep [speed1] [speed2] [aturan]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        aturan: {
                            type: ArgumentType.STRING,
                            menu: 'fblAturanMenu',
                            defaultValue: 'ATURAN_KIRI'
                        }
                    }
                },
                {
                    opcode: 'FBL_mazeSolve',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_mazeSolve [speed1] [speed2] [aturan]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        aturan: {
                            type: ArgumentType.STRING,
                            menu: 'fblAturanMenu',
                            defaultValue: 'ATURAN_KIRI'
                        }
                    }
                },
                {
                    opcode: 'FBL_mazeFast',
                    blockType: BlockType.COMMAND,
                    text: 'FBL_mazeFast [speed1] [speed2]',
                    arguments: {
                        speed1: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speed2: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                '---',
                'label:Capit / Servo',
                {
                    opcode: 'ambil',
                    blockType: BlockType.COMMAND,
                    text: 'ambil [Angle]° [pause] ms',
                    arguments: {
                        Angle: {type: ArgumentType.NUMBER, defaultValue: 90},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 500}
                    }
                },
                {
                    opcode: 'lepas',
                    blockType: BlockType.COMMAND,
                    text: 'lepas [Angle]° [pause] ms',
                    arguments: {
                        Angle: {type: ArgumentType.NUMBER, defaultValue: 0},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 500}
                    }
                },
                {
                    opcode: 'cek',
                    blockType: BlockType.COMMAND,
                    text: 'cek servo [Angle]° [pause] ms',
                    arguments: {
                        Angle: {type: ArgumentType.NUMBER, defaultValue: 45},
                        pause: {type: ArgumentType.NUMBER, defaultValue: 500}
                    }
                },
                '---',
                'label:Selesai',
                {
                    opcode: 'Aksi_finish',
                    blockType: BlockType.COMMAND,
                    text: 'aksi finish'
                }
            ],
            menus: {
                fblAturanMenu: {
                    acceptReporters: false,
                    items: [
                        {text: 'ATURAN_KIRI', value: 'ATURAN_KIRI'},
                        {text: 'ATURAN_KANAN', value: 'ATURAN_KANAN'}
                    ]
                }
            }
        };
    }

    uploadProgram () {}
    definisi_fungsi () {}
    panggil_fungsi () {}
    MCU_Initialization () {}
    kalibrasi_dan_cek_sensor () {}
    Tunggu_Start () {}
    Aksi_finish () {}
    maju () {}
    mundur () {}
    kiri () {}
    kanan () {}
    stop () {}
    beep () {}
    ambil () {}
    lepas () {}
    cek () {}
    FBL_straight () {}
    FBL_spinL () {}
    FBL_spinR () {}
    FBL_turnL () {}
    FBL_turnR () {}
    FBL_blind () {}
    FBL_box () {}
    FBL_finish () {}
    FBL_deadEnd () {}
    FBL_mazeStep () {}
    FBL_mazeSolve () {}
    FBL_mazeFast () {}
}

module.exports = RaceroMazeSolvingMrt;
