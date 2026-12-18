/*
 * @Author: 郭巧
 * @Date: 2021-06-03 14:18:29
 * @LastEditors: DESKTOP-H5SE9D0
 * @LastEditTime: 2023-08-24 10:14:16
 * @Description: file content
 * @FilePath: \MRT_Friends_Servo_2c:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_SoftServo_Code_Switch\MRT_Friends_SoftServo_Code_Switch.cpp
 */
// This is an ultra simple software servo driver. For best
// results, use with a timer0 interrupt to refresh() all
// your servos once every 20 milliseconds!
// Written by Limor Fried for Adafruit Industries, BSD license

#include "Arduino.h"
#include "MRT_Friends.h"
#include "MRT_Friends_SoftServo_Code_Switch.h"
uint32_t ttest=0;
int ledBreathPort[4] = {0};
int ledBreathPortCount = 0;
int ledBreathPortLight[4] = {0};	// 存储各个呼吸灯设置的亮度
int isLedBreathAttah = false;

int servoPort[4] = {0};
int servoPortCount = 0;
int servoPortAngle[4] = {0};
int isServoPortAttah = false;

void flash(void);

/**
 * 伺服马达控制对象
 * */
Adafruit_SoftServo mrtServo; //create servo objects,只有主板的输出4口可以驱动伺服马达，此对象供主函数中使用

/**
 * @brief Construct a new Adafruit_SoftServo::Adafruit_SoftServo object
 *
 */
Adafruit_SoftServo::Adafruit_SoftServo(void) {
  isAttached = false;
  servoPin = 255;
  angle = 90;
}
/**
 * @brief Attacht to a supplied pin
 *
 * @param pin The pin to attach to for controlling the servo
 */
void Adafruit_SoftServo::attach(uint8_t pin) {
  servoPin = pin;
  angle = 90;
  isAttached = true;
  // pinMode(servoPin, OUTPUT); // MRT_Friends 已经初始化输出引脚了
}
/**
 * @brief Detach from the supplied pin
 *
 */
void Adafruit_SoftServo::detach(void) {
  isAttached = false;
  // pinMode(servoPin, INPUT);  // MRT_Friends 已经初始化输出引脚了
}
/**
 * @brief Get the attachment status of the pin
 *
 * @return boolean true: a pin is attached false: no pin is attached
 */
boolean Adafruit_SoftServo::attached(void) { return isAttached; }
/**
 * @brief Update the servo's angle setting and the corresponding pulse width
 *
 * @param a The target servo angle
 */
void Adafruit_SoftServo::write(uint8_t a) {
  angle = a;

  if (!isAttached)
    return;
  // micros = map(a, 0, 180, 1000, 2000);
  /**
   * 郭巧修改，用逻辑分析仪抓取的是大概10us的波一个角度
   * 使用官方的Servo库，来驱动伺服马达，抓取波形，再对照波形来驱动。
   * 
   * 波形的周期是20ms
   * 
   * 角度   高电平时间
   *   0度：545.38 us
   *  10度：648.48 us
   *  20度：750us
   * 180度：2404.12 us
   * 
   * 从上面数据可以推断，大概是10us 一度
   * 0度是545.38us 左右
   * 
   * */
  micros = map(a, 0, 180, 550, 2450); 
}
/**
 * @brief Pulse the control pin for the amount of time determined when the angle
 * was set with `write`
 *  refresh()函数使用MsTimer2库在定时器2中定时执行
 *
 */
void Adafruit_SoftServo::refresh(void) {

  if (servoPin == OUT4 && isAttached)
  {
    digitalWrite(OUT4, HIGH);
    delayMicroseconds(micros);
    digitalWrite(OUT4, LOW);
  }
}

int init_flag = 1;	// 用于防止重复调用初始化函数
void softServo_Code_Switch_init(void)
{
	if(init_flag == 1)
	{
		// 伺服马达使用的定时器2,用来产生脉冲。MsTimer2对象在所在的库中已经定义
		MsTimer2::set(1, flash); // 20ms period,flash为一个函数，里面定义需要在中断中执行的函数
		MsTimer2::start();
		init_flag = 0;
	}

}

int Code_Switch_Select = 0;
int High_count = 0;
int duinoPin;
volatile int Code_Switch_State = 0;	// 在flash函数中更新此值
/**
 * @description: 
 * @param {int} Inputp 主板输入口，可能的值：1,2,3,4,5
 * @return {*}
 */
int getCodeSwitch(int Inputp)
{
	int css = 0;
	Code_Switch_Select = Inputp;
	css = Code_Switch_State;
	Code_Switch_State = 0;	// 读取状态后清楚掉状态
	return css;
}

/**
 * @description: 初始化呼吸灯的接口，
 * @param {int} Port 目前支持输出4口，输入1口，输入2口，输入3口
 * @return {*}
 */
void LedBreathAttah(int Port)
{
	isLedBreathAttah = true;
	if(ledBreathPortCount < 4){
		ledBreathPort[ledBreathPortCount++] = Port;
		if(ledBreathPortCount == 4) ledBreathPortCount = 3;
		pinMode(Port, OUTPUT);
	}

}

/**
 * @brief 用于暂停呼吸灯后，重启呼吸灯
 * 
 */
void setLedBreathStart(void)
{
	isLedBreathAttah = true;
}

/**
 * @brief 用于暂停呼吸灯后，重启呼吸灯
 * 
 */
void setLedBreathStop(void)
{
	isLedBreathAttah = false;
}

/**
 * @description: 控制呼吸灯亮度
 * @param {int} Outputp 接口
 * @param {int} light	亮度 0~9
 * @return {*}
 */
void setLedBreathPortLight(int Port,int light)
{
	for(int j=0;j <= ledBreathPortCount;j++)
	{
		if(Port == ledBreathPort[j]) ledBreathPortLight[j] = light;
	}
}

/**
 * @description: 控制呼吸灯亮度2
 * @param {int} Outputp 接口
 * @param {int} light	亮度 0~255
 * @return {*}
 */
void setLedBreathPortLight2(int Port,int light)
{
	light = map(light,0,255,0,9);
	for(int j=0;j <= ledBreathPortCount;j++)
	{
		if(Port == ledBreathPort[j]) ledBreathPortLight[j] = light;
	}
}

/**
 * @description: 获取呼吸灯的亮度 0~9
 * @param {int} Port
 * @return {*}
 */
int getLedBreathPortLight(int Port)
{
	int temp=0;
	for(int j=0;j <= ledBreathPortCount;j++)
	{
		if(Port == ledBreathPort[j]) temp = ledBreathPortLight[j];
	}
	return temp;
}

/**
 * @description: 自动运行指定时间的呼吸灯
 * @param {int} Port	接口
 * @param {int} duration 持续时间(秒)，呼吸灯是一秒一个周期
 * @return {*}
 */
void setLedBreath(int Port, int duration)
{
	for (int k = 0; k < duration; k++)
	{
		for (int i = 0; i < 10; i++)
		{
			setLedBreathPortLight(Port, i);
			delay(50);
		}
		for (int j = 9; j > 0; j--)
		{
			setLedBreathPortLight(Port, j);
			delay(50);
		}
		setLedBreathPortLight(Port, 0);	// 关闭呼吸灯
	}

}

int count = 0,servoTimer = 0;
/**
 * MsTimer2 中断函数中执行的函数
 **/
void flash(void)
{
	static int ledBreathTimer = 0;	// 用于呼吸灯的计时
	if(ledBreathTimer > 9) ledBreathTimer = 0;
	ledBreathTimer++;
	
	count++;
	servoTimer++;
	if (Code_Switch_Select != 0)
	{
		duinoPin = convertPinToArduinoPin(Code_Switch_Select);
		if (digitalRead(duinoPin))
		{
			High_count++;
		}
		else
		{
			if (High_count == 5)
			{
				Code_Switch_State = 1; // 右旋
			}
			else if (High_count == 10)
			{
				Code_Switch_State = -1; // 左旋
			}
			High_count = 0;
		}
	}
	
	if (count >= 20)
	{
		mrtServo.refresh();
		count = 0;
	}
	if(isLedBreathAttah){
		for(int j=0;j <= ledBreathPortCount;j++)
		{
			if(ledBreathTimer > getLedBreathPortLight(ledBreathPort[j])) digitalWrite(ledBreathPort[j],LOW);
			else digitalWrite(ledBreathPort[j],HIGH);
		}

	}
	if (servoTimer >= 20 && isServoPortAttah)
	{
		ServoRefresh();
		servoTimer = 0;
	}
}

static void servoAttach(int Port)
{
	// 总共有4个接口可以接伺服马达，OUT4,IN1,IN2,IN3
	if(servoPortCount < 4){
		servoPort[servoPortCount++] = Port;
		pinMode(Port, OUTPUT);
	}
}

static void setServoAngle(int Port, int angle)
{
	int angletoMacros=0;
	isServoPortAttah = true;
	for(int i=0;i<servoPortCount; i++)
	{
		if(Port == servoPort[i]){
			// micros = map(a, 0, 180, 1000, 2000);
			/**
			 * 郭巧修改，用逻辑分析仪抓取的是大概10us的波一个角度
			 * 使用官方的Servo库，来驱动伺服马达，抓取波形，再对照波形来驱动。
			 * 
			 * 波形的周期是20ms
			 * 
			 * 角度   高电平时间
			 *   0度：545.38 us
			 *  10度：648.48 us
			 *  20度：750us
			 * 180度：2404.12 us
			 * 
			 * 从上面数据可以推断，大概是10us 一度
			 * 0度是545.38us 左右
			 * 
			 * */
			//angletoMacros = map(angle, 0, 180, 550, 2450); 
			// 韩端MRT3伺服马达
			if(angle > 90) angle = 90;
			else if(angle < -90) angle = -90;
			angletoMacros = map(angle, -90, 90, 680, 2280);
			servoPortAngle[i] = angletoMacros;
			Serial.print("servoPortAngle_");
			Serial.print(i);Serial.print(" :");
			Serial.println(servoPortAngle[i]);
			break;
		}
	}
}

int getServoAngleAsMacros(int Port)
{
	int temp = 0;
	for(int i=0;i<=servoPortCount; i++)
	{
		if(Port == servoPort[i]){
			temp = servoPortAngle[i];
			// Serial.print("i:");
			// Serial.println(i);
			// Serial.print("temp:");
			// Serial.println(temp);
			break;
		}
	}
	return temp;
}

/**
 * @brief Pulse the control pin for the amount of time determined when the angle
 * was set with `write`
 *  refresh()函数使用MsTimer2库在定时器2中定时执行
 *
 */
void ServoRefresh(void) {
	int delayMacros = 0,port = 0;
	static unsigned long startTime=0;
	for(int i=0;i<servoPortCount; i++)
	{ttest++;
		port = servoPort[i];
		delayMacros = getServoAngleAsMacros(port);
		digitalWrite(port, HIGH);
		startTime = micros();
		while((micros() - startTime) < delayMacros);
		// delayMicroseconds(delayMacros);
		digitalWrite(port, LOW);
	}
	
}


