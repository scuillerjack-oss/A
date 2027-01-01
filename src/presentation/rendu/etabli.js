// L'établi en bois sous l'objet, et le fond complet (établi + objet) mis en cache.
import { W, H, toile, lineaire, radial, trait, ellipse, grain, motif } from "./peinture.js";
import { peindreObjet, cheminObjet } from "./objets.js";
import { OBJETS } from "../../domain/objets.js";
import { forme } from "../../domain/geometrie.js";
import { hasard } from "../../domain/util.js";
import { langue } from "../../domain/i18n.js";
import { etabliNuit, etabliMarbre } from "./ambiances.js";
import { peindreEtabliEvenement } from "./decor-evenement.js";

const ECHELLE = 2; // les fonds sont peints en 800 × 600 pour rester nets sur les écrans denses

const etablis = new Map();
// 0.29.0 : ambiance de l'établi (Pack Prestige) ; « classique » = le bois.
const PEINTRES = { nuit: etabliNuit, marbre: etabliMarbre };
let ambiance = "classique";
export function definirAmbiance(a) {
  if (a === ambiance) return;
  ambiance = a;
  fonds.clear(); // fonds de l'ancienne ambiance : place rendue tout de suite (téléphones modestes)
}
// decor : liste des améliorations d'atelier achetées (src/domain/atelier.js), dessinées en bord d'établi,
// hors de la zone des objets.
export function etabli(decor = []) {
  const cle = `${ambiance}|${[...decor].sort().join()}`;
  if (etablis.has(cle)) return etablis.get(cle);
  const c = toile(W * ECHELLE, H * ECHELLE);
  const g = c.getContext("2d");
  g.scale(ECHELLE, ECHELLE);
  if (PEINTRES[ambiance]) {
    PEINTRES[ambiance](g);
    peindreDecor(g, decor);
    etablis.set(cle, c);
    return c;
  }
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
  peindreDecor(g, decor);
  etablis.set(cle, c);
  return c;
}

function peindreDecor(g, decor) {
  const a = id => decor.includes(id);
  if (a("lampe")) {
    g.save();
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = radial(g, 340, 0, 10, 300, 60, 260, [[0, "rgba(255,236,170,.9)"], [1, "rgba(255,236,170,0)"]]);
    g.fillRect(0, 0, W, H);
    g.restore();
    g.fillStyle = lineaire(g, 330, 0, 380, 16, ["#f6dc8a", "#b9892c", "#6e4f14"]);
    g.beginPath(); g.moveTo(326, 0); g.lineTo(384, 0); g.quadraticCurveTo(378, 16, 355, 17); g.quadraticCurveTo(332, 16, 326, 0); g.fill();
    ellipse(g, 355, 15, 12, 3, "rgba(255,250,215,.95)");
  }
  if (a("plante")) {
    // pot en bas à gauche, hors de la zone de l'étiquette du nom d'objet (en haut à gauche)
    const feuille = (x, y, l, ang, c) => {
      g.save(); g.translate(x, y); g.rotate(ang);
      g.fillStyle = c;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .32, l, 0); g.quadraticCurveTo(l * .5, l * .32, 0, 0); g.fill();
      g.strokeStyle = "rgba(20,60,25,.5)"; g.lineWidth = .8;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke();
      g.restore();
    };
    ellipse(g, 26, 300, 30, 22, "rgba(60,30,10,.25)");
    [[20, 284, 38, -1.9, "#3f8a4a"], [24, 284, 34, -1.2, "#2f7040"], [16, 286, 30, -2.6, "#4c9a55"], [28, 286, 30, -.6, "#357d45"]]
      .forEach(([x, y, l, ang, c]) => feuille(x, y, l, ang, c));
    g.fillStyle = lineaire(g, 0, 280, 0, 300, ["#d07a4a", "#9a4a28"]);
    g.beginPath(); g.moveTo(4, 282); g.lineTo(40, 282); g.lineTo(36, 302); g.lineTo(8, 302); g.fill();
    g.fillStyle = "rgba(255,220,190,.3)"; g.fillRect(4, 282, 36, 3);
  }
  if (a("outils")) {
    // tournevis et pince posés dans le coin bas gauche
    g.save(); g.translate(58, 286); g.rotate(-.12);
    g.fillStyle = "#c94a3a"; g.beginPath(); g.roundRect(0, -5, 22, 10, 4); g.fill();
    g.fillStyle = "#b8c2c4"; g.fillRect(22, -1.6, 26, 3.2);
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(2, -3.5, 18, 2);
    g.restore();
    g.save(); g.translate(112, 288); g.rotate(-.12);
    g.strokeStyle = "#2f6b8f"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath(); g.moveTo(0, 0); g.lineTo(18, -4); g.moveTo(0, 6); g.lineTo(18, 9); g.stroke();
    g.strokeStyle = "#9aa6a8"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(18, -4); g.lineTo(30, 3); g.moveTo(18, 9); g.lineTo(30, 3); g.stroke();
    g.restore();
  }
  if (a("radio")) {
    g.save(); g.translate(340, 262); g.rotate(-.06);
    g.fillStyle = "rgba(40,20,5,.35)"; g.beginPath(); g.roundRect(3, 4, 48, 36, 7); g.fill();
    g.fillStyle = lineaire(g, 0, 0, 0, 34, ["#8a5a34", "#5b3518"]); g.beginPath(); g.roundRect(0, 0, 48, 34, 7); g.fill();
    g.fillStyle = "#e9d8b0"; g.beginPath(); g.roundRect(5, 5, 22, 13, 3); g.fill();
    for (let x = 7; x < 26; x += 3) { g.fillStyle = "rgba(90,60,30,.6)"; g.fillRect(x, 8, 1, 7); }
    ellipse(g, 37, 11, 5, 5, "#d9a93f"); ellipse(g, 37, 25, 4, 4, "#d9a93f");
    g.fillStyle = "rgba(0,0,0,.3)"; for (let x = 6; x < 28; x += 3.5) g.fillRect(x, 22, 2, 8);
    g.restore();
  }
  if (a("enseigne")) {
    // en haut au centre, hors de la zone de l'étiquette du nom d'objet (en haut à gauche)
    g.fillStyle = "rgba(40,20,5,.35)"; g.beginPath(); g.roundRect(174, 3, 56, 14, 4); g.fill();
    g.fillStyle = lineaire(g, 172, 0, 172, 14, ["#fbe7a6", "#d9a93f", "#8f6a1c"]); g.beginPath(); g.roundRect(172, 1, 56, 14, 4); g.fill();
    g.fillStyle = "#5a3e0c"; g.font = "700 8.5px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("À NEUF !", 200, 8.5);
    ellipse(g, 176.5, 8, 1.2, 1.2, "#5a3e0c"); ellipse(g, 223.5, 8, 1.2, 1.2, "#5a3e0c");
  }
  peindreEtabliEvenement(g, decor); // 0.13.0 : décor d'événement (Saint-Valentin), purement décoratif
}

// Édition dorée (objet rare, 0.3.0) : même dessin, teinté or, liseré et éclats.
function dorer(g, id) {
  const chemin = cheminObjet(id);
  g.save();
  g.clip(chemin, "evenodd");
  // 1) on retire les couleurs d'origine (basket rayée…), 2) teinte or, 3) on éclaircit les objets sombres (vase…)
  g.globalCompositeOperation = "saturation";
  g.fillStyle = "#808080";
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "color";
  g.fillStyle = "rgb(212,165,44)";
  g.fillRect(0, 0, W, H);
  // les zones blanches (toile de la basket, verre) gardaient leur blanc : on les teinte or
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "rgba(238,186,70,.55)";
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "screen";
  g.fillStyle = "rgba(150,110,30,.35)";
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "overlay";
  g.fillStyle = lineaire(g, 60, 40, 340, 260, ["rgba(255,240,170,.55)", "rgba(160,110,20,.25)", "rgba(255,230,150,.5)"]);
  g.fillRect(0, 0, W, H);
  g.restore();
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = "rgba(255,226,130,.9)";
  g.stroke(chemin);
  g.restore();
  const b = OBJETS[id] && cheminBoite(id);
  for (const [fx, fy, r] of [[.2, .25, 5], [.75, .2, 4], [.85, .7, 6], [.35, .8, 3.5]]) {
    const x = b.x0 + (b.x1 - b.x0) * fx, y = b.y0 + (b.y1 - b.y0) * fy;
    g.fillStyle = "rgba(255,252,225,.95)";
    g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r);
    g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill();
  }
}

const cheminBoite = id => forme(OBJETS[id].silhouette).boite;

// 0.30.0 : seuls les derniers fonds sont gardés. Chacun pèse 2 Mo : à 100 objets, plus la collection, le jeu montait à
// 400 Mo d'images et un téléphone modeste pouvait fermer l'appli.
const FONDS_MAX = 8;
const fonds = new Map();
export function fondObjet(id, decor = [], rare = false) {
  const cle = `${langue()}|${ambiance}|${id}|${[...decor].sort().join()}|${rare ? "or" : ""}`;
  const connu = fonds.get(cle);
  if (connu) { fonds.delete(cle); fonds.set(cle, connu); return connu; } // redevient le plus récent
  const c = toile(W * ECHELLE, H * ECHELLE);
  const g = c.getContext("2d");
  const base = etabli(decor);
  g.drawImage(base, 0, 0);
  g.scale(ECHELLE, ECHELLE);
  peindreObjet(g, id, base);
  if (rare) dorer(g, id);
  fonds.set(cle, c);
  if (fonds.size > FONDS_MAX) fonds.delete(fonds.keys().next().value);
  return c;
}

// 0.31.3 (vidéo de Jack : poêle mouillée ou sèche, aucune différence) : part « sombre » d'un objet, de 0 (clair) à 1
// (noir). Mesuré sur les 130 objets : seuls les
// vraiment noirs en ont besoin (les bruns et bleus foncés se lisent mieux avec le rendu habituel). Sur un objet noir, l'eau et la crasse foncées ne se voient pas : CoucheSalete les éclaircit d'autant.
const luminosites = new Map();
const borne = v => Math.min(1, Math.max(0, v));
export const noirceur = (id, rare) => borne((70 - teinteMoyenne(id, rare).lum) / 9);
// 0.31.4 (vidéo de Jack : mouton blanc devenu ardoise, pantoufle dorée devenue verte) : plus l'objet est clair, plus l'eau est légère.
export const clarte = (id, rare) => borne((teinteMoyenne(id, rare).lum - 105) / 60);
// Objet jaune ou doré : du bleu par-dessus donne du vert, l'eau y est donc grise.
export const jaune = (id, rare) => borne((teinteMoyenne(id, rare).jaune - 50) / 40);
export const reglagesEau = (id, rare) => ({ noir: noirceur(id, rare), clair: clarte(id, rare), jaune: jaune(id, rare) });
function teinteMoyenne(id, rare = false) {
  const cle = `${id}|${rare ? "or" : ""}`;
  if (luminosites.has(cle)) return luminosites.get(cle);
  let k = { lum: 105, jaune: 0 };
  try {
    const c = toile(80, 60), g = c.getContext("2d");
    g.scale(80 / W, 60 / H);
    peindreObjet(g, id, null);
    if (rare) dorer(g, id);
    const d = g.getImageData(0, 0, 80, 60).data;
    let total = 0, chaud = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { total += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; chaud += Math.min(d[i], d[i + 1]) - d[i + 2]; /* rouge ET vert : ni les bruns ni les rouges */ n++; }
    if (n) k = { lum: total / n, jaune: chaud / n };
  } catch { /* canvas illisible : rendu habituel */ }
  luminosites.set(cle, k);
  return k;
}

// Objet seul (fond transparent), en grand ; pas gardé en mémoire (voir vignetteObjet).
export function objetSeul(id, rare = false) {
  const c = toile(W * ECHELLE, H * ECHELLE);
  const g = c.getContext("2d");
  g.scale(ECHELLE, ECHELLE);
  peindreObjet(g, id, null);
  if (rare) dorer(g, id);
  return c;
}

// Vignette de la collection (280 × 210) : c'est elle qu'on garde, 8 fois plus légère que le grand dessin.
// La langue compte : le paillasson dit « BIENVENUE » ou « WELCOME ».
const vignettes = new Map();
export function vignetteObjet(id, rare = false) {
  const cle = `${langue()}|${id}|${rare ? "or" : ""}`;
  if (!vignettes.has(cle)) {
    const c = toile(280, 210);
    c.getContext("2d").drawImage(objetSeul(id, rare), 0, 0, 280, 210);
    vignettes.set(cle, c);
  }
  return vignettes.get(cle);
}

export function viderCaches() {
  fonds.clear();
  vignettes.clear();
}

export { lineaire };
