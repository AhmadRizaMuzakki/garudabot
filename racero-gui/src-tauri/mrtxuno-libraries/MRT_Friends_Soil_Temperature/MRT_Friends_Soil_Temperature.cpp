/*
 * @Author: your name
 * @Date: 2021-02-24 11:26:11
 * @LastEditTime: 2021-07-07 17:21:46
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Soil_Temperaturec:\Program Files (x86)\Arduino\libraries\mrtx-uno_MCU\MRT_Friends_Soil_Temperature.cpp
 */


#include "MRT_Friends_Soil_Temperature.h"

int in1_flag=0,in2_flag=0,in3_flag=0,in4_flag=0;
OneWire oneWire1(IN1);
DallasTemperature sensors1(&oneWire1);

OneWire oneWire2(IN2);
DallasTemperature sensors2(&oneWire2);

OneWire oneWire3(IN3);
DallasTemperature sensors3(&oneWire3);

OneWire oneWire4(IN4);
DallasTemperature sensors4(&oneWire4);

/*
void SoilTemperature_init(void){
     //OneWire oneWire(ONE_WIRE_BUS);
    // DallasTemperature sensors(&oneWire); 
	 sensors1.begin();
	 sensors2.begin();
	 sensors3.begin();
	 sensors4.begin();
	 
}
*/
//DS18B20 sensor 获取土壤温度函数
int getSoilTemperature(int Inputp)
{
  char tem = 0;

  switch (Inputp)
  {
  case 1:
    sensors1.begin();
    sensors1.requestTemperatures();
    tem = sensors1.getTempCByIndex(0);
    break;

  case 2:
    sensors2.begin();
    sensors2.requestTemperatures();
    tem = sensors2.getTempCByIndex(0);
    break;

  case 3:
    sensors3.begin();
    sensors3.requestTemperatures();
    tem = sensors3.getTempCByIndex(0);
    break;

  case 4:
    sensors4.begin();
    sensors4.requestTemperatures();
    tem = sensors4.getTempCByIndex(0);
    break;

  default:
    break;
  }
  //Serial.println("tem");
  //Serial.println(tem);
  if (tem > 125)
  {
    tem = 125;
  }
  if (tem < -55)
  {
    tem = -55;
  }

  return tem;
}
