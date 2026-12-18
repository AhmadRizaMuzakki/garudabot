/******************** (C) COPYRIGHT 2016 SONiX *******************************
* COMPANY:			SONiX
* DATE:					2016/03
* AUTHOR:				SA1
* IC:				SN32F240/230/220 
* DESCRIPTION:	SLED1735 Demo Code
*____________________________________________________________________________
* REVISION	Date				User		Description
* 1.0				2016/03/17	SA1			1. First release
*____________________________________________________________________________
* THE PRESENT SOFTWARE WHICH IS FOR GUIDANCE ONLY AIMS AT PROVIDING CUSTOMERS
* WITH CODING INFORMATION REGARDING THEIR PRODUCTS TIME TO MARKET.
* SONiX SHALL NOT BE HELD LIABLE FOR ANY DIRECT, INDIRECT OR CONSEQUENTIAL 
* DAMAGES WITH RESPECT TO ANY CLAIMS ARISING FROM THE CONTENT OF SUCH SOFTWARE
* AND/OR THE USE MADE BY CUSTOMERS OF THE CODING INFORMATION CONTAINED HEREIN 
* IN CONNECTION WITH THEIR PRODUCTS.
*****************************************************************************/
/*_____ I N C L U D E S ____________________________________________________*/
#include "MRT_Friends_LED_Matrix_Type1.h"


/*_____ D E C L A R A T I O N S ____________________________________________*/
#define TYPE1_VAF_OPTION	TYPE1_SINGLE_COLOR_RED
		#define TYPE1_SINGLE_COLOR_RED	1 
		#define TYPE1_SINGLE_COLOR_GREEN	2 
		#define TYPE1_SINGLE_COLOR_BLUE	3 
		#define TYPE1_CATHODE_COLOR_RGB	4 
		#define TYPE1_ANODE_COLOR_RGB	5 		
/*_____ D E F I N I T I O N S ______________________________________________*/
//VAF Setting
//Each LED color type has an option of followings to avoid LED blur.  
#if (TYPE1_VAF_OPTION == TYPE1_SINGLE_COLOR_RED)
const uint8_t tabLED_Type1Vaf[36] = {  //Reference SLED1735 Datasheet Type1 Circuit Map
															 0x55, 0x55, 0x55, 0x55,	//C1-1 ~ C1-16
															 0x55, 0x55, 0x55, 0x55,	//C2-1 ~ C2-16
															 0x55, 0x55, 0x55, 0x55,	//C3-1 ~ C3-16
															 0x55, 0x55, 0x55, 0x55, 	//C4-1 ~ C4-16 
															 0x55, 0x55, 0x55, 0x55, 	//C5-1 ~ C5-16
															 0x55, 0x55, 0x55, 0x55,	//C6-1 ~ C6-16
															 0x55, 0x55, 0x55, 0x55,	//C7-1 ~ C7-16 
															 0x55, 0x55, 0x55, 0x55,	//C8-1 ~ C8-16
															 0x55, 0x55, 0x55, 0x55,	//C9-1 ~ C9-16
															};				

#elif (TYPE1_VAF_OPTION == TYPE1_SINGLE_COLOR_GREEN)
const uint8_t tabLED_Type1Vaf[36] = {  //Reference SLED1735 Datasheet Type1 Circuit Map
															 0x00, 0x00, 0x00, 0x00,	//C1-1 ~ C1-16
															 0x00, 0x00, 0x00, 0x00,	//C2-1 ~ C2-16
															 0x00, 0x00, 0x00, 0x00,	//C3-1 ~ C3-16
															 0x00, 0x00, 0x00, 0x00, 	//C4-1 ~ C4-16 
															 0x00, 0x00, 0x00, 0x00, 	//C5-1 ~ C5-16
															 0x00, 0x00, 0x00, 0x00,	//C6-1 ~ C6-16
															 0x00, 0x00, 0x00, 0x00,	//C7-1 ~ C7-16 
															 0x00, 0x00, 0x00, 0x00,	//C8-1 ~ C8-16
															 0x00, 0x00, 0x00, 0x00,	//C9-1 ~ C9-16
															};	

#elif (TYPE1_VAF_OPTION == TYPE1_SINGLE_COLOR_BLUE)
const uint8_t tabLED_Type1Vaf[36] = {  //Reference SLED1735 Datasheet Type1 Circuit Map
															 0xAA, 0xAA, 0xAA, 0xAA,	//C1-1 ~ C1-16
															 0xAA, 0xAA, 0xAA, 0xAA,	//C2-1 ~ C2-16
															 0xAA, 0xAA, 0xAA, 0xAA,	//C3-1 ~ C3-16
															 0xAA, 0xAA, 0xAA, 0xAA, 	//C4-1 ~ C4-16 
															 0xAA, 0xAA, 0xAA, 0xAA, 	//C5-1 ~ C5-16
															 0xAA, 0xAA, 0xAA, 0xAA,	//C6-1 ~ C6-16
															 0xAA, 0xAA, 0xAA, 0xAA,	//C7-1 ~ C7-16 
															 0xAA, 0xAA, 0xAA, 0xAA,	//C8-1 ~ C8-16
															 0xAA, 0xAA, 0xAA, 0xAA,	//C9-1 ~ C9-16
															};	

#elif (TYPE1_VAF_OPTION == TYPE1_CATHODE_COLOR_RGB)
const uint8_t tabLED_Type1Vaf[36] = {  //Reference SLED1735 Datasheet Type1 Circuit Map
																0x40, 0x40, 0x40, 0x40,	//C1-1 ~ C1-16
																0x01, 0x40, 0x01, 0x40,	//C2-1 ~ C2-16 
																0x01, 0x40, 0x01, 0x40,	//C3-1 ~ C3-16
																0x01, 0x40, 0x01, 0x40, //C4-1 ~ C4-16
																0x01, 0x40, 0x01, 0x40, //C5-1 ~ C5-16
																0x01, 0x40, 0x01, 0x40,	//C6-1 ~ C6-16
																0x01, 0x40, 0x01, 0x40,	//C7-1 ~ C7-16 
																0x01, 0x40, 0x01, 0x40,	//C8-1 ~ C8-16
																0x01, 0x01, 0x01, 0x01,	//C9-1 ~ C9-16
															};	

#elif (TYPE1_VAF_OPTION == TYPE1_ANODE_COLOR_RGB)
const uint8_t tabLED_Type1Vaf[36] = {  //Reference SLED1735 Datasheet Type1 Circuit Map
																0x55, 0x55, 0x55, 0x55,	//C1-1 ~ C1-16
																0x00, 0x00, 0x00, 0x00, //C2-1 ~ C2-16 
																0x00, 0x00, 0x00, 0x00,	//C3-1 ~ C3-16
																0x00, 0x00, 0x00, 0x00, //C4-1 ~ C4-16
																0x01, 0x40, 0x01, 0x40, //C5-1 ~ C5-16
																0x00, 0x00, 0x00, 0x00,	//C6-1 ~ C6-16
																0x00, 0x00, 0x00, 0x00,	//C7-1 ~ C7-16
																0x00, 0x00, 0x00, 0x00,	//C8-1 ~ C8-16
																0x55, 0x55, 0x55, 0x55,	//C9-1 ~ C9-16 
															};
#endif


/************************************6*8的点阵************************************/
// 使用PCtoLCD2002软件生成字模
// 设置方法：再工具栏中 “修改点阵大小”栏 修改"当前汉字点阵大小"下拉栏列表的值为9（注意这个下拉列表可以直接填入数字9），
// 修改完成后， 此栏下面会显示 "对应英文点阵大小：8x9"，点击工具栏的设置按钮，把取模走向改为 “逆向”
// 然后再软件底部的下拉栏填入下面的英文字母，工具栏选择字体，注意第一个是空格，然后点击生成字模
//  !"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\]^_'abcdefghijklmnopqrstuvwxyz{|}~
// 字体 Courier
// 上面直接生成的字模会有部分字母显示不全，需要单独调整，^_{}()[]yqpjgQ
const unsigned char F8x9[] PROGMEM =		
{

0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,/*" ",0*/
0x10,0x10,0x10,0x10,0x10,0x10,0x10,0x00,0x10,/*"!",1*/
0x28,0x28,0x28,0x00,0x00,0x00,0x00,0x00,0x00,/*""",2*/
0x50,0x50,0xFC,0x28,0x28,0x28,0x7E,0x14,0x14,/*"#",3*/
0x10,0x38,0x44,0x04,0x38,0x40,0x44,0x38,0x10,/*"$",4*/
0x04,0x8A,0x44,0x20,0x10,0x08,0x44,0xA2,0x40,/*"%",5*/
0x18,0x04,0x04,0x08,0x0C,0x92,0x52,0x22,0xDC,/*"&",6*/
0x10,0x10,0x10,0x00,0x00,0x00,0x00,0x00,0x00,/*"'",7*/
0x40,0x20,0x20,0x10,0x10,0x10,0x20,0x20,0x40,/*"(",8*/
0x08,0x10,0x10,0x20,0x20,0x20,0x10,0x10,0x08,/*")",9*/
0x00,0x00,0x6C,0x38,0xFE,0x38,0x6C,0x00,0x00,/*"*",10*/
0x00,0x00,0x10,0x10,0x10,0xFE,0x10,0x10,0x10,/*"+",11*/
0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x10,/*",",12*/
0x00,0x00,0x00,0x00,0x00,0xFE,0x00,0x00,0x00,/*"-",13*/
0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x10,/*".",14*/
0x00,0x80,0x40,0x20,0x10,0x08,0x04,0x02,0x00,/*"/",15*/
0x38,0x44,0x44,0x44,0x44,0x44,0x44,0x44,0x38,/*"0",16*/
0x10,0x1C,0x10,0x10,0x10,0x10,0x10,0x10,0x7C,/*"1",17*/
0x38,0x44,0x40,0x40,0x20,0x10,0x08,0x04,0x7C,/*"2",18*/
0x38,0x44,0x40,0x40,0x30,0x40,0x40,0x44,0x38,/*"3",19*/
0x20,0x30,0x30,0x28,0x28,0x24,0x7C,0x20,0x70,/*"4",20*/
0x7C,0x04,0x04,0x04,0x3C,0x40,0x40,0x44,0x38,/*"5",21*/
0x30,0x08,0x04,0x04,0x3C,0x44,0x44,0x44,0x38,/*"6",22*/
0x7C,0x44,0x40,0x20,0x20,0x10,0x10,0x08,0x08,/*"7",23*/
0x38,0x44,0x44,0x44,0x38,0x44,0x44,0x44,0x38,/*"8",24*/
0x38,0x44,0x44,0x44,0x78,0x40,0x40,0x20,0x18,/*"9",25*/
0x00,0x00,0x00,0x10,0x00,0x00,0x00,0x00,0x10,/*":",26*/
0x00,0x00,0x00,0x10,0x00,0x00,0x00,0x00,0x10,/*";",27*/
0x00,0x00,0x20,0x10,0x08,0x04,0x08,0x10,0x20,/*"<",28*/
0x00,0x00,0x00,0x7C,0x00,0x7C,0x00,0x00,0x00,/*"=",29*/
0x00,0x00,0x08,0x10,0x20,0x40,0x20,0x10,0x08,/*">",30*/
0x38,0x44,0x40,0x40,0x20,0x10,0x10,0x00,0x10,/*"?",31*/
0x78,0x84,0xB2,0xAA,0xAA,0xAA,0x72,0x04,0x38,/*"@",32*/
0x18,0x10,0x10,0x28,0x28,0x44,0x7C,0x44,0xEE,/*"A",33*/
0x7E,0x84,0x84,0x84,0x7C,0x84,0x84,0x84,0x7E,/*"B",34*/
0x78,0x84,0x02,0x02,0x02,0x02,0x02,0x84,0x78,/*"C",35*/
0x3E,0x44,0x84,0x84,0x84,0x84,0x84,0x44,0x3E,/*"D",36*/
0xFE,0x84,0x04,0x24,0x3C,0x24,0x04,0x84,0xFE,/*"E",37*/
0xFE,0x84,0x04,0x24,0x3C,0x24,0x04,0x04,0x1E,/*"F",38*/
0x78,0x84,0x02,0x02,0x02,0xE2,0x82,0x84,0x78,/*"G",39*/
0xEE,0x44,0x44,0x44,0x7C,0x44,0x44,0x44,0xEE,/*"H",40*/
0x7C,0x10,0x10,0x10,0x10,0x10,0x10,0x10,0x7C,/*"I",41*/
0x78,0x20,0x20,0x20,0x20,0x20,0x22,0x22,0x1C,/*"J",42*/
0xCE,0x44,0x24,0x24,0x14,0x1C,0x24,0x44,0xCE,/*"K",43*/
0x3E,0x08,0x08,0x08,0x08,0x08,0x08,0x88,0xFE,/*"L",44*/
0xC6,0x44,0x6C,0x6C,0x54,0x54,0x44,0x44,0xEE,/*"M",45*/
0xE6,0x44,0x4C,0x4C,0x54,0x64,0x64,0x44,0x4E,/*"N",46*/
0x38,0x44,0x82,0x82,0x82,0x82,0x82,0x44,0x38,/*"O",47*/
0x7E,0x84,0x84,0x84,0x7C,0x04,0x04,0x04,0x1E,/*"P",48*/
0x38,0x44,0x82,0x82,0x82,0x44,0x38,0x30,0xCC,/*"Q",49*/
0x7E,0x84,0x84,0x84,0x7C,0x24,0x24,0x44,0xCE,/*"R",50*/
0x7C,0x82,0x02,0x02,0x7C,0x80,0x80,0x82,0x7C,/*"S",51*/
0xFE,0x92,0x10,0x10,0x10,0x10,0x10,0x10,0x38,/*"T",52*/
0xEE,0x44,0x44,0x44,0x44,0x44,0x44,0x44,0x38,/*"U",53*/
0xEE,0x44,0x44,0x44,0x28,0x28,0x28,0x10,0x10,/*"V",54*/
0xEE,0x44,0x44,0x44,0x54,0x54,0x54,0x28,0x28,/*"W",55*/
0xEE,0x44,0x28,0x28,0x10,0x28,0x28,0x44,0xEE,/*"X",56*/
0xEE,0x44,0x44,0x28,0x28,0x10,0x10,0x10,0x38,/*"Y",57*/
0xFE,0x42,0x20,0x20,0x10,0x08,0x08,0x84,0xFE,/*"Z",58*/
0x70,0x10,0x10,0x10,0x10,0x10,0x10,0x10,0x70,/*"[",59*/
0x00,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x00,/*"\",60*/
0x38,0x20,0x20,0x20,0x20,0x20,0x20,0x20,0x38,/*"]",61*/
0x10,0x28,0x44,0x00,0x00,0x00,0x00,0x00,0x00,/*"^",62*/
0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x00,0xFF,/*"_",63*/
0x10,0x10,0x10,0x00,0x00,0x00,0x00,0x00,0x00,/*"'",64*/
0x00,0x00,0x00,0x3C,0x40,0x7C,0x42,0x42,0xBC,/*"a",65*/
0x06,0x04,0x04,0x7C,0x84,0x84,0x84,0x84,0x7E,/*"b",66*/
0x00,0x00,0x00,0x7C,0x82,0x02,0x02,0x82,0x7C,/*"c",67*/
0x60,0x40,0x40,0x7C,0x42,0x42,0x42,0x42,0xFC,/*"d",68*/
0x00,0x00,0x00,0x7C,0x82,0xFE,0x02,0x82,0x7C,/*"e",69*/
0x30,0x08,0x08,0x3C,0x08,0x08,0x08,0x08,0x3C,/*"f",70*/
0xD8,0x66,0x42,0x42,0x66,0x58,0x40,0x42,0x3C,/*"g",71*/
0x06,0x04,0x04,0x34,0x4C,0x44,0x44,0x44,0xEE,/*"h",72*/
0x10,0x00,0x00,0x1C,0x10,0x10,0x10,0x10,0x7C,/*"i",73*/
0x20,0x00,0x38,0x20,0x20,0x20,0x20,0x20,0x1C,/*"j",74*/
0x06,0x04,0x04,0x64,0x24,0x14,0x1C,0x24,0xC6,/*"k",75*/
0x18,0x10,0x10,0x10,0x10,0x10,0x10,0x10,0x7C,/*"l",76*/
0x00,0x00,0x00,0x2E,0x54,0x54,0x54,0x54,0xD6,/*"m",77*/
0x00,0x00,0x00,0x36,0x4C,0x44,0x44,0x44,0xEE,/*"n",78*/
0x00,0x00,0x00,0x7C,0x82,0x82,0x82,0x82,0x7C,/*"o",79*/
0x36,0xCC,0x84,0x84,0xCC,0x34,0x04,0x04,0x04,/*"p",80*/
0xFC,0x42,0x42,0x42,0x42,0x7C,0x40,0x40,0xE0,/*"q",81*/
0x00,0x00,0x00,0x6E,0x98,0x08,0x08,0x08,0x3E,/*"r",82*/
0x00,0x00,0x00,0x7C,0x82,0x1C,0x60,0x82,0x7C,/*"s",83*/
0x00,0x08,0x08,0x3C,0x08,0x08,0x08,0x48,0x30,/*"t",84*/
0x00,0x00,0x00,0x66,0x44,0x44,0x44,0x64,0xD8,/*"u",85*/
0x00,0x00,0x00,0xEE,0x44,0x44,0x28,0x28,0x10,/*"v",86*/
0x00,0x00,0x00,0xEE,0x44,0x54,0x54,0x28,0x28,/*"w",87*/
0x00,0x00,0x00,0xEE,0x44,0x38,0x38,0x44,0xEE,/*"x",88*/
0x00,0xEE,0x44,0x44,0x28,0x28,0x10,0x10,0x0C,/*"y",89*/
0x00,0x00,0x00,0x7E,0x22,0x10,0x08,0x44,0x7E,/*"z",90*/
0x60,0x10,0x10,0x10,0x0C,0x10,0x10,0x10,0x60,/*"{",91*/
0x10,0x10,0x10,0x10,0x10,0x10,0x10,0x10,0x10,/*"|",92*/
0x0C,0x10,0x10,0x10,0x60,0x10,0x10,0x10,0x0C,/*"}",93*/
0x00,0x8C,0x92,0x62,0x00,0x00,0x00,0x00,0x00,/*"~",94*/

};
/*_____ M A C R O S ________________________________________________________*/


/*_____ F U N C T I O N S __________________________________________________*/

/*****************************************************************************
* Function		: LED_Driver_Type1_Init
* Description	: Set Initial Value for SLED1735 (Type1 Matrix)  
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_SledType1Init(void)
{
	uint32_t i;
	//Setting SLED1735 Ram Page to Function Page	
	__LED_SelectFunctionPage;
	// System must go to SW shutdowm mode when initialization
 	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);
	//Setting Matrix Type = Type1
	I2C_W_2BYTE(PICTURE_DISPLAY_REG, mskMATRIX_TYPE_TYPE1);
	//Setting Staggered Delay 	
	I2C_W_2BYTE(STAGGERED_DELAY_REG, ((mskSTD4 & CONST_STD_GROUP4)|(mskSTD3 & CONST_STD_GROUP3)|(mskSTD2 & CONST_STD_GROUP2)|(mskSTD1 & CONST_STD_GROUP1)));
	//Enable Slew Rate control 
	I2C_W_2BYTE(SLEW_RATE_CTL_REG, mskSLEW_RATE_CTL_EN);

	//===============================================================
	//VAF Control settings base on the LED type.
	//================================================================
	#if ((TYPE1_VAF_OPTION == TYPE1_CATHODE_COLOR_RGB)||(TYPE1_VAF_OPTION == TYPE1_ANODE_COLOR_RGB))
	I2C_W_2BYTE(VAF_CTL_REG, (mskVAF2|mskVAF1));
	I2C_W_2BYTE(VAF_CTL_REG2, (mskFORCEVAFCTL_VAFTIMECTL|mskFORCEVAFTIME_CONST|mskVAF3));
	#else
	I2C_W_2BYTE(VAF_CTL_REG, (mskVAF2|mskVAF1));
	I2C_W_2BYTE(VAF_CTL_REG2, (mskFORCEVAFCTL_ALWAYSON|mskVAF3));
	#endif
	//================================================================
	
	//Setting LED driving current = 20mA and Enable current control
	I2C_W_2BYTE(CURRENT_CTL_REG, (mskCURRENT_CTL_EN|CONST_CURRENT_STEP_20mA));	
	
	//Init Frame1Page(Clear all Ram)
	LED_Type124ClearFrame1Page();
	
	//======================================================//
	//Init Type1 FrameVAFPage : Single R/G/B ,              //
	//Anode RGB or Cathode RGB have different VAF settings  //
	//which can choice by " TYPE1_VAF_OPTION ".             //
	//======================================================//	
	__LED_SelectLedVafPage;
	for( i = 0; i< TYPE1_VAF_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1Vaf[i];
	}
	I2C_W_NBYTE(TYPE1_VAF_FRAME_FIRST_ADDR, TYPE1_VAF_FRAME_LENGTH);	
	
	//After initialization , system back to SW Normal mode.
	__LED_SelectFunctionPage;	
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);		
}

/*****************************************************************************
* Function		: LED_SledType1Fun1 : Column Scan
* Description	: Column by Column Light on LED Panel 
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_SledType1Fun1(void)
{
	uint32_t i;
	// System must go to SW shutdowm mode
	__LED_SelectFunctionPage;
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);
	
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);

	//System back to SW Normal mode.		
	__LED_SelectFunctionPage;	
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);	
	//===============================//
	//Start Function1 light on Flow  //
	//===============================//
	//Write Frame1Page LED CTL Register:
	//mskLED_FRAME_REG_ADDR means Frame1Page Location address ,
	//mskLED_FRAME_REG_DATA means each bits mapping to one LED. 
	__LED_SelectFrame1Page;	
	//Set Address= 0x00, Value=0xFF , Set Address= 0x01, Value=0xFF
	//Turn On column 1 of LED panel
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x00), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x01), (mskLED_FRAME_REG_DATA & 0xFF));	
	UT_DelayNms(500);	
	
	//Turn Off  column 1 of LED panel, and turn on current column 2 
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x00), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x01), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x02), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x03), (mskLED_FRAME_REG_DATA & 0xFF));	
	UT_DelayNms(500);	
	
	//Turn Off  column 2 of LED panel, and turn on current column 3 
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x02), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x03), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x04), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x05), (mskLED_FRAME_REG_DATA & 0xFF));	
	UT_DelayNms(500);	
	
	//Turn Off  column 3 of LED panel, and turn on current column 4  
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x04), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x05), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x06), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x07), (mskLED_FRAME_REG_DATA & 0xFF));	
	UT_DelayNms(500);
	
	//Turn Off  column 4 of LED panel, and turn on current column 5 	
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x06), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x07), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x08), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x09), (mskLED_FRAME_REG_DATA & 0xFF));	
	UT_DelayNms(500);
	
	//Turn Off  column 5 of LED panel, and turn on current column 6 		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x08), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x09), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0A), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0B), (mskLED_FRAME_REG_DATA & 0xFF));	
	UT_DelayNms(500);	

	//Turn Off  column 6 of LED panel, and turn on current column 7 
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0A), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0B), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0C), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0D), (mskLED_FRAME_REG_DATA & 0xFF));
	UT_DelayNms(500);	
	
	//Turn Off  column 7 of LED panel, and turn on current column 8 	
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0C), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0D), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0E), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0F), (mskLED_FRAME_REG_DATA & 0xFF));
	UT_DelayNms(500);	
	
	//Turn Off  column 8 of LED panel, and turn on current column 9 		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0E), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0F), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x10), (mskLED_FRAME_REG_DATA & 0xFF));
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x11), (mskLED_FRAME_REG_DATA & 0xFF));
	UT_DelayNms(500);	

	//Turn Off  column 9 of LED panel	
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x10), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));		
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x11), (mskLED_FRAME_REG_DATA & TYPE1_LED_FRAME_CLR_DATA));	
}


/*****************************************************************************
* Function		: LED_SledType1Fun2 : Blink
* Description	: All LED of the Panel Blink 
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_SledType1Fun2(void)
{
	uint32_t i;
	
	// System must go to SW shutdowm mode when Enable Blink Registers  
	__LED_SelectFunctionPage;
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);	
	
	//==============================//
	//Turn On Blink Funtion					//
	//==============================//	
	I2C_W_2BYTE(DISPLAY_OPTION_REG, (mskBLINK_FRAME_300|mskBLINK_EN|(mskBLINK_PERIOD_TIME_CONST & 0x03)));
	
	//==============================//
	//Turn Off All LED  (Frame1Page)//
	//==============================//
	__LED_SelectFrame1Page;
		for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=============================================//
	//Turn On All Blink Control bits  (Frame1Page) //
	//=============================================//
	for( i = 0; i< TYPE1_BLINK_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_BLINK_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_BLINK_FRAME_FIRST_ADDR, TYPE1_BLINK_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);
	
	//After Setting Blink Registers,system back to SW Normal mode.		
	__LED_SelectFunctionPage;	
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);	
	
	//=================================//
	//Delay for Blink Frame Data ready //
	//=================================//
	UT_DelayNms(5);
	
	//==============================//
	//Turn On All LED  (Frame1Page) //
	//==============================//
	__LED_SelectFrame1Page;
		for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//===================================//	
	//Delay for observing Blink function //
	//===================================//
	UT_DelayNms(5250);	
	
	//==============================//
	//Turn Off Blink Funtion				//
	//==============================//		
	__LED_SelectFunctionPage;
	//Disable Blink	
	I2C_W_2BYTE(DISPLAY_OPTION_REG, (mskBLINK_FRAME_300|mskBLINK_DIS|(mskBLINK_PERIOD_TIME_CONST & 0x03)));
	
}	

/*****************************************************************************
* Function		: LED_SledType1Fun3 : Single Scan
* Description	: Single LED move on the Panel  
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_SledType1Fun3(void)
{
	uint32_t i, j , x;
	
	// System must go to SW shutdowm mode 		
	__LED_SelectFunctionPage;
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);	
	
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);

	//System back to SW Normal mode.		
	__LED_SelectFunctionPage;	
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);
	
	//===============================//
	//		Start Function3  Flow 		 //
	//===============================//	
	__LED_SelectFrame1Page;	
	//i loop for the Type1 LED control Registers' address
	for(i=0; i<TYPE1_LED_FRAME_LENGTH ; i++)
	{
		x = 0x01;	
		//j loop for 8 LEDs ( a column of Matrix A/Matrix B)
		for(j=0; j<8 ; j++)
		{
			I2C_W_2BYTE(i, x);			//turn on one LED
			x = (x<<1);
			UT_DelayNms(100);				//delay 100ms	
			I2C_W_2BYTE(i, 0);			//turn off current LED			
		}
	}	
}

/*****************************************************************************
* Function		: LED_SledType1Fun4 : Breath
* Description	: All LEDs of the Panel breathe
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_SledType1Fun4(void)
{
	uint32_t i;
	
	// System must go to SW shutdowm mode when Enable Breath Registers  		
	__LED_SelectFunctionPage;
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);		
	
	//==============================//
	//Turn On Breath Funtion				//
	//==============================//	
	//Breath Control 2, Extinguish Time is 7,	Continuous Enable, Breath Enable	
	I2C_W_2BYTE(BREATH_CTL_REG2, (mskBC_CONTINUOUS_BREATH_EN|mskBC_BREATH_EN|(mskBC_EXTINGUISH_TIME_CONST&0x07)));
	//Breath Control,Fade Out/In Time
	I2C_W_2BYTE(BREATH_CTL_REG, ((mskBC_FADE_IN_TIME_CONST&0x07)|(mskBC_FADE_OUT_TIME_CONST&0x70)));	
		
	//==============================//
	//Turn On All LED  (Frame1Page) //
	//==============================//		
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=============================================//
	//Turn Off All Blink Control bits  (Frame1Page)//
	//=============================================//	
	for( i = 0; i< TYPE1_BLINK_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_BLINK_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_BLINK_FRAME_FIRST_ADDR, TYPE1_BLINK_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//	
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);
	
	//After Setting Breath Registers,system back to SW Normal mode.		
	__LED_SelectFunctionPage;	
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);		
	
	//====================================//	
	//Delay for observing Breath function //
	//====================================//	
	UT_DelayNms(12300);	
	
	//==============================//
	//Turn Off Breath Funtion				//
	//==============================//		
	__LED_SelectFunctionPage;
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);		
	
	//Breath Control 2, Extinguish Time is 0,	Continuous Disable, Breath Disable
	I2C_W_2BYTE(BREATH_CTL_REG2, (mskBC_CONTINUOUS_BREATH_DIS|mskBC_BREATH_DIS));
	//Contorl Fade Out/In Time=0
	I2C_W_2BYTE(BREATH_CTL_REG, ((mskBC_FADE_IN_TIME_CONST&0x00)|(mskBC_FADE_OUT_TIME_CONST&0x00)));	
}		


/*****************************************************************************
* Function		: LED_SledType1RGBAnodeFun1
* Description	: RGB LED Turn On
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
/*
void LED_SledType1RGBAnodeFun1(void)
{
	
	uint32_t i;
		
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//	
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);

	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//		
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);
	
	//=======================================//
	//Start Function1 light on RED LED Flow  //
	//=======================================//
	//Write Frame1Page LED CTL Register:
	//mskLED_FRAME_REG_ADDR means Frame1Page Location address ,
	//mskLED_FRAME_REG_DATA means each bits mapping to one LED. 	
	__LED_SelectFrame1Page;	

	//=======================================//
	//			Turn On Red LED Panel					   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1CTLAnodeRed[i];
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	//=========================//	
	//			Delay for 3s		   //
	//=========================//		
	UT_DelayNms(3000);	

	//=======================================//
	//			Turn On Green LED Panel				   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1CTLAnodeGreen[i];
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	//=========================//	
	//			Delay for 3s		   //
	//=========================//		
	UT_DelayNms(3000);		

	//=======================================//
	//			Turn On Blue LED Panel				   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1CTLAnodeBlue[i];
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	//=========================//	
	//			Delay for 3s		   //
	//=========================//	
	UT_DelayNms(3000);	

	//=======================================//
	//			Turn On RGB LED Panel				   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = (tabLED_Type1CTLAnodeRed[i]|tabLED_Type1CTLAnodeGreen[i]|tabLED_Type1CTLAnodeBlue[i]);
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);	
	//=========================//	
	//			Delay for 3s		   //
	//=========================//	
	UT_DelayNms(3000);		
}
*/
/*****************************************************************************
* Function		: LED_SledType1RGBAnodeFun2 : Single Scan
* Description	: RGB LED move on the Panel  
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
/*
void LED_SledType1RGBAnodeFun2(void)
{
	
	uint32_t i;
		
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//		
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0x00(Frame1Page) //
	//=========================================================//		
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);
	
	//===============================//
	//		Start Function3  Flow 		 //
	//===============================//	
	
	__LED_SelectFrame1Page;	
	//i loop for the Type1 RED LED control Registers' address		
	for(i=0; i<TYPE1_RGB_ANODE_PWM_LENGTH ; i++)
	{
			I2C_W_2BYTE(tabLED_Type1PWMCTLAnodeRed[i] , 	TYPE1_PWM_FRAME_MAX_DATA);		//turn on one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLAnodeGreen[i] , TYPE1_PWM_FRAME_MAX_DATA);		//turn on one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLAnodeBlue[i] , 	TYPE1_PWM_FRAME_MAX_DATA);		//turn on one LED
			UT_DelayNms(100);				//delay 100ms	
			I2C_W_2BYTE(tabLED_Type1PWMCTLAnodeRed[i] , 	TYPE1_PWM_FRAME_CLR_DATA);		//turn off one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLAnodeGreen[i] , TYPE1_PWM_FRAME_CLR_DATA);		//turn off one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLAnodeBlue[i] , 	TYPE1_PWM_FRAME_CLR_DATA);		//turn off one LED		
	}	
}
*/
/*****************************************************************************
* Function		: LED_SledType1RGBCathodeFun1
* Description	: RGB LED Turn On
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
/*
void LED_SledType1RGBCathodeFun1(void)
{
	
	uint32_t i;
		
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//	
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);

	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//		
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);
	
	//=======================================//
	//Start Function1 light on RED LED Flow  //
	//=======================================//
	//Write Frame1Page LED CTL Register:
	//mskLED_FRAME_REG_ADDR means Frame1Page Location address ,
	//mskLED_FRAME_REG_DATA means each bits mapping to one LED. 	
	__LED_SelectFrame1Page;	

	//=======================================//
	//			Turn On Red LED Panel					   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1CTLCathodeRed[i];
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	//=========================//	
	//			Delay for 3s		   //
	//=========================//		
	UT_DelayNms(3000);	

	//=======================================//
	//			Turn On Green LED Panel				   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1CTLCathodeGreen[i];
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	//=========================//	
	//			Delay for 3s		   //
	//=========================//		
	UT_DelayNms(3000);		

	//=======================================//
	//			Turn On Blue LED Panel				   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = tabLED_Type1CTLCathodeBlue[i];
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	//=========================//	
	//			Delay for 3s		   //
	//=========================//	
	UT_DelayNms(3000);	

	//=======================================//
	//			Turn On RGB LED Panel				   //
	//=======================================//	
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = (tabLED_Type1CTLCathodeRed[i]|tabLED_Type1CTLCathodeGreen[i]|tabLED_Type1CTLCathodeBlue[i]);
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);	
	//=========================//	
	//			Delay for 3s		   //
	//=========================//	
	UT_DelayNms(3000);		
}
*/
/*****************************************************************************
* Function		: LED_SledType1RGBCathodeFun2 : Single Scan
* Description	: RGB LED move on the Panel  
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
/*
void LED_SledType1RGBCathodeFun2(void)
{
	
	uint32_t i;
		
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//		
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0x00(Frame1Page) //
	//=========================================================//		
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);
	
	//===============================//
	//		Start Function3  Flow 		 //
	//===============================//	
	
	__LED_SelectFrame1Page;	
	//i loop for the Type1 RED LED control Registers' address		
	for(i=0; i<TYPE1_RGB_CATHODE_PWM_LENGTH ; i++)
	{
			I2C_W_2BYTE(tabLED_Type1PWMCTLCathodeRed[i] , 	TYPE1_PWM_FRAME_MAX_DATA);		//turn on one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLCathodeGreen[i] , TYPE1_PWM_FRAME_MAX_DATA);		//turn on one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLCathodeBlue[i] , 	TYPE1_PWM_FRAME_MAX_DATA);		//turn on one LED
			UT_DelayNms(100);				//delay 100ms	
			I2C_W_2BYTE(tabLED_Type1PWMCTLCathodeRed[i] , 	TYPE1_PWM_FRAME_CLR_DATA);		//turn off one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLCathodeGreen[i] , TYPE1_PWM_FRAME_CLR_DATA);		//turn off one LED
			I2C_W_2BYTE(tabLED_Type1PWMCTLCathodeBlue[i] , 	TYPE1_PWM_FRAME_CLR_DATA);		//turn off one LED		
	}	
}
*/
/*****************************************************************************
* Function		: LED_SledType1ShutDownFun
* Description	: LED Shutdown  
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_SledType1ShutDownFun(void)
{
	
	uint32_t i;
	
	//System into S/W Shutdown	mode		
	__LED_SelectFunctionPage;	
 	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);
	
	//==============================//
	//Turn Off All LED  (Frame1Page)//
	//==============================//
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//into H/W Shutdown			
	__LED_SetShutDownPinLow	
	
	//==============================//
	//H/W shutdown mode							//
	//==============================//
	UT_DelayNms(1000);				//delay 1000ms			
	//leave H/W Shutdown
	__LED_SetShutDownPinHigh
	UT_DelayNx10us(20);				//delay 200us	
	
	//==============================//
	//Turn On All LED  (Frame1Page)//
	//==============================//
	/*	
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	*/	

	//System leave S/W Shutdown	mode, return Normal mode		
	__LED_SelectFunctionPage;	
 	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);	
	UT_DelayNx10us(20);				//delay 200us		
}


/*****************************************************************************
* Function		: LED_SledType1Fun1 : Column Scan
* Description	: Column by Column Light on LED Panel 
* Input			: None
* Output		: None
* Return		: None
* Note			: None
*****************************************************************************/
void LED_showChar(char c)
{
	uint32_t i;
	char F8x9Char;
	// System must go to SW shutdowm mode
	__LED_SelectFunctionPage;
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_SHUT_DOWN_MODE);
	
	//=====================================//
	//Clear LED CTL Registers (Frame1Page) //
	//=====================================//
	__LED_SelectFrame1Page;
	for( i = 0; i< TYPE1_LED_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_LED_FRAME_CLR_DATA;
	}
	I2C_W_NBYTE(TYPE1_LED_FRAME_FIRST_ADDR, TYPE1_LED_FRAME_LENGTH);
	
	//=========================================================//
	//SET PWM CTL Registers Value =0xFF(Max Value, Frame1Page) //
	//=========================================================//
	for( i = 0; i< TYPE1_PWM_FRAME_LENGTH ; i++)
	{
		bI2C_MasTxData[i+1] = TYPE1_PWM_FRAME_MAX_DATA;
	}
	I2C_W_NBYTE(TYPE1_PWM_FRAME_FIRST_ADDR, TYPE1_PWM_FRAME_LENGTH);

	//System back to SW Normal mode.		
	__LED_SelectFunctionPage;	
	I2C_W_2BYTE(SW_SHUT_DOWN_REG, mskSW_NORMAL_MODE);	
	//===============================//
	//Start Function1 light on Flow  //
	//===============================//
	//Write Frame1Page LED CTL Register:
	//mskLED_FRAME_REG_ADDR means Frame1Page Location address ,
	//mskLED_FRAME_REG_DATA means each bits mapping to one LED. 
	__LED_SelectFrame1Page;	
	//Set Address= 0x00, Value=0xFF , Set Address= 0x01, Value=0xFF
	//Turn On column 1 of LED panel
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 0);
	Serial.print("0:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x00), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x01), (mskLED_FRAME_REG_DATA & 0x00));	
	UT_DelayNms(2);	
	
	//turn on current column 2 
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 1);
	Serial.print("1:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x02), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x03), (mskLED_FRAME_REG_DATA & 0x00));	
	UT_DelayNms(2);	
	
	//turn on current column 3 
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 2);
	Serial.print("2:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x04), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x05), (mskLED_FRAME_REG_DATA & 0x00));	
	UT_DelayNms(2);	
	
	//turn on current column 4  
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 3);
	Serial.print("3:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x06), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x07), (mskLED_FRAME_REG_DATA & 0x3E));	
	UT_DelayNms(2);
	
	//turn on current column 5 	
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 4);
	Serial.print("4:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x08), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x09), (mskLED_FRAME_REG_DATA & 0x1E));	
	UT_DelayNms(2);
	
	//turn on current column 6 		
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 5);
	Serial.print("5:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0A), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0B), (mskLED_FRAME_REG_DATA & 0x62));	
	UT_DelayNms(2);	

	//turn on current column 7 
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 6);
	Serial.print("6:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0C), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0D), (mskLED_FRAME_REG_DATA & 0x7E));
	UT_DelayNms(2);	
	
	//turn on current column 8 	
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 7);
	Serial.print("7:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0E), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x0F), (mskLED_FRAME_REG_DATA & 0x00));
	UT_DelayNms(2);	
	
	//turn on current column 9 		
	F8x9Char =  pgm_read_byte_near(F8x9 + (c-' ')*9 + 8);
	Serial.print("8:");Serial.println(F8x9Char,HEX);
	I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x10), (mskLED_FRAME_REG_DATA & F8x9Char));
	//I2C_W_2BYTE((mskLED_FRAME_REG_ADDR & 0x11), (mskLED_FRAME_REG_DATA & 0x00));
	UT_DelayNms(2);	
}

