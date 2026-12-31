// 0.29.0 (Jack, 31/12/2026) : prix et récompenses réglés « direct sur une base de 100 objets ».
// Ce test bloque la version si un objet, un outil ou un prix ajouté empêche de tout acheter avant la fin, sans aucune pub.
import test from "node:test";
import assert from "node:assert/strict";
import { ORDRE } from "../src/domain/programme.js";
import { simulerArgent } from "./helpers/economie.js";
import { completerCatalogue, BASE } from "./helpers/catalogue100.js";

completerCatalogue();
const N = ORDRE.length;
const STRATEGIES = {
  "agrandit d'abord": ["atelier", "interieur", "outils", "gammes", "rue"],
  "intérieur d'abord": ["interieur", "atelier", "gammes", "outils", "rue"],
  "outils d'abord": ["outils", "gammes", "interieur", "rue", "atelier"],
  "rue d'abord": ["rue", "outils", "gammes", "interieur", "atelier"]
};

test("base de calcul : 100 objets, sans doublon", () => { assert.equal(N, BASE); assert.equal(new Set(ORDRE).size, N); });

for (const [nom, ordre] of Object.entries(STRATEGIES)) test(`terminable sans pub, joueur correct (${nom}) : tout acheté avant la fin`, () => {
  const r = simulerArgent(ordre);
  assert.deepEqual(r.vus, ORDRE, "tous les objets, une fois chacun, dans l'ordre");
  assert.ok(r.fini !== null && r.fini <= N * .93, `tout acheté à l'objet ${r.fini} sur ${N}`);
  assert.ok(r.fini >= N * .7, `trop facile : tout acheté dès l'objet ${r.fini} sur ${N}`);
  assert.ok(r.ateliers[2] >= 6 && r.ateliers[2] <= (ordre[0] === "atelier" ? 14 : 22), `premier agrandissement au ${r.ateliers[2]}e objet`);
});

