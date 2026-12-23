// Pinceaux de la rue (0.11.0) : petites fonctions de peinture partagées par la rue et ses bâtiments.
// Direction artistique : petite ville provençale en fin d'après-midi. Soleil bas en haut à gauche,
// ombres violacées (jamais noires), matières lisibles (bois veiné, enduit, briques, tuiles canal, pierre, ardoise).
// Vue légèrement plongeante depuis la droite : on voit la façade, le flanc droit (à l'ombre) et le dessus des toits.
// Aucune image : tout est peint au Canvas 2D, à la création d'un cache (voir rue.js), jamais pendant un geste.
import { hasard } from "../../domain/util.js";

// Direction de la profondeur (projection oblique) : un pas vers le fond = ↗.
export const OX = .6, OY = -.34;
export const prof = (x, y, d) => [x + d * OX, y + d * OY];

// Palette commune (accordée à l'atelier : noyer, crème, sauge, laiton).
export const C = {
  ombre: a => `rgba(58,36,52,${a})`,         // ombres violacées
  lumiere: a => `rgba(255,226,170,${a})`,    // soleil de fin d'après-midi
  sauge: "#2d604c", sapin: "#22443a", creme: "#f4ecd8", laiton: "#d9a93f", or: "#ecc867",
  noyer: "#3b2618", boisSombre: "#5b3b24",
  volet: "#89a7ad", voletSauge: "#7f9c83",
  tuile: "#c46a43", tuileSombre: "#94482d",
  vitreChaude: ["#ffe7a6", "#f7c46e", "#e59a4e"],
  vitreCiel: ["#d8e8ec", "#9fbccb", "#6f8f9f"]
};

export function alea(graine) { return hasard(graine * 2654435761 + 97); }

export function chemin(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
export function poly(g, pts, fond) { chemin(g, pts); g.fillStyle = fond; g.fill(); }
export function rect(g, x, y, l, h, fond) { g.fillStyle = fond; g.fillRect(x, y, l, h); }
export function ligne(g, pts, couleur, ep = 1, cap = "round") {
  g.strokeStyle = couleur; g.lineWidth = ep; g.lineCap = cap; g.lineJoin = "round";
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
}
export function disque(g, x, y, rx, ry, fond, rot = 0) {
  g.fillStyle = fond; g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry ?? rx), rot, 0, Math.PI * 2); g.fill();
}
export function lin(g, x0, y0, x1, y1, arrets) {
  const d = g.createLinearGradient(x0, y0, x1, y1);
  arrets.forEach((c, i) => Array.isArray(c) ? d.addColorStop(c[0], c[1]) : d.addColorStop(i / (arrets.length - 1), c));
  return d;
}
export function rad(g, x, y, r0, r1, arrets) {
  const d = g.createRadialGradient(x, y, r0, x, y, r1);
  arrets.forEach((c, i) => Array.isArray(c) ? d.addColorStop(c[0], c[1]) : d.addColorStop(i / (arrets.length - 1), c));
  return d;
}
export function clip(g, pts, fn) { g.save(); chemin(g, pts); g.clip(); fn(); g.restore(); }
export function clipRect(g, x, y, l, h, fn) { g.save(); g.beginPath(); g.rect(x, y, l, h); g.clip(); fn(); g.restore(); }

// Échelle courante en pixels réels (pour régler les flous, qui ne suivent pas la transformation).
export function echelle(g) { const m = g.getTransform(); return Math.hypot(m.a, m.b) || 1; }
// Forme floue (ombres portées, halos) : technique de l'ombre décalée (shadowBlur), bien plus légère sur mobile
// qu'un ctx.filter sur toute la toile. La forme elle-même est dessinée hors champ ; seule son ombre floue reste.
export function polyFlou(g, pts, couleur, rayon) {
  const m = g.getTransform();
  const k = echelle(g), loin = 4000;
  g.save();
  g.shadowColor = couleur;
  g.shadowBlur = rayon * k * 2;
  g.shadowOffsetX = loin * m.a; g.shadowOffsetY = loin * m.b;
  chemin(g, pts.map(([x, y]) => [x - loin, y]));
  g.fillStyle = "#000"; g.fill();
  g.restore();
}

// Grain de papier très léger posé sur tout le décor (évite l'aspect « vecteur lisse »).
let motifGrain = null;
export function grainPapier(g, x, y, l, h, alpha = .06) {
  if (!motifGrain) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const cg = c.getContext("2d");
    const img = cg.createImageData(128, 128);
    const r = alea(11);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 110 + r() * 145;
      img.data[i] = v; img.data[i + 1] = v * .96; img.data[i + 2] = v * .9; img.data[i + 3] = 255;
    }
    cg.putImageData(img, 0, 0);
    motifGrain = c;
  }
  g.save();
  g.globalAlpha = alpha;
  g.globalCompositeOperation = "overlay";
  const m = g.createPattern(motifGrain, "repeat");
  const k = 1 / echelle(g);
  m.setTransform?.(new DOMMatrix([k, 0, 0, k, 0, 0]));
  g.fillStyle = m;
  g.fillRect(x, y, l, h);
  g.restore();
}

// Taches douces (enduit, pierre, mousse) : nuées d'ellipses très transparentes.
export function taches(g, x, y, l, h, n, couleurs, graine, taille = [3, 12], alpha = [.04, .1]) {
  const r = alea(graine);
  for (let i = 0; i < n; i++) {
    const rx = taille[0] + r() * (taille[1] - taille[0]);
    g.globalAlpha = alpha[0] + r() * (alpha[1] - alpha[0]);
    disque(g, x + r() * l, y + r() * h, rx, rx * (.5 + r() * .5), couleurs[Math.floor(r() * couleurs.length)], r() * 3);
  }
  g.globalAlpha = 1;
}

// ---------- Matières ----------

// Planches verticales veinées (cabane) : teinte propre à chaque planche, haut blanchi par le soleil, pied humide.
export function planches(g, x0, y0, x1, y1, { largeur = 7, teintes, graine = 1, clous = [] } = {}) {
  const r = alea(graine);
  teintes ??= ["#a8774a", "#9b6a3e", "#b38452", "#8d5d35", "#a2724a", "#bb8f5f"];
  for (let x = x0, i = 0; x < x1; x += largeur, i++) {
    const l = Math.min(largeur, x1 - x);
    const t = teintes[Math.floor(r() * teintes.length)];
    const dec = (r() - .5) * 3;
    rect(g, x, y0 + dec * .3, l, y1 - y0, t);
    // veines : lignes ondulées dans la longueur
    for (let k = 0; k < 4; k++) {
      const vx = x + 1 + r() * (l - 2), a = r() * 6;
      g.strokeStyle = `rgba(60,34,16,${.12 + r() * .14})`; g.lineWidth = .35;
      g.beginPath(); g.moveTo(vx, y0);
      for (let y = y0; y <= y1; y += 4) g.lineTo(vx + Math.sin(y * .18 + a) * .7, y);
      g.stroke();
    }
    // nœud
    if (r() < .35) {
      const ny = y0 + 6 + r() * (y1 - y0 - 12), nx = x + 2 + r() * (l - 4);
      disque(g, nx, ny, 1.3, 2, "rgba(70,40,18,.55)");
      g.strokeStyle = "rgba(70,40,18,.25)"; g.lineWidth = .4;
      g.beginPath(); g.ellipse(nx, ny, 2.2, 3.4, 0, 0, Math.PI * 2); g.stroke();
    }
    // arête éclairée à gauche, joint sombre à droite
    rect(g, x, y0, .6, y1 - y0, "rgba(255,230,190,.28)");
    rect(g, x + l - .7, y0, .7, y1 - y0, "rgba(45,25,12,.55)");
  }
  g.fillStyle = lin(g, 0, y0, 0, y1, [[0, "rgba(255,236,200,.22)"], [.45, "rgba(255,236,200,0)"], [.85, "rgba(40,25,30,0)"], [1, "rgba(40,25,30,.28)"]]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (const [cx, cy] of clous) { disque(g, cx, cy, .55, .55, "#3a2c24"); disque(g, cx - .15, cy - .15, .2, .2, "rgba(255,255,255,.5)"); }
}

// Enduit à la chaux : teinte de base, nuages plus clairs/plus sombres, quelques éclats laissant voir la pierre.
export function enduit(g, x, y, l, h, base, graine = 1, { eclats = 3, coulures = true } = {}) {
  rect(g, x, y, l, h, base);
  taches(g, x, y, l, h, Math.round(l * h / 40), ["#fff6e2", "#d9b98a", "#c9a47a", "#f3e0bd"], graine, [4, 14], [.05, .12]);
  const r = alea(graine + 5);
  if (coulures) for (let i = 0; i < l / 14; i++) {
    const cx = x + r() * l, ch = 8 + r() * 22;
    g.fillStyle = lin(g, 0, y, 0, y + ch, ["rgba(110,80,60,.12)", "rgba(110,80,60,0)"]);
    g.fillRect(cx, y, 1.2 + r() * 2, ch);
  }
  for (let i = 0; i < eclats; i++) {
    const ex = x + 6 + r() * (l - 12), ey = y + 8 + r() * (h - 16);
    const pts = []; for (let a = 0; a < 6; a++) { const rr = 2 + r() * 2.5; pts.push([ex + Math.cos(a) * rr * 1.4, ey + Math.sin(a) * rr]); }
    poly(g, pts, "#bfa98a");
    for (let k = 0; k < 3; k++) disque(g, ex + (r() - .5) * 4, ey + (r() - .5) * 3, 1.2, .8, "#a8927a");
    chemin(g, pts); g.strokeStyle = "rgba(255,250,235,.5)"; g.lineWidth = .4; g.stroke();
  }
}

// Mur de briques : appareil en panneresses, briques nuancées, joints clairs, quelques briques brûlées.
export function briques(g, x0, y0, x1, y1, graine = 1, { bl = 8, bh = 3.4 } = {}) {
  const r = alea(graine);
  rect(g, x0, y0, x1 - x0, y1 - y0, "#cdb89a");
  const teintes = ["#b45a3d", "#a64f36", "#bf6a45", "#9c4a34", "#b8684a", "#c27652", "#a85640"];
  clipRect(g, x0, y0, x1 - x0, y1 - y0, () => {
    for (let y = y0, rang = 0; y < y1; y += bh, rang++) {
      for (let x = x0 - (rang % 2 ? bl / 2 : 0); x < x1; x += bl) {
        const t = r() < .05 ? "#7e3c2c" : teintes[Math.floor(r() * teintes.length)];
        g.fillStyle = t;
        g.fillRect(x + .35, y + .35, bl - .7, bh - .7);
        g.fillStyle = "rgba(255,220,190,.18)"; g.fillRect(x + .35, y + .35, bl - .7, .45);
        g.fillStyle = "rgba(50,20,15,.22)"; g.fillRect(x + .35, y + bh - .8, bl - .7, .45);
      }
    }
    taches(g, x0, y0, x1 - x0, y1 - y0, Math.round((x1 - x0) * (y1 - y0) / 120), ["#5a3a30", "#e8d2b0"], graine + 3, [6, 16], [.04, .09]);
  });
}

// Pierre de taille (grande enseigne) : assises régulières, joints creusés (ombre dessus, lumière dessous).
export function pierreTaille(g, x0, y0, x1, y1, graine = 1, { assise = 8, bloc = 22, base = "#e8dcc2", refends = false } = {}) {
  rect(g, x0, y0, x1 - x0, y1 - y0, base);
  taches(g, x0, y0, x1 - x0, y1 - y0, Math.round((x1 - x0) * (y1 - y0) / 60), ["#fff8e8", "#cdbb98", "#d8c6a4"], graine, [3, 10], [.06, .14]);
  for (let y = y0 + assise, k = 0; y < y1; y += assise, k++) {
    rect(g, x0, y - (refends ? 1 : .45), x1 - x0, refends ? 1.2 : .5, "rgba(90,70,50,.35)");
    rect(g, x0, y + (refends ? .2 : .05), x1 - x0, .45, "rgba(255,250,235,.55)");
    if (!refends) for (let x = x0 + (k % 2 ? bloc / 2 : 0); x < x1; x += bloc) rect(g, x, y, .5, assise, "rgba(90,70,50,.3)");
  }
}

// Tuiles canal vues de face (toits provençaux) : rangées de tuiles rondes, ombre sous chaque rangée.
export function tuilesCanal(g, pts, x0, x1, yHaut, yBas, graine = 1) {
  const r = alea(graine);
  clip(g, pts, () => {
    rect(g, x0 - 20, yHaut - 20, x1 - x0 + 60, yBas - yHaut + 40, C.tuileSombre);
    const pas = 4.2, rangee = 5;
    for (let y = yHaut - 6, n = 0; y < yBas + 2; y += rangee, n++) {
      for (let x = x0 - 20 + (n % 2) * .8; x < x1 + 30; x += pas) {
        const t = ["#c8714a", "#b9603d", "#d07c52", "#bf6a44", "#a95a3a", "#d58a5e"][Math.floor(r() * 6)];
        g.fillStyle = lin(g, x, 0, x + pas, 0, [[0, "rgba(255,225,190,.0)"], [0, t], [1, t]]);
        g.fillStyle = t;
        g.beginPath(); g.roundRect?.(x, y, pas - .5, rangee + 1.6, [1.8, 1.8, .8, .8]) ?? g.rect(x, y, pas - .5, rangee + 1.6); g.fill();
        rect(g, x + .5, y + .5, .8, rangee, "rgba(255,230,195,.35)");
        rect(g, x + pas - 1.6, y + .5, 1, rangee + 1, "rgba(70,25,15,.28)");
        if (r() < .08) { g.globalAlpha = .35; disque(g, x + 2, y + 3, 1.8, 1.2, r() < .5 ? "#6d7a4a" : "#e9dcc0"); g.globalAlpha = 1; }
      }
      rect(g, x0 - 20, y + rangee + .6, x1 - x0 + 60, 1.1, "rgba(60,20,14,.35)");
    }
  });
}

// Génoise : double rang de tuiles sous l'avant-toit (signature des maisons provençales) + ombre sur le mur.
export function genoise(g, x0, x1, y, rangs = 2) {
  for (let k = 0; k < rangs; k++) {
    const yy = y + k * 2.6, dec = k * 1.6;
    rect(g, x0 + dec, yy, x1 - x0 - dec * 2, 2.6, "#e9dcc4");
    for (let x = x0 + dec + 1; x < x1 - dec - 2; x += 3.6) {
      disque(g, x + 1.6, yy + 1.5, 1.45, 1.05, k ? "#b86640" : "#c77550");
      disque(g, x + 1.6, yy + 1.9, .8, .55, "rgba(50,20,14,.65)");
    }
  }
  g.fillStyle = lin(g, 0, y + rangs * 2.6, 0, y + rangs * 2.6 + 7, [C.ombre(.32), C.ombre(0)]);
  g.fillRect(x0 + rangs * 1.6, y + rangs * 2.6, x1 - x0 - rangs * 3.2, 7);
}

// Ardoises (toit à la Mansart) : écailles décalées, gris bleuté nuancé.
export function ardoises(g, pts, x0, x1, y0, y1, graine = 1) {
  const r = alea(graine);
  clip(g, pts, () => {
    rect(g, x0 - 10, y0 - 10, x1 - x0 + 30, y1 - y0 + 20, "#4d5866");
    for (let y = y0 - 2, n = 0; y < y1 + 2; y += 3, n++) {
      for (let x = x0 - 10 + (n % 2) * 2.5; x < x1 + 20; x += 5) {
        g.fillStyle = ["#5d6a79", "#566271", "#66727f", "#515c6a", "#6c7886"][Math.floor(r() * 5)];
        g.beginPath(); g.roundRect?.(x + .3, y, 4.4, 3.6, [0, 0, 1.4, 1.4]) ?? g.rect(x + .3, y, 4.4, 3.6); g.fill();
        rect(g, x + .5, y + .2, 3.8, .35, "rgba(220,230,240,.25)");
      }
    }
    g.fillStyle = lin(g, x0, y0, x0, y1, ["rgba(200,215,235,.22)", "rgba(200,215,235,0)"]);
    g.fillRect(x0 - 10, y0 - 10, x1 - x0 + 30, y1 - y0 + 20);
  });
}

// Tôle ondulée (cabane) : bandes claires/sombres dans le sens de la pente, rouille par plaques.
export function tole(g, pts, boite, angle, graine = 1) {
  const r = alea(graine);
  clip(g, pts, () => {
    const [x0, y0, x1, y1] = boite;
    g.save();
    g.translate((x0 + x1) / 2, (y0 + y1) / 2); g.rotate(angle);
    const L = Math.hypot(x1 - x0, y1 - y0);
    rect(g, -L, -L, L * 2, L * 2, "#8d969a");
    for (let x = -L; x < L; x += 2.6) {
      g.fillStyle = lin(g, x, 0, x + 2.6, 0, ["#a9b2b4", "#c7cdcc", "#8f989b", "#6f787c"]);
      g.fillRect(x, -L, 2.6, L * 2);
    }
    g.restore();
    taches(g, x0, y0, x1 - x0, y1 - y0, 26, ["#a4572c", "#b8743c", "#7d4022"], graine, [3, 9], [.2, .42]);
    taches(g, x0, y0, x1 - x0, y1 - y0, 10, ["#5d4a3a"], graine + 7, [4, 10], [.1, .2]);
    if (r() < 2) g.globalAlpha = 1;
  });
}

// ---------- Éléments ----------

// Fenêtre complète : tableau en retrait (ombre côté gauche et dessus), vitre chaude ou reflet du ciel,
// petits bois, appui, linteau, volets, rideaux, jardinière.
export function fenetre(g, x, y, l, h, o = {}) {
  const { cadre = C.creme, vitre = "chaude", bois = [2, 2], volets = null, rideaux = false, appui = "#e3d4b6",
    linteau = null, arc = false, jardiniere = null, graine = 1, ombreMur = .5 } = o;
  const forme = () => {
    g.beginPath();
    if (arc) { g.moveTo(x, y + h); g.lineTo(x, y + l / 2); g.arc(x + l / 2, y + l / 2, l / 2, Math.PI, 0); g.lineTo(x + l, y + h); g.closePath(); }
    else g.rect(x, y, l, h);
  };
  // volets ouverts (persiennes) de part et d'autre
  if (volets) for (const s of [-1, 1]) {
    const vx = s < 0 ? x - l / 2 - 1.4 : x + l + 1.4, vl = l / 2;
    rect(g, vx + (s < 0 ? 1.5 : -1.5) + 1, y + 1, vl, h, C.ombre(.25));
    rect(g, vx, y, vl, h, volets);
    for (let yy = y + 2; yy < y + h - 1.5; yy += 1.7) {
      rect(g, vx + .8, yy, vl - 1.6, .55, "rgba(40,50,55,.35)");
      rect(g, vx + .8, yy + .55, vl - 1.6, .35, "rgba(255,255,255,.22)");
    }
    g.strokeStyle = "rgba(40,45,50,.45)"; g.lineWidth = .5; g.strokeRect(vx + .25, y + .25, vl - .5, h - .5);
    rect(g, s < 0 ? vx : vx + vl - .6, y, .6, h, s < 0 ? "rgba(255,255,255,.25)" : "rgba(0,0,0,.18)");
  }
  // tableau (épaisseur du mur)
  g.save(); g.translate(-1.2, -1); forme(); g.restore();
  g.fillStyle = "rgba(60,40,40,.55)"; g.fill();
  // vitre
  g.save(); forme(); g.clip();
  const t = vitre === "chaude" ? C.vitreChaude : C.vitreCiel;
  g.fillStyle = lin(g, 0, y, 0, y + h, t); g.fillRect(x, y, l, h);
  if (vitre === "chaude") {
    // intérieur deviné : étagère et silhouettes
    rect(g, x, y + h * .62, l, .8, "rgba(120,60,30,.35)");
    const r = alea(graine);
    for (let i = 0; i < 3; i++) disque(g, x + l * (.2 + r() * .6), y + h * .62 - 1.6, 1.2 + r(), 1.6, "rgba(120,60,30,.28)");
    g.fillStyle = rad(g, x + l * .5, y + h * .4, 0, l, ["rgba(255,250,220,.55)", "rgba(255,250,220,0)"]); g.fillRect(x, y, l, h);
  } else {
    g.fillStyle = "rgba(255,255,255,.35)";
    g.beginPath(); g.moveTo(x + l * .15, y + h); g.lineTo(x + l * .55, y); g.lineTo(x + l * .75, y); g.lineTo(x + l * .35, y + h); g.fill();
  }
  if (rideaux) for (const s of [0, 1]) {
    const rx = s ? x + l * .72 : x;
    g.fillStyle = lin(g, rx, 0, rx + l * .28, 0, ["#f6ecdc", "#e8d6bc", "#f6ecdc", "#dcc8aa"]);
    g.beginPath(); g.moveTo(rx, y); g.lineTo(rx + l * .28, y);
    g.quadraticCurveTo(s ? rx : rx + l * .28, y + h * .5, s ? rx + l * .18 : rx + l * .1, y + h); g.lineTo(s ? rx + l * .28 : rx, y + h); g.closePath(); g.fill();
  }
  // ombre du tableau sur la vitre (haut et gauche)
  g.fillStyle = lin(g, 0, y, 0, y + 3.2, [C.ombre(.5), C.ombre(0)]); g.fillRect(x, y, l, 3.2);
  g.fillStyle = lin(g, x, 0, x + 2.4, 0, [C.ombre(.4), C.ombre(0)]); g.fillRect(x, y, 2.4, h);
  g.restore();
  // cadre et petits bois
  g.strokeStyle = cadre; g.lineWidth = 1.1; forme(); g.stroke();
  g.lineWidth = .7;
  for (let i = 1; i < bois[0]; i++) ligne(g, [[x + l * i / bois[0], y + (arc ? l * .1 : 0)], [x + l * i / bois[0], y + h]], cadre, .7);
  for (let j = 1; j < bois[1]; j++) { const yy = y + h * j / bois[1]; if (!arc || yy > y + l / 2) ligne(g, [[x, yy], [x + l, yy]], cadre, .7); }
  // linteau et appui
  if (linteau) { rect(g, x - 2, y - 3.2, l + 4, 3, linteau); rect(g, x - 2, y - 3.2, l + 4, .5, "rgba(255,255,255,.3)"); rect(g, x - 2, y - .4, l + 4, .5, C.ombre(.3)); }
  if (appui) {
    rect(g, x - 2.2, y + h, l + 4.4, 2.2, appui);
    rect(g, x - 2.2, y + h, l + 4.4, .5, "rgba(255,255,255,.45)");
    g.fillStyle = lin(g, 0, y + h + 2.2, 0, y + h + 6, [C.ombre(ombreMur * .7), C.ombre(0)]);
    g.fillRect(x - 1.4, y + h + 2.2, l + 4.4, 3.8);
  }
  if (jardiniere) jardiniereFleurs(g, x - 1.5, y + h + .4, l + 3, jardiniere, graine);
}

// Jardinière de fleurs (bac + feuillage + fleurs) posée sur un appui.
export function jardiniereFleurs(g, x, y, l, fleurs = ["#e8566a", "#f4a3b4", "#ffffff"], graine = 1) {
  const r = alea(graine + 31);
  for (let i = 0; i < l * 1.6; i++) {
    const fx = x + r() * l, fy = y - 1 - r() * 3.6, rr = .9 + r() * 1.1;
    disque(g, fx, fy, rr, rr * .8, ["#3f6b3c", "#4f7d43", "#5f8e4c", "#35593a"][Math.floor(r() * 4)], r() * 3);
  }
  // feuilles qui retombent
  for (let i = 0; i < l / 3; i++) { const fx = x + r() * l; ligne(g, [[fx, y + 1], [fx + (r() - .5) * 2, y + 3 + r() * 3]], "#4a7a42", .7); }
  for (let i = 0; i < l * .9; i++) {
    const fx = x + 1 + r() * (l - 2), fy = y - 1.5 - r() * 3.6;
    disque(g, fx, fy, .75, .75, fleurs[Math.floor(r() * fleurs.length)]);
  }
  rect(g, x, y, l, 2.6, "#8a5a34");
  rect(g, x, y, l, .5, "rgba(255,225,180,.4)");
  rect(g, x, y + 2.1, l, .5, C.ombre(.35));
}

// Pot en terre cuite avec plante (lavande, géranium, buis, olivier).
export function pot(g, x, y, l, h, plante = "lavande", graine = 1) {
  const r = alea(graine + 77);
  if (plante === "lavande") {
    for (let i = 0; i < 26; i++) {
      const a = -Math.PI / 2 + (r() - .5) * 1.6, L = h * (.9 + r() * .9);
      const bx = x + l / 2 + (r() - .5) * l * .5, ex = bx + Math.cos(a) * L * .6, ey = y - Math.sin(-a) * L;
      ligne(g, [[bx, y], [ex, ey]], "#6f8a5a", .45);
      for (let k = 0; k < 4; k++) disque(g, ex - Math.cos(a) * k * .9, ey + k * .9, .7, .9, k % 2 ? "#8f78b8" : "#a48ccc");
    }
  } else if (plante === "buis" || plante === "olivier") {
    const cy = y - h * (plante === "buis" ? .75 : 1.3), rr = l * (plante === "buis" ? .62 : .75);
    if (plante === "olivier") ligne(g, [[x + l / 2, y], [x + l / 2 - 1, cy + 2], [x + l / 2 + 1, cy]], "#6a5040", 1);
    for (let i = 0; i < 60; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rr;
      const fx = x + l / 2 + Math.cos(a) * d, fy = cy + Math.sin(a) * d * .85;
      const clair = (fx - x - l / 2) + (fy - cy) < 0;
      disque(g, fx, fy, plante === "buis" ? 1.3 : 1.5, plante === "buis" ? 1.1 : .7,
        plante === "buis" ? (clair ? "#6e9a52" : "#3e6a3c") : (clair ? "#a9b88e" : "#6f8466"), r() * 3);
    }
  } else { // géranium
    for (let i = 0; i < 30; i++) disque(g, x + l / 2 + (r() - .5) * l * 1.2, y - 1 - r() * h * .8, 1.3, 1.1, ["#4f7d43", "#3f6b3c", "#5f8e4c"][i % 3]);
    for (let i = 0; i < 14; i++) disque(g, x + l / 2 + (r() - .5) * l, y - 2 - r() * h * .8, .9, .9, ["#e2453f", "#f06a5a", "#c8323a"][i % 3]);
  }
  g.fillStyle = lin(g, x, 0, x + l, 0, ["#d6865a", "#c46a43", "#9a4c30"]);
  chemin(g, [[x, y], [x + l, y], [x + l * .86, y + h], [x + l * .14, y + h]]); g.fill();
  rect(g, x - .6, y - .4, l + 1.2, 1.6, "#d88c62");
  rect(g, x - .6, y - .4, l + 1.2, .4, "rgba(255,230,200,.5)");
}

// Buisson / feuillage arrondi éclairé en haut à gauche.
export function feuillage(g, cx, cy, rx, ry, graine = 1, teintes = ["#7fa35c", "#5f8a4a", "#466f3e", "#34573a"], n = 140) {
  const r = alea(graine);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    const fx = cx + Math.cos(a) * d * rx, fy = cy + Math.sin(a) * d * ry;
    const lum = ((cx - fx) / rx + (cy - fy) / ry) * .5 + (r() - .5) * .5; // + éclairé en haut à gauche
    const k = lum > .35 ? 0 : lum > 0 ? 1 : lum > -.4 ? 2 : 3;
    disque(g, fx, fy, 1.6 + r() * 2.2, 1.2 + r() * 1.6, teintes[k], r() * 3);
  }
}

// Lanterne murale (potence + cage vitrée). Renvoie le point lumineux (pour la lueur animée).
export function lanterne(g, x, y, cote = 1, couleur = "#2b2622") {
  ligne(g, [[x, y], [x + 5 * cote, y], [x + 5 * cote, y + 2]], couleur, .8);
  ligne(g, [[x, y + 3], [x + 3 * cote, y]], couleur, .5);
  const cx = x + 5 * cote;
  poly(g, [[cx - 2.2, y + 2.6], [cx + 2.2, y + 2.6], [cx + 1.6, y + 8.6], [cx - 1.6, y + 8.6]], "#ffe3a0");
  g.fillStyle = rad(g, cx, y + 5.6, 0, 3, ["#fffbe6", "rgba(255,227,160,0)"]); g.fillRect(cx - 2.5, y + 2.6, 5, 6);
  ligne(g, [[cx - 2.4, y + 2.6], [cx + 2.4, y + 2.6]], couleur, 1);
  ligne(g, [[cx, y + 2.6], [cx, y + 8.6]], couleur, .35);
  poly(g, [[cx - 2.6, y + 2.6], [cx, y + .8], [cx + 2.6, y + 2.6]], couleur);
  rect(g, cx - 1.9, y + 8.6, 3.8, .9, couleur);
  return { x: cx, y: y + 5.6 };
}

// Texte peint (enseignes) : police à empattements, effet feuille d'or possible.
export function texte(g, chaine, x, y, taille, { couleur = C.creme, or = false, italique = false, graisse = 700, ombre = true, largeurMax } = {}) {
  g.save();
  g.font = `${italique ? "italic " : ""}${graisse} ${taille}px Georgia, "Noto Serif", "DejaVu Serif", serif`;
  g.textAlign = "center"; g.textBaseline = "middle";
  if (ombre) { g.fillStyle = "rgba(20,10,5,.45)"; g.fillText(chaine, x + taille * .05, y + taille * .07, largeurMax); }
  g.fillStyle = or ? lin(g, 0, y - taille * .5, 0, y + taille * .5, ["#fff2b8", "#f1cf6a", "#c08d2c", "#f6d77c"]) : couleur;
  g.fillText(chaine, x, y, largeurMax);
  g.restore();
}

// Ombre de contact au pied d'un volume (occlusion ambiante douce).
export function ombrePied(g, x0, x1, y, h = 5, a = .35) {
  g.fillStyle = lin(g, 0, y - h, 0, y, [C.ombre(0), C.ombre(a)]);
  g.fillRect(x0, y - h, x1 - x0, h);
}
