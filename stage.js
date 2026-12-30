// Ellsworth: drawing. Stage = the typewriter; Post = folding, envelope, wax seal, postmark, send-off.
let PRINT = null; // the photograph that goes with the letter
const A = window.ASSETS, IMG = {}, WW = 2700, WH = 2100, TX = 1350, TY = 1150, LINE = 1074;
const loadImages = () => Promise.all(Object.entries(A.img).map(([k, v]) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = Object.assign(i, { m: v }); ok(); }; i.onerror = no; i.src = v.src; })));
const PAPERS = {
  ivory: { name: 'Plain', tint: '#fbf0de', top: 210 },
  ruled: { name: 'Lined', tint: '#f1e3c0', top: 170 },
  hotel: { name: 'Hotel', tint: '#f6efdf', top: 300 },
  air: { name: 'Air mail', tint: '#eef0e6', top: 190 }
};
const INKS = { black: ['#1d1a18', 'Carbon', 'Black'], blue: ['#1c2c55', 'Blue-black', 'Navy'], red: ['#7a1717', 'Oxblood', 'Red'], sepia: ['#50301a', 'Sepia', 'Sepia'] };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mixn = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; }, easeOut = t => 1 - (1 - clamp(t)) ** 3, easeIn = t => clamp(t) ** 3;
const FELL = '"IM Fell",Georgia,serif', FELLI = '"IM Fell Italic",Georgia,serif', FELLSC = '"IM Fell SC",Georgia,serif', SCRIPT = '"Letter Latin","Letter Hangul",cursive';
const topOf = st => PAPERS[st.paper].top, lastRow = p => { const z = p.S[p.S.length - 1]; return z ? z.row + (z.k === 'nl' ? 1 : 0) : 0; };

let grainC; const grain = () => { if (!grainC) { grainC = mkc(256, 256); const x = grainC.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (Math.random() - .5) * 150; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); } return grainC; };
function sheetTexture(c, x, y, w, h, tint) {
  const p = IMG.paper, th = w * p.height / p.width; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0, yy = y; yy < y + h; i++, yy += th) { c.save(); if (i % 2) { c.translate(0, yy * 2 + th); c.scale(1, -1); } c.drawImage(p, x, yy, w, th + 1); c.restore(); }
  c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(x, y, w, h); c.restore();
}
function stripes(c, x, y, w, h, t) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.rect(x + t, y + t, w - 2 * t, h - 2 * t); c.clip('evenodd'); const s = t * 2.1; c.globalAlpha = .82;
  for (let i = -h / s - 2, k = 0; i < (w + h) / s; i++, k++) { if (k % 2) continue; c.fillStyle = k % 4 ? '#a2322c' : '#2d4a7c'; c.beginPath(); const a = x + i * s; c.moveTo(a, y + h); c.lineTo(a + s, y + h); c.lineTo(a + s + h * .6, y); c.lineTo(a + h * .6, y); c.fill(); } c.restore();
}
// blank stationery at a given scale
function makePaper(doc, st, scale) {
  const h = SHEET, c = mkc(PW * scale, h * scale), x = c.getContext('2d'), P = PAPERS[st.paper]; x.scale(scale, scale); sheetTexture(x, 0, 0, PW, h, P.tint); x.textAlign = 'center';
  if (doc.no > 1) { x.fillStyle = '#3b2c22'; x.globalAlpha = .72; x.font = '34px ' + FELL; x.fillText('–  ' + doc.no + '  –', PW / 2, P.top - 86); }
  if (st.paper === 'hotel' && !(doc.no > 1)) {
    x.fillStyle = x.strokeStyle = '#3b2c22'; x.globalAlpha = .85; x.lineWidth = 1.4; const m = PW / 2;
    x.beginPath(); x.ellipse(m, 74, 25, 31, 0, 0, 7); x.stroke(); x.beginPath(); x.ellipse(m, 74, 20.5, 26.5, 0, 0, 7); x.stroke(); x.font = '34px ' + FELLSC; x.fillText('E', m, 86);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { x.save(); x.translate(m + s * (36 + i * 8), 98 - i * 9 + i * i * .7); x.rotate(s * (-.9 + i * .08)); x.beginPath(); x.ellipse(0, 0, 8, 2.7, 0, 0, 7); x.fill(); x.restore(); }
    x.font = '46px ' + FELLSC; x.fillText('The Ellsworth Hotel', m, 164); x.font = '22px ' + FELLI; x.fillText('Fifth Avenue, New York', m, 197); x.beginPath(); x.moveTo(ML, 222); x.lineTo(PW - ML, 222); x.moveTo(ML, 226); x.lineTo(PW - ML, 226); x.lineWidth = .8; x.stroke();
  }
  if (st.paper === 'air') { stripes(x, 0, 0, PW, h, 24); x.globalAlpha = .85; x.strokeStyle = x.fillStyle = '#2d4a7c'; x.lineWidth = 2; x.strokeRect(ML, 62, 218, 62); x.font = '27px ' + FELLSC; x.fillText('Par Avion', ML + 109, 91); x.font = '17px ' + FELLI; x.fillText('By Air Mail', ML + 109, 113); }
  if (st.paper === 'ruled') { x.globalAlpha = .34; x.strokeStyle = '#4a6a86'; x.lineWidth = 1.2; for (let y = P.top + LH - 9; y < h - 60; y += LH) { x.beginPath(); x.moveTo(34, y); x.lineTo(PW - 34, y); x.stroke(); } x.strokeStyle = '#a2322c'; x.globalAlpha = .4; x.beginPath(); x.moveTo(ML - 18, 0); x.lineTo(ML - 18, h); x.stroke(); }
  return c;
}
function makeLetter(doc, st, scale, n = doc.S.length) { const c = makePaper(doc, st, scale), x = c.getContext('2d'); x.scale(1, 1); for (let i = 0; i < n; i++) if (marks(doc.S, i, n)) inkStrike(x, doc.S[i], Math.min(3, Math.max(1, Math.round(scale * 2) / 2)), INKS[st.ink][0], topOf(st)); return c; }

/* ================= the typewriter ================= */
class Stage {
  constructor(st) { this.st = st; this.doc = layout(''); this.n = 0; this.off = this.offTo = 0; this.row = this.rowTo = 0; this.follow = 0; this.cam = 0; this.keys = {}; this.spin = this.spinTo = 0; this.lv = -9; this.bar = null; this.fresh = []; this.zoom = 1; this.pull = 0; this.tw = null; this.rt = null; this.t = 0; this.zr = 0; this.out = null; this.shake = 0; this.ghost = 0; this.still = null; this.reset(); }
  reset() { this.paper = null; this.ink = null; this.inked = []; this.fresh = []; }
  sig(s) { return s.g + s.row + ',' + s.col; }
  setDoc(doc) { if (this.doc && this.doc.no !== doc.no) this.paper = null; this.doc = doc; }
  swap(doc) { // the sheet in the machine is drawn out, and another is rolled in behind it
    const { paper, ink, R, row, off } = this, old = this.doc; if (paper && ink) this.out = { paper, ink, R, row, off, doc: old, t: this.t }; this.reset(); this.live = null; this.doc = doc; const r = lastRow(doc); this.row = -2.6; this.rowTo = r; this.rt = { a: -2.6, b: r, t: this.t + .34, d: .62 }; this.lv = -9;
  }
  sync(n = this.doc.S.length) { // bring the inked page up to strike n; the syllable still being built stays off it
    this.n = n; const R = this.R = 1.5; if (!this.paper) this.paper = makePaper(this.doc, this.st, R);
    if (!this.ink) { this.ink = mkc(PW * R, SHEET * R); this.ix = this.ink.getContext('2d'); }
    const S = this.doc.S, L = this.inked, x = this.ix, top = topOf(this.st), z = S[n - 1]; this.live = z && z.k === 'j' ? z : null; const m = this.live ? n - 1 - z.i : n;
    let p = 0, q = 0; for (; q < L.length && p < m; p++) { if (!marks(S, p, m)) continue; if (L[q] !== this.sig(S[p])) break; q++; }
    x.setTransform(R, 0, 0, R, 0, 0); if (q < L.length) { x.clearRect(0, 0, PW, 1e5); L.length = p = 0; this.fresh = []; }
    for (; p < m; p++) if (marks(S, p, m)) { inkStrike(x, S[p], R, INKS[this.st.ink][0], top); L.push(this.sig(S[p])); }
  }
  colAt(n) { const s = this.doc.S[n - 1], q = this.doc.S[n]; if (!s) return q ? (q.w || 2) / 2 : 1; if (s.k === 'nl') return 1; if (!s.last && s.k === 'j') return s.col + s.w / 2; return s.col + s.w + (q && q.w ? q.w / 2 : s.w / 2); }
  place(n, dur) { const to = (COLS / 2 - this.colAt(n)) * U, s = this.doc.S[n - 1], r = s ? s.row + (s.k === 'nl' ? 1 : 0) : 0; this.tw = { a: this.off, b: to, t: this.t + (dur > .2 ? .12 : 0), d: dur }; if (dur > .2) this.lv = this.t; if (r !== this.rowTo) { this.rt = { a: this.row, b: r, t: this.t, d: dur > .2 ? .46 : .3 }; this.rowTo = r; } }
  strike(n) { // strike number n (1-based) lands now
    const s = this.doc.S[n - 1]; if (!s) return; this.press(s.key, s.shift);
    if (s.k === 'j' || s.k === 'c') { this.off = (COLS / 2 - s.col - s.w / 2) * U; if (this.rt) this.rt = { a: this.row, b: s.row, t: this.t, d: .16 }; else this.row = s.row; this.rowTo = s.row; this.bar = { t: this.t, key: s.key }; this.spinTo += .75; this.fresh = this.fresh.filter(f => f.s.row !== s.row || f.s.col !== s.col); this.fresh.push({ s, t: this.t }); this.shake = 1; }
    this.place(n, s.k === 'nl' ? .5 : .05);
  }
  keyAt(px, py, W, H) { // which key of the picture lies under a point
    const v = this.view(W, H), x = (px - v.x) / v.s, y = (py - v.y) / v.s; if (y > 1000 && y < 1175 && x > 510 + this.off && x < 760 + this.off) return 'lever'; if (y < 1512 || y > 1990) return null; if (y > 1872) return x > 1000 && x < 1700 ? ' ' : null; let best = null, d = 66;
    for (const k in A.keys) if (k !== ' ') { const q = Math.hypot(x - A.keys[k][0], (y - A.keys[k][1]) * 1.12); if (q < d) { d = q; best = k; } } return best;
  }
  legend(k) { // what a cap reads when the keyboard is in Hangul or Shift is down
    if (k === ' ' || k === '⇧' || k === '←' || k === '↵') return ''; if (JAMO[k]) return this.hangul ? this.held && JSHIFT[k] || JAMO[k] : ''; return this.held ? UPPER[k] || '' : '';
  }
  press(k, shift) { if (k === '↵' && this.pulled) { this.pulled = false; return; } if (k) this.keys[k] = this.t; if (shift) this.keys['⇧'] = this.t; }
  update(t) {
    const dt = clamp(t - this.t, 0, .1); this.t = t;
    if (this.tw) { const k = (t - this.tw.t) / this.tw.d; this.off = mixn(this.tw.a, this.tw.b, this.tw.d > .1 ? ease(k) : easeOut(k)); if (k >= 1) this.tw = null; }
    if (this.rt) { const k = (t - this.rt.t) / this.rt.d; this.row = mixn(this.rt.a, this.rt.b, ease(k)); if (k >= 1) this.rt = null; }
    if (this.out && t - this.out.t > .75) this.out = null; const zt = Math.max(0, this.rowTo); this.zr += (zt - this.zr) * (1 - Math.exp(-dt / .28)); if (Math.abs(zt - this.zr) < .02) this.zr = zt;
    this.spin += (this.spinTo - this.spin) * (1 - Math.exp(-dt / .05)); this.cam += (this.off * this.follow - this.cam) * (1 - Math.exp(-dt / .3)); this.shake *= Math.exp(-dt / .03); this.fresh = this.fresh.filter(f => t - f.t < 1.4);
  }
  view(W, H) { const tall = H > W * 1.05; if (this.still && tall && !this.kbd) { const s = Math.min(W / 1240, H / 1500); return { s, x: W / 2 - 1364 * s, y: H - 2046 * s }; } let s = Math.max((tall ? Math.min(W / 1060, H / 1350) : Math.min(W / 1500, H / 1470)) * this.zoom, W / (WW - 130), H / WH); const ax = W / 2;
    if (this.still && !tall) { s = Math.max(s * (H < 500 ? .85 : .72), Math.min(s, H / (1044 + LH * this.zr))); const x = WW * s < W ? W / 2 - TX * s : clamp(ax - TX * s, W - WW * s, 0); return { s, x, y: clamp(Math.max(H - 902 * s, H * .33) - TY * s, H - WH * s, 0) }; } // the eye draws back as the page fills, so that its first line stays in sight
    const ay = tall ? H * .575 : H * .56; return { s, x: clamp(ax - (TX + this.cam) * s, W - WW * s, 0), y: clamp(ay - TY * s, H - WH * s, 0) }; }
  moving() { return this.out || this.zr !== Math.max(0, this.rowTo) || this.t - this.lv < 1 || this.spinTo - this.spin > .02; }
  part(c, k, f, dx = 0) { const im = IMG[k], m = im.m, w = im.width / m.n; c.drawImage(im, f * w, 0, w, im.height, m.x + dx, m.y, m.w, m.h); }
  drawParts(c, off) { // spools turn a little with every letter, the ribbon jumps up to meet the type, the lever swings on a new line
    const f = Math.floor(this.spin) % 8, b = this.bar ? this.t - this.bar.t : 9, up = b < -.02 || b > .10 ? 0 : b < .05 ? 2 : 1, a = this.t - this.lv, k = a < 0 || a > .8 ? 0 : a < .62 ? ease(a / .16) : 1 - ease((a - .62) / .16);
    this.part(c, 'spool0', f); this.part(c, 'spool1', f); this.part(c, 'rib', up); this.part(c, 'lever', Math.round(k * 7), off);
  }
  layer(k, s) { // on the live page nothing but the carriage moves, so each picture is scaled once and well
    const m = IMG[k].m, q = this.still; if (!q || !this.calmly) return IMG[k]; if (q.s !== s) { q.s = s; q.m = {}; } if (!q.m[k]) { const c = mkc(m.w * s, m.h * s), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(IMG[k], 0, 0, c.width, c.height); q.m[k] = c; } return q.m[k];
  }
  draw(c, W, H) {
    const v = this.view(W, H), t = this.t; this.calmly = v.s === this.ls; this.ls = v.s; if (this.still) c.imageSmoothingQuality = 'high'; const D = (k, dx = 0, dy = 0) => { const m = IMG[k].m; c.drawImage(this.layer(k, v.s), m.x + dx, m.y + dy, m.w, m.h); }; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0c0705'; c.fillRect(0, 0, W, H);
    c.setTransform(v.s, 0, 0, v.s, v.x, v.y + this.shake * 1.2 * v.s); 
    const need = Math.max(W / v.s / (WW - 130), H / v.s / WH); c.save(); if (need > 1) { const n = need * 1.004; c.translate((W / 2 - v.x) / v.s - WW * n / 2, this.still && H <= W * 1.05 ? 0 : (H - v.y) / v.s - WH * n + 4); c.scale(n, n); } D('bg');
    const flick = .85 + .1 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + .05 * Math.sin(t * 17), gl = c.createRadialGradient(457, 814, 0, 457, 814, 900); gl.addColorStop(0, `rgba(255,168,84,${.26 * flick})`); gl.addColorStop(.3, `rgba(255,128,48,${.10 * flick})`); gl.addColorStop(1, 'rgba(255,110,30,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = gl; c.fillRect(-450, -90, 1810, 1810); c.globalCompositeOperation = 'source-over'; c.restore();
    const off = this.off; D('cback', off, 0); this.drawPaper(c, v, off); D('cfront', off, -9); D('body'); this.drawParts(c, off); this.drawKeys(c); this.drawBar(c);
  }
  drawPaper(c, v, off) {
    this.sheet(c, v, off); const o = this.out; if (!o) return; const { paper, ink, R, row, doc, pull, live, fresh, ghost } = this; Object.assign(this, { paper: o.paper, ink: o.ink, R: o.R, row: o.row, doc: o.doc, pull: easeIn((this.t - o.t) / .62), live: null, fresh: [], ghost: 0 }); this.sheet(c, v, o.off); Object.assign(this, { paper, ink, R, row, doc, pull, live, fresh, ghost });
  }
  sheet(c, v, off) {
    const h = SHEET, top = topOf(this.st), y0 = LINE - top - this.row * LH - this.pull * 1900, R = this.R || 1.5, x0 = TX - PW / 2 + off, yb = this.pull > 0 ? y0 + h : Math.min(1197, y0 + h), ya = Math.max(y0, -v.y / v.s - 10); if (yb <= ya) return; if (!this.paper) this.sync(this.n);
    c.fillStyle = 'rgba(8,3,0,.10)'; for (let i = 1; i < 5; i++) c.fillRect(x0 + i * 4 - 2, ya + 6, PW + i * 3, Math.min(yb, 1150) - ya - 6);
    c.save(); c.beginPath(); c.rect(x0, ya, PW, Math.min(yb, 1197) - ya); c.clip(); const sh = yb - ya;
    c.drawImage(this.paper, 0, (ya - y0) * R, PW * R, sh * R, x0, ya, PW, sh); const ih = Math.min(sh, this.ink.height / R - (ya - y0)); if (ih > 0) c.drawImage(this.ink, 0, (ya - y0) * R, PW * R, ih * R, x0, ya, PW, ih);
    if (this.live && this.live.row <= this.row + 1.5) { c.save(); c.translate(x0, y0); inkStrike(c, this.live, R, INKS[this.st.ink][0], top); c.restore(); }
    if (this.ghost > .01) { c.globalAlpha = .5 * this.ghost; c.fillStyle = '#6b5138'; c.textAlign = 'center'; c.font = '36px Typed,Courier,monospace'; c.fillText(this.hint || '', TX + off, y0 + top - 122); c.globalAlpha = 1; }
    c.save(); c.translate(x0, y0); for (const f of this.fresh) { const a = this.t - f.t; if (a < 1.3 && a >= 0) inkStrike(c, f.s, R, INKS[this.st.ink][0], top, .75 * (1 - a / 1.3) ** 1.5, .05 * (1 - a / 1.3)); } c.restore();
    let g = c.createLinearGradient(x0 - 60, 0, x0 + PW + 80, 0); g.addColorStop(0, 'rgba(90,40,6,0)'); g.addColorStop(.45, 'rgba(80,34,6,.03)'); g.addColorStop(1, 'rgba(40,18,10,.20)'); c.fillStyle = g; c.fillRect(x0, ya, PW, sh);
    g = c.createLinearGradient(0, 1000, 0, 1197); for (const [o, k] of [[0, 'rgba(20,8,0,0)'], [.3, 'rgba(20,8,0,.05)'], [.5, 'rgba(255,230,180,.10)'], [.7, 'rgba(20,8,0,.10)'], [.86, 'rgba(14,6,0,.52)'], [1, 'rgba(8,3,0,.94)']]) g.addColorStop(o, k); c.fillStyle = g; c.fillRect(x0, Math.max(ya, 1000), PW, 200);
    g = c.createLinearGradient(0, -100, 0, 900); g.addColorStop(0, 'rgba(12,5,4,.12)'); g.addColorStop(1, 'rgba(12,5,4,0)'); c.fillStyle = g; c.fillRect(x0, ya, PW, sh);
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,190,110,.34)'; c.fillRect(x0, ya, PW, sh); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(16,6,0,.20)'; c.fillRect(x0, 1026, PW, 7); c.restore();
  }
  drawKeys(c) {
    const im = IMG.keys, m = im.m, q = im.width / m.w;
    for (const k in A.keys) { const [x, y] = A.keys[k], sp = k === ' ', hw = sp ? 330 : 51, u = sp ? 34 : 46, d = sp ? 46 : 58, a = this.t - (this.keys[k] ?? -9), p = k === '⇧' && this.held || k === this.down ? 1 : a < 0 ? 0 : a < .045 ? 1 : Math.max(0, 1 - (a - .045) / .12), dy = 17 * p * (sp ? .6 : 1);
      c.save(); if (p > 0) { c.beginPath(); c.rect(x - hw, y - u - 4, hw * 2, u + d + 4); c.clip(); } c.drawImage(im, (x - hw - m.x) * q, (y - u - m.y) * q, hw * 2 * q, (u + d) * q, x - hw, y - u + dy, hw * 2, u + d); const lg = this.legend(k); if (lg) { const g = c.createLinearGradient(0, y + dy - 24, 0, y + dy + 24); g.addColorStop(0, '#bf9f7f'); g.addColorStop(1, '#ccb294'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y + dy - 2, 34, 22, 0, 0, 7); c.fill(); c.fillStyle = '#2a1d12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = JAMO[k] ? '700 40px "Nanum Myeongjo","AppleMyungjo",Batang,serif' : '34px ' + FELL; c.fillText(lg, x, y + dy); c.textBaseline = 'alphabetic'; }
      if (p > 0 && !sp) { c.globalAlpha = p * .34; c.fillStyle = '#120600'; c.beginPath(); c.ellipse(x, y + dy, 45, 27, 0, 0, 7); c.fill(); } c.restore(); }
  }
  drawBar(c) {
    if (!this.bar) return; const a = this.t - this.bar.t; if (a > .13 || a < -.05) return; const k = a < 0 ? 1 + a / .05 : a < .022 ? 1 : 1 - (a - .022) / .108, kx = ((A.keys[this.bar.key] || [TX])[0] - TX) / 560;
    const px = TX, py = 1352, tip = f => { const r = f * Math.PI / 2, cs = Math.cos(r), sn = Math.sin(r); return [px + kx * 128 * cs, py + 46 * cs - 236 * sn]; };
    for (const [dk, al] of (k > .98 ? [[0, 1]] : [[-.16, .28], [-.08, .45], [0, .8]])) { const [x, y] = tip(clamp(k + dk)), an = Math.atan2(y - py, x - px), L = Math.hypot(x - px, y - py); c.save(); c.globalAlpha = al; c.translate(px, py); c.rotate(an); const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#2a241e'); g.addColorStop(.35, '#d9cbb4'); g.addColorStop(.6, '#80705c'); g.addColorStop(1, '#1a1410'); c.fillStyle = g; c.beginPath(); c.moveTo(18, -6); c.lineTo(L - 12, -4.5); c.lineTo(L - 12, 4.5); c.lineTo(18, 6); c.fill(); const g2 = c.createLinearGradient(L - 20, 0, L + 16, 0); g2.addColorStop(0, '#5b5046'); g2.addColorStop(.6, '#b9ab97'); g2.addColorStop(1, '#3a322a'); c.fillStyle = g2; c.beginPath(); c.roundRect(L - 18, -15, 34, 30, 4); c.fill(); c.restore(); }
  }
}

/* ================= desk, folding, envelope ================= */
const EW = 980, EH = 610, FLAP = 350;
function shadowed(c, a, blur, dy, fn) { c.save(); c.shadowColor = `rgba(10,3,0,${a})`; c.shadowBlur = blur; c.shadowOffsetX = dy * .7; c.shadowOffsetY = dy; fn(); c.restore(); }
function desk(c, W, H, z = 1) { const i = IMG.top, s = Math.max(W / i.width, H / i.height) * z; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(i, (W - i.width * s) / 2, (H - i.height * s) / 2, i.width * s, i.height * s); }
function lampLight(c, W, H, k = 1) { c.setTransform(1, 0, 0, 1, 0, 0); const R = Math.hypot(W, H), g = c.createRadialGradient(W * .12, H * .1, 0, W * .3, H * .3, R * .85); g.addColorStop(0, `rgba(255,176,90,${.10 * k})`); g.addColorStop(.4, `rgba(50,20,4,${.08 * k})`); g.addColorStop(1, `rgba(12,4,2,${.55 * k})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function drawPrint(c, x, y, s, r, px = 1) { if (!PRINT) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); shadowed(c, .62, 22 * s * px, 9 * s * px, () => c.drawImage(PRINT, -PRINT.pw / 2, -PRINT.ph / 2, PRINT.pw, PRINT.ph)); c.restore(); }
function lay(n, cols, s, gap, W, y0) { // where the sheets of one letter lie: side by side, then below
  const out = [], rows = Math.ceil(n / cols), w = PW * s, h = SHEET * s, odd = PRINT && rows > 1 && n % cols; for (let i = 0; i < n; i++) { const r = i / cols | 0, m = r < rows - 1 || odd ? cols : n - r * cols; out.push({ x: W / 2 + (i % cols - (m - 1) / 2) * (w + gap), y: y0 + h / 2 + r * (h + gap), r: i ? (hash(i, 71) - .5) * .034 : -.018 }); }
  return { at: out, h: rows * h + (rows - 1) * gap, side: (W - Math.min(n, cols) * (w + gap)) / 2, hole: odd ? { x: W / 2 + (cols - 1 - (cols - 1) / 2) * (w + gap), y: y0 + h / 2 + (rows - 1) * (h + gap) } : null };
}
function drawDesk(c, W, H, letters, at, s, more) { // still picture: the finished letter lying on the desk
  desk(c, W, H); letters.forEach((im, i) => { const { x, y, r } = at[i]; c.setTransform(1, 0, 0, 1, x, y); c.rotate(r); c.scale(s, s); shadowed(c, .7, 46 * s, 16 * s, () => c.drawImage(im, -PW / 2, -SHEET / 2, PW, SHEET)); if (st.flower && i === letters.length - 1) footFlower(c, doc.sheets[i], s); }); c.setTransform(1, 0, 0, 1, 0, 0); more?.(c); lampLight(c, W, H);
}
// a sprig of dried flowers, pressed flat; it lies in the empty foot of the last page
function drawFlower(c, x, y, h, r, px = 1, a = .5) { const i = IMG.flower, w = h * i.width / i.height; c.save(); c.translate(x, y); c.rotate(r); shadowed(c, a, 7 * px, 4 * px, () => c.drawImage(i, -w / 2, -h / 2, w, h)); c.restore(); }
function footFlower(c, page, s) { const free = SHEET - topOf(st) - page.rows * LH, h = clamp(free / 1.1, 230, 440); drawFlower(c, PW / 2 - 50 - h * .48, SHEET / 2 - 8 - h * .5, h, .42, s); }
function blur1(a, w, h, s) { // soft focus, across and then down
  const n = Math.ceil(s * 2.6), k = new Float32Array(n + 1); let t = 0; for (let i = 0; i <= n; i++) { k[i] = Math.exp(-i * i / (2 * s * s)); t += i ? 2 * k[i] : k[i]; } for (let i = 0; i <= n; i++) k[i] /= t;
  const b = new Float32Array(a.length), o = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w; let v = a[q + x] * k[0]; for (let i = 1; i <= n; i++) v += k[i] * (a[q + (x > i ? x - i : 0)] + a[q + (x + i < w ? x + i : w - 1)]); b[q + x] = v; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = b[y * w + x] * k[0]; for (let i = 1; i <= n; i++) v += k[i] * (b[(y > i ? y - i : 0) * w + x] + b[(y + i < h ? y + i : h - 1) * w + x]); o[y * w + x] = v; } return o;
}
/* ---------- sealing wax: dark red, with a gilded swallow in a laurel wreath pressed into it ---------- */
// melted wax before the seal comes down, and the seal's own handle seen from above
function waxPool(c, r, t) { const gg = c.createRadialGradient(-r * .3, -r * .35, r * .05, 0, 0, r); gg.addColorStop(0, '#d8402c'); gg.addColorStop(.3, '#9c1414'); gg.addColorStop(1, '#5c0808'); c.fillStyle = gg; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, q = r * (1 + .06 * Math.sin(3 * a + 1) + .04 * Math.sin(5 * a + t * 2)); c.lineTo(q * Math.cos(a), q * Math.sin(a)); } c.fill(); }
function handleArt(c) {
  const disc = (r, x, y, stops) => { const g = c.createRadialGradient(x * r, y * r, r * .04, 0, 0, r); stops.forEach(([a, k]) => g.addColorStop(a, k)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); };
  disc(92, -.45, -.5, [[0, '#ffe9ad'], [.35, '#c8963f'], [.8, '#7a5118'], [1, '#3f2608']]); disc(82, .4, .45, [[0, '#e9bf6a'], [.5, '#8d6223'], [1, '#4d300d']]); disc(66, -.4, -.45, [[0, '#a8683a'], [.3, '#6b3517'], [.75, '#38170a'], [1, '#1b0904']]);
  c.save(); c.beginPath(); c.arc(0, 0, 66, 0, 7); c.clip(); for (let i = 0; i < 16; i++) { c.strokeStyle = `rgba(20,6,0,${.10 + .16 * hash(i, 41)})`; c.lineWidth = 1 + 2 * hash(i, 42); c.beginPath(); c.ellipse(-6 + 10 * hash(i, 43), 4, 8 + i * 4.4, 5 + i * 3.9, .5, 0, 7); c.stroke(); } const g = c.createRadialGradient(-24, -28, 1, -24, -28, 30); g.addColorStop(0, 'rgba(255,236,205,.55)'); g.addColorStop(1, 'rgba(255,220,170,0)'); c.fillStyle = g; c.fillRect(-70, -70, 140, 140); c.restore();
}
// two more engravings for the stamps, in a box from 19 to 131
function swallow(x, col, pale) {
  x.save(); x.translate(74, 76); x.fillStyle = col; const P = d => new Path2D(d);
  x.globalAlpha = .5; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(-30 + i * 17, 42 + (i % 2) * 5, 17, 3, 0, 0, 7); x.fillStyle = pale; x.fill(); } x.globalAlpha = 1; x.fillStyle = col;
  const body = P('M47,-21 C41,-30 30,-31 21,-23 C10,-36 -12,-49 -42,-52 C-27,-41 -15,-25 -9,-5 C-17,3 -30,9 -53,13 C-41,15 -33,17 -26,19 C-33,26 -39,34 -44,47 C-29,37 -15,25 -3,13 C6,20 18,32 25,53 C34,33 34,11 28,-7 C33,-11 37,-16 47,-21 Z'); x.lineWidth = 5; x.strokeStyle = pale; x.lineJoin = 'round'; x.stroke(body); x.fill(body);
  x.save(); x.clip(body); x.strokeStyle = pale; x.lineWidth = 1.1; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(-34 + i * 5.4, -50 + i * 2.4); x.quadraticCurveTo(-14 + i * 4.5, -30 + i * 1.5, -7 + i * 3.6, -6 - i * .4); x.stroke(); x.beginPath(); x.moveTo(26 - i * .6, 50 - i * 5); x.quadraticCurveTo(22 - i, 24 - i * 2, 9 + i * 1.2, 7 - i * 1.4); x.stroke(); }
  x.beginPath(); x.moveTo(40, -20); x.quadraticCurveTo(30, -13, 25, -8); x.quadraticCurveTo(10, 6, -8, 10); x.quadraticCurveTo(6, -6, 25, -18); x.quadraticCurveTo(33, -22, 40, -20); x.fillStyle = pale; x.fill(); x.restore(); x.fillStyle = pale; x.beginPath(); x.arc(34, -24.5, 1.7, 0, 7); x.fill(); x.restore();
}
function rose(x, col, pale) {
  x.save(); x.translate(75, 62); x.lineJoin = x.lineCap = 'round'; const leaf = (a, b, r, l) => { x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .45, -l * .36, l, 0); x.quadraticCurveTo(l * .45, l * .36, 0, 0); x.fillStyle = col; x.strokeStyle = pale; x.lineWidth = 4; x.stroke(); x.fill(); x.lineWidth = 1; x.beginPath(); x.moveTo(3, 0); x.lineTo(l - 5, 0); for (let i = 1; i < 6; i++) { const q = i * l / 6.5; x.moveTo(q, 0); x.lineTo(q + 5, -l * .11); x.moveTo(q, 0); x.lineTo(q + 5, l * .11); } x.stroke(); x.restore(); };
  x.strokeStyle = pale; x.lineWidth = 8; x.beginPath(); x.moveTo(0, 20); x.quadraticCurveTo(5, 42, -3, 66); x.stroke(); x.strokeStyle = col; x.lineWidth = 3.6; x.stroke(); leaf(2, 38, -.42, 40); leaf(1, 46, 3.5, 40); leaf(0, 14, .55, 44); leaf(0, 14, 2.6, 44);
  const petal = (a, r, w, l) => { x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, 5); x.bezierCurveTo(-w * 1.15, -l * .1, -w, -l * 1.02, -w * .16, -l * .93); x.quadraticCurveTo(0, -l * .86, w * .16, -l * .93); x.bezierCurveTo(w, -l * 1.02, w * 1.15, -l * .1, 0, 5); x.fillStyle = pale; x.fill(); x.strokeStyle = col; x.lineWidth = 1.7; x.stroke(); x.clip(); x.lineWidth = .9; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(i * 1.6, -r); x.quadraticCurveTo(i * w * .19, -l * .5, i * w * .2, -l * (.60 + .1 * hash(i + 9, l | 0))); x.stroke(); } x.restore(); };
  for (let i = 0; i < 5; i++) petal(i * 1.2566 + .5, 6, 25, 36); for (let i = 0; i < 5; i++) petal(i * 1.2566 + 1.1, 5, 17, 25); for (let i = 0; i < 3; i++) petal(i * 2.094 + .2, 3, 11, 15.5);
  x.fillStyle = pale; x.beginPath(); x.arc(0, 0, 6.6, 0, 7); x.fill(); x.strokeStyle = col; x.lineWidth = 1.5; x.beginPath(); for (let a = 0; a < 13; a += .2) x.lineTo(Math.cos(a) * (.6 + a * .5), Math.sin(a) * (.6 + a * .5)); x.stroke(); x.restore();
}
class Post {
  constructor(doc, st, info, W, H) {
    this.st = st; this.info = info; this.sp = info.stamp || { x: EW - 133, y: 142, r: 0 }; this.wp = info.wax || { x: 0, y: 0, r: 0 }; this.mx = clamp(this.sp.x - 135, 100, EW - 100); this.my = clamp(this.sp.y + 6, 100, EH - 100); this.h = SHEET; this.H = H; this.W = W; const fit = Math.min(W * .84 / PW, H * .86 / this.h); this.fit = fit; this.near = Math.min(W * .9 / PW, 1.5); this.long = fit < this.near * .62; const pp = doc.sheets, N = pp.length; this.L = pp.map(p => makeLetter(p, st, clamp((this.long ? this.near : fit) * 1.15, .5, N > 2 ? 1.4 : 2))); this.order = pp.map((_, i) => i); this.letter = this.L[N - 1]; this.build(doc);
    const each = pp.map(p => clamp(2.8 + p.rows * .2, 3.4, 9) + (this.long ? 1.5 : 0) - (N > 1 ? .4 : 0)), all = each.reduce((a, b) => a + b, 0), kk = Math.min(1, 21 / all), read = all * kk; this.seg = []; each.reduce((a, d) => { this.seg.push([a, a + d * kk]); return a + d * kk; }, .85); let t = .85 + read; const T = this.T = { read }; const at = (k, d) => { T[k] = t; t += d; };
    this.pic = PRINT; this.sprig = !!st.flower; if (PRINT || this.sprig) at('photo', PRINT ? this.sprig ? 3.6 : 3 : 2.6); at('f1', .7); at('f2', .95); at('env', .95); at('ins', 1.05); at('flap', .75); at('wax', .62); at('seal', 1.45); at('flip', 1.0); at('mark', 1.5); at('fly', 2.1); at('end', 3.6); T.total = t;
    this.sounds = [[.12, 'slide', .7], ...this.seg.slice(0, -1).map(q => [q[1] - .8, 'slide', .75]), ...(T.photo ? [[T.photo + .1, 'slide', PRINT ? .8 : .4]] : []), [T.f1, 'paper', .9], [T.f2, 'fold2', .9], [T.env, 'slide', .7], [T.ins + .12, 'slide', 1], [T.flap, 'paper', .6], [T.seal + .09, 'press', .9], [T.flip, 'slide', .6], [T.mark + .05, 'stamp', .9], [T.fly - .35, 'whoosh', 1]];
  }
  build() {
    const s = this.es = clamp(Math.min(this.W * .84 / EW, this.H * .62 / EH), .4, 1.6) * 1.1, air = this.st.paper === 'air', tint = air ? '#efeee2' : '#e9d9b6', dk = air ? '#d9d8cc' : '#d2bf98', liner = air ? '#2d4a7c' : '#5a1418', mk = (h, f) => { const c = mkc((EW + 20) * s, (h + 20) * s), x = c.getContext('2d'); x.scale(s, s); x.translate(10, 10); f(x); return c; };
    const tex = (x, path, col, sh) => { x.save(); path(x); x.clip(); sheetTexture(x, 0, 0, EW, EH, col); if (sh) { x.fillStyle = sh(x); x.fillRect(0, 0, EW, EH); } x.restore(); };
    const lin = (x, y0, y1, a, b) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const pattern = x => { x.strokeStyle = 'rgba(240,205,140,.34)'; x.lineWidth = 1.4; for (let r = 0; r < 15; r++)for (let q = -1; q < 23; q++) { const a = q * 46 + (r % 2) * 23, b = r * 42; x.beginPath(); x.moveTo(a, b - 15); x.quadraticCurveTo(a + 5, b - 4, a + 15, b); x.quadraticCurveTo(a + 5, b + 4, a, b + 15); x.quadraticCurveTo(a - 5, b + 4, a - 15, b); x.quadraticCurveTo(a - 5, b - 4, a, b - 15); x.stroke(); } };
    const tri = x => { x.beginPath(); x.moveTo(2, 0); x.lineTo(EW / 2 - 46, FLAP - 22); x.quadraticCurveTo(EW / 2, FLAP + 14, EW / 2 + 46, FLAP - 22); x.lineTo(EW - 2, 0); x.closePath(); };
    this.inner = mk(EH, x => { x.fillStyle = liner; x.beginPath(); x.roundRect(0, 0, EW, EH, 6); x.fill(); x.save(); x.clip(); pattern(x); x.restore(); x.fillStyle = lin(x, 0, 260, 'rgba(10,2,0,.25)', 'rgba(10,2,0,.6)'); x.fillRect(0, 0, EW, EH); });
    this.flapIn = mk(FLAP, x => { tex(x, tri, tint); x.save(); x.translate(EW / 2, 0); x.scale(.93, .93); x.translate(-EW / 2, 0); tri(x); x.clip(); x.fillStyle = liner; x.fillRect(0, 0, EW, EH); pattern(x); x.restore(); });
    this.flapOut = mk(FLAP, x => { tex(x, tri, tint, x => lin(x, 0, FLAP, 'rgba(60,26,0,.16)', 'rgba(255,235,190,.10)')); tri(x); x.strokeStyle = 'rgba(90,50,14,.35)'; x.lineWidth = 1.5; x.stroke(); });
    this.pocket = mk(EH, x => {
      const side = f => x => { x.beginPath(); x.moveTo(f(0), 5); x.quadraticCurveTo(f(0), 0, f(5), 3); x.lineTo(f(EW / 2 - 20), EH * .56); x.quadraticCurveTo(f(EW / 2), EH * .6, f(EW / 2 - 20), EH * .64); x.lineTo(f(0), EH); x.closePath(); };
      tex(x, side(a => a), dk, x => lin(x, 0, EH, 'rgba(255,240,200,.10)', 'rgba(60,26,0,.14)')); tex(x, side(a => EW - a), dk, x => lin(x, 0, EH, 'rgba(60,26,0,.05)', 'rgba(60,26,0,.22)'));
      const bot = x => { x.beginPath(); x.moveTo(3, EH); x.lineTo(EW / 2 - 40, EH * .50); x.quadraticCurveTo(EW / 2, EH * .45, EW / 2 + 40, EH * .50); x.lineTo(EW - 3, EH); x.closePath(); };
      x.save(); x.shadowColor = 'rgba(40,16,0,.5)'; x.shadowBlur = 12 * s; x.shadowOffsetY = -2; bot(x); x.fillStyle = dk; x.fill(); x.restore(); tex(x, bot, tint, x => lin(x, EH * .45, EH, 'rgba(255,240,205,.10)', 'rgba(60,26,0,.12)'));
    });
    const face = mk(EH, x => { x.beginPath(); x.roundRect(0, 0, EW, EH, 7); x.save(); x.clip(); sheetTexture(x, 0, 0, EW, EH, tint); if (air) stripes(x, 0, 0, EW, EH, 24); if (this.info.stamp !== false) this.stampArt(x); this.address(x, s); x.restore(); });
    this.face = face; this.mark = mk(EH, x => this.postmark(x)); this.bare = mk(EH, x => { x.beginPath(); x.roundRect(0, 0, EW, EH, 7); x.save(); x.clip(); sheetTexture(x, 0, 0, EW, EH, tint); x.restore(); });
    this.sparks = Array.from({ length: 26 }, (_, i) => [hash(i, 5), hash(i, 6), hash(i, 7), hash(i, 8)]);
  }
  address(x, s) {
    const ink = INKS[this.st.ink][0], air = this.st.paper === 'air', line = (txt, px, base, k, max) => { const S = layout(txt.slice(0, 40)).S.filter(q => !q.row && q.last), z = S[S.length - 1]; if (!z) return; k = Math.min(k, max / ((z.col + z.w) * U)); x.save(); x.translate(px, base - BASE * k); x.scale(k, k); x.translate(-ML, 0); for (const q of S) inkStrike(x, q, Math.max(1, Math.round(s * k * 2) / 2), ink, 0); x.restore(); };
    line(this.info.from || '', 62, 96, 1.05, 480); line(this.info.to || '', 316, 380, 1.45, 460);
    x.save(); x.fillStyle = 'rgba(60,40,24,.7)'; x.font = '30px ' + FELLI; x.fillText('To', 250, 384); x.strokeStyle = 'rgba(60,40,24,.4)'; x.lineWidth = 1.2; for (const y of [392, 452, 512]) { x.beginPath(); x.moveTo(300, y); x.lineTo(780, y); x.stroke(); } x.restore();
    if (air) { x.save(); x.fillStyle = '#2d4a7c'; x.globalAlpha = .9; x.fillRect(62, EH - 128, 190, 62); x.fillStyle = '#efeee2'; x.textAlign = 'center'; x.font = '27px ' + FELLSC; x.fillText('Par Avion', 157, EH - 98); x.font = '16px ' + FELLI; x.fillText('By Air Mail', 157, EH - 77); x.restore(); }
  }
  stampArt(x) {
    const w = 150, h = 184; x.save(); x.translate(this.sp.x, this.sp.y); x.rotate(this.sp.r); x.translate(-w / 2, -h / 2); x.save(); x.shadowColor = 'rgba(40,16,0,.45)'; x.shadowBlur = 7; x.shadowOffsetY = 2; x.fillStyle = '#efe6d0'; x.beginPath(); x.rect(0, 0, w, h); x.fill(); x.restore();
    x.fillStyle = '#e2d1ab'; for (let i = 0; i <= 10; i++) { for (const y of [0, h]) { x.beginPath(); x.arc(i * w / 10, y, 4.2, 0, 7); x.fill(); } } for (let i = 1; i < 12; i++) for (const a of [0, w]) { x.beginPath(); x.arc(a, i * h / 12, 4.2, 0, 7); x.fill(); }
    const kind = this.sp.k | 0, col = ['#7a2320', '#23405f', '#2f4d35'][kind]; x.fillStyle = col; x.fillRect(12, 12, w - 24, h - 24); x.fillStyle = '#efe0c0'; x.fillRect(19, 19, w - 38, h - 72); x.save(); x.beginPath(); x.rect(19, 19, w - 38, h - 72); x.clip(); x.strokeStyle = col; x.lineWidth = .9; for (let y = 22; y < 92; y += 3.6) { x.globalAlpha = .55; x.beginPath(); x.moveTo(19, y); x.lineTo(w - 19, y); x.stroke(); } x.globalAlpha = 1; 
    if (kind) (kind === 1 ? swallow : rose)(x, col, '#efe0c0'); else {
    x.fillStyle = '#efe0c0'; x.beginPath(); x.arc(97, 46, 13, 0, 7); x.fill();
    x.fillStyle = col; x.beginPath(); x.moveTo(19, 104); x.lineTo(46, 62); x.lineTo(60, 80); x.lineTo(80, 52); x.lineTo(131, 104); x.fill(); x.fillStyle = '#efe0c0'; x.beginPath(); x.moveTo(80, 52); x.lineTo(90, 66); x.lineTo(82, 63); x.lineTo(77, 70); x.lineTo(73, 62); x.fill(); x.beginPath(); x.moveTo(46, 62); x.lineTo(53, 72); x.lineTo(46, 70); x.lineTo(41, 72); x.fill(); x.strokeStyle = col; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(22 + (i * 17) % 30, 108 + i * 2.6); x.lineTo(128 - (i * 23) % 40, 108 + i * 2.6); x.stroke(); }
    } x.restore();
    x.fillStyle = '#efe0c0'; x.textAlign = 'center'; x.font = '22px ' + FELLSC; x.fillText('Postage', w / 2, h - 32); x.font = '15px ' + FELL; x.fillText('5 cents', w / 2, h - 17); x.restore();
  }
  postmark(x) {
    const d = new Date(this.info.date || Date.now()), m = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getMonth()], cx = this.mx, cy = this.my; x.save(); x.translate(cx, cy); x.rotate(-.13); x.globalAlpha = .8; x.strokeStyle = x.fillStyle = '#1f1a1c'; x.lineWidth = 3.4; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke(); x.lineWidth = 1.8; x.beginPath(); x.arc(0, 0, 54, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = '21px ' + FELLSC;
    const ring = (t, a0, st, r, f) => [...t].forEach((c, i) => { x.save(); x.rotate(a0 + (i - (t.length - 1) / 2) * st); x.translate(0, r); if (f) x.rotate(Math.PI); x.fillText(c, 0, f ? 0 : 0); x.restore(); }); ring('NEW YORK, N.Y.', 0, .235, -62); [...'ELLSWORTH'].forEach((c, i) => { x.save(); x.rotate(-(i - 4) * .22); x.fillText(c, 0, 76); x.restore(); });
    x.font = '25px ' + FELL; x.fillText(m + ' ' + d.getDate(), 0, -6); x.fillText(d.getFullYear(), 0, 22); x.lineWidth = 3; for (let i = 0; i < 6; i++) { x.beginPath(); for (let a = 0; a <= 200; a += 5) x.lineTo(92 + a, -50 + i * 20 + Math.sin(a / 200 * Math.PI * 4) * 6); x.stroke(); }
    x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; for (let i = 0; i < 420; i++) { x.globalAlpha = .7 * hash(i, 12); x.beginPath(); x.arc(-95 + hash(i, 9) * 400, -95 + hash(i, 10) * 190, .6 + 1.7 * hash(i, 11), 0, 7); x.fill(); } x.restore();
  }
  draw(c, W, H, t) {
    const T = this.T, P = (k, d) => clamp((t - T[k]) / d), h = this.h, shake = Math.exp(-Math.max(0, t - T.seal - .1) / .05) * (t > T.seal + .1) + .7 * Math.exp(-Math.max(0, t - T.mark - .06) / .05) * (t > T.mark + .06), fly = P('fly', 2.05);
    desk(c, W, H, 1.02 + .03 * clamp(t / T.total)); const es = Math.min(W * .84 / EW, H * .62 / EH), k1 = ease((t - T.f1 + .2) / .9), put = (img, x, y, w, hh) => c.drawImage(img, x - 10, y - 10, w + 20, hh + 20), base = () => { c.setTransform(1, 0, 0, 1, W / 2 + shake * 4 * (Math.random() - .5), H / 2 + shake * 7 + (this.dy || 0)); };
    if (t < T.f1) { // reading
      const N = this.L.length; let k = this.seg.findIndex(q => t < q[1]); if (k < 0) k = N - 1; const [ta0, tb] = this.seg[k], inn = easeOut(t / .85), rd = clamp((t - ta0 - .15) / (tb - ta0 - .35 - (k < N - 1 ? .7 : 0))), z = this.long ? mixn(this.fit, mixn(this.near, this.fit, ease((rd - .55) / .4)), k ? ease((t - ta0) / .6) : 1) : this.fit * (1 + .045 * ease((t - 1) / (T.read - 1.2))), scr = this.long ? mixn((h * this.near - H * .92) / 2, 0, ease((rd - .05) / .85)) * (z > this.fit * 1.02 ? 1 : 0) : 0, y = mixn(-H * 1.1, 0, inn) + Math.max(0, scr * (z - this.fit) / Math.max(.001, this.near - this.fit)); base(); c.translate(0, y); c.rotate(mixn(.12, -.018, inn)); c.scale(z, z); const sl = k < N - 1 ? ease((t - tb + .8) / .8) : 0, tidy = 1 - ease((t - T.f1 + .9) / .7), lie = (i, x, r, a) => { c.save(); c.translate(x + (i ? (hash(i, 72) - .5) * 26 * tidy : 0), i ? (hash(i, 73) - .5) * 20 * tidy : 0); c.rotate(r + (i ? (hash(i, 71) - .5) * .03 * tidy : 0)); shadowed(c, a, (40 + 60 * (1 - inn)) * z, (14 + 50 * (1 - inn)) * z, () => c.drawImage(this.L[this.order[i]], -PW / 2, -h / 2, PW, h)); c.restore(); };
      const top = () => lie(k, Math.sin(sl * Math.PI) * PW * 1.12, Math.sin(sl * Math.PI) * .07, .65); for (let i = 0; i < k; i++) lie(i, 0, 0, .3); if (sl >= .5) top(); for (let i = N - 1; i > k; i--) lie(i, 0, 0, .3); if (sl < .5) top(); // a sheet that has been read goes to the back of the pile
      if (t > T.photo) this.photo(c, W, H, t, z); lampLight(c, W, H); return this.fade(c, W, H, t);
    }
    const ph = h / 3, sL = Math.min(es * .95, 480 * es / ph) , a1 = ease(P('f1', .7)), a2 = ease(P('f2', .7)), env = easeOut(P('env', .85)), ins = ease(P('ins', .95)), fl = ease(P('flap', .6)), flip = ease(P('flip', .75)), D = 330 * es;
    const pan = -D * ins * 1 + 0, envY = mixn(H * .9 + EH * es, D, env) + pan, lz = mixn(this.fit * 1.045, sL * .985, k1), ly = mixn(0, -D * .95, env) + ins * (D * 1.95 + 24 * es) + pan;
    const folded = () => { // the letter, folding in thirds
      base(); c.translate(0, ly); c.rotate(-.018 * (1 - k1)); c.scale(lz, lz); const L = this.letter, q = L.height / h, lift = Math.max(Math.sin(a1 * Math.PI), Math.sin(a2 * Math.PI)); const panel = (sy, dir, a) => { // dir 1 = lower third, -1 = upper third
        const cs = Math.cos(a * Math.PI), e = dir * ph / 2; c.save(); c.translate(0, e); const bow = 1 + .07 * Math.sin(a * Math.PI); c.scale(bow, 1); if (cs >= 0) c.drawImage(L, 0, sy * q, L.width, ph * q, -PW / 2, dir > 0 ? 0 : -ph * cs, PW, ph * cs); else { c.save(); c.beginPath(); c.rect(-PW / 2, dir > 0 ? ph * cs : 0, PW, -ph * cs); c.clip(); sheetTexture(c, -PW / 2, dir > 0 ? -ph : 0, PW, ph, PAPERS[this.st.paper].tint); c.restore(); } c.fillStyle = `rgba(30,12,0,${.34 * Math.sin(a * Math.PI) + (cs < 0 ? .05 : 0)})`; c.fillRect(-PW / 2, Math.min(0, dir * ph * cs), PW, Math.abs(ph * cs)); c.restore(); };
      shadowed(c, .6, (36 + 30 * lift) * lz, (12 + 12 * lift) * lz, () => { c.fillStyle = '#d9c9a2'; const b = a1 < .5 ? ph * Math.cos(a1 * Math.PI) : 0, u = a2 < .5 ? ph * Math.cos(a2 * Math.PI) : 0; if (this.L.length > 1) c.fillRect(-PW / 2 + 7, -ph / 2 - u + 7, PW, ph + b + u); c.fillRect(-PW / 2, -ph / 2 - u, PW, ph + b + u); });
      c.drawImage(L, 0, ph * q, L.width, ph * q, -PW / 2, -ph / 2, PW, ph); if (a2 < .5) panel(0, -1, a2); if (T.photo && a1 < .98) this.photo(c, W, H, t, lz); panel(ph * 2, 1, a1); if (a2 >= .5) panel(0, -1, a2);
      c.strokeStyle = 'rgba(80,40,8,.22)'; c.lineWidth = 1.5; if (a1 > .9) { c.beginPath(); c.moveTo(-PW / 2, ph / 2); c.lineTo(PW / 2, ph / 2); c.stroke(); }
    };
    const EP = f => { base(); c.translate(0, envY); if (fly > 0) { const u = easeIn(fly), lift = ease(fly * 2.2); c.translate(W * (.10 * Math.sin(fly * 3.1) + .42 * u), -H * 1.25 * u - 30 * lift); c.rotate(-.05 * lift + .42 * u); c.scale(1 + .10 * lift - .55 * u, 1 + .10 * lift - .55 * u); } c.scale(es, es); f(); };
    const cx = Math.cos(flip * Math.PI);
    if (t < T.flip + .38) {
      if (env > 0) { EP(() => { c.scale(Math.abs(cx) || .01, 1); shadowed(c, .6, 46 * es, 16 * es, () => put(this.inner, -EW / 2, -EH / 2, EW, EH)); if (fl < .5) { c.save(); c.translate(0, -EH / 2); c.scale(1, -Math.cos(fl * Math.PI)); shadowed(c, .5, 30 * es, 10 * es, () => put(this.flapIn, -EW / 2, 0, EW, FLAP)); c.restore(); } }); }
      if (t < T.flap + .3) folded();
      if (env > 0) EP(() => { c.scale(Math.abs(cx) || .01, 1); c.save(); c.shadowColor = 'rgba(30,10,0,.55)'; c.shadowBlur = 16 * es; put(this.pocket, -EW / 2, -EH / 2, EW, EH); c.restore(); if (fl >= .5) { c.save(); c.translate(0, -EH / 2); c.scale(1, -Math.cos(fl * Math.PI)); c.shadowColor = 'rgba(40,14,0,.6)'; c.shadowBlur = 16 * es; c.shadowOffsetY = 5 * es; put(this.flapOut, -EW / 2, 0, EW, FLAP); if (this.broken) this.half(c, this.broken, 0, 0); c.restore(); }
        if (this.broken) this.half(c, this.broken, -EH / 2, 1);
        const w = P('wax', .55), sd = t - T.seal; if (w > 0) { c.save(); c.translate(0, -EH / 2 + FLAP - 22); if (sd < .1) { const g = easeOut(w), r = 74 * g; c.shadowColor = 'rgba(30,0,0,.6)'; c.shadowBlur = 10 * es; c.shadowOffsetY = 4 * es; waxPool(c, r, t); }
          if (sd >= -.12) { const d = clamp((sd + .12) / .22), z = 1 + 1.5 * (1 - easeIn(d)); c.globalAlpha = clamp(d * 1.6); c.shadowColor = 'rgba(20,0,0,.65)'; c.shadowBlur = (12 + 40 * (z - 1)) * es; c.shadowOffsetY = (5 + 60 * (z - 1)) * es; c.save(); c.translate(this.wp.x, this.wp.y); c.rotate(this.wp.r); c.drawImage(IMG.seal, -104 * z, -104 * z, 208 * z, 208 * z); c.restore(); c.shadowColor = 'transparent'; if (sd > .1) { const f = Math.exp(-(sd - .1) / .3); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 10, 0, 0, 240); g.addColorStop(0, `rgba(255,150,70,${.5 * f})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(-240, -240, 480, 480); } } c.restore(); } });
    } else {
      const md = t - T.mark; if (fly > 0) { c.setTransform(1, 0, 0, 1, W / 2, H / 2); c.globalCompositeOperation = 'lighter'; for (const [a, b, d, e] of this.sparks) { const born = a * .85, l = fly - born; if (l < 0) continue; const u = easeIn(born), x = W * (.10 * Math.sin(born * 3.1) + .42 * u) + (b - .5) * EW * es * .8, y = -H * 1.25 * u + (d - .5) * EH * es * .7 + l * H * .10; c.globalAlpha = clamp(1 - l * 1.5) * .9 * e; c.fillStyle = '#ffcf86'; c.beginPath(); c.arc(x, y, (1 + 3.4 * d) * W / 1080, 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      EP(() => { c.scale(Math.abs(cx) || .01, 1); const lift = ease(fly * 2.2); shadowed(c, .6 - .3 * lift, (46 + 90 * lift) * es, (16 + 120 * lift) * es, () => put(this.face, -EW / 2, -EH / 2, EW, EH)); if (md > 0 || this.posted) { const d = this.posted ? 1 : clamp(md / .09), z = 1 + .5 * (1 - d); c.globalAlpha = d; c.save(); c.translate(this.mx - EW / 2, this.my - EH / 2); c.scale(z, z); c.translate(EW / 2 - this.mx, EH / 2 - this.my); put(this.mark, -EW / 2, -EH / 2, EW, EH); c.restore(); c.globalAlpha = 1; } });
    }
    if (this.crumb) { base(); c.scale(es, es); const u = this.crumb * .62; c.fillStyle = '#8e1212'; for (const [a, b, d, e] of this.sparks) { const v = 120 + 420 * b, q = a * 6.283; c.globalAlpha = clamp(2.2 - this.crumb * 2.2); c.beginPath(); c.ellipse(this.wp.x + 40 * Math.cos(q) + v * Math.cos(q) * u, -EH / 2 + FLAP - 22 + this.wp.y + v * Math.sin(q) * u * .7 + 700 * u * u, 2 + 5 * d, 1.5 + 3 * e, q + 9 * u, 0, 7); c.fill(); } c.globalAlpha = 1; }
    lampLight(c, W, H, 1 - .4 * fly);
    if (t > T.end - .45) { const a = ease((t - T.end + .45) / .8); c.fillStyle = `rgba(10,5,3,${.72 * a})`; c.fillRect(0, 0, W, H); const q = Math.min(W, H) / 1080; c.globalAlpha = ease((t - T.end + .1) / .7); c.textAlign = 'center'; c.fillStyle = '#ecd9b0'; c.font = `${84 * q}px ` + SCRIPT; c.fillText(this.info.card || 'With all my love', W / 2, H / 2 - 4 * q); c.font = `${28 * q}px ` + FELLSC; c.globalAlpha *= .75; c.fillText('Sent by post', W / 2, H / 2 + 54 * q); c.globalAlpha = 1; }
    this.fade(c, W, H, t);
  }
  photo(c, W, H, t, z) { // laid large on the open letter, then small enough to be folded in; drawn in the letter's own units
    const T = this.T, p = this.pic, fold = ease((t - T.f1 + .75) / .75); if (p) { const k = easeOut((t - T.photo) / .7), big = clamp(Math.min(W * .8 / (p.pw * z), H * .56 / (p.ph * z)), 1, 2.6), s = mixn(big, 1, fold); c.save(); c.translate(mixn(W * 1.1 / z, 0, k), mixn(H * .16 / z, 0, k)); c.rotate(mixn(.5, .035, k)); c.scale(s, s); shadowed(c, .6, 24 * s * z, 10 * s * z, () => c.drawImage(p, -p.pw / 2, -p.ph / 2, p.pw, p.ph)); c.restore(); }
    if (this.sprig) { const k = easeOut((t - T.photo - (p ? .75 : 0)) / .75), X = p ? Math.min(W * .24 / z, 300) : 70, Y = p ? Math.min(H * .17 / z, 330) : 300, s = mixn(p ? 470 : 560, 330, fold); if (k > 0) drawFlower(c, mixn(W * .9 / z, mixn(X, p ? 90 : 0, fold), k), mixn(Y + 160, mixn(Y, 10, fold), k), s, mixn(1.3, .42, k), z); }
  }
  half(c, k, y0, low) { // the seal broken in two: one half stays on the pocket, one on the flap
    c.save(); c.translate(this.wp.x, y0 + FLAP - 22 + this.wp.y); c.rotate(this.wp.r + (low ? .05 : -.03) * k); c.translate(0, (low ? 7 : -3) * k); c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(-110 + i * 220 / 14, 6 + (hash(i, 61) - .5) * 26); c.lineTo(110, low ? 110 : -110); c.lineTo(-110, low ? 110 : -110); c.clip(); c.shadowColor = 'transparent'; c.drawImage(IMG.seal, -104, -104, 208, 208); c.restore();
  }
  back(c, es, wax) { // the closed envelope from behind, for the hand that seals it
    const put = (img, y, h) => c.drawImage(img, -EW / 2 - 10, y - 10, EW + 20, h + 20); shadowed(c, .6, 46 * es, 16 * es, () => put(this.inner, -EH / 2, EH)); put(this.pocket, -EH / 2, EH); c.save(); c.shadowColor = 'rgba(40,14,0,.6)'; c.shadowBlur = 16 * es; c.shadowOffsetY = 5 * es; put(this.flapOut, -EH / 2, FLAP);
    c.translate(0, -EH / 2 + FLAP - 22); c.shadowColor = 'rgba(30,0,0,.6)'; c.shadowBlur = 10 * es; c.shadowOffsetY = 4 * es; if (wax) { c.translate(wax.x, wax.y); c.rotate(wax.r); c.drawImage(IMG.seal, -104, -104, 208, 208); } else waxPool(c, 78, 0); c.restore();
  }
  fade(c, W, H, t) { const f = Math.max(1 - t / .35, (t - this.T.total + .7) / .6); if (f > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(8,4,2,${clamp(f)})`; c.fillRect(0, 0, W, H); } }
}
// lens: grain, vignette, and the optional 1920s film stock
function lens(c, W, H, t, old) {
  c.setTransform(1, 0, 0, 1, 0, 0); if (old) { c.globalCompositeOperation = 'color'; c.globalAlpha = .82; c.fillStyle = '#a98352'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = old ? .30 : .10; const g = grain(), p = c.createPattern(g, 'repeat'), z = W / 900; c.save(); c.scale(z, z); c.translate(-Math.random() * 256, -Math.random() * 256); c.fillStyle = p; c.fillRect(0, 0, W / z + 256, H / z + 256); c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .38, W / 2, H / 2, Math.hypot(W, H) * .56); v.addColorStop(0, 'rgba(8,3,1,0)'); v.addColorStop(1, `rgba(8,3,1,${old ? .8 : .55})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
  if (old) { c.fillStyle = `rgba(10,5,0,${Math.random() * .10})`; c.fillRect(0, 0, W, H); const f = t * 6 | 0; for (let i = 0; i < 3; i++) if (hash(f, i, 21) > .55) { c.fillStyle = `rgba(255,240,210,${.10 + .14 * hash(f, i, 22)})`; c.fillRect(hash(f >> 1, i, 23) * W + Math.random() * 2, 0, W / 900, H); } for (let i = 0; i < 4; i++) if (Math.random() > .7) { c.fillStyle = 'rgba(12,6,2,.65)'; c.beginPath(); c.ellipse(Math.random() * W, Math.random() * H, W / 500 * (1 + Math.random() * 2), W / 700, Math.random() * 3, 0, 7); c.fill(); } }
}
