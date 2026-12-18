/*
 * @Author: 郭巧
 * @Date: 2021-07-07 09:55:59
 * @LastEditors: 郭巧
 * @LastEditTime: 2021-11-19 09:05:33
 * @Description: file content
 * @FilePath: \MRT_Friends_Soil_Humidityc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Soil_Humidity\MRT_Friends_Soil_Humidity.cpp
 */
#include "MRT_Friends_Soil_Humidity.h"

int getSoilHumidity(int Inputp)
{

	int val = 0;
	int ht = 0;
	int duinoPin = convertPinToArduinoPin(Inputp);

	val = analogRead(duinoPin);
	//Serial.println(val);
	ht = (float)val / 1023 * 100 * 1.5;
	//Serial.println(ht);

	if (ht > 100)
	{
		ht = 100;
	}
	else if (ht <= 3)
	{
		ht = 0;
	}
	// Serial.print("ht:");
	// Serial.println(ht);
	return ht;
}
