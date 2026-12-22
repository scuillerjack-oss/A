// Couche de saleté d'un objet : taches (texture marbrée), voile de poussière, grains,
// mousse en bulles, humidité (assombrissement bleuté + gouttelettes).
// Les cartes basse résolution (80 × 60, une valeur par cellule) sont agrandies avec lissage :
// les taches ont des bords doux et organiques au lieu de carrés.
import { COLS, RANGS, MAILLE, W, H } from "../../domain/surface.js";
import { bruit2D, hasard } from "../../domain/util.js";
import { toile, ellipse } from "./peinture.js";
import { COULEURS_SALETE_LOT2 } from "./salissures-lot2.js";

export const COULEURS_SALETE = {
  boue:     { tache: [96, 60, 32],   sombre: [58, 34, 18],  poussiere: [72, 52, 36] },
  graisse:  { tache: [56, 44, 34],   sombre: [24, 18, 14],  poussiere: [66, 60, 54] },
  rouille:  { tache: [150, 70, 26],  sombre: [70, 34, 16],  poussiere: [84, 64, 48] },
  calcaire: { tache: [238, 240, 230], sombre: [196, 200, 188], poussiere: [150, 150, 140] },
  ...COULEURS_SALETE_LOT2 // 0.8.0 : boue séchée, moisissure, suie, vert-de-gris, goudron
};

const texturesSalete = new Map();
// Texture de la saleté (0.5.1 : plus organique, moins « voile gris flou ») : plaques, grain fin, mouchetures sombres
// et traînées. Elle colore la carte des taches (qui garde la forme et l'intensité exactes de la saleté).
function textureSalete(type) {
  if (texturesSalete.has(type)) return texturesSalete.get(type);
  const { tache, sombre } = COULEURS_SALETE[type];
  const w = 400, h = 300;
  const c = toile(w, h);
  const g = c.getContext("2d");
  const img = g.createImageData(w, h);
  const n1 = bruit2D(type.length * 31 + 5), n2 = bruit2D(type.length * 17 + 9), n3 = bruit2D(type.length * 7 + 3);
  const rand = hasard(type.length * 101 + 7);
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
  // traînées (coulures, traces d'essuyage ratées)
  g.lineCap = "round";
  for (let k = 0; k < 40; k++) {
    let x = rand() * w, y = rand() * h;
    g.strokeStyle = `rgba(${sombre[0] * .7},${sombre[1] * .7},${sombre[2] * .7},${.08 + rand() * .14})`;
    g.lineWidth = 1 + rand() * 3;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += 6 + rand() * 10; y += (rand() - .3) * 6; g.lineTo(x, y); }
    g.stroke();
  }
  texturesSalete.set(type, c);
  return c;
}

const DENSITE_CALQUE = 2;

export class CoucheSalete {
  constructor(surface, chemin, { qualite = "haute" } = {}) {
    this.surface = surface;
    this.chemin = chemin;
    this.qualite = qualite;
    this.couleurs = COULEURS_SALETE[surface.props.salete] ?? COULEURS_SALETE.boue;
    this.texture = textureSalete(surface.props.salete in COULEURS_SALETE ? surface.props.salete : "boue");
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
    e[i] = 30; e[i + 1] = 78; e[i + 2] = 120;
    e[i + 3] = Math.min(255, c.eau * 150);
    const v = this.cartes.voile.img.data;
    const [pr, pg, pb] = this.couleurs.poussiere;
    v[i] = pr; v[i + 1] = pg; v[i + 2] = pb;
    v[i + 3] = Math.min(255, c.poussiere * 95);
    const m = this.cartes.mousse.img.data;
    m[i] = 246; m[i + 1] = 250; m[i + 2] = 252;
    m[i + 3] = Math.min(150, c.mousse * 160);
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
      const a = Math.min(.9, c.mousse * 1.1);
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
    for (const nom of ["tache", "eau", "voile", "mousse"]) {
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
    ctx.drawImage(this.cartes.eau.c, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = .5;
    ctx.drawImage(this.cartes.eau.c, 0, 0, W, H);
    ctx.globalAlpha = 1;
    // grains, bulles, gouttes
    ctx.drawImage(this.calque, 0, 0, W, H);
    ctx.restore();
  }
}
