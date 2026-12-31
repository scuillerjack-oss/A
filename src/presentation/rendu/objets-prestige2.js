// Dessins des objets 11 à 20 du Pack Prestige (0.31.0, thème du luxe : Jack, 31/12/2026, « essaie de faire des objets de luxe »).
// Même méthode que rendu/objets-prestige.js : chaque objet a une PEINTURE et une finition ; la silhouette de la fiche
// (src/domain/objets-prestige2.js) est le contour de la peinture, à recalculer avec tools/silhouette-prestige.py si un bord bouge.
// Créations originales : aucune marque, aucun logo, aucun modèle existant.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grainCuir, fibres, brosse, motif, reflet, couture
} from "./peinture.js";
import {
  dansForme, finition, orH, orV, orR, vol, cercle, ovale, rr, ligne, boule, perle, bouleOr, gemme, volute, voluteOr, filOr,
  perlage, bez, fleurette, feuilleT, poils, OR, RUBIS, SAPHIR, EMERAUDE, AMETHYSTE
} from "./objets-prestige.js";
import { hasard } from "../../domain/util.js";

// ------------------------------------------------------------------ Outils communs
// Dessin fondu (reflets de satin, ombres douces).
function flou(g, r, dessin) { g.save(); g.filter = `blur(${r}px)`; dessin(); g.restore(); }
// Ombre portée d'une pièce sur celle du dessous.
function porte(g, d, { couleur = "rgba(40,14,0,.55)", r = 8, dy = 4, dx = 0 } = {}) { g.save(); g.shadowColor = couleur; g.shadowBlur = r; g.shadowOffsetY = dy; g.shadowOffsetX = dx; remplir(g, d, "#5a3410"); g.restore(); }
// Diamant rond : couronne de facettes, table claire.
function diamant(g, x, y, r, { rot = .2, monture = true, rx = 1 } = {}) {
  g.save(); g.translate(x, y); g.scale(rx, 1); g.rotate(rot);
  if (monture) { ellipse(g, 0, .8, r * 1.22, r * 1.22, "rgba(30,20,40,.5)"); ellipse(g, 0, 0, r * 1.16, r * 1.16, lineaire(g, 0, -r, 0, r, ["#ffffff", "#cdd6de", "#7d8a98"])); }
  ellipse(g, 0, 0, r, r, "#a9c6dc");
  const n = 8;
  for (let k = 0; k < n; k++) {
    const a = k * 2 * Math.PI / n, b = a + 2 * Math.PI / n, m = (a + b) / 2, p = (t, q) => [Math.cos(t) * r * q, Math.sin(t) * r * q];
    const cl = Math.cos(m + rot + 2.3);
    remplir(g, ligne([p(a, .52), p(a, 1), p(m, 1), p(b, 1), p(b, .52)]) + " Z", cl > .3 ? "#ffffff" : cl > -.35 ? (k % 2 ? "#d3e8f6" : "#eef8ff") : (k % 2 ? "#6f98b8" : "#a4c4da"));
    remplir(g, ligne([p(a, .56), p(m, .98), p(b, .56)]) + " Z", k % 2 ? "rgba(255,255,255,.55)" : "rgba(70,110,150,.35)");
  }
  ellipse(g, 0, 0, r * .55, r * .55, lineaire(g, -r * .4, -r * .4, r * .4, r * .5, ["#ffffff", "#e4f3fc", "#a8cbe2"]));
  ellipse(g, -r * .2, -r * .24, r * .2, r * .14, "#ffffff", -.6);
  g.restore();
}
const eclat = (g, x, y, r, a = .95) => { const q = r * .11; ellipse(g, x, y, r * .5, r * .5, radial(g, x, y, 0, x, y, r * .5, [`rgba(255,255,255,${a * .7})`, "rgba(255,255,255,0)"])); remplir(g, `M${x} ${y - r} Q${x + q} ${y - q} ${x + r} ${y} Q${x + q} ${y + q} ${x} ${y + r} Q${x - q} ${y + q} ${x - r} ${y} Q${x - q} ${y - q} ${x} ${y - r} Z`, `rgba(255,255,255,${a})`); };
// Points régulièrement espacés le long d'une courbe de Bézier : [x, y, angle].
function long(d, pas, debut = 0) {
  const p = bez(d, 80), out = []; let reste = debut;
  for (let k = 1; k < p.length; k++) {
    const dx = p[k][0] - p[k - 1][0], dy = p[k][1] - p[k - 1][1], l = Math.hypot(dx, dy); if (!l) continue;
    while (reste <= l) { out.push([p[k - 1][0] + dx * reste / l, p[k - 1][1] + dy * reste / l, Math.atan2(dy, dx)]); reste += pas; }
    reste -= l;
  }
  return out;
}
// Chaîne en or : maillons de face et de profil en alternance.
function chaine(g, d, r = 7, pas = r * 1.55) {
  const pts = long(d, pas);
  const maillon = (x, y, a, face) => {
    g.save(); g.translate(x, y); g.rotate(a);
    if (face) { for (const [c, e, o] of [["rgba(56,22,0,.8)", r * .72, .6], ["#c98a26", r * .52, 0], ["#ffe493", r * .24, -.5]]) { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); g.ellipse(0, o, r, r * .66, 0, 0, Math.PI * 2); g.stroke(); } }
    else { trait(g, [[-r * .8, 0], [r * .8, 0]], "rgba(56,22,0,.8)", r * .72); trait(g, [[-r * .8, 0], [r * .8, 0]], "#d99b2c", r * .5); trait(g, [[-r * .7, -r * .1], [r * .7, -r * .1]], "#fff0b4", r * .18); }
    g.restore();
  };
  pts.forEach(([x, y, a], k) => { if (k % 2 === 0) maillon(x, y, a, true); });
  pts.forEach(([x, y, a], k) => { if (k % 2) maillon(x, y, a, false); });
}
// Rinceau doré : tige sinueuse, feuilles et volutes (broderie, ciselure).
function rinceau(g, d, pas, l, { c = "#f2c04c", ombre = "rgba(60,20,10,.45)", e = 2, sens = 1 } = {}) {
  g.save(); g.translate(.6, 1); courbe(g, d, ombre, e + .6); g.restore(); courbe(g, d, c, e);
  long(d, pas, pas * .6).forEach(([x, y, a], k) => { const s = (k % 2 ? 1 : -1) * sens; for (const [dx, dy, t] of [[.6, 1, ombre], [0, 0, k % 3 ? c : "#ffe9a6"]]) { g.save(); g.translate(x + dx, y + dy); g.rotate(a + s * .8); remplir(g, `M0 0 Q${l * .45} ${-l * .4} ${l} 0 Q${l * .45} ${l * .4} 0 0 Z`, t); g.restore(); } });
}

// ------------------------------------------------------------------ Escarpin de bal
const SATIN = ["#ffc4da", "#f283ae", "#d94683", "#a3215c", "#6c0f3b"];
function escarpin(g) {
  g.save(); g.translate(8, -12);
  const o = { creux: "rgba(80,0,40,.55)", clair: "rgba(255,226,238,.7)", contour: "rgba(84,8,44,.8)" };
  // doublure de soie ivoire, côté caché du soulier
  const dedans = "M146 168 C186 164 258 118 332 58 C346 58 354 66 352 78 C320 140 270 196 214 204 C176 206 152 190 146 168 Z";
  vol(g, dedans, lineaire(g, 160, 180, 340, 70, ["#b98a5e", "#e8c79a", "#fff0d6", "#f3d9b0", "#c79a6c"]), { flou: 12, contour: "rgba(84,30,20,.7)" });
  courbe(g, "M148 166 C188 161 258 117 332 57", "#d94683", 4.4); courbe(g, "M148 165 C188 160 258 116 332 56", "#ffc4da", 1.4);
  // talon bobine laqué d'or, spirale de cristaux
  const talon = "M286 176 C308 160 332 150 356 144 C358 176 346 206 345 236 C344 252 348 268 351 280 C352 287 349 290 343 290 H319 C313 290 310 287 311 280 C315 266 318 250 316 234 C313 206 304 190 286 176 Z";
  vol(g, talon, lineaire(g, 304, 0, 354, 0, OR), { flou: 7 });
  dansForme(g, talon, () => { flou(g, 4, () => remplir(g, "M284 178 C308 160 332 150 358 144 L358 160 C332 164 312 174 296 188 Z", "rgba(70,20,0,.6)")); });
  for (let k = 0; k < 6; k++) { const y = 186 + k * 17, c = y < 240 ? 331 + (y - 186) * -.02 : 331; const l = [19, 15.5, 14, 14, 15, 17][k]; filOr(g, `M${c - l} ${y + 5} Q${c} ${y + 4} ${c + l} ${y - 6}`, 2.4); diamant(g, c - 1, y + 2.4, 3.6); }
  vol(g, rr(309, 281, 44, 10, 4), orH(g, 309, 353), { flou: 3 });
  // semelle dorée
  const semelle = "M14 262 C12 270 20 276 36 277 C80 281 130 281 158 276 C200 268 232 240 260 212 C290 184 322 166 354 156 L354 144 C318 152 286 172 256 202 C226 232 190 258 140 264 C96 268 50 268 14 262 Z";
  vol(g, semelle, lineaire(g, 14, 0, 354, 0, OR.concat().map(([p, c]) => [p, c])), { flou: 4 });
  // tige de satin
  const tige = "M14 258 C20 238 50 224 82 207 C110 192 132 178 146 164 C158 190 194 198 232 178 C274 154 308 112 332 56 C350 58 362 78 365 102 C367 124 361 140 352 150 C318 154 286 174 256 204 C226 234 190 262 140 267 C96 271 50 272 24 267 C14 265 12 262 14 258 Z";
  porte(g, tige, { couleur: "rgba(80,0,30,.5)", r: 6, dy: 3 });
  vol(g, tige, lineaire(g, 120, 150, 190, 276, [SATIN[1], SATIN[2], SATIN[3]]), { ...o, flou: 16 });
  dansForme(g, tige, () => {
    // moire du satin : longues lames de lumière et d'ombre
    flou(g, 5, () => {
      courbe(g, "M22 256 C60 236 110 216 146 196 C172 214 214 210 250 186 C290 158 322 116 344 78", "rgba(255,206,226,.95)", 11);
      courbe(g, "M40 268 C90 262 140 262 180 246 C224 226 262 188 300 164 C322 150 344 142 362 134", "rgba(108,15,59,.75)", 14);
      courbe(g, "M60 250 C110 236 156 238 196 224 C236 206 268 172 304 146", "rgba(255,170,204,.6)", 7);
      courbe(g, "M92 208 C116 216 126 226 124 246", "rgba(108,15,59,.4)", 9);
      courbe(g, "M352 84 C358 104 358 126 346 146", "rgba(108,15,59,.6)", 9);
    });
    courbe(g, "M30 253 C64 236 104 222 140 204", "rgba(255,255,255,.75)", 2.6);
    courbe(g, "M262 184 C296 158 322 124 340 88", "rgba(255,255,255,.6)", 2.2);
    // broderie d'or au quartier
    rinceau(g, "M206 232 C232 226 244 196 268 182 C292 168 300 142 318 128 C332 116 336 98 346 88", 11, 12, { e: 2.2 });
    rinceau(g, "M190 246 C172 256 150 244 128 252 C108 260 88 250 66 258", 11, 10, { e: 2 });
    for (const [x, y, r, a, s] of [[288, 158, 9, 2.6, 1], [246, 198, 9, .4, -1], [324, 142, 8, 3.4, -1]]) voluteOr(g, x, y, r, a, s, 2.4, 1.2);
    for (const [x, y] of [[268, 182], [319, 127], [150, 247], [98, 254]]) fleurette(g, x, y, 7, "#fff3d0", "#e2a02c");
  });
  // ganse et rang de cristaux au bord
  const bord = "M146 164 C158 190 194 198 232 178 C274 154 308 112 332 56";
  filOr(g, bord, 4.6);
  long("M147 170 C162 196 196 203 234 184 C278 159 312 116 338 62", 9.4, 5).forEach(([x, y]) => diamant(g, x, y, 3.5));
  // cocarde de satin plissé et boucle de cristaux
  const cx = 108, cy = 202;
  porte(g, ovale(cx, cy, 43, 38), { couleur: "rgba(70,0,30,.6)", r: 10, dy: 6 });
  for (const [R, n, t] of [[45, 18, 0], [33, 14, .2]]) for (let k = 0; k < n; k++) {
    const a = t + k * 2 * Math.PI / n, b = a + 2 * Math.PI / n * 1.12, p = (u, q) => [cx + Math.cos(u) * q, cy + Math.sin(u) * q * .9];
    const m = (a + b) / 2, d = `M${p(a, 8)} L${p(a, R - 3)} Q${p(m, R + 5)} ${p(b, R - 3)} L${p(b, 8)} Z`;
    const cl = .5 - .5 * Math.sin(m + .7);
    remplir(g, d, lineaire(g, ...p(a, R * .7), ...p(b, R * .7), cl > .5 ? ["#ffe4ee", "#f79cc0", "#cf4280"] : ["#f9a8c8", "#d94683", "#8a1a4c"])); courbe(g, d, "rgba(96,8,50,.6)", .9);
  }
  ellipse(g, cx, cy + 1.5, 24, 21, "rgba(70,0,30,.5)"); vol(g, ovale(cx, cy, 23, 20), orV(g, cy - 20, cy + 20), { flou: 4 });
  for (let k = 0; k < 13; k++) { const a = k * 2 * Math.PI / 13; diamant(g, cx + Math.cos(a) * 18.6, cy + Math.sin(a) * 15.8, 3.9); }
  gemme(g, cx, cy, 11.5, 9, ["#ffffff", "#dff2ff", "#8fbcdc", "#4a7698"], { monture: 2 });
  g.restore();
}
const refletsEscarpin = g => { reflet(g, 52, 226, 22, 4, .6, -.45); eclat(g, 102, 184, 13); eclat(g, 300, 118, 9); eclat(g, 341, 206, 8); };

// ------------------------------------------------------------------ Sac à main matelassé
const LAGON = ["#a6f0e6", "#46c4bd", "#1a9696", "#0c6470", "#073f4c"];
function capiton(g, d, x0, y0, w, h, nx, ny, tons, { bouton } = {}) {
  dansForme(g, d, () => {
    g.fillStyle = tons[3]; g.fillRect(x0 - w, y0 - h, w * (nx + 2), h * (ny + 2));
    for (let j = 0; j <= ny * 2; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * w + (j % 2 ? w / 2 : 0), y = y0 + j * h / 2;
      const l = `M${x} ${y - h / 2} Q${x + w * .22} ${y - h * .22} ${x + w / 2} ${y} Q${x + w * .22} ${y + h * .22} ${x} ${y + h / 2} Q${x - w * .22} ${y + h * .22} ${x - w / 2} ${y} Q${x - w * .22} ${y - h * .22} ${x} ${y - h / 2} Z`;
      remplir(g, l, radial(g, x - w * .14, y - h * .18, 1, x, y, w * .56, [tons[0], tons[1], tons[2], tons[3]]));
      ellipse(g, x - w * .13, y - h * .17, w * .12, h * .07, "rgba(255,255,255,.55)", -.7);
    }
    for (let j = 0; j <= ny * 2; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * w + (j % 2 ? w / 2 : 0), y = y0 + j * h / 2;
      for (const s of [-1, 1]) { trait(g, [[x, y - h / 2], [x + s * w / 2, y]], tons[4], 1.6); g.setLineDash([3, 2.6]); trait(g, [[x + s * .3, y - h / 2 - .8], [x + s * w / 2, y - .8]], "rgba(255,246,214,.75)", 1); g.setLineDash([]); }
    }
    if (bouton) for (let j = 0; j <= ny * 2; j++) for (let i = 0; i <= nx; i++) bouton(x0 + i * w + (j % 2 ? w / 2 : 0), y0 + j * h / 2 - h / 2);
  });
}
function sacluxe(g) {
  const o = { creux: "rgba(0,34,44,.6)", clair: "rgba(220,255,250,.65)", contour: "rgba(2,40,50,.85)" };
  // anse arrière puis chaîne
  chaine(g, "M92 122 C98 46 156 18 200 18 C244 18 302 46 308 122", 9.5, 13.4);
  // fond et soufflets
  const corps = "M72 116 H328 C344 154 354 206 356 250 C357 274 344 288 322 288 H78 C56 288 43 274 44 250 C46 206 56 154 72 116 Z";
  vol(g, corps, lineaire(g, 44, 0, 356, 0, [LAGON[3], LAGON[2], LAGON[2], LAGON[3]]), { ...o, flou: 14 });
  const face = "M80 124 H320 C334 160 342 208 343 246 C344 266 334 277 318 277 H82 C66 277 56 266 57 246 C58 208 66 160 80 124 Z";
  capiton(g, face, 56, 130, 36, 36, 8, 5, LAGON);
  ombreInterne(g, new Path2D(face), "rgba(0,30,40,.6)", 18, -4, -8); courbe(g, face, "rgba(2,40,50,.8)", 1.6);
  filOr(g, "M80 126 C66 160 58 208 57 246 C56 266 66 277 82 277 H318 C334 277 344 266 343 246 C342 208 334 160 320 126", 3.2);
  // coins en or ciselé
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, d = `M${X(156)} 236 C${X(158)} 270 ${X(146)} 288 ${X(116)} 288 C${X(124)} 276 ${X(126)} 262 ${X(138)} 256 C${X(148)} 252 ${X(146)} 240 ${X(156)} 236 Z`;
    vol(g, d, radial(g, X(140) - 8, 262, 2, X(138), 266, 30, ["#fffbe0", "#ffdf86", "#d99b2c", "#8a520e"]), { flou: 4 }); voluteOr(g, X(141), 270, 8, s > 0 ? 3.6 : -.5, s, 2.2, 1.2); bouleOr(g, X(153), 236, 5);
  }
  // rabat
  const rabat = "M66 112 C66 104 72 100 82 100 H318 C328 100 334 104 334 112 L340 142 C344 176 312 196 276 200 C246 204 226 212 200 220 C174 212 154 204 124 200 C88 196 56 176 60 142 Z";
  porte(g, rabat, { couleur: "rgba(0,24,34,.75)", r: 14, dy: 8 });
  vol(g, rabat, LAGON[2], { ...o, flou: 10 });
  const dedans = "M76 114 C76 110 80 108 86 108 H314 C320 108 324 110 324 114 L330 144 C332 170 304 186 272 190 C244 194 224 202 200 209 C176 202 156 194 128 190 C96 186 68 170 70 144 Z";
  capiton(g, dedans, 56, 116, 36, 36, 8, 3, LAGON, { bouton: (x, y) => bouleOr(g, x, y, 2.6) });
  ombreInterne(g, new Path2D(dedans), "rgba(0,30,40,.5)", 12, -3, -5);
  filOr(g, dedans, 3.4); couture(g, "M71 112 L65 142 C62 172 90 190 124 195 C154 199 174 207 200 214.5 C226 207 246 199 276 195 C310 190 338 172 335 142 L329 112", "#eafff8", 1.3);
  // attaches de la chaîne
  for (const x of [92, 308]) { vol(g, rr(x - 15, 100, 30, 24, 7), orV(g, 100, 124), { flou: 4 }); gemme(g, x, 112, 5.5, 5.5, AMETHYSTE, { monture: 1.6 }); }
  // fermoir papillon
  g.save(); g.translate(200, 204); porte(g, ovale(0, 0, 36, 24), { couleur: "rgba(0,20,30,.6)", r: 9, dy: 5 });
  vol(g, ovale(0, 0, 40, 27), orV(g, -27, 27), { flou: 5 }); vol(g, ovale(0, 0, 35, 22.5), radial(g, -8, -6, 2, 0, 0, 38, ["#fff8e6", "#f3dcae", "#c99a52"]), { flou: 5 });
  for (const s of [-1, 1]) {
    const X = x => s * x;
    for (const [d, t] of [[`M${X(2)} -1 C${X(6)} -18 ${X(24)} -22 ${X(29)} -14 C${X(33)} -6 ${X(20)} 3 ${X(2)} 2 Z`, ["#ffd3ec", "#e85aa8", "#8a1c66"]], [`M${X(2)} 1 C${X(12)} 1 ${X(25)} 5 ${X(22)} 14 C${X(17)} 21 ${X(5)} 14 ${X(2)} 5 Z`, ["#e4d0ff", "#9a62e0", "#4a1f8c"]]]) { courbe(g, d, "rgba(60,22,0,.8)", 4.4); courbe(g, d, "#e8b244", 3); remplir(g, d, radial(g, X(14), -6, 1, X(14), 0, 20, t)); courbe(g, d, "#ffe9a6", .9); }
    trait(g, [[X(4), 0], [X(22), -13]], "#ffe9a6", 1); trait(g, [[X(4), 1], [X(17), 11]], "#ffe9a6", 1); ellipse(g, X(20), -13, 3, 1.8, "rgba(255,255,255,.8)", s * -.4);
    courbe(g, `M0 -10 Q${X(3)} -18 ${X(9)} -19`, "#8a520e", 1.6);
  }
  vol(g, "M-3.5 -10 Q0 -14 3.5 -10 L3 12 Q0 18 -3 12 Z", orH(g, -4, 4), { flou: 2 }); g.restore();
  // foulard de soie noué à l'anse
  const soie = d => { porte(g, d, { couleur: "rgba(0,24,34,.6)", r: 7, dy: 4 }); vol(g, d, lineaire(g, 60, 60, 130, 180, ["#ffb08a", "#f26a52", "#d2403e"]), { flou: 8, creux: "rgba(100,6,10,.5)", clair: "rgba(255,240,226,.7)", contour: "rgba(100,14,10,.8)" }); };
  for (const [d, l] of [["M98 78 C88 100 78 122 52 138 C48 124 40 116 28 112 C54 100 72 86 88 68 Z", "M92 74 C78 98 64 114 38 124"], ["M96 78 C112 102 118 132 112 170 C100 162 88 162 76 168 C86 134 84 104 84 76 Z", "M91 80 C100 108 100 136 94 162"]]) { soie(d); dansForme(g, d, () => { courbe(g, l, "rgba(255,226,196,.55)", 6); for (const [x, y] of long(l, 13, 8)) { fleurette(g, x - 5, y, 4.2, "#fff3d8", "#e2a02c"); ellipse(g, x + 9, y + 3, 2, 2, "#fff3d8"); } courbe(g, d, "#fff0d0", 5); courbe(g, d, "#d2403e", 1.6); }); courbe(g, d, "rgba(100,14,10,.8)", 1.2); }
  for (const d of ["M90 72 C70 40 44 40 40 56 C38 74 64 84 90 74 Z", "M94 72 C104 40 132 34 138 50 C142 68 118 82 94 74 Z"]) { soie(d); dansForme(g, d, () => courbe(g, d, "#fff0d0", 4)); courbe(g, d, "rgba(100,14,10,.8)", 1.2); }
  for (const [x, y] of [[56, 58], [68, 66], [122, 54], [110, 64]]) fleurette(g, x, y, 4.2, "#fff3d8", "#e2a02c");
  courbe(g, "M88 71 Q74 62 66 56 M96 70 Q106 60 114 50", "rgba(120,10,16,.5)", 1.8);
  vol(g, "M82 64 Q92 58 102 63 Q106 73 101 82 Q91 87 82 81 Q78 72 82 64 Z", lineaire(g, 80, 60, 104, 84, ["#ffcfae", "#f26a52", "#b82a30"]), { flou: 4, creux: "rgba(100,6,10,.5)", contour: "rgba(100,14,10,.8)" });
  courbe(g, "M88 62 Q85 72 88 83 M96 61 Q98 72 95 84", "rgba(120,10,16,.5)", 1.4);
}
const refletsSac = g => { reflet(g, 120, 126, 44, 8, .5, -.04); reflet(g, 66, 226, 4, 30, .35, .06); eclat(g, 222, 188, 9); eclat(g, 326, 268, 8); };

// ------------------------------------------------------------------ Lion royal en peluche
const FAUVE = ["#ffe2a6", "#f7c065", "#dd9738", "#a6621c"], TF = ["#ffeabc", "#f9ce80", "#c9812c", "#b06c20"];
const CRINS = [["#7a3a14", "#a8541e", "#5a2508"], ["#a8541e", "#d0762c", "#7a3a14"], ["#cf772c", "#f0a048", "#9a4c18"]];
function meche(g, x, y, l, w, a, [moyen, clair, fonce], c = .25) {
  g.save(); g.translate(x, y); g.rotate(a);
  const d = `M${-l * .3} ${-w * .4} C${l * .1} ${-w * .85} ${l * .7} ${-w * .75 + c * l * .2} ${l} ${c * l * 1.3} C${l * .8} ${w * .15 + c * l * .75} ${l * .35} ${w * .85} ${-l * .3} ${w * .4} Z`, p = new Path2D(d);
  remplir(g, p, lineaire(g, 0, -w * .7, 0, w * .7, [clair, moyen, fonce])); courbe(g, p, "rgba(60,22,4,.4)", 1);
  // brins de fourrure qui suivent la courbe de la mèche
  g.save(); g.clip(p);
  for (let k = 0; k < 7; k++) { const q = -.5 + k / 6; courbe(g, `M${-l * .2 + (k * 5) % 7} ${w * q * .9} C${l * .25} ${w * q * 1.5} ${l * .6} ${w * q * 1.1 + c * l * .4} ${l * (.8 + (k * 3 % 5) * .04)} ${c * l * 1.1 + w * q * .25}`, k % 2 ? fonce : "#ffd08a", 1.1); }
  g.restore(); g.restore();
}
function lion(g) {
  const o = { flou: 15, creux: "rgba(110,46,0,.5)", clair: "rgba(255,244,206,.6)", contour: "rgba(94,44,10,.65)" };
  // queue et toupet
  courbe(g, "M330 256 C372 268 392 232 372 196", "rgba(94,44,10,.8)", 17); courbe(g, "M330 256 C372 268 392 232 372 196", "#dd9738", 14.6); courbe(g, "M332 253 C368 263 386 232 369 198", "#ffd98e", 4);
  for (const [a, l, t, c] of [[-2.75, 30, 0, .3], [-.5, 22, 0, -.3], [-2.3, 40, 1, .3], [-.95, 34, 1, -.3], [-1.95, 50, 1, .24], [-1.3, 46, 2, -.2], [-1.65, 54, 2, .16]]) meche(g, 372, 204, l, 19, a, CRINS[t], c);
  g.save(); g.translate(373, 206); g.rotate(-.12); vol(g, rr(-13, -6, 26, 12, 5), orH(g, -13, 13), { flou: 4 }); gemme(g, 0, 0, 3.4, 3.4, AMETHYSTE, { monture: 1 }); g.restore();
  poils(g, ovale(370, 176, 26, 34), [346, 146, 394, 206], 70, () => -1.7, ["#ffce80", "#6a300e"], { l: 12, a: .4 });
  // croupe et patte arrière
  const croupe = "M210 166 C262 146 326 160 346 206 C360 242 350 274 318 280 H190 Z";
  vol(g, croupe, radial(g, 280, 186, 8, 284, 226, 92, FAUVE), o); poils(g, croupe, [190, 150, 360, 284], 500, () => .7, TF, { l: 10 });
  // cape de velours violet bordée d'hermine
  const cape = "M150 150 C210 130 300 132 336 168 C356 190 364 222 358 246 C330 264 280 262 246 256 C214 252 196 262 178 276 L128 276 Z";
  porte(g, cape, { couleur: "rgba(50,10,20,.6)", r: 9, dy: 5 });
  vol(g, cape, radial(g, 268, 158, 8, 262, 204, 116, ["#b184ee", "#7e46cc", "#55249a", "#32105f"]), { flou: 16, creux: "rgba(26,0,60,.6)", clair: "rgba(226,200,255,.6)", contour: "rgba(34,8,64,.8)" });
  dansForme(g, cape, () => {
    flou(g, 4, () => { for (const [d, c, e] of [["M236 140 C250 180 246 220 232 258", "rgba(30,4,66,.55)", 12], ["M258 140 C276 178 276 220 266 260", "rgba(206,170,255,.5)", 9], ["M284 142 C308 176 312 220 304 262", "rgba(30,4,66,.5)", 11], ["M306 148 C332 180 338 214 332 256", "rgba(206,170,255,.45)", 8]]) courbe(g, d, c, e); });
    motif(g, fibres(3, 900, 5), { alpha: .22 });
    // semis de petites étoiles d'or
    for (const [x, y] of [[252, 168], [290, 164], [270, 192], [308, 192], [246, 214], [288, 220], [326, 220], [262, 236], [334, 194]]) { for (const [d, c] of [[.8, "rgba(20,0,40,.6)"], [0, "#ffd976"]]) remplir(g, ligne(Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 2.7 : 6; return [x + d + Math.cos(a) * r, y + d + Math.sin(a) * r]; })) + " Z", c); }
  });
  const ourlet = "M362 236 C366 246 364 256 356 262 C328 278 280 276 246 270 C224 267 208 274 196 284 L170 274 C192 254 214 246 248 250 C286 256 326 256 346 242 C352 236 358 232 362 236 Z";
  vol(g, ourlet, lineaire(g, 0, 238, 0, 282, ["#ffffff", "#fbf3ea", "#cdb9a8"]), { flou: 8, contour: "rgba(90,60,50,.6)" }); poils(g, ourlet, [170, 232, 366, 286], 380, () => 1.3, ["#ffffff", "#e6d8ca", "#c9b4a4"], { l: 8 });
  for (const [x, y, a] of [[220, 258, .3], [250, 259, .1], [280, 263, 0], [310, 264, -.15], [338, 257, -.4]]) { g.save(); g.translate(x, y); g.rotate(a); remplir(g, "M0 -5 C4 0 4 6 0 9 C-4 6 -4 0 0 -5 Z", "#2a1c1e"); g.restore(); }
  // poitrail et pattes avant étendues
  const buste = "M92 176 C96 236 100 270 116 282 H222 C236 262 238 220 236 176 Z";
  vol(g, buste, radial(g, 150, 210, 8, 164, 226, 80, FAUVE), o); poils(g, buste, [90, 170, 240, 284], 420, () => Math.PI / 2, TF, { l: 10 });
  for (const s of [-1, 1]) {
    const c = 163 + s * 46, d = `M${c - 32} 262 C${c - 34} 240 ${c - 20} 230 ${c} 230 C${c + 20} 230 ${c + 34} 240 ${c + 32} 262 C${c + 32} 282 ${c + 18} 290 ${c} 290 C${c - 18} 290 ${c - 32} 282 ${c - 32} 262 Z`;
    porte(g, d, { couleur: "rgba(80,34,0,.55)", r: 8, dy: 3 }); vol(g, d, radial(g, c - 8, 244, 4, c, 260, 38, ["#fff0c8", "#fbcf7e", "#e2a244", "#b06c20"]), o); poils(g, d, [c - 34, 228, c + 34, 292], 200, (x, y) => Math.atan2(y - 236, x - c), TF, { l: 8 });
    ellipse(g, c, 276, 11, 7.5, "#a65a3c"); ellipse(g, c - .5, 275, 9, 5.8, "#e08c70"); for (const k of [-1, 0, 1]) { ellipse(g, c + k * 12, 261 - (k ? 0 : 3), 5.2, 5, "#a65a3c"); ellipse(g, c + k * 12 - .4, 260 - (k ? 0 : 3), 4, 3.7, "#e08c70"); }
  }
  // crinière : trois couronnes de mèches
  const cx = 163, cy = 122;
  porte(g, ovale(cx, cy + 4, 84, 84), { couleur: "rgba(60,20,0,.6)", r: 16, dy: 8 });
  for (const [n, r, l, w, t, dec] of [[24, 62, 46, 30, 0, 0], [22, 56, 40, 27, 1, .13], [20, 48, 33, 24, 2, .05]]) {
    for (let k = 0; k < n; k++) { const a = dec + Math.PI / 2 + k * 2 * Math.PI / n, b = a; meche(g, cx + Math.cos(b) * r, cy + Math.sin(b) * r, l + ((k * 7) % 5) * 2, w, b, CRINS[t], (Math.cos(b) >= 0 ? 1 : -1) * (.2 + (k % 3) * .07)); }
    // oreilles entre deux rangs
    if (t === 0) for (const s of [-1, 1]) { const x = cx + s * 62, y = cy - 66; vol(g, ovale(x, y, 21, 21), radial(g, x - 5, y - 6, 2, x, y, 22, FAUVE), { ...o, flou: 7 }); ellipse(g, x - s * 2, y + 3, 12, 12, radial(g, x, y, 1, x, y, 13, ["#c97e58", "#f0b48c"])); poils(g, ovale(x, y, 13, 13), [x - 14, y - 14, x + 14, y + 14], 40, () => -Math.PI / 2 - s * -.4, ["#fff3d8", "#fbd9a0"], { l: 10 }); }
  }
  // tête
  const tete = "M163 64 C198 64 218 86 220 116 C222 152 198 176 163 176 C128 176 104 152 106 116 C108 86 128 64 163 64 Z";
  porte(g, tete, { couleur: "rgba(70,26,0,.65)", r: 9, dy: 3 }); vol(g, tete, radial(g, 148, 86, 6, 163, 122, 66, FAUVE), o); poils(g, tete, [104, 62, 222, 178], 700, (x, y) => Math.atan2(y - 134, x - 163), TF, { l: 8 });
  // houppe
  for (const [x, a, l, t, c] of [[-14, 2.1, 24, 1, -.3], [15, .95, 24, 1, .3], [-6, 1.8, 28, 2, -.3], [8, 1.25, 27, 2, .35], [0, 1.5, 31, 2, .2]]) meche(g, 163 + x, 62, l, 15, a, CRINS[t], c);
  // museau
  for (const s of [-1, 1]) { const x = 163 + s * 17, d = ovale(x, 146, 23, 18); vol(g, d, radial(g, x - 5, 138, 2, x, 146, 24, ["#ffffff", "#fff3dc", "#e6c496"]), { flou: 7, creux: "rgba(130,70,20,.4)", contour: null }); poils(g, d, [x - 24, 128, x + 24, 164], 90, () => s > 0 ? .4 : Math.PI - .4, ["#ffffff", "#fff8ea", "#dcc09a"], { l: 7 }); for (const [a, b] of [[4, 0], [11, 3], [8, -6]]) ellipse(g, x + s * a, 147 + b, 1.5, 1.5, "rgba(110,60,30,.75)"); }
  ellipse(g, 163, 163, 13, 7, "#f3dcb4"); courbe(g, "M163 142 V154 M163 154 C158 163 146 163 142 156 M163 154 C168 163 180 163 184 156", "#5a2c18", 2.6);
  vol(g, "M147 129 C150 121 176 121 179 129 C180 137 170 145 163 145 C156 145 146 137 147 129 Z", radial(g, 158, 126, 1, 163, 133, 18, ["#c98a78", "#8a4438", "#4a1c18"]), { flou: 4, clair: null }); ellipse(g, 158, 127, 5, 2.2, "rgba(255,255,255,.75)", -.15);
  // yeux d'ambre et sourcils
  for (const s of [-1, 1]) {
    const x = 163 + s * 29;
    ellipse(g, x, 111, 12.5, 14, "rgba(94,44,10,.55)"); ellipse(g, x, 110, 11, 12.5, "#1a0e0a"); ellipse(g, x, 111.5, 9.2, 10.2, radial(g, x, 119, 1, x, 111, 12, ["#ffe07a", "#d98a1c", "#5a2c08"])); ellipse(g, x, 110, 5.4, 6.8, "#0e0604");
    ellipse(g, x - 3.5, 104.5, 3.6, 4.3, "#ffffff"); ellipse(g, x + 3.5, 116, 1.9, 2.2, "rgba(255,255,255,.9)");
    courbe(g, `M${x - 10} ${92 + (s < 0 ? 1.5 : -1)} Q${x} 86 ${x + 10} ${92 + (s < 0 ? -1 : 1.5)}`, "#8a4a18", 3.6); ellipse(g, 163 + s * 44, 137, 9, 5.5, "rgba(240,120,90,.35)");
  }
  // agrafe de la cape
  filOr(g, "M100 192 C120 216 206 216 226 192", 5); perlage(g, "M100 192 C120 216 206 216 226 192", 2.4, 5.5);
  for (const x of [100, 226]) bouleOr(g, x, 192, 9);
  gemme(g, 163, 211, 13, 13, RUBIS, { monture: 5 }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; perle(g, 163 + Math.cos(a) * 17.5, 211 + Math.sin(a) * 17.5, 3); }
}
const refletsLion = g => { reflet(g, 292, 150, 26, 7, .35, .15); };

// ------------------------------------------------------------------ Montre à gousset en or
const LAITON = ["#fff3b8", "#f0bb48", "#a86a16"], ACIER = ["#e6f2ff", "#7fa4d8", "#2a4b94"], CUIVRE = ["#ffd9bc", "#e08a58", "#8a3e1c"];
// Roue dentée : couronne, dents, bras courbes, moyeu en rubis.
function rouage(g, x, y, r, dents, tons, { bras: n = 5, rot = 0, rubis = 3.4 } = {}) {
  const pts = [], pas = Math.PI * 2 / dents;
  for (let k = 0; k < dents; k++) { const a = rot + k * pas; for (const [t, q] of [[0, .88], [.18, 1], [.5, 1], [.68, .88]]) pts.push([x + Math.cos(a + t * pas) * r * q, y + Math.sin(a + t * pas) * r * q]); }
  let d = ligne(pts) + " Z"; const q0 = r * .24, q1 = r * .68;
  for (let k = 0; k < n; k++) { const a = rot + k * 2 * Math.PI / n + .2, b = a + 2 * Math.PI / n - .4, p = (t, q) => `${(x + Math.cos(t) * q).toFixed(2)} ${(y + Math.sin(t) * q).toFixed(2)}`; d += ` M${p(a + .1, q0 * 1.25)} L${p(a, q1)} A${q1} ${q1} 0 0 1 ${p(b, q1)} L${p(b - .1, q0 * 1.25)} Z`; }
  const c = new Path2D(d);
  g.save(); g.translate(1.4, 2.6); g.fillStyle = "rgba(10,8,24,.5)"; g.fill(c, "evenodd"); g.restore();
  g.fillStyle = lineaire(g, x - r, y - r, x + r, y + r, tons); g.fill(c, "evenodd"); g.strokeStyle = "rgba(40,18,4,.75)"; g.lineWidth = .9; g.stroke(c);
  cercle(g, x, y, r * .78, "rgba(255,255,240,.5)", .9);
  if (rubis) { boule(g, x, y, rubis + 1.8, ["#fffbe0", "#ffdf86", "#d99b2c", "#7e480a"]); boule(g, x, y, rubis, ["#ffb3c0", "#f0385c", "#8a0a30"], null); ellipse(g, x - rubis * .3, y - rubis * .35, rubis * .3, rubis * .22, "#fff"); }
}
function montre(g) {
  // chaîne et breloque
  chaine(g, "M142 30 C96 8 44 36 30 92 C20 134 24 168 30 196", 8.6, 12);
  cercle(g, 31, 206, 8, "rgba(56,22,0,.85)", 5.4); cercle(g, 31, 206, 8, "#e8b244", 3.6);
  vol(g, "M22 214 H40 L43 226 C50 232 51 240 50 250 L48 262 H14 L12 250 C11 240 12 232 19 226 Z", orH(g, 11, 51), { flou: 5 }); vol(g, rr(10, 258, 42, 16, 6), orH(g, 10, 52), { flou: 4 }); gemme(g, 31, 243, 9, 9, EMERAUDE, { monture: 2 }); perlage(g, "M15 266 H48", 3, 5.5);
  // couvercle ouvert, vu de l'intérieur
  const cx = 320, cy = 178, ov = (k, dx = 0) => ovale(cx + dx, cy, 66 * k, 104 * k);
  vol(g, ovale(cx + 3, cy, 66, 104), orH(g, 260, 392), { flou: 6 }); vol(g, ov(.97), lineaire(g, 256, 90, 386, 270, OR), { flou: 5 });
  vol(g, ov(.86), radial(g, 300, 130, 6, cx, cy, 104, ["#fffbe4", "#ffe08a", "#e2a63a", "#a8681a"]), { flou: 14 });
  g.save(); g.translate(cx, cy); g.scale(.64, 1);
  // guilloché en soleil, couronne de laurier, rose gravée
  g.save(); g.beginPath(); g.arc(0, 0, 86, 0, 7); g.clip();
  for (let k = 0; k < 72; k++) { const a = k * Math.PI / 36; courbe(g, `M${Math.cos(a) * 58} ${Math.sin(a) * 58} Q${Math.cos(a + .1) * 72} ${Math.sin(a + .1) * 72} ${Math.cos(a) * 88} ${Math.sin(a) * 88}`, k % 2 ? "rgba(110,58,4,.5)" : "rgba(255,252,220,.8)", 1.7); }
  g.restore(); cercle(g, 0, 0, 58, "rgba(110,58,4,.75)", 2); cercle(g, 0, 1.5, 56, "rgba(255,252,220,.8)", 1.2);
  for (let k = 0; k < 26; k++) { const a = k * 2 * Math.PI / 26; for (const s of [-1, 1]) { feuilleT(g, Math.cos(a) * 45 + .8, Math.sin(a) * 45 + 1, 13, a + Math.PI / 2 + s * .6, "#fff6c8"); feuilleT(g, Math.cos(a) * 45, Math.sin(a) * 45, 12.5, a + Math.PI / 2 + s * .6, "#b5761c"); } }
  for (const [r, l, w, t] of [[19, 13, 8.6, 0], [11, 9.5, 6.4, .39]]) for (let k = 0; k < 8; k++) { const a = t + k * Math.PI / 4, X = Math.cos(a) * r, Y = Math.sin(a) * r; ellipse(g, X + .8, Y + 1.4, l, w, "rgba(100,50,2,.9)", a); ellipse(g, X, Y, l - .8, w - .8, lineaire(g, -28, -28, 28, 28, ["#fff6c8", "#eebc50", "#b5761c"]), a); trait(g, [[X * .6, Y * .6], [X * 1.4, Y * 1.4]], "rgba(110,58,4,.6)", 1.1); }
  boule(g, 0, 0, 7, ["#ffd3da", "#f0385c", "#8a0a30"]);
  g.restore();
  // boîtier
  const x = 158, y = 176;
  vol(g, rr(250, 150, 20, 52, 6), orV(g, 150, 202), { flou: 5 }); for (const k of [163, 176, 189]) courbe(g, `M251 ${k} H269`, "rgba(80,36,0,.8)", 1.8);
  // bélière et couronne de remontoir
  for (const [c, e] of [["rgba(56,22,0,.85)", 12], ["#c98a26", 9.6], ["#ffe493", 4]]) { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); g.ellipse(x, 36, 23, 20, 0, 0, 7); g.stroke(); }
  vol(g, rr(x - 11, 52, 22, 22, 4), orH(g, x - 11, x + 11), { flou: 4 }); vol(g, rr(x - 17, 42, 34, 19, 6), orH(g, x - 17, x + 17), { flou: 4 }); for (let k = -3; k <= 3; k++) trait(g, [[x + k * 4.5, 45], [x + k * 4.5, 58]], "rgba(80,36,0,.7)", 1.5);
  porte(g, ovale(x, y, 107), { couleur: "rgba(50,20,0,.6)", r: 12, dy: 5 });
  vol(g, ovale(x, y, 108), lineaire(g, 60, 80, 256, 272, [[0, "#fff6cf"], [.2, "#f3c353"], [.45, "#b87519"], [.6, "#ffe28a"], [.8, "#d6982b"], [1, "#7a470a"]]), { flou: 7 });
  for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30; trait(g, [[x + Math.cos(a) * 101, y + Math.sin(a) * 101], [x + Math.cos(a) * 106.5, y + Math.sin(a) * 106.5]], "rgba(90,42,0,.6)", 1.8); }
  vol(g, ovale(x, y, 98), lineaire(g, 70, 90, 246, 262, ["#8a520e", "#ffe493", "#fffadf", "#d6982b"]), { flou: 3 });
  // cadran d'émail
  vol(g, ovale(x, y, 92), radial(g, x - 30, y - 40, 6, x, y, 94, ["#ffffff", "#fffaec", "#f3e2be"]), { flou: 9, clair: null });
  for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30, c = k % 5 === 0; if (c) ellipse(g, x + Math.cos(a) * 86.5, y + Math.sin(a) * 86.5, 2.3, 2.3, "#c98a26"); else ellipse(g, x + Math.cos(a) * 86.5, y + Math.sin(a) * 86.5, .9, .9, "#2a2440"); }
  g.fillStyle = "#1c2450"; g.font = "bold 17px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle";
  ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, k) => { const a = k * Math.PI / 6 - Math.PI / 2; g.save(); g.translate(x + Math.cos(a) * 73, y + Math.sin(a) * 73); g.rotate(a + Math.PI / 2); g.scale(.86, 1.12); g.fillText(n, 0, 1); g.restore(); });
  // ouverture sur le mécanisme
  const R = 60; ellipse(g, x, y, R + 3.5, R + 3.5, orR(g, x, y, R + 4)); cercle(g, x, y, R + 3.5, "rgba(80,36,0,.7)", 1);
  g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
  g.fillStyle = radial(g, x - 14, y - 20, 4, x, y, R, ["#5a6ea8", "#33427c", "#161d48"]); g.fillRect(90, 100, 140, 150);
  for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) cercle(g, x + i * 9 + (j % 2 ? 4.5 : 0), y + j * 8, 4.6, "rgba(190,210,255,.14)", 1);
  rouage(g, x - 27, y + 24, 30, 28, LAITON, { rot: .1 }); rouage(g, x + 33, y - 28, 25, 24, CUIVRE, { bras: 4, rot: .2 }); rouage(g, x - 27, y - 32, 20, 18, ACIER, { bras: 4 });
  // balancier et spiral bleu
  g.save(); g.translate(x + 26, y + 27); ellipse(g, 1, 2.5, 27, 27, "rgba(10,8,24,.35)"); for (const [c, e] of [["rgba(56,22,0,.8)", 6.6], ["#d99b2c", 5], ["#fff0b4", 1.6]]) cercle(g, 0, 0, 24, c, e);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; bouleOr(g, Math.cos(a) * 24, Math.sin(a) * 24, 2.2); }
  trait(g, [[-23, 0], [23, 0]], "rgba(56,22,0,.8)", 5); trait(g, [[-23, 0], [23, 0]], "#f0bb48", 3.4); const spi = Array.from({ length: 121 }, (_, k) => { const a = k / 120 * Math.PI * 8, q = 16 - k / 120 * 13; return [Math.cos(a) * q, Math.sin(a) * q]; }); trait(g, spi, "#0f1c5a", 2.6); trait(g, spi, "#8fbcff", 1.4); g.restore();
  // pont ciselé et rubis
  const pont = `M${x - 60} ${y - 6} C${x - 40} ${y - 18} ${x - 14} ${y - 14} ${x} ${y - 14} C${x + 14} ${y - 14} ${x + 20} ${y + 4} ${x + 12} ${y + 12} C${x + 2} ${y + 20} ${x - 14} ${y + 12} ${x - 30} ${y + 10} C${x - 44} ${y + 8} ${x - 52} ${y + 12} ${x - 62} ${y + 14} Z`;
  porte(g, pont, { couleur: "rgba(6,6,24,.7)", r: 6, dy: 3 }); vol(g, pont, lineaire(g, x - 60, y - 14, x + 10, y + 18, ["#fff6cf", "#f0c25a", "#c98a26"]), { flou: 4 }); voluteOr(g, x - 36, y - 2, 7, 0, 1, 1.8, 1.3);
  for (const [a, b] of [[-14, 2]]) { boule(g, x + a, y + b, 4.6, ["#ffb3c0", "#f0385c", "#8a0a30"]); }
  ombreInterne(g, ovale(x, y, R), "rgba(0,0,20,.7)", 10, -3, -6); g.restore();
  // aiguilles d'acier bleui
  const aiguille = (a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); const d = `M${-w} 0 L${-w * .7} ${-l * .48} C${-w * 2.6} ${-l * .56} ${-w * 2.6} ${-l * .72} 0 ${-l * .76} C${w * 2.6} ${-l * .72} ${w * 2.6} ${-l * .56} ${w * .7} ${-l * .48} L${w} 0 L${w * .8} 14 H${-w * .8} Z M0 ${-l * .54} C${-w * 1.2} ${-l * .58} ${-w * 1.2} ${-l * .67} 0 ${-l * .7} C${w * 1.2} ${-l * .67} ${w * 1.2} ${-l * .58} 0 ${-l * .54} Z M${-w * .55} ${-l * .74} L0 ${-l} L${w * .55} ${-l * .74} Z`; g.save(); g.translate(2, 3); remplir(g, d, "rgba(20,10,0,.35)"); g.restore(); remplir(g, d, lineaire(g, -w * 2, 0, w * 2, 0, ["#5c8cf0", "#2450b8", "#0e2468"])); courbe(g, d, "rgba(6,14,50,.8)", .8); g.restore(); };
  aiguille(-Math.PI / 3 + .13, 62, 3.6); aiguille(Math.PI / 3 + .02, 84, 3); bouleOr(g, x, y, 7); boule(g, x, y, 3.2, ["#ffb3c0", "#f0385c", "#8a0a30"], null);
}
const refletsMontre = g => { // verre bombé
  g.save(); g.globalAlpha = .5; remplir(g, "M84 148 C96 112 128 90 164 88 C134 104 110 128 100 166 Z", lineaire(g, 90, 90, 130, 160, ["rgba(255,255,255,.95)", "rgba(255,255,255,.1)"])); g.restore();
  reflet(g, 222, 238, 8, 26, .5, .75); eclat(g, 88, 100, 12); eclat(g, 296, 104, 10); };

// ------------------------------------------------------------------ Paon en porcelaine
function plumePaon(g, x, y, a, R, l, tons, oeil) {
  g.save(); g.translate(x, y); g.rotate(a);
  const d = `M-3 -20 C${-l * .5} ${-R * .5} ${-l * .62} ${-R * .72} ${-l * .56} ${-R + l * .5} C${-l * .5} ${-R + l * .1} ${-l * .22} ${-R} 0 ${-R} C${l * .22} ${-R} ${l * .5} ${-R + l * .1} ${l * .56} ${-R + l * .5} C${l * .62} ${-R * .72} ${l * .5} ${-R * .5} 3 -20 Z`, p = new Path2D(d);
  g.save(); g.translate(0, 2.5); g.fillStyle = "rgba(4,24,50,.35)"; g.fill(p); g.restore();
  g.fillStyle = lineaire(g, -l * .5, 0, l * .5, 0, tons); g.fill(p);
  // barbes d'or gravées
  g.save(); g.clip(p); for (let k = 0; k < 9; k++) { const Y = -R + l * 1.25 + k * 8; for (const s of [-1, 1]) courbe(g, `M0 ${Y + 7} Q${s * l * .3} ${Y + 3} ${s * l * .6} ${Y - 7}`, "rgba(255,236,160,.5)", 1.1); } trait(g, [[0, -R + l], [0, -10]], "rgba(255,232,150,.8)", 1.6); ombreInterne(g, p, "rgba(0,24,60,.45)", 5, -2, -2); g.restore();
  courbe(g, p, "rgba(70,34,0,.85)", 3); courbe(g, p, "#f0c25a", 1.9);
  // ocelle
  const Y = -R + l * .56, q = l * .42 * oeil;
  ellipse(g, 0, Y + .8, q * 1.12, q * 1.22, "rgba(70,34,0,.7)"); ellipse(g, 0, Y, q * 1.06, q * 1.16, lineaire(g, -q, Y - q, q, Y + q, ["#fff3b8", "#f0bb48", "#b87819"])); ellipse(g, 0, Y + q * .06, q * .84, q * .92, "#1fa59a"); ellipse(g, 0, Y + q * .06, q * .84, q * .92, radial(g, -q * .3, Y - q * .4, 1, 0, Y, q, ["rgba(170,255,232,.9)", "rgba(20,130,130,0)"]));
  remplir(g, `M0 ${Y - q * .26} C${q * .3} ${Y - q * .66} ${q * .72} ${Y - q * .2} ${q * .52} ${Y + q * .26} C${q * .36} ${Y + q * .62} ${q * .12} ${Y + q * .74} 0 ${Y + q * .78} C${-q * .12} ${Y + q * .74} ${-q * .36} ${Y + q * .62} ${-q * .52} ${Y + q * .26} C${-q * .72} ${Y - q * .2} ${-q * .3} ${Y - q * .66} 0 ${Y - q * .26} Z`, lineaire(g, 0, Y - q * .5, 0, Y + q * .8, ["#4a6cf0", "#2036a8", "#101a5c"]));
  ellipse(g, -q * .26, Y - q * .12, q * .16, q * .1, "rgba(255,255,255,.95)", -.5);
  g.restore();
}
function paon(g) {
  const cx = 200, cy = 218;
  // roue : trois rangs de plumes émaillées
  for (const [n, R, l, A, tons, o] of [[17, 204, 41, 95, ["#7be0c0", "#2aa58c", "#0f6a68"], 1], [14, 160, 39, 89, ["#8fe6f0", "#2f9ec4", "#14568e"], .92], [11, 118, 36, 82, ["#b8f0c8", "#4cbc84", "#1a7a58"], .84]]) {
    const ordre = Array.from({ length: n }, (_, k) => k).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
    for (const k of ordre) { const a = (-A + k * 2 * A / (n - 1)) * Math.PI / 180, q = 1 - .055 * (a / 1.66) ** 2; plumePaon(g, cx, cy, a, R * q, l, tons, o); }
    ellipse(g, cx, cy, R * .5, R * .5, radial(g, cx, cy, R * .2, cx, cy, R * .55, ["rgba(4,30,60,.5)", "rgba(4,30,60,0)"]));
  }
  // socle de porcelaine blanche, filets d'or et guirlande
  const socle = "M92 262 C104 244 132 240 152 232 C170 224 230 224 248 232 C268 240 296 244 308 262 C320 264 324 272 322 280 C320 288 312 290 300 290 H100 C88 290 80 288 78 280 C76 272 80 264 92 262 Z";
  porte(g, socle, { couleur: "rgba(10,20,40,.55)", r: 9, dy: -2 }); vol(g, socle, lineaire(g, 0, 226, 0, 292, ["#ffffff", "#fdf8ee", "#e4d8c8", "#b8a89a"]), { flou: 12, creux: "rgba(90,60,60,.4)" });
  vol(g, "M80 274 C120 268 280 268 320 274 C326 282 320 291 300 291 H100 C80 291 74 282 80 274 Z", orH(g, 76, 324), { flou: 5 }); perlage(g, "M88 282.5 Q200 276 312 282.5", 3.2, 6);
  for (const s of [-1, 1]) { const X = x => 200 + s * x; voluteOr(g, X(96), 260, 9, s > 0 ? 3.5 : -.4, s, 2.6, 1.3); rinceau(g, `M${X(30)} 262 C${X(46)} 270 ${X(62)} 250 ${X(84)} 256`, 9, 8, { c: "#4f9a62", e: 1.5, ombre: "rgba(40,60,30,.25)" }); for (const [a, b, c] of [[38, 262, "#f28ab0"], [54, 259, "#ffc4d6"], [70, 255, "#f28ab0"]]) fleurette(g, X(a), b, 6.5, c, "#f0bb48", 6); }
  // corps
  const corps = "M200 100 C218 100 219 122 221 138 C238 152 246 176 242 200 C238 230 220 246 200 246 C180 246 162 230 158 200 C154 176 162 152 179 138 C181 122 182 100 200 100 Z";
  porte(g, corps, { couleur: "rgba(2,14,50,.75)", r: 14, dy: 5 });
  vol(g, corps, radial(g, 184, 160, 5, 200, 184, 74, ["#a8d6ff", "#4a90f0", "#1d50c4", "#0d2478"]), { flou: 14, creux: "rgba(2,10,70,.6)", contour: "rgba(6,16,70,.85)" });
  dansForme(g, corps, () => { for (let j = 0; j < 9; j++) for (let i = -5; i <= 5; i++) { const x = 200 + i * 11 + (j % 2 ? 5.5 : 0), y = 146 + j * 9.5, w = 5.8; courbe(g, `M${x - w} ${y} C${x - w} ${y + 8} ${x + w} ${y + 8} ${x + w} ${y}`, "rgba(6,16,80,.55)", 2.2); courbe(g, `M${x - w} ${y - .8} C${x - w} ${y + 7} ${x + w} ${y + 7} ${x + w} ${y - .8}`, "rgba(255,226,130,.85)", 1.1); } flou(g, 3, () => { ellipse(g, 180, 176, 9, 24, "rgba(220,240,255,.5)", .25); }); });
  // ailes repliées, liseré d'or
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x;
    // plumes longues d'abord, petites couvertures par-dessus
    for (const [x, y, l, w, a, t] of [[36, 178, 62, 13, .16, 0], [44, 176, 56, 13, .02, 1], [50, 172, 47, 13, -.12, 0], [38, 166, 40, 13, .12, 2], [47, 163, 36, 13, -.06, 2], [40, 154, 27, 14, .04, 3]]) {
      g.save(); g.translate(X(x), y); g.scale(s, 1); g.rotate(a);
      const d = `M${-w * .7} -4 C${-w} ${l * .4} ${-w * .7} ${l * .8} 0 ${l} C${w * .7} ${l * .8} ${w} ${l * .4} ${w * .7} -4 Q0 -12 ${-w * .7} -4 Z`;
      porte(g, d, { couleur: "rgba(2,14,50,.6)", r: 4, dy: 2 }); vol(g, d, lineaire(g, -w, 0, w, 0, [["#9ff0ea", "#2fa6b4", "#12586e"], ["#b0dcff", "#4a90f0", "#1d50c4"], ["#fff8e6", "#f6d68a", "#d09a38"], ["#ffffff", "#fff3d6", "#e6c078"]][t]), { flou: 4, creux: "rgba(2,20,60,.4)", contour: "rgba(70,34,0,.85)", e: 2.6 }); courbe(g, d, "#f0c25a", 1.5); trait(g, [[0, 2], [0, l * .8]], "rgba(255,240,180,.75)", 1.2); g.restore();
    }
  }
  // pattes dorées
  for (const s of [-1, 1]) { trait(g, [[200 + s * 13, 242], [200 + s * 14, 250]], "#7e480a", 7); trait(g, [[200 + s * 13, 242], [200 + s * 14, 250]], "#f0bb48", 4.6); for (const k of [-6, 0, 6]) ellipse(g, 200 + s * 14 + k, 252 + (k ? 0 : 1.5), 4, 2.8, k ? "#d99b2c" : "#ffe08a"); }
  // aigrette
  for (const [a, l] of [[-.62, 31], [-.31, 36], [0, 39], [.31, 36], [.62, 31]]) { const x = 200 + Math.sin(a) * l, y = 80 - Math.cos(a) * l; trait(g, [[200 + Math.sin(a) * 12, 76], [x, y]], "#7e480a", 4); trait(g, [[200 + Math.sin(a) * 12, 76], [x, y]], "#ffdf86", 2.4); gemme(g, x, y, 5, 6, a ? EMERAUDE : SAPHIR, { monture: 2, rot: a }); }
  // tête
  const tete = ovale(200, 92, 25, 24);
  porte(g, tete, { couleur: "rgba(2,14,50,.6)", r: 8, dy: 4 }); vol(g, tete, radial(g, 190, 80, 3, 200, 92, 27, ["#b4dcff", "#4a90f0", "#1d50c4", "#0d2478"]), { flou: 8, creux: "rgba(2,10,70,.6)", contour: "rgba(6,16,70,.85)" });
  for (const s of [-1, 1]) { const x = 200 + s * 11; ellipse(g, x, 91, 9, 10.5, "#fffaf0"); cercle(g, x, 91, 0, "#fff", .1); ellipse(g, x + s * .5, 91.5, 6, 7.5, "#101226"); ellipse(g, x - 1.8, 88, 2.3, 2.8, "#fff"); ellipse(g, x + 2, 95, 1.2, 1.4, "rgba(255,255,255,.85)"); courbe(g, `M${x - 7.5} 81 Q${x} 75.5 ${x + 7.5} 81`, "#f0c25a", 1.8); ellipse(g, 200 + s * 18, 102, 4.5, 2.8, "rgba(255,150,170,.6)"); }
  vol(g, "M200 95 C206 95 208 100 206 104 C204 110 202 112 200 114 C198 112 196 110 194 104 C192 100 194 95 200 95 Z", radial(g, 198, 98, 1, 200, 104, 11, ["#fff3b8", "#f0bb48", "#a86a16"]), { flou: 3 });
  // collier de perles et médaillon
  perlage(g, "M180 130 Q200 144 220 130", 5, 6.2); gemme(g, 200, 146, 7, 8, RUBIS, { monture: 2.6 });
}
const refletsPaon = g => { reflet(g, 188, 80, 7, 5, .85, -.5); reflet(g, 130, 246, 20, 3.5, .8, -.25); eclat(g, 200, 34, 10); eclat(g, 72, 128, 8); eclat(g, 322, 104, 8); };

// ------------------------------------------------------------------ Yacht de collection
function yacht(g) {
  const blanc = (y0, y1) => lineaire(g, 0, y0, 0, y1, ["#ffffff", "#fbf7ee", "#d9d3cc"]), o = { flou: 6, creux: "rgba(60,50,80,.35)", clair: "rgba(255,255,255,.9)", contour: "rgba(40,36,60,.75)" };
  // vitrage fumé bleu nuit, reflets en biais
  const vitre = (d, x0, x1) => { vol(g, d, lineaire(g, x0, 0, x1, 30, ["#143a5c", "#2c6e94", "#7cc4dc", "#2c6e94", "#143a5c"]), { flou: 4, creux: "rgba(0,14,40,.6)", clair: null, contour: "rgba(120,72,10,.95)" }); dansForme(g, d, () => { for (let x = x0; x < x1; x += 34) remplir(g, `M${x + 12} 0 h7 l-60 300 h-7 Z M${x + 23} 0 h3 l-60 300 h-3 Z`, "rgba(255,255,255,.4)"); }); };
  // socle laqué, plaque et berceaux
  vol(g, "M58 246 H342 L352 262 H48 Z", lineaire(g, 0, 246, 0, 262, ["#e08a5c", "#a83e24", "#74200f"]), { flou: 4 });
  vol(g, rr(36, 260, 328, 28, 7), lineaire(g, 0, 260, 0, 288, ["#d4643c", "#8e2a16", "#4a1008"]), { flou: 8, clair: "rgba(255,220,190,.8)" }); filOr(g, "M44 282.5 H356", 2.6); filOr(g, "M50 262 H350", 2);
  vol(g, rr(150, 262, 100, 22, 5), orH(g, 150, 250), { flou: 4 }); for (const x of [157, 243]) ellipse(g, x, 273, 2, 2, "#7e480a");
  for (const [x, r] of [[176, 4], [200, 7], [224, 4]]) remplir(g, ligne(Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * .45 : r; return [x + Math.cos(a) * q, 273 + Math.sin(a) * q]; })) + " Z", "#7a2412");
  // hélice et gouvernail
  vol(g, "M38 196 H56 L58 226 H46 Z", orH(g, 38, 58), { flou: 3 }); for (const a of [0, 1.05, 2.09]) { g.save(); g.translate(68, 214); g.rotate(a); ellipse(g, 0, 0, 14.5, 4.6, "#6c3d08"); ellipse(g, 0, 0, 13.4, 3.6, "#f0bb48"); g.restore(); } bouleOr(g, 68, 214, 5);
  for (const x of [118, 278]) { const d = `M${x - 34} 196 C${x - 20} 224 ${x + 20} 224 ${x + 34} 196 L${x + 24} 232 L${x + 30} 250 H${x - 30} L${x - 24} 232 Z`; vol(g, d, orH(g, x - 34, x + 34), { flou: 5 }); voluteOr(g, x - 9, 236, 6.5, 3, -1, 2, 1.2); voluteOr(g, x + 9, 236, 6.5, .1, 1, 2, 1.2); }
  // mât, arche radar, fanion
  courbe(g, "M150 62 L166 14", "rgba(40,36,60,.85)", 6); courbe(g, "M150 62 L166 14", "#f0c25a", 3.8);
  vol(g, "M166 13 C182 6 192 22 210 15 L204 26 L212 36 C194 42 182 28 161 35 Z", lineaire(g, 164, 0, 212, 0, ["#ff8a6a", "#e8483c", "#a8202a"]), { flou: 4 }); ellipse(g, 183, 24, 4, 4, "#fff3d0");
  vol(g, "M108 72 L124 38 H156 L152 47 H132 L122 72 Z", blanc(38, 72), o); boule(g, 134, 31, 9.5, ["#ffffff", "#f4f0ea", "#b8b4bc"], "rgba(40,36,60,.7)"); filOr(g, "M125 33 H143", 1.8);
  // pont supérieur : poste de pilotage, pare-brise doré
  vol(g, "M96 70 H198 L226 92 H88 Z", blanc(68, 92), o); vitre("M170 71 L180 53 C196 51 210 60 218 78 C212 80 204 76 198 71 Z", 170, 220);
  for (const x of [112, 134]) { vol(g, rr(x, 60, 18, 13, 4), lineaire(g, 0, 60, 0, 73, ["#ff9a7e", "#e2503e", "#a8262a"]), { flou: 3 }); }
  // deuxième pont
  vol(g, "M80 88 H232 C246 98 256 108 264 122 H70 Z", blanc(88, 122), o); vitre("M96 97 H222 C232 103 239 109 244 115 H90 Z", 90, 244); for (const x of [130, 168, 206]) trait(g, [[x, 97], [x - 3, 115]], "#fbf7ee", 3.6);
  filOr(g, "M74 89 H234", 3.4);
  // premier pont
  vol(g, "M54 118 H266 C292 126 312 138 328 158 H44 Z", blanc(118, 154), o); vitre("M74 128 H262 C278 133 290 139 300 147 H66 Z", 66, 300); for (const x of [104, 142, 180, 218, 256]) trait(g, [[x, 128], [x - 3, 147]], "#fbf7ee", 4);
  filOr(g, "M48 119 H270", 3.6);
  // plage arrière : parasol et bains de soleil
  courbe(g, "M42 150 V104", "rgba(40,36,60,.8)", 4.6); courbe(g, "M42 150 V104", "#f0c25a", 3); vol(g, "M10 110 C16 84 68 84 74 110 Q66 105 58 110 Q50 105 42 110 Q34 105 26 110 Q18 105 10 110 Z", lineaire(g, 10, 0, 74, 0, ["#ffb08a", "#f26a52", "#b82a30"]), { flou: 5 }); for (const [a, b] of [[26, 34], [58, 50]]) remplir(g, `M42 91 Q${b} 96 ${a} 110 Q${(a + (a < 42 ? 10 : 74)) / 2} 105 ${a < 42 ? 10 : 74} 110 Q${a < 42 ? 18 : 66} 92 42 91 Z`, "#fff3dc"); courbe(g, "M10 110 C16 84 68 84 74 110", "rgba(100,20,16,.8)", 1.2); bouleOr(g, 42, 89, 4);
  // coque
  const coque = "M14 150 C120 158 262 158 330 146 C354 141 374 133 391 122 C386 146 372 168 350 186 C334 200 314 209 288 210 H72 C44 210 24 202 18 184 C14 172 12 160 14 150 Z";
  porte(g, coque, { couleur: "rgba(20,10,40,.45)", r: 6, dy: -2 });
  vol(g, coque, lineaire(g, 0, 140, 0, 210, ["#4a84d8", "#1d4ba0", "#12306c", "#0c1f4a"]), { flou: 10, creux: "rgba(2,8,40,.6)", clair: "rgba(200,226,255,.8)", contour: "rgba(8,14,44,.9)" });
  dansForme(g, coque, () => {
    remplir(g, "M0 190 C120 196 280 196 360 176 V220 H0 Z", lineaire(g, 0, 188, 0, 212, ["#d8583c", "#9c2a1c", "#5c100c"])); courbe(g, "M0 190 C120 196 280 196 372 172", "#7e480a", 5); courbe(g, "M0 189.5 C120 195.5 280 195.5 372 171.5", "#ffd976", 3);
    remplir(g, "M0 138 C120 150 262 152 334 142 C356 142 376 134 396 120 V130 C378 143 356 151 334 156 C262 168 120 168 0 158 Z", blanc(146, 168)); courbe(g, "M0 160 C120 169 262 169 334 157 C358 152 378 144 398 130", "#7e480a", 3.6); courbe(g, "M0 159.5 C120 168.5 262 168.5 334 156.5 C358 151.5 378 143.5 398 129.5", "#ffd976", 2.2);
    flou(g, 3, () => { courbe(g, "M40 174 C130 180 270 180 344 164", "rgba(190,222,255,.55)", 5); });
  });
  for (let k = 0; k < 8; k++) { const x = 62 + k * 33, y = 178.5 - Math.max(0, k - 5) * 1.6; ellipse(g, x, y + .8, 7, 7, "rgba(6,10,40,.6)"); ellipse(g, x, y, 6.6, 6.6, orR(g, x, y, 6.6)); ellipse(g, x, y, 4.2, 4.2, radial(g, x - 1.5, y - 2, .5, x, y, 4.5, ["#eafcff", "#7cc4dc", "#1f5478"])); }
  // ancre à l'étrave
  g.save(); g.translate(340, 172); g.rotate(.12); for (const [c, e] of [["#5a2e06", 4.8], ["#ffd976", 2.8]]) { courbe(g, "M0 -8 V9 M-5 -3.5 H5 M-8.5 3 C-7 11 7 11 8.5 3", c, e); cercle(g, 0, -10.5, 2.6, c, e * .6); } g.restore();
  // pont avant : bain de soleil et balustrade
  for (const x of [318]) vol(g, `M${x - 16} 141 C${x - 14} 134 ${x + 14} 132 ${x + 22} 137 L${x + 24} 146 Q${x} 151 ${x - 18} 149 Z`, lineaire(g, 0, 133, 0, 150, ["#ff9a7e", "#e2503e", "#a8262a"]), { flou: 4 });
}
const refletsYacht = g => { reflet(g, 90, 266, 30, 3, .8); reflet(g, 320, 266, 20, 3, .6); eclat(g, 372, 138, 9); eclat(g, 236, 104, 9); eclat(g, 200, 268, 7); };

// ------------------------------------------------------------------ Trône en velours
const CRAMOISI = ["#ff9a9c", "#dc3448", "#a8152e", "#6a0a20", "#40040f"];
function trone(g) {
  const sym = f => { f(-1, x => 200 - x); f(1, x => 200 + x); };
  // estrade à deux marches, tapis bordé d'or
  vol(g, rr(48, 270, 304, 20, 5), lineaire(g, 0, 270, 0, 290, ["#fff3c4", "#d99b2c", "#8a520e"]), { flou: 5 }); vol(g, rr(70, 254, 260, 19, 5), lineaire(g, 0, 254, 0, 273, ["#fff3c4", "#d99b2c", "#8a520e"]), { flou: 5 });
  vol(g, "M118 256 H282 L286 272 H290 L294 289 H106 L110 272 H114 Z", lineaire(g, 0, 254, 0, 290, [CRAMOISI[1], CRAMOISI[2], CRAMOISI[1], CRAMOISI[3]]), { flou: 5, creux: "rgba(40,0,10,.5)" }); courbe(g, "M124 257 L117 288 M276 257 L283 288", "#ffd976", 2.4); courbe(g, "M112 272 H288", "rgba(40,0,10,.55)", 2);
  for (const x of [60, 82, 318, 340]) gemme(g, x, 281, 4.6, 4, x % 60 ? SAPHIR : EMERAUDE, { monture: 1.6 });
  // montants torsadés du dossier et pommeaux
  sym((s, X) => {
    const d = `M${X(68)} 64 H${X(88)} V210 H${X(68)} Z`; vol(g, d, orH(g, Math.min(X(68), X(88)), Math.max(X(68), X(88))), { flou: 5 });
    dansForme(g, d, () => { for (let y = 58; y < 214; y += 12) { courbe(g, `M${X(66)} ${y + 12} Q${X(78)} ${y + 9} ${X(90)} ${y}`, "rgba(94,42,0,.75)", 3.4); courbe(g, `M${X(66)} ${y + 15.6} Q${X(78)} ${y + 12.6} ${X(90)} ${y + 3.6}`, "rgba(255,248,208,.8)", 1.6); } });
    vol(g, rr(X(78) - 14, 56, 28, 11, 4), orV(g, 56, 67), { flou: 3 }); bouleOr(g, X(78), 45, 13); gemme(g, X(78), 45, 6, 6, SAPHIR, { monture: 1.6 }); bouleOr(g, X(78), 30, 5);
  });
  // cadre sculpté du dossier
  const cadre = "M134 214 V86 C134 62 150 60 158 48 C168 32 184 30 200 30 C216 30 232 32 242 48 C250 60 266 62 266 86 V214 Z";
  porte(g, cadre, { couleur: "rgba(50,16,0,.6)", r: 9, dy: 3 }); vol(g, cadre, lineaire(g, 128, 40, 272, 210, [[0, "#fff6cf"], [.2, "#f0c050"], [.42, "#b87519"], [.6, "#ffe28a"], [.82, "#d6982b"], [1, "#8a520e"]]), { flou: 8 });
  // velours capitonné à boutons d'or
  const velours = "M148 214 V92 C148 74 164 72 172 60 C178 50 188 48 200 48 C212 48 222 50 228 60 C236 72 252 74 252 92 V214 Z";
  capiton(g, velours, 148, 60, 26, 30, 5, 6, CRAMOISI, { bouton: (x, y) => bouleOr(g, x, y, 3) });
  dansForme(g, velours, () => motif(g, fibres(3, 900, 5), { alpha: .22 })); ombreInterne(g, new Path2D(velours), "rgba(40,0,10,.75)", 16, -4, -6); courbe(g, velours, "rgba(60,20,0,.8)", 2.4); perlage(g, "M141 210 V90 C141 68 157 66 165 54 C173 40 186 39 200 39 C214 39 227 40 235 54 C243 66 259 68 259 90 V210", 3.4, 6.4);
  // fronton : coquille rayonnante et volutes
  sym((s, X) => { courbe(g, `M${X(6)} 34 C${X(26)} 18 ${X(42)} 22 ${X(52)} 44`, "rgba(66,28,0,.85)", 11); courbe(g, `M${X(6)} 34 C${X(26)} 18 ${X(42)} 22 ${X(52)} 44`, "#d99b2c", 8.6); courbe(g, `M${X(8)} 31 C${X(26)} 16 ${X(41)} 20 ${X(50)} 41`, "#fff0b4", 2.4); voluteOr(g, X(55), 52, 10, s > 0 ? -1.4 : -1.75, s, 4, 1.3); });
  for (let k = -4; k <= 4; k++) { const a = k * .36, d = `M${200 + Math.sin(a) * 9} ${36 - Math.cos(a) * 7} Q${200 + Math.sin(a - .28) * 26} ${36 - Math.cos(a - .28) * 24} ${200 + Math.sin(a) * 28} ${36 - Math.cos(a) * 26} Q${200 + Math.sin(a + .28) * 26} ${36 - Math.cos(a + .28) * 24} ${200 + Math.sin(a) * 9} ${36 - Math.cos(a) * 7} Z`; vol(g, d, radial(g, 200, 36, 6, 200, 36, 30, ["#c98a26", "#ffe493", "#fff6cf"]), { flou: 3 }); }
  gemme(g, 200, 36, 12, 11, RUBIS, { monture: 4 });
  // pieds galbés à griffes
  sym((s, X) => {
    const d = `M${X(64)} 226 H${X(106)} C${X(112)} 236 ${X(104)} 246 ${X(102)} 254 C${X(112)} 254 ${X(116)} 266 ${X(106)} 268 H${X(82)} C${X(74)} 262 ${X(84)} 250 ${X(80)} 244 C${X(76)} 238 ${X(66)} 236 ${X(64)} 226 Z`;
    porte(g, d, { couleur: "rgba(40,10,0,.6)", r: 6, dy: 2 }); vol(g, d, orH(g, Math.min(X(64), X(112)), Math.max(X(64), X(112))), { flou: 5 }); for (const k of [90, 98]) courbe(g, `M${X(k)} 260 Q${X(k + 1)} 264 ${X(k)} 268`, "rgba(80,36,0,.8)", 1.6);
  });
  // assise bombée, ceinture sculptée
  const assise = "M98 204 C100 184 130 180 200 180 C270 180 300 184 302 204 C304 218 296 222 200 224 C104 222 96 218 98 204 Z";
  porte(g, assise, { couleur: "rgba(40,0,10,.7)", r: 9, dy: 3 }); vol(g, assise, radial(g, 176, 188, 6, 200, 204, 104, ["#ff8a92", "#dc3448", "#a8152e", "#6a0a20"]), { flou: 12, creux: "rgba(40,0,10,.6)", clair: "rgba(255,200,200,.6)" });
  dansForme(g, assise, () => { motif(g, fibres(3, 900, 5), { alpha: .25 }); flou(g, 4, () => { ellipse(g, 176, 192, 54, 5, "rgba(255,210,206,.55)"); }); for (const x of [150, 200, 250]) for (const k of [-1, 1]) courbe(g, `M${x} 200 Q${x + k * 9} 204 ${x + k * 17} 200`, "rgba(60,0,14,.5)", 1.8); }); for (const x of [150, 200, 250]) bouleOr(g, x, 200, 3.4);
  const ceinture = "M92 218 C130 226 270 226 308 218 C312 224 312 232 306 238 C280 240 262 238 248 244 C230 254 214 254 200 254 C186 254 170 254 152 244 C138 238 120 240 94 238 C88 232 88 224 92 218 Z";
  porte(g, ceinture, { couleur: "rgba(40,10,0,.6)", r: 6, dy: 3 }); vol(g, ceinture, orH(g, 88, 312), { flou: 6 }); perlage(g, "M98 223.5 C134 230 266 230 302 223.5", 3, 6);
  sym((s, X) => { voluteOr(g, X(52), 238, 7.5, s > 0 ? 3 : .15, s, 2.6, 1.3); gemme(g, X(76), 233, 5, 4.5, SAPHIR, { monture: 1.8 }); }); gemme(g, 200, 241, 9, 8, RUBIS, { monture: 2.8 });
  // accotoirs : console, manchette de velours, crosse
  sym((s, X) => {
    const con = `M${X(96)} 166 H${X(114)} C${X(112)} 184 ${X(122)} 194 ${X(116)} 208 C${X(114)} 214 ${X(116)} 220 ${X(116)} 224 H${X(92)} C${X(94)} 210 ${X(104)} 202 ${X(98)} 188 Z`;
    vol(g, con, orH(g, Math.min(X(92), X(120)), Math.max(X(92), X(120))), { flou: 5 }); bouleOr(g, X(107), 197, 5);
    const bras = `M${X(82)} 138 C${X(96)} 132 ${X(116)} 136 ${X(128)} 146 L${X(124)} 164 C${X(110)} 158 ${X(94)} 156 ${X(82)} 158 Z`; vol(g, bras, orV(g, 134, 166), { flou: 4 });
    const man = `M${X(84)} 134 C${X(98)} 126 ${X(116)} 130 ${X(122)} 140 C${X(118)} 150 ${X(100)} 148 ${X(84)} 150 Z`; vol(g, man, lineaire(g, 0, 128, 0, 152, CRAMOISI.slice(0, 4)), { flou: 5, creux: "rgba(40,0,10,.5)" }); for (const k of [90, 100, 110]) ellipse(g, X(k), 147 - (k - 90) * .05, 1.6, 1.6, "#ffe08a");
    bouleOr(g, X(121), 157, 17); voluteOr(g, X(121), 157, 13, s > 0 ? 3.5 : -.35, s, 4, 1.5);
  });
}
const refletsTrone = g => { reflet(g, 178, 84, 14, 24, .28, .3); eclat(g, 207, 30, 11); eclat(g, 118, 40, 8); eclat(g, 314, 150, 8); };

// ------------------------------------------------------------------ Collier de diamants
const GLACIER = ["#ffffff", "#eaf6fe", "#b4d2e8", "#5e88aa"];
// Goutte taillée (poire), pointe en haut.
function goutte(g, x, y, l, w, tons, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  const d = k => { const L = l * k, q = w * k; return `M0 ${-L * .62} C${q * .3} ${-L * .3} ${q} ${-L * .1} ${q} ${L * .14} C${q} ${L * .42} ${q * .5} ${L * .5} 0 ${L * .5} C${-q * .5} ${L * .5} ${-q} ${L * .42} ${-q} ${L * .14} C${-q} ${-L * .1} ${-q * .3} ${-L * .3} 0 ${-L * .62} Z`; };
  g.save(); g.translate(.6, 1.6); remplir(g, d(1.14), "rgba(16,6,30,.55)"); g.restore(); remplir(g, d(1.12), lineaire(g, 0, -l * .6, 0, l * .5, ["#ffffff", "#d6dee6", "#8694a4"]));
  remplir(g, d(1), lineaire(g, -w, 0, w, 0, [tons[1], tons[2], tons[3]])); const p = new Path2D(d(1)); g.save(); g.clip(p);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; remplir(g, `M0 ${l * .1} L${Math.cos(a) * l} ${l * .1 + Math.sin(a) * l} L${Math.cos(a + .4) * l} ${l * .1 + Math.sin(a + .4) * l} Z`, k % 2 ? "rgba(255,255,255,.5)" : "rgba(20,40,90,.16)"); } g.restore();
  g.save(); g.translate(0, l * .04); remplir(g, d(.5), lineaire(g, -w * .4, -l * .2, w * .4, l * .3, [tons[0], tons[1], tons[2]])); g.restore(); ellipse(g, -w * .3, -l * .02, w * .17, l * .09, "#ffffff", .4);
  g.restore();
}
function collier(g) {
  // présentoir : pied doré, buste de velours prune
  vol(g, "M98 270 H302 L314 282 Q316 291 304 291 H96 Q84 291 86 282 Z", orH(g, 84, 316), { flou: 5 }); perlage(g, "M100 283 H300", 3.2, 6.2);
  const buste = "M165 26 C168 58 162 78 128 92 C92 104 56 106 42 132 C32 156 48 176 66 196 C86 220 98 244 104 272 H296 C302 244 314 220 334 196 C352 176 368 156 358 132 C344 106 308 104 272 92 C238 78 232 58 235 26 Z";
  porte(g, buste, { couleur: "rgba(30,6,30,.6)", r: 8, dy: 4 });
  vol(g, buste, radial(g, 164, 130, 10, 200, 170, 172, ["#a8689e", "#7c3f7c", "#542457", "#341238"]), { flou: 26, creux: "rgba(20,0,30,.7)", clair: "rgba(255,206,240,.5)", contour: "rgba(30,6,34,.85)" });
  dansForme(g, buste, () => { motif(g, fibres(3, 900, 5), { alpha: .3 }); flou(g, 10, () => { courbe(g, "M60 146 C72 126 108 122 140 112 C164 104 172 88 174 60", "rgba(255,196,236,.34)", 13); courbe(g, "M344 152 C334 180 312 204 298 246", "rgba(230,160,230,.22)", 10); ellipse(g, 200, 200, 70, 40, "rgba(24,0,34,.4)"); courbe(g, "M96 150 C130 186 150 214 158 262", "rgba(24,0,34,.3)", 14); courbe(g, "M304 150 C270 186 250 214 242 262", "rgba(24,0,34,.3)", 14); }); });
  vol(g, "M161 26 C162 16 176 11 200 11 C224 11 238 16 239 26 C238 36 162 36 161 26 Z", orV(g, 11, 34), { flou: 5 }); bouleOr(g, 200, 13, 5.5); perlage(g, "M166 29 C176 34 224 34 234 29", 2.6, 5);
  // rang du cou
  const rang = (d, pas, r, deb) => { const pts = long(d, pas, deb); g.save(); g.shadowColor = "rgba(16,0,26,.7)"; g.shadowBlur = 6; g.shadowOffsetY = 5; courbe(g, d, "#aebccc", r * 1.7); g.restore(); courbe(g, d, "#e6edf4", r); for (const [x, y, a] of pts) diamant(g, x, y, r, { rot: a + .2 }); return pts; };
  rang("M163 66 C170 108 230 108 237 66", 11.2, 5, 3);
  // festons et gouttes suspendus au grand rang
  const grand = "M114 98 C122 190 278 190 286 98", pts = long(grand, 16.4, 6);
  const milieu = (pts.length - 1) / 2;
  for (let k = 0; k < pts.length; k++) {
    const [x, y, a] = pts[k], t = 1 - Math.abs(k - milieu) / milieu, n = a + Math.PI / 2, u = Math.abs(k - milieu) < 1.3; if (u || t < .12) continue;
    const L = 13 + t * 15, rot = n - Math.PI / 2, X = x + Math.cos(n) * (12 + L * .62), Y = y + Math.sin(n) * (12 + L * .62);
    diamant(g, x + Math.cos(n) * 11, y + Math.sin(n) * 11, 3.2); goutte(g, X, Y, L, L * .4, k % 2 ? GLACIER : ["#cfe6ff", "#4f90f4", "#1c4fc0", "#0a2470"], rot * .8);
  }
  rang(grand, 16.4, 7.6, 6);
  // attaches sur les épaules
  for (const x of [113, 287]) { gemme(g, x, 98, 7, 7, SAPHIR, { monture: 3 }); }
  // pendentif : saphir taille coussin, entourage de diamants
  const cx = 200, cy = 212, rx = 27, ry = 30;
  diamant(g, 200, 174, 6.5); porte(g, ovale(cx, cy, 38, 41), { couleur: "rgba(16,0,26,.8)", r: 12, dy: 7 }); vol(g, ovale(cx, cy, 38, 41), orV(g, cy - 40, cy + 40), { flou: 4 });
  for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9; diamant(g, cx + Math.cos(a) * 32.5, cy + Math.sin(a) * 35.5, 5.2, { rot: a }); }
  ellipse(g, cx, cy, rx + 1, ry + 1, "#07143f"); ellipse(g, cx, cy, rx, ry, radial(g, cx + 6, cy + 12, 2, cx, cy, 31, ["#5fa4ff", "#2a62e0", "#123a9e", "#081c5c"]));
  const P = (a, q) => [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q];
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, b = a + Math.PI / 6, m = (a + b) / 2, l = Math.cos(m + 2.3); remplir(g, ligne([P(a, 1), P(b, 1), P(m, .74)]) + " Z", l > .2 ? "rgba(180,220,255,.65)" : k % 2 ? "rgba(6,14,70,.5)" : "rgba(90,150,255,.35)"); remplir(g, ligne([P(a - Math.PI / 12, .74), P(m, .74), P(a, .52)]) + " Z", l > .2 ? "rgba(220,240,255,.45)" : k % 3 ? "rgba(6,14,70,.35)" : "rgba(130,180,255,.45)"); }
  const table = ligne(Array.from({ length: 12 }, (_, k) => P(k * Math.PI / 6, .54))) + " Z"; remplir(g, table, lineaire(g, cx - 14, cy - 16, cx + 14, cy + 16, ["#b4d8ff", "#4a8cf4", "#1c4fc0", "#3a78e8"])); courbe(g, table, "rgba(220,240,255,.7)", .9);
  remplir(g, `M${cx - 11} ${cy - 5} L${cx - 3} ${cy - 14} L${cx + 5} ${cy - 13} L${cx - 9} ${cy + 3} Z`, "rgba(255,255,255,.7)");
  goutte(g, 200, 267, 26, 9.5, GLACIER);
}
const refletsCollier = g => { eclat(g, 190, 200, 15); eclat(g, 226, 188, 9); eclat(g, 146, 152, 11); eclat(g, 262, 146, 10); eclat(g, 178, 92, 8); eclat(g, 204, 260, 8); };

// ------------------------------------------------------------------ Piano à queue miniature
// Dessiné en volume : (x le long du clavier, y vers la queue, z hauteur), vu de trois quarts depuis la droite du pianiste.
const AZ = 50 * Math.PI / 180, EL = 23 * Math.PI / 180, ECH = 1.5;
const P3 = (x, y, z) => [92 + ECH * (x * Math.cos(AZ) + y * Math.sin(AZ)), 240 + ECH * ((x * Math.sin(AZ) - y * Math.cos(AZ)) * Math.sin(EL) - z * Math.cos(EL))];
const l3 = pts => ligne(pts.map(p => P3(...p))), p3 = pts => l3(pts) + " Z";
const FLANC = bez("M120 24 C120 40 120 56 120 74 C120 120 80 106 73 148 C68 180 54 192 34 192 C12 192 0 186 0 166", 16);
const LAQUE = ["#f0a070", "#c4552c", "#8e3216", "#561808"];
function piano(g) {
  const zb = 25, zh = 54;
  // pieds tournés laque et or
  const pied = (x, y, h = zb, k = 1) => { const [X, Y] = P3(x, y, 0), t = h * 1.38 + 3, w = 11 * k; vol(g, `M${X - w} ${Y - t} H${X + w} C${X + w} ${Y - t * .66} ${X + w * .42} ${Y - t * .44} ${X + w * .5} ${Y - 9} H${X - w * .5} C${X - w * .42} ${Y - t * .44} ${X - w} ${Y - t * .66} ${X - w} ${Y - t} Z`, lineaire(g, X - w, 0, X + w, 0, [LAQUE[2], LAQUE[0], LAQUE[1], LAQUE[3]]), { flou: 5 }); vol(g, rr(X - w * .8, Y - t * .55, w * 1.6, 6, 3), orH(g, X - w * .8, X + w * .8), { flou: 2 }); bouleOr(g, X, Y - 5, 6.4 * k); };
  pied(26, 164);
  // lyre des pédales
  { const [X, Y] = P3(60, 30, 0); vol(g, `M${X - 14} ${Y - 38} C${X - 5} ${Y - 28} ${X - 16} ${Y - 18} ${X - 7} ${Y - 9} H${X + 7} C${X + 16} ${Y - 18} ${X + 5} ${Y - 28} ${X + 14} ${Y - 38} Z`, orH(g, X - 15, X + 15), { flou: 4 }); vol(g, rr(X - 13, Y - 11, 26, 8, 3), lineaire(g, 0, Y - 11, 0, Y - 3, [LAQUE[0], LAQUE[2]]), { flou: 3 }); for (const k of [-7, 1, 9]) ellipse(g, X + k, Y - 1, 4, 3, "#f0bb48"); }
  // couvercle ouvert : épaisseur, revers en loupe miel, marqueterie
  const t = 62 * Math.PI / 180, L = (x, y, e = 0) => [x * Math.cos(t) - e * Math.sin(t), y, zh + 2 + x * Math.sin(t) + e * Math.cos(t)];
  const bord = [[0, 22], [120, 22], ...FLANC], ins = (dx, dy) => bord.map(([x, y]) => [58 + (x - 58) * dx, 104 + (y - 104) * dy]), lid = (pts, e = 0) => p3(pts.map(([x, y]) => L(x, y, e)));
  vol(g, lid(bord, 5), lineaire(g, 90, 20, 340, 200, [LAQUE[0], LAQUE[2], LAQUE[3]]), { flou: 4 });
  vol(g, lid(bord), lineaire(g, 90, 20, 330, 170, ["#d87a42", "#a03e1a", "#7a2a10"]), { flou: 6 });
  const mieux = lid(ins(.86, .89));
  dansForme(g, mieux, () => { g.fillStyle = lineaire(g, 90, 20, 320, 180, ["#fff0c4", "#f6c472", "#d08a3a"]); g.fillRect(0, 0, W, H); motif(g, fibres(16, 420, 4), { alpha: .45, rotation: -12 }); flou(g, 6, () => remplir(g, lid([[0, 40], [0, 66], [120, 110], [120, 84]]), "rgba(255,252,232,.6)")); ombreInterne(g, new Path2D(mieux), "rgba(110,40,6,.5)", 9, -2, -3); });
  filOr(g, mieux, 3);
  { // bouquet et rinceaux marquetés, dans le plan du couvercle
    const [ox, oy] = P3(...L(62, 82)), [ax, ay] = P3(...L(62, 83)), [bx, by] = P3(...L(63, 82)); g.save(); g.transform(ax - ox, ay - oy, -(bx - ox), -(by - oy), ox, oy);
    rinceau(g, "M-8 4 C-20 20 -30 -14 -44 -4", 8, 11, { c: "#5f7a34", e: 2, ombre: "rgba(80,34,4,.4)" }); rinceau(g, "M8 4 C20 24 34 -4 56 22", 8, 11, { c: "#5f7a34", e: 2, ombre: "rgba(80,34,4,.4)" });
    for (const [a, l] of [[-1.57, 30], [-2.2, 26], [-.95, 26], [2.5, 22], [.6, 22], [1.57, 24]]) feuilleT(g, 0, 0, l, a, "#7f9440");
    for (const [x, y, r, c] of [[0, 0, 15, "#cc3a3a"], [-18, -8, 10, "#fff6e0"], [17, -9, 10, "#fff6e0"], [-10, 15, 9, "#f08a4a"], [13, 14, 9, "#f08a4a"], [-41, -5, 7, "#cc3a3a"], [54, 21, 7, "#cc3a3a"]]) { fleurette(g, x + .7, y + 1.2, r, "rgba(80,30,4,.6)", "#7a3a10", 6); fleurette(g, x, y, r, c, "#f0bb48", 6); }
    g.restore(); }
  // caisse : flancs laqués, éclairés selon leur orientation
  const tour = [[0, 0], [120, 0], [120, 12], ...FLANC], faces = [];
  for (let k = 0; k < tour.length - 1; k++) { const [x0, y0] = tour[k], [x1, y1] = tour[k + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / l, ny = -(x1 - x0) / l; faces.push({ x0, y0, x1, y1, nx, ny, prof: -(x0 + x1) / 2 * Math.sin(AZ) + (y0 + y1) / 2 * Math.cos(AZ) }); }
  faces.sort((a, b) => b.prof - a.prof);
  const mel = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  for (const f of faces) {
    if (f.nx * Math.sin(AZ) - f.ny * Math.cos(AZ) < -.05) continue;
    const e = Math.max(0, Math.min(1, .62 + .4 * (f.nx * .5 + f.ny * .86))), brill = Math.exp(-((f.ny - .42) ** 2) / .02), haut = f.ny < -.5 ? 37 : zh;
    const c = mel(mel([110, 34, 14], [214, 98, 52], e), [255, 214, 170], brill * .6), q = p3([[f.x0, f.y0, zb], [f.x1, f.y1, zb], [f.x1, f.y1, haut], [f.x0, f.y0, haut]]), gr = lineaire(g, 0, P3(f.x0, f.y0, haut)[1], 0, P3(f.x0, f.y0, zb)[1], [`rgb(${mel(c, [255, 232, 200], .35)})`, `rgb(${c})`, `rgb(${mel(c, [40, 8, 2], .5)})`]);
    remplir(g, q, gr); courbe(g, q, gr, .8);
  }
  const vis = FLANC.slice(0, 40), flanc = z => l3([[120, 0, z], ...vis.map(([x, y]) => [x, y, z])]);
  filOr(g, flanc(zb + 4), 2.8); filOr(g, flanc(zh - 5), 2); filOr(g, l3([[0, 0, zb + 4], [120, 0, zb + 4]]), 2.8);
  rinceau(g, `M${P3(120, 8, 40)} C${P3(120, 30, 46)} ${P3(120, 48, 34)} ${P3(120, 78, 42)}`, 9, 9, { c: "#ffd976", e: 1.8 });
  courbe(g, `${l3([[0, 0, zb], [120, 0, zb]])} ${flanc(zb).replace("M", "L")}`, "rgba(50,14,4,.8)", 1.4);
  // intérieur : cadre d'or percé d'ouïes, cordes, marteaux de feutre
  const dessus = [[0, 22], [120, 22], ...FLANC], creux = dessus.map(([x, y]) => [58 + (x - 58) * .89, 107 + (y - 107) * .93]);
  vol(g, p3(dessus.map(([x, y]) => [x, y, zh])), lineaire(g, 90, 60, 330, 200, [LAQUE[0], LAQUE[1], LAQUE[0]]), { flou: 3 });
  const trou = p3(creux.map(([x, y]) => [x, y, zh])); vol(g, trou, lineaire(g, 110, 110, 320, 190, OR), { flou: 5 });
  dansForme(g, trou, () => {
    for (const [x, y, r] of [[22, 74, 9], [42, 92, 10], [40, 128, 9], [30, 162, 8], [70, 72, 9], [92, 84, 7]]) { const [X, Y] = P3(x, y, zh); ellipse(g, X, Y, r * 1.3, r * .62, "rgba(80,30,6,.9)"); ellipse(g, X + .8, Y + 1.6, r * 1.1, r * .44, "#b8662a"); }
    const fin = x => FLANC.reduce((m, [a, b]) => Math.abs(a - x) < Math.abs(m[0] - x) && b < 193 && a > 20 ? [a, b] : m, [999, 100])[1];
    for (let k = 0; k < 15; k++) { const x = 10 + k * 7, y = (x < 34 ? 178 : fin(x) * .9 - 4); trait(g, [P3(x, 34, zh), P3(x, y, zh)], "rgba(80,30,4,.6)", 2.2); trait(g, [P3(x, 34, zh + .8), P3(x, y, zh + .8)], k < 5 ? "#ffb07a" : "#fffdf0", 1.2); const [X, Y] = P3(x, y, zh); ellipse(g, X, Y, 2.2, 1.8, "#7e480a"); }
    trait(g, [P3(8, 44, zh), P3(112, 44, zh)], "#5a0a12", 7); trait(g, [P3(8, 44, zh + 1), P3(112, 44, zh + 1)], "#d8343c", 4.6);
    ombreInterne(g, new Path2D(trou), "rgba(50,14,0,.7)", 8, 3, 5);
  });
  filOr(g, trou, 2);
  // clavier : lit, touches blanches et noires, joues
  const zc = 38; remplir(g, p3([[0, 0, 37], [120, 0, 37], [120, 24, 37], [0, 24, 37]]), LAQUE[3]);
  remplir(g, p3([[0, 24, 37], [120, 24, 37], [120, 24, zh], [0, 24, zh]]), lineaire(g, 80, 130, 200, 200, [LAQUE[0], LAQUE[1], LAQUE[2]])); filOr(g, l3([[10, 24, 49], [110, 24, 49]]), 1.8); trait(g, [P3(8, 22.5, 39), P3(112, 22.5, 39)], "#c8283a", 3);
  const n = 16, l = 104 / n;
  for (let k = 0; k < n; k++) { const x = 8 + k * l; remplir(g, p3([[x, 0, zc], [x + l, 0, zc], [x + l, 0, zc - 5], [x, 0, zc - 5]]), "#d8c6a6"); const d = p3([[x, 0, zc], [x + l, 0, zc], [x + l, 22, zc], [x, 22, zc]]); remplir(g, d, lineaire(g, ...P3(x, 1, zc), ...P3(x, 22, zc), ["#ffffff", "#fffaf0", "#e2d4bc"])); courbe(g, d, "rgba(70,40,30,.75)", .9); trait(g, [P3(x, 0, zc), P3(x, 0, zc - 5)], "rgba(70,40,30,.6)", .8); }
  for (let k = 0; k < n - 1; k++) if (![2, 6].includes(k % 7)) { const x = 8 + (k + 1) * l - 1.9, q = 3.8; remplir(g, p3([[x + q, 9, zc], [x + q, 22, zc], [x + q, 22, zc + 4], [x + q, 9, zc + 4]]), "#120c16"); remplir(g, p3([[x, 9, zc], [x + q, 9, zc], [x + q, 9, zc + 4], [x, 9, zc + 4]]), "#4a4458"); remplir(g, p3([[x, 9, zc + 4], [x + q, 9, zc + 4], [x + q, 22, zc + 4], [x, 22, zc + 4]]), "#2a2434"); trait(g, [P3(x + 1, 10, zc + 4), P3(x + 1, 20, zc + 4)], "rgba(255,255,255,.6)", 1); }
  for (const x0 of [0, 112]) { // joues du clavier
    remplir(g, p3([[x0, 0, 26], [x0 + 8, 0, 26], [x0 + 8, 0, zh], [x0, 0, zh]]), lineaire(g, 0, 130, 0, 236, [LAQUE[0], LAQUE[1], LAQUE[2]]));
    remplir(g, p3([[x0 + 8, 0, x0 ? 40 : 37], [x0 + 8, 24, x0 ? 40 : 37], [x0 + 8, 24, zh], [x0 + 8, 0, zh]]), x0 ? "#d06436" : LAQUE[2]);
    vol(g, p3([[x0, 0, zh], [x0 + 8, 0, zh], [x0 + 8, 24, zh], [x0, 24, zh]]), LAQUE[0], { flou: 2 }); const [X, Y] = P3(x0 + 4, 0, 42); gemme(g, X, Y, 2.8, 4.4, EMERAUDE, { monture: 1.3 }); }
  // pupitre en or ciselé
  { const A = P3(30, 30, zh), B = P3(88, 30, zh), C = P3(88, 34, zh + 24), D = P3(30, 34, zh + 24), M = [(C[0] + D[0]) / 2, (C[1] + D[1]) / 2 - 9], d = `M${A} L${B} L${C} Q${[(C[0] + M[0]) / 2, C[1] - 7]} ${M} Q${[(D[0] + M[0]) / 2, D[1] - 11]} ${D} Z`; porte(g, d, { couleur: "rgba(50,14,0,.6)", r: 6, dy: 3 }); vol(g, d, lineaire(g, A[0], A[1] - 40, B[0], B[1], OR), { flou: 5 });
    const mx = (A[0] + C[0]) / 2, my = (A[1] + C[1]) / 2; for (const s of [-1, 1]) voluteOr(g, mx + s * 15, my + s * 8, 8, s > 0 ? 3.4 : -.3, s, 2.6, 1.3); gemme(g, mx, my - 2, 5, 5.5, RUBIS, { monture: 2 }); }
  // béquille du couvercle
  { const a = P3(115, 62, zh), b = P3(...L(112, 60)); courbe(g, `M${a} L${b}`, "rgba(66,28,0,.85)", 6.4); courbe(g, `M${a} L${b}`, "#e8b244", 4.4); courbe(g, `M${a} L${b}`, "#fff6cf", 1.4); bouleOr(g, a[0], a[1], 5); }
  pied(8, 10); pied(112, 10);
  // tabouret assorti, assise capitonnée
  pied(44, -34, 17, .8); pied(26, -56, 17, .8); pied(74, -34, 17, .8); pied(56, -56, 17, .8);
  const a4 = [[20, -62], [64, -62], [80, -28], [36, -28]], bas = p3(a4.map(([x, y]) => [x, y, 16])), haut = a4.map(([x, y]) => P3(x, y, 24));
  vol(g, `M${P3(20, -62, 23)} L${P3(20, -62, 15)} L${P3(64, -62, 15)} L${P3(80, -28, 15)} L${P3(80, -28, 23)} Z`, lineaire(g, 0, 200, 0, 270, [LAQUE[0], LAQUE[1], LAQUE[2]]), { flou: 3 }); void bas;
  const [h0, h1, h2, h3] = haut, m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c0 = m(h0, h2), cous = `M${m(h0, h1)} Q${h1} ${m(h1, h2)} Q${h2} ${m(h2, h3)} Q${h3} ${m(h3, h0)} Q${h0} ${m(h0, h1)} Z`;
  vol(g, `M${h0[0] - 2} ${h0[1]} L${h1[0]} ${h1[1] + 4} L${h2[0] + 2} ${h2[1]} L${h3[0]} ${h3[1] - 6} Z`, lineaire(g, 0, h3[1], 0, h1[1], ["#ffb0a8", "#d8343c", "#8a1220"]), { flou: 7, creux: "rgba(60,0,10,.55)", clair: "rgba(255,214,206,.7)" }); void cous;
  filOr(g, l3([[20, -62, 22], [64, -62, 22], [80, -28, 22]]), 2.4); for (const [dx, dy] of [[0, 0], [-14, -1], [14, 1]]) bouleOr(g, c0[0] + dx, c0[1] + dy, 2.4);
}
const refletsPiano = g => { eclat(g, 276, 66, 11); eclat(g, 138, 170, 8); eclat(g, 244, 228, 9); };

// ------------------------------------------------------------------ Carrosse doré
function roue(g, x, y, r, n) {
  cercle(g, x + 1, y + 2, r - 5, "rgba(40,14,0,.45)", 11);
  for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n + .2; g.save(); g.translate(x, y); g.rotate(a); const d = `M8 -3.4 C${r * .4} -2 ${r * .5} -6.5 ${r * .62} -4.5 C${r * .74} -2 ${r * .8} -3 ${r - 8} -4.4 V4.4 C${r * .8} 3 ${r * .74} 2 ${r * .62} 4.5 C${r * .5} 6.5 ${r * .4} 2 8 3.4 Z`; vol(g, d, lineaire(g, 0, -5, 0, 5, ["#fff6cf", "#f0c050", "#9a5c12"]), { flou: 2, creux: null, clair: null, e: 1.3 }); g.restore(); }
  for (const [q, e, c] of [[r - 5, 12, "rgba(56,22,0,.9)"], [r - 5, 10, "#c98a26"], [r - 6.5, 5, "#ffe08a"], [r - 1.5, 2.6, "#7e480a"], [r - 7.5, 1.4, "#fffbe0"]]) cercle(g, x, y, q, c, e);
  for (let k = 0; k < n; k++) { const a = k * 2 * Math.PI / n + .2 + Math.PI / n; perle(g, x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5), 2.6); }
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ellipse(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9 + .8, 6.5, 4.6, "#7e480a", a); ellipse(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 5.7, 3.8, "#ffdf86", a); } gemme(g, x, y, 5.5, 5.5, SAPHIR, { monture: 2 });
}
const poutre = (g, d, e) => { courbe(g, d, "rgba(66,28,0,.9)", e + 2.6); courbe(g, d, "#c98a26", e); g.save(); g.translate(-.5, -1.2); courbe(g, d, "#f2c04c", e * .6); g.translate(-.3, -.8); courbe(g, d, "#fff6cf", e * .24); g.restore(); };
function lanterne(g, x, y) {
  ellipse(g, x, y, 24, 24, radial(g, x, y, 2, x, y, 24, ["rgba(255,226,130,.75)", "rgba(255,200,90,0)"]));
  vol(g, `M${x - 9} ${y - 13} H${x + 9} L${x + 7} ${y + 12} H${x - 7} Z`, radial(g, x, y + 2, 1, x, y, 16, ["#ffffff", "#ffe890", "#f0a030"]), { flou: 3, creux: "rgba(120,50,0,.4)" }); trait(g, [[x, y - 12], [x, y + 11]], "rgba(110,54,4,.6)", 1.4);
  vol(g, `M${x - 12} ${y - 12} Q${x - 6} ${y - 22} ${x} ${y - 24} Q${x + 6} ${y - 22} ${x + 12} ${y - 12} Z`, orH(g, x - 12, x + 12), { flou: 3 }); vol(g, `M${x - 9} ${y + 11} H${x + 9} L${x + 4} ${y + 19} H${x - 4} Z`, orH(g, x - 9, x + 9), { flou: 3 }); bouleOr(g, x, y - 25, 3.6); bouleOr(g, x, y + 21, 3);
}
function carrosse(g) {
  g.save(); g.translate(8, -1);
  const CIEL = ["#f0fbff", "#a8dcf4", "#5fb0e0", "#2c6fae"];
  // châssis : longue poutre et cols de cygne
  poutre(g, "M96 236 C150 244 176 226 214 226 C246 226 268 232 300 224", 8);
  poutre(g, "M292 222 C340 216 372 188 360 150 C352 126 326 128 326 146 C326 158 340 160 342 150", 8.5); poutre(g, "M100 238 C64 226 48 196 66 172", 8.5);
  // siège du cocher
  vol(g, "M40 176 C48 166 92 168 110 164 L114 180 C96 190 62 192 44 190 Z", orH(g, 40, 114), { flou: 4 }); vol(g, "M48 158 C62 150 96 150 108 156 C114 164 110 172 100 172 H56 C46 172 42 164 48 158 Z", lineaire(g, 0, 150, 0, 174, ["#ffc4d6", "#ec6f9c", "#a83266"]), { flou: 6, creux: "rgba(90,0,40,.5)" }); for (const x of [64, 80, 96]) bouleOr(g, x, 161, 2.4);
  poutre(g, "M44 184 C24 184 14 202 22 214 C28 222 40 216 36 208", 6.5);
  // suspentes en cuir
  // caisse galbée
  const caisse = "M102 100 C100 142 112 184 152 208 C176 218 230 218 254 206 C294 182 308 140 304 98 Z";
  porte(g, caisse, { couleur: "rgba(40,14,0,.6)", r: 9, dy: 5 }); vol(g, caisse, lineaire(g, 100, 100, 306, 210, OR), { flou: 8 });
  const panneau = d => { vol(g, d, radial(g, 170, 176, 6, 200, 184, 100, CIEL), { flou: 8, creux: "rgba(10,40,90,.45)", contour: "rgba(80,40,0,.9)", e: 1.8 }); };
  const rideau = (x0, x1, y0, y1) => { for (const s of [-1, 1]) { const a = s < 0 ? x0 : x1, l = (x1 - x0) * .5; const d = `M${a} ${y0} H${a - s * l} C${a - s * l * .9} ${y0 + (y1 - y0) * .4} ${a - s * l * .5} ${y0 + (y1 - y0) * .6} ${a - s * l * .2} ${y0 + (y1 - y0) * .68} C${a - s * l * .4} ${y0 + (y1 - y0) * .8} ${a - s * l * .46} ${y1} ${a - s * l * .46} ${y1} H${a} Z`; vol(g, d, lineaire(g, a, 0, a - s * l, 0, ["#d85a8c", "#ffb0cc", "#ec6f9c", "#ffd0e0"]), { flou: 4, creux: "rgba(90,0,40,.45)", contour: "rgba(110,16,60,.7)" }); trait(g, [[a, y0 + (y1 - y0) * .68], [a - s * l * .3, y0 + (y1 - y0) * .68]], "#ffd976", 3); } };
  const fenetre = (d, x0, x1, y0, y1) => { const p = new Path2D(d); g.fillStyle = lineaire(g, x0, y0, x1, y1, ["#7a4a6a", "#4a2a4e", "#2e1a38"]); g.fill(p); dansForme(g, d, () => { rideau(x0, x1, y0, y1); remplir(g, `M${x0 + 8} ${y1} L${x0 + 34} ${y0} h8 L${x0 + 16} ${y1} Z M${x0 + 20} ${y1} L${x0 + 46} ${y0} h3 L${x0 + 23} ${y1} Z`, "rgba(255,255,255,.35)"); }); ombreInterne(g, p, "rgba(30,0,30,.6)", 6, 2, 4); filOr(g, d, 3.6); };
  // flancs : petites baies et panneaux peints
  fenetre("M112 106 H152 V150 C136 154 124 150 118 144 C114 132 112 118 112 106 Z", 110, 154, 104, 154); fenetre("M294 106 H254 V150 C270 154 282 150 288 144 C292 132 294 118 294 106 Z", 252, 296, 104, 154);
  panneau("M121 156 C130 160 142 160 152 158 V200 C138 192 126 176 121 156 Z"); panneau("M285 156 C276 160 264 160 254 158 V199 C268 191 280 176 285 156 Z");
  for (const s of [-1, 1]) { const X = x => 203 + s * x; voluteOr(g, X(63), 172, 7.5, s > 0 ? 3 : .1, s, 2.4, 1.3); }
  // portière
  const porteD = "M158 104 H248 V206 C226 213 180 213 158 206 Z"; vol(g, porteD, lineaire(g, 156, 100, 250, 210, OR), { flou: 5 });
  fenetre("M166 156 V126 C166 104 240 104 240 126 V156 Z", 164, 242, 106, 158); panneau("M166 164 H240 V200 C222 205 184 205 166 200 Z");
  rinceau(g, "M174 184 C184 174 190 192 203 184 C216 176 222 194 233 184", 7, 8, { c: "#4f9a62", e: 1.6, ombre: "rgba(20,50,60,.3)" }); for (const [x, y, r, c] of [[203, 183, 10, "#f28ab0"], [186, 184, 6.5, "#fff6ea"], [220, 185, 6.5, "#fff6ea"]]) { fleurette(g, x + .6, y + 1, r, "rgba(20,40,70,.4)", "#7a4a10", 6); fleurette(g, x, y, r, c, "#f0bb48", 6); }
  vol(g, rr(229, 158, 15, 7, 3), orV(g, 158, 165), { flou: 2 });
  // marchepied
  poutre(g, "M182 212 V230 M224 212 V230", 3.4); vol(g, rr(172, 228, 62, 10, 4), orV(g, 228, 238), { flou: 3 }); perlage(g, "M178 233 H229", 2.6, 5.5);
  // toit bombé, côtes dorées, corniche perlée
  const toit = "M98 94 C106 62 150 46 203 46 C256 46 300 62 308 94 Z"; vol(g, toit, radial(g, 170, 58, 5, 200, 90, 116, CIEL), { flou: 9, creux: "rgba(10,40,90,.5)" });
  for (const k of [-2, -1, 0, 1, 2]) filOr(g, `M203 46 Q${203 + k * 44} ${52 + Math.abs(k) * 4} ${203 + k * 46} 94`, 3.2);
  vol(g, "M90 92 C130 84 276 84 316 92 C322 98 320 106 312 108 C276 100 130 100 94 108 C86 106 84 98 90 92 Z", orH(g, 86, 320), { flou: 5 }); perlage(g, "M98 99 C134 91 272 91 308 99", 3.8, 6.8);
  for (const s of [-1, 1]) { const x = 203 + s * 106; voluteOr(g, x, 84, 10, s > 0 ? 2.2 : .9, s, 4.4, 1.3); }
  // bouquet sommital
  vol(g, "M184 48 C188 38 218 38 222 48 L216 54 H190 Z", orH(g, 184, 222), { flou: 3 }); for (const [a, l] of [[-1, 20], [-.5, 25], [0, 28], [.5, 25], [1, 20]]) { g.save(); g.translate(203, 42); g.rotate(a); vol(g, `M0 0 C-8 ${-l * .4} -6 ${-l * .8} 0 ${-l} C6 ${-l * .8} 8 ${-l * .4} 0 0 Z`, lineaire(g, -6, 0, 6, 0, ["#fff6cf", "#f0c050", "#9a5c12"]), { flou: 2 }); g.restore(); } gemme(g, 203, 39, 8, 7.5, RUBIS, { monture: 2.6 });
  lanterne(g, 82, 126); poutre(g, "M94 118 H106", 3.4); lanterne(g, 324, 118); 
  roue(g, 100, 240, 46, 8); roue(g, 300, 226, 60, 10);
  g.restore();
}
const refletsCarrosse = g => { reflet(g, 168, 63, 24, 6, .7, -.25); eclat(g, 274, 59, 9); eclat(g, 346, 189, 9); eclat(g, 80, 213, 8); };

// ------------------------------------------------------------------ Assemblage
export const PEINTURES_PRESTIGE2 = { escarpin, sacluxe, lion, montre, paon, yacht, trone, collier, piano, carrosse };
const FINITIONS = {
  escarpin: [{ volume: 7, grainForce: .02 }, refletsEscarpin], sacluxe: [{ volume: 8, grainForce: .03 }, refletsSac], lion: [{ volume: 12, liseré: .5 }, refletsLion],
  montre: [{ volume: 6, grainForce: .02 }, refletsMontre], paon: [{ volume: 6, grainForce: .02 }, refletsPaon], yacht: [{ volume: 5, grainForce: .02 }, refletsYacht],
  trone: [{ volume: 6, grainForce: .03 }, refletsTrone], collier: [{ volume: 8, grainForce: .03 }, refletsCollier], piano: [{ volume: 5, grainForce: .02 }, refletsPiano],
  carrosse: [{ volume: 5, grainForce: .02 }, refletsCarrosse]
};
export const DESSINS_PRESTIGE2 = Object.fromEntries(Object.entries(PEINTURES_PRESTIGE2).map(([id, peindre]) => [id, (g, chemin, fiche, fond) => {
  dansForme(g, chemin, () => peindre(g, fond));
  finition(g, chemin, FINITIONS[id][0]);
  dansForme(g, chemin, () => FINITIONS[id][1]?.(g));
}]));
