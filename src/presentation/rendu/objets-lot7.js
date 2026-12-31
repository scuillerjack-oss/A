// Dessins des objets 81 à 90 (lot 7, 0.31.0), même style et mêmes outils que rendu/objets-lot6.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot7.js. Créations originales, aucune marque.
// Chaque silhouette est le contour de la PEINTURE : si on modifie un bord ici, la recalculer avec
// `python3 -I tools/silhouette-prestige.py mouton 8765 lot7`.
import { W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne, grainCuir, veinesBois, brosse, tissage, motif, reflet, couture } from "./peinture.js";
import { dansForme, finition, orH, orV, vol, cercle, ovale, rr, ligne, boule, bouleOr, filOr, perlage, bez, fleurette, feuilleT, poils } from "./objets-prestige.js";
import { posee, place, boudin, joue, refletV, jersey, oeilBrode } from "./objets-lot6.js";
import { hasard } from "../../domain/util.js";

// ------------------------------------------------------------------ Outils communs
const PI = Math.PI;
const mel = (a, b, t) => a + (b - a) * t;
// Découpe selon une réunion de formes qui se chevauchent (règle « nonzero »).
const dansReunion = (g, p, dessin) => { g.save(); g.clip(p); dessin(); g.restore(); };

// ------------------------------------------------------------------ Mouton en laine
const ECRU = ["#fffaf0", "#f3e6cd", "#c9b08a", "#8d714c"], TAUPE = ["#8a6f62", "#4f3a31"];
// Bouclette de laine : fil torsadé enroulé en escargot.
function bouclette(g, x, y, r, a0, sens) {
  ellipse(g, x + .8, y + 2, r + 1.2, r + 1.2, "rgba(96,66,34,.5)"); ellipse(g, x, y, r, r, "#ddc7a2");
  const p = []; for (let k = 0; k <= 46; k++) { const t = k / 46, a = a0 + sens * t * 13.4, q = (r - 2.2) * (1 - t * .92); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  trait(g, p.map(([u, v]) => [u + .5, v + .9]), "#b0936a", 5.4); trait(g, p, "#f8eedb", 4.7); trait(g, p.map(([u, v]) => [u - .4, v - .6]), "#fffdf7", 2.8);
  for (let k = 1; k < 44; k += 2) { const [u, v] = p[k], [m, n] = p[k + 1], a = Math.atan2(n - v, m - u) + .9; trait(g, [[u - Math.cos(a) * 1.9, v - Math.sin(a) * 1.9], [u + Math.cos(a) * 1.9, v + Math.sin(a) * 1.9]], "rgba(130,98,56,.38)", .8); }
}
// Pelote : écheveaux enroulés dans plusieurs sens.
function pelote(g, x, y, r, [clair, moyen, fonce, noir]) {
  posee(g, ovale(x, y, r), moyen, 8, 4); ellipse(g, x, y, r, r, fonce);
  dansForme(g, ovale(x, y, r), () => {
    for (const [a, c0, n] of [[.5, -.95, 15], [-.85, -.9, 9], [1.45, -.35, 7], [.1, .15, 7]]) place(g, x, y, a, () => {
      for (let k = 0; k < n; k++) { const v = c0 + k * .125, h = r * v, b = r * (.36 - Math.abs(v) * .12), l = r * Math.sqrt(Math.max(.02, 1 - v * v * .9)) * (n > 9 ? 1.05 : .86), d = `M${-l} ${h} Q0 ${h + b} ${l} ${h}`; courbe(g, d, noir, r * .135); courbe(g, d, moyen, r * .105); g.save(); g.translate(-.4, -.9); courbe(g, d, clair, r * .04, [r * .07, r * .045]); g.restore(); }
    });
    g.fillStyle = radial(g, x - r * .35, y - r * .4, r * .1, x, y, r * 1.05, ["rgba(255,255,255,.14)", "rgba(255,255,255,0)", "rgba(60,0,10,.5)"]); g.fillRect(x - r, y - r, r * 2, r * 2);
  });
}
function mouton(g) {
  // pattes : chaussettes rayées
  for (const [x, y, z] of [[174, 226, 1], [266, 226, 1], [136, 234, 0], [230, 236, 0]]) {
    const d = `M${x - 17} ${y - 22} H${x + 17} L${x + 16} ${y + 40} C${x + 18} ${y + 54} ${x - 20} ${y + 54} ${x - 17} ${y + 40} Z`; posee(g, d, TAUPE[0], 6, 2);
    dansForme(g, d, () => { g.fillStyle = TAUPE[1]; g.fillRect(x - 24, y - 24, 48, 82); g.save(); g.translate(x, 0); jersey(g, -20, 20, y - 20, 16, 5.6, 5, (i, j) => j > 12 ? ["#4a3731", "#2a1c18"] : j > 6 && j < 12 && j % 2 ? ["#fff0d4", "#b89c74"] : j > 5 ? ["#dd6652", "#8c2c24"] : TAUPE); g.restore(); if (z) { g.fillStyle = "rgba(40,20,16,.38)"; g.fillRect(x - 24, y - 24, 48, 82); } });
    vol(g, d, "rgba(0,0,0,0)", { flou: 9, creux: "rgba(30,12,6,.7)", clair: "rgba(255,236,216,.4)", contour: "rgba(40,22,14,.75)" });
  }
  // toison : bouclettes en quinconce, du bord vers le milieu
  const cx = 208, cy = 138, B = [];
  for (let k = 0; k < 19; k++) { const a = k / 19 * 2 * PI; B.push([cx + Math.cos(a) * 106, cy + Math.sin(a) * 88, 20.5]); }
  for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI + .2; B.push([cx + Math.cos(a) * 77, cy + Math.sin(a) * 62, 20]); }
  for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * PI; B.push([cx + Math.cos(a) * 47, cy + Math.sin(a) * 36, 19.5]); }
  for (let k = 0; k < 3; k++) { const a = k / 3 * 2 * PI + .5; B.push([cx + Math.cos(a) * 17, cy + Math.sin(a) * 12, 19]); }
  const toison = new Path2D(); toison.addPath(ovale(cx, cy, 108, 90)); for (const [x, y, r] of B) { toison.moveTo(x + r, y); toison.arc(x, y, r + .8, 0, 2 * PI); }
  g.save(); g.shadowColor = "rgba(50,24,4,.55)"; g.shadowBlur = 9; g.shadowOffsetY = 4; g.fillStyle = ECRU[3]; g.fill(toison); g.restore();
  B.forEach(([x, y, r], k) => bouclette(g, x, y, r, k * 2.1, k % 2 ? 1 : -1));
  dansReunion(g, toison, () => { g.fillStyle = radial(g, cx - 40, cy - 46, 10, cx, cy, 142, [[0, "rgba(255,255,250,.3)"], [.42, "rgba(255,240,210,0)"], [1, "rgba(110,70,30,.5)"]]); g.fillRect(0, 0, W, H); });
  // petite queue
  bouclette(g, 324, 118, 15, 1, 1);
  // tête tricotée
  const tete = "M66 112 C66 76 94 62 114 62 C136 62 162 78 160 114 C158 150 144 186 112 186 C80 186 66 148 66 112 Z";
  for (const s of [-1, 1]) place(g, 113 + s * 43, 104, s * .42, () => { const o = `M0 -10 C${s * 18} -22 ${s * 48} -14 ${s * 52} 4 C${s * 50} 20 ${s * 20} 22 0 12 Z`; posee(g, o, TAUPE[0], 7, 3); dansForme(g, o, () => { g.fillStyle = TAUPE[1]; g.fillRect(-60, -30, 120, 60); jersey(g, -56, 56, -24, 10, 5.4, 5, () => TAUPE); }); vol(g, o, "rgba(0,0,0,0)", { flou: 8, creux: "rgba(30,12,6,.65)", clair: "rgba(255,236,216,.45)", contour: "rgba(40,22,14,.75)" }); remplir(g, `M${s * 10} -4 C${s * 22} -11 ${s * 40} -7 ${s * 44} 4 C${s * 38} 12 ${s * 22} 12 ${s * 10} 6 Z`, "rgba(240,160,150,.72)"); });
  posee(g, tete, TAUPE[0], 11, 4, "rgba(40,16,4,.65)");
  dansForme(g, tete, () => { g.fillStyle = TAUPE[1]; g.fillRect(50, 50, 130, 150); g.save(); g.translate(113, 0); jersey(g, -52, 52, 62, 27, 5.4, 4.9, () => TAUPE); g.restore(); g.fillStyle = radial(g, 96, 100, 6, 113, 122, 74, ["rgba(255,230,210,.34)", "rgba(255,230,210,0)", "rgba(24,8,4,.5)"]); g.fillRect(50, 50, 130, 150); });
  vol(g, tete, "rgba(0,0,0,0)", { flou: 13, creux: "rgba(30,12,6,.6)", clair: "rgba(255,236,216,.5)", contour: "rgba(40,22,14,.75)" });
  // museau clair, nez brodé, sourire
  const museau = ovale(113, 160, 30, 21); dansForme(g, tete, () => { vol(g, museau, "#d9bfa8", { flou: 7, creux: "rgba(90,50,30,.5)", contour: "rgba(60,34,22,.4)" }); dansForme(g, museau, () => { g.save(); g.translate(113, 0); jersey(g, -32, 32, 140, 10, 5.4, 4.9, () => ["#ead4bf", "#b0917a"]); g.restore(); }); });
  remplir(g, "M103 149 Q113 144 123 149 Q121 159 113 161 Q105 159 103 149 Z", "#c65a5e"); courbe(g, "M106 149.500 Q113 147 120 149.500", "rgba(255,220,214,.8)", 1.6); courbe(g, "M113 161 V167 M101 166 Q107 173.500 113 167 Q119 173.500 125 166", "#6a3a30", 2.4);
  for (const s of [-1, 1]) { const x = 113 + s * 23; ellipse(g, x, 119, 14.5, 15.5, "#fff8ec"); oeilBrode(g, x - s * 1.500, 120, 11, ["#e8a85a", "#8a4a1c", "#3a1a0a"]); courbe(g, `M${x - 11} ${101 - s * 2} Q${x} 95 ${x + 11} ${101 + s * 2}`, "rgba(40,22,16,.65)", 2.800); joue(g, 113 + s * 34, 141, 13, 9, "255,120,116"); }
  // toupet de bouclettes et pâquerette
  [[88, 66, 15], [138, 66, 15], [113, 55, 18], [100, 78, 12], [126, 78, 12]].forEach(([x, y, r], k) => bouclette(g, x, y, r, k * 1.7, k % 2 ? 1 : -1));
  ellipse(g, 143, 62, 14, 14, "rgba(60,30,10,.3)"); for (let k = 0; k < 11; k++) { const a = k * 2 * PI / 11; ellipse(g, 143 + Math.cos(a) * 9, 60 + Math.sin(a) * 9, 6, 3.300, k % 2 ? "#ffffff" : "#f1eaf2", a); trait(g, [[143 + Math.cos(a) * 6, 60 + Math.sin(a) * 6], [143 + Math.cos(a) * 12, 60 + Math.sin(a) * 12]], "rgba(140,120,160,.35)", .7); } boule(g, 143, 60, 5.200, ["#fff0a0", "#f6c233", "#c67e10"]);
  // pelote et son brin
  const brin = "M296 262 C270 292 206 284 192 280 C180 276 172 284 180 287"; courbe(g, brin, "rgba(60,8,8,.65)", 6.600); courbe(g, brin, "#dd6652", 5); courbe(g, brin, "#ffb09c", 1.600, [2.500, 2.500]);
  pelote(g, 330, 238, 46, ["#ff9c86", "#dc5440", "#a83426", "#6a1812"]);
}

// ------------------------------------------------------------------ Cactus en pot
const JADE = ["#c8f4c4", "#5fbf7c", "#2a8a58", "#0e4a34"];
// Tige côtelée émaillée : ovale allongé, côtes en fuseau et étoiles d'épines en relief.
function cote(g, l, h, n, { bas = 0, graine = 1 } = {}) {
  const d = `M${-l * .8} ${bas} C${-l * 1.08} ${-h * .35} ${-l * 1.1} ${-h} 0 ${-h} C${l * 1.1} ${-h} ${l * 1.08} ${-h * .35} ${l * .8} ${bas} Z`;
  posee(g, d, JADE[1], 9, 4, "rgba(6,30,16,.6)"); vol(g, d, radial(g, -l * .4, -h * .72, 3, 0, -h * .45, h * .8, JADE), { flou: 14, creux: "rgba(2,40,26,.7)", clair: "rgba(226,255,226,.75)", contour: "rgba(8,48,32,.8)" });
  const X = (u, v) => Math.sin(u * PI / 2) * l * .84 * Math.sin(PI * (.07 + .62 * (1 - v))) ** .55, Y = v => mel(bas, -h, v * .985);
  dansForme(g, d, () => {
    for (let k = 0; k < n; k++) { const u = (k + .5) / n * 2 - 1, L = du => ligne(Array.from({ length: 23 }, (_, i) => [X(u + du, i / 22), Y(i / 22)])); if (k) { const s = 1 / n; courbe(g, L(-s), "rgba(4,58,38,.62)", 3.400); g.save(); g.translate(2.200, 0); courbe(g, L(-s), "rgba(214,255,208,.42)", 1.800); g.restore(); } }
    for (let k = 0; k < n; k++) { const u = (k + .5) / n * 2 - 1, m = Math.round(h / 19); for (let i = 0; i < m; i++) { const v = (i + .6 + (k % 2) * .5) / (m + .6), x = X(u, v), y = Y(v), sx = Math.max(.45, Math.cos(u * 1.2)); if (v > .95) continue; place(g, x, y, 0, () => { for (let q = 0; q < 6; q++) { const a = q * PI / 3 + .3; trait(g, [[.5, 1], [Math.cos(a) * 4.600 + .5, Math.sin(a) * 4.600 + 1]], "rgba(4,50,34,.55)", 2.100); } for (let q = 0; q < 6; q++) { const a = q * PI / 3 + .3; trait(g, [[0, 0], [Math.cos(a) * 4.600, Math.sin(a) * 4.600]], "#fff6d8", 1.700); } ellipse(g, 0, 0, 1.900, 1.900, "#f4c352"); }, sx, 1); } }
  });
}
// Fleur de cactus en porcelaine : trois couronnes de pétales.
function fleurCactus(g, x, y, r, [clair, moyen, fonce], rot = 0) {
  ellipse(g, x + .5, y + 2, r * .98, r * .9, "rgba(40,6,24,.45)");
  for (const [n, q, l, e, a0] of [[11, .62, .42, .2, 0], [9, .42, .38, .19, .3], [6, .22, .28, .15, .1]]) for (let k = 0; k < n; k++) { const a = rot + a0 + k * 2 * PI / n; place(g, x + Math.cos(a) * r * q, y + Math.sin(a) * r * q * .9, a, () => { ellipse(g, 0, 0, r * l + .9, r * e + .9, fonce); ellipse(g, 0, 0, r * l, r * e, lineaire(g, -r * l, 0, r * l, 0, [fonce, moyen, clair])); trait(g, [[-r * l * .5, 0], [r * l * .7, 0]], "rgba(255,255,255,.4)", r * .04); }); }
  for (let k = 0; k < 9; k++) { const a = k * 2.4; ellipse(g, x + Math.cos(a) * r * .13, y + Math.sin(a) * r * .11, r * .06, r * .06, k % 2 ? "#ffe27a" : "#f2a82a"); }
}
// Bras coudé : même émail et mêmes côtes, le long d'une courbe.
function brasCactus(g, d, e) {
  const p = bez(d, 44), N = p.map((_, i) => { const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]], q = Math.atan2(b[1] - a[1], b[0] - a[0]); return [-Math.sin(q), Math.cos(q)]; });
  g.save(); g.shadowColor = "rgba(6,30,16,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 4; trait(g, p, "#0b3a28", e + 2.4); g.restore();
  const T = ["#176041", "#22794f", "#33935f", "#48aa6e", "#62be7f", "#86d497", "#aee6b2"]; T.forEach((c, k) => { const u = k / 7; trait(g, p.map(([x, y]) => [x - e * .17 * u, y - e * .15 * u]), c, e * (1 - u * .94)); });
  const dec = u => p.map(([x, y], i) => [x + N[i][0] * e * .5 * u, y + N[i][1] * e * .5 * u]);
  for (const u of [-.52, 0, .52]) { trait(g, dec(u), "rgba(4,58,38,.6)", 3); trait(g, dec(u).map(([x, y]) => [x + 1.7, y + .8]), "rgba(214,255,208,.42)", 1.600); }
  [-.76, -.26, .26, .76].forEach((u, j) => { const q = dec(u); for (let i = 5 + (j % 2) * 4; i < q.length - 1; i += 8) { const [x, y] = q[i]; for (const [dx, dy, c, w] of [[.5, 1, "rgba(4,50,34,.55)", 2.100], [0, 0, "#fff6d8", 1.600]]) for (let k = 0; k < 6; k++) { const a = k * PI / 3 + .3, l = Math.abs(u) > .5 ? 3.200 : 4.200; trait(g, [[x + dx, y + dy], [x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l]], c, w); } ellipse(g, x, y, 1.700, 1.700, "#f4c352"); } });
}
function cactus(g) {
  brasCactus(g, "M170 166 C122 168 104 150 105 92", 42); brasCactus(g, "M230 144 C280 146 298 124 297 62", 43);
  place(g, 200, 206, 0, () => cote(g, 55, 176, 7));
  place(g, 266, 206, .1, () => cote(g, 34, 56, 6));
  fleurCactus(g, 200, 34, 24, ["#ffd2de", "#f0628e", "#a81c50"]); fleurCactus(g, 105, 72, 18, ["#fff0b0", "#f8b53c", "#b8640e"], .4); fleurCactus(g, 297, 41, 20, ["#ffe0d0", "#f47a54", "#b0321c"], .2); fleurCactus(g, 270, 154, 15, ["#ffd2de", "#f0628e", "#a81c50"], .5);
  // gravier de céramique
  const r = hasard(3); dansForme(g, "M112 176 H288 V214 H112 Z", () => { ellipse(g, 200, 205, 84, 13, "#6a4a32"); for (let k = 0; k < 90; k++) { const a = r() * 6.28, q = Math.sqrt(r()), x = 200 + Math.cos(a) * q * 82, y = 205 + Math.sin(a) * q * 10; ellipse(g, x, y + 1, 5, 3.800, "rgba(50,26,10,.6)"); ellipse(g, x, y, 4.500, 3.300, ["#f3ead8", "#d8c3a0", "#b98f68", "#fffaf0"][k % 4]); } });
  // pot en faïence peint à la main
  const pot = "M118 218 H282 C280 246 270 268 258 282 Q200 292 142 282 C130 268 120 246 118 218 Z"; posee(g, pot, "#fff4dc", 9, 3); vol(g, pot, lineaire(g, 116, 0, 284, 0, ["#d8bd90", "#fffdf4", "#fbf0d8", "#b8966a"]), { flou: 14, creux: "rgba(100,56,16,.55)" });
  dansForme(g, pot, () => {
    for (let k = -3; k <= 3; k++) { const x = 200 + Math.sin(k * .42) * 84, sx = Math.cos(k * .42); place(g, x, 251, 0, () => { // soleils et losanges
      if (k % 2 === 0) { for (let q = 0; q < 12; q++) { const a = q * PI / 6; remplir(g, `M${Math.cos(a - .2) * 11} ${Math.sin(a - .2) * 11} L${Math.cos(a) * 18} ${Math.sin(a) * 18} L${Math.cos(a + .2) * 11} ${Math.sin(a + .2) * 11} Z`, q % 2 ? "#e0872c" : "#c94a30"); } ellipse(g, 0, 0, 11, 11, "#2858a8"); ellipse(g, 0, 0, 8.500, 8.500, "#fff6de"); fleurette(g, 0, 0, 7, "#f0a832", "#c94a30", 6); }
      else { remplir(g, "M0 -19 L11 0 L0 19 L-11 0 Z", "#1f9488"); remplir(g, "M0 -12 L7 0 L0 12 L-7 0 Z", "#fff6de"); remplir(g, "M0 -7 L4 0 L0 7 L-4 0 Z", "#c94a30"); for (const s of [-1, 1]) for (const y of [-14, 14]) ellipse(g, s * 11, y, 2.200, 2.200, "#2858a8"); }
    }, sx, 1); }
    courbe(g, "M116 228 Q200 238 284 228", "#2858a8", 3.400); courbe(g, "M124 272 Q200 284 276 272", "#2858a8", 6); courbe(g, "M124 272 Q200 284 276 272", "#fff6de", 2.600, [.1, 6]);
  });
  const bord = "M106 200 Q200 224 294 200 L292 222 Q200 244 108 222 Z"; posee(g, bord, "#c94a30", 7, 3); vol(g, bord, lineaire(g, 106, 0, 294, 0, ["#9c3420", "#ea7650", "#d65a38", "#7c2414"]), { flou: 8, creux: "rgba(80,14,4,.6)", contour: "rgba(80,24,8,.8)" });
  dansForme(g, bord, () => { for (let k = -8; k <= 8; k++) { const u = k * .19, x = 200 + Math.sin(u) * 95, y = 212 + 9 * Math.cos(u) - .5, s = Math.cos(u); remplir(g, `M${x - 7 * s} ${y + 6.500} L${x} ${y - 7} L${x + 7 * s} ${y + 6.500} Z`, "#fff2d0"); ellipse(g, x, y + 2.500, 2 * s, 2, "#2858a8"); } });
}
const refletsCactus = g => { refletV(g, 172, 92, 9, 34, .75, .05); refletV(g, 90, 104, 5, 18, .7); refletV(g, 280, 76, 5, 18, .7); refletV(g, 246, 186, 4, 10, .6, .2); reflet(g, 152, 216, 26, 4, .7, .12); refletV(g, 144, 252, 6, 18, .6, -.2); };

// ------------------------------------------------------------------ Toupie musicale
function toupie(g) {
  g.save(); g.translate(200, 160); g.rotate(.09); g.translate(-200, -160);
  const K = .23, AX = [[168, 164], [164, 156], [122, 124], [74, 104], [36, 94]], BX = [[168, 176], [152, 196], [108, 222], [62, 244], [26, 259], [13, 267]];
  const P = (R, y, a) => [200 - R * Math.cos(a), y + R * K * Math.sin(a)];
  const bande = ([R0, y0], [R1, y1], m = .3) => { const p = []; for (let k = 0; k <= 60; k++) p.push(P(R0, y0, -m + k / 60 * (PI + 2 * m))); for (let k = 60; k >= 0; k--) p.push(P(R1, y1, -m + k / 60 * (PI + 2 * m))); return ligne(p) + " Z"; };
  const M = ([R0, y0], [R1, y1]) => (a, v) => P(mel(R0, R1, v), mel(y0, y1, v), a);
  const poly = (f, pts, c) => remplir(g, ligne(pts.map(p => f(...p))) + " Z", c);
  const arc = ([R, y], c, e, t = null) => courbe(g, ligne(Array.from({ length: 61 }, (_, k) => P(R, y, k / 60 * PI))), c, e, t);
  // pointe et dessous, du bas vers le haut
  vol(g, "M190 262 H210 L206 280 Q200 290 194 280 Z", orH(g, 190, 210), { flou: 4 });
  const tons = ["#24406e", "#fff0cc", "#1f8f8a", "#c8362e", "#f2b83a"], etoile = q => ligne(Array.from({ length: 10 }, (_, k) => { const a = k * PI / 5 - PI / 2, l = k % 2 ? q * .45 : q; return [Math.cos(a) * l, Math.sin(a) * l]; })) + " Z";
  for (let i = BX.length - 2; i >= 0; i--) {
    const b = bande(BX[i], BX[i + 1], .1); remplir(g, b, tons[i]); g.save(); g.clip(new Path2D(b)); const f = M(BX[i], BX[i + 1]);
    const semer = (n, v, dessin) => { for (let k = 0; k < n; k++) { const a = (k + .5) / n * PI, [x, y] = f(a, v); place(g, x, y, 0, () => dessin(k), Math.max(.25, Math.sin(a)), 1); } };
    if (i === 0) semer(17, .52, k => remplir(g, etoile(k % 2 ? 4.500 : 7), k % 2 ? "#fff0cc" : "#f6c445"));
    if (i === 1) for (let k = 0; k < 22; k++) { const a = k / 22 * PI, b = (k + 1) / 22 * PI; poly(f, [[a, 0], [b, 0], [(a + b) / 2, .94]], "#d8443a"); }
    if (i === 2) semer(13, .5, () => fleurette(g, 0, 0, 5.600, "#fff0cc", "#f2b83a"));
    g.restore(); arc(BX[i + 1], "rgba(60,20,4,.55)", 3.400); arc(BX[i + 1], "#ffe08a", 1.900);
  }
  // dessus : le village qui tourne
  const jante = bande(BX[0], AX[0], .5); remplir(g, jante, "#c98a26"); remplir(g, bande(AX[0], AX[1], .5), "#f2b83a");
  remplir(g, bande(AX[1], AX[2], .04), lineaire(g, 0, 120, 0, 200, ["#3a7fc0", "#7cc0e0", "#d6eef0"]));
  { const f = M(AX[1], AX[2]);
    const pre = []; for (let k = 0; k <= 60; k++) pre.push([k / 60 * PI, .2 + .07 * Math.sin(k * .62)]); poly(f, [[0, 0], ...pre, [PI, 0]], "#5fa04a"); poly(f, [[0, 0], ...pre.map(([a, v]) => [a, v * .5]), [PI, 0]], "#8cc460");
    const murs = ["#fff2d8", "#f7c97a", "#f4a48a", "#fff2d8", "#a8d8c8"], toits = ["#c8362e", "#1f6f8a", "#7a3a1e", "#d8762a", "#c8362e"];
    for (let k = 0; k < 11; k++) { const a = (k + .5) / 11 * PI, e = .072, h = k % 10 ? .5 + (k * 7 % 3) * .05 : 0, q = k % 5;
      const X = (u, v) => [a + u * e, .14 + v * h];
      poly(f, [X(-1.1, -.04), X(1.1, -.04), X(1.1, .66), X(-1.1, .66)], "rgba(40,20,10,.55)"); poly(f, [X(-1, 0), X(1, 0), X(1, .66), X(-1, .66)], murs[q]); poly(f, [X(.3, 0), X(1, 0), X(1, .66), X(.3, .66)], "rgba(90,40,10,.16)");
      poly(f, [X(-1.5, .6), X(1.5, .6), X(.5, 1.3), X(-.5, 1.3)], "rgba(40,16,8,.6)"); poly(f, [X(-1.35, .64), X(1.35, .64), X(.45, 1.24), X(-.45, 1.24)], toits[q]); poly(f, [X(-1.2, .72), X(-.3, .72), X(-.2, 1.18), X(-.45, 1.18)], "rgba(255,255,255,.25)");
      poly(f, [X(-.3, 0), X(.3, 0), X(.3, .36), X(-.3, .36)], "#7a3a1e"); for (const u of [-.68, .68]) poly(f, [X(u - .2, .3), X(u + .2, .3), X(u + .2, .52), X(u - .2, .52)], "#3a5f86");
      if (k < 10) { const b = (k + 1) / 11 * PI, s = Math.sin(b), [x, y] = f(b, .2), [, y2] = f(b, .62); trait(g, [[x, y], [x, y - 7]], "#6a3a1a", 3); ellipse(g, x, (y + y2) / 2 - 3, Math.max(2.500, 7.500 * s), 10, "#2f6a3a"); ellipse(g, x - 1.200 * s, (y + y2) / 2 - 5, Math.max(1.500, 5 * s), 6.500, "#58a052"); if (k % 2) for (const [u, v] of [[-3, -2], [3, 1], [0, -8]]) ellipse(g, x + u * s, (y + y2) / 2 + v - 2, 1.300, 1.300, "#f05a4a"); }
    }
    for (let k = 0; k < 7; k++) { const [x, y] = f((k + .8) / 7.6 * PI, .9), s = Math.sin((k + .8) / 7.6 * PI); for (const [u, v, r] of [[-7, 1, 3.500], [0, -1, 5], [7, 1, 3.500]]) ellipse(g, x + u * s, y + v, r * s + 1, r * .72, "rgba(255,255,255,.92)"); }
  }
  remplir(g, bande(AX[2], AX[3], .04), "#c8362e");
  { const f = M(AX[2], AX[3]); for (let k = 0; k < 13; k++) { const a = k / 13 * PI, c = PI / 13, p = []; for (let i = 0; i <= 12; i++) p.push([a + c * i / 12, .92 * Math.sin(i / 12 * PI) ** .6]); poly(f, p, "#fff0cc"); poly(f, p.map(([x, v]) => [a + c / 2 + (x - a - c / 2) * .62, v * .7]), k % 2 ? "#1f8f8a" : "#f2b83a"); } }
  remplir(g, bande(AX[3], AX[4], .04), "#1f8f8a"); { const f = M(AX[3], AX[4]); for (let k = 0; k < 10; k++) { const [x, y] = f((k + .5) / 10 * PI, .5), s = Math.sin((k + .5) / 10 * PI); ellipse(g, x, y, 3.200 * s + .6, 2.600, "#ffe9a6"); } }
  for (const a of AX.slice(1)) { arc(a, "rgba(60,20,4,.55)", 4.200); arc(a, "#e0a638", 2.800); arc([a[0], a[1] - .7], "#fff3bc", 1); }
  { const j = []; for (let k = 0; k < 24; k++) { const a = (k + .5) / 24 * PI, [x, y] = P(168.500, 170, a); j.push([x, y, Math.sin(a)]); } for (const [x, y, s] of j) { ellipse(g, x, y + .6, 3.800 * s + .8, 3.300, "rgba(60,20,4,.6)"); ellipse(g, x, y, 3.200 * s + .6, 2.700, "#fff3cc"); } }
  // modelé d'ensemble : bois laqué
  const tout = new Path2D(); for (const d of [bande(AX[0], AX[1], .5), bande(BX[0], AX[0], .5), ...BX.slice(1).map((b, i) => bande(BX[i], b, .1)), ...AX.slice(2).map((b, i) => bande(AX[i + 1], b, .04))]) tout.addPath(new Path2D(d));
  dansReunion(g, tout, () => {
    motif(g, veinesBois("#caa070"), { alpha: .3, mode: "multiply" });
    g.fillStyle = lineaire(g, 32, 0, 368, 0, [[0, "rgba(40,12,0,.62)"], [.13, "rgba(40,12,0,.12)"], [.27, "rgba(255,255,255,.3)"], [.36, "rgba(255,255,255,.06)"], [.6, "rgba(40,12,0,0)"], [.86, "rgba(40,12,0,.3)"], [1, "rgba(30,8,0,.68)"]]); g.fillRect(0, 60, W, 230);
    g.fillStyle = lineaire(g, 0, 206, 0, 276, ["rgba(40,12,0,0)", "rgba(40,12,0,.42)"]); g.fillRect(0, 206, W, 80);
  });
  // tige torsadée et poignée tournée
  vol(g, "M158 96 C160 82 178 80 184 72 H216 C222 80 240 82 242 96 Q200 114 158 96 Z", lineaire(g, 158, 0, 242, 0, ["#7e4a1e", "#e8b070", "#c98644", "#5e3010"]), { flou: 8 }); courbe(g, "M163 93 Q200 108 237 93", "#c8362e", 3); 
  vol(g, rr(191, 38, 18, 40, 5), orH(g, 191, 209), { flou: 4 }); dansForme(g, rr(191, 38, 18, 40, 5), () => { for (let k = 0; k < 7; k++) { const y = 38 + k * 7; courbe(g, `M189 ${y + 7} L211 ${y - 1}`, "rgba(80,34,0,.65)", 2.400); courbe(g, `M189 ${y + 8.600} L211 ${y + .6}`, "rgba(255,250,214,.7)", 1); } });
  const poignee = "M142 28 C142 16 160 16 172 20 Q200 26 228 20 C240 16 258 16 258 28 C258 42 240 42 228 38 Q200 34 172 38 C160 42 142 42 142 28 Z"; posee(g, poignee, "#c8362e", 6, 3); vol(g, poignee, lineaire(g, 0, 16, 0, 42, ["#ff8a72", "#d8443a", "#8a1a18"]), { flou: 7, creux: "rgba(70,0,0,.6)" });
  dansForme(g, poignee, () => { for (const s of [-1, 1]) { courbe(g, `M${200 + s * 26} 14 V46`, "#fff0cc", 4); courbe(g, `M${200 + s * 34} 14 V46`, "#f2b83a", 2.600); } });
  vol(g, rr(189, 17, 22, 23, 7), orH(g, 189, 211), { flou: 5 });
  g.restore();
}
const refletsToupie = g => { reflet(g, 112, 140, 40, 8, .55, -.35); reflet(g, 118, 212, 30, 6, .4, .5); reflet(g, 164, 23, 12, 3, .8, .05); };

// ------------------------------------------------------------------ Bouée flamant rose
const ROSE = ["#ffd9e2", "#ff8fac", "#ee5a86", "#a8245a"];
const oR = { flou: 14, creux: "rgba(130,10,60,.6)", clair: "rgba(255,240,246,.9)", contour: "rgba(120,16,60,.75)" };
// Plume gonflée : lobe brillant avec sa soudure.
function plume(g, x, y, l, e, a, tons) {
  place(g, x, y, a, () => { const d = `M0 0 C${-l * .04} ${-e * .5} ${l * .26} ${-e * .66} ${l * .6} ${-e * .62} C${l * .9} ${-e * .56} ${l} ${-e * .3} ${l} 0 C${l} ${e * .3} ${l * .9} ${e * .56} ${l * .6} ${e * .62} C${l * .26} ${e * .66} ${-l * .04} ${e * .5} 0 0 Z`; posee(g, d, tons[2], 7, 3, "rgba(110,6,50,.55)"); vol(g, d, radial(g, l * .62, -e * .28, 2, l * .5, 0, l * .72, tons), { ...oR, flou: 9 }); courbe(g, `M${l * .12} ${-e * .28} C${l * .3} ${-e * .5} ${l * .88} ${-e * .6} ${l * .89} 0 C${l * .88} ${e * .6} ${l * .3} ${e * .5} ${l * .12} ${e * .28}`, "rgba(150,20,80,.4)", 1.3, [3, 2.4]); reflet(g, l * .6, -e * .28, l * .24, e * .1, .95, -.06); });
}
// Boudin gonflé de largeur variable : [x, y, demi-largeur] lissés.
function fuseau(p) { const G = [], D = []; p.forEach(([x, y, r], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]); G.push([x - Math.sin(t) * r, y + Math.cos(t) * r]); D.unshift([x + Math.sin(t) * r, y - Math.cos(t) * r]); }); return ligne([...G, ...D]) + " Z"; }
function flamant(g) {
  const cx = 222, cy = 204;
  // panache de la queue, derrière l'anneau
  for (const [x, y, l, e, a, t] of [[326, 176, 66, 34, -1.62, 1], [336, 184, 62, 34, -.62, 1], [330, 178, 74, 38, -1.1, 0]]) plume(g, x, y, l, e, a, t ? ["#ffb3c6", "#f2648e", "#d03c70", "#8c184c"] : ROSE);
  // anneau gonflé, percé au milieu
  const anneau = new Path2D(); anneau.ellipse(cx, cy, 164, 80, 0, 0, 2 * PI); anneau.closePath(); anneau.moveTo(cx + 74, cy - 14); anneau.ellipse(cx, cy - 14, 74, 25, 0, 0, 2 * PI, true); anneau.closePath();
  posee(g, anneau, ROSE[1], 10, 5, "rgba(80,10,40,.55)");
  g.save(); g.clip(anneau, "evenodd"); g.fillStyle = lineaire(g, 0, cy - 82, 0, cy + 82, [[0, "#f27a9e"], [.3, "#ff9db6"], [.62, "#f4688f"], [1, "#a8245a"]]); g.fillRect(0, 100, W, 200);
  for (let k = 0; k < 20; k++) { const u = k / 19; g.save(); g.translate(-3 * u, -4 * u); courbe(g, ovale(cx, cy - 4, 121, 53), `rgba(255,${mel(140, 226, u) | 0},${mel(168, 236, u) | 0},.1)`, mel(56, 4, u)); g.restore(); }
  // rayures pastel soudées en travers
  for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * PI + .1, c = Math.cos(a), s = Math.sin(a), x0 = cx + c * 74, y0 = cy - 14 + s * 25, x1 = cx + c * 166, y1 = cy + s * 82; for (const [d, col, e] of [[0, "rgba(150,20,80,.3)", 1.6], [1.8, "rgba(255,240,246,.45)", 1.2]]) { const m = .24; trait(g, [[x0 + d, y0], [mel(x0, x1, m) + d, mel(y0, y1, m)]], col, e); trait(g, [[mel(x0, x1, .82) + d, mel(y0, y1, .82)], [x1 + d, y1]], col, e); } }
  courbe(g, ovale(cx, cy - 1, 146, 67), "rgba(150,20,80,.5)", 1.8, [5, 3]); courbe(g, ovale(cx, cy - 10, 88, 34), "rgba(150,20,80,.5)", 1.6, [5, 3]);
  g.restore();
  ombreInterne(g, anneau, "rgba(130,10,60,.6)", 14, -2, -5); ombreInterne(g, anneau, "rgba(255,240,246,.9)", 4, 2, 3); courbe(g, anneau, "rgba(120,16,60,.75)", 1.3);
  // aile gonflée sur le flanc : trois lobes en éventail
  for (const [x, y, l, e, a, t] of [[184, 212, 140, 44, .3, 2], [180, 206, 158, 46, .12, 1], [174, 202, 160, 50, -.07, 0]]) plume(g, x, y, l, e, a, [["#fff8fa", "#ffd0dc", "#f79ab4", "#c8507e"], ["#ffd6e0", "#ff94b0", "#ea5e8a", "#a8245a"], ["#ffa6bc", "#ee5684", "#c8326a", "#7c1444"]][t]);
  // valve
  vol(g, ovale(170, 260, 12, 8), radial(g, 167, 256, 1, 170, 260, 13, ["#ffffff", "#f4eef2", "#b8a4b4"]), { flou: 4, contour: "rgba(90,40,70,.7)" }); vol(g, rr(164, 246, 12, 13, 4), lineaire(g, 164, 0, 176, 0, ["#ffffff", "#f7f0f4", "#b09ab0"]), { flou: 4, contour: "rgba(90,40,70,.7)" });
  // cou en S et tête
  const axe = bez("M108 218 C92 160 180 132 146 70 C136 42 112 36 98 50", 26), cou = axe.map(([x, y], i) => { const t = i / (axe.length - 1); return [x, y, mel(33, 17.5, Math.min(1, t * 1.5)) + (t > .8 ? (t - .8) * 34 : 0)]; }), dCou = fuseau([[113.600, 241, 5], [113.200, 239.500, 14], [112.200, 236, 22], [110.800, 230, 28.500], [109.400, 224, 31.800], ...cou]);
  posee(g, dCou, ROSE[1], 9, 4, "rgba(80,10,40,.6)"); vol(g, dCou, lineaire(g, 84, 0, 166, 0, ["#ffb0c4", "#ff93af", "#f06a92", "#c23a70"]), oR);
  dansForme(g, dCou, () => { for (let k = 0; k < 14; k++) { const u = k / 13; trait(g, cou.map(([x, y, r]) => [x - r * .38 * u, y - r * .1 * u]), "rgba(255,212,224,.09)", mel(30, 4, u)); } });
  // plis de gonflage au pied du cou
  for (const [x, y, a] of [[90, 214, .3], [102, 222, .12], [116, 224, -.05], [129, 219, -.25]]) place(g, x, y, a, () => { courbe(g, "M0 -12 Q2 -4 0 4", "rgba(140,16,70,.45)", 2.4); courbe(g, "M2.500 -12 Q4.500 -4 2.500 4", "rgba(255,240,246,.55)", 1.4); });
  // bec crochu
  const bec = "M76 44 C56 44 42 60 38 82 C36 96 42 108 50 110 C54 98 62 88 78 82 C90 78 94 62 90 50 Z"; posee(g, bec, "#fff0dc", 6, 3, "rgba(80,10,40,.5)"); vol(g, bec, radial(g, 64, 56, 2, 68, 72, 40, ["#ffffff", "#fff0dc", "#e8bfa8"]), { flou: 7, creux: "rgba(120,50,40,.5)", contour: "rgba(80,20,30,.75)" });
  dansForme(g, bec, () => { remplir(g, "M30 76 C42 82 54 84 66 90 L56 116 H30 Z", "#2c2230"); courbe(g, "M31 77 C42 82 54 84 66 90", "rgba(255,150,160,.8)", 2); courbe(g, "M84 66 C70 68 56 78 47 100", "rgba(120,40,50,.55)", 1.8); reflet(g, 45, 90, 3, 8, .8, .2); });
  // houppette
  for (const [a, l] of [[-.5, 20], [.35, 19], [-.1, 24]]) place(g, 112, 24, a, () => vol(g, `M-6 6 C-10 ${-l * .4} -2 ${-l} 5 ${-l * .5} C8 ${-l * .2} 8 2 6 6 Z`, "#ff86a6", { ...oR, flou: 5 }));
  const tete = "M66 48 C66 26 86 14 108 16 C132 18 146 38 140 58 C134 76 112 84 94 78 C76 72 66 62 66 48 Z"; posee(g, tete, ROSE[1], 7, 3, "rgba(80,10,40,.5)"); vol(g, tete, radial(g, 94, 32, 3, 104, 48, 44, ROSE), oR);
  joue(g, 118, 62, 11, 8, "255,70,120"); ellipse(g, 97, 45, 11.5, 12.5, "#ffffff"); oeilBrode(g, 95.5, 46, 8.6, ["#7ad0e0", "#2a7f9c", "#123a52"]); courbe(g, "M85 41 Q88 32 97 31.500 Q106 32 109 41", "#5c1238", 2.800); for (const [a, b, c, d] of [[104, 34, 109, 27.500], [108, 38, 115, 33]]) trait(g, [[a, b], [c, d]], "#5c1238", 2.4);
}
const refletsFlamant = g => { refletV(g, 112, 156, 7, 24, .85, -.75); refletV(g, 136, 90, 5, 20, .8, .1); reflet(g, 92, 28, 12, 5, .85, -.4); reflet(g, 260, 262, 60, 6, .55, -.06); reflet(g, 262, 144, 46, 5, .85, .05); };

// ------------------------------------------------------------------ Koala en peluche
const GRIS = ["#eef0f5", "#b6bdca", "#828b9d", "#434a5b"], TG = ["#f2f4f8", "#c6ccd8", "#8a93a5", "#667084"];
// Feuille d'eucalyptus en feutrine : faucille surpiquée.
function feuilleE(g, x, y, l, a, [clair, moyen, fonce]) { place(g, x, y, a, () => { const e = l * .23, d = `M0 -3 C${l * .28} ${-e * 1.3} ${l * .72} ${-e * .9} ${l} ${e * .6} C${l * .66} ${e * .95} ${l * .26} ${e * .9} 0 3 Z`; posee(g, d, moyen, 6, 3); vol(g, d, lineaire(g, 0, -e, 0, e, [clair, moyen, fonce]), { flou: 6, creux: "rgba(6,40,34,.55)", contour: "rgba(12,52,44,.75)" }); courbe(g, `M2 0 Q${l * .5} ${-e * .3} ${l * .9} ${e * .42}`, "rgba(236,255,240,.75)", 1.5, [4, 2.6]); dansForme(g, d, () => { for (const t of [.24, .42, .6]) for (const s of [-1, 1]) courbe(g, `M${l * t} ${-e * .1} l${l * .1} ${s * e * .5}`, "rgba(236,255,240,.4)", 1); }); }); }
function fleurE(g, x, y, r, graine) { const h = hasard(graine); ellipse(g, x, y + 2, r, r * .95, "rgba(70,4,20,.5)"); ellipse(g, x, y, r * .8, r * .8, "#a81c34"); for (let k = 0; k < 120; k++) { const a = h() * 6.28, q = r * (.55 + h() * .45); trait(g, [[x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .2], [x + Math.cos(a) * q, y + Math.sin(a) * q]], ["#ff8a90", "#e63c54", "#c4243e", "#ffb8b0"][k % 4], 1.3); if (k % 2) ellipse(g, x + Math.cos(a) * q, y + Math.sin(a) * q, 1.4, 1.4, "#ffe08a"); } ellipse(g, x, y, r * .24, r * .24, "#8c9c4a"); }
function koala(g) {
  const o = { flou: 16, creux: "rgba(24,30,50,.62)", clair: "rgba(250,252,255,.7)", contour: "rgba(34,40,58,.7)" }, V1 = ["#a6dcc0", "#5aa58c", "#2c6e62"], V2 = ["#cfe6a0", "#8db45a", "#52803a"];
  const F = L => L.forEach(([x, y, l, a, v]) => feuilleE(g, x, y, l, a, v ? V2 : V1));
  F([[284, 34, 84, .1, 0], [276, 58, 92, .62, 1], [282, 232, 92, -.42, 0], [278, 252, 82, .16, 1]]);
  // branche : tissu écorce, plaques qui pèlent
  const tronc = "M246 12 Q268 8 292 13 C286 70 276 130 280 190 C282 230 286 262 292 288 Q262 292 236 288 C238 250 236 220 236 184 C236 120 244 70 246 12 Z"; posee(g, tronc, "#c9a585", 8, 4); vol(g, tronc, lineaire(g, 236, 0, 292, 0, ["#8a6248", "#e8cbaa", "#cda584", "#6e4a34"]), { flou: 11 });
  dansForme(g, tronc, () => { const r = hasard(8); for (const [x, y, rx, ry, c] of [[256, 60, 8, 26, "#9fb0a0"], [276, 110, 7, 30, "#b98a6a"], [256, 236, 9, 30, "#9fb0a0"], [276, 262, 7, 24, "#b98a6a"], [272, 32, 6, 16, "#f4e2c8"], [258, 150, 6, 22, "#f4e2c8"]]) { ellipse(g, x, y, rx, ry, c, .05); couture(g, ovale(x, y, rx, ry), "rgba(255,244,222,.8)", 1, [3, 2.6]); } for (let k = 0; k < 60; k++) { const x = 238 + r() * 52, y = r() * 290; trait(g, [[x, y], [x + r() * 3 - 1.5, y + 8 + r() * 12]], r() < .5 ? "rgba(80,44,24,.3)" : "rgba(255,244,222,.35)", 1); } motif(g, tissage(2, "rgba(255,255,255,.1)", "rgba(60,30,10,.12)")); });
  // pied du fond
  // corps
  const corps = "M150 140 C100 146 76 190 82 232 C88 272 126 286 166 284 C210 284 240 262 240 220 C240 176 210 138 150 140 Z"; posee(g, corps, GRIS[1], 10, 4); vol(g, corps, radial(g, 126, 180, 8, 160, 214, 92, GRIS), o); poils(g, corps, [80, 138, 242, 286], 900, (x, y) => Math.atan2(y - 150, (x - 160) * .8), TG, { l: 11 });
  const ventre = "M168 158 C212 160 240 190 240 222 C240 254 208 272 172 270 C150 266 138 240 140 212 C142 184 150 160 168 158 Z"; remplir(g, ventre, radial(g, 172, 190, 6, 180, 214, 60, ["#ffffff", "#fbf6f0", "#d8d2d0"])); poils(g, ventre, [136, 156, 242, 274], 520, (x, y) => Math.atan2(y - 180, x - 182), ["#ffffff", "#fff9f2", "#cfc8c8"], { l: 10, a: .8, graine: 6 });
  // jambe et bras qui serrent la branche
  const griffes = L => L.forEach(([x, y]) => { vol(g, ovale(x, y, 6, 3.900), radial(g, x - 2, y - 1.500, .5, x, y, 6, ["#8a8ea4", "#454858", "#1c1c26"]), { flou: 2, contour: "rgba(16,16,28,.8)" }); });
  const membre = (d, boite, x, y, r, a) => { posee(g, d, GRIS[1], 9, 4, "rgba(20,20,40,.6)"); vol(g, d, radial(g, x, y, 3, x + 12, y + 8, r, GRIS), o); poils(g, d, boite, 320, () => a, TG, { l: 10, graine: 14 }); };
  membre("M112 226 C130 208 170 214 200 226 C228 230 262 222 290 226 C312 232 312 262 290 266 C262 272 232 276 206 276 C170 288 124 288 106 268 C96 254 100 238 112 226 Z", [98, 208, 312, 288], 150, 226, 190, .05);
  griffes([[300, 233], [305.500, 243], [302, 254]]);
  membre("M150 160 C176 146 214 156 238 166 C262 170 280 164 296 168 C314 176 312 200 294 206 C268 212 240 212 214 206 C184 204 152 200 146 186 C142 176 142 166 150 160 Z", [142, 148, 314, 212], 190, 162, 170, .12);
  griffes([[303, 175], [308, 185], [303, 196]]);
  // oreilles ébouriffées
  for (const [x, y, s] of [[80, 62, -1], [232, 58, 1]]) {
    const r = 40; g.save(); g.shadowColor = "rgba(20,20,40,.5)"; g.shadowBlur = 8; g.shadowOffsetY = 3; ellipse(g, x, y, r, r - 2, GRIS[2]); g.restore(); vol(g, ovale(x, y, r, r - 2), radial(g, x - 10, y - 14, 3, x, y, r + 2, GRIS), o);
    poils(g, ovale(x, y, r, r - 2), [x - r, y - r, x + r, y + r], 420, (u, v) => Math.atan2(v - y, u - x), TG, { l: 11, graine: 20 + s });
    ellipse(g, x - s * 2, y + 3, 23, 22, radial(g, x, y, 2, x, y, 26, ["#f8b8c0", "#f4a4b0", "rgba(244,164,176,.2)"])); const h = hasard(30 + s); for (let k = 0; k < 170; k++) { const a = h() * 6.28, q = 10 + h() * 14; trait(g, [[x + Math.cos(a) * q, y + 3 + Math.sin(a) * q], [x + Math.cos(a) * (q + 9 + h() * 6), y + 3 + Math.sin(a) * (q + 9 + h() * 6)]], h() < .75 ? "rgba(255,255,255,.85)" : "rgba(214,206,214,.8)", 1.4); }
  }
  // tête
  const tete = "M156 34 C204 32 238 62 240 104 C242 146 206 174 156 174 C106 174 72 146 74 104 C76 62 108 36 156 34 Z"; posee(g, tete, GRIS[1], 11, 5, "rgba(20,20,40,.6)"); vol(g, tete, radial(g, 128, 62, 8, 156, 106, 98, GRIS), o); poils(g, tete, [72, 32, 242, 176], 1200, (x, y) => Math.atan2(y - 96, x - 156), TG, { l: 11, graine: 5 });
  const menton = "M156 132 C186 126 206 138 200 154 C192 170 172 174 156 174 C140 174 120 170 112 154 C106 138 126 126 156 132 Z"; remplir(g, menton, radial(g, 156, 146, 4, 156, 152, 46, ["#ffffff", "#f8f3ee", "rgba(226,222,224,.9)"])); poils(g, menton, [106, 128, 206, 176], 260, (x, y) => Math.atan2(y - 134, x - 156), ["#ffffff", "#fff9f2", "#cfc8c8"], { l: 9, a: .85, graine: 7 });
  for (const s of [-1, 1]) { const x = 156 + s * 44; ellipse(g, x, 101, 16, 17, "rgba(255,255,255,.55)"); oeilBrode(g, x, 102, 12.5, ["#d8a05a", "#7a4a24", "#33190c"]); courbe(g, `M${x - 11} ${80 - s * 2} Q${x} 73 ${x + 11} ${80 + s * 2}`, "rgba(56,62,80,.65)", 2.800); joue(g, 156 + s * 58, 128, 17, 11, "255,120,140"); }
  // gros nez de cuir, sourire
  const nez = "M156 82 C172 82 178 98 177 116 C176 132 168 140 156 140 C144 140 136 132 135 116 C134 98 140 82 156 82 Z"; posee(g, nez, "#2c2c38", 7, 4, "rgba(10,10,30,.6)"); vol(g, nez, radial(g, 149, 94, 2, 156, 112, 32, ["#8a8ea4", "#454858", "#24242e", "#101016"]), { flou: 7, creux: "rgba(0,0,0,.6)", clair: "rgba(230,236,255,.6)", contour: "rgba(10,10,20,.8)" }); dansForme(g, nez, () => motif(g, grainCuir(), { alpha: .7 })); reflet(g, 149, 95, 9, 5, .95, -.5); for (const s of [-1, 1]) ellipse(g, 156 + s * 8, 129, 3.200, 4, "#08080c", s * .4);
  courbe(g, "M142 150 Q150 158 156 150 Q162 158 170 150", "#5a4450", 2.700);
  // feuilles du devant et fleurs
  F([[250, 268, 74, 2.98, 0]]); fleurE(g, 292, 44, 17, 2); fleurE(g, 262, 270, 15, 5);
}
const refletsKoala = g => { reflet(g, 122, 54, 26, 9, .35, -.5); };

// ------------------------------------------------------------------ Cerf-volant
// Nœud de tissu : deux coques et deux pans.
function noeudT(g, x, y, l, a, [clair, moyen, fonce]) { place(g, x, y, a, () => { for (const s of [-1, 1]) { const pan = `M0 0 L${s * l * .42} ${l * .56} L${s * l * .66} ${l * .3} Z`; vol(g, pan, moyen, { flou: 4 }); } for (const s of [-1, 1]) { const d = `M0 -2 C${s * l * .3} ${-l * .52} ${s * l * .95} ${-l * .5} ${s * l} ${-l * .3} C${s * l * 1.04} 0 ${s * l * 1.02} ${l * .2} ${s * l * .92} ${l * .28} C${s * l * .6} ${l * .36} ${s * l * .3} ${l * .22} 0 3 Z`; posee(g, d, moyen, 5, 3); vol(g, d, lineaire(g, 0, -l * .5, 0, l * .4, [clair, moyen, fonce]), { flou: 6 }); courbe(g, `M${s * 4} -1 Q${s * l * .4} ${-l * .14} ${s * l * .66} ${-l * .1} M${s * 4} 1 Q${s * l * .36} ${l * .1} ${s * l * .6} ${l * .08}`, "rgba(40,10,0,.35)", 1.6); } vol(g, rr(-l * .2, -l * .22, l * .4, l * .46, l * .14), radial(g, -2, -3, 1, 0, 0, l * .3, [clair, moyen, fonce]), { flou: 4 }); }); }
function cerfvolant(g) {
  // queue ondulée et ses nœuds
  const queue = "M184 245 C188 284 252 286 268 240 C282 194 338 184 344 222 C348 250 330 262 362 262", C = [["#ffd98a", "#f2a62e", "#a8620c"], ["#8fe0d4", "#2a9d95", "#0e5a58"], ["#ff9c88", "#dc4634", "#861a16"]];
  g.save(); g.shadowColor = "rgba(30,12,0,.5)"; g.shadowBlur = 6; g.shadowOffsetY = 3; courbe(g, queue, "rgba(70,30,4,.85)", 15); g.restore(); courbe(g, queue, "#e8c890", 12.600); courbe(g, queue, "#fff2d6", 8.500); courbe(g, queue, "#dc4634", 2.800, [6, 6]);
  const p = bez(queue, 40); [[11, 0, 20], [40, 1, 24], [61, 2, 24], [84, 0, 24], [118, 1, 21]].forEach(([i, c, l]) => { const [x, y] = p[i], [u, v] = p[i + 1]; noeudT(g, x, y, l, Math.atan2(v - y, u - x) + PI / 2, C[c]); });
  g.save(); g.translate(172, 131); g.rotate(-.1);
  // rubans aux deux pointes
  for (const s of [-1, 1]) [[0, .5, 2], [6, .95, 0], [2, 1.4, 1]].forEach(([dy, a, c]) => place(g, s * 120, -4 + dy, s > 0 ? a : PI - a, () => { const d = "M0 -7 C14 -13 26 0 40 -8 L47 0 L41 8 C26 14 14 2 0 7 Z"; posee(g, d, C[c][1], 5, 3); vol(g, d, lineaire(g, 0, -9, 0, 9, C[c]), { flou: 5 }); }));
  const T = [0, -112], R = [126, -4], B = [0, 118], L = [-126, -4], losange = ligne([T, R, B, L]) + " Z"; posee(g, losange, "#d8402e", 11, 6, "rgba(40,14,0,.6)");
  dansForme(g, losange, () => {
    // écailles de tissu cousues, du rouge à l'orangé
    g.fillStyle = "#a82a20"; g.fillRect(-140, -130, 280, 260);
    for (let j = 9; j >= -8; j--) for (let i = -9; i <= 9; i++) { const x = i * 17 + (j % 2 ? 8.500 : 0), y = j * 13.500, t = Math.min(1, Math.hypot(x, y * 1.1) / 122); ellipse(g, x, y + 3.500, 9.600, 10.600, "rgba(80,8,4,.65)"); ellipse(g, x, y + 2, 9, 10, `hsl(${mel(20, 2, t)},${mel(86, 74, t)}%,${mel(56, 44, t) + ((i + j) % 2 ? 3 : -2)}%)`); ellipse(g, x - 1, y + 7, 5, 2.600, "rgba(255,224,170,.42)"); }
    motif(g, tissage(2, "rgba(255,255,255,.12)", "rgba(60,0,0,.14)"));
  });
  // crinière en feutrine
  { let m = ""; const n = 7; for (let k = 0; k <= n; k++) { const x = -54 + k * 108 / n; m += k ? ` Q${x - 4} ${-34 - 0} ${x} ${-24}` : `M${x} -24`; if (k < n) m += ` Q${x + 2} ${-58 - 10 * Math.sin((k + .5) / n * PI)} ${x + 108 / n * .6} ${-52 - 34 * Math.sin((k + .5) / n * PI)}`; } m += " Q50 6 0 8 Q-50 6 -54 -24 Z"; posee(g, m, "#1f8f8a", 6, 3); vol(g, m, lineaire(g, 0, -86, 0, 0, C[1]), { flou: 7, creux: "rgba(0,40,40,.55)", contour: "rgba(4,50,50,.75)" }); }
  // museau
  const museau = "M-50 26 C-62 4 -32 -6 0 -2 C32 -6 62 4 50 26 C62 52 34 74 0 76 C-34 74 -62 52 -50 26 Z"; posee(g, museau, "#f2a62e", 8, 4); vol(g, museau, radial(g, -14, 8, 4, 0, 32, 66, ["#fff0b4", "#fbc650", "#e8902a", "#b0560e"]), { flou: 9 });
  const gueule = "M-38 38 Q0 54 38 38 Q32 68 0 70 Q-32 68 -38 38 Z"; vol(g, gueule, "#7c1420", { flou: 7, clair: null, creux: "rgba(30,0,4,.8)" }); dansForme(g, gueule, () => ellipse(g, 0, 70, 19, 13, "#f0708a")); for (const x of [-26, -13, 13, 26]) { const y = 45.500 - Math.abs(x) * .17 + 0; vol(g, `M${x - 6} ${y} H${x + 6} L${x} ${y + 12} Z`, "#fffaf0", { flou: 3 }); } courbe(g, "M-42 36 Q0 54 42 36", "#8a3a08", 3);
  for (const s of [-1, 1]) { ellipse(g, s * 14, 19, 9.500, 7.500, "#d8702a"); ellipse(g, s * 14, 20.500, 5, 4, "#6a1a10"); joue(g, s * 42, 26, 11, 9, "240,60,40"); 
    // yeux de feutrine et sourcils flammes
    ellipse(g, s * 30, -17, 21, 22, "rgba(50,0,0,.45)"); vol(g, ovale(s * 30, -20, 20, 21), "#fffaf0", { flou: 5, creux: "rgba(110,70,30,.45)" }); oeilBrode(g, s * 26, -18, 13, ["#b8f07a", "#3f9a3a", "#124a24"]);
    const q = `M${s * 8} -38 C${s * 18} -54 ${s * 34} -56 ${s * 46} -52 C${s * 52} -58 ${s * 62} -58 ${s * 66} -54 C${s * 58} -46 ${s * 58} -40 ${s * 60} -34 C${s * 46} -44 ${s * 26} -44 ${s * 12} -30 Z`; posee(g, q, "#f2b83a", 4, 2); vol(g, q, lineaire(g, 0, -58, 0, -30, C[0]), { flou: 5 });
    // moustaches
    courbe(g, `M${s * 46} 34 C${s * 62} 40 ${s * 64} 20 ${s * 76} 18`, "rgba(70,20,0,.7)", 7); courbe(g, `M${s * 46} 34 C${s * 62} 40 ${s * 64} 20 ${s * 76} 18`, "#2a9d95", 4.800); courbe(g, `M${s * 46} 33 C${s * 62} 39 ${s * 64} 19 ${s * 76} 17`, "#a8ece2", 1.600); }
  // baguettes : bordure en biais surpiquée
  courbe(g, losange, "rgba(60,20,0,.8)", 11.500); courbe(g, losange, "#e09a28", 9); courbe(g, ligne([L, T, R]), "#ffd98a", 5); courbe(g, ligne([L, B, R]), "#f2b03c", 5); courbe(g, losange, "#a8320e", 1.500, [4, 3.200]);
  for (const [x, y] of [T, R, B, L]) boule(g, x, y, 9.500, ["#d8fff6", "#4ab8ac", "#12706c", "#063e3e"]);
  g.restore();
}
// ------------------------------------------------------------------ Chouette en macramé
const COTON = ["#fffaf0", "#f0e2c6", "#c4a67a", "#7c5c34"], CORAIL = ["#ffc2a2", "#e0744e", "#a8442a", "#5e1f10"], CANARD = ["#a8e0dc", "#3a9a9c", "#1c6470", "#0c3640"], MOUT = ["#ffe6a0", "#eab040", "#b0761a", "#64400a"];
// Corde torsadée le long d'une courbe.
function corde(g, d, e, [clair, moyen, fonce, noir]) {
  const p = Array.isArray(d) ? d : bez(d, 26); trait(g, p, noir, e + 1.800); trait(g, p, fonce, e); trait(g, p.map(([x, y]) => [x - e * .08, y - e * .1]), moyen, e * .78);
  let s = 0; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); while (s < l) { const x = x0 + (x1 - x0) * s / l, y = y0 + (y1 - y0) * s / l, b = a + .85, c = Math.cos(b) * e * .4, q = Math.sin(b) * e * .4; trait(g, [[x - c, y - q], [x + c, y + q]], fonce, e * .16); trait(g, [[x - c * .7 + e * .14, y - q * .7], [x + c * .4 + e * .14, y + q * .4]], clair, e * .16); s += e * .56; } s -= l; }
}
// Nœud plat : trois passages croisés.
function noeudPlat(g, x, y, s, t) { ellipse(g, x, y + s * .15, s * .82, s * .95, "rgba(60,36,10,.5)"); for (let k = -1; k <= 1; k++) for (const c of [-1, 1]) place(g, x + c * s * .3, y + k * s * .5, c * .42, () => { ellipse(g, 0, .6, s * .5, s * .29, t[3]); ellipse(g, 0, 0, s * .46, s * .25, t[2]); ellipse(g, -s * .03, -s * .05, s * .41, s * .18, t[1]); trait(g, [[-s * .25, -s * .08], [s * .22, -s * .08]], t[0], s * .1); }); }
const perleBois = (g, x, y, r, tons = ["#ffdca8", "#d2904e", "#96561f", "#54290a"]) => { boule(g, x, y, r, tons); dansForme(g, ovale(x, y, r), () => { for (const k of [-.45, 0, .45]) courbe(g, `M${x - r} ${y + k * r} Q${x} ${y + k * r + r * .22} ${x + r} ${y + k * r - r * .05}`, "rgba(84,40,8,.35)", r * .07); }); ellipse(g, x - r * .35, y - r * .42, r * .24, r * .16, "rgba(255,255,255,.85)", -.5); };
function macrame(g) {
  // franges : quatre épaisseurs de brins trempés dans la teinture
  const r = hasard(12);
  for (let k = 0; k < 31; k++) { const u = k / 15 - 1, x0 = 200 + u * 84, x1 = 200 + u * 96 + (r() - .5) * 5, y0 = 196 + 18 * (1 - u * u), y1 = 244 + 42 * (1 - Math.abs(u)) ** .8, ym = mel(y0, y1, .5), c = Math.abs(u) < .34 ? CORAIL : Math.abs(u) < .7 ? MOUT : CANARD; corde(g, `M${x0} ${y0} C${x0} ${mel(y0, ym, .5)} ${mel(x0, x1, .5)} ${ym} ${mel(x0, x1, .6)} ${ym + 6}`, 6.200, COTON); corde(g, `M${mel(x0, x1, .55)} ${ym} C${mel(x0, x1, .6)} ${ym + 8} ${x1} ${mel(ym, y1, .6)} ${x1} ${y1}`, 6.400, c); for (const j of [-3, -1, 1, 3]) trait(g, [[x1, y1 - 3], [x1 + j * 1.100, y1 + 2.500]], j % 3 ? c[1] : c[2], 1.700); }
  // fond serré du corps
  const corps = "M112 36 C96 70 92 110 98 150 C104 188 140 214 200 220 C260 214 296 188 302 150 C308 110 304 70 288 36 C262 58 232 62 200 62 C168 62 138 58 112 36 Z"; posee(g, corps, COTON[2], 9, 4);
  dansForme(g, corps, () => { g.fillStyle = COTON[3]; g.fillRect(80, 20, 240, 210); for (let k = -17; k <= 17; k++) corde(g, `M${200 + k * 6.600} 30 C${200 + k * 6.900} 90 ${200 + k * 6.900} 150 ${200 + k * 5.600} 222`, 5.400, ["#f2e4c8", "#dcc8a2", "#a88a5e", "#6a4c28"]); });
  // ventre : nœuds plats en quinconce
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const n = j % 2 ? 4 : 5; if (i >= n) continue; const x = 200 + (i - (n - 1) / 2) * 24, y = 132 + j * 14.500, m = 60 - Math.max(0, j - 2) * 9; if (Math.abs(x - 200) > m) continue; for (const s of [-1, 1]) if (j < 5) trait(g, [[x, y + 5], [x + s * 11, y + 14]], COTON[3], 4.600), trait(g, [[x, y + 5], [x + s * 11, y + 14]], COTON[1], 3); }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const n = j % 2 ? 4 : 5; if (i >= n) continue; const x = 200 + (i - (n - 1) / 2) * 24, y = 132 + j * 14.500, m = 60 - Math.max(0, j - 2) * 9; if (Math.abs(x - 200) > m) continue; noeudPlat(g, x, y, 10, j === 1 || j === 4 ? CORAIL : COTON); }
  // ailes : cordes en arceaux
  for (const s of [-1, 1]) for (let k = 7; k >= 0; k--) { const X = x => 200 + s * x, y = 108 + k * 11.500, l = 104 - Math.max(0, k - 2) * 6.500; corde(g, `M${X(62 - k * 1.500)} ${y + 12} C${X(74)} ${y + 20} ${X(l - 4)} ${y + 10} ${X(l)} ${y - 6}`, 9.600, [CANARD, COTON, MOUT, COTON, CANARD, COTON, MOUT, CANARD][k]); }
  // rangs de nœuds en V : le masque et la frange du ventre
  for (const s of [-1, 1]) { const X = x => 200 + s * x; corde(g, `M${X(106)} 98 C${X(96)} 128 ${X(64)} 134 ${X(40)} 126 C${X(24)} 122 ${X(10)} 124 ${X(0)} 134`, 9.500, COTON); corde(g, `M${X(94)} 176 C${X(76)} 204 ${X(40)} 214 ${X(0)} 222`, 10, COTON); corde(g, `M${X(94)} 188 C${X(76)} 214 ${X(40)} 224 ${X(0)} 232`, 7, CORAIL); }
  // front et aigrettes
  for (const s of [-1, 1]) { const X = x => 200 + s * x; for (let k = 0; k < 4; k++) corde(g, `M${X(90 - k * 9)} ${34 + k * 1} C${X(82 - k * 10)} ${60 + k * 3} ${X(48 - k * 10)} ${70 + k * 5} ${X(0)} ${76 + k * 9}`, 9, [CANARD, COTON, MOUT, COTON][k]); }
  // yeux : corde lovée autour d'une perle
  for (const s of [-1, 1]) { const x = 200 + s * 44, y = 96; ellipse(g, x, y + 3, 36, 36, "rgba(50,26,6,.55)"); for (const [q, e, t] of [[31, 9, COTON], [22.500, 8.500, CORAIL]]) corde(g, Array.from({ length: 49 }, (_, k) => [x + Math.cos(k * PI / 24) * q, y + Math.sin(k * PI / 24) * q]), e, t); perleBois(g, x, y, 18.500); ellipse(g, x, y, 10, 10.500, "#2a1408"); ellipse(g, x, y, 8.500, 9, "#180a04"); ellipse(g, x - 3.500, y - 4, 3.600, 3.800, "#fff"); ellipse(g, x + 3, y + 4, 1.600, 1.600, "rgba(255,255,255,.8)"); }
  // bec
  noeudPlat(g, 200, 84, 13, CANARD);
  const bec = "M200 98 C212 100 214 110 210 120 C207 130 203 136 200 138 C197 136 193 130 190 120 C186 110 188 100 200 98 Z"; posee(g, bec, "#c07a34", 5, 3); vol(g, bec, radial(g, 196, 106, 1, 200, 116, 22, ["#ffdca8", "#dd9a4e", "#9a561c", "#5e2e0a"]), { flou: 5 });
  // bâton de bois flotté et cordons enroulés
  const baton = "M28 26 C70 16 120 26 170 22 C230 16 300 26 370 18 C382 20 382 38 370 40 C300 46 240 38 180 42 C120 46 70 38 30 46 C18 44 18 28 28 26 Z"; posee(g, baton, "#a06a3a", 8, 4); vol(g, baton, lineaire(g, 0, 18, 0, 46, ["#e8c090", "#b87c48", "#6a3c18"]), { flou: 7 }); dansForme(g, baton, () => { const h = hasard(4); for (let k = 0; k < 40; k++) { const x = h() * 360, y = 20 + h() * 24; courbe(g, `M${x} ${y} q20 ${h() * 4 - 2} 40 0`, h() < .6 ? "rgba(70,32,8,.4)" : "rgba(255,230,190,.4)", 1); } ellipse(g, 60, 34, 6, 3.500, "rgba(80,40,12,.6)"); ellipse(g, 340, 29, 6, 3.500, "rgba(80,40,12,.6)"); ellipse(g, 60, 34, 3, 1.700, "#4a220a"); });
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = 200 + s * (42 + k * 6.600); corde(g, `M${x} 18 C${x + 2} 26 ${x + 2} 36 ${x} 45`, 6, k % 4 === 0 ? CANARD : COTON); }
  // perles au bas du ventre
  for (const [x, y, q, t] of [[200, 230, 10, 0], [172, 226, 7.500, 1], [228, 226, 7.500, 1], [146, 217, 7.500, 0], [254, 217, 7.500, 0]]) perleBois(g, x, y, q, t ? ["#a8f0e8", "#3a9a9c", "#16606a", "#083038"] : undefined);
}

// ------------------------------------------------------------------ Boîte aux lettres
const EMAIL = ["#a8d4ff", "#3f86d8", "#1c56a6", "#0b2a5e"];
// Enveloppe : rabat, cachet de cire ou timbre.
function enveloppe(g, l, h, { papier = ["#fffdf4", "#f6ead0", "#d8c39c"], cachet = null, avion = false, adresse = false } = {}) {
  const d = rr(-l / 2, -h / 2, l, h, 3); posee(g, d, papier[1], 6, 3); vol(g, d, lineaire(g, -l / 2, -h / 2, l / 2, h / 2, papier), { flou: 6, creux: "rgba(110,70,20,.4)", contour: "rgba(90,56,20,.7)" });
  dansForme(g, d, () => {
    if (avion) for (let k = -1; k < (l + h) / 7; k++) { const c = k % 2 ? "#d8402e" : "#2f63b0"; for (const y of [-h / 2, h / 2 - 5.500]) remplir(g, `M${-l / 2 + k * 14} ${y + 5.500} l4 -5.500 h8 l-4 5.500 Z`, c); for (const x of [-l / 2, l / 2 - 5.500]) remplir(g, `M${x} ${-h / 2 + k * 14} l5.500 -4 v8 l-5.500 4 Z`, c); }
    if (adresse) { for (const [x, y, w] of [[-.04, .02, .42], [-.1, .17, .36], [.02, .32, .3]]) courbe(g, `M${x * l} ${y * h} q${w * l * .15} -3 ${w * l * .3} 0 t${w * l * .3} 0 t${w * l * .4} 0`, "#3a4a78", 1.700); vol(g, rr(l * .24, -h * .39, l * .17, h * .36, 1), "#fff8e8", { flou: 2 }); remplir(g, rr(l * .255, -h * .36, l * .14, h * .3, .5), "#5fae9a"); fleurette(g, l * .325, -h * .21, h * .1, "#ffd9e0", "#f2b03c"); for (const q of [6, 9]) cercle(g, l * .16, -h * .2, q, "rgba(60,50,70,.6)", 1.100); for (const y of [-.28, -.2, -.12]) courbe(g, `M${l * .16 + 9} ${y * h} q4 -3 8 0 t8 0`, "rgba(60,50,70,.6)", 1.100); }
    else { courbe(g, `M${-l / 2} ${h / 2} L${-l * .08} 0 M${l / 2} ${h / 2} L${l * .08} 0`, "rgba(120,80,30,.4)", 1.300); const r = `M${-l / 2} ${-h / 2} L${-l * .05} ${h * .1} Q0 ${h * .16} ${l * .05} ${h * .1} L${l / 2} ${-h / 2} Z`; posee(g, r, papier[1], 4, 2, "rgba(90,50,10,.5)"); vol(g, r, papier[0], { flou: 5, creux: "rgba(130,90,40,.4)", contour: "rgba(120,80,30,.6)" }); }
  });
  if (cachet) { ellipse(g, .5, h * .11 + 1.500, h * .19, h * .18, "rgba(60,10,0,.4)"); boule(g, 0, h * .1, h * .175, cachet, "rgba(80,6,10,.7)"); const c = h * .085; remplir(g, `M0 ${h * .1 + c} C${-c * 1.7} ${h * .1 - c * .1} ${-c * .8} ${h * .1 - c * 1.2} 0 ${h * .1 - c * .3} C${c * .8} ${h * .1 - c * 1.2} ${c * 1.7} ${h * .1 - c * .1} 0 ${h * .1 + c} Z`, "rgba(255,226,214,.85)"); }
}
const CIRE = ["#ff9a8a", "#d8362e", "#96161c", "#560810"];
function rougegorge(g) {
  const o = { flou: 8, creux: "rgba(40,20,8,.55)", contour: "rgba(50,28,14,.75)" };
  for (const x of [-4, 7]) courbe(g, `M${x} 20 V30 M${x - 5} 31 H${x + 5}`, "#7a4a22", 2.600);
  const queue = "M22 -2 L52 -14 L55 -4 L26 12 Z"; posee(g, queue, "#7a5638", 4, 2); vol(g, queue, lineaire(g, 20, -10, 30, 12, ["#a87c54", "#7a5638", "#4a3020"]), o); courbe(g, "M28 2 L52 -9", "rgba(40,20,8,.5)", 1.400);
  const corps = "M-24 -20 C-22 -36 2 -38 10 -24 C16 -14 30 -10 32 0 C32 16 14 25 0 24 C-18 23 -28 8 -26 -6 Z"; posee(g, corps, "#8a6444", 6, 3); vol(g, corps, radial(g, -4, -24, 2, 2, -4, 38, ["#c49a70", "#94694a", "#5c3e28"]), o);
  dansForme(g, corps, () => { remplir(g, "M-32 -28 C-16 -28 -8 -16 -8 -2 C-8 10 -16 16 -30 14 Z", radial(g, -22, -14, 2, -18, -6, 26, ["#ffb060", "#f07030", "#c84818"])); remplir(g, "M-26 10 C-14 14 -8 8 0 12 C10 16 14 20 8 28 H-22 Z", "#fff4e2"); }); poils(g, corps, [-28, -38, 34, 26], 120, () => .5, ["rgba(255,240,210,.7)", "rgba(60,30,10,.6)"], { l: 5, e: 1, a: .5 });
  const aile = "M-2 -8 C12 -14 26 -4 36 4 C26 14 8 14 0 6 C-4 2 -4 -4 -2 -8 Z"; posee(g, aile, "#7a5638", 4, 2); vol(g, aile, lineaire(g, 0, -10, 0, 12, ["#a87c54", "#7a5638", "#4e3422"]), { ...o, flou: 5 }); courbe(g, "M6 0 Q18 0 30 5 M4 5 Q14 8 24 8", "rgba(255,226,186,.6)", 1.400);
  vol(g, "M-24 -23 L-37 -18 L-23 -15 Z", "#5a4030", { flou: 3 }); ellipse(g, -13, -22, 4.600, 4.800, "#160c08"); ellipse(g, -14.600, -23.800, 1.700, 1.700, "#fff");
}
function boitelettres(g) {
  // butte fleurie et poteau
  const butte = "M92 290 C94 268 130 262 160 266 C190 256 230 258 250 268 C282 264 304 274 306 290 Z"; vol(g, butte, lineaire(g, 0, 258, 0, 290, ["#9ccc62", "#5c9a3e", "#2f6428"]), { flou: 9, creux: "rgba(10,50,10,.6)", contour: "rgba(24,60,20,.75)" });
  const poteau = "M182 170 H224 L226 280 H180 Z"; posee(g, poteau, "#a87444", 7, 2); vol(g, poteau, lineaire(g, 180, 0, 226, 0, ["#d8a870", "#b07c4a", "#6a4020"]), { flou: 8 }); dansForme(g, poteau, () => { g.save(); g.translate(203, 230); g.rotate(PI / 2); g.translate(-200, -150); motif(g, veinesBois("#b07c4a"), { alpha: .55, mode: "multiply" }); g.restore(); });
  // liseron grimpant
  const tige = "M232 284 C160 262 172 244 206 238 C246 230 236 206 196 208"; courbe(g, tige, "rgba(16,50,16,.7)", 6); courbe(g, tige, "#5c9a3e", 3.800); const pt = bez(tige, 20); [[5, .6], [11, 3.6], [16, 2.4], [22, .2], [28, -.9], [33, .9], [38, 3.4]].forEach(([i, a]) => { const [x, y] = pt[i]; feuilleT(g, x, y + 1, 19, a, "#23541f"); feuilleT(g, x, y, 17, a, "#6fb04a"); });
  for (const [x, y, r] of [[186, 252, 10], [230, 226, 11], [192, 210, 8]]) { ellipse(g, x, y + 1.500, r + 1, r, "rgba(30,20,70,.45)"); ellipse(g, x, y, r, r * .94, radial(g, x, y, 1, x, y, r, ["#fffbe0", "#f2eaff", "#a88cf0", "#6a4cc8"])); for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.57; trait(g, [[x + Math.cos(a) * 2, y + Math.sin(a) * 2], [x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .8]], "rgba(255,255,255,.8)", 1.400); } ellipse(g, x, y, 1.800, 1.800, "#f2c23c"); }
  { const h = hasard(5); for (let k = 0; k < 90; k++) { const x = 100 + h() * 200, y = 290 - h() * 4, q = 10 + h() * 14 * (1 - Math.abs(x - 200) / 130); courbe(g, `M${x} ${y} Q${x + h() * 4 - 2} ${y - q * .6} ${x + h() * 12 - 6} ${y - q}`, ["#3f7a30", "#7ab84e", "#5c9a3e", "#a8d46a"][k % 4], 2.400); } for (const [x, y] of [[122, 276], [150, 282], [262, 280], [286, 283]]) { fleurette(g, x, y + 1, 9, "rgba(20,50,10,.5)", "rgba(0,0,0,0)", 8); fleurette(g, x, y, 8.500, "#ffffff", "#f6c233", 8); } }
  // équerre
  g.save(); g.translate(0, 9);
  vol(g, "M150 172 H272 L258 192 H164 Z", lineaire(g, 0, 172, 0, 192, ["#c89058", "#94602f", "#5c3416"]), { flou: 6 });
  // tunnel émaillé, vu de trois quarts
  const flanc = "M96 48 L312 40 C346 40 366 66 366 100 L364 172 L150 184 Z"; posee(g, flanc, EMAIL[2], 11, 5, "rgba(10,14,40,.6)");
  vol(g, flanc, lineaire(g, 226, 42, 234, 184, [[0, "#1c56a6"], [.1, "#6fb0f4"], [.2, "#cfe8ff"], [.28, "#5a9ee8"], [.55, "#2c6cc0"], [1, "#0e3674"]]), { flou: 14, creux: "rgba(2,14,50,.7)", clair: "rgba(230,244,255,.7)", contour: "rgba(6,20,60,.85)" });
  dansForme(g, flanc, () => { for (const [u, c, e] of [[0, "#0b2a5e", 9], [0, "#fff4dc", 5.500]]) { courbe(g, "M148 176 L366 164.500", c, e); courbe(g, "M306 34 C340 38 356 68 356 100 L354 180", c, e); }
    // guirlande peinte : lettre ailée et bouquets
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) place(g, 252 + s * (20 + k * 3), 118 - k * 5.500, s > 0 ? -.34 - k * .14 : PI + .34 + k * .14, () => { remplir(g, `M0 -4.500 Q${22 - k} -9 ${36 - k * 5} 0 Q${20 - k} 6 0 4.500 Z`, "rgba(6,20,60,.6)"); remplir(g, `M0 -4 Q${21 - k} -8 ${34 - k * 5} 0 Q${19 - k} 4.500 0 3.500 Z`, k % 2 ? "#ffffff" : "#e2eefc"); });
    place(g, 252, 122, -.05, () => enveloppe(g, 58, 38, { cachet: CIRE }));
    for (const [x, y, q, c] of [[186, 150, 9, "#ffd9e0"], [204, 156, 7, "#fff4dc"], [172, 138, 6.500, "#ffd76a"], [318, 142, 9, "#ffd9e0"], [302, 151, 7, "#fff4dc"], [331, 128, 6.500, "#ffd76a"]]) { for (const a of [.6, 2.4, 4.2]) feuilleT(g, x, y, q * 1.7, a, "#8fd09a"); fleurette(g, x, y, q, c, "#e2703c"); }
  });
  // porte arrondie, ourlet crème, poignée
  const arche = q => `M${48 + q} ${186 - q} V106 C${48 + q} ${68 + q * .6} ${70 + q * .4} ${46 + q} 100 ${46 + q} C${130 - q * .4} ${46 + q} ${152 - q} ${68 + q * .6} ${152 - q} 106 V${186 - q} Z`; posee(g, arche(0), EMAIL[2], 8, 3); vol(g, arche(0), lineaire(g, 48, 46, 152, 186, ["#8cc4fa", "#2c6cc0", "#0e3674"]), { flou: 6, contour: "rgba(6,20,60,.85)" });
  vol(g, arche(7), lineaire(g, 60, 50, 140, 180, ["#fffdf2", "#fbeed0", "#d6bc8c"]), { flou: 7, contour: "rgba(6,20,60,.7)" }); vol(g, arche(14), radial(g, 84, 82, 6, 100, 118, 80, EMAIL), { flou: 11, creux: "rgba(2,14,50,.7)", contour: "rgba(6,20,60,.8)" });
  for (let k = 0; k < 8; k++) { const a = k * PI / 4; ellipse(g, 100 + Math.cos(a) * 17, 140 + Math.sin(a) * 17, 8.500, 5, "rgba(6,20,60,.4)", a); ellipse(g, 100 + Math.cos(a) * 16.500, 139 + Math.sin(a) * 16.500, 8, 4.600, k % 2 ? "#ffd76a" : "#fff4dc", a); } boule(g, 100, 139, 9.500, ["#fffbe0", "#ffdf86", "#d99b2c", "#7e480a"]);
  { const p = "M78 84 C78 70 122 70 122 84"; courbe(g, p, "rgba(6,20,60,.7)", 11); boudin(g, p, 8, ["#8a520e", "#dda53a", "#fff0b4"]); for (const x of [78, 122]) bouleOr(g, x, 87, 6.500); }
  for (const [x, y] of [[62, 170], [138, 170]]) bouleOr(g, x, y, 4);
  // drapeau levé
  const mat = rr(316, 22, 12, 96, 5); posee(g, mat, "#c8362e", 6, 3); vol(g, mat, lineaire(g, 316, 0, 328, 0, ["#ff9a86", "#d8402e", "#8a1818"]), { flou: 4 }); const dr = "M326 20 L384 26 L372 42 L384 58 L326 60 Z"; posee(g, dr, "#d8402e", 6, 3); vol(g, dr, lineaire(g, 326, 20, 340, 62, ["#ff8a74", "#dc4230", "#961c1a"]), { flou: 8, creux: "rgba(70,0,0,.6)", contour: "rgba(80,10,10,.8)" }); bouleOr(g, 322, 110, 8.500);
  // rouge-gorge
  place(g, 214, 26.500, 0, () => rougegorge(g), .68);
  g.restore();
}
const refletsBoite = g => { reflet(g, 210, 69, 70, 5, .8, -.04); refletV(g, 74, 113, 5, 26, .75, .08); };

// ------------------------------------------------------------------ Sacoche de facteur
const BORD = ["#d47a66", "#9c3a34", "#6c1e22", "#380a10"];
function cuirPiece(g, d, boite, tons = BORD, o = {}) { posee(g, d, tons[1], 9, 4, "rgba(30,6,4,.6)"); const [x0, y0, x1, y1] = boite; vol(g, d, radial(g, mel(x0, x1, .32), mel(y0, y1, .2), 4, mel(x0, x1, .45), mel(y0, y1, .45), Math.max(x1 - x0, y1 - y0) * .66, tons), { flou: 11, creux: "rgba(36,4,6,.65)", clair: "rgba(255,206,180,.6)", contour: "rgba(40,8,8,.85)", ...o }); dansForme(g, d, () => motif(g, grainCuir(), { alpha: .8 })); }
function boucle(g, x, y, l, h) { const p = new Path2D(`${rr(x - l / 2, y - h / 2, l, h, 6)} ${rr(x - l / 2 + 7, y - h / 2 + 7, l - 14, h - 14, 2)}`); g.save(); g.shadowColor = "rgba(30,8,0,.6)"; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = "#c8902c"; g.fill(p, "evenodd"); g.restore(); g.save(); g.fillStyle = lineaire(g, x - l / 2, y - h / 2, x + l / 2, y + h / 2, ["#fff6c8", "#e8b048", "#9a5c10", "#f0c463", "#7a470a"]); g.fill(p, "evenodd"); g.restore(); ombreInterne(g, p, "rgba(70,30,0,.6)", 4, -1, -2); ombreInterne(g, p, "rgba(255,252,230,.9)", 2, 1, 1.500); courbe(g, p, "rgba(70,30,0,.8)", 1.100); }
function sacoche(g) {
  // bandoulière : elle passe derrière le courrier
  const lan = "M58 128 C20 22 110 20 200 20 C290 20 380 22 342 128"; g.save(); g.shadowColor = "rgba(30,6,4,.5)"; g.shadowBlur = 8; g.shadowOffsetY = 4; courbe(g, lan, BORD[3], 21); g.restore(); courbe(g, lan, BORD[2], 18.500); g.save(); g.translate(-1, -1.500); courbe(g, lan, "#93352f", 14); courbe(g, lan, "rgba(226,140,116,.5)", 5); g.restore();
  { const p = bez(lan, 60), n = u => p.slice(1, -1).map(([x, y], i) => { const [a, b] = p[i], [c, d] = p[i + 2], t = Math.atan2(d - b, c - a); return [x - Math.sin(t) * u, y + Math.cos(t) * u]; }); for (const u of [-6, 6]) couture(g, ligne(n(u)), "#ffe2b0", 1.500, [4, 3]); }
  place(g, 113, 25.500, -.09, () => boucle(g, 0, 0, 36, 29));
  // courrier qui dépasse
  place(g, 288, 76, .3, () => { const j = "M-15 -52 H15 V60 H-15 Z"; posee(g, j, "#efe8d8", 6, 3); vol(g, j, lineaire(g, -15, 0, 15, 0, ["#cfc6b2", "#fffcf2", "#ece2cc", "#a89a80"]), { flou: 6, creux: "rgba(60,50,30,.5)", contour: "rgba(60,48,30,.75)" }); ellipse(g, 0, -52, 15, 6, "#d8ceb8"); for (const q of [11, 7, 3]) courbe(g, ovale(0, -52, q, q * .4), "rgba(70,56,36,.6)", 1.200); courbe(g, ovale(0, -52, 15, 6), "rgba(60,48,30,.75)", 1.200); for (let k = 0; k < 9; k++) for (const [a, b] of [[-11, -2], [2, 10]]) trait(g, [[a, -38 + k * 5], [b - (k * 3 % 4), -38 + k * 5]], "rgba(60,60,72,.55)", 1.700); vol(g, rr(-16, -14, 32, 10, 2), "#2f63b0", { flou: 4 }); });
  place(g, 118, 82, -.2, () => enveloppe(g, 96, 66, { adresse: true, avion: true }));
  place(g, 236, 78, .1, () => enveloppe(g, 88, 62, { papier: ["#ffe9ee", "#f8c8d2", "#d89aa8"], adresse: true }));
  place(g, 176, 74, -.05, () => enveloppe(g, 92, 66, { cachet: CIRE }));
  // soufflets et corps
  for (const s of [-1, 1]) { const X = x => 200 + s * x; cuirPiece(g, `M${X(128)} 112 C${X(150)} 108 ${X(158)} 128 ${X(158)} 150 L${X(154)} 244 C${X(152)} 266 ${X(140)} 274 ${X(122)} 274 Z`, [Math.min(X(122), X(158)), 108, Math.max(X(122), X(158)), 274], ["#b05a4c", "#7c2a28", "#541418", "#2a060a"]); courbe(g, `M${X(144)} 128 C${X(148)} 170 ${X(146)} 220 ${X(140)} 262`, "rgba(30,4,6,.6)", 3); courbe(g, `M${X(141.500)} 128 C${X(145.500)} 170 ${X(143.500)} 220 ${X(137.500)} 262`, "rgba(255,200,176,.35)", 1.500); }
  const corps = "M68 104 H332 L336 244 C336 272 320 284 296 284 H104 C80 284 64 272 64 244 Z"; cuirPiece(g, corps, [64, 104, 336, 284]); couture(g, "M74 200 L73 244 C73 266 86 275 106 275 H294 C314 275 327 266 327 244 L326 200", "#ffe2b0", 1.700, [4.500, 3.400]);
  // rabat
  const rabat = "M60 112 C60 98 72 94 86 94 H314 C328 94 340 98 340 112 L338 176 C336 210 300 216 268 214 Q200 238 132 214 C100 216 64 210 62 176 Z"; cuirPiece(g, rabat, [60, 94, 340, 226], ["#e08c74", "#ac443a", "#7a2426", "#420c12"]);
  couture(g, "M69 114 C69 104 76 102.500 88 102.500 H312 C324 102.500 331 104 331 114 L329.500 174 C327 200 298 207 266 205.500 Q200 229 134 205.500 C102 207 73 200 70.500 174 Z", "#ffe2b0", 1.800, [4.500, 3.400]);
  dansForme(g, rabat, () => { for (const [d, e] of [["M96 98 Q100 112 92 128", 5], ["M308 98 Q300 116 310 132", 5]]) { courbe(g, d, "rgba(40,6,8,.25)", e); g.save(); g.translate(-3, 0); courbe(g, d, "rgba(255,206,180,.2)", e * .6); g.restore(); } });
  // médaillon : lettre ailée en laiton repoussé
  posee(g, ovale(200, 150, 47, 34), "#b87819", 7, 3, "rgba(30,4,4,.7)"); vol(g, ovale(200, 150, 47, 34), lineaire(g, 160, 118, 240, 184, ["#fff6c8", "#eab84e", "#a4660e", "#f0c463", "#8a520e"]), { flou: 6 }); perlage(g, ovale(200, 150, 42.500, 29.500), 2.600, 4.700); vol(g, ovale(200, 150, 38, 25.500), radial(g, 186, 138, 3, 200, 150, 42, ["#ffe9a0", "#e0a43a", "#9a5c12"]), { flou: 7, clair: null, creux: "rgba(80,36,0,.6)" });
  for (const [dx, dy, c1, c2] of [[.8, 1.800, "rgba(80,36,0,.75)", "rgba(80,36,0,.75)"], [0, 0, "#fff3bc", "#ffe08a"]]) { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) place(g, 200 + s * (12 + k) + dx, 150 - k * 4.500 + dy, s > 0 ? -.2 - k * .22 : PI + .2 + k * .22, () => remplir(g, `M0 -3 Q12 -6 ${22 - k * 3} 0 Q12 4 0 3 Z`, k % 2 ? c2 : c1)); remplir(g, rr(186 + dx, 142 + dy, 28, 19, 2), c1); } courbe(g, "M187 143 L200 154 L213 143 M187 160 L196 152 M213 160 L204 152", "rgba(110,56,4,.8)", 1.700);
  // sangles, boucles, passants
  for (const s of [-1, 1]) {
    const x = 200 + s * 84, sg = `M${x - 14} 96 H${x + 14} L${x + 13} 250 Q${x} 268 ${x - 13} 250 Z`; cuirPiece(g, sg, [x - 14, 96, x + 14, 264], ["#c06a58", "#8a302c", "#5e181c", "#30080c"], { flou: 7 }); for (const u of [-9.500, 9.500]) couture(g, `M${x + u} 98 V${Math.abs(u) > 5 ? 248 : 252}`, "#ffe2b0", 1.400, [4, 3]);
    boucle(g, x, 208, 44, 38); vol(g, rr(x - 3, 190, 6, 26, 3), orH(g, x - 3, x + 3), { flou: 2 }); for (const y of [228, 240]) { ellipse(g, x, y + .5, 2.800, 2.800, "rgba(255,190,160,.5)"); ellipse(g, x, y, 2.400, 2.400, "#1c0406"); } cuirPiece(g, rr(x - 18, 172, 36, 12, 4), [x - 18, 172, x + 18, 184], BORD, { flou: 4 });
  }
  // anneaux de la bandoulière
  for (const s of [-1, 1]) { const x = 200 + s * 141; courbe(g, ovale(x, 122, 10, 12), "rgba(60,24,0,.8)", 8); courbe(g, ovale(x, 122, 10, 12), "#d8a038", 5.500); g.save(); g.translate(-.6, -1); courbe(g, ovale(x, 122, 10, 12), "#fff0b4", 1.900); g.restore(); cuirPiece(g, rr(x - 10, 130, 20, 30, 5), [x - 10, 130, x + 10, 160], BORD, { flou: 5 }); bouleOr(g, x, 149, 4.500); }
}
const refletsSacoche = g => { reflet(g, 128, 112, 44, 6, .4, -.03); reflet(g, 184, 132, 14, 5, .85, -.4); };

// ------------------------------------------------------------------ Terrarium
const MOUSSE = ["#c4e87a", "#7cb845", "#4a8a34", "#255a24"];
function arete(g, a, b, e = 9) { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); trait(g, [[a[0] + .6, a[1] + 2], [b[0] + .6, b[1] + 2]], "rgba(40,18,0,.4)", e + 1); place(g, a[0], a[1], t, () => { trait(g, [[0, 0], [l, 0]], "rgba(70,30,0,.85)", e + 1.800); trait(g, [[0, 0], [l, 0]], "#b87a1e", e); trait(g, [[0, -Math.cos(t) * e * .12], [l, -Math.cos(t) * e * .12]], "#e8b248", e * .62); trait(g, [[0, -Math.sign(Math.cos(t) + .01) * e * .2], [l, -Math.sign(Math.cos(t) + .01) * e * .2]], "#fff3bc", e * .22); }); }
function fronde(g, x, y, l, a, courbure, n = 13) { // fougère
  const p = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; let X = 0, Y = 0; for (let i = 0; i < 12; i++) { const u = (i + .5) / 12 * t, q = a + courbure * u; X += Math.cos(q) * l * t / 12; Y += Math.sin(q) * l * t / 12; } return [x + X, y + Y, a + courbure * t]; });
  trait(g, p.map(q => q.slice(0, 2)), "#2c6a2c", 2.600); for (let k = 1; k <= n; k++) { const [u, v, q] = p[k], m = l * .3 * Math.sin(PI * (.22 + .74 * k / n)) + 2; for (const s of [-1, 1]) { feuilleT(g, u, v + 1, m + 1, q + s * 1.05, "rgba(10,50,20,.75)"); feuilleT(g, u, v, m, q + s * 1.05, s < 0 ? "#8fd05c" : "#58a844"); } }
}
function champignon(g, x, y, s, rot = 0) { place(g, x, y, rot, () => { const pied = "M-7 0 C-5 -12 -5 -20 -5 -28 H5 C5 -20 5 -12 8 0 Q0 5 -7 0 Z"; vol(g, pied, lineaire(g, -7, 0, 8, 0, ["#fffdf4", "#fff4de", "#c8ac84"]), { flou: 4 }); ellipse(g, 0, -25, 14, 4.500, "#e8cfa6"); const ch = "M-22 -25 C-22 -44 -10 -52 0 -52 C10 -52 22 -44 22 -25 Q0 -17 -22 -25 Z"; posee(g, ch, "#d8362e", 5, 3); vol(g, ch, radial(g, -7, -44, 1, 0, -34, 26, ["#ffa08c", "#e8443a", "#a81c20"]), { flou: 6, creux: "rgba(80,0,0,.6)", contour: "rgba(90,10,10,.8)" }); for (const [u, v, r] of [[-11, -36, 3.600], [0, -44, 3.400], [10, -37, 4], [-1, -31, 3.300], [-17, -28, 2.200], [16, -27, 2.200]]) { ellipse(g, u, v + .8, r, r * .85, "rgba(110,0,0,.5)"); ellipse(g, u, v, r, r * .85, "#fff8ea"); } }, s); }
function terrarium(g, fond) {
  const A = [66, 96], B = [130, 108], C = [270, 108], D = [334, 96], a = [66, 246], b = [130, 262], c = [270, 262], d = [334, 246], S = [200, 32], E = [118, 88], F = [282, 88];
  const ext = ligne([S, D, d, c, b, a, A]) + " Z", P = new Path2D(ext); posee(g, ext, "rgba(180,214,214,.5)", 10, 5, "rgba(20,40,40,.5)");
  if (fond) { g.save(); g.clip(P); g.globalAlpha = .75; g.drawImage(fond, 0, 0, W, H); g.restore(); }
  dansForme(g, ext, () => {
    g.fillStyle = lineaire(g, 60, 40, 340, 250, ["rgba(236,252,250,.8)", "rgba(200,232,228,.72)", "rgba(168,208,206,.8)"]); g.fillRect(0, 0, W, H);
    // arêtes du fond, vues à travers le verre
    for (const [p, q] of [[E, [118, 214]], [F, [282, 214]], [E, F], [S, E], [S, F], [A, E], [D, F]]) { trait(g, [p, q], "rgba(110,76,26,.5)", 5); trait(g, [p, q], "rgba(236,200,120,.65)", 2.600); }
    // plante à feuilles panachées et fougères
    for (const [x0, y0, x1, y1, l, t] of [[238, 200, 252, 92, 34, -1], [240, 200, 292, 116, 32, .1], [236, 200, 222, 118, 28, -2.2], [240, 200, 300, 156, 28, .5], [238, 200, 262, 142, 30, -.6]]) { courbe(g, `M${x0} ${y0} Q${x0} ${mel(y0, y1, .6)} ${x1} ${y1}`, "#3c7a3c", 3.200); place(g, x1, y1, t, () => { const f = `M${-l * .35} 0 C${-l * .4} ${-l * .56} ${l * .5} ${-l * .6} ${l * .75} 0 C${l * .5} ${l * .6} ${-l * .4} ${l * .56} ${-l * .35} 0 Z`; posee(g, f, "#3f9a5a", 4, 2, "rgba(10,40,20,.5)"); vol(g, f, radial(g, 0, -l * .2, 1, l * .1, 0, l * .7, ["#f8c4d0", "#e88aa4", "#4a9a5a", "#226a3c"]), { flou: 5, creux: "rgba(6,50,30,.55)", contour: "rgba(12,56,34,.75)" }); courbe(g, `M${-l * .3} 0 H${l * .62}`, "rgba(255,240,240,.85)", 1.600); for (const u of [-.05, .15, .35]) for (const s of [-1, 1]) courbe(g, `M${l * u} 0 L${l * (u + .16)} ${s * l * .26}`, "rgba(255,240,240,.55)", 1.100); }); }
    for (const [l, an, k] of [[84, -2.5, -.5], [92, -1.95, -.3], [100, -1.5, .3], [84, -1.05, .7], [60, -2.9, -.5], [58, -.6, .7]]) fronde(g, 122, 204, l, an, k);
    // couches : galets, charbon, sable, terre
    const h = hasard(11), sol = (x, y0) => y0 + Math.sin(x * .05) * 3 + Math.sin(x * .021 + 1) * 3, nappe = (y0, col) => remplir(g, ligne([[50, 300], ...Array.from({ length: 31 }, (_, k) => [50 + k * 10, sol(50 + k * 10, y0)]), [350, 300]]) + " Z", col);
    nappe(202, "#5a3820"); for (let k = 0; k < 150; k++) { const x = 60 + h() * 280; ellipse(g, x, sol(x, 206) + h() * 16, 1.500 + h() * 2, 1.200 + h(), h() < .5 ? "#7a5030" : "#38200f"); }
    nappe(222, "#e8c88a"); for (let k = 0; k < 160; k++) { const x = 60 + h() * 280; ellipse(g, x, sol(x, 224) + h() * 10, 1, .9, h() < .5 ? "#fff0c0" : "#b88a48"); } courbe(g, ligne(Array.from({ length: 31 }, (_, k) => [50 + k * 10, sol(50 + k * 10, 222)])), "rgba(60,30,10,.4)", 1.500);
    nappe(235, "#3c4048"); for (let k = 0; k < 90; k++) { const x = 60 + h() * 280; ellipse(g, x, sol(x, 238) + h() * 6, 2.600, 2, ["#5c626c", "#24272e", "#7a808a"][k % 3], h() * 3); }
    for (let k = 0; k < 120; k++) { const x = 58 + (k * 61 % 283) + h() * 5, y = 246 + (k % 3) * 7 + h() * 4; ellipse(g, x, y + 1, 6.800, 5, "rgba(40,30,20,.7)"); ellipse(g, x, y, 6.200, 4.500, ["#f4ece0", "#c8d0d4", "#d8b48c", "#a8b4b8", "#fffaf0"][Math.floor(h() * 5)]); ellipse(g, x - 1.800, y - 1.500, 2, 1.100, "rgba(255,255,255,.7)"); }
    // coussins de mousse
    for (const [x, y, rx, ry, s] of [[86, 208, 34, 17, 1], [314, 206, 34, 20, 2], [152, 208, 38, 15, 3], [254, 208, 44, 20, 4], [204, 212, 34, 12, 5]]) { const m = ovale(x, y, rx, ry); posee(g, m, MOUSSE[2], 5, 2); vol(g, m, radial(g, x - rx * .3, y - ry * .7, 2, x, y, rx, MOUSSE), { flou: 6, creux: "rgba(10,50,10,.6)", contour: "rgba(20,60,20,.6)" }); const q = hasard(40 + s); for (let k = 0; k < rx * 5; k++) { const t = q() * 6.28, r = Math.sqrt(q()), u = x + Math.cos(t) * r * rx, v = y + Math.sin(t) * r * ry; trait(g, [[u, v], [u + q() * 3 - 1.500, v - 2.500 - q() * 2.500]], MOUSSE[k % 4], 1.400); } }
    // succulente
    for (const [n, r, l, w] of [[9, 15, 12, 6.500], [7, 9, 10, 5.600], [5, 4, 7, 4.600]]) for (let k = 0; k < n; k++) { const t = k / n * 2 * PI + n; place(g, 272 + Math.cos(t) * r, 196 + Math.sin(t) * r * .62, t, () => { ellipse(g, 0, 1, l * .82, w + .8, "rgba(20,60,60,.65)"); ellipse(g, 0, 0, l * .76, w, lineaire(g, -l, 0, l, 0, ["#5fa89a", "#a8dcc8", "#f4a8b8"])); }); }
    champignon(g, 206, 212, 1.150, -.06); champignon(g, 172, 214, .72, -.16); champignon(g, 233, 214, .58, .18);
    // escargot
    place(g, 100, 196, 0, () => { const co = "M-20 8 C-24 2 -26 -8 -20 -12 C-14 -12 -14 -2 -8 0 H12 C20 2 22 8 22 9 Z"; vol(g, co, "#f0cfa0", { flou: 4 }); for (const x of [-22, -17]) { trait(g, [[x + 1, -10], [x - 1.500, -18]], "#c89a68", 2); ellipse(g, x - 1.500, -19, 2, 2, "#4a2c14"); } boule(g, 4, -6, 13, ["#ffd9a0", "#e0904a", "#9a4e1e", "#5e2a0c"]); const p = []; for (let k = 0; k <= 40; k++) { const t = k / 40, q = 11 * (1 - t * .9), w = t * 11; p.push([4 + Math.cos(w) * q, -6 + Math.sin(w) * q]); } trait(g, p, "rgba(90,36,8,.75)", 2.200); }, .95);
    // facettes de verre : chacune prend la lumière à sa façon
    remplir(g, ligne([A, B, b, a]) + " Z", lineaire(g, 66, 0, 130, 0, ["rgba(255,255,255,.34)", "rgba(255,255,255,.04)"])); remplir(g, ligne([C, D, d, c]) + " Z", lineaire(g, 270, 0, 334, 0, ["rgba(20,60,64,.04)", "rgba(20,60,64,.3)"]));
    remplir(g, ligne([S, A, B]) + " Z", "rgba(255,255,255,.3)"); remplir(g, ligne([S, B, C]) + " Z", "rgba(255,255,255,.12)"); remplir(g, ligne([S, C, D]) + " Z", "rgba(20,60,64,.2)");
    remplir(g, "M142 118 H170 L146 214 H142 Z M178 118 H188 L160 230 H150 Z", "rgba(255,255,255,.26)"); remplir(g, "M188 58 L196 58 L160 102 H146 Z", "rgba(255,255,255,.5)");
  });
  // socle et arêtes de laiton
  const socle = "M58 244 L130 260 H270 L342 244 L344 262 L274 284 H126 L56 262 Z"; posee(g, socle, "#c8902c", 8, 4); vol(g, socle, lineaire(g, 56, 0, 344, 0, [[0, "#8a520e"], [.2, "#e0a63c"], [.28, "#fff0b0"], [.36, "#d89a30"], [.6, "#f4cc6a"], [.74, "#b0701a"], [1, "#6c3d08"]]), { flou: 7 }); dansForme(g, socle, () => motif(g, brosse(), { alpha: .4 })); trait(g, [[62, 254], [128, 273], [272, 273], [338, 254]], "rgba(90,44,4,.7)", 2.200); trait(g, [[62, 255.500], [128, 274.500], [272, 274.500], [338, 255.500]], "rgba(255,246,206,.8)", 1.200); trait(g, [[127, 262], [127, 283]], "rgba(90,44,4,.6)", 1.600); trait(g, [[273, 262], [273, 283]], "rgba(90,44,4,.6)", 1.600);
  for (const [p, q] of [[A, a], [D, d], [B, b], [C, c], [A, B], [C, D], [B, C], [S, A], [S, D], [S, B], [S, C]]) arete(g, p, q);
  for (const [x, y] of [A, B, C, D]) bouleOr(g, x, y, 6.500);
  vol(g, "M182 44 C184 30 192 28 200 28 C208 28 216 30 218 44 Q200 52 182 44 Z", orH(g, 182, 218), { flou: 5 }); courbe(g, ovale(200, 21, 9, 8.500), "rgba(70,30,0,.85)", 7); courbe(g, ovale(200, 21, 9, 8.500), "#d8a038", 5); g.save(); g.translate(-.5, -.9); courbe(g, ovale(200, 21, 9, 8.500), "#fff0b4", 1.800); g.restore();
}
const refletsTerrarium = g => { refletV(g, 84, 150, 5, 34, .8); refletV(g, 318, 160, 3, 26, .5); reflet(g, 152, 82, 20, 4, .7, -.85); };

// ------------------------------------------------------------------ Assemblage
const decale = (peindre, dx, dy) => (g, fond) => { g.save(); g.translate(dx, dy); peindre(g, fond); g.restore(); }; // marge de 10 au bord de l'établi
export const PEINTURES_LOT7 = { mouton, cactus, toupie, flamant: decale(flamant, -1, 3), koala, cerfvolant, macrame, boitelettres: decale(boitelettres, 0, -2.5), sacoche, terrarium: decale(terrarium, 0, 1) };
const FINITIONS = {
  mouton: [{ volume: 8, liseré: .3 }], cactus: [{ volume: 7, grainForce: .02 }, refletsCactus], toupie: [{ volume: 7, grainForce: .03 }, refletsToupie], flamant: [{ volume: 6, grainForce: .02 }, refletsFlamant],
  koala: [{ volume: 10, liseré: .4 }, refletsKoala], cerfvolant: [{ volume: 6 }], macrame: [{ volume: 7, liseré: .3 }],
  boitelettres: [{ volume: 6, grainForce: .02 }, refletsBoite], sacoche: [{ volume: 8 }, refletsSacoche], terrarium: [{ volume: 5, grainForce: .02 }, refletsTerrarium]
};
export const DESSINS_LOT7 = Object.fromEntries(Object.entries(PEINTURES_LOT7).map(([id, peindre]) => [id, (g, chemin, fiche, fond) => {
  dansForme(g, chemin, () => peindre(g, fond));
  finition(g, chemin, FINITIONS[id][0]);
  dansForme(g, chemin, () => FINITIONS[id][1]?.(g));
}]));
