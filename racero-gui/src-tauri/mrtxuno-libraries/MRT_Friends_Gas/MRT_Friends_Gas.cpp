/*
 * @Author: 郭巧
 * @Date: 2021-07-07 10:40:42
 * @LastEditors: 郭巧
 * @LastEditTime: 2021-07-07 10:49:06
 * @Description: file content
 * @FilePath: \MRT_Friends_Gasc:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_Gas.cpp
 */
#include "MRT_Friends_Gas.h"

byte getGas(byte Inputp)
{
    int val;
    byte gas_val;
    int duinoPin = convertPinToArduinoPin(Inputp);
    val = analogRead(duinoPin);
    if (val < 220 || val > 1000)
    {
        val = 220;
    }
    gas_val = map(val, 220, 1000, 0, 100);
    return gas_val;
}

bool getGasvalue(byte Inputp, byte num)
{
    int val;
    byte gas_val;
    int duinoPin = convertPinToArduinoPin(Inputp);
    val = analogRead(duinoPin);
    if (val < 220 || val > 1000)
    {
        val = 220;
    }
    gas_val = map(val, 220, 1000, 0, 100);
    if (gas_val >= num)
    {
        return 1;
    }
    else
    {
        return 0;
    }
}