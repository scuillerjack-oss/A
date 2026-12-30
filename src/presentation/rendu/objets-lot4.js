// Dessins dédiés des objets 51 à 60 (lot 4, 0.25.0), même style que rendu/objets-lot3.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot4.js. Aucune marque, aucun personnage existant.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grain, tissage, grainCuir, veinesBois, fibres, motif, eclairage, reflet, couture
} from "./peinture.js";

function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(chemin, "evenodd");
  dessin();
  g.restore();
}

// Finition commune (identique à rendu/objets-lot3.js) : grain, lumière d'atelier, volume, liseré clair, contour.
function finition(g, chemin, { volume = 14, lumiere = 1, liseré = .4, grainForce = .07 } = {}) {
  dansForme(g, chemin, () => {
    motif(g, grain(128, 9, 60), { alpha: grainForce, mode: "overlay" });
    eclairage(g, lumiere);
  });
  ombreInterne(g, chemin, "rgba(20,8,0,.55)", volume, 0, 0);
  ombreInterne(g, chemin, `rgba(255,248,230,${liseré})`, 6, -2, -3);
  g.save();
  g.lineWidth = 1.4;
  g.strokeStyle = "rgba(40,22,10,.55)";
  g.stroke(chemin);
  g.restore();
}

const laitonV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, [[0, "#6e4f14"], [.25, "#d9a93f"], [.45, "#fff0b0"], [.6, "#c9a043"], [1, "#5a3e0c"]]);
const chromeV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, ["#6d777d", "#f6f8f9", "#aab3b8", "#eef1f2", "#5c666c"]);

// ------------------------------------------------------------------ 51. Dinosaure en peluche
function dino(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 190, 120, 10, 200, 170, 200, ["#a9dc88", "#6fae5a", "#3f7a38"]);
    g.fillRect(0, 0, W, H);
    // crête en feutrine orange, du dos à la tête
    for (const d of ["M74 192 L60 170 L86 162 L96 178 Z", "M84 168 L79 137 L107 141 L112 160 Z", "M104 146 L109 112 L135 126 L136 148 Z", "M130 130 L146 94 L167 117 L164 138 Z", "M162 120 L188 90 L202 116 L190 134 Z", "M233 88 L212 66 L240 62 L246 76 Z"]) {
      remplir(g, d, lineaire(g, 0, 60, 0, 190, ["#ffb15c", "#ee7f35", "#c65a1c"]));
      courbe(g, d, "rgba(120,50,10,.35)", 1.4);
    }
    // ventre crème, museau
    remplir(g, "M150 240 C140 200 176 176 214 178 C250 178 262 150 268 122 C290 130 286 170 280 196 C272 222 262 236 248 244 Z", radial(g, 220, 200, 6, 220, 200, 80, ["#fff6d8", "#f0e0ae", "#d8c284"]));
    for (const y of [150, 172, 194, 216]) courbe(g, `M${268 - (y - 150) * .5 - (y > 190 ? 40 : 18)} ${y} Q262 ${y + 7} 282 ${y - 2}`, "rgba(150,120,60,.35)", 1.6);
    ellipse(g, 334, 92, 30, 22, "rgba(255,255,220,.22)");
    // taches douces sur le dos
    for (const [x, y, r] of [[112, 178, 11], [142, 160, 9], [178, 150, 12], [212, 134, 8], [134, 196, 7], [266, 62, 7], [286, 52, 5]]) ellipse(g, x, y, r, r * .8, "rgba(40,96,44,.42)", .3);
    // pattes avant et cuisse
    courbe(g, "M238 176 Q262 178 270 190 Q268 200 252 198 Q236 196 230 186", "rgba(30,74,32,.65)", 2.4);
    courbe(g, "M116 214 C116 190 160 184 168 214", "rgba(30,74,32,.4)", 2.2);
    for (const x of [122, 134, 146, 224, 236, 248]) ellipse(g, x, 260, 5, 6, "#fff3cf");
    // œil brodé, joue, narine, sourire
    ellipse(g, 292, 68, 9.500, 11, "#ffffff"); ellipse(g, 294, 69, 7, 8.500, "#24180f"); ellipse(g, 296.500, 65.500, 2.600, 3, "#ffffff");
    ellipse(g, 306, 92, 9, 6, "rgba(240,120,110,.55)");
    ellipse(g, 346, 74, 2.600, 3.400, "#2f5a2a", .3);
    courbe(g, "M352 96 Q334 110 308 104", "#2f5a2a", 2.8);
    // coutures
    couture(g, "M40 218 C70 222 96 206 118 186 C150 160 200 150 238 128 C256 116 262 100 262 84", "rgba(230,255,210,.7)", 1.1, [4, 4]);
    motif(g, fibres(7, 1300, 5), { alpha: .5 });
  });
  finition(g, chemin, { volume: 20, liseré: .35 });
}

// ------------------------------------------------------------------ 52. Pull de Noël
// Motif jacquard : une lettre par maille (. = fond).
function jacquard(g, lignes, x0, y0, pas, couleurs) {
  lignes.forEach((l, r) => [...l].forEach((c, k) => {
    if (!couleurs[c]) return;
    const x = x0 + k * pas, y = y0 + r * pas;
    g.fillStyle = couleurs[c];
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + pas / 2, y + pas * .5); g.lineTo(x + pas, y); g.lineTo(x + pas, y + pas * .7); g.lineTo(x + pas / 2, y + pas * 1.2); g.lineTo(x, y + pas * .7); g.closePath(); g.fill();
  }));
}
function pull(g, chemin) {
  const mailles = (x0, x1, y0, y1) => {
    for (let x = x0; x < x1; x += 5) for (let y = y0; y < y1; y += 5) courbe(g, `M${x} ${y} l2.500 2.600 l2.500 -2.600`, "rgba(70,4,10,.28)", 1);
  };
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 0, 40, 0, 270, ["#d9474a", "#b8343a", "#8a1f28"]);
    g.fillRect(0, 0, W, H);
    mailles(20, 380, 40, 270);
    const c = { b: "#fff4e2", v: "#2f7a56", o: "#f3c04e", m: "#7a4a2a" };
    // frise du haut : flocons ; frise du bas : sapins
    const flocon = ["b..b..b", ".b.b.b.", "..bbb..", "bbbobbb", "..bbb..", ".b.b.b.", "b..b..b"];
    for (let k = 0; k < 5; k++) jacquard(g, flocon, 113 + k * 36, 82, 4.600, c);
    for (const y of [74, 120]) for (let k = 0; k < 20; k++) jacquard(g, k % 2 ? ["b"] : ["v"], 110 + k * 9.200, y, 4.600, c);
    const sapin = ["...o...", "...v...", "..vvv..", ".vvvvv.", "..vvv..", ".vvvvv.", "vvvvvvv", "...m..."];
    for (let k = 0; k < 5; k++) jacquard(g, sapin, 113 + k * 36, 202, 4.600, c);
    for (const y of [194, 243]) for (let k = 0; k < 20; k++) jacquard(g, k % 2 ? ["b"] : ["o"], 110 + k * 9.200, y, 4.600, c);
    // renne au centre
    jacquard(g, ["b...b.b...b", "bb.bb.bb.bb", ".bbb...bbb.", "...mmmmm...", ".mmmmmmmmm.", "..mbmmmbm..", "..mmmmmmm..", "...mmrmm...", "....mrm....", "....mmm...."],
      174, 134, 4.800, { ...c, m: "#c98a52", b: "#fff4e2", r: "#ff5a4a" });
    // bandes des manches
    for (const s of [-1, 1]) for (const [d, col] of [[0, "#fff4e2"], [9, "#2f7a56"], [18, "#fff4e2"]]) {
      const X = x => 200 + s * x;
      courbe(g, `M${X(106 + d * .36)} ${168 + d} L${X(152 + d * .36)} ${148 + d}`, col, 5);
    }
    // côtes : col, poignets, bas
    remplir(g, "M150 38 Q200 62 250 38 L258 46 Q200 82 142 46 Z", lineaire(g, 0, 40, 0, 76, ["#2f7a56", "#1d5239"]));
    for (let k = 0; k <= 18; k++) { const x = 146 + k * 6, y = 44 + Math.sin(k / 18 * Math.PI) * 18; trait(g, [[x, y - 5], [x, y + 10]], "rgba(0,30,16,.4)", 1.4); }
    remplir(g, "M106 252 H294 V270 H106 Z", lineaire(g, 0, 252, 0, 270, ["#2f7a56", "#1d5239"]));
    for (let x = 110; x < 294; x += 6) trait(g, [[x, 254], [x, 268]], "rgba(0,30,16,.4)", 1.6);
    for (const s of [-1, 1]) {
      const X = x => 200 + s * x;
      remplir(g, `M${X(168)} ${196} L${X(178)} ${222} L${X(126)} ${240} L${X(116)} ${216} Z`, "#26694a");
      for (let k = 0; k < 9; k++) trait(g, [[X(120 + k * 5.700), 215 - k * 2.100], [X(129 + k * 5.700), 236 - k * 2.100]], "rgba(0,30,16,.4)", 1.5);
    }
    // plis d'emmanchure
    courbe(g, "M108 156 Q112 110 124 78", "rgba(60,4,10,.45)", 3);
    courbe(g, "M292 156 Q288 110 276 78", "rgba(60,4,10,.45)", 3);
    motif(g, tissage(3, "rgba(255,255,255,.07)", "rgba(0,0,0,.09)"), { alpha: 1 });
  });
  finition(g, chemin, { volume: 17, liseré: .3 });
}

// ------------------------------------------------------------------ 53. Bocal à poisson (verre : l'établi se voit à travers)
function bocal(g, chemin, fiche, fond) {
  dansForme(g, chemin, () => {
    if (fond) { g.save(); g.globalAlpha = .85; g.translate(200, 170); g.scale(1.1, 1.06); g.translate(-204, -168); g.drawImage(fond, 0, 0, W, H); g.restore(); }
    g.fillStyle = "rgba(190,236,240,.3)"; g.fillRect(0, 0, W, H);
    // eau
    g.fillStyle = lineaire(g, 0, 100, 0, 260, ["rgba(130,214,226,.62)", "rgba(58,160,190,.72)", "rgba(28,104,140,.8)"]);
    g.fillRect(0, 104, W, 180);
    ellipse(g, 200, 104, 118, 9, "rgba(222,250,252,.75)"); ellipse(g, 200, 106, 112, 7, "rgba(120,204,220,.7)");
    // algues
    for (const [x, h, c] of [[104, 74, "#3f9a58"], [116, 96, "#5cb56a"], [128, 62, "#2f7a48"], [290, 84, "#3f9a58"], [302, 58, "#5cb56a"]]) {
      courbe(g, `M${x} 244 C${x - 14} ${244 - h * .35} ${x + 14} ${244 - h * .65} ${x} ${244 - h}`, c, 6);
      courbe(g, `M${x} 244 C${x - 14} ${244 - h * .35} ${x + 14} ${244 - h * .65} ${x} ${244 - h}`, "rgba(220,255,200,.35)", 1.6);
    }
    // petit château
    const pierre = lineaire(g, 160, 0, 252, 0, ["#f6d9ac", "#dca96c", "#a8703a"]);
    remplir(g, "M160 246 V176 h8 v8 h8 v-8 h8 v8 h8 V166 h8 v8 h8 v-8 h8 v8 h8 v10 h8 v-8 h8 v8 h8 v-8 h8 V246 Z", pierre);
    remplir(g, "M192 174 V150 h7 v7 h7 v-7 h7 v7 h7 v-7 h7 V174 Z", pierre);
    remplir(g, "M206 152 V126 L232 135 L209 143 V152 Z", "#e2543d");
    remplir(g, "M194 246 V222 Q210 202 226 222 V246 Z", "#4a2c18");
    for (const [x, y] of [[176, 200], [238, 200], [210, 186]]) remplir(g, `M${x - 4} ${y + 12} V${y + 3} Q${x} ${y - 4} ${x + 4} ${y + 3} V${y + 12} Z`, "#5a3820");
    for (const [x, y] of [[164, 192], [182, 220], [240, 226], [234, 184], [166, 232]]) trait(g, [[x, y], [x + 9, y]], "rgba(110,64,26,.5)", 1.4);
    // graviers colorés
    remplir(g, "M60 240 Q130 228 200 240 T340 236 V290 H60 Z", "#c9a066");
    for (let k = 0; k < 190; k++) { const x = 78 + (k * 61.8) % 246, y = 239 + (k * 0.618 % 1) * 32; ellipse(g, x, y, 4.500, 3.400, ["#f4c15a", "#e8836a", "#f6efe0", "#7fb5c4", "#b98a52"][k % 5], k); ellipse(g, x - 1, y - 1, 1.500, 1, "rgba(255,255,255,.5)"); }
    // bulles
    for (const [x, y, r] of [[150, 160, 4], [156, 142, 3], [148, 126, 2.400], [262, 170, 3.600], [268, 150, 2.600], [260, 132, 4]]) { ellipse(g, x, y, r, r, "rgba(255,255,255,.4)"); ellipse(g, x - r * .3, y - r * .3, r * .35, r * .35, "#ffffff"); }
  });
  ombreInterne(g, chemin, "rgba(20,90,110,.7)", 11, 0, 0);
  ombreInterne(g, chemin, "rgba(255,255,255,.9)", 4, 2, 1);
  dansForme(g, chemin, () => {
    ellipse(g, 200, 40, 62, 5, "rgba(255,255,255,.5)");
    courbe(g, "M136 50 Q200 60 264 50", "rgba(40,110,130,.5)", 1.6);
    reflet(g, 96, 158, 9, 52, .95, .16); reflet(g, 114, 120, 7, 15, .8, .5); reflet(g, 310, 190, 5, 34, .6, -.14);
  });
  g.save(); g.lineWidth = 1.6; g.strokeStyle = "rgba(24,84,100,.65)"; g.stroke(chemin); g.restore();
}

// ------------------------------------------------------------------ 54. Nain de jardin
function nain(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 94, 0, 306, 0, ["#3f86b8", "#2f6a9a", "#1c4468"]);
    g.fillRect(0, 0, W, H);
    // manches et mains
    for (const s of [-1, 1]) {
      const X = x => 200 + s * x;
      courbe(g, `M${X(56)} 190 Q${X(74)} 214 ${X(72)} 250`, "rgba(8,30,50,.45)", 3);
      ellipse(g, X(92), 240, 13, 12, radial(g, X(95), 235, 1, X(92), 240, 14, ["#ffdcbc", "#f0b890", "#c98560"]));
      remplir(g, `M${X(104)} 222 Q${X(92)} 216 ${X(78)} 222 L${X(80)} 232 Q${X(92)} 226 ${X(105)} 232 Z`, "#f6efe0");
    }
    // pantalon, bottes
    remplir(g, "M108 246 H292 V290 H108 Z", "#7a4c2a");
    trait(g, [[200, 246], [200, 262]], "rgba(50,24,8,.6)", 2.4);
    for (const s of [-1, 1]) {
      const x = 200 + s * 42;
      remplir(g, `M${x - 36} 284 Q${x - 42} 258 ${x - 14} 254 H${x + 14} Q${x + 42} 258 ${x + 36} 284 Z`, radial(g, x - 8, 260, 2, x, 270, 40, ["#6a4a3a", "#3a241a", "#20120c"]));
      trait(g, [[x - 32, 279], [x + 32, 279]], "#c9a06a", 3);
    }
    // ceinture
    remplir(g, "M112 224 Q200 240 288 224 V240 Q200 256 112 240 Z", "#2a1a12");
    remplir(g, "M184 228 H216 V252 H184 Z", laitonV(g, 184, 216)); remplir(g, "M191 234 H209 V246 H191 Z", "#2a1a12");
    // visage
    ellipse(g, 200, 146, 54, 34, radial(g, 190, 136, 4, 200, 146, 56, ["#ffe4c8", "#f6c49c", "#d6926a"]));
    for (const s of [-1, 1]) { ellipse(g, 200 + s * 30, 156, 11, 8, "rgba(230,100,84,.5)"); ellipse(g, 200 + s * 20, 143, 5, 6, "#2a1a14"); ellipse(g, 201.500 + s * 20, 141, 1.800, 2, "#fff"); }
    // grande barbe blanche en mèches
    remplir(g, "M146 150 Q150 166 168 162 Q186 156 200 166 Q214 156 232 162 Q250 166 254 150 C268 190 244 226 200 240 C156 226 132 190 146 150 Z", radial(g, 190, 176, 4, 200, 190, 66, ["#ffffff", "#f1ece2", "#c4bbab"]));
    for (const k of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) courbe(g, `M${200 + k * 10} ${172 - Math.abs(k)} Q${200 + k * 13} 196 ${200 + k * 6} ${230 - Math.abs(k) * 7}`, "rgba(140,128,112,.45)", 1.7);
    // moustache, bouche et nez
    remplir(g, "M200 164 Q176 154 160 168 Q176 180 200 170 Q224 180 240 168 Q224 154 200 164 Z", "#ffffff");
    courbe(g, "M200 164 Q176 154 160 168 Q176 180 200 170 Q224 180 240 168 Q224 154 200 164 Z", "rgba(140,128,112,.5)", 1.2);
    ellipse(g, 200, 158, 12, 10, radial(g, 196, 154, 1, 200, 158, 12, ["#ffc6a4", "#ee8f70", "#c05f48"]));
    // bonnet pointu
    remplir(g, "M206 10 C240 44 262 88 268 124 Q200 104 132 124 C140 82 170 38 206 10 Z", radial(g, 180, 70, 4, 200, 90, 90, ["#f4705c", "#d23e2c", "#8e1e12"]));
    courbe(g, "M206 24 C190 50 172 80 166 108", "rgba(110,14,8,.4)", 3);
    courbe(g, "M216 34 C226 60 234 86 236 108", "rgba(110,14,8,.35)", 2.4);
    remplir(g, "M134 116 Q200 98 266 116 L268 134 Q200 114 132 134 Z", lineaire(g, 0, 100, 0, 134, ["#fffdf6", "#d9cfbc"]));
    // marguerite au bonnet
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ellipse(g, 236 + Math.cos(a) * 7, 108 + Math.sin(a) * 7, 4.600, 3, "#ffffff", a); }
    ellipse(g, 236, 108, 4.200, 4.200, "#f3b62e");
  });
  finition(g, chemin, { volume: 14, liseré: .55, grainForce: .04 });
  dansForme(g, chemin, () => { reflet(g, 178, 72, 7, 26, .85, .4); reflet(g, 152, 268, 14, 5, .6); reflet(g, 240, 268, 14, 5, .5); reflet(g, 122, 206, 6, 16, .6, .5); });
}

// ------------------------------------------------------------------ 55. Chapeau de paille
function chapeau(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 160, 90, 10, 200, 170, 200, ["#fbe6a8", "#e0bc6a", "#b0843a"]);
    g.fillRect(0, 0, W, H);
    // tresses du bord (ellipses concentriques) et de la calotte
    for (let k = 0; k < 9; k++) {
      const rx = 176 - k * 11, ry = 48 - k * 3.600;
      g.strokeStyle = k % 2 ? "rgba(120,80,26,.5)" : "rgba(255,246,206,.6)"; g.lineWidth = k % 2 ? 1.6 : 3;
      g.beginPath(); g.ellipse(200, 206, rx, ry, 0, 0, Math.PI * 2); g.stroke();
      for (let a = 0; a < 90; a++) { const t = a / 90 * Math.PI * 2 + k * .3; trait(g, [[200 + Math.cos(t) * rx, 206 + Math.sin(t) * ry], [200 + Math.cos(t + .035) * (rx - 8), 206 + Math.sin(t + .035) * (ry - 3)]], "rgba(130,88,30,.32)", 1); }
    }
    remplir(g, "M114 178 C108 108 140 60 200 58 C260 60 292 108 286 178 Q200 200 114 178 Z", radial(g, 170, 90, 6, 200, 130, 110, ["#fdeab2", "#e3bf6e", "#b58a40"]));
    for (let k = 0; k < 11; k++) {
      const y = 66 + k * 11, l = Math.sqrt(Math.max(0, 1 - ((y - 176) / 118) ** 2)) * 87;
      courbe(g, `M${200 - l} ${y} Q200 ${y + 16} ${200 + l} ${y}`, "rgba(120,80,26,.45)", 1.6);
      for (let x = -l + 4; x < l; x += 7) { const yy = y + 8 * (1 - (x / l) ** 2); trait(g, [[200 + x, yy + 1], [200 + x + (k % 2 ? 5 : -5), yy + 10]], "rgba(140,96,34,.38)", 1.2); }
    }
    // ombre de la calotte, ruban et nœud
    courbe(g, "M112 182 Q200 206 288 182", "rgba(90,54,14,.45)", 8);
    remplir(g, "M113 148 Q200 172 287 148 L287 178 Q200 202 113 178 Z", lineaire(g, 113, 0, 287, 0, ["#a8322a", "#e2604a", "#c03e30", "#7e1f18"]));
    for (const y of [153, 174]) courbe(g, `M114 ${y} Q200 ${y + 24} 286 ${y}`, "rgba(255,220,200,.4)", 1.2);
    remplir(g, "M262 168 Q288 146 306 158 Q308 172 288 178 Q306 190 304 206 Q286 206 268 184 Z", "#c03e30");
    remplir(g, "M268 180 L290 214 L300 208 L280 176 Z", "#8e2a20");
    ellipse(g, 268, 175, 9, 10, radial(g, 265, 171, 1, 268, 175, 11, ["#f27a62", "#a8322a"]));
    // coquelicots et épi
    for (const [x, y, r] of [[136, 160, 14], [158, 170, 12]]) {
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4 + x; ellipse(g, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .45, r * .62, r * .52, radial(g, x, y, 1, x, y, r * 1.2, ["#ffd06a", "#f3a22e", "#d9771c"]), a); }
      ellipse(g, x, y, r * .3, r * .3, "#5a3214");
    }
    courbe(g, "M124 172 Q112 150 118 130", "#6f8f3a", 2.6);
    for (let k = 0; k < 6; k++) { ellipse(g, 113 + k * .4, 154 - k * 5, 3, 5, "#8fb04a", -.5); ellipse(g, 121 + k * .2, 154 - k * 5, 3, 5, "#7a9a3c", .5); }
  });
  finition(g, chemin, { volume: 15, liseré: .35 });
}

// ------------------------------------------------------------------ 56. Robot jouet
function robot(g, chemin) {
  dansForme(g, chemin, () => {
    const bleu = (x0, x1) => lineaire(g, x0, 0, x1, 0, ["#2f7694", "#8fd0e6", "#4f9fc0", "#24607a"]);
    const rouge = (x0, x1) => lineaire(g, x0, 0, x1, 0, ["#a8301e", "#ff8a6c", "#d9482f", "#8a2214"]);
    g.fillStyle = bleu(116, 284); g.fillRect(0, 0, W, H);
    // bras à soufflet et pinces
    for (const x0 of [70, 288]) {
      g.fillStyle = chromeV(g, x0, x0 + 42); g.fillRect(x0 - 2, 144, 48, 84);
      for (let y = 152; y < 198; y += 8) { trait(g, [[x0, y], [x0 + 42, y]], "rgba(30,40,48,.55)", 2); trait(g, [[x0, y + 3], [x0 + 42, y + 3]], "rgba(255,255,255,.5)", 1.2); }
      g.fillStyle = rouge(x0, x0 + 42); g.fillRect(x0 - 2, 200, 46, 28);
      remplir(g, `M${x0 + 14} 228 V212 Q${x0 + 21} 206 ${x0 + 28} 212 V228 Z`, "#3a1610");
    }
    // antenne
    remplir(g, "M196 26 H204 V46 H196 Z", chromeV(g, 196, 204));
    ellipse(g, 200, 24, 9.500, 9, radial(g, 197, 21, 1, 200, 24, 10, ["#ffd0c0", "#f0503a", "#8e1e12"]));
    // tête : yeux lumineux et grille
    g.fillStyle = bleu(136, 264); g.fillRect(136, 42, 128, 78);
    for (const x of [140, 260]) for (const y of [50, 111]) ellipse(g, x + (x < 200 ? 4 : -4), y, 2.600, 2.600, "#dfeef4");
    for (const x of [170, 230]) {
      ellipse(g, x, 72, 19, 19, "#173c4e"); ellipse(g, x, 72, 17, 17, chromeV(g, x - 17, x + 17));
      ellipse(g, x, 72, 13, 13, radial(g, x - 3, 68, 1, x, 72, 14, ["#fffbd6", "#ffd84a", "#e8901c"])); ellipse(g, x, 73, 5, 5, "#5a2a08"); ellipse(g, x - 4, 67, 3, 2.400, "#ffffff");
    }
    remplir(g, "M164 97 H236 V111 H164 Z", "#173c4e");
    for (let x = 169; x < 236; x += 8) trait(g, [[x, 99], [x, 109]], "#ffd84a", 3);
    remplir(g, "M176 116 H224 V130 H176 Z", chromeV(g, 176, 224));
    for (const y of [120, 125]) trait(g, [[177, y], [223, y]], "rgba(30,40,48,.5)", 1.4);
    // torse : cadran, voyants, bouton
    remplir(g, "M128 140 H272 V214 H128 Z", "#f4ead2"); courbe(g, "M128 140 H272 V214 H128 Z", chromeV(g, 128, 272), 4);
    ellipse(g, 164, 172, 24, 24, chromeV(g, 140, 188)); ellipse(g, 164, 172, 20, 20, "#fffdf6");
    for (let k = 0; k < 9; k++) { const a = Math.PI * (.85 + k * .1625); trait(g, [[164 + Math.cos(a) * 14, 172 + Math.sin(a) * 14], [164 + Math.cos(a) * 18, 172 + Math.sin(a) * 18]], k > 6 ? "#d9482f" : "#3a4a52", 2); }
    trait(g, [[164, 172], [175, 160]], "#d9482f", 2.600); ellipse(g, 164, 172, 3.400, 3.400, "#3a4a52");
    ["#f0503a", "#ffd84a", "#5cb56a", "#4f9fc0"].forEach((c, k) => { ellipse(g, 206 + k * 17, 158, 7, 7, "#3a4a52"); ellipse(g, 206 + k * 17, 158, 5.400, 5.400, c); ellipse(g, 204.500 + k * 17, 156, 1.800, 1.500, "#ffffffcc"); });
    for (let k = 0; k < 3; k++) remplir(g, `M200 ${174 + k * 11} h62 v6 h-62 Z`, k === 1 ? "#d9482f" : "#4f9fc0");
    for (const [x, y] of [[122, 134], [278, 134], [122, 220], [278, 220]]) ellipse(g, x, y, 3, 3, "#dfeef4");
    // jambes et pieds
    for (const x0 of [138, 206]) {
      g.fillStyle = bleu(x0, x0 + 56); g.fillRect(x0, 226, 56, 30);
      trait(g, [[x0, 241], [x0 + 56, 241]], "rgba(20,50,66,.55)", 2.400);
      g.fillStyle = rouge(x0, x0 + 56); g.fillRect(x0, 256, 56, 28);
      trait(g, [[x0 + 2, 258], [x0 + 54, 258]], "rgba(255,255,255,.5)", 1.600);
    }
  });
  finition(g, chemin, { volume: 10, liseré: .55, grainForce: .04 });
  dansForme(g, chemin, () => { reflet(g, 162, 50, 24, 4, .8); reflet(g, 146, 133, 26, 3, .7); reflet(g, 154, 264, 10, 4, .7); reflet(g, 222, 264, 10, 4, .7); });
}

// ------------------------------------------------------------------ 57. Blouson d'aviateur
function blouson(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 90, 10, 200, 160, 190, ["#a8683c", "#74452a", "#44240f"]);
    g.fillRect(0, 0, W, H);
    motif(g, grainCuir(), { alpha: 1 });
    // manches : coutures et plis
    courbe(g, "M110 162 Q110 104 122 66", "rgba(24,8,0,.6)", 3); courbe(g, "M290 162 Q290 104 278 66", "rgba(24,8,0,.6)", 3);
    couture(g, "M104 154 Q105 104 116 68", "rgba(240,200,150,.65)", 1.100); couture(g, "M296 154 Q295 104 284 68", "rgba(240,200,150,.65)", 1.100);
    for (const s of [-1, 1]) for (const [y, l] of [[146, 24], [164, 20], [184, 22]]) courbe(g, `M${200 + s * (104 + (y - 146) * .25)} ${y + 10} Q${200 + s * (118 + (y - 146) * .3)} ${y - 2} ${200 + s * (112 + l + (y - 146) * .3)} ${y - 6}`, "rgba(30,10,2,.4)", 2.200);
    // poignets et ceinture en maille
    for (const s of [-1, 1]) {
      const X = x => 200 + s * x;
      remplir(g, `M${X(168)} 214 L${X(172)} 244 L${X(106)} 250 L${X(104)} 228 Z`, "#3a2416");
      for (let k = 0; k < 10; k++) trait(g, [[X(110 + k * 5.600), 226 - k], [X(113 + k * 5.600), 246 - k]], "rgba(220,170,120,.35)", 1.500);
    }
    remplir(g, "M108 246 H292 V270 H108 Z", "#3a2416");
    for (let x = 113; x < 290; x += 5.600) trait(g, [[x, 249], [x, 267]], "rgba(220,170,120,.35)", 1.500);
    // plastron et poches
    couture(g, "M118 100 H188", "rgba(240,200,150,.6)", 1.100); couture(g, "M212 100 H282", "rgba(240,200,150,.6)", 1.100);
    for (const x of [124, 222]) {
      remplir(g, `M${x} 186 h54 v44 q-27 8 -54 0 Z`, "rgba(40,16,4,.35)"); courbe(g, `M${x} 186 h54 v44 q-27 8 -54 0 Z`, "rgba(24,8,0,.55)", 1.800);
      remplir(g, `M${x - 2} 182 h58 v12 l-29 10 l-29 -10 Z`, "#7e4c2e"); courbe(g, `M${x - 2} 182 h58 v12 l-29 10 l-29 -10 Z`, "rgba(24,8,0,.55)", 1.600);
      ellipse(g, x + 27, 197, 3.600, 3.600, laitonV(g, x + 23, x + 31));
    }
    // fermeture éclair en laiton
    remplir(g, "M192 82 H208 V268 H192 Z", "#2a160a");
    for (let y = 92; y < 264; y += 5) trait(g, [[196, y], [204, y + (y % 2 ? 1 : 0)]], y % 10 ? "#d9a93f" : "#fff0b0", 2.600);
    remplir(g, "M196 100 h8 l2 20 h-12 Z", laitonV(g, 194, 206));
    // écusson : hélice et ailes (dessin inventé)
    ellipse(g, 152, 134, 18, 18, "#1f4a63"); g.strokeStyle = "#e8c46a"; g.lineWidth = 2; g.beginPath(); g.arc(152, 134, 16, 0, Math.PI * 2); g.stroke();
    remplir(g, "M150 134 Q138 124 137 131 Q140 138 152 136 Q164 144 167 137 Q164 130 152 132 Z", "#f6efe0"); ellipse(g, 152, 134, 3, 3, "#d9482f");
    remplir(g, "M226 124 h44 v14 h-44 Z", "#e8d2a8"); trait(g, [[232, 131], [264, 131]], "#6b4226", 2);
    // grand col en mouton
    const col = "M134 46 Q158 24 200 40 Q242 24 266 46 Q276 78 244 104 Q222 96 200 78 Q178 96 156 104 Q124 78 134 46 Z";
    remplir(g, col, radial(g, 190, 50, 4, 200, 66, 80, ["#fff6e2", "#ecd3a4", "#c29a62"]));
    g.save(); g.clip(new Path2D(col));
    for (let k = 0; k < 150; k++) { const x = 128 + (k * 37) % 146, y = 30 + (k * 23) % 78; g.strokeStyle = k % 2 ? "rgba(255,252,240,.7)" : "rgba(150,108,60,.35)"; g.lineWidth = 1.400; g.beginPath(); g.arc(x, y, 3.400, k, k + 3.600); g.stroke(); }
    g.restore();
    courbe(g, "M200 78 V44", "rgba(120,80,36,.6)", 2.200); courbe(g, col, "rgba(90,54,20,.5)", 1.500);
  });
  finition(g, chemin, { volume: 17, liseré: .35 });
  dansForme(g, chemin, () => { reflet(g, 84, 110, 9, 34, .4, .28); reflet(g, 140, 116, 18, 6, .3); reflet(g, 256, 114, 20, 6, .28); });
}

// ------------------------------------------------------------------ 58. Cheval à bascule
function cheval(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#dba463"), 0, 0, W, H);
    // patins rouges
    remplir(g, "M30 204 Q52 200 62 222 Q104 254 200 257 Q296 254 338 222 Q348 200 372 206 V250 Q312 290 200 290 Q88 290 28 250 Z", lineaire(g, 0, 210, 0, 286, ["#e8604a", "#c23a28", "#82200f"]));
    courbe(g, "M46 222 Q100 270 200 271 Q300 270 354 222", "#f3c65e", 3);
    for (const x of [92, 146, 200, 254, 308]) { const y = 270 - ((x - 200) / 108) ** 2 * 12; for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4 - 1.57; ellipse(g, x + Math.cos(a) * 4.600, y + Math.sin(a) * 4.600, 3, 3, "#fff3d0"); } ellipse(g, x, y, 2.600, 2.600, "#f3a22e"); }
    // pattes : sabots
    for (const d of ["M108 252 L114 232 H142 L150 258 Z", "M250 258 L256 232 H284 L290 252 Z"]) remplir(g, d, "#4a2a16");
    // pommelures
    for (const [x, y, r] of [[136, 134, 8], [158, 150, 6], [228, 156, 7], [250, 128, 6], [146, 168, 5], [264, 150, 5]]) ellipse(g, x, y, r, r * .8, "rgba(255,244,214,.5)");
    // crinière et queue en laine crème
    const laine = lineaire(g, 0, 30, 0, 190, ["#fff4d8", "#e8cc94", "#b98f52"]);
    remplir(g, "M122 104 Q78 106 66 146 Q62 176 88 192 Q92 154 112 142 Z", laine);
    for (const k of [0, 1, 2, 3]) courbe(g, `M${116 - k * 7} ${110 + k * 4} Q${84 - k * 2} ${128 + k * 6} ${84 + k * 2} ${178 - k * 6}`, "rgba(130,90,40,.5)", 1.700);
    remplir(g, "M262 22 L270 48 Q262 84 240 112 Q224 118 208 112 Q236 90 246 62 Q252 48 260 42 Z", laine);
    for (const k of [0, 1, 2, 3, 4]) courbe(g, `M${264 - k * 4} ${48 + k * 11} Q${250 - k * 5} ${58 + k * 11} ${240 - k * 6} ${74 + k * 9}`, "rgba(130,90,40,.5)", 1.800);
    remplir(g, "M262 30 Q282 34 290 50 Q276 56 262 48 Z", laine);
    // selle et tapis
    remplir(g, "M152 106 Q190 120 222 104 L228 172 Q190 186 150 170 Z", lineaire(g, 0, 104, 0, 180, ["#3f86a8", "#235a78"]));
    couture(g, "M157 112 L155 165 Q190 178 222 167 L217 112", "#f3c65e", 1.500, [4, 3]);
    remplir(g, "M162 104 Q190 122 214 102 Q226 124 212 142 Q188 154 166 142 Q152 124 162 104 Z", radial(g, 184, 114, 3, 190, 126, 34, ["#c97a48", "#8a4722", "#542609"]));
    courbe(g, "M190 146 V190", "#6e3a1c", 5); ellipse(g, 190, 194, 7, 5, laitonV(g, 183, 197)); ellipse(g, 190, 194, 4, 2.600, "#4a2a16");
    // bride, œil, naseau
    courbe(g, "M306 46 L294 102", "#a8322a", 5); courbe(g, "M326 64 L306 100", "#a8322a", 4.500); courbe(g, "M302 62 L330 70", "#a8322a", 3.500);
    courbe(g, "M306 96 Q262 122 214 108", "#a8322a", 3.500);
    for (const [x, y] of [[300, 74], [318, 82]]) ellipse(g, x, y, 4, 4, laitonV(g, x - 4, x + 4));
    ellipse(g, 312, 60, 5, 6, "#2a1608"); ellipse(g, 313.500, 58, 1.700, 2, "#fff");
    ellipse(g, 341, 90, 2.600, 3.400, "#5a3214", .5); courbe(g, "M344 101 Q334 104 326 98", "#5a3214", 2);
    ellipse(g, 316, 82, 8, 5, "rgba(230,110,80,.35)");
  });
  finition(g, chemin, { volume: 11, liseré: .45 });
  dansForme(g, chemin, () => { reflet(g, 130, 124, 12, 5, .5, .2); reflet(g, 276, 74, 5, 16, .4, .3); reflet(g, 120, 262, 34, 3, .5, .16); });
}

// ------------------------------------------------------------------ 59. Lampe en vitrail
function abatjour(g, chemin) {
  dansForme(g, chemin, () => {
    // pied en bronze
    g.fillStyle = lineaire(g, 176, 0, 224, 0, ["#4a3214", "#c9934a", "#f2cf8a", "#8a5c22", "#3a240c"]);
    g.fillRect(130, 166, 140, 120);
    remplir(g, "M136 276 Q136 262 150 254 Q176 240 200 240 Q224 240 250 254 Q264 262 264 276 Z", lineaire(g, 138, 0, 262, 0, ["#4a3214", "#b9823c", "#f2cf8a", "#8a5c22", "#3a240c"]));
    for (const y of [186, 226]) { remplir(g, `M178 ${y} h44 v8 h-44 Z`, laitonV(g, 180, 220)); }
    for (let k = -2; k <= 2; k++) courbe(g, `M${200 + k * 6} 196 V224`, "rgba(50,28,6,.4)", 1.600);
    // dôme : verre éclairé de l'intérieur
    const dome = "M184 32 H216 C284 40 338 94 352 172 H48 C62 94 116 40 184 32 Z";
    remplir(g, dome, radial(g, 200, 150, 10, 200, 130, 160, ["#fff3c0", "#f3d27a", "#6fb59a", "#2f7a70"]));
    g.save(); g.clip(new Path2D(dome));
    const plomb = "rgba(28,22,18,.88)";
    // panneaux rayonnants, chaque carreau a sa teinte
    const tons = ["#ffe9a0", "#f6d071", "#bfe0b4", "#8fcab0", "#5cae9a", "#3f9a86"];
    const P = (u, v) => { const a = (u - .5) * 2; return [200 + a * (18 + 140 * Math.sqrt(v)), 34 + v * 138 - (1 - a * a) * 0]; };
    for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) {
      const c = [P(i / 12, j / 6), P((i + 1) / 12, j / 6), P((i + 1) / 12, (j + 1) / 6), P(i / 12, (j + 1) / 6)];
      const d = `M${c[0]} L${c[1]} L${c[2]} L${c[3]} Z`;
      g.globalAlpha = .62; remplir(g, d, tons[(i * 5 + j * 3) % 6]); g.globalAlpha = 1;
      courbe(g, d, plomb, 1.700);
    }
    // glycines et feuilles qui retombent
    for (const [x, y, n] of [[104, 112, 5], [152, 96, 6], [200, 104, 6], [248, 96, 6], [296, 112, 5]]) {
      for (const s of [-1, 1]) { const f = `M${x} ${y - 10} Q${x + s * 20} ${y - 22} ${x + s * 26} ${y - 2} Q${x + s * 10} ${y + 2} ${x} ${y - 10} Z`; remplir(g, f, "#4f9a4a"); courbe(g, f, plomb, 1.500); }
      for (let r = 0; r < n; r++) for (let k = 0; k <= Math.max(0, 2 - Math.floor(r / 2)); k++) {
        const larg = Math.max(0, 2 - Math.floor(r / 2)), px = x + (k - larg / 2) * 11, py = y + 4 + r * 10;
        ellipse(g, px, py, 6, 5.800, radial(g, px - 1, py - 2, .5, px, py, 6.500, r % 2 ? ["#f0dcff", "#a678d8", "#6a3fa8"] : ["#ffd9ec", "#e07ab4", "#a83d7e"]));
        g.strokeStyle = plomb; g.lineWidth = 1.200; g.beginPath(); g.ellipse(px, py, 6, 5.800, 0, 0, Math.PI * 2); g.stroke();
      }
    }
    g.restore();
    // bordures en bronze et fleuron
    remplir(g, "M46 160 H354 V174 H46 Z", laitonV(g, 50, 350));
    for (let x = 58; x < 346; x += 12) ellipse(g, x, 167, 3, 3, "rgba(70,40,8,.7)");
    remplir(g, "M182 20 H218 V40 H182 Z", laitonV(g, 184, 216));
  });
  finition(g, chemin, { volume: 9, liseré: .5, grainForce: .03 });
  dansForme(g, chemin, () => { reflet(g, 130, 78, 34, 10, .75, -.6); reflet(g, 280, 90, 16, 6, .45, .7); reflet(g, 196, 210, 3, 18, .7); reflet(g, 190, 258, 30, 4, .5); });
}

// ------------------------------------------------------------------ 60. Soupière en porcelaine
function soupiere(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 160, 100, 10, 200, 150, 190, ["#ffffff", "#f1f5fa", "#c3cfdf"]);
    g.fillRect(0, 0, W, H);
    const bleu = "#2a549c", or = lineaire(g, 70, 0, 330, 0, ["#8a6418", "#f0c95e", "#fff3bf", "#d9a93f", "#8a6418"]);
    // rinceau bleu : tige, feuilles et fleurs peintes à la main
    const fleur = (x, y, r) => {
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ellipse(g, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .46, r * .34, k % 2 ? "#5f8ccc" : bleu, a); }
      ellipse(g, x, y, r * .3, r * .3, "#f0c95e"); ellipse(g, x, y, r * .14, r * .14, "#a8741c");
    };
    const feuille = (x, y, a, l) => { ellipse(g, x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5, l * .5, l * .2, "#3f6db4", a); };
    // panse
    courbe(g, "M94 176 Q130 204 164 184 Q200 160 236 184 Q270 204 306 176", bleu, 2.200);
    for (const [x, y, a] of [[118, 190, .6], [118, 190, -.9], [150, 190, 2.4], [168, 180, .3], [232, 180, 2.8], [250, 190, .7], [282, 190, -2.2], [282, 190, 2.5]]) feuille(x, y, a, 18);
    fleur(200, 186, 25); fleur(134, 168, 15); fleur(266, 168, 15);
    for (const [x, y] of [[100, 152], [300, 152], [166, 210], [234, 210]]) fleur(x, y, 8);
    // couvercle
    courbe(g, "M118 96 Q150 72 176 86 M282 96 Q250 72 224 86", bleu, 2);
    for (const [x, y, a] of [[140, 82, -1.2], [156, 82, .9], [244, 82, 2.2], [260, 82, -1.9]]) feuille(x, y, a, 15);
    fleur(200, 80, 15); fleur(128, 96, 9); fleur(272, 96, 9);
    // jonction couvercle / panse : filets d'or et frise
    courbe(g, "M80 112 Q200 132 320 112", "rgba(60,80,120,.35)", 6);
    courbe(g, "M76 110 Q200 128 324 110", or, 4); courbe(g, "M78 124 Q200 142 322 124", or, 2);
    for (let k = 0; k <= 26; k++) { const x = 84 + k * 8.900, u = (x - 200) / 122; ellipse(g, x, 135 - u * u * 17, 2.600, 2.600, bleu); }
    // bouton doré en pomme de pin
    remplir(g, "M184 50 Q182 18 200 18 Q218 18 216 50 Z", or);
    for (const [x, y] of [[193, 28], [200, 25], [207, 28], [196, 35], [204, 35], [200, 41]]) courbe(g, `M${x - 3} ${y} q3 4 6 0`, "rgba(110,70,10,.7)", 1.300);
    // anses dorées
    courbe(g, "M74 126 Q30 118 31 146 Q36 170 78 173", or, 7); courbe(g, "M326 126 Q370 118 369 146 Q364 170 322 173", or, 7);
    // pied
    remplir(g, "M150 234 Q200 246 250 234 L260 274 H140 Z", lineaire(g, 140, 0, 260, 0, ["#c3cfdf", "#ffffff", "#dfe7f1", "#aab8cc"]));
    courbe(g, "M154 240 Q200 250 246 240", or, 3); courbe(g, "M144 266 H256", or, 4);
    for (let k = 0; k < 10; k++) ellipse(g, 155 + k * 10, 256, 2.400, 2.400, bleu);
  });
  finition(g, chemin, { volume: 14, liseré: .7, grainForce: .03 });
  dansForme(g, chemin, () => { reflet(g, 126, 156, 9, 28, .95, .35); reflet(g, 148, 72, 26, 7, .9, -.35); reflet(g, 286, 176, 5, 20, .5, -.4); });
}

export const DESSINS_LOT4 = { dino, pull, bocal, nain, chapeau, robot, blouson, cheval, abatjour, soupiere };
