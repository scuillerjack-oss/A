// Outils par matière (0.15.0) dessinés en 2D, dans le même style que les outils du prototype (rendu/outils.js) :
// contour sombre #26383a, dégradés doux, un reflet clair. Repère local d'environ 60 × 60 centré sur (0, 0).
// Les cinq outils historiques (aspirateur, flacon, brosse, pistolet, séchoir) gardent leur dessin d'origine.
import { trait, ellipse } from "./peinture.js";
import { dessinerOutil } from "./outils.js";
import { instrument } from "../../domain/instruments.js";

const BORD = "#26383a";
const D = s => new Path2D(s);
const P = {
  // manche de plumeau + plumes
  manche: D("M-4 6 L22 26 Q25 29 22 31 Q19 33 17 30 L-8 9 Z"),
  plumes: D("M-26-18 Q-30-6-22 2 Q-16 10-4 9 Q4 6 3-4 Q2-16-8-23 Q-18-28-26-18 Z"),
  // aspirateur à main : corps + bac
  mainCorps: D("M-22 4 Q-24-6-14-9 L10-12 Q20-13 24-6 Q27 2 20 6 L12 8 L10 16 Q8 20 3 19 L-2 18 Q-6 17-5 12 L-4 8 L-16 10 Q-22 10-22 4 Z"),
  mainBac: D("M-14-8 L4-11 Q8-11 8-6 L8 2 Q8 6 4 6 L-14 8 Z"),
  // soufflette : poignée pistolet + canule
  souffle: D("M-18-10 L10-10 Q16-10 16-4 L16 0 Q16 3 12 3 L-2 3 L-6 20 Q-7 24-12 23 L-15 22 Q-18 21-17 17 L-14 3 L-18 3 Q-22 3-22-3 Q-22-10-18-10 Z"),
  // flacons
  pompe: D("M-13 2 Q-13-4-7-6 L-5-10 L5-10 L7-6 Q13-4 13 2 L13 24 Q13 29 8 29 L-8 29 Q-13 29-13 24 Z"),
  bidon: D("M-15-4 Q-15-10-8-10 L4-10 L6-15 L12-15 L12-10 Q16-9 16-3 L16 24 Q16 29 11 29 L-10 29 Q-15 29-15 24 Z"),
  boite: D("M-20 0 Q-20-6-14-7 L14-7 Q20-6 20 0 L20 18 Q20 24 14 25 L-14 25 Q-20 24-20 18 Z"),
  couvercle: D("M-22-9 Q-22-14-15-14 L15-14 Q22-14 22-9 L22-5 Q22-2 18-2 L-18-2 Q-22-2-22-5 Z"),
  bombe: D("M-10-8 Q-10-13-5-13 L5-13 Q10-13 10-8 L10 26 Q10 30 6 30 L-6 30 Q-10 30-10 26 Z"),
  // frotter
  eponge: D("M-24-6 Q-25-14-16-14 L16-14 Q25-14 24-6 L23 10 Q22 16 15 16 L-15 16 Q-22 16-23 10 Z"),
  brosseDents: D("M-30 3 Q-31-3-26-4 L12-7 Q17-7 17-3 Q17 1 12 1 L-26 6 Q-30 7-30 3 Z"),
  tissu: D("M-24-4 C-20-14-8-17 2-14 C12-17 22-10 25-3 C20 3 24 9 20 15 C12 20 4 12-2 17 C-10 21-18 13-24 14 C-28 10-27 3-24-4 Z"),
  paille: D("M-22-2 C-24-12-12-16-2-14 C8-18 20-12 22-4 C26 4 18 14 8 14 C-2 18-14 16-20 10 C-25 6-24 2-22-2 Z"),
  fer: D("M-22 4 Q-22-6-12-8 L16-8 Q24-6 24 2 L24 8 Q24 12 20 12 L-18 12 Q-22 12-22 8 Z"),
  // rincer
  pommeau: D("M-4-18 Q8-22 14-12 Q18-4 12 4 L-10 10 Q-16 4-14-6 Q-12-15-4-18 Z"),
  // sécher
  serviette: D("M-24-12 L22-14 Q26-14 26-10 L24 14 Q24 18 20 18 L-22 20 Q-26 20-26 16 Z"),
  // 0.25.0
  tambour: D("M-26-14 Q-26-20-19-20 L15-20 Q22-20 22-14 L22 0 Q22 6 15 6 L-19 6 Q-26 6-26 0 Z"),
  cuve: D("M-18-6 L18-6 L16 24 Q15 28 10 28 L-10 28 Q-15 28-16 24 Z"),
  tete: D("M-20-8 Q-19-22 0-23 Q19-22 20-8 L20-4 L-20-4 Z"),
  visseuse: D("M-10-20 L20-20 Q26-20 26-13 Q26-6 20-6 L12-6 L16 14 Q16 18 12 18 L2 18 Q-2 18-2 14 L-1-6 L-10-6 Z"),
  seau: D("M-19 0 L19 0 L15 26 Q14 30 9 30 L-9 30 Q-14 30-15 26 Z"),
  canon: D("M-20-16 L12-16 Q24-16 24-4 Q24 8 12 8 L-20 8 Z"),
  cloche: D("M-22 8 Q-20-14-6-18 L6-18 Q20-14 22 8 Z"),
  pale: D("M0 0 C6-6 16-6 18 0 C16 4 6 4 0 0 Z")
};

function forme(g, chemin, fond, bord = BORD, largeur = 1.15) {
  g.fillStyle = fond;
  g.fill(chemin);
  g.lineWidth = largeur;
  g.strokeStyle = bord;
  g.stroke(chemin);
}
function degrade(g, y0, y1, teintes) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  teintes.forEach((c, i) => gr.addColorStop(i / (teintes.length - 1), c));
  return gr;
}
// Un liseré doré marque la qualité Expert, comme sur les outils historiques.
const DORE = "#e2b955";

const DESSINS = {
  plumeau(g, palier) {
    forme(g, P.manche, degrade(g, 6, 31, ["#d19a5c", "#9b6334", "#6d4120"]));
    if (palier === 2) trait(g, [[10, 19], [14, 23]], DORE, 3);
    forme(g, P.plumes, degrade(g, -26, 10, ["#f6e7c8", "#e2b27a", "#b6743e"]), "#5a3b22", 1);
    for (const [a, b] of [[[-22, -14], [-2, 4]], [[-14, -21], [0, -2]], [[-25, -5], [-6, 6]], [[-6, -21], [2, -6]]]) trait(g, [a, b], "#8a5a30", .9);
    trait(g, [[-20, -16], [-12, -20]], "#fff8e8", 1.6);
  },
  "aspirateur-main"(g, palier) {
    forme(g, P.mainCorps, degrade(g, -13, 19, [["#c9e0d4", "#7fa595", "#4b6b61"], ["#f1c39a", "#c97f4a", "#7a4426"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    forme(g, P.mainBac, "rgba(220,240,245,.75)", BORD, .9);
    ellipse(g, -6, -1, 5, 3, "rgba(120,100,80,.45)");
    for (let x = -26; x <= -17; x += 2.2) trait(g, [[x, 6], [x - 1, 12]], "#6b5440", 1.3);
    trait(g, [[-10, -6], [6, -9]], palier === 2 ? DORE : "#ffffffa0", 1.4);
  },
  soufflette(g, palier) {
    trait(g, [[16, -4], [32, -6]], "#2b373a", 3.4);
    trait(g, [[16, -5], [31, -7]], "#b8c4c4", 1);
    forme(g, P.souffle, degrade(g, -10, 23, [["#ffd84a", "#e0a81a", "#7a5612"], ["#7fc0d9", "#3f84a3", "#1f4b5e"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    trait(g, [[-9, 5], [-6, 9]], palier === 2 ? DORE : "#ffe9a8", 2);
    for (const [x, y] of [[36, -9], [38, -4], [35, -1]]) ellipse(g, x, y, 1.2, 1.2, "#d6e6ea");
  },
  savon(g, palier) {
    forme(g, P.pompe, degrade(g, -6, 29, [["#fff6e6", "#f2d7b0", "#e4bf8c"], ["#f9ecff", "#d6b8e8", "#b48fcc"], ["#e9f4ff", "#8fb9dc", "#4f7fa8"]][palier]));
    trait(g, [[0, -10], [0, -17], [9, -17]], "#3c4b4d", 3);
    ellipse(g, 0, 12, 7, 6, "#ffffffb0");
    ellipse(g, -2, 11, 2.5, 2, "#f4b9c7");
    trait(g, [[-9, 0], [-10, 20]], "#ffffffc0", 2.2);
  },
  degraissant(g, palier) {
    forme(g, P.bidon, degrade(g, -10, 29, ["#ff9a6b", "#d9542b", "#8d2e15"]));
    g.fillStyle = "#fff3df"; g.fillRect(-11, 4, 22, 13);
    trait(g, [[-7, 8], [7, 8]], "#d9542b", 2); trait(g, [[-7, 13], [3, 13]], "#8d2e15", 1.4);
    if (palier === 2) trait(g, [[-11, 19], [11, 19]], DORE, 1.6);
  },
  anticalcaire(g, palier) {
    forme(g, P.bidon, degrade(g, -10, 29, ["#bfeaff", "#53a7d6", "#22628c"]));
    for (const [x, y, r] of [[-5, 6, 3], [4, 12, 2.2], [-2, 18, 1.6]]) {
      ellipse(g, x, y, r, r, "#ffffff80");
      g.lineWidth = .8; g.strokeStyle = "#ffffff"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    }
    if (palier === 2) trait(g, [[-11, 23], [11, 23]], DORE, 1.6);
  },
  // 0.28.0 : pain de savon noir dans son papier kraft, avec sa mousse
  "savon-noir"(g, palier) {
    const pain = D("M-22-2 Q-22-11-13-12 L13-14 Q23-14 23-5 L23 8 Q23 17 14 18 L-12 20 Q-22 20-22 11 Z");
    forme(g, pain, degrade(g, -14, 20, ["#8a6236", "#54381c", "#2a1a0c"]));
    g.save(); g.clip(pain);
    g.fillStyle = degrade(g, -14, 20, [["#e8cfa0", "#c9a468"], ["#cfe3c4", "#8fb487"], ["#f6e3a1", "#cfa245"]][palier]); g.fillRect(-9, -20, 19, 44);
    trait(g, [[-9, -16], [-9, 22]], "rgba(60,34,10,.5)", 1); trait(g, [[10, -16], [10, 22]], "rgba(60,34,10,.5)", 1);
    ellipse(g, .5, 2.500, 6.500, 6.500, "#54381c"); ellipse(g, .5, 2.500, 4.600, 4.600, "#f3e2c0");
    trait(g, [[.5, 6], [.5, 0]], "#4f8a3a", 1.300); ellipse(g, -1.300, 1, 2, 1.100, "#4f8a3a", .6); ellipse(g, 2.400, .4, 2, 1.100, "#4f8a3a", -.6);
    g.restore();
    trait(g, [[-18, -7], [-12, -8.500]], "#d9b98a", 1.800); if (palier === 2) trait(g, [[-6, 15], [7, 14.400]], DORE, 1.600);
    for (const [x, y, r] of [[-20, 17, 5], [-13, 21, 4], [18, 18, 5.500], [24, 12, 3.500], [10, 21, 3.500], [22, -14, 3], [27, -8, 2]]) {
      ellipse(g, x, y, r, r, "#fffaf0"); g.lineWidth = .8; g.strokeStyle = "#a88a5e"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); ellipse(g, x - r * .3, y - r * .35, r * .28, r * .28, "#ffffff");
    }
  },
  // 0.28.0 : coton-tige géant, tige rayée
  "coton-tige"(g, palier) {
    const tige = D("M-13-10 L-9-14 L25 20 L21 24 Z"), bout = D("M-24-12 C-28-20-22-28-14-25 C-8-23-3-16-4-11 C-5-6-10-5-14-6 C-19-6-22-8-24-12 Z"), talon = D("M19 20 C17 25 20 31 25 31 C31 31 32 25 29 21 C26 17 21 17 19 20 Z");
    const c = [["#bfe6f4", "#5fb0d0"], ["#ffc7a6", "#e07a44"], ["#8a97b4", "#2f3e52"]][palier];
    forme(g, tige, degrade(g, -14, 24, c));
    g.save(); g.clip(tige); for (let k = 0; k < 6; k++) trait(g, [[-10 + k * 6.500, -14 + k * 6.500 + 6], [-4 + k * 6.500, -14 + k * 6.500]], "#ffffffb8", 2); g.restore();
    for (const b of [talon, bout]) { forme(g, b, degrade(g, -28, 31, ["#ffffff", "#f1ede2", "#ddd5c2"]), "#8d8878", 1); }
    for (const [x, y] of [[-19, -20], [-13, -20], [-17, -13], [-10, -14], [-8, -9], [24, 23], [27, 27]]) { g.lineWidth = .9; g.strokeStyle = "#cfc8b6"; g.beginPath(); g.arc(x, y, 2.600, .4, 3.600); g.stroke(); }
    if (palier === 2) trait(g, [[-10, -7], [-6, -11]], DORE, 2);
  },
  metaux(g, palier) {
    forme(g, P.boite, degrade(g, -7, 25, ["#f6e3a1", "#cfa245", "#7c5a19"]));
    forme(g, P.couvercle, degrade(g, -14, -2, ["#fbf0c8", "#d9b45a"]));
    g.fillStyle = "#2f3e52"; g.fillRect(-14, 4, 28, 12);
    trait(g, [[-9, 10], [9, 10]], "#f1d27a", 2.2);
    trait(g, [[16, 2], [17, 18]], "#fff8d8b0", 1.6);
    if (palier === 2) ellipse(g, 0, -8, 3, 2, DORE);
  },
  cire(g, palier) {
    forme(g, P.boite, degrade(g, -7, 25, ["#c7864e", "#8e5426", "#5a3214"]));
    forme(g, P.couvercle, degrade(g, -14, -2, ["#e8b47a", "#a8682f"]));
    g.fillStyle = "#f3e2c0"; g.fillRect(-13, 5, 26, 11);
    ellipse(g, 0, 10.5, 6, 3.4, "#a0622b");
    if (palier === 2) trait(g, [[-13, 18], [13, 18]], DORE, 1.4);
  },
  mousse(g, palier) {
    forme(g, P.bombe, degrade(g, -13, 30, ["#9ff0c8", "#2fa77a", "#16573f"]));
    g.fillStyle = "#26383a"; g.fillRect(-6, -18, 12, 6);
    trait(g, [[6, -16], [12, -16]], "#26383a", 2.4);
    for (const [x, y, r] of [[17, -19, 4], [22, -14, 3], [21, -23, 2.6], [26, -19, 2]]) {
      ellipse(g, x, y, r, r, "#ffffff");
      g.lineWidth = .8; g.strokeStyle = "#5f8fa0"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    }
    ellipse(g, 0, 8, 6, 9, "#ffffff40");
    if (palier === 2) trait(g, [[-10, 24], [10, 24]], DORE, 1.6);
  },
  eponge(g, palier) {
    forme(g, P.eponge, degrade(g, -14, 16, ["#ffe68a", "#f2c53d", "#c7951a"]));
    g.save(); g.clip(P.eponge);
    g.fillStyle = ["#4f9a6c", "#3f84a3", "#2f3e52"][palier]; g.fillRect(-26, 6, 52, 12);
    g.restore();
    for (const [x, y] of [[-14, -8], [-4, -5], [8, -9], [15, -2], [-10, 1], [3, 0]]) ellipse(g, x, y, 1.6, 1.3, "#c7951a");
    trait(g, [[-18, -10], [-6, -11]], "#fff6c8", 1.6);
  },
  "brosse-dents"(g, palier) {
    forme(g, P.brosseDents, degrade(g, -6, 5, [["#9fd3c7", "#4f9a8a"], ["#f4a98a", "#c9643f"], ["#5b6f8c", "#2f3e52"]][palier]));
    for (let x = 0; x <= 14; x += 2) trait(g, [[x, -7], [x + .4, -16]], x % 4 ? "#f6f2e8" : "#9fd0ea", 1.8);
    trait(g, [[-1, -7], [15, -7]], "#5d7a80", 1);
    if (palier === 2) ellipse(g, -18, 0, 2, 2, DORE);
  },
  microfibre(g, palier) {
    forme(g, P.tissu, degrade(g, -16, 20, [["#9ad1ff", "#4f97d6", "#2b6aa8"], ["#ffb0c8", "#e06c93", "#a83d62"], ["#b9c4ff", "#6e7fd6", "#38449a"]][palier]));
    g.save(); g.clip(P.tissu);
    for (let x = -26; x < 26; x += 3) trait(g, [[x, -18], [x + 8, 20]], "#ffffff22", 1);
    g.restore();
    trait(g, [[-16, -6], [-4, -11]], "#ffffffb0", 1.6);
  },
  paille(g) {
    forme(g, P.paille, degrade(g, -16, 16, ["#e2e6e8", "#a3aaae", "#6a7276"]), "#3c4448", 1);
    g.save(); g.clip(P.paille);
    for (let k = 0; k < 24; k++) {
      const a = k * 2.4, x = Math.cos(a) * (6 + k % 5 * 3), y = Math.sin(a * 1.3) * (4 + k % 4 * 2.5);
      g.strokeStyle = k % 2 ? "#ffffffaa" : "#4d5559"; g.lineWidth = .7;
      g.beginPath(); g.arc(x, y, 4 + k % 3, a, a + 2.4); g.stroke();
    }
    g.restore();
  },
  vapeur(g, palier) {
    for (const [x, d] of [[-10, 0], [0, 3], [10, 1]]) trait(g, [[x, 14], [x - 3, 20 + d], [x + 2, 26 + d], [x - 1, 31]], "#8fbccb", 2);
    forme(g, P.fer, degrade(g, -8, 12, [["#f2f4f4", "#b9c3c6", "#7a888c"], ["#ffd2a6", "#d68650", "#8a4b23"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    trait(g, [[-6, -8], [-2, -20], [14, -20], [16, -8]], "#3a4648", 4);
    trait(g, [[-4, -19], [13, -19]], palier === 2 ? DORE : "#d07a4a", 2);
    for (let x = -16; x <= 18; x += 4) ellipse(g, x, 12, 1.3, 1, "#3a4648");
  },
  douchette(g, palier) {
    trait(g, [[-10, 8], [-22, 22], [-34, 26]], "#2b373a", 5);
    trait(g, [[-10, 8], [-22, 21], [-33, 25]], ["#9fb5bb", "#c79b33", "#5b6f8c"][palier], 2);
    forme(g, P.pommeau, degrade(g, -20, 10, ["#f4f8f8", "#aebec2", "#6c7e84"]));
    for (const [x, y] of [[-2, -10], [4, -12], [9, -8], [-6, -4], [1, -4], [7, -2]]) ellipse(g, x, y, 1.1, 1.1, "#3a4c52");
    if (palier === 2) trait(g, [[-12, 4], [-8, 0]], DORE, 2);
  },
  chiffon(g, palier) {
    forme(g, P.tissu, degrade(g, -16, 20, ["#d8eef2", "#8fbfcb", "#5a8e9c"]));
    for (const [x, y] of [[-12, 18], [2, 20], [14, 17]]) ellipse(g, x, y + 3, 1.6, 2.4, "#7fc3e0");
    trait(g, [[-16, -6], [-4, -11]], "#ffffffc0", 1.6);
    if (palier === 2) trait(g, [[8, 6], [18, 2]], DORE, 1.6);
  },
  serviette(g, palier) {
    forme(g, P.serviette, degrade(g, -14, 20, [["#fff6e6", "#f2dcc0", "#d8b892"], ["#ffe1d6", "#f0a58b", "#c46c50"], ["#dfe6f7", "#9fb0dc", "#5e70a8"]][palier]));
    g.save(); g.clip(P.serviette);
    for (const y of [-6, 10]) { g.fillStyle = "#2d604c"; g.fillRect(-28, y, 56, 2.4); }
    g.restore();
    trait(g, [[-20, -10], [-6, -11]], "#ffffffc0", 1.6);
    if (palier === 2) trait(g, [[-20, 14], [20, 12]], DORE, 1.2);
  },
  chamoisine(g, palier) {
    forme(g, P.tissu, degrade(g, -16, 20, ["#ffe9a8", "#f0c45a", "#c78f24"]));
    g.save(); g.clip(P.tissu);
    for (let k = 0; k < 10; k++) ellipse(g, -20 + k * 5, -2 + (k % 3) * 4, 2.2, 1.4, "#d9a93f55");
    g.restore();
    trait(g, [[-16, -6], [-4, -11]], "#fff8dcc0", 1.6);
    if (palier === 2) trait(g, [[8, 6], [18, 2]], DORE, 1.6);
  },
  // ---- 0.25.0 ----
  rouleau(g, palier) {
    trait(g, [[24, -7], [30, -7], [30, 8], [12, 12], [18, 29]], "#4a5a5e", 3.4);
    trait(g, [[12, 13], [18, 30]], ["#e0705c", "#3f84a3", "#2f3e52"][palier], 7);
    forme(g, P.tambour, degrade(g, -20, 6, ["#ffffff", "#eef3f4", "#b9c8cc"]));
    trait(g, [[8, -19], [14, 5]], "#9fb2b8", 1);
    for (const [x, y, a] of [[-19, -12, 1], [-10, -4, 2], [-3, -14, 0], [4, -2, 1], [-16, 0, 2], [16, -9, 0]]) trait(g, [[x, y], [x + 3 - a, y + 3], [x + 5, y + a]], "#8a6a4a", 1.1);
    if (palier === 2) trait(g, [[-20, -17], [14, -17]], DORE, 1.4);
  },
  "aspirateur-atelier"(g, palier) {
    trait(g, [[17, -12], [30, -14], [31, 8], [24, 20]], "#26383a", 6);
    trait(g, [[17, -12], [30, -14], [31, 8], [24, 20]], "#7a888c", 3);
    forme(g, P.cuve, degrade(g, -6, 28, ["#eef2f3", "#b9c3c6", "#76848a"]));
    forme(g, P.tete, degrade(g, -23, -4, [["#ff9a5c", "#d9542b"], ["#7fc0d9", "#2f6f8a"], ["#5b6f8c", "#1f2b3b"]][palier]));
    trait(g, [[-7, -22], [-5, -28], [5, -28], [7, -22]], "#26383a", 3);
    g.fillStyle = "#26383a"; g.fillRect(-18, -5, 36, 3.4);
    ellipse(g, -8, -13, 3, 3, "#fff6e0"); trait(g, [[-13, 2], [-11, 22]], "#ffffffc0", 2);
    for (const x of [-11, 11]) ellipse(g, x, 29, 4, 3.4, "#26383a");
    if (palier === 2) trait(g, [[-15, 12], [15, 12]], DORE, 1.8);
  },
  rotative(g, palier) {
    trait(g, [[-10, -13], [-17, -13]], "#5c686c", 5);
    for (let k = -4; k <= 4; k++) trait(g, [[-18, -13 + k * 2.6], [-29, -13 + k * 3.8]], k % 2 ? "#f3c53d" : "#fff0b8", 2.2);
    forme(g, D("M-20-24 L-16-24 L-16-2 L-20-2 Z"), "#c98a1c", BORD, .9);
    forme(g, P.visseuse, degrade(g, -20, 18, [["#6fc0a8", "#2f8068", "#174a3b"], ["#ff9a6b", "#d9542b", "#8d2e15"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    forme(g, D("M-3 17 L19 17 L19 26 Q19 29 16 29 L0 29 Q-3 29-3 26 Z"), "#2b373a");
    trait(g, [[-1, -3], [-4, 3]], "#26383a", 3);
    trait(g, [[-6, -16], [18, -16]], palier === 2 ? DORE : "#ffffffa0", 1.6);
  },
  seau(g, palier) {
    g.lineWidth = 2; g.strokeStyle = "#7a888c"; g.beginPath(); g.arc(0, 0, 19, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    forme(g, P.seau, degrade(g, 0, 30, [["#7fc4e8", "#3f8fc0", "#235f88"], ["#ffb08a", "#e0663f", "#96381a"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    ellipse(g, 0, 0, 19, 4.6, "#26383a"); ellipse(g, 0, 0, 17.6, 3.6, "#c9ecfa");
    forme(g, D("M-15-13 Q-15-17-10-17 L10-15 Q14-14 14-10 L13 0 Q12 3 8 3 L-11 2 Q-15 2-15-3 Z"), degrade(g, -17, 3, ["#ffe68a", "#f2c53d", "#c7951a"]));
    for (const [x, y] of [[-9, -11], [-1, -9], [7, -10], [-6, -4], [4, -3]]) ellipse(g, x, y, 1.5, 1.2, "#b98312");
    for (const [x, y, r] of [[-13, -2, 3], [12, 0, 3.4], [17, -3, 2]]) ellipse(g, x, y, r, r, "#ffffffd8");
    trait(g, [[-12, 8], [-10, 24]], "#ffffffa0", 2);
    if (palier === 2) trait(g, [[-14, 20], [14, 20]], DORE, 1.6);
  },
  buse(g, palier) {
    // même repère que le pistolet : la buse est vers x = 34 + palier × 3, y = -8
    const bout = 34 + palier * 3;
    trait(g, [[-4, 0], [-6, 18], [-16, 27]], "#26383a", 7); trait(g, [[-4, 0], [-6, 18]], ["#3f8fc0", "#d9542b", "#2f3e52"][palier], 4.4);
    trait(g, [[-14, -8], [bout - 10, -8]], "#26383a", 9); trait(g, [[-14, -8], [bout - 10, -8]], "#aebec2", 6);
    trait(g, [[-10, -10], [bout - 12, -10]], "#ffffffb0", 1.4);
    ellipse(g, bout - 6, -8, 6, 11, "#26383a"); ellipse(g, bout - 5.4, -8, 4.8, 9.6, ["#7fc4e8", "#ff9a6b", "#5b6f8c"][palier]);
    for (const y of [-14, -8, -2]) ellipse(g, bout - 3, y, 1.7, 2.1, "#173c4e");
    if (palier === 2) trait(g, [[2, -8], [10, -8]], DORE, 6);
  },
  "air-chaud"(g, palier) {
    trait(g, [[-10, 8], [-14, 24]], "#26383a", 4); trait(g, [[12, 8], [16, 24]], "#26383a", 4); trait(g, [[-18, 25], [20, 25]], "#26383a", 4);
    forme(g, P.canon, degrade(g, -16, 8, [["#ffb04a", "#e8761c", "#96410c"], ["#ff8a6c", "#c93a26", "#7a1c10"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    ellipse(g, -20, -4, 6, 12, "#26383a"); ellipse(g, -20.5, -4, 4.4, 9.6, "#ff8a3c"); ellipse(g, -21, -4, 2.6, 6, "#ffe08a");
    for (const y of [-9, -4, 1]) trait(g, [[-29, y], [-36, y - 1.5]], "#ff9a5c", 2);
    trait(g, [[-4, -16], [-2, -23], [10, -23], [12, -16]], "#26383a", 3);
    trait(g, [[-10, -12], [12, -12]], palier === 2 ? DORE : "#ffffffa0", 1.8);
  },
  "lampe-chauffante"(g, palier) {
    trait(g, [[0, -18], [0, -27], [18, -29], [26, -20]], "#4a5a5e", 3.4);
    for (const [x, y] of [[-14, 25], [0, 28], [14, 25]]) trait(g, [[x * .7, 15], [x, y]], "#ff9a3c", 2.4);
    ellipse(g, 0, 9, 14, 6.5, "#ff7a2c"); ellipse(g, 0, 10, 9, 5, "#ffd86a");
    forme(g, P.cloche, degrade(g, -18, 8, [["#ffe0a0", "#e0a03a", "#94601a"], ["#ff9a80", "#c9402c", "#7a1c10"], ["#5b6f8c", "#2f3e52", "#151c27"]][palier]));
    trait(g, [[-14, 0], [-8, -12]], "#ffffffb0", 2);
    if (palier === 2) trait(g, [[-20, 5], [20, 5]], DORE, 1.6);
  },
  ventilateur(g, palier) {
    trait(g, [[0, 16], [0, 28]], "#3a4648", 4);
    ellipse(g, 0, 29, 12, 3.4, "#3a4648");
    g.lineWidth = 1.6; g.strokeStyle = BORD;
    g.beginPath(); g.arc(0, -2, 19, 0, Math.PI * 2);
    g.fillStyle = "#e9f3f1"; g.fill(); g.stroke();
    const couleur = ["#7fb3a2", "#e08a5d", "#5b6f8c"][palier];
    for (let k = 0; k < 4; k++) {
      g.save(); g.translate(0, -2); g.rotate(k * Math.PI / 2 + .3);
      forme(g, P.pale, couleur, BORD, .8);
      g.restore();
    }
    ellipse(g, 0, -2, 3.4, 3.4, palier === 2 ? DORE : "#3a4648");
    g.strokeStyle = "#26383a88"; g.lineWidth = .7;
    for (let r = 8; r < 19; r += 5) { g.beginPath(); g.arc(0, -2, r, 0, Math.PI * 2); g.stroke(); }
  }
};

// Les outils historiques sont dessinés par dessinerOutil(catégorie) ; les autres ici.
const HISTORIQUES = { aspirateur: "aspirer", shampoing: "produit", brosse: "frotter", pistolet: "rincer", sechoir: "secher" };

export function dessinerInstrument(g, id, palier, x, y, echelle = 1, angle = 0) {
  const i = instrument(id);
  const historique = HISTORIQUES[i?.dessin];
  if (!i || historique) { dessinerOutil(g, historique ?? i?.categorie ?? "aspirer", palier, x, y, echelle, angle); return; }
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(echelle, echelle);
  DESSINS[i.dessin]?.(g, Math.max(0, Math.min(2, palier | 0)));
  g.restore();
}

export function vignetteInstrument(id, palier, taille = 48) {
  const c = document.createElement("canvas");
  const d = 2;
  c.width = c.height = taille * d;
  const g = c.getContext("2d");
  g.scale(d, d);
  const dessin = instrument(id)?.dessin, longue = dessin === "buse"; // 0.25.0 : lance longue, réduite pour tenir dans la vignette
  dessinerInstrument(g, id, palier, taille * (longue ? .38 : .5), taille / 2 + 1, taille / (longue || dessin === "coton-tige" ? 78 : 66), -.2);
  return c;
}

export const DESSINS_INSTRUMENTS = Object.keys(DESSINS);
