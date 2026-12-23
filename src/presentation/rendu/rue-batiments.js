// Les 5 bâtiments de l'atelier (0.11.0, redessinés entièrement) + les maisons voisines et le terrain.
// Repère 400 × 300, trottoir à y = 226. Lumière : soleil bas en haut à gauche ; flanc droit à l'ombre.
// Chaque bâtiment renvoie ses éléments animés (fumée, lueurs, queue du chat), dessinés à chaque image par rue.js.
import {
  C, prof, alea, chemin, poly, rect, ligne, disque, lin, rad, clip, clipRect, polyFlou, taches,
  planches, enduit, briques, pierreTaille, tuilesCanal, genoise, ardoises, tole,
  fenetre, jardiniereFleurs, pot, feuillage, lanterne, texte, ombrePied
} from "./rue-pinceaux.js";

export const SOL = 226;

// Flanc droit d'un volume (parallélogramme vers le fond), peint avec la matière puis assombri.
function flanc(g, x, yHaut, yBas, d, peindre, ombre = .42) {
  const pts = [[x, yHaut], prof(x, yHaut, d), prof(x, yBas, d), [x, yBas]];
  clip(g, pts, () => {
    peindre(x, yHaut + d * -.34, d * .6 + 2, yBas - yHaut - d * -.34);
    g.fillStyle = lin(g, x, 0, x + d * .6, 0, [C.ombre(ombre), C.ombre(ombre + .12)]);
    g.fillRect(x - 1, yHaut - 30, d + 4, yBas - yHaut + 40);
    // lumière renvoyée par le trottoir, en bas
    g.fillStyle = lin(g, 0, yBas - 16, 0, yBas, ["rgba(255,210,160,0)", "rgba(255,210,160,.12)"]);
    g.fillRect(x - 1, yBas - 16, d + 4, 16);
  });
}

// Ombre portée au sol à droite d'un volume (soleil à gauche), floue.
function ombreSol(g, x, hauteur, d, a = .3) {
  polyFlou(g, [[x - 2, SOL], prof(x, SOL, d), [x + d * .6 + hauteur * .32, SOL + d * -.34 + 3], [x + hauteur * .32, SOL + 3]], C.ombre(a), 2.2);
}

// Ombre d'un avant-toit sur la façade (bande floue décalée vers le bas à droite).
function ombreAvantToit(g, pts, dx = 2, dy = 4, a = .3, zone) {
  g.save();
  if (zone) { chemin(g, zone); g.clip(); }
  polyFlou(g, pts.map(([x, y]) => [x + dx, y + dy]), C.ombre(a), 1.6);
  g.restore();
}

// Lumière sur une façade : plus chaude à gauche (soleil), légèrement voilée à droite.
function lumiereFacade(g, x0, y0, x1, y1) {
  g.fillStyle = lin(g, x0, y0, x1, y1, ["rgba(255,232,190,.2)", "rgba(255,232,190,0)", "rgba(60,40,60,.14)"]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}

function touffes(g, x0, x1, y, graine, n = 10) {
  const r = alea(graine);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), h = 2 + r() * 4;
    for (let k = 0; k < 5; k++) ligne(g, [[x + k * .5, y], [x + (k - 2) * 1.1 + (r() - .5), y - h * (.6 + r() * .5)]], ["#6f8a4a", "#86a05a", "#5a7440"][k % 3], .5);
  }
}

// ---------- Arrière-plan commun : terrain, murets, olivier, cyprès ----------
export function terrain(g) {
  // cyprès et olivier derrière le muret
  const cypres = (x, y, h) => {
    const r = alea(x);
    for (let i = 0; i < 90; i++) {
      const t = r(), w = Math.sin(Math.PI * Math.pow(t, .8)) * h * .16;
      const fx = x + (r() - .5) * 2 * w, fy = y - t * h;
      disque(g, fx, fy, 1.8, 2.8, fx < x ? (r() < .5 ? "#4d6b45" : "#3f5d3e") : (r() < .5 ? "#2f4a37" : "#3a5640"), (r() - .5) * .6);
    }
  };
  cypres(300, 214, 74);
  cypres(312, 214, 52);
  ligne(g, [[118, 214], [116, 196], [120, 184]], "#6b5444", 2.4);
  ligne(g, [[117, 200], [106, 190]], "#6b5444", 1.4);
  feuillage(g, 116, 176, 26, 15, 7, ["#b2bf94", "#93a37a", "#738663", "#5c6d55"], 170);
  // muret de pierres sèches
  const r = alea(5);
  rect(g, 80, 204, 240, 22, "#b8a688");
  for (let y = 205, k = 0; y < 226; y += 4.2, k++) for (let x = 80 + (k % 2) * 4; x < 320; x += 6 + r() * 4) {
    const l = 5 + r() * 4;
    g.fillStyle = ["#cdbb9b", "#c2ae8c", "#d6c6a8", "#b39f80"][Math.floor(r() * 4)];
    g.beginPath(); g.roundRect?.(x, y, l, 3.6, 1.2) ?? g.rect(x, y, l, 3.6); g.fill();
    rect(g, x + .4, y + .2, l - .8, .5, "rgba(255,248,230,.4)");
  }
  rect(g, 78, 201, 244, 3.4, "#d8c9ab"); rect(g, 78, 204.4, 244, .8, C.ombre(.3));
  touffes(g, 82, 318, 226, 9, 30);
  touffes(g, 82, 318, 204, 19, 12);
}

// ---------- Maisons voisines (fixes, un peu plus discrètes que l'atelier) ----------
export function voisins(g) {
  // à gauche : maison ocre à deux étages
  const xg = 82;
  enduit(g, -20, 70, xg + 20, SOL - 70, "#dfb97c", 41, { eclats: 2 });
  flanc(g, xg, 70, SOL, 22, (x, y, l, h) => enduit(g, x, y, l, h, "#d4aa6c", 42, { eclats: 0, coulures: false }));
  tuilesCanal(g, [[-24, 66], [xg + 6, 66], prof(xg + 6, 66 - 14, 14), [-24 + 8, 66 - 14 - 4.8]], -24, xg + 20, 40, 66, 43);
  genoise(g, -22, xg + 4, 66);
  for (const [x, y] of [[4, 86], [44, 86], [4, 136], [44, 136]]) fenetre(g, x, y, 18, 26, { volets: "#7f9fa8", vitre: y > 100 ? "ciel" : "chaude", appui: "#ead9b8", graine: x + y, jardiniere: x === 44 && y === 136 ? ["#e2453f", "#ffffff"] : null });
  // porte en bois et marche
  rect(g, 18, 180, 26, 46, "rgba(60,40,40,.55)");
  g.fillStyle = lin(g, 0, 182, 0, 226, ["#7a5236", "#5e3d27"]); g.fillRect(19.5, 181.5, 23, 44.5);
  for (let x = 22; x < 42; x += 5) rect(g, x, 184, .6, 40, "rgba(30,15,8,.35)");
  disque(g, 39, 205, .9, .9, C.laiton);
  rect(g, 14, 224, 34, 2.4, "#cdbb9b");
  pot(g, 52, 214, 9, 10, "geranium", 3);
  ombrePied(g, -20, xg, SOL, 6, .3);
  // à droite : maison rose, un étage, persiennes vert sauge
  const xd = 318;
  enduit(g, xd, 96, 110, SOL - 96, "#ddb59c", 51, { eclats: 2 });
  tuilesCanal(g, [[xd - 6, 92], [430, 92], [430, 72], prof(xd - 6, 92 - 14, 14)], xd - 6, 430, 64, 92, 53);
  genoise(g, xd - 4, 430, 92);
  for (const x of [334, 372]) fenetre(g, x, 110, 18, 26, { volets: C.voletSauge, vitre: "ciel", graine: x, jardiniere: x === 334 ? ["#a48ccc", "#ffffff"] : null });
  rect(g, 330, 166, 60, 60, "rgba(60,40,40,.5)");
  g.fillStyle = lin(g, 0, 168, 0, 226, ["#8aa9a0", "#6f8f86"]); g.fillRect(331.5, 167.5, 57, 58.5);
  for (let x = 335; x < 388; x += 6) rect(g, x, 170, .6, 54, "rgba(20,40,35,.3)");
  rect(g, 359.5, 167.5, 1, 58.5, "rgba(20,40,35,.5)");
  ombrePied(g, xd, 400, SOL, 6, .3);
  // léger voile d'air chaud : les voisins restent derrière l'atelier dans la lecture
  g.fillStyle = "rgba(240,220,196,.3)";
  poly(g, [[-20, SOL], [-20, 52], [xg + 6, 52], prof(xg + 6, 52, 22), prof(xg, SOL, 22), [xg, SOL]], g.fillStyle);
  poly(g, [[xd - 6, SOL], [xd - 6, 78], [420, 70], [420, SOL]], g.fillStyle);
}

// ---------- 1. La cabane : planches, tôle ondulée, linge qui sèche ----------
function cabane(g) {
  const x0 = 158, x1 = 242, yw = 170, D = 18, ax = 200, ay = 134;
  const anim = { fumees: [], lueurs: [], chat: null };
  // fil à linge : poteau, corde, tapis et doudou qui sèchent (le métier de l'atelier, déjà)
  ligne(g, [[112, SOL], [112, 176]], "#6b4a30", 2); ligne(g, [[108, 178], [116, 178]], "#6b4a30", 1.4);
  ombreSol(g, 112, 40, 2, .2);
  g.strokeStyle = "#e9dfcc"; g.lineWidth = .45; g.beginPath(); g.moveTo(112, 178); g.quadraticCurveTo(136, 190, 159, 182); g.stroke();
  // tapis rayé avec franges
  const tapis = [[118, 181.6], [134, 186.6], [134, 204], [118, 199]];
  poly(g, tapis, "#b7553f");
  clip(g, tapis, () => { for (let y = 183; y < 206; y += 3.4) poly(g, [[118, y], [134, y + 5], [134, y + 6.4], [118, y + 1.4]], y % 6.8 < 3.4 ? "#e8c27a" : "#2d604c"); });
  for (let x = 118.5; x < 134; x += 1.2) ligne(g, [[x, 199 + (x - 118) * .31], [x, 201.5 + (x - 118) * .31]], "#ead9b8", .35);
  rect(g, 120, 181, 1.2, 2.6, "#c8a26a"); rect(g, 131, 184.6, 1.2, 2.6, "#c8a26a");
  // doudou lapin pincé par les oreilles
  disque(g, 146.4, 196.4, 3.9, 4.5, "rgba(120,80,70,.35)");
  disque(g, 146, 196, 3.6, 4.2, "#f0c9c4"); disque(g, 146, 190, 3, 2.8, "#f0c9c4");
  disque(g, 144.4, 185.8, .9, 2.4, "#f0c9c4", -.2); disque(g, 147.6, 185.8, .9, 2.4, "#f0c9c4", .2);
  disque(g, 144.4, 186.2, .4, 1.6, "#e79aa0", -.2); disque(g, 147.6, 186.2, .4, 1.6, "#e79aa0", .2);
  disque(g, 145, 189.6, .35, .35, "#3b2618"); disque(g, 147, 189.6, .35, .35, "#3b2618");
  disque(g, 147.2, 197, 2.4, 3, "rgba(120,80,60,.18)");
  rect(g, 144.2, 186, 1, 2.2, "#c8a26a"); rect(g, 147, 186, 1, 2.2, "#c8a26a");

  // flanc droit (planches à l'ombre) et ombre au sol
  ombreSol(g, x1, SOL - yw, D, .32);
  flanc(g, x1, yw, SOL, D, (x, y, l, h) => planches(g, x, y, x + l, y + h, { graine: 3, largeur: 6 }), .46);
  // pan de toit droit (tôle) vu du dessus
  const fA = prof(ax, ay - 1, -4), bA = prof(ax, ay - 1, D + 4), fE = prof(x1 + 9, yw + 4, -4), bE = prof(x1 + 9, yw + 4, D + 4);
  const pan = [fA, bA, bE, fE];
  tole(g, pan, [ax - 4, ay - 14, x1 + 26, yw + 6], Math.atan2(fE[1] - fA[1], fE[0] - fA[0]) + Math.PI / 2, 4);
  clip(g, pan, () => { g.fillStyle = lin(g, ax, ay, x1 + 20, yw, ["rgba(255,236,200,.18)", "rgba(60,40,50,.12)"]); g.fillRect(ax - 10, ay - 20, 80, 70); });
  // tuyau de poêle
  const tx = 226, ty = 150;
  rect(g, tx - 2, 118, 4, ty - 118, "#4a4a4a"); rect(g, tx - 2, 118, 1.2, ty - 118, "rgba(255,255,255,.25)");
  rect(g, tx - 3.6, 115.5, 7.2, 2.8, "#3a3a3a"); poly(g, [[tx - 5, 115.6], [tx, 112], [tx + 5, 115.6]], "#2f2f2f");
  anim.fumees.push({ x: tx, y: 112, k: .8 });

  // façade en planches (mur + pignon)
  const facade = [[x0, SOL], [x0, yw], [ax, ay], [x1, yw], [x1, SOL]];
  clip(g, facade, () => {
    planches(g, x0, ay - 2, x1, SOL, { graine: 1, largeur: 7.5,
      clous: [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].flatMap(i => [[x0 + 3.7 + i * 7.5, 177], [x0 + 3.7 + i * 7.5, 214]])] });
    rect(g, x0, 175.4, x1 - x0, 3.2, "#8a5e3a"); rect(g, x0, 175.4, x1 - x0, .6, "rgba(255,230,190,.35)"); rect(g, x0, 178, x1 - x0, .6, C.ombre(.35));
    // une planche remplacée, plus claire
    rect(g, x0 + 52.5, 180, 7.5, 44, "#c99c68"); rect(g, x0 + 52.5, 180, .6, 44, "rgba(255,240,210,.4)");
    lumiereFacade(g, x0, ay, x1, SOL);
    ombreAvantToit(g, [[x0 - 8, yw + 4], [ax, ay - 1], [x1 + 8, yw + 4], [x1 + 8, yw + 7], [ax, ay + 3], [x0 - 8, yw + 7]], 1.6, 3.5, .34);
  });
  // rives du toit (planches) avec la tranche ondulée de la tôle
  const rive = (p, q) => {
    ligne(g, [p, q], "#5b3b24", 3.2, "butt");
    ligne(g, [[p[0], p[1] - 1.1], [q[0], q[1] - 1.1]], "rgba(255,225,180,.35)", .6, "butt");
    const n = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.6;
    for (let i = 0; i < n; i++) { const t = i / n; disque(g, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - 2.2, 1.3, .8, i % 2 ? "#aab2b4" : "#7f888b"); }
  };
  rive([x0 - 9, yw + 4.5], [ax, ay - 1.5]); rive([ax, ay - 1.5], [x1 + 9, yw + 4.5]);

  // fenêtre à quatre carreaux (un carreau scotché), boîte de conserve fleurie
  fenetre(g, 166, 184, 17, 15, { cadre: "#e6d8bd", appui: "#9a6e46", graine: 2 });
  ligne(g, [[176.5, 186], [181.5, 191]], "rgba(255,255,255,.7)", .8); ligne(g, [[181.5, 186], [176.5, 191]], "rgba(255,255,255,.7)", .8);
  rect(g, 177, 194.5, 4, 4.6, "#b9c2c4"); rect(g, 177, 194.5, 1, 4.6, "rgba(255,255,255,.4)");
  for (let i = 0; i < 9; i++) disque(g, 177.4 + (i % 4) * 1.1, 193.6 - Math.floor(i / 4) * 1.2, .9, .8, i % 3 ? "#4f7d43" : "#e2453f");
  // porte peinte vert d'eau écaillée, écharpe en Z
  rect(g, 188.6, 185.6, 23, 40.4, "#4a3020");
  const porte = [[190, 187], [210, 187], [210, SOL], [190, SOL]];
  clip(g, porte, () => {
    planches(g, 190, 187, 210, SOL, { graine: 8, largeur: 5, teintes: ["#6f9a92", "#668f88", "#79a39a"] });
    taches(g, 190, 187, 20, 39, 18, ["#9c6a3e", "#8a5a34"], 12, [.8, 2.2], [.5, .8]);
    ligne(g, [[191, 193], [209, 193]], "#4f746d", 2); ligne(g, [[191, 219], [209, 219]], "#4f746d", 2); ligne(g, [[191, 218.5], [209, 193.5]], "#4f746d", 2);
    g.fillStyle = lin(g, 190, 0, 196, 0, [C.ombre(.35), C.ombre(0)]); g.fillRect(190, 187, 6, 39);
  });
  disque(g, 206.6, 207, .9, .9, "#2b2622"); rect(g, 205.6, 207.5, 2, .7, "#2b2622");
  rect(g, 186, 224.6, 28, 2.4, "#a8a194"); rect(g, 186, 224.6, 28, .5, "rgba(255,255,255,.4)");
  // enseigne : planche clouée de travers, lettres peintes à la main
  g.save(); g.translate(200, 179.6); g.rotate(-.045);
  rect(g, -17.6, -4.6 + 1, 35.2, 9.2, C.ombre(.3));
  planches(g, -17, -4.6, 17, 4.4, { graine: 21, largeur: 34, teintes: ["#5a3a24"] });
  texte(g, "À neuf !", 0, .2, 6.4, { couleur: "#f3e6c6", italique: true, ombre: false });
  disque(g, -14.6, 0, .55, .55, "#c9c2b5"); disque(g, 14.6, 0, .55, .55, "#c9c2b5");
  g.restore();
  // lanterne près de la porte
  anim.lueurs.push({ ...lanterne(g, 211.5, 186, 1), r: 9 });
  // seau, balai et pierre de seuil
  ligne(g, [[186.6, 217], [183, 188]], "#a07a4a", .9);
  poly(g, [[184.6, 216], [188.4, 216], [190.6, SOL], [183.6, SOL]], "#c8a45a");
  for (let i = 0; i < 7; i++) ligne(g, [[184.8 + i * .55, 217], [183.8 + i * 1.1, SOL - .2]], "#a8803e", .3);
  rect(g, 184.4, 215.6, 4.2, 1.2, "#7a4a2a");
  const seau = [[173, 218.4], [182, 218.4], [181, 226], [174, 226]];
  poly(g, seau, "#a8b0b2"); clip(g, seau, () => { g.fillStyle = lin(g, 173, 0, 182, 0, ["rgba(255,255,255,.5)", "rgba(255,255,255,0)", "rgba(0,0,0,.25)"]); g.fillRect(172, 218, 11, 9); });
  g.strokeStyle = "#7f888b"; g.lineWidth = .4; g.beginPath(); g.ellipse(177.5, 218.4, 4.5, 1, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(177.5, 218.4, 4.2, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  // caisses empilées et chat errant (il deviendra le chat de l'atelier)
  const caisse = (x, y, l, h, gr) => {
    rect(g, x + 1.4, y + 1.4, l, h, C.ombre(.25));
    planches(g, x, y, x + l, y + h, { graine: gr, largeur: l, teintes: ["#b48a58"] });
    for (let k = 1; k < 3; k++) rect(g, x, y + h * k / 3 - .4, l, .8, "rgba(60,35,18,.45)");
    g.strokeStyle = "#6b4a30"; g.lineWidth = .9; g.strokeRect(x + .4, y + .4, l - .8, h - .8);
    ligne(g, [[x + 1, y + h - 1], [x + l - 1, y + 1]], "#8a6440", .8);
  };
  caisse(246, 212, 17, 14, 31); caisse(249, 200, 13, 12, 32);
  texte(g, "FRAGILE", 254.5, 219, 2.6, { couleur: "rgba(120,40,30,.7)", ombre: false });
  disque(g, 255.5, 196, 3.6, 3.6, "#c8743a"); disque(g, 255, 191, 2.6, 2.3, "#c8743a");
  poly(g, [[253, 189.6], [253.4, 187], [254.6, 189]], "#c8743a"); poly(g, [[257.4, 189.6], [257, 187], [255.8, 189]], "#c8743a");
  disque(g, 254.2, 190.8, .5, .35, "#3b4a2a"); disque(g, 256.2, 190.8, .5, .35, "#3b4a2a");
  disque(g, 254, 194.4, 1.4, 2, "rgba(255,220,170,.18)");
  anim.chat = { x: 258.6, y: 198, couleur: "#c8743a" };
  // herbes folles au pied
  touffes(g, x0 - 4, x1 + 2, SOL, 44, 14);
  ombrePied(g, x0, x1, SOL, 4, .35);
  return anim;
}

// ---------- 2. La maisonnette : enduit ocre, tuiles canal, génoise, glycine ----------
function maisonnette(g) {
  const x0 = 136, x1 = 264, yw = 150, D = 26;
  const anim = { fumees: [], lueurs: [], chat: null };
  ombreSol(g, x1, SOL - yw, D, .3);
  flanc(g, x1, yw - 4, SOL, D, (x, y, l, h) => enduit(g, x, y, l, h, "#e2c08f", 62, { eclats: 0 }));
  // façade enduite, chaînes d'angle en pierre, soubassement
  enduit(g, x0, yw, x1 - x0, SOL - yw, "#ecd3a4", 61, { eclats: 3 });
  lumiereFacade(g, x0, yw, x1, SOL);
  for (const xc of [x0, x1 - 7]) for (let y = yw + 4, k = 0; y < SOL - 8; y += 7, k++) {
    const l = k % 2 ? 7 : 10, x = xc === x0 ? x0 : x1 - l;
    rect(g, x, y, l, 6.4, "#e9dfc8"); rect(g, x, y, l, .5, "rgba(255,255,255,.5)"); rect(g, x, y + 6, l, .5, C.ombre(.25));
  }
  pierreTaille(g, x0, SOL - 8, x1, SOL, 63, { assise: 8, bloc: 14, base: "#cdbd9e" });
  rect(g, x0, SOL - 8.6, x1 - x0, .8, "rgba(255,250,235,.5)");
  // toit : pan avant en tuiles canal, cheminée
  const ex0 = x0 - 6, ex1 = x1 + 6, ey = yw - 4, h = 22;
  const toit = [[ex0, ey], [ex1, ey], prof(ex1, ey - h, 14), prof(ex0, ey - h, 14)];
  tuilesCanal(g, toit, ex0, ex1 + 12, ey - h - 6, ey, 64);
  clip(g, toit, () => { g.fillStyle = lin(g, 0, ey - h - 5, 0, ey, ["rgba(255,236,200,.2)", "rgba(255,236,200,0)", "rgba(70,30,30,.15)"]); g.fillRect(ex0, ey - 40, 160, 44); });
  const fa = prof(ex0, ey - h, 14), fb = prof(ex1, ey - h, 14);
  ligne(g, [fa, fb], "#a9573a", 2.4); ligne(g, [[fa[0], fa[1] - .9], [fb[0], fb[1] - .9]], "rgba(255,220,190,.4)", .6);
  ligne(g, [[ex1, ey], fb], "#b9643f", 1.6);
  // cheminée
  const cx = 236, cy = 112;
  rect(g, cx, cy, 10, 26, "#e6cc9c"); taches(g, cx, cy, 10, 26, 10, ["#c9a47a", "#fff6e2"], 65, [2, 4], [.1, .2]);
  poly(g, [[cx + 10, cy], prof(cx + 10, cy, 6), prof(cx + 10, cy + 24, 6), [cx + 10, cy + 26]], "#c9a878");
  poly(g, [[cx - 1.5, cy], [cx + 11.5, cy], prof(cx + 11.5, cy, 7), prof(cx - 1.5, cy, 7)], "#b9643f");
  rect(g, cx - 1.5, cy - 1.6, 13, 2, "#c46a43"); rect(g, cx - 1.5, cy - 1.6, 13, .5, "rgba(255,220,190,.5)");
  anim.fumees.push({ x: cx + 6, y: cy - 4, k: .7 });
  genoise(g, x0 - 3, x1 + 3, ey);
  // fenêtres à persiennes et jardinières
  fenetre(g, 152, 172, 20, 26, { volets: C.volet, graine: 66, linteau: "#e9dfc8", jardiniere: ["#e2453f", "#f06a5a", "#ffffff"], rideaux: true });
  fenetre(g, 228, 172, 20, 26, { volets: C.volet, graine: 67, linteau: "#e9dfc8", jardiniere: ["#e2453f", "#f4a3b4", "#ffffff"], rideaux: true });
  // porte cintrée vert sauge, encadrement de pierre, imposte
  g.fillStyle = "#e9dfc8"; g.beginPath(); g.moveTo(184, SOL); g.lineTo(184, 186); g.arc(200, 186, 16, Math.PI, 0); g.lineTo(216, SOL); g.fill();
  g.fillStyle = "rgba(60,40,40,.55)"; g.beginPath(); g.moveTo(187, SOL); g.lineTo(187, 186); g.arc(200, 186, 13, Math.PI, 0); g.lineTo(213, SOL); g.fill();
  const porte = new Path2D(); porte.moveTo(188.4, SOL); porte.lineTo(188.4, 187); porte.arc(200, 187, 11.6, Math.PI, 0); porte.lineTo(211.6, SOL); porte.closePath();
  g.save(); g.clip(porte);
  g.fillStyle = lin(g, 188, 0, 212, 0, ["#3d7462", "#356a59", "#2b5a4b"]); g.fillRect(186, 170, 28, 60);
  g.fillStyle = lin(g, 0, 176, 0, 186, C.vitreChaude); g.fillRect(186, 170, 28, 16);
  for (let a = 0; a < 5; a++) { const an = Math.PI + (a + 1) * Math.PI / 6; ligne(g, [[200, 186], [200 + Math.cos(an) * 12, 187 + Math.sin(an) * 12]], "#2b5a4b", .7); }
  rect(g, 186, 185.4, 28, 1.6, "#2b5a4b");
  for (const [px, py] of [[190.6, 190], [201, 190], [190.6, 206], [201, 206]]) {
    g.strokeStyle = "rgba(20,45,38,.6)"; g.lineWidth = .7; g.strokeRect(px, py, 8.4, 13);
    rect(g, px, py, 8.4, .5, "rgba(255,255,255,.18)");
  }
  g.fillStyle = lin(g, 188, 0, 193, 0, [C.ombre(.4), C.ombre(0)]); g.fillRect(188, 170, 5, 60);
  g.restore();
  disque(g, 208.6, 206, 1, 1, C.laiton); disque(g, 208.3, 205.7, .35, .35, "#fff2c0");
  rect(g, 182, 224.4, 36, 2.6, "#d8ccb4"); rect(g, 182, 224.4, 36, .5, "rgba(255,255,255,.5)");
  // enseigne peinte sur bois au-dessus de la porte
  rect(g, 175.4, 158.4, 51, 13, C.ombre(.25));
  rect(g, 174, 157, 52, 12.4, "#f4ead2"); g.strokeStyle = C.sauge; g.lineWidth = .9; g.strokeRect(175.4, 158.4, 49.2, 9.6);
  texte(g, "À neuf !", 200, 163.4, 7.4, { couleur: C.sauge, italique: true, ombre: false });
  for (const x of [178, 222]) { ligne(g, [[x, 152.6], [x, 157]], "#3b2618", .5); }
  // lanterne, glycine et pots de lavande
  anim.lueurs.push({ ...lanterne(g, 182, 182, -1), r: 9 });
  const r = alea(68);
  ligne(g, [[140, SOL], [142, 200], [139, 180], [143, 160], [150, 154], [180, 153]], "#6b5444", 1.6);
  ligne(g, [[143, 160], [138, 156]], "#6b5444", 1);
  for (let i = 0; i < 26; i++) {
    const x = 138 + r() * 52, y = 152 + r() * 6 + (x < 146 ? r() * 30 : 0);
    feuillage(g, x, y, 3, 2.2, 100 + i, ["#8fae66", "#6f9454", "#567d46", "#456a3d"], 10);
    if (r() < .6) for (let k = 0; k < 6; k++) disque(g, x + (r() - .5) * 2, y + 2 + k * 1.1, 1.1 - k * .12, .9, k % 2 ? "#a58bd0" : "#b9a2de");
  }
  pot(g, 170, 216, 10, 10, "lavande", 1); pot(g, 221, 216, 10, 10, "lavande", 2);
  pot(g, 248, 217, 8, 9, "geranium", 4);
  // arrosoir en zinc
  poly(g, [[256, 218], [263, 218], [263, 226], [256, 226]], "#a8b0b2");
  ligne(g, [[263, 220], [269, 215]], "#a8b0b2", 1.2); g.strokeStyle = "#8a9294"; g.lineWidth = .8; g.beginPath(); g.arc(259.5, 218, 3, Math.PI, 0); g.stroke();
  touffes(g, x0, x1, SOL, 69, 6);
  ombrePied(g, x0, x1, SOL, 4, .3);
  return anim;
}

// Auvent rayé festonné (vu légèrement de dessus) + son ombre portée.
function auvent(g, x0, x1, y, avance, rayures = ["#f2e8d2", C.sauge], festons = true) {
  const y1 = y + avance;
  ombreAvantToit(g, [[x0, y1], [x1, y1], [x1, y1 + 5], [x0, y1 + 5]], 1.5, 3, .35);
  const n = Math.round((x1 - x0) / 6);
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w;
    poly(g, [[a + 1, y], [a + w + 1, y], [a + w - .6, y1], [a - .6, y1]], rayures[i % 2]);
  }
  g.fillStyle = lin(g, 0, y, 0, y1, ["rgba(255,240,210,.25)", "rgba(60,30,40,.12)"]); g.fillRect(x0 - 1, y, x1 - x0 + 3, avance);
  // lambrequin festonné
  for (let i = 0; i < n; i++) {
    const a = x0 - .6 + i * w;
    g.fillStyle = rayures[i % 2];
    g.beginPath(); g.moveTo(a, y1); g.lineTo(a + w, y1); g.lineTo(a + w, y1 + 2.4);
    if (festons) g.arc(a + w / 2, y1 + 2.4, w / 2, 0, Math.PI); else g.lineTo(a, y1 + 2.4);
    g.closePath(); g.fill();
  }
  rect(g, x0 - .6, y1, x1 - x0, .6, "rgba(40,25,20,.3)");
  rect(g, x0, y - .8, x1 - x0 + 1, 1.2, "#3b2618");
}

// Vitrine : objets de l'atelier exposés (canard, théière, tapis pliés, ourson…), lumière chaude.
function vitrine(g, x, y, l, h, objets, graine = 1) {
  g.fillStyle = lin(g, 0, y, 0, y + h, ["#ffe6a4", "#f5c070", "#d88d4c"]); g.fillRect(x, y, l, h);
  g.fillStyle = rad(g, x + l / 2, y + h * .3, 0, l * .7, ["rgba(255,250,225,.6)", "rgba(255,250,225,0)"]); g.fillRect(x, y, l, h);
  // étagère
  rect(g, x, y + h - 6, l, 6, "#8a5a34"); rect(g, x, y + h - 6, l, .6, "rgba(255,230,190,.5)");
  const base = y + h - 6;
  let cx = x + 6;
  const r = alea(graine);
  for (const o of objets) {
    if (cx > x + l - 4) break;
    if (o === "canard") { disque(g, cx + 3, base - 3, 4.2, 3.2, "#f2c230"); disque(g, cx + .6, base - 7, 2.6, 2.6, "#f2c230"); poly(g, [[cx - 2, base - 7], [cx - 4.4, base - 6.4], [cx - 2, base - 5.8]], "#e07a2a"); disque(g, cx + .2, base - 7.6, .45, .45, "#2b1c11"); disque(g, cx + 2, base - 4.4, 1.6, 1, "rgba(255,255,255,.45)"); cx += 13; }
    else if (o === "theiere") { disque(g, cx + 4, base - 4, 4.6, 4, "#c77a3c"); rect(g, cx + 2.6, base - 9.2, 2.8, 1.6, "#a85f2c"); ligne(g, [[cx + 8, base - 5], [cx + 11, base - 8]], "#c77a3c", 1.2); g.strokeStyle = "#a85f2c"; g.lineWidth = .9; g.beginPath(); g.arc(cx - .6, base - 4, 2, Math.PI * .5, Math.PI * 1.5); g.stroke(); disque(g, cx + 2.6, base - 5.6, 1.4, 1, "rgba(255,240,200,.6)"); cx += 15; }
    else if (o === "tapis") { for (let k = 0; k < 3; k++) { rect(g, cx, base - 2.6 - k * 2.6, 12, 2.4, ["#b7553f", "#2d604c", "#d9a93f"][k]); rect(g, cx, base - 2.6 - k * 2.6, 12, .4, "rgba(255,255,255,.3)"); } cx += 15; }
    else if (o === "ourson") { disque(g, cx + 4, base - 4, 4, 4.4, "#a8703e"); disque(g, cx + 4, base - 10, 3.4, 3.2, "#a8703e"); disque(g, cx + 1.4, base - 12.6, 1.3, 1.3, "#a8703e"); disque(g, cx + 6.6, base - 12.6, 1.3, 1.3, "#a8703e"); disque(g, cx + 4, base - 9.2, 1.4, 1.1, "#e0b88a"); cx += 12; }
    else if (o === "trophee") { poly(g, [[cx, base - 12], [cx + 8, base - 12], [cx + 6, base - 6], [cx + 2, base - 6]], "#e5bd4e"); rect(g, cx + 3.2, base - 6, 1.6, 3, "#c9a043"); rect(g, cx + 1, base - 3, 6, 3, "#5b3b24"); disque(g, cx + 2.4, base - 10.4, .9, 1.6, "rgba(255,255,230,.7)"); cx += 12; }
    else if (o === "chat") { disque(g, cx + 5, base - 2.6, 5.4, 2.8, "#c8743a"); disque(g, cx + 1, base - 4, 2.4, 2.1, "#c8743a"); poly(g, [[cx - .6, base - 5.4], [cx - .2, base - 7.6], [cx + 1, base - 5.6]], "#c8743a"); poly(g, [[cx + 2.6, base - 5.4], [cx + 2.4, base - 7.6], [cx + 1.2, base - 5.6]], "#c8743a"); ligne(g, [[cx + 10, base - 2], [cx + 12, base - 1], [cx + 9, base]], "#c8743a", 1); cx += 15; }
    else if (o === "vase") { disque(g, cx + 3.5, base - 5, 3.4, 5, "#2f6f9a"); rect(g, cx + 2.2, base - 11, 2.6, 2.4, "#2f6f9a"); disque(g, cx + 2.4, base - 6, .9, 2.4, "rgba(255,255,255,.45)"); cx += 11; }
    else if (o === "botte") { poly(g, [[cx, base - 12], [cx + 4, base - 12], [cx + 4, base - 3], [cx + 9, base - 2.4], [cx + 9, base], [cx, base]], "#6b3d22"); rect(g, cx + .6, base - 11.4, .7, 8, "rgba(255,220,180,.35)"); cx += 13; }
    cx += r() * 2;
  }
  // reflets dans la vitre
  g.fillStyle = "rgba(255,255,255,.22)";
  g.beginPath(); g.moveTo(x + l * .1, y + h); g.lineTo(x + l * .32, y); g.lineTo(x + l * .42, y); g.lineTo(x + l * .2, y + h); g.fill();
  g.fillStyle = "rgba(255,255,255,.12)";
  g.beginPath(); g.moveTo(x + l * .5, y + h); g.lineTo(x + l * .66, y); g.lineTo(x + l * .7, y); g.lineTo(x + l * .54, y + h); g.fill();
  g.fillStyle = lin(g, 0, y, 0, y + 4, [C.ombre(.4), C.ombre(0)]); g.fillRect(x, y, l, 4);
}

// ---------- 3. La boutique : devanture en bois peint, vitrine, auvent, étage enduit ----------
function boutique(g) {
  const x0 = 118, x1 = 282, yw = 118, D = 28;
  const anim = { fumees: [], lueurs: [], chat: null };
  ombreSol(g, x1, SOL - yw, D, .3);
  flanc(g, x1, yw - 4, SOL, D, (x, y, l, h) => enduit(g, x, y, l, h, "#ddb197", 72, { eclats: 0 }));
  enduit(g, x0, yw, x1 - x0, SOL - yw, "#e8c2a4", 71, { eclats: 2 });
  lumiereFacade(g, x0, yw, x1, SOL);
  // bandeau de pierre entre les étages
  rect(g, x0 - 1, 164, x1 - x0 + 2, 4, "#e9dfc8"); rect(g, x0 - 1, 164, x1 - x0 + 2, .6, "rgba(255,255,255,.6)"); rect(g, x0, 168, x1 - x0, 2.4, C.ombre(.25));
  // toit en tuiles canal + génoise
  const ex0 = x0 - 6, ex1 = x1 + 6, ey = yw - 4, h = 18;
  const toit = [[ex0, ey], [ex1, ey], prof(ex1, ey - h, 14), prof(ex0, ey - h, 14)];
  tuilesCanal(g, toit, ex0, ex1 + 12, ey - h - 6, ey, 73);
  clip(g, toit, () => { g.fillStyle = lin(g, 0, ey - h - 5, 0, ey, ["rgba(255,236,200,.2)", "rgba(70,30,30,.15)"]); g.fillRect(ex0, ey - 40, 200, 44); });
  const fa = prof(ex0, ey - h, 14), fb = prof(ex1, ey - h, 14);
  ligne(g, [fa, fb], "#a9573a", 2.4); ligne(g, [[ex1, ey], fb], "#b9643f", 1.6);
  // lucarne à fronton sur le toit
  const lx = 192, ly = ey - 15;
  rect(g, lx, ly, 16, 14, "#e9dfc8"); poly(g, [[lx - 2, ly], [lx + 8, ly - 7], [lx + 18, ly]], "#b9643f");
  fenetre(g, lx + 3.4, ly + 2.4, 9.2, 10, { appui: null, vitre: "ciel", bois: [2, 2], graine: 79 });
  genoise(g, x0 - 3, x1 + 3, ey);
  // étage : portes-fenêtres à balconnet + fenêtre centrale fleurie
  for (const x of [138, 240]) {
    fenetre(g, x, 126, 20, 34, { volets: C.voletSauge, graine: x, linteau: "#e9dfc8", appui: null, rideaux: true });
    // balconnet en fer forgé
    rect(g, x - 2, 152, 24, 1, "#2b2622");
    for (let k = 0; k <= 12; k++) ligne(g, [[x - 2 + k * 2, 152], [x - 2 + k * 2, 160]], "#2b2622", .45);
    for (let k = 0; k < 6; k++) { g.strokeStyle = "#2b2622"; g.lineWidth = .4; g.beginPath(); g.arc(x + 2 + k * 3.6, 156.5, 1.5, 0, Math.PI * 2); g.stroke(); }
    rect(g, x - 2.4, 160, 24.8, 1.2, "#2b2622");
  }
  fenetre(g, 190, 128, 20, 26, { graine: 74, linteau: "#e9dfc8", jardiniere: ["#e2453f", "#ffffff", "#f06a5a"], vitre: "ciel" });
  pot(g, 160.5, 152, 5, 5, "geranium", 7);
  // devanture en bois peint (sauge foncé) : bandeau doré, pilastres, soubassements
  const d0 = x0 + 4, d1 = x1 - 4;
  rect(g, d0 + 1.6, 171.6, d1 - d0, SOL - 171, C.ombre(.25));
  g.fillStyle = lin(g, 0, 170, 0, SOL, ["#2f6550", "#24503f"]); g.fillRect(d0, 170, d1 - d0, SOL - 170);
  rect(g, d0 - 2, 169, d1 - d0 + 4, 2, "#1e4335"); rect(g, d0 - 2, 169, d1 - d0 + 4, .5, "rgba(255,255,255,.25)");
  // bandeau et lettres dorées
  rect(g, d0 + 4, 172.6, d1 - d0 - 8, 11, "#1f4636");
  g.strokeStyle = C.laiton; g.lineWidth = .6; g.strokeRect(d0 + 5.2, 173.8, d1 - d0 - 10.4, 8.6);
  texte(g, "À NEUF !", 200, 178.4, 7.6, { or: true });
  texte(g, "restauration", 152, 178.4, 3.2, { couleur: "#d9c08a", italique: true, ombre: false });
  texte(g, "nettoyage", 248, 178.4, 3.2, { couleur: "#d9c08a", italique: true, ombre: false });
  for (const px of [d0, 226, d1 - 5]) { rect(g, px, 184, 5, SOL - 184, "#2a5c48"); rect(g, px, 184, .8, SOL - 184, "rgba(255,255,255,.18)"); rect(g, px + 4.2, 184, .8, SOL - 184, "rgba(0,0,0,.25)"); rect(g, px - .6, 184, 6.2, 2, "#1e4335"); }
  // vitrine et porte vitrée
  rect(g, d0 + 4.4, 187.4, 98.6, 30.6, "rgba(20,30,25,.6)");
  vitrine(g, d0 + 5, 188, 97, 29, ["tapis", "canard", "theiere", "chat", "vase", "ourson", "botte"], 75);
  for (const vx of [d0 + 37, d0 + 70]) rect(g, vx, 188, 1.2, 29, "#2a5c48");
  rect(g, d0 + 5, 217.4, 97, 8.6, "#2a5c48"); g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = .5;
  for (const sx of [d0 + 8, d0 + 40, d0 + 73]) g.strokeRect(sx, 219.2, 26, 5.2);
  rect(g, 232, 187.4, 39, 38.6, "rgba(20,30,25,.6)");
  g.fillStyle = lin(g, 0, 188, 0, SOL, ["#2f6550", "#24503f"]); g.fillRect(233, 188, 37, 38);
  g.fillStyle = lin(g, 0, 190, 0, 214, C.vitreChaude); g.fillRect(236.4, 191, 30.2, 23);
  g.fillStyle = "rgba(255,255,255,.2)"; g.beginPath(); g.moveTo(240, 214); g.lineTo(248, 191); g.lineTo(252, 191); g.lineTo(244, 214); g.fill();
  rect(g, 251, 191, 1, 35, "#24503f");
  g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = .5; g.strokeRect(236.4, 216.6, 12.6, 7); g.strokeRect(253.6, 216.6, 12.6, 7);
  disque(g, 249, 208, .8, .8, C.laiton); disque(g, 253, 208, .8, .8, C.laiton);
  // pancarte « Ouvert » suspendue
  ligne(g, [[240.6, 192], [244, 195], [247.4, 192]], "#3b2618", .3);
  rect(g, 239, 195, 10, 4.6, "#f4ead2"); texte(g, "Ouvert", 244, 197.4, 2.6, { couleur: C.sauge, ombre: false, italique: true });
  // auvent rayé sur la vitrine
  auvent(g, d0 + 3, d0 + 104, 185, 8);
  // lanternes sur les pilastres et enseigne-drapeau au canard doré
  anim.lueurs.push({ ...lanterne(g, d0 + 2.5, 190, -1), r: 9 }, { ...lanterne(g, d1 - 2.5, 190, 1), r: 9 });
  ligne(g, [[x1, 136], [x1 + 10, 136]], "#2b2622", .9); ligne(g, [[x1, 141], [x1 + 6, 136]], "#2b2622", .5);
  ligne(g, [[x1 + 8.2, 136], [x1 + 8.2, 139]], "#2b2622", .4);
  disque(g, x1 + 8.6, 146, 5.2, 7, "#1f4636"); g.strokeStyle = C.laiton; g.lineWidth = .7; g.beginPath(); g.ellipse(x1 + 8.6, 146, 4.4, 6.2, 0, 0, Math.PI * 2); g.stroke();
  disque(g, x1 + 9.6, 147.8, 2.4, 1.8, C.or); disque(g, x1 + 7.8, 145, 1.5, 1.5, C.or); poly(g, [[x1 + 6.4, 145], [x1 + 5, 145.5], [x1 + 6.4, 146]], "#e07a2a");
  // pots de buis
  pot(g, 224, 216, 7, 10, "buis", 5); pot(g, 273, 216, 7, 10, "buis", 6);
  ombrePied(g, x0, x1, SOL, 4, .3);
  return anim;
}

// ---------- 4. L'atelier de quartier : brique, verrière d'atelier, porte cochère ouverte ----------
function atelierQuartier(g) {
  const x0 = 96, x1 = 304, yw = 100, D = 22;
  const anim = { fumees: [], lueurs: [], guirlande: [], chat: null };
  ombreSol(g, x1, SOL - yw, D, .3);
  flanc(g, x1, yw - 6, SOL, D, (x, y, l, h) => briques(g, x, y, x + l, y + h, 82));
  briques(g, x0, yw, x1, SOL, 81);
  lumiereFacade(g, x0, yw, x1, SOL);
  // toit en sheds (dents de scie) : versants de zinc et verrières d'atelier qui reflètent le ciel
  for (let i = 2; i >= 0; i--) {
    const d = 2 + i * 9, h = 11;
    const a = prof(x0 - 3, yw - 7, d), b = prof(x1 + 3, yw - 7, d);
    const c = prof(x1 + 3, yw - 7, d + 9), e = prof(x0 - 3, yw - 7, d + 9);
    poly(g, [[a[0], a[1] - h], [b[0], b[1] - h], c, e], lin(g, 0, a[1] - h, 0, c[1], ["#a9b3b9", "#7d8890"]));
    for (let x = x0; x < x1; x += 5) ligne(g, [[x + d * .6, a[1] - h], [x + (d + 9) * .6, e[1]]], "rgba(255,255,255,.22)", .4);
    poly(g, [a, b, [b[0], b[1] - h], [a[0], a[1] - h]], lin(g, 0, a[1] - h, 0, a[1], ["#eef4f2", "#b4cdd6", "#86a6b4"]));
    for (let x = a[0] + 5; x < b[0]; x += 5.2) ligne(g, [[x, a[1]], [x, a[1] - h]], "#46525c", .45);
    g.fillStyle = "rgba(255,255,255,.4)";
    for (let k = 0; k < 4; k++) { const rx = a[0] + 20 + k * 52 + i * 9; poly(g, [[rx, a[1]], [rx + 4, a[1] - h], [rx + 7, a[1] - h], [rx + 3, a[1]]], g.fillStyle); }
    ligne(g, [[a[0], a[1] - h], [b[0], b[1] - h]], "#5d6870", .9);
  }
  pierreTaille(g, x0 - 4, yw - 7, x1 + 4, yw + 2, 83, { assise: 20, base: "#e6d9bd" });
  rect(g, x0 - 4, yw - 7, x1 - x0 + 8, .6, "rgba(255,255,255,.6)");
  for (let x = x0; x < x1; x += 7) rect(g, x, yw + 2, 4, 2, "#d8c9ab");
  rect(g, x0, yw + 4, x1 - x0, 4, C.ombre(.25));
  // étage : quatre fenêtres à volets, jardinières
  for (const [i, x] of [112, 160, 216, 264].entries()) {
    fenetre(g, x, 113, 22, 28, { volets: C.voletSauge, graine: 90 + i, linteau: "#e6d9bd", appui: "#e6d9bd", rideaux: i % 2 === 0, vitre: i === 1 ? "chaude" : "ciel", jardiniere: i % 2 ? ["#e2453f", "#ffffff"] : null });
  }
  // bandeau de pierre et grande enseigne peinte sur la brique (« ghost sign » bien entretenu)
  rect(g, x0, 148, x1 - x0, 3.6, "#e6d9bd"); rect(g, x0, 148, x1 - x0, .6, "rgba(255,255,255,.6)"); rect(g, x0, 151.6, x1 - x0, 2, C.ombre(.25));
  g.save(); g.globalAlpha = .92;
  rect(g, 120, 155, 160, 12.4, "rgba(34,68,58,.85)");
  g.strokeStyle = "rgba(244,236,216,.8)"; g.lineWidth = .6; g.strokeRect(121.6, 156.6, 156.8, 9.2);
  texte(g, "ATELIER  À NEUF !", 200, 161.6, 7.6, { couleur: "#f4ecd8", ombre: false });
  g.restore();
  // verrière d'atelier (gauche) : cadre acier, petits carreaux, établi et suspensions allumées
  const vx = 106, vy = 180, vl = 90, vh = 40;
  rect(g, vx - 3, vy - 3.4, vl + 6, 3.4, "#e6d9bd");
  rect(g, vx - 1.2, vy - 1, vl + 2.4, vh + 2, "rgba(40,25,25,.6)");
  g.fillStyle = lin(g, 0, vy, 0, vy + vh, ["#ffe3a0", "#f2b868", "#c97c42"]); g.fillRect(vx, vy, vl, vh);
  clipRect(g, vx, vy, vl, vh, () => {
    // intérieur : étagères, établi, objets en cours de restauration
    rect(g, vx, vy + 10, vl, .9, "rgba(110,60,30,.5)");
    for (let k = 0; k < 9; k++) disque(g, vx + 6 + k * 9.4, vy + 8, 2 + (k % 3) * .6, 2.4, ["rgba(120,60,30,.4)", "rgba(60,90,120,.35)", "rgba(150,110,40,.4)"][k % 3]);
    rect(g, vx, vy + vh - 11, vl, 2.4, "#7a4a2a");
    for (const lx of [vx + 4, vx + vl - 8]) rect(g, lx, vy + vh - 9, 2, 9, "#5b3b24");
    rect(g, vx + 26, vy + vh - 17, 16, 6, "#b7553f"); rect(g, vx + 50, vy + vh - 18, 8, 7, "#c77a3c");
    for (const sx of [vx + 22, vx + 46, vx + 70]) {
      ligne(g, [[sx, vy], [sx, vy + 12]], "rgba(40,30,25,.7)", .4);
      poly(g, [[sx - 3, vy + 15], [sx + 3, vy + 15], [sx + 1.6, vy + 12], [sx - 1.6, vy + 12]], "#2f4a40");
      g.fillStyle = rad(g, sx, vy + 16, 0, 12, ["rgba(255,248,215,.85)", "rgba(255,240,190,0)"]); g.fillRect(sx - 12, vy + 14, 24, 14);
      anim.lueurs.push({ x: sx, y: vy + 16, r: 5, interieur: true });
    }
    g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath(); g.moveTo(vx + 10, vy + vh); g.lineTo(vx + 30, vy); g.lineTo(vx + 40, vy); g.lineTo(vx + 20, vy + vh); g.fill();
    g.fillStyle = lin(g, 0, vy, 0, vy + 5, [C.ombre(.45), C.ombre(0)]); g.fillRect(vx, vy, vl, 5);
  });
  for (let k = 1; k < 6; k++) rect(g, vx + k * vl / 6 - .4, vy, .8, vh, "#2f3a3c");
  for (let k = 1; k < 4; k++) rect(g, vx, vy + k * vh / 4 - .4, vl, .8, "#2f3a3c");
  g.strokeStyle = "#2f3a3c"; g.lineWidth = 1.4; g.strokeRect(vx, vy, vl, vh);
  rect(g, vx - 2.4, vy + vh, vl + 4.8, 2.4, "#e6d9bd"); rect(g, vx - 2.4, vy + vh, vl + 4.8, .5, "rgba(255,255,255,.5)");
  // porte cochère cintrée : un battant ouvert sur l'atelier éclairé
  const px = 210, pl = 84, py = 181;
  g.fillStyle = "#e6d9bd"; g.beginPath(); g.moveTo(px - 3, SOL); g.lineTo(px - 3, py); g.quadraticCurveTo(px + pl / 2, py - 12, px + pl + 3, py); g.lineTo(px + pl + 3, SOL); g.fill();
  const baie = new Path2D(); baie.moveTo(px, SOL); baie.lineTo(px, py + 2); baie.quadraticCurveTo(px + pl / 2, py - 8, px + pl, py + 2); baie.lineTo(px + pl, SOL); baie.closePath();
  g.save(); g.clip(baie);
  g.fillStyle = lin(g, 0, py - 8, 0, SOL, ["#f6cf86", "#e9a85c", "#b9733e"]); g.fillRect(px, py - 10, pl, 70);
  // intérieur : établi, tapis tendu sur un cadre, lampe d'atelier
  rect(g, px + 6, py + 14, 30, 22, "#7a4a2a"); rect(g, px + 7.4, py + 15.4, 27.2, 19.2, "#c7623f");
  clipRect(g, px + 7.4, py + 15.4, 27.2, 19.2, () => { for (let k = 0; k < 6; k++) rect(g, px + 7.4, py + 17 + k * 3.4, 27.2, 1.2, k % 2 ? "#e8c27a" : "#2d604c"); });
  rect(g, px + 4, py + 38, 44, 2.6, "#6b4128"); rect(g, px + 7, py + 40, 2, 10, "#5b3b24"); rect(g, px + 42, py + 40, 2, 10, "#5b3b24");
  disque(g, px + 34, py + 36, 3, 2, "#f2c230");
  ligne(g, [[px + 22, py - 4], [px + 22, py + 6]], "rgba(40,30,25,.7)", .4);
  poly(g, [[px + 18, py + 9], [px + 26, py + 9], [px + 24, py + 6], [px + 20, py + 6]], "#2f4a40");
  g.fillStyle = rad(g, px + 22, py + 12, 0, 22, ["rgba(255,250,220,.8)", "rgba(255,240,190,0)"]); g.fillRect(px, py - 10, pl, 60);
  anim.lueurs.push({ x: px + 22, y: py + 10, r: 7, interieur: true });
  // battant droit fermé (planches peintes, écharpe), battant gauche ouvert vers l'intérieur (vu de profil)
  planches(g, px + pl / 2, py - 8, px + pl, SOL, { graine: 84, largeur: 6, teintes: ["#2f6550", "#2a5c48", "#336a54"] });
  ligne(g, [[px + pl / 2 + 2, SOL - 4], [px + pl - 2, py + 14]], "#24503f", 2.2);
  ligne(g, [[px + pl / 2, py + 10], [px + pl, py + 10]], "#24503f", 2); ligne(g, [[px + pl / 2, SOL - 8], [px + pl, SOL - 8]], "#24503f", 2);
  poly(g, [[px, py + 2], [px + 9, py + 6], [px + 9, SOL - 3], [px, SOL]], "#24503f");
  rect(g, px + pl / 2, py - 8, 1, 60, "rgba(0,0,0,.35)");
  g.fillStyle = lin(g, 0, py - 8, 0, py + 4, [C.ombre(.45), C.ombre(0)]); g.fillRect(px, py - 10, pl, 14);
  g.restore();
  // claveaux de brique de l'arc
  for (let k = 0; k <= 12; k++) {
    const t = k / 12, bx = px - 1.5 + (pl + 3) * t, by = py - 1 - Math.sin(Math.PI * t) * 9;
    disque(g, bx, by, 2.2, 1.4, k % 2 ? "#b45a3d" : "#a64f36", Math.atan2(-Math.cos(Math.PI * t) * 9 * Math.PI, pl) );
  }
  // lumière qui déborde sur le trottoir (dessinée aussi au sol par rue.js : anim.flaqueLumiere)
  anim.flaqueLumiere = { x0: px + 4, x1: px + pl / 2 + 6 };
  // gouttière, lanternes, guirlande lumineuse entre les fenêtres
  rect(g, x0 + 1.4, yw + 4, 2.4, SOL - yw - 4, "#8a959b"); rect(g, x0 + 1.4, yw + 4, .7, SOL - yw - 4, "rgba(255,255,255,.4)");
  for (let y = yw + 20; y < SOL; y += 30) rect(g, x0 + .8, y, 3.6, 1.6, "#6d777d");
  anim.lueurs.push({ ...lanterne(g, 205, 186, -1), r: 9 });
  const pts = [];
  for (let k = 0; k <= 20; k++) { const x = 104 + k * 9.8; pts.push([x, 112 + Math.sin(Math.PI * ((k % 5) / 5)) * 3.6]); }
  ligne(g, pts, "rgba(40,30,30,.8)", .35);
  pts.forEach(([x, y], k) => { disque(g, x, y + 1.2, .8, 1, "#fff0b0"); anim.guirlande.push({ x, y: y + 1.2, k }); });
  // vélo cargo de l'atelier ? (décoration achetable) — ici seulement une palette et un tapis qui sèche
  pot(g, 196, 216, 8, 10, "olivier", 8);
  ombrePied(g, x0, x1, SOL, 4, .32);
  return anim;
}

// Garde-corps en fer forgé (barreaux + volutes).
function ferForge(g, x0, x1, y, h) {
  rect(g, x0, y, x1 - x0, 1.1, "#24221f");
  rect(g, x0, y + h, x1 - x0, 1, "#24221f");
  for (let x = x0 + 1; x < x1; x += 2.2) ligne(g, [[x, y + 1], [x, y + h]], "#24221f", .45);
  for (let x = x0 + 3; x < x1 - 2; x += 8.8) {
    g.strokeStyle = "#24221f"; g.lineWidth = .5;
    g.beginPath(); g.arc(x, y + h / 2, h * .28, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(x + 4.4, y + h / 2, h * .16, 0, Math.PI * 2); g.stroke();
  }
}

// ---------- 5. La grande enseigne : pierre de taille, toit à la Mansart, devanture laquée et dorée ----------
function grandeEnseigne(g) {
  const x0 = 62, x1 = 338, yw = 96, D = 22;
  const anim = { fumees: [], lueurs: [], chat: null, enseigne: null };
  ombreSol(g, x1, SOL - yw + 30, D, .3);
  flanc(g, x1, yw - 4, SOL, D, (x, y, l, h) => pierreTaille(g, x, y, x + l, y + h, 92, { assise: 8 }));
  pierreTaille(g, x0, yw, x1, SOL, 91, { assise: 8, bloc: 24 });
  pierreTaille(g, x0, 164, x1, SOL, 93, { assise: 7, refends: true, base: "#e2d4b6" });
  lumiereFacade(g, x0, yw, x1, SOL);
  // toit à la Mansart : brisis d'ardoise, lucarnes, souches de cheminée, girouette au canard doré
  const ty = yw - 6, th = 30;
  const brisis = [[x0 - 2, ty], [x1 + 2, ty], prof(x1 - 4, ty - th, 8), prof(x0 + 6, ty - th, 8)];
  for (const [cx, w] of [[86, 14], [300, 14]]) {
    const cy = ty - th - 14;
    rect(g, cx, cy, w, 24, "#e2d4b6"); rect(g, cx, cy, 2, 24, "rgba(255,255,255,.3)");
    poly(g, [[cx + w, cy], prof(cx + w, cy, 6), prof(cx + w, cy + 22, 6), [cx + w, cy + 24]], "#c4b494");
    rect(g, cx - 1.4, cy - 2, w + 2.8, 2.4, "#cdbd9e");
    for (let k = 0; k < 3; k++) rect(g, cx + 2 + k * 4, cy - 5, 2.6, 3.4, "#b9643f");
    anim.fumees.push({ x: cx + 7, y: cy - 6, k: .45 });
  }
  ardoises(g, brisis, x0 - 4, x1 + 8, ty - th - 6, ty, 94);
  const t0 = prof(x0 + 6, ty - th, 8), t1 = prof(x1 - 4, ty - th, 8);
  poly(g, [t0, t1, prof(x1 - 4, ty - th - 4, 18), prof(x0 + 6, ty - th - 4, 18)], "#7c8792");
  ligne(g, [t0, t1], "#aeb8bf", 1.4);
  ligne(g, [[x1 + 2, ty], t1], "#aeb8bf", 1.2); ligne(g, [[x0 - 2, ty], t0], "#aeb8bf", 1.2);
  // girouette
  const gx = 205, gy = ty - th - 10;
  ligne(g, [[gx, gy + 6], [gx, gy - 16]], "#2b2622", .8);
  ligne(g, [[gx - 5, gy - 2], [gx + 5, gy - 2]], "#2b2622", .5);
  disque(g, gx + 1.6, gy - 19, 4, 2.8, C.or); disque(g, gx - 1.6, gy - 22, 2.2, 2.2, C.or); poly(g, [[gx - 3.6, gy - 22], [gx - 6, gy - 21.4], [gx - 3.6, gy - 20.8]], "#c97a2a");
  disque(g, gx + 2, gy - 20, 1.6, .8, "rgba(255,255,230,.6)");
  for (const lx of [112, 182, 252]) {
    const ly = ty - 22;
    poly(g, [[lx - 2, ly + 2], [lx + 11, ly - 6], [lx + 24, ly + 2]], "#e2d4b6");
    rect(g, lx, ly + 2, 22, 18, "#e8dcc2");
    fenetre(g, lx + 5, ly + 4, 12, 14, { arc: true, appui: null, vitre: "ciel", bois: [2, 3], graine: lx, cadre: "#f4ecd8" });
    poly(g, [[lx - 3, ly + 2.4], [lx + 11, ly - 6.6], [lx + 25, ly + 2.4], [lx + 25, ly + 3.6], [lx + 11, ly - 5.2], [lx - 3, ly + 3.6]], "#7c8792");
  }
  // corniche moulurée
  rect(g, x0 - 4, ty, x1 - x0 + 8, 4, "#efe5cf"); rect(g, x0 - 4, ty, x1 - x0 + 8, .7, "#fffaf0");
  for (let x = x0 - 2; x < x1 + 2; x += 5) rect(g, x, ty + 4, 3, 2.2, "#e2d4b6");
  rect(g, x0, ty + 6.2, x1 - x0, 3, C.ombre(.25));
  // 3e étage : fenêtres à balconnets ; 2e étage : portes-fenêtres et balcon filant
  const cols = [80, 128, 176, 224, 272, 312].map(x => x - 4);
  for (const [i, x] of cols.entries()) {
    fenetre(g, x, 106, 18, 24, { graine: 120 + i, linteau: "#efe5cf", appui: "#efe5cf", vitre: i === 2 ? "chaude" : "ciel", rideaux: true, cadre: "#f8f2e4" });
    ferForge(g, x - 1, x + 19, 124, 6);
    fenetre(g, x, 138, 18, 28, { graine: 130 + i, linteau: "#efe5cf", appui: null, vitre: i % 2 ? "chaude" : "ciel", rideaux: true, cadre: "#f8f2e4" });
    if (i === 1 || i === 4) jardiniereFleurs(g, x, 165, 18, ["#e2453f", "#ffffff", "#f4a3b4"], i);
  }
  // consoles et balcon filant
  rect(g, x0 + 4, 166, x1 - x0 - 8, 2.2, "#efe5cf"); rect(g, x0 + 4, 168.2, x1 - x0 - 8, 1.6, C.ombre(.3));
  ferForge(g, x0 + 6, x1 - 6, 158, 8);
  // devanture laquée vert sapin : bandeau d'enseigne lumineux, trois arcades vitrées
  const d0 = x0 + 6, d1 = x1 - 6;
  rect(g, d0 + 2, 172.5, d1 - d0, SOL - 172, C.ombre(.25));
  g.fillStyle = lin(g, 0, 171, 0, SOL, ["#28503f", "#1d3d31"]); g.fillRect(d0, 171, d1 - d0, SOL - 171);
  rect(g, d0 - 2, 170, d1 - d0 + 4, 2.2, "#163128"); rect(g, d0 - 2, 170, d1 - d0 + 4, .5, "rgba(255,255,255,.3)");
  rect(g, d0 + 30, 173, d1 - d0 - 60, 12, "#163128");
  g.strokeStyle = C.laiton; g.lineWidth = .8; g.strokeRect(d0 + 31.5, 174.5, d1 - d0 - 63, 9);
  texte(g, "À NEUF !", 200, 179.6, 9, { or: true });
  texte(g, "maison fondée en 2026", 200, 186.6, 2.8, { couleur: "#d9c08a", italique: true, ombre: false });
  anim.enseigne = { x: 200, y: 179.6, l: 44, h: 9 };
  for (let k = 0; k < 14; k++) disque(g, d0 + 34 + k * ((d1 - d0 - 68) / 13), 173.8, .5, .5, "#fff3c0");
  const arcade = (ax, al, porte) => {
    const ay = 192;
    const fl = Math.min(al / 2, 9); // arc surbaissé (plein cintre pour la porte)
    const forme = new Path2D(); forme.moveTo(ax, SOL - 7); forme.lineTo(ax, ay + fl);
    if (porte) forme.arc(ax + al / 2, ay + al / 2, al / 2, Math.PI, 0); else forme.quadraticCurveTo(ax + al / 2, ay - fl, ax + al, ay + fl);
    forme.lineTo(ax + al, SOL - 7); forme.closePath();
    g.save(); g.translate(-1.2, -1); g.fillStyle = "rgba(10,20,15,.6)"; g.fill(forme); g.restore();
    g.save(); g.clip(forme);
    if (porte) {
      g.fillStyle = lin(g, 0, ay, 0, SOL, C.vitreChaude); g.fillRect(ax, ay, al, 40);
      rect(g, ax + al / 2 - .6, ay, 1.2, 40, "#163128");
      g.fillStyle = rad(g, ax + al / 2, ay + 14, 0, 20, ["rgba(255,250,225,.7)", "rgba(255,250,225,0)"]); g.fillRect(ax, ay, al, 40);
      disque(g, ax + al / 2 - 2.4, 212, .9, .9, C.laiton); disque(g, ax + al / 2 + 2.4, 212, .9, .9, C.laiton);
    } else vitrine(g, ax, ay, al, SOL - 7 - ay, porte === false ? ["trophee", "canard", "theiere", "ourson"] : ["vase", "tapis", "botte", "canard"], ax);
    g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.moveTo(ax + 4, SOL); g.lineTo(ax + 16, ay); g.lineTo(ax + 22, ay); g.lineTo(ax + 10, SOL); g.fill();
    g.restore();
    g.strokeStyle = C.laiton; g.lineWidth = .9; g.stroke(forme);
    rect(g, ax, SOL - 7, al, 7, "#1d3d31"); g.strokeStyle = "rgba(217,169,63,.6)"; g.lineWidth = .5; g.strokeRect(ax + 2, SOL - 5.6, al - 4, 4.2);
  };
  arcade(d0 + 10, 70, false); arcade(185, 30, true); arcade(d1 - 80, 70, null);
  // auvents vert sapin à franges dorées sur les vitrines
  auvent(g, d0 + 8, d0 + 82, 189, 7, ["#24503f", "#1d3d31"]);
  auvent(g, d1 - 82, d1 - 8, 189, 7, ["#24503f", "#1d3d31"]);
  for (const [a, b] of [[d0 + 8, d0 + 82], [d1 - 82, d1 - 8]]) for (let x = a; x < b; x += 2) disque(g, x, 199.6, .5, .5, C.laiton);
  // lanternes en laiton, buis taillés en boule, tapis d'entrée
  anim.lueurs.push({ ...lanterne(g, 182, 194, -1, "#3a2c1a"), r: 10 }, { ...lanterne(g, 218, 194, 1, "#3a2c1a"), r: 10 });
  pot(g, 170, 214, 9, 12, "buis", 9); pot(g, 221, 214, 9, 12, "buis", 10);
  poly(g, [[184, SOL], [216, SOL], [214, SOL - 1.6], [186, SOL - 1.6]], "#7a2e2a");
  // drapeaux aux angles du toit
  for (const [fx, s] of [[x0 + 4, -1], [x1 - 2, 1]]) {
    ligne(g, [[fx, ty], [fx + s * 8, ty - 30]], "#2b2622", .8);
    const bx = fx + s * 8, by = ty - 30;
    poly(g, [[bx, by], [bx + s * 14, by + 3], [bx + s * 13, by + 6], [bx + s * 15, by + 9], [bx, by + 8]], C.sauge);
    disque(g, bx + s * 6, by + 4.4, 1.6, 1.3, C.or);
  }
  ombrePied(g, x0, x1, SOL, 4, .32);
  return anim;
}

export const BATIMENTS = { 1: cabane, 2: maisonnette, 3: boutique, 4: atelierQuartier, 5: grandeEnseigne };
// Largeur de chaque bâtiment (pour l'ombre et le cadrage du dézoom).
export const EMPRISE = { 1: [158, 242, 128], 2: [136, 264, 96], 3: [118, 282, 82], 4: [96, 304, 72], 5: [62, 338, 40] };

