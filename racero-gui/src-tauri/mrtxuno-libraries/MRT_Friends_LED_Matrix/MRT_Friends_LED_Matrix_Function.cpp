/******************** (C) COPYRIGHT 2013 SONiX *******************************
* COMPANY:			SONiX
* DATE:					2016/03
* AUTHOR:				SA1
* IC:						SN32F240/230/220 
* DESCRIPTION:	LED_Function.c
*____________________________________________________________________________
* REVISION	Date				User		Description
* 1.0				2016/03/17	SA1			1. First release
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
#include "MRT_Friends_LED_Matrix_Function.h"

/*_____ D E C L A R A T I O N S ____________________________________________*/


/*_____ D E F I N I T I O N S ______________________________________________*/


/*_____ M A C R O S ________________________________________________________*/


/*_____ F U N C T I O N S __________________________________________________*/
/*****************************************************************************
* Function		: LED_Type124ClearFrame1Page
* Description	: Clear Type1 / 2 /4  Frame 1 Page 
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_ClearFunctionPage(void)
{
	uint32_t i;
	//Setting SLED1735 Ram Page to Frame 1 Page
	__LED_SelectFrame1Page;
	//Write Data=0x00 to bI2C_MasTxData[] FIFO to CLR SLED1735 Ram
	for( i = 0; i< TYPE1_2_4_FRAME1PAGE_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	//send 0xB3 bytes length Data From address 0x00 
	I2C_W_NBYTE((mskLED_FRAME_REG_ADDR&0x00), TYPE1_2_4_FRAME1PAGE_LENGTH);
}

/*****************************************************************************
* Function		: LED_Type124ClearFrame1Page
* Description	: Clear Type1 / 2 /4  Frame 1 Page 
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_Type124ClearFrame1Page(void)
{
	uint32_t i;
	//Setting SLED1735 Ram Page to Frame 1 Page
	__LED_SelectFrame1Page;
	//Write Data=0x00 to bI2C_MasTxData[] FIFO to CLR SLED1735 Ram
	for( i = 0; i< TYPE1_2_4_FRAME1PAGE_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	//send 0xB3 bytes length Data From address 0x00 
	I2C_W_NBYTE((mskLED_FRAME_REG_ADDR&0x00), TYPE1_2_4_FRAME1PAGE_LENGTH);
}

/*****************************************************************************
* Function		: LED_Type3ClearFrame1Page
* Description	: Clear Type3 Frame 1 Page 
* Input			: None
* Output		: None
* Return		: None
* Note			: Type3 Frame Page Address and Length different than Type1/2/4
*****************************************************************************/
void LED_Type3ClearFrame1Page(void)
{
	uint32_t i;
	//Setting SLED1735 Ram Page to Frame 1 Page	
	__LED_SelectFrame1Page;
	//Write Data=0x00 to bI2C_MasTxData[] FIFO to CLR SLED1735 Ram
	for( i = 0; i< TYPE3_FRAME1PAGE_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE3_LED_FRAME_CLR_DATA;
	}
	//send 0xB3 bytes length Data From address 0x00 
	I2C_W_NBYTE((mskLED_FRAME_REG_ADDR&0x00), TYPE3_FRAME1PAGE_LENGTH);
}

/*****************************************************************************
* Function		: LED_Type3ClearFrame2Page
* Description	: Clear Type3 Frame 2 Page 
* Input			: None
* Output		: None
* Return		: None
* Note			: Type3 Frame Page Address and Length different than Type1/2/4
*****************************************************************************/
void LED_Type3ClearFrame2Page(void)
{
	uint32_t i;
	//Setting SLED1735 Ram Page to Frame 2 Page	
	__LED_SelectFrame2Page;
	//Write Data=0x00 to bI2C_MasTxData[] FIFO to CLR SLED1735 Ram
	for( i = 0; i< TYPE3_FRAME2PAGE_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE3_LED_FRAME_CLR_DATA;
	}
	//send 0xB3 bytes length Data From address 0x00 
	I2C_W_NBYTE((mskLED_FRAME_REG_ADDR&0x00), TYPE3_FRAME2PAGE_LENGTH);
}

/*****************************************************************************
* Function		: UT_DelayNx10us
* Description	: Delay N x 10 us @ Fcpu = 12MHz
* Input			: N
* Output		: None
* Return		: None
* Note			: May have some deviation (+/-10%)
*****************************************************************************/
void UT_DelayNx10us (uint32_t N)
{
	N*=21;
  while (N--);
}

/*****************************************************************************
* Function		: UT_DelayNms
* Description	: Delay N ms @ Fcpu = 12MHz
* Input			: N
* Output		: None
* Return		: None
* Note			: May have some deviation (+/-10%)
*****************************************************************************/
void UT_DelayNms (uint32_t N)
{
	delay(N);
}

void MRT_Friends_LED_Matrix_init(void)
{
	//I2C Interface Init
	Wire.begin();
	//--------------------------------------------------------------------------
	//User Code starts HERE!!!
	UT_DelayNms(10);
	
	//Setting the I2C address which send by Master
	LED_Matrix_addr = 0x74;		//0x74

	LED_SledType1Init();
}