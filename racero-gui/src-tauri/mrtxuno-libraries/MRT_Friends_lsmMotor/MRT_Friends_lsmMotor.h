/*
 * @Author: guo qiao
 * @Date: 2021-06-21 09:06:00
 * @LastEditors: 郭巧
 * @LastEditTime: 2021-07-02 09:32:30
 * @Description: file content
 */
#ifndef _MRT_FRIENDS_lsmMotor_H_
#define _MRT_FRIENDS_lsmMotor_H_
#include "MRT_Friends.h"
#include <Arduino.h>
#include <stdint.h>
#define     TIME_ROBOTMOTOR_SET_MS  1000
#define     TIME_ROBOTMOTOR_CMD_US  500  
#define     CW                      0X02
#define     CCW                     0X01
#define     repeat                  30
void lsmCommand(  int moduleID,int instruction, int parameter1,  
                   int parameter2,int parameter3 );
void ledControl(int moduleID, int red, int green, int blue);
void setID(int moduleID);
void wheelMode(int moduleID, unsigned int cw, unsigned int speed);
void moveTposition(int moduleID, unsigned int tPosition, unsigned int speed);
void UART_Send_Byte(unsigned char mydata);
void activeStop(int moduleID);
void  passiveStop(int moduleID);
void setPID(int moduleID, uint16_t P, uint16_t I, uint16_t D);
void getPID(int moduleID, uint16_t *P, uint16_t *I, uint16_t *D);
int lsmReceiveData(byte *p1, byte *p2, byte *p3);
#endif
