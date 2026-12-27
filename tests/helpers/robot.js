// Robot nettoyeur : balaie l'objet ligne par ligne avec chaque outil, dans l'ordre conseillé.
import { preparerTrait, prolonger, tampon, mesurer } from "../../src/domain/surface.js";
import { article } from "../../src/domain/outils.js";
import { articleEffectif, meilleurInstrument } from "../../src/domain/instruments.js";

export const compteur = { lignes: 0 };

export function balayer(surface, outil, art, passes = 1) {
  const { x0, y0, x1, y1 } = surface.silhouette.boite;
  const pas = Math.max(6, art.rayon * .7);
  for (let p = 0; p < passes; p++) {
    const trait = preparerTrait(surface, outil, art);
    // 0.15.0 : comme un joueur, le robot repasse aussi le long du bord bas (dernière ligne à y1 - 2) : sinon un outil
    // large laissait des bordures jamais atteintes, invisibles pour l'ancien seuil global mais pas au 100 % honnête.
    const lignes = [];
    for (let y = y0 + 2; y <= y1 - 2; y += pas) lignes.push(y);
    if (lignes.length && y1 - 2 - lignes.at(-1) > pas * .3) lignes.push(y1 - 2);
    lignes.forEach((y, k) => {
      const sens = k % 2;
      const a = { x: sens ? x1 : x0, y }, b = { x: sens ? x0 : x1, y };
      tampon(trait, a.x, a.y);
      prolonger(trait, a, b);
      compteur.lignes++;
    });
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

// 0.15.0 : robot « joueur avisé » : dans chaque catégorie, il prend le meilleur outil POSSÉDÉ pour la matière.
export function nettoyerAvecOutils(surface, etat, maxPasses = 40) {
  let gestes = 0;
  const matiere = surface.definition.matiere;
  for (const outil of surface.props.etapes) {
    const id = meilleurInstrument(etat.instruments[outil], outil, matiere);
    const art = articleEffectif(outil, etat.equipes[outil] ?? 0, id, matiere);
    let n = 0;
    while (!mesurer(surface).etapes[outil] && n < maxPasses) { balayer(surface, outil, art); n++; }
    gestes += n;
  }
  return { mesure: mesurer(surface), gestes };
}
