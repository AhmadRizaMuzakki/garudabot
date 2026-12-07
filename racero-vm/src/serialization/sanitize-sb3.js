/**
 * Scratch-parser rejects variable/list values that are null/undefined.
 * Some projects (and older saves) can contain those; coerce them so load succeeds.
 */

const isZipBuffer = function (input) {
    if (!input) return false;
    const bytes = input instanceof ArrayBuffer ? new Uint8Array(input) :
        (ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : null);
    // ZIP local file header magic: PK\x03\x04
    return Boolean(bytes && bytes.length >= 4 &&
        bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04);
};

const sanitizeScalarValue = function (value) {
    if (value === null || typeof value === 'undefined') {
        return '';
    }
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        return value;
    }
    // Non-primitive values are invalid for SB3 scalars; stringify as a last resort.
    try {
        return String(value);
    } catch (e) {
        return '';
    }
};

const sanitizeListValue = function (value) {
    if (!Array.isArray(value)) {
        return [];
    }
    return value.map(item => sanitizeScalarValue(item));
};

/**
 * Mutate project JSON in place to fix invalid variable/list values.
 * @param {object} projectJSON SB3 project.json object
 * @returns {boolean} true if anything was changed
 */
const sanitizeProjectJson = function (projectJSON) {
    if (!projectJSON || !Array.isArray(projectJSON.targets)) {
        return false;
    }
    let changed = false;
    for (const target of projectJSON.targets) {
        if (!target || typeof target !== 'object') continue;

        if (target.variables && typeof target.variables === 'object') {
            for (const varId of Object.keys(target.variables)) {
                const entry = target.variables[varId];
                if (!Array.isArray(entry) || entry.length < 2) continue;
                const next = sanitizeScalarValue(entry[1]);
                if (next !== entry[1]) {
                    entry[1] = next;
                    changed = true;
                }
            }
        }

        if (target.lists && typeof target.lists === 'object') {
            for (const listId of Object.keys(target.lists)) {
                const entry = target.lists[listId];
                if (!Array.isArray(entry) || entry.length < 2) continue;
                const next = sanitizeListValue(entry[1]);
                const prev = entry[1];
                const listChanged = !Array.isArray(prev) ||
                    prev.length !== next.length ||
                    prev.some((item, i) => item !== next[i]);
                if (listChanged) {
                    entry[1] = next;
                    changed = true;
                }
            }
        }
    }
    return changed;
};

/**
 * Sanitize project input before scratch-parser validation.
 * @param {string|ArrayBuffer|ArrayBufferView} input project data
 * @returns {Promise<string|ArrayBuffer|ArrayBufferView>} sanitized input (same type when possible)
 */
const sanitizeProjectInput = function (input) {
    const JSZip = require('jszip');

    // JSON string
    if (typeof input === 'string') {
        try {
            const parsed = JSON.parse(input);
            if (sanitizeProjectJson(parsed)) {
                return Promise.resolve(JSON.stringify(parsed));
            }
        } catch (e) {
            // Not JSON; leave as-is for sb1 / other formats.
        }
        return Promise.resolve(input);
    }

    // Zip (.sb3 / .sb2)
    if (isZipBuffer(input)) {
        return JSZip.loadAsync(input).then(zip => {
            const projectFile = zip.file('project.json') || zip.file(/project\.json$/i)[0];
            if (!projectFile) {
                return input;
            }
            return projectFile.async('string').then(text => {
                let parsed;
                try {
                    parsed = JSON.parse(text);
                } catch (e) {
                    return input;
                }
                if (!sanitizeProjectJson(parsed)) {
                    return input;
                }
                zip.file('project.json', JSON.stringify(parsed));
                return zip.generateAsync({
                    type: 'arraybuffer',
                    compression: 'DEFLATE'
                });
            });
        }).catch(() => input);
    }

    return Promise.resolve(input);
};

module.exports = {
    sanitizeProjectJson,
    sanitizeProjectInput,
    sanitizeScalarValue
};
