/*
 * @Author: 郭巧
 * @Date: 2021-05-24 14:57:56
 * @LastEditors: 郭巧
 * @LastEditTime: 2022-12-13 11:34:56
 * @Description: file content
 * @FilePath: \MRT_Friends_Trace_main_pidc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_LineTracking\MRT_Friends_LineTracking.h
 */
#ifndef _MRT_FRIENDS_LINETRACKING_H__
#define _MRT_FRIENDS_LINETRACKING_H__
#include <Wire.h>
#include <arduino.h>
#include "MRT_Friends.h"
#include "MRT_Friends_Motor.h"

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

typedef struct PID_NUM{
  double KP;
  double KI;
  double KD;
}PID_num;

extern unsigned int LineSensorState ;
extern unsigned char flag ;

byte get_line_ir(int index);
void Init_track(void);//寻线初始化 IIC 初始化
void receiveEvent(int howMany);//IIC接收函数
void line_start(void);
void startend(int staus);
void _delay_ms1(int ms);
void _delay_us1(int ms);
bool Line_Sensor_JudgeState(int OutLeftState,int LeftState,int MiddleState,int RightState,int OutRightState);
int  Line_Sensor_GetValue();//获取寻线值
int Remocon_GetValue(void);//获取遥控器值
void Line_Sensor_Turn(int L_F_Motor_Speed,int R_F_Motor_Speed,int xSensor,int counter,int delay_time);
void Line_Sensor_Turn_two(int L_F_Motor_Speed,int R_F_Motor_Speed,int xSensor,int ySensor,int delay_time);
void line_track_mode(int lspeed1,int rspeed1,int lspeed2,int rspeed2,int lspeed3,int rspeed3,int lspeed4,int rspeed4,int lspeed5,int rspeed5);
void line_track_4mode(int lspeed1,int rspeed1,int lspeed2,int rspeed2,int lspeed3,int rspeed3,int lspeed4,int rspeed4,int lspeed5,int rspeed5);
void Line_Sensor_Turn_4Motor(int L_Motor_Speed,int R_Motor_Speed,int xSensor,int counter,int delay_time);
void Line_Sensor_Turn_four(int L_F_Motor_Speed,int R_F_Motor_Speed,int xSensor,int ySensor,int delay_time);
void Line_Sensor_Turn4(int L_F_Motor_Speed,int R_F_Motor_Speed,int xSensor,int counter,int delay_time);

void send_iic(int iic_slave_address, const byte *buffer, int size);
byte read_iic(int iic_slave_address, byte *buffer, int size);
byte detect_line_track_connection(int calibrate_model);
void MRT_Friends_line_track_pid(void);
void MRT_Friends_PID_init(void);
void MRT_Friends_set_PID_param(double Kp, double Ki, double Kd);
void MRT_Friends_set_PID_Motor_speed(int _basis_speed, int _max_speed);
void setDcMotor_PID(float lane_point);
char get_lane(void);
#endif