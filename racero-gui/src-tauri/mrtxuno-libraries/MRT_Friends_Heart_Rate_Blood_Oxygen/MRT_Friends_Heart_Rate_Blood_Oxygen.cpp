/*
 * @Author: your name
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2021-12-01 11:12:52
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_ReadWritec:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_ReadWrite.cpp
 */
#include "MRT_Friends_Heart_Rate_Blood_Oxygen.h"

byte hrbo[2] = {0};
/**
 * @description: 
 * @param {int} Inputp 主板输入口，可能的值：1,2,3,4,5
 * @return {int}	0,1
 */
void heart_rate_blood_oxygen_update(void)
{
	int i = 0;
	Wire.requestFrom(0x15,2);    // 向15号从机请求2bit的数据
	while(Wire.available())
	{
		if(i==0) 
		{
			i = 1;
			hrbo[0] = Wire.read();   // 接收心率数据
		}
		else 
		{
			hrbo[1] = Wire.read();   // 接收血氧数据
			i = 0;
		}
	}
}

byte getHeartRate(void)
{
	return hrbo[0];
}

byte getBloodOxygen(void)
{
	return hrbo[1];
}
