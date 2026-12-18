/*
 * @Author: your name
 * @Date: 2021-03-05 23:22:34
 * @LastEditTime: 2021-03-07 20:08:10
 * @LastEditors: Please set LastEditors
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friendsc:\Program Files (x86)\Arduino\libraries\MRT_Friends\MRT_Friends_Mic.h
 */

#ifndef _MRT_FRIENDS_POTENTIOMETER_H_
#define _MRT_FRIENDS_POTENTIOMETER_H_

#include "MRT_Friends.h"

/**
 * @description: 判断Mic传感器是否感应
 * @param {int} Inputp(有以下值:IN1,IN2,IN3,IN4)
 * @return {*}  0不感应，1感应
 */
int getPotentiometer(int Inputp);

#endif // MRT_MIC_H_
