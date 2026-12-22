'use strict';
/* Petit moteur WebGL de Girovent : modèles de toupies, arène, rendu vers le canvas 2D.
   Sommet = position 3, normale 3, couleur 3, métal 1. Une toupie a un rayon de 1, la pointe en y = 0. */
let G = null, glDead = 0;
const meshes = new Map();
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(f, asp, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  look(e, c) { const z = V3.n([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = V3.n(V3.x(Math.abs(z[1]) > .999 ? [0, 0, -1] : [0, 1, 0], z)), y = V3.x(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V3.d(x, e), -V3.d(y, e), -V3.d(z, e), 1]); },
  // place un modèle : position, vecteur « haut », rotation propre, échelle
  put(p, up, ang, s) { const y = V3.n(up), x0 = V3.n(V3.x(y, [0, 0, 1])), z0 = V3.x(x0, y), c = Math.cos(ang), n = Math.sin(ang), x = [0, 1, 2].map(i => x0[i] * c + z0[i] * n), z = [0, 1, 2].map(i => z0[i] * c - x0[i] * n); return new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1]); }
};
const V3 = { x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], n: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const VS = `attribute vec3 p,n,c;attribute float m;uniform mat4 vp,mo;uniform float uvk;varying vec3 P,N,C;varying float K;varying vec2 U;
void main(){vec4 w=mo*vec4(p,1.);P=w.xyz;N=mat3(mo)*n;C=c;K=m;U=p.xz*uvk+.5;gl_Position=vp*w;}`;
const FS = `precision highp float;varying vec3 P,N,C;varying float K;varying vec2 U;uniform vec3 eye;uniform sampler2D tx;uniform float tex,al,glow;
vec3 env(vec3 d){float h=d.y*.5+.5;vec3 c=mix(vec3(.03,.07,.09),vec3(.62,.78,.8),smoothstep(.35,1.,h));
c+=vec3(1.3,1.22,1.05)*smoothstep(.72,.8,dot(d,normalize(vec3(-.45,.75,.35))));c+=vec3(.5,.6,.65)*smoothstep(.1,.02,abs(d.x-.35))*step(0.,d.y);c+=vec3(.9,.35,.2)*smoothstep(.8,1.,dot(d,normalize(vec3(.8,.15,-.5))));return c;}
void main(){vec4 t=tex>.5?texture2D(tx,U):vec4(1.);if(tex>1.5){float a=t.a*al;gl_FragColor=vec4(t.rgb*al,a);return;}
vec3 V=normalize(eye-P),n=normalize(N);if(dot(n,V)<0.)n=-n;vec3 b=C*t.rgb,L=normalize(vec3(-.45,.8,.4));
float d=max(dot(n,L),0.),f=pow(1.-max(dot(n,V),0.),4.);vec3 r=env(reflect(-V,n));
vec3 met=b*(r*1.15+.16+.25*d),pla=b*(.34+.78*d)+r*(.07+.4*f)+pow(max(dot(n,normalize(L+V)),0.),50.)*.5;
if(tex>.5)pla=b*(.55+.6*d)+r*.05;vec3 o=mix(pla,met,K)+b*glow;gl_FragColor=vec4(o*al,al);}`;
function glInit() {
  if (G || glDead > 2) return G;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) throw 0;
    const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
    gl.linkProgram(pr); gl.useProgram(pr); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SCISSOR_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = {}; for (const k of ['vp', 'mo', 'eye', 'tx', 'tex', 'al', 'glow', 'uvk']) u[k] = gl.getUniformLocation(pr, k);
    const a = ['p', 'n', 'c', 'm'].map(k => gl.getAttribLocation(pr, k)); a.forEach(i => gl.enableVertexAttribArray(i));
    G = { cv, gl, u, a }; cv.width = cv.height = 512;
    cv.addEventListener('webglcontextlost', () => { G = null; glDead++; meshes.clear(); });
  } catch (e) { glDead = 9; G = null; console.warn('3D indisponible', e); }
  return G;
}
/* ---------- Géométrie ---------- */
const rgb = h => { if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => (v / 255) ** 1.5); } return h.match(/\d+/g).map(v => (v / 255) ** 1.5); };
function builder() {
  const v = [];
  const tri = (a, b, c, col, m) => { const n = V3.n(V3.x([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])); for (const p of [a, b, c]) v.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], m); };
  const quad = (a, b, c, d, col, m) => { tri(a, b, c, col, m); tri(a, c, d, col, m); };
  // surface tournante dont chaque anneau a son rayon f(angle) et sa hauteur
  const rings = (N, rs, col, m, ox = 0, oz = 0) => { for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2, P = (r, t) => { const q = typeof r[0] === 'function' ? r[0](t) : r[0]; return [ox + Math.cos(t) * q, r[1], oz + Math.sin(t) * q]; }; quad(P(rs[j], a), P(rs[j + 1], a), P(rs[j + 1], b), P(rs[j], b), rs[j][2] || col, m); } };
  return { v, tri, quad, rings };
}
function upload(v) { const gl = G.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { b, n: v.length / 10 }; }
function texture(c) { const gl = G.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; }
// ex : écartement des pièces (0 = montée, 1 = démontée) ; only : une seule pièce, pour les vignettes.
function topMesh(t, ex = 0, only = '') {
  const key = (t.key ?? t.id) + '|' + ex + '|' + only;
  if (meshes.has(key)) { const m = meshes.get(key); meshes.delete(key); meshes.set(key, m); return m; }
  if (meshes.size > 9) { const [k, o] = meshes.entries().next().value; for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); meshes.delete(k); }
  const s = sprite(t), ro = part(t, 'roue'), an = part(t, 'anneau'), bo = part(t, 'boulon'), po = part(t, 'pointe'), h = [-.07, 0, .12][(t.c && t.c.axe) ?? 1], TA = Math.PI * 2, g = builder(), N = 120;
  const put1 = (n, dy, fn) => { if (only && only !== n) return; const i0 = g.v.length; fn(); for (let i = i0; i < g.v.length; i += 10) g.v[i + 1] += dy; };
  const steel = l => l === 3 ? '#ffd873' : l === 2 ? '#e8eef2' : l ? '#c3ced6' : '#a3adb4', metal = rgb(ro.metal || (ro.wood ? '#a87643' : steel(ro.lvl))), dark = rgb(ro.wood ? '#6b4526' : '#4a555c'), mm = ro.wood ? 0 : 1;
  const w1 = k => a => k * ro.f1(a / TA * ro.n1), w2 = k => a => k * an.f2((a - .5) / TA * an.n2 * (an.lvl > 1 ? 2 : 1)), w3 = k => a => k * an.f3((a - 1.1) / TA * an.n1);
  put1('pointe', -.62 * ex, () => { g.rings(24, { A: [[0, 0], [.17, 0], [.2, .1], [.13, .2]], D: [[0, 0], [.09, .02], [.15, .09], [.15, .16], [.1, .22]], E: [[0, 0], [.03, .03], [.13, .2]], Q: [[0, 0], [.05, 0], [.11, .1], [.21, .12], [.13, .2]] }[po.type], rgb(po.C), 0); g.rings(24, [[.13, .2], [0, .21]], rgb(po.C), 0); });
  put1('axe', -.34 * ex, () => g.rings(24, [[0, .2], [.13, .2], [.17, .22], [.17, .3 + h], [.26, .32 + h], [.26, .42 + h], [0, .42 + h]], dark, mm));
  put1('roue', h, () => g.rings(N, [[.26, .42], [w1(.8), .4], [w1(.97), .47], [w1(1), .52], [w1(1), .62], [w1(.93), .7], [w1(.84), .72], [w1(.8), .67], [w1(.7), .67], [.5, .7], [.26, .7], [.26, .42]], metal, mm));
  const fr = labOf(t, 'cadre'); if (fr && fr.kind !== 'none') { const q = OUT[fam(fr.id) % 7], n = 4 + fam(fr.id) % 5, w = k => a => k * (fr.scale || 1) * (.9 + .1 * q(a / TA * n)); put1('cadre', h + .2 * ex, () => g.rings(N, [[.78, .5], [w(1.02), .48], [w(1.06), .52], [w(1.06), .59], [w(1.02), .63], [.78, .64], [.78, .5]], rgb(fr.color || '#e2a84a'), .85)); }
  put1('anneau', h + .42 * ex, () => {
    g.rings(N, [[.36, .68], [w2(.8), .68], [w2(.81), .8], [w2(.75), .86], [w2(.6), .88], [w2(.56), .83], [.36, .83], [.36, .68]], rgb(shade(an.A, .08)), an.wood ? 0 : an.lvl > 1 ? .45 : .12);
    if (an.lvl) g.rings(N, [[w3(.6), .82], [w3(.6), .9], [w3(.54), .95], [.36, .95]], rgb(shade(an.C, .1)), an.lvl > 2 ? .7 : .25);
    if (an.lab) for (let k = 0; k < an.n2; k++) { // ailerons coniques du pack
      const a = (k + .375) / an.n2 * TA + .5, c = Math.cos(a), d = Math.sin(a), P = (r, y, o) => [c * r - d * o, y, d * r + c * o], tipP = P(1.02, .84, 0), col = rgb(an.C); for (let j = 0; j < 5; j++) { const u = j / 5 * TA, v = (j + 1) / 5 * TA; g.tri(P(.66, .87 + Math.sin(u) * .09, Math.cos(u) * .1), P(.66, .87 + Math.sin(v) * .09, Math.cos(v) * .1), tipP, col, .55); } }
    for (let k = 0; k < (an.lab ? 0 : an.n2 * 2); k++) { const a = k / (an.n2 * 2) * TA + .3, q = an.lvl ? .69 : .62; g.rings(6, [[.055 + an.lvl * .008, .8], [.055 + an.lvl * .008, .89], [.03, .94], [0, .945]], rgb(an.lvl > 1 ? shade(an.C, .4) : '#d5dde0'), an.lvl > 1 ? .3 : an.wood ? 0 : 1, Math.cos(a) * q, Math.sin(a) * q); }
    if (an.lvl > 1) for (let k = 0; k < an.n1; k++) { const a = (k + .8) / an.n1 * TA, c = Math.cos(a), d = Math.sin(a), p = (r, y, o) => [c * r - d * o, y, d * r + c * o], col = rgb(an.lvl > 2 ? '#fff0c0' : an.C); // ailettes des SSR et UR
      g.tri(p(.62, .84, -.07), p(.94, .72, 0), p(.66, 1.0, 0), col, .85); g.tri(p(.62, .84, .07), p(.66, 1.0, 0), p(.94, .72, 0), col, .85); g.tri(p(.62, .84, -.07), p(.66, 1.0, 0), p(.62, .84, .07), col, .85); } });
  put1('boulon', h + .85 * ex, () => g.rings(bo.lvl > 2 ? 48 : 6, [[0, .8], [.42, .8], [.42, 1], [.38, 1.05], [.33, 1.05], [.32, 1.02]], bo.wood ? rgb('#6b4526') : rgb(bo.lvl === 3 ? '#ffd873' : '#dfe6ea'), bo.wood ? 0 : 1));
  const cap = builder(), cy = h + .85 * ex; if (!only || only === 'boulon') cap.rings(36, [[.325, 1.025 + cy], [0, 1.045 + cy]], [1, 1, 1], 0); const fan = builder(); if (!only && !ex) fan.rings(40, [[1, .74 + h], [.42, .9 + h]], [1, 1, 1], 0);
  const m = { body: upload(g.v), cap: upload(cap.v), fan: upload(fan.v), tb: texture(s.base), tf: texture(s.blur) }; meshes.set(key, m); return m;
}
/* ---------- Rendu ---------- */
function begin(w, h, vp, eye) { const { gl, u, cv } = G; if (cv.width < w || cv.height < h) { cv.width = Math.max(w, cv.width); cv.height = Math.max(h, cv.height); } gl.viewport(0, cv.height - h, w, h); gl.scissor(0, cv.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(16640); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, eye); }
function put(mesh, mo, tex = null, mode = 0, al = 1, uvk = 1, glow = 0) { const { gl, u, a } = G; gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); [3, 3, 3, 1].forEach((n, i) => gl.vertexAttribPointer(a[i], n, gl.FLOAT, false, 40, [0, 12, 24, 36][i])); if (tex) gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniformMatrix4fv(u.mo, false, mo); gl.uniform1f(u.tex, mode); gl.uniform1f(u.al, al); gl.uniform1f(u.uvk, uvk); gl.uniform1f(u.glow, glow); if (al < 1 || mode > 1) { gl.enable(gl.BLEND); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); } gl.drawArrays(gl.TRIANGLES, 0, mesh.n); }
function putTop(t, mo, spin, glow = 0, ex = 0, only = '') { const m = topMesh(t, ex, only), K = 120 / 256, bl = clamp((spin - 10) / 60, 0, .72); put(m.body, mo, null, 0, 1, 1, glow); if (m.cap.n) put(m.cap, mo, m.tb, 1, 1, K); if (bl && m.fan.n) put(m.fan, mo, m.tf, 2, bl, K); }
// Une toupie seule, dessinée dans un canvas 2D. tilt = sinus de la hauteur de caméra.
function top3(c, t, x, y, r, ang, spin, tilt, ex = 0, only = '') {
  const k = 1.5 + ex * .6, px = Math.min(1400, Math.ceil(r * 2 * k * Math.min(2, devicePixelRatio || 1))), D = 6.5, e = Math.asin(Math.min(.995, tilt)), eye = [0, .5 + Math.sin(e) * D, Math.cos(e) * D];
  begin(px, px, M4.mul(M4.persp(2 * Math.atan(k / D), 1, 2, 12), M4.look(eye, [0, .5, 0])), eye); const [yc, z] = only ? { boulon: [.93, 1.9], anneau: [.82, 1.15], roue: [.56, 1], cadre: [.56, 1], axe: [.34, 2.6], pointe: [.11, 3.8] }[only] : [.5, 1]; putTop(t, M4.put([0, .5 - yc * z, 0], [0, 1, 0], ang, z), spin, 0, ex, only);
  c.drawImage(G.cv, 0, 0, px, px, x - r * k, y - r * k, r * 2 * k, r * 2 * k);
}
const bowl = r => 62 * Math.min(1, r / 302) ** 2;
// Teinte néon d'une région, tirée de la couleur de son sol.
const TON = {};
function neon(ri) {
  if (TON[ri]) return TON[ri]; const n = parseInt(REGIONS[ri].sol[0].slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m || 1; let h = M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d; h = (h * 60 + 360) % 360;
  const hex = (H, s, l) => { const a = s * Math.min(l, 1 - l), f = k => { k = (k + H / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }, h2 = h > 170 && h < 260 ? 318 : 205;
  return TON[ri] = { a: hex(h, 1, .6), b: hex(h2, 1, .6), sol: hex(h, .55, .15), fond: hex(h, .6, .06), mur: hex(h, .3, .2) };
}
function arenaMesh(ri) {
  const T = neon(ri), g = builder(), fl = builder(), ne = builder(), dk = builder(), N = 180, A = rgb(T.a), B2 = rgb(T.b), mur = rgb(T.mur), noir = rgb('#0b1118'), acier = rgb('#5d6b7c'), hot = rgb('#ff3d6e'), rs = []; for (let i = 0; i <= 12; i++) rs.push([302 * i / 12, bowl(302 * i / 12)]); fl.rings(96, rs, [1, 1, 1], 0);
  const P = (r, h, t) => [Math.cos(t) * r, h, Math.sin(t) * r], isG = t => GATES.some(q => Math.abs(Math.atan2(Math.sin(t - q), Math.cos(t - q))) < GW);
  const anneau = (o, i, n, prof, col, m) => { const t = i / n * TAU, u = (i + 1) / n * TAU; for (let j = 0; j < prof.length - 1; j++) { const p = prof[j], q = prof[j + 1]; o.quad(P(p[0], p[1], t), P(q[0], q[1], t), P(q[0], q[1], u), P(p[0], p[1], u), col(j), m); } };
  // bord : panneaux sombres séparés par des joints, deux lignes de néon
  for (let i = 0; i < N; i++) { const o = isG((i + .5) / N * TAU), h = o ? 63 : 92, joint = i % 6 === 0;
    anneau(g, i, N, [[302, 62], [306, h - 8], [314, h], [326, h], [332, h - 3], [352, h - 22], [360, -60]], j => o ? noir : joint ? noir : j === 2 || j === 1 ? acier : j < 1 ? noir : mur, joint ? .2 : .55);
    if (!o) { anneau(ne, i, N, [[303.5, 70], [304.5, 75]], () => A, 0); if (!joint) anneau(ne, i, N, [[318, h + .8], [322, h + .8]], () => A, 0); if (i % 6 > 1) anneau(ne, i, N, [[341, h - 9], [347, h - 15]], () => B2, 0); } else anneau(ne, i, N, [[300, 63.5], [303, 63.5]], () => hot, 0); }
  // sorties : montants fins à arête lumineuse
  for (const q of GATES) for (const s of [-1, 1]) { const t = q + s * GW, e = .013, R0 = 300, R1 = 350, H = 122, a = t - e, z = t + e, bas = [P(R0, 40, a), P(R1, 40, a), P(R1, 40, z), P(R0, 40, z)], ht = [P(R0 + 14, H, a), P(R1, H - 18, a), P(R1, H - 18, z), P(R0 + 14, H, z)]; g.quad(...ht, acier, .7); for (let i = 0; i < 4; i++) g.quad(bas[i], bas[(i + 1) % 4], ht[(i + 1) % 4], ht[i], noir, .6); const f = .005; ne.quad(P(R0 - 1, 62, t - f), P(R0 - 1, 62, t + f), P(R0 + 13, H + 1, t + f), P(R0 + 13, H + 1, t - f), hot, 0); ne.quad(P(R0 + 14, H + 1, t - f), P(R0 + 14, H + 1, t + f), P(R1, H - 17, t + f), P(R1, H - 17, t - f), hot, 0); }
  // autour : plateforme, lignes au sol et tours aux arêtes de néon
  const nuit = rgb(T.fond); dk.rings(72, [[360, -60], [1000, -60], [1010, -130], [2300, -130]], nuit, .1); ne.rings(96, [[470, -58], [474, -58]], A, 0); ne.rings(96, [[700, -58], [708, -58]], B2, 0); ne.rings(96, [[992, -58], [1000, -58]], A, 0);
  for (let i = 0; i < 24; i++) { const t = (i + .5) / 24 * TAU, f = i % 2 ? .0022 : .004; ne.quad(P(480, -58, t - f), P(690, -58, t - f * .7), P(690, -58, t + f * .7), P(480, -58, t + f), i % 2 ? A : B2, 0); }
  for (let i = 0; i < 26; i++) { const t = i / 26 * TAU + .06, R = 1080 + (i * 7 % 4) * 130, h = 120 + (i * 37 % 6) * 85, w = 46 + (i * 5 % 3) * 16, c = Math.cos(t), n = Math.sin(t), at = (x, y, z) => [c * (R + z) - n * x, y, n * (R + z) + c * x], bs = [at(-w, -130, -w), at(w, -130, -w), at(w, -130, w), at(-w, -130, w)], ht = [at(-w * .8, h, -w * .8), at(w * .8, h - 40, -w * .8), at(w * .8, h - 40, w * .8), at(-w * .8, h, w * .8)]; for (let k = 0; k < 4; k++) dk.quad(bs[k], bs[(k + 1) % 4], ht[(k + 1) % 4], ht[k], mur, .3); dk.quad(...ht, noir, .3);
    const col = i % 3 ? A : B2; ne.quad(at(-w * .8, h, -w * .82), at(w * .8, h - 40, -w * .82), at(w * .8, h - 46, -w * .82), at(-w * .8, h - 6, -w * .82), col, 0); for (let k = 0; k < 3; k++) { const y = -60 + k * (h + 40) / 3.4; ne.quad(at(-w * .5, y, -w - 1), at(w * (.1 + (i + k) % 3 * .2), y, -w - 1), at(w * (.1 + (i + k) % 3 * .2), y + 6, -w - 1), at(-w * .5, y + 6, -w - 1), col, 0); } }
  const sh = document.createElement('canvas'); sh.width = sh.height = 64; const c = sh.getContext('2d'), gr = c.createRadialGradient(32, 32, 6, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); const sd = builder(); sd.rings(20, [[.5, 0], [0, 0]], [1, 1, 1], 0);
  return { deco: upload(dk.v), rim: upload(g.v), neon: upload(ne.v), fl: upload(fl.v), tf: texture(floor(ri, 2)), sd: upload(sd.v), ts: texture(sh), G };
}
function freeArena(m) { if (m && m.G === G) { const gl = G.gl; for (const k of ['rim', 'fl', 'sd', 'deco', 'neon']) gl.deleteBuffer(m[k].b); gl.deleteTexture(m.tf); gl.deleteTexture(m.ts); } }
// Rend l'arène et les toupies ; renvoie la projection (x, y, hauteur) -> pixels de l'écran.
function arena3(c, b, drop) {
  if (!b.mesh || b.mesh.G !== G) b.mesh = arenaMesh(b.region);
  // Caméra : de haut à deux joueurs et pendant le lancer, sinon proche et basse, elle suit le combat.
  const d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d), f = .62, tn = Math.tan(f / 2), asp = W / H, fit = e => 1.07 * Math.max(352 / (tn * asp), 352 * Math.sin(e) / (tn * Math.max(.3, (H - (LAND ? 70 : 170)) / H))), [p, q] = b.t, live = !b.two && drop >= .6;
  // b.yaw : direction visée par la caméra, de ma toupie vers l'adversaire (fixe à deux joueurs).
  const dx = q.x - p.x, dy = q.y - p.y; b.yaw = b.yaw ?? -Math.PI / 2;
  if (live && !b.cine && !b.duel && !(p.air > 0) && !(q.air > 0) && Math.hypot(dx, dy) > 100 && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const e = Math.atan2(dy, dx) - b.yaw; b.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * .03; }
  const fx = Math.cos(b.yaw), fy = Math.sin(b.yaw), sx = Math.abs(dy * fx - dx * fy) / 2, sy = Math.abs(dx * fx + dy * fy) / 2, low = LAND ? .86 : .98;
  const near = b.duel ? (LAND ? 300 : 330) : Math.max(LAND ? 690 : 640, (sx + 125) / (tn * asp), (sy * .85 + 150) / tn), T = b.cine ? b.cine : live ? [(p.x + q.x) * (b.duel ? .5 : .32), (p.y + q.y) * (b.duel ? .5 : .32), Math.min(near, 1100), b.duel ? .62 : low] : [0, 0, fit(b.two ? 1.45 : .95), b.two ? 1.45 : .95];
  const cam = b.cam = b.cam || T.slice(); T.forEach((v, i) => cam[i] += (v - cam[i]) * (b.cine ? .3 : b.duel ? .12 : .1));
  const [tx, ty, D, el] = cam, s = b.shake * .8, back = Math.cos(el) * D, eye = [tx - fx * back + (Math.random() - .5) * s, Math.sin(el) * D + 25, ty - fy * back + (Math.random() - .5) * s], vp = M4.mul(M4.persp(f, asp, 40, D + 2400), M4.look(eye, [tx, 25, ty])), I = M4.put([0, 0, 0], [0, 1, 0], 0, 1);
  begin(w, h, vp, eye); put(b.mesh.fl, I, b.mesh.tf, 1, 1, 1 / 700); put(b.mesh.rim, I); put(b.mesh.deco, I); put(b.mesh.neon, I, null, 0, 1, 1, .9 + Math.sin(performance.now() / 500) * .12);
  const up = 1 - clamp(drop, 0, 1);
  if (drop) {
    for (const a of b.t) { const r = Math.hypot(a.x, a.y); if (r > 304) continue; const z = TR * (2.9 + up * 2); put(b.mesh.sd, M4.put([a.x + 7 + up * 60, bowl(r) + 2, a.y - 5], [-a.x * .0013, 1, -a.y * .0013], 0, z), b.mesh.ts, 2, .85 * (1 - up * .6), 1); }
    for (const a of b.t) {
      const r = Math.hypot(a.x, a.y), wob = a.spin < 24 ? (24 - a.spin) / 24 : 0, q = a.ang * .3, L = wob * .42 + .03, v = .00042; const y = bowl(r) + (up + Math.max(0, a.air)) * 420;
      putTop(a.t, M4.put([a.x, y + 1, a.y], [-a.x * .0013 + a.vx * v + Math.cos(q) * L, 1, -a.y * .0013 + a.vy * v + Math.sin(q) * L], a.ang, TR + 6), a.spin, a.fx > 0 ? .35 : a.atkT > 0 ? .15 : 0);
    }
  }
  for (const d of b.debris || []) putTop(d.t, M4.put([d.x, d.z, d.y], d.up, d.ang, TR + 6), 0, .35, 0, d.k);
  c.drawImage(G.cv, 0, 0, w, h, 0, 0, W, H);
  // halo des néons : l'image réduite puis étirée, en addition
  const s1 = arena3.s1 = arena3.s1 || document.createElement('canvas'), s2 = arena3.s2 = arena3.s2 || document.createElement('canvas'), a1 = Math.ceil(W / 5), b1 = Math.ceil(H / 5), a2 = Math.ceil(W / 14), b2 = Math.ceil(H / 14); if (s1.width !== a1 || s1.height !== b1) { s1.width = a1; s1.height = b1; s2.width = a2; s2.height = b2; }
  const q1 = s1.getContext('2d'), q2 = s2.getContext('2d'); q1.globalCompositeOperation = q2.globalCompositeOperation = 'copy'; q1.drawImage(G.cv, 0, 0, w, h, 0, 0, a1, b1); q1.globalCompositeOperation = 'multiply'; q1.drawImage(s1, 0, 0); q2.drawImage(s1, 0, 0, a2, b2); c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingQuality = 'high'; c.globalAlpha = .32; c.drawImage(s1, 0, 0, W, H); c.globalAlpha = .5; c.drawImage(s2, 0, 0, W, H); c.restore();
  return (x, y, z = 0) => { const p = [x, bowl(Math.hypot(x, y)) + z, y, 1], o = i => vp[i] * p[0] + vp[4 + i] * p[1] + vp[8 + i] * p[2] + vp[12 + i], k = o(3); return [(o(0) / k + 1) * W / 2, (1 - o(1) / k) * H / 2]; };
}
