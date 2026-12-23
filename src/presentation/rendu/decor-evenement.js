// Décor des événements à thème (0.13.0) : purement décoratif, jamais interactif, jamais sur la zone de nettoyage.
//  - établi : guirlande de cœurs le long du bord haut (hors de l'étiquette du nom d'objet et de la plaque « À neuf ! »)
//    et quelques pétales posés dans les coins libres ;
//  - rue : fanions à cœurs tendus du lampadaire à l'arbre, pétales qui volent, couronne sur la porte ;
//  - récompense de collection : arche de roses devant l'atelier (gardée pour toujours).
// Repère 400 × 300, comme le reste du rendu.
import { ellipse, trait, remplir, lineaire, radial, courbe } from "./peinture.js";
import { cheminCoeur } from "./objets-valentin.js";

// Marqueur ajouté à la liste « décor » de l'établi (etabli.js met les fonds en cache par décor).
export const DECOR_EVENEMENT = "evenement:";
export const decorAvecEvenement = (decor, id) => (id ? [...decor, `${DECOR_EVENEMENT}${id}`] : decor);

const ROSES = ["#c8384f", "#e7798b", "#f4c3cb", "#9e2238"];

function coeur(g, x, y, s, couleur, contour = null) {
  const p = new Path2D(cheminCoeur(x, y, s));
  g.fillStyle = couleur; g.fill(p);
  if (contour) { g.strokeStyle = contour; g.lineWidth = .7; g.stroke(p); }
}

function petale(g, x, y, s, angle, couleur) {
  g.save(); g.translate(x, y); g.rotate(angle);
  g.fillStyle = lineaire(g, 0, -s, 0, s, [couleur, "#7e1c31"]);
  g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .9, -s * .6, s * .7, s * .8, 0, s); g.bezierCurveTo(-s * .7, s * .8, -s * .9, -s * .6, 0, -s); g.fill();
  g.strokeStyle = "rgba(255,230,235,.45)"; g.lineWidth = .5; g.beginPath(); g.moveTo(0, -s * .7); g.quadraticCurveTo(s * .2, 0, 0, s * .7); g.stroke();
  g.restore();
}

// Guirlande : cordon qui pend entre deux points, cœurs suspendus.
function guirlande(g, x0, y0, x1, y1, fleche, nb, taille) {
  const pt = k => {
    const u = k / nb;
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * fleche];
  };
  const pts = Array.from({ length: nb + 1 }, (_, k) => pt(k));
  trait(g, pts, "rgba(90,40,30,.55)", .9);
  for (let k = 1; k < nb; k++) {
    const [x, y] = pts[k];
    trait(g, [[x, y], [x, y + taille * .6]], "rgba(90,40,30,.45)", .5);
    coeur(g, x + .6, y + taille * 1.75, taille, "rgba(60,10,20,.3)");
    coeur(g, x, y + taille * 1.6, taille, radial(g, x - taille * .3, y + taille, .5, x, y + taille * 1.6, taille * 1.3,
      [k % 3 === 1 ? "#ffd3da" : "#ff8fa2", ROSES[k % 4], "#7e1c31"]));
  }
}

// ---------- Établi (appelé par etabli.js à la fin du décor) ----------
export function peindreEtabliEvenement(g, decor = []) {
  const id = decor.find(d => d.startsWith(DECOR_EVENEMENT))?.slice(DECOR_EVENEMENT.length);
  if (id !== "saint-valentin") return;
  const lampe = decor.includes("lampe"), enseigne = decor.includes("enseigne");
  // guirlande en deux pans, libres de la plaque (172-228) et de la lampe (326-384)
  guirlande(g, enseigne ? 112 : 96, -2, enseigne ? 168 : 200, -2, 14, 5, 4.2);
  guirlande(g, enseigne ? 232 : 200, -2, lampe ? 322 : 396, -2, 14, lampe ? 4 : 7, 4.2);
  // pétales posés sur les planches, dans les coins (hors des objets et des améliorations)
  for (const [x, y, s, a, c] of [[372, 128, 5, .6, "#d94a62"], [384, 150, 4, -1.1, "#ee8a9b"], [364, 170, 3.6, 2.2, "#c8384f"],
    [22, 116, 4.6, -.4, "#e7798b"], [12, 140, 3.8, 1.4, "#c8384f"], [30, 158, 3.4, .2, "#f2a4b1"]]) {
    ellipse(g, x + 1, y + 2, s * .8, s * .5, "rgba(60,20,10,.18)");
    petale(g, x, y, s, a, c);
  }
}

// ---------- Rue ----------
// Appelé DANS le plan de la rue (option `apres` de dessinerRue) : suit le zoom et la parallaxe.
// t : temps en ms (pétales) ; px : largeur en pixels du plan de rue en cache ; actif : événement en cours ;
// recompenses : décorations exclusives gagnées. 0.14.1 : l'arche et les fanions (immobiles) sont peints UNE fois dans
// un calque transparent en cache, à la taille du plan de rue ; seuls les pétales sont redessinés à chaque image.
export function dessinerRueEvenement(g, t = 0, { actif = false, recompenses = [], px = 560 } = {}) {
  const arche = recompenses.includes("arche-roses");
  if (arche || actif) g.drawImage(calqueRue(px, actif, arche), 0, 0, 400, 300);
  if (!actif) return;
  // pétales portés par le vent
  for (let k = 0; k < 9; k++) {
    const p = ((t / 9000) + k / 9) % 1;
    const x = (k * 47 + p * 460) % 440 - 20, y = 60 + p * 180 + Math.sin(t / 700 + k) * 8;
    petale(g, x, y, 2.6 + (k % 3) * .7, t / 900 + k, ROSES[k % 4]);
  }
}

// Calques en cache (au plus 2 : la taille courante suffit ; une rotation d'écran en crée un nouveau).
const calques = new Map();
export function calqueRue(px, actif, arche) {
  const cle = `${px}|${actif ? 1 : 0}|${arche ? 1 : 0}`;
  if (calques.has(cle)) return calques.get(cle);
  if (calques.size >= 2) calques.delete(calques.keys().next().value);
  const c = document.createElement("canvas");
  c.width = px; c.height = Math.round(px * .75);
  const g = c.getContext("2d");
  g.scale(px / 400, c.height / 300);
  if (arche) archeDeRoses(g);
  if (actif) fanions(g);
  calques.set(cle, c);
  return c;
}

// fanions à cœurs tendus en haut de la rue, au-dessus des toits (0.13.1 : réalignés sur la rue de la 0.11.0)
function fanions(g) {
  const nb = 20, pts = [];
  for (let k = 0; k <= nb; k++) { const u = k / nb; pts.push([-6 + u * 412, 26 + Math.sin(u * Math.PI) * 14]); }
  trait(g, pts, "rgba(70,40,30,.7)", .8);
  for (let k = 0; k < nb; k++) {
    const [xa, ya] = pts[k], [xb, yb] = pts[k + 1];
    const mx = (xa + xb) / 2, my = (ya + yb) / 2;
    const c = ["#c8384f", "#f4c3cb", "#e7798b", "#fffaf0"][k % 4];
    remplir(g, `M${xa + 1} ${ya} L${xb - 1} ${yb} L${mx} ${my + 14} Z`, "rgba(40,10,10,.18)");
    remplir(g, `M${xa + 1} ${ya - 1} L${xb - 1} ${yb - 1} L${mx} ${my + 12} Z`, c);
    coeur(g, mx, my + 3.5, 2.3, k % 4 === 0 ? "#fffaf0" : "#c8384f");
  }
}

// Arche de roses sur la petite place, au premier plan (récompense de collection, gardée pour toujours) :
// entre la fontaine et la statue, devant tous les bâtiments, sans en cacher aucun.
function archeDeRoses(g) {
  g.save();
  // petit parvis pavé (rejoint la place si la fontaine ou la statue sont installées)
  g.beginPath(); g.ellipse(200, 294, 50, 10, 0, 0, Math.PI * 2);
  g.fillStyle = radial(g, 200, 294, 4, 200, 294, 50, [[0, "#ddd2ba"], [1, "#bdb096"]]); g.fill();
  g.strokeStyle = "rgba(90,80,60,.4)"; g.lineWidth = 1; g.stroke();
  g.beginPath(); g.ellipse(200, 297, 36, 4, 0, 0, Math.PI * 2); g.fillStyle = "rgba(40,30,20,.2)"; g.fill();
  // montants et arceau en fer forgé
  for (const x of [172, 228]) {
    trait(g, [[x, 298], [x, 262]], "#2f3a40", 2.4);
    trait(g, [[x - 4, 298], [x + 4, 298]], "#2f3a40", 3);
  }
  courbe(g, "M172 264 Q172 232 200 230 Q228 232 228 264", "#2f3a40", 2.4);
  courbe(g, "M177 264 Q177 238 200 236 Q223 238 223 264", "rgba(47,58,64,.6)", 1.2);
  // rosier grimpant : feuilles et roses le long de l'arche
  const le_long = [];
  for (let k = 0; k <= 22; k++) {
    const u = k / 22;
    if (u < .3) le_long.push([172, 298 - u / .3 * 34]);
    else if (u > .7) le_long.push([228, 264 + (u - .7) / .3 * 34]);
    else { const a = Math.PI * (1 - (u - .3) / .4); le_long.push([200 + Math.cos(a) * 28, 264 - Math.sin(a) * 33]); }
  }
  le_long.forEach(([x, y], k) => {
    ellipse(g, x + (k % 2 ? 4 : -4), y + 1, 4, 2.4, k % 3 ? "#3d7a45" : "#2c5e34", k);
    if (k % 2 === 0) {
      ellipse(g, x, y, 3.4, 3.2, radial(g, x - 1, y - 1, .3, x, y, 3.6, ["#ffb3c0", ROSES[k % 4 === 2 ? 1 : 0], "#6e0b1d"]));
      ellipse(g, x - .8, y - .8, 1, 1, "rgba(255,230,235,.8)");
    }
  });
  // cœur suspendu sous l'arceau
  trait(g, [[200, 232], [200, 244]], "rgba(60,40,30,.7)", .6);
  coeur(g, 200, 250, 5.5, radial(g, 198, 248, .5, 200, 250, 7, ["#ff9aac", "#c8384f", "#7e1c31"]), "rgba(255,230,235,.7)");
  g.restore();
}

// Petite vignette de la récompense (réglages, collection) : l'arche seule sur fond transparent, repère 400 × 300.
export { archeDeRoses };
