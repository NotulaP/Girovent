'use strict';
/* Affichage des modèles du catalogue Beyblade dans le moteur de Girovent. À charger après game.js.
   Chaque GLB a cinq pièces, reliées à celles de l'atelier :
   Upper_Blade = anneau, Metal_Disc = roue, Center_Cap = boulon, Core = axe, Performance_Tip = pointe. */
{
  const recs = new Map(CATALOGUE.toupies.map(r => [r[0], r]));
  for (const t of TOPS) if (t.ri >= CAT0) { const r = recs.get(t.nom); t.cat = { lame: r[5], col: CATALOGUE.couleurs[r[6]] }; }

  // Modèle du catalogue dont vient la pièce k, s'il y en a un.
  const catOf = (t, k) => { const v = t.c && t.c[k]; return k === 'axe' ? t.cat : typeof v === 'string' ? null : (typeof v === 'number' ? TOPS[v] : t).cat; };
  // Triangles [x, hauteur, z] d'une pièce, pointe du modèle ramenée à la hauteur 0.
  const pt = (p, i) => [p[i * 3], p[i * 3 + 2] + .22, -p[i * 3 + 1]];
  // L'index des lames est décalé dans les GLB (29 valeurs par lame) : on reprend la boîte et on referme le dessus.
  const BOITE = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 8, 4, 5, 8, 5, 6, 8, 6, 7, 8, 7, 4, 0, 2, 1, 0, 3, 2];
  const tris = (k, cat) => {
    const q = CATALOGUE.pieces[k], p = q ? q.p : CATALOGUE.lames[cat.lame], l = [], idx = q ? q.i : [];
    if (!q) for (let b = 0; b < p.length / 27; b++) for (const i of BOITE) idx.push(b * 9 + i);
    for (let i = 0; i + 2 < idx.length; i += 3) l.push([pt(p, idx[i]), pt(p, idx[i + 1]), pt(p, idx[i + 2])]); return l;
  };
  // Couleur d'une pièce : celle du modèle, sauf si le joueur l'a changée dans l'atelier.
  const teinte = (t, k, cat) => { const c = t.c || {};
    if (k === 'anneau') return c.ca != null ? (typeof c.ca === 'string' ? c.ca : TEINTES[c.ca]) : cat.col[0];
    if (k === 'boulon') return c.cb != null ? TEINTES[c.cb] : cat.col[1];
    if (k === 'roue' && c.cm != null) return METAUX[c.cm]; return CATALOGUE.pieces[k].teinte; };

  const part0 = part, sprite0 = sprite, topMesh0 = topMesh, paint0 = paint;
  part = (t, k) => { const r = part0(t, k), q = k !== 'cadre' && catOf(t, k); if (!q) return r; r.A = teinte(t, 'anneau', q); r.B = teinte(t, 'boulon', q); r.C = q.col[1]; return r; };

  /* ---------- Vue de dessus : flou de rotation et repli 2D ---------- */
  const vues = new Map();
  sprite = t => {
    if (!['roue', 'anneau', 'boulon'].every(k => catOf(t, k))) return sprite0(t);
    const key = t.key ?? t.id; if (vues.has(key)) { const v = vues.get(key); vues.delete(key); vues.set(key, v); return v; }
    if (vues.size > 11) vues.delete(vues.keys().next().value);
    const Z = 256, base = mk(Z), c = base.getContext('2d'); c.translate(Z / 2, Z / 2); c.lineJoin = 'round';
    for (const k of ['roue', 'anneau', 'boulon']) { const l = tris(k, catOf(t, k)), h = teinte(t, k, catOf(t, k)), path = () => { c.beginPath(); for (const f of l) { f.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0] * 120, p[2] * 120)); c.closePath(); } };
      path(); c.strokeStyle = '#0b1518'; c.lineWidth = 6; c.stroke(); c.lineWidth = 1; for (const f of l) { c.beginPath(); f.forEach(p => c.lineTo(p[0] * 120, p[2] * 120)); c.closePath(); c.fillStyle = c.strokeStyle = h; c.fill(); c.stroke(); } }
    const blur = mk(Z), b = blur.getContext('2d'); b.translate(Z / 2, Z / 2); for (let k = 0; k < 36; k++) { b.rotate(TAU / 36); b.globalAlpha = 1 / (k + 1); b.drawImage(base, -Z / 2, -Z / 2); }
    const A = teinte(t, 'anneau', catOf(t, 'anneau')), side = mk(Z), s = side.getContext('2d'); s.drawImage(base, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = shade(A, -.65); s.fillRect(0, 0, Z, Z);
    const v = { base, blur, side, col: A, C: A }; vues.set(key, v); return v;
  };

  /* ---------- Modèle 3D ---------- */
  const ORDRE = ['pointe', 'axe', 'roue', 'cadre', 'anneau', 'boulon'], ECART = { pointe: -.62, axe: -.34, roue: 0, cadre: .2, anneau: .42, boulon: .85 };
  // Pièce dessinée par le moteur d'origine, récupérée sans l'envoyer à la carte graphique.
  let num = 0;
  const origine = (t, ex, k) => { const u = upload, x = texture, s = sprite, q = { ...t, key: 'tmp' + num++ }; upload = v => v; texture = () => null; sprite = () => ({}); try { return topMesh0(q, ex, k); } finally { upload = u; texture = x; sprite = s; meshes.delete(q.key + '|' + ex + '|' + k); } };
  topMesh = (t, ex = 0, only = '') => {
    if (only ? only === 'cadre' || !catOf(t, only) : !ORDRE.some(k => k !== 'cadre' && catOf(t, k))) return topMesh0(t, ex, only);
    const key = (t.key ?? t.id) + '|' + ex + '|' + only; if (meshes.has(key)) { const m = meshes.get(key); meshes.delete(key); meshes.set(key, m); return m; }
    while (meshes.size > 9) { const [k, o] = meshes.entries().next().value; for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); meshes.delete(k); }
    const fr = labOf(t, 'cadre'), cadre = fr && fr.kind !== 'none', pur = !only && !cadre && ORDRE.every(k => k === 'cadre' || catOf(t, k)); // pur : proportions exactes du GLB
    const h = [-.07, 0, .12][(t.c && t.c.axe) ?? 1], DY = pur ? { roue: 0, anneau: 0, boulon: 0 } : { roue: .06, anneau: .19, boulon: .2 }, g = builder(); let body = [], cap = [];
    for (const k of ORDRE) {
      if (only && only !== k || k === 'cadre' && !cadre) continue;
      const q = k !== 'cadre' && catOf(t, k); if (!q) { const m = origine(t, ex, k); body = body.concat(m.body); if (k === 'boulon') cap = m.cap; continue; }
      const [a, b] = pur ? [.26, .4] : [.2, .42], up = k === 'pointe' ? y => y : k === 'axe' ? y => a + (y - .26) / .14 * (b + h - a) : y => y + DY[k] + h; // l'axe s'étire selon sa hauteur
      const col = rgb(teinte(t, k, q)), mt = k === 'anneau' ? .22 : CATALOGUE.pieces[k].metal;
      for (const f of tris(k, q)) g.tri(...f.map(p => [p[0], up(p[1]) + ECART[k] * ex, p[2]]), col, mt);
    }
    const s = sprite(t), fan = builder(); if (!only && !ex) fan.rings(40, pur ? [[1, .73 + h], [.3, .86 + h]] : [[1, .92 + h], [.42, 1.02 + h]], [1, 1, 1], 0);
    const m = { body: upload(body.concat(g.v)), cap: upload(cap), fan: upload(fan.v), tb: texture(s.base), tf: texture(s.blur) }; meshes.set(key, m); return m;
  };

  /* ---------- Vignettes : seules celles à l'écran restent en mémoire (366 toupies de plus) ---------- */
  const vus = new WeakMap(), garde = []; let file = [], actif = false;
  const dessine = e => { const { ct: id, p, m } = e.dataset, k = p ? p + id : m ? built(+id).key ?? id : id; e.dataset.t = id; const v = thumb(e); delete e.dataset.t; e.width = e.height = 200; e.getContext('2d').drawImage(v, 0, 0);
    const i = garde.indexOf(k); if (i >= 0) garde.splice(i, 1); garde.push(k); if (garde.length > 40) delete thumbs[garde.shift()]; };
  const vide = () => { const t0 = performance.now(); while (file.length && performance.now() - t0 < 14) { const e = file.shift(); if (e.isConnected && e.vu) dessine(e); } actif = file.length > 0; if (actif) requestAnimationFrame(vide); };
  paint = root => {
    const par = new Map();
    for (const e of root.querySelectorAll('canvas[data-t]')) { const t = TOPS[+e.dataset.t]; if (!t || !t.cat) continue; e.dataset.ct = e.dataset.t; delete e.dataset.t; e.width = e.height = 1; const r = e.closest('.opts') || e.closest('#dlg,#view'); if (!par.has(r)) par.set(r, []); par.get(r).push(e); }
    for (const [r, l] of par) {
      if (vus.has(r)) vus.get(r).disconnect();
      const o = new IntersectionObserver(es => { for (const x of es) { const e = x.target; e.vu = x.isIntersecting; if (e.vu) file.push(e); else if (e.width > 1) e.width = e.height = 1; } if (!actif && file.length) { actif = true; requestAnimationFrame(vide); } }, { root: r, rootMargin: '250px' });
      vus.set(r, o); l.forEach(e => o.observe(e));
    }
    paint0(root);
  };

  // game.js a déjà affiché l'accueil : on oublie ce qui a été dessiné sans les modèles, puis on le réaffiche.
  for (const o of meshes.values()) { for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); }
  meshes.clear(); for (const o of [cache, thumbs]) for (const k in o) delete o[k]; customs.length = 0; nav(cur);
}
