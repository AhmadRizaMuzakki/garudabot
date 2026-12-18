/*
 * @Author: guo qiao
 * @Date: 2021-07-02 10:59:18
 * @LastEditors: DESKTOP-H5SE9D0
 * @LastEditTime: 2022-03-23 10:38:12
 * @Description: file content
 */
#include "MRT_Friends_Numeric_Keypad.h"


//获取数字键盘的值
int getNumeric_Keypad_Key(void)
{
  byte c[2];
  int i=0;
  uint16_t data = 0,temp=0;
  // Wire.begin();
  // Wire.beginTransmission(0x44);
  // Wire.write(0x08);
  // Wire.endTransmission();
  Wire.requestFrom(0x40,2);
  while(Wire.available()) {
    c[i] = Wire.read();
    if(i >= 1) i=0;
    else i++;
  }
  data = (c[0] << 4) | (c[1] >> 4);
  // if(data != 0) {
  //    Serial.println(data);
  //    Serial.println(data,BIN);
  // }
  if(data == 0) return 12;
  for(i=0;i<12;i++) {
    temp = data & (1 << i);
    switch (temp)
    {
      case 2048: return 1; break;
      case 1024: return 2; break;
      case  512: return 3; break;
      case  256: return 4; break; 
      case  128: return 5; break; 
      case   64: return 6; break; 
      case   32: return 7; break; 
      case   16: return 8; break;
      case    8: return 9; break;
      case    4: return 10; break;  // 取消键
      case    2: return 0; break;
      case    1: return 11; break;  // 确认键
      default: break;
    }
  }

  // if(c[0]!=0 || c[1]!=0) {
  //   Serial.print("c[0]");
  //   Serial.println(c[0],BIN);
  //   Serial.print("c[1]");
  //   Serial.println(c[1],BIN);
  // }
  return 12;
}

int getNumeric_Keypad(void)
{
  // int key=0;
  // key = getNumeric_Keypad_Key();
  // if(key == 12) return key; // 没有按下任何键，返回
  // while(getNumeric_Keypad_Key() != 12);
  // return key;
  return getNumeric_Keypad_Key();
}