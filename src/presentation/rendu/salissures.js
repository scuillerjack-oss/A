// Couche de saleté d'un objet : taches (texture marbrée), voile de poussière, grains,
// mousse en bulles, humidité (assombrissement bleuté + gouttelettes).
// Les cartes basse résolution (80 × 60, une valeur par cellule) sont agrandies avec lissage :
// les taches ont des bords doux et organiques au lieu de carrés.
import { COLS, RANGS, MAILLE, W, H } from "../../domain/surface.js";
import { bruit2D, hasard } from "../../domain/util.js";
import { toile, ellipse } from "./peinture.js";
import { COULEURS_SALETE_LOT2 } from "./salissures-lot2.js";

// 0.6.0 : saleté franchement crasseuse et propre à chaque matière (boue séchée craquelée, graisse/café/vin,
// rouille piquée, calcaire et traces de doigts, moisissure sur le bois) ; voir textureSalete().
export const COULEURS_SALETE = {
  boue:     { tache: [128, 92, 56],  sombre: [52, 32, 16],  poussiere: [92, 84, 74] },
  graisse:  { tache: [70, 50, 34],   sombre: [20, 14, 10],  poussiere: [80, 76, 70] },
  rouille:  { tache: [168, 82, 30],  sombre: [74, 34, 14],  poussiere: [96, 80, 64] },
  calcaire: { tache: [242, 244, 236], sombre: [190, 196, 184], poussiere: [160, 160, 150] },
  moisi:    { tache: [92, 82, 52],   sombre: [36, 34, 20],  poussiere: [96, 92, 80] },
  ...COULEURS_SALETE_LOT2 // 0.8.0 : boue séchée, suie, vert-de-gris, goudron
};

// Matières textiles : poussière « feutrée » (voile plus dense).
const TEXTILES = ["tissu", "peluche", "laine", "fibre"];

const texturesSalete = new Map();
// Texture de la saleté (0.5.1 : plus organique, moins « voile gris flou ») : plaques, grain fin, mouchetures sombres
// et traînées. Elle colore la carte des taches (qui garde la forme et l'intensité exactes de la saleté).
export const graineDuType = type => [...type].reduce((s, c) => (Math.imul(s, 31) + c.charCodeAt(0)) >>> 0, 7) % 100003;
// 0.31.3 : sur un objet sombre (voir noirceur), crasse terreuse claire et poussière claire, sinon elles ne se voient pas.
const melange = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
export function couleursPour(type, noir = 0) {
  const c = COULEURS_SALETE[type] ?? COULEURS_SALETE.boue, k = noir * .7;
  if (!k) return c;
  return { tache: melange(c.tache, [184, 148, 102], k), sombre: melange(c.sombre, [116, 84, 52], k), poussiere: melange(c.poussiere, [190, 178, 156], k) };
}
function textureSalete(type, noir = 0) {
  const cle = noir ? `${type}|${Math.round(noir * 4)}` : type;
  if (texturesSalete.has(cle)) return texturesSalete.get(cle);
  const { tache, sombre } = couleursPour(type, noir ? Math.round(noir * 4) / 4 : 0);
  const w = 400, h = 300;
  const c = toile(w, h);
  const g = c.getContext("2d");
  const img = g.createImageData(w, h);
  // 0.9.0 (relecture 0.8.0) : grain tiré du NOM du type (avant : sa longueur, donc « boue » et « suie » avaient le même grain)
  const h0 = graineDuType(type);
  const n1 = bruit2D(h0 * 31 + 5), n2 = bruit2D(h0 * 17 + 9), n3 = bruit2D(h0 * 7 + 3);
  const rand = hasard(h0 * 101 + 7);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = n1(x / 18, y / 18) * .5 + n2(x / 6, y / 6) * .3 + n3(x / 2.2, y / 2.2) * .2 + (rand() - .5) * .18;
    const k = Math.min(1, Math.max(0, (v - .28) * 1.8));
    const i = (y * w + x) * 4;
    img.data[i] = sombre[0] + (tache[0] - sombre[0]) * k;
    img.data[i + 1] = sombre[1] + (tache[1] - sombre[1]) * k;
    img.data[i + 2] = sombre[2] + (tache[2] - sombre[2]) * k;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // mouchetures et petites croûtes
  for (let k = 0; k < 900; k++) {
    const x = rand() * w, y = rand() * h, r = .4 + rand() * 1.6;
    g.fillStyle = `rgba(${sombre[0] * .6},${sombre[1] * .6},${sombre[2] * .6},${.25 + rand() * .45})`;
    g.beginPath(); g.ellipse(x, y, r, r * (.5 + rand() * .5), rand() * 3, 0, Math.PI * 2); g.fill();
  }
  // traînées (coulures)
  g.lineCap = "round";
  for (let k = 0; k < 40; k++) {
    let x = rand() * w, y = rand() * h;
    g.strokeStyle = `rgba(${sombre[0] * .7},${sombre[1] * .7},${sombre[2] * .7},${.08 + rand() * .14})`;
    g.lineWidth = 1 + rand() * 3;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += 6 + rand() * 10; y += (rand() - .3) * 6; g.lineTo(x, y); }
    g.stroke();
  }
  const anneau = (x, y, r, couleur, epaisseur) => {
    g.strokeStyle = couleur; g.lineWidth = epaisseur;
    g.beginPath(); g.ellipse(x, y, r, r * (.85 + rand() * .3), rand() * 3, 0, Math.PI * 2); g.stroke();
  };
  const empreinte = (x, y) => { // trace de doigt : arcs concentriques
    g.save(); g.translate(x, y); g.rotate(rand() * Math.PI);
    for (let r = 2; r < 11; r += 1.6) {
      g.strokeStyle = `rgba(${sombre[0] * .5},${sombre[1] * .5},${sombre[2] * .5},.22)`; g.lineWidth = .7;
      g.beginPath(); g.ellipse(0, 0, r * .75, r, 0, Math.PI * .1, Math.PI * 1.9); g.stroke();
    }
    g.restore();
  };
  if (type === "boue") {
    // boue séchée : réseau de craquelures sombres bordées de clair
    for (let k = 0; k < 70; k++) {
      let x = rand() * w, y = rand() * h, a = rand() * Math.PI * 2;
      const pts = [[x, y]];
      for (let s = 0; s < 5; s++) { a += (rand() - .5) * 1.4; x += Math.cos(a) * (6 + rand() * 9); y += Math.sin(a) * (6 + rand() * 9); pts.push([x, y]); }
      for (const [dx, couleur, l] of [[.8, "rgba(235,210,170,.35)", 1.2], [0, `rgba(${sombre[0] * .5},${sombre[1] * .5},${sombre[2] * .5},.75)`, 1.1]]) {
        g.strokeStyle = couleur; g.lineWidth = l;
        g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px + dx, py + dx) : g.moveTo(px + dx, py + dx))); g.stroke();
      }
    }
    for (let k = 0; k < 120; k++) { // croûtes claires
      g.fillStyle = `rgba(200,170,120,${.15 + rand() * .2})`;
      g.beginPath(); g.ellipse(rand() * w, rand() * h, 1 + rand() * 3, .8 + rand() * 2, rand() * 3, 0, Math.PI * 2); g.fill();
    }
  } else if (type === "graisse") {
    // auréoles de café et de vin, taches de graisse luisantes, traces de doigts
    for (let k = 0; k < 16; k++) anneau(rand() * w, rand() * h, 8 + rand() * 18, `rgba(70,40,18,${.35 + rand() * .3})`, 1.5 + rand() * 2);
    for (let k = 0; k < 8; k++) anneau(rand() * w, rand() * h, 7 + rand() * 14, `rgba(110,24,40,${.35 + rand() * .25})`, 2 + rand() * 2);
    for (let k = 0; k < 60; k++) {
      g.fillStyle = `rgba(255,240,210,${.05 + rand() * .08})`;
      g.beginPath(); g.ellipse(rand() * w, rand() * h, 2 + rand() * 5, 1 + rand() * 2, rand() * 3, 0, Math.PI * 2); g.fill();
    }
    for (let k = 0; k < 18; k++) empreinte(rand() * w, rand() * h);
  } else if (type === "rouille") {
    // piqûres sombres et écailles orangées
    for (let k = 0; k < 500; k++) {
      g.fillStyle = rand() < .6 ? `rgba(60,24,8,${.4 + rand() * .4})` : `rgba(220,120,50,${.3 + rand() * .3})`;
      g.beginPath(); g.ellipse(rand() * w, rand() * h, .6 + rand() * 2.2, .5 + rand() * 1.6, rand() * 3, 0, Math.PI * 2); g.fill();
    }
    for (let k = 0; k < 10; k++) empreinte(rand() * w, rand() * h);
  } else if (type === "calcaire") {
    // traces de gouttes séchées (auréoles blanches) et traces de doigts
    for (let k = 0; k < 60; k++) anneau(rand() * w, rand() * h, 2 + rand() * 7, `rgba(255,255,250,${.5 + rand() * .4})`, .8 + rand());
    for (let k = 0; k < 14; k++) empreinte(rand() * w, rand() * h);
  } else if (type === "moisi") {
    // moisissure : grappes de points gris-vert duveteux
    for (let k = 0; k < 40; k++) {
      const cx = rand() * w, cy = rand() * h;
      for (let p = 0; p < 30; p++) {
        const a = rand() * Math.PI * 2, r = rand() * 12;
        g.fillStyle = `rgba(${110 + rand() * 40},${130 + rand() * 30},${90 + rand() * 20},${.25 + rand() * .35})`;
        g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, .6 + rand() * 1.8, 0, Math.PI * 2); g.fill();
      }
    }
  }
  texturesSalete.set(cle, c);
  return c;
}

// Deux toiles d'araignée dans les coins hauts de l'objet (rayons + spirale), dessinées une fois.
function dessinerToiles(surface) {
  const c = toile(W, H);
  const g = c.getContext("2d");
  const { x0, y0, x1 } = surface.silhouette.boite;
  const rand = hasard(surface.id.length * 13 + 5);
  for (const [cx, cy, sens] of [[x0 + 6, y0 + 6, 1], [x1 - 6, y0 + 6, -1]]) {
    const R = 38 + rand() * 18;
    const rayons = [];
    for (let k = 0; k <= 7; k++) rayons.push(((k / 7) * Math.PI / 2) * sens + (sens < 0 ? Math.PI : 0));
    g.strokeStyle = "rgba(250,250,246,.95)";
    g.lineWidth = .9;
    for (const a of rayons) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
    g.lineWidth = .7;
    for (let r = 7; r < R; r += 5 + rand() * 2) {
      g.beginPath();
      rayons.forEach((a, k) => {
        const rr = r * (.9 + rand() * .15);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        k ? g.quadraticCurveTo((x + cx) / 2 + (x - cx) * .45, (y + cy) / 2 + (y - cy) * .45, x, y) : g.moveTo(x, y);
      });
      g.stroke();
    }
  }
  return c;
}

const DENSITE_CALQUE = 2;

export class CoucheSalete {
  constructor(surface, chemin, { qualite = "haute", noir = 0, clair = 0, jaune = 0 } = {}) {
    this.noir = noir;
    this.clair = clair;
    this.surface = surface;
    this.chemin = chemin;
    this.qualite = qualite;
    this.couleurs = couleursPour(surface.props.salete, noir);
    this.couleurEau = noir ? melange([30, 78, 120], [158, 206, 236], noir) : melange(melange([30, 78, 120], [66, 124, 176], clair), [104, 100, 112], jaune); // objet sombre : film d'eau clair
    this.densiteVoile = TEXTILES.includes(surface.definition.matiere) ? 190 : 120;
    this.texture = textureSalete(surface.props.salete in COULEURS_SALETE ? surface.props.salete : "boue", noir);
    this.cartes = {};
    for (const nom of ["tache", "eau", "voile", "mousse"]) {
      const c = toile(COLS, RANGS);
      const g = c.getContext("2d");
      this.cartes[nom] = { c, g, img: g.createImageData(COLS, RANGS) };
    }
    this.tampon = toile(W, H);
    this.gt = this.tampon.getContext("2d");
    this.calque = toile(W * DENSITE_CALQUE, H * DENSITE_CALQUE);
    this.gc = this.calque.getContext("2d");
    this.gc.scale(DENSITE_CALQUE, DENSITE_CALQUE);
    this.zone = null;
    // Toiles d'araignée sur les vieux objets (fiche `toiles: true`) : elles partent avec la poussière (aspirateur).
    if (surface.definition.toiles) {
      const c = toile(COLS, RANGS);
      const gx = c.getContext("2d");
      this.cartes.toile = { c, g: gx, img: gx.createImageData(COLS, RANGS) };
      this.toiles = dessinerToiles(surface);
      this.tamponToile = toile(W, H);
    }
    // Pixels des cartes juste HORS de l'objet : ils recopient leurs voisins. Sans ça, le lissage de l'agrandissement
    // fondait la mousse/l'eau vers la transparence au bord, et les coins semblaient impossibles à couvrir
    // (retour bêta 0.4 : coin du paillasson).
    this.bords = [];
    for (let l = 0; l < RANGS; l++) for (let col = 0; col < COLS; col++) {
      if (surface.grille[l * COLS + col]) continue;
      const voisins = [];
      for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {
        const c = surface.grille[(l + dl) * COLS + (col + dc)];
        if (c && l + dl >= 0 && l + dl < RANGS && col + dc >= 0 && col + dc < COLS) voisins.push(c);
      }
      if (voisins.length) this.bords.push({ i: (l * COLS + col) * 4, voisins });
    }
    this.reconstruire();
  }

  etendreBords() {
    for (const nom of ["tache", "eau", "voile", "mousse"]) {
      const d = this.cartes[nom].img.data;
      for (const { i, voisins } of this.bords) {
        let meilleur = voisins[0];
        for (const v of voisins) if (d[(v.ligne * COLS + v.col) * 4 + 3] > d[(meilleur.ligne * COLS + meilleur.col) * 4 + 3]) meilleur = v;
        const j = (meilleur.ligne * COLS + meilleur.col) * 4;
        d[i] = d[j]; d[i + 1] = d[j + 1]; d[i + 2] = d[j + 2]; d[i + 3] = d[j + 3];
      }
    }
  }

  reconstruire() {
    for (const c of this.surface.cellules) this.ecrireCarte(c);
    this.cartesSales = true;
    this.gc.clearRect(0, 0, W, H);
    for (const c of this.surface.cellules) this.dessinerCellule(this.gc, c);
    this.zone = null;
  }

  ecrireCarte(c) {
    const i = (c.ligne * COLS + c.col) * 4;
    const [tr, tg, tb] = this.couleurs.tache;
    const t = this.cartes.tache.img.data;
    t[i] = tr; t[i + 1] = tg; t[i + 2] = tb;
    t[i + 3] = Math.min(255, c.tache * (this.surface.props.salete === "calcaire" ? 270 : 262));
    const e = this.cartes.eau.img.data;
    [e[i], e[i + 1], e[i + 2]] = this.couleurEau;
    e[i + 3] = Math.min(255, c.eau * 150);
    const v = this.cartes.voile.img.data;
    const [pr, pg, pb] = this.couleurs.poussiere;
    v[i] = pr; v[i + 1] = pg; v[i + 2] = pb;
    v[i + 3] = Math.min(255, c.poussiere * this.densiteVoile);
    if (this.cartes.toile) {
      const t2 = this.cartes.toile.img.data;
      t2[i] = t2[i + 1] = t2[i + 2] = 255;
      t2[i + 3] = Math.min(255, c.poussiere * 900);
    }
    const m = this.cartes.mousse.img.data;
    m[i] = 246; m[i + 1] = 250; m[i + 2] = 252;
    // 0.16.0 : le voile de mousse est plein dès ≈ .42 (avant : il fallait 0,94) ; une zone validée (≥ .38) se voit
    // donc aussi blanche que le reste ; sous .05 (mousse rincée), il reste invisible comme avant.
    m[i + 3] = Math.round(150 * Math.min(1, Math.max(0, c.mousse - .02) / .4));
  }

  // Cellules modifiées par un geste : mise à jour incrémentale.
  modifier(cellules) {
    if (!cellules.size) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of cellules) {
      this.ecrireCarte(c);
      x0 = Math.min(x0, c.x); y0 = Math.min(y0, c.y); x1 = Math.max(x1, c.x); y1 = Math.max(y1, c.y);
    }
    this.cartesSales = true;
    const m = MAILLE;
    const z = { x0: x0 - m, y0: y0 - m, x1: x1 + m, y1: y1 + m };
    this.zone = this.zone
      ? { x0: Math.min(this.zone.x0, z.x0), y0: Math.min(this.zone.y0, z.y0), x1: Math.max(this.zone.x1, z.x1), y1: Math.max(this.zone.y1, z.y1) }
      : z;
  }

  dessinerCellule(g, c) {
    const rand = hasard(c.i * 9301 + 49297);
    if (c.poussiere > .035) {
      const [r, gg, b] = this.couleurs.poussiere;
      const a = Math.min(1, c.poussiere * 1.05);
      const n = this.qualite === "reduite" ? 1 : 3;
      for (let k = 0; k < n; k++) {
        const rr = (.45 + rand() * 1.25) * (k ? .7 : 1);
        ellipse(g, c.x + c.dx * .4 + (rand() - .5) * 4, c.y + c.dy * .4 + (rand() - .5) * 4, rr, rr * .8,
          `rgba(${r - 20},${gg - 16},${b - 12},${a * (k ? .7 : 1)})`, rand() * 3);
      }
    }
    if (c.mousse > .12) {
      const a = Math.min(.9, c.mousse * 2.4);
      const n = this.qualite === "reduite" ? 0 : (c.grain > .5 ? 2 : 1);
      for (let k = 0; k < n; k++) {
        const r = (1.1 + rand() * 1.9) * (.55 + c.mousse * .5);
        const x = c.x + (rand() - .5) * 4.6, y = c.y + (rand() - .5) * 4.6;
        g.lineWidth = .45;
        g.strokeStyle = `rgba(120,150,165,${a * .55})`;
        g.fillStyle = `rgba(255,255,255,${a * .35})`;
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
        ellipse(g, x - r * .38, y - r * .42, r * .3, r * .22, `rgba(255,255,255,${a})`);
      }
    }
    if (c.eau > .12 && c.grain > .55 && this.qualite !== "reduite") {
      const r = .8 + c.grain * 1.2 * Math.min(1, c.eau * 1.5);
      ellipse(g, c.x + c.dx * .5, c.y + c.dy * .5, r, r * .9, `rgba(30,80,120,${c.eau * .35})`);
      ellipse(g, c.x + c.dx * .5 - r * .3, c.y + c.dy * .5 - r * .35, r * .4, r * .3, `rgba(255,255,255,${Math.min(.9, c.eau * 1.2)})`);
    }
  }

  // Redessine seulement la zone touchée du calque (clip pour ne rien empiler).
  rafraichirCalque() {
    if (!this.zone) return;
    const z = this.zone;
    this.zone = null;
    const marge = 4;
    const g = this.gc;
    g.save();
    g.beginPath();
    g.rect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
    g.clip();
    g.clearRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
    const c0 = Math.max(0, Math.floor((z.x0 - marge) / MAILLE)), c1 = Math.min(COLS - 1, Math.floor((z.x1 + marge) / MAILLE));
    const l0 = Math.max(0, Math.floor((z.y0 - marge) / MAILLE)), l1 = Math.min(RANGS - 1, Math.floor((z.y1 + marge) / MAILLE));
    for (let l = l0; l <= l1; l++) for (let col = c0; col <= c1; col++) {
      const c = this.surface.grille[l * COLS + col];
      if (c) this.dessinerCellule(g, c);
    }
    g.restore();
  }

  rafraichirCartes() {
    if (!this.cartesSales) return;
    this.cartesSales = false;
    this.etendreBords();
    for (const nom of ["tache", "eau", "voile", "mousse", "toile"]) {
      if (!this.cartes[nom]) continue;
      const { g, img } = this.cartes[nom];
      g.putImageData(img, 0, 0);
    }
  }

  // ctx : contexte déjà mis à l'échelle du repère 400 × 300.
  dessiner(ctx) {
    this.rafraichirCartes();
    this.rafraichirCalque();
    ctx.save();
    ctx.clip(this.chemin, "evenodd");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // voile de poussière
    ctx.drawImage(this.cartes.voile.c, 0, 0, W, H);
    // toiles d'araignée, masquées par la poussière restante
    if (this.toiles) {
      const gt2 = this.tamponToile.getContext("2d");
      gt2.globalCompositeOperation = "copy";
      gt2.drawImage(this.toiles, 0, 0, W, H);
      gt2.globalCompositeOperation = "destination-in";
      gt2.imageSmoothingEnabled = true;
      gt2.drawImage(this.cartes.toile.c, 0, 0, W, H);
      gt2.globalCompositeOperation = "source-over";
      ctx.drawImage(this.tamponToile, 0, 0, W, H);
    }
    // taches texturées
    const gt = this.gt;
    gt.globalCompositeOperation = "copy";
    gt.imageSmoothingEnabled = true;
    gt.drawImage(this.cartes.tache.c, 0, 0, W, H);
    if (this.qualite !== "reduite") {
      gt.globalCompositeOperation = "source-in";
      gt.drawImage(this.texture, 0, 0, W, H);
    }
    gt.globalCompositeOperation = "source-over";
    ctx.drawImage(this.tampon, 0, 0, W, H);
    // mousse : voile blanc doux sous les bulles
    ctx.drawImage(this.cartes.mousse.c, 0, 0, W, H);
    // humidité : assombrit et bleuit
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 1 - this.noir - .35 * this.clair;
    if (this.noir < 1) ctx.drawImage(this.cartes.eau.c, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = .5 + .25 * this.noir - .22 * this.clair;
    ctx.drawImage(this.cartes.eau.c, 0, 0, W, H);
    ctx.globalAlpha = 1;
    // grains, bulles, gouttes
    ctx.drawImage(this.calque, 0, 0, W, H);
    ctx.restore();
  }
}
