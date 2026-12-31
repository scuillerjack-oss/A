// Dessins détaillés des objets (Canvas 2D, repère 400 × 300).
// Chaque objet a son dessin dédié ; un objet sans dessin dédié est peint avec le rendu
// générique de sa matière (il reste jouable et présentable dès qu'on ajoute sa fiche).
import { OBJETS } from "../../domain/objets.js";
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, rgba, nuance, ombreInterne, ombrePortee,
  grain, tissage, grainCuir, fibres, brosse, veinesBois, motif, eclairage, reflet, couture
} from "./peinture.js";
import { DESSINS_LOT2 } from "./objets-lot2.js";
import { DESSINS_LOT3 } from "./objets-lot3.js";
import { DESSINS_LOT4 } from "./objets-lot4.js";
import { DESSINS_LOT5 } from "./objets-lot5.js";
import { DESSINS_LOT6 } from "./objets-lot6.js";
import { DESSINS_LOT7 } from "./objets-lot7.js";
import { DESSINS_LOT8 } from "./objets-lot8.js";
import { DESSINS_PRESTIGE } from "./objets-prestige.js";
import { DESSINS_PRESTIGE2 } from "./objets-prestige2.js";
import { DESSINS_VALENTIN } from "./objets-valentin.js";
import { langue } from "../../domain/i18n.js";
// 0.9.0 : le paillasson dit « WELCOME » en anglais (décor peint, le reste des inscriptions est d'époque)
const motPaillasson = () => (langue() === "en" ? "WELCOME" : "BIENVENUE");

const chemins = new Map();
export function cheminObjet(id) {
  if (!chemins.has(id)) chemins.set(id, new Path2D(OBJETS[id].silhouette));
  return chemins.get(id);
}

function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(chemin, "evenodd");
  dessin();
  g.restore();
}

// Finition commune : grain, lumière d'atelier, volume par ombre interne, liseré clair.
function finition(g, chemin, { volume = 16, lumiere = 1, liseré = .35, grainForce = .12 } = {}) {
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

// ------------------------------------------------------------------ Paillasson (fibre de coco)
function paillasson(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 64, 72, 336, 227, ["#c99a5f", "#b88a56", "#9c7041"]);
    g.fillRect(0, 0, W, H);
    motif(g, fibres(7, 1400, 2), { alpha: 1 });
    motif(g, fibres(5, 900, 5), { alpha: .8 });
    // bordure caoutchouc
    g.lineWidth = 16;
    g.strokeStyle = "#4a3a30";
    g.stroke(chemin);
    g.lineWidth = 1.5;
    g.strokeStyle = "rgba(255,255,255,.12)";
    courbe(g, "M80 84 H320 Q326 84 326 90 V210 Q326 216 320 216 H80 Q74 216 74 210 V90 Q74 84 80 84 Z", "rgba(0,0,0,.35)", 2);
    // texte tressé « BIENVENUE »
    g.save();
    g.font = "900 27px Georgia, 'Times New Roman', serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(70,40,20,.82)";
    g.fillText(motPaillasson(), 200, 152);
    g.globalCompositeOperation = "source-atop";
    motif(g, fibres(4, 700, 7), { alpha: .9 });
    g.restore();
    g.save();
    g.font = "900 27px Georgia, 'Times New Roman', serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "rgba(255,230,180,.12)";
    g.fillText(motPaillasson(), 199, 150);
    g.restore();
    // petits losanges de Jack
    for (const x of [100, 300]) {
      trait(g, [[x - 8, 151], [x, 142], [x + 8, 151], [x, 160], [x - 8, 151]], "rgba(80,48,28,.85)", 2.5);
      ellipse(g, x, 151, 2.4, 2.4, "#f0cf92");
    }
    // rangées de fibres du prototype
    for (let x = 95; x < 309; x += 8) {
      trait(g, [[x, 100], [x + 3, 106], [x, 113]], "rgba(255,236,190,.35)", 1.4);
      trait(g, [[x, 187], [x + 3, 193], [x, 200]], "rgba(255,236,190,.35)", 1.4);
    }
  });
  finition(g, chemin, { volume: 10, grainForce: .18 });
}

// ------------------------------------------------------------------ Coussin (velours brodé)
function coussin(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 190, 130, 10, 200, 150, 190, ["#f0b096", "#d18b70", "#a45d47", "#7d4033"]);
    g.fillRect(0, 0, W, H);
    motif(g, tissage(2, "rgba(255,255,255,.08)", "rgba(0,0,0,.1)"), { alpha: 1 });
    // plis qui rayonnent vers le bouton central
    for (const [x, y] of [[101, 57], [299, 57], [100, 243], [301, 243], [200, 65], [201, 235], [91, 150], [310, 150]]) {
      g.save();
      g.strokeStyle = "rgba(90,35,25,.22)";
      g.lineWidth = 5;
      g.filter = "blur(2px)";
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + 200) / 2 + 8, (y + 150) / 2 - 6, 200, 150); g.stroke();
      g.restore();
      trait(g, [[x * .7 + 60, y * .7 + 45], [x * .3 + 140, y * .3 + 105]], "rgba(255,220,200,.18)", 1.5);
    }
    // broderie : fleur et losanges du prototype
    couture(g, "M106 74 Q199 87 293 74 Q283 149 294 226 Q200 212 106 226 Q114 149 106 74 Z", "rgba(255,232,210,.85)", 1.3, [3, 3]);
    for (const x of [139, 259]) for (const y of [114, 188]) {
      trait(g, [[x - 5, y], [x, y - 6], [x + 5, y], [x, y + 6], [x - 5, y]], "rgba(255,230,200,.7)", 1.3);
    }
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      g.save();
      g.translate(200, 150);
      g.rotate(a);
      ellipse(g, 0, -22, 7, 14, "rgba(250,214,140,.95)");
      ellipse(g, 0, -24, 4, 8, "rgba(255,240,200,.9)");
      g.restore();
    }
    ellipse(g, 200, 150, 10, 10, "#7d3c2e");
    ellipse(g, 200, 150, 8, 8, radial(g, 197, 147, 1, 200, 150, 9, ["#d98b6a", "#8a4434"]));
    ellipse(g, 198, 148, 2.5, 2, "rgba(255,255,255,.6)");
    // reflet du velours sur le bombé (prototype)
    ellipse(g, 191, 111, 70, 22, "rgba(255,240,225,.12)");
  });
  // passepoil et pompons aux coins
  g.save();
  g.lineWidth = 5;
  g.strokeStyle = "#8c4a3b";
  g.stroke(chemin);
  g.lineWidth = 2;
  g.strokeStyle = "rgba(255,210,190,.35)";
  g.setLineDash([2, 3]);
  g.stroke(chemin);
  g.restore();
  finition(g, chemin, { volume: 26, liseré: .25 });
  for (const [x, y] of [[101, 57], [299, 57], [100, 243], [301, 243]]) {
    ellipse(g, x, y, 7, 7, radial(g, x - 2, y - 2, 1, x, y, 8, ["#f4c9a6", "#a95c46"]));
  }
}

// ------------------------------------------------------------------ Tapis (laine à losanges)
function tapis(g, chemin) {
  // franges hors surface nettoyable (prototype)
  for (let y = 62; y <= 240; y += 4.5) {
    trait(g, [[36, y], [28, y + 1], [21, y + 3]], "#e3cf9f", 2);
    trait(g, [[364, y], [372, y + 1], [379, y + 3]], "#e3cf9f", 2);
    trait(g, [[36, y], [28, y + 1]], "rgba(120,90,50,.35)", .6);
  }
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 35, 51, 365, 249, ["#668b88", "#547775", "#3e5d5c"]);
    g.fillRect(0, 0, W, H);
    // cadres
    g.lineWidth = 10; g.strokeStyle = "#7d3f33"; g.strokeRect(45, 61, 310, 178);
    g.lineWidth = 3; g.strokeStyle = "#efdaa2"; g.strokeRect(45, 61, 310, 178);
    g.lineWidth = 2.5; g.strokeStyle = "#d69575"; g.strokeRect(56, 72, 288, 156);
    for (let x = 52; x < 350; x += 12) {
      trait(g, [[x, 56], [x + 6, 61], [x + 12, 56]], "#efdaa2", 1.6);
      trait(g, [[x, 244], [x + 6, 239], [x + 12, 244]], "#efdaa2", 1.6);
    }
    // médaillon central
    g.save();
    g.translate(200, 150);
    remplir(g, "M0 -62 L92 0 L0 62 L-92 0 Z", "#7d3f33");
    remplir(g, "M0 -50 L74 0 L0 50 L-74 0 Z", "#c98a64");
    remplir(g, "M0 -36 L52 0 L0 36 L-52 0 Z", "#2f4c4b");
    remplir(g, "M0 -20 L28 0 L0 20 L-28 0 Z", "#efdaa2");
    ellipse(g, 0, 0, 7, 7, "#7d3f33");
    courbe(g, "M0 -62 L92 0 L0 62 L-92 0 Z", "#efdaa2", 2);
    courbe(g, "M0 -36 L52 0 L0 36 L-52 0 Z", "#efdaa2", 1.5);
    g.restore();
    // losanges du prototype dans les coins
    for (const [x, y] of [[89, 104], [311, 104], [89, 196], [311, 196]]) {
      trait(g, [[x - 20, y], [x, y - 16], [x + 20, y], [x, y + 16], [x - 20, y]], "#f0d7a2", 2);
      ellipse(g, x, y, 5, 5, "#e5aa83");
    }
    motif(g, fibres(4, 1600, 4), { alpha: .9 });
    motif(g, tissage(2, "rgba(255,255,255,.06)", "rgba(0,0,0,.12)"), { alpha: 1 });
  });
  finition(g, chemin, { volume: 9, liseré: .2, grainForce: .16 });
}

// ------------------------------------------------------------------ Doudou lapin
function doudou(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 190, 120, 10, 200, 150, 200, ["#c4dcbd", "#9cb997", "#6f8f6c"]);
    g.fillRect(0, 0, W, H);
    motif(g, fibres(2.5, 1600, 6), { alpha: .55 });
    // 0.22.0 : longues oreilles de lapin (il passait pour un ourson), intérieur rose et couture
    for (const [d, bord] of [["M184 84 C188 62 184 38 178 28 Q171 22 168 30 C164 46 172 72 184 84 Z", "M187 86 C191 62 187 36 180 24"],
      ["M216 84 C212 62 216 38 222 28 Q229 22 232 30 C236 46 228 72 216 84 Z", "M213 86 C209 62 213 36 220 24"]]) {
      remplir(g, d, "#f1b9b0");
      couture(g, d, "rgba(160,90,84,.55)", 1, [2.5, 2.5]);
      courbe(g, bord, "rgba(255,255,255,.25)", 2);
    }
    // corps dessiné à l'échelle de la nouvelle silhouette
    g.save();
    g.translate(40, 62);
    g.scale(.8, .8);
    // ventre
    ellipse(g, 200, 180, 42, 46, radial(g, 196, 168, 4, 200, 182, 48, ["#e9f1d8", "#cfe0bf"]));
    couture(g, "M158 180 Q160 134 200 134 Q240 134 242 180 Q240 226 200 226 Q160 226 158 180 Z", "rgba(98,130,96,.8)", 1, [2.5, 2.5]);
    // visage
    ellipse(g, 200, 73, 37, 27, radial(g, 196, 66, 4, 200, 74, 40, ["#f2f5df", "#dfe6c4"]));
    ellipse(g, 184, 67, 4.2, 5, "#2e3934");
    ellipse(g, 216, 67, 4.2, 5, "#2e3934");
    ellipse(g, 182.6, 65.4, 1.5, 1.6, "#fff");
    ellipse(g, 214.6, 65.4, 1.5, 1.6, "#fff");
    ellipse(g, 173, 79, 6, 3, "rgba(226,130,118,.65)");
    ellipse(g, 227, 79, 6, 3, "rgba(226,130,118,.65)");
    remplir(g, "M195 76 Q200 72 205 76 Q200 82 195 76 Z", "#c97a74");
    trait(g, [[194, 81], [200, 85], [206, 81]], "#2e3934", 1.5);
    // foulard (prototype)
    trait(g, [[162, 107], [188, 117], [214, 117], [239, 107]], "#615682", 9);
    trait(g, [[162, 105], [188, 114], [214, 114], [239, 105]], "rgba(255,255,255,.18)", 2);
    trait(g, [[201, 118], [211, 136], [205, 152]], "#615682", 11);
    for (let i = 0; i < 4; i++) trait(g, [[200 + i * 3, 147], [202 + i * 3, 156]], "#4a4168", 1.4);
    ellipse(g, 200, 118, 8, 6, "#8675aa");
    // coutures des pattes
    couture(g, "M135 157 L118 190", "rgba(80,110,78,.7)", 1, [2.5, 2.5]);
    couture(g, "M265 157 L282 190", "rgba(80,110,78,.7)", 1, [2.5, 2.5]);
    g.restore();
  });
  finition(g, chemin, { volume: 18 });
}

// ------------------------------------------------------------------ Ourson (peluche)
function peluche(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 185, 110, 10, 200, 150, 210, ["#d6a883", "#bc8b68", "#8d6044"]);
    g.fillRect(0, 0, W, H);
    motif(g, fibres(5, 2200, 8), { alpha: 1 });
    motif(g, fibres(3, 1600, 9), { alpha: .8 });
    // oreilles, ventre, pattes (prototype)
    ellipse(g, 141, 50, 13, 14, "#e2ae90");
    ellipse(g, 260, 50, 13, 14, "#e2ae90");
    ellipse(g, 200, 184, 46, 52, radial(g, 196, 170, 5, 200, 186, 54, ["#f0d0ad", "#ddb08a"]));
    ellipse(g, 141, 229, 24, 19, "#dfb38e");
    ellipse(g, 259, 229, 24, 19, "#dfb38e");
    motif(g, fibres(3, 1200, 10), { alpha: .6 });
    // museau et visage
    ellipse(g, 201, 96, 30, 22, radial(g, 198, 90, 3, 201, 96, 32, ["#f4dcc0", "#e2bf9b"]));
    ellipse(g, 173, 77, 5.5, 6.5, "#2a201e");
    ellipse(g, 229, 77, 5.5, 6.5, "#2a201e");
    ellipse(g, 171.5, 75, 1.8, 1.8, "#fff");
    ellipse(g, 227.5, 75, 1.8, 1.8, "#fff");
    ellipse(g, 201, 88, 9, 6, radial(g, 199, 86, 1, 201, 88, 9, ["#5a4743", "#241b19"]));
    ellipse(g, 198, 86, 2.5, 1.5, "rgba(255,255,255,.5)");
    trait(g, [[191, 106], [201, 103], [201, 94]], "#2a201e", 2);
    trait(g, [[201, 103], [211, 106]], "#2a201e", 2);
    // nœud papillon
    remplir(g, "M200 131 L176 120 Q170 131 176 142 Z", "#3f6c62");
    remplir(g, "M200 131 L224 120 Q230 131 224 142 Z", "#3f6c62");
    trait(g, [[178, 124], [196, 130]], "rgba(255,255,255,.25)", 2);
    ellipse(g, 200, 131, 7, 6.5, "#2e5249");
    // coussinets (prototype)
    for (const x of [141, 259]) {
      ellipse(g, x, 232, 10, 7, "#a85c50");
      for (const dx of [-8, 0, 8]) ellipse(g, x + dx, 222, 2.8, 3.2, "#a85c50");
    }
    couture(g, "M200 140 V230", "rgba(110,70,45,.6)", 1, [2.5, 2.5]);
  });
  finition(g, chemin, { volume: 20 });
}

// ------------------------------------------------------------------ Canard de bain (plastique)
function canard(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 180, 120, 10, 210, 170, 210, ["#fff3a6", "#ffd83d", "#f2b61a", "#c98a0c"]);
    g.fillRect(0, 0, W, H);
    // bec
    remplir(g, "M60 120 Q64 102 96 100 L122 98 Q128 116 124 132 L96 132 Q64 134 60 120 Z", lineaire(g, 60, 100, 60, 134, ["#ffa94d", "#f07a1a", "#c95a0c"]));
    trait(g, [[64, 119], [96, 117], [122, 116]], "rgba(120,40,0,.55)", 1.6);
    reflet(g, 88, 106, 16, 4, .55);
    // aile
    remplir(g, "M190 186 Q240 160 300 172 Q312 182 300 196 Q262 222 214 214 Q186 204 190 186 Z", "rgba(220,150,10,.35)");
    courbe(g, "M196 190 Q246 168 298 176", "rgba(170,100,0,.5)", 2);
    courbe(g, "M206 202 Q250 188 292 190", "rgba(170,100,0,.35)", 1.6);
    // œil
    ellipse(g, 160, 92, 10, 11, "#fff");
    ellipse(g, 157, 93, 6.5, 7.5, "#1d1a16");
    ellipse(g, 155, 90, 2.4, 2.6, "#fff");
    // joue
    ellipse(g, 178, 120, 10, 6, "rgba(255,140,90,.35)");
  });
  finition(g, chemin, { volume: 22, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => {
    reflet(g, 150, 76, 22, 10, .85, -.3);
    reflet(g, 140, 200, 46, 14, .55, -.25);
    reflet(g, 330, 140, 10, 18, .45, .3);
  });
  // ligne de moulage
  courbe(g, "M88 214 Q150 236 236 236 Q310 232 338 200", "rgba(150,100,0,.25)", 1);
}

// ------------------------------------------------------------------ Théière en cuivre (métal)
function theiere(g, chemin) {
  dansForme(g, chemin, () => {
    // bandes de reflets verticales = métal poli
    g.fillStyle = lineaire(g, 50, 0, 345, 0, [
      [0, "#6b3218"], [.12, "#c46c3a"], [.22, "#ffd0a1"], [.3, "#d9824b"], [.45, "#8a4220"],
      [.6, "#c8743f"], [.72, "#f6b17c"], [.82, "#a4532a"], [1, "#4d2210"]
    ]);
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = lineaire(g, 0, 60, 0, 252, ["#fff", "#f4e2d4", "#a77"]);
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    motif(g, brosse(), { alpha: .9 });
    // couvercle et bouton
    courbe(g, "M150 106 Q200 92 250 106", "rgba(60,25,10,.75)", 3);
    courbe(g, "M152 109 Q200 96 248 109", "rgba(255,220,180,.5)", 1.2);
    ellipse(g, 200, 78, 9, 4, "rgba(60,25,10,.5)");
    // ceinture et rivets
    courbe(g, "M106 196 Q200 214 296 190", "rgba(70,30,10,.55)", 4);
    courbe(g, "M106 193 Q200 211 296 187", "rgba(255,210,170,.45)", 1.4);
    for (const [x, y] of [[124, 152], [278, 150], [116, 132], [292, 140]]) {
      ellipse(g, x, y, 3, 3, "#5a2a14");
      ellipse(g, x - .8, y - .8, 1.3, 1.3, "#ffd7b0");
    }
    // ciselure florale
    for (let k = 0; k < 5; k++) {
      const x = 160 + k * 20;
      courbe(g, `M${x} 160 q6 -10 12 0 q-6 10 -12 0`, "rgba(80,35,12,.45)", 1);
    }
  });
  finition(g, chemin, { volume: 14, liseré: .55, grainForce: .06 });
  dansForme(g, chemin, () => {
    reflet(g, 150, 150, 10, 46, .55, .2);
    reflet(g, 250, 140, 6, 30, .4, -.2);
    reflet(g, 196, 70, 4, 7, .7);
    reflet(g, 70, 110, 3, 14, .5, -.6);
  });
}

// ------------------------------------------------------------------ Botte en cuir
function botte(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 110, 0, 350, 0, ["#4b2914", "#7a4a2c", "#a8693e", "#7a4a2c", "#3c200f"]);
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = lineaire(g, 0, 30, 0, 262, ["#ffe", "#f3e6dc", "#b9a"]);
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    motif(g, grainCuir(), { alpha: 1 });
    // revers en haut
    remplir(g, "M118 30 H228 V62 Q172 70 116 62 Z", lineaire(g, 0, 30, 0, 66, ["#b07a4c", "#8a5532"]));
    motif(g, grainCuir(), { alpha: .6 });
    couture(g, "M120 58 Q172 66 226 58", "rgba(240,210,160,.8)", 1.1);
    // couture de la tige et plis de la cheville
    couture(g, "M196 66 L200 150 Q204 176 236 190", "rgba(240,210,160,.7)", 1.1);
    for (const [y, l] of [[150, 30], [160, 36], [171, 32]]) {
      courbe(g, `M${210 - l / 2} ${y} q${l / 2} 6 ${l} 0`, "rgba(30,12,4,.45)", 2.2);
      courbe(g, `M${210 - l / 2} ${y - 2} q${l / 2} 6 ${l} 0`, "rgba(255,220,180,.18)", 1);
    }
    // sangle et boucle en laiton
    remplir(g, "M112 118 L227 110 L228 128 L113 136 Z", "#5a321a");
    couture(g, "M116 121 L224 114", "rgba(240,210,160,.6)", 1, [2.5, 2.5]);
    couture(g, "M116 132 L224 125", "rgba(240,210,160,.6)", 1, [2.5, 2.5]);
    g.lineWidth = 3.5;
    g.strokeStyle = lineaire(g, 140, 112, 160, 136, ["#ffe6a0", "#c99a32", "#7a5612"]);
    g.strokeRect(140, 112, 20, 24);
    trait(g, [[150, 114], [150, 134]], "#8a6418", 2.2);
    // bout renforcé
    remplir(g, "M286 192 Q336 204 346 226 Q332 214 290 206 Z", "rgba(255,210,170,.15)");
    // semelle et talon
    remplir(g, "M108 244 H352 V262 H108 Z", lineaire(g, 0, 244, 0, 262, ["#2b1a10", "#160c06"]));
    trait(g, [[112, 246], [348, 246]], "rgba(255,230,190,.35)", 1);
    couture(g, "M114 250 H346", "rgba(230,200,150,.5)", .9, [2, 2]);
    remplir(g, "M108 232 H166 V262 H108 Z", "rgba(15,8,4,.55)");
  });
  finition(g, chemin, { volume: 14, liseré: .35 });
  dansForme(g, chemin, () => {
    reflet(g, 150, 90, 8, 40, .3, .05);
    reflet(g, 300, 214, 22, 6, .35, .25);
  });
}

// ------------------------------------------------------------------ Coffret en bois
function coffret(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#9a6236"), 0, 0, W, H);
    // planches verticales
    for (const x of [120, 172, 228, 280]) {
      trait(g, [[x, 50], [x, 260]], "rgba(40,18,6,.45)", 1.6);
      trait(g, [[x + 1.5, 50], [x + 1.5, 260]], "rgba(255,220,170,.15)", 1);
    }
    // couvercle bombé : ombre et ligne de jointure
    g.fillStyle = lineaire(g, 0, 58, 0, 124, ["rgba(255,230,190,.22)", "rgba(0,0,0,0)", "rgba(30,12,2,.3)"]);
    g.fillRect(0, 58, W, 66);
    trait(g, [[68, 124], [332, 124]], "#2e1608", 3);
    trait(g, [[68, 127], [332, 127]], "rgba(255,220,170,.3)", 1);
    // ferrures dorées : coins et bandes
    const laiton = lineaire(g, 0, 60, 0, 256, ["#fff0b0", "#d9a93f", "#8a6418", "#e7c46a", "#7b5410"]);
    for (const x of [96, 304]) {
      remplir(g, `M${x - 8} 62 H${x + 8} V256 H${x - 8} Z`, laiton);
      for (let y = 80; y < 250; y += 26) {
        ellipse(g, x, y, 2.4, 2.4, "#5a3e0c");
        ellipse(g, x - .6, y - .6, 1, 1, "#fff6d0");
      }
    }
    for (const [x, y, sx, sy] of [[68, 256, 1, -1], [332, 256, -1, -1]]) {
      remplir(g, `M${x} ${y} h${28 * sx} l${-6 * sx} ${-8 * -sy} h${-14 * sx} v${-14 * -sy} l${-8 * sx} ${-6 * -sy} Z`, laiton);
    }
    // serrure
    remplir(g, "M184 112 H216 Q220 112 220 116 V150 Q220 158 200 162 Q180 158 180 150 V116 Q180 112 184 112 Z", laiton);
    courbe(g, "M184 112 H216 Q220 112 220 116 V150 Q220 158 200 162 Q180 158 180 150 V116 Q180 112 184 112 Z", "rgba(70,45,5,.7)", 1.2);
    ellipse(g, 200, 132, 4.2, 4.2, "#2a1a04");
    remplir(g, "M198 134 H202 L203.5 146 H196.5 Z", "#2a1a04");
    reflet(g, 192, 120, 5, 8, .6);
    // vernis
    g.fillStyle = lineaire(g, 68, 60, 332, 256, ["rgba(255,240,210,.18)", "rgba(255,255,255,0)", "rgba(255,240,210,.08)"]);
    g.fillRect(0, 0, W, H);
  });
  finition(g, chemin, { volume: 12, liseré: .3 });
}

// ------------------------------------------------------------------ Carafe en verre
function carafe(g, chemin, fiche, fond) {
  // réfraction : l'établi vu à travers le verre, légèrement grossi et décalé
  dansForme(g, chemin, () => {
    if (fond) {
      g.save();
      g.globalAlpha = .9;
      g.translate(200, 190);
      g.scale(1.12, 1.06);
      g.translate(-206, -186);
      g.drawImage(fond, 0, 0, W, H);
      g.restore();
    }
    g.fillStyle = "rgba(170,226,230,.28)";
    g.fillRect(0, 0, W, H);
    // eau au fond
    remplir(g, "M100 214 Q200 204 300 214 V270 H100 Z", "rgba(90,170,200,.25)");
    courbe(g, "M104 214 Q200 204 296 214", "rgba(255,255,255,.55)", 1.4);
    // épaisseur du verre sur les bords
  });
  ombreInterne(g, chemin, "rgba(40,110,120,.75)", 10, 0, 0);
  ombreInterne(g, chemin, "rgba(255,255,255,.9)", 4, 2, 1);
  dansForme(g, chemin, () => {
    // goulot et col
    ellipse(g, 200, 38, 30, 5, "rgba(255,255,255,.35)");
    courbe(g, "M171 42 Q200 48 229 42", "rgba(60,120,130,.6)", 1.2);
    courbe(g, "M172 62 Q200 70 228 62", "rgba(60,120,130,.5)", 1.2);
    // facettes taillées
    for (const x of [130, 160, 200, 240, 270]) {
      courbe(g, `M${x} ${150 + Math.abs(200 - x) * .25} Q${x + (x - 200) * .15} 210 ${x} ${258 - Math.abs(200 - x) * .2}`, "rgba(255,255,255,.22)", 2);
      courbe(g, `M${x + 3} ${152 + Math.abs(200 - x) * .25} Q${x + 3 + (x - 200) * .15} 210 ${x + 3} ${256 - Math.abs(200 - x) * .2}`, "rgba(40,100,110,.16)", 1.4);
    }
    // grands reflets
    reflet(g, 134, 196, 7, 48, .9, .12);
    reflet(g, 268, 200, 4, 30, .55, -.12);
    reflet(g, 186, 82, 3, 18, .8);
  });
  g.save();
  g.lineWidth = 1.6;
  g.strokeStyle = "rgba(30,90,100,.6)";
  g.stroke(chemin);
  g.restore();
}


// ------------------------------------------------------------------ Basket en toile (0.2.0, redessinée en 0.18.0)
// Jack : « elle ressemble pas trop à une basket ». Vraie basket basse de profil : col qui plonge vers la cheville,
// languette qui dépasse, laçage en relief avec boucle, bout et semelle en caoutchouc crantée. Aucun logo de marque.
function basket(g, chemin) {
  const marine = "#2b4c72", rouge = "#c8452f", ecru = "#fdfcf6";
  dansForme(g, chemin, () => {
    // toile claire du dessus
    g.fillStyle = lineaire(g, 70, 80, 330, 230, ["#fbf8ef", "#f1ecdf", "#d9d1bf"]);
    g.fillRect(0, 0, W, H);
    motif(g, tissage(2, "rgba(255,255,255,.14)", "rgba(80,60,30,.13)"), { alpha: 1 });

    // languette, derrière le laçage
    remplir(g, "M140 128 L161 78 Q168 66 184 70 L206 80 L222 112 L176 150 Z", lineaire(g, 150, 70, 200, 140, ["#ffffff", "#ddd5c4"]));
    couture(g, "M164 88 Q170 78 183 80 L198 87", "rgba(120,100,70,.6)", 1, [2.5, 2.5]);
    remplir(g, "M172 85 L190 90 L186 103 L168 98 Z", rouge);

    // intérieur du col : doublure sombre visible, puis bourrelet matelassé
    remplir(g, "M80 98 Q86 90 98 94 C108 110 128 118 150 110 L144 126 C122 134 98 126 88 108 Z", lineaire(g, 90, 92, 130, 130, ["#3b4a5c", "#1c2632"]));
    courbe(g, "M82 106 C94 128 120 138 146 127", "#e9e2d2", 9);
    courbe(g, "M82 103 C94 125 120 134 146 123", "rgba(255,255,255,.75)", 2);
    courbe(g, "M81 112 C94 134 120 144 144 133", "rgba(70,50,25,.35)", 1.4);

    // quartier latéral : grand empiècement en daim, cousu
    const quartier = "M150 214 C152 190 160 168 178 152 L216 178 C224 190 228 202 228 214 Z";
    remplir(g, quartier, lineaire(g, 160, 150, 226, 214, ["#8fb0c9", "#6c92b0"]));
    couture(g, "M155 212 C157 192 164 172 179 158 L212 181 C219 191 223 202 223 212", "rgba(255,255,255,.85)", 1.1, [3, 2.5]);

    // contrefort du talon et languette arrière
    remplir(g, "M56 216 C56 190 66 170 73 150 L79 126 C92 142 104 146 112 147 C112 172 118 196 128 216 Z", lineaire(g, 60, 130, 125, 214, ["#35608d", marine, "#203a58"]));
    couture(g, "M82 135 C92 146 100 150 107 151 C107 174 112 196 121 214", "rgba(255,255,255,.8)", 1.1, [3, 2.5]);
    remplir(g, "M76 96 L90 90 L94 118 L74 140 Z", rouge);
    couture(g, "M81 98 L79 130", "rgba(255,255,255,.75)", 1, [2.5, 2.5]);

    // garant (bande des œillets), du haut de la languette jusqu'à l'empeigne
    remplir(g, "M147 116 L163 106 C184 136 214 158 250 170 L262 141 L276 146 L262 186 C216 178 172 154 147 116 Z", lineaire(g, 150, 110, 260, 186, ["#35608d", marine]));
    couture(g, "M154 118 C178 150 216 172 257 180", "rgba(255,255,255,.8)", 1.1, [3, 2.5]);

    // laçage : cinq lacets en relief qui passent par-dessus la languette, un œillet au bout de chacun
    const lacets = [[163, 121, 200, 84], [179, 137, 213, 103], [197, 150, 227, 118], [217, 161, 243, 131], [238, 170, 259, 142]];
    for (const [x1, y1, x2, y2] of lacets) {
      ellipse(g, x1, y1, 4.4, 4.4, "#c3cbd0");
      ellipse(g, x1, y1, 2.3, 2.3, "#1d2730");
      trait(g, [[x1 + 1, y1 + 2.5], [x2 + 1, y2 + 2.5]], "rgba(30,25,20,.38)", 8);
      trait(g, [[x1, y1], [x2, y2]], "#cfc8b8", 7.4);
      trait(g, [[x1, y1], [x2, y2]], ecru, 5.6);
    }
    // boucle du nœud, posée sur le premier lacet
    for (const [largeur, couleur] of [[6, "rgba(60,45,25,.45)"], [4.2, ecru]]) {
      courbe(g, "M182 102 C160 84 140 98 152 110 C160 117 174 110 182 102", couleur, largeur);
      courbe(g, "M182 102 C206 98 218 116 204 122 C194 125 186 112 182 102", couleur, largeur);
      courbe(g, "M182 102 C178 118 170 130 172 144", couleur, largeur);
      courbe(g, "M182 102 C190 120 190 134 198 146", couleur, largeur);
    }
    ellipse(g, 182, 102, 5.4, 4.8, "#e6dfcf");
    ellipse(g, 181, 101, 3.6, 3.2, ecru);

    // petits trous d'aération sur l'empeigne
    for (const [x, y] of [[276, 172], [288, 176], [270, 186], [282, 190], [264, 200], [276, 204]]) ellipse(g, x, y, 1.9, 1.9, "rgba(50,40,30,.6)");

    // bout en caoutchouc
    remplir(g, "M300 216 C298 190 306 168 322 156 L356 176 L364 216 Z", lineaire(g, 300, 160, 354, 216, ["#ffffff", "#ece8de", "#cbc4b5"]));
    courbe(g, "M300 216 C298 190 306 168 322 156", "rgba(90,75,50,.55)", 1.8);
    courbe(g, "M304 216 C302 192 310 172 324 161", "rgba(255,255,255,.9)", 1.4);

    // semelle : bande blanche, liseré rouge, gomme crantée
    remplir(g, "M48 213 H366 V252 H48 Z", lineaire(g, 0, 213, 0, 242, ["#ffffff", "#f0ece3", "#cfc8ba"]));
    trait(g, [[50, 213.5], [364, 213.5]], "rgba(70,50,25,.5)", 1.6);
    couture(g, "M58 219 H356", "rgba(120,100,70,.6)", 1, [3, 2.5]);
    trait(g, [[50, 230], [364, 230]], rouge, 3.2);
    remplir(g, "M48 241 H366 V254 H48 Z", "#b98a55");
    for (let x = 62; x < 356; x += 11) trait(g, [[x, 243], [x, 251]], "rgba(70,42,16,.7)", 2.4);
    for (let x = 334; x < 360; x += 6) trait(g, [[x, 217], [x, 226]], "rgba(110,95,70,.4)", 1.3);
  });
  finition(g, chemin, { volume: 11, liseré: .4, grainForce: .08 });
  dansForme(g, chemin, () => reflet(g, 332, 184, 13, 7, .65, .5));
}

// ------------------------------------------------------------------ Valise rétro (plastique moulé)
function valise(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 70, 86, 330, 262, ["#a8e0d4", "#7fc4b8", "#4f988c"]);
    g.fillRect(0, 0, W, H);
    // nervures verticales moulées
    for (let x = 92; x < 320; x += 24) {
      g.fillStyle = lineaire(g, x, 0, x + 14, 0, ["rgba(255,255,255,0)", "rgba(255,255,255,.28)", "rgba(0,60,50,.18)", "rgba(0,0,0,0)"]);
      g.fillRect(x, 96, 14, 158);
    }
    // jonc central et coins métal
    remplir(g, "M70 150 H330 V160 H70 Z", lineaire(g, 0, 150, 0, 160, ["#e8eef0", "#8e9aa0", "#c9d2d6"]));
    for (const [x, y, sx, sy] of [[70, 86, 1, 1], [330, 86, -1, 1], [70, 262, 1, -1], [330, 262, -1, -1]]) {
      remplir(g, `M${x} ${y} h${30 * sx} v${8 * sy} h${-22 * sx} v${22 * sy} h${-8 * sx} Z`, "#c3ccd0");
      ellipse(g, x + 8 * sx, y + 8 * sy, 2, 2, "#6f7b80");
    }
    // fermoirs
    for (const x of [120, 280]) {
      remplir(g, `M${x - 12} 140 h24 v26 h-24 Z`, lineaire(g, 0, 140, 0, 166, ["#f4f6f7", "#9aa6ab", "#d8dee1"]));
      remplir(g, `M${x - 5} 146 h10 v12 h-10 Z`, "#5e6a70");
    }
    // poignée en cuir
    remplir(g, "M170 86 V62 Q170 50 182 50 H218 Q230 50 230 62 V86 H218 V64 H182 V86 Z", lineaire(g, 0, 50, 0, 86, ["#8a5a34", "#5b3518"]));
    couture(g, "M175 84 V63 Q175 55 183 55 H217 Q225 55 225 63 V84", "rgba(240,210,160,.7)", .9, [2, 2]);
    // étiquettes de voyage
    g.save();
    g.translate(236, 206); g.rotate(-.18);
    ellipse(g, 0, 0, 26, 26, "#f3e3b5");
    ellipse(g, 0, 0, 21, 21, "#c0392b");
    g.fillStyle = "#f3e3b5"; g.font = "800 11px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("PARIS", 0, 1);
    g.restore();
    g.save();
    g.translate(140, 214); g.rotate(.12);
    remplir(g, "M-34 -14 H34 V14 H-34 Z", "#f6efe0");
    remplir(g, "M-34 -14 H34 V-4 H-34 Z", "#24456b");
    g.fillStyle = "#24456b"; g.font = "700 10px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("NICE 1985", 0, 6);
    g.restore();
  });
  finition(g, chemin, { volume: 16, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 120, 110, 40, 10, .55, -.1); reflet(g, 300, 236, 14, 30, .25, .2); });
}

// ------------------------------------------------------------------ Sac à dos (toile, prototype de Jack)
function sac(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 88, 30, 312, 257, ["#e2b45e", "#c49643", "#8f6a28"]);
    g.fillRect(0, 0, W, H);
    motif(g, tissage(3, "rgba(255,240,200,.14)", "rgba(60,40,10,.18)"), { alpha: 1 });
    // fermeture éclair du rabat
    courbe(g, "M104 96 Q200 76 298 96", "#5a4020", 5);
    for (let x = 108; x < 296; x += 4) trait(g, [[x, 95 - Math.sin((x - 104) / 194 * Math.PI) * 9.5], [x, 99 - Math.sin((x - 104) / 194 * Math.PI) * 9.5]], "#d9c08a", 1.2);
    remplir(g, "M286 92 h10 v16 h-10 Z", "#b9a27a");
    // poche avant (prototype)
    remplir(g, "M127 157 Q127 144 145 144 H257 Q274 145 275 163 V219 Q274 233 255 233 H143 Q126 232 126 215 Z", lineaire(g, 0, 144, 0, 233, ["#9a6c34", "#7a5426"]));
    motif(g, tissage(3, "rgba(255,240,200,.08)", "rgba(40,20,0,.14)"), { alpha: .7 });
    couture(g, "M131 160 Q131 150 146 150 H256 Q269 150 270 164 V216 Q269 228 255 228 H144 Q131 228 131 215 Z", "rgba(250,224,164,.8)", 1, [3, 2.5]);
    trait(g, [[133, 160], [263, 160]], "#fbe0a4", 3);
    trait(g, [[242, 160], [242, 173]], "#fbe0a4", 3);
    // sangles et boucles
    for (const x of [160, 240]) {
      remplir(g, `M${x - 7} 100 h14 v84 h-14 Z`, "#5a3e1c");
      couture(g, `M${x - 4} 104 V180`, "rgba(250,224,164,.6)", .8, [2, 2]);
      remplir(g, `M${x - 10} 174 h20 v12 h-20 Z`, "#d9cfa8");
      remplir(g, `M${x - 6} 177 h12 v6 h-12 Z`, "#5a3e1c");
    }
    // étiquette (prototype)
    remplir(g, "M179 104 H222 V124 H179 Z", "#f4d38b");
    trait(g, [[189, 112], [211, 112]], "#8c5a35", 2);
    trait(g, [[189, 118], [204, 118]], "#8c5a35", 1.4);
  });
  finition(g, chemin, { volume: 18, liseré: .3 });
}

// ------------------------------------------------------------------ Arrosoir en zinc (métal)
function arrosoir(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 120, 0, 280, 0, [[0, "#6e7d82"], [.18, "#c9d4d6"], [.32, "#eef3f3"], [.5, "#9fb0b4"], [.75, "#c3cdd0"], [1, "#5d6b70"]]);
    g.fillRect(0, 0, W, H);
    // paillettes du zinc galvanisé
    const r = hasardLocal(41);
    for (let i = 0; i < 70; i++) {
      const x = 110 + r() * 180, y = 60 + r() * 200;
      g.fillStyle = r() < .5 ? "rgba(255,255,255,.12)" : "rgba(40,60,70,.1)";
      g.beginPath();
      g.moveTo(x, y); g.lineTo(x + 6 + r() * 10, y + (r() - .5) * 6); g.lineTo(x + 4 + r() * 6, y + 6 + r() * 8); g.lineTo(x - 3, y + 4 + r() * 6);
      g.fill();
    }
    motif(g, brosse(), { alpha: .6 });
    // bec verseur plus sombre (dans l'ombre)
    remplir(g, "M125 205 L70 124 Q58 128 50 120 Q44 110 52 100 L62 92 Q72 86 80 96 Q84 106 76 114 L128 178 Z", "rgba(40,55,60,.18)");
    // pomme d'arrosoir et ses trous
    ellipse(g, 64, 106, 14, 16, lineaire(g, 50, 90, 78, 122, ["#d8e0e2", "#7d8b90"]), -.6);
    for (const [dx, dy] of [[0, 0], [-4, -4], [4, 4], [-4, 4], [4, -4], [0, -7], [0, 7], [-7, 0], [7, 0]]) ellipse(g, 64 + dx, 106 + dy, .9, .9, "#2f3a3e");
    // cerclages et rivets
    for (const y of [150, 230]) {
      courbe(g, `M126 ${y} Q200 ${y + 8} 276 ${y}`, "rgba(50,65,70,.6)", 3.5);
      courbe(g, `M126 ${y - 2.5} Q200 ${y + 5.5} 276 ${y - 2.5}`, "rgba(255,255,255,.55)", 1.2);
    }
    for (const x of [150, 200, 250]) { ellipse(g, x, 190, 2.2, 2.2, "#55656a"); ellipse(g, x - .6, 189.4, .9, .9, "#fff"); }
    // anse : ombre intérieure
    courbe(g, "M162 118 Q166 70 205 67 Q246 70 250 118", "rgba(50,65,70,.45)", 2);
  });
  finition(g, chemin, { volume: 12, liseré: .55, grainForce: .06 });
  dansForme(g, chemin, () => { reflet(g, 166, 190, 8, 50, .5, .05); reflet(g, 186, 70, 14, 4, .5, -.2); });
}

// ------------------------------------------------------------------ Vase en céramique émaillée
function vase(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 100, 0, 300, 0, [[0, "#12324a"], [.25, "#2f6f9a"], [.42, "#5fa3cc"], [.6, "#2f6f9a"], [1, "#0f2a3e"]]);
    g.fillRect(0, 0, W, H);
    // bande blanche peinte avec fleurs
    remplir(g, "M108 160 Q200 176 292 160 V204 Q200 220 108 204 Z", "rgba(246,242,230,.96)");
    courbe(g, "M108 160 Q200 176 292 160", "#c9a548", 2);
    courbe(g, "M108 204 Q200 220 292 204", "#c9a548", 2);
    for (let k = 0; k < 6; k++) {
      const x = 128 + k * 29, y = 184 + Math.sin(k) * 2;
      for (let p = 0; p < 5; p++) {
        const a = p * Math.PI * 2 / 5;
        ellipse(g, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 2.6, "#2f6f9a", a);
      }
      ellipse(g, x, y, 2.4, 2.4, "#c9a548");
      courbe(g, `M${x + 8} ${y + 4} q6 4 12 0`, "#3f8a5a", 1.4);
    }
    // col : filet doré et motif de vagues
    courbe(g, "M164 52 H236", "#c9a548", 2.2);
    for (let x = 160; x < 300; x += 14) courbe(g, `M${x - 40} 118 q7 -6 14 0`, "rgba(240,236,220,.55)", 1.4);
    // craquelures fines de l'émail
    const r = hasardLocal(19);
    g.strokeStyle = "rgba(10,30,45,.22)"; g.lineWidth = .5;
    for (let i = 0; i < 26; i++) {
      let x = 110 + r() * 180, y = 100 + r() * 150;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (r() - .5) * 18; y += (r() - .5) * 14; g.lineTo(x, y); }
      g.stroke();
    }
    ellipse(g, 200, 42, 30, 4, "rgba(10,25,35,.55)");
  });
  finition(g, chemin, { volume: 16, liseré: .6, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 152, 150, 9, 56, .75, .1); reflet(g, 186, 62, 3, 10, .7); reflet(g, 262, 214, 6, 18, .3, -.3); });
}


// ------------------------------------------------------------------ Gant en cuir (0.3.0, silhouette de Jack)
function gant(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 80, 30, 290, 260, ["#9a6c4c", "#6b4a34", "#3e2a1c"]);
    g.fillRect(0, 0, W, H);
    motif(g, grainCuir(), { alpha: 1 });
    // renforts des phalanges
    for (const [x, y] of [[140, 92], [186, 84], [232, 92], [272, 110]]) {
      remplir(g, `M${x - 11} ${y - 14} Q${x} ${y - 20} ${x + 11} ${y - 14} V${y + 12} Q${x} ${y + 18} ${x - 11} ${y + 12} Z`, "rgba(30,18,10,.35)");
      couture(g, `M${x - 9} ${y - 12} Q${x} ${y - 17} ${x + 9} ${y - 12}`, "rgba(240,210,170,.7)", .8, [2, 2]);
    }
    // coutures entre les doigts et le long du pouce
    for (const d of ["M160 64 L166 112", "M206 50 L208 108", "M246 60 L242 116", "M128 140 Q150 170 160 196"]) {
      courbe(g, d, "rgba(20,10,5,.55)", 2);
      couture(g, d, "rgba(240,210,170,.65)", .8, [2.2, 2.2]);
    }
    // dos de la main matelassé
    remplir(g, "M160 132 Q206 122 252 134 L246 186 Q206 196 166 186 Z", "rgba(255,230,200,.08)");
    for (let y = 142; y < 186; y += 11) couture(g, `M164 ${y} Q206 ${y - 8} 248 ${y}`, "rgba(240,210,170,.45)", .8, [2, 2]);
    // manchette élastiquée et pression
    remplir(g, "M134 214 L270 196 L268 262 H136 Z", lineaire(g, 0, 200, 0, 260, ["#2e2018", "#1c130d"]));
    for (let x = 142; x < 236; x += 6) trait(g, [[x, 218 - (x - 134) * .13], [x, 258]], "rgba(255,255,255,.07)", 2);
    ellipse(g, 214, 236, 6, 6, lineaire(g, 208, 230, 220, 242, ["#f1e2b0", "#9c7a2a"]));
    ellipse(g, 212.5, 234.5, 1.8, 1.8, "#fff8dc");
  });
  finition(g, chemin, { volume: 14, liseré: .35 });
  dansForme(g, chemin, () => { reflet(g, 186, 60, 5, 22, .35); reflet(g, 140, 80, 4, 18, .3); });
}

// ------------------------------------------------------------------ Bonnet en laine (silhouette de Jack)
function bonnet(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 180, 110, 10, 200, 150, 200, ["#d07a9c", "#a55578", "#6e3350"]);
    g.fillRect(0, 0, W, H);
    // mailles en V, rangée par rangée
    for (let y = 70; y < 190; y += 7) for (let x = 96; x < 306; x += 8) {
      const d = (x + (y / 7 % 2) * 4);
      trait(g, [[d, y], [d + 4, y + 5], [d + 8, y]], "rgba(255,210,225,.22)", 1.4);
      trait(g, [[d, y + 1.5], [d + 4, y + 6.5], [d + 8, y + 1.5]], "rgba(60,15,35,.18)", 1);
    }
    // côtes du prototype
    for (let x = 100; x < 310; x += 10) trait(g, [[191, 66], [(x + 191) / 2, 100], [x, 183]], "rgba(255,224,225,.12)", 2.2);
    // bord retourné côtelé
    remplir(g, "M88 182 H320 V234 H88 Z", lineaire(g, 0, 182, 0, 230, ["#8c4366", "#6a3150"]));
    for (let x = 96; x < 312; x += 6) {
      trait(g, [[x, 188], [x, 226]], "rgba(255,190,210,.28)", 2);
      trait(g, [[x + 3, 188], [x + 3, 226]], "rgba(40,8,25,.25)", 1.2);
    }
    // flocons tricotés
    for (const x of [150, 200, 250]) {
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3;
        trait(g, [[x - Math.cos(a) * 9, 146 - Math.sin(a) * 9], [x + Math.cos(a) * 9, 146 + Math.sin(a) * 9]], "rgba(255,240,245,.85)", 2);
      }
    }
    // pompon (prototype) : touffe de fibres
    ellipse(g, 194, 46, 26, 22, radial(g, 188, 40, 3, 194, 46, 26, ["#f7c3d0", "#e39caa", "#b8667e"]));
    motif(g, fibres(5, 1600, 12), { alpha: .5 });
  });
  finition(g, chemin, { volume: 18, liseré: .25 });
}

// ------------------------------------------------------------------ Chausson fourré (silhouette de Jack)
function chausson(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 220, 130, 10, 210, 170, 200, ["#c9a6da", "#a781ba", "#6f4f82"]);
    g.fillRect(0, 0, W, H);
    motif(g, fibres(2.5, 1800, 14), { alpha: .5 });
    // ouverture et col fourré
    ellipse(g, 233, 125, 54, 33, radial(g, 228, 120, 4, 233, 125, 56, ["#fffaf0", "#efe2cc", "#c9b89c"]));
    motif(g, fibres(4, 1400, 15), { alpha: .35 });
    ellipse(g, 233, 131, 40, 21, radial(g, 233, 136, 2, 233, 131, 42, ["#2e2236", "#5a4566"]));
    // semelle (prototype)
    trait(g, [[72, 213], [115, 225], [200, 227], [285, 216], [321, 199]], "#4b3a55", 9);
    couture(g, "M78 210 Q115 221 200 223 Q285 212 318 196", "rgba(240,220,250,.6)", .9, [2.5, 2.5]);
    // broderies (prototype)
    for (const x of [126, 145, 164]) {
      trait(g, [[x - 5, 184], [x, 176], [x + 5, 184], [x, 191], [x - 5, 184]], "#f4d8e9", 1.6);
      ellipse(g, x, 184, 1.6, 1.6, "#e2b955");
    }
    couture(g, "M100 168 Q150 140 172 104", "rgba(240,220,250,.55)", 1, [2.5, 2.5]);
  });
  finition(g, chemin, { volume: 20, liseré: .25 });
}

// ------------------------------------------------------------------ Guitare en bois (0.3.0)
function guitare(g, chemin) {
  dansForme(g, chemin, () => {
    // table en épicéa clair
    g.drawImage(veinesBois("#d9a45e"), 0, 0, W, H);
    g.fillStyle = radial(g, 120, 160, 10, 140, 160, 140, ["rgba(255,230,170,.35)", "rgba(120,60,10,.25)"]);
    g.fillRect(0, 0, W, H);
    // manche et tête en palissandre
    remplir(g, "M250 149 H348 L352 140 H384 Q392 140 392 150 V170 Q392 180 384 180 H352 L348 171 H250 Z", lineaire(g, 0, 140, 0, 180, ["#5a321c", "#3a1e0e", "#5a321c"]));
    for (let x = 262; x < 348; x += 11 - (x - 262) * .03) trait(g, [[x, 150], [x, 170]], "#e7dcc6", 1.2);
    for (const x of [284, 306, 328]) ellipse(g, x, 160, 1.8, 1.8, "#f3ead6");
    for (const [x, y] of [[360, 142], [372, 142], [360, 178], [372, 178]]) ellipse(g, x, y, 3, 3, "#d9cfa8");
    // filet de bordure
    courbe(g, "M110 94 Q160 92 176 116 Q196 108 212 112 Q242 120 248 150 M248 170 Q242 200 212 208 Q196 212 176 204 Q160 228 110 226 Q46 224 44 160 Q46 96 110 94", "rgba(255,240,210,.65)", 2);
    // rosace et rosace de couleur
    ellipse(g, 168, 160, 30, 30, "#3e2412");
    ellipse(g, 168, 160, 26, 26, lineaire(g, 140, 135, 196, 185, ["#c9a062", "#6a3c18", "#c9a062"]));
    ellipse(g, 168, 160, 21, 21, "#1c0f06");
    // plaque de protection
    remplir(g, "M190 176 Q214 168 226 188 Q214 206 192 200 Z", "rgba(40,18,6,.55)");
    // chevalet
    remplir(g, "M84 142 H100 V178 H84 Z", lineaire(g, 84, 0, 100, 0, ["#3a1e0e", "#1c0f06"]));
    for (let k = 0; k < 6; k++) ellipse(g, 92, 146 + k * 5.6, 1.4, 1.4, "#e7dcc6");
    // cordes
    for (let k = 0; k < 6; k++) {
      const y0 = 146 + k * 5.6, y1 = 152 + k * 3.2;
      trait(g, [[92, y0], [352, y1], [372, k < 3 ? 142 : 178]], `rgba(240,236,220,${.75 - k * .05})`, .55 + k * .12);
    }
  });
  finition(g, chemin, { volume: 12, liseré: .4 });
  dansForme(g, chemin, () => { reflet(g, 90, 120, 26, 8, .45, -.4); reflet(g, 300, 152, 30, 2, .35); });
}

// ------------------------------------------------------------------ Lampe de bureau en laiton (0.3.0)
function lampe(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 120, 0, 280, 0, [[0, "#6e4f14"], [.2, "#d9a93f"], [.35, "#fff0b0"], [.5, "#c9a043"], [.7, "#e7c46a"], [1, "#5a3e0c"]]);
    g.fillRect(0, 0, W, H);
    motif(g, brosse(), { alpha: .7 });
    // abat-jour en verre émeraude
    remplir(g, "M150 128 Q140 128 142 118 Q152 76 200 72 Q248 76 258 118 Q260 128 250 128 Z",
      lineaire(g, 142, 0, 258, 0, [[0, "#0d3b2a"], [.3, "#2f8a5e"], [.45, "#7fd0a6"], [.6, "#2f8a5e"], [1, "#0b2f22"]]));
    courbe(g, "M142 122 H258", lineaire(g, 142, 0, 258, 0, ["#8f6a1c", "#fff0b0", "#8f6a1c"]), 5);
    reflet(g, 176, 94, 8, 16, .7, .4);
    ellipse(g, 200, 74, 6, 4, "#d9a93f");
    // tige et bagues
    for (const y of [150, 200]) {
      remplir(g, `M184 ${y} H216 V${y + 8} H184 Z`, lineaire(g, 184, 0, 216, 0, ["#7b5410", "#fff0b0", "#7b5410"]));
    }
    // socle et interrupteur à chaînette
    courbe(g, "M126 250 Q200 238 274 250", "rgba(255,240,190,.6)", 1.6);
    courbe(g, "M132 256 Q200 246 268 256", "rgba(70,45,5,.5)", 1.2);
    trait(g, [[236, 128], [236, 168]], "rgba(70,45,5,.7)", 1.2);
    ellipse(g, 236, 170, 2.5, 2.5, "#d9a93f");
    // vert-de-gris dans les creux
    for (const [x, y, r] of [[190, 240, 6], [214, 136, 4], [150, 252, 5]]) ellipse(g, x, y, r * 1.6, r, "rgba(90,150,120,.35)");
  });
  finition(g, chemin, { volume: 12, liseré: .55, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 194, 190, 3, 40, .7); reflet(g, 160, 246, 16, 3, .5); });
}


// ------------------------------------------------------------------ Trousse d'écolier (0.6.0, silhouette de Jack)
function trousse(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 60, 95, 340, 222, ["#86b8a0", "#60917a", "#3d6b56"]);
    g.fillRect(0, 0, W, H);
    motif(g, tissage(2, "rgba(255,255,255,.1)", "rgba(0,40,20,.14)"), { alpha: 1 });
    // fermeture éclair et tirette (prototype)
    trait(g, [[73, 127], [171, 119], [282, 113], [317, 131]], "#324c46", 8);
    for (let k = 0; k < 60; k++) {
      const t = k / 60, x = 73 + (317 - 73) * t, y = 127 - Math.sin(t * Math.PI) * 10 + (t > .85 ? (t - .85) * 120 : 0);
      trait(g, [[x, y - 3], [x, y + 3]], "#d9dccf", 1.1);
    }
    remplir(g, "M277 112 L297 140 L289 146 L270 118 Z", lineaire(g, 270, 112, 297, 146, ["#f1f3f0", "#8c958f"]));
    ellipse(g, 292, 144, 5, 5, "#e2b955");
    // étiquette au nom et écussons
    remplir(g, "M173 166 H225 V189 H173 Z", "#f4ecd8");
    trait(g, [[183, 176], [214, 176]], "#5c6354", 1.6);
    trait(g, [[183, 182], [205, 182]], "#5c6354", 1.2);
    g.save(); g.translate(110, 172);
    ellipse(g, 0, 0, 16, 16, "#f2c230");
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.5708; trait(g, [[0, 0], [Math.cos(a) * 11, Math.sin(a) * 11]], "#e07a2a", 2.5); }
    g.restore();
    g.save(); g.translate(285, 186); g.rotate(-.2);
    remplir(g, "M-14 -9 L14 -9 L10 9 L-10 9 Z", "#3a78b0");
    g.fillStyle = "#fff"; g.font = "700 9px system-ui"; g.textAlign = "center"; g.fillText("CM1", 0, 3);
    g.restore();
    couture(g, "M70 200 Q190 214 330 172", "rgba(230,245,235,.55)", 1, [3, 2.5]);
  });
  finition(g, chemin, { volume: 18, liseré: .3 });
}

// ------------------------------------------------------------------ Jante chromée (0.6.0)
function jante(g, chemin) {
  dansForme(g, chemin, () => {
    // chrome : reflets en bandes concentriques
    g.fillStyle = radial(g, 185, 130, 4, 200, 150, 125, [[0, "#ffffff"], [.18, "#9aa6ad"], [.32, "#f4f7f8"], [.55, "#6f7b82"], [.7, "#e6ecef"], [.86, "#5d6870"], [1, "#d6dde1"]]);
    g.fillRect(0, 0, W, H);
    motif(g, brosse(), { alpha: .4 });
    // pneu ? non : bord de jante biseauté
    g.strokeStyle = "rgba(40,50,56,.55)"; g.lineWidth = 3;
    g.beginPath(); g.arc(200, 150, 112, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(200, 150, 108, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
    g.strokeStyle = "rgba(40,50,56,.45)"; g.lineWidth = 2;
    g.beginPath(); g.arc(200, 150, 94, 0, Math.PI * 2); g.stroke();
    // moyeu, écrous et logo
    ellipse(g, 200, 150, 30, 30, radial(g, 192, 142, 2, 200, 150, 30, ["#ffffff", "#aeb8be", "#5d6870"]));
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 - 1.5708, x = 200 + Math.cos(a) * 19, y = 150 + Math.sin(a) * 19;
      ellipse(g, x, y, 4.2, 4.2, "#3e474d");
      ellipse(g, x - .8, y - .8, 2, 2, "#e6ecef");
    }
    ellipse(g, 200, 150, 9, 9, "#2e3a44");
    g.fillStyle = "#e6ecef"; g.font = "700 8px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("JS", 200, 150.5);
    // arêtes des rayons
    for (let k = 0; k < 5; k++) {
      const a = (k * 72 - 90) * Math.PI / 180;
      trait(g, [[200 + Math.cos(a) * 32, 150 + Math.sin(a) * 32], [200 + Math.cos(a) * 92, 150 + Math.sin(a) * 92]], "rgba(255,255,255,.75)", 1.4);
    }
  });
  // intérieur des trous : ombre du tambour de frein
  ombreInterne(g, chemin, "rgba(0,0,0,.6)", 8, 0, 0);
  finition(g, chemin, { volume: 10, liseré: .7, grainForce: .04 });
}

// ------------------------------------------------------------------ Casque de moto (0.6.0, plastique laqué)
function casque(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 220, 90, 10, 220, 150, 200, ["#ff7a66", "#c0392b", "#7d1d14", "#4a0f0a"]);
    g.fillRect(0, 0, W, H);
    // bandes décoratives
    courbe(g, "M140 70 Q230 40 320 110", "#f4ecd8", 9);
    courbe(g, "M150 84 Q232 56 314 122", "#1d1d1d", 3);
    // visière fumée
    remplir(g, "M104 196 Q100 150 128 118 Q150 100 196 104 Q222 108 228 132 L232 178 Q230 196 208 200 L120 212 Q106 212 104 196 Z",
      lineaire(g, 100, 100, 230, 210, ["#4a5a66", "#1b232a", "#0a0f13"]));
    reflet(g, 150, 130, 28, 7, .55, -.4);
    reflet(g, 180, 178, 18, 4, .25, -.2);
    courbe(g, "M104 196 Q100 150 128 118 Q150 100 196 104 Q222 108 228 132 L232 178 Q230 196 208 200 L120 212 Q106 212 104 196 Z", "#0d0d0d", 3);
    // aérations et mentonnière
    for (const x of [262, 276, 290]) remplir(g, `M${x} 70 h8 l2 16 h-12 Z`, "#1d1d1d");
    remplir(g, "M210 236 L236 248 L300 240 Q326 232 334 206 Q300 226 236 226 Z", "#1d1d1d");
    ellipse(g, 306, 180, 9, 9, "#2a2a2a");
    ellipse(g, 304, 178, 3, 3, "#bdbdbd");
  });
  finition(g, chemin, { volume: 20, liseré: .6, grainForce: .04 });
  dansForme(g, chemin, () => { reflet(g, 250, 70, 42, 10, .8, .3); reflet(g, 318, 150, 8, 30, .45, .2); });
}

// ------------------------------------------------------------------ Tableau ancien (0.6.0, cadre doré + paysage)
function tableau(g, chemin) {
  dansForme(g, chemin, () => {
    // cadre doré mouluré
    g.fillStyle = lineaire(g, 50, 40, 350, 260, ["#fbe7a6", "#c99a32", "#7a5612", "#e7c46a", "#8f6a1c"]);
    g.fillRect(0, 0, W, H);
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = k % 2 ? "rgba(255,240,190,.6)" : "rgba(90,60,10,.6)";
      g.lineWidth = 2;
      g.strokeRect(56 + k * 5, 46 + k * 5, 288 - k * 10, 208 - k * 10);
    }
    for (const [x, y] of [[60, 50], [340, 50], [60, 250], [340, 250]]) {
      ellipse(g, x, y, 9, 9, radial(g, x - 3, y - 3, 1, x, y, 9, ["#fff6d0", "#b8862a"]));
    }
    // toile peinte : ciel, collines, arbres, soleil, rivière
    g.save();
    g.beginPath(); g.rect(80, 70, 240, 160); g.clip();
    g.fillStyle = lineaire(g, 0, 70, 0, 170, ["#6aa8d8", "#bfe0ef", "#fbe2b8"]);
    g.fillRect(80, 70, 240, 160);
    ellipse(g, 270, 110, 16, 16, "#ffd86b");
    remplir(g, "M80 170 Q130 130 180 160 Q230 120 320 150 V230 H80 Z", "#6f9a4e");
    remplir(g, "M80 190 Q150 165 220 190 Q270 175 320 185 V230 H80 Z", "#4f7d3a");
    remplir(g, "M150 230 Q180 200 200 190 Q215 200 250 230 Z", "#7fb6d8");
    for (const [x, y, r] of [[110, 170, 12], [128, 160, 15], [290, 160, 13]]) {
      trait(g, [[x, y + r], [x, y + r + 12]], "#5a3a1c", 3);
      ellipse(g, x, y, r * .8, r, "#3d6b2e");
    }
    for (let k = 0; k < 30; k++) trait(g, [[85 + k * 8, 72], [88 + k * 8, 228]], "rgba(255,255,255,.04)", 2); // trame de toile
    g.restore();
    g.strokeStyle = "rgba(60,40,10,.7)"; g.lineWidth = 2; g.strokeRect(80, 70, 240, 160);
    // cartouche
    remplir(g, "M176 238 H224 V250 H176 Z", "#e7c46a");
    g.fillStyle = "#5a3e0c"; g.font = "700 7px Georgia"; g.textAlign = "center"; g.fillText("PAYSAGE", 200, 247);
  });
  finition(g, chemin, { volume: 10, liseré: .5 });
}

// ------------------------------------------------------------------ Fauteuil en rotin (0.6.0, fibre tressée)
function fauteuil(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 96, 30, 304, 250, ["#e2c08e", "#c9a06a", "#8f6a3a"]);
    g.fillRect(0, 0, W, H);
    // tressage du dossier en éventail
    for (let a = -1.25; a <= 1.25; a += .09) {
      trait(g, [[200, 200], [200 + Math.sin(a) * 160, 200 - Math.cos(a) * 160]], "rgba(120,80,40,.45)", 2.2);
      trait(g, [[201, 200], [201 + Math.sin(a) * 160, 200 - Math.cos(a) * 160]], "rgba(255,235,200,.25)", .8);
    }
    for (let r = 40; r < 170; r += 11) {
      g.strokeStyle = "rgba(110,72,36,.5)"; g.lineWidth = 2.6;
      g.beginPath(); g.arc(200, 200, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      g.strokeStyle = "rgba(255,235,200,.22)"; g.lineWidth = 1;
      g.beginPath(); g.arc(200, 199, r, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    }
    // bordure enroulée du dossier
    courbe(g, "M124 186 Q100 180 96 150 Q92 80 140 52 Q200 22 260 52 Q308 80 304 150 Q300 180 276 186", "#9a6a34", 9);
    courbe(g, "M124 186 Q100 180 96 150 Q92 80 140 52 Q200 22 260 52 Q308 80 304 150 Q300 180 276 186", "rgba(255,235,200,.4)", 2, [4, 3]);
    // coussin d'assise
    remplir(g, "M128 178 Q200 166 272 178 Q280 192 270 200 Q200 208 130 200 Q120 192 128 178 Z", lineaire(g, 0, 166, 0, 208, ["#f4ecd8", "#cdbf9e"]));
    couture(g, "M134 184 Q200 174 266 184", "rgba(120,100,70,.5)", .9, [2.5, 2.5]);
    // pieds
    for (const [a, b] of [[120, 138], [262, 280]]) {
      remplir(g, `M${a} 200 H${b} V250 H${a} Z`, lineaire(g, a, 0, b, 0, ["#7a5226", "#c9a06a", "#7a5226"]));
      for (let y = 206; y < 250; y += 8) trait(g, [[a, y], [b, y + 3]], "rgba(70,45,20,.5)", 1.4);
    }
  });
  finition(g, chemin, { volume: 12, liseré: .3, grainForce: .16 });
}

function hasardLocal(graine) {
  let n = graine >>> 0;
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// ------------------------------------------------------------------ Rendu générique par matière
const TEXTURE_MATIERE = {
  tissu: () => tissage(2),
  peluche: () => fibres(5, 2000, 8),
  fibre: () => fibres(7, 1400, 2),
  laine: () => fibres(4, 1600, 4),
  cuir: () => grainCuir(),
  bois: () => veinesBois("#9a6236"),
  metal: () => brosse(),
  plastique: null,
  ceramique: null,
  verre: null
};

function generique(g, chemin, fiche) {
  dansForme(g, chemin, () => {
    const t = fiche.teinte;
    g.fillStyle = radial(g, 170, 110, 10, 200, 150, 220, [nuance(t, .35), t, nuance(t, -.35)]);
    g.fillRect(0, 0, W, H);
    const tex = TEXTURE_MATIERE[fiche.matiere]?.();
    if (tex) motif(g, tex, { alpha: fiche.matiere === "bois" ? .55 : 1, mode: fiche.matiere === "bois" ? "multiply" : "source-over" });
    if (["plastique", "verre", "metal", "ceramique"].includes(fiche.matiere)) {
      reflet(g, 160, 100, 40, 14, .5, -.3);
    }
  });
  finition(g, chemin, { volume: 16 });
}

const DESSINS = { paillasson, coussin, tapis, doudou, peluche, canard, theiere, botte, coffret, carafe, basket, valise, sac, arrosoir, vase, gant, bonnet, chausson, guitare, lampe, trousse, jante, casque, tableau, fauteuil, ...DESSINS_LOT2, ...DESSINS_LOT3, ...DESSINS_LOT4, ...DESSINS_LOT5, ...DESSINS_LOT6, ...DESSINS_LOT7, ...DESSINS_LOT8, ...DESSINS_PRESTIGE, ...DESSINS_PRESTIGE2, ...DESSINS_VALENTIN };

export function aUnDessinDedie(id) {
  return Boolean(DESSINS[id]);
}

// Peint l'objet (avec son ombre) sur g. fond : établi déjà peint (pour la réfraction du verre).
export function peindreObjet(g, id, fond = null) {
  const fiche = OBJETS[id];
  const chemin = cheminObjet(id);
  const transparent = fiche.matiere === "verre";
  ombrePortee(g, chemin, transparent ? { couleur: "rgba(30,60,70,.22)", flou: 14, dy: 8 } : {});
  (DESSINS[id] || generique)(g, chemin, fiche, fond);
}

export { rgba };
