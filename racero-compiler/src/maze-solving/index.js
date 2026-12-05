import { methods as pinMethods } from "../pins/index.js";
import { MRT_X_INCLUDES, MRT_X_HEADER, MRT_X_RUNTIME } from "./MRT_X.js";
import { FBL_COMPAT, FBL_HEADER } from "./FBL.js";

const MAZE_HELPER_CODE = `
void kanan(int speedMotorKiri, int speedMotorKanan, int pause)
{
    dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
    dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKanan);
    delay(0,0,0,pause);
}
void kiri(int speedMotorKiri, int speedMotorKanan, int pause)
{
    dc_motor(LEFT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKiri);
    dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
    delay(0,0,0,pause);
}
void stop(int time)
{
    dc_motor(LEFT_MOTOR_1,BACKWARD_DIRECTION,-10);
    dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,-10);
    delay(0,0,0,100);
    dc_motor(LEFT_MOTOR_1,STOP_DIRECTION,0);
    dc_motor(RIGHT_MOTOR_1,STOP_DIRECTION,0);
    delay(0,0,0,time);
}
void maju(int speedKiri, int speedKanan, int pause)
{
    dc_motor(LEFT_MOTOR_1, STOP_DIRECTION, 0);
    dc_motor(RIGHT_MOTOR_1, STOP_DIRECTION, 0);
    delay(0, 0, 0, 100);
    dc_motor(LEFT_MOTOR_1, FORWARD_DIRECTION, speedKiri);
    dc_motor(RIGHT_MOTOR_1, FORWARD_DIRECTION, speedKanan);
    delay(0, 0, 0, pause);
}
void mundur(int speedKiri, int speedKanan, int pause)
{
    dc_motor(LEFT_MOTOR_1, STOP_DIRECTION, 0);
    dc_motor(RIGHT_MOTOR_1, STOP_DIRECTION, 0);
    delay(0, 0, 0, 100);
    dc_motor(LEFT_MOTOR_1, BACKWARD_DIRECTION, -speedKiri);
    dc_motor(RIGHT_MOTOR_1, BACKWARD_DIRECTION, -speedKanan);
    delay(0, 0, 0, pause);
}
void beep()
{
    stop(500);
    tone(2, 1782,500);
}
void ambil(int Angle, int pause) {
    run_servo(6, Angle);
    delay(0, 0, 0, pause);
}
void lepas(int Angle, int pause) {
    run_servo(6, Angle);
    delay(0, 0, 0, pause);
}
void cek(int Angle, int pause) {
    run_servo(6, 0);
    delay(0, 0, 0, pause);
    run_servo(6, Angle);
    delay(0, 0, 0, pause);
    run_servo(6, 0);
    delay(0, 0, 0, pause);
    run_servo(6, -Angle);
    delay(0, 0, 0, pause);
    run_servo(6, 0);
    delay(0, 0, 0, pause);
}
`;

export const methods = {
    ensureMazeSolverHeader() {
        this.mazeActive = true;
        this.includes.add(MRT_X_INCLUDES);
        this.includes.add(MRT_X_HEADER);
        this.globals.add(MRT_X_RUNTIME);
        this.globals.add(MAZE_HELPER_CODE);
    },

    ensureFblHeader() {
        this.ensureMazeSolverHeader();
        this.globals.add(FBL_COMPAT);
        this.globals.add(FBL_HEADER);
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

    funcName(block, name, fallback = "misi_1") {
        let raw = "";
        if (block.fields && block.fields[name] && block.fields[name].value !== undefined) {
            raw = String(block.fields[name].value);
        } else if (block.inputs && block.inputs[name] && block.inputs[name].block) {
            const inputBlock = this.blocks.getBlock(block.inputs[name].block);
            if (inputBlock && inputBlock.fields && inputBlock.fields.TEXT) {
                raw = String(inputBlock.fields.TEXT.value);
            } else {
                raw = this.getInput(block, name);
            }
        }
        raw = String(raw)
            .replace(/^String\("/, "")
            .replace(/"\)$/, "")
            .replace(/^["']|["']$/g, "")
            .trim();
        const sanitized = raw
            .replace(/[^a-zA-Z0-9_]/g, "_")
            .replace(/^([0-9])/, "misi_$1");
        return sanitized || fallback;
    },

    generateMazeProcedures() {
        const defs = [];
        for (const blockId in this.blocks._blocks) {
            const block = this.blocks._blocks[blockId];
            if (!block || block.opcode !== "mazesolvingmrt_definisi_fungsi") continue;
            this.ensureMazeSolverHeader();
            const fnName = this.funcName(block, "nama", "misi_1");
            const bodyCode = this.traverseBlock(block.next, false);
            defs.push({ fnName, bodyCode });
        }
        for (const d of defs) {
            this.procedures.add(`void ${d.fnName}(void);`);
        }
        for (const d of defs) {
            this.procedures.add(`\nvoid ${d.fnName}() {\n${d.bodyCode}}\n`);
        }
    },

    handleMazeDefinisiFungsi() {
        this.ensureMazeSolverHeader();
        return "";
    },

    handleMazePanggilFungsi(block) {
        this.ensureMazeSolverHeader();
        const fnName = this.funcName(block, "nama", "misi_1");
        return `${fnName}();\n`;
    },

    handleMazeKalibrasi() {
        this.ensureMazeSolverHeader();
        return "Jalankan_Kalibrasi_Dan_Cek_Sensor();\n";
    },

    handleMazeMcuInitialization() {
        this.ensureMazeSolverHeader();
        return "MCU_Initialization();\n";
    },

    handleMazeTungguStart() {
        this.ensureMazeSolverHeader();
        return "Tunggu_Start();\n";
    },

    handleMazeAksiFinish() {
        this.ensureMazeSolverHeader();
        return "Aksi_Finish();\n";
    },

    handleMazeMaju(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedKiri", "8");
        const kanan = this.num(block, "speedKanan", "8");
        const pause = this.num(block, "pause", "250");
        return `maju(${kiri}, ${kanan}, ${pause});\n`;
    },

    handleMazeMundur(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedKiri", "8");
        const kanan = this.num(block, "speedKanan", "8");
        const pause = this.num(block, "pause", "250");
        return `mundur(${kiri}, ${kanan}, ${pause});\n`;
    },

    handleMazeKiri(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedMotorKiri", "5");
        const kanan = this.num(block, "speedMotorKanan", "8");
        const pause = this.num(block, "pause", "250");
        return `kiri(${kiri}, ${kanan}, ${pause});\n`;
    },

    handleMazeKanan(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedMotorKiri", "8");
        const kanan = this.num(block, "speedMotorKanan", "5");
        const pause = this.num(block, "pause", "250");
        return `kanan(${kiri}, ${kanan}, ${pause});\n`;
    },

    handleMazeStop(block) {
        this.ensureMazeSolverHeader();
        const time = this.num(block, "time", "100");
        return `stop(${time});\n`;
    },

    handleMazeBeep() {
        this.ensureMazeSolverHeader();
        return "beep();\n";
    },

    handleMazeAmbil(block) {
        this.ensureMazeSolverHeader();
        const angle = this.num(block, "Angle", "90");
        const pause = this.num(block, "pause", "500");
        return `ambil(${angle}, ${pause});\n`;
    },

    handleMazeLepas(block) {
        this.ensureMazeSolverHeader();
        const angle = this.num(block, "Angle", "0");
        const pause = this.num(block, "pause", "500");
        return `lepas(${angle}, ${pause});\n`;
    },

    handleMazeCek(block) {
        this.ensureMazeSolverHeader();
        const angle = this.num(block, "Angle", "45");
        const pause = this.num(block, "pause", "500");
        return `cek(${angle}, ${pause});\n`;
    },

    handleFblStraight(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const delayMs = this.num(block, "delay", "0");
        return `FBL_straight(${speed1}, ${speed2}, ${delayMs});\n`;
    },

    handleFblSpinL(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const delayMs = this.num(block, "delay", "0");
        return `FBL_spinL(${speed1}, ${speed2}, ${delayMs});\n`;
    },

    handleFblSpinR(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const delayMs = this.num(block, "delay", "0");
        return `FBL_spinR(${speed1}, ${speed2}, ${delayMs});\n`;
    },

    handleFblTurnL(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const delayMs = this.num(block, "delay", "0");
        return `FBL_turnL(${speed1}, ${speed2}, ${delayMs});\n`;
    },

    handleFblTurnR(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const delayMs = this.num(block, "delay", "0");
        return `FBL_turnR(${speed1}, ${speed2}, ${delayMs});\n`;
    },

    handleFblBlind(block) {
        this.ensureFblHeader();
        const speed = this.num(block, "speed", "8");
        return `FBL_blind(${speed});\n`;
    },

    handleFblBox(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        return `FBL_box(${speed1}, ${speed2});\n`;
    },

    handleFblFinish(block) {
        this.ensureFblHeader();
        const speed = this.num(block, "speed", "8");
        return `FBL_finish(${speed});\n`;
    },

    handleFblDeadEnd(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        return `FBL_deadEnd(${speed1}, ${speed2});\n`;
    },

    handleFblMazeStep(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const aturan = this.menuOrInput(block, "aturan", "ATURAN_KIRI");
        return `FBL_mazeStep(${speed1}, ${speed2}, ${aturan});\n`;
    },

    handleFblMazeSolve(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        const aturan = this.menuOrInput(block, "aturan", "ATURAN_KIRI");
        return `FBL_mazeSolve(${speed1}, ${speed2}, ${aturan});\n`;
    },

    handleFblMazeFast(block) {
        this.ensureFblHeader();
        const speed1 = this.num(block, "speed1", "8");
        const speed2 = this.num(block, "speed2", "8");
        return `FBL_mazeFast(${speed1}, ${speed2});\n`;
    }
};

export const handlers = {
    mazesolvingmrt_uploadProgram: pinMethods.handlePinsBoardStart,
    mazesolvingmrt_definisi_fungsi: methods.handleMazeDefinisiFungsi,
    mazesolvingmrt_panggil_fungsi: methods.handleMazePanggilFungsi,
    mazesolvingmrt_MCU_Initialization: methods.handleMazeMcuInitialization,
    mazesolvingmrt_kalibrasi_dan_cek_sensor: methods.handleMazeKalibrasi,
    mazesolvingmrt_Tunggu_Start: methods.handleMazeTungguStart,
    mazesolvingmrt_Aksi_finish: methods.handleMazeAksiFinish,
    mazesolvingmrt_maju: methods.handleMazeMaju,
    mazesolvingmrt_mundur: methods.handleMazeMundur,
    mazesolvingmrt_kiri: methods.handleMazeKiri,
    mazesolvingmrt_kanan: methods.handleMazeKanan,
    mazesolvingmrt_stop: methods.handleMazeStop,
    mazesolvingmrt_beep: methods.handleMazeBeep,
    mazesolvingmrt_ambil: methods.handleMazeAmbil,
    mazesolvingmrt_lepas: methods.handleMazeLepas,
    mazesolvingmrt_cek: methods.handleMazeCek,
    mazesolvingmrt_FBL_straight: methods.handleFblStraight,
    mazesolvingmrt_FBL_spinL: methods.handleFblSpinL,
    mazesolvingmrt_FBL_spinR: methods.handleFblSpinR,
    mazesolvingmrt_FBL_turnL: methods.handleFblTurnL,
    mazesolvingmrt_FBL_turnR: methods.handleFblTurnR,
    mazesolvingmrt_FBL_blind: methods.handleFblBlind,
    mazesolvingmrt_FBL_box: methods.handleFblBox,
    mazesolvingmrt_FBL_finish: methods.handleFblFinish,
    mazesolvingmrt_FBL_deadEnd: methods.handleFblDeadEnd,
    mazesolvingmrt_FBL_mazeStep: methods.handleFblMazeStep,
    mazesolvingmrt_FBL_mazeSolve: methods.handleFblMazeSolve,
    mazesolvingmrt_FBL_mazeFast: methods.handleFblMazeFast
};

export const setupEntryOpcodes = ["mazesolvingmrt_uploadProgram"];
