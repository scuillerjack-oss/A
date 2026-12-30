// 0.25.0 — Jack, 30/12 : « 10 nouveaux objets à nettoyer et également des nouveaux outils pour diversifier […] le jeu ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OBJETS, IDS_OBJETS, IDS_PERMANENTS } from "../src/domain/objets.js";
import { OBJETS_LOT4, OBJETS_LOT4_EN, FOYERS_SUP_LOT4 } from "../src/domain/objets-lot4.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import { commande } from "../src/domain/commandes.js";
import { MATIERES } from "../src/domain/matieres.js";
import { INSTRUMENTS, instrument, nouveauxOutils } from "../src/domain/instruments.js";
import { nouvellePartie, acheterInstrument, choisirInstrument, adapterOutils, objetActif } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";

const LOT4 = Object.keys(OBJETS_LOT4);
const NOUVEAUX = ["rouleau-adhesif", "aspirateur-atelier", "brosse-rotative", "eponge-seau", "buse-rotative", "air-chaud", "lampe-chauffante"];

test("lot 4 : 10 objets dessinés, traduits, dans le cadre, répartis sur les ateliers 2 à 5", () => {
  assert.equal(LOT4.length, 10);
  assert.deepEqual([1, 2, 3, 4, 5].map(n => LOT4.filter(id => OBJETS[id].atelierMin === n).length), [0, 4, 3, 2, 1]);
  for (const id of LOT4) {
    assert.ok(aUnDessinDedie(id) && OBJETS_LOT4_EN[id]?.length === 2 && OBJETS[id].histoire && FOYERS_SUP_LOT4[id].length === 4, id);
    const { x0, y0, x1, y1 } = forme(OBJETS[id].silhouette).boite;
    assert.ok(x0 >= 10 && y0 >= 10 && x1 <= W - 10 && y1 <= H - 10, id);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
  }
});

test("lot 4 : 100 % atteignable avec le matériel de départ", () => {
  for (const id of LOT4) for (const graine of [17, 4242]) assert.equal(nettoyerA100(creerSurface(id, graine, true), 0).mesure.pourcentage, 100, id);
});

test("chaque matière a au moins 3 objets permanents (la céramique et le verre n'en avaient que 2)", () => {
  for (const m of Object.keys(MATIERES)) {
    const n = IDS_PERMANENTS.filter(id => OBJETS[id].matiere === m).length;
    assert.ok(n >= (m === "peluche" ? 2 : 3), `${m} : ${n}`);
  }
});

test("lot 4 : un joueur déjà avancé (maisonnette, commande 25) découvre les 4 nouveautés de son niveau à la suite", () => {
  const collection = Object.fromEntries(IDS_OBJETS.filter(id => !LOT4.includes(id)).map(id => [id, {}]));
  const vus = [];
  for (let n = 25; n < 29; n++) {
    const c = commande(n, collection, { boutique: 2 });
    const id = c.objets.find(o => LOT4.includes(o));
    assert.ok(id && OBJETS[id].atelierMin === 2, `commande ${n}`);
    for (const o of c.objets) collection[o] = {};
    vus.push(id);
  }
  assert.equal(new Set(vus).size, 4, vus.join());
});

test("7 nouveaux outils : dessinés, un ou plusieurs à chaque atelier de 2 à 5, achetables et gardés dans la sauvegarde", () => {
  const dessins = readFileSync(new URL("../src/presentation/rendu/instruments.js", import.meta.url), "utf8");
  for (const id of NOUVEAUX) assert.match(dessins, new RegExp(`^  "?${instrument(id).dessin}"?\\(g, palier\\) \\{`, "m"), id);
  for (let n = 2; n <= 5; n++) assert.ok(nouveauxOutils(n).some(id => NOUVEAUX.includes(id)), `atelier ${n}`);
  const e = nouvellePartie();
  e.boutique = 5; e.solde = 5000;
  for (const id of NOUVEAUX) { assert.ok(acheterInstrument(e, id).ok, id); assert.ok(choisirInstrument(e, id).ok, id); }
  const relu = deserialiser(serialiser(e));
  for (const id of NOUVEAUX) assert.ok(relu.instruments[instrument(id).categorie].includes(id), id);
  assert.equal(relu.outilsChoisis.rincer, "buse-rotative");
  assert.ok(Object.values(INSTRUMENTS).every(l => l.length >= 5));
});

test("relecture : un outil acheté n'est plus oublié au profit d'un outil gratuit à efficacité égale", () => {
  const e = nouvellePartie();
  e.boutique = 5; e.solde = 5000;
  const poser = matiere => { e.objets[e.actif].definition = { ...objetActif(e).definition, matiere }; adapterOutils(e); };
  poser("metal");
  for (const id of ["buse-rotative", "air-chaud"]) assert.ok(acheterInstrument(e, id).enMain, id);
  poser("peluche");
  assert.equal(e.outilsChoisis.rincer, "douchette");
  poser("metal");
  assert.equal(e.outilsChoisis.rincer, "buse-rotative");
  assert.equal(e.outilsChoisis.secher, "air-chaud");
  // un choix manuel correct ou idéal reste toujours respecté
  choisirInstrument(e, "haute-pression");
  poser("plastique");
  assert.equal(e.outilsChoisis.rincer, "haute-pression");
});

test("annonce des outils ajoutés : une fois pour une sauvegarde d'avant, jamais pour une nouvelle partie", () => {
  assert.equal(nouvellePartie().lotOutils, 1);
  const d = JSON.parse(serialiser(nouvellePartie()));
  delete d.lotOutils;
  assert.equal(deserialiser(JSON.stringify(d)).lotOutils, 0);
  d.lotOutils = 1;
  assert.equal(deserialiser(JSON.stringify(d)).lotOutils, 1);
});
