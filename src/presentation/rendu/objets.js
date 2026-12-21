// Dessins détaillés des objets (Canvas 2D, repère 400 × 300).
// Chaque objet a son dessin dédié ; un objet sans dessin dédié est peint avec le rendu
// générique de sa matière (il reste jouable et présentable dès qu'on ajoute sa fiche).
import { OBJETS } from "../../domain/objets.js";
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, rgba, nuance, ombreInterne, ombrePortee,
  grain, tissage, grainCuir, fibres, brosse, veinesBois, motif, eclairage, reflet, couture
} from "./peinture.js";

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
    g.fillText("BIENVENUE", 200, 152);
    g.globalCompositeOperation = "source-atop";
    motif(g, fibres(4, 700, 7), { alpha: .9 });
    g.restore();
    g.save();
    g.font = "900 27px Georgia, 'Times New Roman', serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "rgba(255,230,180,.12)";
    g.fillText("BIENVENUE", 199, 150);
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
    // intérieur des oreilles
    remplir(g, "M163 40 Q152 22 147 30 Q146 38 156 54 Z", "#f1b9b0");
    remplir(g, "M236 40 Q246 26 250 30 Q252 38 244 54 Z", "#f1b9b0");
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
  verre: null
};

function generique(g, chemin, fiche) {
  dansForme(g, chemin, () => {
    const t = fiche.teinte;
    g.fillStyle = radial(g, 170, 110, 10, 200, 150, 220, [nuance(t, .35), t, nuance(t, -.35)]);
    g.fillRect(0, 0, W, H);
    const tex = TEXTURE_MATIERE[fiche.matiere]?.();
    if (tex) motif(g, tex, { alpha: fiche.matiere === "bois" ? .55 : 1, mode: fiche.matiere === "bois" ? "multiply" : "source-over" });
    if (fiche.matiere === "plastique" || fiche.matiere === "verre" || fiche.matiere === "metal") {
      reflet(g, 160, 100, 40, 14, .5, -.3);
    }
  });
  finition(g, chemin, { volume: 16 });
}

const DESSINS = { paillasson, coussin, tapis, doudou, peluche, canard, theiere, botte, coffret, carafe };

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
