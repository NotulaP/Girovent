'use strict';
/* Petit moteur WebGL de Girovent : modèles de toupies, arène, rendu vers le canvas 2D.
   Sommet = position 3, normale 3, couleur 3, métal 1. Une toupie a un rayon de 1, la pointe en y = 0. */
let G = null, glDead = 0, FIN = 216; // FIN : finesse des toupies (facettes par tour)
const meshes = new Map();
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(f, asp, n, z) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  look(e, c) { const z = V3.n([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = V3.n(V3.x(Math.abs(z[1]) > .999 ? [0, 0, -1] : [0, 1, 0], z)), y = V3.x(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V3.d(x, e), -V3.d(y, e), -V3.d(z, e), 1]); },
  // place un modèle : position, vecteur « haut », rotation propre, échelle
  put(p, up, ang, s) { const y = V3.n(up), x0 = V3.n(V3.x(y, [0, 0, 1])), z0 = V3.x(x0, y), c = Math.cos(ang), n = Math.sin(ang), x = [0, 1, 2].map(i => x0[i] * c + z0[i] * n), z = [0, 1, 2].map(i => z0[i] * c - x0[i] * n); return new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, y[0] * s, y[1] * s, y[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1]); }
};
const V3 = { x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], n: a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const VS = `attribute vec3 p,n,c;attribute float m;uniform mat4 vp,mo;uniform float uvk;varying vec3 P,N,C,O;varying float K;varying vec2 U;
void main(){O=p;vec4 w=mo*vec4(p,1.);P=w.xyz;N=mat3(mo)*n;C=c;K=m;U=p.xz*uvk+.5;gl_Position=vp*w;}`;
const FS = `precision highp float;varying vec3 P,N,C,O;varying float K;varying vec2 U;uniform vec3 eye;uniform sampler2D tx;uniform float tex,al,glow;
vec3 env(vec3 d){float h=d.y*.5+.5;vec3 c=mix(vec3(.03,.07,.09),vec3(.62,.78,.8),smoothstep(.35,1.,h));
c+=vec3(1.3,1.22,1.05)*smoothstep(.72,.8,dot(d,normalize(vec3(-.45,.75,.35))));c+=vec3(.5,.6,.65)*smoothstep(.1,.02,abs(d.x-.35))*step(0.,d.y);c+=vec3(.9,.35,.2)*smoothstep(.8,1.,dot(d,normalize(vec3(.8,.15,-.5))));return c;}
void main(){vec4 t=tex>.5?texture2D(tx,U):vec4(1.);if(tex>1.5){float a=t.a*al;gl_FragColor=vec4(t.rgb*al,a);return;}
vec3 V=normalize(eye-P),n=normalize(N);if(dot(n,V)<0.)n=-n;float pr=1.-smoothstep(12.,40.,distance(eye,P));float ra=length(O.xz);if(pr>0.&&tex<.5){vec3 rd=normalize(vec3(O.x,0.,O.z)+1e-4);n=normalize(n+rd*(sin(ra*520.)*.02+sin(ra*173.)*.012)*K*pr*abs(n.y));}
vec3 b=C*t.rgb,L=normalize(vec3(-.45,.8,.4));
float d=max(dot(n,L),0.),f=pow(1.-max(dot(n,V),0.),4.);vec3 r=env(reflect(-V,n));
vec3 met=b*(r*1.15+.14+.25*d)+pow(max(dot(n,normalize(L+V)),0.),140.)*.6,pla=b*(.34+.78*d)+r*(.07+.4*f)+pow(max(dot(n,normalize(L+V)),0.),90.)*.8;
if(pr>0.&&tex<.5){vec3 q=normalize(cross(N,vec3(P.x,0.,P.z)+1e-4));float h=dot(q,normalize(L+V)),h2=dot(q,normalize(normalize(vec3(.7,.6,-.3))+V));float fl=pr*smoothstep(.75,.95,abs(n.y));met=mix(met,b*(.34+.3*r+1.5*pow(max(0.,1.-h*h),26.)+.8*pow(max(0.,1.-h2*h2),40.)),fl*.8);}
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
  const rings = (N, rs, col, m, ox = 0, oz = 0) => {
    const J = rs.length, pt = [], fn = []; for (let j = 0; j < J; j++) { const l = []; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = typeof rs[j][0] === 'function' ? rs[j][0](a) : rs[j][0]; l.push([ox + Math.cos(a) * q, rs[j][1], oz + Math.sin(a) * q]); } pt.push(l); }
    for (let j = 0; j < J - 1; j++) { const l = []; for (let i = 0; i < N; i++) { const k = (i + 1) % N, a = pt[j][i], b = pt[j + 1][k], c = pt[j + 1][i], d = pt[j][k]; l.push(V3.n(V3.x([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - d[0], c[1] - d[1], c[2] - d[2]]))); } fn.push(l); }
    const nor = (j, i, dj, di) => { const f = fn[j][i]; let x = f[0], y = f[1], z = f[2]; for (const [a, b] of [[dj, 0], [0, di], [dj, di]]) { const g = fn[j + a] && fn[j + a][(i + b + N) % N]; if (g && f[0] * g[0] + f[1] * g[1] + f[2] * g[2] > .8) { x += g[0]; y += g[1]; z += g[2]; } } const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    for (let j = 0; j < J - 1; j++) { const C = rs[j][2] || col, M = rs[j][3] ?? m; for (let i = 0; i < N; i++) { const k = (i + 1) % N, q = [[pt[j][i], nor(j, i, -1, -1)], [pt[j + 1][i], nor(j, i, 1, -1)], [pt[j + 1][k], nor(j, i, 1, 1)], [pt[j][k], nor(j, i, -1, 1)]]; for (const w of [0, 1, 2, 0, 2, 3]) { const [p, n] = q[w]; v.push(p[0], p[1], p[2], n[0], n[1], n[2], C[0], C[1], C[2], M); } } } };
  return { v, tri, quad, rings };
}
function upload(v) { const gl = G.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { b, n: v.length / 10 }; }
function texture(c) { const gl = G.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; }
// ex : écartement des pièces (0 = montée, 1 = démontée) ; only : une seule pièce, pour les vignettes.
function topMesh(t, ex = 0, only = '') {
  const key = (t.key ?? t.id) + '|' + ex + '|' + only + '|' + FIN;
  if (meshes.has(key)) { const m = meshes.get(key); meshes.delete(key); meshes.set(key, m); return m; }
  if (meshes.size > 9) { const [k, o] = meshes.entries().next().value; for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); meshes.delete(k); }
  const s = sprite(t), ro = part(t, 'roue'), an = part(t, 'anneau'), bo = part(t, 'boulon'), po = part(t, 'pointe'), h = [-.07, 0, .12][(t.c && t.c.axe) ?? 1], TA = Math.PI * 2, g = builder(), N = FIN;
  const put1 = (n, dy, fn) => { if (only && only !== n) return; const i0 = g.v.length; fn(); for (let i = i0; i < g.v.length; i += 10) g.v[i + 1] += dy; };
  const steel = l => l === 3 ? '#ffd873' : l === 2 ? '#e8eef2' : l ? '#c3ced6' : '#a3adb4', mh = ro.metal || (ro.wood ? '#a87643' : steel(ro.lvl)), metal = rgb(mh), creux = rgb(shade(mh, -.62)), dark = rgb(ro.wood ? '#6b4526' : '#4a555c'), noir = rgb('#12181e'), mm = ro.wood ? 0 : 1;
  const w1 = k => a => k * ro.f1(a / TA * ro.n1), w2 = k => a => k * an.f2((a - .5) / TA * an.n2 * (an.lvl > 1 ? 2 : 1)), w3 = k => a => k * an.f3((a - 1.1) / TA * an.n1);
  // petite pièce ronde bombée, et ailette effilée balayée vers l'arrière
  const rivet = (r, y, a, q, col, m) => g.rings(14, [[q, y], [q, y + q * .45], [q * .72, y + q * .8], [0, y + q * .95]], col, m, Math.cos(a) * r, Math.sin(a) * r);
  const ailette = (a, r0, r1, bal, y0, y1, ht, larg, col, m) => { let pr = null; for (let i = 0; i <= 9; i++) { const u = i / 9, r = r0 + (r1 - r0) * u, q = a + bal * u * u, e = larg * (1 - u) ** .7 + .002, y = y0 + (y1 - y0) * u, c = Math.cos(q), d = Math.sin(q), P = (o, z) => [c * r - d * o, z, d * r + c * o], s3 = [P(-e, y), P(-e * .25, y + ht * (1 - u * .85)), P(e * .25, y + ht * (1 - u * .85)), P(e, y)]; if (pr) for (let k = 0; k < 3; k++) g.quad(pr[k], s3[k], s3[k + 1], pr[k + 1], col, m); pr = s3; } };
  put1('pointe', -.62 * ex, () => { const c2 = rgb(shade(po.C, -.35)); g.rings(48, { A: [[0, 0], [.13, 0], [.155, .012], [.165, .05], [.15, .075], [.13, .08, c2], [.13, .1, c2], [.145, .105], [.125, .2]], D: [[0, 0], [.05, .008], [.095, .035], [.115, .075], [.115, .1], [.1, .115, c2], [.1, .135, c2], [.12, .145], [.1, .21]], E: [[0, 0], [.016, .012], [.032, .05], [.06, .085], [.07, .09, c2], [.07, .11, c2], [.095, .125], [.12, .2]], Q: [[0, 0], [.035, 0], [.05, .014], [.075, .07], [.15, .085], [.16, .1], [.145, .115, c2], [.12, .125, c2], [.12, .2]] }[po.type], rgb(po.C), .1); g.rings(24, [[.13, .2], [0, .21]], c2, 0); });
  put1('axe', -.34 * ex, () => { g.rings(48, [[0, .2], [.12, .2], [.135, .212], [.135, .235, noir], [.125, .24, noir], [.125, .255, noir], [.15, .262], [.155, .29 + h], [.215, .32 + h], [.225, .335 + h], [.225, .36 + h, noir], [.21, .365 + h, noir], [.21, .38 + h, noir], [.24, .387 + h], [.24, .43 + h], [0, .43 + h]], dark, mm); });
  put1('roue', h, () => { g.rings(N, [[.26, .45], [w1(.6), .44], [w1(.8), .445], [w1(.94), .475], [w1(.985), .498], [w1(1), .525], [w1(1), .56], [w1(.985), .582], [w1(.95), .598, creux], [w1(.94), .588, creux], [w1(.925), .588, creux], [w1(.915), .604], [w1(.87), .614], [w1(.845), .612, creux], [w1(.838), .598, creux], [w1(.815), .598, creux], [w1(.808), .616], [w1(.7), .63], [.5, .64], [.26, .64], [.26, .45]], metal, mm);
    for (let k = 0; k < ro.n1 * 2; k++) { const a = (k + .5) / (ro.n1 * 2) * TA; rivet(w1(.892)(a), .604, a, .016, ro.lvl === 3 ? rgb('#fff3cf') : creux, 1); } });
  const fr = labOf(t, 'cadre'); if (fr && fr.kind !== 'none') { const q = OUT[fam(fr.id) % 7], n = 4 + fam(fr.id) % 5, w = k => a => k * (fr.scale || 1) * (.9 + .1 * q(a / TA * n)), fc = rgb(fr.color || '#e2a84a'); put1('cadre', h + .2 * ex, () => g.rings(N, [[.8, .5], [w(1.01), .49], [w(1.045), .505], [w(1.05), .525], [w(1.05), .55], [w(1.04), .568], [w(1.01), .575, noir], [w(1), .565, noir], [w(.985), .575], [.8, .585], [.8, .5]], fc, .85)); }
  put1('anneau', h + .42 * ex, () => { const Ac = rgb(shade(an.A, .06)), Af = rgb(shade(an.A, -.5)), Cc = rgb(shade(an.C, .1)), ma = an.wood ? 0 : an.lvl > 1 ? .4 : .14;
    g.rings(N, [[.36, .635], [w2(.78), .635], [w2(.805), .648], [w2(.815), .672], [w2(.812), .7], [w2(.795), .722], [w2(.765), .735], [w2(.745), .737, Cc, .5], [w2(.728), .737, Cc, .5], [w2(.715), .737, Af], [w2(.708), .728, Af], [w2(.69), .728, Af], [w2(.683), .74], [w2(.6), .762], [w2(.585), .76, Af], [w2(.575), .75, Af], [w2(.55), .75], [.36, .755], [.36, .635]], Ac, ma);
    if (an.lvl) g.rings(N, [[w3(.6), .745], [w3(.605), .775], [w3(.595), .795], [w3(.57), .806], [w3(.545), .808, Ac], [w3(.535), .8, Ac], [w3(.52), .8, Ac], [w3(.51), .812], [w3(.47), .826], [.36, .83]], Cc, an.lvl > 2 ? .75 : .3);
    const nb = an.n2 * 2; for (let k = 0; k < nb; k++) { const a = k / nb * TA + .3, r = w2(.645)(a); rivet(r, .742, a, .024, rgb(an.wood ? '#d8c2a0' : '#dfe7ea'), an.wood ? 0 : 1); for (const e of [-.07, .07]) rivet(w2(.645)(a + e), .744, a + e, .011, Cc, .5); }
    if (an.lab) for (let k = 0; k < an.n2; k++) { const a = (k + .375) / an.n2 * TA + .5; ailette(a, .6, 1.02, .16, .76, .69, .085, .075, Cc, .55); ailette(a + .1, .6, .93, .16, .758, .7, .05, .035, rgb('#f2f6f8'), .9); }
    if (an.crea) lamesCrea(an.crea, ailette, g); else if (an.lvl > 1) for (let k = 0; k < an.n1; k++) { const a = (k + .8) / an.n1 * TA; ailette(a, .5, .97, .34, .79, .67, .1, .06, rgb(an.lvl > 2 ? '#fff0c0' : an.C), .85); ailette(a + .13, .52, .86, .34, .785, .7, .06, .03, rgb(shade(an.C, .45)), .85); if (an.lvl > 2) ailette(a - .13, .52, .9, .34, .785, .68, .07, .035, rgb('#ffd873'), 1); } });
  put1('boulon', h + .85 * ex, () => { const bc = bo.wood ? rgb('#6b4526') : rgb(bo.lvl === 3 ? '#ffd873' : '#dfe6ea'), bs = bo.wood ? rgb('#4a2f19') : rgb(shade(bo.B, -.25)), nb = bo.lvl > 2 ? 96 : bo.lvl > 1 ? 8 : 6, mb = bo.wood ? 0 : 1; g.rings(nb, [[0, .75], [.4, .75], [.41, .765], [.41, .815], [.4, .83], [.385, .835, bs, .2], [.38, .845, bs, .2], [.38, .87, bs, .2], [.372, .878], [.365, .915], [.35, .928], [.325, .93]], bc, mb); g.rings(64, [[.335, .925], [.33, .938], [.315, .938], [.31, .925]], bc, mb); if (bo.crea) reliefCrea(bo.crea, g, .94, .345); });
  const cap = builder(), cy = h + .85 * ex; if (!only || only === 'boulon') cap.rings(48, [[.312, .925 + cy], [.2, .938 + cy], [0, .943 + cy]], [1, 1, 1], 0); const fan = builder(); if (!only && !ex) fan.rings(64, [[1, .66 + h], [.42, .8 + h]], [1, 1, 1], 0);
  const m = { body: upload(g.v), cap: upload(cap.v), fan: upload(fan.v), tb: texture(embleme(bo)), tf: texture(s.blur) }; meshes.set(key, m); return m;
}
// Emblème du boulon en haute définition.
function embleme(bo) {
  const e = document.createElement('canvas'); e.width = e.height = 256; const c = e.getContext('2d'); c.translate(128, 128); const g = c.createRadialGradient(-36, -44, 6, 0, 0, 128); g.addColorStop(0, shade(bo.B, .35)); g.addColorStop(.55, shade(bo.B, -.05)); g.addColorStop(1, shade(bo.B, -.55)); c.fillStyle = g; c.fillRect(-128, -128, 256, 256);
  let k = bo.wood ? '#e8c795' : bo.lvl === 3 ? '#ffe9a6' : bo.C; if (!bo.wood && Math.abs(lum(bo.B) - lum(k)) < 60) k = lum(bo.B) > 130 ? '#12262b' : '#ffffff';
  c.strokeStyle = k; c.globalAlpha = .55; c.lineWidth = 2; for (const r of [112, 104]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, q = i % 4 ? 97 : 90; c.beginPath(); c.moveTo(Math.cos(a) * 104, Math.sin(a) * 104); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); c.stroke(); } c.globalAlpha = 1; c.save(); c.scale(1, 1); c.shadowColor = '#0008'; c.shadowBlur = 6; c.shadowOffsetY = 3; if (!bo.crea) glyph(c, bo.glyph, 62); c.restore(); return e;
}
/* ---------- Rendu ---------- */
function begin(w, h, vp, eye) { const { gl, u, cv } = G; if (cv.width < w || cv.height < h) { cv.width = Math.max(w, cv.width); cv.height = Math.max(h, cv.height); } gl.viewport(0, cv.height - h, w, h); gl.scissor(0, cv.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(16640); gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, eye); }
function put(mesh, mo, tex = null, mode = 0, al = 1, uvk = 1, glow = 0) { const { gl, u, a } = G; gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); [3, 3, 3, 1].forEach((n, i) => gl.vertexAttribPointer(a[i], n, gl.FLOAT, false, 40, [0, 12, 24, 36][i])); if (tex) gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniformMatrix4fv(u.mo, false, mo); gl.uniform1f(u.tex, mode); gl.uniform1f(u.al, al); gl.uniform1f(u.uvk, uvk); gl.uniform1f(u.glow, glow); if (al < 1 || mode > 1) { gl.enable(gl.BLEND); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); } gl.drawArrays(gl.TRIANGLES, 0, mesh.n); }
function putTop(t, mo, spin, glow = 0, ex = 0, only = '') { const m = topMesh(t, ex, only), K = 120 / 256, bl = clamp((spin - 10) / 60, 0, .72); put(m.body, mo, null, 0, 1, 1, glow); if (m.cap.n) put(m.cap, mo, m.tb, 1, 1, 1.45); if (bl && m.fan.n) put(m.fan, mo, m.tf, 2, bl, K); }
// Une toupie seule, dessinée dans un canvas 2D. tilt = sinus de la hauteur de caméra.
function top3(c, t, x, y, r, ang, spin, tilt, ex = 0, only = '') {
  const k = 1.5 + ex * .6, px = Math.min(1400, Math.ceil(r * 2 * k * Math.min(2, devicePixelRatio || 1))), D = 6.5, e = Math.asin(Math.min(.995, tilt)), eye = [0, .5 + Math.sin(e) * D, Math.cos(e) * D];
  begin(px, px, M4.mul(M4.persp(2 * Math.atan(k / D), 1, 2, 12), M4.look(eye, [0, .5, 0])), eye); const [yc, z] = only ? { boulon: [.85, 1.9], anneau: [.72, 1.15], roue: [.54, 1], cadre: [.54, 1], axe: [.32, 2.8], pointe: [.11, 4.2] }[only] : [.5, 1]; putTop(t, M4.put([0, .5 - yc * z, 0], [0, 1, 0], ang, z), spin, 0, ex, only);
  c.drawImage(G.cv, 0, 0, px, px, x - r * k, y - r * k, r * 2 * k, r * 2 * k);
}
const bowl = r => 62 * Math.min(1, r / 302) ** 2;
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
    for (const a of b.t) { const r = Math.hypot(a.x, a.y); if (r > 304 || a.air > 3) continue; const z = TR * (2.9 + up * 2); put(b.mesh.sd, M4.put([a.x + 7 + up * 60, bowl(r) + 2, a.y - 5], [-a.x * .0013, 1, -a.y * .0013], 0, z), b.mesh.ts, 2, .85 * (1 - up * .6), 1); }
    for (const a of b.t) {
      if (a.mort || a.air > 3) continue; const r = Math.hypot(a.x, a.y), wob = a.spin < 24 ? (24 - a.spin) / 24 : 0, q = a.ang * .3, L = wob * .42 + .03, v = .00042; const y = bowl(r) + (up + Math.max(0, a.air) + (a.haut || 0)) * 420;
      putTop(a.t, M4.put([a.x, y + 1, a.y], [-a.x * .0013 + a.vx * v + Math.cos(q) * L, 1, -a.y * .0013 + a.vy * v + Math.sin(q) * L], a.ang, TR + 5), a.spin, a.fx > 0 ? .35 : a.atkT > 0 ? .15 : 0);
    }
  }
  for (const d of b.debris || []) putTop(d.t, M4.put([d.x, d.z, d.y], d.up, d.ang, TR + 5), 0, .35, 0, d.k);
  c.drawImage(G.cv, 0, 0, w, h, 0, 0, W, H);
  // halo des néons : l'image réduite puis étirée, en addition
  const s1 = arena3.s1 = arena3.s1 || document.createElement('canvas'), s2 = arena3.s2 = arena3.s2 || document.createElement('canvas'), a1 = Math.ceil(W / 5), b1 = Math.ceil(H / 5), a2 = Math.ceil(W / 14), b2 = Math.ceil(H / 14); if (s1.width !== a1 || s1.height !== b1) { s1.width = a1; s1.height = b1; s2.width = a2; s2.height = b2; }
  const q1 = s1.getContext('2d'), q2 = s2.getContext('2d'); q1.globalCompositeOperation = q2.globalCompositeOperation = 'copy'; q1.drawImage(G.cv, 0, 0, w, h, 0, 0, a1, b1); q1.globalCompositeOperation = 'multiply'; q1.drawImage(s1, 0, 0); q2.drawImage(s1, 0, 0, a2, b2); c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingQuality = 'high'; c.globalAlpha = .32; c.drawImage(s1, 0, 0, W, H); c.globalAlpha = .5; c.drawImage(s2, 0, 0, W, H); c.restore();
  return (x, y, z = 0) => { const p = [x, bowl(Math.hypot(x, y)) + z, y, 1], o = i => vp[i] * p[0] + vp[4 + i] * p[1] + vp[8 + i] * p[2] + vp[12 + i], k = o(3); return [(o(0) / k + 1) * W / 2, (1 - o(1) / k) * H / 2]; };
}
