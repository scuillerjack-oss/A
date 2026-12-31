// 0.30.0 — objets 71 à 80. Jack, 31/12 : « le mot d'ordre reste objet qualitatif », « plusieurs lvl de crasse », « aucun doublon n'est accepté ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { ORDRE, COMMANDES_GUIDEES, NB_COMMANDES, objetsProgramme } from "../src/domain/programme.js";
import { OBJETS, IDS_PERMANENTS } from "../src/domain/objets.js";
import { OBJETS_LOT6, OBJETS_LOT6_EN, FOYERS_SUP_LOT6, CRASSE_LOT6 } from "../src/domain/objets-lot6.js";
import { ficheAuNiveau, typeCrasse } from "../src/domain/salissures-niveaux.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { DESSINS_LOT6 } from "../src/presentation/rendu/objets-lot6.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";

const LOT6 = Object.keys(OBJETS_LOT6);

test("lot 6 : 10 objets dessinés, traduits, dans le cadre, foyers dans la silhouette", () => {
  assert.equal(LOT6.length, 10);
  assert.equal(ORDRE.length, 100);
  assert.equal(IDS_PERMANENTS.length, 100);
  assert.deepEqual(Object.keys(DESSINS_LOT6).sort(), [...LOT6].sort());
  for (const id of LOT6) {
    const o = OBJETS[id];
    assert.ok(ORDRE.includes(id) && aUnDessinDedie(id) && OBJETS_LOT6_EN[id]?.length === 2 && o.histoire, id);
    assert.doesNotMatch(o.nom + o.histoire + OBJETS_LOT6_EN[id].join(""), /'/, `${id} : apostrophe droite`);
    const f = forme(o.silhouette), { x0, y0, x1, y1 } = f.boite;
    assert.ok(x0 >= 10 && y0 >= 10 && x1 <= W - 10 && y1 <= H - 10, id);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
    for (const [x, y] of [...o.taches, ...o.poussiere, ...FOYERS_SUP_LOT6[id]]) assert.ok(f.dans(x, y), `${id} : foyer ${x},${y}`);
  }
});

test("lot 6 : aucun doublon (identifiant, nom français, nom anglais, histoire)", () => {
  assert.equal(new Set(ORDRE).size, ORDRE.length);
  const tous = Object.values(OBJETS);
  assert.equal(new Set(tous.map(o => o.nom.toLowerCase())).size, tous.length);
  assert.equal(new Set(tous.map(o => o.histoire)).size, tous.length);
  assert.equal(new Set(Object.values(OBJETS_LOT6_EN).map(t => t[0])).size, 10);
  assert.ok(new Set(LOT6.map(id => OBJETS[id].matiere)).size >= 8, "matières variées");
});

test("lot 6 : objets éparpillés dans le programme, matières variées dans une même commande", () => {
  const rangs = LOT6.map(id => ORDRE.indexOf(id)).sort((a, b) => a - b);
  for (let k = 1; k < rangs.length; k++) assert.ok(rangs[k] - rangs[k - 1] >= 3, `${ORDRE[rangs[k - 1]]} et ${ORDRE[rangs[k]]} trop proches`);
  assert.ok(rangs[0] >= COMMANDES_GUIDEES.flat().length, "commandes guidées inchangées");
  for (let n = 0; n < NB_COMMANDES; n++) {
    const ids = objetsProgramme(n), neuf = ids.find(id => LOT6.includes(id));
    if (neuf) assert.equal(ids.filter(id => OBJETS[id].matiere === OBJETS[neuf].matiere).length, 1, ids.join());
  }
});

test("lot 6 : 5 niveaux de salissure choisis pour chaque objet, chacun différent des autres et plus sale", () => {
  for (const id of LOT6) {
    assert.equal(CRASSE_LOT6[id].length, 4, id);
    const types = [1, 2, 3, 4, 5].map(n => typeCrasse(id, n)), fiches = [1, 2, 3, 4, 5].map(n => ficheAuNiveau(id, n));
    assert.equal(new Set(types).size, 5, `${id} : ${types}`);
    for (let n = 1; n < 5; n++) {
      assert.equal(fiches[n].taches.length, fiches[0].taches.length + n);
      if (n > 1) assert.ok(fiches[n].crasse > fiches[n - 1].crasse);
    }
  }
});

test("lot 6 : 100 % atteignable à chacun des 5 niveaux de salissure", () => {
  for (const id of LOT6) for (const n of [1, 2, 3, 4, 5]) {
    const s = n === 1 ? creerSurface(id, 17, true) : creerSurface(id, 4242 + n, true, { niveau: n });
    assert.equal(nettoyerA100(s, n === 1 ? 0 : 2).mesure.pourcentage, 100, `${id} niveau ${n}`);
  }
});
