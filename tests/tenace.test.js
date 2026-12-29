import { test } from "node:test";
import assert from "node:assert/strict";
import { GUIDEES, commande } from "../src/domain/commandes.js";
import { creerObjets, nouvellePartie, reporterCommande, peutReporter, materielManquant, deciderTenace, commandeSuivante, livrer, optionsCommande } from "../src/domain/partie.js";
import { agrandir, niveauDifficulteBoutique, NIVEAUX_BOUTIQUE } from "../src/domain/boutique.js";
import { bloqueParIncrustation } from "../src/domain/surface.js";
import { OUTILS } from "../src/domain/outils.js";
import { nettoyer } from "./helpers/robot.js";
import { simuler } from "../tools/simulation-economie.mjs";

function partieA(numero, boutique, solde = 1000) {
  const etat = nouvellePartie();
  etat.numero = numero; etat.tutoriel.fini = true; etat.boutique = boutique; etat.solde = solde;
  return etat;
}

test("difficulté pilotée par le niveau de boutique : cabane = jamais de crasse incrustée ; jamais en commande guidée", () => {
  assert.equal(niveauDifficulteBoutique(1), 0);
  assert.equal(niveauDifficulteBoutique(2), 1);
  assert.equal(niveauDifficulteBoutique(4), 2);
  for (let n = 0; n < 200; n++) assert.equal(deciderTenace(partieA(n, 1), n), null);
  for (let n = 0; n < GUIDEES.length; n++) assert.equal(deciderTenace(partieA(n, 5), n), null);
  const e = partieA(30, 2);
  const t = deciderTenace(e, 30);
  assert.equal(t?.palier, 1, "la première crasse du palier apparaît dès que c'est faisable");
});

test("le matériel de base plafonne vers 60-70 % ; l'outil requis finit l'objet à 100 %", () => {
  for (const [n, boutique] of [[20, 2], [40, 4], [57, 5]]) {
    const e = partieA(n, boutique);
    e.tenace = deciderTenace(e, n);
    e.boutiqueCommande = boutique;
    if (!e.tenace) continue;
    const essai = palier => {
      const s = creerObjets(n, e.collection, optionsCommande(e))[e.tenace.index];
      return { s, m: nettoyer(s, { frotter: palier }).mesure };
    };
    const base = essai(0);
    assert.ok(base.m.fini && base.m.limitee && base.m.pourcentage >= 55 && base.m.pourcentage <= 75, `commande ${n} : ${base.m.pourcentage} %`);
    assert.ok(bloqueParIncrustation(base.s, 0), "le joueur est prévenu (message explicatif)");
    const requis = essai(e.tenace.palier);
    assert.ok(requis.m.fini && !requis.m.limitee && requis.m.pourcentage === 100, `commande ${n} : ${requis.m.pourcentage} % avec l'outil requis`);
  }
});

test("garantie : la PREMIÈRE crasse d'un palier n'arrive que si l'outil est possédé ou achetable", () => {
  const pauvre = partieA(30, 2, 10);
  assert.equal(deciderTenace(pauvre, 30), null);
  const riche = partieA(30, 2, 200);
  assert.ok(deciderTenace(riche, 30));
});

test("jamais bloqué : le joueur « strict nécessaire » qui agrandit dès qu'il peut a toujours l'outil requis", () => {
  const { journal, etat } = simuler({ commandes: 80, strategie: "strict" });
  assert.ok(!journal.some(l => l.accepte === false), JSON.stringify(journal.filter(l => l.tenace)));
  assert.ok(journal.some(l => l.tenace), "au moins une crasse incrustée rencontrée");
  assert.equal(etat.boutique, 5, "la grande enseigne est atteignable");
});

test("sinon, la commande se reporte sans pénalité (pièces inchangées, commande suivante)", () => {
  const etat = partieA(30, 2, 200);
  etat.niveauTenaceVu = 1; // déjà rencontrée : les suivantes peuvent arriver même sans l'outil
  let n = 30;
  for (; n < 200; n++) { etat.solde = 5; etat.numero = n; etat.tenace = deciderTenace(etat, n); if (etat.tenace) break; }
  etat.boutiqueCommande = 2;
  etat.objets = creerObjets(n, etat.collection, optionsCommande(etat));
  assert.ok(materielManquant(etat));
  assert.ok(peutReporter(etat));
  assert.ok(reporterCommande(etat));
  assert.equal(etat.numero, n + 1);
  assert.equal(etat.solde, 5);
  assert.equal(etat.stats.reportees, 1);
});

test("agrandir : coûte des pièces, effet à la commande SUIVANTE, commandes mieux payées", () => {
  const e = partieA(20, 1, 300);
  const avant = commande(21, null, { boutique: 1 }).prix;
  assert.ok(agrandir(e).ok);
  assert.equal(e.solde, 300 - NIVEAUX_BOUTIQUE[2].prix);
  assert.equal(e.boutiqueCommande, 1, "la commande en cours ne change pas");
  e.livree = true;
  commandeSuivante(e);
  assert.equal(e.boutiqueCommande, 2);
  assert.ok(commande(21, null, { boutique: 2 }).prix > avant);
  assert.equal(agrandir(partieA(1, 5, 1e6)).raison, "max");
});
