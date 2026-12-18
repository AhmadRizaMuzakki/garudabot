/*
 * @Author: your name
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2021-12-01 11:20:11
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_ReadWritec:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_ReadWrite.h
 */
#ifndef _MRT_FRIENDS_READ_H_
#define _MRT_FRIENDS_READ_H_

#include "MRT_Friends.h"


int MRT_Friends_DigitalRead(int Inputp);
int MRT_Friends_AnalogRead(int Inputp);
int MRT_Friends_AnalogRead_threshold(int Inputp, int state, int threshold);
void MRT_Friends_DigitalWrite(int Inputp, int state);

void Send_port_id(uint8_t pin, uint8_t data);
void Voice(uint8_t pin, uint8_t number);

#endif



