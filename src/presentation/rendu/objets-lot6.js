// Dessins des objets 71 à 80 (lot 6, 0.3.0), même style et mêmes outils que rendu/objets-prestige.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot6.js. Créations originales, aucune marque.
// Chaque silhouette est le contour de la PEINTURE : si on modifie un bord ici, la recalculer avec
// `python3 -I tools/silhouette-prestige.py moufles 8765 lot6`.
import { W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne, grainCuir, veinesBois, brosse, tissage, motif, reflet, couture } from "./peinture.js";
import { dansForme, finition, orH, orV, orR, vol, cercle, ovale, rr, ligne, boule, bouleOr, filOr, perlage, bez, fleurette, feuilleT, poils } from "./objets-prestige.js";
import { hasard } from "../../domain/util.js";

// ------------------------------------------------------------------ Outils communs
const PI = Math.PI;
const posee = (g, d, couleur, flou = 8, dy = 4, ombre = "rgba(30,12,0,.55)") => { g.save(); g.shadowColor = ombre; g.shadowBlur = flou; g.shadowOffsetY = dy; g.fillStyle = couleur; g.fill(typeof d === "string" ? new Path2D(d) : d); g.restore(); };
const place = (g, x, y, rot, dessin, sx = 1, sy = sx) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, sy); dessin(); g.restore(); };
// Boudin : trait épais avec bord foncé, ventre et filet de lumière.
function boudin(g, d, e, [fonce, moyen, clair], contour = "rgba(56,26,4,.7)") {
  courbe(g, d, contour, e + 2.4); courbe(g, d, fonce, e);
  g.save(); g.translate(-e * .07, -e * .09); courbe(g, d, moyen, e * .72); g.restore();
  g.save(); g.translate(-e * .16, -e * .2); courbe(g, d, clair, e * .24); g.restore();
}
// Joue rosie, fondue dans le poil.
const joue = (g, x, y, rx, ry, c = "255,112,124") => place(g, x, y, 0, () => ellipse(g, 0, 0, rx, rx, radial(g, 0, 0, 0, 0, 0, rx, [`rgba(${c},.78)`, `rgba(${c},.5)`, `rgba(${c},0)`])), 1, ry / rx);
// Reflet étiré en hauteur, aux bords fondus.
const refletV = (g, x, y, l, h, alpha, rot = 0) => reflet(g, x, y, h, l, alpha, rot + PI / 2);
const LAITON = ["#8a520e", "#dda53a", "#fff0b4"];

// ------------------------------------------------------------------ Moufles à flocons
// Jersey tricoté maille par maille : chaque maille est un petit V, sa couleur vient de la grille teinte(colonne, rang).
function jersey(g, x0, x1, y0, rangs, l, h, teinte) {
  const n = Math.ceil(Math.max(Math.abs(x0), Math.abs(x1)) / l);
  for (let j = 0; j < rangs; j++) for (let i = -n; i <= n; i++) {
    const x = i * l, y = y0 + j * h; if (x < x0 - l || x > x1 + l) continue;
    const [c, o] = teinte(i, j);
    for (const s of [-1, 1]) { trait(g, [[x + s * l * .4, y - h * .42 + .7], [x + s * l * .1, y + h * .42 + .7]], o, h * .6); trait(g, [[x + s * l * .4, y - h * .42], [x + s * l * .1, y + h * .42]], c, h * .5); }
  }
}
const LB = ["#2f63a8", "#17386c"], LC = ["#fff6e2", "#c9b594"], LR = ["#d8423c", "#8a1a22"];
// Étoile à huit branches des tricots nordiques.
const flocon = (i, j) => { const a = Math.max(Math.abs(i), Math.abs(j)), b = Math.min(Math.abs(i), Math.abs(j)); return (b >= 1 && b <= 3 && a - b >= 1 && a - b <= 4) || (a === 0); };
function moufle(g) {
  const main = "M-42 68 C-47 40 -55 -20 -51 -58 C-47 -92 -26 -112 0 -112 C26 -112 47 -92 51 -58 C54 -30 47 40 42 68 Z", pouce = "M38 50 C62 44 76 18 88 -4 C98 -24 92 -42 77 -44 C62 -46 54 -30 44 -10 Z";
  posee(g, pouce, LB[0]);
  dansForme(g, pouce, () => { g.fillStyle = LB[1]; g.fillRect(20, -60, 90, 130); g.save(); g.translate(66, 0); g.rotate(.44); jersey(g, -34, 34, -60, 24, 5.4, 5, (i, j) => j < 5 ? LC : j === 5 ? LR : (j % 4 === 1 && (i + (j % 8 === 1 ? 0 : 2)) % 4 === 0) ? LC : LB); g.restore(); });
  vol(g, pouce, "rgba(0,0,0,0)", { flou: 12, creux: "rgba(4,12,40,.75)", clair: "rgba(220,234,255,.5)", contour: "rgba(14,28,60,.75)" });
  posee(g, main, LB[0], 9, 3);
  dansForme(g, main, () => {
    g.fillStyle = LB[1]; g.fillRect(-70, -120, 140, 200);
    jersey(g, -56, 56, -110, 33, 5.7, 5.5, (i, j) => {
      const m = Math.abs(i);
      if (j < 3) return LC; if (j === 3) return LR;
      if (j >= 5 && j <= 19) return flocon(i, j - 12) || (m === 9 && (j - 12) % 4 === 0) || (m === 8 && (j - 12) % 4 === 0 && j !== 12) ? LC : LB;
      if (j === 21 || j === 28) return LC;
      if (j >= 22 && j <= 27) { const q = Math.abs(((i % 6) + 6) % 6 - 3); return j === 22 || j === 27 ? LR : q + Math.abs(j - 24.5) < 2.1 ? LC : LR; }
      return j > 29 && (i + j) % 2 ? LC : LB;
    });
    g.fillStyle = radial(g, -18, -52, 8, 4, -10, 104, ["rgba(255,255,255,.26)", "rgba(255,255,255,0)", "rgba(6,14,50,.42)"]); g.fillRect(-70, -120, 140, 200);
  });
  vol(g, main, "rgba(0,0,0,0)", { flou: 16, creux: "rgba(4,12,40,.7)", clair: "rgba(230,240,255,.55)", contour: "rgba(14,28,60,.75)" });
  // poignet en côtes, un peu resserré, bord festonné
  let poignet = "M-46 60 Q0 70 46 60 L47 104"; for (let k = 0; k < 10; k++) poignet += ` q-4.7 7 -9.4 0`; poignet += " Z";
  posee(g, poignet, "#f6ead0", 8, 3);
  dansForme(g, poignet, () => {
    for (const [y, h, c] of [[56, 60, "#f8edd6"], [74, 9, "#d8423c"], [89, 9, "#2f63a8"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-50, y); g.quadraticCurveTo(0, y + 9, 50, y); g.lineTo(50, y + h); g.quadraticCurveTo(0, y + h + 9, -50, y + h); g.fill(); }
    for (let k = 0; k < 10; k++) { const x = -47 + k * 9.4; g.fillStyle = lineaire(g, x, 0, x + 9.4, 0, [[0, "rgba(50,24,10,.6)"], [.22, "rgba(90,60,30,.1)"], [.42, "rgba(255,255,255,.4)"], [.7, "rgba(90,60,30,.06)"], [1, "rgba(50,24,10,.6)"]]); g.fillRect(x, 52, 9.4, 64); for (let y = 58; y < 112; y += 4.6) for (const s of [-1, 1]) trait(g, [[x + 4.7 + s * 3, y], [x + 4.7 + s * .5, y + 3]], "rgba(90,50,20,.26)", 1); }
  });
  vol(g, poignet, "rgba(0,0,0,0)", { flou: 10, creux: "rgba(60,30,10,.5)" });
}
function moufles(g) {
  // cordon torsadé et ses deux pompons
  const cordon = "M106 236 C110 292 168 292 200 264 C232 292 290 292 294 236";
  courbe(g, cordon, "rgba(50,16,10,.75)", 13.4); courbe(g, cordon, "#c23a36", 11.5);
  const p = bez("M106 236 C110 292 168 292 200 264 C232 292 290 292 294 236", 70);
  for (let k = 2; k < p.length - 2; k += 4) { const [x, y] = p[k], [u, v] = p[k + 2], a = Math.atan2(v - y, u - x); place(g, x, y, a + .85, () => { ellipse(g, 0, 0, 6.6, 2.3, k % 8 === 2 ? "#fff3dc" : "#ec6a5e"); trait(g, [[-6, 2.6], [6, 2.6]], "rgba(70,10,14,.5)", 1); }); }
  for (const s of [-1, 1]) place(g, 200 + s * 96, 125, s * .1, () => moufle(g), -s * 1.02, 1.02);
  for (const [x, y, c, o, cl] of [[183, 271, "#f6ead0", "#b39a74", "#ffffff"], [217, 271, "#2f63a8", "#17386c", "#8db4e8"]]) {
    ellipse(g, x, y + 1, 16, 16, o); const r = hasard(x);
    for (let k = 0; k < 420; k++) { const a = r() * 6.28, q = Math.sqrt(r()) * 14.5, d = a + (r() - .5) * .8; trait(g, [[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a) * q + Math.cos(d) * 3, y + Math.sin(a) * q + Math.sin(d) * 3]], r() < .3 ? o : r() < .6 ? c : cl, 1.1); }
    ellipse(g, x - 4, y - 5, 7, 6, "rgba(255,255,255,.16)");
  }
}

// ------------------------------------------------------------------ Pichet poule
const FAIENCE = ["#fffdf3", "#fbf1da", "#e8d2a8", "#b08a58"], OCRE = "#dc9330", BRIQUE = "#b9482c", OLIVE = "#6f8a3c", BLEUF = "#2f6d86";
// Coup de pinceau : goutte pleine au bout, translucide au départ, comme sur la faïence peinte à la main.
function touche(g, x, y, l, e, a, c) { place(g, x, y, a, () => { remplir(g, `M0 0 C${l * .3} ${-e * .5} ${l * .7} ${-e} ${l} 0 C${l * .7} ${e} ${l * .3} ${e * .5} 0 0 Z`, c); trait(g, [[l * .45, -e * .2], [l * .85, -e * .12]], "rgba(255,255,255,.35)", e * .2); }); }
function poule(g) {
  // anse : le panache de la queue, rayé au pinceau
  const anse = "M246 66 C292 26 358 56 350 122 C346 164 318 186 284 206";
  courbe(g, anse, "rgba(90,50,16,.75)", 27); courbe(g, anse, "#c9a672", 24.5); g.save(); g.translate(-1.5, -2); courbe(g, anse, "#f8ecd2", 19); g.restore();
  const pa = bez(anse, 60); for (let k = 4; k < 112; k += 5) { const [x, y] = pa[k], [u, v] = pa[k + 1], a = Math.atan2(v - y, u - x), c = [BRIQUE, OCRE, BLEUF][(k - 4) / 5 % 3]; for (const s of [-1, 1]) touche(g, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 13, 4.2, a + PI + s * .75, c); }
  g.save(); g.translate(-4, -5.5); courbe(g, anse, "rgba(255,255,255,.75)", 3); g.restore();
  // pied tourné
  const pied = "M132 254 H252 C254 264 264 270 268 280 Q194 294 118 280 C122 270 132 264 132 254 Z"; vol(g, pied, lineaire(g, 118, 0, 268, 0, ["#d8bb88", "#fffaea", "#f6e8c8", "#a88452"]), { flou: 8 });
  dansForme(g, pied, () => { courbe(g, "M116 274 Q194 288 270 274", BRIQUE, 4); for (let k = 0; k < 13; k++) ellipse(g, 130 + k * 10.6, 268 + 5 * (1 - ((k - 6) / 6) ** 2), 2.8, 2.2, BLEUF); });
  // crête, derrière le bec verseur
  const crete = "M112 48 C100 34 106 18 120 24 C122 10 142 8 146 22 C156 10 176 18 170 34 C184 34 184 50 172 56 L120 62 Z"; vol(g, crete, radial(g, 134, 22, 2, 142, 38, 42, ["#ff9a80", "#d8412e", "#8c1a16"]), { flou: 8, clair: "rgba(255,220,200,.8)" });
  // corps, cou et tête d'une seule pièce
  const corps = "M104 60 C110 40 136 36 156 42 C176 50 238 38 256 58 C262 96 300 124 306 172 C310 218 286 250 250 264 H138 C98 250 74 214 80 172 C84 142 104 122 106 98 C98 90 98 72 104 60 Z";
  posee(g, corps, FAIENCE[1], 9, 4);
  vol(g, corps, radial(g, 146, 128, 8, 184, 160, 142, FAIENCE), { flou: 24, creux: "rgba(110,62,16,.6)", clair: "rgba(255,255,255,.95)" });
  dansForme(g, corps, () => {
    // plumes du camail, en éventail sous la tête
    const r = hasard(6);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 11 + j; i++) { const u = (i + (j % 2) * .5) / (10 + j) * 2 - 1, y = 96 + j * 13 + (1 - u * u) * 12, x = 180 - j * 5 + u * (74 + j * 9); touche(g, x, y, 13 + r() * 3, 3.7, PI / 2 + u * -.42 + (r() - .5) * .16, [BRIQUE, OCRE, OLIVE, OCRE, BRIQUE][j]); }
    // bouquet du poitrail
    courbe(g, "M96 226 C120 238 150 246 192 244 C232 246 262 238 288 220", OLIVE, 2.4);
    for (const [x, y, a] of [[108, 231, -.9], [126, 237, .9], [146, 242, -.8], [168, 244, .8], [218, 244, -.9 + PI], [240, 242, .8 + PI], [262, 235, -.9 + PI], [278, 226, 3.9]]) feuilleT(g, x, y, 13, a, x % 4 ? OLIVE : "#8ea552");
    for (const [x, y, q, c] of [[98, 212, 10, BRIQUE], [134, 232, 8.5, BLEUF], [192, 242, 12, BRIQUE], [252, 233, 8.5, BLEUF], [288, 206, 9, OCRE]]) { fleurette(g, x, y + .8, q + 1, "rgba(80,30,10,.25)"); fleurette(g, x, y, q, c, "#ffe08a"); ellipse(g, x, y, 1.3, 1.3, "#7a3a12"); }
    for (const [x, y] of [[84, 186], [90, 172], [116, 252], [156, 256], [228, 257], [272, 250], [299, 184], [116, 216], [270, 216]]) ellipse(g, x, y, 1.9, 1.9, BLEUF);
  });
  // aile en relief : écailles puis trois rangs de rémiges
  const aile = "M118 172 C124 146 166 140 200 150 C236 158 268 158 296 150 C292 164 286 170 278 174 C284 176 288 176 290 177 C282 190 272 194 262 195 C266 198 268 199 270 201 C250 218 208 224 172 214 C136 206 112 194 118 172 Z";
  posee(g, aile, "#f4e2ba", 8, 4, "rgba(90,44,8,.6)"); vol(g, aile, radial(g, 156, 160, 6, 190, 180, 100, ["#fffaea", "#f6dfae", "#dca65a"]), { flou: 9, creux: "rgba(120,60,10,.55)", contour: "rgba(120,58,20,.75)", e: 1.8 });
  dansForme(g, aile, () => {
    for (const [d, c] of [["M204 156 C240 166 268 162 294 151 C288 172 250 180 208 172 Z", BRIQUE], ["M206 176 C240 184 268 180 288 178 C276 194 244 200 206 192 Z", BLEUF], ["M200 196 C228 202 250 202 268 201 C248 216 220 218 194 212 Z", OCRE]]) { remplir(g, d, c); ombreInterne(g, new Path2D(d), "rgba(255,246,220,.6)", 3, 1, 2); }
    for (const d of ["M212 164 C244 172 268 168 288 157", "M214 184 C240 190 262 188 280 182", "M206 204 C228 209 246 208 260 204"]) courbe(g, d, "rgba(255,246,220,.85)", 1.6);
    for (let i = 6; i >= 0; i--) for (let j = 0; j < 6; j++) { const x = 126 + i * 13 + (j % 2) * 6.5, y = 148 + j * 12.5; if (x > 212) continue; ellipse(g, x, y, 9.4, 9, "#7c3a16"); ellipse(g, x - .8, y - .4, 8.4, 8, (i + j) % 3 === 0 ? "#eeb95c" : (i + j) % 3 === 1 ? "#fff3d2" : "#e08f5a"); ellipse(g, x + 2.5, y, 2.2, 2, "#7c3a16"); }
  });
  ombreInterne(g, new Path2D(aile), "rgba(90,40,6,.5)", 8, -2, -4);
  // col du pichet : lèvre et intérieur sombre
  vol(g, ovale(210, 54, 47, 14), lineaire(g, 163, 0, 257, 0, ["#e6cda0", "#fffdf3", "#fbf1da", "#c2a06c"]), { flou: 4 }); ellipse(g, 210, 55, 39, 9.5, "#7a5226"); ellipse(g, 210, 57, 37, 7.5, "#3c220e"); courbe(g, ovale(210, 54, 43.5, 12), BRIQUE, 1.8);
  // tête : bec verseur, barbillons, œil
  for (const [x, y, rx, ry] of [[117, 112, 8.5, 14], [101, 109, 8, 13]]) { const b = ovale(x, y, rx, ry); vol(g, b, radial(g, x - 3, y - 5, 1, x, y, 15, ["#ff9a80", "#d8412e", "#8c1a16"]), { flou: 5 }); }
  const bec = "M112 66 C98 62 78 68 62 84 C74 88 84 88 92 92 C102 96 112 94 118 88 Z"; posee(g, bec, OCRE, 5, 3); vol(g, bec, lineaire(g, 0, 64, 0, 96, ["#ffd98a", "#eda233", "#a85e10"]), { flou: 7 }); courbe(g, "M68 83 C84 78 98 80 112 82", "rgba(110,50,4,.75)", 1.9); ellipse(g, 95, 72, 3, 1.3, "rgba(110,50,4,.7)", -.4);
  ellipse(g, 134, 66, 14, 14, "rgba(216,65,46,.3)"); ellipse(g, 134, 65, 10.5, 10.5, "#7a3412"); ellipse(g, 134, 65, 9.2, 9.2, "#f6b73e"); ellipse(g, 133.5, 65.5, 6, 6.2, "#1c0d06"); ellipse(g, 131.5, 62.8, 2.5, 2.5, "#ffffff"); ellipse(g, 136, 68, 1.2, 1.2, "rgba(255,255,255,.8)");
}
const refletsPoule = g => { refletV(g, 118, 150, 9, 30, .85, .35); refletV(g, 108, 196, 5, 16, .5, -.1); refletV(g, 278, 132, 7, 20, .55, -.5); reflet(g, 118, 26, 5, 3, .8); reflet(g, 146, 274, 14, 3, .6); reflet(g, 214, 146, 34, 5, .5, .1); };

// ------------------------------------------------------------------ Réveil à cloches
function reveil(g) {
  const X = 200, Y = 170;
  // poignée et marteau
  boudin(g, "M120 47 C126 9 274 9 280 47", 13, LAITON);
  vol(g, rr(194, 34, 12, 44, 4), orH(g, 193, 207), { flou: 4 }); vol(g, rr(181, 36, 38, 18, 8), lineaire(g, 0, 36, 0, 54, ["#ffffff", "#b8c0c8", "#5c6670"]), { flou: 5, contour: "rgba(30,36,44,.8)" });
  // pieds
  for (const s of [-1, 1]) place(g, X + s * 66, Y + 74, -s * .62, () => { vol(g, "M-13 -14 L13 -14 L8 22 H-8 Z", orH(g, -13, 13), { flou: 5 }); vol(g, rr(-10, 10, 20, 7, 3), orH(g, -10, 10), { flou: 3 }); bouleOr(g, 0, 27, 11.5); });
  // cloches
  for (const s of [-1, 1]) place(g, X + s * 77, 68, s * .66, () => {
    vol(g, rr(-7, 6, 14, 26, 3), orH(g, -7, 7), { flou: 3 });
    const cloche = "M-47 12 C-50 -14 -26 -36 0 -36 C26 -36 50 -14 47 12 Q0 22 -47 12 Z"; posee(g, cloche, "#b87819", 8, 4);
    vol(g, cloche, lineaire(g, -50, -10, 50, 6, [[0, "#7a470a"], [.14, "#c98b26"], [.3, "#ffe596"], [.37, "#fffbe2"], [.46, "#f6cb5c"], [.7, "#cf9128"], [.88, "#8e560f"], [1, "#d8a044"]]), { flou: 12 });
    dansForme(g, cloche, () => { motif(g, brosse(), { alpha: .35 }); courbe(g, "M-50 6 Q0 17 50 6", "rgba(90,44,4,.7)", 2); courbe(g, "M-50 8 Q0 19 50 8", "rgba(255,248,206,.9)", 1.3); courbe(g, "M-42 -13 Q0 -3 42 -13", "rgba(90,44,4,.35)", 1.4); });
    boule(g, 0, -37, 8.5, ["#fffbe0", "#ffdf86", "#d99b2c", "#7e480a"]);
  });
  // caisse émaillée et lunette en laiton
  posee(g, ovale(X, Y, 102), "#0f5a44", 12, 5, "rgba(20,14,0,.65)");
  vol(g, ovale(X, Y, 102), radial(g, X - 40, Y - 52, 6, X, Y, 104, [[0, "#b6f0d4"], [.3, "#4cc295"], [.72, "#1c8a65"], [1, "#0a4a38"]]), { flou: 14, creux: "rgba(0,30,22,.8)", clair: "rgba(220,255,240,.8)", contour: "rgba(6,40,30,.8)" });
  vol(g, ovale(X, Y, 86), lineaire(g, X - 62, Y - 62, X + 62, Y + 62, ["#fffbe0", "#f2c65a", "#a4660e", "#f0c463", "#7a470a"]), { flou: 6 });
  perlage(g, ovale(X, Y, 82.5), 2.8, 5.184);
  // cadran
  const cadran = ovale(X, Y, 77.5); vol(g, cadran, radial(g, X - 20, Y - 26, 6, X, Y, 80, ["#fffef8", "#fdf5e0", "#ecd8b0"]), { flou: 9, creux: "rgba(90,50,10,.6)", clair: null });
  dansForme(g, cadran, () => {
    cercle(g, X, Y, 73, "rgba(60,34,14,.75)", 1); cercle(g, X, Y, 67.5, "rgba(60,34,14,.75)", 1);
    for (let k = 0; k < 60; k++) { const a = k * PI / 30, q = k % 5 ? 0 : 1; trait(g, [[X + Math.cos(a) * 68, Y + Math.sin(a) * 68], [X + Math.cos(a) * 72.5, Y + Math.sin(a) * 72.5]], q ? "#b9382c" : "#4a2c14", q ? 3 : 1); }
    g.fillStyle = "#33200f"; g.font = "bold 18px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle";
    for (let k = 1; k <= 12; k++) { const a = k * PI / 6 - PI / 2; g.fillText(String(k), X + Math.cos(a) * 55, Y + 1.2 + Math.sin(a) * 55); }
    // guirlande peinte au centre
    cercle(g, X, Y, 40, "rgba(28,138,101,.35)", 1); for (let k = 0; k < 12; k++) { const a = k * PI / 6 + PI / 12; for (const s of [-1, 1]) feuilleT(g, X + Math.cos(a) * 34, Y + Math.sin(a) * 34, 7.5, a + s * 1.25, "#6fb894"); fleurette(g, X + Math.cos(a) * 34, Y + Math.sin(a) * 34, 4, k % 2 ? "#f0a08c" : "#f6cf7a", "#fff8e6"); }
  });
  // aiguilles : heure et minute bleuies, aiguille de sonnerie en laiton
  const aiguille = (a, l, e, c) => { for (const [dx, dy, t] of [[1.5, 3, "rgba(50,26,6,.35)"], [0, 0, c]]) place(g, X + dx, Y + dy, a, () => { trait(g, [[-12, 0], [l * .5, 0]], t, e); remplir(g, `M${l * .42} 0 C${l * .5} ${-e * 1.9} ${l * .66} ${-e * 1.9} ${l} 0 C${l * .66} ${e * 1.9} ${l * .5} ${e * 1.9} ${l * .42} 0 Z`, t); if (!dx) trait(g, [[-8, -e * .24], [l * .46, -e * .24]], "rgba(190,220,255,.7)", e * .22); }); };
  place(g, X, Y, 2.2, () => { trait(g, [[-6, 0], [30, 0]], "#c08522", 2.6); remplir(g, "M28 -4 L40 0 L28 4 Z", "#c08522"); });
  aiguille(PI / 6 * 10.13 - PI / 2, 38, 4.4, "#22344f"); aiguille(PI / 30 * 7.7 - PI / 2, 60, 3.4, "#22344f");
  bouleOr(g, X, Y, 6.5);
}
const refletsReveil = g => {
  dansForme(g, ovale(200, 170, 77.5), () => { g.fillStyle = lineaire(g, 140, 100, 214, 196, ["rgba(255,255,255,.34)", "rgba(255,255,255,.08)", "rgba(255,255,255,0)"]); g.fill(new Path2D("M126 176 C120 130 156 94 208 94 C168 112 146 138 140 196 Z")); });
  refletV(g, 122, 116, 5, 20, .75, .75); refletV(g, 284, 214, 5, 18, .4, .6);
};

// ------------------------------------------------------------------ Pingouin en peluche
const MARINE = ["#9dbbe0", "#567cae", "#36567f", "#1b2d49"], TM = ["#b4cdec", "#6f94c4", "#3f6190", "#24395a"], NEIGE = ["#ffffff", "#fbf6ee", "#ddd0c0"], TNE = ["#ffffff", "#fff9f0", "#d8c8b6"], ORANGE = ["#ffd08a", "#f79a35", "#d26c14", "#8a3c06"], TO = ["#ffd9a0", "#f7a548", "#c96412"];
function oeilBrode(g, x, y, r, iris) {
  ellipse(g, x, y + 1.2, r + 2.4, r + 3, "rgba(40,30,50,.35)"); ellipse(g, x, y, r, r * 1.08, "#17101a"); ellipse(g, x, y + r * .16, r * .82, r * .84, radial(g, x, y + r * .7, 1, x, y, r, iris)); ellipse(g, x, y, r * .5, r * .56, "#0c070e");
  ellipse(g, x - r * .32, y - r * .42, r * .32, r * .37, "#ffffff"); ellipse(g, x + r * .32, y + r * .46, r * .16, r * .18, "rgba(255,255,255,.9)");
}
function pingouin(g) {
  const o = { flou: 16, creux: "rgba(6,14,40,.65)", clair: "rgba(210,226,250,.5)", contour: "rgba(14,24,48,.7)" }, oo = { flou: 10, creux: "rgba(110,40,0,.55)", clair: "rgba(255,240,200,.7)", contour: "rgba(110,44,8,.7)" };
  // pattes palmées
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, pied = `M${X(16)} 268 C${X(20)} 252 ${X(74)} 250 ${X(92)} 266 C${X(104)} 276 ${X(98)} 288 ${X(84)} 286 C${X(78)} 292 ${X(66)} 291 ${X(60)} 287 C${X(52)} 292 ${X(42)} 291 ${X(36)} 287 C${X(24)} 288 ${X(14)} 282 ${X(16)} 268 Z`;
    posee(g, pied, ORANGE[1]); vol(g, pied, radial(g, X(56) - 10, 262, 3, X(56), 272, 46, ORANGE), oo); poils(g, pied, [Math.min(X(12), X(104)), 252, Math.max(X(12), X(104)), 292], 220, () => PI / 2 + s * -.5, TO, { l: 8 });
    for (const k of [42, 66]) courbe(g, `M${X(k)} 276 Q${X(k + 3)} 282 ${X(k + 1)} 288`, "rgba(120,46,4,.7)", 1.9);
  }
  // ailerons
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, aile = `M${X(86)} 116 C${X(122)} 118 ${X(158)} 160 ${X(168)} 204 C${X(172)} 226 ${X(152)} 232 ${X(138)} 218 C${X(118)} 210 ${X(96)} 194 ${X(84)} 176 Z`;
    vol(g, aile, radial(g, X(118) - 10, 150, 4, X(124), 172, 74, MARINE), o); poils(g, aile, [Math.min(X(80), X(172)), 114, Math.max(X(80), X(172)), 230], 420, () => PI / 2 - s * .75, TM, { l: 10, graine: 7 + s });
  }
  // corps tout rond, houppette
  for (const [x, a] of [[193, -.5], [207, .5], [200, 0]]) place(g, x, 30, a, () => vol(g, "M-7 8 C-10 -4 -6 -14 1 -20 C7 -12 10 -2 7 8 Z", "#4a6d9c", { ...o, flou: 5 }));
  const corps = "M200 18 C258 18 288 56 298 118 C312 190 298 274 200 278 C102 274 88 190 102 118 C112 56 142 18 200 18 Z";
  posee(g, corps, MARINE[1], 10, 4); vol(g, corps, radial(g, 160, 74, 8, 200, 150, 150, MARINE), o); poils(g, corps, [92, 16, 308, 280], 1500, (x, y) => Math.atan2(y - 70, (x - 200) * .8), TM, { l: 11 });
  // plastron et masque blancs
  const blanc = "M200 74 C186 44 138 44 128 88 C122 116 136 132 146 142 C122 164 112 196 120 226 C128 258 162 270 200 270 C238 270 272 258 280 226 C288 196 278 164 254 142 C264 132 278 116 272 88 C262 44 214 44 200 74 Z";
  g.save(); g.shadowColor = "rgba(8,16,40,.5)"; g.shadowBlur = 8; remplir(g, blanc, "#fff"); g.restore();
  remplir(g, blanc, radial(g, 172, 160, 10, 200, 176, 120, NEIGE)); poils(g, blanc, [112, 46, 288, 272], 1100, (x, y) => Math.atan2(y - (y < 140 ? 96 : 150), x - 200) + .2, TNE, { l: 10, a: .75, graine: 9 });
  const lis = hasard(21); for (const [x0, y0, x1, y1, a0] of [[128, 88, 146, 142, PI], [146, 142, 120, 226, PI], [120, 226, 200, 270, PI * .7], [272, 88, 254, 142, 0], [254, 142, 280, 226, 0], [280, 226, 200, 270, PI * .3]]) for (let k = 0; k < 34; k++) { // lisière : le blanc mord sur le bleu
    const t = lis(), m = Math.sin(t * PI) * (Math.abs(y1 - y0) < 50 ? 14 : 5), sx = x0 < 200 || x1 < 200 && x0 < 201 ? -1 : 1, x = x0 + (x1 - x0) * t + sx * m, y = y0 + (y1 - y0) * t + (Math.abs(y1 - y0) < 50 ? m * .5 : 0), a = a0 + (lis() - .5) * .9; trait(g, [[x - Math.cos(a) * 5, y - Math.sin(a) * 5], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]], lis() < .7 ? "#fffaf2" : "#e4d8ca", 1.3); }
  ombreInterne(g, new Path2D(corps), "rgba(6,14,40,.5)", 16, -3, -6);
  couture(g, "M200 178 V262", "rgba(170,146,124,.8)", 1.5, [4, 3.5]);
  // yeux, joues, bec en feutrine
  for (const s of [-1, 1]) { const x = 200 + s * 36; joue(g, 200 + s * 57, 122, 19, 13); oeilBrode(g, x, 94, 13.5, ["#8cc0ea", "#3a6ea8", "#142a4c"]); courbe(g, `M${x - 10} ${74 - s * 2} Q${x} 67 ${x + 10} ${74 + s * 2}`, "rgba(60,72,104,.6)", 2.6); }
  const bas = "M182 116 C186 134 194 140 200 140 C206 140 214 134 218 116 Z", haut = "M174 112 C180 98 192 96 200 96 C208 96 220 98 226 112 C216 122 184 122 174 112 Z";
  vol(g, bas, "#c9611a", { ...oo, flou: 5 }); posee(g, haut, ORANGE[1], 4, 2); vol(g, haut, radial(g, 192, 101, 2, 200, 110, 30, ORANGE), { ...oo, flou: 6 }); poils(g, haut, [172, 94, 228, 122], 70, (x) => (x < 200 ? PI - .3 : .3), TO, { l: 6, a: .4 }); for (const s of [-1, 1]) ellipse(g, 200 + s * 6, 104, 1.4, 1.1, "rgba(110,44,4,.7)");
  // nœud papillon à pois
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, d = `M${X(4)} 158 C${X(22)} 138 ${X(48)} 132 ${X(58)} 140 C${X(62)} 152 ${X(62)} 172 ${X(58)} 182 C${X(46)} 188 ${X(22)} 180 ${X(4)} 166 Z`;
    posee(g, d, "#d23a34", 7, 4); vol(g, d, lineaire(g, 0, 134, 0, 186, ["#f4675a", "#d23a34", "#8c161e"]), { flou: 8, creux: "rgba(70,0,10,.6)", clair: "rgba(255,210,200,.7)" });
    dansForme(g, d, () => { for (const [x, y] of [[24, 151], [40, 145], [54, 154], [36, 162], [50, 171], [22, 168], [37, 178]]) ellipse(g, X(x), y, 3.7, 3.7, "#fff4de"); for (const [y, Y] of [[158, 148], [162, 162], [166, 176]]) courbe(g, `M${X(6)} ${y} Q${X(18)} ${(y + Y) / 2} ${X(30)} ${Y}`, "rgba(80,0,10,.45)", 1.8); });
  }
  posee(g, rr(188, 149, 24, 26, 9), "#d23a34", 5, 2); vol(g, rr(188, 149, 24, 26, 9), radial(g, 196, 156, 1, 200, 162, 17, ["#ff8a7a", "#d83c36", "#96181f"]), { flou: 6 });
  // petit poisson brodé
  place(g, 240, 232, -.15, () => { const p = "M-15 0 C-8 -10 6 -10 13 -2 L22 -8 V8 L13 2 C6 10 -8 10 -15 0 Z"; vol(g, p, lineaire(g, 0, -9, 0, 9, ["#8adbd4", "#3aa6a4", "#1f7276"]), { flou: 4 }); couture(g, p, "#f2fffa", 1.1, [2.5, 2.2]); ellipse(g, -8, -2, 1.7, 1.7, "#123a40"); courbe(g, "M-1 -6 Q3 0 -1 6", "rgba(240,255,250,.8)", 1.2); });
}
const refletsPingouin = g => { reflet(g, 158, 38, 26, 9, .35, -.5); };

// ------------------------------------------------------------------ Flacon de parfum
function parfum(g, fond) {
  // poire en caoutchouc gainée de crochet, tuyau et pampille
  boudin(g, "M176 78 C222 52 292 48 314 92", 13, ["#7e1f3e", "#c4486c", "#ffb4c6"], "rgba(60,6,24,.8)");
  const tuyau = bez("M176 78 C222 52 292 48 314 92", 60); for (let k = 3; k < 58; k += 3) { const [x, y] = tuyau[k], [u, v] = tuyau[k + 1], a = Math.atan2(v - y, u - x) + PI / 2 + .35; trait(g, [[x - Math.cos(a) * 6, y - Math.sin(a) * 6], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], "rgba(70,8,28,.5)", 1.3); }
  // pampille de soie
  const gland = "M306 214 L334 214 C338 236 344 262 347 280 Q320 292 293 280 C296 262 302 236 306 214 Z"; posee(g, gland, "#d9a54c", 6, 3); vol(g, gland, lineaire(g, 294, 0, 346, 0, ["#a06a1c", "#f3cf7e", "#ffedb8", "#d59c3c", "#8a5412"]), { flou: 7 });
  dansForme(g, gland, () => { for (let k = -8; k <= 8; k++) trait(g, [[320 + k * 1.6, 212], [320 + k * 3.3, 290]], k % 2 ? "rgba(96,50,6,.5)" : "rgba(255,248,214,.6)", 1.1); });
  vol(g, rr(305, 206, 30, 12, 5), lineaire(g, 305, 0, 335, 0, ["#7e1f3e", "#e87a98", "#a83358", "#5e1230"]), { flou: 4 });
  const poire = "M320 84 C352 84 372 114 370 146 C368 180 346 206 320 206 C294 206 272 180 270 146 C268 114 288 84 320 84 Z";
  posee(g, poire, "#c4486c", 9, 4); vol(g, poire, radial(g, 304, 118, 4, 322, 148, 66, ["#ffc6d4", "#e2708f", "#b03a60", "#5e1230"]), { flou: 14, creux: "rgba(60,0,24,.65)", clair: "rgba(255,226,234,.7)" });
  dansForme(g, poire, () => { // filet croisé qui épouse le volume
    for (const s of [-1, 1]) for (let k = -6; k <= 6; k++) { const p = []; for (let i = 0; i <= 30; i++) { const v = i / 30, u = k * .26 + s * (v - .5) * 1.5, l = Math.sin(PI * (.04 + v * .92)) ** .6 * 52; if (Math.abs(u) <= 1.05) p.push([320 + Math.sin(u * PI / 2) * l, 84 + v * 122]); } if (p.length > 1) { trait(g, p.map(([x, y]) => [x + .7, y + 1.2]), "rgba(60,0,24,.5)", 2.2); trait(g, p, "#ffe3b0", 1.7); } }
  });
  vol(g, ovale(320, 87, 15, 7), orH(g, 305, 335), { flou: 4 });
  g.save(); g.translate(-8, 0);
  // flacon taillé : biseaux, table, liqueur rosée
  const flacon = "M52 150 L82 118 H238 L268 150 V256 L240 286 H80 L52 256 Z", P = new Path2D(flacon);
  posee(g, flacon, "rgba(200,130,150,.55)", 12, 5, "rgba(60,20,40,.6)");
  if (fond) { g.save(); g.clip(P); g.globalAlpha = .7; g.drawImage(fond, 0, 0, W, H); g.restore(); }
  dansForme(g, flacon, () => {
    g.fillStyle = lineaire(g, 0, 118, 0, 286, ["rgba(238,248,255,.86)", "rgba(216,232,244,.8)", "rgba(190,214,232,.84)"]); g.fillRect(40, 110, 240, 180);
    // liqueur
    g.fillStyle = lineaire(g, 0, 160, 0, 286, ["rgba(255,186,170,.95)", "rgba(244,124,136,.94)", "rgba(196,58,96,.95)"]); g.beginPath(); g.moveTo(40, 162); g.quadraticCurveTo(160, 172, 280, 162); g.lineTo(280, 290); g.lineTo(40, 290); g.fill();
    // biseaux : chaque facette prend la lumière à sa façon
    const T = [[82, 158], [98, 142], [222, 142], [238, 158], [238, 246], [222, 262], [98, 262], [82, 246]], B = [[52, 150], [82, 118], [238, 118], [268, 150], [268, 256], [240, 286], [80, 286], [52, 256]], tons = ["rgba(255,255,255,.78)", "rgba(255,255,255,.5)", "rgba(90,60,90,.16)", "rgba(90,30,70,.34)", "rgba(80,10,50,.42)", "rgba(90,14,50,.36)", "rgba(255,226,230,.25)", "rgba(255,255,255,.42)"];
    for (let k = 0; k < 8; k++) { const n = (k + 1) % 8; remplir(g, ligne([B[k], B[n], T[n], T[k]]) + " Z", tons[k]); trait(g, [B[k], T[k]], "rgba(255,255,255,.85)", 1.3); trait(g, [[B[k][0] + 1, B[k][1] + 1.2], [T[k][0] + 1, T[k][1] + 1.2]], "rgba(110,40,70,.3)", 1); }
    // pointes de diamant taillées sur les flancs, en haut et en bas
    const pointe = (x, y, a, b) => { remplir(g, `M${x - a} ${y} L${x} ${y - b} L${x} ${y} Z`, "rgba(255,255,255,.75)"); remplir(g, `M${x + a} ${y} L${x} ${y - b} L${x} ${y} Z`, "rgba(255,255,255,.3)"); remplir(g, `M${x - a} ${y} L${x} ${y + b} L${x} ${y} Z`, "rgba(120,30,70,.2)"); remplir(g, `M${x + a} ${y} L${x} ${y + b} L${x} ${y} Z`, "rgba(110,16,60,.36)"); };
    for (let k = 0; k < 6; k++) { pointe(67, 168 + k * 14.3, 8, 6.5); pointe(253, 168 + k * 14.3, 8, 6.5); }
    for (let k = 0; k < 8; k++) { pointe(104 + k * 16, 274, 7.5, 6.5); pointe(104 + k * 16, 130, 7.5, 6.5); }
    remplir(g, ligne(T) + " Z", "rgba(255,255,255,.14)"); trait(g, [...T, T[0]], "rgba(255,255,255,.9)", 1.7); trait(g, [...T, T[0]].map(([x, y]) => [x + 1.2, y + 1.4]), "rgba(120,40,70,.35)", 1);
    courbe(g, "M82 164 Q160 172 238 164", "rgba(255,255,255,.8)", 1.6); courbe(g, "M82 167 Q160 175 238 167", "rgba(180,40,80,.35)", 1.6);
    trait(g, [[164, 118], [170, 252]], "rgba(255,255,255,.55)", 3); // tube plongeur
    for (const [x, y, r] of [[96, 184, 2.6], [226, 200, 2], [104, 240, 2], [222, 236, 3], [214, 180, 1.6]]) { ellipse(g, x, y, r, r, "rgba(255,255,255,.4)"); ellipse(g, x - r * .3, y - r * .3, r * .4, r * .4, "#fff"); }
  });
  vol(g, flacon, "rgba(0,0,0,0)", { flou: 9, creux: "rgba(110,20,60,.45)", clair: "rgba(255,255,255,.95)", contour: "rgba(96,40,70,.75)", e: 1.5 });
  // médaillon : une violette sur porcelaine
  posee(g, ovale(160, 212, 41, 36), "#b87819", 8, 3, "rgba(90,10,40,.7)"); vol(g, ovale(160, 212, 41, 36), lineaire(g, 120, 178, 200, 246, ["#fff2bc", "#e0a638", "#a4660e", "#f0c463"]), { flou: 5 }); perlage(g, ovale(160, 212, 37.5, 32.5), 2.4, 4.42);
  vol(g, ovale(160, 212, 33.5, 28.5), radial(g, 150, 202, 3, 160, 212, 36, ["#ffffff", "#fff8ee", "#ecd9c8"]), { flou: 5, clair: null });
  courbe(g, "M160 216 C160 226 156 232 150 236", "#5f8a4a", 2.4); feuilleT(g, 157, 226, 17, .1, "#6f9f58"); feuilleT(g, 157, 228, 17, PI - .15, "#86b46a");
  for (const [a, l, e, c] of [[-2.25, 14, 7.5, "#7a4fc0"], [-.890, 14, 7.5, "#7a4fc0"], [PI - .2, 14, 6.8, "#9a70dc"], [.2, 14, 6.8, "#9a70dc"], [PI / 2, 13, 8.5, "#b28cf0"]]) { ellipse(g, 160 + Math.cos(a) * l * .55, 208 + Math.sin(a) * l * .55 + .8, l * .56, e * .72, "rgba(50,20,100,.35)", a); ellipse(g, 160 + Math.cos(a) * l * .55, 208 + Math.sin(a) * l * .55, l * .54, e * .68, c, a); trait(g, [[160 + Math.cos(a) * 3, 208 + Math.sin(a) * 3], [160 + Math.cos(a) * l * .8, 208 + Math.sin(a) * l * .8]], "rgba(60,24,120,.4)", .9); }
  ellipse(g, 160, 209, 2.8, 2.4, "#ffcf4a"); ellipse(g, 160, 211, 1.3, 1.6, "#e07a1c");
  // col et tête du vaporisateur
  vol(g, "M130 120 L136 106 H184 L190 120 Q160 127 130 120 Z", orH(g, 130, 190), { flou: 5 }); vol(g, rr(140, 92, 40, 17, 4), orH(g, 140, 180), { flou: 4 }); for (let k = 0; k < 9; k++) trait(g, [[143.5 + k * 4.1, 95], [143.5 + k * 4.1, 106]], "rgba(96,46,4,.45)", 1.2);
  vol(g, rr(108, 70, 46, 14, 5), orV(g, 70, 84), { flou: 4 }); vol(g, rr(98, 66, 15, 22, 5), orV(g, 66, 88), { flou: 4 }); ellipse(g, 100.5, 77, 1.8, 3.8, "#4a2404");
  vol(g, "M146 94 V74 Q146 60 160 60 Q174 60 174 74 V94 Z", orH(g, 146, 174), { flou: 5 }); vol(g, rr(170, 70, 18, 16, 5), orV(g, 70, 86), { flou: 4 });
  vol(g, ovale(160, 60, 17, 5.5), orH(g, 143, 177), { flou: 3 }); boule(g, 160, 43, 14.5, ["#ffffff", "#ffd9e2", "#e58aa4", "#96385a"], "rgba(90,20,50,.7)"); for (let k = 0; k < 6; k++) { const a = k * PI / 3 + .4; trait(g, [[160, 43], [160 + Math.cos(a) * 13, 43 + Math.sin(a) * 13]], "rgba(255,255,255,.5)", 1.1); } ellipse(g, 155, 37, 4.5, 3.2, "#ffffff", -.5);
  g.restore();
}
const refletsParfum = g => { refletV(g, 300, 118, 9, 18, .8, .4); g.translate(-8, 0); remplir(g, "M92 156 L104 150 L98 240 L90 238 Z", "rgba(255,255,255,.4)"); remplir(g, "M216 150 L226 156 L224 172 L212 176 Z", "rgba(255,255,255,.35)"); };

// ------------------------------------------------------------------ Ruche en paille
function abeille(g, x, y, s, rot, miroir = 1) {
  place(g, x, y, rot, () => {
    ellipse(g, 1, 5, 17, 9, "rgba(60,26,0,.35)");
    for (const [dx, a, l] of [[-2, -1.95, 17], [4, -1.25, 19]]) { ellipse(g, dx + Math.cos(a) * 12, -4 + Math.sin(a) * 11, l * .68, 7, "rgba(50,80,110,.55)", a); ellipse(g, dx + Math.cos(a) * 12, -4 + Math.sin(a) * 11, l * .62, 6, "rgba(236,248,255,.92)", a); trait(g, [[dx + Math.cos(a) * 3, -4 + Math.sin(a) * 3], [dx + Math.cos(a) * 20, -4 + Math.sin(a) * 19]], "rgba(90,130,160,.6)", .8); }
    const c = "M-17 1 C-15 -9 -2 -11 8 -8 C14 -6 16 -2 16 1 C16 6 10 9 2 9 C-8 10 -15 7 -17 1 Z"; vol(g, c, lineaire(g, 0, -9, 0, 9, ["#ffe58a", "#f6b526", "#b87208"]), { flou: 4, contour: "rgba(50,20,0,.85)" });
    dansForme(g, c, () => { for (const k of [-11, -4, 3]) courbe(g, `M${k} -12 Q${k + 3} 0 ${k} 12`, "#2e180a", 3.4); }); ellipse(g, 14, -1, 7.5, 7, "#2e180a"); ellipse(g, 13, -2, 5.8, 5, "#6a4220"); ellipse(g, 17, -2, 2.1, 2.5, "#120804"); ellipse(g, 17.5, -3, .9, .9, "#fff");
    courbe(g, "M17 -7 Q20 -13 24 -12 M14 -8 Q15 -15 20 -16", "#2e180a", 1.5);
  }, s * miroir, s);
}
function marguerite(g, x, y, r, c = "#ffffff", coeur = ["#fff0a0", "#f4b92a", "#b4700c"], n = 13) { for (const [dy, t] of [[1.3, "rgba(40,30,20,.4)"], [0, c]]) for (let k = 0; k < n; k++) { const a = k * PI * 2 / n; ellipse(g, x + Math.cos(a) * r * .62, y + dy + Math.sin(a) * r * .62, r * .42, r * .19, t, a); if (!dy) trait(g, [[x + Math.cos(a) * r * .4, y + Math.sin(a) * r * .4], [x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .85]], "rgba(120,110,130,.3)", .7); } boule(g, x, y, r * .32, coeur, "rgba(110,60,0,.6)"); }
function lavande(g, x, y, l, a) { place(g, x, y, a, () => { trait(g, [[0, 0], [0, -l]], "#5f8246", 2.2); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const q = 6.8 - k * .5; ellipse(g, s * (4.8 - k * .4), -l + 22 - k * 6.2, q * .62, q * .85, k % 2 ? "#7a56b4" : "#9676d2", s * .5); ellipse(g, s * (4.3 - k * .4) - .6, -l + 20.5 - k * 6.2, q * .28, q * .4, "#cdb6f2", s * .5); } }); }
function ruche(g) {
  // plateau de bois
  vol(g, "M88 270 H118 L114 289 H92 Z", "#7a4622", { flou: 5 }); vol(g, "M282 270 H312 L308 289 H286 Z", "#7a4622", { flou: 5 });
  const plateau = rr(48, 252, 304, 21, 7); vol(g, plateau, "#a8683a", { flou: 7 }); dansForme(g, plateau, () => { g.globalAlpha = .9; g.drawImage(veinesBois("#b0703e"), 0, 0, W, H); g.globalAlpha = 1; g.fillStyle = lineaire(g, 0, 252, 0, 274, ["rgba(255,226,170,.5)", "rgba(80,30,0,0)", "rgba(50,16,0,.5)"]); g.fillRect(40, 250, 320, 30); }); vol(g, plateau, "rgba(0,0,0,0)", { flou: 6 });
  // houppe de paille au sommet
  for (const [x0, a] of [[-10, -.5], [10, .5], [-5, -.22], [5, .22], [0, 0]]) place(g, 200 + x0, 42, a, () => { const d = "M-6 8 C-8 -6 -9 -18 -5 -28 H5 C9 -18 8 -6 6 8 Z"; vol(g, d, orH(g, -8, 8), { flou: 4 }); for (const k of [-3, 0, 3]) trait(g, [[k * .8, 4], [k * 1.3, -26]], "rgba(110,60,6,.5)", 1); });
  // boudins de paille cousus, de bas en haut
  const paille = new Path2D(), L = [50, 77, 97, 111, 120, 126, 129, 129, 126, 121], rand = hasard(31);
  for (let k = L.length - 1; k >= 0; k--) {
    const w = L[k], y = 48 + k * 21.5, f = 5 + w * .06, d = `M${200 - w + 6} ${y - 10} Q200 ${y - 10 + f} ${200 + w - 6} ${y - 10} C${200 + w + 6} ${y - 8} ${200 + w + 6} ${y + 14} ${200 + w - 7} ${y + 14} Q200 ${y + 14 + f} ${200 - w + 7} ${y + 14} C${200 - w - 6} ${y + 14} ${200 - w - 6} ${y - 8} ${200 - w + 6} ${y - 10} Z`;
    paille.addPath(new Path2D(d)); vol(g, d, lineaire(g, 0, y - 10, 0, y + 20, ["#ffeaa6", "#f1c35c", "#d0912c", "#8a5412"]), { flou: 6, creux: "rgba(90,40,0,.55)", contour: "rgba(84,42,6,.7)" });
    dansForme(g, d, () => {
      for (let i = 0; i < w * 1.3; i++) { const x = 200 + (rand() * 2 - 1) * w, u = (x - 200) / w, yy = y - 8 + rand() * 20 + f * .55 * (1 - u * u), l = 9 + rand() * 16; trait(g, [[x, yy], [x + l, yy - u * f * .1 * l / 9]], rand() < .5 ? "rgba(255,246,196,.6)" : "rgba(130,74,10,.4)", .8 + rand() * .7); }
      const n = Math.round(w / 6.5); for (let i = 0; i <= n; i++) { const a = (i / n - .5) * PI + (k % 2) * .06, x = 200 + Math.sin(a) * w, u = Math.sin(a), yy = y + f * .55 * (1 - u * u); trait(g, [[x - 4.5, yy - 11], [x + 4.5, yy + 15]], "rgba(84,42,6,.65)", 4.6 * Math.max(.45, Math.cos(a))); trait(g, [[x - 5, yy - 11.5], [x + 4, yy + 14.5]], "#a85f28", 3.2 * Math.max(.45, Math.cos(a))); trait(g, [[x - 5.5, yy - 11.5], [x + 3.5, yy + 14]], "rgba(255,214,150,.7)", 1 * Math.max(.45, Math.cos(a))); }
    });
  }
  g.save(); g.clip(paille); g.fillStyle = lineaire(g, 70, 0, 330, 0, [[0, "rgba(70,28,0,.5)"], [.2, "rgba(255,240,190,.12)"], [.36, "rgba(255,250,220,.26)"], [.6, "rgba(120,60,0,.02)"], [1, "rgba(60,22,0,.6)"]]); g.fillRect(60, 30, 280, 230); g.restore();
  // porte : arche sombre bordée d'un boudin
  const porte = "M166 254 V218 C166 178 234 178 234 218 V254 Z"; posee(g, porte, "#2a1206", 8, 0); boudin(g, "M163 254 V218 C163 173 237 173 237 218 V254", 13, ["#a8681a", "#eebc54", "#fff2bc"], "rgba(84,42,6,.8)");
  const pp = bez("M163 254 C163 242 163 230 163 218 C163 173 237 173 237 218 C237 230 237 242 237 254", 12); for (let k = 1; k < pp.length; k += 2) { const [x, y] = pp[k], [u, v] = pp[k - 1], a = Math.atan2(y - v, x - u) + PI / 2 + .4; trait(g, [[x - Math.cos(a) * 6.5, y - Math.sin(a) * 6.5], [x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5]], "#a85f28", 2.6); }
  remplir(g, "M170 256 V218 C170 184 230 184 230 218 V256 Z", radial(g, 200, 250, 4, 200, 226, 48, ["#7a3e10", "#3c1a08", "#1a0a04"]));
  vol(g, rr(150, 250, 100, 11, 5), lineaire(g, 0, 250, 0, 262, ["#e0a468", "#a8683a", "#6a3816"]), { flou: 4 });
  // fleurs au pied
  for (const [x, y, l, a] of [[84, 266, 88, .04], [100, 266, 66, .2], [318, 266, 88, -.04], [300, 266, 64, -.2]]) lavande(g, x, y, l, a);
  for (const [x, y, l, a, c] of [[62, 262, 26, -2.4, 0], [84, 260, 28, -.9, 1], [116, 262, 26, -.5, 0], [98, 264, 26, -2.3, 1], [338, 262, 26, -.7, 0], [316, 260, 28, -2.2, 1], [284, 262, 26, -2.6, 0], [302, 264, 26, -.8, 1], [130, 266, 20, -.2, 1], [270, 266, 20, PI + .2, 1]]) feuilleT(g, x, y, l, a, c ? "#7fae58" : "#4f8244");
  for (const [x, y, r, c] of [[60, 256, 17, 0], [92, 246, 19, 0], [122, 262, 15, 1], [341, 256, 17, 0], [309, 248, 19, 0], [279, 262, 15, 1], [76, 270, 13, 1], [325, 270, 13, 1]]) c ? marguerite(g, x, y, r, "#f27a5e", ["#ffe0a0", "#7a3412", "#2e1206"], 9) : marguerite(g, x, y, r);
  // abeilles au travail
  abeille(g, 132, 112, 1.15, -.3); abeille(g, 268, 134, 1.1, .15, -1); abeille(g, 206, 74, .95, .2); abeille(g, 142, 190, .9, .25); abeille(g, 206, 232, .9, -.1, -1);
}
const refletsRuche = g => { reflet(g, 136, 84, 34, 14, .3, -.7); };

// ------------------------------------------------------------------ Pieuvre en peluche
const PRUNE = ["#ecd2ff", "#b98aec", "#8850c4", "#4c2482"], TP = ["#f0dcff", "#c79cf4", "#8d58c8", "#6a38a4"];
const mixe = (a, b, t) => { const q = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), [A, B] = [q(a), q(b)]; return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join()})`; };
function tentacule(g, d, e0, e1, cote, graine) {
  const p = bez(d, 44), n = p.length - 1, r = k => (e0 + (e1 - e0) * (k / n) ** .8) / 2, disques = (dr, q, dx, c) => { g.fillStyle = c; for (let k = 0; k <= n; k++) { const R = r(k); g.beginPath(); g.arc(p[k][0] + dx * R, p[k][1] + dx * R * 1.2, Math.max(.5, R * q + dr), 0, 7); g.fill(); } };
  g.save(); g.shadowColor = "rgba(30,6,50,.35)"; g.shadowBlur = 7; g.shadowOffsetY = 4; courbe(g, d, PRUNE[2], e1); g.restore();
  disques(1.3, 1, 0, "#432070"); for (let i = 0; i < 7; i++) disques(0, 1 - i * .127, -i * .048, mixe("#6e3aa8", "#dcb8fa", (i / 6) ** 1.1));
  // poils couchés le long du bras
  const R = hasard(graine); for (let k = 2; k < n - 1; k += 1) for (let j = 0; j < 5; j++) { const [x, y] = p[k], [u, v] = p[k + 1], a = Math.atan2(v - y, u - x), q = (R() * 2 - 1) * r(k) * .88, b = a + (R() - .5) * .7, l = 5 + R() * 5; g.globalAlpha = .45; trait(g, [[x - Math.sin(a) * q, y + Math.cos(a) * q], [x - Math.sin(a) * q + Math.cos(b) * l, y + Math.cos(a) * q + Math.sin(b) * l]], TP[Math.floor(R() * 4)], 1); } g.globalAlpha = 1;
  // ventouses en feutrine rose
  let reste = 0; for (let k = Math.round(n * .3); k < n - 2; k++) { const [x, y] = p[k], [u, v] = p[k + 1], a = Math.atan2(v - y, u - x), R0 = r(k); reste += Math.hypot(u - x, v - y); if (reste < R0 * 1.12) continue; reste = 0; const X = x - Math.sin(a) * R0 * .46 * cote, Y = y + Math.cos(a) * R0 * .46 * cote, s = R0 * .43; ellipse(g, X + .5, Y + 1, s + 1, s * .92 + 1, "rgba(70,16,80,.6)", a); ellipse(g, X, Y, s, s * .9, radial(g, X - s * .3, Y - s * .4, 0, X, Y, s * 1.1, ["#ffe6ee", "#ffb0c8", "#e4789e"]), a); ellipse(g, X, Y + .3, s * .42, s * .36, "#b84c7c", a); }
}
function pieuvre(g) {
  g.save(); g.translate(11.5, 14); g.scale(.942, .915);
  const mr = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${(400 - x).toFixed(1)} ${y}`);
  const bras = [["M254 150 C310 190 380 168 372 118 C368 86 328 86 332 116", 40, 15, 1], ["M250 166 C300 208 354 178 374 210 C388 238 354 256 344 232", 42, 15, -1], ["M232 176 C250 228 274 246 306 252 C340 260 334 294 308 288 C296 285 294 275 300 269", 42, 13, 1], ["M212 176 C212 236 218 284 246 286 C270 286 272 256 250 254", 38, 13, -1]];
  bras.forEach(([d, a, b, c], k) => { tentacule(g, d, a, b, c, 3 + k); tentacule(g, mr(d), a, b, -c, 13 + k); });
  // tête en bulle
  const o = { flou: 20, creux: "rgba(40,6,80,.6)", clair: "rgba(248,232,255,.65)", contour: "rgba(60,24,100,.75)" };
  const tete = "M200 30 C258 30 298 68 298 120 C298 146 288 160 278 174 C268 196 236 204 200 204 C164 204 132 196 122 174 C112 160 102 146 102 120 C102 68 142 30 200 30 Z";
  posee(g, tete, PRUNE[1], 10, 5, "rgba(30,6,50,.55)"); vol(g, tete, radial(g, 162, 76, 8, 200, 124, 116, PRUNE), o); poils(g, tete, [100, 28, 300, 206], 1500, (x, y) => Math.atan2(y - 60, x - 200), TP, { l: 10 }); 
  for (const [x, y, r] of [[118, 112, 8], [130, 90, 5.5], [283, 108, 8], [270, 86, 5.5], [288, 130, 4.5], [113, 134, 4.5]]) { ellipse(g, x, y, r, r * .9, "rgba(236,206,255,.75)"); }
  ombreInterne(g, new Path2D(tete), "rgba(40,6,80,.45)", 16, -3, -6);
  // grands yeux de feutrine
  for (const s of [-1, 1]) {
    const x = 200 + s * 37; ellipse(g, x, 128, 32, 35, "rgba(50,14,90,.5)"); ellipse(g, x, 125, 30, 33, radial(g, x - 8, 112, 4, x, 126, 34, ["#ffffff", "#ffffff", "#dcd2ea"])); couture(g, ovale(x, 125, 27, 30), "rgba(150,130,180,.7)", 1.1, [3, 3]);
    ellipse(g, x - s * 4, 129, 20, 23, "#1a1030"); ellipse(g, x - s * 4, 133, 16.5, 18, radial(g, x - s * 4, 148, 2, x - s * 4, 132, 20, ["#5fd8d0", "#1f7f96", "#142a52"])); ellipse(g, x - s * 4, 129, 10.5, 12.5, "#0c0818"); ellipse(g, x - s * 4 - 7, 119, 7, 8, "#ffffff"); ellipse(g, x - s * 4 + 7, 140, 3.4, 3.8, "rgba(255,255,255,.9)");
    joue(g, 200 + s * 72, 162, 20, 13, "255,110,160");
  }
  courbe(g, "M186 170 Q200 184 214 170", "rgba(255,255,255,.5)", 5); courbe(g, "M186 170 Q200 184 214 170", "#43186e", 3);
  // béret de marin
  place(g, 214, 40, .2, () => {
    const calot = "M-54 4 C-66 -18 -34 -32 2 -30 C38 -32 66 -18 54 4 Z"; posee(g, calot, "#f4f1ea", 6, 3, "rgba(30,6,50,.6)"); vol(g, calot, radial(g, -14, -22, 3, 0, -6, 60, ["#ffffff", "#f7f3ea", "#c9c2ce"]), { flou: 9, creux: "rgba(60,50,90,.5)" }); dansForme(g, calot, () => { motif(g, tissage(2, "rgba(255,255,255,.1)", "rgba(40,30,70,.08)")); for (const k of [-36, -14, 12, 34]) courbe(g, `M${k} 4 Q${k * 1.1} -8 ${k * .7} -20`, "rgba(90,80,120,.35)", 1.6); });
    const ruban = "M-48 0 Q0 12 48 0 L46 16 Q0 28 -46 16 Z"; vol(g, ruban, lineaire(g, -48, 0, 48, 0, ["#152a52", "#3f66a8", "#26457e", "#101f3e"]), { flou: 5 }); courbe(g, "M-47 4 Q0 16 47 4", "#ffffff", 1.5); courbe(g, "M-46 13 Q0 25 46 13", "#ffffff", 1.5);
    boule(g, 0, -31, 9, ["#ff9a8c", "#e2423c", "#a81c22", "#6e0c14"]);
    courbe(g, "M-12 8 Q-12 17 -4 17 Q4 17 4 8 M-4 5 V18", "#ffd670", 1.9); ellipse(g, -4, 5.5, 2, 2, "#ffd670");
  });
  g.restore();
}
const refletsPieuvre = g => { reflet(g, 140, 74, 26, 11, .4, -.7); };

// ------------------------------------------------------------------ Patin à roulettes
function patin(g) {
  g.save(); g.translate(405, 0); g.scale(-1, 1); // dessiné pointe à droite, posé pointe à gauche (lumière à droite ici)
  const roue = (x, y, r, loin) => {
    const c = loin ? ["#c4502a", "#8e2c16", "#5a160a"] : ["#ffb48a", "#f0643a", "#a8301a"];
    vol(g, ovale(x, y, r), radial(g, x + r * .3, y - r * .4, 2, x, y, r * 1.1, c), { flou: 8, creux: "rgba(70,10,0,.6)" }); if (loin) return;
    cercle(g, x, y, r * .84, "rgba(255,226,200,.5)", 1.6); cercle(g, x, y, r * .62, "rgba(90,20,4,.45)", 1.6); vol(g, ovale(x, y, r * .54), radial(g, x + 4, y - 6, 1, x, y, r * .6, ["#fffdf4", "#f6ead0", "#c9b48c"]), { flou: 4 });
    for (let k = 0; k < 8; k++) { const a = k * PI / 4 + .2; ellipse(g, x + Math.cos(a) * r * .4, y + Math.sin(a) * r * .4, 2, 2, "#8d97a2"); } vol(g, ovale(x, y, r * .26), radial(g, x + 2, y - 3, 0, x, y, r * .28, ["#ffffff", "#c4ccd4", "#6c7682"]), { flou: 3 }); trait(g, [[x - 3.5, y + 2], [x + 3.5, y - 2]], "#3a424c", 1.6);
  };
  const ACIER = ["#4c5660", "#aab4be", "#ffffff"];
  roue(150, 251, 29, true); roue(306, 251, 29, true);
  // frein avant
  place(g, 350, 220, -.6, () => { vol(g, rr(-7, -16, 14, 18, 3), lineaire(g, -7, 0, 7, 0, ["#7c8894", "#f2f6fa", "#8c98a4"]), { flou: 3 }); vol(g, "M-14 0 H14 L17 22 Q0 28 -17 22 Z", lineaire(g, -16, 0, 16, 0, ["#a8301a", "#f0643a", "#ffa07a", "#b83c20"]), { flou: 6 }); });
  // platine et essieux
  for (const x of [130, 288]) { vol(g, `M${x - 30} 218 H${x + 30} L${x + 12} 250 H${x - 12} Z`, lineaire(g, x - 26, 0, x + 26, 0, ["#5c6670", "#c4ccd4", "#ffffff", "#7c8894"]), { flou: 6 }); vol(g, rr(x - 14, 224, 28, 9, 3), "#f0643a", { flou: 4 }); }
  vol(g, "M84 210 H342 L352 218 Q354 226 344 226 H92 Q82 226 84 210 Z", lineaire(g, 0, 208, 0, 228, ["#ffffff", "#c4ccd4", "#7c8894", "#aab4be"]), { flou: 5, contour: "rgba(30,38,46,.8)" }); for (const x of [104, 160, 250, 322]) { ellipse(g, x, 219, 3, 3, "#5c6670"); ellipse(g, x + .8, 218.2, 1.5, 1.5, "#fff"); }
  // languette, doublure
  const langue = "M176 34 C176 14 196 8 212 14 C224 20 224 44 230 64 C236 84 250 102 275 122 L262 144 L200 104 Z"; vol(g, langue, lineaire(g, 176, 0, 238, 0, ["#c9a878", "#f8ecd2", "#fffaf0"]), { flou: 8 }); couture(g, "M184 34 C184 20 198 16 208 20 C216 26 214 46 220 66", "rgba(170,120,60,.8)", 1.3);
  // tige en cuir bleu ciel
  const tige = "M90 34 C90 24 98 22 106 25 C132 34 160 30 182 22 C192 18 198 24 199 34 C201 66 208 92 222 108 C240 126 268 130 298 138 C330 148 344 166 344 194 L344 200 H86 C80 172 94 144 92 112 C90 82 90 56 90 34 Z";
  posee(g, tige, "#5fb0d4", 9, 4);
  vol(g, tige, radial(g, 176, 70, 8, 190, 130, 170, ["#c6ecfa", "#6cbcdc", "#3787ae", "#1c4f72"]), { flou: 18, creux: "rgba(4,34,60,.6)", clair: "rgba(230,250,255,.75)", contour: "rgba(14,50,78,.8)" });
  dansForme(g, tige, () => {
    motif(g, grainCuir(), { alpha: .3 });
    // rayures soleil couchant qui remontent de la semelle vers le talon
    const bande = [["#fff4da", 0], ["#ffcf4e", 1], ["#f59a35", 2], ["#e65a34", 3], ["#b8324a", 4]]; for (const [c, k] of bande) { const d = `M${262 - k * 13} 214 C${240 - k * 12} 168 ${190 - k * 8} ${146 + k * 6} ${78} ${112 + k * 12}`; courbe(g, d, "rgba(20,40,60,.35)", 13.5); } for (const [c, k] of bande) courbe(g, `M${262 - k * 13} 214 C${240 - k * 12} 168 ${190 - k * 8} ${146 + k * 6} ${78} ${112 + k * 12}`, c, 11);
    // bout rapporté et contrefort
    const bout = "M286 214 C278 180 288 152 306 132 L360 130 V214 Z"; g.save(); g.shadowColor = "rgba(4,34,60,.6)"; g.shadowBlur = 5; remplir(g, bout, "#fbf0d8"); g.restore(); remplir(g, bout, radial(g, 320, 152, 4, 318, 176, 60, ["#ffffff", "#fbf0d8", "#d2b888"])); motif(g, grainCuir(), { alpha: .25 }); couture(g, "M292 204 C286 178 294 156 310 138", "rgba(180,110,50,.9)", 1.5);
    couture(g, "M98 40 C98 34 104 34 110 36 C134 44 162 40 184 32", "rgba(255,255,255,.85)", 1.4);
    // plis de la cheville
    for (const d of ["M198 112 C186 116 176 116 166 112", "M206 124 C192 130 180 130 168 126"]) courbe(g, d, "rgba(8,44,70,.35)", 2.4);
  });
  // étoile cousue
  let et = ""; for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5 + .1, q = k % 2 ? 9.5 : 21; et += `${k ? "L" : "M"}${(134 + Math.cos(a) * q).toFixed(1)} ${(76 + Math.sin(a) * q).toFixed(1)} `; } posee(g, et + "Z", "#fbf0d8", 4, 2); vol(g, et + "Z", radial(g, 140, 68, 2, 134, 76, 22, ["#fff6d8", "#ffd45a", "#e09a26"]), { flou: 4 });
  // garant à œillets et lacets
  const garant = "M180 26 C190 20 199 24 199 34 C201 66 208 92 222 108 C236 122 252 126 274 131 L262 148 C236 144 212 134 198 116 C184 96 180 64 180 26 Z"; posee(g, garant, "#fbf0d8", 4, 2); vol(g, garant, lineaire(g, 180, 0, 250, 0, ["#e2cb9e", "#fff6e2", "#fbf0d8"]), { flou: 6 }); couture(g, "M185 34 C186 66 190 92 203 112 C216 128 238 138 260 142", "rgba(180,110,50,.85)", 1.3);
  const oeillets = [[191, 38], [192, 56], [195, 74], [201, 92], [212, 108], [228, 120], [248, 129]], face = [[215, 32], [219, 50], [223, 67], [230, 83], [241, 98], [255, 111], [270, 123]];
  oeillets.forEach(([x, y], k) => { const [u, v] = face[k]; if (k < 6) { const [a, b] = face[k + 1]; trait(g, [[x, y + 1.5], [a, b + 1.5]], "rgba(40,20,20,.4)", 6); trait(g, [[x, y], [a, b]], "#e4d2ae", 5.2); } trait(g, [[x, y + 1.5], [u, v + 1.5]], "rgba(40,20,20,.4)", 6.2); trait(g, [[x, y], [u, v]], "#fffaf0", 5.2); trait(g, [[x + 2, y + .6], [u - 1, v + .6]], "rgba(180,150,110,.5)", 1, 1); });
  for (const [x, y] of oeillets) { ellipse(g, x, y, 4.6, 4.6, "#7c4a10"); ellipse(g, x, y, 4, 4, "#f0c25a"); ellipse(g, x, y, 1.9, 1.9, "#4a2a08"); }
  // rosette
  for (const [d, e] of [["M204 40 C232 16 260 26 250 42 C244 54 220 50 204 42", 6], ["M204 42 C180 26 154 34 162 50 C168 60 190 54 204 44", 6], ["M204 42 C216 58 226 70 222 84", 5.5], ["M202 42 C190 60 176 66 172 80", 5.5]]) { courbe(g, d, "rgba(60,30,20,.7)", e + 2.2); courbe(g, d, "#fffaf0", e); courbe(g, d, "rgba(190,160,120,.55)", 1.2, [2, 3]); } vol(g, ovale(204, 42, 7, 6), "#fff6e2", { flou: 3 });
  // semelle et talon
  vol(g, "M84 196 H346 Q352 200 350 208 Q348 214 338 214 H92 Q80 214 80 204 Q80 198 84 196 Z", lineaire(g, 0, 196, 0, 215, ["#d89a5c", "#a8622e", "#6a3614"]), { flou: 5 }); couture(g, "M90 202 H342", "rgba(255,232,190,.9)", 1.4);
  roue(130, 255, 32); roue(288, 255, 32);
  g.restore();
}
const refletsPatin = g => { refletV(g, 296, 60, 7, 30, .5, .05); reflet(g, 82, 160, 14, 8, .8, -.5); reflet(g, 262, 236, 10, 4, .6, -.5); reflet(g, 104, 236, 10, 4, .6, -.5); };

// ------------------------------------------------------------------ Moulin à café
function grainCafe(g, x, y, s, a) { place(g, x, y, a, () => { ellipse(g, .6, 1.6, 10, 7.2, "rgba(30,10,0,.5)"); ellipse(g, 0, 0, 10, 7, radial(g, -3, -3, 1, 0, 0, 11, ["#b87a4a", "#6e3c1c", "#34180a"])); courbe(g, "M-9 0 C-4 -3 3 3 9 0", "#241006", 1.9); courbe(g, "M-7 -2.5 C-3 -4.5 0 -4 3 -3", "rgba(255,214,170,.5)", 1.2); }, s); }
function planche(g, d, teinte, o = {}) { posee(g, d, teinte, 7, 3); dansForme(g, d, () => { g.drawImage(veinesBois(teinte), 0, 0, W, H); if (o.fond) { g.fillStyle = o.fond; g.fillRect(0, 0, W, H); } }); vol(g, d, "rgba(0,0,0,0)", { flou: o.flou ?? 8, creux: "rgba(40,12,0,.65)", clair: "rgba(255,226,180,.65)", contour: "rgba(50,20,4,.8)" }); }
function moulin(g) {
  // trémie : coupole en laiton, volet ouvert sur les grains
  vol(g, rr(190, 46, 20, 34, 5), orH(g, 190, 210), { flou: 4 });
  const dome = "M132 132 C130 92 160 70 200 70 C240 70 270 92 268 132 Z"; posee(g, dome, "#b87819", 8, 3);
  vol(g, dome, lineaire(g, 130, 90, 270, 110, [[0, "#7a470a"], [.16, "#c98b26"], [.32, "#ffe596"], [.39, "#fffbe2"], [.48, "#f6cb5c"], [.72, "#cf9128"], [.9, "#8e560f"], [1, "#c98b26"]]), { flou: 12 });
  dansForme(g, dome, () => { motif(g, brosse(), { alpha: .3 }); const v = "M172 132 C172 104 184 90 200 88 C216 90 228 104 228 132 Z"; remplir(g, v, "#2a1206"); g.save(); g.clip(new Path2D(v)); for (const [x, y, a] of [[186, 128, .3], [204, 130, 1.1], [220, 127, -.5], [194, 117, 2], [211, 116, .4], [201, 106, 1.3], [183, 112, .8], [222, 114, 2.2]]) grainCafe(g, x, y, .95, a); g.restore(); ombreInterne(g, new Path2D(v), "rgba(10,2,0,.8)", 7, 0, 4); filOr(g, "M172 134 C172 104 184 90 200 88 C216 90 228 104 228 134", 4); for (const s of [-1, 1]) courbe(g, `M${200 + s * 58} 134 C${200 + s * 56} 104 ${200 + s * 40} 84 ${200 + s * 14} 76`, "rgba(96,46,4,.35)", 1.6); });
  vol(g, rr(180, 62, 40, 13, 6), orH(g, 180, 220), { flou: 4 }); perlage(g, "M185 68.5 H215", 2.4, 4.6);
  // manivelle et sa poignée tournée
  boudin(g, "M200 50 C232 40 276 40 316 56", 13, ["#8a520e", "#dda53a", "#fff0b4"]); bouleOr(g, 200, 45, 12.5); vol(g, ovale(316, 57, 13, 9), orR(g, 316, 57, 13), { flou: 4 });
  const poignee = "M307 52 C309 44 300 40 300 28 C300 16 308 12 317 12 C326 12 334 16 334 28 C334 40 325 44 327 52 Q317 57 307 52 Z"; vol(g, poignee, lineaire(g, 300, 0, 334, 0, ["#7e2018", "#e8604a", "#ffb49a", "#c43a2a", "#6a120e"]), { flou: 7, clair: "rgba(255,220,200,.8)" }); courbe(g, "M302 34 Q317 40 332 34", "#ffdf86", 2.4);
  // caisse en noyer
  const caisse = "M106 142 H294 L302 256 H98 Z"; planche(g, caisse, "#a4602e", { fond: lineaire(g, 98, 0, 302, 0, ["rgba(50,16,0,.35)", "rgba(255,206,140,.25)", "rgba(255,206,140,.05)", "rgba(40,10,0,.5)"]), flou: 14 });
  for (const s of [-1, 1]) { filOr(g, `M${200 + s * 88} 150 L${200 + s * 95} 250`, 2.2); }
  // frise peinte : branche de caféier
  courbe(g, "M126 166 C150 156 176 174 200 164 C224 154 250 174 274 164", "#e8d49a", 2);
  for (const [x, y, a] of [[134, 162, -.8], [142, 162, .8], [160, 165, -.7], [170, 168, .7], [186, 168, -.8], [214, 160, -.7], [222, 160, .8], [240, 164, -.7], [250, 168, .7], [266, 167, -.8]]) { feuilleT(g, x, y, 15, a, "#a9c274"); }
  for (const [x, y] of [[152, 160], [158, 154], [200, 166], [194, 174], [206, 174], [246, 158], [238, 153]]) boule(g, x, y, 4.6, ["#ffc0a8", "#e2503a", "#a02418", "#5e0e0a"]);
  // corniche et socle moulurés
  planche(g, "M92 130 H308 Q314 130 312 137 L304 146 H96 L88 137 Q86 130 92 130 Z", "#8e4e24", { flou: 5, fond: lineaire(g, 0, 128, 0, 148, ["rgba(255,214,160,.5)", "rgba(60,20,0,0)", "rgba(40,10,0,.45)"]) });
  for (const x of [104, 296]) bouleOr(g, x, 280, 10);
  planche(g, "M94 250 H306 L322 268 V276 Q322 281 316 281 H84 Q78 281 78 276 V268 Z", "#8e4e24", { flou: 6, fond: lineaire(g, 0, 250, 0, 282, ["rgba(255,214,160,.45)", "rgba(60,20,0,0)", "rgba(40,10,0,.5)"]) });
  // tiroir
  g.save(); g.shadowColor = "rgba(20,4,0,.9)"; g.shadowBlur = 7; g.shadowOffsetY = 3; remplir(g, rr(126, 184, 148, 60, 4), "#3a1808"); g.restore();
  planche(g, rr(130, 187, 140, 54, 4), "#b87038", { flou: 8, fond: lineaire(g, 130, 187, 270, 241, ["rgba(255,220,160,.4)", "rgba(255,206,140,.05)", "rgba(50,14,0,.35)"]) });
  filOr(g, rr(138, 194, 124, 40, 4), 2);
  for (const [x, y, sx, sy] of [[138, 194, 1, 1], [262, 194, -1, 1], [138, 234, 1, -1], [262, 234, -1, -1]]) place(g, x, y, 0, () => { vol(g, "M-3 -3 H15 C15 6 6 6 6 14 H-3 Z", orR(g, 4, 4, 13), { flou: 3 }); ellipse(g, 2.5, 2.5, 1.5, 1.5, "#6a3808"); }, sx, sy);
  posee(g, ovale(200, 214, 19, 15), "#b87819", 5, 2); vol(g, ovale(200, 214, 19, 15), orR(g, 200, 214, 19), { flou: 4 }); perlage(g, ovale(200, 214, 15.5, 11.5), 2, 4.25); bouleOr(g, 200, 214, 9.5);
  // quelques grains tombés au pied
  for (const [x, y, s, a] of [[62, 281, 1, .2], [80, 283, 1.05, -.5], [71, 271, 1, .9], [92, 285, .95, .1], [328, 283, 1.05, -.3], [343, 278, 1, .7], [333, 272, .95, 2]]) grainCafe(g, x, y, s, a);
}
const refletsMoulin = g => { refletV(g, 164, 96, 9, 18, .8, .7); refletV(g, 310, 24, 3.5, 8, .8, .1); };

// ------------------------------------------------------------------ Grand sablier
function sablier(g, fond) {
  const X = 200;
  const plateau = (y, haut) => { // disque en laiton vu légèrement de dessus
    const d = `M${X - 124} ${y} V${y + 14} C${X - 124} ${y + 34} ${X + 124} ${y + 34} ${X + 124} ${y + 14} V${y} Z`; posee(g, d, "#b87819", 9, 4); vol(g, d, orH(g, X - 124, X + 124), { flou: 7 });
    dansForme(g, d, () => { motif(g, brosse(), { alpha: .3 }); courbe(g, `M${X - 124} ${y + 6} C${X - 124} ${y + 25} ${X + 124} ${y + 25} ${X + 124} ${y + 6}`, "rgba(90,44,4,.55)", 1.5); });
    for (let k = -6; k <= 6; k++) { const a = k * .235, x = X + Math.sin(a) * 119, yy = y + 9 + Math.cos(a) * 13.5, q = Math.cos(a); ellipse(g, x, yy, 4.6 * q + .6, 4.6, "rgba(80,36,2,.75)"); ellipse(g, x, yy, 4 * q, 4, k % 2 ? "#fff0b4" : "#2f7f9c"); if (!(k % 2)) ellipse(g, x - q, yy - 1.3, 1.5 * q, 1.3, "#d8f4ff"); }
    vol(g, ovale(X, y, 124, 13), lineaire(g, X - 124, y - 10, X + 124, y + 10, ["#b87819", "#ffe596", "#fff8d8", "#e6b148", "#a4660e"]), { flou: 5 }); courbe(g, ovale(X, y, 108, 10), "rgba(90,44,4,.55)", 1.5); courbe(g, ovale(X, y + 1, 108, 10), "rgba(255,250,214,.8)", 1);
    if (haut) { courbe(g, ovale(X, y, 60, 5.5), "rgba(90,44,4,.5)", 1.4); for (let k = 0; k < 16; k++) { const a = k * PI / 8; trait(g, [[X + Math.cos(a) * 66, y + Math.sin(a) * 6.2], [X + Math.cos(a) * 100, y + Math.sin(a) * 9.2]], "rgba(110,56,6,.55)", 1.5); } }
  };
  plateau(262, false);
  // ampoules de verre
  const verre = `M148 50 C122 84 146 122 184 140 Q190 146 190 151 Q190 156 184 162 C146 180 122 218 148 254 Q200 268 252 254 C278 218 254 180 216 162 Q210 156 210 151 Q210 146 216 140 C254 122 278 84 252 50 Q200 62 148 50 Z`, V = new Path2D(verre);
  posee(g, verre, "rgba(150,190,205,.55)", 10, 4, "rgba(20,40,60,.5)"); if (fond) { g.save(); g.clip(V); g.globalAlpha = .75; g.drawImage(fond, 0, 0, W, H); g.restore(); }
  dansForme(g, verre, () => {
    g.fillStyle = lineaire(g, 130, 0, 270, 0, ["rgba(120,166,190,.86)", "rgba(222,242,248,.66)", "rgba(244,252,255,.6)", "rgba(206,230,240,.66)", "rgba(96,146,174,.88)"]); g.fillRect(120, 40, 160, 230);
    // sable doré : cuvette en haut, filet, dune en bas
    const sable = lineaire(g, 140, 0, 260, 0, ["#b9761c", "#f2c45a", "#ffe9a4", "#eab548", "#a4620f"]), r = hasard(17);
    const H1 = "M120 96 Q160 92 188 108 Q200 116 212 108 Q240 92 280 96 V118 C254 126 226 138 205 149 V152 H195 V149 C174 138 146 126 120 118 Z", H2 = "M120 246 C150 240 176 214 200 200 C224 214 250 240 280 246 V272 H120 Z";
    remplir(g, H1, sable); remplir(g, H2, sable); g.fillStyle = "#c98a26"; g.fillRect(196.5, 146, 7, 60); g.fillStyle = "#ffe08a"; g.fillRect(198, 146, 4, 60);
    for (const d of [H1, H2]) { g.save(); g.clip(new Path2D(d)); for (let k = 0; k < 1500; k++) ellipse(g, 124 + r() * 152, (d === H1 ? 90 : 198) + r() * 64, .35 + r() * .6, .35 + r() * .5, ["rgba(255,250,214,.9)", "rgba(150,84,10,.6)", "rgba(224,160,50,.8)"][Math.floor(r() * 3)]); g.restore(); }
    courbe(g, "M120 96 Q160 92 188 108 Q200 116 212 108 Q240 92 280 96", "#fff4c4", 2.2); remplir(g, "M150 97 Q172 96 190 107 Q200 114 210 107 Q228 96 250 97 Q200 104 150 97 Z", "rgba(150,84,10,.35)"); courbe(g, "M120 246 C150 240 176 214 200 200 C224 214 250 240 280 246", "#fff4c4", 2.2);
    for (let k = 0; k < 26; k++) ellipse(g, 200 + (r() - .5) * 26, 186 + r() * 18, 1, 1, "#ffe08a");
  });
  vol(g, verre, "rgba(0,0,0,0)", { flou: 11, creux: "rgba(20,70,100,.55)", clair: "rgba(255,255,255,.95)", contour: "rgba(40,84,108,.85)", e: 1.6 });
  // bague du col et viroles
  vol(g, rr(182, 143, 36, 16, 7), orH(g, 182, 218), { flou: 4 }); perlage(g, "M187 151 H213", 2.8, 5.2);
  for (const y of [44, 248]) { const d = `M140 ${y} Q200 ${y + 12} 260 ${y} L256 ${y + 12} Q200 ${y + 24} 144 ${y + 12} Z`; vol(g, d, orH(g, 140, 260), { flou: 4 }); perlage(g, `M147 ${y + 7} Q200 ${y + 18} 253 ${y + 7}`, 2.2, 4.8); }
  // colonnes tournées
  for (const s of [-1, 1]) {
    const x = X + s * 100, L = y => orH(g, x - y, x + y);
    vol(g, `M${x - 7} 40 H${x + 7} C${x + 5} 80 ${x + 9} 110 ${x + 9} 128 H${x - 9} C${x - 9} 110 ${x - 5} 80 ${x - 7} 40 Z M${x - 9} 172 H${x + 9} C${x + 9} 192 ${x + 5} 222 ${x + 7} 256 H${x - 7} C${x - 5} 222 ${x - 9} 192 ${x - 9} 172 Z`, L(9), { flou: 4 });
    for (const [y, l, h] of [[44, 12, 9], [118, 12, 8], [124, 10, 10], [168, 10, 10], [174, 12, 8], [250, 12, 10]]) vol(g, rr(x - l, y, l * 2, h, 4), L(l), { flou: 3 });
    boule(g, x, 151, 19, ["#e6fbff", "#5fb4cc", "#1f6c8a", "#0c3a50"], "rgba(10,40,56,.8)"); courbe(g, `M${x - 19} 151 Q${x} 160 ${x + 19} 151`, "#ffdf86", 3.2); ellipse(g, x - 6, 142, 5.5, 3.6, "rgba(255,255,255,.9)", -.6);
  }
  plateau(24, true);
}
const refletsSablier = g => {
  for (const [y0, y1, y2] of [[64, 92, 118], [186, 214, 240]]) { courbe(g, `M${y0 < 100 ? 150 : 160} ${y0} C142 ${y1 - 8} 146 ${y1 + 8} ${y0 < 100 ? 160 : 150} ${y2}`, "rgba(255,255,255,.75)", 6); courbe(g, `M${y0 < 100 ? 250 : 242} ${y0 + 6} C258 ${y1 - 6} 256 ${y1 + 8} ${y0 < 100 ? 244 : 252} ${y2 - 6}`, "rgba(255,255,255,.4)", 3); }
};

// ------------------------------------------------------------------ Assemblage
const remonte = (peindre, dy) => (g, fond) => { g.save(); g.translate(0, -dy); peindre(g, fond); g.restore(); }; // marge de 10 en bas de l'établi
export const PEINTURES_LOT6 = { moufles, poule, reveil, pingouin: remonte(pingouin, .6), parfum, ruche, pieuvre, patin, moulin: remonte(moulin, 1.5), sablier: remonte(sablier, .9) };
const FINITIONS = {
  moufles: [{ volume: 8, liseré: .3 }], poule: [{ volume: 9, grainForce: .02 }, refletsPoule], reveil: [{ volume: 7, grainForce: .02 }, refletsReveil],
  pingouin: [{ volume: 12, liseré: .4 }, refletsPingouin], parfum: [{ volume: 5, grainForce: .02 }, refletsParfum], ruche: [{ volume: 8, liseré: .3 }, refletsRuche],
  pieuvre: [{ volume: 10, liseré: .4 }, refletsPieuvre], patin: [{ volume: 8 }, refletsPatin], moulin: [{ volume: 8 }, refletsMoulin], sablier: [{ volume: 5, grainForce: .02 }, refletsSablier]
};
export const DESSINS_LOT6 = Object.fromEntries(Object.entries(PEINTURES_LOT6).map(([id, peindre]) => [id, (g, chemin, fiche, fond) => {
  dansForme(g, chemin, () => peindre(g, fond));
  finition(g, chemin, FINITIONS[id][0]);
  dansForme(g, chemin, () => FINITIONS[id][1]?.(g));
}]));
// Outils partagés avec les lots suivants (rendu/objets-lot7.js).
export { posee, place, boudin, joue, refletV, jersey, oeilBrode };
