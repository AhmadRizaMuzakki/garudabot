/**
 * Simple Left-Hand Maze Solving for MRTFriends (Arduino Mrtxnode)
 * Uses line-patrol board blocks from arduinomrtxnode extension.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EXT = 'arduinomrtxnode';
const outDir = __dirname;
const workDir = path.join(outDir, '_build_maze');
const assetsDir = path.join(outDir, '_assets');

function uid() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%()*+,-./:;=?@[]^_`{|}~';
  let s = '';
  for (let i = 0; i < 20; i++) s += chars[(Math.random() * chars.length) | 0];
  return s;
}

function menuShadow(blocks, parentId, menu, value) {
  const id = uid();
  blocks[id] = {
    opcode: `${EXT}_menu_${menu}`,
    next: null,
    parent: parentId,
    inputs: {},
    fields: { [menu]: [String(value), null] },
    shadow: true,
    topLevel: false
  };
  return id;
}

function numInput(value) {
  return [1, [4, String(value)]];
}

function strInput(value) {
  return [1, [10, String(value)]];
}

/** Create extension command block; returns id */
function cmd(blocks, opcode, argSpecs) {
  const id = uid();
  const inputs = {};
  for (const a of argSpecs || []) {
    if (a.menu) {
      inputs[a.name] = [1, menuShadow(blocks, id, a.menu, a.value)];
    } else {
      inputs[a.name] = /^-?\d+(\.\d+)?$/.test(String(a.value)) ? numInput(a.value) : strInput(a.value);
    }
  }
  blocks[id] = {
    opcode: `${EXT}_${opcode}`,
    next: null,
    parent: null,
    inputs,
    fields: {},
    shadow: false,
    topLevel: false
  };
  return id;
}

/** Get Ir sensor port INx  (reporter) */
function irSensor(blocks, parentId, inPort) {
  const id = uid();
  blocks[id] = {
    opcode: `${EXT}_ir_anagle_sensor`,
    next: null,
    parent: parentId,
    inputs: {
      MODE: [1, menuShadow(blocks, id, 'IN_PIN', String(inPort))]
    },
    fields: {},
    shadow: false,
    topLevel: false
  };
  return id;
}

/** if condition: (Get Ir sensor port INx) > threshold */
function irGreaterThan(blocks, parentId, inPort, threshold) {
  const id = uid();
  const irId = irSensor(blocks, id, inPort);
  blocks[id] = {
    opcode: 'operator_gt',
    next: null,
    parent: parentId,
    inputs: {
      OPERAND1: [3, irId, [4, '0']],
      OPERAND2: [1, [4, String(threshold)]]
    },
    fields: {},
    shadow: false,
    topLevel: false
  };
  return id;
}

function controlIf(blocks, conditionId, substackId) {
  const id = uid();
  blocks[id] = {
    opcode: 'control_if',
    next: null,
    parent: null,
    inputs: {
      CONDITION: [2, conditionId],
      SUBSTACK: substackId ? [2, substackId] : [1, null]
    },
    fields: {},
    shadow: false,
    topLevel: false
  };
  if (conditionId) blocks[conditionId].parent = id;
  if (substackId) blocks[substackId].parent = id;
  return id;
}

function controlIfElse(blocks, conditionId, thenId, elseId) {
  const id = uid();
  blocks[id] = {
    opcode: 'control_if_else',
    next: null,
    parent: null,
    inputs: {
      CONDITION: [2, conditionId],
      SUBSTACK: thenId ? [2, thenId] : [1, null],
      SUBSTACK2: elseId ? [2, elseId] : [1, null]
    },
    fields: {},
    shadow: false,
    topLevel: false
  };
  if (conditionId) blocks[conditionId].parent = id;
  if (thenId) blocks[thenId].parent = id;
  if (elseId) blocks[elseId].parent = id;
  return id;
}

function chain(blocks, ids) {
  for (let i = 0; i < ids.length; i++) {
    blocks[ids[i]].next = i + 1 < ids.length ? ids[i + 1] : null;
    if (i > 0) blocks[ids[i]].parent = ids[i - 1];
  }
}

/** Scratch "My Blocks" — define [name] with body starting at bodyFirstId */
function defineProc(blocks, proccode, bodyFirstId, x, y) {
  const defId = uid();
  const protoId = uid();
  blocks[protoId] = {
    opcode: 'procedures_prototype',
    next: null,
    parent: defId,
    inputs: {},
    fields: {},
    shadow: true,
    topLevel: false,
    mutation: {
      tagName: 'mutation',
      children: [],
      proccode,
      argumentids: '[]',
      argumentnames: '[]',
      argumentdefaults: '[]',
      warp: 'false'
    }
  };
  blocks[defId] = {
    opcode: 'procedures_definition',
    next: bodyFirstId || null,
    parent: null,
    inputs: { custom_block: [1, protoId] },
    fields: {},
    shadow: false,
    topLevel: true,
    x,
    y
  };
  if (bodyFirstId) blocks[bodyFirstId].parent = defId;
  return defId;
}

function callProc(blocks, proccode) {
  const id = uid();
  blocks[id] = {
    opcode: 'procedures_call',
    next: null,
    parent: null,
    inputs: {},
    fields: {},
    shadow: false,
    topLevel: false,
    mutation: {
      tagName: 'mutation',
      children: [],
      proccode,
      argumentids: '[]',
      warp: 'false'
    }
  };
  return id;
}

function buildBlocks() {
  const blocks = {};

  // motor left/right/ms = set_line_DCmotor_time (block simple)
  const FWD = 100;
  const TURN = 100;
  const TURN_MS = 150;
  const FWD_MS = 50;
  const IR_THRESHOLD = 500;

  // ---- SETUP ----
  const stopMotors = cmd(blocks, 'set_line_DCmotor_time', [
    { name: 'NUMBER1', value: '0' },
    { name: 'NUMBER2', value: '0' },
    { name: 'NUMBER3', value: '50' }
  ]);
  const setupIds = [stopMotors];
  chain(blocks, setupIds);

  // ---- My Blocks: 3 define ----
  // if Get Ir … ; gerak pakai: motor left [ ] right [ ] ms [ ]

  /** motor left L right R ms T */
  function motorLR(left, right, ms) {
    return cmd(blocks, 'set_line_DCmotor_time', [
      { name: 'NUMBER1', value: String(left) },
      { name: 'NUMBER2', value: String(right) },
      { name: 'NUMBER3', value: String(ms) }
    ]);
  }

  function turnLeftMotors() {
    // kiri mundur (-), kanan maju (+)
    return motorLR(`-${TURN}`, TURN, TURN_MS);
  }

  function turnRightMotors() {
    // kiri maju (+), kanan mundur (-)
    return motorLR(TURN, `-${TURN}`, TURN_MS);
  }

  function forwardMotors() {
    return motorLR(FWD, FWD, FWD_MS);
  }

  // define belok kiri — if Get Ir sensor port IN1 > 500
  const leftBody = turnLeftMotors();
  const leftCond = irGreaterThan(blocks, null, 1, IR_THRESHOLD);
  const leftIf = controlIf(blocks, leftCond, leftBody);
  defineProc(blocks, 'belok kiri', leftIf, 420, 40);

  // define belok kanan — if Get Ir sensor port IN5 > 500
  const rightBody = turnRightMotors();
  const rightCond = irGreaterThan(blocks, null, 5, IR_THRESHOLD);
  const rightIf = controlIf(blocks, rightCond, rightBody);
  defineProc(blocks, 'belok kanan', rightIf, 420, 260);

  // define lurus — if Get Ir sensor port IN3 > 500
  const straightBody = forwardMotors();
  const straightCond = irGreaterThan(blocks, null, 3, IR_THRESHOLD);
  const straightIf = controlIf(blocks, straightCond, straightBody);
  defineProc(blocks, 'lurus', straightIf, 420, 480);

  // ---- LOOP: panggil 3 define ----
  const callLeft = callProc(blocks, 'belok kiri');
  const callRight = callProc(blocks, 'belok kanan');
  const callStraight = callProc(blocks, 'lurus');
  chain(blocks, [callLeft, callRight, callStraight]);

  const mainId = uid();
  blocks[mainId] = {
    opcode: `${EXT}_main`,
    next: null,
    parent: null,
    inputs: {
      SUBSTACK: [2, setupIds[0]],
      SUBSTACK2: [2, callLeft]
    },
    fields: {},
    shadow: false,
    topLevel: true,
    x: 40,
    y: 40
  };
  blocks[setupIds[0]].parent = mainId;
  blocks[callLeft].parent = mainId;

  const flagId = uid();
  const sayId = uid();
  blocks[flagId] = {
    opcode: 'event_whenflagclicked',
    next: sayId,
    parent: null,
    inputs: {},
    fields: {},
    shadow: false,
    topLevel: true,
    x: 40,
    y: -140
  };
  blocks[sayId] = {
    opcode: 'looks_sayforsecs',
    next: null,
    parent: flagId,
    inputs: {
      MESSAGE: [1, [10, 'If pakai Get Ir sensor: IN1 belok kiri, IN5 belok kanan, IN3 lurus.']],
      SECS: [1, [4, '3']]
    },
    fields: {},
    shadow: false,
    topLevel: false
  };

  return blocks;
}

function main() {
  fs.rmSync(workDir, { recursive: true, force: true });
  fs.mkdirSync(workDir, { recursive: true });
  for (const f of fs.readdirSync(assetsDir)) {
    if (f === 'project.json') continue;
    fs.copyFileSync(path.join(assetsDir, f), path.join(workDir, f));
  }

  const blocks = buildBlocks();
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
        blocks,
        comments: {},
        currentCostume: 0,
        costumes: [{
          assetId: '09dc888b0b7df19f70d81588ae73420e',
          name: 'costume1',
          bitmapResolution: 1,
          md5ext: '09dc888b0b7df19f70d81588ae73420e.svg',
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
      agent: 'MRTFriends-maze-solving-simple/1.0'
    }
  };

  fs.writeFileSync(path.join(workDir, 'project.json'), JSON.stringify(project));

  const readme = [
    '# MRTFriends — Simple Maze Solving (pecah 5 bagian)',
    '',
    'File: Maze_Solving_Simple_Mrtxnode.sb3',
    'Board extension: Arduino Mrtxnode (arduinomrtxnode)',
    '',
    '## Hardware',
    '- MRT Node (ESP32)',
    '- IR sensor di IN1 (kiri), IN3 (tengah), IN5 (kanan)',
    '- DC motors L1 (kiri) + R1 (kanan)',
    '',
    '## My Blocks (cuma 3)',
    '- belok kiri  = if (Get Ir IN1) > 500 → motor left -100 right 100 ms 150',
    '- belok kanan = if (Get Ir IN5) > 500 → motor left 100 right -100 ms 150',
    '- lurus       = if (Get Ir IN3) > 500 → motor left 100 right 100 ms 50',
    '',
    '## Loop',
    'belok kiri → belok kanan → lurus',
    '',
    '## Setup',
    '- motor left 0 right 0 ms 50',
    '',
    'Threshold IR default 500. Jika hitam/putih kebalik, ubah jadi < 500.',
    '',
    '## How to open',
    '1. Open MRTFriends',
    '2. Select Arduino Mrtxnode',
    '3. File → Load → Maze_Solving_Simple_Mrtxnode.sb3',
    '4. Connect Node USB → Upload'
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'Maze_Solving_Simple_README.txt'), readme);

  const sb3Path = path.join(outDir, 'Maze_Solving_Simple_Mrtxnode.sb3');
  const zipPath = path.join(outDir, 'Maze_Solving_Simple_Mrtxnode.zip');
  if (fs.existsSync(sb3Path)) fs.unlinkSync(sb3Path);
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  const ps = `Compress-Archive -Path '${workDir}\\*' -DestinationPath '${zipPath}' -Force; Move-Item -Force '${zipPath}' '${sb3Path}'`;
  execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: 'inherit' });

  // copy to C:\MRTfriends for convenience
  try {
    fs.copyFileSync(sb3Path, 'C:\\MRTfriends\\Maze_Solving_Simple_Mrtxnode.sb3');
    fs.copyFileSync(path.join(outDir, 'Maze_Solving_Simple_README.txt'), 'C:\\MRTfriends\\Maze_Solving_Simple_README.txt');
  } catch (e) {
    console.warn('copy to C:\\MRTfriends failed', e.message);
  }

  console.log('Wrote', sb3Path);
}

main();
