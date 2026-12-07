import { MRT_X_INCLUDES, MRT_X_HEADER, MRT_X_RUNTIME } from "./MRT_X.js";
import { MRT_FBL_RUNTIME } from "./FBL_X.js";

/**
 * Compiler full FBL.h — pola MRT3: Generate Program (hat) + stack FBL.
 * Pin/API: functions_codes.h
 */
export const methods = {
    ensureMazeSolverHeader() {
        this.mazeActive = true;
        // Preview mode: only keep block call order, not the full MRT library.
        if (this.previewMode) return;
        this.includes.add(MRT_X_INCLUDES);
        this.includes.add(MRT_X_HEADER);
        this.globals.add(MRT_X_RUNTIME);
    },

    ensureFbl() {
        this.ensureMazeSolverHeader();
        if (this.previewMode) return;
        this.globals.add(MRT_FBL_RUNTIME);
        this.setups.add("mcu_initialization();\n");
    },

    num(block, name, fallback) {
        const v = this.getInput(block, name);
        return v === null || v === undefined || v === "" ? fallback : v;
    },

    menuOrInput(block, name, fallback) {
        return this.getMenuValue(block, name, null) ||
            this.getInput(block, name) ||
            fallback;
    },

    fblSpeeds(block) {
        return {
            s1: this.num(block, "S1", "5"),
            s2: this.num(block, "S2", "8"),
            ms: this.num(block, "MS", "50")
        };
    },

    /**
     * Hat penanda ala MRT3. Stack di bawahnya di-compile lewat findSetupEntry
     * (block.next) — jangan traverse next di sini agar tidak dobel.
     */
    handleGenerateProgram() {
        this.ensureFbl();
        this.loopSubstack = undefined;
        return "";
    },

    handleFblSensor() {
        this.ensureFbl();
        return "FBL_sensor();\n";
    },
    handleFblStart() {
        this.ensureFbl();
        return "FBL_start();\n";
    },
    handleFblStraight(block) {
        this.ensureFbl();
        const {s1, s2, ms} = this.fblSpeeds(block);
        return `FBL_straight(${s1}, ${s2}, ${ms});\n`;
    },
    handleFblSpinL(block) {
        this.ensureFbl();
        const {s1, s2, ms} = this.fblSpeeds(block);
        return `FBL_spinL(${s1}, ${s2}, ${ms});\n`;
    },
    handleFblSpinR(block) {
        this.ensureFbl();
        const {s1, s2, ms} = this.fblSpeeds(block);
        return `FBL_spinR(${s1}, ${s2}, ${ms});\n`;
    },
    handleFblTurnL(block) {
        this.ensureFbl();
        const {s1, s2, ms} = this.fblSpeeds(block);
        return `FBL_turnL(${s1}, ${s2}, ${ms});\n`;
    },
    handleFblTurnR(block) {
        this.ensureFbl();
        const {s1, s2, ms} = this.fblSpeeds(block);
        return `FBL_turnR(${s1}, ${s2}, ${ms});\n`;
    },
    handleFblBlind(block) {
        this.ensureFbl();
        return `FBL_blind(${this.num(block, "SPEED", "5")});\n`;
    },
    handleFblBox(block) {
        this.ensureFbl();
        return `FBL_box(${this.num(block, "S1", "5")}, ${this.num(block, "S2", "8")});\n`;
    },
    handleFblFinish(block) {
        this.ensureFbl();
        return `FBL_finish(${this.num(block, "SPEED", "5")});\n`;
    },
    handleFblDeadEnd(block) {
        this.ensureFbl();
        return `FBL_deadEnd(${this.num(block, "S1", "5")}, ${this.num(block, "S2", "8")});\n`;
    },
    handleFblMazeStep(block) {
        this.ensureFbl();
        return `FBL_mazeStep(${this.num(block, "S1", "5")}, ${this.num(block, "S2", "8")}, ${this.menuOrInput(block, "RULE", "0")});\n`;
    },
    handleFblMazeSolve(block) {
        this.ensureFbl();
        return `FBL_mazeSolve(${this.num(block, "S1", "5")}, ${this.num(block, "S2", "8")}, ${this.menuOrInput(block, "RULE", "0")});\n`;
    },
    handleFblMazeFast(block) {
        this.ensureFbl();
        return `FBL_mazeFast(${this.num(block, "S1", "5")}, ${this.num(block, "S2", "8")});\n`;
    }
};

function menuField(block) {
    const fieldName = Object.keys(block.fields || {})[0];
    return fieldName ? `${block.fields[fieldName].value}` : "0";
}

export const handlers = {
    mazesolvingmrt_generateProgram: methods.handleGenerateProgram,
    mazesolvingmrt_fblSensor: methods.handleFblSensor,
    mazesolvingmrt_fblStart: methods.handleFblStart,
    mazesolvingmrt_fblStraight: methods.handleFblStraight,
    mazesolvingmrt_fblSpinL: methods.handleFblSpinL,
    mazesolvingmrt_fblSpinR: methods.handleFblSpinR,
    mazesolvingmrt_fblTurnL: methods.handleFblTurnL,
    mazesolvingmrt_fblTurnR: methods.handleFblTurnR,
    mazesolvingmrt_fblBlind: methods.handleFblBlind,
    mazesolvingmrt_fblBox: methods.handleFblBox,
    mazesolvingmrt_fblFinish: methods.handleFblFinish,
    mazesolvingmrt_fblDeadEnd: methods.handleFblDeadEnd,
    mazesolvingmrt_fblMazeStep: methods.handleFblMazeStep,
    mazesolvingmrt_fblMazeSolve: methods.handleFblMazeSolve,
    mazesolvingmrt_fblMazeFast: methods.handleFblMazeFast,
    mazesolvingmrt_menu_fblRuleMenu: menuField
};

export const setupEntryOpcodes = ["mazesolvingmrt_generateProgram"];
