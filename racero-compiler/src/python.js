/**
 * Convert Arduino C++ sketch (from ArduinoCompiler) into readable Python.
 * First-pass preview: control flow + common Arduino/MicroPython APIs.
 */

function stripIncludesAndPreprocessor(code) {
    return code
        .split("\n")
        .filter((line) => {
            const trimmed = line.trim();
            if (!trimmed) return true;
            if (trimmed.startsWith("#include")) return false;
            if (trimmed.startsWith("#define")) return false;
            if (trimmed.startsWith("#pragma")) return false;
            return true;
        })
        .join("\n");
}

function rewriteArduinoApis(code) {
    return code
        .replace(/\bString\s*\(/g, "str(")
        .replace(/\.length\s*\(\s*\)/g, ".__len__()")
        .replace(/\.charAt\s*\(/g, "[")
        .replace(/\.indexOf\s*\(/g, ".find(")
        .replace(/\bHIGH\b/g, "1")
        .replace(/\bLOW\b/g, "0")
        .replace(/\bOUTPUT\b/g, '"OUT"')
        .replace(/\bINPUT\b/g, '"IN"')
        .replace(/\bINPUT_PULLUP\b/g, '"IN_PULL"')
        .replace(/\btrue\b/g, "True")
        .replace(/\bfalse\b/g, "False")
        .replace(/\bnull\b/g, "None")
        .replace(/\bNULL\b/g, "None")
        .replace(/\b&&\b/g, " and ")
        .replace(/\b\|\|\b/g, " or ")
        .replace(/!(?!=)/g, "not ")
        .replace(/\bdelayMicroseconds\s*\(\s*([^)]+)\s*\)\s*;?/g, "time.sleep_us($1)")
        .replace(/\bdelay\s*\(\s*([^)]+)\s*\)\s*;?/g, "time.sleep(($1) / 1000.0)")
        .replace(/\bpinMode\s*\(/g, "pinMode(")
        .replace(/\bdigitalWrite\s*\(/g, "digitalWrite(")
        .replace(/\bdigitalRead\s*\(/g, "digitalRead(")
        .replace(/\banalogWrite\s*\(/g, "analogWrite(")
        .replace(/\banalogRead\s*\(/g, "analogRead(")
        .replace(/\brandom\s*\(/g, "random.randint(")
        .replace(/\bSerial\.begin\s*\([^)]*\)\s*;?/g, "pass  # Serial.begin")
        .replace(/\bSerial\.println\s*\(/g, "print(")
        .replace(/\bSerial\.print\s*\(/g, "print(")
        .replace(/\bauto\s+/g, "")
        .replace(/\b(float|int|bool|long|double|uint8_t|uint16_t|int8_t|int16_t|String)\s+/g, "")
        .replace(/\(float\)/g, "")
        .replace(/\(int\)/g, "")
        .replace(/M_PI/g, "math.pi")
        .replace(/\babs\s*\(/g, "abs(")
        .replace(/\bfloor\s*\(/g, "math.floor(")
        .replace(/\bceil\s*\(/g, "math.ceil(")
        .replace(/\bsqrt\s*\(/g, "math.sqrt(")
        .replace(/\blog10\s*\(/g, "math.log10(")
        .replace(/\bpow\s*\(/g, "math.pow(")
        .replace(/\bexp\s*\(/g, "math.exp(");
}

function convertCForLoops(line) {
    // for (int i = 0; i < N; ++i)  →  for i in range(N):
    const match = line.match(
        /^\s*for\s*\(\s*(?:int\s+)?(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(.+?)\s*;\s*(?:\+\+\1|\1\+\+)\s*\)\s*\{?\s*$/,
    );
    if (match) {
        return `for ${match[1]} in range(${match[2].trim()}):`;
    }
    // for (;;) → while True:
    if (/^\s*for\s*\(\s*;\s*;\s*\)\s*\{?\s*$/.test(line)) {
        return "while True:";
    }
    return line;
}

function convertControlKeywords(line) {
    let result = line;

    result = result.replace(
        /^\s*while\s*\((.+)\)\s*\{?\s*$/,
        (_, cond) => `while ${cond.trim()}:`,
    );
    result = result.replace(
        /^\s*if\s*\((.+)\)\s*\{?\s*$/,
        (_, cond) => `if ${cond.trim()}:`,
    );
    result = result.replace(/^\s*\}\s*else\s*\{\s*$/, "else:");
    result = result.replace(
        /^\s*\}\s*else\s+if\s*\((.+)\)\s*\{?\s*$/,
        (_, cond) => `elif ${cond.trim()}:`,
    );

    // void setup() { / void loop() { / void name(args) {
    const fn = result.match(/^\s*(?:void|int|float|bool|String)\s+(\w+)\s*\(([^)]*)\)\s*\{?\s*$/);
    if (fn) {
        const args = fn[2]
            .split(",")
            .map((a) => a.trim())
            .filter(Boolean)
            .map((a) => a.replace(/^(?:float|int|bool|long|double|String|uint8_t|uint16_t|int8_t|int16_t)\s+/, ""))
            .join(", ");
        return `def ${fn[1]}(${args}):`;
    }

    return result;
}

function bracesToIndent(code) {
    const lines = code.split("\n");
    const out = [];
    let indent = 0;

    for (let raw of lines) {
        let line = raw.replace(/\t/g, "    ");

        // Drop lone closing braces (adjust indent first)
        const closeOnly = line.trim() === "}" || line.trim() === "};";
        if (closeOnly) {
            indent = Math.max(0, indent - 1);
            continue;
        }

        // else / elif after }
        if (/^\s*\}\s*else/.test(line)) {
            indent = Math.max(0, indent - 1);
            line = line.replace(/^\s*\}\s*/, "");
        }

        const openCount = (line.match(/\{/g) || []).length;
        const closeCount = (line.match(/\}/g) || []).length;

        // Remove braces from the line content
        line = line.replace(/\{/g, "").replace(/\}/g, "");

        line = convertCForLoops(line);
        line = convertControlKeywords(line);

        // Trailing semicolons
        line = line.replace(/;\s*$/, "");
        // Inline leftover semicolons between statements (rare in our output)
        line = line.replace(/;\s+/g, "\n" + "    ".repeat(indent));

        const trimmed = line.trim();
        if (!trimmed) {
            out.push("");
            // still apply brace indent changes below
        } else {
            out.push(`${"    ".repeat(indent)}${trimmed}`);
        }

        indent = Math.max(0, indent + openCount - closeCount);
    }

    // Collapse excessive blank lines
    return out
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function ensurePythonPrelude(body) {
    const needsMath = /\bmath\./.test(body);
    const needsTime = /\btime\./.test(body);
    const needsRandom = /\brandom\./.test(body);

    const imports = [];
    if (needsTime) imports.push("import time");
    if (needsMath) imports.push("import math");
    if (needsRandom) imports.push("import random");

    const header = [
        "# Generated from Racero blocks (Python preview)",
        ...imports,
        "",
    ].join("\n");

    const footer = [
        "",
        "if __name__ == '__main__':",
        "    setup()",
        "    while True:",
        "        loop()",
        "",
    ].join("\n");

    return `${header}${body}${footer}`;
}

/**
 * @param {string} cppCode Arduino sketch from generateCode(vm)
 * @returns {string} Python preview
 */
export function convertArduinoToPython(cppCode) {
    if (!cppCode || !String(cppCode).trim()) {
        return [
            "# Generated from Racero blocks (Python preview)",
            "",
            "def setup():",
            "    pass",
            "",
            "def loop():",
            "    pass",
            "",
            "if __name__ == '__main__':",
            "    setup()",
            "    while True:",
            "        loop()",
            "",
        ].join("\n");
    }

    let code = String(cppCode);
    code = stripIncludesAndPreprocessor(code);
    code = rewriteArduinoApis(code);
    code = bracesToIndent(code);

    // Empty function bodies → pass
    code = code.replace(
        /(def\s+\w+\([^)]*\):)\n(?!\s)/g,
        "$1\n    pass\n",
    );
    code = code.replace(
        /(def\s+\w+\([^)]*\):)\n(\s*\n)(?=def\s|\s*$)/g,
        "$1\n    pass\n\n",
    );

    // Ensure setup/loop exist
    if (!/\bdef setup\s*\(/.test(code)) {
        code = `def setup():\n    pass\n\n${code}`;
    }
    if (!/\bdef loop\s*\(/.test(code)) {
        code = `${code}\n\ndef loop():\n    pass\n`;
    }

    return ensurePythonPrelude(code);
}
