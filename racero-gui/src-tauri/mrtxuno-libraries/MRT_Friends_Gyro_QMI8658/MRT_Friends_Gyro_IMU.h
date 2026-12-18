#ifndef MRT_FRIENDS_GYRO_IMU_H
#define MRT_FRIENDS_GYRO_IMU_H

#include "Arduino.h"

typedef struct
{
	/* acceleration range:-4.00~4.00 */
	float Accel_X;  
	float Accel_Y;
	float Accel_Z;

	/* angular velocity range:-500.00~500.00 */
	float Gyro_X;   
	float Gyro_Y;
	float Gyro_Z;

	/*rang:-90.00~90.00 */
	float  Angle_X;  
	float  Angle_Y;  
	float  Angle_Z;  
}gyro_data_t;

/*
 * 姿态运算使用的变量
 */
/* proportional gain governs rate of convergence to accelerometer/magnetometer */
#define Kp              0.8f        
/* integral gain governs rate of convergence of gyroscope biases */
#define Ki              0.001f      
/* 采样周期的一半 */
#define halfT           0.005f		


/**
 * MPU6050姿态运算程序
 */
void IMUupdate(float gx, float gy, float gz, float ax, float ay, float az,gyro_data_t* dat);


#endif
