import { test } from "node:test";
import assert from "node:assert/strict";
import { creerSurface } from "../src/domain/surface.js";
import { IDS_OBJETS } from "../src/domain/objets.js";
import { nettoyer, compteur } from "./helpers/robot.js";
import { mesurer } from "../tools/duree-nettoyage.mjs";

test("les paliers se SENTENT : Pro ≈ -30 % de passes, Expert ≈ -50 % (mesure robot, 25 objets × 3 graines)", () => {
  const [s, p, e] = [0, 1, 2].map(mesurer);
  assert.ok(1 - p / s >= .27, `Pro : -${Math.round((1 - p / s) * 100)} %`);
  assert.ok(1 - e / s >= .45, `Expert : -${Math.round((1 - e / s) * 100)} %`);
});

test("objets plus sales sans rallonger le nettoyage de plus de 15 % (20 objets de la 0.5.1)", () => {
  compteur.lignes = 0;
  for (const id of IDS_OBJETS.slice(0, 20)) for (const g of [17, 4242, 99]) nettoyer(creerSurface(id, g, true));
  assert.ok(compteur.lignes <= 3186 * 1.15, `${compteur.lignes} traits (0.5.1 : 3186)`);
});
