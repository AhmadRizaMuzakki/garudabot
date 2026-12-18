/*
 * @Author: guo qiao
 * @Date: 2021-08-16 13:44:06
 * @LastEditors: guo qiao
 * @LastEditTime: 2021-11-24 16:46:51
 * @Description: file content
 */
#ifndef __SN32F240_LED_Type1_H
#define __SN32F240_LED_Type1_H

/*_____ I N C L U D E S ____________________________________________________*/
#include <arduino.h>
#include <stdint.h>
#include "MRT_Friends_LED_Matrix_I2C.h"
#include "MRT_Friends_LED_Matrix_Function.h"

/*_____ D E F I N I T I O N S ______________________________________________*/

/*_____ D E C L A R A T I O N S ____________________________________________*/
extern	void LED_SledType1Init(void);
extern	void LED_SledType1Fun1(void);
extern	void LED_SledType1Fun2(void);	
extern	void LED_SledType1Fun3(void);	
extern	void LED_SledType1Fun4(void);
extern	void LED_SledType1RGBAnodeFun1(void);
extern	void LED_SledType1RGBAnodeFun2(void);															
extern	void LED_SledType1RGBCathodeFun1(void);
extern	void LED_SledType1RGBCathodeFun2(void);	
extern	void LED_SledType1ShutDownFun(void);
void LED_showChar(char c);
#endif	/*__SN32F240_LED_Type1_H*/
