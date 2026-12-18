/*
 * @Author: your name
 * @Date: 2021-02-24 11:26:13
 * @LastEditTime: 2021-02-24 16:07:39
 * @LastEditors: Please set LastEditors
 * @Description: In User Settings Edit
 * @FilePath: \MRT_6g:\Program Files (x86)\Arduino\libraries\Mrt6_20210224\MRT6_Soil_Temperature.h
 */
#ifndef _MRT_FRIENDS_SOIL_TEMPERATURE_H_
#define _MRT_FRIENDS_SOIL_TEMPERATURE_H_

#include "MRT_Friends.h"
#include<OneWire.h>
#include<DallasTemperature.h>



//void SoilTemperature_init(void);
int getSoilTemperature(int Inputp);


#endif
