/*
 * @Author: guo qiao
 * @Date: 2021-07-02 10:59:18
 * @LastEditors: guo qiao
 * @LastEditTime: 2021-08-18 11:35:29
 * @Description: file content
 */
#include "MRT_Friends_Air_Temperature.h"

ClosedCube_SHT3XD sht3xd;

int t_flag = 0;
int rh_flag = 0;
byte IN = 0;

void SHT30T_init(void)
{
  sht3xd.begin(0x44);
  //sht3xd.periodicStart(REPEATABILITY_LOW, FREQUENCY_10HZ);
  Serial.println("init Temperature sensor");
  Serial.print("SHT3XD Serial #");
  Serial.println(sht3xd.readSerialNumber());

  SHT3XD_ErrorCode resultSoft = sht3xd.softReset();
  Serial.print("Soft Reset return code: ");
  Serial.println(resultSoft);

  SHT3XD_ErrorCode resultGeneral = sht3xd.generalCallReset();
  Serial.print("General Call Reset return code: ");
  Serial.println(resultGeneral);

  Serial.println("completed init Temperature sensor");
}
//获取坏境温度函数
int getAirTemperature(void)
{
  SHT3XD result;
  t_flag = 1;

  result = sht3xd.readTempAndHumidity(REPEATABILITY_LOW, MODE_CLOCK_STRETCH, 50);
  t_flag = 0;
  return (int)result.t;
}
//获取环境湿度
int getAirHumidity(void)
{
  SHT3XD result;
  rh_flag = 1;
  result = sht3xd.readTempAndHumidity(REPEATABILITY_LOW, MODE_CLOCK_STRETCH, 50);
  rh_flag = 0;

  return (int)result.rh;
}
