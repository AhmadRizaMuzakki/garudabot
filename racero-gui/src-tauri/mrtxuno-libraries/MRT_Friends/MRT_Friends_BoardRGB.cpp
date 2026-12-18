/*
 * @Author: your name
 * @Date: 2021-03-14 13:05:08
 * @LastEditTime: 2021-12-07 10:09:18
 * @LastEditors: guo qiao
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friendsc:\Program Files (x86)\Arduino\libraries\MRT_Friends\MRT_Friends_BoardRGB.cpp
 */


#include "MRT_Friends_BoardRGB.h"

extern Adafruit_MCP23008 mcp;

/**
 * @description: 控制主板的RGB指示灯
 * @param {int} R   因为RGB灯接着芯片MCP23008的扩展引脚上，无法输出PWM信号，所以暂时参数至支持0和1，就是开和关
 * @param {int} G   类似R,注意0才是开，因为RGB灯是共阳极的。
 * @param {int} B
 * @return {*}
 */
void setBoardRGB(int R,int G,int B)
{
    mcp.digitalWrite(1, B);
    digitalWrite_ext(6,R);
    mcp.digitalWrite(2, G);
    digitalWrite_ext(7,G);
    mcp.digitalWrite(3, R); 
    digitalWrite_ext(8,B);  
}

void power_LED_blink()
{
    setBoardRGB(0,1,1);
    delay(200);
    setBoardRGB(1,1,0);
    delay(200);
    setBoardRGB(0,0,1);
    delay(200);
    setBoardRGB(0,1,0);
    delay(200);
    setBoardRGB(1,0,0);
    delay(200);
    setBoardRGB(0,0,0);
    delay(200);
    setBoardRGB(1,0,1);
    delay(200);
}