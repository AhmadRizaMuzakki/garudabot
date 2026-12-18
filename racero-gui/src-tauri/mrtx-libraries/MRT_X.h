/*
 * COMMON.c
 * 澶栭儴璋冪敤瀹忓畾涔?鍜屽皝瑁呭ソ鐨凙PI鍑芥暟,PC杞欢璋冪敤
 * Created: 2018/3/28 17:45:07
 *  Author: Administrator
 */ 
#ifndef _MRT_H_
#define _MRT_H_

#include "Basis.h"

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

// 绗簩娆鹃鑹蹭紶鎰熷櫒鐢ㄥ埌鐨勬灇涓?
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
void     LED(uint8_t OUTn,_Bool state);				// OUTn = OUT1 ~ OUT5; state = ON(high)/OFF(low).
void     Buzzer(_Bool state);						// state = ON(high)/OFF(low)
void     Buzzer_Tone(uint8_t OUTPUT_PIN,uint16_t Duration,uint16_t frequency,uint16_t Duty_cycle) ; // Duration(ms) 0~500 ; frequency(Hz) 400~4000; Duty_cycle 0~100, The best value is 10 
void     DC_Motor(uint8_t MotorNumber,int8_t Speed);	// MotorNumber = L_F_Motor/R_F_Motor/L_B_Motor/R_F_Motor,  Speed =0(Stop) or 1-10 /(-1)-(-10);
void     Servo_Motor(uint8_t OUTn,int8_t Angle);		// OUTn = 1 ~ 6; Angle = 0 ~ 180 (step: 7.2锟斤拷);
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

void       Delay(uint8_t Unit,uint16_t Number);	// ( Unit = Hours , Number = 0~100)/( Unit = Minutes , Number = 0~100)/( Unit = Seconds , Number = 0~100)/( Unit = Milliseconds , Number = 0~1000).
void       White_Balance(void);
uint8      Color_Sensor(Color color_data);
int        Color_Sensor2(int vcolor);
void       Robotmotor(Robotmotor_ID ID,uint8_t SETID,Robotmotor_model mode,uint16_t TARGET_POSITION,uint16_t SPEED,uint8_t LSM_RED, uint8_t LSM_GREEN, uint8_t LSM_BLUE);//锟斤拷ID=0~4,SPEED=1~100锟斤拷TARGET_POSITION=(-500锟斤拷500),COLOR=0~255锟斤拷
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


#endif	// _MRT_H_



//----------------------------------------<<<	Advanced Mode	 >>>-----------------------------------------// 
//																											//
//		********	Example And Discraption For All The User-available Function		********				//
//																											//
//----------------------------------------------------------------------------------------------------------// 
/*

void MCU_Initialization(void);

// Outputs **
void Digital_Write(uint8_t OUTn,_Bool state);	// OUTn = OUT1 ~ OUT5; state = ON(high)/OFF(low).
void LED(uint8_t OUTn,_Bool state);				// OUTn = OUT1 ~ OUT5; state = ON(high)/OFF(low).
void Buzzer(_Bool state);						// state = ON(high)/OFF(low).
void DC_Motor(uint8_t MotorNumber,int8_t Speed);	// MotorNumber = L_F_Motor/R_F_Motor/L_B_Motor/R_F_Motor,  Speed =0(Stop) or 1-10 /(-1)-(-10);
void Servo_Motor(uint8_t OUTn,uint8_t Angle);		// OUTn = 1 ~ 6; Angle = 0 ~ 180 (step: 7.2锟斤拷);
void LCD_Command(uint8_t Commands);					// Commands = Clear/Backlight_On/Backlight_Off/Display_On/Display_Off/Find_Address;
void LCD_display_string(unsigned char x,_Bool y,char *s);					// X =0~15; Y= Line_1/Line_2;
void LCD_Display_Value_Of(uint8_t Device,_Bool LCD_Line,uint8_t Inputn);	// Device = ir/cds/ultr(Ultrasonic)/analog_read ,LCD_Line = Line_1/Line_2, Inputn = IN1/IN2/IN3/IN4/IN5/None.
void LCD_display_value(unsigned char x,_Bool y,unsigned int value);			// X =0~15; Y= Line_1/Line_2,value= 0~9999;

// Inputs **
_Bool Analog_Read(uint8_t Inputn,_Bool state,uint16_t value);	// Inputn = IN1/IN2/IN3/IN4/IN5 ,state = Sensed/None , value = 0~1023.
_Bool Digital_Read(uint8_t Inputn,_Bool state);					// Inputn = IN1/IN2/IN3/IN4/IN5 , state = High/Low.
_Bool Touch(uint8_t Inputn,_Bool state);						// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Pressed/Released.
_Bool Mic(uint8_t Inputn,_Bool state);							// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Sensed/None.
_Bool IR(uint8_t Inputn,_Bool state,uint16_t value);			// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Sensed/None , value = 0~1023.    Reture: 0/1;
_Bool Cds(uint8_t Inputn,_Bool state,uint16_t value);			// Inputn = IN1/IN2/IN3/IN4/IN5 , state = Light/Dark , value = 0~1023.    Reture: 0/1;
_Bool Remocon(uint8_t value);				// value = remote_key_value ;  Reture: 0/1;
_Bool Key_On_Board(_Bool state);			// state = Pressed/Released.
uint16_t Ultrasonic(uint16_t value_M,uint8_t state,uint16_t value_L);	// state = More_than/Less_than/Between/Stadiometry , value_M/value_L = 2~450(cm).

void Delay(uint8_t Unit,uint16_t Number);	// ( Unit = Hours , Number = 0~100)/( Unit = Hours , Number = 0~100)/( Unit = Minutes , Number = 0~100)/( Unit = Milliseconds , Number = 0~1000).

// Prolongation  **
uint16_t Analog_Read_basis(uint8_t Inputn);		// Inputn = IN1/IN2/IN3/IN4/IN5.    Reture: ADC_value(10bit)(0-~1023);
void LCD_write_command(unsigned char command);  // Command's details please read the LCD datasheet for reference.
void miniprintf(char *fmt, ...);	// %d %x Only.
void LED_on_Board(uint8_t Times,uint16_t Ring_time,uint16_t Stop_time);
void Buzzer_on_Board(uint8_t Times,uint16_t Ring_time,uint16_t Stop_time);

*/
