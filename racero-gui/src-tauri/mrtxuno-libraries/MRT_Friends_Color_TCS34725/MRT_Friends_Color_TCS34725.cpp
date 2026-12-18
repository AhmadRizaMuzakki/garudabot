/*
 * @Author: 郭巧
 * @LastEditors: 郭巧
 * @Description: file content
 * @Date: 2021-03-22 14:44:46
 * @LastEditTime: 2021-11-26 11:26:31
 * @FilePath: \MRT_Friends_Color_TCS34725_2c:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Color_TCS34725\MRT_Friends_Color_TCS34725.cpp
 */

#include "MRT_Friends_Color_TCS34725.h"


enum color{
	RED = 1,
	YELLOW,
	GREEN,
	CYAN,
	BLUE,
	ORANGE,
	PURPLE
};

bool color_sensor_state = false;
/* Example code for the Adafruit TCS34725 breakout library */

/* Connect SCL    to analog 5
   Connect SDA    to analog 4
   Connect VDD    to 3.3V DC
   Connect GROUND to common ground */
   
/* Initialise with default values (int time = 2.4ms, gain = 1x) */
// Adafruit_TCS34725 tcs = Adafruit_TCS34725();

/* Initialise with specific int time and gain values */
Adafruit_TCS34725 color_sensor = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_700MS, TCS34725_GAIN_1X);

void color_sensor_begin() {
    if (color_sensor.begin()) {
        color_sensor_state = true;
        Serial.println("Found sensor");
    } else {
		color_sensor_state = false;
        Serial.println("No TCS34725 found ... check your connections");
    }
}

byte get_color_sensor_data() {
    uint16_t r, g, b, c, colorTemp, lux;
    double hue, saturation, value;
    if(!color_sensor_state) {
        color_sensor_begin();
    }
    color_sensor.getRawData(&r, &g, &b, &c);
    colorTemp = color_sensor.calculateColorTemperature(r, g, b);
    lux = color_sensor.calculateLux(r, g, b);

    Serial.print("Color Temp: "); Serial.print(colorTemp, DEC); Serial.print(" K - ");
    Serial.print("Lux: "); Serial.print(lux, DEC); Serial.print(" - ");
    Serial.print("R: "); Serial.print(r, DEC); Serial.print(" ");
    Serial.print("G: "); Serial.print(g, DEC); Serial.print(" ");
    Serial.print("B: "); Serial.print(b, DEC); Serial.print(" ");
    Serial.print("C: "); Serial.print(c, DEC); Serial.print(" ");
    Serial.println(" ");

    r = map(r,0,65535,0,255);
    g = map(g,0,65535,0,255);
    b = map(b,0,65535,0,255);
    // Serial.print("R: "); Serial.print(r, DEC); Serial.print(" ");
    // Serial.print("G: "); Serial.print(g, DEC); Serial.print(" ");
    // Serial.print("B: "); Serial.print(b, DEC); Serial.print(" ");
    // Serial.println(" ");

    ColorConverter::RgbToHsv(r, g, b, hue, saturation, value);
    // Serial.print("hue: "); Serial.print(hue, DEC); Serial.print(" ");
    // Serial.print("saturation: "); Serial.print(saturation, DEC); Serial.print(" ");
    // Serial.print("value: "); Serial.print(value, DEC); Serial.print(" ");

    if(value > 0.05) {
		Serial.print("hue:");Serial.println(hue);
		if(hue >=0 && hue <0.0300) return RED;
        else if(hue >=0.0300 && hue <0.1600) return ORANGE;
        else if(hue >=0.1600 && hue <0.2600) return YELLOW;
        else if(hue >=0.2600 && hue <0.4600) return GREEN;
        else if(hue >=0.4600 && hue <0.5700) return CYAN;
        else if(hue >=0.5700 && hue <0.6100) return BLUE;
		else if(hue >=0.6100 && hue <0.9400) return PURPLE;
        else if(hue >=0.9400 && hue <=1.0000) return RED;
        else return 0;
    }
}