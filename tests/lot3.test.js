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
  for (const f of ["objets-lot2.js", "objets-lot3.js", "objets.js"]) {
    assert.doesNotMatch(readFileSync(new URL(`../src/presentation/rendu/${f}`, import.meta.url), "utf8"), /Rock-Ola|BR[ÉE]GUET|Vespa|Leica|Bialetti/i, f);
  }
});
