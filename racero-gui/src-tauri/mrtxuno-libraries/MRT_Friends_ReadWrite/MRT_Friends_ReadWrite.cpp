/*
 * @Author: your name
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2021-12-01 11:12:52
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_ReadWritec:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_ReadWrite.cpp
 */
#include "MRT_Friends_ReadWrite.h"

#define TIME_SIGNAL_LONG_US    21//23
#define TIME_SIGNAL_SHORT_US   11//13

/**
 * @description: 
 * @param {int} Inputp 主板输入口，可能的值：1,2,3,4,5
 * @return {int}	0,1
 */
int MRT_Friends_DigitalRead(int Inputp)
{
	switch(Inputp) {
		case 1: return digitalRead(IN1); break;
		case 2: return digitalRead(IN2); break;
		case 3: return digitalRead(IN3); break;
		case 4: return digitalRead(IN4); break;
		case 5: return digitalRead(IN5); break;
		default: break;
	}
}

int MRT_Friends_AnalogRead(int Inputp)
{
	switch(Inputp) {
		case 1: return analogRead(IN1); break;
		case 2: return analogRead(IN2); break;
		case 3: return analogRead(IN3); break;
		case 4: return analogRead(IN4); break;
		case 5: return analogRead(IN5); break;
		default: break;
	}
}

int MRT_Friends_AnalogRead_threshold(int Inputp, int state, int threshold)
{
	int SensorValue;
	int duinoPin = convertPinToArduinoPin(Inputp);
	int temp;
	SensorValue = analogRead(duinoPin);

	if (state == 1 && SensorValue >= threshold) temp = 1;
	else if(state == 0 && SensorValue <= threshold) temp = 1;
	else temp = 0;
	
	return temp;
}

void MRT_Friends_DigitalWrite(int Inputp, int state)
{
	switch(Inputp) {
		case 1: mcp.digitalWrite(OUT1,state);digitalWrite_ext(1,state); break;
		case 2: mcp.digitalWrite(OUT2,state);digitalWrite_ext(2,state); break;
		case 3: mcp.digitalWrite(OUT3,state);digitalWrite_ext(3,state); break;
		case 4: digitalWrite(OUT4,state); break;
		case 5: mcp.digitalWrite(OUT5,state);digitalWrite_ext(5,state); break;
		default: break;
	}
}

void Send_port_id(uint8_t pin, uint8_t data)
{
	/*拉低开始数据传输*/
	noInterrupts();
	digitalWrite(pin, LOW);
	delayMicroseconds(2);
	
	/*发送数据标志*/
	digitalWrite(pin, HIGH);
	delayMicroseconds(TIME_SIGNAL_SHORT_US);
	digitalWrite(pin, LOW);
	delayMicroseconds(TIME_SIGNAL_SHORT_US);
	
	for(int t=0; t<8;t++){
		if((data&0x80) >> 7){
		digitalWrite(pin, HIGH);
		delayMicroseconds(TIME_SIGNAL_LONG_US);
		digitalWrite(pin, LOW);
		delayMicroseconds(TIME_SIGNAL_LONG_US);
	} else{
		digitalWrite(pin, HIGH);
		delayMicroseconds(TIME_SIGNAL_SHORT_US);
		digitalWrite(pin, LOW);
		delayMicroseconds(TIME_SIGNAL_SHORT_US);
	}
	
	data<<=1;
	
	}
	/*数据传输结束拉高单线*/
	digitalWrite(pin,HIGH);
	interrupts();

}

void Voice(uint8_t pin, uint8_t number)
{
	pin = convertPinToArduinoPin(pin+5);
	Send_port_id(pin, number);
}
