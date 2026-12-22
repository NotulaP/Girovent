'use strict';
/* Affichage des toupies du catalogue Beyblade dans Girovent. À charger après game.js. */
{
  const recs = new Map(CATALOGUE.toupies.map(r => [r[0], r]));
  const fixe = new Set(['Inferno Ifrit Magnum Liner', 'Legend Spryzen 7Merge Unite']); // toupies de l'animation d'invocation : apparence conservée
  const lisC = s => { const v = [...s].map(c => .74 + .26 * parseInt(c, 36) / 35), n = v.length; return u => { const x = frac(u) * n, i = Math.floor(x), k = x - i; return v[i % n] * (1 - k) + v[(i + 1) % n] * k; }; };
  if (typeof FORMES !== 'undefined') for (const t of TOPS) { const f = FORMES[t.nom]; if (f && t.rar !== 'UR' && !fixe.has(t.nom)) t.forme = { a: lisC(f[1] || f[0]), b: f[0] && f[1] ? lisC(f[0]) : null, n: f[2], col: f[3] }; }
  for (const t of TOPS) if (t.ri >= CAT0) { const r = recs.get(t.nom); t.cat = { lame: r[5], col: CATALOGUE.couleurs[r[6]] }; }

  /* Les GLB du catalogue sont des volumes provisoires, tous bâtis sur le même modèle : le jeu garde leur couleur et leur
     nombre de lames, et sculpte le reste avec le moteur, pour que chaque toupie ait sa silhouette et ses détails. */
  const SECOND = ['#f6efdd', '#ffc93c', '#1b1d26', '#35c3ff', '#ff5a36', '#8b4fd0', '#5ff0d0', '#ff4f9a'], GL = ['swirl', 'dune', 'snow', 'leaf', 'flame', 'bolt', 'drop', 'eye', 'atom'];
  const part0 = part, sprite0 = sprite, paint0 = paint;
  part = (t, k) => { const r = part0(t, k), v = t.c && t.c[k]; if (typeof v === 'string') return r; const o = typeof v === 'number' ? TOPS[v] : t; let q = o.cat; if (!q) return r; const c = t.c || {}, i = o.id, n = o.forme ? o.forme.n : CATALOGUE.lames[q.lame].length / 27; if (o.forme) q = { ...q, col: [o.forme.col, o.forme.col] };
    let s = SECOND[i * 5 % 8]; if (Math.abs(lum(s) - lum(q.col[0])) < 45) s = lum(q.col[0]) > 130 ? '#1b1d26' : '#f6efdd'; if (!(k === 'anneau' && c.ca != null)) r.A = q.col[0]; if (!(k === 'boulon' && c.cb != null)) r.B = i % 2 ? shadeHex(q.col[0], -.35) : s; r.C = k === 'boulon' && !(i % 2) ? q.col[0] : s; r.glyph = GL[i * 7 % 9]; if (k === 'anneau') r.n2 = n; if (k === 'roue') r.n1 = n;
    if (o.forme && k === 'anneau') { const F = o.forme, m = n * (r.lvl > 1 ? 2 : 1); r.f2 = x => F.a(x / m); if (F.b) { const n1 = r.n1; r.f3 = x => .8 + .2 * (F.b(x / n1) - .74) / .26; } } return r; }; // silhouettes des bibliothèques 3D
  const shadeHex = (h, k) => '#' + shade(h, k).match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');
  sprite = t => sprite0(t.cat && !t.key ? { ...t, key: 'cat' + t.id } : t); // mémoire limitée : ces textures sont recyclées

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
