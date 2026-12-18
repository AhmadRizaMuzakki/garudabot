/*
 * @Author: your name
 * @Date: 2021-03-05 23:22:34
 * @LastEditTime: 2023-12-01 14:39:05
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Blec:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Ble\MRT_Friends_Ble.h
 */

#ifndef _MRT_FRIENDS_BLE_H_
#define _MRT_FRIENDS_BLE_H_

#include "MRT_Friends.h"


void bluetooth_setting(void);
int read_ble_key(int8_t *key1, int8_t *key2);
double sqrt_binary(double num);

#endif // _MRT_FRIENDS_BLE_H_
