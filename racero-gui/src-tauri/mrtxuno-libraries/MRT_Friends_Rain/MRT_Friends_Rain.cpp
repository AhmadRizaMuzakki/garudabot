/*
 * @Author: your name
 * @Date: 2021-03-07 19:17:38
 * @LastEditTime: 2021-11-19 17:21:32
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Rainc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Rain\MRT_Friends_Rain.cpp
 */

#include "MRT_Friends_Rain.h"


int getRain(int Inputp)
{
	int RainValue;
	int duinoPin = convertPinToArduinoPin(Inputp);
	int arr[7] = {0};
	arr[0] = 0xFF;	 // 数据偷低位
	arr[1] = 0xFF;	 // 数据偷高位
	arr[2] = Inputp; // 端口号
	arr[3] = 0x0E;	 //函数ID
	arr[4] = 0x01;	 //返回参数个数

	RainValue = anologRead_ValueMap(duinoPin);
	delay(2);
	RainValue = anologRead_ValueMap(duinoPin);
	if(RainValue < 30) RainValue = 30;
	else if(RainValue >60) RainValue = 60;
	RainValue = map(RainValue, 30, 60, 0, 100);
	// 返回值
	arr[5] = RainValue;
	
	return arr[5];

}
