/*
 * @Author: guo qiao
 * @Date: 2021-08-04 17:32:27
 * @LastEditors: guo qiao
 * @LastEditTime: 2021-11-18 18:52:50
 * @Description: file content
 */
/******************** (C) COPYRIGHT 2013 SONiX *******************************
* COMPANY:			SONiX
* DATE:					2013/12
* AUTHOR:				SA1
* IC:				SN32F240/230/220 
* DESCRIPTION:	I2C0 related functions.
*____________________________________________________________________________
* REVISION	Date				User		Description
* 1.0				2013/12/17	SA1			1. First release
*
*____________________________________________________________________________
* THE PRESENT SOFTWARE WHICH IS FOR GUIDANCE ONLY AIMS AT PROVIDING CUSTOMERS
* WITH CODING INFORMATION REGARDING THEIR PRODUCTS TIME TO MARKET.
* SONiX SHALL NOT BE HELD LIABLE FOR ANY DIRECT, INDIRECT OR CONSEQUENTIAL 
* DAMAGES WITH RESPECT TO ANY CLAIMS ARISING FROM THE CONTENT OF SUCH SOFTWARE
* AND/OR THE USE MADE BY CUSTOMERS OF THE CODING INFORMATION CONTAINED HEREIN 
* IN CONNECTION WITH THEIR PRODUCTS.
*****************************************************************************/
/*_____ I N C L U D E S ____________________________________________________*/
#include "MRT_Friends_LED_Matrix_I2C.h"
/*_____ D E C L A R A T I O N S ____________________________________________*/
//------------------I2C-------------------------

//Address
uint8_t LED_Matrix_addr = 0x74;

//------------------Master Tx-------------------------
//TX FIFO
uint8_t 	bI2C_MasTxData[200];


/*****************************************************************************
* Function		: I2C_W_2BYTE
* Description	: Write 2 Byte Data by I2C
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void I2C_W_2BYTE(uint8_t bAddr, uint8_t bData)
{	
	Wire.beginTransmission(LED_Matrix_addr);
	Wire.write(bAddr);
	Wire.write(bData);
	if(Wire.endTransmission() != 0) {
		Serial.println("I2C_W_2BYTE function error!");
	}
}


/*****************************************************************************
* Function		: I2C_W_NBYTE
* Description	: I2C Write N bytes bI2C_MasTxData[] FIFO Data to SLED1734
* Input			: the start Address of the Ram of SLED1734 , and the Data Length
* Output		: bI2C_MasTxData[0:200] I2C Data 
* Return		: None
* Note			: None
*****************************************************************************/
void I2C_W_NBYTE(uint8_t bStart_Addr, uint8_t blength)
{
	int i2c_send_state = 5,j=0,temp=0;

	// bI2C_MasTxData[0] = bStart_Addr;	// 发送缓冲区第一个是寄存器地址
	int count = blength/16;
	for(int i=0; i<count+1; i++)	// 数据分割成count次来发送(每次发送1个字节寄存器地址加16个字节数据)
	{
		j=i*16;
		temp = j;
		Wire.beginTransmission(LED_Matrix_addr);
		Wire.write(bStart_Addr + j); // 每次发送的起始地址
		for(; j<(16+temp) && j<blength; j++) { // 每次发送16个字节的数据
			Wire.write(bI2C_MasTxData[j+1]);
		}
		
		i2c_send_state = Wire.endTransmission();
		switch (i2c_send_state)
		{
		case 0:
			Serial.println("I2C_W_NBYTE success!");
			break;
		case 1:
			Serial.println("I2C_W_NBYTE error! send data buff to long!");
			break;
		case 2:
			Serial.println("I2C_W_NBYTE error! send adress received NACK!");
			break;
		case 3:
			Serial.println("I2C_W_NBYTE error! send data received NACK!");
			break;
		case 4:
			Serial.println("I2C_W_NBYTE error! others!");
			break;
		default:
			break;
		}

	}

	// if(Wire.endTransmission() != 0) {
	// 	Serial.println("I2C_W_NBYTE function error!");
	// }

}

