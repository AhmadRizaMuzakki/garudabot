/*
 * @Author: your name
 * @Date: 2021-03-07 21:07:39
 * @LastEditTime: 2022-11-01 16:00:08
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Motorc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends\MRT_Friends_Motor.h
 */

#ifndef _MRT_FriendsMOTOR_H
#define _MRT_FriendsMOTOR_H

#include <Arduino.h>
#include "MRT_Friends.h"
// #include <MsTimer2.h>
#include <MD_PWM.h>

#define MOTOR_SPEED_MAX 255

extern volatile int motorR1Speed;
extern volatile int motorR2Speed;


/**
 * @description: DC Motor driven
 * @param {uint8_t} port  port number (1: ML1, 2: MR1, 3: ML2, 4: MR2)
 * @param {int} direction 0:正转，1反转
 * @param {int} speed (0 ~ 255)
 * @return {*}
 */
void setDcMotor(uint8_t port, int direction, int speed);


void move(int direction, int speed);
void DC_Motor(byte port,int speed);
void DC_Double_Motor(byte port1,int speed1,byte port2,int speed2);
void DC_Double_Motor_time(byte port1,int speed1,byte port2,int speed2,int time);
void DC_leftright_Motor(int speed1,int speed2);
void DC_leftright_Motor_time(int speed1,int speed2,int time);
void analogWrite_timer2(int timer2_pin,int timer2_speed);
void setPump(int port,int state);
void motorPWM(void);
void motorTimer2Init(void);
void motorR1SpeedSet(byte speed);
void motorR2SpeedSet(byte speed);
#endif // MRT_MOTOR_H
