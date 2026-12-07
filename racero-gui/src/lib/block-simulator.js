/**
 * Soft-run / dry-test: walk Scratch blocks and emit human-readable log lines
 * so students can preview pin/motor actions before connecting a board.
 */

const SETUP_HATS = new Set([
    'pins_boardStart',
    'pinsuno_boardStart',
    'pinsesp32_boardStart',
    'mazesolvingmrt_generateProgram',
    'robotesp32_generateCode',
    'event_whenflagclicked'
]);

const MAX_STEPS = 200;
const FOREVER_LOOPS = 3;
const STEP_DELAY_MS = 350;
const WAIT_SCALE = 400; // control_wait seconds → ms (capped)

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const formatPinState = value => {
    const v = String(value).trim().toUpperCase();
    if (v === '1' || v === 'HIGH' || v === 'TRUE') {
        return {raw: 'HIGH', label: 'nyala'};
    }
    if (v === '0' || v === 'LOW' || v === 'FALSE') {
        return {raw: 'LOW', label: 'mati'};
    }
    return {raw: String(value), label: String(value)};
};

/**
 * @param {object} blocks - target.blocks (Scratch Blocks object)
 * @param {object} options
 * @param {(line: string) => void} options.onLog
 * @param {() => boolean} options.shouldStop
 */
export async function simulateBlocks (blocks, options = {}) {
    const onLog = typeof options.onLog === 'function' ? options.onLog : () => {};
    const shouldStop = typeof options.shouldStop === 'function' ?
        options.shouldStop : () => false;

    if (!blocks || !blocks.getScripts) {
        onLog('Tidak ada block untuk diuji.\n');
        return;
    }

    const getBlock = id => (id && blocks.getBlock ? blocks.getBlock(id) : null);

    const resolveInput = (block, inputName) => {
        if (!block || !block.inputs || !block.inputs[inputName]) return '';
        const inputId = block.inputs[inputName].block;
        const inputBlock = getBlock(inputId);
        if (!inputBlock) return '';

        if (inputBlock.fields) {
            const fieldKeys = Object.keys(inputBlock.fields);
            if (fieldKeys.length) {
                const f = inputBlock.fields[fieldKeys[0]];
                if (f && f.value !== undefined && f.value !== null) {
                    return String(f.value);
                }
            }
        }
        // Nested reporter — try common field names
        if (inputBlock.fields && inputBlock.fields.NUM) {
            return String(inputBlock.fields.NUM.value);
        }
        if (inputBlock.fields && inputBlock.fields.TEXT) {
            return String(inputBlock.fields.TEXT.value);
        }
        return inputBlock.opcode || '';
    };

    let steps = 0;
    const checkBudget = () => {
        steps += 1;
        if (steps > MAX_STEPS) {
            onLog(`(Simulasi dihentikan: max ${MAX_STEPS} langkah)\n`);
            return false;
        }
        return !shouldStop();
    };

    const runChain = async (startId, depth = 0) => {
        let id = startId;
        while (id) {
            if (!checkBudget()) return;
            const block = getBlock(id);
            if (!block) return;

            const opcode = block.opcode || '';
            const indent = '  '.repeat(Math.min(depth, 4));

            if (opcode === 'control_forever') {
                const subId = block.inputs && block.inputs.SUBSTACK &&
                    block.inputs.SUBSTACK.block;
                onLog(`${indent}forever {\n`);
                for (let i = 0; i < FOREVER_LOOPS; i++) {
                    if (shouldStop()) return;
                    onLog(`${indent}  // putaran ${i + 1}/${FOREVER_LOOPS}\n`);
                    await runChain(subId, depth + 1);
                    await delay(STEP_DELAY_MS);
                }
                onLog(`${indent}} // forever (simulasi ${FOREVER_LOOPS}x)\n`);
            } else if (opcode === 'control_repeat') {
                const times = Number(resolveInput(block, 'TIMES')) || 1;
                const subId = block.inputs && block.inputs.SUBSTACK &&
                    block.inputs.SUBSTACK.block;
                const n = Math.min(Math.max(1, times), 20);
                onLog(`${indent}ulang ${n}x {\n`);
                for (let i = 0; i < n; i++) {
                    if (shouldStop()) return;
                    await runChain(subId, depth + 1);
                    await delay(STEP_DELAY_MS / 2);
                }
                onLog(`${indent}}\n`);
            } else if (opcode === 'control_if' || opcode === 'control_if_else') {
                const subId = block.inputs && block.inputs.SUBSTACK &&
                    block.inputs.SUBSTACK.block;
                onLog(`${indent}if (…) → jalankan cabang (simulasi true)\n`);
                await runChain(subId, depth + 1);
                if (opcode === 'control_if_else') {
                    // skip else in soft-run default
                }
            } else if (opcode === 'control_wait') {
                const secs = Number(resolveInput(block, 'DURATION')) || 0;
                const ms = Math.min(3000, Math.max(100, secs * WAIT_SCALE));
                onLog(`${indent}tunggu ${secs}s …\n`);
                await delay(ms);
            } else if (
                opcode === 'pins_setDigitalOutput' ||
                opcode === 'pins_digitalWrite' ||
                opcode.includes('digitalWrite') ||
                opcode.includes('DigitalWrite')
            ) {
                const pin = resolveInput(block, 'PIN') || '?';
                const value = resolveInput(block, 'VALUE');
                const state = formatPinState(value);
                onLog(
                    `${indent}pin ${pin} → ${state.raw} (${state.label})\n`
                );
                await delay(STEP_DELAY_MS);
            } else if (
                opcode === 'pins_setPwmOutput' ||
                opcode === 'pins_pwmWrite' ||
                opcode === 'pins_analogWrite' ||
                opcode.includes('analogWrite') ||
                opcode.includes('Pwm')
            ) {
                const pin = resolveInput(block, 'PIN') || '?';
                const value = resolveInput(block, 'VALUE') || '0';
                onLog(`${indent}PWM pin ${pin} → ${value}\n`);
                await delay(STEP_DELAY_MS);
            } else if (
                opcode === 'pins_setServoOutput' ||
                opcode === 'pins_servoWrite' ||
                opcode.includes('servo')
            ) {
                const pin = resolveInput(block, 'PIN') || '?';
                const value = resolveInput(block, 'VALUE') || '0';
                onLog(`${indent}servo pin ${pin} → ${value}°\n`);
                await delay(STEP_DELAY_MS);
            } else if (
                opcode === 'pins_buzzerWrite' ||
                opcode.includes('buzzer') ||
                opcode.includes('tone') ||
                opcode.includes('Buzzer')
            ) {
                const pin = resolveInput(block, 'PIN') ||
                    (block.fields && block.fields.PIN && block.fields.PIN.value) ||
                    '?';
                onLog(`${indent}buzzer/tone di pin ${pin}\n`);
                await delay(STEP_DELAY_MS);
            } else if (opcode.startsWith('mazesolvingmrt_fbl')) {
                const name = opcode.replace('mazesolvingmrt_', '');
                onLog(`${indent}FBL: ${name}\n`);
                await delay(STEP_DELAY_MS);
            } else if (
                opcode.startsWith('robotesp32_') &&
                !opcode.includes('menu') &&
                !SETUP_HATS.has(opcode)
            ) {
                onLog(`${indent}ESP32: ${opcode.replace('robotesp32_', '')}\n`);
                await delay(STEP_DELAY_MS / 2);
            } else if (
                opcode === 'data_setvariableto' ||
                opcode === 'data_changevariableby'
            ) {
                const varName = block.fields && block.fields.VARIABLE &&
                    block.fields.VARIABLE.value;
                const value = resolveInput(block, 'VALUE');
                onLog(`${indent}variabel ${varName} → ${value}\n`);
            } else if (SETUP_HATS.has(opcode) || opcode.includes('boardStart')) {
                onLog(`${indent}mulai program (${opcode})\n`);
            } else if (
                !opcode.includes('menu') &&
                !opcode.startsWith('math_') &&
                !opcode.startsWith('operator_') &&
                opcode !== 'text' &&
                opcode !== 'argument_reporter_string_number' &&
                opcode !== 'argument_reporter_boolean'
            ) {
                // Skip silent reporters; mention unknown stack blocks lightly
                if (block.next || (block.inputs && block.inputs.SUBSTACK)) {
                    onLog(`${indent}(block: ${opcode})\n`);
                }
            }

            id = block.next;
        }
    };

    // Find entry: prefer board hats, else first top script
    const topBlocks = blocks.getScripts() || [];
    let entryId = null;
    let entryNext = null;

    for (let i = 0; i < topBlocks.length; i++) {
        const bid = topBlocks[i];
        const b = getBlock(bid);
        if (!b) continue;
        if (SETUP_HATS.has(b.opcode) ||
            (b.opcode && b.opcode.includes('boardStart'))) {
            entryId = bid;
            // Generate Program hat: run hat then stack under it; boardStart uses .next
            if (b.opcode === 'mazesolvingmrt_generateProgram') {
                entryNext = bid; // include hat then next via chain — hat handler logs then next
            } else {
                entryNext = b.next;
            }
            break;
        }
    }

    if (!entryId && topBlocks.length) {
        entryId = topBlocks[0];
        const b = getBlock(entryId);
        entryNext = entryId;
        if (b && SETUP_HATS.has(b.opcode)) {
            entryNext = b.next || entryId;
        }
    }

    if (!entryNext && !entryId) {
        onLog('Tidak ada stack block untuk disimulasikan.\n');
        return;
    }

    onLog('=== Simulasi (tanpa board) ===\n');
    const start = entryNext || entryId;
    // If we picked a hat as start for generateProgram, run from hat id
    if (entryId && getBlock(entryId) &&
        getBlock(entryId).opcode === 'mazesolvingmrt_generateProgram') {
        await runChain(entryId);
    } else if (entryId && getBlock(entryId) &&
        (SETUP_HATS.has(getBlock(entryId).opcode) ||
            (getBlock(entryId).opcode || '').includes('boardStart'))) {
        onLog(`mulai program (${getBlock(entryId).opcode})\n`);
        await runChain(getBlock(entryId).next);
    } else {
        await runChain(start);
    }

    if (shouldStop()) {
        onLog('=== Simulasi dihentikan ===\n');
    } else {
        onLog('=== Selesai uji ===\nUpload jika mau kirim ke board.\n');
    }
}

export default simulateBlocks;
