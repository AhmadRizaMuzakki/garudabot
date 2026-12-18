import React from 'react';
import {FormattedMessage} from 'react-intl';

import musicIconURL from './music/music.png';
import musicInsetIconURL from './music/music-small.svg';

import penIconURL from './pen/pen.png';
import penInsetIconURL from './pen/pen-small.svg';

import videoSensingIconURL from './videoSensing/video-sensing.png';
import videoSensingInsetIconURL from './videoSensing/video-sensing-small.svg';

import text2speechIconURL from './text2speech/text2speech.png';
import text2speechInsetIconURL from './text2speech/text2speech-small.svg';

import translateIconURL from './translate/translate.png';
import translateInsetIconURL from './translate/translate-small.png';

import makeymakeyIconURL from './makeymakey/makeymakey.png';
import makeymakeyInsetIconURL from './makeymakey/makeymakey-small.svg';

import microbitIconURL from './microbit/microbit.png';
import microbitInsetIconURL from './microbit/microbit-small.svg';
import microbitConnectionIconURL from './microbit/microbit-illustration.svg';
import microbitConnectionSmallIconURL from './microbit/microbit-small.svg';

import ev3IconURL from './ev3/ev3.png';
import ev3InsetIconURL from './ev3/ev3-small.svg';
import ev3ConnectionIconURL from './ev3/ev3-hub-illustration.svg';
import ev3ConnectionSmallIconURL from './ev3/ev3-small.svg';

import wedo2IconURL from './wedo2/wedo.png'; // TODO: Rename file names to match variable/prop names?
import wedo2InsetIconURL from './wedo2/wedo-small.svg';
import wedo2ConnectionIconURL from './wedo2/wedo-illustration.svg';
import wedo2ConnectionSmallIconURL from './wedo2/wedo-small.svg';
import wedo2ConnectionTipIconURL from './wedo2/wedo-button-illustration.svg';

import boostIconURL from './boost/boost.png';
import boostInsetIconURL from './boost/boost-small.svg';
import boostConnectionIconURL from './boost/boost-illustration.svg';
import boostConnectionSmallIconURL from './boost/boost-small.svg';
import boostConnectionTipIconURL from './boost/boost-button-illustration.svg';

import gdxforIconURL from './gdxfor/gdxfor.png';
import gdxforInsetIconURL from './gdxfor/gdxfor-small.svg';
import gdxforConnectionIconURL from './gdxfor/gdxfor-illustration.svg';
import gdxforConnectionSmallIconURL from './gdxfor/gdxfor-small.svg';

import fingersIconURL from './fingers/fingers.png';
import fingersInsetIconURL from './fingers/fingers-icon.png';

import expresiveIconURL from './expresive/background.png';
import expresiveInsetIconURL from './expresive/inset.png';

import recognitionIconURL from './recognition/background.png';
import recognitionInsetIconURL from './recognition/inset.png';

import mrt_pinsIconURL from './mrt_pins/background.png';
import mrt_pinsInsetIconURL from './mrt_pins/inset.png';

// Aset gambar kartu Extension Library untuk ESP32 Robots
import robotesp32IconURL from './robotesp32/background.png';
import robotesp32InsetIconURL from './robotesp32/inset.png';

import nlpIconURL from './imageclassify/background.png';
import nlpInsetIconURL from './imageclassify/inset.png';
import imageclassifyIconURL from './imageclassify/background.png';
import imageclassifyInsetIconURL from './imageclassify/inset.png';

import mazesolvingmrtIconURL from './mazesolvingmrt/background.png';
import mazesolvingmrtInsetIconURL from './mazesolvingmrt/inset.png';

import qrcodeIconURL from './qrcode/background.svg';
import qrcodeInsetIconURL from './qrcode/inset.svg';

import mrtxunoIconURL from './mrtxuno/background.png';
import mrtxunoInsetIconURL from './mrtxuno/inset.png';

import mrtxIconURL from './mrtx/background.png';
import mrtxInsetIconURL from './mrtx/inset.png';

export default [
    {
        name: (
            <FormattedMessage
                defaultMessage="Music"
                description="Name for the 'Music' extension"
                id="gui.extension.music.name"
            />
        ),
        extensionId: 'music',
        iconURL: musicIconURL,
        insetIconURL: musicInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Play instruments and drums."
                description="Description for the 'Music' extension"
                id="gui.extension.music.description"
            />
        ),
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Pen"
                description="Name for the 'Pen' extension"
                id="gui.extension.pen.name"
            />
        ),
        extensionId: 'pen',
        iconURL: penIconURL,
        insetIconURL: penInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Draw with your sprites."
                description="Description for the 'Pen' extension"
                id="gui.extension.pen.description"
            />
        ),
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Video Sensing"
                description="Name for the 'Video Sensing' extension"
                id="gui.extension.videosensing.name"
            />
        ),
        extensionId: 'videoSensing',
        iconURL: videoSensingIconURL,
        insetIconURL: videoSensingInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Sense motion with the camera."
                description="Description for the 'Video Sensing' extension"
                id="gui.extension.videosensing.description"
            />
        ),
        featured: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Text to Speech"
                description="Name for the Text to Speech extension"
                id="gui.extension.text2speech.name"
            />
        ),
        extensionId: 'text2speech',
        collaborator: 'Amazon Web Services',
        iconURL: text2speechIconURL,
        insetIconURL: text2speechInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Make your projects talk."
                description="Description for the Text to speech extension"
                id="gui.extension.text2speech.description"
            />
        ),
        featured: true,
        internetConnectionRequired: true
    },
    {
        name: (
            <FormattedMessage
                defaultMessage="Translate"
                description="Name for the Translate extension"
                id="gui.extension.translate.name"
            />
        ),
        extensionId: 'translate',
        collaborator: 'Google',
        iconURL: translateIconURL,
        insetIconURL: translateInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Translate text into many languages."
                description="Description for the Translate extension"
                id="gui.extension.translate.description"
            />
        ),
        featured: true,
        internetConnectionRequired: true
    },
    {
        name: 'Makey Makey',
        extensionId: 'makeymakey',
        collaborator: 'JoyLabz',
        iconURL: makeymakeyIconURL,
        insetIconURL: makeymakeyInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Make anything into a key."
                description="Description for the 'Makey Makey' extension"
                id="gui.extension.makeymakey.description"
            />
        ),
        featured: true
    },
    {
        name: 'micro:bit',
        extensionId: 'microbit',
        collaborator: 'micro:bit',
        iconURL: microbitIconURL,
        insetIconURL: microbitInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Connect your projects with the world."
                description="Description for the 'micro:bit' extension"
                id="gui.extension.microbit.description"
            />
        ),
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: false,
        connectionIconURL: microbitConnectionIconURL,
        connectionSmallIconURL: microbitConnectionSmallIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their micro:bit."
                id="gui.extension.microbit.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/microbit'
    },
    {
        name: 'LEGO MINDSTORMS EV3',
        extensionId: 'ev3',
        collaborator: 'LEGO',
        iconURL: ev3IconURL,
        insetIconURL: ev3InsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Build interactive robots and more."
                description="Description for the 'LEGO MINDSTORMS EV3' extension"
                id="gui.extension.ev3.description"
            />
        ),
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: false,
        connectionIconURL: ev3ConnectionIconURL,
        connectionSmallIconURL: ev3ConnectionSmallIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting. Make sure the pin on your EV3 is set to 1234."
                description="Message to help people connect to their EV3. Must note the PIN should be 1234."
                id="gui.extension.ev3.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/ev3'
    },
    {
        name: 'LEGO BOOST',
        extensionId: 'boost',
        collaborator: 'LEGO',
        iconURL: boostIconURL,
        insetIconURL: boostInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Bring robotic creations to life."
                description="Description for the 'LEGO BOOST' extension"
                id="gui.extension.boost.description"
            />
        ),
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: true,
        connectionIconURL: boostConnectionIconURL,
        connectionSmallIconURL: boostConnectionSmallIconURL,
        connectionTipIconURL: boostConnectionTipIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their BOOST."
                id="gui.extension.boost.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/boost'
    },
    {
        name: 'LEGO Education WeDo 2.0',
        extensionId: 'wedo2',
        collaborator: 'LEGO',
        iconURL: wedo2IconURL,
        insetIconURL: wedo2InsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Build with motors and sensors."
                description="Description for the 'LEGO WeDo 2.0' extension"
                id="gui.extension.wedo2.description"
            />
        ),
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: true,
        connectionIconURL: wedo2ConnectionIconURL,
        connectionSmallIconURL: wedo2ConnectionSmallIconURL,
        connectionTipIconURL: wedo2ConnectionTipIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their WeDo."
                id="gui.extension.wedo2.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/wedo'
    },
    {
        name: 'Go Direct Force & Acceleration',
        extensionId: 'gdxfor',
        collaborator: 'Vernier',
        iconURL: gdxforIconURL,
        insetIconURL: gdxforInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Sense push, pull, motion, and spin."
                description="Description for the Vernier Go Direct Force and Acceleration sensor extension"
                id="gui.extension.gdxfor.description"
            />
        ),
        featured: true,
        disabled: false,
        bluetoothRequired: true,
        internetConnectionRequired: true,
        launchPeripheralConnectionFlow: true,
        useAutoScan: false,
        connectionIconURL: gdxforConnectionIconURL,
        connectionSmallIconURL: gdxforConnectionSmallIconURL,
        connectingMessage: (
            <FormattedMessage
                defaultMessage="Connecting"
                description="Message to help people connect to their force and acceleration sensor."
                id="gui.extension.gdxfor.connectingMessage"
            />
        ),
        helpLink: 'https://scratch.mit.edu/vernier'
    },
    {
        name: 'Fingers',
        extensionId: 'fingers',
        iconURL: fingersIconURL,
        insetIconURL: fingersInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Hand detection and fingers counter!"
                description="AI Hand!"
                id="gui.extension.fingers.description"
            />
        ),
        featured: true
    },
	{
        name: 'Expresive',
        extensionId: 'expresive',
        iconURL: expresiveIconURL,
        insetIconURL: expresiveInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Detect your expression, age, and more!"
                description="Express your self!"
                id="gui.extension.expresive.description"
            />
        ),
        featured: true
    },
	{
        name: 'Face Recognition',
        extensionId: 'recognition',
        iconURL: recognitionIconURL,
        insetIconURL: recognitionInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Detect who are you!"
                description="Detect who are you!"
                id="gui.extension.recognition.description"
            />
        ),
        featured: true
    },
    {
        name: 'MRT Pins',
        extensionId: 'mrtpins',
        iconURL: mrt_pinsIconURL,
        insetIconURL: mrt_pinsInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="MRT Exclusive Pins!"
                description="MRT Pins!"
                id="gui.extension.mrtmotors.description"
            />
        ),
        featured: true
    },
    {
        // Kartu Extension Library: modul robot ESP32 (motor, sensor, MP3, IR, display)
        name: 'ESP32 Robots',
        extensionId: 'robotesp32',
        iconURL: robotesp32IconURL,
        insetIconURL: robotesp32InsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="ESP32 robot blocks: motor, sensor, MP3, IR, display."
                description="Robots ESP32 extension description"
                id="gui.extension.robotesp32.description"
            />
        ),
        featured: true
    },
    {
        name: 'NLP',
        extensionId: 'nlp',
        iconURL: nlpIconURL,
        insetIconURL: nlpInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Train and use a text classifier."
                description="NLP extension description"
                id="gui.extension.nlp.description"
            />
        ),
        featured: true
    },
    {
        name: 'Image Classification',
        extensionId: 'imageclassify',
        iconURL: imageclassifyIconURL,
        insetIconURL: imageclassifyInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Train a camera model in ML Lab, then use class blocks."
                description="Image classification extension description"
                id="gui.extension.imageclassify.description"
            />
        ),
        featured: true
    },
    {
        name: 'Maze Solving MRT',
        extensionId: 'mazesolvingmrt',
        iconURL: mazesolvingmrtIconURL,
        insetIconURL: mazesolvingmrtInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Build maze logic yourself with motor and IR blocks."
                description="Maze Solving MRT extension description"
                id="gui.extension.mazesolvingmrt.description"
            />
        ),
        featured: true
    },
    {
        name: 'QR Code Scanner',
        extensionId: 'qrcode',
        iconURL: qrcodeIconURL,
        insetIconURL: qrcodeInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Detect and identify QR Code"
                description="QR Code Scanner extension description"
                id="gui.extension.qrcode.description"
            />
        ),
        featured: true
    },
    {
        name: 'Mrtxuno',
        extensionId: 'mrtxuno',
        iconURL: mrtxunoIconURL,
        insetIconURL: mrtxunoInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="Mrtxuno blocks for LED, sensors, line tracking, motors, matrix, OLED, and serial."
                description="Mrtxuno extension description"
                id="gui.extension.mrtxuno.description"
            />
        ),
        featured: true
    },
    {
        name: 'MRT X',
        extensionId: 'mrtx',
        iconURL: mrtxIconURL,
        insetIconURL: mrtxInsetIconURL,
        description: (
            <FormattedMessage
                defaultMessage="MRT X blocks for LED, motors, sensors, buzzer, ultrasonic, and line tracking."
                description="MRT X extension description"
                id="gui.extension.mrtx.description"
            />
        ),
        featured: true
    }
];

