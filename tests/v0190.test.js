// 0.19.0 — retours de Jack du 29/12, 11 h 53 : une commande reportée revient vraiment 5 commandes plus tard ;
// messages courts sans pourcentage de paiement ; matériel exigé seulement après avoir amélioré l'atelier.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nouvellePartie, creerObjets, optionsCommande, deciderTenace, reporterCommande, commandeSuivante, commandeEnCours,
  commandeRevenue, prochaineCommande, livrer, acheterOuEquiper, RETOUR_REPORT } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { NIVEAUX_BOUTIQUE } from "../src/domain/boutique.js";
import { niveauPalier } from "../src/domain/outils.js";
import { nettoyer } from "./helpers/robot.js";
import { FR } from "../src/domain/textes-fr.js";
import { EN } from "../src/domain/textes-en.js";

const JOUR = "2027-01-10", DATE = new Date(2027, 0, 10);
function partieTenace(numero = 14, solde = 34) {
  const e = nouvellePartie();
  Object.assign(e, { numero, solde, boutique: 2, boutiqueCommande: 2, niveauTenaceVu: 1 });
  e.tutoriel.fini = true;
  const ids = creerObjets(numero, e.collection, optionsCommande(e)).map(s => s.id);
  e.tenace = { numero, outil: "frotter", palier: 1, objet: ids[0], index: 0 };
  e.objets = creerObjets(numero, e.collection, optionsCommande(e));
  return e;
}
const suivante = e => { e.objets.forEach(s => nettoyer(s, e.equipes)); livrer(e, JOUR); commandeSuivante(e, DATE); };

test("commande reportée : 5 autres commandes, puis elle revient à l'identique, puis la suite reprend", () => {
  const e = partieTenace();
  const ids = e.objets.map(s => s.id), client = commandeEnCours(e).client, prix = commandeEnCours(e).prix;
  assert.ok(reporterCommande(e, DATE));
  const vues = [];
  while (!commandeRevenue(e)) {
    vues.push(e.numero);
    assert.equal(e.tenace, null, "sans la brosse : pas d'autre crasse incrustée pendant l'attente");
    if (vues.length === RETOUR_REPORT) assert.deepEqual(prochaineCommande(e), { client, retour: true });
    else assert.equal(prochaineCommande(e).retour, false);
    assert.ok(vues.length <= RETOUR_REPORT, "elle doit revenir");
    suivante(e);
  }
  assert.deepEqual(vues, [15, 16, 17, 18, 19]);
  const c = commandeEnCours(e);
  assert.equal(e.numero, 14);
  assert.deepEqual([c.client, c.prix, e.objets.map(s => s.id).join()], [client, prix, ids.join()]);
  assert.ok(c.tenace && e.objets[0].tenace === 1);
  // le joueur a économisé : brosse achetée, plein tarif
  assert.ok(e.solde >= 130, `solde ${e.solde}`);
  assert.ok(acheterOuEquiper(e, "frotter", 1).ok);
  e.objets.forEach(s => nettoyer(s, e.equipes));
  const ev = livrer(e, JOUR);
  assert.ok(ev.accepte && !ev.limitee && ev.etoiles === 3 && ev.pieces >= prix);
  commandeSuivante(e, DATE);
  assert.equal(e.numero, 20);
  assert.equal(commandeRevenue(e), false);
  assert.equal(e.reports.length, 0);
});

test("reportée deux fois : elle revient encore, aucune commande nouvelle n'est sautée", () => {
  const e = partieTenace();
  reporterCommande(e, DATE);
  const nouvelles = [];
  let retours = 0;
  for (let k = 0; k < 14; k++) {
    if (commandeRevenue(e)) { retours++; if (retours === 1) { reporterCommande(e, DATE); continue; } }
    else nouvelles.push(e.numero);
    suivante(e);
  }
  assert.equal(retours, 2);
  assert.deepEqual(nouvelles, nouvelles.map((_, i) => 15 + i));
});

test("deux commandes reportées en même temps reviennent chacune leur tour", () => {
  const e = partieTenace();
  reporterCommande(e, DATE);
  e.tenace = { numero: 15, outil: "frotter", palier: 1, objet: e.objets[0].id, index: 0 };
  e.objets = creerObjets(15, e.collection, optionsCommande(e));
  reporterCommande(e, DATE);
  const ordre = [];
  for (let k = 0; k < 9; k++) { ordre.push(e.numero); suivante(e); }
  assert.deepEqual([...ordre].sort((a, b) => a - b), [14, 15, 16, 17, 18, 19, 20, 21, 22]);
  assert.ok(ordre.indexOf(14) < ordre.indexOf(15));
});

test("sauvegarde : l'attente, la commande revenue et la suite survivent à un redémarrage à chaque commande", () => {
  let e = partieTenace();
  reporterCommande(e, DATE);
  const ordre = [];
  for (let k = 0; k < 8; k++) {
    e = deserialiser(serialiser(e));
    assert.equal(e.commandeRecreee, false, `commande ${e.numero} relue`);
    ordre.push(e.numero);
    if (e.numero === 14) assert.ok(commandeRevenue(e) && commandeEnCours(e).tenace);
    suivante(e);
  }
  assert.deepEqual(ordre, [15, 16, 17, 18, 19, 14, 20, 21]);
  // sauvegarde 0.18 (sans ces champs) ou abîmée : la partie se charge
  const brut = JSON.parse(serialiser(e));
  for (const reports of [undefined, null, [null, { numero: 2 }, { numero: 3, dans: 1, boutique: 9, objets: ["x"] }]]) {
    const r = deserialiser(JSON.stringify({ ...brut, reports, suite: undefined, objetsImposes: undefined }));
    assert.deepEqual([r.numero, r.reports, r.suite], [e.numero, [], null]);
  }
});

test("matériel exigé = jamais avant d'avoir amélioré l'atelier, et toujours en vente au niveau atteint", () => {
  assert.equal(NIVEAUX_BOUTIQUE[2].prix, 300);
  for (let boutique = 1; boutique <= 5; boutique++) {
    const paliers = new Set();
    for (const solde of [0, 5000]) {
      const e = nouvellePartie();
      Object.assign(e, { boutique, solde });
      for (let n = 0; n < 400; n++) { const d = deciderTenace(e, n); if (d) { paliers.add(d.palier); assert.ok(niveauPalier(d.outil, d.palier) <= boutique); } }
    }
    assert.deepEqual([...paliers].sort(), [[], [1], [1, 2], [1, 2], [1, 2]][boutique - 1], `niveau ${boutique}`);
  }
});

test("messages de crasse incrustée : courts, sans pourcentage de paiement ni prix", () => {
  for (const T of [FR, EN]) {
    for (const k of ["alerte.texte.frotter", "alerte.texte.aspirer", "alerte.texte.rincer", "alerte.possede", "jeu.bloque", "jeu.tout.mieux", "alerte.reportee", "bilan.limitee"]) {
      assert.ok(T[k].length <= 80, `${k} : ${T[k].length} caractères`);
      assert.doesNotMatch(T[k], /\{(p|n|prix|manque)\}/, k);
    }
  }
  assert.equal(FR["alerte.reporter"], "Reporter la commande");
  assert.match(FR["alerte.reportee"], new RegExp(`${RETOUR_REPORT} commandes`));
  const app = readFileSync(new URL("../src/presentation/ui/app.js", import.meta.url), "utf8");
  // relecture de la PR : au retour, le message doit réapparaître (sinon impossible de reporter une 2e fois)
  assert.match(app, /if \(!reporterCommande\(etat\)\) return;\s*incrustationsVues\.clear\(\)/);
  assert.match(app, /b\.limitee \? t\("bilan\.satisfaction\.limitee"/);
});
