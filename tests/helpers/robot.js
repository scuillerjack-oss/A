// Robot nettoyeur : balaie l'objet ligne par ligne avec chaque outil, dans l'ordre conseillé.
import { preparerTrait, prolonger, tampon, mesurer } from "../../src/domain/surface.js";
import { article } from "../../src/domain/outils.js";

export const compteur = { lignes: 0 };

export function balayer(surface, outil, art, passes = 1) {
  const { x0, y0, x1, y1 } = surface.silhouette.boite;
  const pas = Math.max(6, art.rayon * .7);
  for (let p = 0; p < passes; p++) {
    const trait = preparerTrait(surface, outil, art);
    for (let y = y0 + 2, sens = 0; y <= y1 - 2; y += pas, sens ^= 1) {
      const a = { x: sens ? x1 : x0, y }, b = { x: sens ? x0 : x1, y };
      tampon(trait, a.x, a.y);
      prolonger(trait, a, b);
      compteur.lignes++;
    }
  }
}

export function nettoyer(surface, equipes = {}, maxPasses = 40) {
  let gestes = 0;
  for (const outil of surface.props.etapes) {
    const art = article(outil, equipes[outil] ?? 0);
    let n = 0;
    while (!mesurer(surface).etapes[outil] && n < maxPasses) { balayer(surface, outil, art); n++; }
    gestes += n;
  }
  return { mesure: mesurer(surface), gestes };
}
