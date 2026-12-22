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
  SONS.hit = () => rep(6, () => choc(.42, rnd(620, 900), .085, 2, .5, .55));          // attaque qui porte
  SONS.frole = () => rep(5, () => choc(.2, rnd(640, 860), .04, 2, .22, .24));       // contact léger
  SONS.clash = () => rep(3, () => choc(.9, rnd(430, 560), .2, 4, .9, .72));           // grand choc
  SONS.wall = () => rep(3, () => choc(.24, rnd(360, 470), .04, 1, .7, .32));
  SONS.tap = () => rep(4, () => choc(.1, rnd(760, 900), .018, 1, .25, .2));
  SONS.atk = () => rep(3, () => { const o = mk1(.4); souffle(o, 0, .36, 220, rnd(950, 1250), 330, 1, 1.5, .42); coup(o, .1, 130, 62, .22, .09); return fin(o, .4); });
  SONS.esq = () => rep(3, () => { const o = mk1(.3); souffle(o, 0, .16, 420, 1350, 900, .9, 1.8, .4); souffle(o, .07, .2, 900, 1150, 320, .5, 1.6, .3); return fin(o, .3); });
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
const prep = k => { if (!TAMP[k]) TAMP[k] = SONS[k]().map(a => { const b = new AudioBuffer({ length: a.length, sampleRate: SR }); b.copyToChannel(a, 0); return b; }); return TAMP[k]; };
function ac() {
  try {
    if (!AC) { AC = new (window.AudioContext || webkitAudioContext)(); const c = AC.createDynamicsCompressor(), lp = AC.createBiquadFilter(), rv = AC.createConvolver(), w = AC.createGain(), n = Math.floor(AC.sampleRate * .7), ir = AC.createBuffer(2, n, AC.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; a[i] = l * Math.exp(-i / n * 6); } } // écho court d'arène
      rv.buffer = ir; w.gain.value = .22; lp.type = 'lowpass'; lp.frequency.value = 7200; lp.Q.value = .5; c.threshold.value = -16; c.ratio.value = 5; BUS = AC.createGain(); BUS.gain.value = .85; BUS.connect(lp); lp.connect(c); lp.connect(rv).connect(w).connect(c); c.connect(AC.destination); }
    if (AC.state !== 'running') AC.resume();
  } catch (e) {}
}
addEventListener('pointerdown', ac);
// Prépare les sons petit à petit après l'affichage, pour ne rien figer pendant un duel.
setTimeout(function go(l = Object.keys(SONS)) { try { if (l.length) { prep(l.shift()); setTimeout(go, 30, l); } } catch (e) {} }, 600);
function snd(k, p = 1) {
  if (!AC || !BUS || !S.son || !SONS[k]) return; const t = AC.currentTime; if (t - (dernier[k] ?? -1) < .06) return; dernier[k] = t;
  const l = prep(k), s = AC.createBufferSource(), g = AC.createGain(); s.buffer = l[Math.floor(Math.random() * l.length)]; s.playbackRate.value = l.length > 1 ? .95 + Math.random() * .1 : 1; g.gain.value = Math.min(1.3, p); s.connect(g).connect(BUS); s.start();
}
