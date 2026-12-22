'use strict';
/* Lanceur de Girovent en 3D (dessin original), vu du dessus : la toupie est dans le berceau, la poignée sur le côté,
   et on tire la tirette vers soi. */
let P = null; // lanceur en cours : {t, pull, len, cb}
const LX = { m: null, G: null, col: '', time: 0, ang: 0, out: null, vu: 0, pull: 0 };
function puller(t, cb) { P = { t, pull: 0, len: Math.min(230, H * .28), v: 0, cb, id: null }; }
function fire(v) { if (!P || P.done) return; P.done = true; snd('rip'); const cb = P.cb; LX.out = { t: P.t, k: 0 }; P = null; cb(clamp(Math.round(34 + v * 26), 30, 100)); }
const vive = h => { const n = rgb(h), m = Math.max(...n) || 1; return m < .12 ? '#6fe9ff' : h; }; // accent lisible même pour une toupie noire
function lanceurMesh(acc) {
  if (LX.m && LX.G === G && LX.col === acc) return LX.m;
  if (LX.m && LX.G === G) for (const k in LX.m) G.gl.deleteBuffer(LX.m[k].b);
  const blanc = rgb('#e4ebf0'), gris = rgb('#8996a1'), noir = rgb('#1b232b'), nuit = rgb('#0c1116'), A = rgb(acc);
  // plaque biseautée : contour [x, z], du bas y0 au haut y1, puis déformation f
  const plaque = (g, l, y0, y1, b, col, m, f = p => p) => { const cx0 = l.reduce((s, p) => s + p[0], 0) / l.length, cz = l.reduce((s, p) => s + p[1], 0) / l.length, n = l.length, r = (p, y, k) => { const dx = p[0] - cx0, dz = p[1] - cz, d = Math.hypot(dx, dz) || 1, q = Math.max(0, d - k) / d; return f([cx0 + dx * q, y, cz + dz * q]); };
    for (let i = 0; i < n; i++) { const p = l[i], q = l[(i + 1) % n]; g.quad(r(p, y0, b), r(q, y0, b), r(q, y0 + b, 0), r(p, y0 + b, 0), col, m); g.quad(r(p, y0 + b, 0), r(q, y0 + b, 0), r(q, y1 - b, 0), r(p, y1 - b, 0), col, m); g.quad(r(p, y1 - b, 0), r(q, y1 - b, 0), r(q, y1, b), r(p, y1, b), col, m); g.tri(r(p, y1, b), r(q, y1, b), f([cx0, y1, cz]), col, m); g.tri(r(p, y0, b), r(q, y0, b), f([cx0, y0, cz]), col, m); } };
  const boite = (g, x0, x1, y0, y1, z0, z1, b, col, m, f) => plaque(g, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, b, col, m, f);
  const c = builder(), e = builder(), k = builder(), h = builder(), he = builder(), N = 120;
  const corps = rgb(shade(acc, -.12)), sombre = rgb(shade(acc, -.55)), n0 = parseInt(acc.slice(1), 16), chaud = (n0 >> 16) > (n0 & 255) + 30, B = rgb(chaud ? '#2fb8e6' : '#ff5a2e');
  const bos = t => clamp(Math.cos(3 * (t - Math.PI / 2)) * 2.2 + .3, 0, 1), ro = (q, r = 0) => t => (1.36 + .17 * bos(t)) * q + r;
  // fond et berceau ouvert
  c.rings(N, [[0, .08], [1.02, .08], [1.02, .1], [1.16, .1]], nuit, .4); e.rings(N, [[1.02, .1], [1.02, .125], [1.055, .125], [1.055, .1]], A, 0);
  c.rings(N, [[1.1, 0], [ro(1, -.05), 0], [ro(1), .07], [ro(1), .3]], sombre, .3); c.rings(N, [[ro(1), .3], [ro(1, .035), .33], [ro(1, .035), .62], [ro(1, -.05), .74], [1.27, .76]], corps, .18);
  c.rings(N, [[1.27, .76], [1.25, .72], [1.2, .72], [1.18, .76], [1.14, .74], [1.13, .1]], noir, .8);
  const tour = (a, y = 0) => p => { const C = Math.cos(a), Z = Math.sin(a); return [C * p[0] - Z * p[2], p[1] + y, Z * p[0] + C * p[2]]; };
  // plaques claires des bossages, avec un trait lumineux
  for (const a of [-Math.PI / 6, Math.PI * 7 / 6]) { const f = tour(a); plaque(c, [[1.3, -.36], [1.46, -.42], [1.52, -.16], [1.45, 0], [1.52, .16], [1.46, .42], [1.3, .36], [1.34, 0]], .7, .82, .025, blanc, .25, f); boite(e, 1.385, 1.41, .82, .832, -.24, .24, .004, A, 0, f); }
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; if (bos(a) < .1) boite(c, 1.285, 1.335, .755, .785, -.018, .018, .006, noir, .4, tour(a)); }
  // trois griffes qui retiennent la toupie
  for (let i = 0; i < 3; i++) plaque(k, [[1.26, -.13], [1.26, .13], [1.06, .09], [.9, .015], [.9, -.015], [1.06, -.09]], .72, .86, .03, gris, 1, tour(i / 3 * TAU - Math.PI / 2));
  // col, garde et poignée
  plaque(c, [[-1.28, -.5], [-1.28, .42], [-1.86, .34], [-1.86, -.34]], .06, .68, .06, sombre, .3); for (const x of [-1.5, -1.62, -1.74]) boite(c, x - .025, x + .025, .6, .72, -.3, .3, .02, gris, 1);
  plaque(c, [[-1.84, -.6], [-1.98, -.68], [-2.06, -.6], [-2.06, .5], [-1.98, .62], [-1.84, .52]], -.04, .86, .05, corps, .18); boite(e, -1.965, -1.935, .86, .872, -.4, .34, .004, A, 0);
  plaque(c, [[-2.02, -.36], [-2.55, -.27], [-2.9, -.18], [-3.0, .46], [-2.6, .36], [-2.02, .36]], .04, .74, .1, corps, .18); plaque(c, [[-2.86, -.18], [-3.7, .1], [-3.52, .82], [-2.92, .46]], .04, .74, .1, corps, .18);
  plaque(c, [[-3.6, 0], [-3.98, .13], [-4.06, .28], [-3.86, 1.0], [-3.74, 1.04], [-3.38, .84]], -.02, .82, .07, sombre, .3); plaque(c, [[-3.76, .16], [-3.9, .22], [-3.75, .84], [-3.62, .8]], .81, .85, .012, blanc, .25);
  plaque(c, [[-2.16, -.19], [-2.8, -.07], [-2.84, .24], [-2.16, .2]], .72, .775, .02, noir, .5); plaque(c, [[-2.84, -.05], [-3.44, .14], [-3.36, .5], [-2.88, .26]], .72, .775, .02, noir, .5);
  for (let i = 0; i < 5; i++) { const x = -2.3 - i * .24, z = i < 3 ? .02 + i * .03 : .1 + (i - 2) * .075; boite(c, -.028, .028, .76, .81, -.13, .13, .012, gris, .9, p => tour(i < 3 ? .15 : .3)([p[0], p[1], p[2]]).map((v, j) => v + [x, 0, z][j])); }
  // sortie de la tirette
  plaque(c, [[-.42, 1.4], [.42, 1.4], [.34, 1.86], [-.34, 1.86]], -.12, .66, .06, sombre, .3); plaque(c, [[-.26, 1.46], [.26, 1.46], [.2, 1.78], [-.2, 1.78]], .64, .72, .03, blanc, .25); plaque(e, [[-.07, 1.54], [.07, 1.54], [0, 1.7]], .72, .735, .004, A, 0);
  // crémaillère et poignée de tirage en triangle ouvert
  boite(h, -.1, .1, .02, .09, .1, 2.1, .012, gris, 1); for (let i = 0; i < 16; i++) for (const s of [-1, 1]) boite(h, s * .125 - .03, s * .125 + .03, .02, .09, .15 + i * .118, .2 + i * .118, .008, gris, 1);
  { const o = [[-.15, 1.94], [.15, 1.94], [.7, 2.24], [.78, 2.4], [.66, 2.52], [-.66, 2.52], [-.78, 2.4], [-.7, 2.24]], q = [[-.07, 2.08], [.07, 2.08], [.46, 2.28], [.5, 2.35], [.46, 2.39], [-.46, 2.39], [-.5, 2.35], [-.46, 2.28]], y0 = -.06, y1 = .3, lv = (l, y) => l.map(v => [v[0], y, v[1]]), mi = o.map((p, i) => [(p[0] * 2 + q[i][0]) / 3, (p[1] * 2 + q[i][1]) / 3]), mj = o.map((p, i) => [(p[0] + q[i][0] * 2) / 3, (p[1] + q[i][1] * 2) / 3]), pr = [[o, y0], [o, y1 - .07], [mi, y1], [mj, y1], [q, y1 - .07], [q, y0], [o, y0]];
    for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; for (let r = 0; r < 6; r++) { const [a, ya] = pr[r], [b, yb] = pr[r + 1]; h.quad([a[i][0], ya, a[i][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]], B, .2); } } }
  boite(he, -.38, .38, .3, .312, 2.445, 2.465, .004, rgb('#ffffff'), 0);
  LX.G = G; LX.col = acc; return LX.m = { c: upload(c.v), e: upload(e.v), k: upload(k.v), h: upload(h.v), he: upload(he.v) };
}
/* Dessine le lanceur tant qu'un timing ou un tirage est en cours, puis son recul après le lancer. */
function drawPuller(dt, flip) {
  const o = LX.out, t = D ? D.t : P ? P.t : o && o.t; if (!t) { LX.vu = 0; return; }
  if (D || P) LX.out = null; else { o.k += dt / .5; if (o.k >= 1) { LX.out = null; return; } }
  if (P && P.id === null) P.pull *= .8; const out = LX.out ? LX.out.k : 0, tire = P ? P.pull / P.len : out ? 1 : 0, ch = D ? D.sum / 3 : 1; LX.pull += (tire - LX.pull) * Math.min(1, dt * 26); LX.vu = Math.min(1, LX.vu + dt * 2.4); LX.time += dt; LX.ang += dt * (.5 + ch * 2 + LX.pull * 16 + (out ? 40 : 0));
  const c = cx, acc = vive(sprite(t).C), al = 1 - out, ent = 1 - (1 - LX.vu) ** 3; c.save(); if (flip) { c.translate(W, H); c.rotate(Math.PI); }
  // fond : dégradé dans la couleur de la toupie, trame de points et éclats qui fusent
  const n = parseInt(acc.slice(1), 16), ton = k => `rgb(${[(n >> 16) * .55 + 40, (n >> 8 & 255) * .4 + 14, (n & 255) * .6 + 62].map(v => Math.round(v * k)).join()})`, bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, ton(.95)); bg.addColorStop(.5, ton(.5)); bg.addColorStop(1, ton(.2));
  c.globalAlpha = ent * al * al; c.fillStyle = bg; c.fillRect(-W, -H, W * 3, H * 3); if (!LX.pts) { LX.pts = mk(12); const q = LX.pts.getContext('2d'); q.fillStyle = '#fff'; for (const [x, y] of [[3, 3], [9, 9]]) { q.beginPath(); q.arc(x, y, 1.5, 0, TAU); q.fill(); } }
  c.globalAlpha = .06 * ent * al; c.fillStyle = c.createPattern(LX.pts, 'repeat'); c.fillRect(0, 0, W, H); const vg = c.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, Math.hypot(W, H) * .6); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#02050bcc'); c.globalAlpha = ent * al * al; c.fillStyle = vg; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const a = i * 2.399 + .3, u = (i * .137 + LX.time * (.16 + ch * .3 + LX.pull * 1.6)) % 1, R = Math.hypot(W, H) * .5, r0 = R * (.42 + u * .5), l = R * (.1 + .22 * u) * (1 + ch * .5 + LX.pull), g = (2 + i % 4) * (.5 + u) * (1 + LX.pull), C = Math.cos(a), Z = Math.sin(a), x = W / 2 + C * r0, y = H / 2 + Z * r0; c.globalAlpha = Math.sin(u * Math.PI) * (.25 + .3 * ch + .4 * LX.pull) * al * ent; c.fillStyle = i % 3 ? '#fff' : acc; c.beginPath(); c.moveTo(x, y); c.lineTo(x + C * l - Z * g, y + Z * l + C * g); c.lineTo(x + C * l + Z * g, y + Z * l - C * g); c.fill(); }
  c.globalAlpha = al;
  if (!glInit()) { drawTop(c, t, W / 2, H * .45, Math.min(W, H) * .24, LX.ang, ch * 25, .8); c.strokeStyle = acc; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, H * .45); c.lineTo(W / 2, H * .72 + LX.pull * H * .2); c.stroke(); c.restore(); return; }
  const m = lanceurMesh(acc), d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d), f = .52, asp = W / H, tr = (LX.pull * .05 + (D ? 0 : .008)) * (matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1);
  const land = asp > 1, Dist = Math.max(asp > 1 ? D ? 11.4 : 10.2 : 9, 3.7 / (2 * Math.tan(f / 2) * asp)) * (1.3 - .3 * ent) * (1 - LX.pull * .06), yaw = -.1 + Math.sin(LX.time * .7) * .04, el = 1.06 + Math.sin(LX.time * .5) * .02, tg = [land ? -.75 : -.15, .3, (land ? D ? .95 : .62 : D ? .75 : .4)], j = () => (Math.random() - .5) * tr; LX.tg = LX.tg && LX.vu > .1 ? LX.tg.map((v, i) => v + (tg[i] - v) * Math.min(1, dt * 7)) : tg; const eye = [LX.tg[0] + Math.sin(yaw) * Math.cos(el) * Dist + j(), LX.tg[1] + Math.sin(el) * Dist + j(), LX.tg[2] + Math.cos(yaw) * Math.cos(el) * Dist];
  const vp = M4.mul(M4.persp(f, asp, .5, 60), M4.look(eye, LX.tg)), up = out ? out * out * 2.6 : 0, dec = -out * out * 5, M = M4.put([dec, up, 0], [out * .4, 1, 0], 0, 1), z = LX.pull * 1.5, MH = M4.put([dec, up, z + out * 3], [out * .4, 1, 0], 0, 1), lum1 = .35 + ch * .9 + LX.pull * 1.2 + Math.sin(LX.time * 5) * .1;
  begin(w, h, vp, eye); if (!out) putTop(t, M4.put([0, .13, 0], [0, 1, 0], LX.ang * t.dir, 1), LX.pull * 45); else if (out < .6) putTop(t, M4.put([0, .13 - out * 7, 0], [0, 1, 0], LX.ang * t.dir, 1), 70);
  put(m.k, M); put(m.c, M); put(m.h, MH); put(m.e, M, null, 0, 1, 1, lum1); put(m.he, MH, null, 0, 1, 1, lum1);
  // contour sombre façon dessin animé, plus une lueur de la couleur de la toupie
  if (!LX.sil) LX.sil = mk(2); const si = LX.sil, sc = Math.min(1, 900 / Math.max(w, h)), sw = Math.round(w * sc), sh = Math.round(h * sc); if (si.width !== sw || si.height !== sh) { si.width = sw; si.height = sh; } const q = si.getContext('2d'), tr2 = (col, r, a) => { q.globalCompositeOperation = 'copy'; q.drawImage(G.cv, 0, 0, w, h, 0, 0, sw, sh); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, sw, sh); c.globalAlpha = a * al; for (let i = 0; i < 10; i++) c.drawImage(si, Math.cos(i * TAU / 10) * r, Math.sin(i * TAU / 10) * r, W, H); };
  tr2(acc, 6 + LX.pull * 5, .07 + ch * .05); tr2('#04080d', 2.4, 1); c.globalAlpha = al; c.drawImage(G.cv, 0, 0, w, h, 0, 0, W, H);
  const pj = p => { const q = i => vp[i] * p[0] + vp[4 + i] * p[1] + vp[8 + i] * p[2] + vp[12 + i], k = q(3); return [(q(0) / k + 1) * W / 2, (1 - q(1) / k) * H / 2]; }, [x, y] = pj([0, .3, 0]), R = Math.min(W, H) * (.16 + LX.pull * .2 + ch * .06);
  c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, acc); g.addColorStop(.25, acc + '66'); g.addColorStop(1, acc + '00'); c.globalAlpha = (.06 + ch * .12 + LX.pull * .3) * al; c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
  if (out && out < .5) { c.globalAlpha = (1 - out * 2) * .8; c.strokeStyle = '#fff'; c.lineWidth = 2.5 * (1 - out); const [a, b] = pj([0, .4, 0]); c.beginPath(); c.ellipse(a, b, 60 + out * W * .8, 24 + out * W * .32, 0, 0, TAU); c.stroke(); }
  c.globalCompositeOperation = 'source-over';
  if (P && P.id === null) { const [a, b] = pj([0, .2, 2.5 + z]); c.strokeStyle = '#fff'; c.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const u = (LX.time * 1.1 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .9; c.beginPath(); c.moveTo(a - 11, b + 8 + u * 34); c.lineTo(a, b + 17 + u * 34); c.lineTo(a + 11, b + 8 + u * 34); c.stroke(); } }
  c.restore();
}
/* ---------- Jauge de timing : 3 touches avant de tirer ---------- */
let D = null; const ZONE = [.34, .26, .19];
function dial(t, cb) { D = { t, cb, n: 0, sum: 0, k: Math.random() * 6, pos: 0, z: Math.random() - .5, left: 5, fl: 0 }; }
function dialTap() { if (!D) return; const e = Math.abs(D.pos - D.z), w = ZONE[D.n], q = e < w * .4 ? 1 : e < w ? .65 : 0; D.sum += q; msg(q === 1 ? 'Parfait' : q ? 'Bien' : 'Raté', q === 1 ? '#ffd35c' : q ? '#eaf6fa' : '#ff6a45'); if (q) snd(q === 1 ? 'parfait' : 'bon'); if (q === 1 && !(B && B.two)) mission('parf'); D.fl = q; D.n++; D.left = 5; D.z = (Math.random() - .5) * 1.3; if (D.n === 3) { const c = D.cb, v = D.sum / 3; D = null; c(v); } }
function drawDial(dt, flip) {
  if (!D) return; D.left -= dt; if (D.left <= 0) return dialTap(); D.k += dt * (2.5 + D.n * .8); D.pos = Math.sin(D.k); D.fl = Math.max(0, D.fl - dt * 2.5);
  const c = cx, L = Math.min(W * .8, 460) / 2, y = H * (LAND ? .87 : .82), X = v => v / 1.08 * L; c.save(); if (flip) { c.translate(W, H); c.rotate(Math.PI); } c.translate(W / 2, y); c.lineCap = 'butt';
  c.strokeStyle = '#9fdcec'; for (let i = -30; i <= 30; i++) { c.globalAlpha = i % 10 ? .28 : .7; c.lineWidth = 1; const x = i / 30 * L; c.beginPath(); c.moveTo(x, i % 10 ? -4 : -9); c.lineTo(x, i % 10 ? 4 : 9); c.stroke(); }
  const w = ZONE[D.n], zone = (k, col, a, h) => { c.globalAlpha = a; c.fillStyle = col; const x0 = X(D.z - w * k), x1 = X(D.z + w * k); c.beginPath(); c.moveTo(x0 + 4, -h); c.lineTo(x1 + 4, -h); c.lineTo(x1 - 4, h); c.lineTo(x0 - 4, h); c.fill(); };
  zone(1, '#6fe9ff', .22, 9); c.shadowColor = '#ffd35c'; c.shadowBlur = 14; zone(.4, '#ffd35c', .95, 9); c.shadowBlur = 0;
  const x = X(D.pos); c.globalAlpha = 1; c.fillStyle = '#fff'; c.shadowColor = '#6fe9ff'; c.shadowBlur = 12; c.fillRect(x - 1, -20, 2, 40); c.beginPath(); c.moveTo(x, -17); c.lineTo(x + 6, -26); c.lineTo(x - 6, -26); c.fill(); c.shadowBlur = 0;
  for (let i = 0; i < 3; i++) { c.save(); c.translate(-L + 8 + i * 20, -30); c.rotate(Math.PI / 4); c.globalAlpha = i < D.n ? 1 : .6; c.strokeStyle = '#9fdcec'; c.lineWidth = 1.2; c.strokeRect(-4, -4, 8, 8); if (i < D.n) { c.fillStyle = '#ffd35c'; c.fillRect(-4, -4, 8, 8); } c.restore(); }
  c.globalAlpha = .85; c.fillStyle = '#eaf6fa'; c.textAlign = 'center'; c.font = '400 14px "Chakra Petch",sans-serif'; c.fillText('Touche dans la zone dorée', 0, 34, W - 24); if (B && !flip) { c.globalAlpha = .75; c.font = '400 13px "Chakra Petch",sans-serif'; if (LAND) { c.textAlign = 'left'; c.fillText(AREN.nom, 28 - W / 2, 16, W / 2 - L - 36); c.fillText(AREN.info, 28 - W / 2, 34, W / 2 - L - 36); } else c.fillText(AREN.nom + ' · ' + AREN.info, 0, 54, W - 24); } c.restore();
}
