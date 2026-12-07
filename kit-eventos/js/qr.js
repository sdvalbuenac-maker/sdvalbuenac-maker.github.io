/* Generador de códigos QR propio del Kit de Eventos (modo byte, corrección M, versiones 1-10).
   Uso: vrfQR.svg('https://...', {color:'#5A4A63', margin:2}) → string <svg>
        vrfQR.matrix('texto') → {size, get(x,y)} */
(function (root) {
  'use strict';
  // [datos por bloque, cantidad de bloques] para nivel M; bytes de corrección por bloque
  const BLOCKS = [null,
    {ec: 10, g: [[1, 16]]}, {ec: 16, g: [[1, 28]]}, {ec: 26, g: [[1, 44]]}, {ec: 18, g: [[2, 32]]},
    {ec: 24, g: [[2, 43]]}, {ec: 16, g: [[4, 27]]}, {ec: 18, g: [[4, 31]]}, {ec: 22, g: [[2, 38], [2, 39]]},
    {ec: 22, g: [[3, 36], [2, 37]]}, {ec: 26, g: [[4, 43], [1, 44]]}];
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  // ---- campo de Galois GF(256), polinomio 0x11D ----
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
  function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) { const r = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) { r[j] ^= g[j]; r[j + 1] ^= mul(g[j], EXP[i]); } g = r; } return g; }
  function rsEc(data, n) { const g = rsGen(n), res = new Array(n).fill(0);
    for (const d of data) { const f = d ^ res.shift(); res.push(0); for (let i = 0; i < n; i++) res[i] ^= mul(g[i + 1], f); } return res; }

  function dataCap(v) { return BLOCKS[v].g.reduce((a, [c, d]) => a + c * d, 0); }

  function encode(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let v = 1; for (; v <= 10; v++) { const cc = v < 10 ? 8 : 16; if (4 + cc + bytes.length * 8 <= dataCap(v) * 8) break; }
    if (v > 10) throw new Error('Texto demasiado largo para el QR');
    const cap = dataCap(v), bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
    for (let p = 0; cw.length < cap; p ^= 1) cw.push(p ? 0x11 : 0xEC);
    // bloques + corrección + intercalado
    const blocks = []; let k = 0;
    for (const [cnt, len] of BLOCKS[v].g) for (let i = 0; i < cnt; i++) { const d = cw.slice(k, k + len); k += len; blocks.push({d, e: rsEc(d, BLOCKS[v].ec)}); }
    const out = [], maxD = Math.max(...blocks.map(b => b.d.length));
    for (let i = 0; i < maxD; i++) blocks.forEach(b => { if (i < b.d.length) out.push(b.d[i]); });
    for (let i = 0; i < BLOCKS[v].ec; i++) blocks.forEach(b => out.push(b.e[i]));
    return {v, cw: out};
  }

  function build(text) {
    const {v, cw} = encode(text), size = v * 4 + 17;
    const M = [...Array(size)].map(() => new Array(size).fill(false));
    const F = [...Array(size)].map(() => new Array(size).fill(false));
    const set = (x, y, dark) => { M[y][x] = dark; F[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= size || y >= size) continue;
      const d = Math.max(Math.abs(dx), Math.abs(dy)); set(x, y, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const al = ALIGN[v], n = al.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    const drawFormat = mask => {
      const data = (0 << 3) | mask; let rem = data;              // nivel M = 00
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const b = ((data << 10) | rem) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    };
    drawFormat(0);
    if (v >= 7) { let rem = v; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
      const b = (v << 12) | rem; for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
    // datos en zigzag
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!F[y][x] && i < cw.length * 8) { M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
    const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const applyMask = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASKS[m](x, y)) M[y][x] = !M[y][x]; };
    const penalty = () => { let p = 0, dark = 0;
      const line = get => { let run = 1, s = 0; for (let k = 1; k < size; k++) { if (get(k) === get(k - 1)) run++; else { if (run >= 5) s += run - 2; run = 1; } }
        if (run >= 5) s += run - 2; let row = ''; for (let k = 0; k < size; k++) row += get(k) ? '1' : '0';
        for (const pat of ['10111010000', '00001011101']) { let at = row.indexOf(pat); while (at >= 0) { s += 40; at = row.indexOf(pat, at + 1); } } return s; };
      for (let k = 0; k < size; k++) { p += line(x => M[k][x]) + line(y => M[y][k]); }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (M[y][x]) dark++;
      return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10; };
    let best = 0, bestP = Infinity;
    for (let m = 0; m < 8; m++) { applyMask(m); drawFormat(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } applyMask(m); }
    applyMask(best); drawFormat(best);
    return {size, version: v, get: (x, y) => M[y][x]};
  }

  function svg(text, {color = '#000', bg = '', margin = 2} = {}) {
    const q = build(text), s = q.size + margin * 2; let d = '';
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.get(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges">${bg ? `<rect width="${s}" height="${s}" fill="${bg}"/>` : ''}<path fill="${color}" d="${d}"/></svg>`;
  }
  root.vrfQR = {matrix: build, svg};
})(typeof window !== 'undefined' ? window : globalThis);
