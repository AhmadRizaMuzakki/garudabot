/**
 * Extension Otto (robot berkaki dua).
 * Semua blok memakai satu objek `otto` dari library Otto yang dibundel di
 * src-tauri/arduino-libraries/Otto.
 */

/** Dipakai bila proyek tidak punya blok setup. Samakan dengan extension VM. */
const DEFAULT_PINS = {
    uno: { LL: 2, RL: 3, LF: 4, RF: 5, BUZZER: 13, DIN: "A3", CS: "A2", CLK: "A1" },
    esp32: { LL: 25, RL: 26, LF: 27, RF: 32, BUZZER: 33, DIN: 23, CS: 19, CLK: 18 }
};

/** Tarian yang punya arah: nilai menu -> [fungsi, arah]. */
const DIRECTED_DANCES = {
    moonwalkerLEFT: ["moonwalker", "LEFT"],
    moonwalkerRIGHT: ["moonwalker", "RIGHT"],
    crusaitoLEFT: ["crusaito", "LEFT"],
    crusaitoRIGHT: ["crusaito", "RIGHT"],
    flappingFORWARD: ["flapping", "FORWARD"],
    flappingBACKWARD: ["flapping", "BACKWARD"]
};

export const methods = {
    findOttoBlock(opcode) {
        return Object.values(this.blocks._blocks).find((b) => b.opcode === opcode);
    },

    /** Nilai pin dari blok setup; tanpa blok itu, pin bawaan board aktif. */
    getOttoPins(block, names) {
        const config = this.vm && this.vm.runtime && this.vm.runtime.boardConfig;
        const isEsp32 = /esp32/i.test((config && config.name) || "");
        const defaults = isEsp32 ? DEFAULT_PINS.esp32 : DEFAULT_PINS.uno;
        return names.map((name) =>
            block ? this.getMenuValue(block, name, defaults[name]) : defaults[name],
        );
    },

    /**
     * Setup selalu masuk ke setup(), di mana pun blok "set up Otto" diletakkan,
     * supaya servo siap sebelum gerakan pertama.
     */
    useOtto() {
        const pins = this.getOttoPins(
            this.findOttoBlock("otto_init"),
            ["LL", "RL", "LF", "RF", "BUZZER"],
        );
        this.includes.add("#include <Otto.h>");
        this.globals.add("Otto otto;");
        this.setups.add(
            `otto.init(${pins.slice(0, 4).join(", ")}, true, ${pins[4]});\notto.home();`,
        );
    },

    useOttoMatrix() {
        const block = this.findOttoBlock("otto_initMatrix");
        const pins = this.getOttoPins(block, ["DIN", "CS", "CLK"]);
        const rotation = block ? this.getMenuValue(block, "ROTATION", 1) : 1;
        this.useOtto();
        this.setups.add(`otto.initMATRIX(${pins.join(", ")}, ${rotation});`);
    },

    handleOttoInit() {
        this.useOtto();
        return "";
    },

    handleOttoInitMatrix() {
        this.useOttoMatrix();
        return "";
    },

    handleOttoHome() {
        this.useOtto();
        return "otto.home();\n";
    },

    handleOttoWalk(block) {
        return this.ottoDirectedMove(block, "walk", "FORWARD");
    },

    handleOttoTurn(block) {
        return this.ottoDirectedMove(block, "turn", "LEFT");
    },

    handleOttoBend(block) {
        return this.ottoDirectedMove(block, "bend", "LEFT");
    },

    handleOttoShakeLeg(block) {
        return this.ottoDirectedMove(block, "shakeLeg", "RIGHT");
    },

    ottoDirectedMove(block, fn, defaultDir) {
        const dir = this.getMenuValue(block, "DIR", defaultDir);
        const steps = this.getInput(block, "STEPS") || 1;
        const speed = this.getMenuValue(block, "SPEED", 1000);
        this.useOtto();
        return `otto.${fn}(${steps}, ${speed}, ${dir});\n`;
    },

    handleOttoJump(block) {
        const steps = this.getInput(block, "STEPS") || 1;
        const speed = this.getMenuValue(block, "SPEED", 500);
        this.useOtto();
        return `otto.jump(${steps}, ${speed});\n`;
    },

    handleOttoDance(block) {
        const dance = this.getMenuValue(block, "DANCE", "moonwalkerLEFT");
        const steps = this.getInput(block, "STEPS") || 1;
        const speed = this.getMenuValue(block, "SPEED", 1000);
        const size = this.getMenuValue(block, "SIZE", 25);
        const [fn, dir] = DIRECTED_DANCES[dance] || [dance];
        this.useOtto();
        return `otto.${fn}(${[steps, speed, size, dir].filter((a) => a !== undefined).join(", ")});\n`;
    },

    handleOttoMoveLegs(block) {
        const time = this.getInput(block, "TIME") || 500;
        const angles = ["LL", "RL", "LF", "RF"].map((name) => this.getInput(block, name) || 90);
        this.useOtto();
        this.procedures.add(`
void ottoMoveLegs(int time, int leftLeg, int rightLeg, int leftFoot, int rightFoot) {
    int target[4] = {leftLeg, rightLeg, leftFoot, rightFoot};
    for (int i = 0; i < 4; i++) target[i] = constrain(target[i], 0, 180);
    otto._moveServos(time, target);
}`);
        return `ottoMoveLegs(${time}, ${angles.join(", ")});\n`;
    },

    handleOttoGesture(block) {
        this.useOtto();
        // Gestur juga menggambar mulut, tetapi LED matrix opsional.
        if (this.findOttoBlock("otto_initMatrix")) this.useOttoMatrix();
        return `otto.playGesture(${this.getMenuValue(block, "GESTURE", "OttoHappy")});\n`;
    },

    handleOttoMouth(block) {
        this.useOttoMatrix();
        return `otto.putMouth(${this.getMenuValue(block, "MOUTH", "MOUTH_smile")});\n`;
    },

    handleOttoWriteText(block) {
        const text = this.getInput(block, "TEXT") || '""';
        this.useOttoMatrix();
        return `otto.writeText(String(${text}).c_str(), 80);\n`;
    },

    handleOttoBrightness(block) {
        const level = this.getInput(block, "LEVEL") || 8;
        this.useOttoMatrix();
        return `otto.matrixIntensity(constrain((int)(${level}), 0, 15));\n`;
    },

    handleOttoClearMouth() {
        this.useOttoMatrix();
        return "otto.clearMouth();\n";
    },

    handleOttoSing(block) {
        this.useOtto();
        return `otto.sing(${this.getMenuValue(block, "SOUND", "S_happy")});\n`;
    },

    handleOttoPlayNote(block) {
        const note = this.getMenuValue(block, "NOTE", 262);
        const duration = this.getInput(block, "DURATION") || 250;
        this.useOtto();
        return `otto._tone(${note}, ${duration}, 1);\n`;
    },

    handleOttoSetTrims(block) {
        const trims = ["LL", "RL", "LF", "RF"].map((name) => this.getInput(block, name) || 0);
        this.useOtto();
        // home() diam bila Otto sudah istirahat; paksa bergerak agar trim terlihat.
        return `otto.setTrims(${trims.join(", ")});\notto.setRestState(false);\notto.home();\n`;
    },

    handleOttoSaveTrims() {
        this.useOtto();
        return "otto.saveTrimsOnEEPROM();\n";
    }
};

export const handlers = {
    otto_init: methods.handleOttoInit,
    otto_initMatrix: methods.handleOttoInitMatrix,
    otto_home: methods.handleOttoHome,
    otto_walk: methods.handleOttoWalk,
    otto_turn: methods.handleOttoTurn,
    otto_bend: methods.handleOttoBend,
    otto_shakeLeg: methods.handleOttoShakeLeg,
    otto_jump: methods.handleOttoJump,
    otto_dance: methods.handleOttoDance,
    otto_moveLegs: methods.handleOttoMoveLegs,
    otto_gesture: methods.handleOttoGesture,
    otto_mouth: methods.handleOttoMouth,
    otto_writeText: methods.handleOttoWriteText,
    otto_brightness: methods.handleOttoBrightness,
    otto_clearMouth: methods.handleOttoClearMouth,
    otto_sing: methods.handleOttoSing,
    otto_playNote: methods.handleOttoPlayNote,
    otto_setTrims: methods.handleOttoSetTrims,
    otto_saveTrims: methods.handleOttoSaveTrims
};
