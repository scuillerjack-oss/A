// Dessins des objets 91 à 100 (lot 8, 0.31.0), même style et mêmes outils que rendu/objets-lot7.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot8.js. Créations originales, aucune marque.
// Chaque silhouette est le contour de la PEINTURE : si on modifie un bord ici, la recalculer avec
// `python3 -I tools/silhouette-prestige.py tortue 8765 lot8`.
import { W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne, rgb, toile, grainCuir, veinesBois, brosse, tissage, motif, reflet, couture } from "./peinture.js";
import { dansForme, finition, orH, orV, vol, cercle, ovale, rr, ligne, boule, bouleOr, filOr, perlage, bez, fleurette, feuilleT, poils } from "./objets-prestige.js";
import { posee, place, boudin, joue, refletV, jersey, oeilBrode } from "./objets-lot6.js";
import { hasard } from "../../domain/util.js";

// ------------------------------------------------------------------ Outils communs
const PI = Math.PI;
const mel = (a, b, t) => a + (b - a) * t;
const etoile = (r, n = 5, q = .45) => ligne(Array.from({ length: n * 2 }, (_, k) => { const a = k * PI / n - PI / 2, l = k % 2 ? r * q : r; return [Math.cos(a) * l, Math.sin(a) * l]; })) + " Z";
// Dix cotonnades imprimées, peintes dans un carré de côté 2r autour de l'origine (à découper par l'appelant).
function cotonnade(g, k, r) {
  const F = ["#f6c84e", "#e8584a", "#fff3da", "#2f9a94", "#f08aa4", "#3f74b8", "#f39a3c", "#fff3da", "#8a62b4", "#7cb858"][k % 10];
  g.fillStyle = F; g.fillRect(-r, -r, r * 2, r * 2);
  const semis = (pas, dessin) => { let j = 0; for (let y = -r; y <= r; y += pas * .86, j++) for (let x = -r + (j % 2) * pas / 2; x <= r; x += pas) place(g, x, y, 0, () => dessin(j)); };
  const raies = (pas, l, c, rot = 0) => place(g, 0, 0, rot, () => { g.fillStyle = c; for (let x = -r * 1.5; x < r * 1.5; x += pas) g.fillRect(x, -r * 1.5, l, r * 3); });
  switch (k % 10) {
    case 0: semis(13, () => fleurette(g, 0, 0, 5, "#ffffff", "#e8584a")); break;
    case 1: semis(11, () => ellipse(g, 0, 0, 2.9, 2.9, "#fff3da")); break;
    case 2: raies(10, 5, "rgba(63,116,184,.5)"); raies(10, 5, "rgba(63,116,184,.5)", PI / 2); break;
    case 3: semis(15, j => remplir(g, etoile(5.4), j % 2 ? "#f6c84e" : "#fff3da")); break;
    case 4: raies(9, 4, "#fff3da", .5); break;
    case 5: semis(14, () => { fleurette(g, 0, 0, 5.6, "#fff3da", "#f6c84e"); ellipse(g, 7, 5, 2.4, 1.3, "#9ad0f0", .6); }); break;
    case 6: for (let y = -r; y < r; y += 9) { const p = []; for (let x = -r; x <= r; x += 6) p.push([x, y + (Math.round((x + r) / 6) % 2 ? 4 : 0)]); trait(g, p, "#fff3da", 2.6); } break;
    case 7: semis(15, j => { ellipse(g, -1.9, 0, 2.7, 2.7, "#e8584a"); ellipse(g, 1.9, 0, 2.7, 2.7, "#e8584a"); remplir(g, "M-4.4 1 L0 6 L4.4 1 Z", "#e8584a"); }); break;
    case 8: raies(12, 3, "#e8c8ff"); raies(12, 3, "#e8c8ff", PI / 2); break;
    case 9: semis(12, () => { ellipse(g, 0, 0, 3.4, 3.4, "#fff3da"); ellipse(g, 0, 0, 1.7, 1.7, "#e8584a"); }); break;
  }
  motif(g, tissage(2, "rgba(255,255,255,.12)", "rgba(40,20,0,.14)"));
}

// ------------------------------------------------------------------ Tortue en peluche
const TILLEUL = ["#e6f3b8", "#a9cf72", "#639a48", "#2f5a2c"];
const pelT = { flou: 15, creux: "rgba(24,60,20,.65)", clair: "rgba(248,255,220,.6)", contour: "rgba(30,62,28,.75)" };
function peluT(g, d, boite, n, angle, fond, graine, tons = ["#eef8c8", "#c2e08c", "#7fb35a", "#4d8440"]) { posee(g, d, TILLEUL[1], 8, 4, "rgba(20,40,10,.5)"); vol(g, d, fond, pelT); poils(g, d, boite, n, angle, tons, { graine, l: 8, e: 1.3, a: .55 }); ombreInterne(g, new Path2D(d), "rgba(24,60,20,.4)", 10, -3, -4); }
function tortue(g) {
  const cx = 160, base = 190, a = 137, h = 170, T = .32;
  const P = (lon, lat, k = 1) => { const c = Math.cos(lat) * a * k; return [cx + c * Math.sin(lon), base - h * k * Math.sin(lat) * Math.cos(T) + c * Math.cos(lon) * Math.sin(T)]; };
  // pattes du fond, queue
  for (const x of [104, 238]) peluT(g, `M${x - 22} 210 C${x - 26} 240 ${x - 30} 268 ${x - 14} 274 H${x + 22} C${x + 34} 268 ${x + 24} 236 ${x + 22} 210 Z`, [x - 40, 200, x + 40, 280], 160, () => 1.5, "#6fa552", x, ["#a9cf72", "#5f9446", "#3f7436"]);
  peluT(g, "M42 214 C22 214 8 226 12 236 C18 246 42 246 60 236 Z", [8, 205, 64, 250], 90, () => PI, lineaire(g, 0, 212, 0, 244, TILLEUL.slice(0, 3)), 3);
  // plastron crème
  const plastron = "M40 214 C44 262 276 262 282 214 Z"; posee(g, plastron, "#f6e6b8", 8, 4); vol(g, plastron, lineaire(g, 0, 214, 0, 254, ["#fff6d8", "#efd89a", "#b8924e"]), { flou: 10 }); poils(g, plastron, [40, 214, 284, 256], 260, () => .2, ["#fffbe8", "#e0c27c", "#c49e58"], { graine: 6, l: 7, a: .5 });
  // pattes de devant
  for (const [x, s] of [[70, -1], [272, 1]]) {
    const d = `M${x - 28} 196 C${x - 34} 230 ${x - 44} 262 ${x - 36} 278 C${x - 30} 290 ${x + 28} 290 ${x + 36} 278 C${x + 44} 262 ${x + 32} 226 ${x + 28} 196 Z`;
    peluT(g, d, [x - 46, 196, x + 46, 292], 420, (X, Y) => PI / 2 + (X - x) * -.012, radial(g, x - 12, 226, 4, x, 240, 66, TILLEUL), 11 + s);
    for (const k of [-1, 0, 1]) { const q = `M${x + k * 21 - 9} 287 C${x + k * 21 - 10} 270 ${x + k * 21 + 10} 270 ${x + k * 21 + 9} 287 Z`; dansForme(g, d, () => vol(g, q, "#fff0c4", { flou: 5, creux: "rgba(140,96,30,.5)", contour: "rgba(60,70,24,.6)" })); }
  }
  // cou et tête
  peluT(g, "M250 214 C262 176 270 158 280 140 H346 C350 176 332 214 306 230 Z", [246, 140, 350, 232], 300, () => 1.9, lineaire(g, 262, 0, 344, 0, TILLEUL.slice(0, 3)), 21);
  const tete = "M262 98 C262 56 290 36 324 36 C362 36 388 62 388 100 C388 140 360 162 322 162 C286 162 262 138 262 98 Z";
  peluT(g, tete, [260, 34, 390, 164], 900, (x, y) => Math.atan2(y - 92, x - 326), radial(g, 304, 66, 6, 326, 98, 76, TILLEUL), 31);
  dansForme(g, tete, () => { ellipse(g, 334, 142, 46, 34, radial(g, 332, 134, 6, 334, 142, 46, [[0, "rgba(246,252,206,.95)"], [.6, "rgba(232,244,180,.75)"], [1, "rgba(232,244,180,0)"]])); });
  for (const s of [-1, 1]) { const x = 330 + s * 25; ellipse(g, x, 90, 17, 18.5, "#fffdf2"); cercle(g, x, 90, 17, "rgba(50,80,30,.35)", 1); oeilBrode(g, x + 1.5, 92, 13.2, ["#ffc864", "#b0661c", "#4a2208"]); courbe(g, `M${x - 11} ${66 - s} Q${x} 60 ${x + 11} ${66 + s}`, "rgba(36,72,30,.75)", 3); joue(g, 331 + s * 42, 120, 13, 9, "255,120,100"); }
  ellipse(g, 326, 123, 2.6, 2, "#5a6a2c"); ellipse(g, 342, 123, 2.6, 2, "#5a6a2c"); courbe(g, "M308 132 Q334 158 360 132", "#3c5a22", 3.4); courbe(g, "M303 135 Q305 130 310 130 M365 135 Q363 130 358 130", "#3c5a22", 2.8);
  // carapace en patchwork : pièces hexagonales cousues sur un dôme
  const D = PI / 180, bordHaut = []; for (let k = 0; k <= 60; k++) { const u = -PI / 2 + k / 60 * PI; bordHaut.push([cx + Math.sin(u) * a * 1.0, base - Math.cos(u) * Math.hypot(h * Math.cos(T), a * Math.sin(T))]); }
  const devant = []; for (let k = 60; k >= 0; k--) devant.push(P(-PI / 2 + k / 60 * PI, 0));
  const dome = ligne([...bordHaut, ...devant]) + " Z"; posee(g, dome, "#8a5a34", 12, 5, "rgba(30,20,0,.6)"); vol(g, dome, "#7a4a2c");
  const chemin = pts => { const p = []; if (typeof pts === "number") { for (let k = 0; k < 40; k++) p.push(P(k * PI / 20, pts * D)); return p; } pts.forEach(([l0, b0], i) => { const [l1, b1] = pts[(i + 1) % pts.length]; for (let k = 0; k < 6; k++) p.push(P(mel(l0, l1, k / 6) * D, mel(b0, b1, k / 6) * D)); }); return p; };
  const pieces = [], e = 22.5;
  for (const [i, c] of [-135, 135, -90, 90, -45, 45, 0].entries()) pieces.push([[5, 3, 1, 5, 8, 0, 4][i], [[c - e, 0], [c, 0], [c + e, 0], [c + e, 24], [c, 34], [c - e, 24]]]);
  for (const [i, c] of [-112.5, 112.5, -67.5, 67.5, -22.5, 22.5].entries()) pieces.push([[6, 3, 2, 7, 5, 9][i], [[c, 24], [c + e, 34], [c + e, 53], [c, 62], [c - e, 53], [c - e, 34]]]);
  for (const [i, c] of [180, 135, -135, 90, -90, 45, -45, 0].entries()) pieces.push([[0, 4, 2, 1, 3, 8, 0, 6][i], [[c - e, 62], [c, 53], [c + e, 62], [c + e, 74], [c - e, 74]]]);
  pieces.push([1, 74]);
  pieces.sort((p, q) => { const z = ([, t]) => typeof t === "number" ? .1 : Math.cos(t.reduce((s, v) => s + v[0] / t.length, 0) * D); return z(p) - z(q); });
  dansForme(g, dome, () => {
    place(g, 160, 120, 0, () => cotonnade(g, 3, 150));
    for (const [f, pts] of pieces) { const p = chemin(pts), d = ligne(p) + " Z", [mx, my] = p.reduce(([x, y], [u, v]) => [x + u / p.length, y + v / p.length], [0, 0]);
      dansForme(g, d, () => place(g, mx, my, (mx - cx) * .0035, () => cotonnade(g, f, 84)));
      const c = new Path2D(d); const z = Math.abs(mx - cx) > 104 || my < 40; ombreInterne(g, c, z ? "rgba(60,24,0,.4)" : "rgba(60,24,0,.7)", z ? 4 : 11, -1, -2); if (!z) ombreInterne(g, c, "rgba(255,255,240,.7)", 5, 2, 3); courbe(g, c, "rgba(70,34,8,.75)", 2.2);
      if (Math.abs(mx - cx) < 104) { g.save(); g.translate(mx, my); g.scale(.84, .84); g.translate(-mx, -my); couture(g, d, "rgba(255,252,236,.95)", 1.8, [4.5, 3.6]); g.restore(); } }
    g.fillStyle = radial(g, 112, 74, 10, 164, 128, 176, [[0, "rgba(255,255,240,.34)"], [.4, "rgba(255,255,240,0)"], [1, "rgba(50,20,0,.55)"]]); g.fillRect(0, 0, W, H);
  });
  // bourrelet du bord
  const arc = ligne(Array.from({ length: 61 }, (_, k) => P(-PI / 2 + k / 60 * PI, 0)));
  g.save(); g.shadowColor = "rgba(30,14,0,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 4; courbe(g, arc, "#5a2a10", 25); g.restore();
  courbe(g, arc, "#a8482c", 22.5); g.save(); g.translate(-.5, -2); courbe(g, arc, "#d8623c", 16); g.translate(0, -3.5); courbe(g, arc, "rgba(255,190,150,.6)", 5); g.restore();
  for (let k = 1; k < 22; k++) { const u = -PI / 2 + k / 22 * PI, [x, y] = P(u, 0), n = Math.atan2(Math.cos(u) * Math.sin(T), Math.sin(u) * .5) ; const sx = Math.sin(u); trait(g, [[x - sx * 4 , y - 9.5], [x + sx * 1.5, y + 9.5]], "rgba(90,24,8,.55)", 2.4); trait(g, [[x - sx * 4 + 1.8, y - 9], [x + sx * 1.5 + 1.8, y + 8]], "rgba(255,214,180,.45)", 1.2); }
  // coccinelle de feutrine posée sur la carapace
  place(g, 226, 92, .5, () => { ellipse(g, 1, 3, 15, 12, "rgba(40,10,0,.45)"); vol(g, ovale(11, 0, 8, 7.5), "#2c1c22", { flou: 3 }); vol(g, ovale(0, 0, 14, 11.5), radial(g, -4, -4, 1, 0, 0, 15, ["#ff9a84", "#e23a34", "#9a141e"]), { flou: 5 }); trait(g, [[-14, 0], [12, 0]], "#2c1c22", 2); for (const [x, y] of [[-6, -5], [4, -6], [-6, 5], [4, 6]]) ellipse(g, x, y, 2.6, 2.4, "#2c1c22"); ellipse(g, 14, -3, 1.6, 1.6, "#fff"); ellipse(g, 14, 3, 1.6, 1.6, "#fff"); });
}
const refletsTortue = g => { reflet(g, 306, 58, 24, 10, .3, -.4); };

// ------------------------------------------------------------------ Phare miniature
const EMAIL_R = ["#ff9a86", "#dc4238", "#a01f22", "#5a0c12"], EMAIL_B = ["#ffffff", "#fff8ea", "#e2d2bc", "#a08a74"], OCEAN = ["#b8ecf0", "#3fa6c4", "#1c6a98", "#0c3a5e"];
function mouette(g, x, y, s, sens = 1) {
  place(g, x, y, 0, () => {
    for (const k of [-3, 5]) { trait(g, [[k, 8], [k, 17]], "#8a4a10", 4.4); trait(g, [[k, 8], [k, 17]], "#f09a34", 3); }
    const corps = "M-28 0 C-20 -6 -12 -10 0 -11 C8 -12 10 -18 12 -22 C16 -30 30 -28 30 -18 C30 -6 24 12 4 13 C-10 13 -18 6 -28 0 Z"; posee(g, corps, "#ffffff", 5, 3); vol(g, corps, radial(g, 8, -14, 2, 4, -4, 34, ["#ffffff", "#fbf8f4", "#c8cede"]), { flou: 6, creux: "rgba(60,80,120,.5)", contour: "rgba(40,50,80,.75)" });
    const aile = "M-32 -2 C-20 -9 -6 -10 8 -5 C8 6 -6 9 -14 5 C-22 4 -28 1 -32 -2 Z"; vol(g, aile, lineaire(g, 0, -9, 0, 8, ["#d4dcea", "#94a4c0", "#5c6c90"]), { flou: 4, contour: "rgba(40,50,80,.7)" }); trait(g, [[-32, -2], [-22, 1]], "#2c3450", 3);
    remplir(g, "M28 -21 L41 -16.500 Q40 -12 28 -14 Z", "#f0a030"); courbe(g, "M28 -21 L41 -16.500 Q40 -12 28 -14", "rgba(120,60,0,.7)", 1); ellipse(g, 22, -19.500, 2.300, 2.600, "#1c1c2c"); ellipse(g, 21.400, -20.400, .9, .9, "#fff");
  }, s * sens, s);
}
function phare(g) {
  // mer émaillée : trois rangs de vagues à crête blanche
  const socle = "M24 262 C24 246 60 238 200 238 C340 238 376 246 376 262 V274 C376 286 330 290 200 290 C70 290 24 286 24 274 Z"; posee(g, socle, OCEAN[2], 10, 4);
  vol(g, socle, lineaire(g, 24, 0, 376, 0, ["#0c4a72", "#3fa6c4", "#2a86b0", "#0c3a5e"]), { flou: 12, creux: "rgba(0,20,60,.65)", contour: "rgba(6,30,60,.8)" });
  // rochers
  const roc = (pts, c) => { const d = ligne(pts) + " Z"; posee(g, d, c[1], 6, 3); vol(g, d, lineaire(g, pts[0][0], 0, pts[0][0] + 70, 0, c), { flou: 9, creux: "rgba(30,20,40,.6)", contour: "rgba(40,28,40,.8)" }); };
  const RO = ["#d8c8bc", "#a08c8c", "#6c5c68"], RF = ["#b8a8a4", "#80707a", "#4c4050"];
  roc([[62, 262], [54, 236], [74, 212], [96, 206], [118, 190], [220, 194], [250, 196], [318, 200], [338, 222], [352, 244], [344, 264]], RF);
  roc([[60, 266], [58, 240], [84, 222], [106, 232], [124, 268]], RO); roc([[284, 268], [292, 234], [318, 218], [344, 240], [350, 266]], RO); roc([[190, 270], [204, 238], [238, 226], [270, 236], [284, 270]], RO);
  for (const [a, b, c] of [[[84, 222], [92, 246], [60, 250]], [[318, 218], [312, 244], [290, 248]], [[238, 226], [232, 250], [200, 252]]]) { remplir(g, ligne([a, b, c]) + " Z", "rgba(255,250,240,.32)"); trait(g, [a, b], "rgba(255,255,255,.45)", 1.6); }
  roc([[126, 270], [122, 240], [146, 228], [176, 240], [196, 270]], RO); for (const [a, b, c] of [[[146, 228], [150, 252], [124, 256]]]) { remplir(g, ligne([a, b, c]) + " Z", "rgba(255,250,240,.32)"); trait(g, [a, b], "rgba(255,255,255,.45)", 1.6); }
  // herbe rase sur le plateau
  const pre = "M100 208 C130 188 180 198 210 194 C250 190 300 192 322 208 C300 220 250 214 214 220 C170 226 120 222 100 208 Z"; vol(g, pre, lineaire(g, 0, 190, 0, 222, ["#a8d468", "#6aa844", "#3a7430"]), { flou: 7, creux: "rgba(20,60,10,.55)", contour: "rgba(30,60,20,.7)" });
  // maison du gardien
  const mur = "M224 150 H318 V212 H224 Z"; posee(g, mur, "#fff3dc", 8, 4); vol(g, mur, lineaire(g, 224, 0, 318, 0, ["#fffdf6", "#fbeed4", "#d2b48c"]), { flou: 8 });
  vol(g, rr(288, 98, 20, 34, 2), lineaire(g, 288, 0, 308, 0, ["#ffb48c", "#c8623c", "#8a3418"]), { flou: 4 }); vol(g, rr(284, 94, 28, 9, 3), "#fff0d4", { flou: 3 });
  const toit = "M212 156 L236 112 H306 L330 156 Q271 166 212 156 Z"; posee(g, toit, "#2f6fa8", 7, 4); vol(g, toit, lineaire(g, 0, 112, 0, 160, ["#7cc0ec", "#3678b4", "#174878"]), { flou: 7, creux: "rgba(0,20,60,.6)", contour: "rgba(8,30,60,.8)" });
  dansForme(g, toit, () => { for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { const x = 210 + i * 9 + (j % 2) * 4.5, y = 116 + j * 10; courbe(g, `M${x - 4.5} ${y - 4} V${y} Q${x} ${y + 7} ${x + 4.5} ${y} V${y - 4}`, "rgba(6,30,70,.55)", 1.6); courbe(g, `M${x - 3} ${y + .5} Q${x} ${y + 4} ${x + 2} ${y + 1.500}`, "rgba(200,232,255,.4)", 1.2); } });
  for (const x of [242, 300]) { vol(g, rr(x - 11, 166, 22, 24, 3), "#ffffff", { flou: 3 }); g.fillStyle = lineaire(g, 0, 168, 0, 188, ["#ffe89a", "#f8b848"]); g.fillRect(x - 8, 169, 16, 18); trait(g, [[x, 169], [x, 187]], "#ffffff", 2.4); trait(g, [[x - 8, 178], [x + 8, 178]], "#ffffff", 2.4); vol(g, rr(x - 12, 189, 24, 7, 2), "#a8562c", { flou: 2 }); for (const k of [-8, -3, 3, 8]) fleurette(g, x + k, 188, 4.4, k % 2 ? "#f0608a" : "#ffd24a", "#fff6d0"); }
  vol(g, "M260 212 V182 Q271 170 282 182 V212 Z", lineaire(g, 260, 0, 282, 0, ["#ff8a74", "#d8443a", "#9a2020"]), { flou: 4 }); trait(g, [[271, 178], [271, 211]], "rgba(90,10,10,.5)", 1.4); bouleOr(g, 277, 197, 2.4);
  // tour rayée
  const cx = 156, y0 = 72, y1 = 218, X = y => mel(29, 47, ((y - y0) / (y1 - y0)) ** 1.25);
  const bord = s => Array.from({ length: 21 }, (_, k) => { const y = mel(y0, y1, k / 20); return [cx + s * X(y), y]; });
  const tour = ligne([...bord(-1), ...bord(1).reverse()]).replace(/$/, "") + " Z", fut = new Path2D(ligne(bord(-1)) + ` Q${cx} ${y1 + 16} ${cx + X(y1)} ${y1} ` + ligne(bord(1).reverse()).replace("M", "L") + " Z");
  g.save(); g.shadowColor = "rgba(40,16,0,.6)"; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 4; g.fillStyle = "#fff"; g.fill(fut); g.restore();
  g.save(); g.clip(fut);
  for (let k = 0; k < 7; k++) { const a = y0 + k * 21.500, b = a + 21.500, q = y => 5 + (y - y0) * .06; remplir(g, `M80 ${a} Q${cx} ${a + 2 * q(a)} 232 ${a} V${b} Q${cx} ${b + 2 * q(b)} 80 ${b} Z`, k % 2 ? "#fffaf0" : "#dc4238"); courbe(g, `M80 ${a} Q${cx} ${a + 2 * q(a)} 232 ${a}`, "rgba(90,20,10,.5)", 2); courbe(g, `M80 ${a + 1.800} Q${cx} ${a + 2 * q(a) + 1.800} 232 ${a + 1.800}`, "rgba(255,255,255,.55)", 1.2); }
  g.fillStyle = lineaire(g, cx - 47, 0, cx + 47, 0, [[0, "rgba(60,10,20,.5)"], [.18, "rgba(60,10,20,.05)"], [.3, "rgba(255,255,255,.42)"], [.42, "rgba(255,255,255,0)"], [.7, "rgba(60,10,20,.14)"], [1, "rgba(50,6,20,.66)"]]); g.fillRect(80, 40, 160, 200); g.restore(); courbe(g, fut, "rgba(60,20,16,.75)", 1.4);
  for (const [y, x] of [[104, 4], [147, -6]]) { const d = `M${cx + x - 8} ${y + 16} V${y} Q${cx + x} ${y - 11} ${cx + x + 8} ${y} V${y + 16} Z`; vol(g, `M${cx + x - 11} ${y + 19} V${y - 1} Q${cx + x} ${y - 16} ${cx + x + 11} ${y - 1} V${y + 19} Z`, "#fff6e2", { flou: 3 }); vol(g, d, lineaire(g, 0, y - 8, 0, y + 16, ["#1c3c66", "#5f9cc8", "#ffe08a"]), { flou: 4, clair: null }); trait(g, [[cx + x, y - 5], [cx + x, y + 16]], "#fff6e2", 2); }
  { const d = `M${cx - 13} 226 V196 Q${cx} 180 ${cx + 13} 196 V226 Z`; vol(g, `M${cx - 17} 226 V194 Q${cx} 174 ${cx + 17} 194 V226 Z`, "#fff6e2", { flou: 4 }); vol(g, d, lineaire(g, cx - 13, 0, cx + 13, 0, ["#5fb8d0", "#267a9c", "#0e4460"]), { flou: 5 }); for (const k of [-5, 4]) trait(g, [[cx + k, 192], [cx + k, 225]], "rgba(4,30,50,.5)", 1.4); bouleOr(g, cx + 8, 210, 2.4); }
  // galerie, lanterne allumée et dôme
  vol(g, `M${cx - 30} 78 L${cx - 40} 66 H${cx + 40} L${cx + 30} 78 Q${cx} 86 ${cx - 30} 78 Z`, lineaire(g, cx - 40, 0, cx + 40, 0, EMAIL_B), { flou: 6 });
  const lan = rr(cx - 22, 34, 44, 34, 4); vol(g, lan, radial(g, cx, 52, 2, cx, 52, 30, ["#ffffff", "#fff2a0", "#fbc03c", "#e08a1c"]), { flou: 5 }); ellipse(g, cx, 52, 8, 10, "#fffef0"); for (let k = 0; k < 8; k++) { const a = k * PI / 4; trait(g, [[cx + Math.cos(a) * 12, 52 + Math.sin(a) * 12], [cx + Math.cos(a) * 17, 52 + Math.sin(a) * 15]], "rgba(255,255,255,.85)", 2); }
  for (const x of [-22, -8, 8, 22]) { trait(g, [[cx + x, 36], [cx + x, 68]], "#4c0c10", 4.2); trait(g, [[cx + x - .5, 36], [cx + x - .5, 68]], "#c83a34", 2.4); }
  for (const x of [-38, -25, -12.500, 0, 12.500, 25, 38]) { trait(g, [[cx + x, 57], [cx + x, 68]], "#5a3408", 4); trait(g, [[cx + x, 57], [cx + x, 68]], "#f2c04c", 2.4); } for (const y of [56, 68]) filOr(g, `M${cx - 40} ${y} Q${cx} ${y + 5} ${cx + 40} ${y}`, 3.6);
  const dome = `M${cx - 30} 37 C${cx - 26} 20 ${cx - 12} 15 ${cx} 13 C${cx + 12} 15 ${cx + 26} 20 ${cx + 30} 37 Q${cx} 45 ${cx - 30} 37 Z`; posee(g, dome, EMAIL_R[1], 5, 3); vol(g, dome, radial(g, cx - 10, 20, 2, cx, 28, 34, EMAIL_R), { flou: 6 }); bouleOr(g, cx, 13.500, 5);
  // barque, bouée et vagues au premier plan
  place(g, 70, 246, -.06, () => { const c = "M-42 -12 Q0 -4 42 -14 C40 8 26 14 0 14 C-24 14 -38 6 -42 -12 Z"; posee(g, c, "#f2b83a", 6, 3); vol(g, c, lineaire(g, 0, -12, 0, 14, ["#ffe08a", "#f0a832", "#a85c10"]), { flou: 6 }); dansForme(g, c, () => { courbe(g, "M-42 0 Q0 9 42 -2", "#2a78b0", 6); courbe(g, "M-42 -10 Q0 -2 42 -12", "#fff6e2", 4); }); });
  g.save(); g.clip(new Path2D("M24 230 H376 V270 C376 286 330 290 200 290 C70 290 24 286 24 270 Z")); for (let j = 0; j < 2; j++) { let d = `M${26 + j * 4} ${258 + j * 14}`; const n = 10 - j, l = (348 - j * 8) / n, y = 258 + j * 14; for (let k = 0; k < n; k++) { const c = 5 * Math.sin((k + .5) / n * PI); d += ` q${l * .28} ${-15 + c * .2} ${l * .7} ${-8 + c * .3} q${-l * .3} ${3} ${-l * .06} ${8 - c * .1} q${l * .16} 3 ${l * .36} ${-c * .2}`; } const f = d + ` L390 ${y + 30} H10 Z`; remplir(g, f, j ? "rgba(24,100,146,.9)" : "rgba(70,170,200,.92)"); courbe(g, d, "rgba(8,60,100,.5)", 5); courbe(g, d, "#ffffff", 3.4); } g.restore();
  dansForme(g, socle, () => { g.fillStyle = lineaire(g, 0, 270, 0, 290, ["rgba(0,20,60,0)", "rgba(0,16,50,.5)"]); g.fillRect(0, 266, W, 30); });
  place(g, 206, 226, .1, () => { cercle(g, 0, 0, 11, "rgba(60,16,10,.8)", 9); cercle(g, 0, 0, 11, "#fffaf0", 7); for (let k = 0; k < 4; k++) { g.strokeStyle = "#dc4238"; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 11, k * PI / 2 + .3, k * PI / 2 + 1.1); g.stroke(); } });
  mouette(g, 256, 95, 1, -1); mouette(g, 338, 204, 1.05, 1);
}
const refletsPhare = g => { refletV(g, 138, 134, 6, 44, .75, .06); reflet(g, 142, 24, 8, 4, .9, -.5); reflet(g, 250, 122, 20, 4, .6, 0); reflet(g, 86, 240, 14, 4, .6, .1); reflet(g, 190, 283, 90, 3, .4); };

// ------------------------------------------------------------------ Lama en laine
const ROUX = ["#f6c48c", "#c8783e", "#8e4a20", "#4e230c"], CREME = ["#fffaf0", "#f4e6cc", "#cdb088", "#8c6a44"];
// Mèche de laine cardée : goutte pointue, brins peignés.
function meche(g, x, y, l, e, a, t) {
  place(g, x, y, a, () => { const d = `M${-e} 0 C${-e * 1.15} ${l * .45} ${-e * .5} ${l * .8} ${e * .25} ${l} C${e * .7} ${l * .75} ${e * 1.2} ${l * .4} ${e} 0 C${e * .6} ${-e * .7} ${-e * .6} ${-e * .7} ${-e} 0 Z`; g.save(); g.translate(.8, 2); remplir(g, d, "rgba(50,20,4,.45)"); g.restore(); remplir(g, d, lineaire(g, -e, 0, e, l * .3, [t[0], t[1], t[2]])); for (const k of [-.55, 0, .5]) courbe(g, `M${e * k} ${-e * .3} C${e * k * 1.2} ${l * .4} ${e * k * .6} ${l * .65} ${e * .2} ${l * .92}`, k ? t[2] : t[0], 1.1); courbe(g, d, "rgba(70,32,10,.5)", 1); });
}
// Pompon de laine : brins en boule.
function pompon(g, x, y, r, t, graine = 1) {
  ellipse(g, x + 1, y + 3, r + 1, r, "rgba(40,16,0,.4)"); ellipse(g, x, y, r, r, t[2]); const q = hasard(graine);
  for (let k = 0; k < 90; k++) { const a = q() * 2 * PI, l = r * (.35 + q() * .72), m = l * .45; trait(g, [[x + Math.cos(a) * m, y + Math.sin(a) * m], [x + Math.cos(a) * l, y + Math.sin(a) * l]], t[(k % 7 === 0 ? 2 : k % 3 === 0 ? 0 : 1)], r * .14); }
  ellipse(g, x - r * .3, y - r * .35, r * .4, r * .32, "rgba(255,255,255,.28)");
}
const FUCHSIA = ["#ffb0cc", "#e8427e", "#a01c50"], TURQ = ["#a4f0e6", "#22a8a0", "#0e6464"], SOLEIL = ["#fff0a0", "#f8ba30", "#b8740c"], VIOLET = ["#dcbcff", "#8c54c8", "#542888"];
function lama(g) {
  // jambes : jersey roux, chaussettes crème et sabots
  for (const [x, z] of [[122, 1], [232, 1], [90, 0], [262, 0]]) {
    const d = `M${x - 19} 186 H${x + 19} L${x + 15} 270 Q${x + 18} 288 ${x} 288 Q${x - 18} 288 ${x - 15} 270 Z`; posee(g, d, ROUX[1], 6, 3); dansForme(g, d, () => { g.fillStyle = ROUX[2]; g.fillRect(x - 24, 180, 48, 112); g.save(); g.translate(x, 0); jersey(g, -20, 20, 190, 19, 5.8, 5.2, (i, j) => j > 15 ? ["#5c4034", "#2c1a14"] : j > 10 ? [CREME[1], CREME[2]] : [ROUX[1], ROUX[2]]); g.restore(); if (z) { g.fillStyle = "rgba(50,20,10,.4)"; g.fillRect(x - 24, 180, 48, 112); } });
    vol(g, d, "rgba(0,0,0,0)", { flou: 9, creux: "rgba(50,16,0,.65)", clair: "rgba(255,230,200,.45)", contour: "rgba(60,26,8,.8)" });
    if (!z) { const t = x < 200 ? TURQ : FUCHSIA; courbe(g, `M${x - 17} 238 Q${x} 244 ${x + 17} 238`, "rgba(40,10,0,.5)", 9); courbe(g, `M${x - 17} 238 Q${x} 244 ${x + 17} 238`, t[1], 6.500); courbe(g, `M${x - 17} 237 Q${x} 243 ${x + 17} 237`, t[0], 1.8, [3, 3]); pompon(g, x + 12, 246, 8, t === TURQ ? SOLEIL : TURQ, x); }
  }
  // queue
  for (let k = 0; k < 6; k++) meche(g, 58 - k * 2, 132 + k * 2, 40, 9, .9 - k * .16, ROUX);
  // corps : mèches étagées, du bas vers le haut
  const corps = "M48 158 C46 122 80 108 130 108 H240 C284 108 300 130 298 166 C296 200 270 214 230 214 H110 C70 214 50 196 48 158 Z"; posee(g, corps, ROUX[2], 10, 5); vol(g, corps, ROUX[2]);
  const r = hasard(7); for (let j = 5; j >= 0; j--) for (let i = 0; i < 18; i++) { const x = 58 + i * 13.6 + (j % 2) * 6.8, y = 112 + j * 16, u = (x - 172) / 124, v = (y - 158) / 62; if (u * u * .96 + v * v * .75 > 1) continue; meche(g, x, y, 27 + r() * 5, 8.500, (r() - .5) * .34 + u * -.12, j > 3 ? [CREME[1], ROUX[0], ROUX[1]] : ROUX); }
  // encolure
  const cou = "M232 150 C236 110 244 84 250 58 H306 C310 96 312 140 298 176 C284 200 246 190 232 150 Z"; posee(g, cou, ROUX[2], 9, 4); vol(g, cou, ROUX[2]);
  for (let j = 7; j >= 0; j--) for (let i = 0; i < 6; i++) { const y = 62 + j * 15.500, x = mel(252, 240, j / 7) + i * 11.500 + (j % 2) * 5; if (x > 304) continue; meche(g, x, y, 25 + r() * 5, 8, (r() - .5) * .3 + (i - 2.500) * -.06, i > 2 ? CREME : ROUX); }
  // tapis de selle tissé
  const tapis = "M94 104 C120 98 200 98 226 104 L236 196 Q160 210 84 196 Z", fr = []; for (let k = 0; k <= 13; k++) fr.push([88 + k * 11.200, 197 + 6 * Math.sin(k / 13 * PI)]);
  fr.forEach(([x, y], k) => { const t = [FUCHSIA, SOLEIL, TURQ, VIOLET][k % 4]; const d = `M${x - 4} ${y} H${x + 4} L${x + 6.500} ${y + 22} Q${x} ${y + 26} ${x - 6.500} ${y + 22} Z`; posee(g, d, t[1], 3, 2); remplir(g, d, lineaire(g, x - 6, 0, x + 6, 0, t)); for (const j of [-2.500, 0, 2.500]) trait(g, [[x + j * .6, y + 9], [x + j * 1.500, y + 22]], "rgba(40,6,20,.35)", 1); trait(g, [[x - 4.500, y + 7], [x + 4.500, y + 7]], t[0], 2.600); });
  posee(g, tapis, "#22a8a0", 9, 5);
  dansForme(g, tapis, () => {
    const Y = (x, v) => mel(101, 203, v) - 6 * ((x - 160) / 70) ** 2 * (v - .1); const bande = (v0, v1, c) => { const p = []; for (let x = 78; x <= 242; x += 8) p.push([x, Y(x, v0)]); for (let x = 242; x >= 78; x -= 8) p.push([x, Y(x, v1)]); remplir(g, ligne(p) + " Z", c); };
    for (const [a, b, c] of [[0, .1, "#e8427e"], [.1, .15, "#f8ba30"], [.15, .33, "#22a8a0"], [.33, .38, "#fff3da"], [.38, .7, "#c8265e"], [.7, .75, "#fff3da"], [.75, .9, "#8c54c8"], [.9, 1.05, "#f8ba30"]]) bande(a, b, c);
    for (let k = -8; k <= 8; k++) { const x = 160 + k * 11, y = Y(x, .24); remplir(g, `M${x - 5.500} ${y + 7} L${x} ${y - 8} L${x + 5.500} ${y + 7} Z`, k % 2 ? "#f8ba30" : "#fff3da"); const z = Y(x, .825); remplir(g, `M${x} ${z - 6} L${x + 5} ${z} L${x} ${z + 6} L${x - 5} ${z} Z`, k % 2 ? "#ffd86a" : "#a4f0e6"); }
    for (let k = -2; k <= 2; k++) { const x = 160 + k * 31, y = Y(x, .54); for (const [q, c] of [[15.500, "#fff3da"], [12, "#22a8a0"], [8, "#f8ba30"], [4, "#c8265e"]]) remplir(g, `M${x} ${y - q} L${x + q} ${y} L${x} ${y + q} L${x - q} ${y} Z`, c); }
    motif(g, tissage(3, "rgba(255,255,255,.2)", "rgba(40,0,20,.2)")); g.fillStyle = radial(g, 130, 122, 8, 160, 150, 104, ["rgba(255,255,255,.26)", "rgba(255,255,255,0)", "rgba(50,0,30,.42)"]); g.fillRect(70, 90, 180, 120);
  });
  vol(g, tapis, "rgba(0,0,0,0)", { flou: 9, creux: "rgba(60,0,30,.55)", contour: "rgba(70,10,40,.8)" }); couture(g, "M100 109 C124 104 196 104 220 109 L229 191 M100 109 L91 191", "rgba(255,248,220,.9)", 1.600);
  // collier de pompons
  courbe(g, "M242 116 C256 134 288 136 308 118", "rgba(50,16,0,.6)", 8); courbe(g, "M242 116 C256 134 288 136 308 118", "#e8427e", 5.500);
  [[246, 122, TURQ], [260, 131, SOLEIL], [276, 134, FUCHSIA], [292, 130, VIOLET], [305, 121, TURQ]].forEach(([x, y, t], k) => pompon(g, x, y + 4, 11, t, k + 3));
  // oreilles
  for (const [x, y, a, z] of [[260, 44, -.2, 0], [300, 42, .12, 1]]) place(g, x, y, a, () => { const o = x < 280 ? "M-10 6 C-19 -10 -14 -28 4 -33 C8 -28 4 -22 7 -14 C10 -6 11 2 9 8 Z" : "M10 6 C19 -10 14 -28 -4 -33 C-8 -28 -4 -22 -7 -14 C-10 -6 -11 2 -9 8 Z"; posee(g, o, ROUX[1], 5, 3); vol(g, o, lineaire(g, -12, 0, 12, 0, z ? [ROUX[1], ROUX[2]] : ROUX.slice(0, 3)), { flou: 6, contour: "rgba(60,26,8,.8)" }); vol(g, x < 280 ? "M-5 4 C-12 -8 -9 -21 1 -26 C-1 -16 6 -6 4 5 Z" : "M5 4 C12 -8 9 -21 -1 -26 C1 -16 -6 -6 -4 5 Z", "#f2a49a", { flou: 4, clair: null }); });
  // tête
  const tete = "M248 70 C246 44 262 30 284 30 C306 30 316 42 322 54 C340 58 366 62 370 82 C372 100 352 108 326 106 C312 112 296 114 280 110 C260 104 250 90 248 70 Z"; posee(g, tete, ROUX[1], 9, 4); vol(g, tete, radial(g, 274, 48, 5, 296, 72, 72, ROUX), { flou: 12, creux: "rgba(60,20,0,.6)", contour: "rgba(60,26,8,.8)" });
  dansForme(g, tete, () => { g.save(); g.translate(300, 0); g.globalAlpha = .75; jersey(g, -56, 72, 32, 17, 5.6, 5, (i, j) => [ROUX[1], ROUX[2]]); g.restore(); const m = ovale(346, 84, 32, 25); vol(g, m, "#f4e6cc", { flou: 8, contour: null, clair: null, creux: "rgba(120,70,30,.4)" }); g.save(); g.clip(m); g.translate(346, 0); jersey(g, -34, 34, 60, 11, 5.6, 5, () => [CREME[0], CREME[2]]); g.restore(); g.fillStyle = radial(g, 278, 48, 6, 300, 74, 72, ["rgba(255,236,210,.3)", "rgba(255,236,210,0)", "rgba(60,20,0,.35)"]); g.fillRect(240, 20, 140, 100); });
  remplir(g, "M354 66 Q364 64 368 74 Q364 81 357 78 Q352 73 354 66 Z", "#b0525a"); ellipse(g, 359, 69, 3, 1.600, "rgba(255,220,220,.7)", .4); courbe(g, "M360 80 Q358 90 348 92 Q336 94 328 88", "#6a3420", 3);
  oeilBrode(g, 306, 62, 12.500, ["#8ad0c4", "#2c7a74", "#103c3c"]); courbe(g, "M292 60 Q296 47 308 47 Q318 48 320 56", "#3c1a0a", 3.4); for (const [a, b, c, d] of [[296, 51, 290, 45], [304, 47.500, 301, 40]]) trait(g, [[a, b], [c, d]], "#3c1a0a", 2.800); joue(g, 314, 87, 13, 9, "255,96,96");
  // toupet et licol
  courbe(g, "M322 54 C330 72 328 90 322 107", "rgba(50,10,20,.6)", 7.500); courbe(g, "M322 54 C330 72 328 90 322 107", "#22a8a0", 5); courbe(g, "M322 54 C330 72 328 90 322 107", "#d8fff8", 1.600, [2.500, 3.500]);
  courbe(g, "M325 86 C304 98 276 96 256 84", "rgba(50,10,20,.6)", 7.500); courbe(g, "M325 86 C304 98 276 96 256 84", "#22a8a0", 5); courbe(g, "M325 86 C304 98 276 96 256 84", "#d8fff8", 1.600, [2.500, 3.500]); pompon(g, 326, 87, 7, SOLEIL, 9); pompon(g, 257, 88, 10, FUCHSIA, 5);
  for (const [x, y, a, l] of [[264, 34, .5, 30], [296, 32, -.5, 26], [272, 28, .28, 32], [289, 27, -.25, 30], [280, 24, 0, 34]]) meche(g, x, y, l, 8, a, CREME);
  pompon(g, 258, 40, 9, SOLEIL, 12); pompon(g, 304, 38, 8, FUCHSIA, 14);
}

// ------------------------------------------------------------------ Épouvantail
const PAILLE = ["#fff0a8", "#f2cc5c", "#cf9a30", "#8a5c14"];
// Gerbe de paille : brins plats en éventail autour de l'angle a.
function gerbe(g, x, y, a, n, l, ouv, graine) {
  const r = hasard(graine);
  for (let k = 0; k < n; k++) { const t = a + ((k + .5) / n - .5 + (r() - .5) * .16) * ouv, q = l * (.74 + r() * .3), dx = -Math.sin(t) * (r() - .5) * 15, dy = Math.cos(t) * (r() - .5) * 15, p = [[x + dx * .6, y + dy * .6], [x + dx + Math.cos(t) * q, y + dy + Math.sin(t) * q]]; trait(g, p.map(([u, v]) => [u + .8, v + 1.6]), "rgba(80,44,4,.7)", 6.4); trait(g, p, PAILLE[1 + (k % 3 === 0)], 5); trait(g, p.map(([u, v]) => [u - .7, v - .9]), PAILLE[0], 1.7); }
}
// Pièce rapiécée cousue à gros points.
function rapiece(g, x, y, l, h, rot, k) { place(g, x, y, rot, () => { const d = rr(-l / 2, -h / 2, l, h, 2.5); posee(g, d, "#fff", 3, 2); dansForme(g, d, () => cotonnade(g, k, Math.max(l, h))); vol(g, d, "rgba(0,0,0,0)", { flou: 4, contour: "rgba(60,30,10,.7)" }); courbe(g, rr(-l / 2 + 1, -h / 2 + 1, l - 2, h - 2, 2), "#fff6dc", 1.9, [4.5, 4]); }); }
function citrouille(g, x, y, r) {
  posee(g, ovale(x, y, r * 1.2, r), "#e8842a", 7, 4);
  for (const [u, l] of [[-.68, .56], [.68, .56], [-.36, .62], [.36, .62], [0, .5]]) vol(g, ovale(x + u * r, y, r * l, r * (1 - Math.abs(u) * .12)), radial(g, x + u * r - r * .16, y - r * .45, 1, x + u * r, y, r * 1.05, ["#ffd07a", "#f2922e", "#cc5e14", "#7c300a"]), { flou: 5, creux: "rgba(120,40,0,.5)", contour: "rgba(110,40,4,.7)" });
  boudin(g, `M${x} ${y - r * .86} C${x} ${y - r * 1.2} ${x + r * .16} ${y - r * 1.36} ${x + r * .42} ${y - r * 1.36}`, r * .27, ["#3f6a24", "#6f9c3c", "#c8e08a"], "rgba(30,50,10,.8)");
}
function epouvantail(g) {
  // piquet et traverse
  vol(g, rr(190, 210, 20, 76, 4), lineaire(g, 190, 0, 210, 0, ["#d8a468", "#9c6432", "#54300f"]), { flou: 5 }); for (const s of [-1, 1]) trait(g, [[196 + s * 2, 262], [198 + s * 2, 286]], "rgba(60,28,6,.5)", 1.4);
  gerbe(g, 52, 136, PI, 15, 39, 1.5, 3); gerbe(g, 348, 136, 0, 15, 39, 1.5, 4);
  // jambes de la salopette, paille aux chevilles
  gerbe(g, 160, 258, PI / 2 + .1, 11, 26, 1.5, 6); gerbe(g, 240, 258, PI / 2 - .1, 11, 26, 1.5, 7);
  const JEAN = ["#8cb8e4", "#4a7fb8", "#2c5688", "#143050"];
  for (const s of [-1, 1]) { const X = x => 200 + s * x, d = `M${X(-3)} 206 H${X(50)} L${X(62)} 264 Q${X(38)} 272 ${X(14)} 266 Z`; posee(g, d, JEAN[1], 8, 4); vol(g, d, lineaire(g, X(4), 0, X(60), 0, [JEAN[1], JEAN[0], JEAN[2]]), { flou: 9, creux: "rgba(6,20,50,.6)", contour: "rgba(12,30,56,.8)" }); dansForme(g, d, () => motif(g, tissage(2, "rgba(255,255,255,.16)", "rgba(0,10,40,.2)"))); courbe(g, `M${X(15)} 259 Q${X(38)} 265 ${X(60)} 257`, "#ffd890", 1.9, [4, 3]); courbe(g, `M${X(46)} 214 L${X(55)} 254`, "#ffd890", 1.500, [4, 3]); }
  // chemise à carreaux, manches étendues
  const chemise = "M178 122 C150 112 100 116 54 112 C46 120 44 150 52 164 C92 168 124 172 146 178 L142 218 H258 L254 178 C276 172 308 168 348 164 C356 150 354 120 346 112 C300 116 250 112 222 122 Z"; posee(g, chemise, "#d8443a", 10, 5);
  dansForme(g, chemise, () => {
    g.fillStyle = "#d8483c"; g.fillRect(0, 90, W, 140);
    const Y = (x, v) => mel(110 + Math.min(1, Math.abs(x - 200) / 150) * 2, 166 + (1 - Math.min(1, Math.abs(x - 200) / 150)) * 18, v);
    for (let k = 0; k < 24; k++) { const x = 26 + k * 15.500; trait(g, [[x, 96], [x + (x - 200) * -.02, 226]], "rgba(110,12,20,.42)", 7); trait(g, [[x + 7.700, 96], [x + 7.700, 226]], "rgba(255,226,160,.6)", 1.600); }
    for (let k = -1; k < 9; k++) for (const [o, c, e] of [[0, "rgba(110,12,20,.42)", 7], [.12, "rgba(255,226,160,.6)", 1.600]]) trait(g, Array.from({ length: 24 }, (_, i) => { const x = 30 + i * 15; return [x, Y(x, k * .25 + o + .1)]; }), c, e);
    motif(g, tissage(2, "rgba(255,255,255,.14)", "rgba(60,0,0,.16)"));
    for (const [d, e] of [["M150 176 C146 160 148 146 156 134", 7], ["M250 176 C254 160 252 146 244 134", 7], ["M112 118 Q108 140 114 164", 5], ["M288 118 Q292 140 286 164", 5], ["M76 116 Q72 138 78 162", 4], ["M324 116 Q328 138 322 162", 4]]) { courbe(g, d, "rgba(70,0,8,.42)", e); g.save(); g.translate(4, 0); courbe(g, d, "rgba(255,210,180,.3)", e * .5); g.restore(); }
    g.fillStyle = lineaire(g, 0, 108, 0, 180, ["rgba(255,240,220,.26)", "rgba(255,240,220,0)", "rgba(60,0,10,.42)"]); g.fillRect(0, 100, W, 130);
  });
  vol(g, chemise, "rgba(0,0,0,0)", { flou: 12, creux: "rgba(70,0,10,.6)", contour: "rgba(80,14,14,.8)" });
  for (const s of [-1, 1]) { const x = 200 + s * 146; const d = `M${x - 6} 109 Q${x + s * 5} 138 ${x - 6} 167 H${x + 6} Q${x + s * 14} 138 ${x + 6} 109 Z`; vol(g, d, lineaire(g, 0, 108, 0, 168, ["#ff8a76", "#d8443a", "#8a1a20"]), { flou: 4 }); boudin(g, `M${x - s * 13} 111 Q${x - s * 5} 138 ${x - s * 13} 165`, 5, ["#8a5a24", "#d0a058", "#fff0c0"]); }
  rapiece(g, 94, 138, 27, 25, .12, 5); rapiece(g, 300, 142, 24, 26, -.14, 3);
  // salopette : plastron, bretelles, poche et pièces
  for (const s of [-1, 1]) { const X = x => 200 + s * x; courbe(g, `M${X(42)} 118 L${X(29)} 164`, "rgba(12,30,56,.8)", 16); courbe(g, `M${X(42)} 118 L${X(29)} 164`, JEAN[1], 13); courbe(g, `M${X(38.500)} 118 L${X(25.500)} 162`, "#ffd890", 1.400, [4, 3]); courbe(g, `M${X(45.500)} 118 L${X(32.500)} 162`, "#ffd890", 1.400, [4, 3]); }
  const bavette = "M160 152 Q200 160 240 152 L244 184 Q252 190 254 214 Q200 224 146 214 Q148 190 156 184 Z"; posee(g, bavette, JEAN[1], 6, 3); vol(g, bavette, radial(g, 182, 166, 5, 200, 186, 66, [JEAN[0], JEAN[1], JEAN[2]]), { flou: 9, creux: "rgba(6,20,50,.6)", contour: "rgba(12,30,56,.8)" });
  dansForme(g, bavette, () => motif(g, tissage(2, "rgba(255,255,255,.16)", "rgba(0,10,40,.2)"))); courbe(g, "M165 158 Q200 165 235 158 L239 184", "#ffd890", 1.700, [4, 3]); courbe(g, "M165 158 L161 184", "#ffd890", 1.700, [4, 3]); courbe(g, "M156 187 Q200 196 244 187", "rgba(12,30,56,.7)", 2); courbe(g, "M156 191 Q200 200 244 191", "#ffd890", 1.600, [4, 3]);
  const poche = "M180 168 H220 V184 Q200 200 180 184 Z"; posee(g, poche, JEAN[1], 3, 2); vol(g, poche, lineaire(g, 0, 166, 0, 196, [JEAN[0], JEAN[1], JEAN[2]]), { flou: 4, contour: "rgba(12,30,56,.8)" }); courbe(g, "M183 172 H217 V183 Q200 196 183 183 Z", "#ffd890", 1.500, [3.500, 3]);
  for (const x of [168, 232]) { boule(g, x, 162, 6.500, ["#fff0b4", "#e8b040", "#8a520e"]); for (const [a, b] of [[-1.800, 0], [1.800, 0]]) ellipse(g, x + a, 162 + b, 1.100, 1.100, "#4a2606"); }
  rapiece(g, 164, 236, 26, 24, -.12, 0); rapiece(g, 238, 230, 24, 26, .16, 4);
  // foulard et tête en toile de jute
  gerbe(g, 200, 122, PI / 2, 15, 26, 2.700, 9);
  const F = ["#a4e8dc", "#2a9d95", "#0e5a58"]; for (const s of [-1, 1]) { const d = `M200 126 C${200 + s * 14} 128 ${200 + s * 26} 138 ${200 + s * 22} 152 C${200 + s * 12} 150 ${200 + s * 4} 142 200 132 Z`; posee(g, d, F[1], 4, 2); vol(g, d, lineaire(g, 0, 126, 0, 152, F), { flou: 5 }); }
  const col = "M160 116 Q200 142 240 116 L236 130 Q200 154 164 130 Z"; posee(g, col, F[1], 5, 3); vol(g, col, lineaire(g, 0, 116, 0, 146, F), { flou: 6 }); dansForme(g, col, () => { for (let k = 0; k < 16; k++) ellipse(g, 164 + k * 5, 124 + 14 * Math.sin((k + .5) / 16 * PI) + (k % 2 ? 4 : -3), 2, 2, "#fff6dc"); }); vol(g, ovale(200, 135, 9, 8), F[1], { flou: 4 });
  const tete = "M152 86 C150 56 174 44 200 44 C226 44 250 56 248 86 C248 112 228 130 200 130 C172 130 152 112 152 86 Z"; posee(g, tete, "#e8c48a", 9, 4); vol(g, tete, radial(g, 184, 68, 5, 200, 88, 58, ["#fff0cc", "#eccb92", "#c4935a", "#8a5c2c"]), { flou: 12, creux: "rgba(90,50,10,.55)" }); dansForme(g, tete, () => motif(g, tissage(3, "rgba(255,250,220,.34)", "rgba(110,64,16,.3)")));
  for (const s of [-1, 1]) { const x = 200 + s * 20; vol(g, ovale(x, 86, 11.500, 12), s < 0 ? radial(g, x - 3, 82, 1, x, 86, 13, ["#7cc4f0", "#2a6cb4", "#123a6c"]) : radial(g, x - 3, 82, 1, x, 86, 13, ["#8ade9c", "#2c9a58", "#0e4c2c"]), { flou: 4 }); cercle(g, x, 86, 7.600, "rgba(0,20,40,.45)", 1.600); for (const [a, b] of [[-2.500, -2.500], [2.500, 2.500], [2.500, -2.500], [-2.500, 2.500]]) ellipse(g, x + a, 86 + b, 1.500, 1.500, "#0c1a2c"); trait(g, [[x - 2.500, 83.500], [x + 2.500, 88.500]], "#fff6dc", 1.500); trait(g, [[x + 2.500, 83.500], [x - 2.500, 88.500]], "#fff6dc", 1.500); courbe(g, `M${x - 9} ${71 - s} Q${x} 66 ${x + 9} ${71 + s}`, "#7a4a1c", 3); joue(g, 200 + s * 34, 103, 11, 9, "240,90,70"); }
  remplir(g, "M192 96 H208 L200 108 Z", "#e0702c"); courbe(g, "M192 96 H208 L200 108 Z", "#fff0cc", 1.500, [3, 2.500]); remplir(g, "M180 109 Q200 116 220 109 Q216 124 200 125 Q184 124 180 109 Z", "#a8323a"); ellipse(g, 200, 121, 9, 3.500, "#f28a8a"); courbe(g, "M176 107 Q200 117 224 107", "#6a2e14", 3.200); courbe(g, "M180 110 Q184 124 200 125 Q216 124 220 110", "#6a2e14", 2.400); for (const [x, y, a] of [[177, 108, .5], [223, 108, -.5]]) trait(g, [[x + Math.sin(a) * 4, y - 4], [x - Math.sin(a) * 4, y + 4]], "#6a2e14", 2.200);
  // cheveux et chapeau de paille effrangé
  gerbe(g, 156, 70, 2.300, 7, 25, 1.100, 14); gerbe(g, 244, 70, .85, 7, 25, 1.100, 15);
  const bord = "M124 62 C134 48 160 48 200 48 C240 48 266 48 276 62 C282 72 262 70 240 66 C214 62 186 62 160 66 C138 70 118 72 124 62 Z"; posee(g, bord, "#d8a43c", 8, 5); vol(g, bord, lineaire(g, 124, 0, 276, 0, ["#e8bc58", "#fbe08e", "#dba83e", "#a87420"]), { flou: 6 });
  dansForme(g, bord, () => { for (let k = 0; k < 40; k++) { const x = 120 + k * 4; courbe(g, `M${x} 72 L${x + (200 - x) * .16 + (k % 2 ? 3 : -3)} 46`, k % 2 ? "rgba(120,72,8,.45)" : "rgba(255,248,200,.5)", 1.400); } });
  const calotte = "M160 54 C162 34 172 18 188 14 C200 9 216 12 226 20 C236 30 238 42 240 54 Q200 62 160 54 Z"; posee(g, calotte, "#e0b048", 6, 3); vol(g, calotte, radial(g, 184, 24, 3, 200, 38, 46, ["#fff0b0", "#f0c658", "#c48e2c", "#855610"]), { flou: 8 });
  dansForme(g, calotte, () => { for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) { const x = 158 + i * 5.600 + (j % 2) * 2.800, y = 14 + j * 5.600; trait(g, [[x, y], [x + 3, y + 4]], "rgba(120,72,8,.45)", 1.300); trait(g, [[x + 3, y + 4], [x + 5.600, y]], "rgba(255,250,210,.45)", 1.300); } });
  const ruban = "M160 44 Q200 53 239 44 L241 55 Q200 64 159 55 Z"; vol(g, ruban, lineaire(g, 159, 0, 241, 0, ["#a01c50", "#f0608a", "#8a1444"]), { flou: 4 }); rapiece(g, 212, 28, 17, 15, .2, 2);
  { const x = 172, y = 47; for (let k = 0; k < 14; k++) { const a = k * PI / 7; ellipse(g, x + Math.cos(a) * 9.500, y + Math.sin(a) * 9.500, 6.500, 3, k % 2 ? "#ffd23c" : "#f6a820", a); } boule(g, x, y, 6.500, ["#a86a34", "#6a3a14", "#3a1c06"]); feuilleT(g, x - 9, y + 9, 13, 2.500, "#5f9c3c"); }
  // corbeau, ami de la maison
  place(g, 92, 92, 0, () => {
    for (const x of [-5, 5]) { trait(g, [[x, 14], [x, 23]], "#6a3c08", 5); trait(g, [[x, 14], [x, 23]], "#f0a030", 3.400); }
    const q = "M-24 2 L-52 16 L-46 22 L-20 16 Z"; vol(g, q, lineaire(g, -50, 0, -20, 0, ["#26283c", "#4a5074"]), { flou: 4, contour: "rgba(8,8,20,.9)" });
    const c = "M-30 6 C-24 -14 -6 -18 2 -28 C8 -44 38 -42 38 -20 C38 4 22 20 0 20 C-16 20 -28 16 -30 6 Z"; posee(g, c, "#3a3f5e", 7, 3); vol(g, c, radial(g, 12, -28, 2, 4, -8, 44, ["#8a94c4", "#4a5078", "#282c46", "#14162a"]), { flou: 8, creux: "rgba(0,0,20,.6)", clair: "rgba(190,204,255,.6)", contour: "rgba(8,8,20,.9)" });
    const a = "M-34 8 C-22 -8 -2 -10 8 -4 C10 8 -2 18 -14 15 C-24 15 -30 12 -34 8 Z"; vol(g, a, lineaire(g, 0, -8, 0, 16, ["#6c76a8", "#3a4064", "#1c1e34"]), { flou: 4, clair: "rgba(190,204,255,.6)", contour: "rgba(8,8,20,.9)" }); for (const [u, v] of [[-22, 4], [-12, 4], [-2, 3]]) courbe(g, `M${u} ${v - 5} q-2 8 -8 11`, "rgba(170,186,240,.5)", 1.600);
    remplir(g, "M35 -28 L56 -18 Q46 -12 34 -14 Z", "#f0a030"); courbe(g, "M35 -28 L56 -18 Q46 -12 34 -14 M54 -18 L36 -20", "rgba(110,50,0,.8)", 1.200); ellipse(g, 24, -26, 7.500, 8, "#fffdf2"); ellipse(g, 26, -25.500, 4.200, 4.800, "#14121c"); ellipse(g, 24.600, -27.500, 1.600, 1.800, "#fff"); for (const [u, a0] of [[14, -2.100], [18, -1.700], [22, -1.300]]) trait(g, [[u, -38], [u + Math.cos(a0) * 8, -38 + Math.sin(a0) * 8]], "#282c46", 3);
  });
  // citrouilles et herbe au pied
  citrouille(g, 124, 263, 24); citrouille(g, 306, 258, 29); citrouille(g, 268, 273, 14);
  gerbe(g, 200, 283, -PI / 2, 13, 25, 2.500, 21);
}

// ------------------------------------------------------------------ Carnet de voyage
const PETROLE = ["#8cd0d8", "#2f8496", "#1a5868", "#0a2e3a"], LAC = ["#8a4e1e", "#c98444", "#ffd8a0"];
// Timbre dentelé : bord perforé et vignette peinte par l'appelant.
function timbre(g, x, y, l, h, rot, fond, dessin) {
  place(g, x, y, rot, () => { const p = new Path2D(rr(-l / 2, -h / 2, l, h, 1)); posee(g, p, "#fff8ea", 4, 2); const n = Math.round(l / 5.500), m = Math.round(h / 5.500); for (let k = 0; k <= n; k++) for (const s of [-1, 1]) ellipse(g, -l / 2 + k * l / n, s * h / 2, 1.700, 1.700, "rgba(20,60,72,.85)"); for (let k = 1; k < m; k++) for (const s of [-1, 1]) ellipse(g, s * l / 2, -h / 2 + k * h / m, 1.700, 1.700, "rgba(20,60,72,.85)");
    const v = `M${-l / 2 + 5} ${-h / 2 + 5} H${l / 2 - 5} V${h / 2 - 5} H${-l / 2 + 5} Z`; dansForme(g, v, () => { g.fillStyle = fond; g.fillRect(-l, -h, l * 2, h * 2); dessin(); }); courbe(g, v, "rgba(60,30,10,.4)", 1); });
}
// Photo à bord blanc.
function photoB(g, x, y, l, h, rot, dessin) { place(g, x, y, rot, () => { const d = rr(-l / 2, -h / 2, l, h, 2); posee(g, d, "#fffaf0", 6, 3); vol(g, d, "#fffaf0", { flou: 5, creux: "rgba(120,90,50,.35)", contour: "rgba(80,56,30,.7)" }); const v = `M${-l / 2 + 6} ${-h / 2 + 6} H${l / 2 - 6} V${h / 2 - 6} H${-l / 2 + 6} Z`; dansForme(g, v, dessin); courbe(g, v, "rgba(60,40,20,.5)", 1); }); }
function carnet(g) {
  g.save(); g.translate(205, 159.500); g.rotate(-.07);
  // photos, carte postale et billet qui dépassent
  photoB(g, -92, -96, 96, 76, -.16, () => { g.fillStyle = lineaire(g, 0, -36, 0, 20, ["#5fb0e4", "#d4f0fa"]); g.fillRect(-60, -50, 120, 100); remplir(g, "M-60 20 L-30 -18 L-14 2 L8 -26 L44 20 V50 H-60 Z", "#5f7fa8"); remplir(g, "M-30 -18 L-22 -8 L-30 -10 L-38 -8 Z M8 -26 L18 -13 L8 -16 L-1 -14 Z", "#ffffff"); remplir(g, "M-60 12 Q-20 0 10 12 T60 10 V50 H-60 Z", "#5fa84a"); ellipse(g, 30, -22, 7, 7, "#ffe07a"); });
  photoB(g, 20, -104, 98, 78, .09, () => { g.fillStyle = lineaire(g, 0, -38, 0, 10, ["#f4806a", "#fbc06a", "#fff0b0"]); g.fillRect(-60, -50, 120, 100); ellipse(g, 6, -6, 14, 14, "#fff6d0"); g.fillStyle = "#2f8aa8"; g.fillRect(-60, -2, 120, 60); trait(g, [[-14, 4], [26, 4]], "#ffe9a6", 2); courbe(g, "M-34 40 C-34 14 -30 0 -24 -12", "#5a3416", 5); for (const a of [-2.900, -2.300, -1.300, -.5, .1]) place(g, -24, -12, a, () => remplir(g, "M0 0 Q10 -8 22 -1 Q11 -1 0 0 Z M0 0 Q10 -3 22 -1 Q12 4 0 0 Z", "#2c7a44")); });
  { place(g, 112, -88, .28, () => { const d = "M-34 -34 H34 V-4 A6 6 0 0 0 34 8 V44 H-34 V8 A6 6 0 0 0 -34 -4 Z"; posee(g, d, "#f6b8a8", 5, 3); vol(g, d, lineaire(g, -34, 0, 34, 0, ["#ffd8c4", "#f4a894", "#d47e6e"]), { flou: 5, contour: "rgba(110,40,30,.7)" }); trait(g, [[-26, 2], [27, 2]], "rgba(130,40,40,.7)", 1.600); courbe(g, "M-24 2 H26", "#fff0e0", 1.200, [3, 3]); place(g, 0, -17, 0, () => remplir(g, "M-20 2 L16 -6 Q22 -7 22 -4 Q22 -1 17 0 L6 3 L-4 13 L-8 13 L-3 5 L-14 7 L-19 11 L-22 11 Z M-2 -2 L-12 -12 L-7 -12 L8 -4 Z", "#8a2c34")); }); }
  // plat arrière et pages gondolées
  const arriere = rr(-160, -86, 312, 204, 14); posee(g, arriere, PETROLE[2], 10, 5); vol(g, arriere, lineaire(g, -160, 0, 152, 0, ["#1a5868", "#0e3c4a"]), { flou: 7, contour: "rgba(4,24,32,.85)" });
  const pages = "M-140 -78 H146 C151 -40 141 0 149 40 C153 70 145 96 147 108 H-140 Z"; vol(g, pages, "#f6e8c4", { clair: null, flou: 4 }); dansForme(g, pages, () => { for (let k = 0; k < 9; k++) courbe(g, `M-140 ${108 - k * 1.900} H${146 - k * 1.800} C${144 - k * 1.800} 96 ${152 - k * 1.800} 70 ${148 - k * 1.800} 40 C${140 - k * 1.800} 0 ${150 - k * 1.800} -40 ${145 - k * 1.800} -78`, k % 3 ? "rgba(140,96,44,.45)" : "#fffaf0", 1.100); });
  // plat avant en cuir souple
  const plat = "M-150 -92 H126 Q138 -92 138 -80 C141 -30 133 30 137 86 Q137 98 126 98 H-150 Q-164 98 -164 84 V-78 Q-164 -92 -150 -92 Z"; posee(g, plat, PETROLE[1], 9, 4, "rgba(6,20,26,.7)"); vol(g, plat, radial(g, -60, -56, 8, -10, 0, 200, ["#5cb0bc", PETROLE[1], PETROLE[2]]), { flou: 15, creux: "rgba(2,26,36,.7)", clair: "rgba(210,246,250,.6)", contour: "rgba(4,24,32,.85)" });
  dansForme(g, plat, () => {
    place(g, -200, -150, 0, () => motif(g, grainCuir(), { alpha: .8 })); g.fillStyle = lineaire(g, -164, 0, -124, 0, ["rgba(0,16,24,.5)", "rgba(180,236,240,.24)", "rgba(0,20,30,.36)", "rgba(0,20,30,0)"]); g.fillRect(-170, -100, 50, 210);
    // carte dorée au fer : côtes, trajet en pointillés
    for (const [d, e, t] of [["M-108 -58 C-92 -80 -72 -74 -76 -54 C-80 -36 -106 -34 -98 -14 C-94 -4 -80 -6 -70 -12", 2.8, [6, 5]], ["M-66 -20 L-54 -6 M-54 -20 L-66 -6", 4, null]]) { g.save(); g.translate(.6, 1.6); courbe(g, d, "rgba(0,24,34,.6)", e + 1, t); g.restore(); courbe(g, d, "#f0c25c", e, t); }
    place(g, -108, -62, 0, () => { const d = "M0 8 C-9 -2 -8 -13 0 -13 C8 -13 9 -2 0 8 Z"; posee(g, d, "#d8443a", 3, 2); vol(g, d, radial(g, -3, -8, 1, 0, -4, 13, ["#ff9a84", "#e23a34", "#8a141e"]), { flou: 3 }); ellipse(g, 0, -5, 2.800, 2.800, "#fff3da"); });
    courbe(g, rr(-122, -84, 250, 174, 8), "rgba(0,24,34,.5)", 4.400); courbe(g, rr(-122, -84, 250, 174, 8), "#dca840", 2.200); couture(g, "M-154 -82 V88 M-128 -82 V88", "rgba(255,226,170,.9)", 1.700, [5, 4]);
  });
  // coins en laiton
  for (const [x, y, sx, sy] of [[138, -92, -1, 1], [138, 98, -1, -1]]) place(g, x, y, 0, () => { const c = "M-1 -1 H32 Q30 28 -1 32 Z"; posee(g, c, "#a86c14", 4, 2); vol(g, c, lineaire(g, 0, 0, 28, 28, ["#fff2bc", "#e0a638", "#8a520e"]), { flou: 5 }); bouleOr(g, 11, 11, 3); }, sx, sy);
  // timbres et cachets
  timbre(g, -88, 57, 58, 58, -.08, lineaire(g, 0, -30, 0, 30, ["#ffd27a", "#f4806a"]), () => { ellipse(g, 8, -10, 11, 11, "#fff6d0"); remplir(g, "M-30 18 Q0 8 30 18 V40 H-30 Z", "#2a7f9c"); remplir(g, "M-3 -22 L-3 10 L-20 10 Z", "#ffffff"); remplir(g, "M1 -26 L1 10 L18 10 Z", "#d8443a"); remplir(g, "M-20 13 H18 L10 22 H-12 Z", "#6a3a1a"); });
  timbre(g, -16, -48, 72, 54, .07, lineaire(g, 0, -24, 0, 24, ["#8ad0ea", "#e8f6e4"]), () => { ellipse(g, -6, -6, 13, 14.500, "#e2566a"); remplir(g, "M-10 -20 Q-14 -6 -8 8 H-4 Q0 -6 -2 -20 Z", "#fff3da"); trait(g, [[-14, 5], [-9, 13]], "#6a3a1a", 1.400); trait(g, [[2, 5], [-3, 13]], "#6a3a1a", 1.400); vol(g, rr(-10.500, 12, 9, 7, 1), "#a86a34", { flou: 2 }); for (const [x, y] of [[18, -8], [22, 8], [-26, 10]]) { ellipse(g, x, y, 8, 4, "#fff"); ellipse(g, x + 3, y - 3, 5, 4, "#fff"); } });
  timbre(g, 74, -40, 54, 66, -.08, "#7cc06a", () => { for (const [x, y] of [[-10, 14], [10, 14]]) { trait(g, [[x, y - 6], [x, y + 9]], "#c88a2a", 5); } ellipse(g, 0, 2, 17, 13, "#f0c04a"); courbe(g, "M12 -2 C15 -14 14 -20 13 -24", "#f0c04a", 9); ellipse(g, 15, -24, 8, 5, "#f0c04a", .3); for (const [x, y] of [[-8, 0], [0, 5], [6, -3], [-2, -6], [12, -12]]) ellipse(g, x, y, 2.800, 2.500, "#a8621c"); ellipse(g, 15, -26, 1.300, 1.300, "#2a1408"); });
  g.save(); g.globalAlpha = .75; for (const [x, y, r] of [[-60, 72, 19], [30, -68, 19]]) { cercle(g, x, y, r, "#fff0d0", 2.200); cercle(g, x, y, r * .66, "#fff0d0", 1.500); for (let k = -1; k <= 1; k++) courbe(g, `M${x - r * .5} ${y + k * 5} q${r * .25} -4 ${r * .5} 0 t${r * .5} 0`, "#fff0d0", 1.500); } g.restore();
  // lien de cuir enroulé et noué
  for (const d of ["M-166 12 C-90 20 40 2 140 14", "M-166 23 C-90 30 40 14 140 26"]) { g.save(); g.translate(1, 3); courbe(g, d, "rgba(0,14,20,.55)", 10); g.restore(); boudin(g, d, 8, LAC); }
  for (const d of ["M-22 18 C-52 -8 -66 22 -24 20", "M-22 18 C6 -14 24 14 -20 20", "M-22 20 C-34 40 -28 54 -40 70", "M-20 20 C-8 40 -14 56 -4 72"]) { g.save(); g.translate(1, 3); courbe(g, d, "rgba(0,14,20,.5)", 9); g.restore(); boudin(g, d, 7, LAC); }
  vol(g, ovale(-21, 18, 9, 8), radial(g, -24, 15, 1, -21, 18, 10, ["#ffd8a0", "#c98444", "#7a4014"]), { flou: 4 }); for (const [x, y] of [[-41, 73], [-3, 75]]) boule(g, x, y, 6.500, ["#ffb0a0", "#d8443a", "#7a1018"]);
  // boussole de laiton
  const bx = 78, by = 50; g.save(); g.shadowColor = "rgba(0,14,20,.75)"; g.shadowBlur = 12; g.shadowOffsetY = 6; ellipse(g, bx, by, 44, 44, "#a86c14"); g.restore();
  courbe(g, ovale(bx, by - 50, 8, 8), "rgba(70,30,0,.85)", 6.500); courbe(g, ovale(bx, by - 50, 8, 8), "#e0a638", 4.500); vol(g, rr(bx - 7, by - 48, 14, 9, 3), orH(g, bx - 7, bx + 7), { flou: 3 });
  vol(g, ovale(bx, by, 44), lineaire(g, bx - 40, by - 40, bx + 40, by + 40, ["#fff2bc", "#e3ab40", "#a86c14", "#f0c463", "#8a520e"]), { flou: 7 }); perlage(g, ovale(bx, by, 38.500), 2.800, 5.500);
  const cad = ovale(bx, by, 33); vol(g, cad, radial(g, bx - 8, by - 10, 3, bx, by, 34, ["#fffdf2", "#f8ecd0", "#dcc08c"]), { flou: 7, clair: null, creux: "rgba(80,40,0,.6)" });
  for (let k = 0; k < 24; k++) { const a = k * PI / 12, q = k % 6 ? 28.500 : 25.500; trait(g, [[bx + Math.cos(a) * q, by + Math.sin(a) * q], [bx + Math.cos(a) * 31, by + Math.sin(a) * 31]], "#6a3c14", k % 6 ? 1 : 2.200); }
  for (let k = 0; k < 8; k++) place(g, bx, by, k * PI / 4, () => { const l = k % 2 ? 13 : 23, c = k % 2 ? ["#f0b84a", "#b8761c"] : ["#3f9cb4", "#1a5868"]; remplir(g, `M0 0 L-4 -5 L0 ${-l} Z`, c[0]); remplir(g, `M0 0 L4 -5 L0 ${-l} Z`, c[1]); });
  place(g, bx, by, .62, () => { g.save(); g.translate(1, 2); remplir(g, "M0 -27 L6 0 L0 27 L-6 0 Z", "rgba(60,20,0,.4)"); g.restore(); remplir(g, "M0 -27 L6 0 H-6 Z", "#e23a34"); remplir(g, "M0 27 L6 0 H-6 Z", "#ffffff"); courbe(g, "M0 -27 L6 0 L0 27 L-6 0 Z", "rgba(60,20,0,.7)", 1); }); bouleOr(g, bx, by, 4);
  remplir(g, `M${bx - 26} ${by - 10} A28 28 0 0 1 ${bx + 6} ${by - 27} Q${bx - 12} ${by - 20} ${bx - 26} ${by - 10} Z`, "rgba(255,255,255,.6)");
  g.restore();
}
const refletsCarnet = g => { reflet(g, 90, 96, 40, 9, .3, -.3); };

// ------------------------------------------------------------------ Lampe à lave
const CUIVRE = [[0, "#5a200c"], [.14, "#c0643a"], [.28, "#ffd2ae"], [.36, "#fff2e4"], [.46, "#e89868"], [.7, "#a84c28"], [.88, "#d88a5c"], [1, "#4c1a0a"]];
function lampelave(g) {
  const cuivre = (a, b) => lineaire(g, a, 0, b, 0, CUIVRE);
  // pied en diabolo, percé d'étoiles qui laissent passer la lumière
  const pied = "M134 206 Q200 222 266 206 C260 226 238 236 238 246 C240 262 286 262 292 280 Q292 290 280 290 H120 Q108 290 108 280 C114 262 160 262 162 246 C162 236 140 226 134 206 Z"; posee(g, pied, "#a84c28", 10, 4); vol(g, pied, lineaire(g, 108, 0, 292, 0, CUIVRE), { flou: 12, creux: "rgba(60,14,0,.6)", contour: "rgba(60,18,4,.8)" });
  dansForme(g, pied, () => { motif(g, brosse(), { alpha: .5 }); g.fillStyle = lineaire(g, 0, 236, 0, 262, ["rgba(60,14,0,0)", "rgba(60,14,0,.45)", "rgba(60,14,0,0)"]); g.fillRect(100, 236, 200, 26); });
  for (const [x, y, k] of [[134, 278, .8], [167, 280, .95], [200, 281, 1], [233, 280, .95], [266, 278, .8]]) place(g, x, y - 5, 0, () => { remplir(g, etoile(8.500), "#4c1408"); remplir(g, etoile(6.800), radial(g, 0, 0, 0, 0, 0, 7, ["#ffffff", "#ffe27a", "#ff8a4a"])); }, k, 1);
  courbe(g, "M162 246 Q200 256 238 246", "rgba(60,14,0,.7)", 9); courbe(g, "M162 245 Q200 255 238 245", "#e89868", 6); courbe(g, "M163 243.500 Q200 253 237 243.500", "#fff0e0", 1.800);
  // verre galbé
  const X = [[214, 63], [196, 67], [170, 67.500], [140, 60], [110, 48], [80, 36.500], [44, 25.500]], prof = []; for (let k = 0; k <= 60; k++) { const y = 216 - k / 60 * 176; let i = X.findIndex(([q]) => q <= y); i = Math.max(1, i < 0 ? X.length - 1 : i); const [a, p] = X[i - 1], [b, q] = X[i], t = (a - y) / (a - b); prof.push([y, mel(p, q, t * t * (3 - 2 * t) * .35 + t * .65)]); }
  const verre = ligne([...prof.map(([y, r]) => [200 - r, y]), ...[...prof].reverse().map(([y, r]) => [200 + r, y])]) + " Z"; posee(g, verre, "#5a2a9c", 9, 3);
  dansForme(g, verre, () => {
    g.fillStyle = lineaire(g, 0, 40, 0, 220, [[0, "#2c2a8c"], [.35, "#5a34b8"], [.7, "#a83cb4"], [1, "#f0567c"]]); g.fillRect(120, 30, 160, 200); g.fillStyle = radial(g, 200, 206, 8, 200, 190, 130, ["rgba(255,190,120,.85)", "rgba(255,110,150,.35)", "rgba(255,110,150,0)"]); g.fillRect(120, 30, 160, 200);
    // cire en fusion : champ de boules qui se soudent entre elles
    const E = 2.500, w = 150, h = 190, c = toile(w * E, h * E), q = c.getContext("2d"), im = q.createImageData(w * E, h * E), B = [[75, 196, 40], [40, 190, 22], [110, 190, 24], [68, 150, 17], [73, 126, 12], [104, 112, 18], [52, 92, 15], [84, 70, 14], [66, 44, 9.500], [88, 28, 8.500], [116, 146, 9], [34, 134, 9]], S = ["#fffbd0", "#ffd84a", "#ff8f2c", "#f0482c", "#b01c3c"].map(rgb);
    for (let j = 0; j < h * E; j++) for (let i = 0; i < w * E; i++) { const x = i / E, y = j / E; let f = 0, gx = 0, gy = 0; for (const [a, b, r] of B) { const dx = x - a, dy = y - b, d = dx * dx + dy * dy + .01, t = r * r / d, z = t * t; f += z; gx += z * dx / d; gy += z * dy / d; } if (f < .93) continue; const n = Math.hypot(gx, gy) || 1, m = Math.min(1, f ** -.5), lx = gx / n * m, ly = gy / n * m, lum = Math.max(0, Math.min(3.999, 1.700 + lx * 1.050 + ly * 1.200 + m ** 6 * .7 - (y / h) * .9)), k = Math.floor(lum), u = lum - k, o = (j * w * E + i) * 4; for (let v = 0; v < 3; v++) im.data[o + v] = mel(S[k][v], S[k + 1][v], u); im.data[o + 3] = Math.min(255, (f - .93) * 1800); }
    q.putImageData(im, 0, 0); g.save(); g.shadowColor = "rgba(255,170,90,.9)"; g.shadowBlur = 14; g.drawImage(c, 125, 32, w, h); g.restore();
    for (const [x, y, rx, ry, a] of [[186, 170, 7, 3.500, -.5], [223, 134, 6, 3.500, -.6], [172, 116, 5, 3, -.6], [204, 94, 5, 3, -.6], [188, 72, 3, 2, -.6], [210, 57, 3, 2, -.6]]) ellipse(g, x, y, rx, ry, "rgba(255,255,245,.85)", a);
    for (const [x, y, r] of [[156, 142, 3], [236, 160, 2.600], [160, 98, 2.200], [218, 82, 2.500], [186, 52, 2]]) { cercle(g, x, y, r, "rgba(255,230,255,.7)", 1.100); }
  });
  const V = new Path2D(verre); ombreInterne(g, V, "rgba(20,4,70,.7)", 14, -4, 0); ombreInterne(g, V, "rgba(255,226,255,.75)", 5, 3, 0); courbe(g, V, "rgba(40,14,80,.8)", 1.500);
  dansForme(g, verre, () => { remplir(g, "M146 198 C140 176 148 146 160 116 L166 118 C156 148 150 176 155 198 Z", "rgba(255,255,255,.5)"); remplir(g, "M164 108 L176 72 L180 73 L169 109 Z", "rgba(255,255,255,.55)"); remplir(g, "M250 196 C256 176 250 154 242 134 L245 133 C254 154 260 176 255 196 Z", "rgba(255,255,255,.35)"); });
  // collerette et chapeau
  const col = "M130 200 Q200 220 270 200 L268 214 Q200 234 132 214 Z"; posee(g, col, "#a84c28", 5, 3); vol(g, col, cuivre(130, 270), { flou: 6, contour: "rgba(60,18,4,.8)" }); for (let k = 0; k < 13; k++) { const u = (k - 6) / 6.600, x = 200 + Math.sin(u * 1.350) * 66, y = 207 + Math.cos(u * 1.350) * 10; ellipse(g, x, y, 3 * Math.cos(u * 1.2) + .4, 2.800, "#6a200c"); ellipse(g, x - .4, y - .6, 2.200 * Math.cos(u * 1.2) + .3, 2, "#ffe0c0"); }
  const chapeau = "M172 52 C173 34 178 20 187 12 Q200 7 213 12 C222 20 227 34 228 52 Q200 62 172 52 Z"; posee(g, chapeau, "#a84c28", 6, 3); vol(g, chapeau, cuivre(170, 230), { flou: 8, contour: "rgba(60,18,4,.8)" }); dansForme(g, chapeau, () => motif(g, brosse(), { alpha: .5 })); courbe(g, "M174 44 Q200 53 226 44", "rgba(60,14,0,.6)", 2); courbe(g, "M174 46 Q200 55 226 46", "rgba(255,240,224,.7)", 1.200);
}
const refletsLampe = g => { refletV(g, 188, 30, 4, 13, .9, .2); reflet(g, 152, 272, 16, 4, .8, -.45); reflet(g, 158, 224, 10, 3, .8, .5); };

// ------------------------------------------------------------------ Montgolfière miniature
const OSIER = ["#ffe0a4", "#d49a50", "#9a6226", "#5a3410"];
function montgolfiere(g) {
  const cx = 200, y0 = 12, y1 = 184, prof = v => 102 * (v < .42 ? Math.sin(Math.acos(1 - v / .42)) : Math.cos((v - .42) / .58 * 1.330) ** .82 * .995 + .005) , Q = (u, v) => [cx + Math.sin(u) * prof(v), mel(y0, y1, v) + Math.cos(u) * (4 + 10 * v) * (prof(v) / 102) - 6 * v];
  // socle en bois tourné et nuages de coton
  const soc = "M112 270 Q200 280 288 270 L296 284 Q296 290 286 290 H114 Q104 290 104 284 Z"; posee(g, soc, "#8a4e24", 9, 4); vol(g, soc, lineaire(g, 104, 0, 296, 0, ["#7a401a", "#e0a468", "#b87440", "#5a2c0e"]), { flou: 6 }); dansForme(g, soc, () => motif(g, veinesBois("#caa070"), { alpha: .3, mode: "multiply" }));
  const plateau = "M116 266 Q116 254 200 254 Q284 254 284 266 Q284 278 200 278 Q116 278 116 266 Z"; vol(g, plateau, lineaire(g, 116, 0, 284, 0, ["#c88a50", "#f4c890", "#d49a60", "#8a5024"]), { flou: 6 }); vol(g, rr(166, 281, 68, 7, 3), orH(g, 166, 234), { flou: 3 });
  const nuage = (x, y, s) => { const N = [[-34, 4, 15], [-16, -6, 19], [8, -10, 21], [30, 0, 17], [4, 6, 18], [-20, 8, 13], [22, 9, 12]]; const p = new Path2D(); for (const [a, b, r] of N) { p.moveTo(x + (a + r) * s, y + b * s); p.arc(x + a * s, y + b * s, r * s, 0, 2 * PI); } g.save(); g.shadowColor = "rgba(40,40,80,.5)"; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = "#e4ecf8"; g.fill(p); g.restore(); courbe(g, p, "rgba(90,110,150,.65)", 2); for (const [a, b, r] of N) ellipse(g, x + a * s, y + b * s, r * s, r * s, radial(g, x + (a - r * .3) * s, y + (b - r * .5) * s, 1, x + a * s, y + b * s, r * s, ["#ffffff", "#fafcff", "#dfe8f6"])); const h = hasard(5); for (let k = 0; k < 26; k++) { const [a, b, r] = N[k % 7], t = h() * 6.280; courbe(g, `M${x + (a + Math.cos(t) * r * .5) * s} ${y + (b + Math.sin(t) * r * .5) * s} q4 -4 7 0`, "rgba(130,150,190,.4)", 1.100); } };
  // nacelle d'osier
  for (const [x, z] of [[176, 1], [224, 1]]) boudin(g, `M${x} 180 L${x - (x < 200 ? -2 : 2)} 220`, 4, ["#8a6234", "#d8b070", "#fff0c4"]);
  const nac = "M166 218 Q200 226 234 218 L229 258 Q200 268 171 258 Z"; posee(g, nac, "#9a6226", 8, 4); dansForme(g, nac, () => { g.fillStyle = OSIER[3]; g.fillRect(160, 210, 80, 60); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const x = 166 + i * 8.600, y = 224 + j * 5.200 + 4 * Math.sin((x - 166) / 68 * PI), d = (i + j) % 2; vol(g, rr(x - 4.600, y - 2.300, 9, 5, 2), d ? OSIER[1] : "#e8b46c", { flou: 2, contour: "rgba(70,36,6,.6)", e: .8 }); } g.fillStyle = lineaire(g, 166, 0, 234, 0, ["rgba(60,24,0,.45)", "rgba(255,240,200,.24)", "rgba(60,24,0,.05)", "rgba(60,24,0,.5)"]); g.fillRect(160, 210, 80, 60); });
  // souris aéronaute
  { const p = "M184 220 C182 200 190 192 200 192 C210 192 218 200 216 220 Z"; for (const s of [-1, 1]) { vol(g, ovale(200 + s * 13, 194, 8.500, 9), "#a8a4b4", { flou: 4 }); ellipse(g, 200 + s * 13, 195, 5, 5.500, "#f4b0b8"); } vol(g, p, radial(g, 194, 200, 2, 200, 208, 20, ["#e8e4ee", "#b8b4c4", "#7c788c"]), { flou: 5 }); for (const s of [-1, 1]) { ellipse(g, 200 + s * 6, 206, 3.200, 3.800, "#1c1420"); ellipse(g, 199 + s * 6, 204.500, 1.200, 1.300, "#fff"); } ellipse(g, 200, 212, 2.800, 2, "#e8607a"); const b = "M185 203 C185 190 192 187 200 187 C208 187 215 190 215 203 Q200 196 185 203 Z"; vol(g, b, "#a85c2c", { flou: 4 }); }
  boudin(g, "M163 218 Q200 229 237 218", 7, ["#8a5224", "#d49a50", "#ffe6b0"]); for (let k = 0; k < 15; k++) { const x = 166 + k * 4.900, y = 218 + 5.500 * Math.sin((x - 163) / 74 * PI); trait(g, [[x - 1.500, y - 3.500], [x + 1.500, y + 3.500]], "rgba(90,46,8,.6)", 1.400); }
  courbe(g, "M172 256 Q200 265 228 256", "#6a3a10", 6); courbe(g, "M172 255 Q200 264 228 255", "#d49a50", 3.800);
  for (const [x, c] of [[172, "#d8443a"], [191, "#f2b83a"], [209, "#2a9d95"], [228, "#d8443a"]]) { trait(g, [[x, 222], [x, 232]], "#6a4a20", 2.600); vol(g, `M${x - 5} 232 H${x + 5} L${x + 7} 246 Q${x} 251 ${x - 7} 246 Z`, c, { flou: 4 }); }
  // enveloppe à fuseaux
  const env = ligne([...Array.from({ length: 61 }, (_, k) => Q(-PI / 2, k / 60)), ...Array.from({ length: 31 }, (_, k) => Q(-PI / 2 + k / 30 * PI, 1)), ...Array.from({ length: 61 }, (_, k) => Q(PI / 2, 1 - k / 60))]) + " Z"; posee(g, env, "#e2483e", 12, 5);
  const C = ["#e2483e", "#fff3da", "#f6b83a", "#2a9d95", "#fff3da", "#e2483e", "#fff3da", "#2a9d95", "#f6b83a", "#fff3da"], n = 10, bande = (a, b, v0, v1, c) => { const p = []; for (let k = 0; k <= 24; k++) p.push(Q(a, mel(v0, v1, k / 24))); for (let k = 0; k <= 4; k++) p.push(Q(mel(a, b, k / 4), v1)); for (let k = 24; k >= 0; k--) p.push(Q(b, mel(v0, v1, k / 24))); remplir(g, ligne(p) + " Z", c); return p; };
  dansForme(g, env, () => {
    for (let k = 0; k < n; k++) { const a = -PI / 2 + k * PI / n, b = a + PI / n; bande(a, b, 0, 1, C[k]); }
    // grande frise au milieu : ruban bleu nuit, étoiles et festons d'or
    for (let k = 0; k < n; k++) bande(-PI / 2 + k * PI / n, -PI / 2 + (k + 1) * PI / n, .36, .56, "#28407e");
    for (const v of [.36, .56]) { const p = Array.from({ length: 41 }, (_, k) => Q(-PI / 2 + k / 40 * PI, v)); trait(g, p, "rgba(60,20,0,.55)", 6); trait(g, p, "#f2c04c", 4.200); trait(g, p.map(([x, y]) => [x, y - 1]), "#fff0b4", 1.300); }
    for (let k = 0; k < n; k++) { const a = -PI / 2 + (k + .5) * PI / n, [x, y] = Q(a, .46), s = Math.max(.2, Math.cos(a)); place(g, x, y, 0, () => { if (k % 2) { remplir(g, etoile(12.500), "rgba(0,6,40,.5)"); remplir(g, etoile(11), "#ffd85a"); remplir(g, etoile(5), "#fff6d0"); } else { ellipse(g, 0, 0, 9.500, 9.500, "#fff3da"); fleurette(g, 0, 0, 9, "#e2483e", "#f6b83a", 6); } }, s, 1); }
    for (let k = 0; k <= n; k++) { const a = -PI / 2 + k * PI / n, p = Array.from({ length: 41 }, (_, i) => Q(a, i / 40)); trait(g, p, "rgba(70,20,10,.5)", 2.200); trait(g, p.map(([x, y]) => [x + 1.700, y]), "rgba(255,255,255,.45)", 1.200); }
    // festons de guirlande
    for (let k = 0; k < n; k++) { const a = -PI / 2 + k * PI / n, b = a + PI / n, p = [], q = []; for (let i = 0; i <= 12; i++) { const t = i / 12, u = mel(a, b, t); p.push(Q(u, .6)); q.push(Q(u, .6 + .085 * Math.sin(t * PI))); } remplir(g, ligne([...p, ...q.reverse()]) + " Z", k % 2 ? "#f08aa4" : "#ffd85a"); trait(g, q, "rgba(80,30,0,.45)", 1.500); }
    motif(g, tissage(2, "rgba(255,255,255,.14)", "rgba(40,10,0,.15)"));
    g.fillStyle = radial(g, 160, 58, 8, 200, 98, 124, [[0, "rgba(255,255,255,.48)"], [.35, "rgba(255,255,255,.08)"], [.6, "rgba(60,10,20,.05)"], [1, "rgba(50,6,30,.66)"]]); g.fillRect(0, 0, W, H);
  });
  vol(g, env, "rgba(0,0,0,0)", { flou: 12, creux: "rgba(60,6,20,.5)", contour: "rgba(70,20,16,.8)" });
  // couronne du bas, jupe à fanions
  const J = Array.from({ length: 21 }, (_, k) => Q(-PI / 2 + k / 20 * PI, 1)); trait(g, J, "rgba(60,20,0,.7)", 9); trait(g, J, "#f2c04c", 6.500); trait(g, J.map(([x, y]) => [x, y - 1.500]), "#fff0b4", 1.800);
  vol(g, ovale(200, 15, 15, 5), "#f2c04c", { flou: 4 });
  // suspentes : cordons torsadés
  for (const s of [-1, 1]) for (const [a, b] of [[30, 34], [13, 15]]) { const d = `M${200 + s * a} ${a > 20 ? 178 : 184} L${200 + s * b} 220`; if (a > 20) { boudin(g, d, 5.500, ["#8a6234", "#dcb474", "#fff4cc"]); courbe(g, d, "rgba(110,64,20,.6)", 1.200, [1.500, 3.500]); } }
  nuage(118, 258, .92); nuage(286, 260, .84);
}
const refletsMontgolfiere = g => { reflet(g, 150, 58, 26, 13, .45, -.7); };

// ------------------------------------------------------------------ Télévision rétro
const MANDARINE = ["#ffc48a", "#f58238", "#cc5212", "#6e2404"], CHROME = [[0, "#4c5668"], [.18, "#b8c4d4"], [.34, "#ffffff"], [.5, "#dce4ee"], [.7, "#8a98ac"], [.86, "#d4dde8"], [1, "#465064"]];
function television(g) {
  // pieds compas et antennes télescopiques
  for (const s of [-1, 1]) { const X = x => 200 + s * x, d = `M${X(88)} 250 H${X(116)} L${X(142)} 285 Q${X(140)} 291 ${X(131)} 290 Z`; posee(g, d, "#8a4e24", 6, 3); vol(g, d, lineaire(g, X(88), 0, X(142), 0, ["#6a3414", "#c88448", "#8a4a20"]), { flou: 5 }); vol(g, `M${X(124)} 278 L${X(136.500)} 277.500 L${X(142)} 285 Q${X(140)} 291 ${X(131)} 290 Z`, "#f2c04c", { flou: 3 }); }
  for (const [x, y, u, v] of [[188, 66, 98, 20], [212, 66, 306, 18]]) { const m = t => [mel(x, u, t), mel(y, v, t)]; for (const [a, b, e] of [[0, .4, 9], [.38, .74, 7], [.72, 1, 5.500]]) { g.save(); g.translate(1, 3); trait(g, [m(a), m(b)], "rgba(30,12,0,.4)", e + 1); g.restore(); trait(g, [m(a), m(b)], "#3c4456", e + 1.600); trait(g, [m(a), m(b)], "#aab6c8", e); g.save(); g.translate(-.6, -e * .18); trait(g, [m(a), m(b)], "#ffffff", e * .34); g.restore(); } boule(g, u, v, 8.500, ["#d8fff6", "#38b8ac", "#107470", "#063e3e"]); ellipse(g, u - 3, v - 3.500, 2.600, 2, "rgba(255,255,255,.9)"); }
  const emb = "M160 84 C160 64 180 56 200 56 C220 56 240 64 240 84 Z"; posee(g, emb, "#2a9d95", 6, 3); vol(g, emb, radial(g, 188, 64, 2, 200, 76, 40, ["#c8fff4", "#38b8ac", "#107470", "#063e3e"]), { flou: 7 });
  // coque moulée
  const coque = "M62 76 C130 70 270 70 338 76 C362 78 372 90 374 112 C378 150 378 188 374 226 C372 248 362 258 338 260 C270 266 130 266 62 260 C38 258 28 248 26 226 C22 188 22 150 26 112 C28 90 38 78 62 76 Z"; posee(g, coque, MANDARINE[1], 12, 6); vol(g, coque, lineaire(g, 0, 72, 0, 264, ["#ffb070", "#f58238", "#e46a20", "#a83c08"]), { flou: 16, creux: "rgba(110,30,0,.65)", clair: "rgba(255,240,214,.85)", contour: "rgba(90,26,4,.8)" });
  courbe(g, "M60 86 C130 80 270 80 340 86", "rgba(255,244,224,.75)", 4);
  // façade crème
  const fac = "M66 92 C132 87 268 87 334 92 C350 93 357 101 358 116 C361 150 361 188 358 222 C357 237 350 244 334 245 C268 250 132 250 66 245 C50 244 43 237 42 222 C39 188 39 150 42 116 C43 101 50 93 66 92 Z"; vol(g, fac, lineaire(g, 0, 88, 0, 248, ["#fffaf0", "#f8ead0", "#e0c8a0"]), { flou: 9, creux: "rgba(120,70,20,.5)", clair: "rgba(120,60,10,.5)", contour: "rgba(110,44,8,.75)" });
  // écran bombé et sa mire inventée : soleil souriant, bandes et quadrillage
  const cad = "M74 102 C120 97 206 97 246 102 C258 104 262 110 263 122 C266 152 266 184 263 214 C262 228 258 234 246 236 C206 241 120 241 74 236 C62 234 57 228 56 214 C53 184 53 152 56 122 C57 110 62 104 74 102 Z"; vol(g, cad, lineaire(g, 0, 98, 0, 240, ["#3a2c34", "#5c4850", "#8a7274"]), { flou: 6, contour: "rgba(30,14,20,.85)" });
  const ecr = "M82 111 C122 107 200 107 238 111 C249 112 253 117 254 127 C257 154 257 182 254 209 C253 220 249 225 238 226 C200 230 122 230 82 226 C71 225 66 220 65 209 C62 182 62 154 65 127 C66 117 71 112 82 111 Z";
  dansForme(g, ecr, () => {
    g.fillStyle = "#28465c"; g.fillRect(50, 100, 220, 140);
    const B = ["#fff6e0", "#ffd23c", "#38c4c8", "#58c45a", "#f078b0", "#ee4a3c", "#4a62d0"], P = (x, y) => [159.5 + (x - 159.5) * (1 + .00001 * (y - 168) ** 2), y + (y - 168) * .00002 * (x - 159.5) ** 2 * -1];
    const pav = (x, y, l, h, c) => { const p = []; for (let k = 0; k <= 6; k++) p.push(P(x + l * k / 6, y)); for (let k = 6; k >= 0; k--) p.push(P(x + l * k / 6, y + h)); remplir(g, ligne(p) + " Z", c); };
    B.forEach((c, k) => pav(58 + k * 29, 100, 29.4, 92, c)); B.slice().reverse().forEach((c, k) => pav(58 + k * 29, 191, 29.4, 14, k % 2 ? "#1e2c44" : c)); for (let k = 0; k < 10; k++) pav(58 + k * 20.400, 204, 20.800, 36, `hsl(210,18%,${8 + k * 9.500}%)`);
    ellipse(g, 159.500, 168, 53, 53, "#1c2a44"); ellipse(g, 159.500, 168, 49, 49, "#fff8e6"); g.save(); g.clip(ovale(159.5, 168, 48)); for (let k = 0; k < 16; k++) { const a = k * PI / 8; place(g, 159.5, 168, a, () => remplir(g, "M0 -6 L60 -12 V12 L0 6 Z", k % 2 ? "#ff9a3c" : "#38b8c0")); } g.restore();
    ellipse(g, 159.500, 168, 31, 31, "#e06a14"); ellipse(g, 159.500, 168, 29, 29, radial(g, 150, 156, 2, 159, 168, 32, ["#fff6b8", "#ffd84a", "#f8ae24"])); for (const s of [-1, 1]) { ellipse(g, 159.500 + s * 10, 163, 3.600, 5, "#4a2208"); ellipse(g, 158.500 + s * 10, 161, 1.300, 1.600, "#fff"); joue(g, 159.500 + s * 17, 173, 6, 5, "250,90,60"); } courbe(g, "M148 173 Q159.500 186 171 173", "#4a2208", 3.200);
    for (let y = 104; y < 236; y += 3) { g.fillStyle = "rgba(10,20,40,.09)"; g.fillRect(50, y, 220, 1.300); }
    g.fillStyle = radial(g, 130, 140, 20, 160, 168, 128, [[0, "rgba(255,255,255,.12)"], [.5, "rgba(255,255,255,0)"], [1, "rgba(6,10,40,.7)"]]); g.fillRect(50, 100, 220, 140);
    remplir(g, "M72 122 C96 112 142 112 172 114 C132 124 92 146 76 184 C70 162 69 138 72 122 Z", "rgba(255,255,255,.27)");
  });
  courbe(g, ecr, "rgba(16,8,16,.85)", 2.400);
  // boutons tournants à crans
  for (const [y, r, a] of [[121, 20, -.7], [167, 17, .9]]) { const x = 311; for (let k = 0; k < 12; k++) { const t = k * PI / 6; ellipse(g, x + Math.cos(t) * (r + 6.500), y + Math.sin(t) * (r + 5.500), 1.700, 1.700, k ? "#a8743c" : "#d8443a"); } posee(g, ovale(x, y, r), "#3c4456", 7, 4); vol(g, ovale(x, y, r), lineaire(g, x - r, y - r, x + r, y + r, CHROME), { flou: 4, contour: "rgba(30,36,50,.8)" }); vol(g, ovale(x, y, r * .74), radial(g, x - r * .25, y - r * .3, 1, x, y, r * .8, ["#a8fff0", "#38b8ac", "#107470", "#08504e"]), { flou: 5 }); place(g, x, y, a, () => { vol(g, rr(-3, -r * .74, 6, r * 1.480, 3), lineaire(g, -3, 0, 3, 0, ["#ffffff", "#c8d2de", "#7c889c"]), { flou: 2, contour: "rgba(20,40,50,.7)" }); }); }
  // grille du haut-parleur et touches
  const hp = rr(284, 194, 55, 28, 7); vol(g, hp, "#5c3a28", { flou: 5, clair: null, creux: "rgba(20,6,0,.8)" }); dansForme(g, hp, () => { for (let k = 0; k < 6; k++) { trait(g, [[290 + k * 9, 194], [290 + k * 9, 222]], "#2c1408", 6.500); trait(g, [[289.500 + k * 9, 194], [289.500 + k * 9, 222]], "#f2c04c", 4); trait(g, [[288.500 + k * 9, 194], [288.500 + k * 9, 222]], "#fff0b4", 1.300); } }); courbe(g, hp, "#a86c14", 2.400);
  for (const [k, c] of [[0, ["#ff9a84", "#e23a34", "#8a141e"]], [1, ["#fff0a0", "#f8ba30", "#a8640c"]], [2, ["#a8fff0", "#38b8ac", "#0c5c58"]]]) vol(g, rr(284 + k * 20, 228, 15, 9, 4), lineaire(g, 0, 228, 0, 237, c), { flou: 3 });
}
const refletsTele = g => { reflet(g, 92, 81, 56, 5, .8, -.03); refletV(g, 34, 150, 4, 46, .5); reflet(g, 186, 64, 12, 4, .8, -.4); };

// ------------------------------------------------------------------ Machine à coudre
const SAPIN = ["#a8ecc4", "#2f9a68", "#14684a", "#063826"];
function roseP(g, x, y, r, t) { ellipse(g, x + .6, y + 1.500, r, r * .96, "rgba(0,30,16,.45)"); for (let k = 0; k < 6; k++) { const a = k * PI / 3 + .3; ellipse(g, x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56, r * .5, r * .44, t[2], a); ellipse(g, x + Math.cos(a) * r * .54 - .4, y + Math.sin(a) * r * .54 - .5, r * .42, r * .36, t[1], a); } ellipse(g, x, y, r * .52, r * .5, t[0]); courbe(g, `M${x - r * .26} ${y + r * .06} a${r * .27} ${r * .25} 0 1 1 ${r * .4} ${r * .16} a${r * .16} ${r * .14} 0 1 1 ${-r * .2} ${-r * .18}`, t[2], r * .13); }
const ROSES = [["#ffe0e4", "#f48aa0", "#b83a5c"], ["#fff6d8", "#fbd27a", "#c88a2c"], ["#ffe8d8", "#f6a07a", "#b8502c"]];
function machineCoudre(g) {
  // socle de bois marqueté
  const bois = "M34 236 H366 Q372 236 373 242 L380 280 Q381 290 370 290 H30 Q19 290 20 280 L27 242 Q28 236 34 236 Z"; posee(g, bois, "#8a4e24", 10, 5); vol(g, bois, lineaire(g, 0, 236, 0, 290, ["#e8a868", "#b46c34", "#6a3210"]), { flou: 9 });
  dansForme(g, bois, () => { motif(g, veinesBois("#caa070"), { alpha: .4, mode: "multiply" }); g.fillStyle = lineaire(g, 0, 270, 0, 290, ["rgba(60,20,0,0)", "rgba(60,20,0,.5)"]); g.fillRect(0, 270, W, 30); });
  courbe(g, rr(150, 249, 212, 29, 6), "rgba(60,24,0,.7)", 5); courbe(g, rr(150, 249, 212, 29, 6), "#f0c060", 2.600); for (let k = 0; k < 9; k++) { const x = 164 + k * 23; remplir(g, `M${x} 255 L${x + 9} 263.500 L${x} 272 L${x - 9} 263.500 Z`, k % 2 ? "#fff0cc" : "#5a2a10"); remplir(g, `M${x} 259 L${x + 4.500} 263.500 L${x} 268 L${x - 4.500} 263.500 Z`, k % 2 ? "#c8443a" : "#f0c060"); }
  // plateau
  const plateau = "M44 212 H352 Q364 212 364 226 V238 H34 V226 Q34 212 44 212 Z"; posee(g, plateau, SAPIN[2], 6, 3); vol(g, plateau, lineaire(g, 0, 212, 0, 238, SAPIN.slice(0, 3)), { flou: 7, contour: "rgba(2,40,24,.85)" }); filOr(g, "M150 230 H358", 2.400);
  // volant à main
  g.save(); g.shadowColor = "rgba(0,20,10,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 4; ellipse(g, 344, 112, 38, 43, SAPIN[2]); g.restore();
  vol(g, ovale(344, 112, 38, 43), lineaire(g, 306, 70, 382, 156, ["#fff6d0", "#e0a638", "#8a520e", "#e8b84c", "#6c3d08"]), { flou: 6 }); vol(g, ovale(344, 112, 29, 34), radial(g, 336, 98, 3, 344, 112, 36, SAPIN), { flou: 8, contour: "rgba(2,40,24,.85)" }); for (let k = 0; k < 10; k++) { const a = k * PI / 5; ellipse(g, 344 + Math.cos(a) * 21, 112 + Math.sin(a) * 25, 4.500, 5, "#042a1c"); ellipse(g, 344 + Math.cos(a) * 21 + .8, 113 + Math.sin(a) * 25, 3.200, 3.600, "#f2c04c"); } bouleOr(g, 348, 112, 12);
  // bobine de fil
  vol(g, rr(231, 26, 6, 56, 2), orH(g, 231, 237), { flou: 2 }); vol(g, rr(212, 72, 44, 9, 4), "#d8a060", { flou: 4 }); vol(g, rr(214, 32, 40, 9, 4), "#e8b878", { flou: 4 }); const bob = "M218 41 H250 Q254 57 250 72 H218 Q214 57 218 41 Z"; vol(g, bob, lineaire(g, 216, 0, 252, 0, ["#b8283c", "#ff8a8a", "#e23a4c", "#7c0c24"]), { flou: 4 }); dansForme(g, bob, () => { for (let y = 42; y < 74; y += 3) { trait(g, [[212, y + 1.500], [256, y - 1]], "rgba(90,0,20,.5)", 1.200); trait(g, [[212, y + 2.700], [256, y + .2]], "rgba(255,210,210,.4)", .9); } }); bouleOr(g, 234, 24, 5.500);
  // corps émaillé : colonne, bras et tête
  const corps = "M62 100 C62 84 76 76 94 76 C150 80 220 82 272 78 C310 74 332 88 334 118 C336 150 334 184 340 214 H244 C250 200 252 188 250 172 C248 150 236 140 214 138 C180 136 150 138 126 142 V170 Q126 178 118 178 H72 Q64 178 64 170 Z"; posee(g, corps, SAPIN[1], 11, 5, "rgba(0,24,10,.65)"); vol(g, corps, lineaire(g, 0, 76, 0, 214, [[0, "#6ccf9c"], [.2, "#2f9a68"], [.5, "#1c7a54"], [1, "#0e5038"]]), { flou: 15, creux: "rgba(0,30,16,.7)", clair: "rgba(224,255,238,.8)", contour: "rgba(2,40,24,.85)" });
  dansForme(g, corps, () => { g.fillStyle = lineaire(g, 244, 0, 340, 0, [[0, "rgba(0,30,16,0)"], [.14, "rgba(0,30,16,.3)"], [.38, "rgba(190,255,220,.3)"], [.55, "rgba(0,30,16,0)"], [1, "rgba(0,30,16,.45)"]]); for (let y = 100; y < 216; y += 2) { g.globalAlpha = Math.min(1, (y - 98) / 70); g.fillRect(236, y, 116, 2); } });
  courbe(g, "M96 85 C150 89 220 91 272 87 C304 84 322 94 324 120 C326 150 325 178 329 205 H259 C262 190 262 178 259 166 C254 142 238 131 214 129 C180 127 146 129 122 132", "rgba(2,40,24,.6)", 3.600); courbe(g, "M96 85 C150 89 220 91 272 87 C304 84 322 94 324 120 C326 150 325 178 329 205 H259 C262 190 262 178 259 166 C254 142 238 131 214 129 C180 127 146 129 122 132", "#f2c95c", 1.900);
  // décor peint : guirlande de roses et volutes dorées
  for (const d of ["M134 108 C146 96 156 118 168 108 C180 98 190 120 204 110 C216 100 226 118 244 108", "M294 148 C284 160 304 168 294 182 C288 190 296 198 300 200"]) { courbe(g, d, "rgba(2,40,24,.6)", 4); courbe(g, d, "#f2c95c", 2.200); }
  for (const [x, y, a] of [[142, 102, -1], [152, 113, .9], [162, 113, 2.200], [178, 101, -1.200], [192, 116, 1], [214, 103, -.8], [232, 113, 1], [240, 104, -.6], [287, 158, 2.600], [303, 166, .3], [286, 184, 2.800], [303, 190, .2]]) { feuilleT(g, x, y, 13, a, "#b8e08a"); }
  for (const [x, y, r, k] of [[156, 106, 9.500, 1], [184, 109, 12.500, 0], [221, 109, 9.500, 2], [297, 150, 11, 0], [296, 176, 9, 1]]) roseP(g, x, y, r, ROSES[k]);
  // médaillon doré sur la colonne
  // plaque avant, tension du fil, aiguille et pied-de-biche
  const pl = rr(72, 92, 40, 78, 9); vol(g, pl, lineaire(g, 72, 92, 112, 170, ["#ffffff", "#c4cedc", "#eef2f8", "#8c9ab0"]), { flou: 5, contour: "rgba(40,50,60,.8)" }); dansForme(g, pl, () => { motif(g, brosse(), { alpha: .7 }); }); for (const [x, y] of [[80, 100], [104, 100], [80, 162], [104, 162]]) boule(g, x, y, 2.800, ["#fff", "#aab6c8", "#4c5668"]);
  vol(g, ovale(92, 128, 13), orH(g, 79, 105), { flou: 4 }); vol(g, ovale(92, 128, 8), lineaire(g, 84, 120, 100, 136, ["#fff", "#aab6c8", "#5c6880"]), { flou: 3 }); bouleOr(g, 92, 128, 3.500);
  vol(g, rr(84, 176, 9, 20, 2), lineaire(g, 84, 0, 93, 0, CHROME), { flou: 2 }); vol(g, rr(97, 174, 10, 28, 2), lineaire(g, 97, 0, 107, 0, CHROME), { flou: 2 }); vol(g, rr(80, 190, 17, 9, 3), "#aab6c8", { flou: 3 }); trait(g, [[88, 196], [88, 214]], "#3c4456", 5); trait(g, [[87.500, 196], [87.500, 213]], "#f0f4fa", 2.800);
  // étoffe fleurie sous l'aiguille
  const et = "M42 208 C70 200 124 212 158 206 L170 222 C162 232 150 236 146 246 C142 262 146 272 138 282 C124 290 108 276 92 283 C76 290 60 278 44 284 C32 286 26 274 30 258 C34 240 34 222 42 208 Z"; posee(g, et, "#fff3da", 9, 4);
  dansForme(g, et, () => { place(g, 96, 246, .06, () => { g.fillStyle = "#ffe9ee"; g.fillRect(-90, -60, 180, 120); let j = 0; for (let y = -50; y < 60; y += 19, j++) for (let x = -84 + (j % 2) * 12; x < 90; x += 24) { feuilleT(g, x + 2, y + 2, 11, .6, "#5fae7a"); feuilleT(g, x - 2, y + 2, 11, 2.500, "#5fae7a"); fleurette(g, x, y, 8, ["#e8506e", "#3f8ac8", "#f0922c"][(j + Math.round(x / 24) + 9) % 3], "#fff3a0"); } }); motif(g, tissage(2, "rgba(255,255,255,.14)", "rgba(60,20,20,.14)"));
    for (const [d, e] of [["M66 206 C58 232 64 258 58 286", 12], ["M108 212 C102 236 110 260 104 284", 12], ["M146 212 C134 232 134 256 130 284", 9]]) { courbe(g, d, "rgba(120,40,60,.36)", e); g.save(); g.translate(-9, 0); courbe(g, d, "rgba(255,255,255,.55)", e * .7); g.restore(); } g.fillStyle = lineaire(g, 0, 218, 0, 236, ["rgba(120,40,60,0)", "rgba(120,40,60,.28)", "rgba(120,40,60,0)"]); g.fillRect(20, 218, 160, 18); });
  vol(g, et, "rgba(0,0,0,0)", { flou: 8, creux: "rgba(110,30,50,.5)", contour: "rgba(100,36,50,.75)" }); courbe(g, "M37 270 C54 276 72 270 92 274 C108 268 124 280 138 272", "#e23a4c", 2.200, [5, 3.500]); courbe(g, "M88 214 C108 217 134 217 160 213", "#e23a4c", 2.400, [5, 3.500]);
  vol(g, "M88 200 H110 L114 210 Q100 215 82 211 Z", lineaire(g, 82, 0, 114, 0, CHROME), { flou: 3 });
  // fil rouge, de la bobine à l'aiguille
  for (const [c, e] of [["rgba(80,0,16,.65)", 4], ["#f0485c", 2.400]]) { courbe(g, "M218 60 C190 60 160 62 130 72 C112 78 102 96 100 120 M84 132 C76 146 84 160 88 178 L88 208", c, e); }
  bouleOr(g, 130, 74, 5.500);
}
const refletsMachine = g => { reflet(g, 170, 90, 70, 5, .75, .02); refletV(g, 276, 176, 4, 26, .5); reflet(g, 330, 92, 10, 6, .8, -.7); };

// ------------------------------------------------------------------ Maison de poupée
// Petite pièce en relief sans flou (des dizaines de meubles : les ombres floutées coûteraient trop cher sur téléphone).
function relief(g, d, c, { contour = "rgba(56,26,4,.65)", e = 1.1 } = {}) {
  const p = typeof d === "string" ? new Path2D(d) : d; g.fillStyle = c; g.fill(p);
  g.save(); g.clip(p); g.translate(1.1, 1.3); courbe(g, p, "rgba(255,252,236,.6)", 2); g.translate(-2.4, -2.9); courbe(g, p, "rgba(50,18,0,.3)", 2.6); g.restore();
  courbe(g, p, contour, e);
}
const volM = (g, d, c, o = {}) => (o.flou ?? 9) <= 3 ? relief(g, d, c, o) : vol(g, d, c, o);
function maisonpoupee(g) {
  const x0 = 88, x1 = 312, y0 = 98, y1 = 190, y2 = 280, m = 200;
  // une pièce : murs de papier peint, plancher en perspective
  const piece = (a, b, h, s, mur, motifMur, sol, meubles) => { const P = 9, d = `M${a} ${h} H${b} V${s} H${a} Z`; dansForme(g, d, () => {
    g.fillStyle = mur; g.fillRect(a, h, b - a, s - h); g.save(); g.beginPath(); g.rect(a, h, b - a, s - h - P * 1.5); g.clip(); motifMur(a, b, h, s); g.restore();
    remplir(g, `M${a} ${s} L${a + P} ${s - P * 1.700} H${b - P} L${b} ${s} Z`, sol); for (let k = 1; k < 9; k++) trait(g, [[mel(a + P, b - P, k / 9), s - P * 1.700], [mel(a, b, k / 9), s]], "rgba(70,30,6,.4)", 1); trait(g, [[a + P, s - P * 1.700], [b - P, s - P * 1.700]], "#fffaf0", 3.500); trait(g, [[a + P, s - P * 1.700 + 2], [b - P, s - P * 1.700 + 2]], "rgba(70,30,6,.5)", 1);
    remplir(g, `M${a} ${h} L${a + P} ${h + P * .7} V${s - P * 1.700} L${a} ${s} Z`, "rgba(60,20,20,.28)"); remplir(g, `M${b} ${h} L${b - P} ${h + P * .7} V${s - P * 1.700} L${b} ${s} Z`, "rgba(60,20,20,.42)"); g.fillStyle = lineaire(g, 0, h, 0, h + 20, ["rgba(50,16,10,.5)", "rgba(50,16,10,0)"]); g.fillRect(a, h, b - a, 20); meubles(); }); };
  const rayures = c => (a, b, h, s) => { g.fillStyle = c; for (let x = a + 3; x < b; x += 12) g.fillRect(x, h, 6, s - h); };
  const semis = (dessin, pas = 13) => (a, b, h, s) => { let j = 0; for (let y = h + 6; y < s; y += pas * .8, j++) for (let x = a + 4 + (j % 2) * pas / 2; x < b; x += pas) place(g, x, y, 0, dessin); };
  const B = (d, c, o = {}) => { g.save(); g.translate(.8, 2.2); remplir(g, d, "rgba(50,20,0,.4)"); g.restore(); relief(g, d, c, o); }, bois2 = (a, b) => lineaire(g, a, 0, b, 0, ["#d89a5c", "#a8662e", "#6a3612"]);
  // coque arrière
  posee(g, `M${x0 - 8} ${y0 - 6} H${x1 + 8} V286 H${x0 - 8} Z`, "#fff0dc", 11, 5);
  // grenier : chambre sous les toits
  dansForme(g, `M${m} 22 L${x1 - 4} ${y0 - 4} H${x0 + 4} Z`, () => {
    g.fillStyle = "#8a6cc0"; g.fillRect(80, 10, 240, 90); semis(() => remplir(g, etoile(4), "#ffe27a"), 17)(90, 312, 26, 92); remplir(g, `M84 94 L100 82 H300 L316 94 V100 H84 Z`, "#c88a50"); for (let k = 0; k < 16; k++) trait(g, [[104 + k * 13, 82], [96 + k * 14, 96]], "rgba(70,30,6,.4)", 1);
    g.fillStyle = lineaire(g, 0, 20, 0, 62, ["rgba(30,6,50,.6)", "rgba(30,6,50,0)"]); g.fillRect(80, 10, 240, 60);
    // œil-de-bœuf et lune
    volM(g, ovale(200, 49, 13), "#fffaf0", { flou: 3 }); ellipse(g, 200, 49, 9.500, 9.500, "#24407e"); ellipse(g, 202, 48, 5.500, 5.500, "#fff0a0"); ellipse(g, 204.500, 46.500, 4.800, 4.800, "#24407e"); trait(g, [[200, 39], [200, 59]], "#fffaf0", 1.800); trait(g, [[190, 49], [210, 49]], "#fffaf0", 1.800);
    // lit et ourson, coffre à jouets
    B("M212 64 Q216 58 222 62 V92 H212 Z M274 74 H281 V92 H274 Z", bois2(212, 281)); B("M220 74 H276 V88 H220 Z", "#ffffff"); B("M234 72 Q258 69 277 74 V89 H234 Z", "#f08aa4"); dansForme(g, "M234 72 Q258 69 277 74 V89 H234 Z", () => { for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(255,255,255,.6)"; g.fillRect(236 + k * 8, 66, 3, 26); } g.fillRect(230, 79, 50, 2.500); }); B(ovale(227, 72, 8, 5.500), "#fffaf0"); for (const s of [-1, 1]) ellipse(g, 229 + s * 4.500, 62, 3, 3, "#9a5c2c"); ellipse(g, 229, 67, 6.800, 6.300, "#b87840"); ellipse(g, 229, 69, 3, 2.300, "#f0d0a0"); ellipse(g, 226.800, 66, 1, 1.200, "#2a1408"); ellipse(g, 231.200, 66, 1, 1.200, "#2a1408");
    B("M136 74 H176 V92 H136 Z", lineaire(g, 0, 74, 0, 92, ["#5fc0c8", "#2a8a98"])); B("M133 70 Q156 60 179 70 V77 H133 Z", "#38a8b4"); bouleOr(g, 156, 77, 2.600); boule(g, 121, 86, 7, ["#fff0a0", "#f24a3c", "#9a1420"]); courbe(g, "M115 84 Q121 89 127 84", "#fff3da", 2.200); volM(g, rr(182, 82, 10, 10, 1.500), "#f8ba30", { flou: 2 }); volM(g, rr(185, 73, 9, 9, 1.500), "#e8427e", { flou: 2 });
  });
  // étage : salle de bains et chambre-bibliothèque
  piece(x0 + 4, m - 4, y0 + 6, y1 - 4, "#bfe6ee", (a, b, h, s) => { for (let y = h; y < s; y += 9) for (let x = a; x < b; x += 9) { g.fillStyle = ((x - a) / 9 + (y - h) / 9) % 2 ? "#d8f2f6" : "#a4d8e4"; g.fillRect(x, y, 8.400, 8.400); } g.fillStyle = "#2f8ab0"; g.fillRect(a, h + 34, b - a, 4); }, "#e8eef0", () => {
    B("M103 178 Q100 184 106 186 M152 178 Q155 184 149 186", "#f2c04c"); for (const x of [108, 148]) bouleOr(g, x, 183, 3.500); B("M97 152 H159 C160 172 152 181 142 181 H114 C104 181 96 172 97 152 Z", lineaire(g, 97, 0, 159, 0, ["#ffffff", "#ffffff", "#c8d4e0"]), { contour: "rgba(60,80,110,.7)" }); volM(g, rr(93, 148, 70, 7, 3.500), "#ffffff", { flou: 3, contour: "rgba(60,80,110,.7)" }); for (const [x, y, r] of [[106, 146, 6], [116, 143, 7.500], [128, 145, 6.500], [138, 143, 6], [147, 147, 5]]) { ellipse(g, x, y, r, r, "#ffffff"); cercle(g, x, y, r, "rgba(90,150,190,.45)", 1); } ellipse(g, 127, 139, 6, 4, "#ffd23c"); ellipse(g, 131, 134.500, 3.600, 3.600, "#ffd23c"); remplir(g, "M134 134 L139 135.500 L134 137 Z", "#f0822a"); ellipse(g, 132, 133.800, .9, .9, "#2a1408");
    volM(g, ovale(177, 130, 11, 14), "#f2c04c", { flou: 3 }); ellipse(g, 177, 130, 8, 11, lineaire(g, 170, 120, 184, 142, ["#f4fcff", "#a8d4e8", "#e8f8ff"])); B("M167 153 H188 L184 164 H171 Z", "#ffffff", { contour: "rgba(60,80,110,.7)" }); volM(g, rr(174, 163, 7, 20, 2), "#f0f4f8", { flou: 3, contour: "rgba(60,80,110,.6)" }); B(rr(103, 112, 26, 20, 2), "#ffffff"); g.fillStyle = "#ffd9a0"; g.fillRect(106, 115, 20, 14); fleurette(g, 116, 122, 6, "#f0608a");
  });
  piece(m + 4, x1 - 4, y0 + 6, y1 - 4, "#fbe3b0", semis(() => { fleurette(g, 0, 0, 4.200, "#e8788a", "#fff6d0"); ellipse(g, 4, 3.500, 2.200, 1.200, "#6aa860", .6); }, 15), "#c07c42", () => {
    B(rr(208, 116, 42, 62, 2), bois2(208, 250)); g.fillStyle = "#4a2208"; for (const y of [120, 139, 158]) g.fillRect(212, y, 34, 15.500); const C = ["#d8443a", "#2a9d95", "#f2b83a", "#3f74b8", "#8a5cb4", "#5fa04a", "#f08aa4"]; for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) if (j !== 1 || k < 4) volM(g, rr(213 + k * 5.400, 123 + j * 19 + (k * 3 + j) % 4, 4.800, 12.500 - (k * 3 + j) % 4, .8), C[(k * 2 + j * 3) % 7], { flou: 1.500, e: .7 }); volM(g, ovale(240, 149, 4.500), "#3f9ac0", { flou: 2 });
    B("M262 150 C262 132 298 132 298 150 V166 H262 Z", radial(g, 274, 142, 2, 280, 152, 26, ["#7ad0c4", "#2a9d95", "#0e5a58"])); for (const x of [260, 300]) B(rr(x - 7, 152, 14, 24, 6), lineaire(g, x - 7, 0, x + 7, 0, ["#7ad0c4", "#2a9d95", "#0e5a58"])); B(rr(264, 161, 32, 13, 5), "#5cc0b4"); B(rr(270, 149, 20, 14, 5), "#f8ba30"); trait(g, [[262, 177], [262, 182]], "#6a3612", 4); trait(g, [[298, 177], [298, 182]], "#6a3612", 4); B(rr(266, 110, 30, 20, 2), "#f2c04c"); g.fillStyle = "#9ad8ec"; g.fillRect(269, 113, 24, 14); remplir(g, "M269 127 L278 117 L284 123 L288 119 L293 127 Z", "#4a8a54");
  });
  // rez-de-chaussée : cuisine et salon
  piece(x0 + 4, m - 4, y1 + 6, y2 - 2, "#fff0c8", (a, b, h, s) => { rayures("#f8d890")(a, b, h, s); g.fillStyle = "#f4806a"; g.fillRect(a, s - 36, b - a, 26); for (let x = a; x < b; x += 10) { g.fillStyle = "#fff3da"; g.fillRect(x, s - 36, 5, 13); g.fillRect(x + 5, s - 23, 5, 13); } }, "#b06a38", () => {
    B(rr(98, 224, 38, 46, 3), lineaire(g, 98, 0, 136, 0, ["#ff9a84", "#d8443a", "#8a1a20"])); volM(g, rr(103, 240, 28, 22, 3), "#3a1a1c", { flou: 3 }); ellipse(g, 117, 253, 9, 5.500, "#ffb03c"); ellipse(g, 117, 254, 5, 3, "#fff2a0"); trait(g, [[104, 237], [130, 237]], "#f6ecd8", 2.600); for (const x of [105, 113, 121, 129]) bouleOr(g, x, 230, 2.200); B("M106 212 H128 L126 224 H108 Z", "#4a88c0"); trait(g, [[104, 212], [130, 212]], "#a8d4f4", 3); bouleOr(g, 117, 208.500, 2.500);
    volM(g, rr(143, 206, 46, 5, 1.500), "#a8662e", { flou: 2 }); for (const [x, c] of [[150, "#f08aa4"], [161, "#38a8b4"], [172, "#f8ba30"], [183, "#8a5cb4"]]) volM(g, ovale(x, 201, 4.800, 5), c, { flou: 2 });
    B("M142 238 H190 V244 H142 Z", "#f0c890"); trait(g, [[147, 245], [147, 270]], "#6a3612", 5); trait(g, [[185, 245], [185, 270]], "#6a3612", 5); trait(g, [[147, 245], [147, 270]], "#c8844a", 3); trait(g, [[185, 245], [185, 270]], "#c8844a", 3); remplir(g, "M140 240 H192 L188 252 L180 244 L172 252 L164 244 L156 252 L148 244 L144 252 Z", "#5cc0b4"); B("M157 228 H175 L172 238 H160 Z", "#ffffff"); ellipse(g, 166, 227, 9, 5.500, "#c88a3c"); for (const x of [161, 166, 171]) ellipse(g, x, 224, 3, 3, "#d8304a");
  });
  piece(m + 4, x1 - 4, y1 + 6, y2 - 2, "#a8d8a0", (a, b, h, s) => { rayures("#c4e8b8")(a, b, h, s); semis(() => remplir(g, "M0 -3 L2.200 0 L0 3 L-2.200 0 Z", "#5fa060"), 12)(a, b, h, s); }, "#a8602c", () => {
    B("M208 228 H254 V270 H208 Z", lineaire(g, 208, 0, 254, 0, ["#ffffff", "#f4e8dc", "#c8b0a0"])); volM(g, rr(204, 222, 54, 8, 2), "#fffaf0", { flou: 3 }); volM(g, "M217 270 V248 Q231 234 245 248 V270 Z", "#3a1c14", { flou: 4, clair: null }); remplir(g, "M223 269 C218 258 226 254 228 246 C233 252 236 250 237 256 C242 260 240 266 238 269 Z", "#f4702c"); remplir(g, "M227 269 C225 262 230 260 231 255 C236 261 236 265 234 269 Z", "#ffe06a"); for (const x of [212, 220]) { volM(g, rr(x - 2, 211, 5, 11, 1.500), "#fff6dc", { flou: 1.500 }); ellipse(g, x + .5, 208, 1.800, 3.400, "#ffb83c"); } volM(g, ovale(243, 213, 8.500), "#f2c04c", { flou: 3 }); ellipse(g, 243, 213, 6, 6, "#fffaf0"); trait(g, [[243, 213], [243, 209]], "#2a1408", 1.300); trait(g, [[243, 213], [246, 214]], "#2a1408", 1.300);
    B("M264 240 C264 226 300 226 300 240 V258 H264 Z", radial(g, 274, 234, 2, 282, 244, 28, ["#c8a0f0", "#8a5cb4", "#4c2470"])); for (const x of [263, 301]) B(rr(x - 6, 243, 12, 24, 5), lineaire(g, x - 6, 0, x + 6, 0, ["#c8a0f0", "#8a5cb4", "#4c2470"])); B(rr(267, 252, 30, 12, 4), "#a478d0"); fleurette(g, 282, 238, 7, "#ffe27a", "#f08aa4"); ellipse(g, 254, 274, 22, 3.500, "rgba(216,68,58,.9)"); trait(g, [[264, 268], [264, 273]], "#4c2208", 4); trait(g, [[300, 268], [300, 273]], "#4c2208", 4); trait(g, [[282, y1 + 6], [282, 206]], "#8a5c14", 2.500); volM(g, "M273 214 Q274 205 282 205 Q290 205 291 214 Z", "#ffd84a", { flou: 3 }); ellipse(g, 282, 215, 4, 2.500, "#fffbe0");
  });
  // chant des cloisons et des planchers
  const blanc = (x, y, l, h) => volM(g, rr(x, y, l, h, 2.500), l > h ? lineaire(g, 0, y, 0, y + h, ["#fffdf8", "#f6e6d0", "#c8a684"]) : lineaire(g, x, 0, x + l, 0, ["#fffdf8", "#f6e6d0", "#c8a684"]), { flou: 4, contour: "rgba(90,50,24,.75)" });
  blanc(m - 5, y0, 10, 184); blanc(x0 - 4, y1 - 5, x1 - x0 + 8, 11); blanc(x0 - 7, y0 - 6, 12, 190); blanc(x1 - 5, y0 - 6, 12, 190); blanc(x0 - 8, y0 - 6, x1 - x0 + 16, 12);
  const socle = rr(66, 277, 268, 13, 4); posee(g, socle, "#7cb858", 7, 3); volM(g, socle, lineaire(g, 0, 277, 0, 290, ["#c0e888", "#7cb84c", "#3f7a2c"]), { flou: 5, contour: "rgba(30,60,16,.8)" }); for (let k = 0; k < 17; k++) fleurette(g, 76 + k * 15.500, 283 + (k % 2) * 2, 5, ["#ffffff", "#ffd84a", "#f08aa4"][k % 3], k % 3 ? "#fff6d0" : "#f8ba30");
  // battants de la façade, ouverts de chaque côté
  for (const s of [-1, 1]) {
    const X = u => m + s * (116 + u * 74), Yh = u => mel(92, 106, u), Yb = u => mel(282, 288, u), q = (u, v) => [X(u), mel(Yh(u), Yb(u), v)], quad = (a, b, c, d) => ligne([q(a, c), q(b, c), q(b, d), q(a, d)]) + " Z";
    const f = quad(0, 1, 0, 1); posee(g, f, "#f49ab0", 9, 4); volM(g, f, lineaire(g, X(0), 0, X(1), 0, s < 0 ? ["#e07a96", "#ffc0d0"] : ["#d86a88", "#f8a8bc"]), { flou: 8, creux: "rgba(110,20,50,.5)", contour: "rgba(110,30,50,.8)" });
    dansForme(g, f, () => { for (let k = 1; k < 21; k++) { trait(g, [q(0, k / 21), q(1, k / 21)], "rgba(130,30,60,.4)", 1.500); trait(g, [q(0, k / 21 + .008), q(1, k / 21 + .008)], "rgba(255,240,244,.55)", 1); } });
    for (const [c, d] of [[.1, .4], [.56, .84]]) { posee(g, quad(.24, .78, c, d), "#fff", 4, 2); volM(g, quad(.24, .78, c, d), "#fffaf0", { flou: 3 }); remplir(g, quad(.31, .71, c + .025, d - .025), lineaire(g, 0, q(.5, c)[1], 0, q(.5, d)[1], ["#7cc0e4", "#d8f2fa"])); remplir(g, ligne([q(.33, c + .16), q(.33, c + .04), q(.5, c + .04)]) + " Z", "rgba(255,255,255,.65)"); trait(g, [q(.51, c + .02), q(.51, d - .02)], "#fffaf0", 3); trait(g, [q(.31, (c + d) / 2), q(.71, (c + d) / 2)], "#fffaf0", 3);
      for (const [a, b] of [[.05, .22], [.8, .97]]) { volM(g, quad(a, b, c, d), lineaire(g, X(a), 0, X(b), 0, ["#5cc0b4", "#2a9d95"]), { flou: 3, contour: "rgba(4,60,56,.8)" }); for (let k = 1; k < 7; k++) trait(g, [q(a + .025, mel(c, d, k / 7)), q(b - .025, mel(c, d, k / 7))], "rgba(4,60,56,.6)", 1.500); }
      const jd = quad(.2, .82, d - .005, d + .05); volM(g, jd, "#a8662e", { flou: 3 }); for (let k = 0; k < 5; k++) { const [x, y] = q(.25 + k * .13, d - .012); feuilleT(g, x, y + 2, 8, 2.500, "#5fa04a"); feuilleT(g, x, y + 2, 8, .6, "#5fa04a"); fleurette(g, x, y, 6, ["#e23a4c", "#ffd84a", "#ffffff"][k % 3], "#fff3a0"); } }
    courbe(g, quad(.02, .98, .008, .992), "#fffaf0", 3); for (const v of [.12, .5, .88]) { const [x, y] = q(0, v); volM(g, rr(x - 4, y - 7, 8, 14, 2), orH(g, x - 4, x + 4), { flou: 2 }); }
  }
  // cheminée et toit
  volM(g, rr(258, 22, 24, 44, 2), lineaire(g, 258, 0, 282, 0, ["#f4a078", "#c8623c", "#8a3418"]), { flou: 4 }); for (let k = 0; k < 4; k++) trait(g, [[258, 30 + k * 8], [282, 30 + k * 8]], "rgba(255,230,200,.5)", 1.300); volM(g, rr(254, 17, 32, 9, 3), "#fff0d4", { flou: 3 });
  const toit = "M200 8 Q205 8 209 12 L338 94 Q344 100 338 106 L332 111 Q326 112 322 108 L200 32 L78 108 Q74 112 68 111 L62 106 Q56 100 62 94 L191 12 Q195 8 200 8 Z"; posee(g, toit, "#c8443a", 9, 5); volM(g, toit, "#a82a28", { flou: 6 });
  dansForme(g, toit, () => { for (const s of [-1, 1]) for (let j = 2; j >= 0; j--) for (let k = 16; k >= 0; k--) { const t = k / 15.500, x = 200 + s * (t * 136 - 2 + j * 1.500), y = 13 + t * 86 + j * 8; place(g, x, y, s * .565, () => { const d = "M-6 -6 H6 V4 Q6 9 0 9 Q-6 9 -6 4 Z"; remplir(g, d, "rgba(70,6,6,.65)"); g.translate(0, -1.500); remplir(g, d, lineaire(g, 0, -6, 0, 9, (k + j) % 2 ? ["#ff8a70", "#d8443a"] : ["#f4705c", "#c03430"])); trait(g, [[-3.500, 5.500], [3.500, 5.500]], "rgba(255,226,200,.5)", 1.200); }); } });
  courbe(g, "M200 34 L79 109 M200 34 L321 109", "rgba(90,40,20,.75)", 6.500); courbe(g, "M200 34 L79 109 M200 34 L321 109", "#fffaf0", 4.500); volM(g, toit, "rgba(0,0,0,0)", { flou: 6, creux: "rgba(70,0,0,.5)", contour: "rgba(80,14,10,.85)" });
  { const c = "M200 34 C194 25 184 22 184 14 C184 8 194 8 200 14 C206 8 216 8 216 14 C216 22 206 25 200 34 Z"; posee(g, c, "#f2c04c", 4, 2); volM(g, c, orH(g, 184, 216), { flou: 4 }); }
}

// ------------------------------------------------------------------ Assemblage
export const PEINTURES_LOT8 = { tortue, phare, lama, epouvantail, carnet, lampelave, montgolfiere, television, couture: machineCoudre, maisonpoupee };
const FINITIONS = {
  tortue: [{ volume: 9, liseré: .3 }, refletsTortue], phare: [{ volume: 6, grainForce: .02 }, refletsPhare], lama: [{ volume: 8, liseré: .3 }],
  epouvantail: [{ volume: 7, liseré: .3 }], carnet: [{ volume: 7 }, refletsCarnet], lampelave: [{ volume: 6, grainForce: .02 }, refletsLampe], montgolfiere: [{ volume: 6 }, refletsMontgolfiere],
  television: [{ volume: 6, grainForce: .02 }, refletsTele], couture: [{ volume: 6, grainForce: .02 }, refletsMachine], maisonpoupee: [{ volume: 5, grainForce: .03 }]
};
export const DESSINS_LOT8 = Object.fromEntries(Object.entries(PEINTURES_LOT8).map(([id, peindre]) => [id, (g, chemin, fiche, fond) => {
  dansForme(g, chemin, () => peindre(g, fond));
  finition(g, chemin, FINITIONS[id][0]);
  dansForme(g, chemin, () => FINITIONS[id][1]?.(g));
}]));
