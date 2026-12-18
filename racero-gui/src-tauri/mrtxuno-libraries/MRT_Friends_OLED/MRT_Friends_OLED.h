//////////////////////////////////////////////////////////////////////////////////	 
//深圳达远显示技术有限公司
//******************************************************************************/
#ifndef _MRT_FRIENDS_OLED_H
#define _MRT_FRIENDS_OLED_H			  	 

#include <Arduino.h>
#include <Wire.h>

//OLED模式设置

//#define MODE_SPI 
//#define MODE_8080
#define MODE_IIC

//======分辨率==========
#define X_WIDTH 	128
#define Y_WIDTH 	32	  
//---------------------
#define SIZE 16
#define XLevelL		0x00
#define XLevelH		0x10
#define Max_Column	X_WIDTH
#define Max_Row		Y_WIDTH
#define	Brightness	0xFF 
#define page_size Y_WIDTH/8   

#define COL_OFFSET 0  //column offset setting

//-----------------测试LED端口定义---------------- 
#define LED_ON GPIO_ResetBits(GPIOD,GPIO_Pin_2)
#define LED_OFF GPIO_SetBits(GPIOD,GPIO_Pin_2)

//-----------------OLED端口定义---------------- 
//-------------------8080--------------------- 
#ifdef MODE_8080					   
#define OLED_RD_Clr() //RD
#define OLED_RD_Set() 

#define OLED_WR_Clr() //WR
#define OLED_WR_Set() 

#define OLED_RST_Clr() //RES
#define OLED_RST_Set() 

#define OLED_DC_Clr() //DC
#define OLED_DC_Set() 
 		     
#define OLED_CS_Clr()  //CS
#define OLED_CS_Set()  

#define Dataout(x) (GPIOA->ODR)=x
#endif
//-------------------8080 end--------------------- 

//-------------------SPI---------------------
#ifdef MODE_SPI
#if 1
#define OLED_SCLK_Clr() //CLK
#define OLED_SCLK_Set() 

#define OLED_SDIN_Clr() //DIN
#define OLED_SDIN_Set() 

#define OLED_RST_Clr() //RES
#define OLED_RST_Set() 

#define OLED_DC_Clr() //DC
#define OLED_DC_Set() 
 		     
#define OLED_CS_Clr()  //CS
#define OLED_CS_Set()  

#else

#define OLED_SCLK_Clr() //CLK
#define OLED_SCLK_Set() 

#define OLED_SDIN_Clr() //DIN
#define OLED_SDIN_Set() 

#define OLED_RST_Clr() //RES
#define OLED_RST_Set() 

#define OLED_DC_Clr() //DC
#define OLED_DC_Set() 
 		     
#define OLED_CS_Clr()  //CS
#define OLED_CS_Set()  

#endif

#endif
//-------------------SPI END---------------------

//-------------------IIC---------------------
#ifdef MODE_IIC
#define OLED_SCLK_Clr() //CLK
#define OLED_SCLK_Set() 

#define OLED_SDIN_Clr() //DIN
#define OLED_SDIN_Set() 

#define OLED_RST_Clr() //RES
#define OLED_RST_Set() 
#endif
//-------------------IIC END---------------------
#define OLED_PW_OFF()  //external charge off
#define OLED_PW_ON()  //external charge on

#define OLED_CMD  0	//写命令
#define OLED_DATA 1	//写数据

void use_simu_iic(void);

//OLED控制用函数
void OLED_UpdateSCR(u8 picnum);
void OLED_WR_Byte(u8 dat,u8 cmd);	   	
void OLED_Display_On(void);
void OLED_Display_Off(void);	   							   		    
void OLED_Init(int select);
void OLED_Clear(void);
void OLED_DrawPoint(u8 x,u8 y,u8 t);
void OLED_Fill(u8 x1,u8 y1,u8 x2,u8 y2,u8 dot);
void OLED_ShowChar(u8 x,u8 y,char chr);
void OLED_ShowNum(u8 x,u8 y,u32 num,u8 len,u8 size);
void OLED_ShowString(u8 x,u8 y, char *p);	 
void OLED_Set_Pos(unsigned char x, unsigned char y);
void OLED_ShowCHinese(u8 x,u8 y,u8 no);
void OLED_DrawBMP(unsigned char x0, unsigned char y0,unsigned char x1, unsigned char y1,unsigned char BMP[]);
void IIC_Start(void);
void IIC_Stop(void);
void Write_IIC_Command(unsigned char IIC_Command);
void Write_IIC_Data(unsigned char IIC_Data);
void Write_IIC_Byte(unsigned char IIC_Byte);
void IIC_Wait_Ack(void);
void OLED_IO_Init(void);

void delay_ms(u16 nms);
void OLED_DisplayString(u8 x, u8 y, char *chr);
void OLED_DisplayFloat(u8 x, u8 y, float num);
void OLED_DisplayNum(u8 x, u8 y, long num);
void OLED_UpdateSCR(u8 picnum);
#endif  
	 



