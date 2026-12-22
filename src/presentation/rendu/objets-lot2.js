// Dessins dédiés des objets 26 à 40 (lot 2, 0.8.0), même style que rendu/objets.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot2.js.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grain, tissage, grainCuir, fibres, brosse, veinesBois, motif, eclairage, reflet, couture
} from "./peinture.js";

function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(chemin, "evenodd");
  dessin();
  g.restore();
}

// Finition commune (identique à rendu/objets.js) : grain, lumière d'atelier, volume, liseré clair, contour.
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

function hasardLocal(graine) {
  let n = graine >>> 0;
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
}

const laitonV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, [[0, "#6e4f14"], [.25, "#d9a93f"], [.45, "#fff0b0"], [.6, "#c9a043"], [1, "#5a3e0c"]]);
const laitonH = (g, y0, y1) => lineaire(g, 0, y0, 0, y1, [[0, "#fff0b0"], [.4, "#d9a93f"], [.7, "#8a6418"], [1, "#e7c46a"]]);

// ------------------------------------------------------------------ 26. Poêle en fonte
function poele(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 140, 120, 10, 160, 152, 120, ["#5a585c", "#3b3a3c", "#1e1d20"]);
    g.fillRect(0, 0, W, H);
    motif(g, grain(128, 21, 70), { alpha: .35, mode: "overlay" });
    // rebord : anneau clair puis fond creux
    ellipse(g, 160, 152, 90, 90, radial(g, 150, 140, 20, 160, 152, 92, ["#2c2b2f", "#353438", "#47454a"]));
    ellipse(g, 160, 152, 84, 84, radial(g, 140, 128, 6, 160, 152, 86, ["#4a484d", "#2e2d31", "#252428"]));
    // culottage : reflets concentriques du fond huilé
    for (let r = 20; r < 82; r += 9) courbe(g, `M${160 - r} 152 a${r} ${r} 0 0 1 ${r * 2} 0`, `rgba(255,255,255,${.03 + (r % 2) * .02})`, 1.2);
    courbe(g, "M76 152 a84 84 0 0 0 168 0", "rgba(0,0,0,.35)", 3);
    // manche en fonte avec nervure et trou de suspension
    remplir(g, "M262 140 L352 136 Q370 136 370 152 Q370 168 352 168 L262 164 Z", lineaire(g, 0, 134, 0, 170, ["#5c5a5f", "#2f2e32", "#1a191c"]));
    trait(g, [[270, 152], [338, 152]], "rgba(255,255,255,.12)", 3);
    trait(g, [[270, 154], [338, 154]], "rgba(0,0,0,.4)", 1.5);
    ellipse(g, 352, 152, 6.5, 6.5, "#121113");
    ellipse(g, 352, 152, 4, 4, "rgba(150,120,90,.5)");
    // bec verseur
    courbe(g, "M88 92 Q80 100 76 110", "rgba(255,255,255,.18)", 2);
    // poinçon du fondeur sous le manche
    g.save();
    g.font = "700 8px Georgia, serif"; g.fillStyle = "rgba(255,255,255,.14)"; g.textAlign = "center";
    g.fillText("FONTE N°24", 305, 148);
    g.restore();
  });
  finition(g, chemin, { volume: 14, liseré: .25, grainForce: .1 });
  dansForme(g, chemin, () => { reflet(g, 104, 96, 22, 8, .35, -.7); reflet(g, 300, 142, 30, 3, .3); });
}

// ------------------------------------------------------------------ 27. Ballon en cuir lacé
function ballon(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 110, 10, 200, 150, 130, ["#c68a52", "#8a5530", "#4e2c14"]);
    g.fillRect(0, 0, W, H);
    motif(g, grainCuir(), { alpha: .9 });
    // panneaux en bandes de trois (ballon de 1950)
    const coutures = [
      "M112 80 Q200 110 288 80", "M90 130 Q200 160 310 130", "M92 180 Q200 200 306 176", "M116 228 Q200 240 284 226",
      "M200 38 Q170 150 200 262", "M146 52 Q120 150 140 250", "M254 52 Q282 150 262 250"
    ];
    for (const d of coutures) {
      courbe(g, d, "rgba(30,14,4,.6)", 3);
      courbe(g, d, "rgba(255,220,170,.14)", 1);
      couture(g, d, "rgba(240,214,170,.5)", .8, [2, 3]);
    }
    // panneaux bombés alternés
    for (const [x, y] of [[172, 104], [228, 156], [172, 206], [116, 156], [284, 104], [284, 206]]) {
      ellipse(g, x, y, 22, 14, "rgba(255,220,170,.07)", .2);
    }
    // laçage
    remplir(g, "M188 72 H212 V132 H188 Z", "rgba(30,14,4,.55)");
    for (let y = 78; y < 130; y += 8) {
      trait(g, [[190, y], [210, y + 6]], "#efe2c2", 2.4);
      trait(g, [[210, y], [190, y + 6]], "#d8c8a2", 2.4);
    }
    // valve
    ellipse(g, 200, 140, 3, 3, "#2a1608");
  });
  finition(g, chemin, { volume: 26, liseré: .3 });
  dansForme(g, chemin, () => { reflet(g, 150, 90, 30, 16, .35, -.6); });
}

// ------------------------------------------------------------------ 28. Tirelire cochon (céramique émaillée)
function tirelire(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 120, 10, 190, 160, 170, ["#fbd2da", "#f0a7b4", "#c96f82"]);
    g.fillRect(0, 0, W, H);
    // oreilles intérieures
    remplir(g, "M146 60 L152 84 Q160 80 166 78 Z", "#d87a8e");
    remplir(g, "M262 58 L240 78 Q248 80 256 84 Z", "#d87a8e");
    // groin
    ellipse(g, 64, 154, 16, 24, radial(g, 60, 146, 2, 64, 154, 24, ["#f8bcc8", "#e08a9c"]));
    ellipse(g, 60, 146, 3.5, 5, "#9c4a5c");
    ellipse(g, 62, 164, 3.5, 5, "#9c4a5c");
    // œil et joue
    ellipse(g, 110, 128, 6, 7, "#2a1a1e");
    ellipse(g, 108, 125.5, 2, 2.2, "#fff");
    ellipse(g, 104, 158, 14, 8, "rgba(230,100,120,.35)");
    // fente à pièces et pièce coincée
    remplir(g, "M186 82 Q210 78 234 82 L233 88 Q210 84 187 88 Z", "#5a2232");
    remplir(g, "M204 70 h14 v14 h-14 Z", laitonH(g, 70, 84));
    // fleurs peintes à la main
    for (const [x, y, s] of [[200, 170, 1], [250, 136, .7], [166, 214, .6], [280, 200, .8]]) {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5;
        ellipse(g, x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, 6 * s, 4 * s, "rgba(255,250,240,.9)", a);
      }
      ellipse(g, x, y, 3.5 * s, 3.5 * s, "#e8b440");
      courbe(g, `M${x + 10 * s} ${y + 8 * s} q8 6 16 2`, "#5a9a5e", 1.4);
    }
    // pattes plus sombres et queue en tire-bouchon
    for (const x of [134, 256]) ellipse(g, x, 262, 13, 4, "rgba(120,40,60,.4)");
    courbe(g, "M326 150 q10 -6 6 -14 q-6 -6 -10 2", "rgba(160,60,80,.6)", 2);
    // craquelure fine de l'émail
    const r = hasardLocal(41);
    g.strokeStyle = "rgba(120,50,60,.18)"; g.lineWidth = .5;
    for (let i = 0; i < 20; i++) {
      let x = 90 + r() * 220, y = 100 + r() * 130;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (r() - .5) * 16; y += (r() - .5) * 12; g.lineTo(x, y); }
      g.stroke();
    }
  });
  finition(g, chemin, { volume: 20, liseré: .6, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 170, 108, 40, 12, .6, -.15); reflet(g, 290, 170, 6, 24, .3, .3); });
}

// ------------------------------------------------------------------ 29. Panier en osier tressé
function panier(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 0, 30, 0, 266, ["#e0b878", "#c69a5b", "#8c6430"]);
    g.fillRect(0, 0, W, H);
    // anse torsadée
    for (let t = 0; t <= 1; t += .025) {
      const u = 1 - t;
      const x = u * u * 109 + 2 * u * t * 113 + t * t * 200, y = u * u * 128 + 2 * u * t * 44 + t * t * 41;
      const x2 = u * u * 291 + 2 * u * t * 287 + t * t * 200;
      for (const xx of [x, x2]) {
        ellipse(g, xx, y, 7, 3.2, "rgba(255,230,180,.35)", xx < 200 ? -1.1 + t : 1.1 - t);
        ellipse(g, xx + 1, y + 2, 6, 2, "rgba(90,55,20,.35)", xx < 200 ? -1.1 + t : 1.1 - t);
      }
    }
    // tressage du corps : montants verticaux et brins ondulés
    for (let x = 76; x < 330; x += 14) trait(g, [[x, 140], [x + (x - 200) * -.08, 260]], "rgba(90,55,20,.55)", 3);
    for (let y = 146, rang = 0; y < 262; y += 9, rang++) {
      for (let x = 70 + (rang % 2) * 7; x < 334; x += 14) {
        g.fillStyle = lineaire(g, 0, y - 4, 0, y + 4, ["rgba(255,236,190,.75)", "rgba(200,150,90,.5)", "rgba(90,55,20,.55)"]);
        g.beginPath(); g.ellipse(x, y, 7.5, 4, 0, 0, Math.PI * 2); g.fill();
      }
    }
    // bordure roulée
    remplir(g, "M64 128 H336 V146 H64 Z", lineaire(g, 0, 128, 0, 146, ["#f2d39a", "#b98a4c", "#7a5428"]));
    for (let x = 66; x < 336; x += 8) trait(g, [[x, 130], [x + 7, 144]], "rgba(90,55,20,.45)", 1.6);
    // torchon à carreaux qui dépasse
    remplir(g, "M226 128 Q250 104 286 116 L292 128 Z", "#f4efe6");
    for (const x of [240, 256, 272]) trait(g, [[x, 112], [x + 4, 128]], "rgba(200,60,50,.7)", 3);
    trait(g, [[234, 122], [290, 122]], "rgba(200,60,50,.6)", 3);
    motif(g, fibres(5, 600, 31), { alpha: .25 });
  });
  finition(g, chemin, { volume: 12, liseré: .3, grainForce: .16 });
}

// ------------------------------------------------------------------ 30. Lanterne tempête
function lanterne(g, chemin) {
  dansForme(g, chemin, () => {
    const rouge = lineaire(g, 120, 0, 280, 0, [[0, "#5a140c"], [.25, "#b3402e"], [.42, "#f08a6e"], [.6, "#b3402e"], [1, "#4a0f08"]]);
    g.fillStyle = rouge;
    g.fillRect(0, 0, W, H);
    // globe de verre avec flamme
    remplir(g, "M150 100 Q124 140 126 178 Q128 206 146 214 H254 Q272 206 274 178 Q276 140 250 100 Z", radial(g, 200, 170, 6, 200, 160, 80, ["#fff6c8", "#ffd27a", "rgba(230,200,150,.65)", "rgba(170,160,140,.6)"]));
    ellipse(g, 200, 176, 6, 14, radial(g, 200, 182, 1, 200, 176, 14, ["#fffbe8", "#ffc040", "rgba(255,110,20,.4)"]));
    remplir(g, "M190 196 h20 v14 h-20 Z", "#3a2a18");
    // montants de la cage
    for (const x of [146, 200, 254]) trait(g, [[x === 200 ? 200 : x + (x < 200 ? 6 : -6), 100], [x, 214]], lineaire(g, x - 3, 0, x + 3, 0, ["#5a140c", "#e8705a", "#5a140c"]), 4);
    // chapeau à ailettes
    remplir(g, "M138 86 Q134 74 144 74 H256 Q266 74 262 86 L250 100 H150 Z", rouge);
    for (let x = 156; x < 248; x += 10) trait(g, [[x, 80], [x, 96]], "rgba(40,8,4,.5)", 1.4);
    trait(g, [[142, 100], [258, 100]], "rgba(40,8,4,.7)", 3);
    // anneau (anse)
    courbe(g, "M200 30 Q224 30 228 52 L232 72", "rgba(255,200,180,.35)", 2);
    // réservoir
    remplir(g, "M120 226 Q120 214 132 214 H268 Q280 214 280 226 V256 Q280 268 266 268 H134 Q120 268 120 256 Z", rouge);
    trait(g, [[122, 232], [278, 232]], "rgba(40,8,4,.45)", 2);
    trait(g, [[122, 252], [278, 252]], "rgba(255,180,160,.25)", 1.5);
    // molette de mèche en laiton
    ellipse(g, 254, 240, 8, 8, laitonV(g, 246, 262));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; trait(g, [[254 + Math.cos(a) * 5, 240 + Math.sin(a) * 5], [254 + Math.cos(a) * 8, 240 + Math.sin(a) * 8]], "#7a5612", 1); }
    g.save();
    g.font = "800 10px Georgia, serif"; g.fillStyle = "rgba(255,220,200,.55)"; g.textAlign = "center";
    g.fillText("STORM", 196, 246);
    g.restore();
  });
  finition(g, chemin, { volume: 12, liseré: .45, grainForce: .06 });
  dansForme(g, chemin, () => { reflet(g, 160, 150, 6, 36, .7, .1); reflet(g, 150, 236, 4, 14, .4); });
}

// ------------------------------------------------------------------ 31. Casque de moto rétro (bol)
function casque(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 180, 90, 10, 210, 150, 200, ["#fffaf0", "#e8e1cf", "#a49c88"]);
    g.fillRect(0, 0, W, H);
    // double bande de course
    for (const [d, c] of [["M150 62 Q230 34 296 76 Q342 108 346 170", "#c0392b"], ["M138 70 Q226 40 290 88 Q332 118 334 176", "#1d3e6e"]]) {
      courbe(g, d, c, 14);
    }
    courbe(g, "M150 62 Q230 34 296 76 Q342 108 346 170", "rgba(255,255,255,.25)", 2);
    // petite visière à pression, à l'avant
    remplir(g, "M300 150 Q336 150 348 170 Q340 186 316 184 Q306 170 300 150 Z", lineaire(g, 0, 150, 0, 186, ["#4a3a2a", "#1e160e"]));
    ellipse(g, 306, 160, 3, 3, laitonV(g, 303, 309));
    // sangle de lunettes en cuir autour du bol, lunettes posées à l'avant
    courbe(g, "M72 176 Q190 150 312 136", "#5a3a22", 16);
    couture(g, "M74 170 Q190 144 310 130", "rgba(240,210,170,.6)", .8, [2, 2]);
    couture(g, "M74 182 Q190 156 314 142", "rgba(240,210,170,.6)", .8, [2, 2]);
    for (const x of [246, 282]) {
      const y = 140 - (x - 246) * .12;
      ellipse(g, x, y, 17, 14, laitonV(g, x - 17, x + 17));
      ellipse(g, x, y, 13, 10.5, radial(g, x - 4, y - 4, 1, x, y, 13, ["#d8eef0", "#5a8aa0", "#1d3a4c"]));
      reflet(g, x - 5, y - 4, 5, 3, .85, -.4);
    }
    trait(g, [[262, 138], [266, 136]], "#8a6418", 3);
    // oreillette rembourrée
    ellipse(g, 168, 214, 30, 22, radial(g, 160, 206, 3, 168, 214, 30, ["#6a5a48", "#3a2e24"]));
    for (let k = 0; k < 3; k++) ellipse(g, 168, 214, 22 - k * 7, 15 - k * 5, `rgba(255,240,220,${.06 + k * .03})`);
    // jugulaire et pression
    remplir(g, "M120 246 Q170 236 230 240 L232 252 Q170 250 122 258 Z", "#5a3a22");
    couture(g, "M124 250 Q170 242 228 246", "rgba(240,210,170,.6)", .8, [2, 2]);
    ellipse(g, 122, 222, 7, 7, laitonV(g, 115, 129));
    // bord de mousse et liseré
    courbe(g, "M74 226 Q84 254 120 258 H270 Q296 248 300 214", "#3a3028", 7);
    // aérations
    for (const [x, y] of [[110, 120], [124, 104], [140, 92]]) { ellipse(g, x, y, 3, 2.2, "#4a4038"); ellipse(g, x - .5, y - .6, 1, .8, "#fff"); }
    // autocollant
    g.save();
    g.translate(236, 206); g.rotate(-.12);
    ellipse(g, 0, 0, 24, 15, "#1d3e6e");
    ellipse(g, 0, 0, 20, 11, "#f4ead0");
    g.fillStyle = "#c0392b"; g.font = "900 10px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("CORSE", 0, 1);
    g.restore();
  });
  finition(g, chemin, { volume: 22, liseré: .6, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 170, 90, 50, 14, .7, -.35); reflet(g, 110, 190, 6, 26, .3, .2); });
}

// ------------------------------------------------------------------ 32. Selle de cheval
function selle(g, chemin) {
  // étrivière et étrier hors surface nettoyable
  trait(g, [[232, 246], [232, 270]], "#4a2a14", 7);
  trait(g, [[232, 246], [232, 270]], "rgba(240,210,170,.35)", 1);
  courbe(g, "M216 290 L222 272 Q232 266 242 272 L248 290 Z", lineaire(g, 214, 0, 250, 0, ["#7a8288", "#f4f6f7", "#7a8288"]), 3.5);
  trait(g, [[214, 290], [250, 290]], "#5a6268", 5);
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 60, 0, 344, 0, ["#5a2e12", "#8b4f26", "#b8743e", "#8b4f26", "#4e260e"]);
    g.fillRect(0, 0, W, H);
    motif(g, grainCuir(), { alpha: 1 });
    // siège creusé plus clair
    remplir(g, "M104 104 Q150 134 220 130 Q266 124 296 92 Q300 118 290 132 Q250 154 200 154 Q140 152 108 128 Z", lineaire(g, 0, 100, 0, 156, ["#c4864e", "#9a5c2c", "#7a4420"]));
    couture(g, "M108 110 Q150 138 220 134 Q264 128 292 98", "rgba(250,220,170,.75)", 1.1);
    // pommeau et troussequin
    remplir(g, "M64 96 Q64 76 80 78 Q92 82 98 100 Q94 112 82 114 Q66 112 64 96 Z", "rgba(40,18,6,.35)");
    remplir(g, "M308 86 Q318 72 332 80 Q342 90 336 110 Q326 114 314 106 Z", "rgba(40,18,6,.35)");
    // quartier (rabat) avec couture et boucle
    remplir(g, "M156 172 Q230 162 300 168 L304 236 Q304 248 290 248 H180 Q162 248 160 236 Z", lineaire(g, 0, 160, 0, 250, ["#7a4420", "#5a2e12"]));
    motif(g, grainCuir(), { alpha: .5 });
    couture(g, "M164 178 Q230 168 296 174 L298 232 Q298 242 288 242 H182 Q168 242 166 232 Z", "rgba(250,220,170,.6)", 1, [3, 2.5]);
    // fleurs repoussées dans le cuir (style western)
    for (const [x, y] of [[210, 206], [262, 202]]) {
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ellipse(g, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 3, "rgba(40,18,6,.3)", a); }
      ellipse(g, x, y, 3, 3, "rgba(255,220,170,.25)");
    }
    // anneau en D et clous en laiton
    courbe(g, "M140 160 q-10 8 0 18", laitonV(g, 130, 146), 3);
    for (const [x, y] of [[82, 98], [322, 94], [172, 180], [290, 178]]) { ellipse(g, x, y, 3.2, 3.2, laitonV(g, x - 3, x + 3)); ellipse(g, x - 1, y - 1, 1, 1, "#fff8d0"); }
  });
  finition(g, chemin, { volume: 14, liseré: .35 });
  dansForme(g, chemin, () => { reflet(g, 200, 140, 46, 6, .35, -.05); reflet(g, 78, 90, 4, 10, .4); });
}

// ------------------------------------------------------------------ 33. Poupée ancienne (robe en tissu, tête en porcelaine)
function poupee(g, chemin) {
  dansForme(g, chemin, () => {
    // robe en velours bleu
    g.fillStyle = lineaire(g, 80, 100, 320, 270, ["#86a6d2", "#5b7fb0", "#2f4c78"]);
    g.fillRect(0, 0, W, H);
    motif(g, tissage(2, "rgba(255,255,255,.07)", "rgba(0,0,0,.12)"), { alpha: 1 });
    // plis de la jupe
    for (const x of [120, 160, 200, 240, 280]) courbe(g, `M200 160 Q${(200 + x) / 2} 210 ${x} 268`, "rgba(20,30,60,.25)", 5);
    // jupon de dentelle
    remplir(g, "M84 250 Q200 236 316 250 Q320 266 304 270 H96 Q80 266 84 250 Z", "#f6f0e2");
    for (let x = 92; x < 312; x += 10) ellipse(g, x, 256, 4, 3, "rgba(200,190,170,.6)");
    // tablier et col
    remplir(g, "M174 150 Q200 144 226 150 L240 236 Q200 246 160 236 Z", "rgba(250,246,236,.92)");
    couture(g, "M178 158 L166 230", "rgba(180,160,140,.6)", .8, [2, 2]);
    couture(g, "M222 158 L234 230", "rgba(180,160,140,.6)", .8, [2, 2]);
    remplir(g, "M170 100 Q200 116 230 100 L226 112 Q200 124 174 112 Z", "#f6f0e2");
    // bras en porcelaine
    for (const [x, y] of [[124, 168], [276, 168]]) ellipse(g, x, y, 8, 7, radial(g, x - 2, y - 2, 1, x, y, 8, ["#fff6ee", "#e8c8b4"]));
    // tête en porcelaine
    ellipse(g, 200, 62, 34, 36, radial(g, 192, 52, 4, 200, 62, 38, ["#fffaf4", "#f4dccc", "#d8b4a0"]));
    // boucles brunes et bonnet
    for (const [x, y] of [[170, 52], [172, 70], [228, 52], [228, 70], [178, 36], [222, 36]]) ellipse(g, x, y, 8, 9, radial(g, x - 2, y - 3, 1, x, y, 9, ["#9a6a3a", "#5a3416"]));
    remplir(g, "M164 50 Q166 22 200 22 Q234 22 236 50 Q220 36 200 36 Q180 36 164 50 Z", "#2f4c78");
    trait(g, [[166, 50], [234, 50]], "#f6f0e2", 3);
    // visage peint
    for (const x of [188, 212]) {
      ellipse(g, x, 62, 5, 6, "#3a5a8a");
      ellipse(g, x, 63, 2.6, 3, "#101820");
      ellipse(g, x - 1.5, 60, 1.4, 1.4, "#fff");
      courbe(g, `M${x - 6} 54 q6 -4 12 0`, "#5a3416", 1);
    }
    ellipse(g, 182, 76, 6, 3.5, "rgba(230,120,120,.4)");
    ellipse(g, 218, 76, 6, 3.5, "rgba(230,120,120,.4)");
    remplir(g, "M194 82 Q200 78 206 82 Q200 88 194 82 Z", "#c0505a");
    // ruban rouge
    remplir(g, "M190 116 L176 108 L178 124 Z M210 116 L224 108 L222 124 Z", "#c0392b");
    ellipse(g, 200, 116, 5, 5, "#a02a20");
  });
  finition(g, chemin, { volume: 16, liseré: .3 });
  dansForme(g, chemin, () => { reflet(g, 188, 46, 10, 6, .55, -.4); });
}

// ------------------------------------------------------------------ 34. Gramophone à pavillon
function gramophone(g, chemin) {
  // manivelle hors surface
  trait(g, [[64, 232], [44, 232], [44, 246]], "#c9a043", 3);
  ellipse(g, 44, 249, 4, 5, "#3a1e0e");
  dansForme(g, chemin, () => {
    // caisse en acajou
    g.drawImage(veinesBois("#6a3018"), 0, 0, W, H);
    // pavillon en laiton : dégradé conique
    remplir(g, "M150 196 L156 182 Q200 150 266 68 C284 44 340 36 362 66 C380 92 372 134 342 150 C326 158 310 158 300 152 Q250 186 214 196 Z",
      lineaire(g, 160, 190, 340, 60, [[0, "#7a5612"], [.35, "#d9a93f"], [.55, "#fff0b0"], [.7, "#c9a043"], [1, "#6e4f14"]]));
    // embouchure du pavillon : ellipse sombre et pétales
    g.save();
    g.translate(318, 98); g.rotate(-.55);
    ellipse(g, 0, 0, 52, 30, radial(g, 0, 0, 2, 0, 0, 52, ["#1c1206", "#4a3008", "#b8862a"]));
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; trait(g, [[0, 0], [Math.cos(a) * 52, Math.sin(a) * 30]], "rgba(255,230,160,.22)", 1.2); }
    g.restore();
    for (const d of ["M170 184 Q220 140 280 72", "M200 190 Q250 160 316 108"]) courbe(g, d, "rgba(90,60,10,.4)", 1.5);
    // caisse : moulures, plateau et disque
    remplir(g, "M64 196 H238 V210 H64 Z", lineaire(g, 0, 196, 0, 210, ["#a85a30", "#4a200c"]));
    remplir(g, "M78 218 H224 V252 H78 Z", "rgba(30,10,2,.35)");
    courbe(g, "M78 218 H224 V252 H78 Z", "rgba(255,210,160,.3)", 1.2);
    ellipse(g, 112, 198, 34, 5, "#141010");
    ellipse(g, 112, 197.5, 12, 2, "#c0392b");
    // bras de lecture
    trait(g, [[150, 194], [170, 186], [186, 186]], laitonV(g, 150, 186), 4);
    // plaque « La Voix de son Maître »
    remplir(g, "M128 228 h46 v16 h-46 Z", laitonH(g, 228, 244));
    g.save(); g.font = "700 7px Georgia, serif"; g.fillStyle = "#4a3008"; g.textAlign = "center"; g.fillText("1912", 151, 239); g.restore();
    for (const [x, y] of [[72, 258], [230, 258]]) ellipse(g, x, y, 3, 3, laitonV(g, x - 3, x + 3));
  });
  finition(g, chemin, { volume: 12, liseré: .45, grainForce: .06 });
  dansForme(g, chemin, () => { reflet(g, 290, 60, 6, 26, .7, .7); reflet(g, 220, 160, 4, 20, .5, .9); });
}

// ------------------------------------------------------------------ 35. Malle de voyage
function malle(g, chemin) {
  dansForme(g, chemin, () => {
    // toile enduite brune à damier
    g.fillStyle = lineaire(g, 56, 80, 344, 266, ["#8a5530", "#6d3f22", "#4a2612"]);
    g.fillRect(0, 0, W, H);
    for (let y = 80; y < 266; y += 12) for (let x = 56 + ((y / 12) % 2) * 12; x < 344; x += 24) {
      g.fillStyle = "rgba(255,220,170,.06)"; g.fillRect(x, y, 12, 12);
    }
    motif(g, tissage(2, "rgba(255,240,210,.05)", "rgba(0,0,0,.1)"), { alpha: 1 });
    // lattes de hêtre
    for (const y of [104, 172, 240]) {
      remplir(g, `M56 ${y - 7} H344 V${y + 7} H56 Z`, lineaire(g, 0, y - 7, 0, y + 7, ["#e8c08a", "#c08a4e", "#8a5a2a"]));
      for (let x = 80; x < 340; x += 36) { ellipse(g, x, y, 2.2, 2.2, "#5a3e0c"); ellipse(g, x - .6, y - .6, .8, .8, "#fff6d0"); }
    }
    for (const x of [120, 280]) {
      remplir(g, `M${x - 7} 80 H${x + 7} V266 H${x - 7} Z`, lineaire(g, x - 7, 0, x + 7, 0, ["#e8c08a", "#c08a4e", "#8a5a2a"]));
    }
    // coins en laiton
    for (const [x, y, sx, sy] of [[56, 80, 1, 1], [344, 80, -1, 1], [56, 266, 1, -1], [344, 266, -1, -1]]) {
      remplir(g, `M${x} ${y} h${26 * sx} q${-4 * sx} ${10 * sy} ${-16 * sx} ${16 * sy} q${-6 * sx} ${6 * sy} ${-10 * sx} ${10 * sy} Z`, laitonH(g, Math.min(y, y + 26 * sy), Math.max(y, y + 26 * sy)));
    }
    // poignée en cuir et serrure
    remplir(g, "M170 66 Q170 58 178 58 H222 Q230 58 230 66 V80 H170 Z", lineaire(g, 0, 58, 0, 80, ["#5a321a", "#2e180a"]));
    remplir(g, "M186 120 H214 V150 Q200 158 186 150 Z", laitonH(g, 120, 156));
    ellipse(g, 200, 134, 3.6, 3.6, "#2a1a04");
    // étiquettes de voyage
    for (const [x, y, rot, fond, texte, encre] of [
      [96, 210, -.2, "#f3e3b5", "NEW YORK", "#24456b"], [300, 136, .15, "#c0392b", "LE HAVRE", "#f3e3b5"], [246, 216, -.08, "#2f6f4e", "CUNARD", "#f3e3b5"]
    ]) {
      g.save(); g.translate(x, y); g.rotate(rot);
      remplir(g, "M-30 -15 H30 V15 H-30 Z", fond);
      courbe(g, "M-27 -12 H27 V12 H-27 Z", encre, 1);
      g.fillStyle = encre; g.font = "800 9px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(texte, 0, 1);
      g.restore();
    }
  });
  finition(g, chemin, { volume: 12, liseré: .3 });
  dansForme(g, chemin, () => { reflet(g, 140, 98, 50, 4, .3); });
}

// ------------------------------------------------------------------ 36. Vitrail (verre au plomb)
function vitrail(g, chemin) {
  const couleurs = ["#2f5fa8", "#c0392b", "#e8b440", "#3f8a5a", "#7a3f9a", "#4aa0c8"];
  dansForme(g, chemin, () => {
    g.fillStyle = "#1c2430";
    g.fillRect(0, 0, W, H);
    // pièces de verre en losanges, couleurs tirées
    const r = hasardLocal(77);
    for (let y = 20; y < 280; y += 26) for (let x = 80 + ((y - 20) / 26 % 2) * 20; x < 320; x += 40) {
      const c = couleurs[Math.floor(r() * couleurs.length)];
      remplir(g, `M${x} ${y - 13} L${x + 20} ${y} L${x} ${y + 13} L${x - 20} ${y} Z`, radial(g, x - 5, y - 4, 1, x, y, 22, ["rgba(255,255,255,.55)", c, c]));
    }
    // rosace centrale
    g.save(); g.translate(200, 130);
    ellipse(g, 0, 0, 54, 54, "#1c2430");
    for (let k = 0; k < 8; k++) {
      g.rotate(Math.PI / 4);
      remplir(g, "M0 -6 Q16 -30 0 -50 Q-16 -30 0 -6 Z", radial(g, 0, -28, 2, 0, -28, 24, ["#fff3c0", k % 2 ? "#c0392b" : "#2f5fa8"]));
      courbe(g, "M0 -6 Q16 -30 0 -50 Q-16 -30 0 -6 Z", "#1c2430", 2.5);
    }
    ellipse(g, 0, 0, 10, 10, radial(g, -2, -2, 1, 0, 0, 10, ["#fff6c0", "#e8b440"]));
    courbe(g, "M54 0 a54 54 0 1 1 -108 0 a54 54 0 1 1 108 0", "#1c2430", 4);
    g.restore();
    // résille de plomb
    g.strokeStyle = "rgba(28,36,48,.95)"; g.lineWidth = 2.6;
    for (let y = 20; y < 280; y += 26) for (let x = 80 + ((y - 20) / 26 % 2) * 20; x < 320; x += 40) {
      if (Math.hypot(x - 200, y - 130) < 58) continue;
      g.stroke(new Path2D(`M${x} ${y - 13} L${x + 20} ${y} L${x} ${y + 13} L${x - 20} ${y} Z`));
    }
    // cadre et barlotières
    courbe(g, "M90 272 V140 Q96 70 200 24 Q304 70 310 140 V272 Z", "#3a3f48", 10);
    for (const y of [196, 240]) trait(g, [[90, y], [310, y]], "#3a3f48", 4);
  });
  ombreInterne(g, chemin, "rgba(0,0,0,.6)", 10, 0, 0);
  dansForme(g, chemin, () => { reflet(g, 140, 120, 14, 70, .3, .15); reflet(g, 260, 210, 8, 34, .2, -.1); });
  g.save(); g.lineWidth = 1.6; g.strokeStyle = "rgba(20,24,30,.8)"; g.stroke(chemin); g.restore();
}

// ------------------------------------------------------------------ 37. Trophée en argent
function trophee(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 66, 0, 334, 0, [[0, "#5a5e64"], [.18, "#c8ccd0"], [.3, "#ffffff"], [.42, "#a8adb3"], [.58, "#e6e9ec"], [.75, "#8c9197"], [.88, "#d8dbde"], [1, "#4a4e54"]]);
    g.fillRect(0, 0, W, H);
    motif(g, brosse(), { alpha: .5 });
    // lèvre de la coupe
    remplir(g, "M126 40 H274 V54 H126 Z", lineaire(g, 0, 40, 0, 54, ["#ffffff", "#9aa0a6", "#d8dbde"]));
    courbe(g, "M130 66 Q200 74 270 66", "rgba(40,44,50,.45)", 2);
    // ciselures : guirlande de lauriers
    for (let k = 0; k < 9; k++) {
      const x = 140 + k * 15, y = 96 + Math.sin(k / 8 * Math.PI) * 10;
      ellipse(g, x, y, 6, 2.6, "rgba(60,64,70,.45)", .6);
      ellipse(g, x + 4, y + 6, 6, 2.6, "rgba(60,64,70,.45)", -.6);
    }
    // cartouche gravé
    remplir(g, "M160 116 H240 Q248 130 240 144 H160 Q152 130 160 116 Z", "rgba(255,255,255,.35)");
    courbe(g, "M160 116 H240 Q248 130 240 144 H160 Q152 130 160 116 Z", "rgba(60,64,70,.6)", 1.2);
    g.save(); g.font = "700 10px Georgia, serif"; g.fillStyle = "rgba(40,44,50,.8)"; g.textAlign = "center";
    g.fillText("CHAMPION", 200, 128); g.font = "600 8px Georgia, serif"; g.fillText("— 1972 —", 200, 139); g.restore();
    // nœud du pied et socle en bois noir
    ellipse(g, 200, 192, 22, 7, lineaire(g, 178, 0, 222, 0, ["#6a6e74", "#ffffff", "#7a7e84"]));
    remplir(g, "M112 236 Q112 226 122 226 H278 Q288 226 288 236 V258 Q288 268 278 268 H122 Q112 268 112 258 Z", lineaire(g, 0, 226, 0, 268, ["#3a2416", "#1c0f08"]));
    remplir(g, "M160 236 H240 V256 H160 Z", laitonH(g, 236, 256));
    g.save(); g.font = "700 8px Georgia, serif"; g.fillStyle = "#4a3008"; g.textAlign = "center"; g.fillText("RÉGIONAL", 200, 249); g.restore();
  });
  finition(g, chemin, { volume: 12, liseré: .6, grainForce: .04 });
  dansForme(g, chemin, () => { reflet(g, 152, 110, 8, 40, .8, .1); reflet(g, 92, 100, 3, 14, .6, .4); reflet(g, 306, 100, 3, 14, .5, -.4); });
}

// ------------------------------------------------------------------ 38. Tapis persan noué main
function persan(g, chemin) {
  // franges hors surface nettoyable
  for (let y = 52; y <= 250; y += 4) {
    trait(g, [[33, y], [24, y + 1], [17, y + 3]], "#efe2c4", 2);
    trait(g, [[367, y], [376, y + 1], [383, y + 3]], "#efe2c4", 2);
  }
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 200, 150, 10, 200, 150, 220, ["#b23a32", "#8e2a2a", "#5e1818"]);
    g.fillRect(0, 0, W, H);
    // bordures successives
    const cadres = [[38, 50, 324, 200, "#1f2f5a", 18], [56, 68, 288, 164, "#e8c88a", 3], [62, 74, 276, 152, "#2c5a5a", 6]];
    for (const [x, y, w, h, c, e] of cadres) { g.lineWidth = e; g.strokeStyle = c; g.strokeRect(x, y, w, h); }
    // frise de la bordure : petites fleurs
    for (let x = 48; x < 356; x += 14) for (const y of [50, 250]) {
      ellipse(g, x, y, 3.2, 3.2, "#e8c88a"); ellipse(g, x, y, 1.4, 1.4, "#b23a32");
    }
    for (let y = 62; y < 244; y += 14) for (const x of [38, 362]) {
      ellipse(g, x, y, 3.2, 3.2, "#e8c88a"); ellipse(g, x, y, 1.4, 1.4, "#b23a32");
    }
    // médaillon central polylobé
    g.save(); g.translate(200, 150);
    for (const [s, c] of [[1, "#1f2f5a"], [.82, "#e8c88a"], [.66, "#b23a32"], [.46, "#2c5a5a"], [.26, "#e8c88a"]]) {
      g.beginPath();
      for (let k = 0; k <= 64; k++) {
        const a = k / 64 * Math.PI * 2, r = (1 + .12 * Math.cos(a * 8)) * s;
        const x = Math.cos(a) * 100 * r, y = Math.sin(a) * 58 * r;
        k ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.fillStyle = c; g.fill();
    }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ellipse(g, Math.cos(a) * 40, Math.sin(a) * 23, 6, 3, "#fff2d0", a); }
    g.restore();
    // écoinçons
    for (const [x, y, sx, sy] of [[68, 80, 1, 1], [332, 80, -1, 1], [68, 220, 1, -1], [332, 220, -1, -1]]) {
      remplir(g, `M${x} ${y} h${70 * sx} q${-20 * sx} ${30 * sy} ${-70 * sx} ${40 * sy} Z`, "#1f2f5a");
      remplir(g, `M${x + 6 * sx} ${y + 6 * sy} h${46 * sx} q${-14 * sx} ${20 * sy} ${-46 * sx} ${24 * sy} Z`, "#e8c88a");
    }
    // rinceaux de feuillage
    for (let k = 0; k < 14; k++) {
      const x = 92 + (k % 7) * 36, y = k < 7 ? 106 : 196;
      courbe(g, `M${x - 10} ${y} q10 -10 20 0`, "rgba(232,200,138,.7)", 1.4);
      ellipse(g, x, y - 4, 3, 2, "#2c5a5a");
    }
    motif(g, fibres(3, 1800, 38), { alpha: .7 });
    motif(g, tissage(2, "rgba(255,255,255,.05)", "rgba(0,0,0,.12)"), { alpha: 1 });
  });
  finition(g, chemin, { volume: 8, liseré: .2, grainForce: .16 });
}

// ------------------------------------------------------------------ 39. Jukebox
function jukebox(g, chemin) {
  dansForme(g, chemin, () => {
    // caisse en bois et arche lumineuse
    g.drawImage(veinesBois("#7a3a1a"), 0, 0, W, H);
    const arc = "M98 268 V132 Q98 50 200 46 Q302 50 302 132 V268";
    courbe(g, arc, lineaire(g, 0, 40, 0, 270, ["#ffe08a", "#d9562e", "#a02a6a", "#3a6ad0"]), 16);
    courbe(g, arc, "rgba(255,255,255,.5)", 3);
    // vitrine du mécanisme (disques)
    remplir(g, "M124 136 Q124 76 200 70 Q276 76 276 136 V168 H124 Z", radial(g, 200, 120, 6, 200, 120, 90, ["#3a2a1a", "#120a04"]));
    for (let k = 0; k < 5; k++) ellipse(g, 200, 150 - k * 6, 60, 6, k % 2 ? "#181010" : "#241818");
    ellipse(g, 200, 126, 12, 3, "#e8b440");
    trait(g, [[246, 92], [214, 124]], laitonV(g, 214, 246), 3);
    // sélecteur de titres
    remplir(g, "M124 176 H276 V214 H124 Z", lineaire(g, 0, 176, 0, 214, ["#f4f6f7", "#9aa6ab", "#d8dee1"]));
    for (let k = 0; k < 6; k++) {
      remplir(g, `M${130 + k * 24} 182 h20 v12 h-20 Z`, "#fff8e8");
      trait(g, [[133 + k * 24, 186], [146 + k * 24, 186]], "#c0392b", 1);
      trait(g, [[133 + k * 24, 190], [143 + k * 24, 190]], "#24456b", 1);
      ellipse(g, 140 + k * 24, 205, 4, 4, k === 2 ? "#e74c3c" : "#c9d2d6");
    }
    // grille du haut-parleur chromée
    remplir(g, "M124 222 H276 V262 H124 Z", "#2a1a10");
    for (let x = 130; x < 274; x += 8) trait(g, [[x, 224], [x, 260]], lineaire(g, x - 2, 0, x + 2, 0, ["#7a8288", "#ffffff", "#7a8288"]), 2.4);
    // tubes lumineux latéraux
    for (const x of [88, 312]) {
      remplir(g, `M${x - 7} 132 H${x + 7} V268 H${x - 7} Z`, lineaire(g, 0, 132, 0, 268, ["#ffd06a", "#ff7a3a", "#e83a7a", "#6a8af0"]));
      for (let y = 140; y < 268; y += 10) ellipse(g, x, y, 5, 3, "rgba(255,255,255,.35)");
    }
    g.save(); g.font = "italic 900 16px Georgia, serif"; g.fillStyle = "#ffe08a"; g.textAlign = "center";
    g.shadowColor = "rgba(255,120,40,.8)"; g.shadowBlur = 6; g.fillText("Rock-Ola", 200, 64); g.restore();
  });
  finition(g, chemin, { volume: 14, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 160, 96, 30, 10, .4, -.4); reflet(g, 130, 240, 4, 18, .4); });
}

// ------------------------------------------------------------------ 40. Pendule Napoléon III (chapeau de gendarme)
function horloge(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#4a2414"), 0, 0, W, H);
    g.fillStyle = "rgba(20,6,2,.35)"; g.fillRect(0, 0, W, H);
    // marqueterie : filets clairs et rinceaux
    courbe(g, "M104 240 L110 172 Q114 158 138 150 Q156 88 200 80 Q244 88 262 150 Q286 158 290 172 L296 240 Z", "rgba(232,200,138,.7)", 1.6);
    for (const [x, s] of [[136, 1], [264, -1]]) {
      courbe(g, `M${x} 220 q${12 * s} -20 0 -36 q${-10 * s} -12 ${4 * s} -22`, "rgba(232,200,138,.65)", 1.4);
      for (const y of [210, 190, 172]) ellipse(g, x + 6 * s, y, 4, 2, "rgba(232,200,138,.6)", .5 * s);
    }
    // cadran émaillé et lunette en laiton
    ellipse(g, 200, 150, 46, 46, laitonV(g, 154, 246));
    ellipse(g, 200, 150, 40, 40, radial(g, 192, 140, 4, 200, 150, 42, ["#ffffff", "#f6f0e2", "#ddd2bc"]));
    g.save(); g.font = "600 8px Georgia, serif"; g.fillStyle = "#2a1a0a"; g.textAlign = "center"; g.textBaseline = "middle";
    const chiffres = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    chiffres.forEach((c, k) => { const a = k * Math.PI / 6 - Math.PI / 2; g.fillText(c, 200 + Math.cos(a) * 31, 150 + Math.sin(a) * 31); });
    g.restore();
    trait(g, [[200, 150], [200, 128]], "#1a1a2a", 2);
    trait(g, [[200, 150], [216, 158]], "#1a1a2a", 2.4);
    ellipse(g, 200, 150, 2.6, 2.6, "#c9a043");
    // bronzes dorés : pieds, chutes et ornement du sommet
    remplir(g, "M50 262 Q50 250 62 250 H338 Q350 250 350 262 V268 Q350 274 342 274 H58 Q50 274 50 268 Z", laitonH(g, 250, 274));
    for (const x of [96, 304]) ellipse(g, x, 244, 12, 6, laitonV(g, x - 12, x + 12));
    remplir(g, "M186 76 Q200 60 214 76 Q200 84 186 76 Z", laitonH(g, 62, 84));
    for (const [x, s] of [[118, 1], [282, -1]]) remplir(g, `M${x} 150 q${10 * s} 6 ${6 * s} 24 q${-4 * s} 10 ${-12 * s} 6 Z`, laitonH(g, 150, 182));
    // plaque de l'horloger
    remplir(g, "M176 212 h48 v14 h-48 Z", laitonH(g, 212, 226));
    g.save(); g.font = "700 7px Georgia, serif"; g.fillStyle = "#4a3008"; g.textAlign = "center"; g.fillText("BRÉGUET · PARIS", 200, 222); g.restore();
    // vernis au tampon
    g.fillStyle = lineaire(g, 60, 64, 340, 274, ["rgba(255,230,200,.16)", "rgba(255,255,255,0)", "rgba(255,230,200,.06)"]);
    g.fillRect(0, 0, W, H);
  });
  finition(g, chemin, { volume: 12, liseré: .35 });
  dansForme(g, chemin, () => { reflet(g, 186, 134, 10, 6, .6, -.5); reflet(g, 140, 120, 6, 24, .25, .5); });
}

export const DESSINS_LOT2 = { poele, ballon, tirelire, panier, lanterne, casque, selle, poupee, gramophone, malle, vitrail, trophee, persan, jukebox, horloge };
