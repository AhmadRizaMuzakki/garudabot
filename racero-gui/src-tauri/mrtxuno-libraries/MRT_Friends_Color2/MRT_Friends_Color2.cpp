/*
 * @Author: 郭巧
 * @LastEditors: 郭巧
 * @Description: file content
 * @Date: 2021-03-22 14:44:46
 * @LastEditTime: 2023-09-14 09:38:36
 * @FilePath: \MRT_Friends_Color2c:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Color\MRT_Friends_Color2.cpp
 */

#include "MRT_Friends_Color2.h"
#include "MRT_Friends.h"
#include "SoftwareWire.h"

#define COLOR_SCL   ULTRASONIC_ECHO_PIN
#define COLOR_SDA   ULTRASONIC_TRIG_PIN

SoftwareWire *color_simu_iic;

static bool color2_sensor_state = false;
static byte last_color;

void color_sensor_begin2(void)
{
	color_simu_iic = new SoftwareWire(COLOR_SDA, COLOR_SCL);
    color2_sensor_state = true;
}
// 模拟IIC发送数据
void simu_iic_write(int address, byte *buf, int size)
{
    color_simu_iic->beginTransmission(address);
    color_simu_iic->write(buf, size);
    color_simu_iic->endTransmission();
}

// 模拟IIC读取数据
byte simu_iic_read(int address, byte *buff, int size)
{
    int n = color_simu_iic->requestFrom(address, size);
    color_simu_iic->readBytes(buff, n);
    return n;
}

byte get_color_sensor_data2(void)
{
    if (!color2_sensor_state) color_sensor_begin2();
	byte tx_buf[] = {0x24, 0x4D, 0x3C, 0x01, 0x03, 0x00, 0x04};
    byte rx_buf[8] = {0};
    byte rx_buf_size = 0;
    simu_iic_write(9, tx_buf, 7);
	delay(5);
    simu_iic_read(9, rx_buf, 8);
	// for (int i=0; i<8; i++)
    //     Serial.print(rx_buf[i]),Serial.print("-");
    // Serial.println();
	if (last_color == rx_buf[6]) 
    {
        last_color = rx_buf[6];
	    return rx_buf[6];
    }
    else
    {
        last_color = rx_buf[6];
        return 0;
    }   
	return rx_buf[6];
}
