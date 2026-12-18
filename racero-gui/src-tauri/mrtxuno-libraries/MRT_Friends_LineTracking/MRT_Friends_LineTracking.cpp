#include "MRT_Friends_LineTracking.h"
#include "Arduino.h"
#include <PID_v1.h>

void _delay_ms1(int ms)
{
	delay(ms);
}
void _delay_us1(int ms)
{
	delayMicroseconds(ms);
}
unsigned int LineSensorState = 0x1F;
unsigned int I2C_flag = 0;
volatile byte buffer[10] = {10};
static const byte address = 8;

/**
 * @brief Get the line ir object
 * 
 * @param index 
 * @return byte 
 */
byte get_line_ir(int index)
{
	return buffer[index];
}

/*******************************************************************************
 * Description  : 以从机身份加入IIC总线
 * Input  param :
 * Output param :
 * Detail       :
 *******************************************************************************/
void Init_track(void)
{
	Wire.begin(address);		  // join i2c bus with address #8
	Wire.onReceive(receiveEvent); // register event
}
void line_start(void)
{
	delay(1);
}
void startend(int staus)
{
	if (staus == 1) // 结束巡线
	{
		DC_Motor(1, 100);
		DC_Motor(2, 100);
		DC_Motor(3, 100);
		DC_Motor(4, 100);
	}
	else // 开启巡线
	{
		DC_Motor(1, 0);
		DC_Motor(2, 0);
		DC_Motor(3, 0);
		DC_Motor(4, 0);
	}
}
void receiveEvent(int howMany)
{
	I2C_flag = 1;
	for (int i = 0; i < howMany; i++)
	{
		buffer[i] = Wire.read();
	}
	// Serial.print("LineTraceValue:");
	// Serial.println(buffer[0], BIN);
	// Serial.print("A1:");
	// Serial.print(buffer[1]);
	// Serial.print(" A2:");
	// Serial.print(buffer[2]);
	// Serial.print(" A3:");
	// Serial.println(buffer[3]);
}
void Line_Sensor_Turn(int L_F_Motor_Speed, int R_F_Motor_Speed, int xSensor, int counter, int delay_time)
{
	unsigned int LineSensorNewStateTemp = 0;
	unsigned int LineSensorOldStateTemp = 0;
	unsigned int temp = 0;
	if (xSensor == 0)
	{
		temp = 0x10;
	}
	if (xSensor == 1)
	{
		temp = 0x08;
	}
	if (xSensor == 2)
	{
		temp = 0x04;
	}
	if (xSensor == 3)
	{
		temp = 0x02;
	}
	if (xSensor == 4)
	{
		temp = 0x01;
	}
	counter *= 2;
	LineSensorOldStateTemp = Line_Sensor_GetValue() & temp;
	if (LineSensorOldStateTemp)
	{
		counter -= 1;
	}
	while (counter)
	{
		LineSensorNewStateTemp = Line_Sensor_GetValue() & temp;
		if (LineSensorNewStateTemp != LineSensorOldStateTemp)
		{
			counter--;
		}
		LineSensorOldStateTemp = LineSensorNewStateTemp;
		DC_Motor(1, L_F_Motor_Speed);
		DC_Motor(2, R_F_Motor_Speed);
	}
	DC_Motor(1, 0);
	DC_Motor(2, 0);
	_delay_ms1(delay_time);
}
void Line_Sensor_Turn4(int L_F_Motor_Speed, int R_F_Motor_Speed, int xSensor, int counter, int delay_time)
{
	unsigned int LineSensorNewStateTemp = 0;
	unsigned int LineSensorOldStateTemp = 0;
	unsigned int temp = 0;
	if (xSensor == 0)
	{
		temp = 0x10;
	}
	if (xSensor == 1)
	{
		temp = 0x08;
	}
	if (xSensor == 2)
	{
		temp = 0x04;
	}
	if (xSensor == 3)
	{
		temp = 0x02;
	}
	if (xSensor == 4)
	{
		temp = 0x01;
	}
	counter *= 2;
	LineSensorOldStateTemp = Line_Sensor_GetValue() & temp;
	if (LineSensorOldStateTemp)
	{
		counter -= 1;
	}
	while (counter)
	{
		LineSensorNewStateTemp = Line_Sensor_GetValue() & temp;
		if (LineSensorNewStateTemp != LineSensorOldStateTemp)
		{
			counter--;
		}
		LineSensorOldStateTemp = LineSensorNewStateTemp;
		DC_Motor(1, L_F_Motor_Speed);
		DC_Motor(2, R_F_Motor_Speed);
		DC_Motor(3, L_F_Motor_Speed);
		DC_Motor(4, R_F_Motor_Speed);
	}
	DC_Motor(1, 0);
	DC_Motor(2, 0);
	DC_Motor(3, 0);
	DC_Motor(4, 0);
	_delay_ms1(delay_time);
}
void Line_Sensor_Turn_two(int L_F_Motor_Speed, int R_F_Motor_Speed, int xSensor, int ySensor, int delay_time)
{
	Line_Sensor_Turn(L_F_Motor_Speed, R_F_Motor_Speed, xSensor, 1, delay_time);
	delay(1);
	Line_Sensor_Turn(L_F_Motor_Speed, R_F_Motor_Speed, ySensor, 1, delay_time);
}
void Line_Sensor_Turn_four(int L_F_Motor_Speed, int R_F_Motor_Speed, int xSensor, int ySensor, int delay_time)
{
	Line_Sensor_Turn4(L_F_Motor_Speed, R_F_Motor_Speed, xSensor, 1, delay_time);
	delay(1);
	Line_Sensor_Turn4(L_F_Motor_Speed, R_F_Motor_Speed, ySensor, 1, delay_time);
}
/*******************************************************************************
 * Description  :
 * Input  param :
 * Output param :
 * Detail       :
 *******************************************************************************/
void Line_Sensor_Turn_4Motor(int L_Motor_Speed, int R_Motor_Speed, int xSensor, int counter, int delay_time)
{
	unsigned char LineSensorNewStateTemp = 0;
	unsigned char LineSensorOldStateTemp = 0;
	unsigned char temp = 0;
	if (xSensor == Out_Left_Sensor)
	{
		temp = 0x10;
	}
	if (xSensor == Left_Sensor)
	{
		temp = 0x08;
	}
	if (xSensor == Middle_Sensor)
	{
		temp = 0x04;
	}
	if (xSensor == Right_Sensor)
	{
		temp = 0x02;
	}
	if (xSensor == Out_Right_Sensor)
	{
		temp = 0x01;
	}
	counter *= 2;
	LineSensorOldStateTemp = Line_Sensor_GetValue() & temp;
	if (LineSensorOldStateTemp)
	{
		counter -= 1;
	}
	while (counter)
	{
		LineSensorNewStateTemp = Line_Sensor_GetValue() & temp;
		if (LineSensorNewStateTemp != LineSensorOldStateTemp)
		{
			counter--;
		}
		LineSensorOldStateTemp = LineSensorNewStateTemp;
		DC_Motor(1, L_Motor_Speed);
		DC_Motor(2, R_Motor_Speed);
		DC_Motor(3, L_Motor_Speed);
		DC_Motor(4, R_Motor_Speed);
	}
	DC_Motor(1, 0);
	DC_Motor(2, 0);
	DC_Motor(3, 0);
	DC_Motor(4, 0);
	_delay_ms1(delay_time);
}
/*******************************************************************************
 * Description  :
 * Input  param :
 * Output param :
 * Detail       :
 *******************************************************************************/
bool Line_Sensor_JudgeState(int OutLeftState, int LeftState, int MiddleState, int RightState, int OutRightState)
{
	unsigned char LineSensorStateTemp = Line_Sensor_GetValue();
	//------------------------------------------------
	if (OutRightState == 0)
	{
		if (!(LineSensorStateTemp & 0x01))
		{
			return 0;
		}
	}
	else if (OutRightState == 1)
	{
		if (LineSensorStateTemp & 0x01)
		{
			return 0;
		}
	}
	//-----------------------------------------------
	LineSensorStateTemp >>= 1;
	if (RightState == 0)
	{
		if (!(LineSensorStateTemp & 0x01))
		{
			return 0;
		}
	}
	else if (RightState == 1)
	{
		if (LineSensorStateTemp & 0x01)
		{
			return 0;
		}
	}
	//-----------------------------------------------
	LineSensorStateTemp >>= 1;
	if (MiddleState == 0)
	{
		if (!(LineSensorStateTemp & 0x01))
		{
			return 0;
		}
	}
	else if (MiddleState == 1)
	{
		if (LineSensorStateTemp & 0x01)
		{
			return 0;
		}
	}
	//-----------------------------------------------
	LineSensorStateTemp >>= 1;
	if (LeftState == 0)
	{
		if (!(LineSensorStateTemp & 0x01))
		{
			return 0;
		}
	}
	else if (LeftState == 1)
	{
		if (LineSensorStateTemp & 0x01)
		{
			return 0;
		}
	}
	//-----------------------------------------------
	LineSensorStateTemp >>= 1;
	if (OutLeftState == 0)
	{
		if (!(LineSensorStateTemp & 0x01))
		{
			return 0;
		}
	}
	else if (OutLeftState == 1)
	{
		if (LineSensorStateTemp & 0x01)
		{
			return 0;
		}
	}
	return 1;
}
int Line_Sensor_GetValue(void)
{
	return buffer[0];
}
int Remocon_GetValue(void)
{
	return buffer[0];
}
void line_track_mode(int lspeed1, int rspeed1, int lspeed2, int rspeed2, int lspeed3, int rspeed3, int lspeed4, int rspeed4, int lspeed5, int rspeed5)
{
	if (Line_Sensor_JudgeState(2, 0, 1, 0, 2))
	{
		DC_Double_Motor(1, lspeed1, 2, rspeed1);
	}
	if (Line_Sensor_JudgeState(2, 1, 1, 0, 2))
	{
		DC_Double_Motor(1, lspeed2, 2, rspeed2);
	}
	if (Line_Sensor_JudgeState(2, 1, 0, 0, 2))
	{
		DC_Double_Motor(1, lspeed3, 2, rspeed3);
	}
	if (Line_Sensor_JudgeState(2, 0, 1, 1, 2))
	{
		DC_Double_Motor(1, lspeed4, 2, rspeed4);
	}
	if (Line_Sensor_JudgeState(2, 0, 0, 1, 2))
	{
		DC_Double_Motor(1, lspeed5, 2, rspeed5);
	}
}
void line_track_4mode(int lspeed1, int rspeed1, int lspeed2, int rspeed2, int lspeed3, int rspeed3, int lspeed4, int rspeed4, int lspeed5, int rspeed5)
{
	if (Line_Sensor_JudgeState(2, 0, 1, 0, 2))
	{
		DC_Double_Motor(1, lspeed1, 2, rspeed1);
		DC_Double_Motor(3, lspeed1, 4, rspeed1);
	}
	if (Line_Sensor_JudgeState(2, 1, 1, 0, 2))
	{
		DC_Double_Motor(1, lspeed2, 2, rspeed2);
		DC_Double_Motor(3, lspeed2, 4, rspeed2);
	}
	if (Line_Sensor_JudgeState(2, 1, 0, 0, 2))
	{
		DC_Double_Motor(1, lspeed3, 2, rspeed3);
		DC_Double_Motor(3, lspeed3, 4, rspeed3);
	}
	if (Line_Sensor_JudgeState(2, 0, 1, 1, 2))
	{
		DC_Double_Motor(1, lspeed4, 2, rspeed4);
		DC_Double_Motor(3, lspeed4, 4, rspeed4);
	}
	if (Line_Sensor_JudgeState(2, 0, 0, 1, 2))
	{
		DC_Double_Motor(1, lspeed5, 2, rspeed5);
		DC_Double_Motor(3, lspeed5, 4, rspeed5);
	}
}

// IIC主机向从机发送数据
void send_iic(int iic_slave_address, const byte *buffer, int size)
{
	Wire.beginTransmission(iic_slave_address);
	Wire.write(buffer, size);
	Wire.endTransmission();
}

// IIC主机向从机读取数据
byte read_iic(int iic_slave_address, byte *buffer, int size)
{
	byte i = 0;
	int n = Wire.requestFrom(iic_slave_address, size);
	while (Wire.available())
	{							 // slave may send less than requested
		buffer[i] = Wire.read(); // receive a byte as character
		i++;
		// Serial.print(c);         // print the character
	}
	return n;
}

static const byte line_track_address = 5; // 巡线板的IIC地址
unsigned long linetrack_set_start_time = 0;
byte set_threshold_flag = 0;
static const byte linetrack_get_id_tx_buf[] = {0x24, 0x4D, 0x3C, 0x00, 0x02, 0x02};				 // 获取巡线板ID命令
static const byte linetrack_adjust_tx_buf[] = {0x24, 0x4D, 0x3C, 0x00, 0x09, 0x09};				 // 巡线板开始设置阈值校正命令
static const byte linetrack_threshold_set_query_tx_buf[] = {0x24, 0x4D, 0x3C, 0x00, 0x0A, 0x0A}; // 巡线板阈值设置是否完成查询命令
static const byte linetrack_high_get_tx_buf[] = {0x24, 0x4D, 0x3C, 0x00, 0x07, 0x07};			 // 巡线板高阈值获取命令
static const byte linetrack_low_get_tx_buf[] = {0x24, 0x4D, 0x3C, 0x00, 0x08, 0x08};
/**
 * 巡线板校正操作步骤
 * 1.按住start按键开机(或者按住start键再按复位)，等待开机完成后显示红灯。
 * 2.显示红灯后有5秒时间接入巡线板，接入巡线板后，主板显示黄灯，此时就可以开始校正巡线板。
 * 3.校正巡线板的方法是让巡线板的5个传感器不断交叉识别黑和白，校正完成后，主板会显示蓝灯。
 */
/**
 * @description: 循环检测巡线传感器的接入和断开
 * @param {int} calibrate_model 1:按下开始按键后接入巡线板等待3看是否选择按键进入校准模式
 * 				2.按下开始按键后接入巡线板立即进入校准模式(用于生产)
 * @return {*}
 */
byte detect_line_track_connection(int calibrate_model)
{
	byte set_state = 0; // 巡线板设置状态
	byte read_data[9] = {0};
	byte temp[5] = {0};

	// 按下开始按钮后5秒内接入巡线板
	if (!getBoardStartButtonState())
	{
		setBoardRGB(0, 1, 1); // 按下按钮等待巡线板连接显示为红色
		Serial.println("waiting linetrack connect...");
		linetrack_set_start_time = millis();
		// 以主机身份加入IIC通信
		Wire.begin();
		while (millis() - linetrack_set_start_time < 5000)
		{
			// 向巡线板发送查询ID的命令
			send_iic(line_track_address, linetrack_get_id_tx_buf, 6);
			delay(5);
			send_iic(line_track_address, linetrack_get_id_tx_buf, 6);
			delay(5);
			// 接收巡线板返回的数据，数据为9个byte
			read_iic(line_track_address, read_data, 9);

			if (read_data[7] == 0x36) // 接入的是巡线传感器
			{
				set_state = 1;
				break;
			}
			else
			{
				// Serial.println("error!");
				// Serial.print("received error sensor ID:");
				// Serial.println(read_data[7],HEX);
			}
		}

		if (read_data[7] != 0x36) return set_state; // 接入的不是巡线板,返回
		
		setBoardRGB(0, 0, 1); // 正确接入巡线板显示黄色
		linetrack_set_start_time = millis();
		Serial.println("linetrack connected!");
		set_threshold_flag = 0; // 初始化设置阈值标志
		// 等待设置完成阈值后退出
		while (!set_threshold_flag)
		{
			/**
			 * 等待3秒，看主板是否选择设置巡线板阈值
			 * 设置2800是因为巡线板这边等待主机3秒看主机是否设置阈值，2800小一点保证能生效
			 * */
			if (millis() - linetrack_set_start_time > 2800)
			{
				Serial.println("Exit set track threshold!");
				// MRT6_ShowString(0,24,1,"Exit set track threshold!",1);
				break;
			}

			if (calibrate_model != 2) continue;	// 等待按上键或选择的是模式2就开始设置巡线板的阈值

			linetrack_set_start_time = millis();
			delay(2000); // 模式2下一接上巡线板等待一定时间
			Serial.println("start set threshold");
			// MRT6_ShowString(0,24,1,"start set threshold",1);
			send_iic(line_track_address, linetrack_adjust_tx_buf, 6);
			delay(1);
			read_iic(line_track_address, read_data, 1);
			Serial.println(read_data[0]);
			if (read_data[0] == 1)
			{ // 巡线板正确的回复了数据
				Serial.println("linetrack ack!");
				// MRT6_ShowString(0,32,1,"linetrack ack!",1);
			}
			delay(5000); // 巡线板阈值不可能马上设置好，先等待一段时间再查询是否设置好阈值
			while (1)
			{	// 循环查询巡线板的阈值是否设置完成
				send_iic(line_track_address, linetrack_threshold_set_query_tx_buf, 6);
				delay(1);
				read_iic(line_track_address, read_data, 9);
				if (read_data[7] != 0x01) continue; // 没完成，继续查询
				
				Serial.println("set threshold success");
				set_threshold_flag = 1;

				// 读取校准后的高阈值
				send_iic(line_track_address, linetrack_high_get_tx_buf, 6);
				delay(1);
				read_iic(line_track_address, read_data, 9);
				for (int i = 0; i < 5; i++)
				{
					temp[i] = read_data[2 + i]; // 保存高阈值用于后续对比
					Serial.print(read_data[2 + i]);
					Serial.print("% ");
				}
				Serial.println("");

				// 读取校准后的低阈值，并检测阈值的合法性
				memset(read_data, 0, sizeof(read_data));
				send_iic(line_track_address, linetrack_low_get_tx_buf, 6);
				delay(10);
				read_iic(line_track_address, read_data, 9);
				for (int i = 0; i < 5; i++)
				{
					Serial.print(read_data[2 + i]);
					Serial.print("% ");
					if(temp[i] -read_data[2 + i] < 5) // 高阈值和低阈值的差值过于小则判定为失败
					{
						setBoardRGB(0, 1, 1); // 红色提示校准失败
						while(1);			  // 停留在这
					}
				}
				Serial.println("");
				break;

				delay(100);
			}
		}

		// 前面已经设置好巡线板的阈值，主板从原来的IIC主机切换为IIC从机
		Wire.begin(address);		  // join i2c bus with address #8
		Wire.onReceive(receiveEvent); // register event
		Serial.println("linetrace");
		
		Serial.println("Exit setting linetrack threshold");
		setBoardRGB(1, 1, 0); // 结束显示巡线板阈值设定显示蓝色
	}
	return set_state;
}

double Setpoint; // 希望的道路偏移值
int basis_speed = 40, max_speed = 70;
double Input, Output;

// double kp_s =130, ki_s=10, kd_s=80; //初始化PID的三个参数
PID_num PID_Set = {2, 0.1, 0.1}; // 创建PID三个值结构体变量

// 创建1个PID控制器的实例
PID MRT_Friends_PID(&Input, &Output, &Setpoint, PID_Set.KP, PID_Set.KI, PID_Set.KD, DIRECT);

char position = 0, lastPosition = 0;

void MRT_Friends_set_PID_param(double Kp, double Ki, double Kd)
{
	MRT_Friends_PID.SetTunings(Kp, Ki, Kd);
}

//**初始化PID**//
void MRT_Friends_PID_init(void)
{

	// 打开 PID 控制器
	MRT_Friends_PID.SetMode(AUTOMATIC);

	// 设置控制量(输出量)的范围，在此应用中，控制量是占空比，范围是-150~150
	MRT_Friends_PID.SetOutputLimits(-100, 100);

	// 设置计算采样周期
	MRT_Friends_PID.SetSampleTime(10);
}

void MRT_Friends_set_PID_Motor_speed(int _basis_speed, int _max_speed)
{
	basis_speed = _basis_speed;
	max_speed = _max_speed;
}

/**
 * @brief PID执行函数
 * 
 * @param lane_point 道路偏移值
 */
void setDcMotor_PID(float lane_point)
{
	// 输入是道路的偏移值，输出是马达的速度
	// 用道路的偏移值来控制马达的速度
	int speed_l = 0, speed_r = 0;
	Setpoint = lane_point;
	Input = get_lane();
	// Serial.print("lastPosition:");
	// Serial.println((int)lastPosition);
	MRT_Friends_PID.Compute();
	Serial.print("Output:");
	Serial.println(Output);
	speed_l = basis_speed + Output;
	speed_r = basis_speed - Output;

	speed_l = constrain(speed_l,-max_speed,max_speed);
	speed_r = constrain(speed_r,-max_speed,max_speed);
	
	DC_Double_Motor(1, speed_l, 2, speed_r);
	DC_Double_Motor(3, speed_l, 4, speed_r);
}

/**
 * @brief 获取道路偏移值 = 
 * (left_adc * 1 * 100+ middle_adc * 2 * 100+ right_adc * 3 * 100) / (left_adc + middle_adc + right_adc)
 * = ((left_adc * 100 + middle_adc * 100 + right_adc * 100) + (middle_adc * 100 + right_adc * 2 * 100)) / 
 * (left_adc + middle_adc + right_adc)
 * 理论上 left_adc = 0, middle_adc = 0,  right_adc = 100 时，上述的值最大300,当是实际情况是，2个IR传感器的
 * 距离刚好是电工胶带的距离(1.9),所以在巡线板中间3个传感器不脱线的情况下，left_adc = 0, middle_adc = 0 不会
 * 同时为0，而是一个减小的情况下，另外一个会增大，所以实际的最大值会在250左右(注意不是一定是250)，同理最小值
 * 是150左右，当巡线板位于黑线中间的时候，值是100左右。把上述结果减去200，得出最终的道路偏移值的范围大概是
 * -50 - 50。
 * 上述算法参考 QTRSensors库,
 * github地址:https://github.com/pololu/qtr-sensors-arduino
 * 官方地址:https://www.pololu.com/category/123/pololu-qtr-reflectance-sensors
 * @return char 道路偏移值 范围大概是 -50 - 50
 */
char get_lane(void)
{
	uint32_t avg = 0; // this is for the weighted total，a weighted average of the sensor,传感器的加权平均数
	uint16_t sum = 0;

	if (I2C_flag)
	{
		for (int i = 1; i < 4; i++)
		{
			avg += buffer[i] * (i * 100);
			sum += buffer[i];
		}

		if(sum < 285)
		{
			position = (int)(avg / sum) - 200;
			// Serial.println(position, DEC);
			lastPosition = position;
			I2C_flag = 0;
			return position;
		}
		else	// 脱线
		{
			if(lastPosition > 0) position = -50;
			else  position = 50;
			lastPosition = position;
			I2C_flag = 0;
			return position;
		}
	}
	return lastPosition;
}

/**
 * @brief PID巡线,此函数要放在主循环中不断执行
 *
 */
void MRT_Friends_line_track_pid(void)
{
	setDcMotor_PID(0);
}