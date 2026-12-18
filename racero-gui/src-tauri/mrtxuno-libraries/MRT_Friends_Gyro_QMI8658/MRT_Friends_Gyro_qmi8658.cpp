#include "MRT_Friends_Gyro_qmi8658.h"
#include "Wire.h"
//#define QMI8658_UINT_MG_DPS

#define QFABS(X)                    ((X) < 0.0f ? (-1.0f * (X)) : (X))

#if defined(QMI8658_DATA_PROCESS)
#define QMI8658_BIAS_NUM		50			// 检测的样本数
#define QMI8658_ACC_DIFF		0.05f		// 加速度静止判断阈值
#define QMI8658_GYR_DIFF		0.0045f		// 陀螺仪静止判断阈值
static qmi8658_cali g_proc;
#endif

static qmi8658_state g_imu;

float g_acc[3] = {0};
float g_gyro[3] = {0};

void IIC_io_write_double_byte(uint8_t slaveAddr, uint8_t flashAddr, uint8_t wData)
{ 
	Wire.begin();
	Wire.beginTransmission(slaveAddr);
	Wire.write(flashAddr);
	Wire.write(wData);
	Wire.endTransmission();
}

// 读取IIC寄存器上的指定个字节
void IIC_io_Read_n_Byte(uint8_t slaveAddr,uint8_t regAddr, uint8_t* buf, uint16_t len)
{
    // int i;
    // IIC_io_Start(); 
	// IIC_io_Send_Byte(slaveAddr); // 这个是写地址
	// IIC_io_Wait_Ack();
    // IIC_io_Send_Byte(regAddr);    
	// IIC_io_Wait_Ack();
    // IIC_io_Stop();
    
    // IIC_io_Start();
    // IIC_io_Send_Byte(slaveAddr | 1); // 这个是读地址
    // IIC_io_Wait_Ack();
    // for(i=0;i<len;i++)
    // {
    //     if(i == len-1) { // 接收最后一字节的数据要回 NACK
    //         *buf = IIC_io_Read_Byte(0);
    //     } else {
    //         *buf = IIC_io_Read_Byte(1);
    //     }
    //     buf++;
    // }
    // IIC_io_Stop();
	int i=0;
	Wire.begin();
	Wire.beginTransmission(slaveAddr);
	Wire.write(regAddr);
	Wire.endTransmission();

    // 作为主机加入IIC总线
	Wire.begin();
	Wire.requestFrom(slaveAddr,len);    // 向2号从机请求6bit的数据
	while(Wire.available())   // 等待从机发送完数据
	{
		buf[i++] = Wire.read();   // 将数据作为字符接收
		// Serial.println(c);      // 串口输出字符
	}
}

unsigned char qmi8658_write_reg(unsigned char reg, unsigned char value)
{
	unsigned char ret=0;
	unsigned int retry = 0;

	while((!ret) && (retry++ < 5))
	{
#if defined(QST_USE_SPI)
		ret = mx_spi1_write(reg&0x7f, value);
#else
		//ret = mx_i2c1_write(g_imu.slave<<1, reg, value);
        IIC_io_write_double_byte(g_imu.slave, reg, value);
#endif
	}
	return ret;
}

unsigned char qmi8658_write_regs(unsigned char reg, unsigned char *value, unsigned char len)
{
	int i, ret=0;

	for(i=0; i<len; i++)
	{
		qmi8658_write_reg(reg+i, value[i]);
	}

	return ret;
}

unsigned char qmi8658_read_reg(unsigned char reg, unsigned char* buf, unsigned short len)
{
//	unsigned char ret=0;
//	unsigned int retry = 0;

//	while((!ret) && (retry++ < 5))
//	{
//#if defined(QST_USE_SPI)
//		ret = mx_spi1_read(reg|0x80, buf, len);
//#else
//		ret = mx_i2c1_read(g_imu.slave<<1, reg, buf, len);
//#endif
//	}
//	return ret;
    IIC_io_Read_n_Byte(g_imu.slave, reg, buf, len);
    return 1;
}

void qmi8658_delay(unsigned int ms)
{
	delay(ms);
}

void qmi8658_axis_convert(float data_a[3], float data_g[3], int layout)
{
	float raw[3],raw_g[3];

	raw[0] = data_a[0];
	raw[1] = data_a[1];
	//raw[2] = data[2];
	raw_g[0] = data_g[0];
	raw_g[1] = data_g[1];
	//raw_g[2] = data_g[2];

	if(layout >=4 && layout <= 7)
	{
		data_a[2] = -data_a[2];
		data_g[2] = -data_g[2];
	}

	if(layout%2)
	{
		data_a[0] = raw[1];
		data_a[1] = raw[0];
		
		data_g[0] = raw_g[1];
		data_g[1] = raw_g[0];
	}
	else
	{
		data_a[0] = raw[0];
		data_a[1] = raw[1];

		data_g[0] = raw_g[0];
		data_g[1] = raw_g[1];
	}

	if((layout==1)||(layout==2)||(layout==4)||(layout==7))
	{
		data_a[0] = -data_a[0];
		data_g[0] = -data_g[0];
	}
	if((layout==2)||(layout==3)||(layout==6)||(layout==7))
	{
		data_a[1] = -data_a[1];
		data_g[1] = -data_g[1];
	}
}

#if defined(QMI8658_DATA_PROCESS)
void qmi8658_data_process(unsigned char sensor, float p_data[3])
{
	if(sensor == QMI8658_ACC_ENABLE)
	{
		if(g_proc.acc_cali_num >= QMI8658_BIAS_NUM)
		{
			g_proc.acc[0] = p_data[0] - g_proc.acc_bias[0];
			g_proc.acc[1] = p_data[1] - g_proc.acc_bias[1];
			g_proc.acc[2] = p_data[2] - g_proc.acc_bias[2];
			// calc avg p_data
			if(g_proc.acc_avg_num == 0)
			{
				g_proc.acc_avg[0] = g_proc.acc[0];
				g_proc.acc_avg[1] = g_proc.acc[1];
				g_proc.acc_avg[2] = g_proc.acc[2];
				g_proc.acc_avg_num++;
			}
			else
			{
				g_proc.acc_avg[0] = (g_proc.acc_avg[0]+g_proc.acc[0])/2.0f;
				g_proc.acc_avg[1] = (g_proc.acc_avg[1]+g_proc.acc[1])/2.0f;
				g_proc.acc_avg[2] = (g_proc.acc_avg[2]+g_proc.acc[2])/2.0f;
			}
			// calc avg p_data
			p_data[0] = g_proc.acc[0];
			p_data[1] = g_proc.acc[1];
			p_data[2] = g_proc.acc[2];
		}
		else
		{
			float diff_d[3];

			diff_d[0] = QFABS(p_data[0] - g_proc.acc[0]);
			diff_d[1] = QFABS(p_data[1] - g_proc.acc[1]);
			diff_d[2] = QFABS(p_data[2] - g_proc.acc[2]);
			g_proc.acc[0] = p_data[0];
			g_proc.acc[1] = p_data[1];
			g_proc.acc[2] = p_data[2];
			if(g_proc.acc_cali_num == 0)
			{
				g_proc.acc_bias[0] = 0.0f;
				g_proc.acc_bias[1] = 0.0f;
				g_proc.acc_bias[2] = 0.0f;
			}
			if((diff_d[0]<QMI8658_ACC_DIFF) && (diff_d[1]<QMI8658_ACC_DIFF) && (diff_d[2]<QMI8658_ACC_DIFF))
			{
				g_proc.acc_bias[0] += p_data[0];
				g_proc.acc_bias[1] += p_data[1];
				g_proc.acc_bias[2] += p_data[2];
				g_proc.acc_cali_num++;
				if(g_proc.acc_cali_num >= QMI8658_BIAS_NUM)
				{
					g_proc.acc_bias[0] /= QMI8658_BIAS_NUM;
					g_proc.acc_bias[1] /= QMI8658_BIAS_NUM;
					g_proc.acc_bias[2] /= QMI8658_BIAS_NUM;
					g_proc.acc_bias[0] = g_proc.acc_bias[0] - 0.0f;	//0.10;
					g_proc.acc_bias[1] = g_proc.acc_bias[1] - 0.0f;	//0.11;
					if((g_proc.acc_bias[2] > 8.8f) && (g_proc.acc_bias[2] < 10.6f))
					{
						g_proc.acc_bias[2] = g_proc.acc_bias[2] - ONE_G;	//9.78;
					}
					else if((g_proc.acc_bias[2] > -10.6f) && (g_proc.acc_bias[2] < -8.8f))
					{
						g_proc.acc_bias[2] = g_proc.acc_bias[2] + ONE_G;	//9.78;
					}
					else
					{
						g_proc.acc_cali_num = 0;
					}
//					qmi8658_printf("\n\nqmi8658_data_process accel done!!!\n\n");
				}
			}
			else
			{
				g_proc.acc_cali_num = 0;
			}
		}
	}
	else if(sensor == QMI8658_GYR_ENABLE)
	{
		if(g_proc.gyr_cali_num >= QMI8658_BIAS_NUM)
		{
			g_proc.gyr[0] = p_data[0] - g_proc.gyr_bias[0];
			g_proc.gyr[1] = p_data[1] - g_proc.gyr_bias[1];
			g_proc.gyr[2] = p_data[2] - g_proc.gyr_bias[2];
			// calc avg p_data
			if(g_proc.gyr_avg_num == 0)
			{
				g_proc.gyr_avg[0] = g_proc.gyr[0];
				g_proc.gyr_avg[1] = g_proc.gyr[1];
				g_proc.gyr_avg[2] = g_proc.gyr[2];
				g_proc.gyr_avg_num++;
			}
			else
			{
				g_proc.gyr_avg[0] = (g_proc.gyr_avg[0]+g_proc.gyr[0])/2.0f;
				g_proc.gyr_avg[1] = (g_proc.gyr_avg[1]+g_proc.gyr[1])/2.0f;
				g_proc.gyr_avg[2] = (g_proc.gyr_avg[2]+g_proc.gyr[2])/2.0f;
			}
			// calc avg p_data
			p_data[0] = g_proc.gyr[0];
			p_data[1] = g_proc.gyr[1];
			p_data[2] = g_proc.gyr[2];
		}
		else
		{
			float diff_d[3];

			diff_d[0] = QFABS(p_data[0] - g_proc.gyr[0]);
			diff_d[1] = QFABS(p_data[1] - g_proc.gyr[1]);
			diff_d[2] = QFABS(p_data[2] - g_proc.gyr[2]);
			g_proc.gyr[0] = p_data[0];
			g_proc.gyr[1] = p_data[1];
			g_proc.gyr[2] = p_data[2];
			if(g_proc.gyr_cali_num == 0)
			{
				g_proc.gyr_bias[0] = 0.0f;
				g_proc.gyr_bias[1] = 0.0f;
				g_proc.gyr_bias[2] = 0.0f;
			}
			if((diff_d[0]<QMI8658_GYR_DIFF) && (diff_d[1]<QMI8658_GYR_DIFF) && (diff_d[2]<QMI8658_GYR_DIFF))
			{
				g_proc.gyr_bias[0] += p_data[0];
				g_proc.gyr_bias[1] += p_data[1];
				g_proc.gyr_bias[2] += p_data[2];
				g_proc.gyr_cali_num++;
				if(g_proc.gyr_cali_num >= QMI8658_BIAS_NUM)
				{
					g_proc.gyr_bias[0] /= QMI8658_BIAS_NUM;
					g_proc.gyr_bias[1] /= QMI8658_BIAS_NUM;
					g_proc.gyr_bias[2] /= QMI8658_BIAS_NUM;
//					qmi8658_printf("\n\nqmi8658_data_process gyroscope done!!!\n\n");
				}
			}
			else
			{
				g_proc.gyr_cali_num = 0;
			}
		}
	}
}
#endif

void qmi8658_config_acc(enum qmi8658_AccRange range, enum qmi8658_AccOdr odr, enum qmi8658_LpfConfig lpfEnable, enum qmi8658_StConfig stEnable)
{
	unsigned char ctl_dada;

	switch(range)
	{
		case Qmi8658AccRange_2g:
			g_imu.ssvt_a = (1<<14);
			break;
		case Qmi8658AccRange_4g:
			g_imu.ssvt_a = (1<<13);
			break;
		case Qmi8658AccRange_8g:
			g_imu.ssvt_a = (1<<12);
			break;
		case Qmi8658AccRange_16g:
			g_imu.ssvt_a = (1<<11);
			break;
		default: 
			range = Qmi8658AccRange_8g;
			g_imu.ssvt_a = (1<<12);
	}
	if(stEnable == Qmi8658St_Enable)
		ctl_dada = (unsigned char)range|(unsigned char)odr|0x80;
	else
		ctl_dada = (unsigned char)range|(unsigned char)odr;
		
	qmi8658_write_reg(Qmi8658Register_Ctrl2, ctl_dada);
// set LPF & HPF
	qmi8658_read_reg(Qmi8658Register_Ctrl5, &ctl_dada, 1);
	ctl_dada &= 0xf0;
	if(lpfEnable == Qmi8658Lpf_Enable)
	{
		ctl_dada |= A_LSP_MODE_3;
		ctl_dada |= 0x01;
	}
	else
	{
		ctl_dada &= ~0x01;
	}
	//ctl_dada = 0x00;
	qmi8658_write_reg(Qmi8658Register_Ctrl5,ctl_dada);
// set LPF & HPF
}

void qmi8658_config_gyro(enum qmi8658_GyrRange range, enum qmi8658_GyrOdr odr, enum qmi8658_LpfConfig lpfEnable, enum qmi8658_StConfig stEnable)
{
	// Set the CTRL3 register to configure dynamic range and ODR
	unsigned char ctl_dada; 

	// Store the scale factor for use when processing raw data
	switch (range)
	{
		case Qmi8658GyrRange_16dps:
			g_imu.ssvt_g = 2048;
			break;			
		case Qmi8658GyrRange_32dps:
			g_imu.ssvt_g = 1024;
			break;
		case Qmi8658GyrRange_64dps:
			g_imu.ssvt_g = 512;
			break;
		case Qmi8658GyrRange_128dps:
			g_imu.ssvt_g = 256;
			break;
		case Qmi8658GyrRange_256dps:
			g_imu.ssvt_g = 128;
			break;
		case Qmi8658GyrRange_512dps:
			g_imu.ssvt_g = 64;
			break;
		case Qmi8658GyrRange_1024dps:
			g_imu.ssvt_g = 32;
			break;
		case Qmi8658GyrRange_2048dps:
			g_imu.ssvt_g = 16;
			break;
//		case Qmi8658GyrRange_4096dps:
//			g_imu.ssvt_g = 8;
//			break;
		default: 
			range = Qmi8658GyrRange_512dps;
			g_imu.ssvt_g = 64;
			break;
	}

	if(stEnable == Qmi8658St_Enable)
		ctl_dada = (unsigned char)range|(unsigned char)odr|0x80;
	else
		ctl_dada = (unsigned char)range | (unsigned char)odr;
	qmi8658_write_reg(Qmi8658Register_Ctrl3, ctl_dada);

// Conversion from degrees/s to rad/s if necessary
// set LPF & HPF
	qmi8658_read_reg(Qmi8658Register_Ctrl5, &ctl_dada,1);
	ctl_dada &= 0x0f;
	if(lpfEnable == Qmi8658Lpf_Enable)
	{
		ctl_dada |= G_LSP_MODE_3;
		ctl_dada |= 0x10;
	}
	else
	{
		ctl_dada &= ~0x10;
	}
	//ctl_dada = 0x00;
	qmi8658_write_reg(Qmi8658Register_Ctrl5,ctl_dada);
// set LPF & HPF
}


void qmi8658_send_ctl9cmd(enum qmi8658_Ctrl9Command cmd)
{
	unsigned char	status1 = 0x00;
	unsigned short count=0;
    
    #if 1
	unsigned char status_reg = Qmi8658Register_StatusInt;	
	unsigned char cmd_done = 0x80;
	#else
	unsigned char status_reg = Qmi8658Register_Status1;
	unsigned char cmd_done = 0x01;
	#endif
    
	qmi8658_write_reg(Qmi8658Register_Ctrl9, (unsigned char)cmd);	// write commond to ctrl9
#if defined(QMI8658_NEW_FIRMWARE)


	qmi8658_read_reg(status_reg, &status1, 1);
	while(((status1&cmd_done)!=cmd_done)&&(count++<100))		// read statusINT until bit7 is 1
	{
		qmi8658_delay(1);
		qmi8658_read_reg(status_reg, &status1, 1);
	}
	qmi8658_write_reg(Qmi8658Register_Ctrl9, qmi8658_Ctrl9_Cmd_NOP);	// write commond  0x00 to ctrl9
	count = 0;
	qmi8658_read_reg(status_reg, &status1, 1);
	while(((status1&cmd_done)==cmd_done)&&(count++<100))		// read statusINT until bit7 is 0
	{
		qmi8658_delay(1);	// 1 ms
		qmi8658_read_reg(status_reg, &status1, 1);
	}
#else
	while(((status1&QMI8658_STATUS1_CMD_DONE)==0)&&(count++<100))
	{
		qmi8658_delay(1);
		qmi8658_read_reg(Qmi8658Register_Status1, &status1, sizeof(status1));
	}
#endif

}

unsigned char qmi8658_readStatusInt(void)
{
	unsigned char status_int;

	qmi8658_read_reg(Qmi8658Register_StatusInt, &status_int, 1);

	return status_int;
}

unsigned char qmi8658_readStatus0(void)
{
	unsigned char status0;

	qmi8658_read_reg(Qmi8658Register_Status0, &status0, 1);

	return status0;
}

unsigned char qmi8658_readStatus1(void)
{
	unsigned char status1;
	
	qmi8658_read_reg(Qmi8658Register_Status1, &status1, 1);

	return status1;
}

float qmi8658_readTemp(void)
{
	unsigned char buf[2];
	short temp = 0;
	float temp_f = 0;

	qmi8658_read_reg(Qmi8658Register_Tempearture_L, buf, 2);
	temp = ((short)buf[1]<<8)|buf[0];
	temp_f = (float)temp/256.0f;

	return temp_f;
}

void qmi8658_read_timestamp(unsigned int *tim_count)
{
	unsigned char	buf[3];
	unsigned int timestamp;

	if(tim_count)
	{
		qmi8658_read_reg(Qmi8658Register_Timestamp_L, buf, 3);
		timestamp = (unsigned int)(((unsigned int)buf[2]<<16)|((unsigned int)buf[1]<<8)|buf[0]);
		if(timestamp > g_imu.timestamp)
			g_imu.timestamp = timestamp;
		else
			g_imu.timestamp = (timestamp+0x1000000-g_imu.timestamp);

		*tim_count = g_imu.timestamp;		
	}
}

void qmi8658_read_sensor_data(float acc[3], float gyro[3])
{
	unsigned char	buf_reg[12];
	short 			raw_acc_xyz[3];
	short 			raw_gyro_xyz[3];

	qmi8658_read_reg(Qmi8658Register_Ax_L, buf_reg, 12);
	raw_acc_xyz[0] = (short)((unsigned short)(buf_reg[1]<<8) |( buf_reg[0]));
	raw_acc_xyz[1] = (short)((unsigned short)(buf_reg[3]<<8) |( buf_reg[2]));
	raw_acc_xyz[2] = (short)((unsigned short)(buf_reg[5]<<8) |( buf_reg[4]));

	raw_gyro_xyz[0] = (short)((unsigned short)(buf_reg[7]<<8) |( buf_reg[6]));
	raw_gyro_xyz[1] = (short)((unsigned short)(buf_reg[9]<<8) |( buf_reg[8]));
	raw_gyro_xyz[2] = (short)((unsigned short)(buf_reg[11]<<8) |( buf_reg[10]));

#if defined(QMI8658_UINT_MG_DPS)
	// mg
	acc[0] = (float)(raw_acc_xyz[0]*1000.0f)/g_imu.ssvt_a;
	acc[1] = (float)(raw_acc_xyz[1]*1000.0f)/g_imu.ssvt_a;
	acc[2] = (float)(raw_acc_xyz[2]*1000.0f)/g_imu.ssvt_a;
#else
	// m/s2
	acc[0] = (float)(raw_acc_xyz[0]*ONE_G)/g_imu.ssvt_a;
	acc[1] = (float)(raw_acc_xyz[1]*ONE_G)/g_imu.ssvt_a;
	acc[2] = (float)(raw_acc_xyz[2]*ONE_G)/g_imu.ssvt_a;
#endif

#if defined(QMI8658_UINT_MG_DPS)
	// dps
	gyro[0] = (float)(raw_gyro_xyz[0]*1.0f)/g_imu.ssvt_g;
	gyro[1] = (float)(raw_gyro_xyz[1]*1.0f)/g_imu.ssvt_g;
	gyro[2] = (float)(raw_gyro_xyz[2]*1.0f)/g_imu.ssvt_g;
#else
	// rad/s
	gyro[0] = (float)(raw_gyro_xyz[0]*0.01745f)/g_imu.ssvt_g;		// *pi/180
	gyro[1] = (float)(raw_gyro_xyz[1]*0.01745f)/g_imu.ssvt_g;
	gyro[2] = (float)(raw_gyro_xyz[2]*0.01745f)/g_imu.ssvt_g;
#endif

#if defined(QMI8658_DATA_PROCESS)
	qmi8658_data_process(QMI8658_GYR_ENABLE, gyro);
#endif
}

void qmi8658_read_xyz(float acc[3], float gyro[3])
{
	unsigned char	status;

#if defined(QMI8658_SYNC_SAMPLE_MODE)
	qmi8658_read_reg(Qmi8658Register_StatusInt, &status, 1);
	if(status&0x01)
#else
	qmi8658_read_reg(Qmi8658Register_Status0, &status, 1);
	if(status&0x03)
#endif
	{
		qmi8658_read_sensor_data(acc, gyro);
		qmi8658_axis_convert(acc, gyro, 0);
		g_imu.imu[0] = acc[0];
		g_imu.imu[1] = acc[1];
		g_imu.imu[2] = acc[2];
		g_imu.imu[3] = gyro[0];
		g_imu.imu[4] = gyro[1];
		g_imu.imu[5] = gyro[2];
	}
	else
	{
		acc[0] = g_imu.imu[0];
		acc[1] = g_imu.imu[1];
		acc[2] = g_imu.imu[2];
		gyro[0] = g_imu.imu[3];
		gyro[1] = g_imu.imu[4];
		gyro[2] = g_imu.imu[5];
		// qmi8658_printf("data ready fail!\n");
		Serial.println("data ready fail!");
	}
}


void qmi8658_enableSensors(unsigned char enableFlags)
{
#if defined(QMI8658_SYNC_SAMPLE_MODE)
	qmi8658_write_reg(Qmi8658Register_Ctrl7, enableFlags | 0x80);
#else
	qmi8658_write_reg(Qmi8658Register_Ctrl7, enableFlags & 0x0f);
#endif
	qmi8658_delay(1);
}


//void qmi8658_dump_reg(void)
//{
//	unsigned char read_data = 0x00;

//	qmi8658_read_reg(Qmi8658Register_Ctrl1, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl1=0x%x \n", read_data);
//	qmi8658_read_reg(Qmi8658Register_Ctrl2, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl2=0x%x \n", read_data);
//	qmi8658_read_reg(Qmi8658Register_Ctrl3, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl3=0x%x \n", read_data);
//	qmi8658_read_reg(Qmi8658Register_Ctrl4, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl4=0x%x \n", read_data);
//	qmi8658_read_reg(Qmi8658Register_Ctrl5, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl5=0x%x \n", read_data);
//	qmi8658_read_reg(Qmi8658Register_Ctrl6, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl6=0x%x \n", read_data);
//	qmi8658_read_reg(Qmi8658Register_Ctrl7, &read_data, 1);
//	qmi8658_printf("Qmi8658Register_Ctrl7=0x%x \n", read_data);
//}

unsigned char qmi8658_get_id(void)
{
	unsigned char qmi8658_chip_id = 0x00;
	unsigned char qmi8658_slave[2] = {QMI8658_SLAVE_ADDR_L, QMI8658_SLAVE_ADDR_H};
	unsigned char iCount = 0;	

    g_imu.slave = qmi8658_slave[0];
	qmi8658_read_reg(Qmi8658Register_WhoAmI, &qmi8658_chip_id, 1);
    qmi8658_write_reg(Qmi8658Register_Ctrl1, 0x60);
//	qmi8658_printf("Qmi8658Register_WhoAmI = 0x%x\n", (int)qmi8658_chip_id);
//	qmi8658_printf("qmi8658_init slave=0x%x WhoAmI=0x%x\n", g_imu.slave,qmi8658_chip_id);

	return qmi8658_chip_id;
}

#if defined(QMI8658_USE_WOM)
void qmi8658_enableWakeOnMotion(enum qmi8658_Interrupt int_set, enum qmi8658_WakeOnMotionThreshold threshold, unsigned char blankingTime)
{
	unsigned char cal1_1_reg = (unsigned char)threshold;
	unsigned char cal1_2_reg  = (unsigned char)int_set | (blankingTime & 0x3F);
	unsigned char status1 = 0;
	int count = 0;

	qmi8658_enableSensors(QMI8658_DISABLE_ALL);
	qmi8658_config_acc(Qmi8658AccRange_8g, Qmi8658AccOdr_LowPower_21Hz, Qmi8658Lpf_Disable, Qmi8658St_Disable);

	qmi8658_write_reg(Qmi8658Register_Cal1_L, cal1_1_reg);
	qmi8658_write_reg(Qmi8658Register_Cal1_H, cal1_2_reg);
	// ctrl9 wom setting
	qmi8658_write_reg(Qmi8658Register_Ctrl9, qmi8658_Ctrl9_Cmd_WoM_Setting);
	while(((status1&QMI8658_STATUS1_CMD_DONE)==0)&&(count++<50))
	{
		qmi8658_delay(1);
		qmi8658_read_reg(Qmi8658Register_Status1, &status1, sizeof(status1));
	}
	// ctrl9 wom setting
	qmi8658_enableSensors(QMI8658_ACC_ENABLE);
}

void qmi8658_disableWakeOnMotion(void)
{
	unsigned char status1 = 0;
	int count = 0;

	qmi8658_enableSensors(QMI8658_DISABLE_ALL);
	qmi8658_write_reg(Qmi8658Register_Cal1_L, 0);
	qmi8658_write_reg(Qmi8658Register_Cal1_H, 0);
	
	qmi8658_write_reg(Qmi8658Register_Ctrl9, qmi8658_Ctrl9_Cmd_WoM_Setting);
	while(((status1&QMI8658_STATUS1_CMD_DONE)==0)&&(count++<50))
	{
		qmi8658_delay(1);
		qmi8658_read_reg(Qmi8658Register_Status1, &status1, sizeof(status1));
	}
}
#endif

//#if defined(QMI8658_USE_AMD)
//void qmi8658_config_amd(void)
//{	
//	qmi8658_write_reg(Qmi8658Register_Ctrl8, 0xC0);

//	qmi8658_write_reg(Qmi8658Register_Cal1_L, 0x03);		// any motion X threshold U 3.5 first three bit(uint 1g)  last five bit (uint 1/32 g)
//	qmi8658_write_reg(Qmi8658Register_Cal1_H, 0x03);		// any motion Y threshold U 3.5 first three bit(uint 1g)  last five bit (uint 1/32 g)
//	qmi8658_write_reg(Qmi8658Register_Cal2_L, 0x03);		// any motion Z threshold U 3.5 first three bit(uint 1g)  last five bit (uint 1/32 g)
//	qmi8658_write_reg(Qmi8658Register_Cal2_H, 0x02);		// no motion X threshold U 3.5 first three bit(uint 1g)  last five bit (uint 1/32 g)
//	qmi8658_write_reg(Qmi8658Register_Cal3_L, 0x02);
//	qmi8658_write_reg(Qmi8658Register_Cal3_H, 0x02);

//	qmi8658_write_reg(Qmi8658Register_Cal4_L, 0xf7);		// MOTION_MODE_CTRL
//	qmi8658_write_reg(Qmi8658Register_Cal4_H, 0x01);		// value 0x01

//	qmi8658_send_ctl9cmd(qmi8658_Ctrl9_Cmd_Motion);

//	qmi8658_write_reg(Qmi8658Register_Cal1_L, 0x03);		// AnyMotionWindow. 
//	qmi8658_write_reg(Qmi8658Register_Cal1_H, 0x01);		// NoMotionWindow 
//	qmi8658_write_reg(Qmi8658Register_Cal2_L, 0x2c);		// SigMotionWaitWindow[7:0]
//	qmi8658_write_reg(Qmi8658Register_Cal2_H, 0x01);		// SigMotionWaitWindow [15:8]
//	qmi8658_write_reg(Qmi8658Register_Cal3_L, 0x64);		// SigMotionConfirmWindow[7:0]
//	qmi8658_write_reg(Qmi8658Register_Cal3_H, 0x00);		// SigMotionConfirmWindow[15:8]
//	//qmi8658_write_reg(Qmi8658Register_Cal4_L, 0xf7);
//	qmi8658_write_reg(Qmi8658Register_Cal4_H, 0x02);		// value 0x02

//	qmi8658_send_ctl9cmd(qmi8658_Ctrl9_Cmd_Motion);

//	//qmi8658_write_reg(Qmi8658Register_Ctrl8, 0xC2);
//}

//void qmi8658_enable_amd(unsigned char enable)
//{
//	if(enable)
//	{
//		// low power mode config
//		g_imu.cfg.enSensors = QMI8658_ACC_ENABLE;
//		g_imu.cfg.accRange = Qmi8658AccRange_8g;
//		g_imu.cfg.accOdr = Qmi8658AccOdr_LowPower_21Hz;
//		g_imu.cfg.gyrRange = Qmi8658GyrRange_1024dps;
//		g_imu.cfg.gyrOdr = Qmi8658GyrOdr_500Hz;
//		// low power mode config
//		qmi8658_enableSensors(QMI8658_DISABLE_ALL);
//		if(g_imu.cfg.enSensors & QMI8658_ACC_ENABLE)
//		{
//			qmi8658_config_acc(g_imu.cfg.accRange, g_imu.cfg.accOdr, Qmi8658Lpf_Disable, Qmi8658St_Disable);
//		}
//		qmi8658_write_reg(Qmi8658Register_Ctrl8, 0xC2);
//		qmi8658_enableSensors(g_imu.cfg.enSensors);		
//	}
//	else
//	{
//		qmi8658_write_reg(Qmi8658Register_Ctrl8, 0xC0);
//	}
//}

//#endif

//#if defined(QMI8658_USE_FIFO)
//void qmi8658_config_fifo(unsigned char watermark,enum qmi8658_FifoSize size,enum qmi8658_FifoMode mode)
//{
//	g_imu.cfg.fifo_ctrl = (unsigned char)(size | mode);	

//	qmi8658_write_reg(Qmi8658Register_FifoCtrl, g_imu.cfg.fifo_ctrl);
//	qmi8658_write_reg(Qmi8658Register_FifoWmkTh, watermark);

//	qmi8658_send_ctl9cmd(qmi8658_Ctrl9_Cmd_Rst_Fifo);
//}

//unsigned short qmi8658_read_fifo(unsigned char* data)
//{
//	unsigned char fifo_status[2] = {0,0};
//	unsigned char fifo_sensors = 1;
//	unsigned short fifo_bytes = 0;
//	unsigned short fifo_level = 0;
//	
//	if((g_imu.cfg.fifo_ctrl&0x03)!=qmi8658_Fifo_Bypass)
//	{
//		qmi8658_send_ctl9cmd(qmi8658_Ctrl9_Cmd_Req_Fifo);

//		qmi8658_read_reg(Qmi8658Register_FifoCount, fifo_status, 2);
//		fifo_bytes = (unsigned short)(((fifo_status[1]&0x03)<<8)|fifo_status[0]);
//		if((g_imu.cfg.enSensors == QMI8658_ACC_ENABLE)||(g_imu.cfg.enSensors == QMI8658_GYR_ENABLE))
//		{
//			fifo_sensors = 1;
//		}
//		else if(g_imu.cfg.enSensors == QMI8658_ACCGYR_ENABLE)
//		{
//			fifo_sensors = 2;
//		}
//		fifo_level = fifo_bytes/(3*fifo_sensors);
//		fifo_bytes = fifo_level*(6*fifo_sensors);
//		if(fifo_level > 0)
//		{
//#if 1
//			for(int i=0; i<fifo_level; i++)
//			{
//				qmi8658_read_reg(Qmi8658Register_FifoData, &data[i*fifo_sensors*6], fifo_sensors*6);
//			}
//#else
//			qmi8658_read_reg(Qmi8658Register_FifoData, data, fifo_bytes);
//#endif
//		}	
//		qmi8658_write_reg(Qmi8658Register_FifoCtrl, g_imu.cfg.fifo_ctrl);
//	}

//	return fifo_level;
//}
//#endif

#if defined(QMI8658_SOFT_SELFTEST)
unsigned char qmi8658_do_selftest(void)
{
	float acc[3], gyr[3];
	unsigned char status;
	unsigned short st_count, retry, imu_fail_count;
	float norm_acc, norm_gyo;

	imu_fail_count = 0;
	st_count = 0;
	qmi8658_delay(50);
	while(st_count++ < 20)
	{
		qmi8658_delay(1);
		status = 0;
		retry = 0;
		while(!(status&0x03) && (retry++<50))
		{
			qmi8658_read_reg(Qmi8658Register_Status0, &status, 1);
			qmi8658_delay(1);
		}
		if((status&0x03))
		{
			qmi8658_read_sensor_data(acc, gyr);
			norm_acc = acc[0]*acc[0] + acc[1]*acc[1] + acc[2]*acc[2];
			norm_gyo = gyr[0]*gyr[0] + gyr[1]*gyr[1] + gyr[2]*gyr[2];
			qmi8658_printf("qmi8658_do_selftest-%d %f	%f\n", st_count, norm_acc, norm_gyo);
			if((norm_acc < 0.01f) || (norm_gyo < 0.0000001f))
			{
				imu_fail_count++;
			}
		}
		else
		{
			imu_fail_count++;
		}
	}

	if(imu_fail_count > 15)
	{
		qmi8658_printf("qmi8658_do_selftest-fail(%d)\n", imu_fail_count);
		return 0;
	}
	else
	{
		qmi8658_printf("qmi8658_do_selftest-ok\n");
		return 1;
	}
}
#endif

unsigned char qmi8658_init(void)
{
	if(qmi8658_get_id() == 0x05)
	{
		g_imu.cfg.enSensors = QMI8658_ACCGYR_ENABLE;
		g_imu.cfg.accRange = Qmi8658AccRange_8g;
		g_imu.cfg.accOdr = Qmi8658AccOdr_250Hz;
		g_imu.cfg.gyrRange = Qmi8658GyrRange_1024dps;
		g_imu.cfg.gyrOdr = Qmi8658GyrOdr_250Hz;

		qmi8658_enableSensors(QMI8658_DISABLE_ALL);
//#if defined(QMI8658_NEW_FIRMWARE)
//		qmi8658_write_reg(Qmi8658Register_Ctrl8, 0xC0);
//#endif
		if(g_imu.cfg.enSensors & QMI8658_ACC_ENABLE)
		{
			qmi8658_config_acc(g_imu.cfg.accRange, g_imu.cfg.accOdr, Qmi8658Lpf_Disable, Qmi8658St_Disable);
		}
		if(g_imu.cfg.enSensors & QMI8658_GYR_ENABLE)
		{
			qmi8658_config_gyro(g_imu.cfg.gyrRange, g_imu.cfg.gyrOdr, Qmi8658Lpf_Disable, Qmi8658St_Disable);
		}
#if defined(QMI8658_USE_FIFO)
		qmi8658_config_fifo(6, qmi8658_Fifo_32, qmi8658_Fifo_Stream);
#endif
#if defined(QMI8658_USE_AMD)
		qmi8658_config_amd();
#endif
		qmi8658_enableSensors(g_imu.cfg.enSensors);
//		qmi8658_dump_reg();
#if defined(QMI8658_SOFT_SELFTEST)
		if(qmi8658_do_selftest() == 0)
			return 0;
#endif
		return 1;
	}
	else
	{
//		qmi8658_printf("qmi8658_init fail\n");
		return 0;
	}
}

void update_gyro_data(void)
{
	qmi8658_read_xyz(g_acc,g_gyro);
}

float get_gyro_data(int num)
{	
	float ret=0;
	switch(num) {
		case 1: ret = g_gyro[0]; break;
		case 2: ret = g_gyro[1]; break;
		case 3: ret = g_gyro[2]; break;
		case 4: ret = g_acc[0]; break;
		case 5: ret = g_acc[1]; break;
		case 6: ret = g_acc[2]; break;
		default: break;
	}
	return ret;
}
