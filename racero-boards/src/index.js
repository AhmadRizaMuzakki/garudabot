import BoardFeature from './boards/BoardFeature';
import PinCapability from './boards/PinCapability';

import ArduinoUNO from './boards/ArduinoUNO';
import ESP32Wroom from './boards/ESP32Wroom';
import HunaRobo2 from './boards/HunaRobo2';
import MRT3 from './boards/MRT3';
import MRTX from './boards/MRTX';
import MRTXUNO from './boards/MRTXUNO';
import SmartCoding from './boards/SmartCoding';

export const boards = {
    [ArduinoUNO.name]: ArduinoUNO,
    [ESP32Wroom.name]: ESP32Wroom,
    [HunaRobo2.name]: HunaRobo2,
    [MRT3.name]: MRT3,
    [MRTX.name]: MRTX,
    [MRTXUNO.name]: MRTXUNO,
    [SmartCoding.name]: SmartCoding,
};

/** Nama board lama yang sama dengan board yang masih ada. */
const BOARD_NAME_ALIASES = {
    'ELF ESP32 Motor': ESP32Wroom.name
};

export function resolveBoardName (name) {
    if (!name) return name;
    return BOARD_NAME_ALIASES[name] || name;
}

export function getBoard (name) {
    return boards[resolveBoardName(name)];
}

export function getBoardPinsMenu(name, capabilities) {
    const board = getBoard(name);
    if (!board || !board.pins) return;

    let pins = [];
    for (let i = 0; i < board.pins.length; i++) {
        const pin = board.pins[i];
        if ((pin.capabilities & capabilities) === capabilities) {
            if ((capabilities & PinCapability.ANALOG) !== 0 && pin.analog !== -1) {
                pins.push({ text: pin.label, value: `${pin.index}` });
            } else {
                pins.push({ text: pin.label, value: `${pin.index}` });
            }
        }
    }

    if (pins.length === 0) {
        return [{ text: 'NONE!', value: '-1' }];
    }

    return pins;
}

export {
    BoardFeature,
    PinCapability
};
