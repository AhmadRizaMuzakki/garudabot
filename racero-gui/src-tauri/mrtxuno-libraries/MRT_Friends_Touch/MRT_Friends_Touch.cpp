/*
 * @Author: your name
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2021-05-26 18:24:59
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Trace_mainc:\Program Files (x86)\Arduino\libraries\MRT_Friends_20210524\MRT_Friends_Touch.cpp
 */
#include "MRT_Friends_Touch.h"

/**
 * @description: 
 * @param {int} Inputp 主板输入口，可能的值：1,2,3,4,5
 * @return {*}
 */
int getTouch(int Inputp)
{
	int arr[7] = {0};
	arr[0] = 0xFF;	 // 数据偷低位
	arr[1] = 0xFF;	 // 数据偷高位
	arr[2] = Inputp; // 端口号
	arr[3] = 0x06;	 //函数ID
	arr[4] = 0x01;	 //返回参数个数
	int duinoPin = convertPinToArduinoPin(Inputp);
	// Serial.println(analogRead(duinoPin));
	if (analogRead(duinoPin)>800)
	{
		// 返回值
		arr[5] = KEYDOWM;

	}
	else
	{

		arr[5] = KEYUP;
	}
	
	return arr[5];
}

int getTouchClick(int Inputp)
{
	int arr[7] = {0};
	arr[0] = 0xFF;	 // 数据偷低位
	arr[1] = 0xFF;	 // 数据偷高位
	arr[2] = Inputp; // 端口号
	arr[3] = 0x08;	 //函数ID
	arr[4] = 0x01;	 //返回参数个数
	int duinoPin = convertPinToArduinoPin(Inputp);
	if(analogRead(duinoPin)>800)
	{
		delay(5);
		if (analogRead(duinoPin)>800)
		{
			while(analogRead(duinoPin)>800);
			// 返回值
			arr[5] = KEYCLICK;

		}
		else
		{

			arr[5] = KEYUP;
		}
	}
	else
	{

		arr[5] = KEYUP;
	}

	return arr[5];
}
