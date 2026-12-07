/**
 * Maze Solving MRT3 — Generate Program + FBL (pola software MRT3)
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EXT = 'mazesolvingmrt';
const root = __dirname;
const assetsDir = path.join(root, '_sb3_assets');
const workDir = path.join(root, '_build_maze_arena');
const outSb3 = path.join(root, 'projects', 'Maze_Solving_MRT3_Arena.sb3');
const outRootSb3 = path.join(root, '..', '..', '..', 'Maze_Solving_MRT3_Arena.sb3');

function uid() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%()*+,-./:;=?@[]^_`{|}~';
    let s = '';
    for (let i = 0; i < 20; i++) s += chars[(Math.random() * chars.length) | 0];
    return s;
}

function num(v) {
    return [1, [4, String(v)]];
}

function chain(blocks, ids) {
    for (let i = 0; i < ids.length - 1; i++) {
        blocks[ids[i]].next = ids[i + 1];
        blocks[ids[i + 1]].parent = ids[i];
    }
}

function cmd(blocks, opcode, inputs) {
    const id = uid();
    blocks[id] = {
        opcode: `${EXT}_${opcode}`,
        next: null,
        parent: null,
        inputs: inputs || {},
        fields: {},
        shadow: false,
        topLevel: false
    };
    return id;
}

function buildBlocks() {
    const blocks = {};

    const straight = cmd(blocks, 'fblStraight', {
        S1: num(5),
        S2: num(8),
        MS: num(50)
    });
    const turnL = cmd(blocks, 'fblTurnL', {
        S1: num(5),
        S2: num(8),
        MS: num(50)
    });
    chain(blocks, [straight, turnL]);

    const hatId = uid();
    blocks[hatId] = {
        opcode: `${EXT}_generateProgram`,
        next: straight,
        parent: null,
        inputs: {},
        fields: {},
        shadow: false,
        topLevel: true,
        x: 40,
        y: 40
    };
    blocks[straight].parent = hatId;

    return blocks;
}

function main() {
    if (!fs.existsSync(assetsDir)) {
        throw new Error(`Missing assets at ${assetsDir}`);
    }
    fs.rmSync(workDir, { recursive: true, force: true });
    fs.mkdirSync(workDir, { recursive: true });
    fs.mkdirSync(path.dirname(outSb3), { recursive: true });

    [
        'cd21514d0531fdffb22204e0ec5ed84a.svg',
        '0f6d3f03983d59cdef4523278917e597.svg',
        '83a9787d4cb6f3b7632b4ddfebf74367.wav',
        '83c36d806dc92327b9e7049a565c6bff.wav'
    ].forEach((f) => fs.copyFileSync(path.join(assetsDir, f), path.join(workDir, f)));

    const project = {
        targets: [
            {
                isStage: true,
                name: 'Stage',
                variables: {},
                lists: {},
                dataArduinos: {},
                broadcasts: {},
                blocks: {},
                comments: {},
                currentCostume: 0,
                costumes: [{
                    assetId: 'cd21514d0531fdffb22204e0ec5ed84a',
                    name: 'backdrop1',
                    md5ext: 'cd21514d0531fdffb22204e0ec5ed84a.svg',
                    dataFormat: 'svg',
                    rotationCenterX: 240,
                    rotationCenterY: 180
                }],
                sounds: [{
                    assetId: '83a9787d4cb6f3b7632b4ddfebf74367',
                    name: 'pop',
                    dataFormat: 'wav',
                    format: '',
                    rate: 44100,
                    sampleCount: 1032,
                    md5ext: '83a9787d4cb6f3b7632b4ddfebf74367.wav'
                }],
                volume: 100,
                layerOrder: 0,
                tempo: 60,
                videoTransparency: 50,
                videoState: 'off',
                textToSpeechLanguage: null
            },
            {
                isStage: false,
                name: 'MazeRobot',
                variables: {},
                lists: {},
                dataArduinos: {},
                broadcasts: {},
                blocks: buildBlocks(),
                comments: {},
                currentCostume: 0,
                costumes: [{
                    assetId: '0f6d3f03983d59cdef4523278917e597',
                    name: 'costume1',
                    bitmapResolution: 1,
                    md5ext: '0f6d3f03983d59cdef4523278917e597.svg',
                    dataFormat: 'svg',
                    rotationCenterX: 48,
                    rotationCenterY: 50
                }],
                sounds: [{
                    assetId: '83c36d806dc92327b9e7049a565c6bff',
                    name: 'Meow',
                    dataFormat: 'wav',
                    format: '',
                    rate: 44100,
                    sampleCount: 22050,
                    md5ext: '83c36d806dc92327b9e7049a565c6bff.wav'
                }],
                volume: 100,
                layerOrder: 1,
                visible: true,
                x: 0,
                y: 0,
                size: 100,
                direction: 90,
                draggable: false,
                rotationStyle: 'all around'
            }
        ],
        monitors: [],
        extensions: [EXT],
        meta: {
            semver: '3.0.0',
            vm: '0.2.0-prerelease.20190604212312',
            agent: 'GarudaBot-maze-fbl-generate-program/1.0'
        }
    };

    fs.writeFileSync(path.join(workDir, 'project.json'), JSON.stringify(project));
    const zipPath = path.join(root, `_tmp_maze_${Date.now()}.zip`);
    if (fs.existsSync(outSb3)) {
        try { fs.unlinkSync(outSb3); } catch (_) { /* open */ }
    }
    const ps = [
        `$ErrorActionPreference='Stop'`,
        `Compress-Archive -Path '${workDir}\\*' -DestinationPath '${zipPath}' -Force`,
        `Copy-Item -Force '${zipPath}' '${outSb3}'`,
        `Remove-Item -Force '${zipPath}'`
    ].join('; ');
    execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: 'inherit' });
    try {
        fs.copyFileSync(outSb3, path.resolve(outRootSb3));
        console.log('Also wrote', path.resolve(outRootSb3));
    } catch (e) {
        console.warn('root copy skipped:', e.message);
    }
    console.log('Wrote', outSb3);
}

main();
