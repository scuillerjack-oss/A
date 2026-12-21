// L'établi en bois sous l'objet, et le fond complet (établi + objet) mis en cache.
import { W, H, toile, lineaire, radial, trait, ellipse, grain, motif } from "./peinture.js";
import { peindreObjet } from "./objets.js";
import { hasard } from "../../domain/util.js";

const ECHELLE = 2; // les fonds sont peints en 800 × 600 pour rester nets sur les écrans denses

let etabliCache = null;
export function etabli() {
  if (etabliCache) return etabliCache;
  const c = toile(W * ECHELLE, H * ECHELLE);
  const g = c.getContext("2d");
  g.scale(ECHELLE, ECHELLE);
  const rand = hasard(77);
  const planches = [-2, 58, 121, 183, 246, 310];
  const teintes = ["#c89058", "#d29c62", "#bf8650", "#cd965c", "#c48c55"];
  for (let p = 0; p < planches.length - 1; p++) {
    const y0 = planches[p], y1 = planches[p + 1];
    g.save();
    g.beginPath(); g.rect(0, y0, W, y1 - y0); g.clip();
    g.fillStyle = lineaire(g, 0, y0, 0, y1, [teintes[p], teintes[(p + 2) % 5], teintes[p]]);
    g.fillRect(0, y0, W, y1 - y0);
    // fil du bois : longues lignes presque droites
    for (let k = 0; k < 34; k++) {
      const y = y0 + rand() * (y1 - y0), amp = .5 + rand() * 2.2, f = .004 + rand() * .01, ph = rand() * 6;
      g.strokeStyle = rand() < .65 ? `rgba(90,50,20,${.08 + rand() * .16})` : `rgba(255,230,190,${.06 + rand() * .12})`;
      g.lineWidth = .4 + rand() * 1.4;
      g.beginPath();
      for (let x = -4; x <= W + 4; x += 8) {
        const yy = y + Math.sin(x * f + ph) * amp;
        x === -4 ? g.moveTo(x, yy) : g.lineTo(x, yy);
      }
      g.stroke();
    }
    // un nœud par planche, une fois sur deux
    if (rand() < .55) {
      const x = 40 + rand() * 320, y = y0 + 14 + rand() * (y1 - y0 - 28);
      for (let r = 1.5; r < 11; r += 2) {
        g.strokeStyle = `rgba(80,40,15,${.32 - r * .022})`;
        g.lineWidth = 1;
        g.beginPath(); g.ellipse(x, y, r * 2.4, r * .75, 0, 0, Math.PI * 2); g.stroke();
      }
      ellipse(g, x, y, 3, 1.2, "rgba(70,35,12,.55)");
    }
    g.restore();
  }
  // joints et clous
  for (const y of planches.slice(1, -1)) {
    g.fillStyle = "rgba(55,28,10,.6)";
    g.fillRect(0, y - 1, W, 2.2);
    g.fillStyle = "rgba(255,230,180,.3)";
    g.fillRect(0, y + 1.2, W, 1);
  }
  for (let p = 0; p < planches.length - 1; p++) {
    const y = planches[p] + 10;
    for (const x of [16, 384]) {
      ellipse(g, x, y, 2.3, 2.3, "rgba(50,30,15,.7)");
      ellipse(g, x - .6, y - .6, .9, .9, "rgba(255,240,210,.55)");
    }
  }
  // traces d'usage
  for (let i = 0; i < 14; i++) {
    const x = rand() * W, y = rand() * H;
    trait(g, [[x, y], [x + 8 + rand() * 30, y + (rand() - .5) * 6]], "rgba(70,40,20,.18)", .6);
  }
  ellipse(g, 52, 262, 20, 9, "rgba(90,50,20,.08)");
  ellipse(g, 352, 40, 26, 10, "rgba(90,50,20,.07)");
  motif(g, grain(128, 4, 50), { alpha: .12, mode: "overlay" });
  // lumière de la lampe d'atelier et vignettage
  g.fillStyle = radial(g, 170, 110, 20, 200, 150, 300, [
    [0, "rgba(255,244,214,.28)"], [.55, "rgba(255,244,214,0)"], [1, "rgba(40,18,4,.55)"]
  ]);
  g.fillRect(0, 0, W, H);
  etabliCache = c;
  return c;
}

const fonds = new Map();
export function fondObjet(id) {
  if (fonds.has(id)) return fonds.get(id);
  const c = toile(W * ECHELLE, H * ECHELLE);
  const g = c.getContext("2d");
  const base = etabli();
  g.drawImage(base, 0, 0);
  g.scale(ECHELLE, ECHELLE);
  peindreObjet(g, id, base);
  fonds.set(id, c);
  return c;
}

// Objet seul (fond transparent), pour les vignettes de la collection et du bilan.
const seuls = new Map();
export function objetSeul(id) {
  if (seuls.has(id)) return seuls.get(id);
  const c = toile(W * ECHELLE, H * ECHELLE);
  const g = c.getContext("2d");
  g.scale(ECHELLE, ECHELLE);
  peindreObjet(g, id, null);
  seuls.set(id, c);
  return c;
}

export function viderCaches() {
  fonds.clear();
  seuls.clear();
}

export { lineaire };
