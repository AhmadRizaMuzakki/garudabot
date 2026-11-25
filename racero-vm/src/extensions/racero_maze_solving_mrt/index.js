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
                'label:Garis Hitam',
                {
                    opcode: 'bacahitam',
                    blockType: BlockType.COMMAND,
                    text: 'baca hitam [simpang] [speedMotorKiri] [speedMotorKanan]',
                    arguments: {
                        simpang: {
                            type: ArgumentType.STRING,
                            menu: 'simpangMenu',
                            defaultValue: '24'
                        },
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'jedahitam',
                    blockType: BlockType.COMMAND,
                    text: 'jeda hitam [speedMotorKiri] [speedMotorKanan]',
                    arguments: {
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'kotakhitam',
                    blockType: BlockType.COMMAND,
                    text: 'kotak hitam'
                },
                {
                    opcode: 'balikkananhitam',
                    blockType: BlockType.COMMAND,
                    text: 'balik kanan hitam [speedKiri] [speedKanan]',
                    arguments: {
                        speedKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedKanan: {type: ArgumentType.NUMBER, defaultValue: -10}
                    }
                },
                {
                    opcode: 'balikkirihitam',
                    blockType: BlockType.COMMAND,
                    text: 'balik kiri hitam [speedKiri] [speedKanan]',
                    arguments: {
                        speedKiri: {type: ArgumentType.NUMBER, defaultValue: -10},
                        speedKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                '---',
                'label:Garis Putih',
                {
                    opcode: 'bacaputih',
                    blockType: BlockType.COMMAND,
                    text: 'baca putih [putih] [speedMotorKiri] [speedMotorKanan]',
                    arguments: {
                        putih: {
                            type: ArgumentType.STRING,
                            menu: 'simpangMenu',
                            defaultValue: '24'
                        },
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'mundurputih',
                    blockType: BlockType.COMMAND,
                    text: 'mundur putih [putih] [speedMotorKiri] [speedMotorKanan]',
                    arguments: {
                        putih: {
                            type: ArgumentType.STRING,
                            menu: 'simpangMenu',
                            defaultValue: '24'
                        },
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'jedaputih',
                    blockType: BlockType.COMMAND,
                    text: 'jeda putih [speedMotorKiri] [speedMotorKanan]',
                    arguments: {
                        speedMotorKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedMotorKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'kotakputih',
                    blockType: BlockType.COMMAND,
                    text: 'kotak putih'
                },
                {
                    opcode: 'balikkananputih',
                    blockType: BlockType.COMMAND,
                    text: 'balik kanan putih [speedKiri] [speedKanan]',
                    arguments: {
                        speedKiri: {type: ArgumentType.NUMBER, defaultValue: 8},
                        speedKanan: {type: ArgumentType.NUMBER, defaultValue: -10}
                    }
                },
                {
                    opcode: 'balikkiriputih',
                    blockType: BlockType.COMMAND,
                    text: 'balik kiri putih [speedKiri] [speedKanan]',
                    arguments: {
                        speedKiri: {type: ArgumentType.NUMBER, defaultValue: -10},
                        speedKanan: {type: ArgumentType.NUMBER, defaultValue: 8}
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
                simpangMenu: {
                    acceptReporters: false,
                    items: [
                        {text: '12: kanan', value: '12'},
                        {text: '23: kanan tajam', value: '23'},
                        {text: '24: simpang', value: '24'},
                        {text: '34: kiri tajam', value: '34'},
                        {text: '45: kiri', value: '45'},
                        {text: '15: kiri + kanan', value: '15'}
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
    bacahitam () {}
    bacaputih () {}
    jedahitam () {}
    jedaputih () {}
    kotakhitam () {}
    kotakputih () {}
    maju () {}
    mundur () {}
    kiri () {}
    kanan () {}
    stop () {}
    beep () {}
    balikkananhitam () {}
    balikkirihitam () {}
    balikkananputih () {}
    balikkiriputih () {}
    mundurputih () {}
    ambil () {}
    lepas () {}
    cek () {}
}

module.exports = RaceroMazeSolvingMrt;
