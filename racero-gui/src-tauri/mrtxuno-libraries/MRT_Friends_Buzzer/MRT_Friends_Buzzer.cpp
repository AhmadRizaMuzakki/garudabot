/*
 * @Author: your name
 * @Date: 2021-03-05 23:25:54
 * @LastEditTime: 2022-10-14 09:19:21
 * @LastEditors: DESKTOP-H5SE9D0
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friendsc:\Program Files (x86)\Arduino\libraries\MRT_Friends\MRT_Friends_Buzzer.cpp
 */


#include "MRT_Friends_Buzzer.h"

void setBuzzer(int outputp,int state)
{
    switch (outputp)
    {
    case 1:           
        mcp.digitalWrite(OUT1,state);
        digitalWrite_ext(1,state);
        break;
    case 2:
        mcp.digitalWrite(OUT2,state);
        digitalWrite_ext(2,state);
        break;
    case 3:
        mcp.digitalWrite(OUT3,state);
        digitalWrite_ext(3,state);
        break;
    case 4:
        digitalWrite(OUT4,state);
        break;
    case 5:
        mcp.digitalWrite(OUT5,HIGH);
        digitalWrite_ext(5,state);
        break;
    default:
        break;
    }
}

void setBuzzerTone(int outputp, uint16_t frequency, uint16_t duration)
{
    // input parameters: Arduino pin number, frequency in Hz, duration in milliseconds
    //int f[] = {262, 294, 330, 349, 392, 440, 494};
    uint16_t frequencyNew = 0;
    int f[] = {523, 578, 659, 698, 784, 880, 988};
    //int f[] = {1046, 1175, 1318, 1397, 1568, 1760, 1976};
    frequencyNew = f[frequency-1];
    unsigned long halfPeriod= 1000000L/frequencyNew/2; // 以us为单位的周期的一半，一半是波形的占空比是50%
    unsigned long startTime=millis();
    //uint16_t halfPeriodTable[7] = {954,680,541,447,0,0,220};  // 扩展引脚速度慢，延时需要单独与一般引脚的延时校准  
    uint16_t halfPeriodTable[7] = {670,560,460,400,340,280,220};
    while (millis()-startTime< duration) {
        switch (outputp)
        {
        case 1:           
            mcp.digitalWrite(OUT1,HIGH);
			digitalWrite_ext(1,HIGH);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            mcp.digitalWrite(OUT1,LOW);
			digitalWrite_ext(1,LOW);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            // Serial.print("halfPeriod:");
            // Serial.println(halfPeriod/2.0);
            // Serial.print("halfPeriod+:");
            // Serial.println(halfPeriod/(1.7-frequency/10.0));
            break;
        case 2:
            mcp.digitalWrite(OUT2,HIGH);
			digitalWrite_ext(2,HIGH);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            mcp.digitalWrite(OUT2,LOW);
			digitalWrite_ext(2,LOW);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            break;
        case 3:
            mcp.digitalWrite(OUT3,HIGH);
			digitalWrite_ext(3,HIGH);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            mcp.digitalWrite(OUT3,LOW);
			digitalWrite_ext(3,LOW);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            break;
        case 4:
            digitalWrite(OUT4,HIGH);
            delayMicroseconds(halfPeriod);
            digitalWrite(OUT4,LOW);
            delayMicroseconds(halfPeriod);
            break;
        case 5:
            mcp.digitalWrite(OUT5,HIGH);
			digitalWrite_ext(5,HIGH);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            mcp.digitalWrite(OUT5,LOW);
			digitalWrite_ext(5,LOW);
            delayMicroseconds(halfPeriodTable[frequency-1]);
            break;
        case 11:    // 板内蜂鸣器位于arduino的11脚
            digitalWrite(11,HIGH);
            delayMicroseconds(halfPeriod);
            digitalWrite(11,LOW);
            delayMicroseconds(halfPeriod);
            break;
        default:
            break;
        }
    }
}

void setBuzzerFreq(int outputp, uint16_t frequency, uint16_t duration)
{
    unsigned long halfPeriod= 1000000L/frequency/2; // 以us为单位的周期的一半，一半是波形的占空比是50%
    unsigned long startTime=millis();
    while (millis()-startTime< duration) {
        switch (outputp)
        {
        case 1:           
            mcp.digitalWrite(OUT1,HIGH);
			digitalWrite_ext(1,HIGH);
            delayMicroseconds(halfPeriod);
            mcp.digitalWrite(OUT1,LOW);
			digitalWrite_ext(1,LOW);
            delayMicroseconds(halfPeriod);
            // Serial.print("halfPeriod:");
            // Serial.println(halfPeriod/2.0);
            // Serial.print("halfPeriod+:");
            // Serial.println(halfPeriod/(1.7-frequency/10.0));
            break;
        case 2:
            mcp.digitalWrite(OUT2,HIGH);
			digitalWrite_ext(2,HIGH);
            delayMicroseconds(halfPeriod);
            mcp.digitalWrite(OUT2,LOW);
			digitalWrite_ext(2,LOW);
            delayMicroseconds(halfPeriod);
            break;
        case 3:
            mcp.digitalWrite(OUT3,HIGH);
			digitalWrite_ext(3,HIGH);
            delayMicroseconds(halfPeriod);
            mcp.digitalWrite(OUT3,LOW);
			digitalWrite_ext(3,LOW);
            delayMicroseconds(halfPeriod);
            break;
        case 4:
            digitalWrite(OUT4,HIGH);
            delayMicroseconds(halfPeriod);
            digitalWrite(OUT4,LOW);
            delayMicroseconds(halfPeriod);
            break;
        case 5:
            mcp.digitalWrite(OUT5,HIGH);
			digitalWrite_ext(5,HIGH);
            delayMicroseconds(halfPeriod);
            mcp.digitalWrite(OUT5,LOW);
			digitalWrite_ext(5,LOW);
            delayMicroseconds(halfPeriod);
            break;
        case 11:    // 板内蜂鸣器位于arduino的11脚
            digitalWrite(11,HIGH);
            delayMicroseconds(halfPeriod);
            digitalWrite(11,LOW);
            delayMicroseconds(halfPeriod);
            break;
        default:
            break;
        }
    }
}

void setLedBreath(int outputp, int light, uint32_t duration)
{
    duration = duration*1000/255;
    for(int i=0;i<duration;i++)
    {
        digitalWrite(OUT4,HIGH);
        delayMicroseconds(light);
        digitalWrite(OUT4,LOW);
        delayMicroseconds(255-light);
    }

}