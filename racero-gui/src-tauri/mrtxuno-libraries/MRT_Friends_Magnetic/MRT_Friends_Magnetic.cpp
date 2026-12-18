/*
 * @Author: your name
 * @Date: 2021-03-07 19:10:57
 * @LastEditTime: 2021-05-26 18:22:46
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Trace_mainc:\Program Files (x86)\Arduino\libraries\MRT_Friends_20210524\MRT_Friends_Magnetic.cpp
 */

#include "MRT_Friends_Magnetic.h"

int getMagnetic(int Inputp)
{
	int arr[7] = {0};
	arr[0] = 0xFF;	 // 数据偷低位
	arr[1] = 0xFF;	 // 数据偷高位
	arr[2] = Inputp; // 端口号
	arr[3] = 0x10;	 //函数ID
	arr[4] = 0x01;	 //返回参数个数
	int duinoPin = convertPinToArduinoPin(Inputp);

	if (analogRead(duinoPin)>800)
	{
		// 返回值
		arr[5] = MAGNETIC_SENSED;

	}
	else
	{

		arr[5] = MAGNETIC_UNSENSED;
		
	}
	
	return arr[5];
}
