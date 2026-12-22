// Outils dessinés en 2D (repris du prototype de Jack, étendus à trois paliers).
import { trait, ellipse } from "./peinture.js";

const SILHOUETTES = {
  chiffon: "M-24 3 C-20-10-12-17-1-15 C8-17 19-9 24-4 C19 2 24 6 22 13 C16 22 7 11 1 17 C-6 22-13 12-22 14 C-26 13-27 8-24 3 Z",
  bouteille: "M-14 3 C-13-3-7-2-6-8 L4-8 C6-2 12 0 15 7 L18 22 Q19 28 11 29 H-10 Q-18 29-17 21 Z",
  tete: "M-8-8 L-9-13 Q-9-20-1-21 L16-21 Q23-21 25-16 L24-12 H10 Q4-12 3-8 Z",
  gachette: "M12-13 Q10-7 6-3 Q10-3 15-8 L18-13 Z",
  poigneeBrosse: "M-28 1 C-29-4-25-10-17-12 C-10-14 2-13 10-10 L24-9 Q30-8 29-4 Q28 0 23 0 L13-1 Q7 7-5 8 L-21 7 Q-27 6-28 1 Z",
  buse: "M-27 5 Q-26-1-18-4 L-5-7 L-2-14 Q1-19 7-17 L18-11 Q22-8 19-4 L14 1 Q23 3 26 9 L26 13 Q24 17 18 17 L-20 15 Q-27 14-27 9 Z",
  coque: "M-26-11 L-15-13 Q-4-19 10-16 Q21-14 22-5 Q22 3 13 6 L8 7 L6 24 Q4 27-2 25 L-9 23 Q-12 22-11 17 L-7 7 Q-12 5-15 0 L-26 0 Z",
  lance: "M-29 1 Q-30-5-24-9 L-9-11 Q-3-12 0-7 L3-3 L-1 4 L-8 6 L-12 19 Q-14 22-19 20 L-25 16 L-20 4 Z",
  garde: "M-8 3 Q4 9-5 16 L-12 16 L-11 12 Q-4 12-6 8 L-10 7 Z"
};
const P = {};
const chemin = nom => (P[nom] ??= new Path2D(SILHOUETTES[nom]));

// Couleurs des paliers : standard (sobre), pro (couleur vive), expert (sombre et doré).
export const COULEURS_PALIER = ["#6f8a80", "#c0673a", "#2f3e52"];

function degrade(g, y0, y1, teintes) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  teintes.forEach((c, i) => gr.addColorStop(i / (teintes.length - 1), c));
  return gr;
}

function forme(g, nom, couleur, bord = "#26383a") {
  g.fillStyle = couleur;
  g.fill(chemin(nom));
  g.lineWidth = 1.15;
  g.strokeStyle = bord;
  g.stroke(chemin(nom));
}

export function dessinerOutil(g, outil, palier, x, y, echelle = 1, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(echelle, echelle);

  if (outil === "rincer") {
    // 0.5.0 : nettoyeur haute pression à tous les paliers (compact, pro, expert)
    const corps = [["#ffd84a", "#e0a81a", "#7a5612"], ["#f3d16a", "#c79b33", "#655022"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier];
    trait(g, [[-26, 15], [-32, 24], [-41, 26]], "#273637", 4);
    trait(g, [[-2, -5], [26, -7], [35 + palier * 3, -8]], "#2b373a", 5);
    trait(g, [[0, -6], [26, -8], [34 + palier * 3, -9]], "#acb8b8", 1.5);
    ellipse(g, 34 + palier * 3, -8, 4, 3.2, palier === 2 ? "#e2b955" : "#e5ba59");
    forme(g, "lance", degrade(g, -12, 21, corps));
    forme(g, "garde", "#36474b");
    trait(g, [[-8, 5], [-5, 9], [-8, 10]], palier === 2 ? "#e2b955" : "#e8c66c", 2);
  } else if (outil === "produit") {
    const liquides = [["#f7ffeb", "#a4c894", "#d6ebae"], ["#faf1ff", "#cfb3e1", "#ebd9f2"], ["#e9f7ff", "#7fb6e0", "#c7e4fa"]][palier];
    forme(g, "bouteille", degrade(g, -7, 29, liquides));
    g.save();
    g.clip(chemin("bouteille"));
    g.fillStyle = ["#6e9a4f73", "#8d61af73", "#3a78b073"][palier];
    g.fill(new Path2D("M-18 13 Q-9 10 0 13 Q9 16 19 13 V30 H-18 Z"));
    trait(g, [[-9, 3], [-12, 10], [-13, 21]], "#ffffffb5", 2.8);
    g.restore();
    forme(g, "tete", ["#426956", "#704d83", "#1f2d3f"][palier]);
    forme(g, "gachette", ["#b9d584", "#d0a6de", "#e2b955"][palier]);
    trait(g, [[21, -17], [25, -16]], "#e5ebe6", 2);
  } else if (outil === "frotter") {
    for (let bx = -24; bx <= 8; bx += 2.5) {
      const profondeur = 12 + Math.cos(bx * .52) * 2;
      trait(g, [[bx, 3], [bx - 1, profondeur], [bx + .6, profondeur + 3]], Math.round(bx) % 2 ? "#715843" : "#bda176", 1.6);
    }
    forme(g, "poigneeBrosse", degrade(g, -13, 8, [
      ["#edcb90", "#bb8b55", "#866041"], ["#f5ba75", "#b86b36", "#764326"], ["#5b6f8c", "#2f3e52", "#1a2230"]
    ][palier]));
    if (palier === 2) {
      ellipse(g, -6, -4, 5, 5, "#e2b955");
      ellipse(g, -6, -4, 2, 2, "#1a2230");
    }
    trait(g, [[-22, -4], [-14, -8], [-1, -8], [7, -6]], "#fff0c088", 1.6);
  } else if (outil === "aspirer") {
    trait(g, [[12, -12], [21, -21], [29, -28]], "#354649", 9);
    trait(g, [[12, -13], [21, -22], [29, -29]], palier === 2 ? "#e2b955" : "#839da2", 2);
    forme(g, "buse", degrade(g, -17, 16, [
      ["#a0b7ad", "#5d776f", "#344a4b"], ["#92bdce", "#527c91", "#263f4c"], ["#5b6f8c", "#2f3e52", "#151c27"]
    ][palier]));
    trait(g, [[-23, 11], [-8, 12], [9, 13], [22, 12]], "#1b2d32", 3);
    trait(g, [[-19, 4], [-8, 1], [9, 1], [19, 5]], palier === 2 ? "#f1d27a" : "#d3eaed85", 1.6);
  } else if (outil === "secher") {
    forme(g, "coque", degrade(g, -16, 26, [
      ["#a6bdc2", "#718991", "#40525b"], ["#e6a492", "#b46a57", "#733f39"], ["#5b6f8c", "#2f3e52", "#151c27"]
    ][palier]));
    trait(g, [[-25, -10], [-25, -2]], palier === 2 ? "#e2b955" : "#34474d", 3);
    ellipse(g, 13, -5, 5, 5, "#4b5455");
    for (let i = -2; i <= 2; i += 2) trait(g, [[11 + i, -8], [11 + i, -2]], "#b2c4c0", .8);
    trait(g, [[-5, 10], [-3, 15]], "#f0d7ae", 2);
  }
  g.restore();
}

// Jet du nettoyeur haute pression (prototype de Jack, enrichi en 0.5.0 : éventail d'eau et éclaboussures).
export function dessinerJet(g, cible, temps, palier = 1) {
  const ox = cible.x - 42, oy = cible.y + 35;
  const largeur = 5 + palier * 2;
  g.save();
  g.globalAlpha = .55;
  g.beginPath();
  g.moveTo(ox, oy);
  const nx = -(cible.y - oy), ny = cible.x - ox, n = Math.hypot(nx, ny) || 1;
  g.lineTo(cible.x + nx / n * largeur, cible.y + ny / n * largeur);
  g.lineTo(cible.x - nx / n * largeur, cible.y - ny / n * largeur);
  g.closePath();
  g.fillStyle = "rgba(210,244,255,.55)";
  g.fill();
  g.restore();
  for (let i = 0; i < 10; i++) {
    const avance = (temps / 160 + i / 10) % 1;
    const a = i * 2.39996;
    const r = 4 + avance * (16 + palier * 4);
    ellipse(g, cible.x + Math.cos(a) * r, cible.y + Math.sin(a) * r * .6, 1.6 - avance, 1.2 - avance * .6, `rgba(225,248,255,${.9 * (1 - avance)})`);
  }
  const filet = g.createLinearGradient(ox, oy, cible.x, cible.y);
  filet.addColorStop(0, "#f7fffff2");
  filet.addColorStop(.55, "#a9eaffdc");
  filet.addColorStop(1, "#e8fcff35");
  trait(g, [[ox, oy], [cible.x, cible.y]], filet, 2.7);
  for (let i = 0; i < 22; i++) {
    const avance = (temps / (130 + i * 4) + i * .38197) % 1;
    const ecart = Math.sin(i * 6.37) * avance * 7;
    ellipse(g, ox + (cible.x - ox) * avance + ecart, oy + (cible.y - oy) * avance + ecart * .65, 1.2, .65, "#f1fdffe3");
  }
}

// Petite image d'outil (bouton, magasin) dans un canvas.
export function vignetteOutil(outil, palier, taille = 56) {
  const c = document.createElement("canvas");
  const d = 2;
  c.width = c.height = taille * d;
  const g = c.getContext("2d");
  g.scale(d, d);
  dessinerOutil(g, outil, palier, taille / 2, taille / 2 + 1, taille / 66, -.2);
  return c;
}
