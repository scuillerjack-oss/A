// 0.29.0 (Jack, 31/12/2026 : « réadapte les récompenses et prix, fais-le direct sur une base de 100 objets ») :
// tant que le catalogue gratuit n'a pas ses 100 objets, on le complète par des objets fictifs de même valeur que leurs
// voisins, répartis dans le programme. Aucun effet dans le jeu : seulement pour régler et vérifier les prix.
import { ORDRE } from "../../src/domain/programme.js";
import { OBJETS } from "../../src/domain/objets.js";

export const BASE = 100;
export function completerCatalogue(total = BASE) {
  const manque = Math.max(0, total - ORDRE.length), debut = 14, place = ORDRE.length - debut;
  const voisins = Array.from({ length: manque }, (_, k) => ORDRE[debut + Math.floor((k + .5) * place / manque)]);
  voisins.forEach((v, k) => {
    const id = `futur-${k + 1}`;
    OBJETS[id] = OBJETS[v];
    ORDRE.splice(ORDRE.indexOf(v) + 1, 0, id);
  });
  return manque;
}
