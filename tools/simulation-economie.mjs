// Simulation de l'économie (0.7.0) : joueur parfait qui agrandit sa boutique dès qu'il peut.
//  - « strict » : n'achète que le matériel exigé par une crasse incrustée ;
//  - « tout » : achète aussi tout le matériel dès que possible (peut alors se retrouver à court → paiement réduit).
// Usage : node tools/simulation-economie.mjs
import { nouvellePartie, livrer, commandeSuivante, acheterOuEquiper, materielManquant } from "../src/domain/partie.js";
import { agrandir, prochainNiveau } from "../src/domain/boutique.js";
import { MATERIEL, OUTILS } from "../src/domain/outils.js";
import { DECORATIONS, acheterDecoration } from "../src/domain/decorations.js";
import { AMELIORATIONS } from "../src/domain/atelier.js";
import { acheterAmelioration } from "../src/domain/partie.js";
import { nettoyer, nettoyerAvecOutils } from "../tests/helpers/robot.js";
import { INSTRUMENTS } from "../src/domain/instruments.js";
import { acheterInstrument } from "../src/domain/partie.js";

// decorer (0.9.0) : une fois la grande enseigne atteinte, achète améliorations d'atelier puis décorations de la rue.
export function simuler({ commandes = 80, strategie = "strict", agrandirDesQuePossible = true, decorer = false } = {}) {
  const etat = nouvellePartie();
  const journal = [];
  for (let n = 0; n < commandes; n++) {
    const manque = materielManquant(etat);
    if (manque) {
      const ok = acheterOuEquiper(etat, manque.outil, manque.palier).ok;
      journal.push({ commande: etat.numero + 1, tenace: `${manque.article.nom} (${manque.article.prix})`, solde: etat.solde, achete: ok });
      // 0.18.0 : sans la brosse requise, le joueur finit quand même ; la commande est payée selon le résultat
      if (!ok) journal.push({ commande: etat.numero + 1, sansBrosse: true });
    }
    const t = etat.tenace;
    if (t && etat.equipes[t.outil] < t.palier) acheterOuEquiper(etat, t.outil, t.palier);
    // 0.15.0 : le joueur prend le meilleur outil possédé pour chaque matière ; on compte ses passes (durée)
    let passes = 0;
    etat.objets.forEach(s => { passes += nettoyerAvecOutils(s, etat).gestes; });
    const ev = livrer(etat, "2027-01-01");
    ev.passes = passes;
    // 0.15.0 : outils par matière débloqués par l'atelier : achetés dès que possible (stratégie « tout »)
    if (strategie === "tout") for (const o of OUTILS) for (const i of INSTRUMENTS[o]) {
      if (acheterInstrument(etat, i.id).ok) journal.push({ commande: n + 1, achat: i.nom, prix: i.prix });
    }
    if (strategie === "tout") for (const o of OUTILS) for (const i of [1, 2]) {
      // 0.16.0 : une gamme ne s'achète qu'au niveau d'atelier requis (acheterOuEquiper refuse sinon)
      if (!etat.possedes[o].includes(i) && etat.solde >= MATERIEL[o][i].prix && acheterOuEquiper(etat, o, i).ok) journal.push({ commande: n + 1, achat: MATERIEL[o][i].nom, boutique: undefined, niveau: etat.boutique });
    }
    const suivant = prochainNiveau(etat);
    if (agrandirDesQuePossible && suivant && etat.solde >= suivant.prix) { agrandir(etat); journal.push({ commande: n + 1, boutique: suivant.nom }); }
    if (decorer && etat.boutique === 5) {
      for (const a of AMELIORATIONS) if (!etat.atelier.includes(a.id) && etat.solde >= a.prix) { acheterAmelioration(etat, a.id); journal.push({ commande: n + 1, achat: a.nom }); }
      for (const d of DECORATIONS) if (acheterDecoration(etat, d.id).ok) journal.push({ commande: n + 1, decoration: d.nom, solde: etat.solde });
    }
    journal.push({ commande: n + 1, pieces: ev.pieces, accepte: ev.accepte, solde: etat.solde, passes: ev.passes });
    commandeSuivante(etat);
  }
  return { etat, journal };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const strategie of ["strict", "tout"]) {
    const { journal, etat } = simuler({ strategie });
    console.log(`\n== ${strategie} == (boutique finale ${etat.boutique}, solde ${etat.solde})`);
    for (const l of journal) if (l.achat || l.tenace || l.sansBrosse || l.boutique || l.accepte === false) console.log(JSON.stringify(l));
  }
  // 0.9.0 : fin de partie avec les décorations de la rue (puits de pièces)
  const { journal, etat } = simuler({ strategie: "tout", commandes: 160, decorer: true });
  console.log(`\n== tout + décorations (160 commandes) == (solde final ${etat.solde}, décorations ${etat.decorations.length}/${DECORATIONS.length})`);
  for (const l of journal) if (l.decoration || l.boutique) console.log(JSON.stringify(l));
}
