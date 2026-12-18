/*
 * @Author: guo qiao
 * @Date: 2021-06-03 17:59:14
 * @LastEditors: DESKTOP-H5SE9D0
 * @LastEditTime: 2023-08-24 10:13:43
 * @Description: file content
 */
// This is an ultra simple software servo driver. For best
// results, use with a timer0 interrupt to refresh() all
// your servos once every 20 milliseconds!
// Written by Limor Fried for Adafruit Industries, BSD license
#ifndef _MRT_FRIENDS__ADAFRUIT_SOFTSERVO_H
#define _MRT_FRIENDS__ADAFRUIT_SOFTSERVO_H

#include "Arduino.h"
#include <MsTimer2.h>   // 伺服马达使用的定时器2

/**
 * @brief Class for basic software servo control
 *
 */
class Adafruit_SoftServo {
public:
  Adafruit_SoftServo(void);
  void attach(uint8_t pin);
  void detach();
  boolean attached();
  void write(uint8_t a);
  void refresh(void);

private:
  boolean isAttached;
  uint8_t servoPin, angle;
  uint16_t micros;
};

void softServo_Code_Switch_init(void);
extern Adafruit_SoftServo mrtServo;
extern int Code_Switch_Select;
extern volatile int Code_Switch_State;

int getCodeSwitch(int Inputp);

void LedBreathAttah(int Port);
void setLedBreathStart(void);
void setLedBreathStop(void);
void setLedBreathPortLight(int Port, int light);
void setLedBreath(int Port, int duration);
int getLedBreathPortLight(int Port);
void setLedBreathPortLight2(int Port,int light);

// void servoAttach(int Port);
// void setServoAngle(int Port, int angle);
// int getServoAngleAsMacros(int Port);
void ServoRefresh(void);
extern uint32_t ttest;
#endif