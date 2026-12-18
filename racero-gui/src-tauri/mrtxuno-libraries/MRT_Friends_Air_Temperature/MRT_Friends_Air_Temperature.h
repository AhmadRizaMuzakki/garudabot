/*
 * @Author: your name
 * @Date: 2021-02-23 17:17:13
 * @LastEditTime: 2021-07-07 10:20:30
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: 
 */
#ifndef _MRT_FRIENDS_AIR_TEMPERATURE_H
#define _MRT_FRIENDS_AIR_TEMPERATURE_H



//#include "basis.h"
#include<Wire.h>
#include <ClosedCube_SHT3XD.h>


//#define ADS 0x40
//#define MT_CMD 0xe3//主模式，请求温度


void SHT30T_init(void);

int getAirTemperature(void);

int getAirHumidity(void);

#endif
