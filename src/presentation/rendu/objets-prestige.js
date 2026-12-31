// Dessins des 10 objets du Pack Prestige (0.29.0), même style que rendu/objets-lot5.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-prestige.js. Créations originales, aucune marque.
// Chaque objet a une PEINTURE (tout ce qui est peint, sans découpe) et une finition. La silhouette de la fiche est le
// contour de cette peinture : si on modifie un bord ici, la recalculer avec tools/silhouette-prestige.py.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grain, tissage, grainCuir, veinesBois, fibres, brosse, motif, eclairage, reflet, couture
} from "./peinture.js";
import { hasard } from "../../domain/util.js";

// ------------------------------------------------------------------ Outils communs
function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(typeof chemin === "string" ? new Path2D(chemin) : chemin, "evenodd");
  dessin();
  g.restore();
}
function finition(g, chemin, { volume = 14, lumiere = 1, liseré = .4, grainForce = .05 } = {}) {
  dansForme(g, chemin, () => {
    motif(g, grain(128, 9, 60), { alpha: grainForce, mode: "overlay" });
    eclairage(g, lumiere);
  });
  ombreInterne(g, chemin, "rgba(20,8,0,.5)", volume, 0, 0);
  ombreInterne(g, chemin, `rgba(255,248,230,${liseré})`, 6, 2, 3);
  g.save();
  g.lineWidth = 1.4;
  g.strokeStyle = "rgba(40,22,10,.6)";
  g.stroke(chemin);
  g.restore();
}
const OR = [[0, "#7a470a"], [.16, "#cf9026"], [.36, "#ffe493"], [.45, "#fffadf"], [.56, "#f2c04c"], [.8, "#b87819"], [1, "#6c3d08"]];
const orH = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, OR);
const orV = (g, y0, y1) => lineaire(g, 0, y0, 0, y1, OR);
const orR = (g, x, y, r) => radial(g, x - r * .35, y - r * .4, r * .05, x, y, r * 1.05, ["#fffbe0", "#ffdf86", "#d99b2c", "#8a520e"]);
// Pièce en relief : aplat, creux en bas à droite, arête claire en haut à gauche, contour.
function vol(g, d, couleur, { creux = "rgba(50,18,0,.55)", flou = 9, clair = "rgba(255,252,236,.7)", contour = "rgba(56,26,4,.65)", e = 1.2 } = {}) {
  const p = typeof d === "string" ? new Path2D(d) : d;
  g.fillStyle = couleur;
  g.fill(p);
  if (creux) ombreInterne(g, p, creux, flou, -3, -4);
  if (clair) ombreInterne(g, p, clair, 3, 2, 2.5);
  if (contour) courbe(g, p, contour, e);
}
const cercle = (g, x, y, r, couleur, e) => { g.strokeStyle = couleur; g.lineWidth = e; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); };
const ovale = (x, y, rx, ry = rx) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); return p; };
const rr = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const ligne = pts => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
function boule(g, x, y, r, tons, contour = "rgba(56,26,4,.6)") {
  ellipse(g, x, y, r, r, radial(g, x - r * .35, y - r * .4, r * .05, x, y, r * 1.05, tons));
  if (contour) cercle(g, x, y, r, contour, 1);
}
const NACRE = ["#ffffff", "#fff6ea", "#e6d3cc", "#a98f94"];
const perle = (g, x, y, r) => { boule(g, x, y, r, NACRE, "rgba(80,50,50,.45)"); ellipse(g, x - r * .32, y - r * .38, r * .28, r * .22, "#ffffff"); };
const bouleOr = (g, x, y, r) => { boule(g, x, y, r, ["#fffbe0", "#ffdf86", "#d99b2c", "#7e480a"]); };
// Pierre taillée : monture en or, facettes, table claire et éclat.
const RUBIS = ["#ffb3ae", "#f0384c", "#a50d2a", "#54031a"], SAPHIR = ["#b9dcff", "#3f86ee", "#164bb0", "#07205e"], EMERAUDE = ["#c2ffd8", "#2fc578", "#0c7f4c", "#033f28"], AMETHYSTE = ["#efd0ff", "#ae5fe6", "#6a21a8", "#33085c"];
function gemme(g, x, y, rx, ry, tons, { monture = 3, rot = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot);
  if (monture) { ellipse(g, .6, 1.4, rx + monture + .6, ry + monture + .6, "rgba(50,20,0,.45)"); ellipse(g, 0, 0, rx + monture, ry + monture, orR(g, 0, 0, Math.max(rx, ry) + monture)); ellipse(g, 0, 0, rx + .8, ry + .8, "rgba(60,24,0,.7)"); }
  ellipse(g, 0, 0, rx, ry, radial(g, rx * .25, ry * .45, 0, 0, 0, Math.max(rx, ry), [tons[1], tons[2], tons[3]]));
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + Math.PI / 8, b = a + Math.PI / 4;
    g.fillStyle = k % 2 ? "rgba(255,255,255,.2)" : "rgba(0,0,20,.16)";
    g.beginPath(); g.moveTo(Math.cos(a) * rx * .56, Math.sin(a) * ry * .56); g.lineTo(Math.cos(a) * rx, Math.sin(a) * ry); g.lineTo(Math.cos(b) * rx, Math.sin(b) * ry); g.lineTo(Math.cos(b) * rx * .56, Math.sin(b) * ry * .56); g.fill();
  }
  ellipse(g, 0, 0, rx * .56, ry * .56, lineaire(g, 0, -ry * .5, 0, ry * .5, [tons[0], tons[1], tons[2]]));
  ellipse(g, -rx * .34, -ry * .42, rx * .3, ry * .17, "rgba(255,255,255,.92)", -.5);
  ellipse(g, rx * .4, ry * .5, rx * .16, ry * .1, "rgba(255,255,255,.55)", -.5);
  g.restore();
}
// Volute gravée ou en relief : spirale qui s'ouvre vers (dx, dy).
function volute(g, x, y, r, a0, sens, couleur, e = 2, tours = 1.6) {
  const pts = [];
  for (let k = 0; k <= 34; k++) { const t = k / 34, a = a0 + sens * t * tours * Math.PI * 2, q = r * (1 - t * .86); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  trait(g, pts, couleur, e);
}
function voluteOr(g, x, y, r, a0, sens, e = 3, tours = 1.4) {
  volute(g, x + .7, y + 1.2, r, a0, sens, "rgba(66,28,0,.7)", e + 1.4, tours); volute(g, x, y, r, a0, sens, "#dca238", e, tours); volute(g, x - .5, y - .7, r, a0, sens, "#fff0b4", e * .4, tours);
}
function filOr(g, d, e = 3) {
  g.save(); g.translate(.7, 1.3); courbe(g, d, "rgba(50,20,0,.55)", e + 1.2); g.restore();
  courbe(g, d, "#d39a30", e); g.save(); g.translate(-.4, -.6); courbe(g, d, "#ffefb0", e * .42); g.restore();
}
const perlage = (g, d, e = 3.2, pas = 5) => { courbe(g, d, "rgba(70,30,0,.6)", e + 1.4, [.1, pas]); courbe(g, d, "#ffe9a6", e, [.1, pas]); };

// ------------------------------------------------------------------ Couronne de théâtre
function couronne(g) {
  // toque de velours, plis en éventail
  const toque = "M84 200 C52 150 70 96 112 88 C130 58 168 46 200 54 C232 46 270 58 288 88 C330 96 348 150 316 200 Z";
  vol(g, toque, radial(g, 160, 84, 6, 196, 130, 150, ["#f4596b", "#c4213c", "#7c0c24", "#480414"]), { flou: 22, clair: "rgba(255,190,190,.5)" });
  dansForme(g, toque, () => {
    for (let k = -4; k <= 4; k++) {
      const x = 200 + k * 9, X = 200 + k * 33;
      courbe(g, `M${x} 50 C${x + k * 12} 84 ${X + k * 6} 130 ${X} 206`, "rgba(56,0,14,.42)", 9);
      courbe(g, `M${x + 9} 50 C${x + 9 + k * 12} 84 ${X + 15 + k * 6} 130 ${X + 15} 206`, "rgba(255,140,150,.3)", 6);
    }
    motif(g, fibres(3, 900, 5), { alpha: .25 });
  });
  // les cinq pointes en or
  const bx = [100, 148, 200, 252, 300], tx = [52, 129, 200, 271, 348], ty = [94, 60, 40, 60, 94], vx = [116, 172, 228, 284], vy = [160, 170, 170, 160];
  let d = "M82 192";
  for (let k = 0; k < 5; k++) {
    const x0 = k ? vx[k - 1] : 82, y0 = k ? vy[k - 1] : 192, x1 = k < 4 ? vx[k] : 318, y1 = k < 4 ? vy[k] : 192;
    d += ` L${x0} ${y0} Q${tx[k] + (x0 - tx[k]) * .3 - 1} ${ty[k] + (y0 - ty[k]) * .66} ${tx[k] - 3} ${ty[k]} L${tx[k] + 3} ${ty[k]} Q${tx[k] + (x1 - tx[k]) * .3 + 1} ${ty[k] + (y1 - ty[k]) * .66} ${x1} ${y1}`;
  }
  d += " L318 192 Q200 230 82 192 Z";
  g.save(); g.translate(2, 6); g.filter = "blur(3px)"; dansForme(g, "M84 200 C52 150 70 96 112 88 C130 58 168 46 200 54 C232 46 270 58 288 88 C330 96 348 150 316 200 Z", () => remplir(g, d, "rgba(40,0,10,.55)")); g.filter = "none"; g.restore();
  vol(g, d, lineaire(g, 60, 0, 340, 0, [[0, "#8a520e"], [.14, "#d6982b"], [.3, "#ffe28a"], [.38, "#fff6cf"], [.5, "#f3c353"], [.68, "#dda138"], [.84, "#b87519"], [1, "#6c3d08"]]), { flou: 12 });
  dansForme(g, d, () => {
    // filet perlé le long du bord et ciselures
    g.save(); g.translate(0, 9); perlage(g, d.replace(/L318 192 Q200 230 82 192 Z/, ""), 2.6, 5.2); g.restore();
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) {
      if (k % 4 === 0) continue;
      const x = bx[k];
      volute(g, x + s * 10 + .6, 178.8 + (k === 2 ? 6 : k % 2 ? 4 : 0), 8, s > 0 ? Math.PI : 0, s, "rgba(255,250,210,.8)", 2.2, 1.3);
      volute(g, x + s * 10, 178 + (k === 2 ? 6 : k % 2 ? 4 : 0), 8, s > 0 ? Math.PI : 0, s, "rgba(104,54,4,.8)", 2, 1.3);
    }
  });
  // pierres en goutte sur les pointes, boules et perles aux sommets
  const pierres = [SAPHIR, EMERAUDE, RUBIS, EMERAUDE, SAPHIR];
  for (let k = 0; k < 5; k++) {
    const m = .52, x = tx[k] + (bx[k] - tx[k]) * m, y = ty[k] + (172 - ty[k]) * (m + .04), a = Math.atan2(bx[k] - tx[k], 172 - ty[k]);
    gemme(g, x, y, k === 2 ? 9.5 : 7.5, k === 2 ? 14 : 11.5, pierres[k], { rot: -a, monture: 2.6 });
    bouleOr(g, tx[k], ty[k] - 1, k === 2 ? 14 : 12);
    perle(g, tx[k], ty[k] - (k === 2 ? 18 : 15), k === 2 ? 8 : 6.5);
  }
  // hermine : bourrelet de fourrure blanche à mouchetures
  const herm = "M82 226 Q200 266 318 226 C334 226 338 256 322 264 Q200 306 78 264 C62 256 66 226 82 226 Z";
  vol(g, herm, lineaire(g, 0, 232, 0, 288, ["#ffffff", "#fbf5ec", "#dcccb8", "#a89480"]), { flou: 14, contour: null });
  const rand = hasard(12), yB = x => 226 + 80 * ((x - 82) / 236) * (1 - (x - 82) / 236);
  for (let k = 0; k < 520; k++) {
    const x = 76 + rand() * 248, y = yB(Math.min(318, Math.max(82, x))) + 2 + rand() * 31, a = Math.PI / 2 + (x - 200) * -.004 + (rand() - .5) * .9, l = 4 + rand() * 5;
    trait(g, [[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], rand() < .55 ? "rgba(255,255,255,.75)" : "rgba(150,124,100,.3)", .9);
  }
  for (let k = 0; k < 9; k++) {
    const x = 92 + k * 27, y = yB(x) + (k % 2 ? 22 : 14);
    remplir(g, `M${x} ${y - 5} C${x + 5} ${y + 2} ${x + 4} ${y + 9} ${x} ${y + 12} C${x - 4} ${y + 9} ${x - 5} ${y + 2} ${x} ${y - 5} Z`, "#2a1c1e");
    for (const s of [-1, 0, 1]) ellipse(g, x + s * 4, y - 8 - (s ? 0 : 2), 1.5, 1.7, "#2a1c1e");
  }
  // bandeau d'or : perles, ciselure et grosses pierres
  const bande = "M80 188 Q200 226 320 188 L322 226 Q200 266 78 226 Z";
  g.save(); g.shadowColor = "rgba(50,20,0,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 4; remplir(g, bande, "#b87819"); g.restore();
  vol(g, bande, orH(g, 74, 330), { flou: 8 });
  dansForme(g, bande, () => motif(g, brosse(), { alpha: .5 }));
  perlage(g, "M84 194.500 Q200 231 316 194.500", 4.4, 6.6); perlage(g, "M83 222 Q200 260 317 222", 4.4, 6.6);
  const yM = x => 207 + 77 * ((x - 80) / 240) * (1 - (x - 80) / 240);
  for (const [x, rx, ry, c] of [[200, 15, 12, RUBIS], [152, 9, 9, SAPHIR], [248, 9, 9, SAPHIR], [111, 8, 9, EMERAUDE], [289, 8, 9, EMERAUDE]]) gemme(g, x, yM(x), rx, ry, c, { monture: 3 });
  for (const x of [131, 174, 226, 269, 92, 308]) perle(g, x, yM(x), 4.6);
}
const refletsCouronne = g => { reflet(g, 146, 200, 26, 4, .7, .16); reflet(g, 130, 104, 10, 22, .28, .5); };

// ------------------------------------------------------------------ Œuf bijou
const oeufP = (u, v) => { const t = Math.PI * v, a = u * Math.PI / 2; return [200 + 90 * Math.sin(t) * (1 - .15 * Math.cos(t)) * Math.sin(a), 130 - 102 * Math.cos(t) + 9 * Math.sin(t) * (Math.cos(a) - .4)]; };
function oeufbijou(g) {
  // piétement en or
  vol(g, "M186 250 C182 264 150 260 132 270 Q118 278 126 288 H274 Q282 278 268 270 C250 260 218 264 214 250 Z", orH(g, 122, 278), { flou: 10 });
  vol(g, "M187 260 Q200 263 213 260 C220 266 250 265 264 275.500 Q200 270 136 275.500 C150 265 180 266 187 260 Z", lineaire(g, 146, 0, 254, 0, ["#0a2468", "#2f7fe0", "#8fccff", "#1f5fc0", "#0a2468"]), { flou: 4, contour: "#fff0b4", e: 1.6 });
  vol(g, rr(122, 279, 156, 9, 4), orH(g, 118, 282), { flou: 5 });
  for (let k = 0; k < 9; k++) perle(g, 136 + k * 16, 283.500, 3.200);
  // émail bleu profond et guillochage
  const bord = []; for (let k = 0; k <= 50; k++) bord.push(oeufP(1, k / 50)); for (let k = 50; k >= 0; k--) bord.push(oeufP(-1, k / 50));
  const coque = ligne(bord) + " Z";
  vol(g, coque, radial(g, 166, 82, 6, 196, 136, 124, ["#7fc4ff", "#2f7fe0", "#1449a8", "#0a2468"]), { flou: 26, creux: "rgba(2,8,50,.8)", clair: "rgba(210,236,255,.7)" });
  dansForme(g, coque, () => {
    for (let k = 1; k < 46; k++) { const p = []; for (let i = 0; i <= 90; i++) { const u = i / 45 - 1, [x, y] = oeufP(u, k / 46); p.push([x, y + Math.sin(u * 34 + (k % 2) * Math.PI) * 1.5]); } trait(g, p, k % 2 ? "rgba(200,232,255,.24)" : "rgba(4,16,80,.26)", .9); }
    // treillis d'or
    const helice = (u0, s) => { const p = []; for (let k = 0; k <= 70; k++) { const v = .02 + k / 70 * .96, u = u0 + s * (v - .5) * 2.2; if (Math.abs(u) <= 1) p.push(oeufP(u, v)); } return p; };
    for (const s of [-1, 1]) for (let k = -5; k <= 5; k++) { const p = helice(k * .4, s); if (p.length > 2) filOr(g, ligne(p), 2.8); }
    for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) {
      const v = .5 + (b - a) * .4 / 4.4, u = a * .4 + (v - .5) * 2.2;
      if (v < .1 || v > .9 || Math.abs(u) > .97) continue;
      const [x, y] = oeufP(u, v), k = Math.cos(u * Math.PI / 2) * .8 + .2;
      for (let i = 0; i < 4; i++) { const r = i * Math.PI / 2; ellipse(g, x + Math.cos(r) * 4.6 * k, y + Math.sin(r) * 4.6, 3.4 * k, 3.4, "#e6ae42"); }
      ellipse(g, x, y, 3.6 * k, 3.6, "#fff7ec"); ellipse(g, x - .8 * k, y - 1, 1.2 * k, 1.2, "#ffffff");
      // petite rose d'émail au cœur de chaque maille
      const [fx, fy] = oeufP(u, v + .0909), q = Math.cos(u * Math.PI / 2) * .85 + .15;
      if (Math.hypot(fx - 200, fy - 134) > 56 && v + .09 < .88) { ellipse(g, fx - 5 * q, fy + 3, 4 * q, 2, "#7fd79a", .5); ellipse(g, fx + 5 * q, fy + 3, 4 * q, 2, "#5fbf84", -.5); ellipse(g, fx, fy, 4.6 * q, 4.4, "#ff9db4"); ellipse(g, fx - .6 * q, fy - .8, 3 * q, 2.7, "#ffd3dc"); ellipse(g, fx, fy, 1.3 * q, 1.2, "#e85a7c"); }
    }
  });
  // médaillon : un cygne sur le lac, au petit matin
  g.save(); g.shadowColor = "rgba(0,4,40,.7)"; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = "#b87819"; g.fill(ovale(200, 134, 48, 56)); g.restore();
  vol(g, ovale(200, 134, 48, 56), orH(g, 150, 250), { flou: 6 });
  for (let k = 0; k < 30; k++) { const a = k * Math.PI / 15; perle(g, 200 + Math.cos(a) * 43, 134 + Math.sin(a) * 51, 3.5); }
  const vue = ovale(200, 134, 37.500, 45.500);
  g.save(); g.clip(vue);
  g.fillStyle = lineaire(g, 0, 88, 0, 180, [[0, "#ffd9a8"], [.35, "#ffeed6"], [.55, "#f9cfd2"], [.56, "#a9dfe4"], [1, "#2f8fa8"]]); g.fillRect(150, 80, 100, 110);
  ellipse(g, 218, 118, 9, 9, "#fffaf0"); ellipse(g, 218, 118, 14, 14, "rgba(255,250,240,.35)");
  remplir(g, "M160 139 Q172 122 186 132 Q196 120 212 131 Q228 124 242 139 Z", "#8fb7a6"); remplir(g, "M160 139 Q180 130 200 137 Q222 131 242 139 Z", "#5f9a86");
  for (const [y, w, x] of [[146, 16, 224], [152, 12, 170], [172, 24, 206], [168, 12, 176], [160, 10, 230]]) trait(g, [[x - w / 2, y], [x + w / 2, y]], "rgba(255,255,255,.65)", 1.2);
  ellipse(g, 202, 169, 24, 4, "rgba(20,80,110,.35)");
  courbe(g, "M184 158 C166 146 190 134 184 121 C181 113 172 114 171 120", "rgba(40,90,120,.45)", 9.5);
  courbe(g, "M184 158 C166 146 190 134 184 121 C181 113 172 114 171 120", "#ffffff", 7.6);
  remplir(g, "M174 157 C178 145 196 142 212 146 C222 142 230 142 235 135 C236 152 224 168 202 169 C186 170 174 166 174 157 Z", lineaire(g, 0, 142, 0, 170, ["#ffffff", "#f6f3f4", "#b9cdd8"]));
  courbe(g, "M188 152 Q206 162 226 148 M194 158 Q208 165 222 156", "rgba(120,150,170,.6)", 1.3);
  ellipse(g, 173.5, 119, 5.4, 4.6, "#ffffff", .3); remplir(g, "M170 117 L160 123 Q163 126 171 122.500 Z", "#f0832a"); ellipse(g, 171, 118, 1.2, 1.2, "#22140c"); trait(g, [[168.500, 117], [170, 120.500]], "#22140c", 1.1);
  for (const [x, h] of [[238, 30], [167, 28], [163, 38]]) { trait(g, [[x, 184], [x - 2, 184 - h]], "#3f7a4e", 1.6); ellipse(g, x - 2, 181 - h, 1.8, 5, "#8a5220"); }
  g.restore();
  ombreInterne(g, vue, "rgba(60,20,0,.7)", 9, 0, 3); g.save(); g.lineWidth = 1.4; g.strokeStyle = "rgba(90,44,4,.8)"; g.stroke(vue); g.restore();
  // calice de feuilles en or, sous l'œuf
  for (const [x, l, i] of [[-44, 22, -.75], [44, 22, .75], [-24, 28, -.36], [24, 28, .36], [0, 32, 0]]) { g.save(); g.translate(200 + x * .55, 240); g.rotate(i); vol(g, `M0 6 C${-13} ${-4} ${-10} ${-l + 6} 0 ${-l} C10 ${-l + 6} 13 -4 0 6 Z`, orH(g, -12, 12), { flou: 5 }); trait(g, [[0, 2], [0, -l + 6]], "rgba(96,48,4,.6)", 1.3); g.restore(); }
  vol(g, ovale(200, 247, 22, 8), orH(g, 176, 224), { flou: 5 }); gemme(g, 200, 247, 5, 4.2, RUBIS, { monture: 1.6 });
  // coiffe et perle au sommet
  for (const i of [-.95, .95, -.5, .5, 0]) { g.save(); g.translate(200, 30); g.rotate(i + Math.PI); vol(g, "M0 4 C-8 -4 -7 -16 0 -24 C7 -16 8 -4 0 4 Z", orH(g, -8, 8), { flou: 4 }); g.restore(); }
  vol(g, ovale(200, 31, 13, 5), orH(g, 186, 214), { flou: 4 }); perle(g, 200, 21, 8.500);
}
const refletsOeuf = g => { reflet(g, 146, 86, 9, 30, .95, .5); reflet(g, 134, 132, 5, 18, .5, .1); reflet(g, 262, 176, 5, 26, .45, .35); };

// ------------------------------------------------------------------ Grimoire à fermoirs
function grimoire(g) {
  g.save(); g.translate(197, 147); g.rotate(-.06); g.scale(.965, .965);
  // plat arrière, tranche des pages, signet
  courbe(g, "M-20 108 C-16 126 -30 130 -24 140", "#7a0f22", 12); courbe(g, "M-20 108 C-16 126 -30 130 -24 138", "#c42a40", 9);
  vol(g, rr(-104, -112, 226, 244, 9), lineaire(g, -100, 0, 122, 0, ["#1c3a2a", "#17301f", "#0c1c13"]));
  vol(g, "M-100 104 H102 V-112 L114 -104 V122 H-92 Z", "#f3e2bb", { clair: null });
  dansForme(g, "M-100 104 H102 V-112 L114 -104 V122 H-92 Z", () => {
    for (let k = 0; k < 9; k++) { courbe(g, `M-100 ${106 + k * 2} H${103 + k * 1.300} V-112`, k % 3 ? "rgba(130,88,40,.45)" : "rgba(255,250,230,.8)", .9); }
    remplir(g, "M-100 104 H102 V-112 H108 V110 H-100 Z", "rgba(70,36,10,.28)");
  });
  // plat avant en cuir vert
  const plat = rr(-116, -128, 220, 236, 10);
  g.save(); g.shadowColor = "rgba(10,10,0,.7)"; g.shadowBlur = 8; g.shadowOffsetX = 3; g.shadowOffsetY = 4; remplir(g, plat, "#1f4a34"); g.restore();
  vol(g, plat, radial(g, -40, -70, 6, 0, 0, 180, ["#4f9468", "#2c6a48", "#184430", "#0c2a1c"]), { flou: 16, clair: "rgba(190,240,200,.55)" });
  dansForme(g, plat, () => {
    motif(g, grainCuir(), { alpha: .9 });
    // dos arrondi à nerfs et mors
    g.fillStyle = lineaire(g, -116, 0, -84, 0, ["rgba(0,10,4,.55)", "rgba(150,220,170,.3)", "rgba(0,20,8,.2)", "rgba(0,10,4,.6)"]); g.fillRect(-116, -128, 32, 240);
    for (const y of [-84, -34, 16, 66]) { vol(g, rr(-120, y - 6, 34, 12, 5), lineaire(g, 0, y - 6, 0, y + 6, ["#5fa67a", "#28603f", "#0e2c1c"]), { flou: 4 }); trait(g, [[-116, y - 9], [-88, y - 9]], "#d9a63c", 1.3); trait(g, [[-116, y + 9], [-88, y + 9]], "#d9a63c", 1.3); }
    for (const y of [-106, -59, -9, 41, 88]) { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ellipse(g, -102 + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 1.8, "#d9a63c", a); } ellipse(g, -102, y, 1.6, 1.6, "#fff0b4"); }
    // dorures à chaud : double filet, rinceaux
    filOr(g, rr(-74, -116, 166, 212, 6), 1.8); filOr(g, rr(-68, -110, 154, 200, 4), 1); perlage(g, rr(-62, -104, 142, 188, 3), 1.6, 5);
    for (const sy of [-1, 1]) for (const sx of [-1, 1]) {
      g.save(); g.translate(9, -10); g.scale(sx * .8, sy);
      courbe(g, "M6 82 C22 78 34 72 40 58 M22 76 C20 68 12 66 8 70 M40 58 C50 62 56 56 54 48", "#d9a63c", 1.8);
      volute(g, 47, 48, 7, 0, -1, "#d9a63c", 1.7, 1.2); volute(g, 9, 73, 5, -1, -1, "#d9a63c", 1.5, 1.1);
      for (const [x, y, a] of [[30, 71, -.2], [36, 64, 2], [26, 78, .9], [48, 60, .4]]) ellipse(g, x, y, 5, 2.200, "#e8bd58", a);
      g.restore();
    }
    for (const s of [-1, 1]) { const y = -10 + s * 72; remplir(g, `M9 ${y - 9} L15 ${y} L9 ${y + 9} L3 ${y} Z`, "#e8bd58"); }
  });
  // coins en laiton ciselé
  for (const [x, y, sx, sy] of [[104, -128, -1, 1], [104, 108, -1, -1], [-84, -128, 1, 1], [-84, 108, 1, -1]]) {
    g.save(); g.translate(x, y); g.scale(sx, sy);
    const coin = "M-2 -2 H50 C52 8 42 8 38 14 C34 20 38 28 28 30 C22 32 20 38 14 40 C8 44 8 52 -2 52 Z";
    g.save(); g.shadowColor = "rgba(0,10,0,.7)"; g.shadowBlur = 6; g.shadowOffsetY = 3; remplir(g, coin, "#a86c14"); g.restore();
    vol(g, coin, lineaire(g, 0, 0, 40, 40, ["#fff2bc", "#e0a638", "#a86c14", "#e9bb56"]), { flou: 6 });
    volute(g, 14, 14, 9, 2.300, 1, "rgba(88,44,2,.8)", 2, 1.4); courbe(g, "M22 10 Q32 10 38 5 M10 22 Q10 32 5 38", "rgba(88,44,2,.8)", 1.700);
    for (const [a, b] of [[43, 4.500], [4.500, 44], [27, 23]]) bouleOr(g, a, b, 3);
    g.restore();
  }
  // médaillon : lune et étoiles sur émail de nuit
  g.save(); g.shadowColor = "rgba(0,10,0,.8)"; g.shadowBlur = 12; g.shadowOffsetY = 5; ellipse(g, 9, -10, 52, 52, "#a86c14"); g.restore();
  let fest = ""; for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2, r = 52 + 3.500 * Math.abs(Math.sin(a * 8)); fest += `${k ? "L" : "M"}${(9 + Math.cos(a) * r).toFixed(2)} ${(-10 + Math.sin(a) * r).toFixed(2)} `; }
  vol(g, fest + "Z", lineaire(g, -40, -60, 56, 40, ["#fff2bc", "#e3ab40", "#a86c14", "#f0c463", "#8a520e"]), { flou: 8 });
  cercle(g, 9, -10, 47, "rgba(88,44,2,.7)", 1.4); perlage(g, ovale(9, -10, 38.500), 3, 5.040);
  for (let k = 0; k < 16; k++) if (k % 4) { const a = k * Math.PI / 8; trait(g, [[9 + Math.cos(a) * 41.500, -10 + Math.sin(a) * 41.500], [9 + Math.cos(a) * 45.500, -10 + Math.sin(a) * 45.500]], "rgba(88,44,2,.8)", 1.800); }
  const nuit = ovale(9, -10, 34.500);
  vol(g, nuit, radial(g, 0, -24, 2, 9, -10, 38, ["#4f6fd0", "#24357f", "#0d1440"]), { creux: "rgba(0,0,20,.9)", flou: 10, clair: null });
  dansForme(g, nuit, () => {
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; trait(g, [[4 + Math.cos(a) * 25, -10 + Math.sin(a) * 25], [4 + Math.cos(a) * 60, -10 + Math.sin(a) * 60]], "rgba(150,180,255,.16)", 1.400); }
    vol(g, "M12 -35 C-10 -36 -21 -22 -21 -9 C-21 8 -6 18 12 15 C-2 10 -8 1 -8 -10 C-8 -21 -1 -31 12 -35 Z", lineaire(g, -20, -30, 6, 14, ["#fffbe0", "#f6cf6a", "#c98a22"]), { flou: 4 });
    ellipse(g, -13, -10, 1.400, 1.800, "#6a3c06"); courbe(g, "M-15 0 Q-12 2 -9.500 0", "#6a3c06", 1.300);
    const etoile = (x, y, r) => { let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; d += `${k ? "L" : "M"}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)} `; } vol(g, d + "Z", lineaire(g, x - r, y - r, x + r, y + r, ["#fffbe0", "#f6cf6a", "#c98a22"]), { flou: 3 }); };
    etoile(19, -10, 11); etoile(30, -27, 5.500); etoile(30, 7, 5);
    for (const [x, y] of [[14, -28], [16, 10], [36, -10], [3, 20]]) ellipse(g, x, y, 1.300, 1.300, "#fff6cf");
  });
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; gemme(g, 9 + Math.cos(a) * 47, -10 + Math.sin(a) * 47, 5.200, 5.200, AMETHYSTE, { monture: 2 }); }
  // fermoirs : pattes de cuir et serrures
  for (const y of [-66, 48]) {
    g.save(); g.shadowColor = "rgba(0,10,0,.7)"; g.shadowBlur = 6; g.shadowOffsetY = 3; remplir(g, rr(66, y - 11, 60, 22, 5), "#6a3414"); g.restore();
    vol(g, rr(66, y - 11, 62, 22, 5), lineaire(g, 0, y - 11, 0, y + 11, ["#c27a42", "#8e4e22", "#54280c"]), { flou: 6 });
    couture(g, `M92 ${y - 7.500} H124 M92 ${y + 7.500} H124`, "rgba(255,226,180,.85)", 1.200);
    vol(g, `M54 ${y} L66 ${y - 14} H88 Q92 ${y - 14} 92 ${y - 10} V${y + 10} Q92 ${y + 14} 88 ${y + 14} H66 Z`, lineaire(g, 54, y - 14, 92, y + 14, ["#fff2bc", "#e3ab40", "#a86c14", "#e9bb56"]), { flou: 6 });
    ellipse(g, 74, y - 2.500, 4, 4, "#331603"); remplir(g, `M72.500 ${y - 1} L70.500 ${y + 8} H77.500 L75.500 ${y - 1} Z`, "#331603");
    for (const s of [-1, 1]) bouleOr(g, 86.500, y + s * 8.500, 2.300); bouleOr(g, 60.500, y, 2.200);
  }
  g.restore();
}
const refletsGrimoire = g => { reflet(g, 130, 60, 40, 12, .3, -.4); reflet(g, 186, 108, 10, 5, .7, -.6); };

// ------------------------------------------------------------------ Éventail en soie
// Grue en vol vue de dessus, tête vers la gauche.
function grue(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const aile = (sens, l0) => {
    for (let k = 10; k >= 0; k--) {
      const a = (-104 + k * 8.5) * Math.PI / 180 * sens, l = l0 * (1 - k * .052), bx = -4 + k * 2, X = bx + Math.cos(a) * l, Y = Math.sin(a) * l;
      trait(g, [[bx + .6, 1], [X + .8, Y + 1]], "rgba(10,40,50,.4)", 7.4);
      trait(g, [[bx, 0], [X, Y]], k % 2 ? "#eef1ee" : "#ffffff", 6.6);
      if (k < 7) trait(g, [[bx + (X - bx) * .74, Y * .74], [X, Y]], k % 2 ? "#26303a" : "#161d26", 6.4);
      trait(g, [[bx, 0], [bx + (X - bx) * .72, Y * .72]], "rgba(110,140,150,.35)", .8);
    }
  };
  trait(g, [[14, 1], [54, 6]], "#1c2128", 2); trait(g, [[14, -1], [55, 1]], "#1c2128", 2);
  aile(-1, 44); aile(1, 52);
  for (const k of [-1, 0, 1]) ellipse(g, 24, k * 3, 9, 3.2, "#1c232c", k * .22);
  ellipse(g, 3, 0, 21, 8, radial(g, -2, -3, 1, 3, 0, 21, ["#ffffff", "#ffffff", "#cfdcda"]));
  courbe(g, "M-14 0 C-26 -1 -32 -6 -46 -4", "#ffffff", 6); courbe(g, "M-20 2 C-28 2 -33 -2 -42 -1.500", "#1c232c", 2.6);
  ellipse(g, -48, -4, 5, 3.8, "#ffffff"); ellipse(g, -48.500, -6.200, 3.600, 1.900, "#e2342c"); remplir(g, "M-52 -5.500 L-66 -2.500 L-52 -1.800 Z", "#d9a63c"); ellipse(g, -49.500, -3.600, .9, .9, "#10151a");
  g.restore();
}
function fleurCerisier(g, x, y, r, rot = 0, ton = "#ffc4d2") {
  for (let k = 0; k < 5; k++) { const a = rot + k * Math.PI * .4; ellipse(g, x + Math.cos(a) * r * .58, y + Math.sin(a) * r * .58 + .7, r * .52, r * .42, "rgba(110,30,60,.35)", a); ellipse(g, x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56, r * .5, r * .4, radial(g, x, y, r * .1, x, y, r * 1.1, ["#f58aa8", ton, "#fff2f4"]), a); }
  for (let k = 0; k < 5; k++) { const a = rot + .63 + k * Math.PI * .4; trait(g, [[x, y], [x + Math.cos(a) * r * .42, y + Math.sin(a) * r * .42]], "#c43a62", .8); ellipse(g, x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .45, .9, .9, "#ffe08a"); }
}
function eventail(g) {
  const px = 200, py = 250, R = 226, r0 = 92, A = 54 * Math.PI / 180, N = 22;
  const pt = (a, r) => [px + Math.sin(a) * r, py - Math.cos(a) * r], ang = k => -A + k * 2 * A / N;
  // cordon et pampille de soie
  courbe(g, "M200 252 C206 284 226 284 246 272", "#7e1626", 6.4); courbe(g, "M200 252 C206 284 226 284 246 272", "#d8404e", 4); courbe(g, "M200 252 C206 284 226 284 246 272", "#ffb3ac", 1.4, [2, 3.500]);
  g.save(); g.translate(250, 270); g.rotate(-.12);
  remplir(g, "M6 -7 L52 -11 Q56 0 52 11 L6 7 Z", lineaire(g, 0, -11, 0, 11, ["#f0626a", "#c42a3c", "#7e1626"])); for (let k = -4; k <= 4; k++) trait(g, [[8, k * 1.4], [53, k * 2.4]], k % 2 ? "rgba(90,6,20,.55)" : "rgba(255,190,184,.6)", 1.2);
  vol(g, rr(2, -8, 10, 16, 3), orV(g, -8, 8), { flou: 3 }); boule(g, -2, 0, 7, ["#d9ffe9", "#5cc79a", "#1f7f5c", "#0c4a34"]);
  g.restore();
  // brins : lames d'ivoire ajourées
  remplir(g, ligne([[px, py + 10], ...Array.from({ length: 23 }, (_, k) => pt(ang(k), r0 + 8))]) + " Z", "#4a2410");
  for (let k = 0; k < N / 2; k++) {
    const a = ang(k * 2 + 1), d = ligne([pt(a - .02, 8), pt(a - .075, 40), pt(a - .076, r0 + 6), pt(a + .076, r0 + 6), pt(a + .075, 40), pt(a + .02, 8)]) + " Z", [x0, y0] = pt(a - .08, 70), [x1, y1] = pt(a + .08, 70);
    vol(g, d, lineaire(g, x0, y0, x1, y1, ["#fff9ea", "#f3e0ba", "#c9a572"]), { flou: 5, contour: "rgba(70,34,8,.75)" });
    for (const [r, t] of [[80, 3.6], [70, 2.6], [61, 2], [52, 1.7]]) { const [x, y] = pt(a, r); g.save(); g.translate(x, y); g.rotate(a); remplir(g, `M0 ${-t * 1.5} L${t} 0 L0 ${t * 1.5} L${-t} 0 Z`, "#5a2e10"); g.restore(); }
  }
  // feuille de soie, bord en accordéon
  const haut = Array.from({ length: N + 1 }, (_, k) => pt(ang(k), k % 2 ? R - 5 : R)), bas = Array.from({ length: N + 1 }, (_, k) => pt(ang(N - k), (N - k) % 2 ? r0 - 3 : r0));
  const feuille = ligne([...haut, ...bas]) + " Z";
  g.save(); g.shadowColor = "rgba(30,12,0,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 5; remplir(g, feuille, "#2f7f7c"); g.restore();
  dansForme(g, feuille, () => {
    g.fillStyle = radial(g, px, py, r0, px, py, R, [[0, "#fbe3bd"], [.2, "#f3cfa4"], [.42, "#8fc4ae"], [.68, "#2f8a86"], [1, "#12454f"]]); g.fillRect(0, 0, W, H);
    // soleil levant et brumes d'or
    ellipse(g, 262, 92, 36, 36, "rgba(255,170,110,.25)"); ellipse(g, 262, 92, 29, 29, radial(g, 254, 82, 2, 262, 92, 30, ["#ff9a6a", "#ee5a3c", "#d03a2c"]));
    const brume = (x, y, l, e) => { for (const [dy, dl, dx] of [[0, 1, 0], [-e * .9, .62, l * .06], [e * .9, .55, -l * .1]]) { trait(g, [[x + dx - l * dl / 2, y + dy + .8], [x + dx + l * dl / 2, y + dy + .8]], "rgba(110,60,6,.35)", e); trait(g, [[x + dx - l * dl / 2, y + dy], [x + dx + l * dl / 2, y + dy]], "#ecc468", e); trait(g, [[x + dx - l * dl / 2, y + dy - e * .28], [x + dx + l * dl / 2, y + dy - e * .28]], "rgba(255,246,204,.75)", e * .24); } };
    brume(276, 116, 74, 7); brume(196, 44, 60, 6); brume(332, 158, 44, 6);
    // montagnes et vagues
    remplir(g, "M120 176 Q150 140 174 150 Q196 118 222 146 Q250 132 284 180 Q200 130 120 176 Z", "rgba(40,110,120,.45)");
    for (let r = r0 + 34, j = 0; r > r0 - 4; r -= 8, j++) for (let k = -15; k <= 15; k++) { const a = (k + (j % 2) * .5) * .068; if (Math.abs(a) > A + .05) continue; const [x, y] = pt(a, r); for (const [q, c] of [[8.4, "#fdf3dc"], [7.2, "#3a9490"], [5, "#fdf3dc"], [4, "#6fb8aa"], [2, "#fdf3dc"]]) ellipse(g, x, y, q, q, c); }
    // branche de cerisier
    const br = (d, e) => { courbe(g, d, "#33190e", e + 1.2); courbe(g, d, "#7a4a2c", e); g.save(); g.translate(-.6, -.9); courbe(g, d, "rgba(240,190,140,.55)", e * .3); g.restore(); };
    br("M18 150 C50 132 62 112 92 102 C112 96 122 82 146 70", 5); br("M62 120 C64 104 76 94 82 80", 3); br("M92 102 C108 106 118 116 134 116", 2.800); br("M40 138 C56 142 66 152 78 156", 2.600);
    for (const [x, y, r, t] of [[84, 78, 10, 0], [98, 100, 11, .5], [60, 118, 11, 1], [146, 70, 10, .2], [134, 117, 9, .7], [120, 86, 8.500, .3], [80, 157, 9, .9], [42, 138, 10, .1], [70, 98, 8, 1.200], [112, 108, 7, .6]]) fleurCerisier(g, x, y, r, t, x % 3 ? "#ffc4d2" : "#ffe0e6");
    for (const [x, y] of [[156, 66], [92, 72], [142, 122], [128, 78], [88, 164]]) { ellipse(g, x, y, 3, 3.800, "#f2809e", .4); ellipse(g, x - .7, y - 1, 1.200, 1.600, "#ffd6de", .4); }
    for (const [x, y, a] of [[168, 134, .4], [152, 148, 1], [232, 64, 2], [206, 140, .2], [300, 140, .8]]) ellipse(g, x, y, 3.600, 2.200, "#ffd0da", a);
    grue(g, 212, 99, 1, .16); grue(g, 318, 132, .62, .3);
    motif(g, tissage(2, "rgba(255,255,255,.1)", "rgba(0,20,20,.08)"));
    // plis de l'accordéon
    for (let k = 0; k < N; k++) {
      const a = ang(k), b = ang(k + 1), [x0, y0] = pt(a, 160), [x1, y1] = pt(b, 160);
      remplir(g, ligne([pt(a, 80), pt(a, R + 6), pt(b, R + 6), pt(b, 80)]) + " Z", lineaire(g, x0, y0, x1, y1, k % 2 ? ["rgba(4,22,30,.34)", "rgba(4,22,30,.08)"] : ["rgba(255,255,255,.02)", "rgba(255,255,255,.24)"]));
      trait(g, [pt(a, 84), pt(a, R + 4)], k % 2 ? "rgba(255,255,255,.4)" : "rgba(4,22,30,.45)", 1);
    }
    // galons d'or
    for (const [q, e] of [[R - 6, 7], [r0 + 4, 6]]) { const l = Array.from({ length: N + 1 }, (_, k) => pt(ang(k), k % 2 ? q - (q > 150 ? 5 : 3) : q)); trait(g, l, "rgba(70,30,0,.6)", e + 1.600); trait(g, l, "#dda53a", e); trait(g, l.map(([x, y]) => [x - .4, y - 1.200]), "#ffefb0", e * .3); }
  });
  // maîtres brins laqués
  for (const s of [-1, 1]) {
    const a = s * (A + .012), d = ligne([pt(a - .1, 10), pt(a - .05, 60), pt(a - .036, R + 4), pt(a + .036, R + 4), pt(a + .05, 60), pt(a + .1, 10)]) + " Z", [x0, y0] = pt(a - .04, 120), [x1, y1] = pt(a + .04, 120);
    vol(g, d, lineaire(g, x0, y0, x1, y1, ["#b04a3a", "#7a1c1c", "#3e0a0e"]), { flou: 6 });
    for (const r of [70, 104, 138, 172, 206]) { const [x, y] = pt(a, r); ellipse(g, x, y, 3, 3, "#eec05a"); for (const t of [-1, 1]) { const [u, v] = pt(a, r + t * 8); ellipse(g, u, v, 4, 1.600, "#eec05a", a - Math.PI / 2); } }
  }
  // rivure
  vol(g, ovale(px, py + 2, 15, 15), orR(g, px, py, 15), { flou: 5 }); perlage(g, ovale(px, py + 2, 11), 2, 4.200); boule(g, px, py + 2, 6, ["#ffc9c0", "#e2404e", "#8a1226", "#4a0614"]);
}
const refletsEventail = g => { reflet(g, 130, 70, 46, 12, .28, -.5); };

// ------------------------------------------------------------------ Masque de Venise
function plume(g, x0, y0, cx, cy, x1, y1, l, [fonce, moyen, clair], graine) {
  const P = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
  const T = t => { const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), n = Math.hypot(dx, dy); return [dx / n, dy / n]; };
  const larg = t => l * Math.sin(Math.PI * Math.min(1, .1 + .9 * t)) ** .55 * (.55 + .45 * t), rand = hasard(graine), bords = [[], []];
  for (let k = 0; k <= 40; k++) { const t = k / 40, [x, y] = P(t), [a, b] = T(t), w = larg(t) * (.92 + .1 * (k % 3 === 0)); [1, -1].forEach((s, i) => bords[i].push([x + a * w * .5 - b * s * w * .86, y + b * w * .5 + a * s * w * .86])); }
  const contour = ligne([[x0, y0], ...bords[0], [x1 + T(1)[0] * l * .3, y1 + T(1)[1] * l * .3], ...bords[1].reverse()]) + " Z";
  g.save(); g.shadowColor = "rgba(20,4,30,.55)"; g.shadowBlur = 8; g.shadowOffsetY = 3; remplir(g, contour, moyen); g.restore();
  g.save(); g.clip(new Path2D(contour));
  for (let k = 0; k < 150; k++) for (const s of [1, -1]) {
    const t = k / 150, [x, y] = P(t), [a, b] = T(t), w = larg(t) * 1.05, q = rand(), c = q < .36 ? fonce : q < .74 ? moyen : clair;
    g.strokeStyle = c; g.globalAlpha = .85; g.lineWidth = 1 + rand() * 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + a * w * .1 - b * s * w * .6, y + b * w * .1 + a * s * w * .6, x + a * w * .62 - b * s * w * .95, y + b * w * .62 + a * s * w * .95); g.stroke();
  }
  g.globalAlpha = 1; g.restore();
  courbe(g, contour, "rgba(40,10,50,.4)", 1);
  const nerf = Array.from({ length: 21 }, (_, k) => P(k / 21)); trait(g, nerf, "rgba(40,10,50,.5)", 2.6); trait(g, nerf, "#fff3da", 1.4);
}
const mir = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${(400 - x).toFixed(2)} ${y}`);
function masque(g) {
  // rubans de satin
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, ruban = (d, c) => vol(g, d, c, { flou: 7, clair: "rgba(255,220,255,.6)" });
    ruban(`M${X(116)} 176 C${X(150)} 190 ${X(166)} 214 ${X(150)} 238 C${X(142)} 254 ${X(150)} 270 ${X(164)} 284 L${X(146)} 280 L${X(138)} 289 C${X(124)} 268 ${X(122)} 250 ${X(132)} 232 C${X(140)} 214 ${X(130)} 200 ${X(108)} 192 Z`, lineaire(g, X(110), 180, X(160), 280, ["#c58af0", "#8a4cc8", "#b678e8", "#5a2590"]));
    ruban(`M${X(104)} 186 C${X(122)} 204 ${X(116)} 226 ${X(104)} 240 C${X(94)} 254 ${X(100)} 268 ${X(108)} 278 L${X(93)} 275 L${X(82)} 283 C${X(74)} 262 ${X(74)} 250 ${X(86)} 234 C${X(96)} 218 ${X(94)} 208 ${X(82)} 200 Z`, lineaire(g, X(80), 190, X(110), 280, ["#a868dc", "#d8a8f8", "#7a3cb8", "#4a1c7e"]));
  }
  // panache
  const violet = ["#4a1a86", "#8f45d0", "#d9a6ff"], rose = ["#8e1258", "#e0408e", "#ffb0d6"], sarcelle = ["#0a5560", "#1fa0a4", "#96efe2"], or = ["#a8681a", "#eeb644", "#fff0b0"];
  const tiges = [[-162, 40, 100, 62, sarcelle], [-128, 78, 60, 26, violet], [-86, 98, 34, 10, sarcelle], [-44, 110, -14, -4, rose]];
  for (const [dx, , , , c] of tiges) for (const s of [-1, 1]) {
    const k = tiges.findIndex(t => t[0] === dx), bouts = [[164, 108], [138, 62], [96, 36], [48, 25]][k], ctrl = [[92, 78], [76, 52], [46, 44], [18, 60]][k];
    plume(g, 200 + s * (26 - k * 5), 150, 200 + s * ctrl[0], ctrl[1], 200 + s * bouts[0], bouts[1], 23, c, 11 + k * 2 + (s > 0));
  }
  plume(g, 200, 152, 200, 80, 200, 26, 25, violet, 40);
  for (const s of [-1, 1]) { plume(g, 200 + s * 12, 156, 200 + s * 34, 104, 200 + s * 70, 82, 15, or, 51 + s); plume(g, 200 + s * 5, 156, 200 + s * 14, 100, 200 + s * 28, 72, 14, or, 61 + s); }
  // loup en papier mâché
  const demi = "M200 158 C226 140 268 136 334 122 C340 158 332 200 306 226 C284 248 246 246 229 226 C222 218 216 240 200 243", oeil = "M224 190 C236 170 270 166 294 176 C284 200 246 210 224 190 Z";
  const loup = new Path2D(demi + " L200 158 Z"), loupG = new Path2D(mir(demi) + " L200 158 Z"), yeux = new Path2D(oeil + " " + mir(oeil));
  const tout = new Path2D(demi + " C184 240 178 218 171 226 C154 246 116 248 94 226 C68 200 60 158 66 122 C132 136 174 140 200 158 Z"), perce = new Path2D(tout); perce.addPath(yeux);
  g.save(); g.shadowColor = "rgba(20,0,30,.7)"; g.shadowBlur = 14; g.shadowOffsetY = 6; g.fillStyle = "#e9dcc0"; g.fill(perce, "evenodd"); g.restore();
  g.save(); g.clip(perce, "evenodd");
  // moitié ivoire craquelée, moitié arlequin
  g.fillStyle = radial(g, 130, 160, 6, 150, 190, 120, ["#fffdf4", "#f8ecd2", "#d9c093"]); g.fillRect(40, 100, 160, 160);
  g.fillStyle = radial(g, 262, 150, 6, 260, 190, 110, ["#b478ec", "#7436b4", "#3c1470"]); g.fillRect(200, 100, 160, 160);
  g.save(); g.clip(loup);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = 206 + i * 20 + (j % 2) * 10, y = 116 + j * 19; if (j % 2 === 0) remplir(g, `M${x} ${y - 19} L${x + 10} ${y} L${x} ${y + 19} L${x - 10} ${y} Z`, (i + j / 2) % 2 ? "rgba(255,248,232,.95)" : "rgba(36,170,168,.95)"); }
  for (let k = -6; k < 12; k++) { trait(g, [[206 + k * 20, 97], [206 + k * 20 + 90, 268]], "#f0c25a", 1.500); trait(g, [[206 + k * 20, 97], [206 + k * 20 - 90, 268]], "#f0c25a", 1.500); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) ellipse(g, 206 + i * 20 + (j % 2) * 10, 97 + j * 19, 2, 2, "#fff0b4");
  g.restore();
  g.save(); g.clip(loupG);
  const rand = hasard(8); for (let k = 0; k < 34; k++) { let x = 66 + rand() * 134, y = 126 + rand() * 116; const p = [[x, y]]; for (let i = 0; i < 4; i++) p.push([x += (rand() - .5) * 14, y += (rand() - .5) * 12]); trait(g, p, "rgba(150,110,60,.24)", .7); }
  for (const [x, y, r, a, s, t] of [[88, 154, 11, 0, 1, 1.5], [128, 152, 7, 2.500, 1, 1.300]]) voluteOr(g, x, y, r, a, s, 2.2, t);
  for (const d of ["M99 154 C112 146 118 152 124 157", "M80 206 C76 192 78 178 78 164"]) filOr(g, d, 1.800);
  for (const [x, y, a] of [[82, 186, .4], [73, 180, 2.600], [108, 146, -.3], [84, 200, .6], [75, 194, 2.500], [83, 172, .3], [168, 206, -.7], [158, 214, -.4]]) { ellipse(g, x, y, 5, 2.200, "rgba(80,40,0,.5)", a); ellipse(g, x - .4, y - .6, 4.800, 2, "#e6ae42", a); }
  g.restore();
  // relief : arcades, joues et arête du nez
  for (const s of [-1, 1]) { reflet(g, 200 + s * 66, 158, 44, 8, .4, s * -.1); reflet(g, 200 + s * 66, 222, 26, 9, .32, 0); }
  g.fillStyle = lineaire(g, 178, 0, 222, 0, ["rgba(40,10,40,0)", "rgba(40,10,40,.22)", "rgba(255,255,255,.4)", "rgba(40,10,40,.3)", "rgba(40,10,40,0)"]); g.fillRect(178, 176, 44, 80);
  g.restore();
  ombreInterne(g, tout, "rgba(40,10,30,.6)", 16, -3, -5);
  // galon du bord, contour des yeux, brillants
  g.save(); g.clip(perce, "evenodd"); courbe(g, tout, "rgba(70,30,0,.6)", 13); courbe(g, tout, "#dda53a", 10.500); perlage(g, tout, 4, 6.200);
  courbe(g, yeux, "rgba(50,20,0,.6)", 13); courbe(g, yeux, "#e6b148", 10); courbe(g, yeux, "#fff3bf", 2, [1.500, 3]); g.restore();
  for (const s of [-1, 1]) for (const [x, y, r] of [[52, 214, 3.200], [64, 218, 3.200], [76, 217, 3.200], [88, 211, 3.200], [104, 172, 3.600], [111, 184, 3], [112, 196, 2.600]]) gemme(g, 200 + s * x, y, r, r, s < 0 ? AMETHYSTE : EMERAUDE, { monture: 1.300 });
  // broche centrale
  for (let k = 0; k < 9; k++) { const a = Math.PI + k * Math.PI / 8; perle(g, 200 + Math.cos(a) * 24, 160 + Math.sin(a) * 22, 4.200); }
  let fest = ""; for (let k = 0; k <= 60; k++) { const a = k / 30 * Math.PI, r = 17 + 2.400 * Math.abs(Math.sin(a * 6)); fest += `${k ? "L" : "M"}${(200 + Math.cos(a) * r).toFixed(2)} ${(162 + Math.sin(a) * r * 1.080).toFixed(2)} `; }
  vol(g, fest + "Z", orR(g, 200, 162, 20), { flou: 5 }); gemme(g, 200, 162, 10.500, 12.500, RUBIS, { monture: 1.500 });
  boule(g, 200, 188, 5.500, ["#ffd4cf", "#f0384c", "#a50d2a", "#54031a"]);
}
const refletsMasque = g => { reflet(g, 112, 152, 24, 4, .6, -.05); };

// ------------------------------------------------------------------ Renard en peluche
// Poils : petites mèches qui suivent une direction, dans une forme.
function poils(g, d, boite, n, angle, tons, { graine = 4, l = 8, e = 1.2, a = .5 } = {}) {
  const rand = hasard(graine), [x0, y0, x1, y1] = boite;
  g.save(); g.clip(typeof d === "string" ? new Path2D(d) : d); g.lineCap = "round"; g.globalAlpha = a;
  for (let k = 0; k < n; k++) {
    const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0), t = angle(x, y) + (rand() - .5) * .7, q = l * (.6 + rand() * .7), c = (rand() - .5) * 3;
    g.strokeStyle = tons[Math.floor(rand() * tons.length)]; g.lineWidth = e * (.6 + rand() * .7);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * q * .5 - Math.sin(t) * c, y + Math.sin(t) * q * .5 + Math.cos(t) * c, x + Math.cos(t) * q, y + Math.sin(t) * q); g.stroke();
  }
  g.restore();
}
const ROUX = ["#ffb877", "#ee8444", "#d0602a", "#94380f"], TR = ["#ffc48a", "#f29a58", "#c4531f", "#a23f12"], TB = ["#ffffff", "#fff6e6", "#d9c2a6"], TN = ["#7a5442", "#3a221a", "#241410"];
function renard(g) {
  const o = { flou: 16, creux: "rgba(90,24,0,.55)", clair: "rgba(255,226,180,.55)", contour: "rgba(90,34,8,.55)" };
  // queue en panache, bout blanc
  const queue = "M226 262 C262 290 334 288 354 236 C368 196 352 152 318 134 C316 150 306 158 296 172 C282 196 292 214 270 224 C254 232 236 232 226 236 Z";
  vol(g, queue, radial(g, 300, 200, 10, 296, 220, 86, ROUX), o);
  const suit = (x, y) => Math.atan2(y - 176, x - 262) - 1.350;
  poils(g, queue, [220, 130, 362, 290], 900, suit, TR, { l: 13, e: 1.5 });
  const bout = "M318 130 C352 150 368 186 360 214 C352 204 346 210 340 198 C334 206 326 196 322 200 C318 190 306 194 296 182 C296 160 314 154 318 130 Z";
  g.save(); g.clip(new Path2D(queue)); remplir(g, bout, radial(g, 322, 160, 4, 328, 178, 46, ["#ffffff", "#fff4e2", "#e0c9ac"])); g.restore();
  g.save(); g.clip(new Path2D(queue)); poils(g, bout, [290, 128, 364, 218], 380, suit, TB, { l: 12, e: 1.5, a: .8 }); g.restore();
  // corps
  const corps = "M200 146 C246 150 270 198 272 236 C274 270 246 286 200 286 C154 286 126 270 128 236 C130 198 154 150 200 146 Z";
  vol(g, corps, radial(g, 176, 190, 8, 200, 224, 88, ROUX), o); poils(g, corps, [126, 146, 274, 288], 900, (x, y) => Math.PI / 2 + (x - 200) * -.006, TR, { l: 11 });
  const plastron = "M200 160 C228 164 238 196 230 222 C226 262 216 284 200 286 C184 284 174 262 170 222 C162 196 172 164 200 160 Z";
  remplir(g, plastron, radial(g, 192, 190, 6, 200, 212, 56, ["#ffffff", "#fff5e6", "#ecd3b4"])); poils(g, plastron, [160, 158, 240, 288], 460, (x, y) => Math.PI / 2 + (x - 200) * -.01, TB, { l: 11, a: .8 });
  // cuisses et pattes arrière
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, cuisse = `M${X(38)} 214 C${X(70)} 206 ${X(84)} 236 ${X(80)} 260 C${X(76)} 282 ${X(44)} 286 ${X(32)} 272 C${X(24)} 254 ${X(24)} 222 ${X(38)} 214 Z`;
    vol(g, cuisse, radial(g, X(54) - 8, 230, 4, X(54), 246, 44, ROUX), o); poils(g, cuisse, [Math.min(X(20), X(84)), 206, Math.max(X(20), X(84)), 286], 260, () => Math.PI / 2 + s * .5, TR, { l: 9 });
    const pied = `M${X(30)} 270 C${X(32)} 254 ${X(86)} 252 ${X(92)} 272 C${X(94)} 288 ${X(80)} 290 ${X(60)} 290 C${X(40)} 290 ${X(28)} 286 ${X(30)} 270 Z`;
    vol(g, pied, radial(g, X(60) - 8, 262, 3, X(60), 274, 34, ["#7a5442", "#452a20", "#22130e"]), { ...o, clair: "rgba(220,180,150,.5)" }); poils(g, pied, [Math.min(X(28), X(94)), 252, Math.max(X(28), X(94)), 290], 150, () => s > 0 ? .3 : Math.PI - .3, TN, { l: 7 });
    for (const k of [70, 80]) courbe(g, `M${X(k)} 276 Q${X(k + 2)} 282 ${X(k)} 288`, "rgba(10,4,0,.6)", 1.8);
  }
  // pattes avant, chaussettes brunes
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, patte = `M${X(6)} 200 C${X(20)} 192 ${X(36)} 200 ${X(36)} 218 L${X(35)} 262 C${X(40)} 284 ${X(30)} 290 ${X(18)} 290 C${X(6)} 290 ${X(1)} 282 ${X(3)} 268 Z`;
    vol(g, patte, lineaire(g, X(2), 0, X(38), 0, s < 0 ? ["#c4531f", "#ee8444", "#ffb877", "#d0602a"].reverse() : ["#ffb877", "#ee8444", "#c4531f"]), o);
    dansForme(g, patte, () => { remplir(g, `M${X(0)} 246 L${X(7)} 252 L${X(12)} 243 L${X(18)} 252 L${X(24)} 243 L${X(30)} 251 L${X(40)} 243 V296 H${X(0)} Z`, lineaire(g, X(0), 0, X(40), 0, ["#6a4434", "#4a2c20", "#22130e"])); });
    poils(g, patte, [Math.min(X(0), X(40)), 194, Math.max(X(0), X(40)), 250], 160, () => Math.PI / 2, TR, { l: 9 }); poils(g, patte, [Math.min(X(0), X(40)), 252, Math.max(X(0), X(40)), 290], 100, () => Math.PI / 2, TN, { l: 7 });
    for (const k of [13, 24]) courbe(g, `M${X(k)} 278 Q${X(k + 1)} 284 ${X(k)} 289`, "rgba(10,4,0,.65)", 1.8);
  }
  // écharpe tricotée : pan rayé puis tour de cou
  const mailles = (d, x0, y0, x1, y1, rot = 0) => dansForme(g, d, () => { for (let y = y0; y < y1; y += 5) for (let x = x0; x < x1; x += 6) { const yy = y + rot * (x - 200) * (x - 200); trait(g, [[x, yy], [x + 3, yy + 3.600]], "rgba(255,255,255,.34)", 1.500); trait(g, [[x + 6, yy], [x + 3, yy + 3.600]], "rgba(0,40,44,.32)", 1.500); } });
  const pan = "M150 172 L186 176 C188 200 184 222 178 244 L136 238 C146 214 150 196 150 172 Z";
  for (let k = 0; k < 7; k++) { trait(g, [[140 + k * 6, 239 + k * .8], [137 + k * 6.300, 253 + k * .8]], "#0f5f60", 5); trait(g, [[140 + k * 6, 239 + k * .8], [137 + k * 6.300, 252 + k * .8]], k % 2 ? "#fff0d0" : "#35b0a6", 3.400); }
  vol(g, pan, "#1f9a94", { flou: 10, creux: "rgba(0,40,44,.6)" }); dansForme(g, pan, () => { for (const y of [192, 212, 231]) courbe(g, `M130 ${y} Q160 ${y + 5} 192 ${y + 5}`, "#fff0d0", 8); }); mailles(pan, 130, 170, 192, 250); ombreInterne(g, new Path2D(pan), "rgba(0,40,44,.5)", 9, -2, -3);
  const tour = "M142 150 C160 172 240 172 258 150 C268 158 268 176 256 184 C232 198 168 198 144 184 C132 176 132 158 142 150 Z";
  g.save(); g.shadowColor = "rgba(50,14,0,.6)"; g.shadowBlur = 9; g.shadowOffsetY = 5; remplir(g, tour, "#1f9a94"); g.restore();
  vol(g, tour, lineaire(g, 0, 156, 0, 196, ["#4fc8bc", "#1f9a94", "#0c5f60"]), { flou: 10, creux: "rgba(0,40,44,.6)" }); dansForme(g, tour, () => { for (const x of [148, 172, 200, 228, 252]) { const k = (x - 200) / 52; courbe(g, `M${x} 148 Q${x + k * 6} 172 ${x - k * 6} 200`, "#fff0d0", 9); } }); mailles(tour, 128, 158, 272, 204, -.0035); ombreInterne(g, new Path2D(tour), "rgba(0,40,44,.55)", 10, -2, -5);
  // oreilles
  for (const s of [-1, 1]) {
    const X = x => 200 + s * x, oreille = `M${X(20)} 58 C${X(34)} 36 ${X(54)} 20 ${X(74)} 13 C${X(84)} 34 ${X(82)} 62 ${X(66)} 88 Z`;
    vol(g, oreille, lineaire(g, X(20), 80, X(74), 14, ["#d0602a", "#ee8444", "#f29a58"]), o);
    dansForme(g, oreille, () => remplir(g, `M${X(84)} 8 L${X(48)} 20 L${X(56)} 32 L${X(62)} 27 L${X(68)} 38 L${X(75)} 34 L${X(88)} 46 Z`, "#33201a"));
    remplir(g, `M${X(38)} 62 C${X(46)} 46 ${X(58)} 34 ${X(68)} 30 C${X(74)} 46 ${X(72)} 64 ${X(62)} 78 Z`, lineaire(g, X(40), 70, X(70), 30, ["#fff3e2", "#f8cbb0", "#dd9478"]));
    poils(g, `M${X(38)} 62 C${X(46)} 46 ${X(58)} 34 ${X(68)} 30 C${X(74)} 46 ${X(72)} 64 ${X(62)} 78 Z`, [Math.min(X(36), X(76)), 28, Math.max(X(36), X(76)), 80], 70, () => -Math.PI / 2 + s * .5, ["#ffffff", "#fff0dc"], { l: 13 });
  }
  // tête
  const tete = "M200 46 C232 44 256 56 268 80 C276 98 288 112 304 124 C288 130 276 142 262 152 C244 166 222 172 200 172 C178 172 156 166 138 152 C124 142 112 130 96 124 C112 112 124 98 132 80 C144 56 168 44 200 46 Z";
  g.save(); g.shadowColor = "rgba(50,14,0,.6)"; g.shadowBlur = 10; g.shadowOffsetY = 5; remplir(g, tete, "#d0602a"); g.restore();
  vol(g, tete, radial(g, 180, 74, 8, 200, 112, 104, ROUX), o); poils(g, tete, [96, 44, 304, 174], 1300, (x, y) => Math.atan2(y - 124, x - 200), TR, { l: 10 });
  const masqueB = "M200 116 C208 104 222 108 236 116 C258 126 284 126 304 124 C288 130 276 142 262 152 C244 166 222 172 200 172 C178 172 156 166 138 152 C124 142 112 130 96 124 C116 126 142 126 164 116 C178 108 192 104 200 116 Z";
  g.save(); g.clip(new Path2D(tete)); remplir(g, masqueB, radial(g, 190, 130, 6, 200, 140, 100, ["#ffffff", "#fff6e8", "#ecd6ba"])); g.restore(); poils(g, masqueB, [96, 104, 304, 172], 700, (x, y) => Math.atan2(y - 128, x - 200), TB, { l: 10, a: .8 }); ombreInterne(g, new Path2D(tete), "rgba(90,24,0,.45)", 14, -2, -5);
  // flamme claire du front
  poils(g, "M200 56 C208 70 208 90 200 104 C192 90 192 70 200 56 Z", [190, 54, 210, 106], 60, () => -Math.PI / 2, ["#ffd9a8", "#ffe9c8"], { l: 10, a: .8 });
  // yeux en boutons de verre, sourcils, joues
  for (const s of [-1, 1]) {
    const x = 200 + s * 37;
    ellipse(g, x, 105, 14.500, 16, "rgba(70,24,4,.55)"); ellipse(g, x, 104, 12.500, 14, "#1a0e0a"); ellipse(g, x, 106, 10.500, 11.500, radial(g, x, 114, 1, x, 106, 13, ["#f0a850", "#9a5418", "#3a1a08"])); ellipse(g, x, 104, 6, 7.500, "#0e0604");
    ellipse(g, x - 4, 97.500, 4, 4.800, "#ffffff"); ellipse(g, x + 4, 111, 2, 2.300, "rgba(255,255,255,.9)");
    courbe(g, `M${x - 11} ${84 + (s < 0 ? 2 : -2)} Q${x} 78 ${x + 11} ${84 + (s < 0 ? -2 : 2)}`, "rgba(110,40,8,.6)", 3);
    ellipse(g, 200 + s * 62, 134, 12, 7, "rgba(244,120,96,.35)");
    for (const k of [0, 1, 2]) ellipse(g, 200 + s * (20 + k * 7), 141 + (k % 2) * 5, 1.200, 1.200, "rgba(120,70,40,.7)");
  }
  // truffe et sourire brodé
  courbe(g, "M200 136 V148 M200 148 C194 158 182 158 177 150 M200 148 C206 158 218 158 223 150", "rgba(255,255,255,.8)", 4.500); courbe(g, "M200 136 V148 M200 148 C194 158 182 158 177 150 M200 148 C206 158 218 158 223 150", "#5a2c18", 2.600);
  vol(g, "M185 124 C188 116 212 116 215 124 C216 132 206 140 200 140 C194 140 184 132 185 124 Z", radial(g, 195, 121, 1, 200, 128, 17, ["#7a6058", "#2c1a18", "#120808"]), { flou: 4, clair: null }); ellipse(g, 195, 122, 5, 2.400, "rgba(255,255,255,.8)", -.15);
  // pièce de tissu cousue sur la cuisse
  g.save(); g.translate(258, 240); g.rotate(.2); vol(g, rr(-11, -11, 22, 22, 3), "#f3c65e", { flou: 4 }); for (const k of [-5, 1, 7]) { trait(g, [[k, -10], [k, 10]], "rgba(200,70,50,.6)", 1.600); trait(g, [[-10, k], [10, k]], "rgba(200,70,50,.6)", 1.600); } couture(g, rr(-9, -9, 18, 18, 2), "#fff8e6", 1.200, [3, 2.500]); g.restore();
}
const refletsRenard = g => { reflet(g, 176, 66, 26, 9, .3, -.3); };

// ------------------------------------------------------------------ Tapisserie au cerf
function fleurette(g, x, y, r, c, coeur = "#f3c65e", n = 5) { for (let k = 0; k < n; k++) { const a = k * Math.PI * 2 / n - 1.57; ellipse(g, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .48, r * .4, c, a); } ellipse(g, x, y, r * .34, r * .34, coeur); }
const feuilleT = (g, x, y, l, a, c) => { g.save(); g.translate(x, y); g.rotate(a); remplir(g, `M0 0 Q${l * .45} ${-l * .36} ${l} 0 Q${l * .45} ${l * .36} 0 0 Z`, c); trait(g, [[1, 0], [l * .85, 0]], "rgba(20,40,20,.35)", .8); g.restore(); };
function tapisserie(g) {
  // tringle tournée, embouts en laiton
  vol(g, rr(24, 17, 352, 13, 6), lineaire(g, 0, 17, 0, 30, ["#c08048", "#8a4e24", "#45200a"]), { flou: 5 });
  for (const s of [-1, 1]) { const x = 200 + s * 172; vol(g, rr(x - s * 8 - 5, 13, 10, 21, 4), orV(g, 13, 34), { flou: 3 }); bouleOr(g, x + s * 3, 23.5, 11); bouleOr(g, x + s * 14, 23.5, 4.5); }
  // franges nouées
  for (let k = 0; k < 24; k++) {
    const x = 52 + k * 12.87, c = [["#f6e2b4", "#d9b878", "#9a7238"], ["#d8564a", "#a82c30", "#66121c"]][k % 2];
    remplir(g, `M${x - 3} 244 H${x + 3} L${x + 6.6} 283 Q${x} 288 ${x - 6.6} 283 Z`, lineaire(g, x - 6, 0, x + 6, 0, c));
    for (const j of [-2, -.7, .7, 2]) trait(g, [[x + j, 262], [x + j * 2.7, 283]], "rgba(50,16,6,.4)", .9);
    ellipse(g, x, 259, 4.6, 3.6, c[2]); ellipse(g, x - .4, 258.2, 4, 2.8, c[0]);
  }
  // toile et passants
  for (let k = 0; k < 8; k++) { const x = 54 + k * 41.700; vol(g, rr(x - 9, 12, 18, 34, 5), lineaire(g, 0, 12, 0, 44, ["#e06a58", "#b43338", "#6e1420"]), { flou: 6 }); for (const j of [-5, 5]) trait(g, [[x + j, 15], [x + j, 40]], "#ecc468", 1.2); }
  const toile = "M44 38 Q120 34 200 38 Q280 42 356 38 L357 252 Q280 257 200 253 Q120 249 43 252 Z";
  vol(g, toile, "#9c2630", { flou: 10 });
  dansForme(g, toile, () => {
    // bordure : rinceau de fleurs sur fond grenat
    const cadre = (o, c, e) => { g.strokeStyle = c; g.lineWidth = e; g.strokeRect(44 + o, 38 + o, 312 - 2 * o, 215 - 2 * o); };
    cadre(3, "#e6bd62", 3); cadre(6, "#3a0c16", 1.4); cadre(25, "#3a0c16", 5); cadre(25, "#e6bd62", 2.8);
    const tour = (n, axe, fixe, a0, l) => { const pts = []; for (let k = 0; k <= n * 8; k++) { const t = k / (n * 8), q = a0 + t * l, o = Math.sin(t * n * Math.PI) * 5; pts.push(axe ? [fixe + o, q] : [q, fixe + o]); } trait(g, pts, "#5f9a5a", 2); for (let k = 0; k < n; k++) { const q = a0 + (k + .5) / n * l, s = k % 2 ? -1 : 1, [x, y] = axe ? [fixe - s * 1, q] : [q, fixe - s * 1]; feuilleT(g, x, y, 9, (axe ? 0 : Math.PI / 2) + (s > 0 ? Math.PI : 0) + .7, "#86b86a"); feuilleT(g, x, y, 9, (axe ? 0 : Math.PI / 2) + (s > 0 ? Math.PI : 0) - .7, "#5f9a5a"); fleurette(g, x, y, 6.4, ["#fbe6c0", "#f2a24a", "#f08a8a", "#8fc4d8"][k % 4], k % 4 === 1 ? "#7a2a1a" : "#e2a02c"); } };
    tour(11, 0, 53.500, 72, 256); tour(11, 0, 237, 72, 256); tour(7, 1, 59.500, 68, 156); tour(7, 1, 340.500, 68, 156);
    for (const [x, y] of [[59.500, 53.500], [340.500, 53.500], [59.500, 237], [340.500, 237]]) { fleurette(g, x, y, 10.500, "#fbe6c0", "#e2a02c", 8); ellipse(g, x, y, 2, 2, "#9c2630"); }
    // champ bleu nuit, prairie
    g.save(); g.beginPath(); g.rect(71, 65, 258, 161); g.clip();
    g.fillStyle = lineaire(g, 0, 65, 0, 226, ["#1b3c52", "#25505a", "#2c5a4c", "#204636"]); g.fillRect(60, 60, 280, 170);
    remplir(g, "M71 198 Q110 184 150 194 Q200 204 250 192 Q300 182 329 194 V226 H71 Z", "#2f6a48"); remplir(g, "M71 212 Q130 200 190 210 Q260 220 329 208 V226 H71 Z", "#3f7f50");
    // arbres
    const arbre = (x, y, h, tons, fruits) => {
      remplir(g, `M${x - 6} ${y} C${x - 3} ${y - h * .3} ${x - 4} ${y - h * .4} ${x - 3} ${y - h * .6} H${x + 3} C${x + 4} ${y - h * .4} ${x + 3} ${y - h * .3} ${x + 7} ${y} Z`, "#7a4a28"); trait(g, [[x - 2, y - 3], [x - 1, y - h * .5]], "#c08850", 1.4);
      const amas = [[0, -.98, .2], [-.2, -.84, .2], [.21, -.83, .2], [-.31, -.64, .19], [.31, -.63, .19], [0, -.68, .24], [-.15, -.5, .16], [.16, -.5, .16]];
      for (const [dx, dy, r] of amas) { ellipse(g, x + dx * h, y + dy * h + 2, r * h, r * h * .86, "#0f2a26"); ellipse(g, x + dx * h, y + dy * h, r * h * .95, r * h * .8, tons[0]); }
      const rand = hasard(x); for (const [dx, dy, r] of amas) for (let k = 0; k < 13; k++) { const a = rand() * 6.300, q = Math.sqrt(rand()) * r * h * .85; feuilleT(g, x + dx * h + Math.cos(a) * q - 3, y + dy * h + Math.sin(a) * q * .85, 7, -.9 + Math.cos(a) * .9, tons[1 + Math.floor(rand() * 3)]); }
      for (const [dx, dy] of [[-.2, -.86], [.12, -1.02], [.3, -.74], [-.34, -.6], [.02, -.72], [.2, -.52], [-.1, -.5]]) { ellipse(g, x + dx * h + .5, y + dy * h + 1, 3.800, 3.800, "rgba(10,20,20,.5)"); ellipse(g, x + dx * h, y + dy * h, 3.500, 3.500, fruits); ellipse(g, x + dx * h - 1, y + dy * h - 1.200, 1.200, 1, "rgba(255,255,255,.6)"); }
    };
    arbre(102, 204, 112, ["#2f6a3c", "#4f8f4a", "#7fb45a", "#a8c86a"], "#f0a03a"); arbre(299, 202, 116, ["#2a6250", "#3f8a6a", "#6fb088", "#a0cc98"], "#e2503e");
    // mille-fleurs
    const rand = hasard(23), pose = [];
    for (let k = 0; k < 900 && pose.length < 54; k++) {
      const x = 76 + rand() * 248, y = 152 + rand() * 66;
      if (pose.some(([a, b]) => Math.hypot(a - x, b - y) < 13)) continue;
      if (x > 136 && x < 268 && y > 70 && y < 212 && !(y > 184 && x > 182 && x < 236)) continue;
      if (Math.hypot(x - 102, (y - 126) * .9) < 44 || Math.hypot(x - 299, (y - 122) * .9) < 45) continue;
      pose.push([x, y]);
      const c = ["#fbe6c0", "#f08a8a", "#f2c04c", "#a8cfe8", "#e2604a", "#d8a8e0"][pose.length % 6];
      trait(g, [[x, y], [x + 1, y + 9]], "#7fb45a", 1.200); feuilleT(g, x + .8, y + 7, 6, -.5, "#8fc06a"); feuilleT(g, x + .8, y + 8, 6, Math.PI + .5, "#6aa258"); fleurette(g, x, y, 4.600, c, c === "#f2c04c" ? "#a8432a" : "#f3c65e");
    }
    // lapin blanc et oiseau
    ellipse(g, 132, 212, 10, 7, "#f3e6d0"); ellipse(g, 122, 206, 5.500, 5, "#fbf2e2"); feuilleT(g, 123, 203, 12, -1.150, "#f3e6d0"); feuilleT(g, 125, 204, 12, -.8, "#dcc8a8"); ellipse(g, 141, 211, 3.200, 3, "#ffffff"); ellipse(g, 120, 205, 1, 1.200, "#2a1608"); ellipse(g, 127, 217, 6, 2.200, "#fbf2e2");
    ellipse(g, 262, 88, 8, 5, "#e2604a", -.35); ellipse(g, 254.500, 84, 4, 3.600, "#e2604a"); remplir(g, "M251 83.500 L246 85 L251 86.500 Z", "#f2c04c"); feuilleT(g, 261, 87, 12, -.7, "#fbe6c0"); feuilleT(g, 268, 90, 12, .35, "#a8323a"); ellipse(g, 253.500, 83.300, .9, .9, "#1a0c06");
    // cerf
    g.save(); g.translate(202, 224); g.scale(.86, .86); g.translate(-202, -222);
    const bois = (d, e, c) => { courbe(g, d, "#3a1c0c", e + 2.600); courbe(g, d, c, e); };
    const loin = "M163 93 C157 80 146 76 147 50 M157 81 C150 82 144 80 140 74 M148 66 C142 66 136 62 134 55 M147 57 C152 54 156 50 156 44", pres = "M168 92 C174 80 190 78 190 50 M173 84 C168 80 164 76 165 68 M186 70 C180 66 177 62 178 54 M190 60 C196 58 201 53 202 46";
    bois(loin, 3.400, "#c9a266"); 
    for (const [d, h] of [["M172 164 C162 172 152 178 148 184 L152 202 L159 200 L157 186 C166 184 178 180 186 174 Z", [[151, 200], [160, 198], [161, 205], [152, 207]]], ["M234 164 L250 172 C246 182 240 190 239 196 L242 214 L233 215 L230 196 C230 184 228 176 234 164 Z", [[232, 213], [242, 212], [243, 219], [231, 220]]]]) { remplir(g, d, "#8a4a22"); courbe(g, d, "#3a1c0c", 1.300); remplir(g, ligne(h) + " Z", "#2a1408"); }
    const cerf = "M161 94 C155 95 149 100 141 106 C136 109 136 115 141 117 C148 119 155 117 161 118 C165 126 165 136 163 145 C161 153 163 161 169 167 C172 172 173 176 173 181 L171 198 L172 214 L170 222 H180 L181 212 L181 197 C184 187 187 181 191 175 C207 179 226 177 238 169 C243 176 249 182 250 189 L246 201 L249 214 L247 222 H257 L258 212 L256 202 L263 189 C265 178 263 168 265 156 C267 141 260 132 246 131 C226 129 208 133 196 128 C187 121 183 107 177 97 C172 92 166 92 161 94 Z";
    remplir(g, cerf, lineaire(g, 150, 96, 240, 200, ["#eab271", "#c8793a", "#a4582a", "#7e3c1a"]));
    g.save(); g.clip(new Path2D(cerf));
    courbe(g, "M165 124 C167 138 163 148 167 160 C174 174 182 166 192 174 C210 180 228 176 240 168", "#f6dcae", 7); ellipse(g, 262, 146, 6, 10, "#fbeed2"); courbe(g, "M196 129 C212 134 232 130 252 134", "rgba(255,226,170,.6)", 3);
    for (const [x, y] of [[212, 142], [224, 146], [236, 141], [246, 149], [218, 154], [232, 156], [205, 150], [200, 140], [243, 160]]) ellipse(g, x, y, 2.200, 1.800, "#fbe6c0");
    courbe(g, "M240 144 C232 154 232 164 240 170 M184 140 C178 150 180 164 188 172", "rgba(90,40,14,.5)", 1.600); for (const [x, y] of [[166, 217], [244, 217]]) { g.fillStyle = "#2a1408"; g.fillRect(x, y, 18, 8); }
    ellipse(g, 141, 113, 6, 5, "#fbe6c0"); ellipse(g, 138, 109.500, 3, 2.600, "#2a1408"); g.restore();
    courbe(g, cerf, "#3a1c0c", 1.700); ellipse(g, 156, 102, 2.300, 2.500, "#1a0c06"); ellipse(g, 155.300, 101.200, .8, .8, "#fff"); courbe(g, "M152 99 Q156 96.500 160 99.500", "#3a1c0c", 1.100);
    remplir(g, "M172 97 C180 86 192 84 199 89 C193 98 184 102 175 102 Z", "#a4582a"); remplir(g, "M176 97 C183 90 190 88 195 90 C190 96 184 99 178 100 Z", "#f2c8a0"); courbe(g, "M172 97 C180 86 192 84 199 89 C193 98 184 102 175 102 Z", "#3a1c0c", 1.300);
    bois(pres, 3.800, "#ecc888");
    // collier de fleurs
    for (let k = 0; k < 6; k++) fleurette(g, 166 + k * 4.600, 140 - k * 2.700 + Math.sin(k / 5 * Math.PI) * 5, 4, ["#fbe6c0", "#f08a8a", "#a8cfe8"][k % 3]);
    g.restore(); g.restore();
    // point de tapisserie : côtes horizontales et chaîne
    for (let y = 37; y < 256; y += 2.500) { g.fillStyle = "rgba(20,6,0,.17)"; g.fillRect(40, y, 320, .9); g.fillStyle = "rgba(255,244,214,.09)"; g.fillRect(40, y + 1, 320, .8); }
    for (let x = 42; x < 360; x += 4) { g.fillStyle = "rgba(20,6,0,.09)"; g.fillRect(x, 34, .9, 224); }
    motif(g, fibres(4, 900, 7), { alpha: .35 });
    // ondulations du tissu suspendu
    for (let k = 0; k < 7; k++) { const x = 75 + k * 41.700; g.fillStyle = lineaire(g, x - 21, 0, x + 21, 0, ["rgba(255,240,210,.1)", "rgba(20,0,0,.16)", "rgba(255,240,210,.1)"]); g.fillRect(x - 21, 34, 42, 224); }
    g.fillStyle = lineaire(g, 0, 36, 0, 62, ["rgba(20,0,0,.4)", "rgba(20,0,0,0)"]); g.fillRect(40, 34, 320, 28);
  });
}

// ------------------------------------------------------------------ Manège miniature
// Cheval de bois au galop, tête à gauche.
function chevalBois(g, x, y, s, [robe, crin, selle]) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const jambe = (pts, c) => { const [a, b, d] = pts; courbe(g, ligne(pts), "rgba(60,24,10,.75)", 8.4); trait(g, [a, b], c, 7); trait(g, [b, d], c, 5.2); ellipse(g, d[0], d[1], 4, 3.4, "#d99b2c"); cercle(g, d[0], d[1], 3.6, "rgba(60,24,10,.7)", 1); };
  jambe([[-10, 6], [-26, 6], [-30, 18]], robe[2]); jambe([[26, 4], [32, 18], [46, 24]], robe[2]);
  vol(g, "M33 -8 C46 -18 60 -6 56 8 C55 14 58 18 62 20 C50 24 44 12 42 4 C40 0 36 0 33 0 Z", crin[1], { flou: 5, clair: "rgba(255,255,255,.5)" }); courbe(g, "M38 -7 C50 -8 50 6 54 16", crin[0], 1.6);
  const corps = "M-22 -8 C-28 -16 -30 -22 -33 -27 C-36 -22 -40 -20 -44 -18 C-50 -16 -55 -20 -53 -26 C-50 -34 -44 -42 -37 -47 L-35 -56 L-28 -48 C-17 -45 -9 -32 -3 -19 C5 -13 14 -15 22 -15 C34 -15 39 -5 36 5 C34 13 26 15 20 13 C10 11 0 14 -9 13 C-20 11 -26 1 -22 -8 Z";
  vol(g, corps, radial(g, -10, -14, 2, 2, 0, 48, robe), { flou: 9, contour: "rgba(60,24,10,.75)", e: 1.4 });
  jambe([[-15, 6], [-24, 17], [-38, 16]], robe[1]); jambe([[28, 6], [40, 14], [50, 10]], robe[1]);
  // crinière en vagues
  vol(g, "M-36 -50 C-22 -58 -10 -46 -10 -40 C-2 -38 0 -30 -2 -27 C4 -24 4 -16 0 -12 C-6 -10 -10 -14 -10 -19 C-17 -20 -19 -26 -18 -30 C-25 -32 -28 -38 -27 -42 C-31 -43 -35 -46 -36 -50 Z", crin[1], { flou: 5, clair: "rgba(255,255,255,.5)" });
  for (const d of ["M-28 -49 C-20 -46 -14 -42 -13 -36", "M-20 -38 C-12 -36 -8 -32 -7 -26", "M-12 -26 C-6 -24 -3 -20 -3 -15"]) courbe(g, d, crin[0], 1.5);
  // selle et tapis
  const tapis = "M-6 -17 C2 -13 14 -15 23 -15 C26 -6 24 4 21 9 C12 12 2 11 -5 9 C-9 0 -9 -8 -6 -17 Z"; vol(g, tapis, lineaire(g, 0, -17, 0, 11, selle), { flou: 5 }); courbe(g, "M-5 7 C2 9.500 12 10 21 7", "#ffdf86", 2.4); courbe(g, "M-3.500 -13 C-6 -6 -6 0 -3 5", "#ffdf86", 1.2);
  vol(g, "M-4 -20 C-2 -14 14 -13 20 -20 C24 -21 24 -14 20 -11 C12 -7 2 -7 -4 -11 C-8 -14 -7 -21 -4 -20 Z", lineaire(g, 0, -21, 0, -7, ["#fff2bc", "#e0a638", "#8a520e"]), { flou: 3 });
  fleurette(g, 8, 2, 5, "#fff6e6", "#f3c65e");
  // bride, œil, naseau, pompon
  courbe(g, "M-33 -27 L-39 -44 M-50 -32 C-46 -29 -43 -25 -42 -19 M-46 -28 C-30 -22 -18 -20 -5 -13", "#c4283a", 2); ellipse(g, -36, -36, 2.6, 2.6, "#ffdf86");
  courbe(g, "M-23 -7 C-16 0 -12 6 -8 13", "#c4283a", 2.4); ellipse(g, -17, -1, 3.2, 3.2, "#ffdf86");
  ellipse(g, -42, -36, 2.1, 2.7, "#1c0e08"); ellipse(g, -42.6, -37, .8, .9, "#fff"); ellipse(g, -51, -25, 1.1, .9, "#7a3a2a"); courbe(g, "M-51 -20.500 Q-48 -19 -46 -20.500", "#7a3a2a", 1);
  vol(g, "M-34 -52 C-42 -58 -40 -68 -32 -70 C-34 -64 -26 -62 -29 -52 Z", selle[0], { flou: 3 });
  g.restore();
}
function barreTorse(g, x, y0, y1, l = 5) {
  g.save(); g.fillStyle = "rgba(60,24,0,.7)"; g.fillRect(x - l / 2 - .8, y0, l + 1.6, y1 - y0); g.fillStyle = orH(g, x - l / 2, x + l / 2); g.fillRect(x - l / 2, y0, l, y1 - y0);
  g.beginPath(); g.rect(x - l / 2, y0, l, y1 - y0); g.clip(); for (let y = y0 - 6; y < y1; y += 6) trait(g, [[x - l, y + 5], [x + l, y]], "rgba(110,54,4,.65)", 1.5); g.restore();
}
const ampoule = (g, x, y, r) => { ellipse(g, x, y, r * 2.1, r * 2.1, radial(g, x, y, 0, x, y, r * 2.1, ["rgba(255,240,170,.75)", "rgba(255,220,120,0)"])); boule(g, x, y, r, ["#ffffff", "#fff6c4", "#ffd25a", "#d08a1c"], "rgba(110,54,4,.7)"); };
function manege(g) {
  const e = (t, l, yb, h) => [200 + Math.sin(t) * l, yb + Math.cos(t) * h];
  // socle : marche en or, tambour peint, plancher
  vol(g, "M44 262 Q200 292 356 262 L360 272 Q358 282 344 283 Q200 296 56 283 Q42 282 40 272 Z", orH(g, 40, 360), { flou: 7 });
  const tambour = "M52 228 V262 Q200 294 348 262 V228 Z"; vol(g, tambour, lineaire(g, 50, 0, 350, 0, ["#7e1c38", "#e2566a", "#f58a94", "#d8445c", "#6e1430"]), { flou: 10 });
  dansForme(g, tambour, () => {
    for (let k = -4; k <= 4; k++) {
      const t = k * .33, [x, y] = e(t, 146, 241, 14), q = Math.cos(t);
      g.save(); g.translate(x, y); g.scale(Math.max(.3, q), 1);
      vol(g, "M-18 -8 Q-18 -11 -14 -11 H14 Q18 -11 18 -8 V8 Q18 11 14 11 H-14 Q-18 11 -18 8 Z", k % 2 ? "#fff3da" : "#2f8f98", { flou: 5, contour: "#e6b148", e: 2.4 });
      if (k % 2) { fleurette(g, 0, 0, 6.5, "#e2566a", "#f3c65e"); feuilleT(g, 6, 2, 8, .2, "#5fae78"); feuilleT(g, -6, 2, 8, Math.PI - .2, "#5fae78"); } else { voluteOr(g, -7, 1, 5, 0, 1, 1.6, 1.2); voluteOr(g, 7, 1, 5, Math.PI, -1, 1.6, 1.2); ellipse(g, 0, -1, 2.4, 3.4, "#ffdf86"); }
      g.restore();
    }
  });
  filOr(g, "M52 262 Q200 294 348 262", 4);
  vol(g, ovale(200, 228, 150, 19), lineaire(g, 50, 0, 350, 0, ["#8a5228", "#d8a060", "#f0c080", "#c88a4a", "#7a441c"]), { flou: 8 });
  dansForme(g, ovale(200, 228, 148, 18), () => { for (let k = -14; k <= 14; k++) trait(g, [[200 + k * 6, 208], [200 + k * 13, 250]], "rgba(80,36,8,.4)", 1.200); ellipse(g, 200, 220, 74, 9, "rgba(60,20,0,.35)"); });
  // fond du manège : tentures et miroirs
  const interieur = "M62 100 H338 V226 Q200 206 62 226 Z"; g.save(); g.shadowColor = "transparent"; remplir(g, interieur, lineaire(g, 62, 0, 338, 0, ["#2a1030", "#5a2450", "#8a3a62", "#5a2450", "#2a1030"])); g.restore();
  dansForme(g, interieur, () => {
    for (let k = -9; k <= 9; k++) { const x = 200 + Math.sin(k * .165) * 138; g.fillStyle = lineaire(g, x - 8, 0, x + 8, 0, ["rgba(20,0,20,.4)", "rgba(255,170,190,.22)", "rgba(20,0,20,.35)"]); g.fillRect(x - 8, 100, 16, 130); }
    for (const [x, l] of [[158, 18], [200, 26], [242, 18]]) { const d = `M${x - l} 214 V142 Q${x - l} ${120} ${x} ${116} Q${x + l} ${120} ${x + l} 142 V214 Z`; vol(g, d, lineaire(g, x - l, 116, x + l, 214, ["#7fb4c0", "#3f7a90", "#2a5570", "#5f9ab0"]), { flou: 8, contour: "#dda53a", e: 4 }); trait(g, [[x - l * .4, 196], [x + l * .3, 140]], "rgba(220,244,250,.4)", 4); trait(g, [[x - l * .05, 198], [x + l * .5, 152]], "rgba(220,244,250,.3)", 2); }
    g.fillStyle = radial(g, 200, 130, 6, 200, 150, 150, ["rgba(255,220,140,.25)", "rgba(255,200,120,.08)", "rgba(20,0,20,.35)"]); g.fillRect(60, 96, 280, 134);
  });
  // trois chevaux de bois
  const B = [["#ffffff", "#fbf0e2", "#d9bfa2"], ["#fff6da", "#f2c04c"], ["#ff8a94", "#d8344e", "#8a1230"]], C = [["#ffe6c4", "#e8b07a", "#b0703c"], ["#fffaf0", "#f6e2c0"], ["#7fe0d8", "#1f9a9a", "#0c5560"]], D = [["#e8e2f4", "#c2b4dc", "#8a76b0"], ["#fff0f6", "#f0a0c0"], ["#ffe08a", "#e8a030", "#9a5c10"]];
  for (const s of [-1, 1]) barreTorse(g, 200 + s * 136, 104, 236, 7);
  for (const [x, y, k, c] of [[95, 190, .78, C], [308, 190, .78, D], [201, 189, .96, B]]) { ellipse(g, x, y + (k > .9 ? 51 : 43), 34 * k, 5, "rgba(60,20,0,.35)"); barreTorse(g, x + 7 * k, 108, y + (k > .9 ? 51 : 43), 5.500); chevalBois(g, x, y, k, c); barreTorse(g, x + 7 * k, 108, y - 19 * k, 5.500); bouleOr(g, x + 7 * k, y - 19 * k, 3.600); }
  // toit rayé
  const toit = "M36 104 C92 92 160 66 188 38 H212 C240 66 308 92 364 104 Q200 140 36 104 Z";
  g.save(); g.shadowColor = "rgba(40,0,20,.6)"; g.shadowBlur = 12; g.shadowOffsetY = 8; remplir(g, toit, "#d8445c"); g.restore();
  dansForme(g, toit, () => {
    const n = 14; for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + k * Math.PI / n, b = a + Math.PI / n, P = t => [200 + Math.sin(t) * 166, 104 + Math.cos(t) * 20], [x0, y0] = P(a), [x1, y1] = P(b), c = t => `${200 + Math.sin(t) * 62} ${84 + Math.cos(t) * 4}`, d = `M${200 + Math.sin(a) * 11} 36 Q${c(a)} ${x0} ${y0} L${x1} ${y1} Q${c(b)} ${200 + Math.sin(b) * 11} 36 Z`;
      remplir(g, d, lineaire(g, 0, 36, 0, 124, k % 2 ? ["#fff8e6", "#ffeccb", "#e6c79a"] : ["#f58a94", "#e2465e", "#a81c3a"])); courbe(g, `M${200 + Math.sin(a) * 11} 36 Q${c(a)} ${x0} ${y0}`, "rgba(90,20,20,.45)", 1.300);
    }
    g.fillStyle = lineaire(g, 36, 0, 364, 0, ["rgba(50,0,30,.5)", "rgba(255,255,255,.0)", "rgba(255,255,255,.28)", "rgba(255,255,255,0)", "rgba(50,0,30,.5)"]); g.fillRect(30, 30, 340, 110);
  });
  courbe(g, toit, "rgba(80,16,16,.6)", 1.300);
  // lambrequin festonné et ampoules
  let lam = "M34 101 Q200 137 366 101 L364 121"; const nf = 13; for (let k = nf - 1; k >= 0; k--) { const x1 = 36 + 328 * k / nf, x0 = 36 + 328 * (k + 1) / nf, y = x => 121 + 18 * (1 - ((x - 200) / 164) ** 2); lam += ` Q${(x0 + x1) / 2} ${y((x0 + x1) / 2) + 15} ${x1} ${y(x1)}`; } lam += " Z";
  g.save(); g.shadowColor = "rgba(40,0,20,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 5; remplir(g, lam, "#2f8f98"); g.restore();
  vol(g, lam, lineaire(g, 34, 0, 366, 0, ["#0f4a54", "#2f9aa0", "#6fd0cc", "#2f9aa0", "#0f4a54"]), { flou: 7 });
  dansForme(g, lam, () => { courbe(g, lam, "#ffdf86", 4); for (let k = 0; k < nf; k++) { const x = 36 + 328 * (k + .5) / nf, y = 125 + 18 * (1 - ((x - 200) / 164) ** 2); ellipse(g, x, y, 5, 5.500, "#fff3da"); ellipse(g, x, y, 2.600, 3, "#e2465e"); } });
  filOr(g, "M34 101 Q200 137 366 101", 7);
  for (let k = 0; k < 17; k++) { const t = (k + .5) / 17, x = 34 + 332 * t, y = 101 + 36 * 2 * t * (1 - t); ampoule(g, x, y, 4); }
  // faîtage : couronnement en or, boule et fanion
  vol(g, "M183 42 Q200 50 217 42 L211 28 H189 Z", orH(g, 183, 217), { flou: 4 });
  vol(g, "M204 13 C216 9 226 19 240 13 L236 21 L241 28 C228 32 216 23 204 28 Z", lineaire(g, 204, 0, 240, 0, ["#f58a94", "#d8344e", "#a81c3a"]), { flou: 4 });
  barreTorse(g, 202, 12, 30, 4); bouleOr(g, 202, 13, 4.500); boule(g, 200, 29, 8, ["#fffbe0", "#ffdf86", "#d99b2c", "#7e480a"]);
}
const refletsManege = g => { reflet(g, 150, 84, 26, 5, .5, -.35); };

// ------------------------------------------------------------------ Harpe dorée
const bez = (p, n = 60) => { const q = p.match(/-?[\d.]+/g).map(Number), out = [[q[0], q[1]]]; let [x, y] = q; for (let i = 2; i < q.length; i += 6) { for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u ** 3 * x + 3 * u * u * t * q[i] + 3 * u * t * t * q[i + 2] + t ** 3 * q[i + 4], u ** 3 * y + 3 * u * u * t * q[i + 1] + 3 * u * t * t * q[i + 3] + t ** 3 * q[i + 5]]); } x = q[i + 4]; y = q[i + 5]; } return out; };
const yA = (pts, x) => pts.reduce((m, p) => Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m)[1];
function rameau(g, d, c, n, l = 8) { // tige à feuilles et fleurs le long d'une courbe
  const p = bez(d, 40); trait(g, p, c, 1.6);
  for (let k = 1; k < n; k++) { const i = Math.round(k / n * (p.length - 1)), [x, y] = p[i], [u, v] = p[Math.max(0, i - 1)], a = Math.atan2(y - v, x - u); for (const s of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + s * .8); remplir(g, `M0 0 Q${l * .5} ${-l * .34} ${l} 0 Q${l * .5} ${l * .34} 0 0 Z`, c); g.restore(); } }
}
function harpe(g) {
  // cordes : do en rouge, fa en bleu nuit, les autres en boyau clair
  const basConsole = bez("M118 70 C150 66 166 116 210 108 C240 102 262 82 288 98"), table = bez("M140 262 C196 214 262 150 286 92");
  g.fillStyle = "rgba(255,214,150,.1)"; g.fill(new Path2D(ligne([...basConsole, ...[...table].reverse(), [118, 262]]) + " Z"));
  for (let k = 0; k < 18; k++) {
    const x = 126 + k * 8.700, y0 = yA(basConsole, x) - 8, y1 = Math.min(262, yA(table, x) + 8), c = k % 7 === 2 ? ["#ff7a6a", "#d8302c"] : k % 7 === 5 ? ["#7a90e0", "#22347e"] : ["#fffdf2", "#e9d6ac"], e = 2.700 - k * .06;
    trait(g, [[x + 2.400, y0], [x + 2.400, y1]], "rgba(30,10,0,.5)", e); trait(g, [[x, y0], [x, y1]], c[1], e); trait(g, [[x - .4, y0], [x - .4, y1]], c[0], e * .45);
  }
  // caisse de résonance en palissandre peint
  const caisse = "M280 86 L312 90 C308 150 262 222 204 270 L134 272 L138 254 C194 208 258 150 280 86 Z";
  g.save(); g.shadowColor = "rgba(30,10,0,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 4; remplir(g, caisse, "#6a2c18"); g.restore();
  dansForme(g, caisse, () => { g.drawImage(veinesBois("#a8522c"), 0, 0, W, H); g.fillStyle = lineaire(g, 210, 170, 262, 214, ["rgba(255,190,130,.5)", "rgba(120,40,16,.1)", "rgba(40,8,0,.6)"]); g.fillRect(100, 80, 230, 200); });
  vol(g, caisse, "rgba(0,0,0,0)", { flou: 12 });
  dansForme(g, caisse, () => {
    filOr(g, "M282 90 C260 152 196 210 141 257", 3.400); filOr(g, "M307 92 C302 150 258 218 202 266", 2.200);
    rameau(g, "M292 116 C278 164 236 208 186 252", "#ecc060", 11, 9);
    for (const [x, y] of [[286, 134], [268, 168], [244, 200], [214, 230]]) { fleurette(g, x, y, 8, "#fff3da", "#e2a02c"); ellipse(g, x, y, 1.500, 1.500, "#a8322a"); }
  });
  for (let k = 0; k < 18; k++) { const x = 126 + k * 8.700, y = Math.min(261, yA(table, x) + 7); if (y < 260) bouleOr(g, x, y, 2.200); }
  // console sculptée (col de cygne)
  const con = "M104 40 C146 34 164 86 206 80 C238 75 258 50 288 58 C312 64 320 82 312 98 C304 110 288 108 286 98 C262 82 240 102 210 108 C166 116 150 68 104 70 Z";
  g.save(); g.shadowColor = "rgba(30,10,0,.7)"; g.shadowBlur = 9; g.shadowOffsetY = 5; remplir(g, con, "#b87819"); g.restore();
  vol(g, con, lineaire(g, 0, 40, 0, 112, ["#fff2bc", "#eebb4a", "#d0902a", "#a4660e", "#d99b2c"]), { flou: 10 });
  dansForme(g, con, () => { courbe(g, "M112 49 C148 46 164 96 208 89 C240 84 260 60 286 66", "rgba(110,54,4,.6)", 2.400); courbe(g, "M112 51 C148 48 164 98 208 91 C240 86 260 62 286 68", "rgba(255,250,214,.7)", 1.200); });
  voluteOr(g, 297, 82, 14, -2.200, 1, 4.200, 1.500);
  for (let k = 0; k < 18; k++) { const x = 126 + k * 8.700, y = yA(basConsole, x) - 8; ellipse(g, x + .5, y + 1, 3, 3, "rgba(70,30,0,.7)"); ellipse(g, x, y, 2.500, 2.500, k % 7 === 2 ? "#e2503e" : "#fff6cf"); }
  // colonne cannelée, guirlande enroulée
  g.save(); g.shadowColor = "rgba(30,10,0,.6)"; g.shadowBlur = 8; g.shadowOffsetX = 3; g.shadowOffsetY = 3; remplir(g, "M90 60 H118 V256 H90 Z", "#b87819"); g.restore();
  vol(g, "M91 60 H117 L118 256 H90 Z", orH(g, 89, 119), { flou: 5 });
  dansForme(g, "M91 60 H117 L118 256 H90 Z", () => {
    for (const x of [95, 100, 105.500, 111]) { trait(g, [[x, 70], [x, 246]], "rgba(110,54,4,.55)", 2); trait(g, [[x + 1.500, 70], [x + 1.500, 246]], "rgba(255,250,214,.5)", .9); }
    for (let k = 0; k < 5; k++) { const y = 82 + k * 36; courbe(g, `M86 ${y} C98 ${y + 20} 110 ${y + 14} 122 ${y + 30}`, "rgba(50,20,0,.5)", 7); courbe(g, `M86 ${y - 1} C98 ${y + 19} 110 ${y + 13} 122 ${y + 29}`, "#3f8f5a", 4); for (const [x, dy, a] of [[93, 9, .1], [101, 14, 2.600], [109, 17, -.3], [115, 22, 2.800]]) { feuilleT(g, x, y + dy, 9, a, "#5fb474"); } fleurette(g, 104, y + 15, 6.400, k % 2 ? "#fff3da" : "#f08a94", "#f3c65e"); }
  });
  for (const [y, h, l] of [[62, 9, 18], [238, 8, 17], [247, 11, 20]]) vol(g, rr(104 - l, y, l * 2, h, 4), orH(g, 104 - l, 104 + l), { flou: 4 });
  perlage(g, "M88 66.500 H121", 2.600, 4.600);
  // chapiteau : corolle d'acanthe et boule
  const chap = "M88 62 C84 46 74 36 70 26 C80 30 84 24 90 20 C94 26 99 22 104 15 C109 22 114 26 118 20 C124 24 128 30 138 26 C134 36 124 46 120 62 Z";
  g.save(); g.shadowColor = "rgba(30,10,0,.6)"; g.shadowBlur = 7; g.shadowOffsetY = 3; remplir(g, chap, "#b87819"); g.restore(); vol(g, chap, orH(g, 70, 138), { flou: 7 });
  for (const s of [-1, 1]) { courbe(g, `M${104 + s * 12} 60 C${104 + s * 14} 46 ${104 + s * 24} 38 ${104 + s * 29} 30`, "rgba(110,54,4,.65)", 1.800); courbe(g, `M${104 + s * 6} 60 C${104 + s * 6} 44 ${104 + s * 12} 34 ${104 + s * 14} 25`, "rgba(110,54,4,.65)", 1.800); } trait(g, [[104, 60], [104, 22]], "rgba(110,54,4,.55)", 1.600);
  gemme(g, 104, 46, 6, 7.500, EMERAUDE, { monture: 2 });
  // socle et pédales
  for (const x of [140, 160, 180]) { vol(g, rr(x - 7, 262, 14, 9, 4), orV(g, 262, 271), { flou: 3 }); }
  vol(g, "M84 256 H200 Q212 256 214 266 L216 272 H78 L80 264 Q80 256 84 256 Z", lineaire(g, 0, 256, 0, 274, ["#fff2bc", "#e3ab40", "#a4660e"]), { flou: 5 });
  vol(g, "M74 270 H220 Q228 270 228 277 Q228 283 222 283 L220 289 H204 L200 284 H94 L90 289 H74 L72 283 Q66 283 66 277 Q66 270 74 270 Z", orH(g, 64, 230), { flou: 6 });
  perlage(g, "M76 276.500 H219", 3, 6); for (const [x, c] of [[104, RUBIS], [146, SAPHIR], [188, RUBIS]]) gemme(g, x, 264, 5, 4, c, { monture: 1.600 });
}
const refletsHarpe = g => { reflet(g, 100, 150, 2.500, 60, .5); };

// ------------------------------------------------------------------ Lustre en cristal
const GLACE = ["#ffffff", "#f2fafe", "#c4dcea", "#7f9fb6"];
const grain0 = (g, x, y, r) => { ellipse(g, x, y, r + .7, r + .7, "rgba(50,84,110,.75)"); ellipse(g, x, y, r, r, radial(g, x - r * .3, y - r * .4, 0, x, y, r * 1.1, GLACE)); ellipse(g, x - r * .3, y - r * .35, r * .34, r * .3, "#ffffff"); };
// Pampille : goutte taillée, facettes à reflets irisés.
function pampille(g, x, y, l, w, ton = 0) {
  g.save(); g.translate(x, y);
  const d = `M0 0 L${w * .55} ${l * .34} Q${w} ${l * .62} ${w * .62} ${l * .84} L0 ${l} L${-w * .62} ${l * .84} Q${-w} ${l * .62} ${-w * .55} ${l * .34} Z`;
  remplir(g, d, "#b4cfdf"); const iris = ["#ffe3ec", "#dff6ff", "#fff4cc", "#e6e0ff"][ton % 4];
  remplir(g, `M0 0 L${-w * .55} ${l * .34} Q${-w} ${l * .62} ${-w * .62} ${l * .84} L${-w * .3} ${l * .56} Z`, "#f4fbff"); remplir(g, `M0 0 L${w * .55} ${l * .34} L${w * .3} ${l * .56} L${-w * .3} ${l * .56} Z`, iris);
  remplir(g, `M${-w * .3} ${l * .56} H${w * .3} L${w * .62} ${l * .84} L0 ${l} L${-w * .62} ${l * .84} Z`, "#8fb2c8"); remplir(g, `M${-w * .3} ${l * .56} H${w * .3} L0 ${l} Z`, "#ffffff"); remplir(g, `M${w * .55} ${l * .34} Q${w} ${l * .62} ${w * .62} ${l * .84} L${w * .3} ${l * .56} Z`, "#7c9fb8");
  courbe(g, d, "rgba(44,76,102,.85)", 1); ellipse(g, -w * .3, l * .4, w * .16, l * .07, "#ffffff"); g.restore();
}
function bougie(g, x, y, h) {
  // coupelle, pampilles, bougie et flamme
  for (const k of [-1, 1, 0]) { grain0(g, x + k * 12, y + 5 - Math.abs(k), 1.800); pampille(g, x + k * 12, y + 7 - Math.abs(k), k ? 19 : 23, 5.200, k + 2 + Math.round(x)); }
  vol(g, `M${x - 21} ${y - 3} Q${x} ${y - 9} ${x + 21} ${y - 3} Q${x + 15} ${y + 7} ${x} ${y + 7} Q${x - 15} ${y + 7} ${x - 21} ${y - 3} Z`, lineaire(g, x - 21, 0, x + 21, 0, ["#8fb2c8", "#ffffff", "#d3e6f0", "#f6fcff", "#7f9fb6"]), { flou: 4, contour: "rgba(44,76,102,.8)" });
  vol(g, `M${x - 9} ${y - 2} L${x - 8} ${y - 10} H${x + 8} L${x + 9} ${y - 2} Q${x} ${y + 2} ${x - 9} ${y - 2} Z`, orH(g, x - 9, x + 9), { flou: 3 });
  vol(g, rr(x - 6.500, y - h, 13, h - 8, 3), lineaire(g, x - 7, 0, x + 7, 0, ["#d6bc90", "#fffaec", "#fff1d2", "#c2a272"]), { flou: 4 }); remplir(g, `M${x - 6} ${y - h + 2} h4 v9 q-2 4 -4 0 Z`, "#fffdf6");
  const fy = y - h; ellipse(g, x, fy - 9, 9, 13, radial(g, x, fy - 8, 1, x, fy - 9, 13, ["rgba(255,226,130,1)", "rgba(255,176,60,.8)", "rgba(255,160,50,.62)"]));
  vol(g, `M${x} ${fy - 25} C${x + 3} ${fy - 17} ${x + 7.500} ${fy - 12} ${x + 6.500} ${fy - 5} C${x + 5} ${fy + 2} ${x - 5} ${fy + 2} ${x - 6.500} ${fy - 5} C${x - 7.500} ${fy - 12} ${x - 3} ${fy - 17} ${x} ${fy - 25} Z`, radial(g, x, fy - 4, 1, x, fy - 9, 16, ["#ffffff", "#fff2a0", "#ffb52e", "#ee6a14"]), { creux: null, clair: null, contour: "rgba(170,80,10,.6)" });
}
function bras(g, d, e = 7) { courbe(g, d, "rgba(66,28,0,.85)", e + 2.400); courbe(g, d, "#b87819", e); g.save(); g.translate(-.5, -1); courbe(g, d, "#f2c04c", e * .62); g.restore(); g.save(); g.translate(-1, -1.800); courbe(g, d, "#fff6cf", e * .22); g.restore(); }
function lustre(g, fond) {
  const voile = d => { const p = new Path2D(d); if (fond) { g.save(); g.clip(p); g.globalAlpha = .55; g.drawImage(fond, 0, 0, W, H); g.restore(); } g.fillStyle = lineaire(g, 90, 0, 310, 0, ["rgba(120,156,180,.8)", "rgba(226,242,250,.72)", "rgba(250,253,255,.78)", "rgba(196,220,234,.74)", "rgba(104,140,166,.82)"]); g.fill(p); };
  // bras arrière et leurs bougies
  for (const s of [-1, 1]) { const X = x => 200 + s * x; bras(g, `M${X(92)} 150 C${X(112)} 196 ${X(162)} 188 ${X(160)} 138`); voluteOr(g, X(122), 160, 10, s > 0 ? 1.200 : 1.900, s, 3.400, 1.200); bougie(g, X(160), 134, 40); }
  // tente de perles
  voile("M172 46 C164 92 130 122 94 138 Q200 172 306 138 C270 122 236 92 228 46 Z");
  for (let k = 0; k <= 16; k++) {
    const u = k / 8 - 1, a = u * Math.PI / 2, x1 = 200 + 104 * Math.sin(a), y1 = 137 + 15 * Math.cos(a), x0 = 200 + 27 * Math.sin(a), p = bez(`M${x0} 48 C${200 + 34 * Math.sin(a)} 88 ${200 + 66 * Math.sin(a)} 118 ${x1} ${y1}`, 40); let reste = 0;
    trait(g, p, "rgba(60,96,124,.5)", 1.200); for (let i = 1; i < p.length; i++) { reste += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); const r = 1.700 + i / 40 * 1.700; if (reste >= r * 2.300) { reste = 0; grain0(g, p[i][0], p[i][1], r); } }
  }
  // anneau d'attache et couronne haute
  g.strokeStyle = "rgba(66,28,0,.85)"; g.lineWidth = 8; g.beginPath(); g.arc(200, 21, 7, 0, 7); g.stroke(); g.strokeStyle = "#e6b148"; g.lineWidth = 5; g.beginPath(); g.arc(200, 21, 7, 0, 7); g.stroke(); g.strokeStyle = "#fff6cf"; g.lineWidth = 1.400; g.beginPath(); g.arc(199.500, 20, 7, 3, 5.500); g.stroke();
  for (let k = -3; k <= 3; k++) pampille(g, 200 + k * 9.500, 50 + 3 * (1 - k * k / 9), 18, 4.600, k + 3);
  vol(g, "M166 40 Q200 50 234 40 L230 52 Q200 61 170 52 Z", orH(g, 166, 234), { flou: 4 }); for (let k = -3; k <= 3; k++) { const x = 200 + k * 10.500; vol(g, `M${x - 5} ${44 - k * k * .4} C${x - 6} ${36 - k * k * .4} ${x - 2} ${32 - k * k * .4} ${x} ${28 - k * k * .3} C${x + 2} ${32 - k * k * .4} ${x + 6} ${36 - k * k * .4} ${x + 5} ${44 - k * k * .4} Z`, orH(g, x - 5, x + 5), { flou: 3 }); }
  perlage(g, "M172 48 Q200 56 228 48", 2.600, 5);
  // corbeille de pampilles
  voile("M96 150 C104 206 158 248 190 264 H210 C242 248 296 206 304 150 Z");
  for (let r = 0; r < 6; r++) {
    const l = [101, 91, 76, 57, 37, 18][r], y = 152 + r * 18, n = [17, 15, 13, 9, 7, 3][r];
    for (let k = 0; k < n; k++) { const a = (k / (n - 1) - .5) * Math.PI * .96, x = 200 + l * Math.sin(a), yy = y + 9 * Math.cos(a); pampille(g, x, yy + 3, 25, Math.max(3, 6.600 * Math.cos(a * .8)), k + r); grain0(g, x, yy + 2, 2.200); }
    if (r) trait(g, Array.from({ length: 21 }, (_, k) => { const a = (k / 20 - .5) * Math.PI; return [200 + l * Math.sin(a), y + 9 * Math.cos(a)]; }), "#d39a30", 1.800);
  }
  vol(g, ovale(200, 263, 13, 5), orH(g, 187, 213), { flou: 3 }); grain0(g, 200, 274, 10); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .3; trait(g, [[200, 274], [200 + Math.cos(a) * 9, 274 + Math.sin(a) * 9]], "rgba(110,150,180,.5)", 1); } ellipse(g, 196.500, 270, 3, 2.400, "#ffffff");
  // grand cercle en or
  const cerc = "M90 132 Q200 176 310 132 L308 150 Q200 194 92 150 Z";
  g.save(); g.shadowColor = "rgba(30,20,20,.6)"; g.shadowBlur = 8; g.shadowOffsetY = 4; remplir(g, cerc, "#b87819"); g.restore(); vol(g, cerc, orH(g, 88, 312), { flou: 6 });
  perlage(g, "M93 137 Q200 180 307 137", 2.600, 5); perlage(g, "M94 146.500 Q200 190 306 146.500", 2.600, 5);
  for (let k = -4; k <= 4; k++) { const x = 200 + k * 23, y = 163 - 22 * (k * 23 / 110) ** 2; gemme(g, x, y, 5.500, 5, ["#ffffff", "#e6f5fd", "#a4c6da", "#5f88a4"], { monture: 2 }); }
  // bras avant
  for (const s of [-1, 1]) { const X = x => 200 + s * x; bras(g, `M${X(44)} 164 C${X(52)} 210 ${X(104)} 206 ${X(104)} 158`); voluteOr(g, X(68), 176, 9, s > 0 ? 1.200 : 1.900, s, 3.200, 1.200); bougie(g, X(104), 152, 42); }
  // étincelles
  for (const [x, y, r] of [[176, 104, 6], [226, 128, 5], [152, 196, 6], [238, 212, 6.500], [200, 236, 5]]) { trait(g, [[x - r, y], [x + r, y]], "#ffffff", 1.300); trait(g, [[x, y - r * 1.300], [x, y + r * 1.300]], "#ffffff", 1.300); ellipse(g, x, y, r * .5, r * .5, "rgba(255,255,255,.85)"); }
}

// ------------------------------------------------------------------ Assemblage
export const PEINTURES_PRESTIGE = { couronne, oeufbijou, grimoire, eventail, masque, renard, tapisserie, manege, harpe, lustre };
const FINITIONS = {
  couronne: [{ volume: 10 }, refletsCouronne], oeufbijou: [{ volume: 9, grainForce: .02 }, refletsOeuf], grimoire: [{ volume: 9 }, refletsGrimoire],
  eventail: [{ volume: 7, grainForce: .03 }, refletsEventail], masque: [{ volume: 8 }, refletsMasque], renard: [{ volume: 14, liseré: .5 }, refletsRenard],
  tapisserie: [{ volume: 9, liseré: .3 }], manege: [{ volume: 8, grainForce: .03 }, refletsManege], harpe: [{ volume: 5 }, refletsHarpe], lustre: [{ volume: 5, grainForce: .02 }]
};
export const DESSINS_PRESTIGE = Object.fromEntries(Object.entries(PEINTURES_PRESTIGE).map(([id, peindre]) => [id, (g, chemin, fiche, fond) => {
  dansForme(g, chemin, () => peindre(g, fond));
  finition(g, chemin, FINITIONS[id][0]);
  dansForme(g, chemin, () => FINITIONS[id][1]?.(g));
}]));
// Outils partagés avec les lots suivants (rendu/objets-lot6.js, rendu/objets-prestige2.js).
export { dansForme, finition, orH, orV, orR, vol, cercle, ovale, rr, ligne, boule, perle, bouleOr, gemme, volute, voluteOr, filOr, perlage, bez, fleurette, feuilleT, poils, OR, RUBIS, SAPHIR, EMERAUDE, AMETHYSTE };
