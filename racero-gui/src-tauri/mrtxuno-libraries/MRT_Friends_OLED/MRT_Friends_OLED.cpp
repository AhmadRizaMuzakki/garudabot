//////////////////////////////////////////////////////////////////////////////////
//深圳达远显示技术有限公司
//******************************************************************************/

#include "MRT_Friends_OLED.h"
#include "MRT_Friends_OLEDFont.h"	// 因为这个头文件只能被本文件包含，所以写在cpp文件中
#include "MRT_Friends.h"
#include "SoftwareWire.h"
#include <stdio.h> 

#define OLED_SIMU_SCL   ULTRASONIC_ECHO_PIN
#define OLED_SIMU_SDA   ULTRASONIC_TRIG_PIN

bool use_hardware_iic = true;
SoftwareWire *oled_simu_iic;


void use_simu_iic(void)
{
	use_hardware_iic = false;
	oled_simu_iic = new SoftwareWire(OLED_SIMU_SDA, OLED_SIMU_SCL);
}
//============================以下为通讯方式子程序=========================

/**********************************************
//IIC Start
**********************************************/

#ifdef MODE_IIC //串口IIC

void IIC_Start()
{

	OLED_SCLK_Set();
	OLED_SDIN_Set();
	OLED_SDIN_Clr();
	OLED_SCLK_Clr();
}

/**********************************************
//IIC Stop
**********************************************/
void IIC_Stop()
{
	OLED_SCLK_Set();
	OLED_SDIN_Clr();
	OLED_SDIN_Set();
}
/**********************************************
//IIC ACK
**********************************************/
void IIC_Wait_Ack()
{
	OLED_SCLK_Set();
	OLED_SCLK_Clr();
}
/**********************************************
// IIC Write byte
**********************************************/

void Write_IIC_Byte(unsigned char IIC_Byte)
{
	unsigned char i;
	unsigned char m, da;
	da = IIC_Byte;
	OLED_SCLK_Clr();
	for (i = 0; i < 8; i++)
	{
		m = da;
		m = m & 0x80;
		if (m == 0x80)
		{
			OLED_SDIN_Set();
		}
		else
			OLED_SDIN_Clr();
		da = da << 1;
		OLED_SCLK_Set();
		OLED_SCLK_Clr();
	}
}
/**********************************************
// IIC Write Command
**********************************************/
void Write_IIC_Command(unsigned char IIC_Command)
{
	if (use_hardware_iic)
	{
		Wire.beginTransmission(0x3C);
		Wire.write(0x00);
		Wire.write(IIC_Command);
		if (Wire.endTransmission() != 0)
		{
			Serial.println("IIC ERROR!");
		}
	}
	else
	{
		// 使用模拟IIC
		oled_simu_iic->beginTransmission(0x3C);
		oled_simu_iic->write(0x00);
		oled_simu_iic->write(IIC_Command);
		oled_simu_iic->endTransmission();
	}
}
/**********************************************
// IIC Write Data
**********************************************/
void Write_IIC_Data(unsigned char IIC_Data)
{
	if (use_hardware_iic)
	{
		Wire.beginTransmission(0x3C);
		Wire.write(0x40);
		Wire.write(IIC_Data);
		if (Wire.endTransmission() != 0)
		{
			Serial.println("IIC ERROR!");
		}
	}
	else
	{
		// 使用模拟IIC
		oled_simu_iic->beginTransmission(0x3C);
		oled_simu_iic->write(0x40);
		oled_simu_iic->write(IIC_Data);
		oled_simu_iic->endTransmission();
	}
}

void OLED_WR_Byte(u8 dat, u8 cmd)
{
	if (cmd)
	{
		Write_IIC_Data(dat);
	}
	else
	{
		Write_IIC_Command(dat);
	}
}
#endif

//==========================以下子程序模式为PAGE 模式（20H 02H）===============================

void OLED_Set_Pos(unsigned char x, unsigned char y)
{
	OLED_WR_Byte(0xb0 + y, OLED_CMD);
	OLED_WR_Byte((((x + COL_OFFSET) & 0xf0) >> 4) | 0x10, OLED_CMD);
	OLED_WR_Byte(((x + COL_OFFSET) & 0x0f), OLED_CMD);
}
//开启OLED显示
void OLED_Display_On(void)
{
	OLED_WR_Byte(0X8D, OLED_CMD); //SET DCDC命令
	OLED_WR_Byte(0X94, OLED_CMD); //DCDC ON
	OLED_WR_Byte(0XAF, OLED_CMD); //DISPLAY ON
}
//关闭OLED显示
void OLED_Display_Off(void)
{
	OLED_WR_Byte(0XAE, OLED_CMD); //DISPLAY OFF
	OLED_WR_Byte(0X8D, OLED_CMD); //SET DCDC命令
	OLED_WR_Byte(0X10, OLED_CMD); //DCDC OFF
}
//清屏函数,清完屏,整个屏幕是黑色的!和没点亮一样!!!
void OLED_Clear(void)
{
	u8 i, n;
	for (i = 0; i < 8; i++)
	{
		OLED_WR_Byte(0xb0 + i, OLED_CMD); //设置页地址
		OLED_WR_Byte(0x00, OLED_CMD);	  //设置显示位置—列低地址
		OLED_WR_Byte(0x10, OLED_CMD);	  //设置显示位置—列高地址
		for (n = 0; n < 128; n++)
			OLED_WR_Byte(0, OLED_DATA);
	} //更新显示
}

//在指定位置显示一个字符,包括部分字符
//x:0~127
//y:0~63
//mode:0,反白显示;1,正常显示
//size:选择字体 16/12
void OLED_ShowChar(u8 x, u8 y, char chr)
{
	unsigned char c = 0, i = 0, readChar = 0;
	c = chr - ' '; //得到偏移后的值
	if (x > Max_Column - 1)
	{
		x = 0;
		y = y + 2;
	}
	if (SIZE == 16)
	{
		OLED_Set_Pos(x, y);
		for (i = 0; i < 8; i++)
		{
			readChar = pgm_read_byte_near(F8X16 + c * 16 + i);
			OLED_WR_Byte(readChar, OLED_DATA);
		}
		OLED_Set_Pos(x, y + 1);
		for (i = 0; i < 8; i++)
		{
			readChar = pgm_read_byte_near(F8X16 + c * 16 + i + 8);
			OLED_WR_Byte(readChar, OLED_DATA);
		}
	}
	else
	{
		OLED_Set_Pos(x, y + 1);
		for (i = 0; i < 6; i++)
		{
			readChar = pgm_read_byte_near(F6x8 + c * 6 + i);
			OLED_WR_Byte(readChar, OLED_DATA);
		}
	}
}
//m^n函数
u32 oled_pow(u8 m, u8 n)
{
	u32 result = 1;
	while (n--)
		result *= m;
	return result;
}
//显示2个数字
//x,y :起点坐标
//len :数字的位数
//size:字体大小
//mode:模式	0,填充模式;1,叠加模式
//num:数值(0~4294967295);
void OLED_ShowNum(u8 x, u8 y, u32 num, u8 len, u8 size)
{
	u8 t, temp;
	u8 enshow = 0;
	for (t = 0; t < len; t++)
	{
		temp = (num / oled_pow(10, len - t - 1)) % 10;
		if (enshow == 0 && t < (len - 1))
		{
			if (temp == 0)
			{
				OLED_ShowChar(x + (size / 2) * t, y, ' ');
				continue;
			}
			else
				enshow = 1;
		}
		OLED_ShowChar(x + (size / 2) * t, y, temp + '0');
	}
}
//显示一个字符号串
void OLED_ShowString(u8 x, u8 y, char *chr)
{
	unsigned char j = 0;
	while (chr[j] != '\0')
	{
		OLED_ShowChar(x, y, chr[j]);
		x += 8;
		if (x > Max_Column - 8)
		{
			x = 0;
			y += 2;
		}
		j++;
	}
}
//显示汉字
void OLED_ShowCHinese(u8 x, u8 y, u8 no)
{
	u8 t, adder = 0;
	OLED_Set_Pos(x, y);
	for (t = 0; t < 16; t++)
	{
		OLED_WR_Byte(Hzk[2 * no][t], OLED_DATA);
		adder += 1;
	}
	OLED_Set_Pos(x, y + 1);
	for (t = 0; t < 16; t++)
	{
		OLED_WR_Byte(Hzk[2 * no + 1][t], OLED_DATA);
		adder += 1;
	}
}
/***********功能描述：显示显示BMP图片128×64起始点坐标(x,y),x的范围0～127，y为页的范围0～7*****************/
void OLED_DrawBMP(unsigned char x0, unsigned char y0, unsigned char x1, unsigned char y1, unsigned char BMP[])
{
	unsigned int j = 0;
	unsigned char x, y;

	if (y1 % 8 == 0)
		y = y1 / 8;
	else
		y = y1 / 8 + 1;
	for (y = y0; y < y1; y++)
	{
		OLED_Set_Pos(x0, y);
		for (x = x0; x < x1; x++)
		{
			OLED_WR_Byte(BMP[j++], OLED_DATA);
		}
	}
}
//==================================以上为显示内容子程序===========================================

void OLED_IO_Init(void)
{
}

/**
 * @brief 
 * 
 * @param select 1 选择硬件IIC，OLED屏幕接在多功能口1或者多功能口2
 * 				 2 选择软件IIC，OLED屏幕接在超声波口，注意需要改线
 */
void OLED_Init(int select)
{
	if (select == 1)
		Wire.begin();
	else
		use_simu_iic();

	OLED_RST_Set();
	delay_ms(1);
	OLED_RST_Clr();
	delay_ms(1);
	OLED_RST_Set();
	delay_ms(1);

	OLED_WR_Byte(0xae, OLED_CMD); //display off
	OLED_WR_Byte(0x00, OLED_CMD); //set lower column address
	OLED_WR_Byte(0x10, OLED_CMD); //set higher column address
	OLED_WR_Byte(0x40, OLED_CMD); //set display start line
	OLED_WR_Byte(0xb0, OLED_CMD); //set page address
	OLED_WR_Byte(0x81, OLED_CMD); //contract control
	OLED_WR_Byte(0xb3, OLED_CMD); //normal mode (type brightness)
#if 0
	OLED_WR_Byte(0xa0, OLED_CMD); //set segment remap//a1,c8,20<==> a0,c0,00
	OLED_WR_Byte(0xc0, OLED_CMD); //com scan direction//a1,c8,20<==> a0,c0,00
#else
	OLED_WR_Byte(0xa0, OLED_CMD); //set segment remap//a1,c8,20<==> a0,c0,00
	OLED_WR_Byte(0xc0, OLED_CMD); //com scan direction//a1,c8,20<==> a0,c0,00
#endif
	OLED_WR_Byte(0xa6, OLED_CMD); //
	OLED_WR_Byte(0xa8, OLED_CMD); //multiplex ratio
	OLED_WR_Byte(0x1f, OLED_CMD); //32 duty
	OLED_WR_Byte(0xd3, OLED_CMD); //set display offset
	OLED_WR_Byte(0x00, OLED_CMD); //  a1,c8,20<==> a0,c0,00
	OLED_WR_Byte(0xd5, OLED_CMD); //set osc division
	OLED_WR_Byte(0xc1, OLED_CMD); //105Hz
	OLED_WR_Byte(0xd9, OLED_CMD); //set pre-charge period
	OLED_WR_Byte(0x1f, OLED_CMD);
	OLED_WR_Byte(0xda, OLED_CMD); //set COM pins
	OLED_WR_Byte(0x00, OLED_CMD);
	OLED_WR_Byte(0xdb, OLED_CMD); //set Vcomh
	OLED_WR_Byte(0x30, OLED_CMD); //set Vcomh=0.83*Vcc
	OLED_WR_Byte(0x8d, OLED_CMD); //charge Pump Setting
	OLED_WR_Byte(0x94, OLED_CMD); // Set up VCC=8.5V
	OLED_Clear();
	OLED_WR_Byte(0xAf, OLED_CMD); /*display ON*/
}

//延时nms
//注意nms的范围
//SysTick->LOAD为24位寄存器,所以,最大延时为:
//nms<=0xffffff*8*1000/SYSCLK
//SYSCLK单位为Hz,nms单位为ms
//对72M条件下,nms<=1864
void delay_ms(u16 nms)
{
	delay(nms);
}

// 显示一个字符号串
// OLED的分辨率是128*32
/**
 * @param x x坐标 1到16
 * @param y y坐标 1和2
 */
void OLED_DisplayString(u8 x, u8 y, char *chr)
{
	u8 coorX,coorY;
	coorX = (x-1) * 8; // 字体宽度是8
	coorY = y==1? 0:2; // 字体高度是16,OLED的纵坐标一个y代表8个像素
	OLED_ShowString(coorX,coorY,chr);
}

void OLED_DisplayFloat(u8 x, u8 y, float num)
{
	char chr[16];
	// sprintf(chr, "%f", num);	// arduino不能用sprintf打印浮点数
	/*
	 * 第二个参数width 是数值整体宽度，如果实际的数值更宽，将会突破
	 * 第三个参数是小数位的位数
	 */
	dtostrf(num,1,4,chr);
	// Serial.print("chr:");Serial.println(chr);
	OLED_DisplayString(x,y,chr);
}

void OLED_DisplayNum(u8 x, u8 y, long num)
{
	char chr[16];
	sprintf(chr, "%ld", num);	// arduino不能用sprintf打印浮点数
	Serial.print("intNum:");Serial.println(chr);
	OLED_DisplayString(x,y,chr);
}

//xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
void OLED_UpdateSCR(u8 picnum)
{
    switch (picnum)
    {
    case 0:
        for (int i = 0; i < page_size; i++)
        {
            OLED_WR_Byte(0xb0 + i, OLED_CMD);                          //设置页地址
            OLED_WR_Byte(((COL_OFFSET & 0xf0) >> 4) | 0x10, OLED_CMD); //设置显示位置—列高地址
            OLED_WR_Byte((COL_OFFSET & 0x0f), OLED_CMD);               //设置显示位置—列低地址
            for (int n = 0; n < Max_Column / 2; n++)
            {
                if (n % 2 == 0)
                {
                    OLED_WR_Byte(0xcc, OLED_DATA);
                    OLED_WR_Byte(0xcc, OLED_DATA);
                }
                else
                {
                    OLED_WR_Byte(0x33, OLED_DATA);
                    OLED_WR_Byte(0x33, OLED_DATA);
                }
            }
        }
        break;

    case 1:
        for (int i = 0; i < page_size; i++)
        {
            OLED_WR_Byte(0xb0 + i, OLED_CMD);                          //设置页地址
            OLED_WR_Byte(((COL_OFFSET & 0xf0) >> 4) | 0x10, OLED_CMD); //设置显示位置—列高地址
            OLED_WR_Byte((COL_OFFSET & 0x0f), OLED_CMD);               //设置显示位置—列低地址
            for (int n = 0; n < Max_Column; n++)
            {
                if (n % 2 == 0)
                {
                    OLED_WR_Byte(0xaa, OLED_DATA);
                }
                else
                {
                    OLED_WR_Byte(0x55, OLED_DATA);
                }
            }
        }
        break;

    case 2:
        for (int i = 0; i < page_size; i++)
        {
            OLED_WR_Byte(0xb0 + i, OLED_CMD);                          //设置页地址
            OLED_WR_Byte(((COL_OFFSET & 0xf0) >> 4) | 0x10, OLED_CMD); //设置显示位置—列高地址
            OLED_WR_Byte((COL_OFFSET & 0x0f), OLED_CMD);               //设置显示位置—列低地址
            for (int n = 0; n < Max_Column; n++)
            {
                if (n % 2 == 0)
                {
                    OLED_WR_Byte(0xff, OLED_DATA);
                }
                else
                {
                    OLED_WR_Byte(0x00, OLED_DATA);
                }
            }
        }

        break;
    case 3:
        for (int i = 0; i < page_size; i++)
        {
            OLED_WR_Byte(0xb0 + i, OLED_CMD);                          //设置页地址
            OLED_WR_Byte(((COL_OFFSET & 0xf0) >> 4) | 0x10, OLED_CMD); //设置显示位置—列高地址
            OLED_WR_Byte((COL_OFFSET & 0x0f), OLED_CMD);               //设置显示位置—列低地址
            for (int n = 0; n < Max_Column; n++)
            {
                if (n % 2 == 0)
                {
                    OLED_WR_Byte(0xff, OLED_DATA);
                }
                else
                {
                    OLED_WR_Byte(0xff, OLED_DATA);
                }
            }
        }
        break;
    case 4:
        OLED_Clear();
        //			 	 	 	pic=(unsigned char*)(test2);
        //						for(i=0;i<page_size;i++)
        //						  {
        //						    OLED_WR_Byte (0xb0+i,OLED_CMD);    //设置页地址
        //						    OLED_WR_Byte(((COL_OFFSET&0xf0)>>4)|0x10,OLED_CMD);//设置显示位置—列高地址
        //								OLED_WR_Byte((COL_OFFSET&0x0f),OLED_CMD);  //设置显示位置—列低地址
        //						    for(n=0;n<Max_Column;n++)
        //						    {
        //									temp=(*pic);
        //									OLED_WR_Byte(temp, OLED_DATA);
        //						      pic++;
        //						    }
        //						  }
        OLED_ShowString(40, 0, "P2980x");
        OLED_ShowString(48, 2, "TEST");

        break;
    case 5:
        OLED_Clear();
        OLED_ShowString(0, 0, "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345");
        break;
    default:
        break;
    }
}