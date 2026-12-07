# MRTFriends — Simple Maze Solving (pecah 5 bagian)

File: Maze_Solving_Simple_Mrtxnode.sb3
Board extension: Arduino Mrtxnode (arduinomrtxnode)

## Hardware
- MRT Node (ESP32)
- IR sensor di IN1 (kiri), IN3 (tengah), IN5 (kanan)
- DC motors L1 (kiri) + R1 (kanan)

## My Blocks (cuma 3)
- belok kiri  = if (Get Ir IN1) > 500 → motor left -100 right 100 ms 150
- belok kanan = if (Get Ir IN5) > 500 → motor left 100 right -100 ms 150
- lurus       = if (Get Ir IN3) > 500 → motor left 100 right 100 ms 50

## Loop
belok kiri → belok kanan → lurus

## Setup
- motor left 0 right 0 ms 50

Threshold IR default 500. Jika hitam/putih kebalik, ubah jadi < 500.

## How to open
1. Open MRTFriends
2. Select Arduino Mrtxnode
3. File → Load → Maze_Solving_Simple_Mrtxnode.sb3
4. Connect Node USB → Upload