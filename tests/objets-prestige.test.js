// 0.29.0 — Pack Prestige. Jack, 31/12 : « le mot d'ordre reste objet qualitatif », « plusieurs niveaux de crasse selon le
// niveau de l'atelier », « aucun doublon n'est accepté ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ORDRE } from "../src/domain/programme.js";
import { OBJETS, IDS_OBJETS, IDS_PERMANENTS, IDS_PRESTIGE } from "../src/domain/objets.js";
import { OBJETS_PRESTIGE, OBJETS_PRESTIGE_EN, FOYERS_SUP_PRESTIGE, CRASSE_PRESTIGE } from "../src/domain/objets-prestige.js";
import { ficheAuNiveau, typeCrasse, TYPES_CRASSE } from "../src/domain/salissures-niveaux.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { DESSINS_PRESTIGE } from "../src/presentation/rendu/objets-prestige.js";
import { DESSINS_PRESTIGE2 } from "../src/presentation/rendu/objets-prestige2.js";
import { objetsPrestige, nbCommandesPrestige } from "../src/domain/prestige.js";
import { DONNEES_EN } from "../src/domain/textes-en.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";

const PRESTIGE = ["couronne", "oeufbijou", "lustre", "harpe", "masque", "eventail", "grimoire", "tapisserie", "renard", "manege",
  "escarpin", "sacluxe", "lion", "montre", "paon", "yacht", "trone", "collier", "piano", "carrosse"]; // 0.31.0 : thème du luxe (Jack)

test("Prestige : 20 objets dessinés, traduits, dans le cadre, foyers dans la silhouette", () => {
  assert.deepEqual([...IDS_PRESTIGE].sort(), [...PRESTIGE].sort());
  assert.deepEqual(Object.keys({ ...DESSINS_PRESTIGE, ...DESSINS_PRESTIGE2 }).sort(), [...PRESTIGE].sort());
  for (const id of PRESTIGE) {
    const o = OBJETS[id];
    assert.ok(o.prestige === true && aUnDessinDedie(id) && o.histoire, id);
    assert.equal(OBJETS_PRESTIGE_EN[id]?.length, 2, id);
    assert.deepEqual(DONNEES_EN.objets[id], OBJETS_PRESTIGE_EN[id]);
    assert.ok(!/'/.test(o.nom + o.histoire + OBJETS_PRESTIGE_EN[id].join("")), `${id} : apostrophe typographique`);
    const f = forme(o.silhouette), { x0, y0, x1, y1 } = f.boite;
    assert.ok(x0 >= 4 && y0 >= 4 && x1 <= W - 4 && y1 <= H - 4, `${id} : ${[x0, y0, x1, y1]}`);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
    for (const [x, y] of [...o.taches, ...o.poussiere, ...FOYERS_SUP_PRESTIGE[id]]) assert.ok(f.dans(x, y), `${id} : foyer ${x},${y}`);
  }
  assert.ok(new Set(PRESTIGE.map(id => OBJETS[id].matiere)).size >= 9, "matières variées");
});

test("Prestige : hors du jeu normal (ni ORDRE, ni objets permanents), aucun doublon, valeurs progressives de 40 à 68", () => {
  for (const id of PRESTIGE) assert.ok(IDS_OBJETS.includes(id) && !IDS_PERMANENTS.includes(id) && !ORDRE.includes(id), id);
  for (const champ of ["nom", "histoire", "silhouette"]) {
    const tous = IDS_OBJETS.map(id => OBJETS[id][champ]).filter(Boolean);
    for (const id of PRESTIGE) assert.equal(tous.filter(v => v === OBJETS[id][champ]).length, 1, `${id} : ${champ} en double`);
  }
  const v = Object.values(OBJETS_PRESTIGE).map(o => o.valeur);
  assert.ok(v[0] === 40 && v.at(-1) === 68 && v.every((x, i) => !i || x > v[i - 1]), String(v));
});

test("Prestige : 5 niveaux de salissure choisis pour chaque objet, chacun différent du précédent et plus sale", () => {
  for (const id of PRESTIGE) {
    assert.equal(CRASSE_PRESTIGE[id].length, 4, id);
    const types = [1, 2, 3, 4, 5].map(n => typeCrasse(id, n)), fiches = [1, 2, 3, 4, 5].map(n => ficheAuNiveau(id, n));
    assert.equal(new Set(types).size, 5, `${id} : ${types}`); // cinq crasses vraiment différentes
    for (let n = 1; n < 5; n++) {
      assert.ok(TYPES_CRASSE[types[n]], types[n]);
      assert.notEqual(types[n], types[n - 1], `${id} niveau ${n + 1}`);
      assert.equal(fiches[n].taches.length, fiches[0].taches.length + n);
      if (n > 1) assert.ok(fiches[n].crasse >= fiches[n - 1].crasse);
    }
  }
});

test("Prestige : 100 % atteignable à chaque niveau de salissure", () => {
  for (const id of PRESTIGE) for (const niveau of [1, 2, 3, 4, 5]) {
    const palier = niveau === 1 ? 0 : 2;
    assert.equal(nettoyerA100(creerSurface(id, 17 + niveau, true, { niveau }), palier).mesure.pourcentage, 100, `${id} niveau ${niveau}`);
  }
});

test("Prestige : fiches et dessins disponibles hors ligne", () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const f of ["src/domain/objets-prestige.js", "src/presentation/rendu/objets-prestige.js"]) assert.ok(sw.includes(`'./${f}'`), f);
});

test("Prestige : 10 commandes de 2 objets de matières différentes ; les 5 premières n'ont pas changé", () => {
  assert.equal(nbCommandesPrestige(), 10);
  assert.deepEqual(IDS_PRESTIGE.slice(0, 10), ["renard", "eventail", "masque", "grimoire", "couronne", "tapisserie", "manege", "harpe", "oeufbijou", "lustre"]);
  for (let k = 0; k < 10; k++) { const [a, b] = objetsPrestige(k); assert.notEqual(OBJETS[a].matiere, OBJETS[b].matiere, `${a} ${b}`); }
});
