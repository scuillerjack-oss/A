// La rue et l'atelier aux 5 niveaux (0.7.0, idée de Jack ; entièrement redessinés en 0.11.0) :
// cabane, maisonnette, boutique, atelier de quartier, grande enseigne, dans une petite rue provençale
// en fin d'après-midi. Repère 400 × 300.
//
// Rendu en trois plans pour la parallaxe du dézoom : ciel (presque fixe), collines et village au loin,
// puis la rue elle-même. Chaque plan est peint UNE fois dans une image en cache (le décor est riche :
// briques, tuiles, planches…), et seuls les éléments vivants sont dessinés à chaque image :
// nuages, oiseaux, fumées, lueurs des lanternes, guirlande, queue du chat, décorations achetées.
import { W, H } from "./peinture.js";
import {
  C, alea, poly, rect, ligne, disque, lin, rad, clip, polyFlou, taches, feuillage, echelle, grainPapier, prof
} from "./rue-pinceaux.js";
import { BATIMENTS, SOL, terrain, voisins } from "./rue-batiments.js";

const BORD = 246;              // bord du trottoir ; en dessous, la rue pavée

// ---------- Plan 1 : ciel ----------
function peindreCiel(g) {
  g.fillStyle = lin(g, 0, 0, 0, 230, [[0, "#86b4cf"], [.45, "#b9d3dc"], [.78, "#ecdcc0"], [1, "#f6d3a4"]]);
  g.fillRect(0, 0, W, H);
  // soleil bas, hors champ en haut à gauche : grand halo chaud
  g.fillStyle = rad(g, 30, 40, 0, 260, [[0, "rgba(255,240,200,.75)"], [.25, "rgba(255,226,170,.35)"], [1, "rgba(255,226,170,0)"]]);
  g.fillRect(0, 0, W, H);
}

// ---------- Plan 2 : collines et village au loin (perspective atmosphérique) ----------
function peindreLointain(g) {
  const r = alea(3);
  // collines (le mont lointain, violet poudré)
  g.fillStyle = lin(g, 0, 120, 0, 210, ["#b9b2c9", "#cdbfc6"]);
  g.beginPath(); g.moveTo(-40, 210);
  for (let x = -40; x <= 440; x += 10) g.lineTo(x, 150 - Math.sin(x * .011 + 1.2) * 22 - Math.sin(x * .031) * 7);
  g.lineTo(440, 210); g.closePath(); g.fill();
  g.fillStyle = lin(g, 0, 150, 0, 210, ["#a9b2a4", "#c3c2ae"]);
  g.beginPath(); g.moveTo(-40, 210);
  for (let x = -40; x <= 440; x += 8) g.lineTo(x, 172 - Math.sin(x * .02 + 3) * 9 - Math.sin(x * .053) * 3);
  g.lineTo(440, 210); g.closePath(); g.fill();
  // village : toits de tuiles délavés, clocher à campanile, cyprès
  const toits = ["#c79b86", "#c9a38e", "#bf9580", "#cfae98"], murs = ["#e3cfb6", "#dcc6ad", "#e8d6be"];
  for (let x = -30; x < 430;) {
    const l = 16 + r() * 22, h = 14 + r() * 20, y = 196 - h;
    rect(g, x, y, l, h + 20, murs[Math.floor(r() * 3)]);
    poly(g, [[x - 2, y], [x + l / 2, y - 6 - r() * 3], [x + l + 2, y]], toits[Math.floor(r() * 4)]);
    for (let k = 0; k < l / 8; k++) rect(g, x + 3 + k * 7, y + 5, 2.4, 3.4, "rgba(120,110,120,.35)");
    x += l - 2;
  }
  // clocher
  const cx = 248;
  rect(g, cx, 132, 13, 66, "#dcc4a8"); rect(g, cx + 9, 132, 4, 66, "rgba(120,100,110,.15)");
  g.strokeStyle = "#8b8087"; g.lineWidth = .6;
  g.beginPath(); g.moveTo(cx + 1, 132); g.bezierCurveTo(cx + 1, 118, cx + 12, 118, cx + 12, 132); g.stroke();
  g.beginPath(); g.moveTo(cx + 6.5, 120); g.lineTo(cx + 6.5, 112); g.stroke();
  disque(g, cx + 6.5, 127, 2.2, 2.6, "#9a8c86");
  rect(g, cx + 3, 146, 7, 9, "rgba(110,95,105,.4)"); disque(g, cx + 6.5, 146, 3.5, 2.2, "rgba(110,95,105,.4)");
  for (const [x, h] of [[30, 30], [40, 22], [176, 34], [330, 26], [341, 18]]) {
    g.fillStyle = "#9aa596"; g.beginPath(); g.ellipse(x, 196 - h / 2, 3.2, h / 2, 0, 0, Math.PI * 2); g.fill();
  }
  // brume de chaleur qui fond le village dans le ciel
  g.fillStyle = lin(g, 0, 110, 0, 205, ["rgba(246,220,186,0)", "rgba(246,220,186,.55)"]);
  g.fillRect(-40, 110, 480, 100);
}

// ---------- Plan 3 : la rue (trottoir de pierre, pavés), le terrain, les voisins, l'atelier ----------
function peindreSol(g) {
  const r = alea(17);
  // trottoir : dalles de pierre calcaire, joints dans le sens de la profondeur
  g.fillStyle = lin(g, 0, SOL - 6, 0, BORD, ["#cdbb9b", "#dccbab"]); g.fillRect(-20, SOL - 6, W + 40, BORD - SOL + 6);
  for (let x = -40, i = 0; x < W + 20; x += 21 + r() * 6, i++) {
    const p = [[x, BORD - 4], [x + 20, BORD - 4], prof(x + 20, BORD - 4, 41), prof(x, BORD - 4, 41)];
    poly(g, p, ["#d9c8a8", "#d2c09e", "#dfcfb0", "#cfbc99"][i % 4]);
    ligne(g, [[x, BORD - 4], prof(x, BORD - 4, 41)], "rgba(110,90,70,.35)", .45);
  }
  ligne(g, [[-20, 234], [W + 20, 234]], "rgba(110,90,70,.3)", .45);
  taches(g, 0, SOL, W, BORD - SOL, 60, ["#b8a383", "#efe2c6"], 18, [2, 8], [.08, .16]);
  // bordure de trottoir en granit et caniveau
  rect(g, -20, BORD - 4, W + 40, 2.4, "#e7dcc6"); rect(g, -20, BORD - 1.6, W + 40, 3.4, "#a99c86");
  rect(g, -20, BORD + 1.8, W + 40, 1.2, C.ombre(.35));
  // rue pavée : rangées qui grandissent vers le bas (perspective), pavés arrondis éclairés en haut à gauche
  rect(g, -20, BORD + 3, W + 40, H - BORD, "#6d655c");
  let y = BORD + 3, h = 2.1, n = 0;
  while (y < H + 4) {
    for (let x = -20 - r() * h * 2; x < W + 20;) {
      const l = h * (1.3 + r() * .7);
      const t = ["#b0a493", "#a6998a", "#b8ab98", "#9c9082", "#bfb19c", "#a8957c", "#9a8f86"][Math.floor(r() * 7)];
      g.fillStyle = t;
      g.beginPath(); g.roundRect?.(x, y + (r() - .5) * .3, l, h, h * .42) ?? g.rect(x, y, l, h); g.fill();
      rect(g, x + h * .3, y + .25, l - h * .6, h * .2, "rgba(255,245,225,.35)");
      rect(g, x + h * .3, y + h * .8, l - h * .6, h * .16, "rgba(40,30,30,.22)");
      x += l + .45 + r() * .3;
    }
    y += h + .45; h *= 1.055; n++;
  }
  g.fillStyle = lin(g, 0, 0, W, 0, ["rgba(255,225,170,.12)", "rgba(255,225,170,0)", "rgba(60,40,70,.1)"]); g.fillRect(-20, BORD + 3, W + 40, H - BORD);
  // plaque d'égout en fonte, feuilles de platane tombées, deux pigeons
  disque(g, 300, 268, 11, 2.6, "#5d5650"); disque(g, 300, 267.6, 10, 2.2, "#6f675f");
  for (let k = -3; k <= 3; k++) ligne(g, [[300 + k * 2.6, 265.8], [300 + k * 2.6, 269.4]], "rgba(40,30,30,.35)", .4);
  for (let i = 0; i < 18; i++) {
    const fx = 230 + r() * 170, fy = BORD + 4 + r() * 50;
    disque(g, fx, fy, 1.6, .7, ["#c9a052", "#b7863e", "#9c8a4a", "#d8b264"][i % 4], r() * 3);
  }
  for (const [px, py, s] of [[188, 262, 1], [197, 266, -1]]) {
    disque(g, px, py + 2.6, 3, .7, "rgba(40,30,40,.25)");
    disque(g, px, py, 2.8, 1.8, "#8e8e9a"); disque(g, px + s * 2.4, py - 1.8, 1.4, 1.3, "#7a7a88");
    disque(g, px - s * .4, py - .4, 1.4, .7, "#a8a8b4"); disque(g, px + s * 2.6, py - 1.2, .7, .5, "#7da08c");
    poly(g, [[px + s * 3.6, py - 1.9], [px + s * 4.6, py - 1.5], [px + s * 3.6, py - 1.3]], "#d9a36a");
    poly(g, [[px - s * 2.4, py - .4], [px - s * 4.4, py - 1.2], [px - s * 3.6, py + .8]], "#6e6e7c");
    ligne(g, [[px, py + 1.6], [px, py + 2.6]], "#c8705a", .4);
  }
  // une flaque qui reflète le ciel, et l'ombre douce du platane
  g.save(); g.beginPath(); g.ellipse(96, 282, 26, 5, 0, 0, Math.PI * 2); g.clip();
  g.fillStyle = lin(g, 0, 277, 0, 287, ["#d8e6ea", "#a8c4d0"]); g.fillRect(60, 270, 80, 20);
  rect(g, 70, 279, 50, .6, "rgba(255,255,255,.6)");
  g.restore();
  g.fillStyle = lin(g, 0, BORD + 3, 0, H, ["rgba(40,30,40,.18)", "rgba(40,30,40,0)", "rgba(40,30,40,.2)"]);
  g.fillRect(-20, BORD + 3, W + 40, H - BORD);
  // longue ombre d'une maison hors champ (soleil bas à gauche) qui traverse la rue en diagonale
  polyFlou(g, [[-20, BORD + 4], [70, BORD + 4], [150, H + 10], [-20, H + 10]], C.ombre(.26), 3);
}

// Platane au premier plan à droite : écorce en plaques, feuillage qui encadre la scène.
function platane(g) {
  const r = alea(23);
  const tronc = [[372, BORD - 2], [368, 200], [366, 150], [360, 110], [364, 104], [372, 148], [376, 104], [382, 100], [380, 150], [384, 200], [388, BORD - 2]];
  polyFlou(g, [[372, BORD - 1], [388, BORD - 1], [420, BORD + 6], [396, BORD + 8]], C.ombre(.25), 2);
  poly(g, tronc, "#b7b29a");
  clip(g, tronc, () => {
    taches(g, 356, 96, 36, 150, 70, ["#8f8a6e", "#d9d4bc", "#a2a183", "#c9c3a6", "#7c7a64"], 24, [2, 5], [.5, .8]);
    g.fillStyle = lin(g, 364, 0, 390, 0, ["rgba(255,240,210,.25)", "rgba(255,240,210,0)", "rgba(60,40,50,.35)"]); g.fillRect(356, 96, 40, 160);
  });
  // feuillage : grandes masses, lumière en haut à gauche, trous de ciel
  for (const [x, y, rx, ry, gr] of [[388, 40, 46, 34, 1], [350, 70, 30, 22, 2], [400, 96, 30, 24, 3], [362, 28, 30, 20, 4], [330, 48, 18, 14, 5]]) {
    feuillage(g, x, y, rx, ry, 300 + gr, ["#a9bd74", "#82a057", "#5f8246", "#43633a"], Math.round(rx * ry * .5));
  }
  for (let i = 0; i < 16; i++) disque(g, 340 + r() * 70, 20 + r() * 80, 1.6 + r() * 2, 1.4 + r() * 1.6, "rgba(220,232,230,.55)");
  // ombre tachetée sur le trottoir
  g.save(); g.globalAlpha = .18;
  for (let i = 0; i < 26; i++) disque(g, 300 + r() * 100, SOL + 2 + r() * 16, 3 + r() * 6, 1.2 + r() * 1.8, "#3a2434");
  g.restore();
}

// Éclairage d'ensemble : lumière chaude en haut à gauche, voile froid en bas à droite, vignettage.
function lumiere(g) {
  g.save();
  g.globalCompositeOperation = "soft-light";
  g.fillStyle = lin(g, 0, 0, W, H, ["rgba(255,214,150,.55)", "rgba(255,214,150,0)", "rgba(70,60,120,.35)"]);
  g.fillRect(0, 0, W, H);
  g.restore();
  g.fillStyle = rad(g, W / 2, H * .45, 160, 300, ["rgba(40,20,30,0)", "rgba(40,20,30,.22)"]);
  g.fillRect(0, 0, W, H);
}

// ---------- Caches ----------
const caches = new Map();
function cache(cle, largeur, hauteur, peindre) {
  const c0 = caches.get(cle);
  if (c0 && c0.width === largeur) return c0;
  if (caches.size > 8) caches.clear();
  const c = document.createElement("canvas");
  c.width = largeur; c.height = hauteur;
  const g = c.getContext("2d");
  g.scale(largeur / W, hauteur / H);
  c.anim = peindre(g) || {};
  caches.set(cle, c);
  return c;
}

// Mémoire (relecture 0.11.1) : un plan de rue pèse plusieurs Mo ; on ne garde que le niveau affiché et le suivant
// (pré-peint pour l'agrandissement), à la taille en cours. Les autres clés « rue-* » sont libérées.
function libererRues(niveau, px) {
  for (const cle of [...caches.keys()]) {
    const m = /^rue-(\d+)-(\d+)$/.exec(cle);
    if (m && ((+m[1] !== niveau && +m[1] !== niveau + 1) || +m[2] !== px)) caches.delete(cle);
  }
}

function planRue(niveau, px) {
  return cache(`rue-${niveau}-${px}`, px, Math.round(px * .75), g => {
    peindreSol(g);
    terrain(g);
    voisins(g);
    const anim = (BATIMENTS[niveau] || BATIMENTS[1])(g);
    if (anim.flaqueLumiere) { // la porte ouverte de l'atelier éclaire le trottoir
      const { x0, x1 } = anim.flaqueLumiere;
      g.save(); g.globalCompositeOperation = "screen";
      polyFlou(g, [[x0, SOL], [x1, SOL], [x1 + 14, BORD - 3], [x0 - 10, BORD - 3]], "rgba(255,200,120,.38)", 2.5);
      g.restore();
    }
    platane(g);
    lumiere(g);
    grainPapier(g, 0, 0, W, H, .07);
    return anim;
  });
}

// Pré-peint un niveau (à appeler avant un agrandissement pour éviter un à-coup).
export function preparerRue(g, niveau) {
  const px = Math.round(echelle(g) * W * 1.4);
  planRue(niveau, px);
}

// ---------- Éléments vivants ----------
let spritesNuages = null;
function nuages(g, t, decalage) {
  if (!spritesNuages) {
    spritesNuages = [0, 1, 2].map(i => {
      const c = document.createElement("canvas"); c.width = 360; c.height = 150;
      const cg = c.getContext("2d"); cg.scale(3, 3);
      const r = alea(60 + i);
      const bosses = Array.from({ length: 7 }, (_, k) => [20 + k * 9 + r() * 6, 30 - Math.sin(k / 6 * Math.PI) * (8 + r() * 6), 7 + r() * 6]);
      for (const [x, y, rr] of bosses) disque(cg, x + 1, y + 2.5, rr, rr * .8, "rgba(196,170,190,.55)");
      for (const [x, y, rr] of bosses) disque(cg, x, y, rr, rr * .8, "rgba(255,248,236,.95)");
      for (const [x, y, rr] of bosses) disque(cg, x - rr * .3, y - rr * .3, rr * .55, rr * .4, "rgba(255,255,255,.7)");
      cg.globalCompositeOperation = "source-atop";
      cg.fillStyle = lin(cg, 0, 22, 0, 42, ["rgba(236,206,200,0)", "rgba(214,176,184,.5)"]); cg.fillRect(0, 22, 120, 20);
      return c;
    });
  }
  for (const [i, x0, y, k] of [[0, 30, 34, 1], [1, 210, 18, .8], [2, 320, 62, .65], [0, 140, 76, .5]]) {
    const x = ((x0 + t * .006 * (k + .3) + decalage) % (W + 160)) - 120;
    g.globalAlpha = .9;
    g.drawImage(spritesNuages[i], x, y, 120 * k, 50 * k);
  }
  g.globalAlpha = 1;
}

function oiseaux(g, t) {
  const cycle = 22000, p = (t % cycle) / cycle;
  if (p > .45) return;
  for (let i = 0; i < 3; i++) {
    const x = -20 + p / .45 * 460 + i * 9, y = 70 - p * 30 + Math.sin(i * 2) * 5;
    const a = Math.sin(t / 90 + i * 2) * 1.6;
    ligne(g, [[x - 2.4, y - a], [x, y], [x + 2.4, y - a]], "rgba(70,60,70,.7)", .55);
  }
}

function fumee(g, { x, y, k = 1 }, t) {
  for (let i = 0; i < 7; i++) {
    const p = ((t / 4200) + i / 7) % 1;
    const px = x + Math.sin(p * 5 + i) * 2.2 + p * 16 * k, py = y - p * 40 * k;
    const rr = (1.6 + p * 7) * k;
    disque(g, px, py, rr, rr * .85, `rgba(238,232,228,${.42 * (1 - p) * Math.min(1, p * 6)})`);
  }
}

function vivants(g, anim, t) {
  for (const f of anim.fumees || []) fumee(g, f, t);
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const [i, l] of (anim.lueurs || []).entries()) {
    const k = .82 + .1 * Math.sin(t / 700 + i * 1.7) + .05 * Math.sin(t / 130 + i);
    g.fillStyle = rad(g, l.x, l.y, 0, l.r * (l.interieur ? 1.2 : 1.6), [[0, `rgba(255,214,140,${.55 * k})`], [.4, `rgba(255,190,110,${.18 * k})`], [1, "rgba(255,190,110,0)"]]);
    g.fillRect(l.x - l.r * 2, l.y - l.r * 2, l.r * 4, l.r * 4);
  }
  for (const b of anim.guirlande || []) {
    const allume = .55 + .45 * Math.sin(t / 400 + b.k * 1.9);
    g.fillStyle = rad(g, b.x, b.y, 0, 3.4, [[0, `rgba(255,225,150,${.7 * allume})`], [1, "rgba(255,225,150,0)"]]);
    g.fillRect(b.x - 4, b.y - 4, 8, 8);
  }
  if (anim.enseigne) {
    const e = anim.enseigne, k = .8 + .2 * Math.sin(t / 1100);
    g.fillStyle = rad(g, e.x, e.y, 0, e.l, [[0, `rgba(255,210,120,${.28 * k})`], [1, "rgba(255,210,120,0)"]]);
    g.fillRect(e.x - e.l, e.y - e.l * .6, e.l * 2, e.l * 1.2);
  }
  g.restore();
  if (anim.chat) {
    const { x, y, couleur } = anim.chat, q = Math.sin(t / 520) * 2.6;
    g.strokeStyle = couleur; g.lineWidth = 1; g.lineCap = "round";
    g.beginPath(); g.moveTo(x - 1.4, y + .6); g.quadraticCurveTo(x + 2 + q * .4, y + 1, x + 2.4 + q, y - 5); g.stroke();
  }
}

// ---------- Scène complète ----------
// g : contexte dont la transformation de base envoie le repère 400 × 300 sur toute la toile.
// options.zoom : 1 = plan large ; > 1 = rapproché sur la porte (dézoom animé, avec parallaxe).
// options.decorations : décorations achetées (dessinées dans le plan de la rue, elles suivent le zoom).
// options.apres(g, px) (0.13.0) : dessin supplémentaire dans le plan de la rue (décor d'événement), après les décorations.
export function dessinerRue(g, niveau, t = 0, { zoom = 1, decorations = null, apres = null } = {}) {
  const base = echelle(g);
  const plan = (f, peindre) => {
    const z = 1 + (zoom - 1) * f;
    g.save();
    g.translate(200, 212 + (zoom - 1) * 6 * f);
    g.scale(z, z);
    g.translate(-200, -212);
    peindre();
    g.restore();
  };
  const pxCiel = Math.round(base * W * .5);
  plan(.08, () => {
    g.drawImage(cache(`ciel-${pxCiel}`, pxCiel, Math.round(pxCiel * .75), peindreCiel), 0, 0, W, H);
    nuages(g, t, 0);
    oiseaux(g, t);
  });
  const pxLoin = Math.round(base * W * .8);
  plan(.35, () => g.drawImage(cache(`loin-${pxLoin}`, pxLoin, Math.round(pxLoin * .75), peindreLointainTransparent), 0, 0, W, H));
  const pxRue = Math.round(base * W * 1.4);
  libererRues(niveau, pxRue);
  const rue = planRue(niveau, pxRue);
  plan(1, () => {
    g.drawImage(rue, 0, 0, W, H);
    vivants(g, rue.anim, t);
    if (decorations?.length) dessinerDecorations(g, decorations, t);
    apres?.(g, pxRue);
  });
}

// Le plan lointain doit être transparent au-dessus des collines (le ciel est dessous).
function peindreLointainTransparent(g) { peindreLointain(g); }

// Éclat « pouf » de l'agrandissement (k de 0 à 1) : voile lumineux, nuage de poussière dorée, étoiles.
export function dessinerPouf(g, k) {
  const r = alea(5);
  const voile = Math.max(0, 1 - Math.abs(k - .4) / .4);
  g.fillStyle = `rgba(255,248,228,${.85 * voile})`;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) {
    const a = Math.PI + (i / 15) * Math.PI, d = 30 + k * (90 + r() * 50);
    const x = 200 + Math.cos(a) * d * 1.3, y = SOL - 4 + Math.sin(a) * d * .25 - k * 10;
    const rr = (8 + r() * 10) * (.6 + k);
    disque(g, x, y + 1, rr, rr * .7, `rgba(190,160,140,${.35 * (1 - k)})`);
    disque(g, x, y, rr, rr * .7, `rgba(250,242,226,${.92 * (1 - k)})`);
  }
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2, d = 20 + k * (80 + r() * 90);
    const x = 200 + Math.cos(a) * d, y = 150 + Math.sin(a) * d * .7;
    const s = (3 + r() * 4) * Math.sin(Math.PI * Math.min(1, k * 1.2));
    g.fillStyle = `rgba(255,226,140,${1 - k})`;
    g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
    g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill();
  }
}

// Évolution du bâtiment « façon Pokémon » (0.16.0) : `ev` vient de phaseEvolution (ui/evolution.js).
// Lueur blanche qui grossit depuis le bâtiment jusqu'à couvrir toute la scène, puis se retire en laissant des
// étincelles dorées autour du nouveau bâtiment.
const CENTRE_EVOLUTION = { x: 200, y: 178 };
export function dessinerEvolution(g, ev) {
  const { x, y } = CENTRE_EVOLUTION;
  if (ev.flash > 0) {
    g.save();
    // halo qui grossit : plein blanc au centre, bord doux ; au maximum il couvre tout
    const r = 40 + ev.rayon * 340;
    const gr = g.createRadialGradient(x, y, r * .15, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${ev.flash})`);
    gr.addColorStop(.6, `rgba(255,253,240,${ev.flash * .92})`);
    gr.addColorStop(1, `rgba(255,248,225,${ev.flash * (ev.rayon > .98 ? .9 : 0)})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    if (ev.flash > .9) { g.fillStyle = `rgba(255,255,255,${(ev.flash - .9) * 10})`; g.fillRect(0, 0, W, H); }
    g.restore();
  }
  if (ev.etincelles > 0 && ev.etincelles < 1) {
    const r = alea(11);
    const k = ev.etincelles;
    for (let i = 0; i < 22; i++) {
      const a = r() * Math.PI * 2, d = 26 + k * (60 + r() * 110);
      const ex = x + Math.cos(a) * d * 1.25, ey = y + Math.sin(a) * d * .75 - k * 14;
      const taille = (2.4 + r() * 4.2) * Math.sin(Math.PI * Math.min(1, k * 1.15));
      if (taille <= 0) continue;
      g.fillStyle = i % 3 ? `rgba(255,222,120,${1 - k})` : `rgba(255,255,255,${1 - k})`;
      g.beginPath(); g.moveTo(ex, ey - taille); g.quadraticCurveTo(ex, ey, ex + taille, ey); g.quadraticCurveTo(ex, ey, ex, ey + taille);
      g.quadraticCurveTo(ex, ey, ex - taille, ey); g.quadraticCurveTo(ex, ey, ex, ey - taille); g.fill();
    }
  }
}

// ---------- Décorations de la rue (0.9.0, repeintes en 0.11.0) : le puits de pièces de fin de partie ----------
// Chacune a une place fixe sur le trottoir (ou la petite place pavée au premier plan), devant tous les bâtiments.
const ombreDeco = (g, x, l, y = SOL + 2) => { g.save(); g.globalAlpha = .3; disque(g, x, y, l, l * .18, "#3a2434"); g.restore(); };
const DESSINS_DECO = {
  terrasse(g) { // parasol rayé, table ronde de bistrot et deux chaises cannées
    ombreDeco(g, 78, 22, 232);
    ligne(g, [[74, 232], [74, 176]], "#5a4a3a", 1.2);
    for (let k = 0; k < 8; k++) poly(g, [[74, 170], [54 + k * 5, 184 + Math.sin(k / 7 * Math.PI) * 1.6], [59 + k * 5, 184 + Math.sin((k + 1) / 7 * Math.PI) * 1.6]], k % 2 ? "#f4ecd8" : "#b7553f");
    g.fillStyle = lin(g, 0, 170, 0, 186, ["rgba(255,240,210,.25)", "rgba(60,30,40,.25)"]); poly(g, [[74, 170], [54, 184], [94, 184]], g.fillStyle);
    for (let k = 0; k < 8; k++) disque(g, 56.5 + k * 5, 185, 2.5, 1.4, k % 2 ? "#f4ecd8" : "#b7553f");
    disque(g, 74, 215, 9, 2.4, "#e9e2d2"); disque(g, 74, 214.6, 9, 2, "#f6f0e2");
    ligne(g, [[74, 216], [74, 230]], "#3a3a3a", 1); ligne(g, [[69, 231], [79, 231]], "#3a3a3a", 1);
    disque(g, 71, 213, 1.6, .9, "#fff"); disque(g, 77, 213, 1.2, 1.2, "#c77a3c");
    for (const [x, s] of [[58, -1], [90, 1]]) {
      ligne(g, [[x, 232], [x, 219], [x + s * 3, 207]], "#4a3a2a", 1.1); ligne(g, [[x + s * -5, 232], [x + s * -5, 220]], "#4a3a2a", 1.1);
      poly(g, [[x + s * -6, 219], [x + s, 219], [x + s, 221], [x + s * -6, 221]], "#c8a46a");
    }
  },
  velo(g) { // vélo de livraison vert sauge avec panier en osier
    ombreDeco(g, 106, 16, 229);
    for (const x of [96, 116]) {
      g.strokeStyle = "#2b2622"; g.lineWidth = 1.4; g.beginPath(); g.arc(x, 221, 7, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "rgba(200,200,200,.6)"; g.lineWidth = .3; for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(x, 221); g.lineTo(x + Math.cos(a) * 6.4, 221 + Math.sin(a) * 6.4); g.stroke(); }
    }
    ligne(g, [[96, 221], [104, 209], [114, 209], [116, 221], [104, 209], [106, 221], [96, 221]], C.sauge, 1.6);
    ligne(g, [[103, 207], [107, 207]], "#3b2618", 1.4);
    ligne(g, [[114, 209], [116, 202], [120, 202]], "#2b2622", 1.2);
    poly(g, [[116, 196], [127, 196], [125.4, 204], [117.6, 204]], "#c49a5c");
    for (let y = 197.5; y < 204; y += 1.6) ligne(g, [[116.6, y], [126.4, y]], "rgba(110,70,30,.5)", .35);
    disque(g, 121.6, 195, 3, 2, "#f2c230"); disque(g, 119.6, 193.4, 1.6, 1.6, "#f2c230");
  },
  jardinieres(g) { // bacs en bois avec lavande et géraniums
    for (const [x, gr] of [[132, 1], [268, 2]]) {
      ombreDeco(g, x + 2, 13, 231);
      ligne(g, [[x - 11, 230], [x - 9, 217]], "#6b4a30", 1);
      g.fillStyle = lin(g, x - 11, 0, x + 11, 0, ["#a37148", "#8a5a34", "#6b4428"]);
      poly(g, [[x - 11, 230], [x - 9.6, 217], [x + 9.6, 217], [x + 11, 230]], g.fillStyle);
      for (let y = 220; y < 230; y += 3.3) ligne(g, [[x - 10.4, y], [x + 10.4, y]], "rgba(50,30,15,.35)", .4);
      for (let k = 0; k < 4; k++) {
        const fx = x - 7 + k * 4.6;
        for (let i = 0; i < 7; i++) disque(g, fx + (i - 3) * .7, 215 - Math.abs(i - 3) * .3 - 3, .7, 2.4, ["#4f7d43", "#3f6b3c"][i % 2], (i - 3) * .15);
        for (let i = 0; i < 5; i++) disque(g, fx + (i - 2) * 1.1, 209.5 - i % 2, .9, .9, gr === 1 ? ["#a48ccc", "#8f78b8"][i % 2] : ["#e2453f", "#f06a5a"][i % 2]);
      }
    }
  },
  plaque(g) { // plaque dorée « meilleur atelier » sur chevalet
    ombreDeco(g, 166, 10, 230);
    ligne(g, [[159, 230], [165, 196]], "#5a3a20", 1.4); ligne(g, [[173, 230], [167, 196]], "#5a3a20", 1.4); ligne(g, [[166, 230], [166, 204]], "#4a2e18", 1);
    g.save(); g.shadowColor = "rgba(255,210,90,.7)"; g.shadowBlur = 5 * echelle(g);
    g.fillStyle = lin(g, 0, 193, 0, 213, ["#fff2b8", "#e8c060", "#b8862c", "#f1d27a"]); g.fillRect(155.5, 193, 21, 19); g.restore();
    g.strokeStyle = "#7a5a14"; g.lineWidth = .7; g.strokeRect(157, 194.5, 18, 16);
    poly(g, [[166, 197], [167.6, 200.4], [171.3, 200.8], [168.5, 203.3], [169.3, 207], [166, 205.1], [162.7, 207], [163.5, 203.3], [160.7, 200.8], [164.4, 200.4]], "#7a5a14");
    rect(g, 157, 194.5, 18, 1, "rgba(255,255,255,.6)");
  },
  chat(g, t) { // chat roux de l'atelier, assis, la queue qui balance
    ombreDeco(g, 239, 8, 229);
    const q = Math.sin(t / 600) * 4;
    g.strokeStyle = "#c8743a"; g.lineWidth = 2; g.lineCap = "round";
    g.beginPath(); g.moveTo(243, 227); g.quadraticCurveTo(252 + q, 224, 250 + q, 213); g.stroke();
    disque(g, 238, 221, 6, 7, "#d1803f");
    disque(g, 236.5, 219, 3.4, 5, "#f3e1c8");
    disque(g, 238, 210.5, 4.6, 4.1, "#d1803f");
    poly(g, [[234.2, 208.6], [234.8, 203.6], [237.2, 207.4]], "#d1803f"); poly(g, [[241.8, 208.6], [241.2, 203.6], [238.8, 207.4]], "#d1803f");
    for (const dy of [0, 1.6]) ligne(g, [[240.4, 214 + dy], [243.6, 212.6 + dy * .6]], "rgba(150,80,30,.8)", .4);
    disque(g, 236.4, 210, .8, .9, "#3b4a2a"); disque(g, 239.6, 210, .8, .9, "#3b4a2a");
    disque(g, 238, 212, .6, .4, "#b85a5a");
    disque(g, 236, 208, 1.8, 1, "rgba(255,230,190,.35)");
  },
  banc(g) { // banc public en bois et fonte
    ombreDeco(g, 314, 20, 231);
    for (const y of [207, 211.4]) { rect(g, 296, y, 36, 2.6, "#9a6a40"); rect(g, 296, y, 36, .6, "rgba(255,230,190,.4)"); }
    rect(g, 295, 219, 38, 3, "#8a5a34"); rect(g, 295, 219, 38, .7, "rgba(255,230,190,.4)");
    for (const x of [299, 329]) { ligne(g, [[x, 231], [x, 205]], "#2b2622", 1.6); ligne(g, [[x - 2, 231], [x + 2, 231]], "#2b2622", 1.6); }
    for (const x of [297, 331]) { g.strokeStyle = "#2b2622"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, 222); g.quadraticCurveTo(x, 216, x + (x < 314 ? 3 : -3), 214); g.stroke(); }
  },
  lampadaire(g) { // réverbère ancien en fonte (la lueur est animée par vivants())
    ombreDeco(g, 356, 8, 232);
    ligne(g, [[352, 232], [352, 160]], "#24221f", 2.4);
    rect(g, 348.6, 226, 6.8, 6, "#24221f"); rect(g, 349.6, 214, 4.8, 3, "#24221f");
    poly(g, [[346, 160], [358, 160], [355.6, 147], [348.4, 147]], "#24221f");
    poly(g, [[347.6, 158], [356.4, 158], [354.6, 149], [349.4, 149]], "#ffe9a0");
    g.fillStyle = rad(g, 352, 154, 0, 5, ["#fffbe6", "rgba(255,233,160,0)"]); g.fillRect(347, 148, 10, 11);
    poly(g, [[345, 147.4], [352, 142], [359, 147.4]], "#24221f"); disque(g, 352, 141.4, 1, 1, "#24221f");
    g.save(); g.globalCompositeOperation = "lighter";
    g.fillStyle = rad(g, 352, 154, 0, 22, ["rgba(255,214,140,.45)", "rgba(255,190,110,0)"]); g.fillRect(330, 132, 44, 44);
    g.restore();
  },
  guirlande(g, t) { // guirlande de guinguette du mur de gauche au platane
    const pts = [];
    for (let k = 0; k <= 24; k++) { const x = 34 + k * 13.6; pts.push([x, 122 + Math.sin((k / 24) * Math.PI) * 20]); }
    ligne(g, pts, "rgba(40,30,30,.8)", .5);
    g.save();
    pts.forEach(([x, y], k) => {
      if (k % 2) return;
      const allume = (Math.floor(t / 500) + k) % 5 !== 0;
      const c = ["#ffe08a", "#ffb48a", "#fff3c8", "#ffd27a"][k / 2 % 4];
      ligne(g, [[x, y], [x, y + 1.6]], "#2b2622", .6);
      disque(g, x, y + 3.4, 1.7, 2.1, allume ? c : "#8a7a60");
      if (allume) { g.globalCompositeOperation = "lighter"; g.fillStyle = rad(g, x, y + 3.4, 0, 7, [`rgba(255,220,150,.45)`, "rgba(255,220,150,0)"]); g.fillRect(x - 7, y - 4, 14, 14); g.globalCompositeOperation = "source-over"; }
    });
    g.restore();
  },
  fontaine(g, t) { place(g); // vasque de pierre et jet d'eau
    ombreDeco(g, 142, 30, 291);
    disque(g, 140, 288, 27, 7.4, "#a8a08e"); disque(g, 140, 286.6, 24, 5.6, "#c9c0ab"); disque(g, 140, 287, 21, 4.4, "#7fb0c8");
    disque(g, 134, 286, 8, 1.2, "rgba(255,255,255,.45)");
    poly(g, [[136.4, 286], [137, 270], [143, 270], [143.6, 286]], "#c9c0ab"); rect(g, 136.6, 270, 1.6, 16, "rgba(255,255,255,.3)");
    disque(g, 140, 270, 10, 2.8, "#b9b09c"); disque(g, 140, 269.4, 8.6, 2, "#8cbcd2");
    for (let k = 0; k < 12; k++) { const p = ((t / 900 + k / 12) % 1), s = k % 2 ? 1 : -1;
      disque(g, 140 + s * (2 + 9 * p), 262 - 16 * Math.sin(p * Math.PI) + p * 8, 1.1, 1.3, `rgba(220,242,255,${.9 * (1 - p)})`); }
    ligne(g, [[140, 268], [140, 259]], "rgba(230,246,255,.8)", 1.2);
  },
  statue(g) { place(g); // canard doré sur socle de pierre
    ombreDeco(g, 262, 16, 298);
    rect(g, 249, 276, 26, 22, "#c9c0ab"); rect(g, 249, 276, 4, 22, "rgba(255,255,255,.3)"); rect(g, 271, 276, 4, 22, "rgba(60,40,50,.25)");
    rect(g, 247, 273, 30, 3.6, "#d8cfba"); rect(g, 247, 296, 30, 3, "#b9b09c");
    g.save(); g.shadowColor = "rgba(255,210,90,.8)"; g.shadowBlur = 6 * echelle(g);
    g.fillStyle = lin(g, 0, 250, 0, 274, ["#fff0b0", "#e8c060", "#b8862c"]);
    g.beginPath(); g.ellipse(263, 266, 11, 7, 0, 0, Math.PI * 2); g.ellipse(255, 257, 5.8, 5.6, 0, 0, Math.PI * 2); g.fill(); g.restore();
    poly(g, [[249.6, 257], [244.6, 258.4], [249.6, 260]], "#c97a2a"); disque(g, 254, 255.4, .9, .9, "#3b2618");
    disque(g, 260, 262, 5, 2, "rgba(255,255,240,.55)");
  }
};

// Petite place ronde au premier plan (fontaine et statue) : pavés en éventail.
function place(g) {
  if (place.dessinee) return;
  place.dessinee = true;
  g.save();
  g.beginPath(); g.ellipse(200, 286, 128, 24, 0, 0, Math.PI * 2);
  g.fillStyle = rad(g, 200, 286, 10, 128, ["#d9ceb6", "#bdb096"]); g.fill();
  g.clip();
  g.strokeStyle = "rgba(110,95,70,.28)"; g.lineWidth = .6;
  for (let k = 1; k < 7; k++) { g.beginPath(); g.ellipse(200, 286, k * 19, k * 3.8, 0, 0, Math.PI * 2); g.stroke(); }
  for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; ligne(g, [[200 + Math.cos(an) * 19, 286 + Math.sin(an) * 3.8], [200 + Math.cos(an) * 130, 286 + Math.sin(an) * 26]], "rgba(110,95,70,.2)", .5); }
  g.restore();
  g.strokeStyle = "#a89a7e"; g.lineWidth = 1.6;
  g.beginPath(); g.ellipse(200, 286, 128, 24, 0, 0, Math.PI * 2); g.stroke();
}

export const DECORATIONS_DESSINEES = Object.keys(DESSINS_DECO);

// Dessine les décorations achetées (liste d'identifiants), dans le repère courant.
export function dessinerDecorations(g, liste = [], t = 0) {
  place.dessinee = false;
  for (const id of ["fontaine", "statue", "guirlande", "terrasse", "velo", "jardinieres", "plaque", "chat", "banc", "lampadaire"]) {
    if (liste.includes(id)) DESSINS_DECO[id](g, t);
  }
}
