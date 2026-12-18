/*
 * @Author: your name
 * @Date: 2021-03-07 19:17:38
 * @LastEditTime: 2021-05-26 18:21:43
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_mainc:\Program Files (x86)\Arduino\libraries\MRT_Friends_20210526\MRT_Friends_Ultrasonic.cpp
 */

#include "MRT_Friends_Ultrasonic.h"


void ultrasonic_init(void) {
	pinMode(ULTRASONIC_ECHO_PIN,INPUT);
	pinMode(ULTRASONIC_TRIG_PIN,OUTPUT);
}

/**
 * 这里特别注意超声波的echo脚需要使用外部中断来测试波长，所以
 * 超声波的echo脚只能接在uno脚的数字脚2或数字脚3，因为只有这
 * 2个脚才有外部中断。
 **/
int getUltrasonic()
{
	int UltrasonicValue;
	int arr[7] = {0};
	arr[0] = 0xFF;	 // 数据偷低位
	arr[1] = 0xFF;	 // 数据偷高位
	arr[2] = 0xA5; // 端口号
	arr[3] = 0x0A;	 //函数ID
	arr[4] = 0x01;	 //返回参数个数
	//pinMode(duinoPin,OUTPUT);//初始化是输出，现在是Echo,改为输入
	//产生一个10us的高脉冲去触发Trig脚，触发SR404模块发射40K的8个脉冲 
	digitalWrite(ULTRASONIC_TRIG_PIN,LOW);
	delayMicroseconds(1);
	digitalWrite(ULTRASONIC_TRIG_PIN,HIGH);
	delayMicroseconds(5);
	digitalWrite(ULTRASONIC_TRIG_PIN,LOW);
				
	// 检测脉冲的宽度，并计算距离  
	UltrasonicValue=pulseIn(ULTRASONIC_ECHO_PIN,HIGH)/55.00;
			
	arr[5]=UltrasonicValue;
	if(arr[5]>255)
	{
		arr[5] = 0;
	}
	
	return arr[5];
}
