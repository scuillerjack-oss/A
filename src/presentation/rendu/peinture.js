// Boîte à outils de peinture Canvas 2D : formes, dégradés, textures procédurales,
// ombres internes et reflets. Tout est généré dans le navigateur (aucune image à télécharger).
import { hasard } from "../../domain/util.js";

export const W = 400;
export const H = 300;

export function toile(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function ellipse(g, x, y, rx, ry, couleur, rotation = 0) {
  g.fillStyle = couleur;
  g.beginPath();
  g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rotation, 0, Math.PI * 2);
  g.fill();
}

export function trait(g, points, couleur, epaisseur = 1) {
  g.strokeStyle = couleur;
  g.lineWidth = epaisseur;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.stroke();
}

export function courbe(g, d, couleur, epaisseur = 1, tirets = null) {
  g.save();
  g.strokeStyle = couleur;
  g.lineWidth = epaisseur;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (tirets) g.setLineDash(tirets);
  g.stroke(typeof d === "string" ? new Path2D(d) : d);
  g.restore();
}

export function remplir(g, d, couleur) {
  g.fillStyle = couleur;
  g.fill(typeof d === "string" ? new Path2D(d) : d, "evenodd");
}

export function lineaire(g, x0, y0, x1, y1, arrets) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  arrets.forEach((c, i) => Array.isArray(c) ? gr.addColorStop(c[0], c[1]) : gr.addColorStop(i / (arrets.length - 1), c));
  return gr;
}

export function radial(g, x0, y0, r0, x1, y1, r1, arrets) {
  const gr = g.createRadialGradient(x0, y0, r0, x1, y1, r1);
  arrets.forEach((c, i) => Array.isArray(c) ? gr.addColorStop(c[0], c[1]) : gr.addColorStop(i / (arrets.length - 1), c));
  return gr;
}

// Couleur hex -> rgba avec opacité, et éclaircir / assombrir.
export function rgb(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(hex, a) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function nuance(hex, k) {
  // k > 0 éclaircit vers le blanc, k < 0 assombrit vers le noir
  const [r, g, b] = rgb(hex);
  const f = v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

// Ombre interne le long du bord d'une forme (donne du volume).
export function ombreInterne(g, chemin, couleur, flou, dx = 0, dy = 0) {
  g.save();
  g.clip(chemin, "evenodd");
  const cadre = new Path2D();
  cadre.rect(-W, -H, W * 3, H * 3);
  cadre.addPath(chemin);
  g.shadowColor = couleur;
  g.shadowBlur = flou;
  g.shadowOffsetX = dx;
  g.shadowOffsetY = dy;
  g.fillStyle = "#000";
  g.fill(cadre, "evenodd");
  g.restore();
}

// Ombre portée douce sur l'établi.
export function ombrePortee(g, chemin, { flou = 18, dy = 10, couleur = "rgba(40,24,12,.45)" } = {}) {
  g.save();
  g.shadowColor = couleur;
  g.shadowBlur = flou;
  g.shadowOffsetY = dy;
  g.fillStyle = couleur;
  g.fill(chemin, "evenodd");
  g.restore();
}

// ---- Textures procédurales (mises en cache) ----
const textures = new Map();
function memo(cle, fabrique) {
  if (!textures.has(cle)) textures.set(cle, fabrique());
  return textures.get(cle);
}

// Grain fin noir et blanc, utilisé en « overlay » pour casser l'aspect lisse.
export function grain(taille = 128, graine = 7, force = 40) {
  return memo(`grain${taille}-${graine}-${force}`, () => {
    const c = toile(taille, taille);
    const g = c.getContext("2d");
    const img = g.createImageData(taille, taille);
    const rand = hasard(graine);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rand() - .5) * 2 * force;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  });
}

// Tissage (toile, coton) : fils croisés.
export function tissage(pas = 4, clair = "rgba(255,255,255,.16)", sombre = "rgba(0,0,0,.16)") {
  return memo(`tissage${pas}${clair}${sombre}`, () => {
    const c = toile(pas * 2, pas * 2);
    const g = c.getContext("2d");
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const horizontal = (i + j) % 2 === 0;
      const x = i * pas, y = j * pas;
      const gr = horizontal ? g.createLinearGradient(x, y, x, y + pas) : g.createLinearGradient(x, y, x + pas, y);
      gr.addColorStop(0, sombre); gr.addColorStop(.45, clair); gr.addColorStop(1, sombre);
      g.fillStyle = gr;
      g.fillRect(x, y, pas, pas);
    }
    return c;
  });
}

// Grain de cuir : petites alvéoles irrégulières.
export function grainCuir() {
  return memo("cuir", () => {
    const c = toile(96, 96);
    const g = c.getContext("2d");
    const rand = hasard(31);
    for (let i = 0; i < 420; i++) {
      const x = rand() * 96, y = rand() * 96, r = .8 + rand() * 2.2;
      for (const [ox, oy] of [[0, 0], [96, 0], [-96, 0], [0, 96], [0, -96]]) {
        ellipse(g, x + ox, y + oy, r, r * (.6 + rand() * .4), `rgba(0,0,0,${.05 + rand() * .1})`, rand() * 3);
        ellipse(g, x + ox - .5, y + oy - .6, r * .5, r * .3, `rgba(255,255,255,${.03 + rand() * .06})`);
      }
    }
    return c;
  });
}

// Fibres (coco, laine, fourrure) : courts traits orientés.
export function fibres(longueur = 6, densite = 900, graine = 3) {
  return memo(`fibres${longueur}-${densite}-${graine}`, () => {
    const c = toile(128, 128);
    const g = c.getContext("2d");
    const rand = hasard(graine);
    g.lineCap = "round";
    for (let i = 0; i < densite; i++) {
      const x = rand() * 128, y = rand() * 128, a = (rand() - .5) * 1.2 + Math.PI / 2 * (graine % 2);
      const l = longueur * (.5 + rand());
      const clair = rand() < .45;
      g.strokeStyle = clair ? `rgba(255,240,210,${.08 + rand() * .14})` : `rgba(30,15,5,${.08 + rand() * .16})`;
      g.lineWidth = .5 + rand() * .9;
      for (const [ox, oy] of [[0, 0], [128, 0], [-128, 0], [0, 128], [0, -128]]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
        g.stroke();
      }
    }
    return c;
  });
}

// Métal brossé : stries horizontales fines.
export function brosse() {
  return memo("brosse", () => {
    const c = toile(256, 64);
    const g = c.getContext("2d");
    const rand = hasard(11);
    for (let i = 0; i < 380; i++) {
      const y = rand() * 64, x = rand() * 256, l = 30 + rand() * 120;
      g.strokeStyle = rand() < .5 ? `rgba(255,255,255,${.04 + rand() * .08})` : `rgba(0,0,0,${.04 + rand() * .08})`;
      g.lineWidth = .4 + rand() * .7;
      for (const ox of [0, -256, 256]) {
        g.beginPath(); g.moveTo(x + ox, y); g.lineTo(x + ox + l, y + (rand() - .5)); g.stroke();
      }
    }
    return c;
  });
}

// Veines de bois : longues ondulations avec nœuds.
export function veinesBois(teinte = "#9a6236") {
  return memo(`bois${teinte}`, () => {
    const c = toile(400, 300);
    const g = c.getContext("2d");
    const rand = hasard(5);
    g.fillStyle = teinte;
    g.fillRect(0, 0, 400, 300);
    for (let i = 0; i < 70; i++) {
      const y0 = rand() * 320 - 10, amp = 2 + rand() * 6, freq = .01 + rand() * .02, ph = rand() * 6;
      g.strokeStyle = rand() < .6 ? `rgba(60,30,10,${.12 + rand() * .2})` : `rgba(255,220,170,${.08 + rand() * .12})`;
      g.lineWidth = .5 + rand() * 2.2;
      g.beginPath();
      for (let x = -5; x <= 405; x += 5) {
        const y = y0 + Math.sin(x * freq + ph) * amp + Math.sin(x * .05 + i) * 1.2;
        x === -5 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const x = 40 + rand() * 320, y = 30 + rand() * 240;
      for (let r = 2; r < 16; r += 2.5) {
        g.strokeStyle = `rgba(60,30,10,${.25 - r * .012})`;
        g.lineWidth = 1;
        g.beginPath(); g.ellipse(x, y, r * 2.2, r * .8, 0, 0, Math.PI * 2); g.stroke();
      }
    }
    return c;
  });
}

// Applique une texture en motif répété dans la forme (déjà clipée), avec un mode de fusion.
export function motif(g, texture, { alpha = 1, mode = "source-over", echelle = 1, rotation = 0 } = {}) {
  const p = g.createPattern(texture, "repeat");
  if (!p) return;
  if (p.setTransform && (echelle !== 1 || rotation)) {
    p.setTransform(new DOMMatrix().rotate(rotation).scale(echelle));
  }
  g.save();
  g.globalAlpha = alpha;
  g.globalCompositeOperation = mode;
  g.fillStyle = p;
  g.fillRect(-20, -20, W + 40, H + 40);
  g.restore();
}

// Lumière d'atelier : halo chaud en haut à gauche, assombrissement en bas à droite.
export function eclairage(g, intensite = 1, cx = 140, cy = 80) {
  g.save();
  g.globalCompositeOperation = "soft-light";
  g.fillStyle = radial(g, cx, cy, 10, cx + 60, cy + 60, 300, [
    [0, `rgba(255,250,230,${.75 * intensite})`], [.5, "rgba(128,128,128,0)"], [1, `rgba(0,0,10,${.6 * intensite})`]
  ]);
  g.fillRect(0, 0, W, H);
  g.restore();
}

// Reflet spéculaire doux (plastique, verre, métal).
export function reflet(g, x, y, rx, ry, alpha = .7, rotation = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rotation);
  g.fillStyle = radial(g, 0, 0, 0, 0, 0, Math.max(rx, ry), [
    [0, `rgba(255,255,255,${alpha})`], [.55, `rgba(255,255,255,${alpha * .35})`], [1, "rgba(255,255,255,0)"]
  ]);
  g.scale(1, ry / rx);
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

// Points de couture.
export function couture(g, d, couleur = "rgba(255,240,220,.8)", epaisseur = 1.2, tirets = [3.5, 3]) {
  courbe(g, d, "rgba(0,0,0,.25)", epaisseur + .6, tirets);
  g.save();
  g.translate(-.4, -.5);
  courbe(g, d, couleur, epaisseur, tirets);
  g.restore();
}
