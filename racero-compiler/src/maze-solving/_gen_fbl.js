/**
 * Generate FBL_X.js from c:\\MRT\\FBL.h (logika FBL murni).
 * Pin motor/IR tetap via functions_codes (MRT_X: dc_motor, ir/mrt_ir, delay, tone).
 */
const fs = require('fs');
const path = require('path');

const srcPath = process.argv[2] || 'C:/MRT/FBL.h';
const outPath = path.join(__dirname, 'FBL_X.js');

let body = fs.readFileSync(srcPath, 'utf8');

body = body.replace(/#ifndef ERO_FBL_H[\s\S]*?#define ERO_FBL_H\s*/, '');
body = body.replace(/\s*#endif\s*\/\/\s*ERO_FBL_H\s*/, '\n');
body = body.replace(/\s*#endif\s*\/\*\s*ERO_FBL_H\s*\*\/\s*/, '\n');
body = body.replace(/#ifndef TRUE[\s\S]*?#endif\s*\n#ifndef FALSE[\s\S]*?#endif\s*/, '');

/* js-beautify: #define NAME (expr) → #define NAME(expr) error — hilangkan '(' di object-like */
body = body.replace(
    /#define\s+SENSOR_KANAN_LUAR\s+\(1\s*<<\s*0\)/,
    '#define SENSOR_KANAN_LUAR 1'
);
body = body.replace(
    /#define\s+SENSOR_KANAN\s+\(1\s*<<\s*1\)/,
    '#define SENSOR_KANAN 2'
);
body = body.replace(
    /#define\s+SENSOR_TENGAH\s+\(1\s*<<\s*2\)/,
    '#define SENSOR_TENGAH 4'
);
body = body.replace(
    /#define\s+SENSOR_KIRI\s+\(1\s*<<\s*3\)/,
    '#define SENSOR_KIRI 8'
);
body = body.replace(
    /#define\s+SENSOR_KIRI_LUAR\s+\(1\s*<<\s*4\)/,
    '#define SENSOR_KIRI_LUAR 16'
);
body = body.replace(/#define\s+ARAH_KIRI\s+\(-1\)/, '#define ARAH_KIRI -1');
body = body.replace(/#define\s+PIN_BUZZER\s+6/, '#define PIN_BUZZER ON_BOARD');

/* void yang return di sumber FBL */
body = body.replace(
    /void FBL_uturn\(char speed, int arah\) \{([\s\S]*?)return putar_sampai_garis\(arah, speed, TRUE\);\s*\}/,
    'void FBL_uturn(char speed, int arah) {$1(void)putar_sampai_garis(arah, speed, TRUE);\n}'
);
body = body.replace(
    /void FBL_deadEnd\(char speedTurn, char speedStraight\) \{([\s\S]*?)return kejadian;\s*\}/,
    'void FBL_deadEnd(char speedTurn, char speedStraight) {$1(void)kejadian;\n}'
);

const header = `/* Port murni FBL.h — motor/IR = functions_codes via MRT_X */
#ifndef MRT_FBL_INCLUDED
#define MRT_FBL_INCLUDED
/* FBL IR_THRESHOLD sering 50 (skala modul); ADC 10-bit → *10 bila <=100.
 * Jangan pakai suffix 10u — js-beautify memecah jadi "10 u". */
#ifndef ir_Modul
#define ir_Modul(a, b, c) mrt_ir((unsigned char)(a), (unsigned int)((b) <= 100 ? ((unsigned)(b) * (unsigned)10) : (b)), (unsigned char)(c))
#endif
`;

const footer = `
#endif /* MRT_FBL_INCLUDED */
`;

const runtime = `${header}${body}${footer}`;
const escaped = runtime.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

fs.writeFileSync(
    outPath,
    `/** Auto-generated from FBL.h — jalankan: node _gen_fbl.js [path/FBL.h] */\n` +
    `export const MRT_FBL_RUNTIME = \`\n${escaped}\`;\n`
);

console.log('Wrote', outPath, 'from', srcPath);
