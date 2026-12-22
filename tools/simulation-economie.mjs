// Simulation de l'économie (0.7.0) : joueur parfait qui agrandit sa boutique dès qu'il peut.
//  - « strict » : n'achète que le matériel exigé par une crasse incrustée ;
//  - « tout » : achète aussi tout le matériel dès que possible (peut alors se retrouver à court → report).
// Usage : node tools/simulation-economie.mjs
import { nouvellePartie, livrer, commandeSuivante, acheterOuEquiper, materielManquant, reporterCommande } from "../src/domain/partie.js";
import { agrandir, prochainNiveau } from "../src/domain/boutique.js";
import { MATERIEL, OUTILS } from "../src/domain/outils.js";
import { nettoyer } from "../tests/helpers/robot.js";

export function simuler({ commandes = 80, strategie = "strict", agrandirDesQuePossible = true } = {}) {
  const etat = nouvellePartie();
  const journal = [];
  for (let n = 0; n < commandes; n++) {
    const manque = materielManquant(etat);
    if (manque) {
      const ok = acheterOuEquiper(etat, manque.outil, manque.palier).ok;
      journal.push({ commande: etat.numero + 1, tenace: `${manque.article.nom} (${manque.article.prix})`, solde: etat.solde, achete: ok });
      if (!ok) { journal.push({ commande: etat.numero + 1, bloque: true }); reporterCommande(etat); continue; }
    }
    const t = etat.tenace;
    if (t && etat.equipes[t.outil] < t.palier) acheterOuEquiper(etat, t.outil, t.palier);
    etat.objets.forEach(s => nettoyer(s, etat.equipes));
    const ev = livrer(etat, "2027-01-01");
    if (strategie === "tout") for (const o of OUTILS) for (const i of [1, 2]) {
      if (!etat.possedes[o].includes(i) && etat.solde >= MATERIEL[o][i].prix) { acheterOuEquiper(etat, o, i); journal.push({ commande: n + 1, achat: MATERIEL[o][i].nom }); }
    }
    const suivant = prochainNiveau(etat);
    if (agrandirDesQuePossible && suivant && etat.solde >= suivant.prix) { agrandir(etat); journal.push({ commande: n + 1, boutique: suivant.nom }); }
    journal.push({ commande: n + 1, pieces: ev.pieces, accepte: ev.accepte, solde: etat.solde });
    commandeSuivante(etat);
  }
  return { etat, journal };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const strategie of ["strict", "tout"]) {
    const { journal, etat } = simuler({ strategie });
    console.log(`\n== ${strategie} == (boutique finale ${etat.boutique}, solde ${etat.solde})`);
    for (const l of journal) if (l.achat || l.tenace || l.bloque || l.boutique || l.accepte === false) console.log(JSON.stringify(l));
  }
}
