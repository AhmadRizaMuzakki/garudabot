/*
 * @Author: your name
 * @Date: 2021-03-05 23:22:34
 * @LastEditTime: 2023-12-01 14:38:49
 * @LastEditors: 郭巧
 * @Description: In User Settings Edit
 * @FilePath: \MRT_Friends_Blec:\Users\guoqiao\Documents\Arduino\libraries\MRT_Friends_Ble\MRT_Friends_Ble.cpp
 */
#include "MRT_Friends_Ble.h"

#define RX_SIZE_LEN 50
static int8_t BLE_RX_BUF[RX_SIZE_LEN] = {0};

String sendATCommand(String ATcmd)
{
    String ack = "";
    char temp;
    //   Serial.print("Send: ");
    //   // 发送给蓝牙的AT指令需要一定间隔，加延时防止调用函数前面有打印信息(打印信息其实也发给蓝牙了)
    //   delay(100);
    // 发送给蓝牙的命令
    Serial.print(ATcmd);
    delay(400);
    while (Serial.available() > 0)
    {
        temp = Serial.read();
        ack += temp;
        delay(2);
    }
    ack += '\0';
    // 打印接收到的蓝牙的响应
    //   Serial.println();
    //   Serial.print("Recevied: ");
    //   Serial.print(ack);
    return ack;
}

void bluetooth_setting(void)
{
    String rev_str = "";
    byte flag = 0, namestate = 1; // namestate为1，默认名字是符合格式的
    // 等待蓝牙电源稳定
    // delay(200);
    
    Serial.begin(115200);
    // 查询BLE蓝牙名称
    rev_str = sendATCommand("AT+TM\r\n");
    if (rev_str.indexOf("MRT") == -1)
    {                  // 蓝牙名称中不包含MRT
        namestate = 0; // 设置namestate为0，需要修改蓝牙名称
    }
    // 查询SPP蓝牙名称
    rev_str = sendATCommand("AT+TD\r\n");
    if (rev_str.indexOf("MRT") == -1)
    {                  // 蓝牙名称中不包含MRT
        namestate = 0; // 设置namestate为0，需要修改蓝牙名称
    }
    // if(cmdAck.length() == 0) { // 没有接收到AT指令的恢复，再次发送AT指令
    // 	cmdAck = sendATCommand("AT+TM\r\n");
    // }

    // 修改蓝牙名称
    if (!namestate)
    {
        flag = 1;
        // 查询BLE蓝牙地址
        rev_str = sendATCommand("AT+TN\r\n");
        rev_str = rev_str.substring(3, 7);
        // 修改BLE蓝牙名称
        sendATCommand(String("AT+BM") + String("MRT-") + String("IOS-") + rev_str + String("\r\n"));
        // 修改SPP蓝牙名称
        sendATCommand(String("AT+BD") + String("MRT-") + String("Android-") + rev_str + String("\r\n"));
    }

    // 如果修改过蓝牙名称，重启蓝牙，以使修改名称生效
    if (flag == 1)
    {
        sendATCommand("AT+CZ\r\n");
    }
}

// 接收调用函数字符串函数
int read_ble_key(int8_t *key1, int8_t *key2)
{
    int BLE_RX_STA = 0;
    // 1.接收串口发来的函数字符串
    // 如果波特率是9600，1秒就可以发送9600/8个字节，1毫秒就可以发送1.2个字节(发送一个字节需要834us)
    // 如果波特率是115200，1秒就可以发送115200/8个字节，1毫秒就可以发送14.4个字节(发送一个字节需要70us)
    while (Serial.available() > 0)
    {
        BLE_RX_BUF[BLE_RX_STA++] = Serial.read();
        delayMicroseconds(200);
        if (BLE_RX_STA > 2) break;
    }

    if (BLE_RX_STA > 0)
    {
        for (int i = 0; i < BLE_RX_STA; i++)
        {
            Serial.print(BLE_RX_BUF[i]);
            Serial.print(" ");
        }
        Serial.println();
        if (BLE_RX_BUF[0] == -128 && BLE_RX_BUF[1] == -128) // 按钮值，返回1
        {
            *key1 = BLE_RX_BUF[1];
            *key2 = BLE_RX_BUF[2];
            return 1;
        }
        else if(BLE_RX_BUF[0] == -128)                      // 摇杆值
        {
            *key1 = BLE_RX_BUF[1];
            *key2 = BLE_RX_BUF[2];
            return 2;
        }
    }

    return 0;                                               // 无值
}

// 二分法求根号
double sqrt_binary(double num) {  
    double left = 0.0;  
    double right = num;  
    double precision = 1; // 精度值，可以自己设定 0.1 0.001 0.0001 都可以  
    double mid = (left + right) / 2.0;  
    while (fabs(mid * mid - num) > precision) {  
        if (mid * mid < num) {  
            left = mid;  
        } else {  
            right = mid;  
        }  
        mid = (left + right) / 2.0;
    }  
    return mid;  
}