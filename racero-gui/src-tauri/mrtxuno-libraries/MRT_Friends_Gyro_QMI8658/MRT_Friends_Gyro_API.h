#ifndef _MRT_FRIENDS_GYRO_API_H
#define _MRT_FRIENDS_GYRO_API_H

#include "Arduino.h"
#include "MRT_Friends_Gyro_IMU.h"
#include "MRT_Friends_Gyro_qmi8658.h"

#define FILTER_CNT     5

typedef struct {
	int x;
	int y;
	int z;
} axis_info_t;

typedef struct filter_avg {
	axis_info_t info[FILTER_CNT];
	unsigned char count;
} filter_avg_t;


#define MAX(a,b) ((a) > (b) ? (a) : (b))
#define MIN(a,b) ((a) < (b) ? (a) : (b))
#define SAMPLE_SIZE   50

typedef struct {
	axis_info_t newmax;
	axis_info_t newmin;
	axis_info_t oldmax;
	axis_info_t oldmin;
} peak_value_t;


#define ABS(a) (0 - (a)) > 0 ? (-(a)) : (a)

/* 动态阈值 */
#define DYNAMIC_PRECISION    5       

/* 一个线性移位寄存器，用于过滤高频噪声 */
typedef struct slid_reg {
	axis_info_t new_sample;
	axis_info_t old_sample;
} slid_reg_t;


/* 未找到最活跃值 */
#define MOST_ACTIVE_NULL      0        

/* 最活跃轴X */
#define MOST_ACTIVE_X         1              

/* 最活跃轴Y */
#define MOST_ACTIVE_Y         2              

/* 最活跃轴Z */
#define MOST_ACTIVE_Z         3            

/* 未找到最活跃值 */
#define ACTIVE_PRECISION      5

extern u16 step_cnt;

void GYROInit(void);


/**
 * 启动计步功能, 底层一直在执行该程序, 计算的步数;
 */
void GetGyroData(char *px, char *py, char *pz, u16 *pstep);


/**
 * 陀螺仪获取数据, 并将数据放置到 sData_t sData 的 u8 txData[]中;
 */
// void GyroExe(sensor_t *pgy);

/**
 * 停止计步;
 */
void stop_count_step(void);


#endif
