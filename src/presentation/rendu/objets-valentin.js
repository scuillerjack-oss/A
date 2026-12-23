// Dessins dédiés des objets de la Saint-Valentin (0.13.0), même style que rendu/objets-lot2.js (Canvas 2D, repère
// 400 × 300) : volumes doux, matières lisibles (velours, satin, cristal, laiton, fer rouillé), palette rose ancien,
// rouge cerise et or chaud. Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-valentin.js.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grain, tissage, fibres, brosse, veinesBois, motif, eclairage, reflet, couture
} from "./peinture.js";

function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(chemin, "evenodd");
  dessin();
  g.restore();
}

// Finition commune (identique à rendu/objets-lot2.js) : grain, lumière d'atelier, volume, liseré clair, contour.
function finition(g, chemin, { volume = 16, lumiere = 1, liseré = .35, grainForce = .12, contour = "rgba(40,22,10,.55)" } = {}) {
  dansForme(g, chemin, () => {
    motif(g, grain(128, 9, 60), { alpha: grainForce, mode: "overlay" });
    eclairage(g, lumiere);
  });
  ombreInterne(g, chemin, "rgba(20,8,0,.55)", volume, 0, 0);
  ombreInterne(g, chemin, `rgba(255,248,230,${liseré})`, 6, -2, -3);
  g.save();
  g.lineWidth = 1.4;
  g.strokeStyle = contour;
  g.stroke(chemin);
  g.restore();
}

// Cœur centré en (x, y), demi-largeur ≈ s.
export function cheminCoeur(x, y, s) {
  return `M${x} ${y + s * .9} C${x - s * 1.25} ${y + s * .05} ${x - s * 1.1} ${y - s * .95} ${x - s * .5} ${y - s * .95} ` +
    `C${x - s * .2} ${y - s * .95} ${x} ${y - s * .7} ${x} ${y - s * .45} C${x} ${y - s * .7} ${x + s * .2} ${y - s * .95} ` +
    `${x + s * .5} ${y - s * .95} C${x + s * 1.1} ${y - s * .95} ${x + s * 1.25} ${y + s * .05} ${x} ${y + s * .9} Z`;
}

const orV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, [[0, "#6e4f14"], [.22, "#d9a93f"], [.45, "#fff0b0"], [.62, "#c9a043"], [1, "#5a3e0c"]]);
const orH = (g, y0, y1) => lineaire(g, 0, y0, 0, y1, [[0, "#fff0b0"], [.35, "#d9a93f"], [.7, "#8a6418"], [1, "#e7c46a"]]);

function etincelle(g, x, y, r, a = .95) {
  g.fillStyle = `rgba(255,252,236,${a})`;
  g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r);
  g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill();
}

// Rose en plastique : corolle, pétales en spirale, bords clairs.
function rose(g, x, y, r, teinte = ["#ff6f86", "#d0243f", "#6e0b1d"], ph = 0) {
  ellipse(g, x + 2, y + 3, r * 1.02, r * .95, "rgba(40,0,10,.35)");
  ellipse(g, x, y, r, r * .93, radial(g, x - r * .35, y - r * .4, r * .1, x, y, r * 1.05, teinte));
  for (let k = 0; k < 6; k++) {
    const a = ph + k * Math.PI / 3;
    g.save(); g.translate(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .46); g.rotate(a + Math.PI / 2);
    g.fillStyle = "rgba(255,120,140,.16)"; g.beginPath(); g.ellipse(0, 0, r * .52, r * .3, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(90,0,20,.45)"; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, r * .52, r * .3, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.restore();
  }
  for (let i = 0; i < 4; i++) {
    const rr = r * (.68 - i * .16), a0 = ph + i * 1.4;
    g.strokeStyle = "rgba(255,190,200,.55)"; g.lineWidth = 1.3;
    g.beginPath(); g.ellipse(x - .8, y - .8, rr, rr * .9, 0, a0, a0 + 3.9); g.stroke();
    g.strokeStyle = "rgba(70,0,15,.6)"; g.lineWidth = 1.5;
    g.beginPath(); g.ellipse(x + .6, y + .7, rr, rr * .9, 0, a0 + .25, a0 + 4.1); g.stroke();
  }
  ellipse(g, x, y, r * .13, r * .12, "rgba(60,0,12,.85)");
  reflet(g, x - r * .4, y - r * .45, r * .32, r * .14, .7, -.6);
}

function feuille(g, x, y, l, ang, c = "#2f6b3a") {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = lineaire(g, 0, -l * .3, 0, l * .3, ["#5aa060", c, "#173d20"]);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .36, l, 0); g.quadraticCurveTo(l * .5, l * .36, 0, 0); g.fill();
  g.strokeStyle = "rgba(220,255,210,.35)"; g.lineWidth = .9;
  g.beginPath(); g.moveTo(2, 0); g.lineTo(l * .92, 0); g.stroke();
  for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(l * k * .22, 0); g.lineTo(l * k * .22 + l * .12, -l * .12); g.moveTo(l * k * .22, 0); g.lineTo(l * k * .22 + l * .12, l * .12); g.stroke(); }
  g.restore();
}

// ------------------------------------------------------------------ 1. Bouquet de roses en plastique
function bouquet(g, chemin) {
  dansForme(g, chemin, () => {
    // feuillage sombre au fond
    g.fillStyle = radial(g, 200, 100, 10, 200, 110, 140, ["#3c7a45", "#24502c", "#11301a"]);
    g.fillRect(0, 0, W, H);
    for (const [x, y, l, a] of [[104, 120, 40, 3.5], [292, 118, 40, -.35], [118, 74, 34, -2.4], [282, 72, 34, -.8], [150, 140, 36, 2.4], [250, 142, 36, .7], [200, 28, 30, -1.57], [96, 100, 30, 3.0], [304, 98, 30, .1]]) feuille(g, x, y, l, a);
    // cornet en papier kraft plissé
    const cornet = "M132 150 L268 150 L210 278 L190 278 Z";
    remplir(g, cornet, lineaire(g, 130, 0, 270, 0, ["#a8743f", "#e2b878", "#c48e52", "#f0cd92", "#9a6534"]));
    for (const [x0, x1] of [[150, 196], [176, 199], [224, 201], [250, 204]]) courbe(g, `M${x0} 152 L${x1} 276`, "rgba(90,50,15,.35)", 1.4);
    for (const [x0, x1] of [[162, 197], [238, 203]]) courbe(g, `M${x0} 152 L${x1} 276`, "rgba(255,240,200,.45)", 1.2);
    // bord supérieur du cornet, festonné
    courbe(g, "M132 152 Q148 160 160 151 Q174 162 188 151 Q200 160 212 151 Q226 162 240 151 Q254 160 268 152", "rgba(70,40,10,.5)", 2);
    // roses (plastique brillant), de l'arrière vers l'avant
    const roses = [[152, 70, 25, 0], [248, 70, 25, 1.2], [200, 54, 27, .6], [124, 112, 23, 2], [276, 112, 23, .3], [176, 102, 28, 1.7], [226, 102, 28, 2.6], [200, 138, 22, .9]];
    roses.forEach(([x, y, r, ph], k) => rose(g, x, y, r, k % 3 === 2 ? ["#ff9bb0", "#e0506c", "#7a1a30"] : undefined, ph));
    // ruban de satin rose noué au col
    remplir(g, "M176 232 L224 232 L222 246 L178 246 Z", lineaire(g, 0, 232, 0, 246, ["#ffc2d0", "#e8758f", "#b84862"]));
    remplir(g, "M200 238 Q170 216 158 226 Q150 236 164 244 Q182 248 200 240 Z", lineaire(g, 150, 220, 200, 248, ["#ffd0db", "#e0607c"]));
    remplir(g, "M200 238 Q230 216 242 226 Q250 236 236 244 Q218 248 200 240 Z", lineaire(g, 250, 220, 200, 248, ["#ffd0db", "#e0607c"]));
    remplir(g, "M196 240 L184 270 L192 266 L198 274 L202 242 Z", "#d65874");
    remplir(g, "M204 240 L214 268 L206 264 L201 272 Z", "#c84a67");
    ellipse(g, 200, 239, 6, 5, "#f08aa1");
    courbe(g, "M162 226 Q178 222 196 236", "rgba(255,255,255,.55)", 1.3);
    // cellophane : grands reflets obliques
    g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, W, H);
    for (const [x, l] of [[140, 40], [230, 26]]) {
      g.save(); g.globalAlpha = .22; g.fillStyle = "#fff";
      g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 10, 40); g.lineTo(x - 20 + l, 270); g.lineTo(x - 26 + l, 270); g.fill(); g.restore();
    }
  });
  finition(g, chemin, { volume: 12, liseré: .45, grainForce: .06 });
  dansForme(g, chemin, () => { etincelle(g, 150, 46, 5); etincelle(g, 262, 150, 3.5, .8); });
}

// ------------------------------------------------------------------ 2. Écrin à bijoux en velours
function ecrin(g, chemin) {
  dansForme(g, chemin, () => {
    // velours bordeaux : dégradé profond, bords plus clairs (le velours accroche la lumière sur les arêtes)
    g.fillStyle = radial(g, 200, 170, 20, 200, 160, 230, ["#a3304f", "#7a1f3d", "#3f0a1c"]);
    g.fillRect(0, 0, W, H);
    motif(g, fibres(2, 2600, 51), { alpha: .5 });
    // couvercle ouvert : doublure de satin crème capitonnée
    const doublure = "M112 62 H288 L282 140 H118 Z";
    remplir(g, doublure, lineaire(g, 110, 60, 290, 140, ["#fff6ea", "#ead7c1", "#fff9f0", "#d9c2a8"]));
    g.save(); g.clip(new Path2D(doublure));
    for (let k = -6; k < 12; k++) {
      courbe(g, `M${100 + k * 22} 60 L${180 + k * 22} 142`, "rgba(150,110,80,.28)", 1.2);
      courbe(g, `M${300 - k * 22} 60 L${220 - k * 22} 142`, "rgba(150,110,80,.28)", 1.2);
    }
    for (let x = 122; x < 290; x += 22) for (let y = 72; y < 140; y += 22) ellipse(g, x + ((y / 22) % 2) * 11, y, 1.6, 1.6, "rgba(190,150,110,.6)");
    g.fillStyle = lineaire(g, 110, 60, 290, 140, ["rgba(255,255,255,.5)", "rgba(255,255,255,0)", "rgba(255,255,255,.3)"]);
    g.fillRect(0, 0, W, H);
    g.restore();
    // monogramme doré de la bijouterie
    g.save(); g.font = "italic 700 13px Georgia, serif"; g.fillStyle = "#b8862c"; g.textAlign = "center";
    g.fillText("Maison Lou", 200, 100); g.restore();
    courbe(g, "M164 108 Q200 116 236 108", "rgba(184,134,44,.8)", 1);
    // charnières en laiton
    for (const x of [140, 260]) remplir(g, `M${x - 12} 146 h24 v8 h-24 Z`, orH(g, 146, 154));
    // coussin de satin et bague solitaire
    remplir(g, "M100 158 H300 Q306 172 300 186 H100 Q94 172 100 158 Z", lineaire(g, 0, 158, 0, 186, ["#f7e6d6", "#c9ab90", "#efdcc8"]));
    trait(g, [[200, 160], [200, 184]], "rgba(90,60,40,.55)", 2.5);
    g.save(); g.lineWidth = 5; g.strokeStyle = orV(g, 184, 216);
    g.beginPath(); g.ellipse(200, 160, 15, 11, 0, Math.PI * .95, Math.PI * 2.05); g.stroke(); g.restore();
    // diamant taillé
    remplir(g, "M190 148 L195 140 H205 L210 148 L200 158 Z", lineaire(g, 190, 140, 210, 158, ["#ffffff", "#bfe4ff", "#eef8ff", "#9cc8ea"]));
    trait(g, [[190, 148], [210, 148]], "rgba(90,130,170,.6)", .8);
    trait(g, [[195, 140], [200, 158], [205, 140]], "rgba(90,130,170,.5)", .6);
    etincelle(g, 206, 142, 6);
    // face avant du coffret : velours, passepoil doré, fermoir
    remplir(g, "M80 190 H320 V196 H80 Z", orH(g, 190, 196));
    remplir(g, "M186 192 h28 v20 q-14 8 -28 0 Z", orV(g, 186, 214));
    ellipse(g, 200, 204, 3, 3, "#6e4f14");
    // velours : moirage doux et marques de pression
    for (const [x, y, r] of [[130, 230, 40], [270, 236, 34], [200, 90, 0]]) if (r) ellipse(g, x, y, r, r * .35, "rgba(255,170,200,.08)");
  });
  finition(g, chemin, { volume: 18, liseré: .55, grainForce: .08 });
  ombreInterne(g, chemin, "rgba(255,150,185,.35)", 4, 1, 1);
}

// ------------------------------------------------------------------ 3. Peluche cœur
function coeur(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 100, 10, 200, 150, 200, ["#ff9aac", "#e0566e", "#8f1f36"]);
    g.fillRect(0, 0, W, H);
    motif(g, fibres(5, 2600, 12), { alpha: 1 });
    // bras et pieds en velours plus sombre, coussinets clairs
    for (const [x, y] of [[80, 180], [320, 180]]) ellipse(g, x, y, 16, 12, "rgba(120,20,40,.35)");
    for (const x of [184, 216]) { ellipse(g, x, 266, 13, 8, "rgba(120,20,40,.3)"); ellipse(g, x, 268, 8, 4.5, "#ffd6de"); }
    // couture du ventre en cœur
    couture(g, cheminCoeur(200, 168, 46), "rgba(255,230,236,.8)", 1.4, [4, 3.5]);
    // museau et visage brodé
    ellipse(g, 200, 160, 34, 22, "rgba(255,214,222,.55)");
    for (const x of [168, 232]) {
      ellipse(g, x, 128, 11, 12, "#1c0d10");
      ellipse(g, x - 3, 124, 3.6, 3.6, "rgba(255,255,255,.95)");
      ellipse(g, x + 3, 132, 1.6, 1.6, "rgba(255,255,255,.7)");
    }
    for (const x of [148, 252]) ellipse(g, x, 156, 14, 8, "rgba(255,120,150,.5)");
    ellipse(g, 200, 150, 7, 5, "#4a1420");
    courbe(g, "M186 162 Q193 172 200 162 Q207 172 214 162", "#4a1420", 2.4);
    // petite étiquette de fête foraine cousue sur le côté
    remplir(g, "M286 214 l18 -6 l6 16 l-18 6 Z", "#fffaf0");
    trait(g, [[290, 216], [304, 211]], "#d0243f", 1.2);
    trait(g, [[292, 221], [302, 218]], "#3a6ad0", 1);
  });
  finition(g, chemin, { volume: 16, liseré: .25, grainForce: .14 });
  dansForme(g, chemin, () => reflet(g, 130, 80, 26, 14, .28, -.6));
}

// ------------------------------------------------------------------ 4. Cadre photo doré
function cadre(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 110, 10, 200, 160, 160, ["#fff0b0", "#d9a93f", "#8a6418", "#4f3608"]);
    g.fillRect(0, 0, W, H);
    // relief de la moulure : anneaux concentriques
    for (const [rx, ry, c, l] of [[96, 106, "rgba(80,50,5,.55)", 3], [90, 100, "rgba(255,240,180,.7)", 2], [82, 92, "rgba(80,50,5,.5)", 2.5]]) {
      g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(200, 162, rx, ry, 0, 0, Math.PI * 2); g.stroke();
    }
    // rang de perles et feuilles d'acanthe
    for (let k = 0; k < 44; k++) {
      const a = k / 44 * Math.PI * 2;
      const x = 200 + Math.cos(a) * 86, y = 162 + Math.sin(a) * 96;
      ellipse(g, x, y, 2.6, 2.6, radial(g, x - 1, y - 1, .2, x, y, 3, ["#fff6c8", "#c9973f", "#6e4f14"]));
    }
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2;
      g.save(); g.translate(200 + Math.cos(a) * 93, 162 + Math.sin(a) * 103); g.rotate(a + Math.PI / 2);
      remplir(g, "M-6 0 Q0 -7 6 0 Q0 3 -6 0 Z", "rgba(255,236,170,.55)");
      courbe(g, "M-6 0 Q0 -7 6 0", "rgba(90,60,10,.6)", .9);
      g.restore();
    }
    // photo de mariage sépia sous verre
    const photo = new Path2D(); photo.ellipse(200, 162, 74, 84, 0, 0, Math.PI * 2);
    g.save(); g.clip(photo);
    g.fillStyle = radial(g, 200, 140, 10, 200, 162, 100, ["#f3e1c0", "#d4b48a", "#8e6b44"]);
    g.fillRect(0, 0, W, H);
    // les mariés
    remplir(g, "M150 250 Q152 196 178 186 Q186 182 192 186 Q206 200 206 250 Z", "#3b2a1c");           // costume du marié
    remplir(g, "M176 186 L184 206 L192 186 Z", "#efe4cf");
    ellipse(g, 184, 160, 16, 19, "#c9a27a"); remplir(g, "M168 154 Q170 136 186 138 Q200 140 200 156 Q190 146 168 154 Z", "#2e2016");
    remplir(g, "M200 250 Q198 204 214 192 Q224 186 236 192 Q258 208 262 250 Z", "#fbf3e2");          // robe
    ellipse(g, 224, 166, 15, 18, "#d6b08a");
    remplir(g, "M206 160 Q214 136 232 140 Q250 148 252 200 Q262 230 256 250 L246 250 Q246 210 238 190 Q236 160 222 150 Z", "rgba(255,252,240,.75)"); // voile
    for (const [x, y] of [[224, 212], [214, 222], [232, 224], [222, 232]]) ellipse(g, x, y, 4, 4, "rgba(240,220,200,.9)"); // bouquet
    g.fillStyle = radial(g, 200, 162, 40, 200, 162, 90, [[0, "rgba(255,240,210,0)"], [1, "rgba(60,36,14,.55)"]]);
    g.fillRect(0, 0, W, H);
    motif(g, grain(128, 33, 70), { alpha: .25, mode: "overlay" });
    g.restore();
    ombreInterne(g, photo, "rgba(40,24,4,.7)", 8, 1, 2);
    // nœud de ruban doré au sommet
    remplir(g, "M200 36 Q176 14 162 22 Q154 32 172 46 Z", orH(g, 16, 48));
    remplir(g, "M200 36 Q224 14 238 22 Q246 32 228 46 Z", orH(g, 16, 48));
    courbe(g, "M200 36 Q176 14 162 22", "rgba(255,250,210,.8)", 1.2);
    courbe(g, "M200 36 Q224 14 238 22", "rgba(255,250,210,.8)", 1.2);
    ellipse(g, 200, 37, 7, 6, orV(g, 193, 207));
  });
  finition(g, chemin, { volume: 12, liseré: .5, grainForce: .1 });
  dansForme(g, chemin, () => { reflet(g, 166, 110, 22, 9, .45, -.8); etincelle(g, 120, 120, 5); etincelle(g, 276, 214, 4, .8); });
}

// ------------------------------------------------------------------ 5. Bougeoir en cristal (bougie rouge)
// dessin fait sur le gabarit d'origine, agrandi comme la silhouette de la fiche (×1,5 en largeur, ×1,17 en hauteur)
const gabaritBougeoir = g => { g.translate(200, 20); g.scale(1.5, 258 / 220); g.translate(-200, -42); };
function bougeoir(g, chemin, fiche, fond) {
  dansForme(g, chemin, () => {
    if (fond) {
      g.save(); g.globalAlpha = .85; g.translate(200, 200); g.scale(1.14, 1.08); g.translate(-204, -196);
      g.drawImage(fond, 0, 0, W, H); g.restore();
    }
    g.fillStyle = "rgba(220,240,250,.32)";
    g.fillRect(0, 0, W, H);
    gabaritBougeoir(g);
    // bougie de cire rouge, coulures
    remplir(g, "M188 116 V50 Q188 42 200 42 Q212 42 212 50 V116 Z", lineaire(g, 188, 0, 212, 0, ["#7a0f22", "#d63a52", "#ff8a9a", "#c42a44", "#6a0c1c"]));
    remplir(g, "M188 52 Q194 58 192 74 Q191 80 194 80 Q197 80 196 70 Q197 60 202 56 Q206 64 207 86 Q208 92 211 90 Q213 78 212 52 Z", "rgba(255,160,175,.45)");
    ellipse(g, 200, 47, 11, 3.5, "#e9586e");
    trait(g, [[200, 46], [201, 38]], "#2a1a12", 1.6);
    // cristal : coupelle, nœud taillé, pied
    const cristal = "M154 116 H246 Q256 116 252 126 Q246 134 224 136 L218 150 Q240 154 238 168 Q236 182 216 186 L214 212 Q262 222 280 246 Q286 260 270 262 H130 Q114 260 120 246 Q138 222 186 212 L184 186 Q164 182 162 168 Q160 154 182 150 L176 136 Q154 134 148 126 Q144 116 154 116 Z";
    remplir(g, cristal, lineaire(g, 120, 0, 280, 0, ["rgba(255,255,255,.5)", "rgba(190,226,246,.22)", "rgba(255,255,255,.35)", "rgba(120,170,200,.3)"]));
    // facettes : losanges sur le nœud, rayons sur le pied
    for (let x = 168; x <= 232; x += 9) courbe(g, `M${x} 154 L${x + (x < 200 ? -3 : 3)} 182`, x % 2 ? "rgba(255,255,255,.55)" : "rgba(60,110,140,.35)", 1.3);
    for (let k = -6; k <= 6; k++) courbe(g, `M${200 + k * 3} 214 L${200 + k * 13} 260`, k % 2 ? "rgba(255,255,255,.45)" : "rgba(60,110,140,.3)", 1.2);
    courbe(g, "M150 126 Q200 140 250 126", "rgba(255,255,255,.7)", 1.4);
    courbe(g, "M124 250 Q200 266 276 250", "rgba(255,255,255,.6)", 1.6);
    // éclats prismatiques
    for (const [x, y, c] of [[172, 166, "rgba(255,120,160,.4)"], [228, 170, "rgba(120,200,255,.45)"], [150, 244, "rgba(255,230,120,.4)"], [250, 240, "rgba(170,120,255,.35)"]]) ellipse(g, x, y, 5, 9, c);
  });
  ombreInterne(g, chemin, "rgba(40,90,120,.6)", 8, 0, 0);
  ombreInterne(g, chemin, "rgba(255,255,255,.9)", 3, 1.5, 1);
  dansForme(g, chemin, () => {
    gabaritBougeoir(g);
    reflet(g, 194, 80, 3, 22, .75);
    reflet(g, 176, 168, 4, 12, .9);
    reflet(g, 146, 246, 10, 3, .7, -.2);
    etincelle(g, 230, 160, 6); etincelle(g, 262, 246, 4.5, .85); etincelle(g, 160, 124, 3.5, .8);
  });
  g.save(); g.lineWidth = 1.4; g.strokeStyle = "rgba(40,90,120,.55)"; g.stroke(chemin); g.restore();
}

// ------------------------------------------------------------------ 6. Boîte de chocolats en métal
function chocolats(g, chemin) {
  dansForme(g, chemin, () => {
    // fer-blanc laqué rouge cerise
    g.fillStyle = lineaire(g, 0, 96, 0, 264, ["#e04a5e", "#b3243a", "#7a1424", "#a51f34"]);
    g.fillRect(0, 0, W, H);
    motif(g, brosse(), { alpha: .25, mode: "overlay" });
    // couvercle : bande et filets dorés
    remplir(g, "M66 106 H334 V130 H66 Z", lineaire(g, 0, 100, 0, 136, ["#d43a50", "#9a1c30"]));
    for (const y of [100, 132]) remplir(g, `M66 ${y} H334 V${y + 4} H66 Z`, orH(g, y, y + 4));
    // cartouche peint : fond crème, roses et lettrage d'époque
    remplir(g, "M200 150 C268 150 300 172 300 200 C300 228 268 250 200 250 C132 250 100 228 100 200 C100 172 132 150 200 150 Z", lineaire(g, 0, 150, 0, 250, ["#fff8ec", "#f1dfc6"]));
    courbe(g, "M200 150 C268 150 300 172 300 200 C300 228 268 250 200 250 C132 250 100 228 100 200 C100 172 132 150 200 150 Z", orV(g, 100, 300), 3);
    for (const [x, y, r] of [[124, 194, 12], [276, 204, 12], [146, 176, 8], [256, 226, 8]]) rose(g, x, y, r, ["#ff9bb0", "#d0405c", "#7a1a30"], x / 50);
    for (const [x, y, a] of [[112, 182, -2.4], [288, 218, .6], [132, 170, -2.8], [268, 232, .4]]) feuille(g, x, y, 16, a);
    g.save(); g.textAlign = "center"; g.fillStyle = "#7a1424";
    g.font = "italic 700 22px Georgia, serif"; g.fillText("Chocolats", 200, 202);
    g.font = "600 8px Georgia, serif"; g.fillStyle = "#9a6a2a"; g.fillText("CONFISERIE DU PONT · 1958", 200, 220);
    g.restore();
    // ruban de satin rose et nœud
    remplir(g, "M190 96 H210 V138 H190 Z", lineaire(g, 190, 0, 210, 0, ["#e87a92", "#ffc9d6", "#d85d78"]));
    remplir(g, "M66 112 H334 V124 H66 Z", lineaire(g, 0, 112, 0, 124, ["#ffc9d6", "#e87a92", "#c84a67"]));
    trait(g, [[66, 113.5], [334, 113.5]], "rgba(255,255,255,.5)", 1);
    remplir(g, "M200 82 Q176 52 158 60 Q146 70 160 88 Q176 98 200 90 Z", lineaire(g, 146, 56, 200, 96, ["#ffd2dc", "#e2617e"]));
    remplir(g, "M200 82 Q224 52 242 60 Q254 70 240 88 Q224 98 200 90 Z", lineaire(g, 254, 56, 200, 96, ["#ffd2dc", "#e2617e"]));
    courbe(g, "M160 66 Q176 58 196 82", "rgba(255,255,255,.6)", 1.4);
    courbe(g, "M240 66 Q224 58 204 82", "rgba(255,255,255,.45)", 1.2);
    ellipse(g, 200, 86, 9, 8, lineaire(g, 0, 78, 0, 94, ["#ffb3c4", "#d65874"]));
    // arêtes du métal
    trait(g, [[74, 140], [74, 256]], "rgba(255,200,200,.35)", 2);
    trait(g, [[326, 140], [326, 256]], "rgba(60,0,10,.4)", 2);
  });
  finition(g, chemin, { volume: 12, liseré: .45, grainForce: .06 });
  dansForme(g, chemin, () => { reflet(g, 110, 116, 30, 5, .55); reflet(g, 90, 200, 4, 40, .35); reflet(g, 300, 116, 12, 3, .4); });
}

// ------------------------------------------------------------------ 7. Carte musicale vintage
function carte(g, chemin) {
  dansForme(g, chemin, () => {
    // volet gauche (écrit à la main) plus sombre vers le pli
    remplir(g, "M56 60 L200 92 L200 272 L56 250 Z", lineaire(g, 56, 0, 200, 0, ["#fbf1e2", "#f2e2cc", "#d9c3a6"]));
    remplir(g, "M200 92 L344 60 V250 L200 272 Z", lineaire(g, 200, 0, 344, 0, ["#e6cfb2", "#fbefe0", "#f6e6d2"]));
    // dentelle de papier du volet droit
    g.save(); g.clip(new Path2D("M214 102 L330 80 V236 L214 256 Z"));
    g.fillStyle = "#f7d8dc"; g.fillRect(0, 0, W, H);
    for (let x = 206; x < 340; x += 10) for (let y = 74; y < 262; y += 10) ellipse(g, x + (y % 20 ? 5 : 0), y, 2.4, 2.4, "rgba(255,255,255,.75)");
    g.restore();
    courbe(g, "M214 102 L330 80 V236 L214 256 Z", "rgba(190,90,110,.6)", 1.4, [2, 2]);
    // grand cœur imprimé, argenté sur les bords
    remplir(g, cheminCoeur(272, 160, 40), radial(g, 260, 140, 4, 272, 160, 48, ["#ff6f86", "#d0243f", "#7a0f22"]));
    courbe(g, cheminCoeur(272, 160, 40), "rgba(255,220,226,.9)", 2);
    courbe(g, cheminCoeur(272, 160, 33), "rgba(255,255,255,.4)", 1, [3, 3]);
    // notes de musique qui s'envolent
    g.save(); g.fillStyle = "#7a1424"; g.font = "700 18px Georgia, serif"; g.textAlign = "center";
    g.fillText("♪", 236, 112); g.fillText("♫", 312, 214); g.font = "700 13px Georgia, serif"; g.fillText("♪", 318, 104);
    g.restore();
    // puce musicale ronde au bas du volet droit
    ellipse(g, 272, 232, 13, 9, orV(g, 259, 285));
    ellipse(g, 272, 232, 8, 5, "#5a3e0c");
    for (let k = 0; k < 6; k++) ellipse(g, 268 + k * 1.6 - 4, 232, .7, .7, "rgba(255,230,160,.7)");
    // mot doux manuscrit (volet gauche) : lignes d'écriture penchée
    g.save(); g.strokeStyle = "rgba(70,40,90,.75)"; g.lineWidth = 1.3; g.lineCap = "round";
    for (let l = 0; l < 6; l++) {
      const y0 = 116 + l * 20 + l * 1.5, x0 = 76, long = l === 5 ? 50 : 96 - (l % 2) * 10;
      g.beginPath();
      for (let x = 0; x <= long; x += 3) g.lineTo(x0 + x, y0 + x * .2 + Math.sin(x * .9 + l) * 2.4);
      g.stroke();
    }
    g.restore();
    g.save(); g.font = "italic 700 15px Georgia, serif"; g.fillStyle = "rgba(70,40,90,.85)"; g.fillText("Mon cœur,", 74, 104); g.restore();
    remplir(g, cheminCoeur(150, 236, 8), "#d0243f");
    // pli central : ombre et lumière
    trait(g, [[200, 92], [200, 272]], "rgba(90,60,30,.45)", 2.4);
    trait(g, [[202, 94], [202, 270]], "rgba(255,255,255,.6)", 1);
    // coins un peu usés
    ellipse(g, 64, 74, 8, 6, "rgba(160,120,80,.25)");
    ellipse(g, 336, 240, 8, 6, "rgba(160,120,80,.25)");
  });
  finition(g, chemin, { volume: 10, liseré: .4, grainForce: .16 });
}

// Cœur paramétrique (même courbe que la silhouette du coussin, objets-valentin.js), sans volant.
function coeurParametrique(cx, cy, ex, ey, n = 72) {
  let d = "";
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * Math.PI * 2;
    const x = cx + ex * 16 * Math.sin(t) ** 3;
    const y = cy - ey * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    d += `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return `${d}Z`;
}

// ------------------------------------------------------------------ 8. Coussin cœur en satin
function satin(g, chemin) {
  const interieur = coeurParametrique(200, 142, 8.7, 7);
  dansForme(g, chemin, () => {
    // volant de dentelle ivoire
    g.fillStyle = "#fbf3e8"; g.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 9) for (let y = 0; y < H; y += 9) ellipse(g, x + ((y / 9) % 2) * 4.5, y, 2.2, 2.2, "rgba(200,170,150,.45)");
    motif(g, tissage(2, "rgba(255,255,255,.2)", "rgba(120,90,70,.12)"));
    // satin rouge : grands plis de lumière
    g.save(); g.clip(new Path2D(interieur));
    g.fillStyle = radial(g, 150, 96, 6, 200, 150, 200, ["#f25a72", "#c4203c", "#860c24", "#4a0614"]);
    g.fillRect(0, 0, W, H);
    for (const [x0, y0, x1, y1, a] of [[90, 60, 220, 220, .2], [180, 50, 320, 190, .14], [120, 170, 260, 260, .1]]) {
      g.fillStyle = lineaire(g, x0, y0, x1, y1, [[0, "rgba(255,255,255,0)"], [.45, `rgba(255,220,226,${a})`], [.55, `rgba(255,240,244,${a * 1.4})`], [.65, `rgba(255,220,226,${a})`], [1, "rgba(255,255,255,0)"]]);
      g.fillRect(0, 0, W, H);
    }
    // capitonnage : plis rayonnants vers le bouton central
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2 + .2;
      const ex = 200 + Math.cos(a) * 70, ey = 152 + Math.sin(a) * 52;
      courbe(g, `M206 156 Q${200 + Math.cos(a + .35) * 40} ${152 + Math.sin(a + .35) * 30} ${ex} ${ey}`, "rgba(60,0,14,.22)", 3);
      courbe(g, `M204 150 Q${198 + Math.cos(a + .35) * 40} ${148 + Math.sin(a + .35) * 30} ${ex - 2} ${ey - 2}`, "rgba(255,190,200,.16)", 1.4);
    }
    g.restore();
    couture(g, interieur, "rgba(255,230,236,.75)", 1.2, [3, 3]);
    ombreInterne(g, new Path2D(interieur), "rgba(60,0,12,.5)", 10, 0, 0);
    // bouton recouvert de satin
    ellipse(g, 200, 152, 10, 9, radial(g, 197, 148, 1, 200, 152, 11, ["#ff9aac", "#c22a44", "#6e0b1d"]));
    reflet(g, 197, 148, 4, 2.5, .8);
    // petit nœud de ruban au creux du cœur
    remplir(g, "M200 70 Q186 58 178 64 Q174 72 186 76 Z", "#f6e8da");
    remplir(g, "M200 70 Q214 58 222 64 Q226 72 214 76 Z", "#f6e8da");
    ellipse(g, 200, 71, 4, 3.5, "#e8d4c0");
  });
  finition(g, chemin, { volume: 12, liseré: .4, grainForce: .08, lumiere: .7 });
  dansForme(g, chemin, () => { reflet(g, 130, 96, 28, 9, .35, -.7); reflet(g, 262, 88, 14, 5, .25, .6); });
}

// ------------------------------------------------------------------ 9. Tourne-disque valise et son slow
function vinyle(g, chemin) {
  dansForme(g, chemin, () => {
    // valise en teck
    g.drawImage(veinesBois("#8a4a2a"), 0, 0, W, H);
    g.fillStyle = "rgba(40,14,4,.18)"; g.fillRect(0, 0, W, H);
    // intérieur du couvercle : simili rose poudré et grille de haut-parleur
    remplir(g, "M100 40 H300 V106 H100 Z", lineaire(g, 0, 40, 0, 106, ["#f4b8c0", "#e0909c", "#c97582"]));
    motif(g, grain(64, 17, 30), { alpha: .1, mode: "overlay" });
    g.save(); g.clip(new Path2D("M100 40 H300 V106 H100 Z"));
    for (let x = 100; x < 300; x += 5) for (let y = 40; y < 106; y += 5) ellipse(g, x + (y % 10 ? 2.5 : 0), y, 1, 1, "rgba(120,50,60,.22)");
    g.restore();
    ellipse(g, 200, 73, 26, 26, radial(g, 196, 68, 2, 200, 73, 27, ["#7a4a50", "#3a1a20", "#1e0c10"]));
    for (let r = 8; r < 26; r += 4) { g.strokeStyle = "rgba(255,200,210,.14)"; g.lineWidth = 1; g.beginPath(); g.arc(200, 73, r, 0, Math.PI * 2); g.stroke(); }
    remplir(g, "M150 48 h100 v6 h-100 Z", orH(g, 48, 54));
    // platine crème
    remplir(g, "M70 124 H330 V230 H70 Z", lineaire(g, 0, 124, 0, 230, ["#fbf1e0", "#e9d9bf"]));
    // plateau et disque noir aux sillons brillants
    ellipse(g, 182, 180, 96, 46, "#1a1214");
    ellipse(g, 180, 176, 94, 44, radial(g, 150, 160, 6, 180, 176, 96, ["#3a2c30", "#120c0e", "#060404"]));
    for (let r = 20; r < 92; r += 4.5) { g.strokeStyle = `rgba(255,255,255,${.04 + (r % 9 < 4 ? .03 : 0)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(180, 176, r, r * .47, 0, 0, Math.PI * 2); g.stroke(); }
    g.save(); g.globalCompositeOperation = "lighter";
    g.fillStyle = "rgba(255,240,240,.13)"; g.beginPath(); g.moveTo(180, 176); g.ellipse(180, 176, 92, 43, 0, 3.6, 4.3); g.fill();
    g.beginPath(); g.moveTo(180, 176); g.ellipse(180, 176, 92, 43, 0, .5, 1.1); g.fill();
    g.restore();
    // étiquette rouge « SLOW »
    ellipse(g, 180, 176, 24, 11.5, radial(g, 176, 172, 1, 180, 176, 24, ["#ff6f86", "#c22a44", "#7a0f22"]));
    g.save(); g.font = "italic 900 10px Georgia, serif"; g.fillStyle = "#fff0d8"; g.textAlign = "center"; g.fillText("slow", 180, 175);
    g.font = "600 5px Georgia, serif"; g.fillText("45 TOURS · 1972", 180, 183); g.restore();
    ellipse(g, 180, 176, 2.4, 1.3, "#e9d9bf");
    // bras de lecture chromé
    ellipse(g, 300, 146, 12, 8, lineaire(g, 288, 0, 312, 0, ["#7a8288", "#f4f6f7", "#8a9298"]));
    trait(g, [[300, 146], [262, 186], [240, 194]], lineaire(g, 300, 140, 240, 196, ["#ffffff", "#9aa6ab", "#e8eef0"]), 3.4);
    remplir(g, "M232 190 l14 -4 l3 9 l-14 4 Z", "#2a2a2e");
    // boutons de vitesse et de volume
    for (const [x, c] of [[304, "#c22a44"], [320, "#e9d9bf"]]) { ellipse(g, x, 206, 6, 4, "rgba(0,0,0,.35)"); ellipse(g, x, 204, 6, 4, c); }
    // façade : bande de teck, coins et fermoirs en laiton
    remplir(g, "M56 232 H344 V236 H56 Z", "rgba(30,10,2,.45)");
    for (const x of [96, 304]) { remplir(g, `M${x - 10} 238 h20 v14 h-20 Z`, orV(g, x - 10, x + 10)); ellipse(g, x, 245, 2.5, 2.5, "#5a3e0c"); }
    for (const [x, y] of [[62, 118], [338, 118], [62, 256], [338, 256], [92, 34], [308, 34]]) ellipse(g, x, y, 5, 5, orV(g, x - 5, x + 5));
  });
  finition(g, chemin, { volume: 14, liseré: .35 });
  dansForme(g, chemin, () => { reflet(g, 132, 160, 22, 6, .3, -.3); reflet(g, 300, 142, 4, 2, .8); });
}

// ------------------------------------------------------------------ 10. Cadenas d'amour rouillé
function cadenas(g, chemin) {
  dansForme(g, chemin, () => {
    // anse en acier brossé
    g.fillStyle = lineaire(g, 130, 0, 270, 0, ["#6c7378", "#e8eef0", "#8a9298", "#f4f8fa", "#5a6268"]);
    g.fillRect(0, 0, W, 130);
    motif(g, brosse(), { alpha: .4, mode: "overlay" });
    courbe(g, "M144 124 V96 Q144 36 200 36 Q256 36 256 96 V124", "rgba(255,255,255,.55)", 2);
    // corps en cœur, émail rouge passé
    const corps = "M132 114 C100 116 86 140 88 168 C92 212 150 240 200 272 C250 240 308 212 312 168 C314 140 300 116 268 114 Q236 112 200 132 Q164 112 132 114 Z";
    remplir(g, corps, radial(g, 170, 150, 10, 200, 180, 140, ["#e0705a", "#b5452f", "#6e2416"]));
    g.save(); g.clip(new Path2D(corps));
    motif(g, brosse(), { alpha: .3, mode: "overlay" });
    // plaques de rouille et piqûres (le dessin propre garde les traces du temps, la saleté vient en plus)
    for (const [x, y, r] of [[114, 150, 20], [290, 184, 18], [214, 246, 13], [256, 136, 10]]) {
      for (let k = 0; k < 14; k++) {
        const a = k * 2.39, d = r * (.2 + (k % 5) * .17);
        ellipse(g, x + Math.cos(a) * d, y + Math.sin(a) * d * .7, r * (.32 - (k % 4) * .05), r * (.22 - (k % 3) * .04), `rgba(${110 + (k % 3) * 20},${50 + (k % 2) * 14},18,${.18 + (k % 4) * .05})`, a);
      }
    }
    g.restore();
    courbe(g, corps, "rgba(255,200,180,.35)", 2);
    // initiales gravées dans un petit cœur
    courbe(g, cheminCoeur(200, 172, 30), "rgba(70,20,10,.6)", 2.2);
    courbe(g, cheminCoeur(201, 173, 30), "rgba(255,210,190,.35)", 1);
    g.save(); g.font = "italic 700 17px Georgia, serif"; g.textAlign = "center"; g.fillStyle = "rgba(60,16,8,.75)";
    g.fillText("L + M", 200, 172); g.fillStyle = "rgba(255,210,190,.35)"; g.fillText("L + M", 201, 173);
    g.font = "600 9px Georgia, serif"; g.fillStyle = "rgba(60,16,8,.7)"; g.fillText("2006", 200, 186); g.restore();
    // trou de serrure en laiton
    ellipse(g, 200, 226, 11, 11, orV(g, 189, 211));
    ellipse(g, 200, 223, 3.6, 3.6, "#1a0c06");
    remplir(g, "M197.5 224 L196 234 H204 L202.5 224 Z", "#1a0c06");
    // jonctions de l'anse
    for (const x of [144, 256]) remplir(g, `M${x - 14} 112 h28 v6 h-28 Z`, "rgba(40,20,10,.45)");
  });
  finition(g, chemin, { volume: 12, liseré: .4, grainForce: .12 });
  dansForme(g, chemin, () => { reflet(g, 150, 142, 18, 7, .35, -.6); reflet(g, 166, 70, 4, 20, .5, .3); });
}

export const DESSINS_VALENTIN = { bouquet, ecrin, coeur, cadre, bougeoir, chocolats, carte, satin, vinyle, cadenas };
