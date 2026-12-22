'use strict';
/* Sons de Girovent, entièrement synthétisés : aucun fichier audio.
   Chocs = modes de métal amortis + bruit de contact + coup sourd ; gestes = souffles filtrés. */
const SR = 44100, SONS = {};
{
  const mk1 = d => new Float32Array(Math.ceil(d * SR)), rnd = (a, b) => a + Math.random() * (b - a);
  // sinus amorti, ajouté dans le tampon à partir de t0
  const mode = (o, t0, f, a, dec, att = .0004) => { const i0 = Math.floor(t0 * SR), w = 2 * Math.PI * f / SR, k = Math.exp(-1 / (dec * SR)), ph = Math.random() * 6; let e = a; for (let i = i0, n = 0; i < o.length && e > a * .0008; i++, n++) { o[i] += Math.sin(w * n + ph) * e * Math.min(1, n / (att * SR)); e *= k; } };
  // bruit dans une bande qui glisse de f0 à f1 en passant par fm ; enveloppe en cloche
  const souffle = (o, t0, d, f0, fm, f1, a, q = 1.2, pic = .35) => { let l = 0, b = 0; const n = Math.floor(d * SR), i0 = Math.floor(t0 * SR); for (let i = 0; i < n && i0 + i < o.length; i++) { const u = i / n, f = u < pic ? f0 + (fm - f0) * (u / pic) : fm + (f1 - fm) * ((u - pic) / (1 - pic)), g = 2 * Math.sin(Math.PI * Math.min(f, 7000) / SR), e = u < pic ? Math.sin(u / pic * Math.PI / 2) ** 2 : Math.cos((u - pic) / (1 - pic) * Math.PI / 2) ** 2; l += g * b; const h = (Math.random() * 2 - 1) - l - b / q; b += g * h; o[i0 + i] += b * a * e; } };
  const coup = (o, t0, f0, f1, a, dec) => { let ph = 0; const i0 = Math.floor(t0 * SR); for (let i = i0; i < o.length; i++) { const t = (i - i0) / SR, e = Math.exp(-t / dec); if (e < .001) break; ph += 2 * Math.PI * (f1 + (f0 - f1) * Math.exp(-t / .025)) / SR; o[i] += Math.sin(ph) * e * a * Math.min(1, t / .002); } };
  const fin = (o, pk) => { let m = 0; for (let i = 0; i < o.length; i++) { o[i] = Math.tanh(o[i] * 1.2); m = Math.max(m, Math.abs(o[i])); } const n = Math.floor(.012 * SR); for (let i = 0; i < o.length; i++) o[i] *= pk / m * Math.min(1, (o.length - i) / n); return o; };
  const RAP = [1, 1.34, 1.71, 2.13, 2.62, 3.18, 3.81, 4.47, 5.3, 6.1];
  const metal = (o, t0, f, a, dec) => RAP.forEach((r, i) => { for (const s of [-1, 1]) mode(o, t0, f * r * (1 + s * rnd(.002, .012)), a * rnd(.6, 1) / (1 + i * .55), dec / (1 + i * .42)); });
  const choc = (d, f, dec, n, sourd, pk) => { const o = mk1(d); let t = 0; for (let i = 0; i < n; i++) { const a = i ? .55 / i : 1; metal(o, t, f * rnd(.94, 1.06), .2 * a, dec); souffle(o, t, .022, 1500, 2600, 900, 1.1 * a, .8, .1); t += rnd(.018, .036); } coup(o, 0, 210, 72, sourd, .055); return fin(o, pk); };
  const rep = (n, f) => Array.from({ length: n }, f), un = (d, pk, f) => [(() => { const o = mk1(d); f(o); return fin(o, pk); })()];
  // Acier contre acier : bruit large qui tient, bouquets de résonances aiguës qui se relaient, coup sourd dessous.
  const bande = (o, t0, d, lo, hi, a, dec) => { const n = Math.floor(d * SR), i0 = Math.floor(t0 * SR), k1 = 1 - Math.exp(-2 * Math.PI * hi / SR), k2 = 1 - Math.exp(-2 * Math.PI * lo / SR); let x = 0, x2 = 0, y = 0; for (let i = 0; i < n && i0 + i < o.length; i++) { x += k1 * (Math.random() * 2 - 1 - x); x2 += k1 * (x - x2); y += k2 * (x2 - y); const t = i / SR; o[i0 + i] += (x2 - y) * a * Math.min(1, t / .0015) * (t < d - dec ? 1 : Math.cos((t - d + dec) / dec * Math.PI / 2) ** 2); } };
  const acier = (d, tient, f, a, sourd, pk) => { const o = mk1(d); bande(o, 0, tient, 2100, 8200, 1.5 * a, tient * .55); for (let i = 0, n = Math.round(5 + tient * 34); i < n; i++) mode(o, i < 5 ? 0 : rnd(0, tient * .8), f * rnd(.9, 2.7), rnd(.1, .2) * a, rnd(.025, .06), .0008); for (const r of [1, 1.013, 1.31]) mode(o, .01, f * 1.36 * r, .09 * a, d * .16, .002); for (const r of [.42, .53]) mode(o, 0, f * r, .12 * a, .05); coup(o, 0, 260, 95, sourd, .05); return fin(o, pk); };
  SONS.hit = () => rep(5, () => acier(.55, rnd(.24, .32), rnd(2350, 2750), 1, .5, .5));
  SONS.frole = () => rep(5, () => acier(.2, rnd(.05, .09), rnd(2500, 3000), .8, .2, .26));
  SONS.clash = () => rep(3, () => acier(.95, .42, rnd(2050, 2350), 1.1, 1, .66));
  SONS.wall = () => rep(3, () => acier(.26, .07, rnd(1500, 1800), .6, .7, .32));
  SONS.meule = () => un(3.4, .3, o => { bande(o, 0, 3.4, 2500, 4700, 1.3, .12); for (let i = 0; i < 110; i++) mode(o, rnd(0, 3.2), rnd(2300, 4300), rnd(.03, .1), rnd(.03, .1), .004); for (let i = 0; i < o.length; i++) o[i] *= .8 + .2 * Math.sin(i / SR * 2 * Math.PI * 23); });
  SONS.boom = () => un(2.4, .85, o => { coup(o, 0, 160, 34, 1.7, .5); bande(o, 0, 1.6, 60, 900, 3.2, 1.45); bande(o, 0, .5, 1200, 6500, 1.3, .45); for (let i = 0; i < 16; i++) mode(o, rnd(.15, 1.3), rnd(1700, 4600), rnd(.03, .08), rnd(.03, .09), .001); });
  SONS.tap = () => rep(4, () => choc(.1, rnd(760, 900), .018, 1, .25, .2));
  SONS.atk = () => rep(3, () => { const o = mk1(.4); souffle(o, 0, .36, 220, rnd(950, 1250), 330, 1, 1.5, .42); coup(o, .1, 130, 62, .22, .09); return fin(o, .4); });
  // esquive : souffle clair et très court qui grimpe vers l'aigu
  SONS.esq = () => rep(3, () => { const o = mk1(.32), n = Math.floor(.27 * SR); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const u = i / n, m = Math.min(1, u / .5), f = 1500 * (rnd(6.4, 6.6)) ** m, k = 1 - Math.exp(-2 * Math.PI * f / SR), kb = 1 - Math.exp(-2 * Math.PI * f * .3 / SR), x = Math.random() * 2 - 1; a += k * (x - a); b += k * (a - b); c += kb * (b - c); o[i] = (b - c) * (u < .5 ? Math.sin(u * Math.PI) ** 2 : Math.cos((u - .5) * Math.PI) ** 2); } coup(o, .03, 170, 90, .06, .05); return fin(o, .3); });
  SONS.gate = () => un(.8, .45, o => { souffle(o, 0, .7, 1300, 800, 160, 1, 1.4, .12); coup(o, .02, 170, 48, .6, .18); });
  SONS.ulti = () => un(1.7, .72, o => { souffle(o, 0, .55, 160, 1700, 1900, .7, 2, .9); coup(o, .5, 150, 38, 1.2, .38); for (const f of [110, 164.8, 220, 329.6]) mode(o, .5, f, .16, .5, .02); metal(o, .5, 520, .07, .3); souffle(o, .5, 1, 1900, 1100, 180, .4, 1, .05); });
  SONS.vent = () => un(1.3, .34, o => souffle(o, 0, 1.25, 180, 900, 260, 1, 1.1, .5));
  SONS.bon = () => un(.4, .3, o => { mode(o, 0, 784, .5, .07, .003); mode(o, 0, 1175, .26, .06, .003); coup(o, 0, 240, 150, .2, .02); });
  SONS.parfait = () => un(.6, .34, o => { mode(o, 0, 784, .4, .07, .003); mode(o, .055, 1175, .5, .13, .003); mode(o, .055, 1568, .16, .1, .003); coup(o, 0, 240, 150, .2, .02); });
  SONS.rip = () => un(.95, .6, o => { let t = 0; for (let i = 0; i < 24; i++) { mode(o, t, 1250 + i * 22, .16, .004); souffle(o, t, .007, 1700, 2100, 1300, .5, 1, .2); t += .021 - i * .0006; } souffle(o, .05, .6, 260, 1500, 280, .8, 1.3, .5); coup(o, t, 180, 55, .8, .1); metal(o, t, 640, .1, .09); });
  SONS.win = () => un(1.9, .42, o => { [[0, 293.7], [.13, 440], [.26, 587.3], [.26, 740], [.26, 293.7]].forEach(([t, f]) => { mode(o, t, f, .34, .34, .008); mode(o, t, f * 2, .1, .2, .008); mode(o, t, f * 1.003, .2, .34, .008); }); });
  SONS.lose = () => un(1.5, .36, o => { [[0, 293.7], [.2, 246.9], [.42, 196]].forEach(([t, f]) => { mode(o, t, f, .4, .3, .012); mode(o, t, f / 2, .3, .35, .012); }); });
  SONS.clic = () => un(.08, .16, o => { mode(o, 0, 620, .4, .012, .001); coup(o, 0, 260, 160, .3, .015); });
}
let AC, BUS; const TAMP = {}, dernier = {};
const BRUT = {}, brut = k => BRUT[k] = BRUT[k] || SONS[k](), prep = k => { const c = TAMP[k]; if (c && c.ac === AC) return c; const l = brut(k).map(a => { const b = AC.createBuffer(1, a.length, SR); b.getChannelData(0).set(a); return b; }); l.ac = AC; return TAMP[k] = l; };
let SORTIE, essais = 0;
function ac(e) {
  try {
    // iPhone : joue même quand le bouton silencieux est activé (comme une appli de musique)
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (x) {}
    // un contexte fermé, ou qui refuse de repartir après plusieurs gestes, est remplacé
    if (AC && (AC.state === 'closed' || AC.state !== 'running' && essais > 5)) { if (AC.state !== 'closed') AC.close().catch(() => {}); AC = BUS = null; essais = 0; for (const k in dernier) delete dernier[k]; }
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)(); const c = SORTIE = AC.createDynamicsCompressor(), lp = AC.createBiquadFilter(); c.threshold.value = -16; c.ratio.value = 5; c.connect(AC.destination); lp.type = 'lowpass'; lp.frequency.value = Math.min(11000, AC.sampleRate * .45); lp.Q.value = .5; lp.connect(c); BUS = AC.createGain(); BUS.gain.value = .85; BUS.connect(lp);
      try { const rv = AC.createConvolver(), w = AC.createGain(), n = Math.floor(AC.sampleRate * .7), ir = AC.createBuffer(2, n, AC.sampleRate); for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; a[i] = l * Math.exp(-i / n * 6); } } rv.buffer = ir; w.gain.value = .22; lp.connect(rv); rv.connect(w); w.connect(c); } catch (x) {} // écho court d'arène, facultatif
    }
    if (AC.state !== 'running') { if (e && e.type !== 'pointerdown') essais++; const p = AC.resume(); if (p && p.catch) p.catch(() => {}); } else essais = 0;
  } catch (x) { console.warn('Son indisponible', x); }
}
for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, ac, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && AC && AC.state !== 'running') { const p = AC.resume(); if (p && p.catch) p.catch(() => {}); } });
// Prépare les sons petit à petit après l'affichage, pour ne rien figer pendant un duel.
setTimeout(function go(l = Object.keys(SONS)) { try { if (l.length) { brut(l.shift()); setTimeout(go, 30, l); } } catch (e) {} }, 600);
function snd(k, p = 1) {
  if (!AC || !BUS || !S.son || !SONS[k]) return; const t = AC.currentTime; if (t - (dernier[k] ?? -1) < .06) return; dernier[k] = t;
  const l = prep(k), s = AC.createBufferSource(), g = AC.createGain(); s.buffer = l[Math.floor(Math.random() * l.length)]; s.loop = k === 'meule'; s.playbackRate.value = l.length > 1 ? .95 + Math.random() * .1 : 1; g.gain.value = Math.min(1.3, p); s.connect(g).connect(BUS); s.start(); return () => { try { g.gain.setTargetAtTime(0, AC.currentTime, .03); s.stop(AC.currentTime + .2); } catch (e) {} };
}
