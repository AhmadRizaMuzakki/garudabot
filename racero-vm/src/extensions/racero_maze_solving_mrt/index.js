const formatMessage = require('format-message');
const ArgumentType = require('../../extension-support/argument-type');
const BlockType = require('../../extension-support/block-type');

/**
 * Maze Solving MRT — full FBL.h, pola seperti software MRT3:
 * hat "Generate Program" + rantai FBL di bawahnya (jalan di setup).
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

const speed3 = {
    S1: {type: ArgumentType.NUMBER, defaultValue: 5},
    S2: {type: ArgumentType.NUMBER, defaultValue: 8},
    MS: {type: ArgumentType.NUMBER, defaultValue: 50}
};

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
                {
                    opcode: 'generateProgram',
                    blockType: BlockType.HAT,
                    text: 'Generate Program',
                    isEdgeActivated: false
                },
                '---',
                'label:FBL',
                {
                    opcode: 'fblSensor',
                    blockType: BlockType.COMMAND,
                    text: 'FBL sensor'
                },
                {
                    opcode: 'fblStart',
                    blockType: BlockType.COMMAND,
                    text: 'FBL start'
                },
                {
                    opcode: 'fblStraight',
                    blockType: BlockType.COMMAND,
                    text: 'FBL straight [S1] [S2] ms [MS]',
                    arguments: Object.assign({}, speed3)
                },
                {
                    opcode: 'fblSpinL',
                    blockType: BlockType.COMMAND,
                    text: 'FBL spinL [S1] [S2] ms [MS]',
                    arguments: Object.assign({}, speed3)
                },
                {
                    opcode: 'fblSpinR',
                    blockType: BlockType.COMMAND,
                    text: 'FBL spinR [S1] [S2] ms [MS]',
                    arguments: Object.assign({}, speed3)
                },
                {
                    opcode: 'fblTurnL',
                    blockType: BlockType.COMMAND,
                    text: 'FBL turnL [S1] [S2] ms [MS]',
                    arguments: Object.assign({}, speed3)
                },
                {
                    opcode: 'fblTurnR',
                    blockType: BlockType.COMMAND,
                    text: 'FBL turnR [S1] [S2] ms [MS]',
                    arguments: Object.assign({}, speed3)
                },
                {
                    opcode: 'fblBlind',
                    blockType: BlockType.COMMAND,
                    text: 'FBL blind [SPEED]',
                    arguments: {
                        SPEED: {type: ArgumentType.NUMBER, defaultValue: 5}
                    }
                },
                {
                    opcode: 'fblBox',
                    blockType: BlockType.COMMAND,
                    text: 'FBL box [S1] [S2]',
                    arguments: {
                        S1: {type: ArgumentType.NUMBER, defaultValue: 5},
                        S2: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'fblFinish',
                    blockType: BlockType.COMMAND,
                    text: 'FBL finish [SPEED]',
                    arguments: {
                        SPEED: {type: ArgumentType.NUMBER, defaultValue: 5}
                    }
                },
                {
                    opcode: 'fblDeadEnd',
                    blockType: BlockType.COMMAND,
                    text: 'FBL deadEnd [S1] [S2]',
                    arguments: {
                        S1: {type: ArgumentType.NUMBER, defaultValue: 5},
                        S2: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                },
                {
                    opcode: 'fblMazeStep',
                    blockType: BlockType.COMMAND,
                    text: 'FBL mazeStep [S1] [S2] [RULE]',
                    arguments: {
                        S1: {type: ArgumentType.NUMBER, defaultValue: 5},
                        S2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        RULE: {
                            type: ArgumentType.STRING,
                            menu: 'fblRuleMenu',
                            defaultValue: '0'
                        }
                    }
                },
                {
                    opcode: 'fblMazeSolve',
                    blockType: BlockType.COMMAND,
                    text: 'FBL mazeSolve [S1] [S2] [RULE]',
                    arguments: {
                        S1: {type: ArgumentType.NUMBER, defaultValue: 5},
                        S2: {type: ArgumentType.NUMBER, defaultValue: 8},
                        RULE: {
                            type: ArgumentType.STRING,
                            menu: 'fblRuleMenu',
                            defaultValue: '0'
                        }
                    }
                },
                {
                    opcode: 'fblMazeFast',
                    blockType: BlockType.COMMAND,
                    text: 'FBL mazeFast [S1] [S2]',
                    arguments: {
                        S1: {type: ArgumentType.NUMBER, defaultValue: 5},
                        S2: {type: ArgumentType.NUMBER, defaultValue: 8}
                    }
                }
            ],
            menus: {
                fblRuleMenu: {
                    acceptReporters: true,
                    items: [
                        {text: 'aturan kiri', value: '0'},
                        {text: 'aturan kanan', value: '1'}
                    ]
                }
            }
        };
    }

    generateProgram () {}
    fblSensor () {}
    fblStart () {}
    fblStraight () {}
    fblSpinL () {}
    fblSpinR () {}
    fblTurnL () {}
    fblTurnR () {}
    fblBlind () {}
    fblBox () {}
    fblFinish () {}
    fblDeadEnd () {}
    fblMazeStep () {}
    fblMazeSolve () {}
    fblMazeFast () {}
}

module.exports = RaceroMazeSolvingMrt;
