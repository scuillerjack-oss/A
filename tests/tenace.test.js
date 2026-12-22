import { test } from "node:test";
import assert from "node:assert/strict";
import { commande, TENACES, GUIDEES } from "../src/domain/commandes.js";
import { creerObjets, nouvellePartie, reporterCommande, peutReporter, materielManquant } from "../src/domain/partie.js";
import { bloqueParIncrustation, mesurer } from "../src/domain/surface.js";
import { nettoyer } from "./helpers/robot.js";
import { simuler } from "../tools/simulation-economie.mjs";

test("crasse incrustée : jamais dans les commandes guidées ; Pro dès la commande 10, Expert dès la 22", () => {
  for (let n = 0; n < GUIDEES.length; n++) assert.equal(commande(n).tenace, undefined);
  for (let n = GUIDEES.length; n < TENACES.pro; n++) assert.equal(commande(n).tenace, undefined);
  assert.equal(commande(TENACES.pro).tenace.palier, 1);
  assert.equal(commande(TENACES.expert).tenace.palier, 2);
  for (let n = 0; n < TENACES.expert; n++) assert.ok((commande(n).tenace?.palier ?? 0) < 2);
});

test("le matériel de base plafonne vers 60-70 % ; l'outil requis finit l'objet à 100 %", () => {
  for (const n of [TENACES.pro, TENACES.expert, 40, 57]) {
    const c = commande(n);
    if (!c.tenace) continue;
    const essai = palier => {
      const s = creerObjets(n)[c.tenace.index];
      const r = nettoyer(s, { frotter: palier });
      return { s, m: r.mesure };
    };
    const base = essai(0);
    assert.ok(!base.m.fini && base.m.pourcentage >= 55 && base.m.pourcentage <= 75, `commande ${n} : ${base.m.pourcentage} %`);
    assert.ok(bloqueParIncrustation(base.s, 0), "le joueur est prévenu (message explicatif)");
    const requis = essai(c.tenace.palier);
    assert.ok(requis.m.fini && requis.m.pourcentage === 100, `commande ${n} : ${requis.m.pourcentage} % avec l'outil requis`);
  }
});

test("jamais bloqué : le joueur « strict nécessaire » a toujours de quoi acheter l'outil requis", () => {
  const { journal } = simuler({ commandes: 60, strategie: "strict" });
  assert.ok(!journal.some(l => l.bloque), JSON.stringify(journal.filter(l => l.tenace)));
  assert.ok(journal.some(l => l.tenace), "au moins une commande tenace rencontrée");
});

test("sinon, la commande se reporte sans pénalité (pièces inchangées, commande suivante)", () => {
  const etat = nouvellePartie();
  etat.numero = TENACES.pro; etat.tutoriel.fini = true; etat.solde = 10;
  etat.objets = creerObjets(etat.numero, etat.collection);
  assert.ok(materielManquant(etat));
  assert.ok(peutReporter(etat));
  assert.ok(reporterCommande(etat));
  assert.equal(etat.numero, TENACES.pro + 1);
  assert.equal(etat.solde, 10);
  assert.equal(etat.stats.reportees, 1);
  assert.equal(peutReporter(etat), Boolean(commande(etat.numero, etat.collection).tenace));
});

test("la crasse incrustée est pilotée par un seul paramètre de niveau (rebranchable sur l'atelier en 0.7.0)", async () => {
  const { niveauDifficulte, tenacePour } = await import("../src/domain/commandes.js");
  assert.equal(niveauDifficulte(3), 0);
  assert.equal(niveauDifficulte(TENACES.pro), 1);
  assert.equal(niveauDifficulte(TENACES.expert), 2);
  const objets = ["tapis", "botte"];
  for (let n = 10; n < 80; n++) assert.equal(tenacePour(n, objets, 0), null, "niveau 0 : jamais de tenace");
  for (let n = 10; n < 80; n++) assert.ok((tenacePour(n, objets, 1)?.palier ?? 0) <= 1);
});
