/*
 * @Author: guo qiao
 * @Date: 2021-08-04 17:32:26
 * @LastEditors: guo qiao
 * @LastEditTime: 2021-11-18 18:50:21
 * @Description: file content
 */
#ifndef __SN32F240_I2C_H
#define __SN32F240_I2C_H

/*_____ I N C L U D E S ____________________________________________________*/
#include <arduino.h>
#include<Wire.h>
#include "MRT_Friends_LED_Matrix_Function.h" //include for UT_DelayNms() function

/*_____ D E F I N I T I O N S ______________________________________________*/


/*_____ D E C L A R A T I O N S ____________________________________________*/
//------------------I2C-------------------------

//Address
extern uint8_t LED_Matrix_addr;

//------------------Master Tx-------------------------
//TX FIFO
extern uint8_t 	bI2C_MasTxData[200];


extern void I2C_W_2BYTE(uint8_t bAddr, uint8_t bData);
extern void I2C_W_NBYTE(uint8_t bStart_Addr, uint8_t blength);

#endif	/*__SN32F240_I2C_H*/
