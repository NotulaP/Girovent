'use strict';
/* Les 46 toupies UR de Girovent : une créature originale par toupie, sculptée sur le boulon, avec ses lames et son esprit.
   À charger en dernier. Une créature = couches de polygones : { c: couleur, p: points } dans un cercle de rayon 1, y vers le bas.
   Couleurs : 0 principale, 1 accent, 2 sombre, 3 ivoire, 4 œil. */
const CREA = {};
{
  const mir = p => p.map(([x, y]) => [-x, y]).reverse(), fus = p => p.concat(mir(p).filter(([x], i, l) => !(Math.abs(x) < 1e-6 && (i === 0 || i === l.length - 1))));
  const N = s => s.trim().split(/\s+/).map(q => q.split(',').map(Number)), rond = (x, y, r, n = 14, ry = r) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * Math.PI * 2 / n) * r, y + Math.sin(i * Math.PI * 2 / n) * ry]);
  // patte ou tentacule : ligne brisée épaisse qui s'affine
  const bras = (l, a, b) => { const g = [], d = []; l.forEach((p, i) => { const q = l[Math.max(0, i - 1)], r = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, w = (a + (b - a) * i / (l.length - 1)) / 2, nx = -(r[1] - q[1]) / L * w, ny = (r[0] - q[0]) / L * w; g.push([p[0] + nx, p[1] + ny]); d.push([p[0] - nx, p[1] - ny]); }); return g.concat(d.reverse()); };
  const CRANE = { felin: '0,-.55 .3,-.54 .54,-.28 .62,.08 .44,.4 .26,.64 0,.72', canin: '0,-.48 .3,-.5 .56,-.22 .54,.08 .28,.36 .19,.78 0,.88', cheval: '0,-.58 .24,-.52 .34,-.2 .23,.3 .27,.7 .17,.9 0,.95', oiseau: '0,-.62 .34,-.52 .52,-.2 .48,.14 .28,.38 0,.44', dragon: '0,-.42 .24,-.52 .48,-.34 .7,-.06 .44,.1 .33,.46 .38,.74 .22,.9 0,.86', reptile: '0,-.56 .26,-.52 .52,-.16 .54,.2 .32,.56 0,.74', lourd: '0,-.52 .4,-.52 .56,-.16 .45,.18 .46,.66 .28,.86 0,.9', singe: '0,-.66 .36,-.6 .54,-.28 .58,.2 .46,.6 .2,.8 0,.82' };
  const MUS = { felin: '0,.08 .13,.1 .34,.3 .28,.52 0,.62', canin: '0,-.1 .1,0 .2,.34 .15,.72 0,.8', cheval: '0,.42 .16,.44 .21,.72 .12,.86 0,.88', dragon: '0,-.2 .12,-.1 .2,.4 .28,.7 .16,.82 0,.78', reptile: '0,-.3 .16,-.1 .26,.3 .16,.56 0,.64', lourd: '0,.24 .26,.28 .36,.6 .22,.78 0,.82', singe: '0,.02 .3,.06 .42,.4 .26,.68 0,.72' };
  const CORNE = { droit: '.14,-.44 .26,-1.04 .38,-.42', courbe: '.2,-.4 .4,-.68 .4,-1.06 .62,-.74 .58,-.4 .38,-.24', taureau: '.3,-.42 .6,-.48 .78,-.66 .8,-1 1,-.66 .92,-.34 .64,-.18 .36,-.2', cerf: '.12,-.42 .28,-.68 .2,-1.02 .34,-.92 .42,-.74 .56,-.84 .56,-1.08 .7,-.98 .68,-.76 .92,-.84 .94,-.7 .62,-.58 .4,-.52 .28,-.34', bouc: '.12,-.44 .2,-.8 .5,-1.06 .92,-1 .64,-.86 .42,-.66 .36,-.38', arriere: '.26,-.38 .62,-.6 1.04,-.62 .8,-.4 .52,-.2' };
  const OREILLE = { pointe: '.16,-.46 .46,-.98 .6,-.22', touffe: '.18,-.46 .44,-.84 .62,-1.1 .58,-.72 .6,-.22', longue: '.12,-.48 .24,-1 .38,-.92 .36,-.4', feuille: '.42,-.34 .94,-.46 .82,-.12 .5,-.08', eventail: '.36,-.42 .66,-.86 .98,-.66 1.04,-.1 .84,.36 .5,.24', vampire: '.14,-.44 .44,-1.08 .8,-.62 .56,-.14' };
  const tete = o => { const L = [], C = (c, p) => L.push({ c, p }), S = (c, s) => C(c, fus(typeof s === 'string' ? N(s) : s)), D = (c, s) => { const p = typeof s === 'string' ? N(s) : s; C(c, p); C(c, mir(p)); };
    if (o.ailes) { D(o.ca ?? 1, '.3,.3 .5,-.3 .98,-.98 .96,-.6 1.12,-.56 1,-.24 1.12,-.14 .94,.1 .98,.26 .72,.4 .5,.62'); D(3, '.46,.18 .62,-.24 .9,-.66 .84,-.3 .7,.12'); }
    if (o.capuche) { S(1, '0,-.96 .46,-.88 .92,-.42 .86,.2 .5,.7 0,.86'); D(2, '.56,-.5 .74,-.3 .7,.02 .56,-.14'); }
    if (o.criniere) { const [n, r0, r1] = o.criniere, l = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r0 : r1; l.push([Math.cos(a) * r, Math.sin(a) * r + .06]); } C(1, l); if (o.criniere[3]) C(2, l.map(([x, y]) => [x * .84, y * .84])); }
    if (o.crete) for (const [x, h] of [[.36, .78], [.2, .98], [0, 1.12]]) x ? D(o.cc ?? 1, [[x - .1, -.4], [x + .1, -h], [x + .16, -.34]]) : S(o.cc ?? 1, [[0, -h], [.12, -.4]]);
    if (o.oreille) { const e = N(OREILLE[o.oreille]), m = e.reduce((a, p) => [a[0] + p[0] / e.length, a[1] + p[1] / e.length], [0, 0]); D(o.co ?? 0, e); D(2, e.map(p => [m[0] + (p[0] - m[0]) * .5, m[1] + (p[1] - m[1]) * .5])); } if (o.ronde) { D(0, rond(.5, -.52, .25)); D(2, rond(.51, -.51, .13)); }
    if (o.belier) { const l = []; for (let i = 0; i <= 12; i++) { const a = -2.5 + i * .4; l.push([.62 + Math.cos(a) * .42, -.1 + Math.sin(a) * .44]); } for (let i = 12; i >= 0; i--) { const a = -2.5 + i * .4; l.push([.62 + Math.cos(a) * .17, -.08 + Math.sin(a) * .18]); } D(3, l); }
    if (o.corne) { D(o.cn ?? 3, CORNE[o.corne]); } if (o.joues) D(1, '.4,.02 .84,-.06 .62,.16 .78,.28 .52,.34 .56,.52 .3,.44');
    if (o.tentacules) for (const s of [0, .22, .44]) D(1, bras([[.16 + s, .3], [.3 + s, .66], [.22 + s, .92], [.4 + s, 1.04]], .17, .04));
    S(0, CRANE[o.t]); if (o.plaques) { S(1, '0,-.5 .14,-.4 .1,-.1 0,0'); D(1, '.24,-.46 .42,-.3 .3,-.2 .2,-.3'); }
    if (o.rayures) { S(2, '0,-.52 .07,-.5 0,-.2'); D(2, '.2,-.54 .3,-.52 .2,-.26'); D(2, '.62,.02 .4,.08 .6,.14'); D(2, '.54,.24 .36,.24 .48,.34'); }
    if (o.masque) S(1, '0,-.36 .18,-.3 .46,-.18 .44,.06 .22,.12 .1,.5 0,.6'); if (MUS[o.t] && !o.bec) S(o.cm ?? 1, MUS[o.t]);
    if (o.bec) { S(o.cb ?? 1, '0,-.16 .2,-.02 .2,.2 .12,.46 0,.92'); D(2, '.05,.08 .12,.1 .06,.18'); S(2, '0,.36 .03,.36 0,.8'); }
    D(o.sc ?? 2, '.07,-.12 .5,-.36 .5,-.2 .2,.06'); D(4, o.gros ? rond(.25, -.12, .17) : '.15,-.04 .42,-.2 .37,-.02 .22,.06'); if (o.gros) D(2, rond(.25, -.12, .075, 10));
    if (o.nez) S(2, { felin: '0,.12 .13,.13 0,.28', canin: '0,.6 .11,.62 0,.78', lourd: '0,.42 .22,.44 .16,.58 0,.6', singe: '0,.14 .14,.2 .1,.3 0,.32' }[o.t] || '0,.6 .1,.62 0,.72'); if (o.nar) D(2, o.t === 'cheval' ? '.07,.68 .16,.64 .13,.76' : '.07,.6 .19,.56 .15,.68'); if (o.anneau) { const l = []; for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 8; l.push([Math.cos(a) * .15, .66 + Math.sin(a) * .22]); } for (let i = 8; i >= 0; i--) { const a = i * Math.PI / 8; l.push([Math.cos(a) * .09, .66 + Math.sin(a) * .14]); } C(1, l); }
    if (o.crocs) D(3, { felin: '.12,.48 .26,.44 .18,.8', dragon: '.2,.68 .34,.62 .3,.98', reptile: '.1,.5 .22,.44 .16,.92', canin: '.08,.7 .17,.62 .15,.94', lourd: '.18,.7 .3,.66 .24,.94', singe: '.14,.52 .28,.48 .2,.76' }[o.t]);
    if (o.defenses) D(3, o.defenses > 1 ? '.18,.46 .36,.44 .62,.7 .66,1.02 .46,.92 .24,.7' : '.24,.62 .4,.54 .56,.2 .54,.62 .38,.8'); if (o.trompe) { S(0, '0,.1 .17,.14 .13,.6 .16,1.02 0,1.06'); for (const y of [.4, .6, .8]) S(2, [[0, y], [.12, y], [.12, y + .05], [0, y + .05]]); }
    if (o.licorne) { S(3, '0,-1.16 .1,-.34 0,-.26'); for (const y of [-.86, -.66, -.48]) S(1, [[0, y], [.05, y + .03], [.05, y + .08], [0, y + .06]]); } if (o.nasale) { S(3, '0,-.2 .13,.38 0,.46'); S(3, '0,-.52 .08,-.22 0,-.16'); }
    if (o.barbe) S(o.cb2 ?? 1, '0,.7 .14,.72 .06,.96 0,1.12'); if (o.moustache) D(1, bras([[.2, .62], [.5, .5], [.7, .7], [.98, .56]], .09, .02)); if (o.langue) { D(1, '0,.66 .04,.66 .05,.9 .14,1.06 0,.96'); } if (o.taches) for (const [x, y] of [[.12, -.42], [.34, -.4], [.5, .02], [.44, .26]]) D(2, rond(x, y, .05, 7)); if (o.eclair) S(4, '0,-.5 .08,-.36 .02,-.3 .1,-.16 0,-.02'); return L; };
  // créatures vues de dessus ou de face, dessinées à part
  const corps = f => { const L = [], C = (c, p) => L.push({ c, p }), S = (c, s) => C(c, fus(typeof s === 'string' ? N(s) : s)), D = (c, s) => { const p = typeof s === 'string' ? N(s) : s; C(c, p); C(c, mir(p)); }; f(S, D, C); return L; };
  const F = {
    kraken: corps((S, D) => { for (const [a, b] of [[.1, 0], [.3, .1], [.5, -.05]]) D(1, bras([[a, .15], [a + .24, .5 + b], [a + .12, .8], [a + .34, .98 - a * .3], [a + .46, .8 - a * .4]], .2, .04)); S(0, '0,-1.04 .28,-.9 .5,-.5 .46,-.1 .56,.12 .36,.34 0,.42'); S(1, '0,-.9 .14,-.74 .16,-.4 0,-.28'); D(2, '.1,-.02 .5,-.2 .48,.06 .2,.18'); D(4, '.17,.02 .42,-.1 .38,.06 .24,.12'); }),
    tortue: corps((S, D, C) => { D(1, '.44,-.52 .84,-.92 .96,-.64 .68,-.32'); D(1, '.46,.46 .82,.8 .64,.94 .38,.66'); S(1, '0,-1.12 .2,-1.02 .24,-.74 .16,-.5 0,-.5'); D(4, '.06,-.94 .17,-.98 .14,-.84'); C(2, rond(0, .04, .76, 16)); C(0, rond(0, .04, .67, 12)); C(1, rond(0, .04, .26, 6)); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; C(1, rond(Math.cos(a) * .44, .04 + Math.sin(a) * .44, .13, 6)); } }),
    crabe: corps((S, D) => { for (const y of [-.02, .2, .42]) D(1, bras([[.4, y], [.74, y - .1], [.96, y + .24]], .13, .03)); D(0, bras([[.36, -.2], [.7, -.4], [.62, -.66]], .2, .16)); D(1, '.42,-.62 .4,-1.02 .6,-.84 .66,-.7 .72,-.86 .92,-1 .92,-.62 .74,-.44'); S(0, '0,-.34 .4,-.38 .66,-.08 .54,.36 .28,.58 0,.62'); S(1, '0,-.2 .24,-.22 .36,0 .22,.3 0,.36'); D(4, '.12,-.4 .28,-.56 .3,-.34'); }),
    scorpion: corps((S, D, C) => { for (const y of [-.1, .08, .26]) D(1, bras([[.2, y], [.56, y - .08], [.76, y + .26]], .09, .02)); D(0, bras([[.18, .3], [.56, .5], [.56, .74]], .14, .12)); D(0, '.44,.7 .38,1.04 .54,.94 .6,.84 .7,1.02 .82,.92 .74,.66'); S(0, '0,-.3 .26,-.24 .32,.1 .24,.44 0,.52'); S(1, '0,-.16 .14,-.12 .14,.02 0,.06'); S(1, '0,.12 .16,.14 .12,.28 0,.3'); C(0, bras([[0, -.24], [.02, -.52], [.2, -.76], [.02, -.98], [-.26, -.86]], .22, .1)); C(4, [[-.2, -.98], [-.24, -.72], [-.54, -.56]]); D(4, '.06,.34 .16,.3 .13,.42'); }),
    araignee: corps((S, D, C) => { for (const [a, b, c, d] of [[.3, -.94, .34, -1.08], [.72, -.62, .98, -.5], [.76, .16, 1, .42], [.5, .5, .56, 1]]) D(1, bras([[.14, b * .2], [a, b], [c, d]], .1, .025)); C(0, rond(0, .34, .38, 14, .44)); S(1, '0,.06 .16,.2 .05,.36 .17,.56 0,.68'); C(0, rond(0, -.2, .27, 12)); D(4, rond(.09, -.28, .055, 7)); D(4, rond(.18, -.18, .035, 7)); D(3, '.04,-.42 .13,-.4 .07,-.6'); }),
    scarabee: corps((S, D, C) => { for (const [y, z] of [[-.2, -.5], [.12, .16], [.42, .82]]) D(2, bras([[.4, y], [.76, y - .02], [.92, z]], .11, .03)); D(0, '.02,-.18 .44,-.2 .58,.2 .42,.68 .04,.92'); D(1, '.1,0 .32,-.04 .4,.24 .28,.56 .1,.66'); S(1, '0,-.52 .34,-.46 .5,-.2 0,-.16'); S(0, '0,-.74 .22,-.68 .26,-.5 0,-.48'); C(1, bras([[0, -.6], [.02, -.86], [.2, -1.06]], .16, .04)); C(1, bras([[0, -.6], [-.02, -.86], [-.2, -1.06]], .16, .04)); D(4, '.12,-.66 .24,-.64 .2,-.54'); }),
    raie: corps((S, D) => { S(0, '0,-.62 .2,-.72 .3,-.5 .7,-.34 1.08,.12 .62,.12 .3,.42 .08,.56 .05,1.1 0,1.12'); S(1, '0,-.36 .2,-.3 .3,.04 .14,.36 0,.42'); D(1, '.42,-.24 .84,.04 .46,.02'); D(4, '.14,-.56 .27,-.58 .23,-.46'); D(2, '.08,-.06 .15,-.08 .13,.02'); D(2, '.07,.08 .13,.06 .11,.16'); }),
    requin: corps((S, D) => { D(1, '.5,-.2 1.06,.3 .92,.5 .48,.3'); S(0, '0,-1 .22,-.72 .52,-.34 .66,.16 .5,.6 .24,.84 0,.88'); S(3, '0,.04 .38,.1 .46,.36 .3,.66 0,.76'); S(2, '0,.18 .32,.22 .34,.4 .2,.58 0,.62'); D(3, '.01,.19 .1,.19 .055,.36'); D(3, '.12,.2 .22,.21 .17,.36'); D(3, '.04,.6 .13,.59 .09,.45'); D(3, '.16,.58 .24,.52 .18,.43'); D(4, '.2,-.24 .4,-.18 .3,-.08'); D(2, '.5,.06 .56,.04 .5,.24 .46,.2'); }),
    mante: corps((S, D) => { D(1, bras([[.12, .3], [.6, .14], [.88, -.4]], .15, .13)); D(3, '.8,-.44 .98,-.42 .92,.3 .7,.86 .76,.3'); D(1, bras([[.16, -.6], [.34, -.92], [.62, -1.08]], .05, .015)); S(1, '0,.2 .2,.26 .22,.6 .12,.98 0,1.06'); S(0, '0,-.56 .3,-.64 .62,-.5 .4,-.1 .16,.26 0,.36'); D(4, '.26,-.54 .58,-.46 .4,-.16 .26,-.24'); S(2, '0,.04 .1,.06 0,.24'); }),
    phalene: corps((S, D, C) => { D(0, '.06,-.2 .4,-.72 .98,-.84 1.04,-.4 .72,0 .08,.12'); D(1, '.08,.1 .66,.08 .82,.42 .58,.86 .4,.66 .06,.4'); D(1, '.34,-.44 .82,-.62 .84,-.38 .4,-.18'); D(4, rond(.62, -.42, .11, 10)); D(2, rond(.62, -.42, .05, 8)); D(4, rond(.5, .4, .08, 8)); S(3, '0,-.5 .1,-.42 .13,0 .08,.5 0,.64'); D(3, bras([[.05, -.46], [.14, -.8], [.36, -1.04]], .06, .02)); }),
    hydre: corps((S, D) => { D(1, bras([[.12, .9], [.6, .6], [.62, .1], [.66, -.16]], .3, .22)); D(1, '.42,-.5 .56,-.74 .66,-.5 .8,-.72 .9,-.44 .92,-.12 .66,.16 .44,-.1'); D(4, '.52,-.3 .64,-.24 .58,-.16'); D(4, '.7,-.24 .84,-.3 .78,-.16'); D(3, '.58,.04 .66,.08 .61,.26'); S(1, '0,.2 .24,.24 .3,.96 0,1.04'); D(3, '.1,-.62 .26,-1.08 .32,-.58'); S(0, '0,-.66 .28,-.64 .42,-.28 .3,.1 .2,.44 0,.52'); S(1, '0,-.4 .1,-.3 .14,.2 0,.36'); D(4, '.12,-.22 .32,-.36 .28,-.18'); D(3, '.08,.34 .17,.28 .14,.62'); }),
    cerbere: corps((S, D) => { D(1, '.36,-.16 .52,-.7 .66,-.36 .86,-.62 1,-.1 .8,.2 .74,.6 .56,.62 .42,.3'); D(2, '.56,.02 .68,.04 .66,.46 .56,.46'); D(4, '.5,-.08 .62,0 .54,.04'); D(4, '.76,-.02 .9,-.12 .84,.04'); D(3, '.6,.5 .68,.48 .65,.76'); D(0, '.14,-.44 .34,-1.04 .5,-.24'); D(2, '.24,-.5 .34,-.84 .4,-.4'); S(0, CRANE.canin); S(1, MUS.canin); D(2, '.07,-.12 .5,-.34 .48,-.2 .2,.06'); D(4, '.15,-.04 .42,-.2 .37,-.02 .22,.06'); S(2, '0,.6 .11,.62 0,.78'); D(3, '.08,.7 .17,.62 .15,.98'); })
  };
  const T = tete;
  // [créature, couches, lames, nombre, [principale, accent, fond, métal, œil], nouveau nom]
  const L = [
    ['aigle', T({ t: 'oiseau', bec: 1, ailes: 1, crete: 1, cc: 0 }), 'plumes', 3, ['#1fa7a0', '#f4ead2', '#0c3a44', '#ffd873', '#ffe14a']],
    ['phénix', T({ t: 'oiseau', bec: 1, ailes: 1, crete: 1, ca: 0 }), 'flammes', 4, ['#ff5a1f', '#ffc93c', '#4a1208', '#ffd873', '#fff3a0']],
    ['ours', T({ t: 'felin', ronde: 1, nez: 1, crocs: 1, cm: 3 }), 'griffes', 4, ['#cfe8f7', '#7fb6e0', '#17325c', '#e8eef2', '#3fd0ff']],
    ['cerf', T({ t: 'cheval', corne: 'cerf', oreille: 'feuille', nar: 1 }), 'feuilles', 5, ['#4f9d3a', '#f2d13c', '#1c3314', '#c9a45a', '#e8ff8a']],
    ['salamandre', T({ t: 'reptile', langue: 1, taches: 1, joues: 1 }), 'flammes', 6, ['#e0402a', '#ffb52e', '#2b1a18', '#59606a', '#ffe46a']],
    ['panthère', T({ t: 'felin', oreille: 'pointe', nez: 1, crocs: 1, eclair: 1, cm: 2 }), 'eclairs', 5, ['#3a2f63', '#8a6bff', '#15102c', '#f2c21b', '#ffe93d']],
    ['kraken', F.kraken, 'vagues', 4, ['#2456c9', '#5ff0d0', '#071a3d', '#9fb8d8', '#b8fff0']],
    ['hibou', T({ t: 'oiseau', oreille: 'touffe', gros: 1, bec: 1, masque: 1 }), 'plumes', 5, ['#8b8f9c', '#ff3d7f', '#1b1d26', '#e8eef2', '#ff9ac0']],
    ['dragon', T({ t: 'dragon', corne: 'courbe', joues: 1, crocs: 1, nar: 1 }), 'cornes', 4, ['#7d5cff', '#e4b84f', '#1c1440', '#e4b84f', '#7dffea']],
    // toupies du catalogue, renommées
    ['tortue', F.tortue, 'ecailles', 6, ['#3f9d6b', '#c7e06a', '#12352a', '#8c9aa6', '#fff27a'], 'Rempart des Âges'],
    ['requin', F.requin, 'crocs', 5, ['#4d7ea8', '#8fd0e8', '#0c2233', '#c9d6de', '#ff4b4b'], 'Gueule des Récifs'],
    ['cobra', T({ t: 'reptile', capuche: 1, crocs: 1, langue: 1 }), 'crocs', 7, ['#6a8f2f', '#d8c23a', '#1c260c', '#3e454d', '#ff6a2a'], 'Capuche d’Ombre'],
    ['taureau', T({ t: 'lourd', corne: 'taureau', oreille: 'feuille', anneau: 1 }), 'cornes', 2, ['#33262b', '#d8a038', '#120c10', '#c0392b', '#ff3b2b'], 'Charge d’Ébène'],
    ['chauve-souris', T({ t: 'canin', oreille: 'vampire', ailes: 1, crocs: 1, ca: 2 }), 'ailes', 3, ['#5b3a86', '#c06bff', '#170b26', '#59606a', '#ff4fd0'], 'Nuit Crieuse'],
    ['scarabée', F.scarabee, 'ecailles', 5, ['#c98a1c', '#38c6b4', '#2c1c06', '#ffd873', '#ff7a2e'], 'Scarabée Solaire'],
    ['rhinocéros', T({ t: 'lourd', oreille: 'longue', nasale: 1, plaques: 1 }), 'cornes', 3, ['#7c8894', '#b9c6d2', '#1c232b', '#7c8894', '#ffb52e'], 'Rhino de Fer'],
    ['renard', T({ t: 'canin', oreille: 'pointe', joues: 1, nez: 1, cm: 3 }), 'flammes', 3, ['#e8742a', '#ffe9cf', '#3a160a', '#e8eef2', '#5ff0ff'], 'Renard Follet'],
    ['crabe', F.crabe, 'griffes', 6, ['#d8443a', '#ff9d6b', '#0c2a3c', '#4d7ea8', '#fff3a0'], 'Pince Abyssale'],
    ['griffon', T({ t: 'oiseau', bec: 1, oreille: 'pointe', criniere: [11, .72, 1.02], cb: 3 }), 'plumes', 4, ['#b8893a', '#f6e3b0', '#33230c', '#d9b05a', '#4fe0ff'], 'Griffon des Cimes'],
    ['mammouth', T({ t: 'lourd', oreille: 'eventail', defenses: 2, trompe: 1 }), 'cornes', 5, ['#7a5236', '#c9a27a', '#20303e', '#cfe8f7', '#8fe6ff'], 'Mammouth Boréal'],
    ['araignée', F.araignee, 'griffes', 8, ['#2a2f3a', '#9aa6b8', '#0a0c12', '#c3ced6', '#ff2f5e'], 'Toile d’Acier'],
    ['licorne', T({ t: 'cheval', oreille: 'longue', licorne: 1, criniere: [9, .46, .82], nar: 1 }), 'plumes', 6, ['#f2ecff', '#ff9fe0', '#4a2a6e', '#f0d9a0', '#8f6bff'], 'Corne d’Aurore'],
    ['loup', T({ t: 'canin', oreille: 'pointe', criniere: [13, .66, .94], nez: 1, crocs: 1 }), 'griffes', 3, ['#dfe6ee', '#7c93b0', '#16263c', '#aebccb', '#3fd0ff'], 'Meute Blanche'],
    ['raie', F.raie, 'vagues', 3, ['#3d5bd8', '#a6c4ff', '#0a1338', '#8fa6ff', '#ff8ce4'], 'Raie Spectrale'],
    ['bélier', T({ t: 'lourd', belier: 1, nar: 1, plaques: 1 }), 'cornes', 6, ['#8a7a68', '#d9c6a4', '#2a231c', '#8c9aa6', '#ffb52e'], 'Front de Granit'],
    ['corbeau', T({ t: 'oiseau', bec: 1, ailes: 1, cb: 2, ca: 0, crete: 1, cc: 2 }), 'plumes', 7, ['#39424e', '#8d9aa8', '#0b0f14', '#59606a', '#ff5a3c'], 'Corbeau Cendré'],
    ['minotaure', T({ t: 'singe', corne: 'taureau', criniere: [15, .6, .8, 1], anneau: 1, nez: 1 }), 'eclairs', 4, ['#8a4a2c', '#e0b050', '#241008', '#c9a45a', '#ff4b2b'], 'Minotaure du Dédale'],
    ['scorpion', F.scorpion, 'crocs', 3, ['#c2263a', '#ff8a5c', '#22060c', '#3e454d', '#d8ff5a'], 'Dard Écarlate'],
    ['lynx', T({ t: 'felin', oreille: 'touffe', joues: 1, taches: 1, nez: 1, cm: 3 }), 'griffes', 5, ['#d99a3e', '#ffe2b0', '#38200c', '#e8c36a', '#7dff9a'], 'Lynx d’Ambre'],
    ['phalène', F.phalene, 'ailes', 4, ['#8f9ff0', '#e6dcff', '#1c1f4c', '#dfe6ff', '#ffe27a'], 'Phalène Lunaire'],
    ['crocodile', T({ t: 'dragon', plaques: 1, crocs: 1, nar: 1, joues: 1 }), 'crocs', 6, ['#4e7a45', '#a8c46a', '#142414', '#7c8894', '#ffd23a'], 'Mâchoire du Delta'],
    ['cheval ailé', T({ t: 'cheval', oreille: 'longue', ailes: 1, crete: 1, nar: 1 }), 'ailes', 5, ['#e9e2d0', '#ff8f4a', '#5a2410', '#ffcf7a', '#ff6a2a'], 'Ailes du Levant'],
    ['gorille', T({ t: 'singe', nez: 1, crocs: 1, criniere: [17, .74, .86, 1] }), 'ecailles', 4, ['#454f5c', '#9db0c2', '#10151c', '#aebccb', '#7dffea'], 'Poing de Brume'],
    ['hydre', F.hydre, 'vagues', 5, ['#3c8f7c', '#7fd08a', '#0c2a2c', '#6d8f8a', '#f6ff5a'], 'Hydre des Marais'],
    ['tigre', T({ t: 'felin', ronde: 1, rayures: 1, joues: 1, nez: 1, crocs: 1, cm: 3 }), 'griffes', 7, ['#2fae7c', '#c9ffdf', '#0c3024', '#dff0e6', '#ffe14a'], 'Tigre de Jade'],
    ['mante', F.mante, 'feuilles', 3, ['#a8d66a', '#5c9a4a', '#182c14', '#d8e8c0', '#ff6fb0'], 'Mante Fantôme'],
    ['sanglier', T({ t: 'lourd', oreille: 'pointe', defenses: 1, criniere: [13, .58, .84], nar: 1 }), 'eclairs', 6, ['#6b4a38', '#b98a5a', '#1e120c', '#8c6a4a', '#ff7a2e'], 'Boutoir Sauvage'],
    ['serpent de mer', T({ t: 'dragon', corne: 'cerf', moustache: 1, barbe: 1, nar: 1, cn: 1 }), 'vagues', 6, ['#1f8fd0', '#8ff0e0', '#08263c', '#bfe6f5', '#ffe27a'], 'Serpent des Marées'],
    ['bouc', T({ t: 'cheval', corne: 'bouc', oreille: 'feuille', barbe: 1, nar: 1, cn: 1 }), 'flammes', 5, ['#2c2a35', '#b04ae0', '#0e0b16', '#3a3f4c', '#ff3df0'], 'Bouc d’Obsidienne'],
    ['faucon', T({ t: 'oiseau', bec: 1, masque: 1, joues: 1, cb: 3 }), 'ailes', 6, ['#2f78e0', '#dff0ff', '#0a2048', '#c9dcf5', '#ffd23a'], 'Faucon Azur'],
    ['cerbère', F.cerbere, 'crocs', 4, ['#4a2630', '#e0563a', '#16080c', '#59606a', '#ffb52e'], 'Triple Garde'],
    ['narval', T({ t: 'reptile', licorne: 1, joues: 1, taches: 1, cm: 3 }), 'vagues', 7, ['#8fb8d6', '#e6f4ff', '#12324c', '#dff0ff', '#4a7dff'], 'Lance Boréale'],
    ['hyène', T({ t: 'canin', ronde: 1, taches: 1, crocs: 1, nez: 1, crete: 1, cc: 2 }), 'eclairs', 3, ['#b59a62', '#5e4a34', '#241a10', '#d8c08a', '#9dff4a'], 'Rire Fauve'],
    ['basilic', T({ t: 'reptile', crete: 1, joues: 1, gros: 1, langue: 1 }), 'ecailles', 7, ['#2e9a5c', '#e8d23a', '#0c2418', '#c9b04a', '#ff4b4b'], 'Regard du Basilic'],
    ['lion', T({ t: 'felin', ronde: 1, criniere: [15, .74, 1.08, 1], nez: 1, crocs: 1 }), 'flammes', 7, ['#e2a63a', '#b0501c', '#3a1808', '#ffd873', '#fff3a0'], 'Crinière d’Airain'],
    ['chimère', T({ t: 'felin', corne: 'bouc', ailes: 1, crocs: 1, nez: 1, langue: 1, ca: 2 }), 'ailes', 7, ['#c23a4e', '#ffb06a', '#2a0a14', '#d9a05a', '#6affd0'], 'Chimère Écarlate']
  ];
  const ur = TOPS.filter(t => t.rar === 'UR'); L.forEach(([a, couches, lames, n, pal, nom], i) => { const t = ur[i]; if (!t) return; CREA[t.id] = t.crea = { a, couches, lames, n, pal }; if (nom) { t.nom0 = t.nom; t.nom = nom; } });

  const part1 = part; part = (t, k) => { const r = part1(t, k), v = t.c && t.c[k]; if (typeof v === 'string') return r; const o = typeof v === 'number' ? TOPS[v] : t, q = o.crea; if (!q) return r; const c = t.c || {}, [A, C, B, M] = q.pal;
    r.crea = q; if (!(k === 'anneau' && c.ca != null)) r.A = A; if (!(k === 'boulon' && c.cb != null)) r.B = B; r.C = C; if (k === 'roue') { if (c.cm == null) r.metal = M; r.n1 = q.n; r.f1 = CONTOUR[q.lames]; } if (k === 'anneau') { r.n2 = Math.max(2, q.n > 4 ? Math.round(q.n / 2) : q.n); r.f2 = CONTOUR[q.lames]; r.n1 = q.n; } return r; };
  // les textures changent : on repart de zéro, puis on réaffiche
  for (const o of meshes.values()) { for (const x of [o.body, o.cap, o.fan]) G.gl.deleteBuffer(x.b); G.gl.deleteTexture(o.tb); G.gl.deleteTexture(o.tf); } meshes.clear(); for (const o of [cache, thumbs]) for (const k in o) delete o[k]; customs.length = 0;
}
// Contour du disque de métal, par style de lames (a = position dans une lame, le rayon va de 0,7 à 1).
var CONTOUR = {
  plumes: a => { const u = frac(a), k = frac(u * 3); return 1 - .2 * u - .07 * k; }, flammes: a => { const u = frac(a); return .76 + .24 * u ** 1.6 - .05 * Math.sin(u * 12) * (1 - u); }, griffes: a => { const u = frac(a); return .74 + .26 * Math.max(0, Math.sin(u * Math.PI * .92)) ** 3; }, feuilles: a => .76 + .24 * Math.abs(Math.sin(a * Math.PI)) ** .7,
  eclairs: a => { const u = frac(a); return u < .35 ? 1 - u * .4 : u < .5 ? .78 : u < .8 ? .94 - (u - .5) * .3 : .76; }, vagues: a => { const u = frac(a); return .78 + .22 * Math.sin(u * Math.PI) ** 1.4 * (.55 + .9 * u) / 1.3; }, cornes: a => { const u = frac(a); return u < .22 ? .8 + u * .9 : 1 - .2 * ((u - .22) / .78) ** .6; }, crocs: a => { const u = frac(a); return .74 + .26 * (1 - Math.abs(u - .3) / (u < .3 ? .3 : .7)); },
  ecailles: a => .86 + .14 * Math.sqrt(Math.max(0, 1 - (2 * frac(a) - 1) ** 2)), ailes: a => { const u = frac(a); return .74 + .26 * (1 - u) ** .5 + .04 * Math.sin(u * 18) * (1 - u); }
};
/* Lames sculptées sur l'anneau. outils : g = maillage, A = ailette(angle, r0, r1, balayage, y0, y1, hauteur, largeur, couleur, métal). */
function lamesCrea(q, A, g) {
  const n = q.n, TA = Math.PI * 2, [a0, c0, , m0] = q.pal, M = rgb(m0), C = rgb(c0), P = rgb(shade(a0, .15)), I = rgb('#f4ead2'), H = rgb(shade(m0, .35));
  for (let k = 0; k < n; k++) { const a = (k + .35) / n * TA, e = TA / n;
    if (q.lames === 'plumes') for (let i = 0; i < 4; i++) A(a + i * e * .13, .42, .99 - i * .1, .5 - i * .05, .8 + i * .012, .67, .05, .075 - i * .008, i % 2 ? C : P, .4);
    else if (q.lames === 'ailes') { A(a, .4, 1.03, .62, .82, .69, .1, .05, M, .95); for (let i = 1; i < 5; i++) A(a + i * e * .1, .44, 1 - i * .11, .58, .79, .67, .035, .085, i % 2 ? P : C, .3); }
    else if (q.lames === 'flammes') { A(a, .42, 1.02, .75, .81, .7, .09, .09, C, .55); A(a + e * .16, .42, .88, .6, .83, .73, .1, .065, P, .5); A(a + e * .3, .44, .74, .5, .84, .77, .09, .045, I, .4); }
    else if (q.lames === 'griffes') for (let i = -1; i < 2; i++) { A(a + i * Math.min(.16, e * .2), .5, i ? .93 : 1.03, .3, .79, .64, .12, .045, i ? H : M, 1); }
    else if (q.lames === 'crocs') { A(a, .56, 1.02, .1, .78, .66, .12, .1, I, .25); A(a + e * .3, .56, .86, -.08, .78, .68, .09, .07, I, .25); A(a + e * .15, .46, .72, 0, .82, .76, .06, .08, P, .4); }
    else if (q.lames === 'cornes') { A(a, .4, 1.05, .95, .81, .66, .17, .1, I, .35); A(a + .03, .42, .8, .7, .86, .76, .13, .05, M, 1); A(a + e * .45, .46, .82, .3, .8, .7, .08, .07, C, .5); }
    else if (q.lames === 'eclairs') { let an = a, r = .44; for (let i = 0; i < 3; i++) { const s = i % 2 ? -1 : 1; A(an, r, r + .24, .3 * s, .8 - i * .03, .77 - i * .03, .08, .07 - i * .012, i === 1 ? H : C, .8); an += .16 * s; r += .17; } }
    else if (q.lames === 'vagues') { A(a, .42, .98, 1.05, .8, .68, .12, .1, P, .45); A(a + e * .1, .42, .84, 1, .83, .72, .1, .06, C, .5); A(a + e * .2, .42, .68, .9, .84, .77, .08, .035, I, .4); }
    else if (q.lames === 'feuilles') { A(a - .05, .44, 1, .22, .79, .67, .03, .13, P, .3); A(a, .44, .97, .22, .8, .69, .06, .018, C, .6); A(a + e * .5, .44, .8, .22, .8, .7, .03, .1, C, .3); }
    else for (let j = 0; j < 3; j++) A(a + (j % 2) * e * .5, .4 + j * .1, .66 + j * .15, .02, .84 - j * .035, .8 - j * .05, .035, .15 - j * .01, j === 1 ? C : P, .45); }
}
/* Relief : chaque couche de la créature devient une plaque biseautée posée sur la précédente. */
function triangule(p) { // découpe en oreilles, pour les polygones creux
  const s = p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), l = p.map((_, i) => i), o = [], X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (s < 0) l.reverse(); let garde = 400;
  while (l.length > 3 && garde--) { let ok = false; for (let i = 0; i < l.length; i++) { const a = p[l[(i + l.length - 1) % l.length]], b = p[l[i]], c = p[l[(i + 1) % l.length]]; if (X(a, b, c) <= 1e-9) continue; if (l.some(j => { const q = p[j]; return q !== a && q !== b && q !== c && X(a, b, q) > 1e-9 && X(b, c, q) > 1e-9 && X(c, a, q) > 1e-9; })) continue; o.push([a, b, c]); l.splice(i, 1); ok = true; break; } if (!ok) break; } if (l.length === 3) o.push(l.map(i => p[i])); return o;
}
const coulCrea = q => [q.pal[0], q.pal[1], '#10141b', '#f7efdc', q.pal[4]];
function reliefCrea(q, g, y0, R) {
  const K = coulCrea(q).map(h => rgb(h)), n = q.couches.length; q.couches.forEach((l, i) => { const y = y0 + .012 + (i / n) * .062, b = y - .03, h = y + .012, p = l.p.map(([x, z]) => [x * R, z * R]), cx = p.reduce((s, v) => s + v[0], 0) / p.length, cz = p.reduce((s, v) => s + v[1], 0) / p.length, t = p.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz) || 1, k = Math.max(0, 1 - .009 / d); return [cx + (x - cx) * k, cz + (z - cz) * k]; }), m = l.c === 4 ? 0 : l.c === 3 ? .15 : .45;
    for (let j = 0; j < p.length; j++) { const k = (j + 1) % p.length; g.quad([p[j][0], b, p[j][1]], [p[k][0], b, p[k][1]], [p[k][0], y, p[k][1]], [p[j][0], y, p[j][1]], K[l.c], m); g.quad([p[j][0], y, p[j][1]], [p[k][0], y, p[k][1]], [t[k][0], h, t[k][1]], [t[j][0], h, t[j][1]], K[l.c], m); } for (const [a, c, d] of triangule(t)) g.tri([a[0], h, a[1]], [c[0], h, c[1]], [d[0], h, d[1]], K[l.c], m); });
}
/* Esprit : la créature surgit au-dessus de la toupie au début de l'ulti. */
const ESPRIT = {};
function imageCrea(q) {
  const cle = q.a + q.pal; if (ESPRIT[cle]) return ESPRIT[cle]; const e = mk(360), c = e.getContext('2d'), K = coulCrea(q); c.translate(180, 180); c.scale(138, 138); c.lineJoin = 'round'; const tr = p => { c.beginPath(); for (const v of p) c.lineTo(v[0], v[1]); c.closePath(); };
  c.shadowColor = q.pal[4]; c.shadowBlur = 26; for (const l of q.couches) { tr(l.p); c.fillStyle = K[l.c]; c.fill(); } c.shadowBlur = 0; for (const l of q.couches) { tr(l.p); c.fillStyle = l.c === 4 ? '#ffffff' : l.c === 2 ? shade(q.pal[2], .05) : K[l.c]; c.fill(); c.lineWidth = .016; c.strokeStyle = l.c === 4 ? q.pal[4] : q.pal[4] + '99'; c.stroke(); } return ESPRIT[cle] = e;
}
function dessinEsprit(c, a, pj, k) {
  const q = a.t.crea, t = a.fx0 - a.fx; if (!q || t > 1.25) return; const im = imageCrea(q), u = clamp(t / .28, 0, 1), f = clamp((1.25 - t) / .45, 0, 1), [x, y] = pj(a.x, a.y, 30 + u * 60), R = (150 + 150 * (1 - (1 - u) ** 3) + t * 26) * k; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y - R * .4, 0, x, y - R * .4, R * 1.2); g.addColorStop(0, q.pal[4] + '88'); g.addColorStop(1, q.pal[4] + '00'); c.globalAlpha = f * u * .7; c.fillStyle = g; c.fillRect(x - R * 1.3, y - R * 1.7, R * 2.6, R * 2.6);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = .82 * f * u; c.drawImage(im, x - R, y - R * 1.4, R * 2, R * 2); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * f * u; const z = 1 + (t * 1.6 % 1) * .3; c.globalAlpha *= 1 - (t * 1.6 % 1); c.drawImage(im, x - R * z, y - R * .4 - R * z, R * 2 * z, R * 2 * z); c.restore();
}
nav(cur);
