// Ellsworth: writing, sound, the finished letter, the envelope and the film.
const $ = id => document.getElementById(id), body = document.body, KEY = 'ellsworth-v2';
const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, old1 = read('ellsworth-v1');
let st = { text: old1.sample ? '' : old1.text || '', to: old1.to && !old1.sample ? old1.to : '', from: old1.from && !old1.sample ? old1.from : '', shape: '9:16', paper: 'ivory', flower: false, art: false, ...read(KEY), ink: 'black', vol: .95, card: 'With all my love' }, stage, dl = null, busy = false, dirtyT = 0;
if (!Object.hasOwn(PAPERS, st.paper)) st.paper = 'ivory';
const persist = () => { if (GOT) return; clearTimeout(dirtyT); dirtyT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(GOT ? own.st : st)); /* a letter that has come never overwrites the reader's own */ } catch { } }, 250); };
const say = (t, ms = 3600) => { $('note').textContent = GOT ? tr(t) : t; $('note').classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => $('note').classList.remove('on'), ms); };
const wait = ms => new Promise(r => setTimeout(r, ms)), view = () => body.dataset.view;

/* ---------- sound ---------- */
let AC = null, bus; const BUF = {};
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
async function audio() {
  if (AC) { if (AC.state !== 'running') AC.resume().catch(() => { }); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } /* an iPhone switched to silent still lets the keys be heard */ AC = new C(); AC.resume().catch(() => { });
  bus = AC.createDynamicsCompressor(); bus.threshold.value = -4; bus.ratio.value = 3; bus.attack.value = .006; bus.connect(AC.destination); await decodeAll(AC);
}
let decoding; const decodeAll = ctx => decoding ||= Promise.all(Object.entries(ASSETS.snd).map(async ([k, v]) => { BUF[k] = await new Promise((a, b) => ctx.decodeAudioData(bytes(v), a, b)); }));
function sound(ctx, out, name, t, g = 1, rate = 1, pan = 0) { const b = BUF[name]; if (!b) return; const s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; a.gain.value = g; let n = a; if (ctx.createStereoPanner) { n = ctx.createStereoPanner(); n.pan.value = pan; a.connect(n); } s.connect(a); n.connect(out); s.start(Math.max(0, t)); }
const rnd = (a, b) => a + Math.random() * (b - a); let lastKey = 0;
function voice(s) { if (s.k === 'nl') return ['ret', .7, rnd(.97, 1.04)]; if (s.k === 'sp') return ['space', .62, rnd(.95, 1.05)]; let k; do k = Math.random() * 10 | 0; while (k === lastKey); lastKey = k; return ['key' + k, rnd(.86, 1.08), rnd(.965, 1.03)]; }
const live = (n, g = 1, r = 1, p = 0, d = 0) => { if (AC && AC.state === 'running') sound(AC, bus, n, AC.currentTime + d, g * st.vol, r, p); };

/* ---------- writing ---------- */
const cv = $('scene'), cx = cv.getContext('2d'); const ta = $('type'); let F = [], doc = layout(''), hush = 0, rubbed = -9e9, soon = 0; const pg = () => doc.pages[doc.pages.length - 1]; // the sheet in the machine
function pageUp(full) { doc = layout(st.text); stage.out = null; stage.setDoc(pg()); if (full) stage.reset(); stage.sync(); body.classList.toggle('empty', !st.text.trim()); }
const quiet = () => { body.classList.add('writing'); clearTimeout(hush); hush = setTimeout(() => body.classList.remove('writing'), 2600); };
function typed(v, soft) {
  audio(); clearTimeout(soon); const was = doc, nf = flat(v); if (nf.length === F.length && nf.every((c, i) => c === F[i])) { st.text = v; persist(); return; } // Hangul input reports a finished syllable twice
  if (!soft) quiet(); const next = layout(v), moved = next.pages.length - was.pages.length; if (next.pages.length > MAXP && moved > 0) { jam = []; ta.value = st.text; live('bell', .8); say('This letter is full. Press Done to send it.', 5000); return; } let p = 0; while (p < F.length && p < nf.length && F[p] === nf[p]) p++; let q = 0; while (q < F.length - p && q < nf.length - p && F[F.length - 1 - q] === nf[nf.length - 1 - q]) q++;
  const added = nf.length - p - q; F = nf; st.text = v; persist(); doc = next; const P = pg(), n = P.S.length; if (moved) { if (moved > 0) { stage.setDoc(doc.pages[was.pages.length - 1]); stage.sync(); } stage.swap(P); live('pull', .55); live('feed', .75, 1, 0, .36); } else stage.setDoc(P); body.classList.toggle('empty', !v.trim());
  const fresh = P.S.map((s, i) => [s, i]).filter(([s]) => s.src >= p && s.src < p + added && (s.k !== 'nl' || s.hard)), wrapped = doc.rows > was.rows && !fresh.some(([s]) => s.k === 'nl');
  if (moved) { stage.sync(); for (const [s] of fresh) stage.press(s.key, s.shift); if (fresh.length) { const [a, b, c] = voice(fresh[fresh.length - 1][0]); live(a, b, c); } else if (rubbing()) stage.press('←'); stage.place(n, .5); stage.lv = -9; }
  else if (added > 0 && added < 9) {
    stage.sync(); fresh.forEach(([s, i], j) => { if (j === fresh.length - 1) stage.strike(i + 1); else stage.press(s.key, s.shift); });
    const s = fresh.length && fresh[fresh.length - 1][0]; if (s) { const [n, g, r] = voice(s); live(n, g, r, (s.col / COLS - .5) * .3); if (wrapped) live('ret', .6); if (s.col < COLS - 6 && s.col + (s.w || 0) >= COLS - 6 && s.k !== 'nl') live('bell', .6); }
    stage.place(n, fresh.some(([s]) => s.k === 'nl') || wrapped ? .5 : .05);
  } else { stage.sync(); stage.place(n, added ? .5 : .16); if (added) live('ret', .8); else if (rubbing()) { stage.press('←'); live('back', .75, rnd(.96, 1.05)); } }
}
const rubbing = () => performance.now() - rubbed < 500; // only a hand on Backspace moves that key
const toEnd = () => { const n = ta.value.length; if (ta.selectionStart !== n) ta.setSelectionRange(n, n); };
const sit = () => { if (view() !== 'write') return; ta.focus({ preventScroll: true }); toEnd(); };
ta.addEventListener('input', e => { jam = []; const k = e.inputType || ''; if (k === 'deleteCompositionText') { clearTimeout(soon); soon = setTimeout(() => typed(ta.value), 60); return; } if (/^delete(Content|Word|SoftLine|HardLine|By)/.test(k)) rubbed = performance.now(); typed(ta.value); });
ta.addEventListener('focus', () => { body.classList.add('seated'); toEnd(); if (stage && !st.text && stage.off < 1) { stage.place(0, .7); live('ret', .55); } });
ta.addEventListener('blur', () => body.classList.remove('seated'));
ta.addEventListener('keydown', e => { audio(); if (/^(Arrow|Home|End|Page)/.test(e.key)) e.preventDefault(); if (e.key === 'Shift') stage.press('⇧'); if (e.key === 'Backspace' || e.code === 'Backspace') { rubbed = performance.now(); if (!ta.value) live('back', .5); } });
ta.addEventListener('keyup', e => { if (e.key.length === 1 || e.key === 'Process') live('up' + (Math.random() * 3 | 0), .26, rnd(.94, 1.05)); });
// the keys on the picture work too: with the mouse, or with a finger on a phone
let jam = [], again = 0; const fingers = new Set(), touch = matchMedia('(pointer:coarse)').matches;
const handWord = () => { $('hand').textContent = st.hangul ? 'ABC' : '가나다'; $('hand').lang = st.hangul ? 'en' : 'ko'; $('hand').setAttribute('aria-label', st.hangul ? 'Switch the keys to English' : 'Switch the keys to Hangul'); stage.hangul = st.hangul; };
function tapKey(k) {
  let v = ta.value; if (k === '⇧') { stage.held = !stage.held; live('up0', .5); return; } const up = stage.held; navigator.vibrate?.(8);
  if (k === 'lever') { k = '↵'; stage.pulled = true; } if (k === '←') { rubbed = performance.now(); if (!v) { stage.press(k); live('back', .5); return; } if (jam.length) { const old = assemble(jam); jam.pop(); v = v.slice(0, v.length - old.length) + assemble(jam); } else v = chars(v).slice(0, -1).join(''); }
  else if (st.hangul && JAMO[k]) { const old = assemble(jam); jam.push(up && JSHIFT[k] || JAMO[k]); v = v.slice(0, v.length - old.length) + assemble(jam); }
  else { jam = []; v += k === '↵' ? '\n' : k === ' ' ? ' ' : up ? UPPER[k] || k : k.toLowerCase(); }
  if (v.length > ta.maxLength) return; if (up) stage.held = false; ta.value = v; typed(v, !touch); body.classList.add('tapped');
}
const keyUnder = e => { const r = cv.getBoundingClientRect(), q = cv.width / r.width; return stage.keyAt((e.clientX - r.left) * q, (e.clientY - r.top) * q, fw, fh); };
cv.addEventListener('pointerdown', e => { if (turning || e.button) return; audio(); const k = keyUnder(e); if (!k) return; fingers.add(e.pointerId); stage.down = k === '⇧' || k === 'lever' ? null : k; tapKey(k); clearInterval(again); if (k === '←') again = setTimeout(() => { again = setInterval(() => tapKey('←'), 85); }, 450); });
const letGo = e => { if (fingers.delete(e.pointerId)) { clearTimeout(again); clearInterval(again); const k = stage.down; stage.down = null; if (k) { stage.press(k); live('up' + (Math.random() * 3 | 0), .26, rnd(.94, 1.05)); } return true; } };
cv.addEventListener('pointerup', e => { if (letGo(e)) { if (!touch) sit(); return; } if (!e.button) { audio(); sit(); } }); addEventListener('pointercancel', letGo); cv.addEventListener('mousedown', e => { if (keyUnder(e)) e.preventDefault(); }); cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') cv.style.cursor = keyUnder(e) ? 'pointer' : ''; });
addEventListener('pointermove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) { clearTimeout(hush); body.classList.remove('writing'); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !busy) { if (GOT) { readLarge(false); return; } if (body.classList.contains('choosing')) { tray(false); return; } if (view() === 'letter') go('write'); else if (view() === 'envelope' && side === 'back') turnOver('front'); else if (view() !== 'write') go('letter'); return; } if (view() !== 'write' || e.metaKey || e.ctrlKey || e.altKey || document.activeElement === ta || e.target.tagName === 'BUTTON' || body.classList.contains('choosing')) return; if (e.key.length === 1 || /Process|Enter|Backspace|Unidentified/.test(e.key)) sit(); });

/* ---------- live picture ---------- */
let seen = [0, 0], fw = 0, fh = 0, last = 0, pullA = null; const calm = matchMedia('(prefers-reduced-motion: reduce)');
function fit() { const vv = matchMedia('(pointer:coarse)').matches ? window.visualViewport : null, h = Math.round(vv ? vv.height : innerHeight), w = innerWidth, d = Math.min(devicePixelRatio || 1, 2, 2600 / w); document.documentElement.style.setProperty('--vh', h + 'px'); document.documentElement.style.setProperty('--vt', (vv ? vv.offsetTop : 0) + 'px'); fw = Math.round(w * d); fh = Math.round(h * d); if (stage) { stage.follow = 0; stage.kbd = !!vv && vv.height < innerHeight * .75; } if (cv.width !== fw || cv.height !== fh) { cv.width = fw; cv.height = fh; } }
function loop(ms) {
  requestAnimationFrame(loop); if (innerWidth !== seen[0] || innerHeight !== seen[1]) resized(); if (busy || view() !== 'write') return; const t = ms / 1000, act = pullA || stage.moving() || stage.tw || stage.rt || stage.fresh.length || (stage.bar && t - stage.bar.t < .2); if (!act && ms - last < (calm.matches ? 400 : 40)) return; last = ms;
  if (pullA) { pullA.t0 ??= t; const k = clamp((t - pullA.t0) / pullA.d); stage.pull = pullA.up ? easeIn(k) : 1 - easeOut(k); if (k >= 1) { const f = pullA.done; pullA = null; f?.(); } }
  stage.ghost += ((st.text ? 0 : 1) - stage.ghost) * .12; stage.hint = body.classList.contains('seated') ? 'Start typing' : touch ? 'Tap the keys to start' : 'Click here to start';
  stage.update(t); stage.draw(cx, fw, fh); lens(cx, fw, fh, t, false);
}
const lift = up => new Promise(done => { pullA = { up, d: up ? .85 : .9, done }; setTimeout(done, 1200); });

/* ---------- from one scene to the next ---------- */
let turning = false;
async function go(to) {
  if (turning || busy) return; turning = true; const from = view(); try {
    if (from === 'write') { ta.blur(); body.classList.add('writing'); live('pull', .9); await lift(true); }
    body.classList.add('dim'); await wait(360); body.dataset.view = to; body.classList.remove('writing'); $('play').pause();
    if (to === 'letter') drawLetter(); if (to === 'envelope') { live('slide', .8); drawFace(from === 'film'); } if (to === 'write') { stage.pull = 1; pageUp(); }
    body.classList.remove('dim'); if (from === 'write' && to === 'letter') live('slide', .5); if (to === 'write') { live('feed', .8); await lift(false); stage.pull = 0; sit(); }
    if (to === 'envelope' && matchMedia('(pointer:fine)').matches) $(st.to ? 'from' : 'to').focus();
  } finally { turning = false; }
}
function drawLetter(stay) { // the finished letter on the desk; a long one scrolls instead of shrinking. A photograph lies beside it, or below it on a phone
  const room = GOT ? 196 : 150, h = SHEET, pp = doc.sheets, n = pp.length, c = $('sheet'), W = $('letter').clientWidth || innerWidth, H = innerHeight, row = (W - 48) / n - 34, foot = $('letter').querySelector('.words').offsetHeight - 30, snug = GOT && PRINT && n === 1 && W < 640, pq = snug ? Math.min(W * .72 / PRINT.pw, 230 / PRINT.ph) : 0, s = snug ? clamp((H - foot - 20 - PRINT.ph * pq + 40) / h, W * .84 / PW * .7, W * .84 / PW) : n > 1 && n < 4 && row / PW > .4 ? Math.min(row / PW, (H - room) / h) : Math.max(Math.min(W * .84 / PW, (H - room) / h), Math.min(.47, W * .88 / PW)), cols = clamp(Math.floor((W - 48) / (PW * s + 34)), 1, n), tall = Math.ceil(n / cols), hh = tall * h * s + (tall - 1) * 34, y0 = snug ? 20 : 44 + Math.max(0, H - room - hh) / 2, p = PRINT, L = lay(n, cols, s, 34, W, y0), side = L.side, beside = tall === 1 && side > 250, q = snug ? pq : p ? (beside ? Math.min(side * .86, 380) : Math.min(W * .72, 340)) / p.pw * Math.min(1, p.pw / p.ph + .15) : 0;
  const CH = Math.max(H, Math.round(hh + 190), p && !beside && !L.hole ? Math.round(y0 + hh + p.ph * q + foot - (snug ? 40 : 10)) : 0), d = Math.min(2, devicePixelRatio || 1, 5000 / CH); c.width = W * d; c.height = CH * d; c.style.width = W + 'px'; c.style.height = CH + 'px'; if (!stay) $('letter').scrollTop = 0;
  drawDesk(c.getContext('2d'), c.width, c.height, pp.map(p => makeLetter(p, st, clamp(s * d * 1.2, .5, n > 2 ? 1.5 : 2))), L.at.map(o => ({ x: o.x * d, y: o.y * d, r: o.r })), s * d, x => { if (!p) return; if (L.hole) drawPrint(x, L.hole.x * d, L.hole.y * d, q * d, .05); else if (beside) drawPrint(x, (W - side / 2 - 8) * d, Math.min(y0 + h * s * .62, H * .56) * d, q * d, .06); else drawPrint(x, W * .55 * d, (y0 + hh + p.ph * q / 2 - (snug ? 40 : 26)) * d, q * d, .045); });
  $('sheet').setAttribute('aria-label', 'Your letter lying on the desk, ' + (n > 1 ? n + ' sheets' : 'one sheet'));
}
function picture() {
  const pp = doc.sheets, n = pp.length, cols = n > 1 ? 2 : 1, W = n > 1 ? 2200 : 1600, s = W * (n > 1 ? .435 : .84) / PW, gap = 60, tall = Math.ceil(n / cols), y0 = 130, L = lay(n, cols, s, gap, W, y0), p = PRINT, q = p ? 760 / p.pw * Math.min(1, p.pw / p.ph + .15) : 0, c = mkc(W, Math.round(L.h + 2 * y0 + (p && !L.hole ? p.ph * q - 40 : 0))); drawDesk(c.getContext('2d'), c.width, c.height, pp.map(o => makeLetter(o, st, clamp(s * 1.3, .5, 2))), L.at, s, x => { if (!p) return; if (L.hole) drawPrint(x, L.hole.x, L.hole.y, q, .05); else drawPrint(x, W * .58, y0 + L.h + p.ph * q / 2 - 60, q, .045); }); return c;
}
let side = 'front', sealed = false, FG = null, home = {}, homes = []; const STAMPS = ['stamp', 'stamp1', 'stamp2'];
function drawFace(keep) { // the envelope waits for two names, a stamp and a seal
  const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1), c = $('face'), k = Math.min(W * .88 / EW, (H - 250) / EH, 1.3, W > H * 1.15 ? (W - 80) / 1440 : 9), cy = Math.max(EH * k / 2 + 66, (H - 150) / 2 + 10); if (!keep) { side = 'front'; sealed = false; } c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px';
  FG = { W, H, d, k, cy, x0: W / 2 - EW * k / 2, y0: cy - EH * k / 2, p: new Post(doc, st, { to: '', from: '', stamp: false }, EW * k * d / .84, EH * k * d / .62) }; const beside = FG.x0 > 230 * k + 30; home = beside ? { x: W - FG.x0 / 2, y: cy - EH * k * .16 } : { x: W / 2, y: Math.min(FG.y0 + EH * k + 118 * k + 16, H - 170) }; homes = STAMPS.map((_, i) => beside ? { x: home.x + (i - 1) * 8 * k, y: cy + (i - 1) * 226 * k, r: [.07, -.05, .04][i] } : { x: W / 2 + (i - 1) * Math.min(210 * k, W / 3.2), y: home.y, r: [.07, -.05, .04][i] });
  const n = $('names').style; n.left = FG.x0 + 'px'; n.top = FG.y0 + 'px'; const at = (id, l, base, size, w) => { const e = $(id), f = size * k; e.style.cssText = `left:${l * k}px;width:${w * k}px;font-size:${f}px;height:${f * 1.25}px;top:${base * k - f * .94}px`; }; at('to', 316, 380, 64, 470); at('from', 62, 96, 46, 490);
  const art = (id, w, h, f) => { const e = $(id).firstChild, q = k * d * 1.1; e.width = w * q; e.height = h * q; e.style.width = w * k + 'px'; e.style.height = h * k + 'px'; const x = e.getContext('2d'); x.scale(q, q); x.translate(w / 2, h / 2); f(x); }; STAMPS.forEach((id, i) => art(id, 170, 204, x => Post.prototype.stampArt.call({ sp: { x: 0, y: 0, r: 0, k: i } }, x))); art('sealer', 190, 190, handleArt);
  paintFace(1); settle();
}
function paintFace(cx, wax = sealed ? st.wax : null) { const { d, k, W, cy, p } = FG, c = $('face'), x = c.getContext('2d'); desk(x, c.width, c.height); x.setTransform(d * k * (Math.abs(cx) || .01), 0, 0, d * k, W / 2 * d, cy * d); if (side === 'front') shadowed(x, .6, 46 * k * d, 16 * k * d, () => x.drawImage(p.face, -EW / 2 - 10, -EH / 2 - 10, EW + 20, EH + 20)); else p.back(x, k * d, wax); lampLight(x, c.width, c.height, .8); }
const put = (id, x, y, r = 0, z = 1) => { $(id).style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}rad) scale(${z})`; };
function settle() { // where the stamp and the seal lie, and the one thing left to do
  $('envelope').dataset.side = side; $('envelope').classList.toggle('sealed', sealed); const s = st.stamp; STAMPS.forEach((id, i) => { const h = homes[i]; if (s && (s.k | 0) === i) put(id, FG.x0 + s.x * FG.k, FG.y0 + s.y * FG.k, s.r); else put(id, h.x, h.y, h.r); }); put('sealer', home.x, home.y);
  $('ask').textContent = side === 'back' ? sealed ? '' : (touch ? 'Tap' : 'Click') + ' or drag the seal' : s ? '' : (touch ? 'Tap' : 'Click') + ' or drag a stamp'; $('turn').hidden = side === 'back' || !s; $('back').textContent = side === 'back' ? 'Turn back' : 'Back';
}
async function turnOver(to) { // the envelope turns over in the hand
  if (turning || busy) return; turning = true; live('slide', .7); $('envelope').dataset.side = 'turn'; const t0 = performance.now(), n = calm.matches ? 1 : 460; await new Promise(done => { const f = now => { const q = ease((now - t0) / n); if (q > .5) side = to; paintFace(Math.cos(q * Math.PI)); q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); settle(); turning = false; if (matchMedia('(pointer:fine)').matches) $(to === 'back' ? sealed ? 'send' : 'sealer' : 'turn').focus({ preventScroll: true });
}
const lickStamp = (x, y, r, k) => { st.stamp = { x: clamp(x, 86, EW - 86), y: clamp(y, 103, EH - 103), r, k }; persist(); live('stamp', .45, 1.3); settle(); };
async function pressSeal(x, y, r, far = 150) { // the handle goes down, waits, and leaves its mark
  if (turning || busy) return; turning = true; const o = { x: clamp(x, -24, 24), y: clamp(y, -24, 24), r }, X = FG.W / 2 + o.x * FG.k, Y = FG.cy + (-EH / 2 + FLAP - 22 + o.y) * FG.k; st.wax = o; put('sealer', X, Y, r, .92); await wait(far); live('press', 1); paintFace(1, o); await wait(420); put('sealer', home.x, home.y); $('ask').textContent = ''; sealed = true; await wait(700); turning = false; settle(); if (matchMedia('(pointer:fine)').matches) $('send').focus({ preventScroll: true });
}
// one hand for both: pick it up, carry it, let it go. The wheel tilts the stamp.
function hand(id, drop, tap) {
  const e = $(id), n = STAMPS.indexOf(id), mine = () => st.stamp && (st.stamp.k | 0) === n; let g = null, r = 0; e.addEventListener('pointerdown', ev => { if (turning || busy || ev.button) return; audio(); const b = e.getBoundingClientRect(); r = n < 0 ? 0 : mine() ? st.stamp.r : homes[n].r; g = { dx: b.left + b.width / 2 - ev.clientX, dy: b.top + b.height / 2 - ev.clientY, x: ev.clientX, y: ev.clientY, moved: false }; try { e.setPointerCapture(ev.pointerId); } catch { } e.classList.add('held'); put(id, g.x + g.dx, g.y + g.dy, r, 1.07); live('slide', .25, 1.3); });
  e.addEventListener('pointermove', ev => { if (!g) return; if (Math.hypot(ev.clientX - g.x, ev.clientY - g.y) > 3) g.moved = true; if (n >= 0 && !mine() && g.moved) r += (-.02 - r) * .06; g.cx = ev.clientX + g.dx; g.cy = ev.clientY + g.dy; put(id, g.cx, g.cy, r, 1.07); });
  const end = ev => { if (!g) return; const q = g; g = null; e.classList.remove('held'); if (ev.type !== 'pointercancel' && !q.moved && !mine()) tap(); else if (ev.type === 'pointercancel' || !q.moved || !drop(q.cx, q.cy, r)) settle(); }; e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end); e.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) { ev.preventDefault(); audio(); tap(); } });
  if (n >= 0) e.addEventListener('wheel', ev => { ev.preventDefault(); const w = clamp(ev.deltaY, -60, 60) * .0016; if (g) { r = clamp(r + w, -.8, .8); put(id, g.cx ?? g.x + g.dx, g.cy ?? g.y + g.dy, r, 1.07); } else if (mine()) { st.stamp.r = clamp(st.stamp.r + w, -.8, .8); persist(); settle(); } }, { passive: false });
}
STAMPS.forEach((id, i) => hand(id, (x, y, r) => { const a = (x - FG.x0) / FG.k, b = (y - FG.y0) / FG.k; if (a < 0 || b < 0 || a > EW || b > EH) return false; lickStamp(a, b, r, i); return true; }, () => lickStamp(EW - 133, 142, -.02, i)));
hand('sealer', (x, y) => { const a = (x - FG.W / 2) / FG.k, b = (y - FG.cy) / FG.k + EH / 2 - FLAP + 22; if (Math.hypot(a, b) > 120) return false; pressSeal(a, b, clamp(a / 300 + .03, -.2, .2)); return true; }, () => pressSeal(0, 0, .03, 340));
const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
async function save(name, blob, done = 'Saved.') {
  if (dl) { try { await dl.save({ filename: name, data: blob }); say(done, 6000); } catch (e) { const m = { declined: 'Not saved.', rate_limited: 'A save window is already open.', host_unavailable: 'Saving does not work in this app. Please open the page in a browser.' }; say(m[e?.code] || 'That did not save. Please try again.'); } return; }
  if (window.claude?.use) { say('Files cannot be saved here. Please open the page on claude.ai.'); return; }
  const f = new File([blob], name, { type: blob.type }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch { } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); say(done, 6000);
}

/* ---------- film ---------- */
const SHAPES = { '9:16': [1080, 1920], '16:9': [1920, 1080] };
// a slow piano figure whose bars are stretched so that the last chord falls on the closing words
const TUNE = [[38, [57, 62, 64, 66], 78, 76], [49, [57, 61, 64, 69], 73, 76], [47, [54, 57, 62, 66], 74, 78], [43, [55, 59, 62, 66], 71, 74], [42, [54, 57, 62, 69], 69, 74], [40, [52, 55, 59, 62], 71, 67], [43, [55, 57, 59, 62], 66, 69], [45, [52, 57, 62, 64], 69, 71]];
const PIANO = { 39: 'Ds2', 45: 'A2', 51: 'Ds3', 54: 'Fs3', 57: 'A3', 60: 'C4', 63: 'Ds4', 66: 'Fs4', 69: 'A4', 72: 'C5', 75: 'Ds5', 81: 'A5' };
const note = (m, t, g) => { const k = Object.keys(PIANO).reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); return [t, 'p' + PIANO[k], g, 2 ** ((m - k) / 12), clamp((m - 60) / 60, -.3, .3)]; };
function tune(a, b) {
  const n = Math.max(3, Math.round((b - a) / 3.5)), L = (b - a) / n, out = [], j = (i, k) => (hash(i, k, 5) - .5) * .024, seq = i => i === n - 1 ? TUNE[7] : i === n - 2 ? TUNE[6] : TUNE[i % 6];
  for (let i = 0; i < n; i++) { const [low, c, m1, m2] = seq(i), t = a + i * L, e = L / 8, rise = .8 + .2 * i / n; out.push(note(low, t, .60 * rise)); [c[0], c[1], c[2], c[3], c[2], c[1]].forEach((m, k) => out.push(note(m, t + e * (k + 1) + j(i, k), (.25 + .06 * hash(i, k)) * rise))); out.push(note(m1, t + j(i, 9), .52 * rise)); out.push(note(m2, t + e * 5 + j(i, 8), .42 * rise)); }
  [38, 45, 54, 57, 62, 66, 69, 78].forEach((m, k) => out.push(note(m, b + k * .055, k ? .36 : .6))); return out;
}
function score(W, H) { // the whole performance as a list of timed events: the last lines, then the post
  const S = doc.sheets[doc.sheets.length - 1].S, used = [...new Set(S.filter(s => s.k !== 'nl').map(s => s.row))], r = used[Math.max(0, used.length - 3)] || 0; let i0 = Math.max(0, S.findIndex(s => s.row >= r && s.k !== 'nl')); if (S.length - i0 > 120) { i0 = S.length - 120; while (i0 < S.length && S[i0].i) i0++; }
  const ev = [], snd = []; let t = i0 ? .9 : 1.9, bell = -1; if (!i0) snd.push([.15, 'feed', .8]);
  for (let i = i0; i < S.length; i++) {
    const s = S[i], pr = S[i - 1]; let d = .082 + hash(i, 31) * .062 + (hash(i, 32) > .93 ? .16 : 0); if (s.k === 'j' && s.i === 0) d += .03; if (s.k === 'sp') d += .02; if (pr && /[,.!?…]/.test(pr.g || '')) d += .24; if (pr && pr.k === 'sp') d += .03 + .05 * hash(i, 33);
    if (i === i0) d = .1; if (pr && pr.k === 'nl') d = Math.max(d, pr.hard ? .74 : .64); if (s.k === 'nl') d = Math.max(.16, Math.min(d, .5)); t += d; ev.push([t, i + 1]);
    const [n, g, q] = voice(s); snd.push([t, n, g, q, ((s.col || 0) / COLS - .5) * .3]); if (s.k !== 'nl') snd.push([t + .075, 'up' + i % 3, .22, rnd(.95, 1.05)]); if (s.k !== 'nl' && s.col < COLS - 6 && s.col + (s.w || 0) >= COLS - 6 && bell !== s.row) { bell = s.row; snd.push([t + .03, 'bell', .5]); }
  }
  const out = t + 1.3, post = new Post(doc, st, st, W, H), pt = out + .72; snd.push([out, 'pull', .9]); post.sounds.forEach(([a, n, g]) => snd.push([pt + a, n, g * .8])); return { i0, ev, snd, out, pt, post, music: tune(pt + .15, pt + post.T.end + .1), total: pt + post.T.total };
}
class Film {
  constructor(W, H) { this.W = W; this.H = H; this.sc = score(W, H); this.k = 0; const D = this.pg = doc.sheets[doc.sheets.length - 1], s = this.stage = new Stage(st); s.setDoc(D); s.sync(this.sc.i0); s.off = (COLS / 2 - s.colAt(this.sc.i0)) * U; s.follow = .5; s.cam = s.off * .5; const p = D.S[this.sc.i0 - 1]; s.row = s.rowTo = this.sc.i0 ? p.row + 1 : -2.6; if (this.sc.i0) s.row = s.rowTo = D.S[this.sc.i0].row; }
  frame(c, t) {
    const { W, H, sc, stage: s } = this; if (t < sc.pt) {
      while (this.k < sc.ev.length && sc.ev[this.k][0] <= t) { const n = sc.ev[this.k++][1]; s.sync(n); s.t = t; s.strike(n); } if (!sc.i0 && t < 1.5) { s.row = -2.6 * (1 - ease((t - .15) / 1.15)); s.rowTo = 0; }
      const nx = sc.ev[this.k]; if (nx && nx[0] - t < .034 && 'jc'.includes(this.pg.S[nx[1] - 1].k)) s.bar = { t: nx[0], key: this.pg.S[nx[1] - 1].key };
      s.zoom = 1.0 + .20 * ease(t / Math.min(9, sc.out)) + .012 * Math.sin(t * .5); s.pull = easeIn((t - sc.out) / .85); s.update(t); s.draw(c, W, H); if (t < .6) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(8,4,2,${1 - t / .6})`; c.fillRect(0, 0, W, H); }
      if (t > sc.pt - .3) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(8,4,2,${clamp((t - sc.pt + .3) / .28)})`; c.fillRect(0, 0, W, H); }
    } else sc.post.draw(c, W, H, t - sc.pt); lens(c, W, H, t, false);
  }
}
function pianoRoom(o, out) { // the piano, with a little hall around it
  const rate = o.sampleRate, G = (v, to) => { const g = o.createGain(); g.gain.value = v; g.connect(to); return g; }, piano = G(.95, out), hall = o.createConvolver(), ir = o.createBuffer(2, rate * 2.4 | 0, rate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { y += ((hash(i, c, 77) * 2 - 1) - y) * .22; d[i] = y * Math.exp(-i / rate / .5); } } hall.buffer = ir; piano.connect(hall); hall.connect(G(.34, out)); return piano;
}
async function mix(sc, rate) {
  const n = Math.ceil((sc.total + .1) * rate), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O(2, n, rate); await decodeAll(AC || o); const G = (v, to) => { const g = o.createGain(); g.gain.value = v; g.connect(to); return g; };
  const m = G(1.12, o.destination); m.gain.setValueAtTime(1.12, Math.max(0, sc.total - 1.6)); m.gain.linearRampToValueAtTime(0, sc.total); const comp = o.createDynamicsCompressor(); comp.threshold.value = -9; comp.ratio.value = 5; comp.attack.value = .001; comp.connect(m); for (const [t, name, g = 1, r = 1, p = 0] of sc.snd) sound(o, comp, name, t, g * st.vol, r, p);
  const piano = pianoRoom(o, m); for (const [t, name, g, r, p] of sc.music) sound(o, piano, name, t, g, r, p);
  return o.startRendering();
}
let cancel = false, filmBlob = null, filmExt = 'mp4';
const breathe = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
async function pickVideo(W, H, br) { if (!window.VideoEncoder) return null; for (const [codec, mux] of [['avc1.640028', 'avc'], ['avc1.4d0028', 'avc'], ['avc1.42e028', 'avc'], ['vp09.00.40.08', 'vp9']]) { const c = { codec, width: W, height: H, bitrate: br, framerate: 30, ...(mux === 'avc' ? { avc: { format: 'avc' } } : {}) }; try { if ((await VideoEncoder.isConfigSupported(c)).supported) return [c, mux]; } catch { } } return null; }
async function pickAudio(rate) { if (!window.AudioEncoder) return null; for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) { const c = { codec, sampleRate: rate, numberOfChannels: 2, bitrate: 160000 }; try { if ((await AudioEncoder.isConfigSupported(c)).supported) return [c, mux]; } catch { } } return null; }
async function encode(film, W, H, prog) { // faster than real time, every frame exact
  const fps = 30, rate = 48000, v = await pickVideo(W, H, 7e6), a = await pickAudio(rate); if (!v || !a) return null; if ((v[1] !== 'avc' || a[1] !== 'aac') && window.MediaRecorder && MediaRecorder.isTypeSupported('video/mp4;codecs="avc1.640028,mp4a.40.2"')) return null;
  const snd = await mix(film.sc, rate), mx = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory', video: { codec: v[1], width: W, height: H, frameRate: fps }, audio: { codec: a[1], numberOfChannels: 2, sampleRate: rate } }); let err = null;
  const ve = new VideoEncoder({ output: (c, m) => mx.addVideoChunk(c, m), error: e => err = e }), ae = new AudioEncoder({ output: (c, m) => mx.addAudioChunk(c, m), error: e => err = e }); ve.configure(v[0]); ae.configure(a[0]);
  const L = snd.getChannelData(0), R = snd.getChannelData(1), B = 4800; for (let i = 0; i < L.length; i += B) { const n = Math.min(B, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n)); d.set(R.subarray(i, i + n), n); const ad = new AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / rate * 1e6), data: d }); ae.encode(ad); ad.close(); }
  const c = $('reel'), x = c.getContext('2d', { alpha: false }), N = Math.floor(film.sc.total * fps), t0 = performance.now(); for (let i = 0; i < N; i++) { if (cancel || err) break; film.frame(x, i / fps); const f = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); ve.encode(f, { keyFrame: i % 60 === 0 }); f.close(); prog(i / N, (performance.now() - t0) / (i + 1) * (N - i) / 1000); do await breathe(); while (ve.encodeQueueSize > 6 && !err && await new Promise(r => setTimeout(() => r(1), 4))); }
  if (cancel) { ve.close(); ae.close(); return 'stop'; } if (!err) { await ve.flush(); await ae.flush(); } ve.close(); ae.close(); if (err) throw err; mx.finalize(); filmExt = 'mp4'; return new Blob([mx.target.buffer], { type: 'video/mp4' });
}
async function record(film, W, H, prog) { // real-time fallback for browsers without encoders
  if (!window.MediaRecorder) return null; await audio(); const type = ['video/mp4;codecs="avc1.640028,mp4a.40.2"', 'video/mp4', 'video/webm;codecs="vp9,opus"', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type || !AC) return null; const snd = await mix(film.sc, 48000), c = $('reel'), x = c.getContext('2d', { alpha: false }), str = c.captureStream(30), dest = AC.createMediaStreamDestination(), s = AC.createBufferSource(); s.buffer = snd; s.connect(dest); str.addTrack(dest.stream.getAudioTracks()[0]);
  film.frame(x, 0); const mr = new MediaRecorder(str, { mimeType: type, videoBitsPerSecond: 8e6 }), parts = []; mr.ondataavailable = e => e.data.size && parts.push(e.data); const done = new Promise(r => mr.onstop = r); mr.start(1000); const t0 = AC.currentTime + .06; s.start(t0);
  await new Promise(r => { const f = () => { const t = AC.currentTime - t0; if (cancel || t >= film.sc.total) return r(); film.frame(x, Math.max(0, t)); prog(t / film.sc.total, film.sc.total - t); requestAnimationFrame(f); }; f(); }); mr.stop(); try { s.stop(); } catch { } await done; if (cancel) return 'stop'; filmExt = type.includes('mp4') ? 'mp4' : 'webm'; return new Blob(parts, { type: type.split(';')[0] });
}
const mmss = s => { s = Math.max(1, Math.round(s)); return s >= 60 ? (s / 60 | 0) + ' min ' + s % 60 + ' s' : s + ' seconds'; };
async function makeFilm() {
  if (busy || turning) return; cancel = false; audio(); const [W, H] = SHAPES[st.shape] || SHAPES['9:16'], c = $('reel'); await go('film'); busy = true; c.width = W; c.height = H; $('film').classList.remove('made'); $('eta').textContent = 'Making your video'; await wait(60); let lock = null; try { lock = await navigator.wakeLock?.request('screen'); } catch { }
  const prog = (p, left) => { $('eta').textContent = p > .03 ? 'Your video is ready in about ' + mmss(left) : 'Making your video'; }; let next = null;
  try { let b = await encode(new Film(W, H), W, H, prog); if (!b) b = await record(new Film(W, H), W, H, prog); if (!b) throw new Error('unsupported'); if (b === 'stop') next = 'envelope'; else { filmBlob = b; const v = $('play'); if (v.src) URL.revokeObjectURL(v.src); v.src = URL.createObjectURL(b); $('film').classList.add('made'); v.play().catch(() => { }); } }
  catch (e) { console.error(e); next = 'envelope'; say(e.message === 'unsupported' ? 'This browser cannot make videos. Please use a recent Chrome or Safari.' : 'The video did not finish. Please try again.', 6000); } finally { busy = false; lock?.release?.().catch(() => { }); if (next) go(next); }
}

/* ---------- things laid out to choose from ---------- */
let putAway = null; const closeTray = n => { const f = putAway; putAway = null; body.classList.remove('choosing'); $('papers').setAttribute('aria-expanded', false); f?.(n); };
function choose(ask, list, now = -1) { // resolves with the number of the one picked, or -1
  putAway?.(-1); const box = $('tray'); box.textContent = ''; box.classList.toggle('two', list.length === 2); box.setAttribute('aria-label', ask || 'Choose your paper'); if (ask) { const p = document.createElement('p'); p.textContent = ask; box.append(p); }
  list.forEach(([c, name], i) => { const b = document.createElement('button'); b.append(c, name); if (now >= 0) b.setAttribute('aria-pressed', i === now); b.onclick = () => closeTray(i); box.append(b); }); body.classList.add('choosing'); (box.querySelector('[aria-pressed=true]') || box.querySelector('button')).focus({ preventScroll: true }); return new Promise(r => { putAway = r; });
}
// four papers; the one picked is rolled in at once
function tray(on) { // the papers lie side by side; the one picked is rolled in at once
  if (on && (turning || busy || view() !== 'write')) return; if (!on) { closeTray(-1); return; } $('papers').setAttribute('aria-expanded', true); ta.blur(); const d = Math.min(2, devicePixelRatio || 1), K = Object.keys(PAPERS); choose('', K.map(k => [makePaper({ no: 1 }, { paper: k }, .22 * d), PAPERS[k].name]), K.indexOf(st.paper)).then(n => { sit(); const k = K[n]; if (k && k !== st.paper) { st.paper = k; persist(); stage.swap(pg()); stage.sync(); stage.place(pg().S.length, .5); stage.lv = -9; audio(); live('pull', .55); live('feed', .75, 1, 0, .36); } });
}
$('papers').onclick = () => tray(!body.classList.contains('choosing')); $('tray').addEventListener('click', e => { if (e.target === $('tray')) tray(false); });

/* ---------- the few words on screen ---------- */
$('finish').onclick = () => go('letter');
$('more').onclick = () => go('write'); $('home').onclick = () => go('envelope'); $('hand').onclick = () => { st.hangul = !st.hangul; jam = []; persist(); handWord(); if (!touch) sit(); }; $('back').onclick = () => side === 'back' ? turnOver('front') : go('letter'); $('turn').onclick = () => turnOver('back'); $('wrap').onclick = () => go('envelope'); $('stop').onclick = () => { cancel = true; };
$('keep').onclick = () => { say('One moment, please'); setTimeout(() => picture().toBlob(b => save('letter-' + stamp() + '.jpg', b), 'image/jpeg', .93), 30); };
$('savefilm').onclick = () => filmBlob && save('letter-' + stamp() + '.' + filmExt, filmBlob);
let armed = 0; $('fresh').onclick = () => { if (Date.now() - armed > 5000) { armed = Date.now(); $('fresh').textContent = 'Erase this letter?'; setTimeout(() => { $('fresh').textContent = 'Start over'; }, 5000); return; } armed = 0; $('fresh').textContent = 'Start over'; jam = []; st.text = ta.value = ''; st.stamp = st.wax = null; st.flower = false; setPhoto(null); F = []; persist(); stage.off = stage.cam = 0; stage.row = stage.rowTo = 0; stage.tw = stage.rt = null; pageUp(true); go('write'); };
for (const k of ['to', 'from']) { $(k).oninput = e => { st[k] = e.target.value; persist(); live(voice({ k: 'c' })[0], .6); }; $(k).onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { if (k === 'to') $('from').focus(); else e.target.blur(); } }; }
for (const [id, v] of [['tall', '9:16'], ['wide', '16:9']]) $(id).onclick = () => { st.shape = v; persist(); makeFilm(); };
function resized() { seen = [innerWidth, innerHeight]; fit(); if (view() === 'letter') drawLetter(); if (view() === 'envelope' && !turning) drawFace(true); if (view() === 'arrive' && AR) { bench(); if (!turning) show(AR.t); } } addEventListener('resize', resized); window.visualViewport?.addEventListener('resize', fit); window.visualViewport?.addEventListener('scroll', fit);

async function start(d) {
  if (d && typeof d.text === 'string') st = { ...st, ...d }; await Promise.all([loadImages(), ...Object.entries(ASSETS.font).map(async ([n, b]) => { const f = new FontFace(n, bytes(b)); await f.load(); document.fonts.add(f); })]); widths.clear();
  ta.value = st.text; F = flat(st.text); $('to').value = st.to; $('from').value = st.from; stage = new Stage(st); stage.still = {}; handWord(); if (touch) body.classList.add('tapped'); stage.ghost = st.text ? 0 : 1; fit(); pageUp(true); if (doc.S.length) { stage.place(pg().S.length, .05); stage.off = stage.tw.b; stage.cam = stage.off * stage.follow; stage.row = stage.zr = stage.rowTo; stage.tw = stage.rt = null; }
  bindLetter(); let keptPhoto = ''; try { keptPhoto = localStorage.getItem(PHOTO) || ''; } catch { } if (keptPhoto) await setPhoto(keptPhoto, st.art).catch(() => { }); tuckWord(); requestAnimationFrame(loop); await wait(80); const came = isLetter(location.hash.slice(1)) || window.LETTER; if (came) { body.dataset.view = 'arrive'; body.classList.add('ready'); if (await mail()) return; body.dataset.view = 'write'; } body.classList.add('ready'); if (matchMedia('(pointer:fine)').matches) sit();
}
window.claude?.hot?.snapshot?.(() => st); if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data); window.claude?.use?.('downloads').then(d => { dl = d; }).catch(() => { });
