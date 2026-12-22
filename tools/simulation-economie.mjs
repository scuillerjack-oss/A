// Simulation de l'économie (joueur parfait, matériel acheté dès que possible, puis joueur « strict nécessaire »).
// Usage : node tools/simulation-economie.mjs
import { nouvellePartie, livrer, commandeSuivante, acheterOuEquiper, materielManquant, commandeEnCours } from "../src/domain/partie.js";
import { MATERIEL, OUTILS } from "../src/domain/outils.js";
import { nettoyer } from "../tests/helpers/robot.js";

export function simuler({ commandes = 60, strategie = "tout" } = {}) {
  const etat = nouvellePartie();
  const journal = [];
  for (let n = 0; n < commandes; n++) {
    const manque = materielManquant(etat);
    if (manque) {
      const ok = acheterOuEquiper(etat, manque.outil, manque.palier).ok;
      journal.push({ commande: n + 1, tenace: `${manque.article.nom} (${manque.article.prix})`, solde: etat.solde, achete: ok });
      if (!ok) { journal.push({ commande: n + 1, bloque: true }); }
    }
    const t = commandeEnCours(etat).tenace;
    if (t) acheterOuEquiper(etat, t.outil, Math.max(...etat.possedes[t.outil].filter(i => i >= t.palier), t.palier));
    etat.objets.forEach(s => nettoyer(s, etat.equipes));
    const ev = livrer(etat);
    if (strategie === "tout") for (const o of OUTILS) for (const i of [1, 2]) {
      if (!etat.possedes[o].includes(i) && etat.solde >= MATERIEL[o][i].prix) {
        acheterOuEquiper(etat, o, i);
        journal.push({ commande: n + 1, achat: MATERIEL[o][i].nom });
      }
    }
    journal.push({ commande: n + 1, pieces: ev.pieces, accepte: ev.accepte, solde: etat.solde });
    commandeSuivante(etat);
  }
  return { etat, journal };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const strategie of ["tout", "strict"]) {
    const { journal } = simuler({ strategie });
    console.log(`\n== ${strategie} ==`);
    for (const l of journal) if (l.achat || l.tenace || l.bloque || l.accepte === false) console.log(JSON.stringify(l));
  }
}
