// Ellsworth: text layout in a script typeface, and inked glyph sprites.
const U = 19.5, LH = 54, COLS = 42, PW = 980, ML = (PW - COLS * U) / 2, ROWS = 14, SHEET = 1290, MAXP = 6; // fourteen lines fill a sheet, six sheets fill a letter
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],
  JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const SPLIT = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ', ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };
const DOUBLE = { ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ' };
const KEYOF = {}; [...'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ'].forEach((j, i) => KEYOF[j] = 'QWERTYUIOPASDFGHJKLZXCVBNM'[i]);
Object.assign(KEYOF, { ㅒ: 'O', ㅖ: 'P' }); for (const d in DOUBLE) KEYOF[d] = KEYOF[DOUBLE[d]];
const SYM = { '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', '-': '0', '"': ',', "'": ',', '‘': ',', '’': ',', '“': ',', '”': ',', ':': '.', ';': '.', '…': '.', '~': '1', '/': '?' };
const isSyl = c => c >= '가' && c <= '힣', isJamo = c => c >= 'ㄱ' && c <= 'ㅣ';
const chars = s => Array.from(s);


// two hands on one machine: Hangul in a pen script, Latin in a plain, unjoined one
const HAND = { k: '44px "Letter Hangul","Apple SD Gothic Neo","Malgun Gothic",cursive', l: '44px "Letter Latin","Snell Roundhand",cursive' }, WEIGHT = { k: 1.35, l: 1.55 };
const mcx = document.createElement('canvas').getContext('2d'), widths = new Map();
const adv = (ch, f) => { const k = f + ch; let w = widths.get(k); if (w === undefined) { mcx.font = HAND[f]; w = ch === ' ' ? .70 : Math.max(.3, (mcx.measureText(ch).width + (f === 'k' ? .8 : .5)) / U); widths.set(k, w); } return w; };

// one syllable -> the key strokes that make it, and what the page shows after each of them
const compose = (c, v, t = 0) => String.fromCharCode(0xac00 + (c * 21 + v) * 28 + t);
function parts(ch) {
  if (isSyl(ch)) {
    const n = ch.charCodeAt(0) - 0xac00, c = n / 588 | 0, v = (n % 588) / 28 | 0, t = n % 28, V = [...(SPLIT[JUNG[v]] || JUNG[v])], T = t ? [...(SPLIT[JONG[t]] || JONG[t])] : [], out = [[CHO[c], CHO[c]]];
    V.forEach((x, i) => out.push([x, compose(c, i === V.length - 1 ? v : JUNG.indexOf(x))])); T.forEach((x, i) => out.push([x, compose(c, v, i === T.length - 1 ? t : JONG.indexOf(x))])); return out;
  }
  if (isJamo(ch)) { const s = [...(SPLIT[ch] || ch)]; return s.map((x, i) => [x, i === s.length - 1 ? ch : x]); }
  return null;
}
// the other way round, for the keys on the picture: struck letters -> syllables
const JOIN = {}; for (const k in SPLIT) JOIN[SPLIT[k]] = k;
function assemble(js) {
  let c = '', v = '', t = '', out = ''; const flush = () => { out += c && v ? compose(CHO.indexOf(c), JUNG.indexOf(v), JONG.indexOf(t)) : c + v; c = v = t = ''; };
  for (const j of js) {
    if (JUNG.includes(j)) { if (t) { const s = SPLIT[t], n = s ? s[1] : t; t = s ? s[0] : ''; flush(); c = n; v = j; } else if (v && JOIN[v + j]) v = JOIN[v + j]; else { if (v) flush(); v = j; } }
    else if (c && v && !t && JONG.includes(j)) t = j; else if (t && JOIN[t + j]) t = JOIN[t + j]; else { if (c || v) flush(); c = j; }
  }
  flush(); return out;
}
const JAMO = {}; [...'ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ'].forEach((j, i) => JAMO['QWERTYUIOPASDFGHJKLZXCVBNM'[i]] = j); const JSHIFT = { Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ' };
const UPPER = { 1: '!', 2: '@', 3: '#', 4: '$', 5: '%', 6: '^', 7: '&', 8: '*', 9: '(', 0: ')', ',': "'", '.': '"', '?': '-' };
const flat = text => chars(text).flatMap(c => { const p = parts(c); return p ? p.map(x => x[0]) : [c]; });

function layout(text) {
  const S = []; let row = 0, col = 0, src = 0, hand = 'l';
  const nl = hard => { S.push({ k: 'nl', hard, row, col, src }); row++; col = 0; };
  const of = ch => isSyl(ch) || isJamo(ch) ? 'k' : /[A-Za-zÀ-ɏ]/.test(ch) ? 'l' : hand;
  const put = (ch, f) => {
    const w = adv(ch, f), p = parts(ch), key = p ? 0 : /[a-z0-9,.?]/i.test(ch) ? ch.toUpperCase() : SYM[ch] || '?';
    if (ch === ' ') S.push({ k: 'sp', row, col, w, src: src++, key: ' ' });
    else if (p) p.forEach((q, i) => S.push({ k: 'j', g: q[1], f, row, col, w, src: src++, key: KEYOF[q[0]], shift: !!DOUBLE[q[0]] || q[0] === 'ㅒ' || q[0] === 'ㅖ', last: i === p.length - 1, i }));
    else S.push({ k: 'c', g: ch, f, row, col, w, src: src++, key, shift: /[A-Z!@#$%^&*()"“”~]/.test(ch), last: true, i: 0 });
    col += w;
  };
  text.split('\n').forEach((line, li, all) => {
    for (const tok of line.match(/ +|[^ ]+/g) || []) {
      const cs = chars(tok).map(c => [c, hand = of(c)]), w = cs.reduce((a, [c, f]) => a + adv(c, f), 0);
      if (tok[0] !== ' ' && col > 0 && col + w > COLS) nl(false);
      for (const [c, f] of cs) { if (col + adv(c, f) > COLS) { if (c === ' ') { src++; continue; } if (!/[,.!?…”’)]/.test(c)) nl(false); } put(c, f); }
    }
    if (li < all.length - 1) { nl(true); src++; }
  });
  const pages = Array.from({ length: (row / ROWS | 0) + 1 }, (_, i, a) => ({ S: [], no: i + 1, rows: Math.min(ROWS, row + 1 - i * ROWS) })); for (const s of S) pages[s.row / ROWS | 0].S.push({ ...s, row: s.row % ROWS });
  let n = pages.length; while (n > 1 && !pages[n - 1].S.some(s => s.k === 'c' || s.k === 'j')) n--; return { text, S, rows: row + 1, row, col, pages, sheets: pages.slice(0, n) }; // an empty last sheet is not sent
}
// a strike leaves a mark of its own only when nothing later in the same cell replaces it
const marks = (S, i, n) => S[i].k === 'c' || S[i].k === 'j' && (S[i].last || i === n - 1);

/* ---------- ink ---------- */
const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const NZ = 256, noise = (() => { const mk = (s, sd) => { let a = new Float32Array(NZ * NZ).map((_, i) => hash(i, sd)); for (let k = 0; k < s; k++) { const b = new Float32Array(a.length); for (let y = 0; y < NZ; y++)for (let x = 0; x < NZ; x++) { let v = 0; for (let j = -1; j < 2; j++)for (let i = -1; i < 2; i++)v += a[(y + j & 255) * NZ + (x + i & 255)]; b[y * NZ + x] = v / 9; } a = b; } let lo = 9, hi = -9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return a.map(v => (v - lo) / (hi - lo)); }; return [mk(1, 1), mk(7, 2)]; })();

const PX = 24, PY = 14, SH = LH + 22, BASE = 40, sprites = new Map();
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function sprite(s, scale, ink, v) {
  const id = [s.f, s.g, scale, ink, v].join('|'); let o = sprites.get(id); if (o) return o;
  const w = Math.ceil((s.w * U + PX * 2) * scale), h = Math.ceil((SH + PY * 2) * scale), c = mkc(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.save(); x.scale(scale, scale); x.translate(PX, PY); x.fillStyle = x.strokeStyle = '#000'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = WEIGHT[s.f]; x.textBaseline = 'alphabetic'; x.font = HAND[s.f]; x.fillText(s.g, 0, BASE); x.strokeText(s.g, 0, BASE); x.restore();
  const im = x.getImageData(0, 0, w, h), d = im.data, n = w * h; let a = new Float32Array(n), b = new Float32Array(n); for (let i = 0; i < n; i++)a[i] = d[i * 4 + 3] / 255;
  const r = Math.max(1, Math.round(scale * .6)), blur = (p, q, st, len, lines, ls) => { for (let l = 0; l < lines; l++) { let sum = 0; const o0 = l * ls; for (let i = -r; i < len; i++) { if (i + r < len) sum += p[o0 + (i + r) * st]; if (i - r - 1 >= 0) sum -= p[o0 + (i - r - 1) * st]; if (i >= 0) q[o0 + i * st] = sum / (2 * r + 1); } } };
  blur(a, b, 1, w, h, w); blur(b, a, w, h, w, 1);
  const [R, G, B] = rgb(ink), ox = hash(v, w) * 200 | 0, oy = hash(v, h, 3) * 200 | 0, ns = 1.7 / scale;
  for (let y = 0; y < h; y++)for (let X = 0; X < w; X++) {
    const i = y * w + X, e = a[i]; if (e < .02) { d[i * 4 + 3] = 0; continue; }
    const nx = (X * ns | 0) + ox & 255, ny = (y * ns | 0) + oy & 255, f = noise[0][ny * NZ + nx], m = noise[1][ny * NZ + nx];
    let k = smooth(.28, .54, e + (f - .5) * .34); k *= .78 + .32 * m; if (f > .84 && m < .6) k *= .58;
    k = Math.max(k, e * .16); d[i * 4] = R; d[i * 4 + 1] = G; d[i * 4 + 2] = B; d[i * 4 + 3] = Math.min(1, k) * 255;
  }
  x.putImageData(im, 0, 0); if (sprites.size > 700) sprites.clear(); sprites.set(id, c); return c;
}
function inkStrike(c, s, scale, ink, top, mul = 1, grow = 0) {
  if (s.k !== 'j' && s.k !== 'c') return;
  const cc = Math.round(s.col * 8), q = hash(s.row, cc), q2 = hash(cc, s.row, 7), im = sprite(s, scale, ink, q * 3 | 0), han = s.f === 'k', j = han ? 1 : .3; // joined letters must keep meeting
  const w = im.width / scale, h = im.height / scale, x = ML + s.col * U - PX + (q - .5) * 1.1 * j, y = top + s.row * LH - PY + (q2 - .5) * 2.4 * j + Math.sin(s.col * .22 + s.row * 2.1) * .9;
  c.save(); c.globalAlpha = Math.min(1, (.86 + .14 * q2) * mul); c.translate(x + w / 2, y + h / 2); c.rotate((q - .5) * .034 * j); if (grow) c.scale(1 + grow, 1 + grow); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
}
