// La rue et le bâtiment de l'atelier aux 5 niveaux (0.7.0, idée de Jack) : cabane, maisonnette, boutique,
// atelier de quartier, grande enseigne. Dessin Canvas 2D dans un repère 400 × 300.
import { W, H, ellipse, trait, remplir, lineaire, radial, courbe } from "./peinture.js";

function ciel(g, t) {
  g.fillStyle = lineaire(g, 0, 0, 0, 200, ["#8fc4e8", "#cfe6f2", "#fbe9cc"]);
  g.fillRect(0, 0, W, H);
  // nuages qui passent
  for (const [x0, y, r] of [[60, 50, 18], [250, 34, 14], [340, 70, 16]]) {
    const x = ((x0 + t * .012) % (W + 80)) - 40;
    for (const [dx, dy, k] of [[0, 0, 1], [16, 4, .8], [-15, 5, .75], [30, 8, .6]]) ellipse(g, x + dx, y + dy, r * k * 1.3, r * k, "rgba(255,255,255,.85)");
  }
  // immeubles lointains
  g.fillStyle = "rgba(120,140,160,.35)";
  for (const [x, h, l] of [[0, 90, 60], [55, 120, 45], [300, 110, 50], [345, 80, 60]]) g.fillRect(x, 200 - h, l, h);
}

function sol(g) {
  g.fillStyle = lineaire(g, 0, 200, 0, 230, ["#cbbfa8", "#b3a68e"]);
  g.fillRect(0, 200, W, 30);
  for (let x = 0; x < W; x += 26) trait(g, [[x, 200], [x - 6, 230]], "rgba(90,80,60,.25)", 1);
  g.fillStyle = "#6e7175";
  g.fillRect(0, 230, W, 70);
  for (let x = 10; x < W; x += 60) { g.fillStyle = "#e9e4d6"; g.fillRect(x, 262, 30, 4); }
  g.fillStyle = "#8f8676"; g.fillRect(0, 228, W, 4);
}

function decor(g) {
  // lampadaire et arbre
  trait(g, [[30, 228], [30, 130]], "#2f3a40", 4);
  trait(g, [[30, 132], [46, 126]], "#2f3a40", 3);
  ellipse(g, 48, 128, 7, 4, "#f6e3a0");
  trait(g, [[372, 228], [372, 170]], "#6a4a2a", 7);
  for (const [dx, dy, r] of [[0, -40, 26], [-18, -26, 20], [18, -24, 20], [0, -18, 18]]) ellipse(g, 372 + dx, 170 + dy, r, r * .9, "#4f8a4a");
  ellipse(g, 366, 128, 10, 6, "rgba(255,255,255,.18)");
}

function enseigne(g, x, y, l, h, texte, fond = "#2d604c", encre = "#f3d57a") {
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + 2, y + 3, l, h);
  g.fillStyle = fond; g.fillRect(x, y, l, h);
  g.strokeStyle = encre; g.lineWidth = 1.2; g.strokeRect(x + 2, y + 2, l - 4, h - 4);
  g.fillStyle = encre; g.font = `700 ${Math.round(h * .55)}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(texte, x + l / 2, y + h / 2 + 1);
}

function fenetre(g, x, y, l, h, chaude = true) {
  g.fillStyle = "#3a2a1c"; g.fillRect(x - 2, y - 2, l + 4, h + 4);
  g.fillStyle = chaude ? lineaire(g, 0, y, 0, y + h, ["#ffe9a8", "#f0b860"]) : "#9ec7dc";
  g.fillRect(x, y, l, h);
  trait(g, [[x + l / 2, y], [x + l / 2, y + h]], "#3a2a1c", 1.5);
  trait(g, [[x, y + h / 2], [x + l, y + h / 2]], "#3a2a1c", 1.5);
}

const BATIMENTS = {
  1(g) { // cabane en planches
    remplir(g, "M140 228 V150 H260 V228 Z", "#8a5a34");
    for (let x = 140; x < 260; x += 10) trait(g, [[x, 150], [x, 228]], "rgba(40,20,8,.45)", 1.2);
    remplir(g, "M128 152 L200 110 L272 152 Z", "#7d8a8f");
    for (let k = 0; k < 6; k++) trait(g, [[140 + k * 22, 150 - k * 0], [200, 112]], "rgba(255,255,255,.12)", 1);
    remplir(g, "M186 228 V182 H214 V228 Z", "#5a3a20");
    ellipse(g, 209, 206, 1.8, 1.8, "#e2b955");
    fenetre(g, 152, 170, 22, 18);
    enseigne(g, 222, 160, 34, 14, "À neuf", "#c9a06a", "#3a2412");
    trait(g, [[240, 186], [240, 196]], "#3a2412", 1); ellipse(g, 240, 200, 4, 5, "#f6e3a0");
  },
  2(g) { // maisonnette
    remplir(g, "M130 228 V140 H270 V228 Z", lineaire(g, 0, 140, 0, 228, ["#f2e6cf", "#d9c9a8"]));
    remplir(g, "M118 142 L200 92 L282 142 Z", "#b5523a");
    for (let y = 104; y < 142; y += 7) trait(g, [[200 - (y - 92) * 1.64, y], [200 + (y - 92) * 1.64, y]], "rgba(80,20,10,.35)", 1);
    remplir(g, "M236 104 H250 V82 H236 Z", "#8a4a36");
    remplir(g, "M184 228 V176 H216 V228 Z", "#2d604c");
    ellipse(g, 211, 204, 2, 2, "#e2b955");
    for (const x of [146, 236]) { fenetre(g, x, 164, 24, 22); remplir(g, `M${x - 8} 162 H${x - 2} V188 H${x - 8} Z`, "#2d604c"); remplir(g, `M${x + 26} 162 H${x + 32} V188 H${x + 26} Z`, "#2d604c");
      g.fillStyle = "#8a5a34"; g.fillRect(x - 2, 188, 28, 5); for (let k = 0; k < 5; k++) ellipse(g, x + 2 + k * 5, 187, 2.4, 2.4, ["#e06a6a", "#f3d57a", "#d36aa8"][k % 3]); }
    enseigne(g, 166, 148, 68, 16, "À neuf !");
  },
  3(g) { // boutique avec vitrine et auvent
    remplir(g, "M110 228 V120 H290 V228 Z", lineaire(g, 0, 120, 0, 228, ["#e9dcc2", "#cdbb98"]));
    remplir(g, "M104 122 H296 V112 H104 Z", "#6e4a2a");
    enseigne(g, 136, 126, 128, 20, "À NEUF !", "#24382f", "#f3d57a");
    // auvent rayé
    for (let k = 0; k < 9; k++) remplir(g, `M${112 + k * 20} 150 h20 l-3 18 h-20 Z`, k % 2 ? "#f4ecd8" : "#2d604c");
    // vitrine avec objets
    g.fillStyle = "#3a2a1c"; g.fillRect(118, 170, 112, 52);
    g.fillStyle = lineaire(g, 0, 172, 0, 220, ["#ffe9a8", "#f0c070"]); g.fillRect(121, 173, 106, 46);
    ellipse(g, 146, 206, 12, 9, "#f2c230"); ellipse(g, 138, 197, 7, 7, "#f2c230"); // canard
    remplir(g, "M168 218 V196 H196 V218 Z", "#9a6236"); // coffret
    ellipse(g, 214, 208, 9, 11, "#2f6f9a"); // vase
    reflet(g);
    remplir(g, "M244 228 V174 H278 V228 Z", "#24382f");
    fenetre(g, 250, 180, 22, 20);
  },
  4(g) { // atelier de quartier, deux étages en brique
    remplir(g, "M90 228 V80 H310 V228 Z", "#a85a3e");
    for (let y = 84; y < 228; y += 6) for (let x = 90 + ((y / 6) % 2) * 6; x < 310; x += 12) {
      g.strokeStyle = "rgba(60,20,10,.25)"; g.lineWidth = .6; g.strokeRect(x, y, 12, 6);
    }
    remplir(g, "M84 82 H316 V72 H84 Z", "#4a3a30");
    for (const x of [108, 168, 228]) fenetre(g, x, 92, 36, 34);
    for (const x of [108, 168, 228]) { g.fillStyle = "#2d604c"; g.fillRect(x - 3, 126, 42, 5); }
    enseigne(g, 110, 140, 180, 22, "ATELIER À NEUF !", "#24382f", "#f3d57a");
    g.fillStyle = "#3a2a1c"; g.fillRect(100, 168, 120, 58);
    g.fillStyle = lineaire(g, 0, 170, 0, 224, ["#ffe9a8", "#f0c070"]); g.fillRect(103, 171, 114, 52);
    for (let k = 0; k < 4; k++) ellipse(g, 120 + k * 28, 210, 9, 7, ["#f2c230", "#c0392b", "#9a6236", "#2f6f9a"][k]);
    // porte de garage de l'atelier
    remplir(g, "M232 228 V168 H298 V228 Z", "#5d6870");
    for (let y = 172; y < 228; y += 7) trait(g, [[232, y], [298, y]], "rgba(0,0,0,.25)", 1.2);
  },
  5(g) { // grande enseigne
    remplir(g, "M60 228 V64 H340 V228 Z", lineaire(g, 0, 64, 0, 228, ["#f4ecd8", "#d8c9a6"]));
    remplir(g, "M54 66 H346 V54 H54 Z", "#2d604c");
    for (const x of [62, 330]) remplir(g, `M${x} 228 V66 H${x + 8} V228 Z`, "#cdbb98");
    // grande enseigne lumineuse
    g.save(); g.shadowColor = "rgba(255,220,120,.9)"; g.shadowBlur = 14;
    enseigne(g, 110, 72, 180, 30, "À NEUF !", "#24382f", "#ffe08a");
    g.restore();
    for (const x of [84, 160, 236, 296]) fenetre(g, x, 110, 32, 28);
    for (let k = 0; k < 13; k++) remplir(g, `M${66 + k * 21} 146 h21 l-3 16 h-21 Z`, k % 2 ? "#f4ecd8" : "#c0392b");
    g.fillStyle = "#3a2a1c"; g.fillRect(74, 166, 252, 58);
    g.fillStyle = lineaire(g, 0, 168, 0, 222, ["#fff2c0", "#f3c878"]); g.fillRect(77, 169, 246, 52);
    for (let k = 0; k < 8; k++) ellipse(g, 96 + k * 30, 208, 9, 8, ["#f2c230", "#c0392b", "#9a6236", "#2f6f9a", "#c9a043", "#7a4a2c", "#60917a", "#a55578"][k]);
    remplir(g, "M182 228 V176 H218 V228 Z", "#24382f");
    // drapeaux
    for (const x of [70, 330]) { trait(g, [[x, 54], [x, 26]], "#3a2a1c", 2); remplir(g, `M${x} 26 l18 5 l-18 5 Z`, "#f3d57a"); }
  }
};

function reflet(g) {
  g.save(); g.globalAlpha = .35; g.fillStyle = "#fff";
  g.beginPath(); g.moveTo(124, 216); g.lineTo(150, 176); g.lineTo(162, 176); g.lineTo(136, 216); g.fill();
  g.restore();
}

// Dessine la rue avec le bâtiment au niveau donné. t : temps (ms) pour les nuages.
export function dessinerRue(g, niveau, t = 0) {
  ciel(g, t);
  sol(g);
  // ombre du bâtiment
  g.fillStyle = "rgba(0,0,0,.18)";
  g.beginPath(); g.ellipse(200, 229, 130, 6, 0, 0, Math.PI * 2); g.fill();
  (BATIMENTS[niveau] || BATIMENTS[1])(g);
  decor(g);
}

// Éclat « pouf » de l'agrandissement (k de 0 à 1).
export function dessinerPouf(g, k) {
  const r = 30 + k * 160;
  g.fillStyle = radial(g, 200, 160, 0, 200, 160, r, [[0, `rgba(255,255,255,${1 - k})`], [1, "rgba(255,255,255,0)"]]);
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) {
    const a = i * .449 + k, d = 20 + k * 120;
    ellipse(g, 200 + Math.cos(a) * d, 160 + Math.sin(a) * d * .7, 6 * (1 - k) + 1, 6 * (1 - k) + 1, `rgba(255,248,220,${1 - k})`);
  }
}

export { courbe };
