#ifndef Otto_h
#define Otto_h

#ifdef ARDUINO_ARCH_ESP32
#include <ESP32Servo.h>
#else
#include <Servo.h>
#endif
#include <Oscillator.h>
#include <EEPROM.h>
#include "Otto_sounds.h"
#include "Otto_matrix.h"

//-- Constants
#define FORWARD     1
#define BACKWARD    -1
#define LEFT        1
#define RIGHT       -1
#define SMALL       5
#define MEDIUM      15
#define BIG         30

//-- Gestures for playGesture()
#define OttoHappy 0
#define OttoSuperHappy 1
#define OttoSad 2
#define OttoSleeping 3
#define OttoFart 4
#define OttoConfused 5
#define OttoLove 6
#define OttoAngry 7
#define OttoFretful 8
#define OttoMagic 9
#define OttoWave 10
#define OttoVictory 11
#define OttoFail 12

//-- Mouths for putMouth(). Otto_mouths.h uses short macro names (zero, one, heart, ...)
//-- that clash with other libraries, so it stays private to Otto.cpp.
enum OttoMouth {
  MOUTH_zero = 0,
  MOUTH_one = 1,
  MOUTH_two = 2,
  MOUTH_three = 3,
  MOUTH_four = 4,
  MOUTH_five = 5,
  MOUTH_six = 6,
  MOUTH_seven = 7,
  MOUTH_eight = 8,
  MOUTH_nine = 9,
  MOUTH_smile = 10,
  MOUTH_happyOpen = 11,
  MOUTH_happyClosed = 12,
  MOUTH_heart = 13,
  MOUTH_bigSurprise = 14,
  MOUTH_smallSurprise = 15,
  MOUTH_tongueOut = 16,
  MOUTH_vamp1 = 17,
  MOUTH_vamp2 = 18,
  MOUTH_lineMouth = 19,
  MOUTH_confused = 20,
  MOUTH_diagonal = 21,
  MOUTH_sad = 22,
  MOUTH_sadOpen = 23,
  MOUTH_sadClosed = 24,
  MOUTH_okMouth = 25,
  MOUTH_xMouth = 26,
  MOUTH_interrogation = 27,
  MOUTH_thunder = 28,
  MOUTH_culito = 29,
  MOUTH_angry = 30
};

class Otto
{
  public:

    //-- Otto initialization
    void init(int YL, int YR, int RL, int RR, bool load_calibration, int Buzzer);
    //-- Attach & detach functions
    void attachServos();
    void detachServos();

    //-- Oscillator Trims
    void setTrims(int YL, int YR, int RL, int RR);
    void saveTrimsOnEEPROM();

    //-- Predetermined Motion Functions
    void _moveServos(int time, int  servo_target[]);
    void _moveSingle(int position,int  servo_number);
    void oscillateServos(int A[4], int O[4], int T, double phase_diff[4], float cycle);

    //-- HOME = Otto at rest position
    void home();
    bool getRestState();
    void setRestState(bool state);

    //-- Predetermined Motion Functions
    void jump(float steps=1, int T = 2000);

    void walk(float steps=4, int T=1000, int dir = FORWARD);
    void turn(float steps=4, int T=2000, int dir = LEFT);
    void bend (int steps=1, int T=1400, int dir=LEFT);
    void shakeLeg (int steps=1, int T = 2000, int dir=RIGHT);

    void updown(float steps=1, int T=1000, int h = 20);
    void swing(float steps=1, int T=1000, int h=20);
    void tiptoeSwing(float steps=1, int T=900, int h=20);
    void jitter(float steps=1, int T=500, int h=20);
    void ascendingTurn(float steps=1, int T=900, int h=20);

    void moonwalker(float steps=1, int T=900, int h=20, int dir=LEFT);
    void crusaito(float steps=1, int T=900, int h=20, int dir=FORWARD);
    void flapping(float steps=1, int T=1000, int h=20, int dir=FORWARD);

    //-- Mouth & Animations
    void putMouth(unsigned long int mouth, bool predefined = true);
    void putAnimationMouth(unsigned long int anim, int index);
    void clearMouth();

    //-- Sounds
    void _tone (float noteFrequency, long noteDuration, int silentDuration);
    void bendTones (float initFrequency, float finalFrequency, float prop, long noteDuration, int silentDuration);
    void sing(int songName);

    //-- Gestures
    void playGesture(int gesture);
    void initMATRIX(int DIN, int CS, int CLK, int rotate);
    void matrixIntensity(int intensity);
    void setLed(byte X, byte Y, byte value);
    void writeText (const char * s, byte scrollspeed);
  private:

    Oscillator servo[4];
    Otto_Matrix ledmatrix;
    int servo_pins[4];
    int servo_trim[4];
    int servo_position[4];

    int pinBuzzer;

    unsigned long final_time;
    unsigned long partial_time;
    float increment[4];

    bool isOttoResting;

    unsigned long int getMouthShape(int number);
    unsigned long int getAnimShape(int anim, int index);
    void _execute(int A[4], int O[4], int T, double phase_diff[4], float steps);

};

#endif
