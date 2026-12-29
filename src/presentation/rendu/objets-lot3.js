// Dessins dédiés des objets 41 à 50 (lot 3, 0.22.0), même style que rendu/objets-lot2.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot3.js. Aucune marque ni logo réel.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grain, tissage, grainCuir, veinesBois, motif, eclairage, reflet, couture
} from "./peinture.js";

function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(chemin, "evenodd");
  dessin();
  g.restore();
}

// Finition commune (identique à rendu/objets-lot2.js) : grain, lumière d'atelier, volume, liseré clair, contour.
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
const laitonH = (g, y0, y1) => lineaire(g, 0, y0, 0, y1, [[0, "#fff0b0"], [.4, "#d9a93f"], [.7, "#8a6418"], [1, "#e7c46a"]]);
const chromeV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, ["#6d777d", "#f6f8f9", "#aab3b8", "#eef1f2", "#5c666c"]);
const chromeH = (g, y0, y1) => lineaire(g, 0, y0, 0, y1, ["#ffffff", "#c3cbd0", "#76828a", "#d5dbde"]);
const texte = (g, mot, x, y, police, couleur) => {
  g.save();
  g.font = police; g.fillStyle = couleur; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(mot, x, y);
  g.restore();
};

// ------------------------------------------------------------------ 41. Skateboard (dessous de la planche)
function skate(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#d79a5c"), 0, 0, W, H);
    // illustration : coucher de soleil sur la mer
    remplir(g, "M52 104 H348 Q378 110 378 150 Q378 190 348 196 H52 Q22 190 22 150 Q22 110 52 104 Z", lineaire(g, 0, 104, 0, 196, ["#ff9a5a", "#f2604a", "#7a2f6a"]));
    for (let r = 44; r > 0; r -= 11) ellipse(g, 200, 158, r, r, r % 22 ? "#ffd86b" : "#ffb347");
    for (const [y, c] of [[160, "#2a7f9a"], [172, "#1f6480"], [184, "#174b66"]]) {
      let d = `M10 ${y}`;
      for (let x = 10; x < 400; x += 26) d += ` q6.500 -9 13 0 t13 0`;
      remplir(g, `${d} V210 H10 Z`, c);
      courbe(g, d, "rgba(255,255,255,.55)", 1.6);
    }
    // liseré de la planche (plis de bois visibles sur la tranche)
    courbe(g, "M70 108 H330 Q374 108 374 150 Q374 192 330 192 H70 Q26 192 26 150 Q26 108 70 108 Z", "rgba(255,236,200,.8)", 2.4);
    // essieux et roues
    for (const x of [109, 291]) {
      remplir(g, `M${x - 26} 126 h52 v48 h-52 Z`, "rgba(30,20,20,.35)");
      remplir(g, `M${x - 24} 124 h48 v48 h-48 Z`, chromeV(g, x - 24, x + 24));
      for (const [dx, dy] of [[-17, 131], [17, 131], [-17, 165], [17, 165]]) { ellipse(g, x + dx, dy, 3.4, 3.4, "#4a5257"); trait(g, [[x + dx - 2, dy], [x + dx + 2, dy]], "#cdd4d8", 1); }
      remplir(g, `M${x - 7} 100 h14 v100 h-14 Z`, chromeV(g, x - 7, x + 7));
      ellipse(g, x, 148, 11, 11, radial(g, x - 3, 145, 1, x, 148, 12, ["#ff8a70", "#c93a26", "#7a1c10"]));
      ellipse(g, x, 148, 4, 4, "#3a4247");
      for (const y of [84, 196]) {
        remplir(g, `M${x - 17} ${y} h34 v20 h-34 Z`, lineaire(g, 0, y, 0, y + 20, ["#fff6e0", "#f0dcb0", "#b79c68"]));
        trait(g, [[x - 11, y + 2], [x - 11, y + 18]], "rgba(120,90,40,.4)", 1.2);
        trait(g, [[x + 11, y + 2], [x + 11, y + 18]], "rgba(120,90,40,.4)", 1.2);
      }
    }
  });
  finition(g, chemin, { volume: 10 });
  dansForme(g, chemin, () => reflet(g, 170, 118, 70, 5, .5));
}

// ------------------------------------------------------------------ 42. Cafetière italienne
function cafetiere(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = chromeV(g, 124, 276);
    g.fillRect(0, 0, W, H);
    // facettes de la cuve (haut) et de la chaudière (bas)
    const facettes = [[124, 138, 128, 146], [150, 158, 158, 164], [184, 187, 186, 187], [216, 213, 214, 213], [250, 242, 242, 236], [276, 262, 272, 254]];
    const tons = ["rgba(40,52,60,.42)", "rgba(255,255,255,.32)", "rgba(40,52,60,.12)", "rgba(255,255,255,.18)", "rgba(40,52,60,.36)"];
    for (let k = 0; k < 5; k++) {
      const [a, b, c, d] = facettes[k], [a2, b2, c2, d2] = facettes[k + 1];
      remplir(g, `M${a} 98 L${a2} 98 L${b2} 172 L${b} 172 Z`, tons[k]);
      remplir(g, `M${d} 190 L${d2} 190 L${c2} 272 L${c} 272 Z`, tons[k]);
      trait(g, [[a2, 98], [b2, 172]], "rgba(255,255,255,.5)", 1.1);
      trait(g, [[d2, 190], [c2, 272]], "rgba(255,255,255,.5)", 1.1);
    }
    // bague de serrage
    remplir(g, "M136 170 H264 L256 190 H144 Z", chromeH(g, 170, 190));
    trait(g, [[140, 180], [260, 180]], "rgba(40,52,60,.5)", 1.4);
    // couvercle et bec
    remplir(g, "M100 84 L110 72 H138 L186 52 H214 L262 72 H276 V98 H124 Z", lineaire(g, 0, 50, 0, 98, ["#ffffff", "#c9d1d5", "#8b969c"]));
    trait(g, [[122, 97], [278, 97]], "rgba(30,40,46,.6)", 2);
    trait(g, [[138, 74], [262, 74]], "rgba(30,40,46,.35)", 1.6);
    // bouton et anse en bakélite
    remplir(g, "M184 54 Q180 32 200 30 Q220 32 216 54 Z", radial(g, 194, 38, 1, 200, 44, 20, ["#6a5a52", "#2a201c", "#120c0a"]));
    remplir(g, "M264 72 H314 Q332 74 330 92 L308 180 H286 L302 98 H276 Z", lineaire(g, 276, 80, 332, 100, ["#4a3c36", "#231a17", "#0f0a09"]));
    courbe(g, "M286 80 H312 Q323 82 321 94 L302 172", "rgba(255,235,215,.35)", 2);
    // soupape
    ellipse(g, 200, 226, 8, 8, laitonV(g, 192, 208));
    ellipse(g, 200, 226, 3, 3, "#4a3208");
  });
  finition(g, chemin, { volume: 11, liseré: .55, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 164, 132, 5, 30, .8, .1); reflet(g, 162, 236, 5, 28, .7, .16); reflet(g, 194, 38, 5, 3, .7); });
}

// ------------------------------------------------------------------ 43. Casquette
function casquette(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 96, 10, 200, 150, 170, ["#5aa3c4", "#2f6f8f", "#1b4660"]);
    g.fillRect(0, 0, W, H);
    // panneau avant clair
    remplir(g, "M204 60 C268 62 302 112 308 176 L250 190 C250 130 236 84 204 60 Z", lineaire(g, 210, 70, 300, 180, ["#fff8ea", "#e9ddc4"]));
    motif(g, tissage(2, "rgba(255,255,255,.12)", "rgba(0,0,0,.13)"), { alpha: 1 });
    // coutures des panneaux et œillets d'aération
    for (const d of ["M204 60 C236 84 250 130 250 190", "M204 60 C176 92 166 140 168 200", "M204 60 C140 76 112 130 108 200"]) {
      courbe(g, d, "rgba(10,30,44,.45)", 2.2);
      couture(g, d, "rgba(255,255,255,.55)", 1, [3, 3]);
    }
    for (const [x, y] of [[146, 106], [204, 104]]) { ellipse(g, x, y, 4.5, 4.5, "#17394d"); ellipse(g, x, y, 2.2, 2.2, "#0b1c26"); }
    // écusson brodé : une étoile
    const etoile = (x, y, r) => { let d = ""; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * .45 : r; d += `${k ? "L" : "M"}${x + Math.cos(a) * q} ${y + Math.sin(a) * q} `; } return `${d}Z`; };
    remplir(g, etoile(278, 134, 21), "#8e2a1c");
    remplir(g, etoile(277, 132, 18), "#e2543d");
    // bandeau
    remplir(g, "M90 192 Q170 202 250 188 L308 174 L310 188 L252 214 H92 Z", "rgba(10,30,44,.28)");
    couture(g, "M94 196 Q170 206 250 193 L306 180", "rgba(255,255,255,.5)", 1, [3, 3]);
    // visière : dessus corail, dessous dans l'ombre
    remplir(g, "M248 192 L308 174 C344 180 378 198 384 216 Q384 230 366 228 C330 218 290 214 250 216 Z", lineaire(g, 0, 176, 0, 226, ["#f4775f", "#d9482f", "#8e2a1c"]));
    for (const k of [0, 1, 2]) couture(g, `M${262 + k * 4} ${199 + k * 4} L${308 + k * 2} ${184 + k * 6} C${340 - k * 2} ${188 + k * 6} ${362 - k * 5} ${200 + k * 4} ${374 - k * 5} ${212 + k * 2}`, "rgba(255,232,220,.55)", 1, [3, 3]);
    // bouton du sommet
    ellipse(g, 204, 63, 9, 5, "#e2543d");
  });
  finition(g, chemin, { volume: 16, liseré: .3 });
}

// ------------------------------------------------------------------ 44. Radio rétro
function radio(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 0, 48, 0, 260, ["#f6cf6c", "#e0a83a", "#a87418"]);
    g.fillRect(0, 0, W, H);
    // poignée gainée
    remplir(g, "M100 94 V66 Q100 48 118 48 H282 Q300 48 300 66 V94 H280 V68 H120 V94 Z", lineaire(g, 0, 48, 0, 94, ["#8a5330", "#5e341a"]));
    couture(g, "M110 92 V66 Q110 58 118 58 H282 Q290 58 290 66 V92", "rgba(255,226,180,.7)", 1, [3, 3]);
    // façade crème
    remplir(g, "M62 116 Q62 106 72 106 H328 Q338 106 338 116 V238 Q338 248 328 248 H72 Q62 248 62 238 Z", lineaire(g, 0, 106, 0, 248, ["#fffaf0", "#efe2c6"]));
    // haut-parleur : tissu tendu et baguettes
    remplir(g, "M74 118 H206 V236 H74 Z", "#7a4a26");
    motif(g, tissage(3, "rgba(255,230,190,.2)", "rgba(0,0,0,.2)"), { alpha: 0 });
    for (let y = 126; y < 234; y += 9) { trait(g, [[80, y], [200, y]], "#4a2a12", 4); trait(g, [[80, y - 1], [200, y - 1]], "#d2a05c", 2); }
    courbe(g, "M74 118 H206 V236 H74 Z", laitonV(g, 74, 206), 3);
    // cadran lumineux
    remplir(g, "M218 118 H328 V166 H218 Z", radial(g, 273, 142, 4, 273, 142, 64, ["#fff3c0", "#f3c65e", "#b8791c"]));
    courbe(g, "M218 118 H328 V166 H218 Z", laitonV(g, 218, 328), 3);
    for (let k = 0; k < 11; k++) trait(g, [[226 + k * 9.400, 126], [226 + k * 9.400, k % 5 ? 132 : 138]], "#5a3208", 1.3);
    ["88", "92", "96", "100", "104"].forEach((n, k) => texte(g, n, 230 + k * 21, 146, "700 9px Georgia, serif", "#5a3208"));
    trait(g, [[282, 121], [282, 163]], "#c9301c", 2.4);
    // boutons
    for (const x of [243, 303]) {
      ellipse(g, x, 206, 24, 24, "rgba(80,50,20,.35)");
      ellipse(g, x, 204, 22, 22, laitonV(g, x - 22, x + 22));
      ellipse(g, x, 204, 16, 16, radial(g, x - 5, 198, 2, x, 204, 17, ["#7a5038", "#3c2214", "#1e0f08"]));
      trait(g, [[x, 204], [x + 7, 193]], "#ffe9b0", 2.6);
    }
  });
  finition(g, chemin, { volume: 13 });
  dansForme(g, chemin, () => { reflet(g, 250, 128, 26, 5, .7); reflet(g, 200, 100, 120, 4, .5); });
}

// ------------------------------------------------------------------ 45. Accordéon
function accordeon(g, chemin) {
  const nacre = (x0, x1) => lineaire(g, x0, 70, x1, 250, ["#e0566a", "#a32430", "#c93a4c", "#6e1220"]);
  dansForme(g, chemin, () => {
    // soufflet : plis réguliers
    for (let k = 0; k < 14; k++) {
      const x = 116 + k * 12;
      g.fillStyle = lineaire(g, x, 0, x + 12, 0, ["#2a1216", "#7a2a34", "#e8c9a0", "#7a2a34", "#2a1216"]);
      g.fillRect(x, 80, 12.500, 162);
    }
    for (const y of [86, 233]) trait(g, [[118, y], [282, y]], laitonH(g, y - 3, y + 3), 4);
    // caisses en nacre
    for (const [x0, x1] of [[44, 118], [282, 356]]) {
      g.fillStyle = nacre(x0, x1);
      g.fillRect(x0, 66, x1 - x0, 188);
      for (let k = 0; k < 16; k++) ellipse(g, x0 + (k * 37) % 74, 74 + (k * 53) % 170, 12, 5, "rgba(255,220,225,.13)", k);
      courbe(g, `M${x0 + 8} 80 H${x1 - 6} V240 H${x0 + 8} Z`, laitonV(g, x0, x1), 2.4);
    }
    // main gauche : boutons de basses
    for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) {
      const x = 62 + i * 13, y = 94 + j * 16.500 + (i % 2) * 4;
      ellipse(g, x + .8, y + 1.2, 4.6, 4.6, "rgba(40,4,10,.5)");
      ellipse(g, x, y, 4.4, 4.4, radial(g, x - 1.5, y - 1.5, .5, x, y, 5, ["#ffffff", "#f0e6d2", "#b9a888"]));
    }
    // main droite : clavier
    remplir(g, "M300 88 H346 V232 H300 Z", "#1c1210");
    for (let k = 0; k < 10; k++) remplir(g, `M302 ${90 + k * 14.200} h43 v12.800 h-43 Z`, lineaire(g, 302, 0, 345, 0, ["#d9cfba", "#fffdf6", "#efe6d2"]));
    for (const k of [0, 1, 3, 4, 5, 7, 8]) remplir(g, `M302 ${99.500 + k * 14.200} h25 v8 h-25 Z`, lineaire(g, 302, 0, 328, 0, ["#0c0807", "#4a3a34"]));
    // fermoirs
    for (const x of [112, 280]) for (const y of [120, 196]) remplir(g, `M${x} ${y} h8 v16 h-8 Z`, laitonV(g, x, x + 8));
  });
  finition(g, chemin, { volume: 12 });
  dansForme(g, chemin, () => { reflet(g, 66, 84, 18, 5, .6); reflet(g, 298, 80, 14, 4, .5); });
}

// ------------------------------------------------------------------ 46. Appareil photo
function photo(g, chemin) {
  dansForme(g, chemin, () => {
    // capot chromé
    g.fillStyle = chromeH(g, 66, 132);
    g.fillRect(0, 0, W, 134);
    // gainage de cuir
    remplir(g, "M52 130 H348 V228 H52 Z", lineaire(g, 0, 130, 0, 228, ["#4c3a32", "#2c201b"]));
    g.save(); g.beginPath(); g.rect(52, 130, 296, 98); g.clip(); motif(g, grainCuir(), { alpha: 1 }); g.restore();
    remplir(g, "M52 226 H348 V250 H52 Z", chromeH(g, 226, 250));
    trait(g, [[52, 130], [348, 130]], "rgba(20,24,28,.7)", 2);
    trait(g, [[52, 226], [348, 226]], "rgba(20,24,28,.6)", 1.6);
    // viseur, molettes, déclencheur, griffe
    remplir(g, "M176 76 H224 L230 96 H170 Z", "#1a2026");
    remplir(g, "M182 80 H218 L222 92 H178 Z", lineaire(g, 178, 80, 222, 92, ["#6f8fa8", "#22323e"]));
    for (const [x0, x1, y] of [[100, 142, 84], [266, 312, 86]]) for (let x = x0 + 2; x < x1; x += 4) trait(g, [[x, y + 2], [x, 99]], "rgba(30,38,44,.55)", 1.4);
    remplir(g, "M62 108 H98 V124 H62 Z", "#1a2026");
    remplir(g, "M66 111 H94 V121 H66 Z", lineaire(g, 66, 111, 94, 121, ["#c9dce8", "#4a6274"]));
    ellipse(g, 322, 115, 9, 9, radial(g, 319, 112, 1, 322, 115, 10, ["#ff9a86", "#c93a26", "#7a1c10"]));
    // objectif : bague moletée, échelles gravées, lentilles
    ellipse(g, 200, 176, 69, 69, "rgba(10,8,8,.5)");
    ellipse(g, 200, 173, 66, 66, chromeV(g, 134, 266));
    for (let k = 0; k < 60; k++) { const a = k * Math.PI / 30; trait(g, [[200 + Math.cos(a) * 60, 173 + Math.sin(a) * 60], [200 + Math.cos(a) * 65, 173 + Math.sin(a) * 65]], "rgba(30,38,44,.6)", 1.6); }
    ellipse(g, 200, 173, 56, 56, "#15181b");
    ["2", "2.8", "4", "5.6", "8", "11"].forEach((n, k) => { const a = -Math.PI * .92 + k * Math.PI * .168; texte(g, n, 200 + Math.cos(a) * 48, 173 + Math.sin(a) * 48, "700 8px sans-serif", k === 2 ? "#ff8a5a" : "#e9edf0"); });
    ellipse(g, 200, 173, 40, 40, chromeV(g, 160, 240));
    ellipse(g, 200, 173, 36, 36, radial(g, 190, 160, 2, 200, 173, 37, ["#7a94c8", "#2f3f7a", "#141a34", "#05060c"]));
    ellipse(g, 200, 173, 19, 19, radial(g, 196, 168, 1, 200, 173, 20, ["#b07ac0", "#3a2458", "#08060e"]));
    ellipse(g, 186, 158, 9, 6, "rgba(255,255,255,.75)", -.7);
    ellipse(g, 214, 189, 5, 3, "rgba(255,255,255,.4)", -.7);
  });
  finition(g, chemin, { volume: 12, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 84, 104, 24, 3, .7); reflet(g, 300, 106, 26, 3, .6); });
}

// ------------------------------------------------------------------ 47. Machine à écrire
function machine(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 0, 70, 0, 266, ["#7fb5a4", "#3f6f62", "#1f4038"]);
    g.fillRect(0, 0, W, H);
    // chariot, rouleau et feuille
    remplir(g, "M46 72 H354 V96 H46 Z", chromeH(g, 72, 96));
    remplir(g, "M82 74 H318 V94 H82 Z", lineaire(g, 0, 74, 0, 94, ["#5c5450", "#1c1816", "#3a3330"]));
    for (const x of [58, 342]) ellipse(g, x, 84, 9, 10, radial(g, x - 3, 80, 1, x, 84, 11, ["#5a4c46", "#1a1412"]));
    remplir(g, "M112 94 H288 V124 H112 Z", lineaire(g, 0, 94, 0, 124, ["#fffdf6", "#e4dac4"]));
    for (const [y, l] of [[102, 128], [110, 150], [118, 86]]) trait(g, [[126, y], [126 + l, y]], "rgba(50,44,40,.6)", 1.8, );
    // corbeille des marteaux
    remplir(g, "M126 126 H274 Q264 164 200 166 Q136 164 126 126 Z", "#12201c");
    for (let k = -9; k <= 9; k++) trait(g, [[200 + k * 7, 130 + Math.abs(k) * .4], [200 + k * 3, 162]], k % 2 ? "#aeb8bc" : "#6f7a80", 1.8);
    // bobines du ruban
    for (const x of [106, 294]) { ellipse(g, x, 146, 15, 11, "#1a1412"); ellipse(g, x, 144, 12, 8.500, laitonV(g, x - 12, x + 12)); ellipse(g, x, 144, 4, 3, "#2a1a08"); }
    texte(g, "Plume d’Or", 200, 176, "italic 700 13px Georgia, serif", "#f2d68a");
    // clavier : trois rangées de touches rondes et barre d'espace
    remplir(g, "M78 184 H322 L342 252 H58 Z", "rgba(8,22,18,.45)");
    ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN,.?!"].forEach((ligne, r) => [...ligne].forEach((l, k) => {
      const pas = 23.500 + r * 1.200, x = 200 + (k - 4.500) * pas, y = 194 + r * 19;
      ellipse(g, x, y + 3, 9, 8, "rgba(0,0,0,.45)");
      ellipse(g, x, y, 9, 8, chromeV(g, x - 9, x + 9));
      ellipse(g, x, y - .5, 7, 6, radial(g, x - 2, y - 3, .5, x, y, 7.500, ["#fffef8", "#efe6d0"]));
      texte(g, l, x, y, "800 8px Georgia, serif", "#2a2420");
    }));
    remplir(g, "M126 248 H274 Q280 248 280 253 Q280 258 274 258 H126 Q120 258 120 253 Q120 248 126 248 Z", lineaire(g, 0, 248, 0, 258, ["#fffaf0", "#b9a888"]));
    courbe(g, "M84 132 L54 246", "rgba(220,255,240,.35)", 2.4);
  });
  finition(g, chemin, { volume: 13 });
  dansForme(g, chemin, () => { reflet(g, 120, 79, 40, 3, .5); reflet(g, 88, 168, 4, 26, .45, .28); });
}

// ------------------------------------------------------------------ 48. Violon
function violon(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#b5602a"), 0, 0, W, H);
    g.fillStyle = radial(g, 130, 140, 10, 140, 150, 130, ["rgba(255,190,90,.5)", "rgba(160,70,20,.1)", "rgba(70,20,4,.6)"]);
    g.fillRect(0, 0, 246, H);
    // filets du pourtour
    courbe(g, "M36 150 C35 100 68 81 98 86 C118 90 126 108 144 108 C162 108 168 96 190 98 C216 100 232 118 234 150 C232 182 216 200 190 202 C168 204 162 192 144 192 C126 192 118 210 98 214 C68 219 35 200 36 150 Z", "rgba(40,14,4,.75)", 1.8);
    // ouïes en f
    for (const s of [-1, 1]) {
      const y = 150 + s * 34;
      courbe(g, `M118 ${y + s * 7} C124 ${y + s * 12} 130 ${y + s * 4} 136 ${y} C142 ${y - s * 4} 150 ${y - s * 10} 156 ${y - s * 4}`, "#1c0a04", 3.6);
      ellipse(g, 119, y + s * 5, 3.4, 3.4, "#1c0a04");
      ellipse(g, 155, y - s * 3, 3.4, 3.4, "#1c0a04");
      trait(g, [[136, y - 4], [138, y + 4]], "#1c0a04", 1.6);
    }
    // manche clair, touche et cordier en ébène
    remplir(g, "M236 138 H340 V162 H236 Z", lineaire(g, 0, 138, 0, 162, ["#c98a4e", "#8a4a1e"]));
    remplir(g, "M166 138 L338 142 V158 L166 162 Z", lineaire(g, 0, 138, 0, 162, ["#4a3f3a", "#1a1412", "#2c2420"]));
    remplir(g, "M42 146 Q40 150 42 154 L104 164 Q110 150 104 136 Z", lineaire(g, 0, 136, 0, 164, ["#4a3f3a", "#161110"]));
    for (const y of [142, 147, 153, 158]) ellipse(g, 100, y, 1.8, 1.8, laitonV(g, 98, 102));
    // chevalet et cordes
    remplir(g, "M134 128 Q140 126 141 132 V168 Q140 174 134 172 Q137 150 134 128 Z", "#f0d29a");
    [141, 147, 153, 159].forEach((y, k) => { trait(g, [[100, 142 + k * 5.300], [138, y - 1], [340, 145 + k * 3.300]], "rgba(20,10,6,.5)", 1.6); trait(g, [[100, 141.500 + k * 5.300], [138, y - 1.500], [340, 144.500 + k * 3.300]], "#eef1f2", .9); });
    // volute et chevilles
    ellipse(g, 366, 150, 13, 19, radial(g, 362, 144, 1, 366, 150, 20, ["#d98a48", "#7a3a14"]));
    courbe(g, "M366 138 Q378 142 374 152 Q370 160 362 156 Q358 150 364 147", "rgba(50,18,4,.8)", 2);
    for (const [x, y] of [[344, 136], [354, 164], [350, 134], [343, 164]]) ellipse(g, x, y, 3.4, 4.4, "#1a1412");
    // mentonnière
    remplir(g, "M32 166 Q34 206 72 212 Q92 206 86 184 Q66 188 52 170 Q42 160 32 166 Z", radial(g, 56, 180, 2, 60, 190, 34, ["#5a4a42", "#1c1512"]));
  });
  finition(g, chemin, { volume: 13, liseré: .45 });
  dansForme(g, chemin, () => { reflet(g, 84, 104, 30, 8, .55, -.25); reflet(g, 200, 112, 18, 6, .5, .25); });
}

// ------------------------------------------------------------------ 49. Scooter rétro
function scooter(g, chemin) {
  dansForme(g, chemin, () => {
    const email = (x0, y0, x1, y1) => lineaire(g, x0, y0, x1, y1, ["#c4ece0", "#7fc4b4", "#3f8575"]);
    g.fillStyle = "#2a2624"; g.fillRect(0, 0, W, H);
    // roues à flanc blanc
    for (const x of [104, 306]) {
      ellipse(g, x, 229, 41, 41, "#1c1a1a");
      ellipse(g, x, 229, 29, 29, "#f4efe4");
      ellipse(g, x, 229, 23, 23, "#3a3634");
      ellipse(g, x, 229, 19, 19, chromeV(g, x - 19, x + 19));
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4 - .4; ellipse(g, x + Math.cos(a) * 11, 229 + Math.sin(a) * 11, 3, 3, "#3a4247"); }
      ellipse(g, x, 229, 5, 5, "#e9edef");
    }
    // tablier avant et garde-boue
    remplir(g, "M92 80 L132 78 L150 162 Q156 188 178 190 H200 V214 H150 Q134 212 126 196 L92 196 Z", email(92, 80, 160, 200));
    remplir(g, "M60 226 Q60 186 100 182 Q140 184 146 214 Q124 200 104 200 Q76 204 60 226 Z", email(60, 184, 140, 226));
    courbe(g, "M96 84 L124 180 Q132 206 152 208 H200", "rgba(255,255,255,.55)", 2.6);
    courbe(g, "M132 82 L148 160 Q154 186 178 189", chromeV(g, 128, 180), 3);
    // plancher strié
    remplir(g, "M148 206 H268 V224 H148 Z", chromeH(g, 206, 224));
    for (let x = 156; x < 210; x += 7) trait(g, [[x, 209], [x, 220]], "rgba(30,38,44,.5)", 1.6);
    // coque arrière galbée
    remplir(g, "M196 214 Q196 150 216 126 H338 Q362 150 360 192 Q352 206 338 206 Q326 188 304 188 Q270 190 264 224 H196 Z", email(210, 124, 330, 220));
    remplir(g, "M226 160 Q250 138 300 142 Q336 148 340 176 Q300 172 276 190 Q240 194 226 160 Z", "rgba(255,255,255,.2)");
    courbe(g, "M226 160 Q250 138 300 142 Q336 148 340 176", "rgba(20,70,60,.5)", 1.8);
    for (let k = 0; k < 5; k++) trait(g, [[236 + k * 8, 168 + k * 1.500], [240 + k * 8, 182 + k * .5]], "rgba(16,54,46,.7)", 2.6);
    // selle biplace cousue
    remplir(g, "M206 128 Q202 108 222 104 H320 Q342 106 338 126 Q300 134 270 128 Q236 136 206 128 Z", lineaire(g, 0, 104, 0, 132, ["#a8623a", "#6e3a1c", "#45210e"]));
    couture(g, "M212 122 Q240 128 270 121 Q302 127 332 119", "rgba(255,226,180,.75)", 1.1, [3, 3]);
    // guidon, phare, compteur
    remplir(g, "M78 56 Q82 42 98 44 L142 54 Q154 58 148 72 L132 80 L94 84 Q76 74 78 56 Z", email(80, 44, 140, 84));
    remplir(g, "M118 49 L142 54 Q154 58 148 72 L136 76 Z", "#2c2624");
    ellipse(g, 89, 64, 12, 14, chromeV(g, 77, 101));
    ellipse(g, 88, 64, 9, 11, radial(g, 85, 60, 1, 88, 64, 12, ["#ffffff", "#fff3b8", "#d9b45a"]));
    // feu arrière
    ellipse(g, 352, 170, 6, 9, radial(g, 350, 166, 1, 352, 170, 9, ["#ff9a86", "#c9301c", "#6e1208"]));
  });
  finition(g, chemin, { volume: 11, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 262, 146, 30, 5, .7, -.08); reflet(g, 104, 104, 3, 18, .7, -.2); reflet(g, 252, 109, 34, 3, .5); });
}

// ------------------------------------------------------------------ 50. Globe terrestre
function globe(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#6d3a1c"), 0, 0, W, H);
    // pied tourné et socle
    remplir(g, "M126 262 Q136 246 176 244 H224 Q264 246 274 262 V278 H126 Z", lineaire(g, 0, 244, 0, 276, ["#b06a38", "#6d3a1c", "#3a1a0a"]));
    trait(g, [[130, 264], [270, 264]], laitonH(g, 262, 266), 3);
    remplir(g, "M170 216 H230 L224 246 H176 Z", laitonV(g, 172, 228));
    // océan parcheminé
    ellipse(g, 200, 126, 102, 102, laitonV(g, 98, 302));
    ellipse(g, 200, 126, 93, 93, radial(g, 168, 90, 8, 200, 126, 100, ["#a9d3e0", "#4f93b5", "#285a7a", "#173a54"]));
    g.save();
    g.beginPath(); g.ellipse(200, 126, 93, 93, 0, 0, Math.PI * 2); g.clip();
    // continents stylisés
    const terre = lineaire(g, 0, 40, 0, 220, ["#f0d79a", "#d9b264", "#b98a42"]);
    const continents = [
      "M122 66 Q138 48 160 52 Q176 56 168 70 Q180 78 168 92 Q158 96 156 108 Q146 116 140 104 Q124 98 118 84 Q112 74 122 66 Z",
      "M152 116 Q172 112 182 128 Q186 146 174 160 Q170 180 160 188 Q152 180 154 162 Q142 144 144 128 Z",
      "M204 58 Q222 44 242 52 Q262 56 280 78 Q290 96 276 98 Q264 92 256 104 Q246 116 238 102 Q226 98 218 88 Q202 84 198 72 Z",
      "M206 98 Q226 92 240 108 Q250 118 242 132 Q240 152 226 168 Q216 172 212 156 Q210 140 200 130 Q194 110 206 98 Z",
      "M256 146 Q272 140 282 152 Q280 170 264 172 Q250 166 256 146 Z"
    ];
    for (const d of continents) { remplir(g, d, terre); courbe(g, d, "rgba(90,50,14,.75)", 1.5); }
    // méridiens et parallèles
    for (const r of [28, 60, 86]) { g.strokeStyle = "rgba(255,250,225,.32)"; g.lineWidth = 1; g.beginPath(); g.ellipse(200, 126, r, 93, 0, 0, Math.PI * 2); g.stroke(); }
    for (const [y, l] of [[68, 72], [96, 88], [126, 93], [156, 88], [184, 72]]) courbe(g, `M${200 - l} ${y} Q200 ${y + 10} ${200 + l} ${y}`, "rgba(255,250,225,.32)", 1);
    // rose des vents et voilier
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 6 : 12; trait(g, [[124, 146], [124 + Math.cos(a) * r, 146 + Math.sin(a) * r]], "#7a2a14", 1.6); }
    remplir(g, "M188 196 h18 l-4 6 h-10 Z", "#5a2e12"); remplir(g, "M196 194 V178 L207 193 Z", "#fff6e0");
    g.restore();
    // méridien gradué en laiton, axes
    courbe(g, "M200 28 C255 28 298 72 298 126 C298 172 268 206 226 220", laitonV(g, 200, 300), 7);
    for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + k * .2; trait(g, [[200 + Math.cos(a) * 95, 126 + Math.sin(a) * 95], [200 + Math.cos(a) * 99, 126 + Math.sin(a) * 99]], "#5a3e0c", 1.2); }
    ellipse(g, 200, 30, 7, 6, laitonV(g, 193, 207));
  });
  finition(g, chemin, { volume: 14 });
  dansForme(g, chemin, () => { reflet(g, 160, 78, 34, 18, .6, -.6); reflet(g, 200, 254, 40, 4, .4); });
}

export const DESSINS_LOT3 = { skate, cafetiere, casquette, radio, accordeon, photo, machine, violon, scooter, globe };
