'use strict';
/* Vraies formes 3D des toupies Beyblade X : lame + ratchet + bit, chargés à la demande depuis modeles_x/.
   À charger en dernier. Tant qu'un modèle n'est pas arrivé (ou sans réseau), la toupie sculptée par le moteur le remplace.
   Fichier .bin : 'GVT1', nb sommets, nb indices, échelle (mm), 16 couleurs + métal, positions, normales (4e octet : matière), indices.
   Matières : 0 métal, 1 plastique, 2 pastille centrale, 3 creux. */
const V3D = { f: new Map(), dir: 'modeles_x/', H: .86 }; // H : toupies un peu tassées pour rester à la hauteur des autres
{
  const x3 = t => t && t.rar !== 'UR' && X3D.t[t.nom0 || t.nom] || null;
  for (const t of TOPS) { const m = x3(t); if (!m) continue; t.x3 = m; t.dir = m[5] ? -1 : 1; if (t.cat) t.cat = { ...t.cat, col: [m[6], m[6]] }; if (t.forme) t.forme = { ...t.forme, col: m[6] }; }

  /* ---------- Chargement ---------- */
  const lire = b => { const d = new DataView(b); if (d.getUint32(0, true) !== 0x31545647) throw Error('modèle illisible'); const n = d.getUint32(4, true), i = d.getUint32(8, true); return { n, s: d.getFloat32(12, true) / 32767, pal: new Uint8Array(b, 16, 64), p: new Int16Array(b, 80, n * 4), q: new Int8Array(b, 80 + n * 8, n * 4), i: new Uint16Array(b, 80 + n * 12, i) }; };
  const charge = f => { let e = V3D.f.get(f); if (e && (e.d || e.w || performance.now() < e.retry)) return e; e = { d: null, w: true, retry: 0 }; V3D.f.set(f, e); fetch(V3D.dir + f + '.bin?v=2').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => { e.d = lire(b); e.w = false; pret(); }).catch(() => { e.w = false; e.retry = performance.now() + 8000; }); return e; };
  // Pièces de la toupie : null si une pièce personnalisée n'a pas de vrai modèle (toupie sculptée par le moteur).
  const recette = t => { const c = t.c || {}; let l = t.x3, a = t.x3, b = t.x3; if (!l && c.roue == null) return null;
    for (const k of ['roue', 'anneau', 'boulon', 'cadre', 'pointe']) { const v = c[k]; if (v == null || v === 'FR-none') continue; const o = typeof v === 'number' ? TOPS[v] : null; if (!o || !o.x3) return null; if (k === 'roue') l = o.x3; else if (k === 'anneau') a = o.x3; else if (k === 'pointe') b = o.x3; }
    return l && a && b ? { l, a, b, ax: c.axe ?? 1, cm: c.cm != null ? METAUX[c.cm] : l[7] || null, ca: c.ca != null ? (typeof c.ca === 'string' ? c.ca : TEINTES[c.ca]) : a !== l ? a[6] : l[8] || null, cb: c.cb != null ? TEINTES[c.cb] : null } : null; };
  const fichiers = r => [r.l[0], r.l[1] && 'r-' + r.l[1], 'b-' + r.b[2]].filter(Boolean);
  const dispo = t => { const r = recette(t); if (!r) return null; r.d = fichiers(r).map(f => charge(f).d); return r.d.every(Boolean) ? r : null; };
  V3D.prepare = t => { if (t) dispo(t); };

  /* ---------- Assemblage ---------- */
  const lumi = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
  const ajoute = (o, m, K, dx, dy, dz, sy, teinte, garde) => { const { p, q, i, pal, s } = m, H = V3D.H, k = s / K; let a = o.n;
    const cols = []; for (let g = 0; g < 16; g++) for (let c = 0; c < 4; c++) cols.push(teinte([pal[g * 4] / 255, pal[g * 4 + 1] / 255, pal[g * 4 + 2] / 255], c));
    for (let j = 0; j < i.length; j += 3) { if (garde && !garde(q[i[j] * 4 + 3])) continue; for (let e = 0; e < 3; e++) { const v = i[j + e] * 4, x = q[v], y = q[v + 1] / (H * sy), z = q[v + 2], l = Math.hypot(x, y, z) || 1, c = cols[p[v + 3] * 4 + q[v + 3]], V = o.v; V[a++] = p[v] * k + dx / K; V[a++] = (p[v + 1] * k * sy + dy / K) * H; V[a++] = p[v + 2] * k + dz / K; V[a++] = x / l; V[a++] = y / l; V[a++] = z / l; V[a++] = c[0]; V[a++] = c[1]; V[a++] = c[2]; V[a++] = pal[p[v + 3] * 4 + 3] / 255; } } o.n = a; };
  // flou de rotation : couleur moyenne des faces vues du dessus, par rayon
  const flou = v => { const N = 40, s = Array.from({ length: N }, () => [0, 0, 0, 0]); for (let i = 0; i < v.length; i += 10) { if (v[i + 4] < .35) continue; const r = Math.min(N - 1, Math.floor(Math.hypot(v[i], v[i + 2]) * N)), y = Math.max(0, v[i + 1]) ** 3, e = s[r]; e[0] += v[i + 6] * y; e[1] += v[i + 7] * y; e[2] += v[i + 8] * y; e[3] += y; }
    const e = mk(256), c = e.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 120); s.forEach((q, i) => { if (q[3]) g.addColorStop((i + .5) / N, `rgba(${q.slice(0, 3).map(x => Math.round(Math.min(1, (x / q[3]) ** .667 * 1.25) * 255)).join()},${i > N * .9 ? .3 : .62})`); }); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return e; };
  // Emblème : une créature du jeu, selon la famille de la toupie, sculptée sur la pastille centrale aux couleurs de la lame.
  const FAM = [[/Dran(?!z)|Drag|Drake|Bahamut|L-Drago|Luster|Wyvern/, 'dragon'], [/Dranzer|Phoenix|Garuda/, 'phénix'], [/Leon|Leone/, 'lion'], [/Shark|Gill/, 'requin'], [/Viper|Orochi/, 'cobra'], [/Hells|Reaper/, 'bouc'], [/Knight|Helm|Emperor|Fortress/, 'griffon'], [/Wizard|Wand/, 'hibou'], [/Samurai|Warrior|Shinobi|Knife/, 'panthère'], [/Unicorn/, 'licorne'], [/Pegas/, 'cheval ailé'], [/Valkyrie|Perseus|Victory/, 'faucon'], [/Rhino|Tricer|Ridge|Brace/, 'rhinocéros'], [/Croc/, 'crocodile'], [/Tyranno|Brachio|Enlil|Titan/, 'salamandre'], [/Weiss|Driger/, 'tigre'], [/Wolf|Fang/, 'loup'], [/Fox/, 'renard'], [/Cerberus/, 'cerbère'], [/Bear/, 'ours'], [/Shell|Draciel/, 'tortue'], [/Whale/, 'narval'], [/Mammoth/, 'mammouth'], [/Goat/, 'bélier'], [/Bison|Golem/, 'taureau'], [/Bucks/, 'cerf'], [/Hornet/, 'mante'], [/Kraken/, 'kraken'], [/Crab/, 'crabe'], [/Bat|Ghost|Vanish/, 'chauve-souris'], [/Scorpio/, 'scorpion'], [/Medusa|Mirage/, 'basilic'], [/Jaguar/, 'lynx'], [/Kong/, 'gorille'], [/Ptera|Spriggan/, 'corbeau'], [/Horus|Sphinx|Sol|Superion/, 'aigle'], [/Mummy/, 'scarabée'], [/Ragna|Cyclops|Xcalibur|Viking/, 'minotaure'], [/Heaven|Ring|Aegis/, 'phalène']];
  const CR = {}; for (const id in CREA) CR[CREA[id].a] = CREA[id];
  const embl = (t, r) => { const nom = Object.keys(X3D.t).find(n => X3D.t[n] === r.l) || t.nom, f = FAM.find(([e]) => e.test(nom)), q = CR[f ? f[1] : 'aigle']; if (!q) return null; const a = r.cb || r.l[6], h = '#' + rgb(a).map(v => Math.round(Math.min(1, v ** .667 * .6 + .4) * 255).toString(16).padStart(2, '0')).join(''); return { ...q, pal: [a, h, q.pal[2], q.pal[3], q.pal[4]] }; };
  // UR : éditions spéciales et dorées. L'esprit de l'ulti est la créature de l'emblème.
  TOPS.filter(t => t.rar === 'UR').forEach((t, i) => { const m = X3D.t[X3D.u[i]]; if (!m) return; t.nom0 = t.nom0 || t.nom; t.nom = X3D.u[i]; t.x3 = m; t.dir = m[5] ? -1 : 1; if (t.cat) t.cat = { ...t.cat, col: [m[6], m[6]] }; t.crea = embl(t, { l: m }); });
  const topMesh0 = topMesh;
  topMesh = (t, ex = 0, only = '') => {
    const r = only === 'cadre' ? null : dispo(t); if (!r) return topMesh0(t, ex, only);
    const key = 'x3|' + (t.key ?? t.id) + '|' + ex + '|' + only; if (meshes.has(key)) { const m = meshes.get(key); meshes.delete(key); meshes.set(key, m); return m; }
    if (meshes.size > 9) { const [k, o] = meshes.entries().next().value; for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); meshes.delete(k); }
    const K = r.l[4], L = r.l[3], Rf = r.l[1] ? X3D.r[r.l[1]] : null, Bf = X3D.b[r.b[2]], sy = [.8, 1, 1.25][r.ax], dl = r.d[0], dr = Rf && r.d[1], db = r.d[r.d.length - 1];
    // hauteurs réelles : la pointe à 0, le ratchet sur l'épaulement du bit, la lame sur le ratchet
    const yb = -Bf[0], ep = yb + Bf[4], yr = Rf ? ep - Rf[0] * sy - .55 : 0, yl = Math.max((Rf ? yr + Rf[1] * sy : ep) - L[0] - .75, yb + Bf[1] - L[1] + .8);
    const o = { v: new Float32Array((dl.i.length + (dr ? dr.i.length : 0) + db.i.length) * 10), n: 0 }, cm = r.cm && rgb(r.cm), ca = r.ca && rgb(r.ca), cb = r.cb && rgb(r.cb), acc = ca || rgb(r.l[6]);
    let ref = .01; for (let g = 0; g < 16; g++) if (dl.pal[g * 4 + 3] > 230) ref = Math.max(ref, lumi([dl.pal[g * 4], dl.pal[g * 4 + 1], dl.pal[g * 4 + 2]]) / 255); // le métal le plus clair de la lame
    const lame = (c, m) => m === 0 && cm ? cm.map(v => v * Math.min(1.1, lumi(c) / ref)) : m === 1 && ca ? ca.map(v => v * (.55 + Math.min(.6, lumi(c)))) : m === 3 && ca ? ca.map(v => v * .18) : m === 2 && cb ? cb : c;
    // ratchet et bit neutres, relevés de la couleur de la toupie
    const socle = (c, m) => m === 0 ? c : m === 3 ? c.map(() => .03) : acc.map(v => v * (.25 + lumi(c) * .9) + .02);
    const bas = (c, m) => m === 3 ? c.map(() => .03) : r.b !== r.l ? rgb(r.b[6]) : acc.map(v => v * .8 + .03);
    const lam = !only || ['roue', 'anneau', 'boulon'].includes(only);
    if (lam) ajoute(o, dl, K, L[2], yl + ex * 11, L[3], 1, lame, only === 'anneau' ? m => m === 1 || m === 3 : only === 'boulon' ? m => m === 2 : null);
    if (dr && (!only || only === 'axe')) ajoute(o, dr, K, Rf[2], yr - ex * 1, Rf[3], sy, socle);
    if (!only || only === 'pointe' || only === 'axe' && !dr) ajoute(o, db, K, Bf[2], yb - ex * 17, Bf[3], 1, bas);
    const cap = builder(); let v = o.v.subarray(0, o.n);
    if (lam && only !== 'anneau') { let y = 0, R = 0; for (let j = 0; j < dl.n; j++) if (dl.q[j * 4 + 3] === 2 && dl.q[j * 4 + 1] > 90) { const x = Math.hypot(dl.p[j * 4] * dl.s + L[2], dl.p[j * 4 + 2] * dl.s + L[3]); if (x < 9.5) { y = Math.max(y, dl.p[j * 4 + 1] * dl.s); R = Math.max(R, x); } } const h = (yl + ex * 11 + y) / K * V3D.H; R = Math.min(.3, R / K * .97); if (R > .1) { cap.rings(48, [[R, h + .004], [0, h + .004]], rgb('#141a24'), .5); const q = embl(t, r); if (q) reliefCrea(q, cap, h - .004, R * .8); const w = new Float32Array(v.length + cap.v.length); w.set(v); w.set(cap.v, v.length); v = w; } }
    if (only) { let a = 9, b = -9; for (let i = 1; i < v.length; i += 10) { a = Math.min(a, v[i]); b = Math.max(b, v[i]); } const d = { boulon: .85, anneau: .72, roue: .54, axe: .32, pointe: .11 }[only] - (a + b) / 2; for (let i = 1; i < v.length; i += 10) v[i] += d; }
    const fan = builder(), h = (yl + L[1]) / K * V3D.H; if (!only && !ex) fan.rings(64, [[1, h - .1], [.3, h + .01]], [1, 1, 1], 0);
    const m = { body: upload(v), cap: upload([]), fan: upload(fan.v), tb: null, tf: texture(flou(v)) }; meshes.set(key, m); return m;
  };

  // vue seule : ces toupies sont plus hautes sur pointe, on les recentre
  const top30 = top3; top3 = (c, t, x, y, r, ang, spin, tilt, ex = 0, only = '') => top30(c, t, x, y + (!only && dispo(t) ? r * .2 * Math.sqrt(1 - Math.min(1, tilt) ** 2) : 0), r, ang, spin, tilt, ex, only);

  /* ---------- Vignettes : images déjà rendues, le modèle n'est chargé que pour la grande vue et les duels ---------- */
  const imgs = new Map(), attente = new Set();
  const image = m => { let e = imgs.get(m[0]); if (e) return e; e = new Image(); e.onload = e.onerror = pret; e.src = V3D.dir + 'v/' + m[0] + '.webp?v=2'; imgs.set(m[0], e); return e; };
  const thumb0 = thumb;
  thumb = e => { const id = +e.dataset.t, p = e.dataset.p, t = TOPS[id]; if (!t) return thumb0(e); const u = p === 'axe' ? withC(DEPART, { axe: id }) : !p && e.dataset.m ? built(id) : t; if (e.classList.contains('big') || e.dataset.p) V3D.prepare(u);
    if (!p && t.x3 && !u.key && !V3D.brut) { const i = image(t.x3); if (i.complete && i.naturalWidth) { const c = mk(200); c.getContext('2d').drawImage(i, 0, 0, 200, 200); return c; } if (!i.complete) { attente.add(e); return mk(200); } }
    if (recette(u) && !dispo(u)) attente.add(e); return thumb0(e); };
  // un fichier est arrivé : on redessine les vignettes qui l'attendaient
  let prevu = false;
  function pret() { if (prevu) return; prevu = true; requestAnimationFrame(() => { prevu = false; const l = [...attente]; attente.clear(); for (const e of l) { if (!e.isConnected || e.width < 2) continue; const ct = e.dataset.ct, id = ct ?? e.dataset.t, p = e.dataset.p, k = p ? p + id : e.dataset.m && TOPS[id] ? built(+id).key ?? id : id; delete thumbs[k]; if (ct) e.dataset.t = ct; const v = thumb(e); if (ct) delete e.dataset.t; e.width = e.height = 200; e.getContext('2d').drawImage(v, 0, 0); } }); }
  if (typeof SCEL !== 'undefined') setTimeout(() => { for (const k of ['R', 'SSR', 'UR']) V3D.prepare(SCEL[k]); }, 1500); // toupies de l'invocation
  const fighter0 = fighter; fighter = (t, ...a) => { V3D.prepare(t); return fighter0(t, ...a); };

  for (const o of meshes.values()) { for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); }
  meshes.clear(); for (const o of [cache, thumbs]) for (const k in o) delete o[k]; customs.length = 0; nav(cur);
}
