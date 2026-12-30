// Simulation rapide de l'argent (0.27.0) : sans nettoyer les objets pour de vrai. Joueur CORRECT, pas parfait :
// commande acceptée et payée à son prix, mais ni pourboire (2 étoiles), ni prime d'ordre, ni commande du jour, ni mission, ni pub.
import { nouvellePartie, commandeEnCours, commandeSuivante, acheterOuEquiper, acheterInstrument, acheterAmelioration, materielManquant, PAIEMENT_MINIMUM } from "../../src/domain/partie.js";
import { agrandir, prochainNiveau } from "../../src/domain/boutique.js";
import { MATERIEL, OUTILS } from "../../src/domain/outils.js";
import { INSTRUMENTS } from "../../src/domain/instruments.js";
import { AMELIORATIONS, bonusAtelier } from "../../src/domain/atelier.js";
import { DECORATIONS, acheterDecoration } from "../../src/domain/decorations.js";
import { programmeFini } from "../../src/domain/programme.js";

const ACHATS = {
  atelier: e => prochainNiveau(e) && agrandir(e).ok,
  interieur: e => AMELIORATIONS.some(a => !e.atelier.includes(a.id) && acheterAmelioration(e, a.id).ok),
  outils: e => OUTILS.some(o => INSTRUMENTS[o].some(i => !e.instruments[o].includes(i.id) && acheterInstrument(e, i.id).ok)),
  gammes: e => OUTILS.some(o => [1, 2].some(i => !e.possedes[o].includes(i) && e.solde >= MATERIEL[o][i].prix && acheterOuEquiper(e, o, i).ok)),
  rue: e => DECORATIONS.some(d => acheterDecoration(e, d.id).ok)
};
export const toutAchete = e => !prochainNiveau(e) && e.atelier.length === AMELIORATIONS.length && e.decorations.length === DECORATIONS.length &&
  OUTILS.every(o => e.possedes[o].length === MATERIEL[o].length && e.instruments[o].length === INSTRUMENTS[o].length);

// ordre : priorités d'achat. epargne : ne descend pas sous le prix du prochain agrandissement pour acheter autre chose.
export function simulerArgent(ordre, { max = 200 } = {}) {
  const e = nouvellePartie();
  const vus = [], ateliers = {};
  let fini = null, gagne = 0;
  for (let n = 1; n <= max; n++) {
    vus.push(...e.objets.map(s => s.id));
    const manque = materielManquant(e);
    if (manque) acheterOuEquiper(e, manque.outil, manque.palier);
    const c = commandeEnCours(e);
    const base = materielManquant(e) ? Math.round(c.prix * Math.max(PAIEMENT_MINIMUM, .7)) : c.prix;
    const pieces = base + Math.round(base * bonusAtelier(e.atelier));
    e.solde += pieces; gagne += pieces;
    for (const s of e.objets) e.collection[s.id] = { restaurations: 1, meilleure: 95 };
    e.livree = true;
    for (let encore = true; encore;) encore = ordre.some(k => { const ok = ACHATS[k](e); if (ok && k === "atelier") ateliers[e.boutique] = vus.length; return ok; });
    if (fini === null && toutAchete(e)) fini = vus.length;
    if (programmeFini(e)) return { etat: e, vus, fini, commandes: n, gagne, ateliers };
    commandeSuivante(e, new Date(2027, 2, 10));
  }
  return { etat: e, vus, fini, commandes: max, gagne, ateliers };
}
