/**
 * Pustaka MRT_X.h yang disesuaikan menjadi modul JS untuk compiler Blockedit,
 * sekaligus menyediakan implementasi fungsi untuk racero-compiler/src/maze-solving/index.js.
 */

export const MRT_X_INCLUDES = `
#include <stdint.h>
#include <stdbool.h>
#include <avr/io.h>
#include <avr/interrupt.h>
`;

export const MRT_X_HEADER = `
#ifndef _MRT_H_
#define _MRT_H_

typedef bool _Bool;
typedef uint8_t uint8;

#define 	OUT1 	    1
#define 	OUT2 	    2
#define 	OUT3 	    3
#define 	OUT4 	    4
#define 	OUT5 	    5
#define     ON_BOARD    6

#define		IN1		1
#define		IN2		2
#define		IN3		3
#define		IN4		4
#define		IN5		5

#define 	ON 			1	// high
#define		OFF			0	// low

#define		Pressed		0
#define		Released	1

#define		Pressed1	1
#define		Released1	0

#define		Sensed		1
#define		None		0

#define		Light		1
#define		Dark		0

#define 	High 		1	
#define		Low			0	

#define     _6x8        1
#define     _8x16       2

#define     Line_8      7
#define     Line_7      6
#define     Line_6      5
#define     Line_5      4
#define     Line_4      3
#define     Line_3      2
#define 	Line_2 		1
#define		Line_1		0

#define		Out_Left_Sensed			1
#define		Left_Sensed				1
#define		Middle_Sensed			1
#define		Right_Sensed			1
#define		Out_Right_Sensed		1

#define		Out_Left_None			0
#define		Left_None				0
#define		Middle_None				0
#define		Right_None				0
#define		Out_Right_None			0

#define     Lcd_1602_Enable         1
#define     OLED_128x64_Enable      2


#define     SLAVE_LINE_ADDR         0X10
#define     TEST_LED_TOG            PORTB ^= 0x0001    
#define     TIME_ROBOTMOTOR_SET_MS  1000
#define     TIME_ROBOTMOTOR_CMD_US  500  

#define		LENGTH_ULTRASONIC_FIFO           50
#define		CNT_CHECK_FIFO                   5
#define		ULTRASONIC_COLLECT_ERR           9999
#define		TIME_ULTRASONIC_START_WAIT_MS    1

typedef enum
{
	White,
	Black,
	Indeterminate ,
}SensorState;

typedef enum
{
	Out_Left_Sensor,
	Left_Sensor,
	Middle_Sensor,
	Right_Sensor,
	Out_Right_Sensor,
	
}XSensor;

enum Motor_Number
{
	L1_Motor,
	R1_Motor,
	L2_Motor,
	R2_Motor
};

enum Delay_Unit
{
	Hours, 
	Minutes, 
	Seconds, 
	Milliseconds,
	microseconds
};

enum LCD_Commands
{
	Clear,
	Backlight_On,
	Backlight_Off,
	Display_On,
	Display_Off,
	Find_Address
};

enum Ultrasonics
{
	Less_than,
	More_than,
	Between,
	Stadiometry 
};

enum Device_Of
{
	ir,
	cds,
	analog_read,
	ultr	
};

typedef struct
{
	float Accel_X;  // acceleration range:-4.00~4.00
	float Accel_Y;
	float Accel_Z;
	
	float Gyro_X;   //  angular velocity range:-500.00~500.00
	float Gyro_Y;
	float Gyro_Z;
	
	float  Angle_X;  //rang:-90.00~90.00
	float  Angle_Y;  //rang:-90.00~90.00
	float  Angle_Z;  //rang:-90.00~90.00
	
	
}Gyro_Data;

extern Gyro_Data     gyro_Data;

 typedef enum
 {
	 model2,
	 model1
 }Robotmotor_model;
 
 typedef enum
 {
	 ID1=0X01,
	 ID2,
	 ID3,
	 ID4,
	 ID5,
	 ID6,
	 ID7,
	 ID8,
	 ID9,
	 ID10,
	 ID11,
	 ID12,
	 ID13,
	 ID14,
	 ID15,
	 ID16,
	 ID17,
	 ID18
 }Robotmotor_ID;

typedef enum
{
	Red_,
	Green_,
	Blue_,
	Cyan_,
	Magenta_,
	Yellow_,
	unknown_
}Color;

enum color{
  RED = 1,
  YELLOW,
  GREEN,
  CYAN,
  BLUE,
  ORANGE,
  PURPLE
};

void MCU_Initialization(void);
void Set_Line_Board(uint8_t i);
extern char            Gyro_GetData_Enable;
extern uint8_t    LineIIC2USART;
//** Outputs
void     Digital_Write(uint8_t OUTn,_Bool state);	// OUTn = OUT1 ~ OUT5; state = ON(high)/OFF(low).
void     MRT_LED(uint8_t OUTn,_Bool state);			// OUTn = OUT1 ~ OUT5; state = ON(high)/OFF(low). (LED bentrok nama Arduino)
void     Buzzer(_Bool state);						// state = ON(high)/OFF(low)
void     Buzzer_Tone(uint8_t OUTPUT_PIN,uint16_t Duration,uint16_t frequency,uint16_t Duty_cycle) ; // Duration(ms) 0~500 ; frequency(Hz) 400~4000; Duty_cycle 0~100, The best value is 10 
void     DC_Motor(uint8_t MotorNumber,int8_t Speed);	// MotorNumber = L_F_Motor/R_F_Motor/L_B_Motor/R_F_Motor,  Speed =0(Stop) or 1-10 /(-1)-(-10);
void     Servo_Motor(uint8_t OUTn,int16_t Angle);		// OUTn = OUT1 ~ OUT5; Angle = 0 ~ 180;
void     LCD_Command(uint8_t Commands);					// Commands = Clear/Backlight_On/Backlight_Off/Display_On/Display_Off/Find_Address;
void     LCD_display_string(unsigned char x,_Bool y,char *s);					// X =0~15; Y= Line_1/Line_2;
void     LCD_Display_Value_Of(uint8_t Device,_Bool LCD_Line,uint8_t Inputn);	// Device = ir/cds/ultr(Ultrasonic)/analog_read ,LCD_Line = Line_1/Line_2, Inputn = IN1/IN2/IN3/IN4/IN5/None.
void     RGB_LED(uint8 OUT,uint8 red_value,uint8 green_value,uint8 blue_value);//value :    maximum 255 , minimum 0   
void     OLED_CLS(void);//Clear_Oled
void     OLED_ShowString(uint8_t Line,char ch[],uint8_t TextSize );//display string value: line=Line1~8,
void     OLED_ShowCN(unsigned char x, unsigned char y, unsigned char N);//Display Chinese characters
//void     OLED_DrawBMP(unsigned char x0,unsigned char y0,unsigned char x1,unsigned char y1,unsigned char BMP[]);//display graphics

//** Inputs
Gyro_Data  MPU6050_GET_Data(void);
_Bool      Analog_Read(uint8_t Inputn,_Bool state,uint16_t value);	// Inputn = IN1/IN2/IN3/IN4/IN5 ,state = Sensed/None , value = 0~1023.
_Bool      Digital_Read(uint8_t Inputn,_Bool state);					// Inputn = IN1/IN2/IN3/IN4/IN5 , state = High/Low.
_Bool      Touch(uint8_t Inputn,_Bool state);						// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Pressed/Released.
_Bool      Mic(uint8_t Inputn,_Bool state);							// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Sensed/None.
_Bool      IR(uint8_t Inputn,_Bool state,uint16_t value);			// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Sensed/None , value = 0~1023.    Reture: 0/1;
_Bool      Cds(uint8_t Inputn,_Bool state,uint16_t value);			// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Light/Dark , value = 0~1023.    Reture: 0/1;
_Bool      Remocon(uint8_t value);				// value = remote_key_value ;  Reture: 0/1;
_Bool      Key_On_Board(_Bool state);			// state = Pressed/Released.
uint16_t   Ultrasonic(uint16_t value_M,uint8_t state,uint16_t value_L);	// state = More_than/Less_than/Between/Stadiometry , value_M/value_L = 2~450(cm).
void       Do_Until(_Bool state_of_Out_Left, _Bool state_of_Left, _Bool state_of_Middle, _Bool state_of_Right, _Bool state_of_Out_Right);

void       Delay(uint8_t Unit,uint16_t Number);	// ( Unit = Hours , Number = 0~100)/( Unit = Hours , Number = 0~100)/( Unit = Minutes , Number = 0~100)/( Unit = Milliseconds , Number = 0~1000).
void       White_Balance(void);
uint8      Color_Sensor(Color color_data);
int        Color_Sensor2(int vcolor);
void       Robotmotor(Robotmotor_ID ID,uint8_t SETID,Robotmotor_model mode,uint16_t TARGET_POSITION,uint16_t SPEED,uint8_t LSM_RED, uint8_t LSM_GREEN, uint8_t LSM_BLUE);
void       Set_Local_Remocon(uint16_t id);       //set IR_Remocon id id = 1~8.


/* Prolongation */
uint16_t Analog_Read_basis(uint8_t Inputn);		// Inputn = IN1/IN2/IN3/IN4/IN5.    Reture: ADC_value(10bit)(0-~1023);
void     LCD_write_command(unsigned char command);  // Command's details please read the LCD datasheet for reference.
void     miniprintf(char *fmt, ...);	// %d %x Only.
void     LED_on_Board(uint8_t Times,uint16_t Ring_time,uint16_t Stop_time);
void     Buzzer_on_Board(uint8_t Times,uint16_t Ring_time,uint16_t Stop_time);
void     LCD_display_value(unsigned char x,_Bool y,unsigned int value);			// X =0~15; Y= Line_1/Line_2,value= 0~9999;
uint16_t Distance_compute(void);
_Bool    Line_Sensor_JudgeState(SensorState OutLeftState,SensorState LeftState,SensorState MiddleState,SensorState RightState,SensorState OutRightState);
uint8_t  Line_Sensor_GetValue();
void     Line_Sensor_Turn(int L_F_Motor_Speed,int R_F_Motor_Speed,XSensor xSensor,int counter,int delay,_Bool Stop_above_the_black_line,int L_F_Motor_Speed_R,int R_F_Motor_Speed_R);
void     Line_Sensor_Turn_4Motor(int L_Motor_Speed,int R_Motor_Speed,XSensor xSensor,int counter,int delay,_Bool Stop_above_the_black_line,int L_Motor_Speed_R,int R_Motor_Speed_R);

void     Color_Sensor_Init(void);

/* Konstanta pendukung untuk gomain.h (index.js) */
#ifndef TRUE
#define TRUE 1
#endif
#ifndef FALSE
#define FALSE 0
#endif
#define SENSE 1
#define NONE  2

#define LEFT_MOTOR_1   1
#define RIGHT_MOTOR_1  2
#define LEFT_MOTOR_2   3
#define RIGHT_MOTOR_2  4

#define FORWARD_DIRECTION  4
#define BACKWARD_DIRECTION 5
#define STOP_DIRECTION     6

#define NOTE_DO  523
#define NOTE_RE  587
#define NOTE_MI  659
#define NOTE_SOL 784
#define NOTE_LA  880
#define NOTE_LOW 250
#define KONTRAS_MINIMAL 300
#define IR_THRESHOLD    750

#endif	// _MRT_H_
`;

export const MRT_X_RUNTIME = `
int threshold_sensor[5] = {750, 750, 750, 750, 750};
int status_sensor_bermasalah = 0;
int status_kalibrasi_aktif = 0;

volatile uint8_t maze_m_speed[4] = {0, 0, 0, 0};
volatile int maze_left_speed = 0;
volatile int maze_right_speed = 0;

/*
 * Timer2 (mode CTC) memberi tick 50 us: 16 MHz / 8 prescaler, OCR2 = 99.
 * Satu ISR melayani PWM motor DC dan PWM servo.
 */
#define MRT_TIMER2_OCR        99
#define SERVO_PERIOD_TICKS    400   /* 20 ms */
#define SERVO_MIN_TICKS       10    /* 0,5 ms = 0 derajat */
#define SERVO_SPAN_TICKS      40    /* +2 ms  = 180 derajat */

/* Servo OUT1..OUT5 ada di PB0, PB1, PB2, PD3, PD4. Mask bit i = servo OUT(i+1) aktif. */
volatile uint8_t maze_servo_ticks[5] = {0, 0, 0, 0, 0};
volatile uint8_t maze_servo_mask = 0;

/* Set / clear satu bit port. Fungsi inline (bukan macro) agar aman dari pemformat kode. */
static inline void servo_drive(volatile uint8_t *port, uint8_t bit, bool high) {
    if (high) *port |= bit; else *port &= ~bit;
}

ISR(TIMER2_COMP_vect) {
    static uint8_t motor_cnt = 0;
    static uint16_t servo_cnt = 0;

    /* PWM motor DC (L1, R1, L2, R2). */
    if (motor_cnt < maze_m_speed[0]) PORTC |= 0x40; else PORTC &= ~0x40;
    if (motor_cnt < maze_m_speed[1]) PORTC |= 0x10; else PORTC &= ~0x10;
    if (motor_cnt < maze_m_speed[2]) PORTD |= 0x40; else PORTD &= ~0x40;
    if (motor_cnt < maze_m_speed[3]) PORTB |= 0x10; else PORTB &= ~0x10;
    motor_cnt++;

    /* PWM servo, hanya jalan bila ada servo aktif. */
    uint8_t mask = maze_servo_mask;
    if (mask) {
        /* Pin servo tinggi selama hitungan periode < lebar pulsa. */
        if (mask & 0x01) servo_drive(&PORTB, 0x01, servo_cnt < maze_servo_ticks[0]);
        if (mask & 0x02) servo_drive(&PORTB, 0x02, servo_cnt < maze_servo_ticks[1]);
        if (mask & 0x04) servo_drive(&PORTB, 0x04, servo_cnt < maze_servo_ticks[2]);
        if (mask & 0x08) servo_drive(&PORTD, 0x08, servo_cnt < maze_servo_ticks[3]);
        if (mask & 0x10) servo_drive(&PORTD, 0x10, servo_cnt < maze_servo_ticks[4]);
        if (++servo_cnt >= SERVO_PERIOD_TICKS) servo_cnt = 0;
    }
}

/* Aktifkan Timer2 sekali saja; aman dipanggil berulang. */
void maze_timer2_start(void) {
    static uint8_t started = 0;
    if (started) return;
    started = 1;
    TCCR2 = (1 << WGM21) | (1 << CS21);
    OCR2 = MRT_TIMER2_OCR;
    TCNT2 = 0;
    TIMSK |= (1 << OCIE2);
    sei();
}

void maze_mrt_motor_init(void) {
    DDRC = 0xFF;
    DDRD |= 0x48;
    DDRB |= 0x10;
    PORTC |= 0x07;
    maze_timer2_start();
}

int mrt_in_pin(uint8_t Inputn) {
    if (Inputn >= 1 && Inputn <= 5) return 23 + Inputn; // IN1..IN5 -> pin 24..28
    return Inputn;
}

/*
 * Port output -> nomor pin Arduino (core MightyCore standard).
 * Dibaca dari libMRT_X_V3.0.a: OUT1..OUT3 = PB0..PB2, OUT4 = PD3, OUT5 = PD4,
 * buzzer on-board = PC3. Mengembalikan -1 untuk port yang tidak dikenal.
 */
int mrt_out_pin(uint8_t OUTn) {
    if (OUTn == OUT1) return 0;
    if (OUTn == OUT2) return 1;
    if (OUTn == OUT3) return 2;
    if (OUTn == OUT4) return 11;
    if (OUTn == OUT5) return 12;
    if (OUTn == ON_BOARD) return 19;
    return -1;
}

/* Buzzer on-board aktif LOW (ON = pin LOW); port OUT lain aktif HIGH. */
void Digital_Write(uint8_t OUTn, _Bool state) {
    int pin = mrt_out_pin(OUTn);
    if (pin < 0) return;
    pinMode(pin, OUTPUT);
    bool aktif_low = (OUTn == ON_BOARD);
    ::digitalWrite(pin, (state != aktif_low) ? HIGH : LOW);
}

void MRT_LED(uint8_t OUTn, _Bool state) {
    Digital_Write(OUTn, state);
}

void Buzzer(_Bool state) {
    Digital_Write(ON_BOARD, state);
}

void Delay(uint8_t Unit, uint16_t Number) {
    if (Unit == microseconds) {
        delayMicroseconds(Number);
    } else if (Unit == Seconds) {
        ::delay((unsigned long)Number * (unsigned long)1000);
    } else if (Unit == Minutes) {
        ::delay((unsigned long)Number * (unsigned long)60000);
    } else if (Unit == Hours) {
        ::delay((unsigned long)Number * (unsigned long)3600000);
    } else {
        ::delay(Number);
    }
}

void Buzzer_Tone(uint8_t OUTPUT_PIN, uint16_t Duration, uint16_t frequency, uint16_t Duty_cycle) {
    (void)Duty_cycle;
    if (mrt_out_pin(OUTPUT_PIN) < 0) return;
    if (frequency == 0 || Duration == 0) {
        Digital_Write(OUTPUT_PIN, 0);
        return;
    }
    /* Gelombang kotak: tiap setengah periode pin dibalik. */
    uint32_t setengah = (uint32_t)500000 / frequency;
    uint32_t putaran = ((uint32_t)Duration * (uint32_t)1000) / (setengah * (uint32_t)2);
    for (uint32_t i = 0; i < putaran; i++) {
        Digital_Write(OUTPUT_PIN, 1);
        delayMicroseconds(setengah);
        Digital_Write(OUTPUT_PIN, 0);
        delayMicroseconds(setengah);
    }
    Digital_Write(OUTPUT_PIN, 0);
}

void DC_Motor(uint8_t MotorNumber, int8_t Speed) {
    static uint8_t siap = 0;
    if (!siap) {
        maze_mrt_motor_init();
        siap = 1;
    }
    uint8_t mundur = Speed < 0;
    int s = Speed < 0 ? -Speed : Speed;
    if (s > 20) s = 20;
    uint8_t pwm = (uint8_t)(s * 12);
    if (MotorNumber == R1_Motor) {
        if (mundur) PORTC &= ~0x20; else PORTC |= 0x20;
        maze_m_speed[1] = pwm;
    } else if (MotorNumber == L1_Motor) {
        if (mundur) PORTC &= ~0x80; else PORTC |= 0x80;
        maze_m_speed[0] = pwm;
    } else if (MotorNumber == L2_Motor) {
        if (mundur) PORTD &= ~0x08; else PORTD |= 0x08;
        maze_m_speed[2] = pwm;
    } else if (MotorNumber == R2_Motor) {
        if (mundur) PORTC &= ~0x08; else PORTC |= 0x08;
        maze_m_speed[3] = pwm;
    }
}

uint16_t Analog_Read_basis(uint8_t Inputn) {
    return (uint16_t)analogRead(mrt_in_pin(Inputn));
}

_Bool Analog_Read(uint8_t Inputn, _Bool state, uint16_t value) {
    uint16_t mentah = Analog_Read_basis(Inputn);
    if (state == Sensed) return mentah >= value ? 1 : 0;
    return mentah < value ? 1 : 0;
}

_Bool IR(uint8_t Inputn, _Bool state, uint16_t value) {
    return Analog_Read(Inputn, state, value);
}

/* Servo OUT1..OUT5, sudut 0..180 derajat. Pulsa dikirim terus oleh ISR Timer2. */
void Servo_Motor(uint8_t OUTn, int16_t Angle) {
    if (OUTn < OUT1 || OUTn > OUT5) return;
    if (Angle < 0) Angle = 0;
    if (Angle > 180) Angle = 180;
    uint8_t idx = OUTn - 1;
    pinMode(mrt_out_pin(OUTn), OUTPUT);
    /* Lebar pulsa: 0 derajat = SERVO_MIN_TICKS, 180 derajat = MIN + SPAN (dibulatkan). */
    maze_servo_ticks[idx] = (uint8_t)(SERVO_MIN_TICKS + ((int32_t)Angle * SERVO_SPAN_TICKS + 90) / 180);
    maze_servo_mask |= (uint8_t)(1 << idx);
    maze_timer2_start();
}

void Delay_ms(uint16_t milidetik) {
    if (milidetik > 1000) milidetik = 1000;
    Delay(Milliseconds, milidetik);
}

void Bunyi_Tone(uint16_t frekuensi, uint16_t durasi_ms) {
    Buzzer_Tone(ON_BOARD, durasi_ms, frekuensi, 10);
    Delay_ms(durasi_ms + 20);
}

void Gerak_Robot(int speed_kiri, int speed_kanan) {
    /* Kecepatan MRT dc_motor biasanya 0..10 (gomain ~8). */
    if (speed_kiri > 10) speed_kiri = 10;
    if (speed_kiri < -10) speed_kiri = -10;
    if (speed_kanan > 10) speed_kanan = 10;
    if (speed_kanan < -10) speed_kanan = -10;
    maze_left_speed = speed_kiri;
    maze_right_speed = speed_kanan;
    /*
     * Polaritas MRT3: perintah + (maju di block) sebelumnya keluar mundur.
     * Invert kedua sisi (kiri negasi, kanan tidak) agar + = maju.
     */
    DC_Motor(L1_Motor, -speed_kiri);
    DC_Motor(L2_Motor, -speed_kiri);
    DC_Motor(R1_Motor, speed_kanan);
    DC_Motor(R2_Motor, speed_kanan);
}

/**
 * functions_codes.h:
 *   unsigned char ir(InputPinNumber 1..5, SignalThreshold, State SENSE/NONE);
 * Pin logika IN1..IN5. gomain: ir(..., SENSE) == FALSE → hitam.
 * Nama fungsi mrt_ir — macro ir(...) di bawah (hindari bentrok enum Device_Of::ir).
 */
unsigned char mrt_ir(unsigned char InputPinNumber, unsigned int SignalThreshold, unsigned char State) {
    uint8_t ch = (InputPinNumber >= 1 && InputPinNumber <= 5) ? InputPinNumber : 1;
    uint16_t thr = status_kalibrasi_aktif ? (uint16_t)threshold_sensor[ch - 1] : (uint16_t)SignalThreshold;
    /* Garis hitam MRT3 → ADC rendah; FBL/gomain: SENSE == FALSE → hitam */
    uint16_t mentah = Analog_Read_basis(ch);
    _Bool hitam = (mentah < thr) ? 1 : 0;
    if (State == SENSE) {
        return hitam ? FALSE : TRUE;
    }
    return hitam ? TRUE : FALSE;
}

/**
 * functions_codes.h:
 *   void dc_motor(MotorTag, MovingDirection, Speed);
 */
void dc_motor(unsigned char MotorTag, unsigned char MovingDirection, char Speed) {
    int mag = Speed < 0 ? -Speed : Speed;
    int signedSpeed = 0;
    if (MovingDirection == STOP_DIRECTION || mag == 0) {
        signedSpeed = 0;
    } else if (MovingDirection == FORWARD_DIRECTION) {
        signedSpeed = mag;
    } else if (MovingDirection == BACKWARD_DIRECTION) {
        signedSpeed = -mag;
    }
    if (MotorTag == LEFT_MOTOR_1 || MotorTag == LEFT_MOTOR_2) {
        Gerak_Robot(signedSpeed, maze_right_speed);
    } else if (MotorTag == RIGHT_MOTOR_1 || MotorTag == RIGHT_MOTOR_2) {
        Gerak_Robot(maze_left_speed, signedSpeed);
    }
}

/**
 * functions_codes.h:
 *   void delay(Hour, Minute, Seconds, miliSeconds);
 */
void delay(unsigned char Hour, unsigned char Minute, unsigned char Seconds, unsigned int miliSeconds) {
    unsigned long total =
        ((unsigned long)Hour * (unsigned long)3600 +
         (unsigned long)Minute * (unsigned long)60 +
         (unsigned long)Seconds) * (unsigned long)1000 +
        (unsigned long)miliSeconds;
    ::delay(total);
}

void mrt_tone(int outPin, float frequency, int duration) {
    (void)outPin;
    Bunyi_Tone((uint16_t)frequency, (uint16_t)duration);
}

void run_servo(int outPin, int angle) {
    Servo_Motor((uint8_t)outPin, (int16_t)angle);
}

void MCU_Initialization(void) {
    maze_mrt_motor_init();
    Digital_Write(ON_BOARD, 0);
    for (uint8_t i = IN1; i <= IN5; i++) {
        pinMode(mrt_in_pin(i), INPUT);
    }
    Gerak_Robot(0, 0);
}

/* Alias functions_codes.h */
void mcu_initialization(void) {
    MCU_Initialization();
}

void Jalankan_Kalibrasi_Dan_Cek_Sensor(void) {
    int putih[5] = {0, 0, 0, 0, 0};
    int hitam_raw[5] = {0, 0, 0, 0, 0};
    int status_semua_sensor_oke = 1;
    Bunyi_Tone(NOTE_DO, 400);
    Delay_ms(1000);
    Delay_ms(1000);
    Delay_ms(1000);
    for (int i = 0; i < 5; i++) {
        putih[i] = Analog_Read_basis(IN1 + i);
    }
    Bunyi_Tone(NOTE_RE, 150);
    Bunyi_Tone(NOTE_RE, 150);
    Delay_ms(1000);
    Delay_ms(1000);
    Delay_ms(1000);
    for (int i = 0; i < 5; i++) {
        hitam_raw[i] = Analog_Read_basis(IN1 + i);
        int selisih_kontras = hitam_raw[i] - putih[i];
        if (selisih_kontras < KONTRAS_MINIMAL) status_semua_sensor_oke = 0;
        threshold_sensor[i] = (putih[i] + hitam_raw[i]) / 2;
        if (threshold_sensor[i] < 100) threshold_sensor[i] = IR_THRESHOLD;
    }
    status_kalibrasi_aktif = 1;
    status_sensor_bermasalah = status_semua_sensor_oke == 1 ? 0 : 1;
    if (status_sensor_bermasalah == 0) {
        Bunyi_Tone(NOTE_MI, 150);
        Bunyi_Tone(NOTE_SOL, 500);
    } else {
        Bunyi_Tone(NOTE_LOW, 400);
        Bunyi_Tone(NOTE_LOW, 400);
    }
}

void Tunggu_Start(void) {
    Gerak_Robot(0, 0);
    Bunyi_Tone(NOTE_DO, 150);
    Bunyi_Tone(NOTE_MI, 150);
    while (1) {
        if (mrt_ir(IN3, IR_THRESHOLD, SENSE) == FALSE) {
            Bunyi_Tone(NOTE_SOL, 100);
            Bunyi_Tone(NOTE_LA, 100);
            Bunyi_Tone(880 * 2, 300);
            break;
        }
        Delay_ms(20);
    }
}

void Aksi_Finish(void) {
    Gerak_Robot(0, 0);
    Bunyi_Tone(NOTE_DO, 150);
    Bunyi_Tone(NOTE_MI, 150);
    Bunyi_Tone(NOTE_SOL, 150);
    Bunyi_Tone(NOTE_LA, 150);
    Bunyi_Tone(NOTE_SOL, 400);
    while (1) {
        Gerak_Robot(0, 0);
        Delay_ms(1000);
    }
}

void maju(int speedKiri, int speedKanan, int pause);
void mundur(int speedKiri, int speedKanan, int pause);
void kanan(int speedMotorKiri, int speedMotorKanan, int pause);
void kiri(int speedMotorKiri, int speedMotorKanan, int pause);
void stop(int time);

#define ir(n, t, s) mrt_ir((n), (t), (s))
#define digitalWrite(p, s) Digital_Write(p, s)
#define tone(p, f, d) mrt_tone(p, f, d)
`;
