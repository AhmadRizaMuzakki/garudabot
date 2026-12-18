/*
 * @Author: your name
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2021-03-14 17:45:05
 * @LastEditors: Please set LastEditors
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friendsc:\Program Files (x86)\Arduino\libraries\MRT_Friends\MRT_Friends_IRsensor.h
 */
#ifndef _MRT_FRIENDS_TOUCH_H_
#define _MRT_FRIENDS_TOUCH_H_

#include "MRT_Friends.h"

#define KEYDOWM 1
#define KEYUP	0
#define KEYCLICK 1

int getTouch(int Inputp);
int getTouchClick(int Inputp);

#endif



