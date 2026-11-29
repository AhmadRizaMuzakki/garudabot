import { methods as pinMethods } from "../pins/index.js";
import { MRT_X_INCLUDES, MRT_X_HEADER, MRT_X_RUNTIME } from "./MRT_X.js";

const GOMAIN_ORIGINAL_CODE = `
void bacahitam(int simpang,int speedMotorKiri, int speedMotorKanan)
{
    while(1)
    {
        if(ir(1,750,SENSE)==FALSE)
        {
            digitalWrite(1, HIGH);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKanan);
        }
        if(ir(2,750,SENSE)==FALSE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, HIGH);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,0);
        }
        if(ir(3,750,SENSE)==FALSE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, HIGH);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(4,750,SENSE)==FALSE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, HIGH);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,0);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(5,750,SENSE)==FALSE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, HIGH);

            dc_motor(LEFT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }

        if(simpang==24)
        {

            if(ir(2,750,SENSE)==FALSE&&ir(4,750,SENSE)==FALSE)
            {
                
               break;
            }
        }
        if(simpang==12)
        {

            if(ir(1,750,SENSE)==FALSE&&ir(2,750,SENSE)==FALSE)
            {
            	 break;
            }
        }
		if(simpang==23)
        {

            if(ir(2,750,SENSE)==FALSE&&ir(3,750,SENSE)==FALSE)
            {
            	 break;
            }
        }
		if(simpang==34)
        {

            if(ir(3,750,SENSE)==FALSE&&ir(4,750,SENSE)==FALSE)
            {
            	 break;
            }
        }
        if(simpang==45)
        {

            if(ir(4,750,SENSE)==FALSE&&ir(5,750,SENSE)==FALSE)
            {
            	break;
            }
        }
        if(simpang == 15)
        {
            if(ir(1,750,SENSE)==FALSE&&ir(5,750,SENSE)==FALSE)
            {
                break;
            }
        }
    }

    maju(10,10,100); //going forward after break for clear next decision
}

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
void kotakhitam()
{
    while(1)
    {
        kiri(10,10,1);

        if(ir(2,750,SENSE)==TRUE)
        {
            break;
        }
    }
    while(1)
    {
        kanan(10,10,1);

        if(ir(4,750,SENSE)==TRUE)
        {
            break;
        }
    }



    while(1)
    {

        if(ir(2,750,SENSE)==FALSE)
        {
            dc_motor(LEFT_MOTOR_1,STOP_DIRECTION,0);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,5);
        }
        if(ir(4,750,SENSE)==TRUE&&ir(2,750,SENSE)==TRUE)
        {
            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,5);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,5);
        }
        if(ir(4,750,SENSE)==FALSE)
        {
            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,5);
            dc_motor(RIGHT_MOTOR_1,STOP_DIRECTION,0);
        }
        if(ir(2,750,SENSE)==FALSE&&ir(4,750,SENSE)==FALSE)
        {
            break;
        }

    }
    maju(10,10,50);

}

void kotakputih()
{
    while(1)
    {
        kiri(10,10,1);

        if(ir(2,750,SENSE)==FALSE)
        {
            break;
        }
    }
    while(1)
    {
        kanan(10,10,1);

        if(ir(4,750,SENSE)==FALSE)
        {
            break;
        }
        maju(10,10,50);
}



    while(1)
    {

        if(ir(2,750,SENSE)==TRUE)
        {
            dc_motor(LEFT_MOTOR_1,STOP_DIRECTION,0);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,5);
        }
        if(ir(4,750,SENSE)==FALSE&&ir(2,750,SENSE)==FALSE)
        {
            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,5);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,5);
        }
        if(ir(4,750,SENSE)==TRUE)
        {
            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,5);
            dc_motor(RIGHT_MOTOR_1,STOP_DIRECTION,0);
        }
        if(ir(2,750,SENSE)==TRUE&&ir(4,750,SENSE)==TRUE)
        {
            break;
        }

    }
    maju(10,10,50);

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

void balikkananhitam(int speedKiri, int speedKanan)
{
    while(1)
    {
        kanan(speedKiri,speedKanan,1);

        if(ir(3,750,SENSE)==FALSE)
        {       
            break;
        }
    }
    
}
void balikkirihitam(int speedKiri, int speedKanan)
{
    while(1)
    {
        kiri(speedKiri,speedKanan,1);

        if(ir(3,750,SENSE)==FALSE)
        {
            break;
        }
    }
    
}

void beep()
{
    stop(500);
    tone(2, 1782,500);
}

void bacaputih(int putih,int speedMotorKiri, int speedMotorKanan)
{
    while(1)
    {
        if(ir(1,750,SENSE)==TRUE)
        {
                        digitalWrite(1, HIGH);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKanan);
        }
        if(ir(2,750,SENSE)==TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, HIGH);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,0);
        }
        if(ir(3,750,SENSE)==TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, HIGH);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(4,750,SENSE)==TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, HIGH);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,0);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(5,750,SENSE)==TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, HIGH);

            dc_motor(LEFT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }

        if(putih==24)
        {

            if(ir(2,750,SENSE)==TRUE&&ir(4,750,SENSE)==TRUE)
            {

               break;
            }
        }
        if(putih==12)
        {

            if(ir(1,750,SENSE)==TRUE&&ir(2,750,SENSE)==TRUE)
            {
            	 break;
            }
        }
        if(putih==45)
        {

            if(ir(4,750,SENSE)==TRUE&&ir(5,750,SENSE)==TRUE)
            {
            	break;
            }
        }
		if(putih==34)
        {

            if(ir(3,750,SENSE)==TRUE&&ir(4,750,SENSE)==TRUE)
            {
            	break;
            }
        }
		if(putih==23)
        {

            if(ir(2,750,SENSE)==TRUE&&ir(3,750,SENSE)==TRUE)
            {
            	break;
            }
        }
    }
    maju(10,10,100); //going forward after break for clear next decision
}
void jedahitam(int speedMotorKiri, int speedMotorKanan)
{
    while(1)
    {
        if(ir(1,750,SENSE)==FALSE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKanan);
        }
        if(ir(2,750,SENSE)==FALSE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,0);
        }
        if(ir(3,750,SENSE)==TRUE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(4,750,SENSE)==FALSE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,0);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(5,750,SENSE)==FALSE)
        {

            dc_motor(LEFT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }

        if(ir(2,750,SENSE)==FALSE&&ir(4,750,SENSE)==FALSE)
        {
			break;
        }
        
    }

    maju(10,10,100); //going forward after break for clear next decision
}
void jedaputih(int speedMotorKiri, int speedMotorKanan)
{
    while(1)
    {
        if(ir(1,750,SENSE)==TRUE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKanan);
        }
        if(ir(2,750,SENSE)==TRUE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,BACKWARD_DIRECTION,0);
        }
        if(ir(3,750,SENSE)==FALSE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(4,750,SENSE)==TRUE)
        {

            dc_motor(LEFT_MOTOR_1,FORWARD_DIRECTION,0);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }
        if(ir(5,750,SENSE)==TRUE)
        {

            dc_motor(LEFT_MOTOR_1,BACKWARD_DIRECTION,-speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1,FORWARD_DIRECTION,speedMotorKanan);
        }

        if(ir(2,750,SENSE)==TRUE&&ir(4,750,SENSE)==TRUE)
        {
			break;
        }
        
    }

    maju(10,10,100); //going forward after break for clear next decision
}
void balikkananputih(int speedKiri, int speedKanan)
{
    while(1)
    {
        kanan(speedKiri,speedKanan,1);

        if(ir(3,750,SENSE)==TRUE)
        {
            break;
        }
    }
    
}
void balikkiriputih(int speedKiri, int speedKanan)
{
    while(1)
    {
        kiri(speedKiri,speedKanan,1);

        if(ir(3,750,SENSE)==TRUE)
        {
            break;
        }
    }
   
}

//================================================================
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


//================================================================
void mundurputih(int putih, int speedMotorKiri, int speedMotorKanan)
{
    while (1)
    {
        if (ir(1, 750, SENSE) == TRUE)
        {
            digitalWrite(1, HIGH);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1, FORWARD_DIRECTION, speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1, BACKWARD_DIRECTION, -speedMotorKanan);
        }
        if (ir(2, 750, SENSE) == TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, HIGH);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1, BACKWARD_DIRECTION, 0);
            dc_motor(RIGHT_MOTOR_1, BACKWARD_DIRECTION, -speedMotorKanan);
        }
        if (ir(3, 750, SENSE) == TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, HIGH);
            digitalWrite(4, LOW);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1, BACKWARD_DIRECTION, -speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1, BACKWARD_DIRECTION, -speedMotorKanan);
        }
        if (ir(4, 750, SENSE) == TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, HIGH);
            digitalWrite(5, LOW);

            dc_motor(LEFT_MOTOR_1, BACKWARD_DIRECTION, -speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1, BACKWARD_DIRECTION, 0);
        }
        if (ir(5, 750, SENSE) == TRUE)
        {
            digitalWrite(1, LOW);
            digitalWrite(2, LOW);
            digitalWrite(3, LOW);
            digitalWrite(4, LOW);
            digitalWrite(5, HIGH);

            dc_motor(LEFT_MOTOR_1, BACKWARD_DIRECTION, -speedMotorKiri);
            dc_motor(RIGHT_MOTOR_1, FORWARD_DIRECTION, speedMotorKanan);
        }

        if (putih == 24)
        {

            if (ir(2, 750, SENSE) == TRUE && ir(4, 750, SENSE) == TRUE)
            {

                break;
            }
        }
        if (putih == 12)
        {

            if (ir(1, 750, SENSE) == TRUE && ir(2, 750, SENSE) == TRUE)
            {
                break;
            }
        }
        if (putih == 45)
        {

            if (ir(4, 750, SENSE) == TRUE && ir(5, 750, SENSE) == TRUE)
            {
                break;
            }
        }
        if (putih == 34)
        {

            if (ir(3, 750, SENSE) == TRUE && ir(4, 750, SENSE) == TRUE)
            {
                break;
            }
        }
        if (putih == 23)
        {
            if (ir(2, 750, SENSE) == TRUE && ir(3, 750, SENSE) == TRUE)
            {
                break;
            }
        }
    }
    mundur(8, 8, 100); //going forward after break for clear next decision
}
`;

export const methods = {
    ensureMazeSolverHeader() {
        this.mazeActive = true;
        this.includes.add(MRT_X_INCLUDES);
        this.includes.add(MRT_X_HEADER);
        this.globals.add(MRT_X_RUNTIME);
        this.globals.add(GOMAIN_ORIGINAL_CODE);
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

    handleMazeBacahitam(block) {
        this.ensureMazeSolverHeader();
        const simpang = this.menuOrInput(block, "simpang", "24");
        const kiri = this.num(block, "speedMotorKiri", "8");
        const kanan = this.num(block, "speedMotorKanan", "8");
        return `bacahitam(${simpang}, ${kiri}, ${kanan});\n`;
    },

    handleMazeBacaputih(block) {
        this.ensureMazeSolverHeader();
        const putih = this.menuOrInput(block, "putih", "24");
        const kiri = this.num(block, "speedMotorKiri", "8");
        const kanan = this.num(block, "speedMotorKanan", "8");
        return `bacaputih(${putih}, ${kiri}, ${kanan});\n`;
    },

    handleMazeJedahitam(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedMotorKiri", "8");
        const kanan = this.num(block, "speedMotorKanan", "8");
        return `jedahitam(${kiri}, ${kanan});\n`;
    },

    handleMazeJedaputih(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedMotorKiri", "8");
        const kanan = this.num(block, "speedMotorKanan", "8");
        return `jedaputih(${kiri}, ${kanan});\n`;
    },

    handleMazeKotakhitam() {
        this.ensureMazeSolverHeader();
        return "kotakhitam();\n";
    },

    handleMazeKotakputih() {
        this.ensureMazeSolverHeader();
        return "kotakputih();\n";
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

    handleMazeBalikKananHitam(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedKiri", "8");
        const kanan = this.num(block, "speedKanan", "-10");
        return `balikkananhitam(${kiri}, ${kanan});\n`;
    },

    handleMazeBalikKiriHitam(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedKiri", "-10");
        const kanan = this.num(block, "speedKanan", "8");
        return `balikkirihitam(${kiri}, ${kanan});\n`;
    },

    handleMazeBalikKananPutih(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedKiri", "8");
        const kanan = this.num(block, "speedKanan", "-10");
        return `balikkananputih(${kiri}, ${kanan});\n`;
    },

    handleMazeBalikKiriPutih(block) {
        this.ensureMazeSolverHeader();
        const kiri = this.num(block, "speedKiri", "-10");
        const kanan = this.num(block, "speedKanan", "8");
        return `balikkiriputih(${kiri}, ${kanan});\n`;
    },

    handleMazeMundurputih(block) {
        this.ensureMazeSolverHeader();
        const putih = this.menuOrInput(block, "putih", "24");
        const kiri = this.num(block, "speedMotorKiri", "8");
        const kanan = this.num(block, "speedMotorKanan", "8");
        return `mundurputih(${putih}, ${kiri}, ${kanan});\n`;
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
    mazesolvingmrt_bacahitam: methods.handleMazeBacahitam,
    mazesolvingmrt_bacaputih: methods.handleMazeBacaputih,
    mazesolvingmrt_jedahitam: methods.handleMazeJedahitam,
    mazesolvingmrt_jedaputih: methods.handleMazeJedaputih,
    mazesolvingmrt_kotakhitam: methods.handleMazeKotakhitam,
    mazesolvingmrt_kotakputih: methods.handleMazeKotakputih,
    mazesolvingmrt_maju: methods.handleMazeMaju,
    mazesolvingmrt_mundur: methods.handleMazeMundur,
    mazesolvingmrt_kiri: methods.handleMazeKiri,
    mazesolvingmrt_kanan: methods.handleMazeKanan,
    mazesolvingmrt_stop: methods.handleMazeStop,
    mazesolvingmrt_beep: methods.handleMazeBeep,
    mazesolvingmrt_balikkananhitam: methods.handleMazeBalikKananHitam,
    mazesolvingmrt_balikkirihitam: methods.handleMazeBalikKiriHitam,
    mazesolvingmrt_balikkananputih: methods.handleMazeBalikKananPutih,
    mazesolvingmrt_balikkiriputih: methods.handleMazeBalikKiriPutih,
    mazesolvingmrt_mundurputih: methods.handleMazeMundurputih,
    mazesolvingmrt_ambil: methods.handleMazeAmbil,
    mazesolvingmrt_lepas: methods.handleMazeLepas,
    mazesolvingmrt_cek: methods.handleMazeCek
};

export const setupEntryOpcodes = ["mazesolvingmrt_uploadProgram"];
