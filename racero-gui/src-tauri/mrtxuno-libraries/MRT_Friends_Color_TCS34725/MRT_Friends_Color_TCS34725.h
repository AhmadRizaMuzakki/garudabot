/*
 * @Author: guo qiao
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2021-06-25 15:02:06
 * @LastEditors: 郭巧
 * @Description: 
 * @FilePath: \tcs34725_Test2c:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_Color_TCS34725.h
 */
#ifndef _MRT_FRIENDS_COLOR_TCS34725_H
#define _MRT_FRIENDS_COLOR_TCS34725_H

#include "MRT_Friends.h"
#include "Adafruit_TCS34725.h"
#include "ColorConverterLib.h"

void color_sensor_begin();
byte get_color_sensor_data();

#endif


