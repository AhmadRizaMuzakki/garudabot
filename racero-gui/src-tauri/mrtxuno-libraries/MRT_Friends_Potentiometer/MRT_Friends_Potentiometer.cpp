/*
 * @Author: your name
 * @Date: 2021-03-07 19:17:38
 * @LastEditTime: 2021-11-05 15:10:59
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Potentiometerc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Potentiometer\MRT_Friends_Potentiometer.cpp
 */

#include "MRT_Friends_Potentiometer.h"


int getPotentiometer(int Inputp)
{
	int potentiometerValue;
	int duinoPin = convertPinToArduinoPin(Inputp);
	int arr[7] = {0};
	arr[0] = 0xFF;	 // 数据偷低位
	arr[1] = 0xFF;	 // 数据偷高位
	arr[2] = Inputp; // 端口号
	arr[3] = 0x0C;	 //函数ID
	arr[4] = 0x01;	 //返回参数个数

	potentiometerValue = analogRead(duinoPin);
	delay(2);
	potentiometerValue = analogRead(duinoPin);
	// 返回值
	arr[5] = potentiometerValue;
	
	//Serial.println(arr[5]);
	return arr[5];

}
