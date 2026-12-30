// 0.22.0 — Jack, 29/12 : « une dizaine d'autres objets […] envoyés en fonction du niveau de l'atelier ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OBJETS, IDS_OBJETS } from "../src/domain/objets.js";
import { OBJETS_LOT3, OBJETS_LOT3_EN } from "../src/domain/objets-lot3.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import { commande, disponibles } from "../src/domain/commandes.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";

const LOT3 = Object.keys(OBJETS_LOT3);

test("lot 3 : 10 objets dessinés, traduits, dans le cadre, répartis sur les ateliers 2 à 5", () => {
  assert.equal(LOT3.length, 10);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => LOT3.filter(id => OBJETS[id].atelierMin === n).length), [0, 3, 3, 2, 2]);
  for (const id of LOT3) {
    assert.ok(aUnDessinDedie(id) && OBJETS_LOT3_EN[id]?.length === 2 && OBJETS[id].histoire, id);
    const { x0, y0, x1, y1 } = forme(OBJETS[id].silhouette).boite;
    assert.ok(x0 >= 10 && y0 >= 10 && x1 <= W - 10 && y1 <= H - 10, id);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
  }
  // un objet d'un niveau vaut plus que ceux du niveau d'avant
  const v = n => LOT3.filter(id => OBJETS[id].atelierMin === n).map(id => OBJETS[id].valeur);
  for (let n = 3; n <= 5; n++) assert.ok(Math.min(...v(n)) > Math.max(...v(n - 1)));
});

test("lot 3 : 100 % atteignable avec le matériel de départ", () => {
  for (const id of LOT3) for (const graine of [17, 4242]) assert.equal(nettoyerA100(creerSurface(id, graine, true), 0).mesure.pourcentage, 100, id);
});

test("lot 3 : jamais avant le bon atelier, et la vedette juste après l'amélioration", () => {
  for (let boutique = 1; boutique <= 5; boutique++) assert.ok(disponibles(500, boutique).every(id => (OBJETS[id].atelierMin ?? 1) <= boutique));
  // rythme habituel : maisonnette vers la commande 9, boutique 23, atelier de quartier 35, grande enseigne 49
  for (const [boutique, numero] of [[2, 11], [3, 24], [4, 36], [5, 50]]) {
    const collection = Object.fromEntries(IDS_OBJETS.filter(id => !LOT3.includes(id) || OBJETS[id].atelierMin < boutique).map(id => [id, {}]));
    const nouveau = commande(numero, collection, { boutique }).decouverte ?? commande(numero, collection, { boutique }).objets.find(id => LOT3.includes(id));
    assert.equal(OBJETS[nouveau]?.atelierMin, boutique, `atelier ${boutique}`);
  }
});

test("aucune marque réelle dans les dessins", () => {
  for (const f of ["objets-lot2.js", "objets-lot3.js", "objets-lot4.js", "objets.js"]) {
    assert.doesNotMatch(readFileSync(new URL(`../src/presentation/rendu/${f}`, import.meta.url), "utf8"), /Rock-Ola|BR[ÉE]GUET|Vespa|Leica|Bialetti/i, f);
  }
});

test("mise à jour du catalogue pendant une commande : même prix, même défi, même report (relecture de la PR)", async () => {
  const { nouvellePartie, creerObjets, optionsCommande, commandeEnCours, peutReporter, materielManquant, deciderTenace, livrer } = await import("../src/domain/partie.js");
  const { serialiser, deserialiser } = await import("../src/domain/sauvegarde.js");
  const { nettoyer } = await import("./helpers/robot.js");
  const { RARES } = await import("../src/domain/commandes.js");
  let defis = 0, rares = 0, changes = 0;
  for (const boutique of [2, 3, 4, 5]) for (let numero = 12; numero < 90; numero++) {
    // l'ancien catalogue : sans le lot 3
    const gardes = {};
    for (const id of LOT3) { gardes[id] = OBJETS[id]; delete OBJETS[id]; }
    let e, avant, texte;
    try {
      e = nouvellePartie();
      Object.assign(e, { numero, boutique, boutiqueCommande: boutique, solde: 0, defisVus: ["frotter-1", "aspirer-2", "frotter-2", "rincer-2"] });
      e.tutoriel.fini = true;
      for (const id of IDS_OBJETS) if (!LOT3.includes(id)) e.collection[id] = { restaurations: 1, meilleure: 90 };
      e.tenace = deciderTenace(e, numero);
      e.objets = creerObjets(numero, e.collection, optionsCommande(e));
      const c = commandeEnCours(e);
      avant = [c.objets.join(), c.prix, c.rare, c.tenace?.objet, peutReporter(e), materielManquant(e)?.nom];
      texte = serialiser(e);
    } finally {
      // remis dans l'ordre du catalogue (après le lot 2)
      const suite = Object.entries(OBJETS).filter(([, f]) => f.evenement);
      for (const [id] of suite) delete OBJETS[id];
      Object.assign(OBJETS, gardes, Object.fromEntries(suite));
    }
    const r = deserialiser(texte), c = commandeEnCours(r);
    assert.equal(r.commandeRecreee, false);
    assert.deepEqual([c.objets.join(), c.prix, c.rare, c.tenace?.objet, peutReporter(r), materielManquant(r)?.nom], avant, `atelier ${boutique}, commande ${numero}`);
    if (c.tenace) defis++;
    if (c.rare) rares++;
    if (commande(numero, r.collection, optionsCommande(r)).objets.join() !== avant[0]) changes++;
  }
  assert.ok(defis > 10 && rares > 5 && changes > 50, `${defis} défis, ${rares} dorées, ${changes} tirages changés`);
  assert.equal(RARES.depuis, 50);
});

test("édition dorée présente sur l'établi mais absente du tirage : prix calculé avec le niveau d'atelier, sans erreur", async () => {
  const { nouvellePartie, creerObjets, optionsCommande, commandeEnCours } = await import("../src/domain/partie.js");
  const e = nouvellePartie();
  Object.assign(e, { numero: 30, boutique: 3, boutiqueCommande: 3 });
  e.objets = creerObjets(30, e.collection, optionsCommande(e));
  const normal = commandeEnCours(e).prix;
  e.objets[0].rare = true;
  const c = commandeEnCours(e);
  assert.equal(c.rare, e.objets[0].id);
  assert.equal(c.prix, normal + OBJETS[c.rare].valeur * 2);
});
