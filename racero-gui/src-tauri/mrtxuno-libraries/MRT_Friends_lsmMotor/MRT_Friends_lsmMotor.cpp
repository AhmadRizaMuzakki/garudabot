/*
 * @Author: guo qiao
 * @Date: 2021-06-21 09:06:00
 * @LastEditors: 郭巧
 * @LastEditTime: 2022-01-05 10:26:31
 * @Description: file content
 */
#include "MRT_Friends_lsmMotor.h"

void _delay_ms(int ms)
{
	delay(ms);
}
void _delay_us(int us)
{
	delayMicroseconds(us);
}
void UART_Send_Byte(unsigned char mydata)
{
	Serial.write(mydata);
}
void moveTposition(int moduleID, unsigned int tPosition, unsigned int speed)
{
	int tPosition_H=0,tPosition_L=0;
	if (speed>150) {
		speed=256-speed;
	}
	
	if (tPosition>60000) {
		tPosition=65536-tPosition;
		tPosition=(uint16_t)((tPosition*50)/16);
		tPosition=65536-tPosition;
	} else {
		tPosition=tPosition;
		tPosition=(uint16_t)((tPosition*50)/16);
	}
	
	tPosition_H=tPosition/256;
	tPosition_L=tPosition%256;
	
	
	for (int i=repeat;i>0;i--) {
		lsmCommand(moduleID,0X82,speed,tPosition_H,tPosition_L);
		_delay_us(TIME_ROBOTMOTOR_CMD_US);
	}
}
void wheelMode(int moduleID, unsigned int cw, unsigned int speed)
{
	// int direction = 0;
	if (speed>150){
		speed=~(speed-1);
		// direction=CW;
	} else {
		// direction=CCW;
	}
	for (int i=repeat;i>0;i--){
		lsmCommand(moduleID,0X87,cw,0,speed);//set SPEED&POSITION
		_delay_us(TIME_ROBOTMOTOR_CMD_US);
	}
}
void activeStop(int moduleID)
{
 lsmCommand(moduleID, 0x88, 0, 0, 0);
}
void  passiveStop(int moduleID)
{
 lsmCommand(moduleID, 0x89, 0, 0, 0);
}
void setID(int moduleID)
{
	lsmCommand(0xFE,0x41,0,0,moduleID);
	_delay_us(TIME_ROBOTMOTOR_CMD_US);
	lsmCommand(moduleID,0x84,100,0,0);
	_delay_ms(TIME_ROBOTMOTOR_SET_MS);
	lsmCommand(moduleID,0x84,0,100,0);
	_delay_ms(TIME_ROBOTMOTOR_SET_MS);
	lsmCommand(moduleID,0x84,0,0,100);
	_delay_ms(TIME_ROBOTMOTOR_SET_MS);
}
void ledControl(int moduleID, int red, int green, int blue)
{
	for (int i=repeat;i>0;i--) {
		lsmCommand(moduleID,0X84,red,green,blue);//set color
		_delay_us(TIME_ROBOTMOTOR_CMD_US);
	}
}
void lsmCommand(  int moduleID,int instruction, int parameter1,
                  int parameter2,int parameter3 )
{
	int checksum = 0;
	checksum=moduleID+instruction+parameter1+parameter2+parameter3;
	UART_Send_Byte(0xFF); //header
	UART_Send_Byte(0XB0); //pruduct id
	UART_Send_Byte(moduleID); //锟斤拷锟斤拷id18
	UART_Send_Byte(instruction); //instruction
	UART_Send_Byte(parameter1); //r
	UART_Send_Byte(parameter2); //g
	UART_Send_Byte(parameter3); //b
	UART_Send_Byte(checksum); //checksum
}


int lsmReceiveData(byte *p1, byte *p2, byte *p3)
{
	int rev[8] = {0};
	int i = 0;
	while(Serial.available())
	{
		rev[i] = Serial.read();
		// Serial.print("i:");Serial.print(i);Serial.print(" ");
		// Serial.print("rec:");Serial.println(rev[i]);
		if(i==0 && rev[i] != 0xFF){	// 数据头错误
			continue;
		}
		if(i==1 && rev[i] != 0XB0){	// pruduct id 错误
			i = 0;
			continue;
		}
		i++;
		if(i>=8) {	// 最后一位接收完了
			if(rev[2]+rev[3]+rev[4]+rev[5]+rev[6] == rev[7])	// 检查校验位
			{
				*p1 = rev[4];
				*p2 = rev[5];
				*p3 = rev[6];
				return 1;	// 接收成功返回1
			}
			i = 0;	// 接收错误，重新开始接收
			continue;
		}

	}

	return 0;
}

void setPID(int moduleID, uint16_t P, uint16_t I, uint16_t D)
{
	lsmCommand(moduleID,0X46,0,(uint8_t)(P >> 8),(uint8_t)P);
	_delay_us(TIME_ROBOTMOTOR_CMD_US);
	lsmCommand(moduleID,0X47,0,(uint8_t)(I >> 8),(uint8_t)I);
	_delay_us(TIME_ROBOTMOTOR_CMD_US);
	lsmCommand(moduleID,0X48,0,(uint8_t)(D >> 8),(uint8_t)D);
	_delay_us(TIME_ROBOTMOTOR_CMD_US);
}

void getPID(int moduleID, uint16_t *P, uint16_t *I, uint16_t *D)
{
	byte p1,p2,p3;
	lsmCommand(moduleID,0X08,0,0,0);
	lsmReceiveData(&p1, &p2, &p3);
	*P = ((uint16_t)p2 << 8) + p3;

	lsmCommand(moduleID,0X09,0,0,0);
	lsmReceiveData(&p1, &p2, &p3);
	*I = ((uint16_t)p2 << 8) + p3;

	lsmCommand(moduleID,0X0A,0,0,0);
	lsmReceiveData(&p1, &p2, &p3);
	*D = ((uint16_t)p2 << 8) + p3;
}