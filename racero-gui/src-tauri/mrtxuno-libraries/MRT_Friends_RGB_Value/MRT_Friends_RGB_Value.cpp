/*
 * @Author: 郭巧
 * @Date: 2021-06-25 15:32:17
 * @LastEditors: 郭巧
 * @LastEditTime: 2021-06-25 15:44:12
 * @Description: file content
 * @FilePath: \tcs34725_Test2c:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_RGB_Value.cpp
 */
#include "MRT_Friends_RGB_Value.h"

#define MAX_LED 2
Adafruit_NeoPixel strip = Adafruit_NeoPixel(MAX_LED, OUT4, NEO_RGB + NEO_KHZ800);
void RGB_init(void)
{
	strip.begin();
	strip.show();
}
void setRGBValue(int Inputp, int red, int green, int blue, int onff)
{

	if (onff == 0)
	{
		for (uint16_t i = 0; i < strip.numPixels(); i++)
		{
			strip.setPixelColor(i, strip.Color(0, 0, 0));
			strip.show();
		}	
	}
	else
	{
		for (uint16_t i = 0; i < strip.numPixels(); i++)
		{
			strip.setPixelColor(i, strip.Color(green, red, blue));
			strip.show();
		}
	}
}
// void setRGBValue(int Inputp,int red,int green,int blue){
//     int Inputp1;
// 	if(Inputp==4||Inputp==10)
// 	{
// 		Inputp1=1;
// 	}
// 	if(Inputp==45||Inputp==8)
// 	{
// 		Inputp1=2;
// 	}
// 	if(Inputp==6||Inputp==25)
// 	{
// 		Inputp1=3;
// 	}
// 	if(Inputp==7||Inputp==28)
// 	{
// 		Inputp1=4;
// 	}
// 	switch (Inputp1)
// 		{
// 		case OUT1:  for(uint16_t i=0; i<strip1.numPixels(); i++){
//                         strip1.setPixelColor(i,strip1.Color(green,red,blue));
// 		                strip1.show();
// 		            }
// 		      break;
//         case OUT2:  for(uint16_t i=0; i<strip2.numPixels(); i++){
//                         strip2.setPixelColor(i,strip2.Color(green,red,blue));
// 		                strip2.show();
// 		            }
// 		      break;
// 	    case OUT3: for(uint16_t i=0; i<strip3.numPixels(); i++){
//                         strip3.setPixelColor(i,strip3.Color(green,red,blue));
// 		                strip3.show();
// 		            }
// 		     break;
// 	    case OUT4:
// 		           for(uint16_t i=0; i<strip4.numPixels(); i++){
//                         strip4.setPixelColor(i,strip4.Color(green,red,blue));
// 		                strip4.show();
// 		            }
// 		     break;
// 	    default: break;
// 	}
// }
