/*
 * @Author: 郭巧
 * @Date: 2021-06-03 14:18:29
 * @LastEditors: 郭巧
 * @LastEditTime: 2022-09-28 16:00:25
 * @Description: file content
 * @FilePath: \MRT_Friends_Servoc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Servo\MRT_Friends_Servo.cpp
 */

/**
* 用逻辑分析仪抓取的是大概10us的波一个角度
* 使用官方的Servo库，来驱动伺服马达，抓取波形，再对照波形来驱动。
* 
* 波形的周期是20ms
* 
* 角度   高电平时间
*   0度：545.38 us
*  10度：648.48 us
*  20度：750us
* 180度：2404.12 us
* 
* 从上面数据可以推断，大概是10us 一度
* 0度是545.38us 左右
* 
* */

#include "Arduino.h"
#include "MRT_Friends.h"
#include "MRT_Friends_Servo.h"


Servo MRTServo_OUT4;
Servo MRTServo_IN1;
Servo MRTServo_IN2;
Servo MRTServo_IN3;


void servoAttach(int Port)
{
	use_servo = 1;	// 置位servo标志位,使右1右2马达使用Timer2来产生PWM波
	
	switch (Port)
	{
	case OUT4:
		MRTServo_OUT4.attach(Port);
		break;
	case IN1:
		MRTServo_IN1.attach(Port);
		break;
	case IN2:
		MRTServo_IN2.attach(Port);
		break;
	case IN3:
		MRTServo_IN3.attach(Port);
		break;
	default:
		break;
	}
}


void setServoAngle(int Port, int angle)
{
	if(angle > 90) angle = 90;
	else if(angle < -90) angle = -90;
	// 韩端的伺服马达角度映射成普通的角度，+-15是针对韩端伺服马达微调角度
	angle = map(angle, -90, 90, 0+15, 180-15);
	// Serial.print("angle:");Serial.println(angle);
	switch (Port)
	{
	case OUT4:
		MRTServo_OUT4.write(angle);
		break;
	case IN1:
		MRTServo_IN1.write(angle);
		break;
	case IN2:
		MRTServo_IN2.write(angle);
		break;
	case IN3:
		MRTServo_IN3.write(angle);
		break;
	default:
		break;
	}

}



