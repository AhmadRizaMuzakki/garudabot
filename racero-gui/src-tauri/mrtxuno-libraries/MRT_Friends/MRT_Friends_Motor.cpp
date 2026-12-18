/*
 * @Author: your name
 * @Date: 2021-03-07 21:07:39
 * @LastEditTime: 2022-11-09 15:42:56
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Servo_Motorc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends\MRT_Friends_Motor.cpp
 */

#include "MRT_Friends_Motor.h"

#define PWM_FREQ 300
byte is_DcMoor_init = 0;      // DC马达初始化是否完成标志
volatile int motorR1Speed = 0;
volatile int motorR2Speed = 0;
static int count_speed;
MD_PWM *motorR1PWM, *motorR2PWM;

void motorTimer2Init(void)
{
  motorR1PWM = new MD_PWM(motorR1SpeedPin);
  motorR2PWM = new MD_PWM(motorR2SpeedPin);
  if (!motorR1PWM->begin(PWM_FREQ))
  {
    Serial.print("\nUnable to initialize motorR1Speed #");
  }
  if (!motorR2PWM->begin(PWM_FREQ))
  {
    Serial.print("\nUnable to initialize motorR2Speed #");
  }
}

void motorR1SpeedSet(byte speed)
{
  motorR1PWM->write(speed);
}

void motorR2SpeedSet(byte speed)
{
  motorR2PWM->write(speed);
}

static void DcMotor_init(){
  is_DcMoor_init = 1;
  pinMode(ML1, OUTPUT);
  pinMode(ML2, OUTPUT);
  pinMode(MR1, OUTPUT);
  pinMode(MR2, OUTPUT);
  /* 当使用servo且不使用遥控功能时，使用MD_PWM库来驱动右1右2马达 */
  if(use_servo == 1 && recommon_flag == 0) {
	  Serial.println("Use MD_PWM lib!");
    motorTimer2Init();
  }else {
	  Serial.println("Not use MD_PWM lib!");
  }
}

void motorPWM(void)
{
  /**
   * 右1和右2 DC马达 要使用系统默认定时器1中断来输出PWM波，
   * 使用servo时，servo库伺服马达只能使用定时器1,导致使用servo时,
   * 需要timer2定时器来通过软件模拟来产生PWM波
   * */
  count_speed++;
  if (count_speed < motorR1Speed)
  {
    digitalWrite(motorR1SpeedPin, HIGH);
  }
  else if (count_speed <= MOTOR_SPEED_MAX)
  {
    digitalWrite(motorR1SpeedPin, LOW);
  }
  else if (count_speed > MOTOR_SPEED_MAX)
  {
    count_speed = 0;
  }
  

  if (count_speed < motorR2Speed)
  {
    digitalWrite(motorR2SpeedPin, HIGH);
  }
  else if (count_speed <= MOTOR_SPEED_MAX)
  {
    digitalWrite(motorR2SpeedPin, LOW);
  }
  else if (count_speed > MOTOR_SPEED_MAX)
  {
    count_speed = 0;
  }
}

/**
 * @description: DC Motor driven
 * @param {uint8_t} port  port number (1, 2, 3, 4) 对应左1马达，右1马达，左2马达，右2马达
 * @param {int} direction 0:正转，1反转 或者forward ，backward
 * @param {int} speed (0 ~ 100)
 * @return {*}
 */

void setDcMotor(uint8_t port, int direction, int speed) {
  // 在使用马达前才开始初始化，以检测到伺服马达和遥控器是否使用
  if(is_DcMoor_init == 0) {
    DcMotor_init();
  }
  port = convertMotoPinToArduinoPin(port);
  
  // 前进的时候，右边马达在主板内是前进，左边马达在主板中是后退
  if(port==ML1||port==ML2)
  {
    if (direction) digitalWrite(port, HIGH);  // forward
    else  digitalWrite(port, LOW); // backward
  }
  else
  {
    if (direction) digitalWrite(port, LOW); // backward
    else  digitalWrite(port, HIGH);  // forward
  }

  
  speed = constrain(speed,0,100);

  speed = map(speed,0,100,0,255);


  switch(port)
  {
    case ML1: analogWrite(motorL1SpeedPin,speed); break;
    case ML2: analogWrite(motorL2SpeedPin,speed); break;
    case MR1: 
        if(use_servo == 1 && recommon_flag == 0 ) {
            motorR1SpeedSet(speed);
        }else if(use_servo == 1 && recommon_flag == 1) {
            motorR1Speed = speed;
        }  else {
            analogWrite(motorR1SpeedPin,speed); 
        }
        break;
    case MR2: 
        if(use_servo == 1 && recommon_flag == 0) {
            motorR2SpeedSet(speed);
        }else if(use_servo == 1 && recommon_flag == 1) {
            motorR2Speed = speed;
        } else{
            analogWrite(motorR2SpeedPin,speed);
        }
        break;
    default: break;
  }
  
}


void move(int direction, int speed) {

    switch (direction)
    {
      case 1:
        // 前进
        setDcMotor(1,0,speed);
        setDcMotor(2,0,speed);
        setDcMotor(3,0,speed);
        setDcMotor(4,0,speed);
        break;
      case 2:
        // 后退
        setDcMotor(1,1,speed);
        setDcMotor(2,1,speed);
        setDcMotor(3,1,speed);
        setDcMotor(4,1,speed);
        break;
      case 3:
        // 左转
        setDcMotor(1,1,speed);
        setDcMotor(2,0,speed);
        setDcMotor(3,1,speed);
        setDcMotor(4,0,speed);
        break;
      case 4:
        // 右转
        setDcMotor(1,0,speed);
        setDcMotor(2,1,speed);
        setDcMotor(3,0,speed);
        setDcMotor(4,1,speed);
        break;
      case 5:
        // 松开
        setDcMotor(1,0,0);
        setDcMotor(2,0,0);
        setDcMotor(3,0,0);
        setDcMotor(4,0,0);
        break;

      default:
        break;
    }
}

void DC_Motor(byte port,int speed) {
    if(speed >= 0) {
        setDcMotor(port, 0, speed);
    }else if(speed < 0) {
        speed = abs(speed);
        setDcMotor(port, 1, speed);
    }
  
}

void DC_Double_Motor(byte port1,int speed1,byte port2,int speed2){
	  DC_Motor(port1,speed1);
	  DC_Motor(port2,speed2);
}

void DC_Double_Motor_time(byte port1,int speed1,byte port2,int speed2,int time){
	  DC_Motor(port1,speed1);
	  DC_Motor(port2,speed2);
	  delay(time);
}

void DC_leftright_Motor(int speed1,int speed2){

	  DC_Motor(1,speed1);
	  DC_Motor(3,speed1);
	  DC_Motor(2,speed2);
	  DC_Motor(4,speed2);
}

void DC_leftright_Motor_time(int speed1,int speed2,int time){

	  DC_Motor(1,speed1);
	  DC_Motor(3,speed1);
	  DC_Motor(2,speed2);
	  DC_Motor(4,speed2);
	  delay(time);
}

/* 使用MsTimer2库或者遥控器库里的Timer2来产生PWM波 */
void analogWrite_timer2(int timer2_pin,int timer2_speed){

    if(timer2_pin == motorR1SpeedPin) {
        pinMode(timer2_pin,OUTPUT);
        motorR1Speed = timer2_speed;
    }

    if(timer2_pin == motorR2SpeedPin) {
        pinMode(timer2_pin,OUTPUT);
        motorR2Speed = timer2_speed;
    }
}

void setPump(int port,int state)
{
    if(state) setDcMotor(port, 0, 255);
    else setDcMotor(port, 0, 0);
}

