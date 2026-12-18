/*
 * @Author: guo qiao
 * @Date: 2021-03-05 23:11:26
 * @LastEditTime: 2022-11-09 10:04:08
 * @LastEditors: DESKTOP-H5SE9D0
 * @Description: 工程整体说明
 *               1.定时器1 : 16位定时器，
 *                          1. servo库伺服马达只能使用定时器1,analogWrite()函数使用定时器1引脚9和10产生
 *                          PWM波(右1和右2马达使用的是引脚9和10),这造成了冲突，所以使用servo时，需要其他定时器通过
 *                          软件模拟来产生PWM波
 * 
 *               2.定时器2 : 8位定时器 
 *                           1. 当使用servo时且没有使用遥控功能时，使用MD_PWM库用来产生右1右2马达的PWM波
 *                           2. 当同时使用servo和遥控功能时，右1和右2马达要使用遥控功能定义的Timer2中断函数来输出PWM波。
 *                           3. 遥控功能：中断函数位于 MRT_Friends_IRremote.cpp 中遥控功能接收信号使用定时器2来解码。
 * 
 *               3.定时器0 : 8位定时器
 *				
 *				修改第三方库的记录说明：
 *				MsTimer2 库：58行，158行，177行，208行添加 defined(__AVR_ATmega328PB__)，以兼容ATmega328PB芯片
 * @FilePath: \MRT_Friends_Trace_thresholdc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends\MRT_Friends.h
 */

/**
 * MRT_Friends主板引脚的定义和引脚的初始化以及功能的初始化
 * */
#ifndef _MRT_FRIENDS_H
#define _MRT_FRIENDS_H
// 在线模式设置为1，单机模式设置为0
#define ONLINE_MODE     0

#include <stdio.h>
#include <arduino.h>
#include <math.h>
#include "Adafruit_MCP23008.h"
#include "MRT_Friends_Motor.h"
#include "MRT_Friends_BoardRGB.h"

// MRT_Friends主板输入输出口引脚到Arduino主板引脚的映射
// 
//      Friends主板的接口   Arduino主板的接口
#define IN1                 14  //A0  模拟口A0在arduino中可以写成A0，也可以写成14(接着arduino数字接口的最后一个引脚编号)
#define IN2                 15  //A1  类似A0
#define IN3                 16  //A2  类似A0
// 特别注意 IN4,IN5分别对应的ATMEGA328P芯片的ADC6,ADC7引脚
// 而ADC6,ADC7是单功能引脚，不能作为数字引脚来用
#define IN4                 20  //A6  这个是uno标准板中没有引出的接口，虽然没有引出，但可以按编号直接用。
#define IN5                 21  //A7  类似A6,注意如果是数字接口没有引出，不能直接用，需要另外改pins_arduino.h文件中的内容，参考MRT6


#define OUT1                6 // 这个是MCP23008扩展的接口
#define OUT2                5 // 这个是MCP23008扩展的接口
#define OUT3                7 // 这个是MCP23008扩展的接口
#define OUT4                8 // 这个是普通arduino引脚
#define OUT5                4 // 这个是MCP23008扩展的接口
#define STARTBUTTON         0 // 这个是MCP23008扩展的接口,接主板的开始按钮

// MRT_Friends主板马达引脚到Arduino主板引脚的映射
//      Friends主板的接口        Arduino主板的接口
#define motorR1DirectionPin     13  //马达R1的方向控制引脚
#define motorR1SpeedPin         9   //马达R1的速度控制引脚(PWM控制)
#define motorR2DirectionPin     17
#define motorR2SpeedPin         10
#define motorL1DirectionPin     7
#define motorL1SpeedPin         6
#define motorL2DirectionPin     12
#define motorL2SpeedPin         5


#define ML1                 motorL1DirectionPin
#define MR1                 motorR1DirectionPin
#define ML2                 motorL2DirectionPin
#define MR2                 motorR2DirectionPin


/**
 * 超声波引脚到Arduino主板引脚的映射
 * 这里特别注意超声波的echo脚需要使用外部中断来测试波长，所以
 * 超声波的echo脚只能接在uno脚的数字脚2或数字脚3，因为只有这
 * 2个脚才有外部中断。
 **/
#define ULTRASONIC_TRIG_PIN 4
#define ULTRASONIC_ECHO_PIN 3

/**
 * 
 **/
#define SERVOPIN OUT4   // 只有主板的输出4口可以驱动伺服马达

/**
 * 遥控接口
 **/
#define RECOMON 2


typedef enum motorDirection_e
{
    forward = 0,
    backward = 1
} motorDirection;

extern unsigned long prevTime;
extern bool timedTask;
extern Adafruit_MCP23008 mcp;
extern int micState;
extern int micDuinoPin;
extern int micConnection;
extern int recommon_flag;       // 待废弃
extern int use_servo;			// 使用伺服马达的标志
int convertPinToArduinoPin(int boardPin);
int convertMotoPinToArduinoPin(int motoPin);
int anologRead_ValueMap(int duinoPin);
void MRT_Friends_GPIO_init(void);
void MRT_Friends_init(void);
// void bluetooth_setting(void);
// String sendATCommand(String ATcmd);
void digitalWrite_ext(int port,int state);
int digitalRead_ext(void);
int getBoardStartButtonState(void);
int getBoardStartButtonClick(void);
#endif


