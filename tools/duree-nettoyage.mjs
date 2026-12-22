// Mesure de la durée de nettoyage : nombre de traits du robot (un trait = un aller sur toute la largeur de l'objet),
// sur tous les objets, 3 graines chacun, pour chaque palier de matériel.
// Usage : node tools/duree-nettoyage.mjs
import { creerSurface } from "../src/domain/surface.js";
import { IDS_OBJETS } from "../src/domain/objets.js";
import { OUTILS } from "../src/domain/outils.js";
import { nettoyer, compteur } from "../tests/helpers/robot.js";
export function mesurer(palier = 0) {
  compteur.lignes = 0;
  const equipes = Object.fromEntries(OUTILS.map(o => [o, palier]));
  for (const id of IDS_OBJETS) for (const graine of [17, 4242, 99]) nettoyer(creerSurface(id, graine, true), equipes);
  return compteur.lignes;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const [s, p, e] = [0, 1, 2].map(mesurer);
  console.log(JSON.stringify({ objets: IDS_OBJETS.length, standard: s, pro: p, expert: e,
    gainPro: `${Math.round((1 - p / s) * 100)} %`, gainExpert: `${Math.round((1 - e / s) * 100)} %` }));
}
