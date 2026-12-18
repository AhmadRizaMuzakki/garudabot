/*
 * @Author: 郭巧
 * @LastEditors: 郭巧
 * @Description: file content
 * @Date: 2021-03-22 14:44:46
 * @LastEditTime: 2022-11-01 12:25:28
 * @FilePath: \MRT_Friends_Motorc:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends\MRT_Friends.cpp
 */

#include "MRT_Friends.h"
#include "MRT_Friends_LineTracking.h"

unsigned long prevTime = 0;
bool timedTask = true;
Adafruit_MCP23008 mcp; // IO扩展芯片MCP23008的i2c地址（旧）
int recommon_flag = 0;
int use_servo = 0;			// 使用伺服马达的标志
#define AW9523B_addr 0x5B // IO扩展芯片AW9523B的i2c地址，AD1=1,AD0=1
#define OUTPUT_PORT0 0x02 // 输出口0状态寄存器
#define OUTPUT_PORT1 0x03 // 输出口1状态寄存器
#define CONFIG_PORT0 0x04 // P0口配置寄存器，输入/输出模式选择，0-输出模式；1-输入模式 
#define CONFIG_PORT1 0x05 // P1口配置寄存器，输入/输出模式选择，0-输出模式；1-输入模式 
byte ext_port_state = 0x07;
#define OUT1_EXT_MASK 0 // P05
#define OUT2_EXT_MASK 0 // P06
#define OUT3_EXT_MASK 0 // P04
#define OUT5_EXT_MASK 0 // P03
#define OUT1_BIT 5
#define OUT2_BIT 6
#define OUT3_BIT 4
#define OUT5_BIT 3
#define RGB_R_BIT 0
#define RGB_G_BIT 1
#define RGB_B_BIT 2

void ext_pin_init(void)
{
	byte tx_buf6[] = {CONFIG_PORT0, 0x80}; // 配置P07口为输入模式，P00-P06为输出模式
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf6, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}

	byte tx_buf[] = {0x11, 0x10}; // 配置P0口为push-pull模式
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}

	byte tx_buf2[] = {0x12, 0xFF}; // 配置P0口为GPIO模式
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf2, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}

	byte tx_buf3[] = {0x13, 0xFF}; // 配置P1口为GPIO模式
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf3, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}

	byte tx_buf4[] = {OUTPUT_PORT0, 0x07}; // 初始化P0口为低电平（除了RGB灯3个脚为高电平）
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf4, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}

	byte tx_buf5[] = {OUTPUT_PORT1, 0x00}; // 初始化P1口为低电平
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf5, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}
}


// 6代表R,7代表G,8代表B
void digitalWrite_ext(int port, int state)
{
	byte tx_buf[] = {OUTPUT_PORT0, 0}; // 扩展口的引脚都是接在扩展芯片的P0口
	byte OUT_BIT = 0;

	switch (port)
	{
	case 1:
		OUT_BIT = OUT1_BIT;
		break;
	case 2:
		OUT_BIT = OUT2_BIT;
		break;
	case 3:
		OUT_BIT = OUT3_BIT;
		break;
	case 5:
		OUT_BIT = OUT5_BIT;
		break;
	case 6:
		OUT_BIT = RGB_R_BIT;
		break;
	case 7:
		OUT_BIT = RGB_G_BIT;
		break;
	case 8:
		OUT_BIT = RGB_B_BIT;
		break;
	default:
		break;
	}
	if (state)
	{
		ext_port_state = ext_port_state | (1 << OUT_BIT); // 更新接口状态变量
		tx_buf[1] = ext_port_state;						  // 设置OUT口状态为1
	}
	else
	{
		ext_port_state = ext_port_state & ~(1 << OUT_BIT);
		tx_buf[1] = ext_port_state; // 设置OUT口状态为0
	}
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_buf, 2);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
	}
}

int digitalRead_ext(void)
{
	byte tx_byte = 0x00,recv = 0;
	Wire.beginTransmission(AW9523B_addr);
	Wire.write(tx_byte);
	if (Wire.endTransmission() != 0)
	{
		// Serial.println("i2c error");
		return 0xFF;
	}

	Wire.requestFrom(AW9523B_addr, 1);	 // 向AW9523B_addr从机请求1bit的数据
	while (Wire.available()) // 等待从机发送完数据
	{
		recv = Wire.read(); // 将数据作为字符接收
		// Serial.print("P0 port state: ");Serial.println(recv,BIN);	  // 串口输出字符
	}
	if(recv & 0x80) return 1;
	else return 0;
}
/**
 * @description: 给定主板的输入输出口编号，返回arduino引脚编号
 * @param {uint8_t} pin 主板接口编号。输入1到5口对应编号是1到5，输出1到5口对应编号是6到10
 * @return {*}	arduino引脚编号..
 */
int convertPinToArduinoPin(int boardPin)
{
	// Serial.print("boardPin is:");
	// Serial.println(boardPin);
	uint8_t arduinoPIndef[] = {IN1, IN2, IN3, IN4, IN5, OUT1, OUT2, OUT3, OUT4, OUT5};
	if (boardPin <= 10)
	{
		// Serial.println("boardPin is right");
		return arduinoPIndef[boardPin - 1];
	}
	else
	{
		// Serial.println("boardPin is error");
		return 0xff;
	}
}

int convertMotoPinToArduinoPin(int motoPin)
{
	// Serial.print("boardPin is:");
	// Serial.println(boardPin);
	uint8_t arduinoMotoPIndef[] = {ML1, MR1, ML2, MR2};
	if (motoPin <= 4)
	{
		// Serial.println("boardPin is right");
		return arduinoMotoPIndef[motoPin - 1];
	}
	else
	{
		// Serial.println("boardPin is error");
		return 0xff;
	}
}

/**
 * @description: 把读取的模拟值0~1023的范围映射成0~100
 * @param {int} duinoPin 主板输入接口的值:1,2,3,4,5
 * @return {*}	0~100的模拟值
 */
int anologRead_ValueMap(int duinoPin)
{
	int inputValue;
	int tempvalue;
	tempvalue = analogRead(duinoPin);
	delay(2);
	tempvalue = analogRead(duinoPin);

	// Serial.println(tempvalue);

	if (tempvalue > 1000)
	{
		tempvalue = 1023;
	}
	// Serial.println(tempvalue);
	inputValue = map(tempvalue, 0, 1023, 0, 100);
	return inputValue;
}

// MRT_Friends 主板接口初始化
void MRT_Friends_GPIO_init(void)
{
	mcp.begin(); // use default address 0

	pinMode(IN1, INPUT);
	pinMode(IN2, INPUT);
	pinMode(IN3, INPUT);
	// pinMode(IN4,INPUT);
	// pinMode(IN5,INPUT);

	// OUT1
	mcp.pinMode(OUT1, OUTPUT);
	// OUT2
	mcp.pinMode(OUT2, OUTPUT);
	// OUT3
	mcp.pinMode(OUT3, OUTPUT);
	// OUT4 OUT4是普通的arduino引脚
	pinMode(OUT4, OUTPUT);
	// OUT3
	mcp.pinMode(OUT5, OUTPUT);

	// 初始化RGB连接的扩展引脚1，2，3为输出
	// R
	mcp.pinMode(1, OUTPUT);
	// G
	mcp.pinMode(2, OUTPUT);
	// B
	mcp.pinMode(3, OUTPUT);

	// start 按钮初始化为输入
	mcp.pinMode(STARTBUTTON, INPUT);

	ext_pin_init(); // 新IO扩展芯片的初始化

	// 开机灯全灭
	mcp.digitalWrite(1, 1);
	digitalWrite_ext(6, 1);
	mcp.digitalWrite(2, 1);
	digitalWrite_ext(7, 1);
	mcp.digitalWrite(3, 1);
	digitalWrite_ext(8, 1);

	pinMode(motorR1SpeedPin, OUTPUT);
	pinMode(motorR1SpeedPin, OUTPUT);
}

// MRT_Friends 功能初始化
void MRT_Friends_init(void)
{
	MRT_Friends_GPIO_init();
	/* 因为伺服马达和DC马达会同时存在要求伺服马达初始化在前,所以移出DC马达的初始化函数 */
	// DcMotor_init();	
	// ultrasonic_init();
	power_LED_blink();
#if ONLINE_MODE
	bluetooth_setting();
#else
	// Init_track();
#endif
	if(!getBoardStartButtonState())
    {
        while(1)
        {
            if(detect_line_track_connection(2)) break;
        }
    }
}

// void bluetooth_setting(void)
// {
// 	String BLE_name = "";
// 	String SPP_name = "";
// 	String bluetooth_add = "";
// 	String name = "";
// 	int flag = 0;
// 	// 等待蓝牙电源稳定
// 	// delay(200);
// 	// 查询BLE和SPP蓝牙名称
// 	BLE_name = sendATCommand("AT+TM\r\n");
// 	SPP_name = sendATCommand("AT+TD\r\n");
// 	// if(cmdAck.length() == 0) { // 没有接收到AT指令的恢复，再次发送AT指令
// 	// 	cmdAck = sendATCommand("AT+TM\r\n");
// 	// }
// 	if (BLE_name.indexOf("MRT") == -1 || SPP_name.indexOf("MRT") == -1)
// 	{ // 蓝牙名称中不包含MRT
// 		flag = 1;
// 		// 查询BLE蓝牙地址
// 		bluetooth_add = sendATCommand("AT+TN\r\n");
// 		bluetooth_add = bluetooth_add.substring(3, 7);
// 		// 修改BLE蓝牙名称
// 		name = String("AT+BM") + String("BLEMRT-") + bluetooth_add + String("\r\n");
// 		name = sendATCommand(name);
// 		// 修改SPP蓝牙名称
// 		name = String("AT+BD") + String("MRT-") + bluetooth_add + String("\r\n");
// 		sendATCommand(name);
// 	}

// 	if (flag == 1)
// 	{
// 		sendATCommand("AT+CZ\r\n");
// 	}
// }

// String sendATCommand(String ATcmd)
// {

// 	String ack = "";
// 	unsigned long ATpreTime = 0;
// 	unsigned long ATcurTime = 0;
// 	char temp;
// 	//   Serial.print("Send: ");
// 	//   // 发送给蓝牙的AT指令需要一定间隔，加延时防止调用函数前面有打印信息(打印信息其实也发给蓝牙了)
// 	//   delay(100);
// 	// 发送给蓝牙的命令
// 	Serial.print(ATcmd);
// 	delay(200);
// 	ATcurTime = millis();
// 	ATpreTime = ATcurTime;
// 	while (ATcurTime - ATpreTime < 200)
// 	{
// 		if (Serial.available() > 0)
// 		{
// 			temp = Serial.read();
// 			ack += temp;
// 			delay(2);
// 		}
// 		ATcurTime = millis();
// 	}
// 	ack += '\0';
// 	// 打印接收到的蓝牙的响应
// 	//   Serial.println();
// 	//   Serial.print("Recevied: ");
// 	//   Serial.print(ack);
// 	return ack;
// }


/**
 * @description: 获取主板开始按钮状态
 * @param {*}
 * @return {*}	按钮按下返回0,松开是1
 */
int getBoardStartButtonState(void)
{	
	int state = 0;
	state = digitalRead_ext();
	if(state != 0xFF) 	return state;
	else return mcp.digitalRead(STARTBUTTON);
}

/**
 * @description: 获取主板开始按钮的单击事件
 * @param {*}
 * @return {*}	单击是1，没按下是0
 */
int getBoardStartButtonClick(void)
{
	if(getBoardStartButtonState() == 0){
		delay(30);
		while(getBoardStartButtonState() == 0);
		Serial.println("start press");
		return 1;
	}else {
		return 0;
	}
}
