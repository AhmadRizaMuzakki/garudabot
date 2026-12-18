/*
 * Basis.h
 *
 * Created: 2016/12/21 17:07:10
 *  Author: Administrator
 */ 
#ifndef _Basis_H_
#define _Basis_H_

#define F_CPU 16000000UL
#define __DELAY_BACKWARD_COMPATIBLE__

#include <avr/io.h>
#include <stdint.h>
#include <util/delay.h>
#include <avr/interrupt.h>
#include <stdio.h>
#include <avr/eeprom.h>
#include <string.h>
#include <stdbool.h>
#include <avr/sfr_defs.h>




// Remocon
//typedef unsigned char       bool;
typedef char *              string;

typedef char                int8;
typedef unsigned char       uint8;
typedef unsigned char       uchar;
typedef unsigned char       byte;
typedef unsigned char       BYTE;

//typedef int               int16;
typedef unsigned int        uint16;
typedef unsigned int        WORD;
typedef unsigned int        uint;

typedef long int            int32;
typedef unsigned long int   uint32;

typedef float               fp32;
typedef double              fp64;

#define true                        1
#define false                       0
#define null                        ((void *) 0)
#define invalid                     0xFF

#define SetBit(dat, offset)        (dat |= 1U << offset)
#define ResetBit(dat, offset)      (dat &= ~(1U << offset))
#define GetBit(dat, offset)        ((dat >> offset) &0x01)

#define GetByteFrom(address)        *((byte *)(address))
#define GetUshortFrom(address)      *((ushort *)(address))
#define GetUintFrom(address)        *((uint *)(address))


// remote_key_value		 @ Remote_Type : MRT_Remocon
#define		CH					0X0B
#define		ENTER				0X0C
#define		CH_and_ENTER		0X0D
#define		Num_1				0X15
#define		Num_2				0X16
#define		Num_3				0X17
#define		Num_4				0X18
#define		Num_5				0X19
#define		Num_6				0X1A
#define		Num_7				0X1B
#define		Num_8				0X1C
#define		OK					0X1D
#define		F1					0X1F
#define		F2					0X20
#define		F3					0X21
#define		F4					0X22
#define		F5					0X23
#define		F6					0X24
#define		UP					0X29
#define		DOWN				0X2A
#define		LEFT				0X2B
#define		RIGHT				0X2C
#define		UP_and_LEFT			0X2D
#define		UP_and_RIGHT		0X2E
#define		DOWN_and_LEFT		0X2F
#define		DOWN_and_RIGHT		0X30
#define		UP_and_DOWN			0X31
#define		LEFT_and_RIGHT		0X32
#define		CH_and_F1			0X3D
#define		CH_and_F2			0X3E
#define		CH_and_F3			0X3F
#define		CH_and_F4			0X40
#define		CH_and_F5			0X41
#define		CH_and_F6			0X42
#define		ENTER_and_F1		0X47
#define		ENTER_and_F2		0X48
#define		ENTER_and_F3		0X49
#define		ENTER_and_F4		0X4A
#define		ENTER_and_F5		0X4B
#define		ENTER_and_F6		0X4C
//========================================================== Old remocon
#define		_F1					0X0D
#define		_F2					0X1C
#define		_F3					0X0B
#define		_F4					0X1A
#define		_F5					0X19
#define		_F6					0X08
#define		_UP					0X13
#define		_DOWN				0X01
#define		_LEFT				0X00
#define		_RIGHT				0X02
#define		_UP_and_LEFT		0X09
#define		_UP_and_RIGHT		0X03
#define		_DOWN_and_LEFT		0X0C
#define		_DOWN_and_RIGHT		0X06
#define     KeyOff              0X0A


//锟斤拷植锟斤拷usmart锟矫★拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷

#define USMART_ENABLE 1//USMART锟斤拷锟斤拷使锟斤拷
#define u8  unsigned char
#define u16 unsigned short int
#define u32 unsigned int
#define USART_REC_LEN  			200

#if USMART_ENABLE

extern u8 USART_RX_BUF[USART_REC_LEN];
extern u16 USART_RX_STA;

#endif
//锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷锟斤拷_____________________

typedef enum
{
	None,
	Old_Remocon,
	New_Remocon
	
}REMOCON_TYP;


#define ASK 		1
#define NASK		0

void scan_remote_signal(void);
#endif // _Basis_H_