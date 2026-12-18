/*
 * @Author: 郭巧
 * @Date: 2021-06-25 15:32:17
 * @LastEditors: 郭巧
 * @LastEditTime: 2021-06-25 15:35:37
 * @Description: file content
 * @FilePath: \tcs34725_Test2c:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_RGB_Value.h
 */
#ifndef _MRT_FRIENDS_RGB_VALUE_H
#define _MRT_FRIENDS_RGB_VALUE_H

#include "MRT_Friends.h"
#include "Adafruit_NeoPixel.h"

void RGB_init(void);
//void setRGBValue(int Inputp,int red,int green,int blue);
void setRGBValue(int Inputp,int red,int green,int blue ,int onff);

#endif
