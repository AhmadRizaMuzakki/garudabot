#include "MRT_Friends_Gyro_API.h"
#include "math.h"
#include "stdlib.h"
#define g_GRAVITATIONAL_ACCELERATION 9.8f


/**
 * 
 * 均值滤波器---滤波, 
 * 读取xyz数据存入均值滤波器，存满进行计算，滤波后样本存入sample,
 */
static void filter_calculate(filter_avg_t * const filter, axis_info_t *sample);

/**
 * 动态阈值初始化;
 */
static void peak_value_init(peak_value_t *peak);

/**
 * 在动态阈值结构体初始化时，一定要将max的值都赋值为最小值;
 * min赋值为最大值, 这样才利于动态更新;
 */
static void peak_update(peak_value_t *peak, axis_info_t *cur_sample);

/**
 * 动态精度：这其实是由一个线性移位寄存器加上一个我们;
 * 预设定的动态变化值来消除高频声;
 */
static char slid_update(slid_reg_t *slid, axis_info_t *cur_sample);

/**
 * 判断当前最活跃度;
 */
static char is_most_active(peak_value_t *peak);

/**
 * 判断是否走步;
 */
static void detect_step(peak_value_t *peak, slid_reg_t *slid);



gyro_data_t gyro_data;


/* 计步数 */
u16 step_cnt = 0;
/* 计步标志位 */
char step_cnt_flag = 0;

int acc_count = 0;
filter_avg_t acc_val = {0};
axis_info_t sample_val = {0};
peak_value_t peak_val = {0};
slid_reg_t slid_val = {0};


static void filter_calculate(filter_avg_t * const filter, axis_info_t *sample)
{
	unsigned int i;
	int x_sum = 0, y_sum = 0, z_sum = 0;
	for (i = 0; i < FILTER_CNT; i++) {
		x_sum += filter->info[i].x;
		y_sum += filter->info[i].y;
		z_sum += filter->info[i].z;
	}

	sample->x = x_sum / FILTER_CNT;
	sample->y = y_sum / FILTER_CNT;
	sample->z = z_sum / FILTER_CNT;
}


static void peak_update(peak_value_t *peak, axis_info_t *cur_sample)
{
	static unsigned int sample_size = 0;
	sample_size ++;
	if (sample_size > SAMPLE_SIZE) {
		/* 采样达到50个，更新一次 */
		sample_size = 1;
		peak->oldmax = peak->newmax;
		peak->oldmin = peak->newmin;
		/* 初始势 */
		peak_value_init(peak);
	}
	peak->newmax.x = MAX(peak->newmax.x, cur_sample->x);
	peak->newmax.y = MAX(peak->newmax.y, cur_sample->y);
	peak->newmax.z = MAX(peak->newmax.z, cur_sample->z);

	peak->newmin.x = MIN(peak->newmin.x, cur_sample->x);
	peak->newmin.y = MIN(peak->newmin.y, cur_sample->y);
	peak->newmin.z = MIN(peak->newmin.z, cur_sample->z);
}



static void peak_value_init(peak_value_t *peak) {
	int x, y, z;
	x = peak->newmax.x;
	y = peak->newmax.y;
	z = peak->newmax.z;

	peak->newmax.x = peak->newmin.x;
	peak->newmax.y = peak->newmin.y;
	peak->newmax.z = peak->newmin.z;

	peak->newmin.x = x;
	peak->newmin.y = z;
	peak->newmin.z = z;
}



static char slid_update(slid_reg_t *slid, axis_info_t *cur_sample)
{
	char res = 0;
	if (ABS((cur_sample->x - slid->new_sample.x)) > DYNAMIC_PRECISION) {
		slid->old_sample.x = slid->new_sample.x;
		slid->new_sample.x = cur_sample->x;
		res = 1;
	} else {
		slid->old_sample.x = slid->new_sample.x;
	}
	if (ABS((cur_sample->y - slid->new_sample.y)) > DYNAMIC_PRECISION) {
		slid->old_sample.y = slid->new_sample.y;
		slid->new_sample.y = cur_sample->y;
		res = 1;
	} else {
		slid->old_sample.y = slid->new_sample.y;
	}

	if (ABS((cur_sample->z - slid->new_sample.z)) > DYNAMIC_PRECISION) {
		slid->old_sample.z = slid->new_sample.z;
		slid->new_sample.z = cur_sample->z;
		res = 1;
	} else {
		slid->old_sample.z = slid->new_sample.z;
	}
	return res;
}


static char is_most_active(peak_value_t *peak)
{
	u8 res = MOST_ACTIVE_NULL;
	short x_change = ABS((peak->newmax.x - peak->newmin.x));
	short y_change = ABS((peak->newmax.y - peak->newmin.y));
	short z_change = ABS((peak->newmax.z - peak->newmin.z));

	if (x_change > y_change && x_change > z_change && x_change >= ACTIVE_PRECISION) {
		res = MOST_ACTIVE_X;
	} else if (y_change > x_change && y_change > z_change && y_change >= ACTIVE_PRECISION) {
		res = MOST_ACTIVE_Y;
	} else if (z_change > x_change && z_change > y_change && z_change >= ACTIVE_PRECISION) {
		res = MOST_ACTIVE_Z;
	}

	return res;
}


static void detect_step(peak_value_t *peak, slid_reg_t *slid)
{
	static u16 old_step=0;
	char res = is_most_active(peak);
	short threshold_x = 0, threshold_y = 0, threshold_z = 0;
	
	switch (res) 
	{
		case MOST_ACTIVE_NULL: 
			//fix
		break;
		
		case MOST_ACTIVE_X: 
			threshold_x = (peak->oldmax.x + peak->oldmin.x) / 2;
			if (slid->old_sample.x > threshold_x && slid->new_sample.x < threshold_x) {
				step_cnt ++;
			}
		break;
		
		case MOST_ACTIVE_Y: 
			threshold_y = (peak->oldmax.y + peak->oldmin.y) / 2;
			if (slid->old_sample.y > threshold_y && slid->new_sample.y < threshold_y) {
				step_cnt ++;
			}
		break;
		
		case MOST_ACTIVE_Z: 
			threshold_z = (peak->oldmax.z + peak->oldmin.z) / 2;
			if (slid->old_sample.z > threshold_z && slid->new_sample.z < threshold_z) {
				step_cnt ++;
			}
		break;
		
		default:
			
		break;
	}

	if (step_cnt != old_step) {
		old_step = step_cnt; 
	}
}

void stop_count_step(void)
{
	step_cnt_flag = 0;
	step_cnt = 0;
}


void GetGyroData(char *px, char *py, char *pz, u16 *pstep)
{
	u8 res_val = 0;
    float acc[3] = {0};
    float gyro[3] = {0};
    
//	mpu6050 = MPU6050_GET_Data();
//	gyro_data = GetGyroDataICM20602();
    qmi8658_read_xyz(acc,gyro);
    gyro_data.Accel_X = acc[0];
    gyro_data.Accel_Y = acc[1];
    gyro_data.Accel_Z = acc[2];
    gyro_data.Gyro_X = gyro[0];
    gyro_data.Gyro_Y = gyro[1];
    gyro_data.Gyro_Z = gyro[2];
    
    IMUupdate(
		gyro_data.Gyro_X*0.0174533,
		gyro_data.Gyro_Y*0.0174533,
		gyro_data.Gyro_Z*0.0174533,
		gyro_data.Accel_X,
		gyro_data.Accel_Y,
		gyro_data.Accel_Z,
		&gyro_data
	);
    
	*px = gyro_data.Accel_X * g_GRAVITATIONAL_ACCELERATION;
	*py = gyro_data.Accel_Y * g_GRAVITATIONAL_ACCELERATION;
	*pz = gyro_data.Accel_Z * g_GRAVITATIONAL_ACCELERATION;
	
	if (acc_count < FILTER_CNT) {
		acc_count++;
		acc_val.info[acc_count].x = *px;
		acc_val.info[acc_count].y = *py;
		acc_val.info[acc_count].z = *pz;
		if (acc_count == FILTER_CNT) {
			filter_calculate(&acc_val, &sample_val);
			peak_update(&peak_val, &sample_val);
			res_val = slid_update(&slid_val, &sample_val);
			acc_count = 0;
		}
	}
	if (res_val) {
		detect_step(&peak_val, &slid_val);
	}
	*pstep = step_cnt;
}

void GYROInit(void)
{
	step_cnt = 0;
	step_cnt_flag=1;

//	MPU6050Init();
//	ICM20602Init();
    qmi8658_init();
}

// void GyroExe(sensor_t *pgy)
// {
// 	u8 i = 0;
// 	char temp[3] = {0};
// 	u16 step = 0;
	
// 	GetGyroData(&temp[0], &temp[1], &temp[2], &step);

// 	for (i = 0; i < 3; i++) {
// 		/* 陀螺仪不做稳定处理,实时数据更新 */
// 		//pgy->send.sData.txData[i] = StableAsADog(temp[i], false, &pgy->sDog[i]); 
// 		pgy->send.sData.txData[i] = (u8)temp[i];
// 	}
	
// 	/* 高位在前 */
// 	pgy->send.sData.txData[4] = step;
// 	pgy->send.sData.txData[3] = step >> 8;
// }

