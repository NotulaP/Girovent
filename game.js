'use strict';
/* ---------- Catalogue ---------- */
const $ = s => document.querySelector(s), TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const RAR = { R: { base: 48, taux: 70.9, dup: 10 }, SR: { base: 58, taux: 24, dup: 25 }, SSR: { base: 70, taux: 5, dup: 100 }, UR: { base: 82, taux: .1, dup: 300 } };
const ORDER = ['R', 'SR', 'SSR', 'UR'];
const TYPES = { A: ['Attaque', [1.3, .9, .87, 1.05], 'Trois charges sur l’adversaire'], D: ['Défense', [.88, 1.28, .98, .78], 'Bouclier qui renvoie les chocs'], E: ['Endurance', [.85, .95, 1.3, .85], 'Regagne de la rotation en aspirant'], Q: ['Équilibre', [1.05, 1.05, 1.05, .98], 'Onde de choc qui repousse'] };
// Correctif d'équilibrage par type, réglé par simulation (invisible sur les fiches).
const BAL = { A: 1, D: .985, E: 1.03, Q: 1 };
const TOPS = [];
REGIONS.forEach((r, ri) => ORDER.forEach(rar => r.tops[rar].forEach(s => {
  const [nom, type, ulti] = s.split('|'); TOPS.push({ id: TOPS.length, nom, type, ulti, rar, ri, dir: (TOPS.length * 7 % 5) < 2 ? -1 : 1 });
})));
// Pièces du Labo : LABP[id] = { k: pièce concernée, type, ...données du pack }
const LABP = {}, fam = id => +id.split('-')[1] || 0;
for (const x of LAB.layers) LABP[x.id] = { ...x, k: 'anneau', ty: { attaque: 'A', 'défense': 'D', defense: 'D', endurance: 'E' }[x.type] || 'Q' };
for (const x of LAB.discs) LABP[x.id] = { ...x, k: 'roue', ty: /Light/.test(x.name) ? 'A' : /Heavy/.test(x.name) ? 'D' : 'Q' };
for (const x of LAB.frames) LABP[x.id] = { ...x, k: 'cadre', ty: 'D' };
for (const x of LAB.drivers) LABP[x.id] = { ...x, k: 'pointe', ty: { flat: 'A', ball: 'D' }[x.tip] || 'E' };
for (const p of LAB.presets) { const t = TOPS.find(t => t.nom === p.name); if (t) t.lab = { anneau: p.layer, roue: p.disc, cadre: p.frame, pointe: p.driver }; }
// Pièce du Labo montée à cet emplacement, s'il y en a une.
const labOf = (t, k) => { const v = t.c && t.c[k]; if (typeof v === 'string') return LABP[v]; const o = v != null ? TOPS[v] : t; return o.lab && LABP[o.lab[k]]; };
const BASIC = { id: -1, nom: 'Toupie de bois', rar: 'R', type: 'Q', ri: 0, dir: 1 };
const byName = n => TOPS.find(t => t.nom === n);
/* Pièces : t.c = { boulon, anneau, roue, pointe : id de la toupie d'où vient la pièce ; axe : 0 bas, 1 moyen, 2 haut ; cm, ca, cb : couleurs }.
   Sans t.c, la toupie est d'origine. Le type et l'ulti restent ceux de la toupie. */
const PIECES = [['boulon', 'Boulon'], ['anneau', 'Anneau'], ['roue', 'Roue'], ['cadre', 'Cadre'], ['axe', 'Axe'], ['pointe', 'Pointe']], AXES = ['Bas', 'Moyen', 'Haut'];
const METAUX = ['#c3ced6', '#ffd873', '#3a4248', '#d98252', '#e0402a', '#4a8fe0'], TEINTES = ['#ff4b2b', '#ffc93c', '#4f9d3a', '#1fa7a0', '#2456c9', '#8b4fd0', '#ff4f9a', '#f6efdd', '#1b1d26'];
const stats = (t, lv) => {
  const c = t.c || {}, g = k => { if (typeof c[k] === 'string') return TYPES[LABP[c[k]].ty][1].map(m => 54 * m); const o = c[k] != null ? TOPS[c[k]] : t; return TYPES[o.type][1].map(m => RAR[o.rar].base * m); }, ro = g('roue'), an = g('anneau'), bo = g('boulon'), po = g('pointe'), ax = c.axe ?? 1;
  return [ro[0] * .6 + an[0] * .4, (ro[1] * .6 + bo[1] * .4) * (typeof c.cadre === 'string' && c.cadre !== 'FR-none' ? 1.03 : 1) * [1.06, 1, .95][ax], po[2] * .6 + an[2] * .4, po[3] * [.95, 1, 1.06][ax]].map(v => Math.round(v * (1 + .03 * (lv - 1))));
};
const withC = (t, c) => c && Object.keys(c).length ? { ...t, c, key: 'c' + t.id + JSON.stringify(c) } : t;
const built = id => withC(TOPS[id], S.own[id] && S.own[id].c);
function cleanC(c) { const o = {}; if (c && typeof c === 'object') { for (const k of ['boulon', 'anneau', 'roue', 'pointe']) if (Number.isInteger(c[k]) && TOPS[c[k]]) o[k] = c[k]; for (const k of ['anneau', 'roue', 'pointe', 'cadre']) if (typeof c[k] === 'string' && Object.hasOwn(LABP, c[k]) && LABP[c[k]].k === k) o[k] = c[k]; if (typeof c.ca === 'string' && /^#[0-9a-f]{6}$/i.test(c.ca)) o.ca = c.ca; for (const [k, n] of [['axe', 3], ['cm', METAUX.length], ['ca', TEINTES.length], ['cb', TEINTES.length]]) if (Number.isInteger(c[k]) && c[k] >= 0 && c[k] < n) o[k] = c[k]; } return o; }

/* ---------- Sauvegarde ---------- */
const KEY = 'girovent1', today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
let S = { gems: 1200, own: { 0: { lv: 1, xp: 0 } }, eq: 0, prog: 0, multi: 0, day: '', daily: {}, son: true, nom: '' };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.own) S = Object.assign(S, o); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} $('#gems').textContent = S.gems.toLocaleString('fr-FR'); };
const MISSIONS = [['duel', 3, 'Jouer 3 duels', 150], ['ulti', 2, 'Déclencher 2 ultis', 100], ['pull', 1, 'Faire 1 invocation', 100]];
let bonus = 0;
if (S.day !== today()) { S.day = today(); S.daily = {}; S.gems += bonus = 200; }
function mission(k) { S.daily[k] = (S.daily[k] || 0) + 1; const m = MISSIONS.find(m => m[0] === k); if (S.daily[k] === m[1]) S.gems += m[3]; save(); }

/* ---------- Son ---------- */
let AC; const ac = () => { try { AC = AC || new (window.AudioContext || webkitAudioContext)(); AC.resume(); } catch (e) {} };
addEventListener('pointerdown', ac);
function snd(kind, p = 1) {
  if (!AC || !S.son) return; const t = AC.currentTime, g = AC.createGain(); g.connect(AC.destination);
  if (kind === 'hit') for (const f of [1900, 2740, 4130]) { const o = AC.createOscillator(), h = AC.createGain(); o.type = 'triangle'; o.frequency.value = f * (.9 + Math.random() * .2); h.gain.setValueAtTime(.05 * p, t); h.gain.exponentialRampToValueAtTime(.0004, t + .22); o.connect(h).connect(AC.destination); o.start(t); o.stop(t + .23); }
  else if (kind === 'rip' || kind === 'wind') {
    const d = kind === 'rip' ? .35 : 1.1, b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (kind === 'rip' ? (i % 420 < 160 ? 1 : .1) : 1);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3200, t + d);
    g.gain.setValueAtTime(.3 * p, t); g.gain.linearRampToValueAtTime(0, t + d); s.connect(f).connect(g); s.start(t);
  } else { const o = AC.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(kind === 'go' ? 880 : kind === 'win' ? 660 : 440, t); if (kind === 'win') o.frequency.linearRampToValueAtTime(1320, t + .4); g.gain.setValueAtTime(.05, t); g.gain.linearRampToValueAtTime(0, t + (kind === 'tic' ? .12 : .45)); o.connect(g); o.start(t); o.stop(t + .5); }
}

/* ---------- Dessin des toupies ---------- */
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const frac = x => x - Math.floor(x);
const OUT = [
  a => 1 - .26 * frac(a), a => .78 + .22 * Math.abs(Math.sin(a * Math.PI)), a => .8 + .2 * clamp(Math.sin(a * TAU) * 3 + .5, 0, 1),
  a => .72 + .28 * frac(a) ** 2.2, a => .74 + .26 * (1 - Math.sqrt(frac(a))), a => 1 - .2 * clamp(1 - Math.abs(frac(a) - .5) * 9, 0, 1), a => .82 + .11 * Math.sin(a * TAU) + .07 * Math.sin(a * TAU * 2 + 1)];
function poly(c, r, n, f, off = 0) { c.beginPath(); for (let i = 0; i <= 360; i++) { const a = i / 360 * TAU, q = r * f(a / TAU * n); c.lineTo(Math.cos(a + off) * q, Math.sin(a + off) * q); } c.closePath(); }
function glyph(c, k, r) {
  c.lineWidth = r * .2; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (k === 'swirl') for (let i = 0; i < 60; i++) { const a = i / 60 * 11, q = r * i / 62; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  else if (k === 'dune') { for (const y of [-.35, .1, .55]) { c.moveTo(-r * .7, r * y); c.quadraticCurveTo(-r * .2, r * (y - .6), r * .1, r * y); c.quadraticCurveTo(r * .4, r * (y - .3), r * .7, r * y); } }
  else if (k === 'snow') for (let i = 0; i < 6; i++) { const a = i * TAU / 6, x = Math.cos(a), y = Math.sin(a); c.moveTo(0, 0); c.lineTo(x * r * .85, y * r * .85); c.moveTo(Math.cos(a - .4) * r * .8, Math.sin(a - .4) * r * .8); c.lineTo(x * r * .5, y * r * .5); c.lineTo(Math.cos(a + .4) * r * .8, Math.sin(a + .4) * r * .8); }
  else if (k === 'leaf') { c.moveTo(-r * .7, r * .7); c.quadraticCurveTo(-r * .8, -r * .6, r * .7, -r * .7); c.quadraticCurveTo(r * .6, r * .8, -r * .7, r * .7); c.lineTo(r * .2, -r * .2); }
  else if (k === 'flame') { c.moveTo(0, -r * .9); c.bezierCurveTo(r * .9, 0, r * .7, r * .8, 0, r * .8); c.bezierCurveTo(-r * .9, r * .8, -r * .6, -r * .1, -r * .2, 0); c.quadraticCurveTo(-r * .1, -r * .4, 0, -r * .9); }
  else if (k === 'bolt') { c.moveTo(r * .3, -r * .85); c.lineTo(-r * .45, r * .1); c.lineTo(r * .4, -r * .05); c.lineTo(-r * .3, r * .85); }
  else if (k === 'drop') { c.moveTo(0, -r * .85); c.bezierCurveTo(r, r * .3, r * .5, r * .85, 0, r * .85); c.bezierCurveTo(-r * .5, r * .85, -r, r * .3, 0, -r * .85); }
  else if (k === 'atom') { for (let i = 0; i < 3; i++) { c.moveTo(Math.cos(i * TAU / 6) * r * .9, Math.sin(i * TAU / 6) * r * .9); c.ellipse(0, 0, r * .9, r * .36, i * TAU / 6, 0, TAU); } }
  else { c.ellipse(0, 0, r * .9, r * .5, 0, 0, TAU); c.moveTo(r * .2, 0); c.arc(0, 0, r * .2, 0, TAU); }
  c.stroke();
}
const cache = {}, customs = [];
// Paramètres de forme d'une pièce, déduits de la toupie dont elle vient.
function part(t, k) {
  const o = t.c && typeof t.c[k] === 'number' ? TOPS[t.c[k]] : t, lb = labOf(t, k), wood = o.id < 0, i = o.id + 1, reg = REGIONS[o.ri]; let [A, B, C] = reg.pal; if (wood) [A, B, C] = ['#b98a56', '#7b5230', '#e8c795']; else if (i % 3 === 1) [A, B] = [B, A];
  if (lb && k === 'anneau') { A = TEINTES[fam(lb.id) * 5 % TEINTES.length]; C = lb.accent || '#e4b84f'; } if (lb && k === 'pointe') C = lb.color;
  if (t.c && k === 'anneau' && t.c.ca != null) A = typeof t.c.ca === 'string' ? t.c.ca : TEINTES[t.c.ca]; if (t.c && k === 'boulon' && t.c.cb != null) B = TEINTES[t.c.cb];
  if (lb) { const L = lb.lobes || 6, q = OUT[fam(lb.id) % 7], rad = Math.min(1, (lb.radius || 1.17) * .8); // formes du pack, ramenées à l'échelle du jeu
    return { lab: lb, wood: false, A, B, C, lvl: 1, n1: k === 'roue' ? 3 + fam(lb.id) % 6 : L, n2: L, f1: a => rad * (.86 + .14 * q(a)), f2: a => { const u = frac(a) * 4; return u < 1 ? .92 + .26 * u : u < 2 ? 1.18 : u < 3 ? 1.18 - .26 * (u - 2) : .92; }, f3: OUT[6], glyph: reg.glyph, type: lb.ty, metal: t.c && t.c.cm != null ? METAUX[t.c.cm] : lb.color }; }
  return { wood, A, B, C, lvl: wood ? 0 : ORDER.indexOf(o.rar), n1: wood ? 6 : 3 + i * 5 % 6, n2: wood ? 3 : 2 + i * 3 % 5, f1: OUT[wood ? 5 : i * 3 % 7], f2: OUT[wood ? 1 : (i * 5 + 2) % 7], f3: OUT[(i + 3) % 7], glyph: reg.glyph, type: o.type, metal: t.c && k === 'roue' && t.c.cm != null ? METAUX[t.c.cm] : null };
}
function sprite(t) {
  const key = t.key ?? t.id; if (cache[key]) return cache[key];
  if (t.key) { customs.push(key); if (customs.length > 8) delete cache[customs.shift()]; }
  const Z = 256, m = Z / 2, R = 120, base = mk(Z), c = base.getContext('2d'), ro = part(t, 'roue'), an = part(t, 'anneau'), bo = part(t, 'boulon'), { A, C } = an, B = bo.B, G2 = bo.C;
  const lin = (a, b) => { const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const cone = cols => { if (!c.createConicGradient) return lin(cols[0], cols[1]); const g = c.createConicGradient(.6, 0, 0); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, cols[k % 2]); return g; };
  c.translate(m, m); c.lineJoin = 'round';
  poly(c, R, ro.n1, ro.f1); c.fillStyle = cone(ro.metal ? [shade(ro.metal, .3), shade(ro.metal, -.35)] : ro.wood ? ['#a87643', '#8a5c32'] : ro.lvl === 3 ? ['#fff2c4', '#c98d22'] : ro.lvl === 2 ? ['#f3f6f8', '#8795a0'] : ['#c3ccd1', '#66737c']); c.fill(); c.lineWidth = 5; c.strokeStyle = '#0b1518'; c.stroke();
  poly(c, R * .8, an.n2 * (an.lvl > 1 ? 2 : 1), an.f2, .5); c.fillStyle = lin(shade(A, .3), shade(A, -.35)); c.fill(); c.lineWidth = 4; c.stroke();
  if (an.lvl) { poly(c, R * .62, an.n1, an.f3, 1.1); c.fillStyle = lin(shade(C, .25), shade(C, -.2)); c.fill(); c.stroke(); }
  for (let k = 0; k < an.n2 * 2; k++) { const a = k / (an.n2 * 2) * TAU + .3; c.save(); c.rotate(a); c.beginPath(); c.ellipse(R * .56, 0, 9, 4 + an.lvl * 1.6, 0, 0, TAU); c.fillStyle = an.lvl > 1 ? shade(C, .5) : '#0b1518'; c.fill(); c.lineWidth = 2; c.stroke(); c.restore(); }
  c.beginPath(); c.arc(0, 0, R * .4, 0, TAU); c.fillStyle = bo.wood ? '#6b4526' : lin('#eef2f3', '#5e6a72'); c.fill(); c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(0, 0, R * .32, 0, TAU); c.fillStyle = lin(shade(B, .15), shade(B, -.4)); c.fill(); c.lineWidth = 3; c.stroke();
  c.strokeStyle = bo.wood ? '#e8c795' : bo.lvl === 3 ? '#ffe9a6' : G2; if (!bo.wood && Math.abs(lum(B) - lum(c.strokeStyle)) < 60) c.strokeStyle = lum(B) > 130 ? '#12262b' : '#ffffff'; glyph(c, bo.glyph, R * .22);
  const blur = mk(Z), b = blur.getContext('2d'); b.translate(m, m); for (let k = 0; k < 36; k++) { b.rotate(TAU / 36); b.globalAlpha = 1 / (k + 1); b.drawImage(base, -m, -m); }
  const side = mk(Z), s = side.getContext('2d'); s.drawImage(base, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = shade(A, -.65); s.fillRect(0, 0, Z, Z);
  return cache[key] = { base, blur, side, col: lum(A) > 60 ? A : C, C };
}
const lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; };
function drawTop(c, t, x, y, r, ang, spin, tilt = 1, thick = 0) {
  if (glInit()) return top3(c, t, x, y, r, ang, spin, tilt); // sinon, repli en 2D
  const s = sprite(t), k = r / 120 * 256, bl = clamp((spin - 12) / 45, 0, .82);
  c.save(); c.translate(x, y);
  for (let i = thick; i > 0; i -= 3) { c.save(); c.translate(0, i); c.scale(1, tilt); c.rotate(ang); const q = k * (1 - .45 * i / thick); c.drawImage(s.side, -q / 2, -q / 2, q, q); c.restore(); }
  c.scale(1, tilt); c.save(); c.rotate(ang); c.drawImage(s.base, -k / 2, -k / 2, k, k); if (bl) { c.globalAlpha *= bl; c.drawImage(s.blur, -k / 2, -k / 2, k, k); } c.restore();
  c.globalAlpha *= .2; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-r * .3, -r * .38, r * .42, r * .2, -.7, 0, TAU); c.fill(); c.restore();
}
const thumbs = {};
function thumb(e) { const lb = LABP[e.dataset.t], id = lb ? e.dataset.t : +e.dataset.t, p = e.dataset.p, t = lb ? withC(TOPS[0], { [p]: id }) : id < 0 ? BASIC : e.dataset.m ? built(id) : TOPS[id], key = p ? p + id : t.key ?? id; if (thumbs[key]) return thumbs[key]; const c = mk(200), x = c.getContext('2d');
  if (p && glInit()) top3(x, p === 'axe' ? withC(TOPS[0], { axe: id }) : t, 100, 100, 88, .3, 0, .6, 0, p); else drawTop(x, p === 'axe' ? TOPS[0] : t, 100, 100, 88, .3, 0, .8); return thumbs[key] = c; }
// quelques vignettes par image pour ne pas figer l'écran
function paint(root) { const l = [...root.querySelectorAll('canvas[data-t]')]; (function go() { const t0 = performance.now(); while (l.length && performance.now() - t0 < 14) { const e = l.shift(); if (!e.isConnected) continue; e.width = e.height = 200; e.getContext('2d').drawImage(thumb(e), 0, 0); } if (l.length) requestAnimationFrame(go); })(); }

/* ---------- Canvas plein écran et lanceur ---------- */
const cv = $('#cv'), cx = cv.getContext('2d'); let W = 0, H = 0, loop = null, last = 0;
// Duels en paysage : si le téléphone est tenu droit, l'écran de jeu est tourné de 90°.
let LAND = false, ROT = false;
const loc = e => ROT ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
function size() { const d = Math.min(2, devicePixelRatio || 1), o = $('#over'); ROT = LAND && innerHeight > innerWidth; W = ROT ? innerHeight : innerWidth; H = ROT ? innerWidth : innerHeight; o.classList.toggle('land', LAND); o.style.cssText = ROT ? `inset:0 auto auto 0;width:${W}px;height:${H}px;transform-origin:0 0;transform:translateX(${H}px) rotate(90deg)` : ''; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); if (B) B.floor = null; }
let B = null; addEventListener('resize', () => { if (!$('#over').hidden) size(); });
function run(f) { loop = f; last = performance.now(); requestAnimationFrame(function go(n) { if (loop !== f) return; const dt = Math.min(.033, (n - last) / 1000); last = n; f(dt); if (loop === f) requestAnimationFrame(go); }); }
const open = land => { LAND = !!land; $('#over').hidden = false; size(); }, close = () => { loop = null; D = null; if (B) freeArena(B.mesh); B = null; P = null; $('#over').hidden = true; };
const msg = (s = '', c = '#f6efdd') => { $('#msg').textContent = s; $('#msg').style.color = c; };

let P = null; // lanceur en cours : {t, pull, max, cb}
function puller(t, cb) { P = { t, pull: 0, len: Math.min(230, H * .28), v: 0, cb, ang: 0, id: null }; }
function fire(v) { if (!P || P.done) return; P.done = true; snd('rip'); const cb = P.cb; P = null; cb(clamp(Math.round(34 + v * 26), 30, 100)); }
function drawPuller(dt, flip) {
  if (!P) return; if (P.id === null) P.pull *= .8; P.ang += P.pull * dt * .4;
  const c = cx, x = W / 2, y = H * (LAND ? .43 : .5), s = Math.min(1, W / 420, H / 520);
  c.save(); if (flip) { c.translate(W, H); c.rotate(Math.PI); }
  c.translate(x, y); c.scale(s, s);
  const p = P.pull / s;
  c.fillStyle = '#d9d2bd'; c.fillRect(74, -60 + p * .9, 16, 150); c.fillStyle = '#8d8770'; for (let i = 0; i < 15; i++) c.fillRect(74, -56 + p * .9 + i * 10, 7, 5);
  c.fillStyle = '#04242a'; c.beginPath(); c.roundRect(-106, -106, 212, 196, 46); c.fill();
  c.fillStyle = '#ff4b2b'; c.beginPath(); c.roundRect(-100, -100, 200, 180, 42); c.fill(); c.fillStyle = '#c42f14'; c.beginPath(); c.roundRect(62, -100, 38, 180, 18); c.fill();
  c.fillStyle = '#f6efdd'; c.beginPath(); c.arc(-14, -10, 80, 0, TAU); c.fill(); c.fillStyle = '#07363d'; c.beginPath(); c.arc(-14, -10, 72, 0, TAU); c.fill();
  drawTop(c, P.t, -14, -10, 64, P.ang, 0, .9);
  c.lineWidth = 15; c.strokeStyle = '#04242a'; c.beginPath(); c.arc(82, 116 + p * .9, 27, 0, TAU); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#f6efdd'; c.stroke();
  if (P.id === null) { const k = performance.now() / 900 % 1; c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); const yy = 165 + k * 50; c.moveTo(66, yy); c.lineTo(82, yy + 16); c.lineTo(98, yy); c.stroke(); }
  c.restore();
}
/* ---------- Entrées ---------- */
cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId); if (D) return dialTap(); if (B && B.duel) return duelTap(B.two && e.clientY < H / 2 ? 1 : 0);
  if (P && P.id === null) { P.id = e.pointerId; P.y0 = P.ly = loc(e).y; P.lt = e.timeStamp; P.v = 0; P.s = B && B.turn === 1 && B.two ? -1 : 1; }
  else if (B && B.on) { const i = B.two && e.clientY < H / 2 ? 1 : 0; B.ptr[e.pointerId] = { i, ...loc(e) }; }
});
cv.addEventListener('pointermove', e => {
  if (P && P.id === e.pointerId) {
    const y = loc(e).y; P.pull = clamp((y - P.y0) * P.s, 0, P.len); const dt = e.timeStamp - P.lt;
    if (dt > 4) { P.v = Math.max(P.v * .75, (y - P.ly) * P.s / dt); P.ly = y; P.lt = e.timeStamp; }
    if (P.pull >= P.len) fire(P.v);
  } else if (B && B.ptr[e.pointerId]) { const p = B.ptr[e.pointerId], l = loc(e), dx = l.x - p.x, dy = l.y - p.y, d = Math.hypot(dx, dy); if (d > 6) { const q = Math.min(1, d / 50); B.t[p.i].raw = [dx / d * q, dy / d * q]; } }
});
const up = e => { if (P && P.id === e.pointerId) { if (P.pull > 45) fire(P.v); else P.id = null; } if (B && B.ptr[e.pointerId]) { B.t[B.ptr[e.pointerId].i].raw = [0, 0]; delete B.ptr[e.pointerId]; } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
const keys = {}; addEventListener('keydown', e => { if ($('#over').hidden || !$('#dlg').hidden) return; keys[e.key] = 1; if (e.key === ' ' && !e.repeat) { e.preventDefault(); if (D) dialTap(); else if (P) fire(1.9); else if (B && B.duel) duelTap(0); else press(0); } if (e.key === 'Shift' && !e.repeat) esq(0); if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); ulti(0); } steerKeys(); });
addEventListener('keyup', e => { delete keys[e.key]; steerKeys(); });
function steerKeys() { if (B && B.on) { const x = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0), y = (keys.ArrowDown || 0) - (keys.ArrowUp || 0), d = Math.hypot(x, y) || 1; B.t[0].raw = [x / d, y / d]; } }
const esq = i => { if (B && B.duel) duelTap(i); else if (B && B.on && !B.t[i].ai) dodge(B, B.t[i], B.t[1 - i]); };
const press = i => { if (B && B.duel) duelTap(i); else if (B && B.on && !B.t[i].ai) attack(B, B.t[i]); };
for (const i of [0, 1]) { $('#u' + i).addEventListener('pointerdown', () => B && B.duel ? duelTap(i) : ulti(i)); $('#a' + i).addEventListener('pointerdown', () => press(i)); $('#e' + i).addEventListener('pointerdown', () => esq(i)); }

/* ---------- Physique : arène de rayon 300 ---------- */
const AR = 300, TR = 36, GATES = [Math.PI / 6, Math.PI * 5 / 6, Math.PI * 1.5], GW = .2;
// hp = vie (0 = défaite), pow = force du lancer, atkT = attaque en cours, air = retour en jeu après une sortie
function fighter(t, lv, x, y) { const s = stats(t, lv).map(v => 62 * (v / 62) ** .24 * BAL[t.type]), hp = 55 + s[2] * .75; return { t, lv, atk: s[0], def: s[1], end: s[2], vit: s[3], x, y, vx: 0, vy: 0, hp, max: hp, pow: 60, spin: 60, ang: 0, ch: 0, in: [0, 0], fx: 0, dash: 0, atkT: 0, cd: 0, dodge: 0, dcd: 0, air: 0, trail: [], wait: .8 + Math.random() }; }
function attack(b, a) { if (a.cd > 0 || a.air > 0) return false; a.atkT = .95; a.cd = 1.9; b.ev('atk', a); return true; }
// Esquive : boost sur le côté, intouchable un court instant. Réussie face à une attaque, elle la casse et charge l'ulti.
function dodge(b, a, o) {
  if (a.dcd > 0 || a.air > 0) return false; const d = dist(a, o) || 1, ux = (o.x - a.x) / d, uy = (o.y - a.y) / d; let nx = -uy, ny = ux;
  const w = Math.hypot(a.in[0], a.in[1]) > .3 && Math.hypot(a.x, a.y) < 170 ? a.in[0] * nx + a.in[1] * ny : -(a.x * nx + a.y * ny); if (w < 0) { nx = -nx; ny = -ny; }
  a.vx = nx * 640 + a.vx * .2; a.vy = ny * 640 + a.vy * .2; a.dodge = .42; a.dcd = 2.4; a.atkT = 0; const ok = !(o.air > 0) && d < 210 && (o.atkT > 0 || o.fx > 0 && o.t.type === 'A'); if (ok) { o.atkT = Math.min(o.atkT, .12); a.ch = Math.min(1, a.ch + .1); } b.ev('dodge', { a, ok }); return true;
}
function hurt(b, z, n, x, y) { z.hp -= n; if (n > 2) b.ev('dmg', { n, x, y, z }); }
function step(b, dt) {
  const [p, q] = b.t; b.time += dt;
  b.t.forEach((a, i) => {
    const o = b.t[1 - i]; if (a.ai) brain(b, a, o, dt);
    a.spin = a.pow * (.35 + .65 * clamp(a.hp / a.max, 0, 1)); a.cd -= dt; a.dcd -= dt; a.dodge -= dt; if (b.time > 70) a.hp -= dt * 1.5; // évite les duels sans fin
    a.ang += a.t.dir * (4 + a.spin * .34) * dt; a.ch = Math.min(1, a.ch + dt / 17);
    if (a.air > 0) { a.air -= dt * 1.6; if (a.air <= 0) b.ev('land', a); return; }
    const d0 = dist(a, o) || 1, ux = (o.x - a.x) / d0, uy = (o.y - a.y) / d0, k = clamp(a.spin / 100, .25, 1), sp = .6 + a.vit / 130;
    if (a.atkT > 0 && !o.air) { a.atkT -= dt; const s = a.vx * -uy + a.vy * ux; a.vx += (ux * 1500 * sp + uy * s * 5) * dt; a.vy += (uy * 1500 * sp - ux * s * 5) * dt; } // suit l'adversaire
    if (a.fx > 0) { a.fx -= dt;
      if (a.t.type === 'E' && !o.air) { a.hp = Math.min(a.max, a.hp + 2.2 * dt); if (d0 < 260) { o.hp -= 3.6 * dt; o.vx -= ux * 260 * dt; o.vy -= uy * 260 * dt; } }
      if (a.t.type === 'A') { a.dash -= dt; if (a.dash <= 0) { a.dash = .75; a.vx = ux * 760; a.vy = uy * 760; b.ev('dash', a); } } }
    const w = 200 * k * a.t.dir, r = Math.hypot(a.x, a.y) || 1, c = a.atkT > 0 ? .4 : 1.7;
    a.vx += (-a.x * c - a.y / r * w + a.in[0] * 620 * sp) * dt; a.vy += (-a.y * c + a.x / r * w + a.in[1] * 620 * sp) * dt;
    const fr = Math.exp(-1.15 * dt); a.vx *= fr; a.vy *= fr; a.x += a.vx * dt; a.y += a.vy * dt;
    const d = Math.hypot(a.x, a.y), lim = AR - TR;
    if (d > lim) { const nx = a.x / d, ny = a.y / d, v = a.vx * nx + a.vy * ny, an = Math.atan2(ny, nx);
      if (v > 330 && !(a.dodge > 0) && GATES.some(g => Math.abs(Math.atan2(Math.sin(an - g), Math.cos(an - g))) < GW)) { hurt(b, a, 9, a.x, a.y); b.ev('gate', a); a.x = (o.x > 0 ? -1 : 1) * 110; a.y = 0; a.vx = a.vy = a.atkT = 0; a.air = 1; a.trail = []; }
      else { a.x = nx * lim; a.y = ny * lim; if (v > 0) { a.vx -= 1.7 * v * nx; a.vy -= 1.7 * v * ny; if (v > 160) b.ev('wall', a); } } }
  });
  b.cd -= dt; const d = dist(p, q) || 1;
  if (d < TR * 2 && !(p.air > 0) && !(q.air > 0) && !(p.dodge > 0) && !(q.dodge > 0)) {
    const nx = (q.x - p.x) / d, ny = (q.y - p.y) / d, o = (TR * 2 - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
    const rel = Math.max(0, (p.vx - q.vx) * nx + (p.vy - q.vy) * ny), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    if (b.cd <= 0) { b.cd = .16;
      if (p.atkT > 0 && q.atkT > 0 && !(p.fx > 0) && !(q.fx > 0) && !(b.lock > b.time)) { b.lock = b.time + 9; if (b.ev('clash', { x: mx, y: my, nx, ny })) return; } // les deux attaquent : duel
      const kick = 110 + rel * .8;
      const hit = (a, z, s) => { const sh = z.fx > 0 && z.t.type === 'D', ul = a.fx > 0 && a.t.type === 'A', m = clamp(a.atk / (z.def + 25), .3, 2.2) * (.8 + a.pow * .004);
        hurt(b, z, (a.atkT > 0 ? 13 : ul ? 11 : 1.3) * m * (sh ? .15 : 1) * (a.fx > 0 && a.t.type === 'D' ? 2.2 : 1), z.x, z.y);
        const w = kick * (a.atkT > 0 || ul ? 1.7 : .8) * (sh ? .25 : 1); z.vx += nx * w * s; z.vy += ny * w * s; const tv = 70 * a.t.dir * s; z.vx += -ny * tv; z.vy += nx * tv; if (a.atkT > 0) a.ch = Math.min(1, a.ch + .05); };
      const pa = p.atkT > 0, qa = q.atkT > 0; hit(p, q, 1); hit(q, p, -1); if (pa) p.atkT = 0; if (qa) q.atkT = 0;
      b.ev('hit', { x: mx, y: my, p: pa || qa ? 1.3 : clamp(rel / 500, .2, .8) }); }
  }
  if (!b.over && (p.hp <= 0 || q.hp <= 0)) b.end(p.hp > q.hp ? 0 : 1);
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function brain(b, a, o, dt) {
  if (!(o.atkT > 0)) a.saw = 0; else if (!a.saw && dist(a, o) < 190) { a.saw = 1; if (Math.random() < Math.min(.5, .08 + a.lv * .024)) dodge(b, a, o); }
  a.wait -= dt; if (a.wait > 0) return; a.wait = .35 + Math.random() * .8 - Math.min(.25, a.lv * .012); const d = dist(a, o) || 1, m = Math.hypot(a.x, a.y) || 1;
  if (a.ch >= 1 && (d < 240 || a.t.type === 'E') && Math.random() < .6) return void useUlti(b, a, o);
  if (Math.random() < .62) attack(b, a); const f = o.atkT > 0 && Math.random() < .5; a.in = f ? [(o.y - a.y) / d * .8, -(o.x - a.x) / d * .8] : [-a.x / m * .3, -a.y / m * .3];
}
function useUlti(b, a, o) {
  if (a.ch < 1 || a.air > 0 || o.air > 0) return false; a.ch = 0; a.fx = { A: 2.9, D: 3.2, E: 3.6, Q: .6 }[a.t.type]; a.dash = .2;
  if (a.t.type === 'Q') { const d = dist(a, o) || 1, f = clamp(1.25 - d / 700, .5, 1.1); o.vx += (o.x - a.x) / d * 640 * f; o.vy += (o.y - a.y) / d * 640 * f; hurt(b, o, 13 * f * clamp(a.atk / (o.def + 25), .5, 1.6), o.x, o.y); }
  b.ev('ulti', a); return true;
}
function ulti(i) { if (B && B.on && !B.over && !B.t[i].ai && useUlti(B, B.t[i], B.t[1 - i]) && i === 0) mission('ulti'); }

/* ---------- Combat à l'écran ---------- */
let D = null; // jauge de timing : 3 touches avant de tirer le cordon
const ZONE = [.34, .26, .19];
function dial(t, cb) { D = { t, cb, n: 0, sum: 0, k: Math.random() * 6, pos: 0, z: 0, ang: 0, left: 5, note: 0 }; D.z = Math.random() - .5; }
function dialTap() { if (!D) return; const e = Math.abs(D.pos - D.z), w = ZONE[D.n], q = e < w * .4 ? 1 : e < w ? .65 : 0; D.sum += q; msg(q === 1 ? 'Parfait' : q ? 'Bien' : 'Raté', q === 1 ? '#ffc93c' : q ? '#f6efdd' : '#ff4b2b'); snd(q ? 'go' : 'tic'); D.n++; D.left = 5; D.z = (Math.random() - .5) * 1.3; if (D.n === 3) { const c = D.cb, v = D.sum / 3; D = null; c(v); } }
function drawDial(dt, flip) {
  if (!D) return; D.left -= dt; if (D.left <= 0) return dialTap(); D.k += dt * (2.5 + D.n * .8); D.pos = Math.sin(D.k); D.ang += dt * (2 + D.sum * 14);
  const c = cx, R = Math.min(150, W * .36, H * .29), A = v => -Math.PI / 2 + v * 1.25; c.save(); if (flip) { c.translate(W, H); c.rotate(Math.PI); } c.fillStyle = '#04242ab0'; c.fillRect(-W, -H, W * 3, H * 3); c.translate(W / 2, H * (LAND ? .62 : .52));
  drawTop(c, D.t, 0, 14, R * .52, D.ang, D.sum * 25, .75);
  c.lineCap = 'butt'; c.lineWidth = 26; c.strokeStyle = '#0d4a53'; c.beginPath(); c.arc(0, 0, R, A(-1.08), A(1.08)); c.stroke(); const w = ZONE[D.n];
  c.strokeStyle = '#f6efdd'; c.beginPath(); c.arc(0, 0, R, A(D.z - w), A(D.z + w)); c.stroke(); c.strokeStyle = '#ffc93c'; c.beginPath(); c.arc(0, 0, R, A(D.z - w * .4), A(D.z + w * .4)); c.stroke();
  c.save(); c.rotate(A(D.pos)); c.fillStyle = '#ff4b2b'; c.beginPath(); c.moveTo(R - 26, 0); c.lineTo(R + 24, -11); c.lineTo(R + 24, 11); c.fill(); c.strokeStyle = '#04242a'; c.lineWidth = 3; c.stroke(); c.restore();
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((i - 1) * 30, R * .85, 9, 0, TAU); c.fillStyle = i < D.n ? '#ff4b2b' : '#0d4a53'; c.fill(); }
  c.fillStyle = '#f6efdd'; c.textAlign = 'center'; c.font = '700 17px Barlow,sans-serif'; c.fillText('Touche quand la flèche est dans la zone dorée', 0, R * .85 + 42, W - 24); c.restore();
}
const HUD = ['h0', 'h1', 'u0', 'a0', 'e0', 'u1', 'a1', 'e1'];
function battle(o) { // o:{foe,lv,nom,region,two,done}
  open(!o.two); $('#skip').hidden = true; for (const i of HUD) $('#' + i).hidden = i[0] !== 'h'; $('#over').classList.toggle('two', !!o.two); $('#band').hidden = true;
  const me = built(S.eq), f = o.foe;
  B = { two: o.two, ptr: {}, t: [fighter(me, S.own[S.eq].lv, -50, 150), fighter(f, o.lv, 50, -150)], time: 0, cd: 0, parts: [], nums: [], shake: 0, slow: 0, region: o.region, turn: 0, on: false, ev: event, drop: 0 };
  B.t[1].ai = !o.two; const b = B; let endT = 0, res;
  b.end = w => { if (b.over) return; b.over = true; res = w; b.on = false; b.duel = null; const l = b.t[1 - w]; l.hp = 0; l.spin = 0; burst(l.x, l.y, '#fff1b0', 40, 1.4); b.shake = 16; msg(); snd(w && !o.two ? 'tic' : 'win'); const d = $('#band'); d.hidden = false; d.className = 't' + (w && !o.two ? ' lose' : ''); d.textContent = o.two ? 'Joueur ' + (w + 1) + ' gagne' : w ? 'Défaite' : 'Victoire'; };
  const names = [S.nom || (o.two ? 'Joueur 1' : 'Maë'), o.nom]; [0, 1].forEach(i => { $('#h' + i + ' b').textContent = names[i]; $('#h' + i + ' small').textContent = b.t[i].t.nom; });
  const start = () => { msg(o.two ? 'Joueur ' + (b.turn + 1) : 'Prépare ton lancer', b.turn ? '#ffc93c' : '#f6efdd');
    dial(b.t[b.turn].t, tim => { setTimeout(() => B === b && P && msg('Vent debout ! Tire !'), 450);
      puller(b.t[b.turn].t, sw => { const pw = Math.round(20 + tim * 60 + sw * .2); msg((pw > 90 ? 'Lancer parfait' : pw > 65 ? 'Lancer puissant' : 'Lancer') + ' · ' + pw + ' %'); const a = b.t[b.turn]; a.pow = pw; a.ch = pw / 300;
        if (o.two && !b.turn) { b.turn = 1; setTimeout(() => B === b && start(), 1000); } else { if (!o.two) { b.t[1].pow = Math.min(100, 48 + Math.random() * 30 + o.lv); b.t[1].ch = b.t[1].pow / 300; } b.drop = .001; setTimeout(() => { if (B === b && !b.over) msg(); }, 1300); } }); }); };
  start(); mission('duel');
  run(dt => {
    if (b.drop && b.drop < 1) { b.t.forEach(a => { a.spin = a.pow; a.ang += a.t.dir * 30 * dt; }); b.drop += dt * 1.5; if (b.drop >= 1) { b.on = true; b.shake = 10; snd('hit', 1.5); for (const i of HUD) $('#' + i).hidden = i[1] === '1' && i[0] !== 'h' && !o.two; b.t.forEach((a, i) => { a.vx = (i ? -1 : 1) * 120; burst(a.x, a.y, sprite(a.t).C, 14); }); } }
    b.slow = Math.max(0, b.slow - dt); const g = dt * (b.slow ? .3 : 1);
    // glissé du doigt : converti selon l'orientation de la caméra
    for (const a of b.t) if (!a.ai && a.raw) { const y = b.yaw ?? -Math.PI / 2, fx = Math.cos(y), fy = Math.sin(y), [u, v] = a.raw; a.in = [-fy * u - fx * v, fx * u - fy * v]; }
    if (b.duel) duelStep(b, dt); else if (b.on) { step(b, g / 2); if (!b.over && !b.duel) step(b, g / 2); }
    else if (b.over) { endT += dt; b.t.forEach(a => { a.air = 0; a.x += a.vx * dt; a.y += a.vy * dt; const s = Math.exp(-2.5 * dt); a.vx *= s; a.vy *= s; a.ang += a.t.dir * a.spin * .3 * dt; }); if (endT > 2.6) { close(); msg(); $('#band').hidden = true; return o.done(res); } }
    scene(b, dt); drawDuel(b); drawDial(dt, o.two && b.turn === 1); if (loop) drawPuller(dt, o.two && b.turn === 1);
    b.t.forEach((a, i) => { const v = clamp(a.hp / a.max, 0, 1), e = $('#h' + i + ' i'); e.style.width = v * 100 + '%'; e.style.background = v < .25 ? '#ff4b2b' : v < .5 ? '#ffc93c' : '#5ff0a0'; const u = $('#u' + i), k = $('#a' + i); u.style.setProperty('--p', a.ch * 100 + '%'); u.classList.toggle('ok', a.ch >= 1 && b.on); k.style.setProperty('--p', clamp(1 - a.cd / 1.9, 0, 1) * 100 + '%'); k.classList.toggle('ok', a.cd <= 0 && b.on); const z = $('#e' + i); z.style.setProperty('--p', clamp(1 - a.dcd / 2.4, 0, 1) * 100 + '%'); z.classList.toggle('ok', a.dcd <= 0 && b.on); });
  });
}
/* Duel de tapotage : le plus rapide gagne, seul le perdant prend des dégâts. */
function duelStep(b, dt) {
  const d = b.duel; d.t -= dt; b.shake = 3; const [p, q] = b.t; p.ang += p.t.dir * 34 * dt; q.ang += q.t.dir * 34 * dt; if (d.wait > 0) { d.wait -= dt; return; }
  if (q.ai) { d.ai -= dt; if (d.ai <= 0) { d.ai = 1 / (4.6 + Math.min(18, q.lv) * .17) * (.7 + Math.random() * .6); d.n[1]++; } }
  if (Math.random() < .5) burst(d.x, d.y, '#fff1b0', 3); if (d.t > 0) return;
  const w = d.n[0] === d.n[1] ? (Math.random() < .5 ? 0 : 1) : d.n[0] > d.n[1] ? 0 : 1, l = b.t[1 - w], s = w ? -1 : 1; b.duel = null; p.atkT = q.atkT = 0; p.cd = q.cd = 1;
  l.vx = d.nx * s * 620; l.vy = d.ny * s * 620; b.shake = 14; snd('hit', 1.6); burst(d.x, d.y, '#ffc93c', 40, 1.3); msg(b.two ? 'Joueur ' + (w + 1) + ' l’emporte' : w ? 'Duel perdu' : 'Duel gagné', w && !b.two ? '#ff4b2b' : '#ffc93c'); hurt(b, l, l.max * .13, l.x, l.y); setTimeout(() => { if (B === b && !b.over && !b.duel) msg(); }, 900);
  if (l.hp <= 0) b.end(w);
}
function duelTap(i) { const d = B && B.duel; if (d && !(d.wait > 0)) { d.n[i]++; snd('hit', .25); } }
function drawDuel(b) { const d = b.duel; if (!d) return; const c = cx, w = Math.min(W - 40, 420), x = (W - w) / 2, y = H * .27, f = clamp(.5 + (d.n[0] - d.n[1]) * .035, .04, .96);
  c.fillStyle = '#04242a'; c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, 36, 18); c.fill(); c.save(); c.beginPath(); c.roundRect(x, y, w, 26, 13); c.clip(); c.fillStyle = '#5ff0d0'; c.fillRect(x, y, w, 26); c.fillStyle = '#ff4b2b'; c.fillRect(x + w * f, y, w, 26); c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w * f, y + 13, 19, 0, TAU); c.fill(); }
function burst(x, y, col, n, s = 1) { for (let i = 0; i < n && B.parts.length < 160; i++) { const a = Math.random() * TAU, v = (60 + Math.random() * 330) * s; B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .25 + Math.random() * .4, col }); } }
function event(k, a) {
  if (k === 'hit') { burst(a.x, a.y, '#fff1b0', 6 + a.p * 18, a.p + .4); B.shake = Math.max(B.shake, a.p * 9); snd('hit', a.p); }
  else if (k === 'wall') { burst(a.x, a.y, '#cfe6e6', 4, .5); snd('hit', .3); }
  else if (k === 'dash') burst(a.x, a.y, sprite(a.t).C, 10);
  else if (k === 'dodge') { burst(a.a.x, a.a.y, '#5ff0d0', 14, .8); snd('wind', .6); if (a.ok && !(a.a.ai)) flash('Esquive !', '#5ff0d0'); }
  else if (k === 'atk') { burst(a.x, a.y, '#ffffff', 6, .5); snd('wind', .35); }
  else if (k === 'land') { burst(a.x, a.y, sprite(a.t).C, 12); B.shake = 7; snd('hit', .8); }
  else if (k === 'gate') { burst(a.x, a.y, '#ff4b2b', 24); snd('wind', .7); flash('Sortie d’arène', '#ff4b2b'); }
  else if (k === 'dmg') { if (B.nums.length < 12) B.nums.push({ n: Math.round(a.n), x: a.x, y: a.y, l: .9, me: a.z === B.t[0] }); }
  else if (k === 'clash') { if (Math.random() < .3) return false; B.duel = { t: 3.3, wait: .5, n: [0, 0], ai: 0, ...a }; B.t.forEach((f, i) => { const s = i ? 1 : -1; f.x = a.x + a.nx * TR * s; f.y = a.y + a.ny * TR * s; f.vx = f.vy = 0; }); snd('hit', 1.6); msg('Duel ! Tapote vite !', '#fff'); return true; }
  else if (k === 'ulti') { B.slow = .7; B.ring = { a, l: 1 }; flash(a.t.ulti, sprite(a.t).C === '#1b1d26' ? '#fff' : sprite(a.t).C); snd('wind'); burst(a.x, a.y, sprite(a.t).C, 26, 1.2); }
}
function flash(s, c) { msg(s, c); const b = B; setTimeout(() => { if (B === b && !b.over && !b.duel) msg(); }, 1200); }
function floor(ri, q = 1) {
  const Z = 700, f = mk(Z * q), c = f.getContext('2d'), [a, d] = REGIONS[ri].sol; c.scale(q, q); c.translate(Z / 2, Z / 2);
  c.beginPath(); c.arc(0, 0, 338, 0, TAU); c.fillStyle = '#04181c'; c.fill(); c.beginPath(); c.arc(0, 0, 330, 0, TAU); c.fillStyle = shade(a, .45); c.fill(); c.beginPath(); c.arc(0, 0, 316, 0, TAU); c.fillStyle = shade(a, .1); c.fill();
  const g = c.createRadialGradient(-40, -60, 20, 0, 0, 302); g.addColorStop(0, shade(a, .22)); g.addColorStop(.55, a); g.addColorStop(1, d); c.beginPath(); c.arc(0, 0, 302, 0, TAU); c.fillStyle = g; c.fill();
  c.save(); c.clip(); c.strokeStyle = '#fff'; c.globalAlpha = .1; c.lineWidth = 7; for (let k = 0; k < 10; k++) { c.beginPath(); for (let i = 0; i < 40; i++) { const q = 60 + i * 6.4, an = k * TAU / 10 + i * .035; c.lineTo(Math.cos(an) * q, Math.sin(an) * q); } c.stroke(); }
  c.globalAlpha = .22; c.lineWidth = 3; for (const r of [60, 175, 268]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } glyph(c, REGIONS[ri].glyph, 38); c.restore();
  for (const an of GATES) { c.beginPath(); c.arc(0, 0, 319, an - GW, an + GW); c.lineWidth = 38; c.strokeStyle = '#04181c'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ff4b2b'; for (const e of [-GW, GW]) { c.beginPath(); c.moveTo(Math.cos(an + e) * 300, Math.sin(an + e) * 300); c.lineTo(Math.cos(an + e) * 338, Math.sin(an + e) * 338); c.stroke(); } }
  return f;
}
function scene(b, dt) {
  if (glInit()) return scene3(b, dt);
  const c = cx; b.floor = b.floor || floor(b.region); const [a0, d0] = REGIONS[b.region].sol;
  c.fillStyle = shade(d0, -.55); c.fillRect(0, 0, W, H);
  const k = Math.min(W - 12, H - 190, 640) / 676; b.shake *= .86; c.save(); c.translate(W / 2 + (Math.random() - .5) * b.shake, H / 2 - 10 + (Math.random() - .5) * b.shake); c.scale(k, k); c.drawImage(b.floor, -350, -350);
  if (b.drop) {
    const h = 1 - clamp(b.drop, 0, 1), order = b.t;
    for (const a of order) { const s = sprite(a.t); if (b.on) { a.trail.push(a.x, a.y); if (a.trail.length > 28) a.trail.splice(0, 2); }
      c.lineCap = 'round'; c.strokeStyle = s.col; for (let i = 2; i < a.trail.length; i += 2) { c.globalAlpha = i / a.trail.length * .4; c.lineWidth = i * 1.6; c.beginPath(); c.moveTo(a.trail[i - 2], a.trail[i - 1]); c.lineTo(a.trail[i], a.trail[i + 1]); c.stroke(); } c.globalAlpha = 1; }
    for (const a of order) { const s = sprite(a.t), wob = a.spin < 22 ? (22 - a.spin) / 22 : 0, wx = Math.cos(a.ang * .35) * wob * 7, wy = Math.sin(a.ang * .35) * wob * 7;
      if (a.fx > 0) { c.save(); c.translate(a.x, a.y); c.strokeStyle = s.C; for (let i = 0; i < 4; i++) { c.globalAlpha = .75 - i * .15; c.lineWidth = 8 - i; const r = TR + 14 + i * 13, o = a.ang * .4 * (i % 2 ? 1 : -1) + i; c.beginPath(); c.arc(0, 0, r, o, o + 3.6 - i * .5); c.stroke(); } c.restore(); }
      c.globalAlpha = .4 * (1 - h * .7); c.fillStyle = '#000'; c.beginPath(); c.ellipse(a.x + 9 + h * 60, a.y + 13 + h * 60, TR * 1.05, TR * .98, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      drawTop(c, a.t, a.x + wx, a.y + wy, (TR + 5) * (1 + h * 1.6), a.ang, a.spin, 1 - wob * .16);
      if (a === b.t[0]) { c.strokeStyle = '#fff'; c.globalAlpha = .75; c.lineWidth = 3; c.setLineDash([9, 9]); c.beginPath(); c.arc(a.x, a.y, TR + 13, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; } }
    if (b.ring) { const r = b.ring; r.l -= dt * 1.5; if (r.l <= 0) b.ring = null; else { c.globalAlpha = r.l; c.strokeStyle = sprite(r.a.t).C; c.lineWidth = 16 * r.l; c.beginPath(); c.arc(r.a.x, r.a.y, 50 + (1 - r.l) * 260, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
    c.lineWidth = 3.5; b.parts = b.parts.filter(p => (p.l -= dt) > 0); for (const p of b.parts) { p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = clamp(p.l * 3, 0, 1); c.strokeStyle = p.col; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); c.stroke(); } c.globalAlpha = 1;
  }
  c.restore(); if (P) { c.fillStyle = '#04242a99'; c.fillRect(0, 0, W, H); }
}

function scene3(b, dt) {
  const c = cx, [a0, d0] = REGIONS[b.region].sol, bg = c.createRadialGradient(W / 2, H * .45, 30, W / 2, H * .45, H * .7); bg.addColorStop(0, shade(d0, -.1)); bg.addColorStop(1, shade(d0, -.72)); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  b.shake *= .86; const pj = arena3(c, b, b.drop), k = Math.min(W, H) / 700; c.lineCap = c.lineJoin = 'round';
  const arc = (x, y, r, z, a, e) => { c.beginPath(); for (let i = 0; i <= 28; i++) { const t = a + (e - a) * i / 28; c.lineTo(...pj(x + Math.cos(t) * r, y + Math.sin(t) * r, z)); } c.stroke(); };
  if (b.drop >= 1) {
    const me = b.t[0]; if (!(me.air > 0)) { c.strokeStyle = '#fff'; c.globalAlpha = .7; c.lineWidth = 2; for (let i = 0; i < 4; i++) arc(me.x, me.y, TR + 17, 3, i * TAU / 4 + b.time, i * TAU / 4 + b.time + .9); }
    for (const a of b.t) if (a.fx > 0) { c.strokeStyle = sprite(a.t).C; for (let i = 0; i < 5; i++) { c.globalAlpha = .8 - i * .13; c.lineWidth = 5 - i * .7; const o = a.ang * .4 * (i % 2 ? 1 : -1) + i; arc(a.x, a.y, TR + 12 + i * 11, 10 + i * 12, o, o + 3.4 - i * .4); } }
    c.strokeStyle = '#5ff0d0'; for (const a of b.t) if (a.dodge > 0) for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 13, v = Math.hypot(a.vx, a.vy) || 1, ux = a.vx / v, uy = a.vy / v; c.globalAlpha = a.dodge * 2; c.lineWidth = 4; c.beginPath(); c.moveTo(...pj(a.x - ux * 30 - uy * o, a.y - uy * 30 + ux * o, 18)); c.lineTo(...pj(a.x - ux * (110 + i % 3 * 25) - uy * o, a.y - uy * (110 + i % 3 * 25) + ux * o, 18)); c.stroke(); }
    if (b.ring) { const r = b.ring; r.l -= dt * 1.5; if (r.l <= 0) b.ring = null; else { c.globalAlpha = r.l; c.strokeStyle = sprite(r.a.t).C; c.lineWidth = 11 * r.l; arc(r.a.x, r.a.y, 50 + (1 - r.l) * 240, 12, 0, TAU); } }
    c.globalCompositeOperation = 'lighter'; b.parts = b.parts.filter(p => (p.l -= dt) > 0);
    for (const p of b.parts) { if (p.z === undefined) { p.z = 22; p.vz = 60 + Math.random() * 240; } p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 700 * dt; c.globalAlpha = clamp(p.l * 3, 0, 1); c.strokeStyle = p.col; c.lineWidth = 4.5 * k + .8; c.beginPath(); c.moveTo(...pj(p.x, p.y, p.z)); c.lineTo(...pj(p.x - p.vx * .035, p.y - p.vy * .035, p.z - p.vz * .035)); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.textAlign = 'center'; c.font = '26px "Racing Sans One",sans-serif'; c.lineWidth = 5; c.strokeStyle = '#04242a';
    b.nums = b.nums.filter(n => (n.l -= dt) > 0); for (const n of b.nums) { const [x, y] = pj(n.x, n.y, 70 + (1 - n.l) * 60); c.globalAlpha = clamp(n.l * 3, 0, 1); c.fillStyle = n.me ? '#ff8a70' : '#fff'; c.strokeText('-' + n.n, x, y); c.fillText('-' + n.n, x, y); } c.globalAlpha = 1;
  }
  if (P) { c.fillStyle = '#04242a99'; c.fillRect(0, 0, W, H); }
}

/* ---------- Invocations ---------- */
const pick = a => a[Math.floor(Math.random() * a.length)];
function roll(min = 0) { let x = Math.random() * 100, r = 'R'; for (const k of ['UR', 'SSR', 'SR']) { if (x < RAR[k].taux) { r = k; break; } x -= RAR[k].taux; } if (ORDER.indexOf(r) < min) r = min === 2 && Math.random() < .005 ? 'UR' : ORDER[min]; return pick(TOPS.filter(t => t.rar === r)); }
function summon(n) {
  const cost = n * 100; if (S.gems < cost) return dialog(`<h2>Il manque ${cost - S.gems} gemmes</h2><p>Un duel d’histoire gagné rapporte au moins 100 gemmes.</p><button class="hot" data-x>Compris</button>`);
  S.gems -= cost; const got = []; for (let i = 0; i < n; i++) got.push(roll()); if (n === 10) { if (!got.some(t => t.rar !== 'R')) got[9] = roll(1); S.multi++; if (S.multi % 3 === 0) got.push(roll(2)); }
  const res = got.map(t => { if (S.own[t.id]) { S.gems += RAR[t.rar].dup; return { t, dup: RAR[t.rar].dup }; } S.own[t.id] = { lv: 1, xp: 0 }; return { t }; }); mission('pull');
  const best = got.reduce((a, b) => ORDER.indexOf(b.rar) > ORDER.indexOf(a.rar) ? b : a), ur = best.rar === 'UR', big = ur || best.rar === 'SSR';
  const front = ur ? pick(TOPS.filter(t => t.rar === 'SSR')) : big ? best : BASIC; // la fausse SSR des UR
  open(); for (const i of [...HUD, 'band']) $('#' + i).hidden = true; $('#skip').hidden = false; msg('Tire le cordon');
  let T = -1, ang = 0, done = false, flashed = false, streaks = Array.from({ length: 46 }, () => [Math.random() * TAU, Math.random(), .5 + Math.random()]);
  const finish = () => { if (done) return; done = true; close(); msg(); show(res); }; $('#skip').onclick = finish;
  puller(BASIC, p => { T = 0; msg(); snd('wind'); });
  const END = ur ? 6.2 : big ? 4 : 2.8;
  run(dt => {
    const c = cx, x = W / 2, y = H * .5; let shown = front, col = big ? '#ffc93c' : best.rar === 'SR' && T > 1.6 ? '#4cc3ff' : '#a9cbc8';
    if (T >= 0) T += dt; const crack = ur && T > 2.7 && T < 4, rev = ur && T >= 4; if (rev) { shown = best; col = '#ff4f9a'; if (!flashed) { flashed = true; snd('win'); snd('wind', 1.6); msg(best.nom, '#fff'); } } else if (big && !ur && T > 2 && !flashed) { flashed = true; snd('win'); msg(best.nom, col); } else if (ur && T > 2 && T < 2.7) msg(front.nom, col); else if (crack) msg('');
    c.fillStyle = crack ? '#12060c' : '#04242a'; c.fillRect(0, 0, W, H); if (T < 0) return drawPuller(dt);
    const pw = clamp(T / 1.8, 0, 1) * (crack ? 1 - (T - 2.7) * .5 : 1);
    const g = c.createRadialGradient(x, y, 10, x, y, H * .6); g.addColorStop(0, col + 'cc'); g.addColorStop(1, col + '00'); c.globalAlpha = pw * (big ? .9 : .4); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (big && !crack) { c.globalAlpha = .2 * pw; c.fillStyle = '#fff'; const n = rev ? 18 : 10; for (let i = 0; i < n; i++) { const a = i / n * TAU + T * .35; c.beginPath(); c.moveTo(x, y); c.arc(x, y, H, a, a + TAU / n * .42); c.fill(); } }
    c.strokeStyle = rev ? '#fff' : col; c.lineCap = 'round'; for (const s of streaks) { s[1] = (s[1] + dt * s[2] * (crack ? -.5 : .8)) % 1; if (s[1] < 0) s[1]++; const r = 90 + (1 - s[1]) * W * .7, a = s[0] + T * 3 * s[2]; c.globalAlpha = s[1] * .7 * pw; c.lineWidth = 2 + s[2] * 2; c.beginPath(); c.ellipse(x, y + 30, r, r * .5, 0, a, a + .5); c.stroke(); }
    c.globalAlpha = 1; const land = clamp(T / .45, 0, 1), rad = Math.min(130, W * .3) * (2.4 - 1.4 * land) * (rev ? 1.18 : 1), j = crack ? (T - 2.7) * 9 : 0, yy = y - (1 - land) * H * .5 + (Math.random() - .5) * j;
    ang += dt * (crack ? 4 : 26); c.fillStyle = '#0007'; c.beginPath(); c.ellipse(x, y + 62, rad * .9, rad * .4, 0, 0, TAU); c.fill();
    drawTop(c, shown, x + (Math.random() - .5) * j, yy, rad, ang, crack ? 0 : 60, .62, 42);
    if (crack) { const k = (T - 2.7) / 1.3; c.save(); c.translate(x, yy); c.scale(1, .62); c.strokeStyle = '#ff4f9a'; c.shadowColor = '#fff'; c.shadowBlur = 12; c.lineWidth = 3 + k * 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 0); for (let s = 1; s <= 5; s++) { const r = rad * 1.1 * s / 5 * k, a = i * TAU / 7 + Math.sin(i * 9 + s * 4) * .3; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } c.restore(); }
    const fl = rev ? 1 - (T - 4) / .7 : crack ? (T - 3.85) * 6 : T > END - .3 ? (T - END + .3) * 3.3 : 0; if (fl > 0) { c.globalAlpha = clamp(fl, 0, 1); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (T > END) finish();
  });
}
const card = (t, extra = '', cls = '', tag = 'button') => `<${tag} class="card ${cls}" style="--c:var(--${t.rar})" data-top="${t.id}"><canvas data-t="${t.id}"${tag === 'button' && S.own[t.id] ? ' data-m="1"' : ''}></canvas><b>${t.rar}</b> ${t.nom}${extra}</${tag}>`;
function show(res) { nav('summon'); dialog(`<h2>${res.length > 1 ? 'Tes ' + res.length + ' toupies' : 'Ta toupie'}</h2><div class="grid">${res.map(r => card(r.t, `<br><span class="dim">${r.dup ? 'Doublon : +' + r.dup : 'Nouvelle'}</span>`, '', 'div')).join('')}</div><button class="hot" data-x>Continuer</button>`); }

/* ---------- Écrans ---------- */
let dlgCb = null, cur = 'home', heroOn = 0;
function dialog(h, cb) { const d = $('#dlg'); d.firstElementChild.innerHTML = h; d.hidden = false; d.scrollTop = 0; dlgCb = cb; paint(d); const b = d.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
$('#dlg').addEventListener('change', e => { if (e.target.id === 'edc' && ED) { S.own[ED.id].c.ca = e.target.value; save(); edDraw(); } });
$('#dlg').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('x' in b.dataset) { $('#dlg').hidden = true; const f = dlgCb; dlgCb = null; if (f) f(b.dataset.x); } else if (b.dataset.do) act(b.dataset.do, b); };
const nDuels = STORY.flatMap(c => c.duels).length;
const V = {
  home: () => `<div id="hero"><canvas id="hc"></canvas><div><h1>${TOPS[S.eq].nom}</h1><p>Niveau ${S.own[S.eq].lv} · ${TYPES[TOPS[S.eq].type][0]}</p></div></div>
  <div class="stack">${bonus ? `<p class="g">Bonus du jour : +${bonus} gemmes</p>` : ''}<button class="hot" data-do="next">${S.prog < nDuels ? 'Continuer l’histoire' : 'Rejouer l’histoire'}</button>
  <div class="row"><button data-do="quick">Duel rapide</button><button data-do="edit" data-n="${S.eq}">Atelier</button><button data-do="son">Son : ${S.son ? 'oui' : 'non'}</button></div>
  <section class="box stack" style="margin:0"><h3>Missions du jour</h3>${MISSIONS.map(m => `<div class="line"><span>${m[2]}</span><b class="${(S.daily[m[0]] || 0) >= m[1] ? 'dim' : 'g'}">${(S.daily[m[0]] || 0) >= m[1] ? 'Fait' : (S.daily[m[0]] || 0) + '/' + m[1] + ' · ' + m[3]}</b></div>`).join('')}</section>
  <p class="dim">Lancer : touche 3 fois dans la zone dorée, puis tire le cordon. En duel : Attaque à droite, Esquive juste à côté pour filer sur le côté, Ulti à gauche quand le cercle est plein. Si vous attaquez ensemble, tapote le plus vite possible. À zéro de vie, c’est perdu.</p></div>`,
  story: () => { let k = 0; return `<h2 style="font-size:32px">Histoire</h2><div class="stack">${STORY.map((c, ci) => { const st = k; k += c.duels.length; const op = S.prog >= st; return `<section class="box stack" style="margin:0"><h3 style="font-size:23px">${ci + 1}. ${op ? c.titre : 'Île inconnue'}</h3>${op ? `<p>${c.intro}</p>` + c.duels.map((d, i) => { const n = st + i, t = byName(d[1]); return n > S.prog ? '' : `<button class="duel" data-do="duel" data-n="${n}"><canvas data-t="${t.id}"></canvas><span>${d[0]}<br><span class="dim">${t.nom}, niv. ${d[2]}</span></span><b>${n < S.prog ? 'Gagné' : 'Jouer'}</b></button>`; }).join('') + (S.prog >= k ? `<p class="dim">${c.fin}</p>` : '') : '<p class="dim">Termine le chapitre précédent.</p>'}</section>`; }).join('')}</div>`; },
  summon: () => `<h2 style="font-size:32px">Invoquer</h2><div class="row" style="margin-top:14px;justify-content:center">${TOPS.filter(t => t.rar === 'UR').slice(0, 8).map(t => `<canvas data-t="${t.id}" style="flex:0 0 72px;width:72px;height:72px"></canvas>`).join('')}</div>
  <div class="stack"><button class="hot" data-do="p10">Multi : 10 toupies · 1000 gemmes</button><button data-do="p1">Single : 1 toupie · 100 gemmes</button><p>Multi : au moins une SR. ${3 - S.multi % 3 === 1 ? '<b>La prochaine multi offre une 11e toupie, SSR minimum.</b>' : 'Toutes les 3 multis, une 11e toupie SSR minimum est offerte (encore ' + (3 - S.multi % 3) + ').'}</p>
  <section class="box">${ORDER.map(r => `<div class="line"><b style="color:var(--${r})">${r}</b><span class="g">doublon +${RAR[r].dup}</span></div>`).join('')}</section></div>`,
  tops: () => `<h2 style="font-size:32px">Toupies ${Object.keys(S.own).length}/${TOPS.length}</h2>${REGIONS.map((r, i) => `<h3 style="font-size:21px;margin-top:22px">${r.nom}</h3><div class="grid">${TOPS.filter(t => t.ri === i).map(t => card(t, S.own[t.id] ? `<br><span class="dim">niv. ${S.own[t.id].lv}</span>` : '', S.own[t.id] ? (t.id === +S.eq ? 'on' : '') : 'no')).join('')}</div>`).join('')}`,
  friends: () => `<h2 style="font-size:32px">Duel entre amis</h2><div class="stack"><section class="box stack" style="margin:0"><h3>Sur le même téléphone</h3><p>Posez-le entre vous. Chacun lance, guide et déclenche de son côté.</p><button class="hot" data-do="two">Choisir la toupie du joueur 2</button></section>
  <section class="box stack" style="margin:0"><h3>À distance, par code</h3><label>Ton pseudo<input id="nom" maxlength="14" value="${esc(S.nom)}"></label><button data-do="copy">Copier mon code</button><p id="mycode" class="dim" style="overflow-wrap:anywhere;user-select:text;-webkit-user-select:text">${code()}</p><label>Code de ton ami<input id="fcode" autocomplete="off"></label><button data-do="vs">Affronter sa toupie</button><p class="dim">Sa toupie se bat avec son niveau, pilotée par le jeu.</p></section></div>`
};
const code = () => 'GV-' + btoa(unescape(encodeURIComponent(JSON.stringify([S.nom || 'Ami', +S.eq, S.own[S.eq].lv, S.own[S.eq].c || {}])))).replace(/=+$/, '');
function nav(v) { cur = v; heroOn++; $('#view').innerHTML = V[v](); $('#view').scrollTop = 0; paint($('#view')); document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v)); save(); if (v === 'home') hero(heroOn); }
function hero(tok) {
  const h = $('#hc'), d = Math.min(2, devicePixelRatio || 1), w = h.clientWidth, H = h.clientHeight, c = h.getContext('2d'); h.width = w * d; h.height = H * d; const t = built(S.eq), s = sprite(t); let n = 0;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  (function f() { if (tok !== heroOn) return; if (!still) requestAnimationFrame(f); if (!$('#over').hidden || !$('#dlg').hidden && n > 1) return; n += .016; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = REGIONS[t.ri].sol[0]; c.fillRect(0, 0, w, H);
    const x = w * .5, y = H * .42, r = Math.min(w * .3, H * .4); c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const q = r * (1.05 + i * .16), a = n * (2.4 - i * .1) + i * 2.1; c.strokeStyle = i % 3 ? '#ffffff' : s.C; c.globalAlpha = .34 - i * .015; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y + 24, q, q * .5, 0, a, a + 1.5); c.stroke(); }
    c.globalAlpha = .35; c.fillStyle = '#000'; c.beginPath(); c.ellipse(x, y + r * .5, r * .8, r * .33, 0, 0, TAU); c.fill(); c.globalAlpha = 1; drawTop(c, t, x, y + Math.sin(n * 2) * 4, r, n * 1.4, 0, .62, r * .3); })();
}
function sheet(t) {
  const o = S.own[t.id], lv = o ? o.lv : 1, st = stats(built(t.id), lv);
  dialog(`<canvas class="big" data-t="${t.id}" data-m="1"></canvas><h2>${t.nom}</h2><p><b style="color:var(--${t.rar})">${t.rar}</b> · ${TYPES[t.type][0]} · tourne à ${t.dir > 0 ? 'droite' : 'gauche'}${o ? ` · niv. ${lv}` : ''}</p>${['Attaque', 'Défense', 'Endurance', 'Vitesse'].map((n, i) => `<div class="stat"><span>${n}</span><i style="--w:${Math.min(100, st[i] / 1.7)}%"></i><b>${st[i]}</b></div>`).join('')}<p><b>${t.ulti}</b><br>${TYPES[t.type][2]}</p>${o && t.id !== +S.eq ? `<button class="hot" data-do="eq" data-n="${t.id}">Équiper</button>` : ''}${o ? `<button data-do="edit" data-n="${t.id}">Personnaliser</button>` : ''}${o ? '' : '<p class="dim">À obtenir par invocation.</p>'}<button data-x>Fermer</button>`);
}
function reward(win, gems, after) {
  const o = S.own[S.eq]; let up = 0; o.xp += win ? 60 : 25; while (o.lv < 20 && o.xp >= 30 + o.lv * 15) { o.xp -= 30 + o.lv * 15; o.lv++; up = 1; } S.gems += gems; save();
  dialog(`<h2>${win ? 'Victoire' : 'Défaite'}</h2>${after ? `<p>${after}</p>` : ''}<p class="g">+${gems} gemmes</p>${up ? `<p><b>${TOPS[S.eq].nom} passe niveau ${o.lv}</b></p>` : ''}<button class="hot" data-x>Continuer</button>`, () => nav(cur));
}
function storyDuel(n) {
  let k = n, ci = 0; while (k >= STORY[ci].duels.length) k -= STORY[ci++].duels.length; const c = STORY[ci], d = c.duels[k], t = byName(d[1]), boss = k === c.duels.length - 1;
  dialog(`${k === 0 && n === S.prog ? `<p class="dim">${c.intro}</p>` : ''}<canvas class="big" data-t="${t.id}"></canvas><h2>${d[0]}</h2><p>« ${d[3]} »</p><p class="dim">${t.nom} · ${TYPES[t.type][0]} · niv. ${d[2]}</p><button class="hot" data-x="1">Lancer le duel</button><button data-x="">Plus tard</button>`, v => v && battle({ foe: t, lv: d[2], nom: d[0], region: ci, done: w => { cur = 'story'; const first = n === S.prog; if (w === 0 && first) S.prog++; reward(w === 0, w ? 20 : first ? (boss ? 500 : 120 + ci * 15) : 40, w ? 'Change de toupie ou retente : elle gagne de l’expérience même en perdant.' : `« ${d[4]} »` + (boss && first ? `</p><p>${c.fin}` : '')); } }));
}
/* ---------- Atelier ---------- */
let ED = null;
function editor(id) {
  if (!S.own[id].c) S.own[id].c = {}; ED = { id, tab: 'roue', ex: 1, sh: 1 }; const me = ED;
  dialog(`<div class="line"><h2 style="font-size:26px">${TOPS[id].nom}</h2><button data-do="ex" id="exb">Remonter</button></div><canvas id="pv"></canvas><div id="edt" class="tabs">${[...PIECES, ['coul', 'Couleurs']].map(p => `<button data-do="tab" data-k="${p[0]}">${p[1]}</button>`).join('')}</div><div id="edo"></div><div id="eds"></div><div class="row"><button data-do="raz">D’origine</button><button data-do="rnd">Surprise</button><button class="hot" data-x>Terminé</button></div>`, () => { ED = null; save(); nav(cur); });
  edDraw(); const h = $('#pv'), d = Math.min(2, devicePixelRatio || 1), w = h.clientWidth, H = h.clientHeight, c = h.getContext('2d'); h.width = w * d; h.height = H * d; let n = 0;
  (function f() { if (ED !== me || !h.isConnected) return; requestAnimationFrame(f); n += .016; me.sh += (me.ex - me.sh) * .14; if (Math.abs(me.ex - me.sh) < .02) me.sh = me.ex; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, H); const t = built(id); if (glInit()) top3(c, t, w / 2, H * (.5 + me.sh * .06), H * (.43 - me.sh * .15), n * .8, 0, .42, Math.round(me.sh * 10) / 10); else drawTop(c, t, w / 2, H / 2, H * .4, n * .8, 0); })();
}
function edDraw() {
  const c = S.own[ED.id].c, k = ED.tab, own = TOPS.filter(t => S.own[t.id] && t.id !== ED.id), sw = (key, l, n) => `<p><b>${n}</b></p><div class="sw"><button data-do="pick" data-k="${key}" data-v="" aria-pressed="${c[key] == null}">Origine</button>${l.map((h, i) => `<button data-do="pick" data-k="${key}" data-v="${i}" aria-pressed="${c[key] === i}" aria-label="${n} ${i + 1}" style="background:${h}"></button>`).join('')}</div>`;
  const opt = (v, id, nom, on, rar) => `<button class="card" data-do="pick" data-k="${k}" data-v="${v}" aria-pressed="${on}" style="--c:var(--${rar})"><canvas data-t="${id}" data-p="${k}"></canvas>${nom}</button>`;
  const lab = Object.values(LABP).filter(p => p.k === k && !(p.id === 'FR-none' && !TOPS[ED.id].lab)), hex = typeof c.ca === 'string' ? c.ca : '#7d5cff';
  $('#edo').innerHTML = k === 'coul' ? sw('cm', METAUX, 'Métal') + sw('ca', TEINTES, 'Anneau') + `<label class="line">Couleur libre de l’anneau<input type="color" id="edc" value="${hex}" style="width:64px;padding:4px"></label>` + sw('cb', TEINTES, 'Boulon')
    : `<div class="opts">${k === 'axe' ? AXES.map((n, i) => opt(i, i, n + ['<br><span class="dim">+ défense</span>', '', '<br><span class="dim">+ vitesse</span>'][i], (c.axe ?? 1) === i, 'R')).join('') : (k === 'cadre' && !TOPS[ED.id].lab ? `<button class="card" data-do="pick" data-k="cadre" data-v="" aria-pressed="${c[k] == null}" style="--c:var(--R)">Sans cadre</button>` : opt('', ED.id, 'D’origine', c[k] == null, TOPS[ED.id].rar)) + (k === 'cadre' ? '' : own.map(t => opt(t.id, t.id, t.nom, c[k] === t.id, t.rar)).join('')) + lab.map(p => opt(p.id, p.id, p.name, c[k] === p.id, 'R')).join('')}</div>`;
  document.querySelectorAll('#edt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  const lv = S.own[ED.id].lv, st = stats(built(ED.id), lv), o = stats(TOPS[ED.id], lv);
  $('#eds').innerHTML = ['Attaque', 'Défense', 'Endurance', 'Vitesse'].map((n, i) => `<div class="stat"><span>${n}</span><i style="--w:${Math.min(100, st[i] / 1.7)}%"></i><b style="color:${st[i] > o[i] ? '#5ff0a0' : st[i] < o[i] ? '#ff8a70' : 'inherit'}">${st[i]}</b></div>`).join(''); paint($('#edo'));
}
function act(a, b) {
  if (a === 'edit') return editor(+b.dataset.n);
  if (a === 'tab') { ED.tab = b.dataset.k; return edDraw(); }
  if (a === 'ex') { ED.ex = ED.ex ? 0 : 1; b.textContent = ED.ex ? 'Remonter' : 'Démonter'; return; }
  if (a === 'rnd') { const c = S.own[ED.id].c = {}, l = k => pick(Object.values(LABP).filter(p => p.k === k)).id; for (const k of ['anneau', 'roue', 'cadre', 'pointe']) c[k] = l(k); c.axe = pick([0, 1, 2]); c.ca = pick(TEINTES.map((_, i) => i)); c.cb = pick(TEINTES.map((_, i) => i)); if (c.axe === 1) delete c.axe; save(); return edDraw(); }
  if (a === 'raz') { S.own[ED.id].c = {}; save(); return edDraw(); }
  if (a === 'pick') { const c = S.own[ED.id].c, k = b.dataset.k, x = $('.opts') ? $('.opts').scrollLeft : 0; if (b.dataset.v === '' || k === 'axe' && b.dataset.v === '1') delete c[k]; else c[k] = LABP[b.dataset.v] ? b.dataset.v : +b.dataset.v; save(); snd('hit', .4); edDraw(); if ($('.opts')) $('.opts').scrollLeft = x; return; }
  if (a === 'next') storyDuel(S.prog < nDuels ? S.prog : 0); else if (a === 'duel') storyDuel(+b.dataset.n);
  else if (a === 'quick') { const my = TOPS[S.eq], t = pick(TOPS.filter(t => Math.abs(ORDER.indexOf(t.rar) - ORDER.indexOf(my.rar)) < 2)); battle({ foe: t, lv: S.own[S.eq].lv, nom: 'Rival', region: t.ri, done: w => reward(w === 0, w ? 20 : 60) }); }
  else if (a === 'son') { S.son = !S.son; nav('home'); } else if (a === 'p1') summon(1); else if (a === 'p10') summon(10);
  else if (a === 'eq') { S.eq = +b.dataset.n; $('#dlg').hidden = true; nav(cur); }
  else if (a === 'two') dialog(`<h2>Joueur 2, choisis</h2><div class="grid">${TOPS.filter(t => S.own[t.id]).map(t => card(t, '', '').replace('data-top', 'data-do="two2" data-n')).join('')}</div><button data-x>Annuler</button>`);
  else if (a === 'two2') { $('#dlg').hidden = true; const t = built(+b.dataset.n); battle({ foe: t, lv: S.own[t.id].lv, nom: 'Joueur 2', region: t.ri, two: true, done: w => dialog(`<h2>${w ? 'Joueur 2 gagne' : 'Joueur 1 gagne'}</h2><button class="hot" data-x>Continuer</button>`, () => nav('friends')) }); }
  else if (a === 'copy') { const ok = () => { b.textContent = 'Code copié'; }, no = () => { b.textContent = 'Copie le texte ci-dessous'; }; try { navigator.clipboard.writeText(code()).then(ok, no); } catch (e) { no(); } }
  else if (a === 'vs') { try { const [n, id, lv, c] = JSON.parse(decodeURIComponent(escape(atob($('#fcode').value.trim().replace(/^GV-/, ''))))); if (!TOPS[id] || !(lv >= 1 && lv <= 20)) throw 0; battle({ foe: withC(TOPS[id], cleanC(c)), lv: Math.floor(lv), nom: String(n).slice(0, 14), region: TOPS[id].ri, done: w => reward(w === 0, w ? 20 : 60) }); } catch (e) { dialog('<h2>Code illisible</h2><p>Vérifie qu’il commence par GV- et qu’il est entier.</p><button class="hot" data-x>Compris</button>'); } }
}
$('#view').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.do) act(b.dataset.do, b); else if (b.dataset.top) sheet(TOPS[b.dataset.top]); });
$('#view').addEventListener('input', e => { if (e.target.id === 'nom') { S.nom = e.target.value.trim(); $('#mycode').textContent = code(); save(); } });
$('#nav').onclick = e => { const b = e.target.closest('button'); if (b) nav(b.dataset.v); };
nav('home');
