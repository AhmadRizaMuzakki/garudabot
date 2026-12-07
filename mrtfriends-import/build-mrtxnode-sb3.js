/**
 * Build MRTFriends-importable .sb3 for extension: arduinomrtxnode (Arduino Mrtxnode)
 * Block list extracted from C:\MRTfriends\MRTFriends\resources\app.asar
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const EXT = 'arduinomrtxnode';
const outDir = __dirname;
const workDir = path.join(outDir, '_build');
const assetsDir = path.join(outDir, '_assets');

function uid() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%()*+,-./:;=?@[]^_`{|}~';
  let s = '';
  for (let i = 0; i < 20; i++) s += chars[(Math.random() * chars.length) | 0];
  return s;
}

/** @type {Array<{opcode:string, type:'command'|'reporter'|'boolean'|'hat', text:string, args?:Array<{name:string, menu?:string, value:string}>}>} */
const BLOCKS = [
  // hat
  { opcode: 'main', type: 'hat', text: 'setup / loop' },

  // actuators / outputs
  { opcode: 'Set_led', type: 'command', text: 'Set LED port[PIN1] status[MODE]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'MODE', menu: 'LED_LEVEL', value: '1' }
  ]},
  { opcode: 'Set_pump', type: 'command', text: 'Set Pump port[PIN1] status[MODE]', args: [
    { name: 'PIN1', menu: 'Pump_PIN', value: '1' },
    { name: 'MODE', menu: 'LED_LEVEL', value: '1' }
  ]},
  { opcode: 'Set_Buzzer', type: 'command', text: 'Set Buzzer port[PIN1] time ms[MODE]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'MODE', value: '500' }
  ]},
  { opcode: 'Set_servo', type: 'command', text: 'Set Servo port[PIN1] angle [NUM]', args: [
    { name: 'PIN1', menu: 'OUT_servoPIN', value: '1' },
    { name: 'NUM', value: '45' }
  ]},
  { opcode: 'Set_LedBreath', type: 'command', text: 'Set Breathing lamp port[PIN1]times[NUM]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'NUM', value: '1' }
  ]},
  { opcode: 'Set_LedBreathPortLight2', type: 'command', text: 'Set LED port[PIN1]brightness is[NUM]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'NUM', value: '5' }
  ]},
  { opcode: 'Set_mp3', type: 'command', text: 'Set MP3 port[PIN1] play[NUM]music', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'NUM', menu: 'MP3_SELECT', value: '2' }
  ]},
  { opcode: 'Set_motor', type: 'command', text: 'Set port[PIN1] direction[MODE] speed[SPEED]', args: [
    { name: 'PIN1', menu: 'MOTOR_PIN', value: '1' },
    { name: 'MODE', menu: 'MOTOR_DIR', value: '0' },
    { name: 'SPEED', value: '100' }
  ]},
  { opcode: 'SET_LED_juzhen', type: 'command', text: 'Set Matrix lamp sensor port[MODE]paly[FLAG]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' },
    { name: 'FLAG', menu: 'LEDjuzhen_SELECT', value: '1' }
  ]},
  { opcode: 'Set_LED_juzhenone', type: 'command', text: 'Set Matrix lamp sensor port[MODE]to display single character[DATA]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' },
    { name: 'DATA', value: 'A' }
  ]},
  { opcode: 'Set_BuzzerTone', type: 'command', text: 'Set Buzzer port[PIN1] tone[MODE] rhythm[BEAT]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'MODE', menu: 'BUEEZR_rhythm', value: '1' },
    { name: 'BEAT', menu: 'BEAT_NUM', value: '500' }
  ]},
  { opcode: 'Set_RGB', type: 'command', text: 'Set RGB port[PIN1] R[NUM1]G[NUM2]B[NUM3]to[MODE]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'NUM1', value: '255' },
    { name: 'NUM2', value: '0' },
    { name: 'NUM3', value: '0' },
    { name: 'MODE', menu: 'LED_LEVEL', value: '1' }
  ]},
  { opcode: 'Set_OLED', type: 'command', text: 'Set OLED port[MODE][NUM1]column[NUM2]Line display[FLAG] [DATA]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' },
    { name: 'NUM1', value: '1' },
    { name: 'NUM2', value: '1' },
    { name: 'FLAG', menu: 'FLAG_OUTPUTMODE1', value: 'number' },
    { name: 'DATA', value: '0' }
  ]},
  { opcode: 'Set_OLED_clear', type: 'command', text: 'Set OLED clear screen', args: [] },
  { opcode: 'Set_blood_update', type: 'command', text: 'Set and update heart rate and blood oxygen data', args: [] },

  // reporters
  { opcode: 'get_HeartRate', type: 'reporter', text: 'Get Heart rate sensor port[MODE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' }
  ]},
  { opcode: 'get_BloodOxygen', type: 'reporter', text: 'Get Blood oxygen sensor port[MODE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' }
  ]},
  { opcode: 'Rain_sensor', type: 'reporter', text: 'Get Water level sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'pressuree_sensor', type: 'reporter', text: 'Get Pressure sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'gas_sensor', type: 'reporter', text: 'Get Gas sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'ir_anagle_sensor', type: 'reporter', text: 'Get Ir sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'cds_anagle_sensor', type: 'reporter', text: 'Get Cds sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'Volume_sensor', type: 'reporter', text: 'Get Volume sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'CodeSwitch_sensor', type: 'reporter', text: 'Get Codeswitch sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'Ultrasonic_sensor', type: 'reporter', text: 'Get Ultrasonic port[USPORT]', args: [
    { name: 'USPORT', menu: 'U_SPORT', value: '1' }
  ]},
  { opcode: 'laser_sensor', type: 'reporter', text: 'Get Laser sensor port[MODE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' }
  ]},
  { opcode: 'SoilHumidity_sensor', type: 'reporter', text: 'Get Soil Humidity port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'SoilTemperature_sensor', type: 'reporter', text: 'Get Soil Temperature port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'press_sensor', type: 'reporter', text: 'Get Air pressure sensor port[MODE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' }
  ]},
  { opcode: 'GYRO_sensor', type: 'reporter', text: 'Get Gyro sensor port[USPORT] [MODE]', args: [
    { name: 'USPORT', menu: 'OUT_gyrolcd', value: '1' },
    { name: 'MODE', menu: 'GYRO_flag', value: '1' }
  ]},
  { opcode: 'Keypad_sensor', type: 'reporter', text: 'Get Number keyboard sensor port[MODE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' }
  ]},
  { opcode: 'Read_keynum', type: 'reporter', text: 'Number keyboard[MODE]', args: [
    { name: 'MODE', menu: 'key_touch', value: '1' }
  ]},
  { opcode: 'gesture_sensor', type: 'reporter', text: 'Get Gesture sensor port[MODE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' }
  ]},
  { opcode: 'Read_gesturenum', type: 'reporter', text: 'Gesture number[MODE]', args: [
    { name: 'MODE', menu: 'gesture_LEVEL', value: 'APDS9960_UP' }
  ]},

  // booleans
  { opcode: 'Remote_sensor', type: 'boolean', text: 'IR Remote control port[PIN]execute[MODE]', args: [
    { name: 'PIN', menu: 'REMOTE_PIN', value: 'IN1' },
    { name: 'MODE', menu: 'Remote_touch', value: '53' }
  ]},
  { opcode: 'Touch_sensor', type: 'boolean', text: 'Get Touch port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'Touchpp_sensor', type: 'boolean', text: 'Get Touchpp_sensor port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'Magnetic_sensor', type: 'boolean', text: 'Get Magnetic port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'flame_sensor', type: 'boolean', text: 'Get Flame port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'tile_sensor', type: 'boolean', text: 'Get Tile port[MODE]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'IR_sensor', type: 'boolean', text: 'Get IR port[MODE] median[NUMBER]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' },
    { name: 'NUMBER', value: '500' }
  ]},
  { opcode: 'CDS_sensor', type: 'boolean', text: 'Get Cds port[MODE] median[NUMBER]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' },
    { name: 'NUMBER', value: '500' }
  ]},
  { opcode: 'MIC_sensor', type: 'boolean', text: 'Get Mic port[MODE] median[NUMBER]', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' },
    { name: 'NUMBER', value: '500' }
  ]},
  { opcode: 'color_sensor', type: 'boolean', text: 'Get Color port[MODE]recognize[STATE]', args: [
    { name: 'MODE', menu: 'OUT_gyrolcd', value: '2' },
    { name: 'STATE', menu: 'COLOR_STATE', value: '1' }
  ]},
  { opcode: 'body_sensor', type: 'boolean', text: 'Get Body_sensor port[MODE]recognize[BODYSTATE]', args: [
    { name: 'MODE', menu: 'OUT_PIN', value: '1' },
    { name: 'BODYSTATE', menu: 'BODY_STATE', value: '1' }
  ]},
  { opcode: 'touch_bord', type: 'boolean', text: 'Get Bordtouh port[BODYSTATE]', args: [
    { name: 'BODYSTATE', menu: 'BODY_STATE', value: '1' }
  ]},

  // line tracking / LSM
  { opcode: 'Set_line_number', type: 'command', text: 'Set Patrol board threshold', args: [] },
  { opcode: 'set_line_mode', type: 'command', text: 'Line Patrol mode status[MODE]', args: [
    { name: 'MODE', menu: 'LED_LEVEL', value: '1' }
  ]},
  { opcode: 'set_line_DCmotor', type: 'command', text: 'motor left [NUMBER1] right[NUMBER2]', args: [
    { name: 'NUMBER1', value: '100' },
    { name: 'NUMBER2', value: '100' }
  ]},
  { opcode: 'set_line_DCmotor_time', type: 'command', text: 'motor left [NUMBER1] right[NUMBER2] ms[NUMBER3]', args: [
    { name: 'NUMBER1', value: '100' },
    { name: 'NUMBER2', value: '100' },
    { name: 'NUMBER3', value: '50' }
  ]},
  { opcode: 'set_line_flag', type: 'command', text: 'turn left[NUMBER1]right[NUMBER2]flag[MODE]time[NUMBER3]ms[NUMBER4]', args: [
    { name: 'NUMBER1', value: '100' },
    { name: 'NUMBER2', value: '100' },
    { name: 'MODE', menu: 'LINE_flag', value: '2' },
    { name: 'NUMBER3', value: '1' },
    { name: 'NUMBER4', value: '50' }
  ]},
  { opcode: 'set_line_flag2', type: 'command', text: 'turn left[NUMBER1]right[NUMBER2]flag[MODE1][MODE2]ms[NUMBER4]', args: [
    { name: 'NUMBER1', value: '100' },
    { name: 'NUMBER2', value: '100' },
    { name: 'MODE1', menu: 'LINE_flag', value: '0' },
    { name: 'MODE2', menu: 'LINE_flag', value: '1' },
    { name: 'NUMBER4', value: '50' }
  ]},
  { opcode: 'get_line_state', type: 'boolean', text: 'Patrol line from left to right[MODE1][MODE2][MODE3][MODE4][MODE5]', args: [
    { name: 'MODE1', menu: 'LINE_state', value: '0' },
    { name: 'MODE2', menu: 'LINE_state', value: '0' },
    { name: 'MODE3', menu: 'LINE_state', value: '0' },
    { name: 'MODE4', menu: 'LINE_state', value: '0' },
    { name: 'MODE5', menu: 'LINE_state', value: '0' }
  ]},
  { opcode: 'set_line_dcspeed', type: 'command', text: 'Recognition WBW...WWB speeds', args: [
    { name: 'NUMBER1', value: '100' }, { name: 'NUMBER2', value: '100' },
    { name: 'NUMBER3', value: '0' }, { name: 'NUMBER4', value: '100' },
    { name: 'NUMBER5', value: '0' }, { name: 'NUMBER6', value: '100' },
    { name: 'NUMBER7', value: '100' }, { name: 'NUMBER8', value: '0' },
    { name: 'NUMBER9', value: '100' }, { name: 'NUMBER10', value: '0' }
  ]},
  { opcode: 'set_hum_motor', type: 'command', text: 'LSM Motor move mode port[MODE1][MODE2]position[NUMBER1]speed[NUMBER2]', args: [
    { name: 'MODE1', menu: 'hummotor_PIN', value: '1' },
    { name: 'MODE2', menu: 'humid_PIN', value: '1' },
    { name: 'NUMBER1', value: '0' },
    { name: 'NUMBER2', value: '100' }
  ]},
  { opcode: 'set_hum_motordiection', type: 'command', text: 'LSM Motor gear mode port[MODE1][MODE2]direction[MODE3]speed[NUMBER1]', args: [
    { name: 'MODE1', menu: 'hummotor_PIN', value: '1' },
    { name: 'MODE2', menu: 'humid_PIN', value: '1' },
    { name: 'MODE3', menu: 'hummotor_direction', value: '1' },
    { name: 'NUMBER1', value: '100' }
  ]},
  { opcode: 'set_hum_motorled', type: 'command', text: 'LSM Motor light mode port[MODE1][MODE2]R[NUMBER1]G[NUMBER2]B[NUMBER3]', args: [
    { name: 'MODE1', menu: 'hummotor_PIN', value: '1' },
    { name: 'MODE2', menu: 'humid_PIN', value: '1' },
    { name: 'NUMBER1', value: '200' },
    { name: 'NUMBER2', value: '0' },
    { name: 'NUMBER3', value: '0' }
  ]},
  { opcode: 'set_hum_motoridnum', type: 'command', text: 'LSM Motor ID set mode port[MODE1][MODE2]', args: [
    { name: 'MODE1', menu: 'hummotor_PIN', value: '1' },
    { name: 'MODE2', menu: 'humid_PIN', value: '1' }
  ]},
  { opcode: 'set_hum_stop', type: 'command', text: 'LSM Motor stop ID mode[MODE2]', args: [
    { name: 'MODE2', menu: 'humid_PIN', value: '1' }
  ]},

  // IO / serial / delay
  { opcode: 'Read_digital', type: 'reporter', text: 'Read [MODE] port', args: [
    { name: 'MODE', menu: 'OUT_PIN', value: '1' }
  ]},
  { opcode: 'Read_digital_bool', type: 'boolean', text: 'Read [MODE] digital number', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'Read_anagle', type: 'reporter', text: 'Read [MODE] anagle number', args: [
    { name: 'MODE', menu: 'IN_PIN', value: '1' }
  ]},
  { opcode: 'Set_digital', type: 'command', text: 'Set Number [PIN1]  port OUT [MODE]', args: [
    { name: 'PIN1', menu: 'OUT_PIN', value: '1' },
    { name: 'MODE', menu: 'INOUT_LEVEL', value: '1' }
  ]},
  { opcode: 'serialInit', type: 'command', text: 'Init [SELECT] Baud rate is [BAUDRATE]', args: [
    { name: 'SELECT', menu: 'SERIAL_SELECT', value: 'Serial' },
    { name: 'BAUDRATE', menu: 'SERIAL_BAUDRATE', value: '115200' }
  ]},
  { opcode: 'serialOutput1', type: 'command', text: 'Set [SELECT] [MODE] [FLAG] [DATA]', args: [
    { name: 'SELECT', menu: 'SERIAL_SELECT', value: 'Serial' },
    { name: 'MODE', menu: 'SERIAL_OUTPUTMODE', value: 'println' },
    { name: 'FLAG', menu: 'FLAG_OUTPUTMODE', value: 'number' },
    { name: 'DATA', value: '0' }
  ]},
  { opcode: 'delay', type: 'command', text: 'Delay [VALUE] [TIME]', args: [
    { name: 'VALUE', value: '1000' },
    { name: 'TIME', menu: 'TIMES', value: 'ms' }
  ]}
];

function makeArgInputs(blockId, args, blocks) {
  const inputs = {};
  for (const arg of args || []) {
    const shadowId = uid();
    if (arg.menu) {
      blocks[shadowId] = {
        opcode: `${EXT}_menu_${arg.menu}`,
        next: null,
        parent: blockId,
        inputs: {},
        fields: { [arg.menu]: [String(arg.value), null] },
        shadow: true,
        topLevel: false
      };
      inputs[arg.name] = [1, shadowId];
    } else {
      // number/string literal shadow: use text input shadow style via math_number-like or just string field block
      // Scratch extension string args without menu use a shadow with opcode often as text field via [10,"value"]
      // For MRTFriends, plain string defaults appear as input type 1 with nested [10, "val"] OR a shadow block.
      // UNO1 uses menu shadows. For free string/number, use input shape [1,[10,"val"]] or [1,[4,"val"]].
      const isNum = /^-?\d+(\.\d+)?$/.test(String(arg.value)) && arg.name !== 'DATA';
      inputs[arg.name] = [1, [isNum ? 4 : 10, String(arg.value)]];
    }
  }
  return inputs;
}

function buildBlocks() {
  const blocks = {};
  const commands = BLOCKS.filter(b => b.type === 'command');
  const reporters = BLOCKS.filter(b => b.type === 'reporter');
  const booleans = BLOCKS.filter(b => b.type === 'boolean');

  const mainId = uid();
  const setupFirstIds = [];
  const loopChain = [];

  // Put serialInit + stop motors style safety in setup; put demo commands + delay in loop
  const setupOps = ['serialInit', 'Set_motor', 'Set_servo', 'Set_led', 'Set_OLED_clear'];
  const setupDefs = setupOps.map(op => commands.find(c => c.opcode === op)).filter(Boolean);
  const otherCommands = commands.filter(c => !setupOps.includes(c.opcode));

  function addCommand(def, x, y, topLevel) {
    const id = uid();
    blocks[id] = {
      opcode: `${EXT}_${def.opcode}`,
      next: null,
      parent: null,
      inputs: makeArgInputs(id, def.args, blocks),
      fields: {},
      shadow: false,
      topLevel: !!topLevel,
      ...(topLevel ? { x, y } : {})
    };
    return id;
  }

  function chain(ids) {
    for (let i = 0; i < ids.length; i++) {
      blocks[ids[i]].next = i + 1 < ids.length ? ids[i + 1] : null;
      if (i > 0) blocks[ids[i]].parent = ids[i - 1];
      blocks[ids[i]].topLevel = false;
      delete blocks[ids[i]].x;
      delete blocks[ids[i]].y;
    }
  }

  const setupIds = setupDefs.map((d, i) => addCommand(d, 0, 0, false));
  const loopCmdIds = otherCommands.map(d => addCommand(d, 0, 0, false));

  // Wrap each boolean in control_if in the loop (after commands) so they're "used"
  const boolIfIds = [];
  for (const def of booleans) {
    const ifId = uid();
    const condId = uid();
    const bodyId = addCommand(
      { opcode: 'delay', type: 'command', text: 'Delay', args: [
        { name: 'VALUE', value: '50' },
        { name: 'TIME', menu: 'TIMES', value: 'ms' }
      ]},
      0, 0, false
    );
    blocks[condId] = {
      opcode: `${EXT}_${def.opcode}`,
      next: null,
      parent: ifId,
      inputs: makeArgInputs(condId, def.args, blocks),
      fields: {},
      shadow: false,
      topLevel: false
    };
    blocks[ifId] = {
      opcode: 'control_if',
      next: null,
      parent: null,
      inputs: {
        CONDITION: [2, condId],
        SUBSTACK: [2, bodyId]
      },
      fields: {},
      shadow: false,
      topLevel: false
    };
    blocks[bodyId].parent = ifId;
    boolIfIds.push(ifId);
  }

  // Put reporters into looks_sayforsecs MESSAGE via operator (or just leave as top-level stacks with say)
  // Use control_if with reporter compared - simpler: looks_say with reporter plugged in
  const sayIds = [];
  for (const def of reporters) {
    const sayId = uid();
    const repId = uid();
    blocks[repId] = {
      opcode: `${EXT}_${def.opcode}`,
      next: null,
      parent: sayId,
      inputs: makeArgInputs(repId, def.args, blocks),
      fields: {},
      shadow: false,
      topLevel: false
    };
    blocks[sayId] = {
      opcode: 'looks_say',
      next: null,
      parent: null,
      inputs: {
        MESSAGE: [3, repId, [10, def.opcode]]
      },
      fields: {},
      shadow: false,
      topLevel: false
    };
    sayIds.push(sayId);
  }

  const loopIds = [...loopCmdIds, ...boolIfIds, ...sayIds];
  chain(setupIds);
  chain(loopIds);

  blocks[mainId] = {
    opcode: `${EXT}_main`,
    next: null,
    parent: null,
    inputs: {
      SUBSTACK: setupIds.length ? [2, setupIds[0]] : [1, null],
      SUBSTACK2: loopIds.length ? [2, loopIds[0]] : [1, null]
    },
    fields: {},
    shadow: false,
    topLevel: true,
    x: 40,
    y: 40
  };
  if (setupIds.length) blocks[setupIds[0]].parent = mainId;
  if (loopIds.length) blocks[loopIds[0]].parent = mainId;

  // Also add a comment note as a separate green-flag stack explaining the file
  const flagId = uid();
  const sayNoteId = uid();
  blocks[flagId] = {
    opcode: 'event_whenflagclicked',
    next: sayNoteId,
    parent: null,
    inputs: {},
    fields: {},
    shadow: false,
    topLevel: true,
    x: 40,
    y: -120
  };
  blocks[sayNoteId] = {
    opcode: 'looks_sayforsecs',
    next: null,
    parent: flagId,
    inputs: {
      MESSAGE: [1, [10, 'MRTFriends Arduino Mrtxnode — all extension blocks reference. Use setup/loop hat to download.']],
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

  // copy media assets (skip old project.json)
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
        costumes: [
          {
            assetId: 'cd21514d0531fdffb22204e0ec5ed84a',
            name: 'backdrop1',
            md5ext: 'cd21514d0531fdffb22204e0ec5ed84a.svg',
            dataFormat: 'svg',
            rotationCenterX: 240,
            rotationCenterY: 180
          }
        ],
        sounds: [
          {
            assetId: '83a9787d4cb6f3b7632b4ddfebf74367',
            name: 'pop',
            dataFormat: 'wav',
            format: '',
            rate: 44100,
            sampleCount: 1032,
            md5ext: '83a9787d4cb6f3b7632b4ddfebf74367.wav'
          }
        ],
        volume: 100,
        layerOrder: 0,
        tempo: 60,
        videoTransparency: 50,
        videoState: 'off',
        textToSpeechLanguage: null
      },
      {
        isStage: false,
        name: 'Mrtxnode',
        variables: {},
        lists: {},
        dataArduinos: {},
        broadcasts: {},
        blocks,
        comments: {},
        currentCostume: 0,
        costumes: [
          {
            assetId: '09dc888b0b7df19f70d81588ae73420e',
            name: 'costume1',
            bitmapResolution: 1,
            md5ext: '09dc888b0b7df19f70d81588ae73420e.svg',
            dataFormat: 'svg',
            rotationCenterX: 48,
            rotationCenterY: 50
          }
        ],
        sounds: [
          {
            assetId: '83c36d806dc92327b9e7049a565c6bff',
            name: 'Meow',
            dataFormat: 'wav',
            format: '',
            rate: 44100,
            sampleCount: 22050,
            md5ext: '83c36d806dc92327b9e7049a565c6bff.wav'
          }
        ],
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
      agent: 'MRTFriends-mrtxnode-reference-builder/1.0'
    }
  };

  fs.writeFileSync(path.join(workDir, 'project.json'), JSON.stringify(project));

  // Also write a human-readable block catalog next to the sb3
  const catalog = [
    '# Arduino Mrtxnode (arduinomrtxnode) — MRTFriends block catalog',
    '',
    'Source: extracted from MRTFriends app.asar getInfo()',
    '',
    ...BLOCKS.filter(b => b.type !== 'hat').map(
      (b, i) => `${i + 1}. [${b.type}] ${b.opcode} — ${b.text}`
    ),
    '',
    `Total blocks (excluding hat): ${BLOCKS.length - 1}`
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'Arduino_Mrtxnode_blocks.txt'), catalog);

  const sb3Path = path.join(outDir, 'Arduino_Mrtxnode_all_blocks.sb3');
  const zipPath = path.join(outDir, 'Arduino_Mrtxnode_all_blocks.zip');
  if (fs.existsSync(sb3Path)) fs.unlinkSync(sb3Path);
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  // Compress with PowerShell Compress-Archive then rename
  const ps = `Compress-Archive -Path '${workDir}\\*' -DestinationPath '${zipPath}' -Force; Move-Item -Force '${zipPath}' '${sb3Path}'`;
  execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: 'inherit' });

  console.log('Wrote', sb3Path);
  console.log('Catalog', path.join(outDir, 'Arduino_Mrtxnode_blocks.txt'));
  console.log('Extension', EXT);
  console.log('Blocks', BLOCKS.length);
}

main();
