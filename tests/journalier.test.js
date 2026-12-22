import { test } from "node:test";
import assert from "node:assert/strict";
import { missionsDuJour, actualiserJournal, reclamerMission, BONUS_COMMANDE_DU_JOUR } from "../src/domain/journalier.js";
import { nouvellePartie, livrer, commandeSuivante, doublerGain, bonusPiecesPub, deciderTenace, optionsCommande, creerObjets } from "../src/domain/partie.js";
import { PUB } from "../src/domain/pub.js";
import { charger, enregistrer } from "../src/domain/sauvegarde.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { nettoyer } from "./helpers/robot.js";

test("3 missions par jour, reproductibles, renouvelées le lendemain", () => {
  const a = missionsDuJour("2027-01-10"), b = missionsDuJour("2027-01-10"), c = missionsDuJour("2027-01-11");
  assert.equal(a.length, 3);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.map(m => m.texte), c.map(m => m.texte));
  assert.equal(new Set(a.map(m => m.type)).size, 3);
});

test("commande du jour : +50 % sur la 1re commande acceptée du jour, une seule fois", () => {
  const etat = nouvellePartie();
  nettoyer(etat.objets[0]);
  const ev = livrer(etat, "2027-01-10");
  assert.ok(ev.bonusJour > 0);
  assert.equal(ev.bonusJour, Math.round((ev.pieces - ev.bonusJour) * BONUS_COMMANDE_DU_JOUR));
  commandeSuivante(etat);
  etat.objets.forEach(s => nettoyer(s));
  assert.equal(livrer(etat, "2027-01-10").bonusJour, 0);
});

test("missions : progression à la livraison, récompense réclamée une seule fois", () => {
  const etat = nouvellePartie();
  const j = actualiserJournal(etat, "2027-01-10");
  const m = j.missions[0];
  m.progression = m.cible;
  const solde = etat.solde;
  assert.ok(reclamerMission(etat, m.id).ok);
  assert.equal(etat.solde, solde + m.recompense);
  assert.equal(reclamerMission(etat, m.id).ok, false);
  const objets = j.missions.find(x => x.type === "objets" || x.type === "commandes" || x.type === "etoiles" || x.type === "ordre" || x.type === "matiere");
  nettoyer(etat.objets[0]);
  livrer(etat, "2027-01-10");
  assert.ok(j.missions.some(x => x.progression > 0) || objets.type === "matiere");
});

test("pubs récompensées simulées : ×2 une fois par commande ; pièces limitées par jour", () => {
  const etat = nouvellePartie();
  nettoyer(etat.objets[0]);
  livrer(etat, "2027-01-10");
  const s = etat.solde;
  const attendu = etat.bilan.pieces - etat.bilan.bonusJour;
  assert.ok(etat.bilan.bonusJour > 0, "commande du jour incluse dans le bilan");
  assert.equal(doublerGain(etat), attendu, "le ×2 ne double pas le bonus du jour");
  assert.equal(etat.solde, s + attendu);
  assert.equal(doublerGain(etat), 0);
  let total = 0;
  for (let k = 0; k < 10; k++) total += bonusPiecesPub(etat, "2027-01-10");
  assert.equal(total, PUB.piecesParJour * PUB.piecesRecompense);
  assert.equal(bonusPiecesPub(etat, "2027-01-11"), PUB.piecesRecompense, "renouvelé le lendemain");
});

test("sauvegarde : boutique, crasse incrustée décidée, journal et pub conservés", () => {
  const etat = nouvellePartie();
  etat.tutoriel.fini = true; etat.numero = 30; etat.boutique = 3; etat.boutiqueCommande = 3; etat.solde = 500;
  etat.tenace = deciderTenace(etat, 30);
  etat.objets = creerObjets(30, etat.collection, optionsCommande(etat));
  actualiserJournal(etat, "2027-01-10").missions[1].progression = 1;
  etat.sansPub = true; etat.pub.derniereMs = 123;
  const st = stockageMemoire();
  enregistrer(st, etat);
  const { etat: r, origine } = charger(st);
  assert.equal(origine, "v2");
  assert.equal(r.boutique, 3);
  assert.deepEqual(r.tenace, etat.tenace);
  assert.equal(r.objets.find(s => s.tenace)?.id, etat.tenace?.objet);
  assert.equal(r.journal.missions[1].progression, 1);
  assert.equal(r.sansPub, true);
  assert.equal(r.pub.derniereMs, 123);
});

test("horloge remise en arrière : pas de nouveau journal, pas de doublon de récompenses", () => {
  const etat = nouvellePartie();
  const j = actualiserJournal(etat, "2027-01-10");
  j.missions[0].progression = j.missions[0].cible;
  assert.ok(reclamerMission(etat, j.missions[0].id).ok);
  assert.equal(actualiserJournal(etat, "2027-01-09"), j);
  assert.equal(actualiserJournal(etat, "2027-01-10"), j);
  assert.equal(reclamerMission(etat, j.missions[0].id).ok, false);
  assert.notEqual(actualiserJournal(etat, "2027-01-11"), j, "le lendemain, nouveau journal");
});
