/*
 * @Author: your name
 * @Date: 2021-03-07 21:00:50
 * @LastEditTime: 2022-10-14 09:19:48
 * @LastEditors: DESKTOP-H5SE9D0
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friendsc:\Program Files (x86)\Arduino\libraries\MRT_Friends\MRT_Friends_Buzzer.h
 */
#ifndef _MRT_FRIENDS_BUZZER_H_
#define _MRT_FRIENDS_BUZZER_H_

#include "MRT_Friends.h"

void setBuzzer(int outputp,int state);
void setBuzzerTone(int outputp, uint16_t frequency, uint16_t duration);
void setBuzzerFreq(int outputp, uint16_t frequency, uint16_t duration);

#endif
