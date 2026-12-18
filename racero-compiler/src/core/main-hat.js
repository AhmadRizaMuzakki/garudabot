/**
 * Hat "setup / loop" milik ekstensi MRT X dan Mrtxuno.
 *
 * - Mulut pertama (SUBSTACK)  -> isi setup()
 * - Mulut kedua  (SUBSTACK2)  -> isi loop()
 * - Bila mulut kedua kosong, blok yang menempel di bawah hat (`block.next`)
 *   dianggap bagian loop, supaya blok yang tidak sengaja jatuh di luar mulut
 *   tidak hilang dari program.
 *
 * Mengembalikan kode setup; id blok loop disimpan di `compiler.loopSubstack`
 * dan diproses oleh compiler utama setelahnya.
 */
export function compileMainHat (compiler, block) {
    const setupId = block.inputs.SUBSTACK && block.inputs.SUBSTACK.block;
    compiler.loopSubstack = block.inputs.SUBSTACK2 && block.inputs.SUBSTACK2.block;
    if (!compiler.loopSubstack && block.next) {
        compiler.loopSubstack = block.next;
    }
    return compiler.traverseBlock(setupId, true);
}
