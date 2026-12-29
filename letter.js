// Ellsworth: the photograph tucked in with the letter, sending the letter itself, and opening one that has come.
const PHOTO = 'ellsworth-photo', OWN = ['scene', 'type', 'finish', 'hand', 'letter', 'envelope', 'film', 'arrive', 'note', 'dark'];
const MARKUP = OWN.map(id => document.getElementById(id).outerHTML).join('\n'); // the page as written, before anything moves
let GOT = null, own = null, photoSrc = '', AR = null;

/* ---------- the photograph ---------- */
async function develop(file) { // any picture becomes a small warm black-and-white print
  const url = URL.createObjectURL(file); try {
    const i = new Image(); i.src = url; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight, r = clamp(w / h, .7, 1.5), sw = Math.min(w, h * r), sh = sw / r, k = Math.min(1, 960 / Math.max(sw, sh)), c = mkc(Math.round(sw * k), Math.round(sh * k)), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, (w - sw) / 2, (h - sh) * .38, sw, sh, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height), p = d.data, H = new Uint32Array(256), n = p.length / 4;
    for (let j = 0; j < p.length; j += 4) { const l = p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11; p[j] = l; H[l | 0]++; } let lo = 0, hi = 255, s = 0; while (lo < 100 && (s += H[lo]) < n * .008) lo++; s = 0; while (hi > 155 && (s += H[hi]) < n * .008) hi--;
    for (let j = 0, q = 0; j < p.length; j += 4, q++) { const X = (q % c.width) / c.width - .5, Y = (q / c.width | 0) / c.height - .5; let v = clamp((p[j] - lo) / (hi - lo)); v = mixn(v, v * v * (3 - 2 * v), .45) * (1 - .42 * (X * X + Y * Y)); const l = 24 + v * 210 + (Math.random() - .5) * 11; p[j] = l * 1.02 + 7; p[j + 1] = l * .965 + 3; p[j + 2] = l * .86; }
    x.putImageData(d, 0, 0); return c.toDataURL('image/jpeg', .84);
  } finally { URL.revokeObjectURL(url); }
}
async function makePrint(src) { // white border, deckled edge
  const i = new Image(); i.src = src; await i.decode(); const b = 36, w = i.naturalWidth + 2 * b, h = i.naturalHeight + 2 * b, c = mkc(w, h), x = c.getContext('2d'), k = Math.min(500 / w, 400 / h);
  x.beginPath(); const e = (ax, ay, bx, by, nx, ny, s) => { const n = Math.round(Math.hypot(bx - ax, by - ay) / 9); for (let j = 0; j < n; j++) { const o = (j % 2 ? 1 : 4.5) + 3.5 * hash(j, s); x.lineTo(ax + (bx - ax) * j / n + nx * o, ay + (by - ay) * j / n + ny * o); } }; e(0, 0, w, 0, 0, 1, 51); e(w, 0, w, h, -1, 0, 52); e(w, h, 0, h, 0, -1, 53); e(0, h, 0, 0, 1, 0, 54); x.closePath(); x.fillStyle = '#f2e9d5'; x.fill(); x.clip();
  x.drawImage(i, b, b); x.strokeStyle = 'rgba(60,36,14,.35)'; x.lineWidth = 1.5; x.strokeRect(b, b, w - 2 * b, h - 2 * b); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,240,205,.16)'); g.addColorStop(.42, 'rgba(255,240,205,0)'); g.addColorStop(1, 'rgba(40,18,4,.14)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  c.pw = w * k; c.ph = h * k; return c;
}
const tuckWord = () => { $('tuck').textContent = PRINT ? 'Take the photo out' : 'Tuck in a photo'; };
async function setPhoto(src) { photoSrc = src || ''; PRINT = src ? await makePrint(src) : null; try { src ? localStorage.setItem(PHOTO, src) : localStorage.removeItem(PHOTO); } catch { } tuckWord(); if (view() === 'letter') drawLetter(); }
async function choosePhoto(file) { if (!file) return; say('One moment'); try { await setPhoto(await develop(file)); live('slide', .8); say('The photo goes with the letter.'); if (innerWidth < 900) $('letter').scrollTo({ top: 1e5, behavior: calm.matches ? 'auto' : 'smooth' }); } catch (e) { console.error(e); say('That picture could not be opened. Please try a JPEG or PNG.', 5000); } }

/* ---------- sending ---------- */
const packet = () => ({ v: 1, text: st.text, to: st.to, from: st.from, paper: st.paper, ink: st.ink, stamp: st.stamp, wax: st.wax, date: Date.now(), photo: photoSrc });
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
    const url = new URL('open/#' + await toHash(p), document.baseURI).href; if (url.length < 6000) { if (touch && navigator.share) { try { await navigator.share({ url }); } catch (e) { if (e.name !== 'AbortError') throw e; } return; } await navigator.clipboard.writeText(url); say('The link is copied. Whoever has it can open the letter.', 6000); return; }
  } catch (e) { console.error(e); }
  say('One moment'); try { const f = await sealedFile(p); await save((p.to ? 'A letter for ' + p.to : 'A letter').replace(/[\\/:*?"<>|.]/g, '') + '.html', f, 'Saved. Send them this file; it opens in a browser.'); } catch (e) { console.error(e); say('The letter could not be sealed. Please try again.', 5000); }
}

/* ---------- a letter has come ---------- */
function checked(p) { // what came from outside is only ever words, numbers and one picture
  if (!p || p.v !== 1 || typeof p.text !== 'string') return null; const str = (s, n) => typeof s === 'string' ? s.slice(0, n) : '', num = (n, a, b) => clamp(Number.isFinite(n) ? n : 0, a, b), spot = (o, x0, x1, y0, y1) => o && typeof o === 'object' ? { x: num(o.x, x0, x1), y: num(o.y, y0, y1), r: num(o.r, -.8, .8) } : null;
  return { text: str(p.text, 1500), to: str(p.to, 24), from: str(p.from, 24), paper: Object.hasOwn(PAPERS, p.paper) ? p.paper : 'ivory', ink: Object.hasOwn(INKS, p.ink) ? p.ink : 'black', stamp: spot(p.stamp, 86, EW - 86, 103, EH - 103), wax: spot(p.wax, -24, 24, -24, 24), date: Number.isFinite(p.date) ? p.date : Date.now(), photo: typeof p.photo === 'string' && p.photo.length < 4e6 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.photo) ? p.photo : '' };
}
const play = (ms, f) => new Promise(ok => { if (calm.matches) { f(1); ok(); return; } const t0 = performance.now(), s = now => { const k = clamp((now - t0) / ms); f(k); k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); });
function bench(t = AR.t) { // the desk the envelope lies on, at the size of the window
  const c = $('post'), d = Math.min(2, devicePixelRatio || 1, 2200 / innerWidth), W = c.width = Math.round(innerWidth * d), H = c.height = Math.round(innerHeight * d); AR.x = c.getContext('2d'); const o = AR.post; AR.post = new Post(doc, st, st, W, H); AR.post.posted = true; if (o) { AR.post.broken = o.broken; AR.post.crumb = o.crumb; } AR.post.dy = 0; AR.t = t;
}
const show = (t, dy = 0) => { AR.t = t; AR.post.dy = dy; AR.post.draw(AR.x, $('post').width, $('post').height, t); };
async function arrive(p) {
  if (!GOT) own = { st, doc, print: PRINT, src: photoSrc }; GOT = p; body.dataset.got = ''; body.dataset.view = 'arrive'; st = { ...own.st, ...p }; doc = layout(st.text); try { PRINT = p.photo ? await makePrint(p.photo) : null; } catch { PRINT = null; } await replay();
}
async function replay() { // the envelope comes to rest on the desk, face up
  AR = { step: 'front', t: 0 }; bench(0); body.dataset.view = 'arrive'; const T = AR.post.T; $('come').textContent = GOT.to ? 'A letter has come for you, ' + GOT.to : 'A letter has come for you'; $('next').textContent = ''; body.classList.remove('dim'); turning = true; show(T.fly - .01, -$('post').height); live('slide', .7);
  await play(1100, k => show(AR.post.T.fly - .01, -$('post').height * (1 - easeOut(k)))); turning = false; $('next').textContent = 'Turn it over'; if (matchMedia('(pointer:fine)').matches) $('next').focus({ preventScroll: true });
}
async function onward() {
  if (turning || !AR) return; turning = true; const ready = audio(); try {
    if (AR.step === 'front') { live('slide', .7); $('come').textContent = $('next').textContent = ''; const q = () => AR.post.T.flip; await play(800, k => show(q() + .75 * (1 - k))); show(q() - .001); AR.step = 'back'; $('next').textContent = 'Break the seal'; return; }
    if (AR.step !== 'back') return; AR.step = 'open'; $('next').textContent = ''; await ready; live('press', .8, 1.7); live('paper', .4, 1.5); music();
    await play(620, k => { AR.post.broken = easeOut(k * 1.6); AR.post.crumb = k; show(AR.post.T.wax - .001); }); AR.post.crumb = 0; const T = AR.post.T, from = T.wax - .001, to = (T.photo ?? T.f1) - .01, cues = AR.post.sounds.filter(s => s[0] > to && s[0] < T.wax).map(s => [Math.min(s[0] + .75, from), s[1], s[2]]).sort((a, b) => b[0] - a[0]);
    await play((from - to) * 1000, k => { const t = from + (to - from) * k; while (cues.length && cues[0][0] >= t) { const q = cues.shift(); live(q[1], q[2]); } show(t); }); await wait(500);
    body.classList.add('dim'); await wait(360); body.dataset.view = 'letter'; drawLetter(); body.classList.remove('dim'); if (matchMedia('(pointer:fine)').matches) $('reply').focus({ preventScroll: true });
  } finally { turning = false; }
}
let tuneOut = null; function music() { if (!AC || AC.state !== 'running') return; tuneOut = AC.createGain(); tuneOut.gain.value = .8; tuneOut.connect(AC.destination); const p = pianoRoom(AC, tuneOut); for (const [t, n, g, r, q] of tune(.5, 20)) sound(AC, p, n, AC.currentTime + t, g, r, q); }
function writeBack() { // a fresh sheet, already addressed
  if (turning || busy) return; const g = GOT; GOT = null; AR = null; delete body.dataset.got; st = own.st; doc = own.doc; PRINT = own.print; photoSrc = own.src; tuckWord(); if (!st.text.trim()) { st.to = $('to').value = g.from; st.from = $('from').value = g.to; } persist(); if (tuneOut) { tuneOut.gain.setTargetAtTime(0, AC.currentTime, .5); tuneOut = null; } try { history.replaceState(null, '', /^http/.test(location.protocol) ? new URL('.', document.baseURI).href : location.pathname); } catch { } document.title = 'Ellsworth No. 5'; go('write');
}
async function mail() { // is there a letter in this file, or in this address?
  let p = null; const h = location.hash.slice(1); if (isLetter(h)) { try { p = checked(await fromHash(h)); } catch (e) { console.error(e); } if (!p) say(h[0] === 'l' && !window.DecompressionStream ? 'Please open this letter in an up-to-date Safari or Chrome.' : 'This letter arrived damaged. Please ask for it to be sent again.', 9000); } else if (window.LETTER && !GOT) p = checked(window.LETTER); if (p) await arrive(p); return !!p;
}
function bindLetter() {
  $('tuck').onclick = () => PRINT ? setPhoto(null) : $('pick').click(); $('pick').onchange = e => { const f = e.target.files[0]; e.target.value = ''; choosePhoto(f); }; $('send').onclick = sendLetter; $('next').onclick = onward; $('post').onclick = onward; $('again').onclick = () => { if (!turning) replay(); }; $('reply').onclick = writeBack; addEventListener('hashchange', () => { if (isLetter(location.hash.slice(1)) && !busy) mail(); });
}
