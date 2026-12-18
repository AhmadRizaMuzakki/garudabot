/*
 * @Author: guo qiao
 * @Date: 2021-06-03 17:59:14
 * @LastEditors: 郭巧
 * @LastEditTime: 2022-05-16 14:40:36
 * @Description: file content
 */

#ifndef _MRT_FRIENDS_SERVO_H
#define _MRT_FRIENDS_SERVO_H

#include "Arduino.h"
#include <Servo.h>


void servoAttach(int Port);
void setServoAngle(int Port, int angle);

#endif