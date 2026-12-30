// Ellsworth: the photograph tucked in with the letter, sending the letter itself, and opening one that has come.
const PHOTO = 'ellsworth-photo', OWN = ['scene', 'type', 'finish', 'papers', 'hand', 'tray', 'letter', 'envelope', 'film', 'arrive', 'read', 'note', 'dark'];
const MARKUP = OWN.map(id => document.getElementById(id).outerHTML).join('\n'); // the page as written, before anything moves
let GOT = null, own = null, photoSrc = '', AR = null;

/* ---------- the photograph ---------- */
async function openPhoto(file) { // any picture, trimmed to the shape of a print
  const url = URL.createObjectURL(file); try {
    const i = new Image(); i.src = url; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight, r = clamp(w / h, .7, 1.5), sw = Math.min(w, h * r), sh = sw / r, k = Math.min(1, 960 / Math.max(sw, sh)), c = mkc(Math.round(sw * k), Math.round(sh * k)), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, (w - sw) / 2, (h - sh) * .38, sw, sh, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}
function develop(src) { // a small warm black-and-white print
  const c = mkc(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data, H = new Uint32Array(256), n = p.length / 4;
  for (let j = 0; j < p.length; j += 4) { const l = p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11; p[j] = l; H[l | 0]++; } let lo = 0, hi = 255, s = 0; while (lo < 100 && (s += H[lo]) < n * .008) lo++; s = 0; while (hi > 155 && (s += H[hi]) < n * .008) hi--;
  for (let j = 0, q = 0; j < p.length; j += 4, q++) { const X = (q % c.width) / c.width - .5, Y = (q / c.width | 0) / c.height - .5; let v = clamp((p[j] - lo) / (hi - lo)); v = mixn(v, v * v * (3 - 2 * v), .45) * (1 - .42 * (X * X + Y * Y)); const l = 24 + v * 210 + (Math.random() - .5) * 11; p[j] = l * 1.02 + 7; p[j + 1] = l * .965 + 3; p[j + 2] = l * .86; }
  x.putImageData(d, 0, 0); return c;
}
/* ---------- a pencil drawing made from a photograph ---------- */
const noiseAt = (x, y = 0) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (i, j) => hash(X + i, Y + j, 77); return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; };
function pencil(src) { // graphite: fine strokes that follow the form, laid thicker where it is darker, crossed in the shadows, then the outlines
  const z = 1180 / Math.max(src.width, src.height), w = Math.round(src.width * z), h = Math.round(src.height * z), n = w * h, m = mkc(w, h), mx = m.getContext('2d', { willReadFrequently: true }); mx.imageSmoothingQuality = 'high'; mx.drawImage(src, 0, 0, w, h); const im = mx.getImageData(0, 0, w, h), d = im.data; let g = new Float32Array(n);
  const small = (a, s) => { const k = Math.max(1, Math.floor(s / 3)), W = Math.ceil(w / k), H = Math.ceil(h / k), b = new Float32Array(W * H), c = new Float32Array(W * H); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y / k | 0) * W + (x / k | 0); b[i] += a[y * w + x]; c[i]++; } for (let i = 0; i < b.length; i++) b[i] /= c[i]; const f = blur1(b, W, H, s / k), o = new Float32Array(n); for (let y = 0; y < h; y++) { const Y = clamp((y + .5) / k - .5, 0, H - 1), Y0 = Math.min(H - 1, Y | 0), Y1 = Math.min(H - 1, Y0 + 1), v = Y - Y0; for (let x = 0; x < w; x++) { const X = clamp((x + .5) / k - .5, 0, W - 1), X0 = X | 0, X1 = Math.min(W - 1, X0 + 1), u = X - X0; o[y * w + x] = (f[Y0 * W + X0] * (1 - u) + f[Y0 * W + X1] * u) * (1 - v) + (f[Y1 * W + X0] * (1 - u) + f[Y1 * W + X1] * u) * v; } } return o; };
  for (let i = 0; i < n; i++) g[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; const so = Float32Array.from({ length: 20000 }, (_, i) => g[i * n / 20000 | 0]).sort(), lo = so[160], hi = Math.max(lo + .2, so[19880]); for (let i = 0; i < n; i++) g[i] = clamp((g[i] - lo) / (hi - lo));
  const wide = small(g, 60), mid = small(g, 14), a = blur1(g, w, h, .9), b = blur1(g, w, h, 1.6), a2 = blur1(g, w, h, 2), b2 = blur1(g, w, h, 3.4), xx = new Float32Array(n), xy = new Float32Array(n), yy = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, X = a2[i + 1] - a2[i - 1], Y = a2[i + w] - a2[i - w]; xx[i] = X * X; xy[i] = X * Y; yy[i] = Y * Y; }
  const A = small(xx, 9), B = small(xy, 9), C = small(yy, 9), tx = new Float32Array(n), ty = new Float32Array(n), dark = new Float32Array(n), grain = new Float32Array(n), cross = new Float32Array(n), D = new Float32Array(n), E = new Float32Array(n), hx = Math.cos(-.9), hy = Math.sin(-.9);
  for (let i = 0; i < n; i++) { const t = .5 * Math.atan2(2 * B[i], A[i] - C[i]) + Math.PI / 2, e = A[i] + C[i], co = Math.hypot(A[i] - C[i], 2 * B[i]) / (e + 2e-5) * clamp(e / 6e-4); let X = Math.cos(t), Y = Math.sin(t); if (X * hx + Y * hy < 0) { X = -X; Y = -Y; } const k = clamp(co * 1.5 - .15); X = hx * (1 - k) + X * k; Y = hy * (1 - k) + Y * k; const l = Math.hypot(X, Y) || 1; tx[i] = X / l; ty[i] = Y / l;
    const v = clamp(a[i] + .7 * (a[i] - mid[i]) + .25 * (mid[i] - wide[i])); dark[i] = Math.pow(1 - v, .92); D[i] = b[i] * .99 - a[i]; E[i] = b2[i] * .99 - a2[i]; grain[i] = hash(i, 5, 1); cross[i] = hash(i, 9, 2); }
  const run = (f, i0, x, y, L, fx, fy) => { let s = f[i0], c = 1; for (let e = -1; e < 2; e += 2) { let px = x, py = y, ux = (fx ?? tx[i0]) * e, uy = (fy ?? ty[i0]) * e; for (let j = 1; j <= L; j++) { px += ux; py += uy; const X = px + .5 | 0, Y = py + .5 | 0; if (X < 0 || Y < 0 || X >= w || Y >= h) break; const i = Y * w + X, q = 1 - j / (L + 1); s += f[i] * q; c += q; if (fx === undefined) { const o = tx[i] * ux + ty[i] * uy < 0 ? -1 : 1; ux = tx[i] * o; uy = ty[i] * o; } } } return s / c; };
  const G1 = blur1(grain, w, h, .42), G2 = blur1(cross, w, h, .5), cx = Math.cos(.30), cy = Math.sin(.30), S1 = new Float32Array(n), S2 = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; S1[i] = run(G1, i, x, y, 15); if (dark[i] > .4) S2[i] = run(G2, i, x, y, 14, cx, cy); }
  let q1 = 0, q2 = 0, c2 = 0; for (let i = 0; i < n; i += 7) { q1 += (S1[i] - .5) ** 2; if (S2[i]) { q2 += (S2[i] - .5) ** 2; c2++; } } q1 = 1.7 / Math.sqrt(q1 * 7 / n); q2 = 1.7 / Math.sqrt(q2 / Math.max(1, c2) || 1); const even = (v, k) => 1 / (1 + Math.exp(-(v - .5) * k)); // every stroke waits for its own depth of shadow
  const out = mkc(w, h), o = out.getContext('2d'), I = o.createImageData(w, h), p = I.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, k = i * 4, ex = Math.min(x, w - x) / w, ey = Math.min(y, h - y) / h, r = clamp((Math.min(ex, ey) + .06 * (noiseAt(x / 55, y / 55) - .5) + .02 * (noiseAt((x + y) / 5, (x - y) / 60) - .5) - .022) / .075), dk = dark[i];
    const s = clamp((dk * 1.5 - even(S1[i], q1)) / .72), c = dk > .42 ? clamp(((dk - .42) * 1.7 - even(S2[i], q2)) / .7) : 0, l1 = clamp((run(D, i, x, y, 5) - .003) / .034), l2 = clamp((run(E, i, x, y, 9) - .005) / .05), tooth = clamp(.5 + (G1[i] - .5) * 1.5), pr = .72 + .46 * noiseAt(x / 50 + 9, y / 50);
    const shade = s * (.38 + .36 * dk) + c * .20 + dk * .15 * (1 - .3 * tooth), line = Math.max(l1 * .62, l2 * .74) * pr; let v = 1 - (1 - clamp(shade)) * (1 - clamp(line)); v = clamp(v * (.25 + .75 * r) * r ** .35 * (1.18 - .42 * tooth)) * .93; const t = 1 - .035 * G2[i]; p[k] = mixn(243 * t, 50, v); p[k + 1] = mixn(235 * t, 47, v); p[k + 2] = mixn(217 * t, 48, v); p[k + 3] = 255; }
  o.putImageData(I, 0, 0); return out;
}
async function makePrint(src, art) { // white border, deckled edge; a drawing is only a sheet of drawing paper
  const i = new Image(); i.src = src; await i.decode(); const b = art ? 14 : 36, w = i.naturalWidth + 2 * b, h = i.naturalHeight + 2 * b, c = mkc(w, h), x = c.getContext('2d'), k = Math.min(500 / w, 400 / h);
  x.beginPath(); const e = (ax, ay, bx, by, nx, ny, s) => { const n = Math.round(Math.hypot(bx - ax, by - ay) / 9); for (let j = 0; j < n; j++) { const o = art ? 1.5 + 1.5 * noiseAt(j / 5, s) : (j % 2 ? 1 : 4.5) + 3.5 * hash(j, s); x.lineTo(ax + (bx - ax) * j / n + nx * o, ay + (by - ay) * j / n + ny * o); } }; e(0, 0, w, 0, 0, 1, 51); e(w, 0, w, h, -1, 0, 52); e(w, h, 0, h, 0, -1, 53); e(0, h, 0, 0, 1, 0, 54); x.closePath(); x.fillStyle = art ? '#ebe2cf' : '#f2e9d5'; x.fill(); x.clip();
  x.drawImage(i, b, b); if (!art) { x.strokeStyle = 'rgba(60,36,14,.35)'; x.lineWidth = 1.5; x.strokeRect(b, b, w - 2 * b, h - 2 * b); } const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,240,205,.16)'); g.addColorStop(.42, 'rgba(255,240,205,0)'); g.addColorStop(1, 'rgba(40,18,4,.14)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  c.pw = w * k; c.ph = h * k; return c;
}
const tuckWord = () => { $('tuck').textContent = PRINT ? st.art ? 'Remove drawing' : 'Remove photo' : 'Add a photo'; $('bloom').textContent = st.flower ? 'Remove flower' : 'Add a flower'; };
async function setPhoto(src, art) { photoSrc = src || ''; st.art = !!(src && art); persist(); PRINT = src ? await makePrint(src, st.art) : null; try { src ? localStorage.setItem(PHOTO, src) : localStorage.removeItem(PHOTO); } catch { } tuckWord(); if (view() === 'letter') drawLetter(); }
async function choosePhoto(file) { if (!file) return; say('One moment, please', 9000); await wait(60); try { const p = await openPhoto(file), a = [develop(p).toDataURL('image/jpeg', .84), pencil(p).toDataURL('image/jpeg', .8)], two = [await makePrint(a[0]), await makePrint(a[1], true)]; $('note').classList.remove('on'); const n = await choose('Send it as a photo or as a drawing?', two.map((c, i) => [c, ['Photo', 'Pencil drawing'][i]])); if (n < 0) return; await setPhoto(a[n], n === 1); live('slide', .8); say(n ? 'Drawing added.' : 'Photo added.'); if (innerWidth < 900) $('letter').scrollTo({ top: 1e5, behavior: calm.matches ? 'auto' : 'smooth' }); } catch (e) { console.error(e); say('That picture could not be opened. Please try a JPEG or PNG.', 5000); } }

/* ---------- sending ---------- */
const packet = () => ({ v: 1, text: st.text, to: st.to, from: st.from, paper: st.paper, ink: st.ink, stamp: st.stamp, wax: st.wax, flower: st.flower ? 1 : 0, art: st.art ? 1 : 0, date: Date.now(), photo: photoSrc });
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pipe = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
async function toHash(p) { const u = new TextEncoder().encode(JSON.stringify(p)); return window.CompressionStream ? 'l' + b64(await pipe(u, new CompressionStream('deflate'))) : 'p' + b64(u); }
async function fromHash(h) { const u = unb64(h.slice(1)); return JSON.parse(new TextDecoder().decode(h[0] === 'l' ? await pipe(u, new DecompressionStream('deflate')) : u)); }
const isLetter = h => /^[lp][\w-]{40,}$/.test(h);
async function sealedFile(p) { // this very page, with the sealed letter inside it
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), js = []; for (const s of document.querySelectorAll('script[data-own]')) { let t = s.textContent; if (s.getAttribute('src')) { const r = await fetch(s.getAttribute('src')); if (!r.ok) throw new Error('missing ' + s.src); t = '\n' + (await r.text()).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--') + '\n'; } js.push('<script data-own>' + t + '</script>'); }
  let lic = [...document.body.childNodes].find(n => n.nodeType === 8)?.data; if (!lic) lic = (await (await fetch('licenses.txt')).text()).replace(/-(?=-)/g, '- ').replace(/>/g, '');
  return new Blob(['<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>' + esc(p.to ? 'A letter for ' + p.to : 'A letter') + '</title>\n<meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-visual">\n<style data-own>' + document.querySelector('style[data-own]').textContent + '</style>\n</head>\n<body data-view="arrive" class="empty">\n' + MARKUP + '\n<script>window.LETTER=' + JSON.stringify(p).replace(/</g, '\\u003c') + '</script>\n' + js.join('\n') + '\n<!--' + lic + '-->\n</body>\n</html>'], { type: 'text/html' });
}
async function sendLetter() { // a link where the page has a public address of its own; otherwise a file that opens anywhere
  if (busy || turning) return; const p = packet(); if (/^http/.test(location.protocol) && !window.claude && !p.photo) try {
    const url = new URL('open/#' + await toHash(p), document.baseURI).href; if (url.length < 6000) { if (touch && navigator.share) { try { await navigator.share({ url }); } catch (e) { if (e.name !== 'AbortError') throw e; } return; } await navigator.clipboard.writeText(url); say('Link copied. Paste it to send your letter.', 6000); return; }
  } catch (e) { console.error(e); }
  say('One moment, please'); try { const f = await sealedFile(p); await save((p.to ? 'A letter for ' + p.to : 'A letter').replace(/[\\/:*?"<>|.]/g, '') + '.html', f, 'Saved. Send this file. It opens in a browser.'); } catch (e) { console.error(e); say('The letter could not be sealed. Please try again.', 5000); }
}

/* ---------- a letter has come ---------- */
// whoever opens a letter may not read English: on a Korean phone or computer this side speaks Korean
const KO = /^ko/i.test(navigator.language || '') ? { 'Turn over': '뒤집기', 'Open the letter': '편지 열기', 'Tap the letter to read it larger': '편지를 누르면 크게 보여요', 'Click the letter to read it larger': '편지를 누르면 크게 보여요', 'Close': '닫기', 'Save as image': '사진으로 저장', 'Open again': '다시 열기', 'Write back': '답장 쓰기', 'One moment, please': '잠시만 기다려 주세요', 'Saved.': '저장했어요.', 'Not saved.': '저장하지 않았어요.', 'That did not save. Please try again.': '저장하지 못했어요. 다시 눌러 주세요.', 'Please open this letter in an up-to-date Safari or Chrome.': '최신 사파리나 크롬에서 열어 주세요.', 'This letter arrived damaged. Please ask for it to be sent again.': '편지가 손상되어 왔어요. 다시 보내 달라고 해 주세요.' } : {}, tr = s => KO[s] || s;
function got(on) { // the words round a letter that has come, and round one's own
  const w = on ? tr : s => s; for (const [id, s] of [['keep', 'Save as image'], ['again', 'Open again'], ['reply', 'Write back'], ['larger', (matchMedia('(pointer:coarse)').matches ? 'Tap' : 'Click') + ' the letter to read it larger'], ['shut', 'Close']]) $(id).textContent = w(s); for (const id of ['arrive', 'read']) $(id).lang = KO.Close ? 'ko' : 'en'; if (on) body.dataset.got = ''; else delete body.dataset.got;
}
function readLarge(on) { // the same words in the same hand, large enough to read without glasses
  if (on === $('read').classList.contains('on')) return; if (on) { if (turning || !GOT || view() !== 'letter') return; $('large').textContent = st.text.trim(); $('read').style.background = PAPERS[st.paper].tint; $('large').parentNode.querySelector('canvas')?.remove(); if (PRINT) { const c = mkc(PRINT.width, PRINT.height); c.getContext('2d').drawImage(PRINT, 0, 0); $('large').after(c); } live('slide', .4, 1.2); }
  $('read').classList.toggle('on', on); $('letter').inert = on; if (on) { $('read').scrollTop = 0; $('shut').focus({ preventScroll: true }); } else $('larger').focus({ preventScroll: true });
}
function checked(p) { // what came from outside is only ever words, numbers and one picture
  if (!p || p.v !== 1 || typeof p.text !== 'string') return null; const str = (s, n) => typeof s === 'string' ? s.slice(0, n) : '', num = (n, a, b) => clamp(Number.isFinite(n) ? n : 0, a, b), spot = (o, x0, x1, y0, y1) => o && typeof o === 'object' ? { x: num(o.x, x0, x1), y: num(o.y, y0, y1), r: num(o.r, -.8, .8) } : null;
  let text = str(p.text, 3000); while (layout(text).pages.length > MAXP) text = text.slice(0, Math.floor(text.length * .9)); return { text, to: str(p.to, 24), from: str(p.from, 24), paper: Object.hasOwn(PAPERS, p.paper) ? p.paper : 'ivory', ink: Object.hasOwn(INKS, p.ink) ? p.ink : 'black', stamp: p.stamp ? { ...spot(p.stamp, 86, EW - 86, 103, EH - 103), k: Math.round(num(p.stamp.k, 0, 2)) } : null, wax: spot(p.wax, -24, 24, -24, 24), flower: !!p.flower, art: !!p.art, date: Number.isFinite(p.date) ? p.date : Date.now(), photo: typeof p.photo === 'string' && p.photo.length < 4e6 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo) ? p.photo : '' };
}
const play = (ms, f) => new Promise(ok => { if (calm.matches) { f(1); ok(); return; } const t0 = performance.now(), s = now => { const k = clamp((now - t0) / ms); f(k); k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); });
function bench(t = AR.t) { // the desk the envelope lies on, at the size of the window
  const c = $('post'), d = Math.min(2, devicePixelRatio || 1, 2200 / innerWidth), W = c.width = Math.round(innerWidth * d), H = c.height = Math.round(innerHeight * d); AR.x = c.getContext('2d'); const o = AR.post; AR.post = new Post(doc, st, st, W, H); AR.post.posted = true; AR.post.order.reverse(); AR.post.letter = AR.post.L[0]; if (o) { AR.post.broken = o.broken; AR.post.crumb = o.crumb; } AR.post.dy = 0; AR.t = t;
}
const show = (t, dy = 0) => { AR.t = t; AR.post.dy = dy; AR.post.draw(AR.x, $('post').width, $('post').height, t); };
async function arrive(p) {
  if (!GOT) own = { st, doc, print: PRINT, src: photoSrc }; GOT = p; got(true); body.dataset.view = 'arrive'; st = { ...own.st, ...p }; doc = layout(st.text); try { PRINT = p.photo ? await makePrint(p.photo, p.art) : null; } catch { PRINT = null; } await replay();
}
async function replay() { // the envelope comes to rest on the desk, face up
  AR = { step: 'front', t: 0 }; bench(0); body.dataset.view = 'arrive'; const T = AR.post.T; $('come').textContent = KO.Close ? (GOT.to ? GOT.to + ', ' : '') + '편지가 왔어요' : 'A letter has come for you' + (GOT.to ? ', ' + GOT.to : ''); $('next').textContent = ''; body.classList.remove('dim'); turning = true; show(T.fly - .01, -$('post').height); live('slide', .7);
  await play(1100, k => show(AR.post.T.fly - .01, -$('post').height * (1 - easeOut(k)))); turning = false; $('next').textContent = tr('Turn over'); if (matchMedia('(pointer:fine)').matches) $('next').focus({ preventScroll: true });
}
async function onward() {
  if (turning || !AR) return; turning = true; const ready = audio(); try {
    if (AR.step === 'front') { live('slide', .7); $('come').textContent = $('next').textContent = ''; const q = () => AR.post.T.flip; await play(800, k => show(q() + .75 * (1 - k))); show(q() - .001); AR.step = 'back'; $('next').textContent = tr('Open the letter'); return; }
    if (AR.step !== 'back') return; AR.step = 'open'; $('next').textContent = ''; await ready; live('press', .8, 1.7); live('paper', .4, 1.5); music();
    await play(620, k => { AR.post.broken = easeOut(k * 1.6); AR.post.crumb = k; show(AR.post.T.wax - .001); }); AR.post.crumb = 0; const T = AR.post.T, from = T.wax - .001, to = (T.photo ?? T.f1) - .01, cues = AR.post.sounds.filter(s => s[0] > to && s[0] < T.wax).map(s => [Math.min(s[0] + .75, from), s[1], s[2]]).sort((a, b) => b[0] - a[0]);
    await play((from - to) * 1000, k => { const t = from + (to - from) * k; while (cues.length && cues[0][0] >= t) { const q = cues.shift(); live(q[1], q[2]); } show(t); }); await wait(500);
    body.classList.add('dim'); await wait(360); body.dataset.view = 'letter'; drawLetter(); body.classList.remove('dim'); if (matchMedia('(pointer:fine)').matches) $('reply').focus({ preventScroll: true });
  } finally { turning = false; }
}
let tuneOut = null; function music() { if (!AC || AC.state !== 'running') return; tuneOut = AC.createGain(); tuneOut.gain.value = .8; tuneOut.connect(AC.destination); const p = pianoRoom(AC, tuneOut); for (const [t, n, g, r, q] of tune(.5, 20)) sound(AC, p, n, AC.currentTime + t, g, r, q); }
function writeBack() { // a fresh sheet, already addressed
  if (turning || busy) return; const g = GOT; GOT = null; AR = null; got(false); st = own.st; doc = own.doc; PRINT = own.print; photoSrc = own.src; tuckWord(); if (!st.text.trim()) { st.to = $('to').value = g.from; st.from = $('from').value = g.to; } persist(); if (tuneOut) { tuneOut.gain.setTargetAtTime(0, AC.currentTime, .5); tuneOut = null; } try { history.replaceState(null, '', /^http/.test(location.protocol) ? new URL('.', document.baseURI).href : location.pathname); } catch { } document.title = 'Ellsworth No. 5'; go('write');
}
async function mail() { // is there a letter in this file, or in this address?
  let p = null; const h = location.hash.slice(1); if (isLetter(h)) { try { p = checked(await fromHash(h)); } catch (e) { console.error(e); } if (!p) say(tr(h[0] === 'l' && !window.DecompressionStream ? 'Please open this letter in an up-to-date Safari or Chrome.' : 'This letter arrived damaged. Please ask for it to be sent again.'), 9000); } else if (window.LETTER && !GOT) p = checked(window.LETTER); if (p) await arrive(p); return !!p;
}
function bindLetter() {
  $('tuck').onclick = () => PRINT ? setPhoto(null) : $('pick').click(); $('bloom').onclick = () => { if (turning) return; st.flower = !st.flower; persist(); tuckWord(); drawLetter(true); live('slide', .4, 1.2); }; $('pick').onchange = e => { const f = e.target.files[0]; e.target.value = ''; choosePhoto(f); }; $('send').onclick = sendLetter; $('next').onclick = onward; $('post').onclick = onward; $('again').onclick = () => { if (!turning) replay(); }; $('reply').onclick = writeBack; $('sheet').onclick = $('larger').onclick = () => readLarge(true); $('read').onclick = () => { if (!String(getSelection())) readLarge(false); }; addEventListener('hashchange', () => { if (isLetter(location.hash.slice(1)) && !busy) mail(); });
}
