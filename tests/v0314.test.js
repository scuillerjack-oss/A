// 0.31.4 : deuxième vidéo de la grande bêta (mise à jour en cours de partie, édition dorée, eau, magasin, collection).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { momentSur } from "../src/domain/maj.js";
const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("mise à jour : une commande toute neuve est un moment sûr, une commande en cours jamais", () => {
  assert.equal(momentSur({ vue: "jeu", arrierePlan: false, neuve: true }), true);
  assert.equal(momentSur({ vue: "jeu", arrierePlan: false, neuve: false }), false);
  assert.equal(momentSur({ vue: "jeu", arrierePlan: false }), false);
  assert.equal(momentSur({ vue: "magasin", arrierePlan: false, neuve: true }), false);
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /const sauve = sauver\(\);\s*changerVue\("jeu"\);\s*if \(sauve\) document\.dispatchEvent\(new Event\("a-neuf-commande-neuve"\)\)/, "sauvegardé AVANT de recharger");
  assert.match(lire("src/presentation/ui/maj.js"), /'a-neuf-commande-neuve', \(\) => appliquer\(true\)/);
});

test("bilan : l'image « avant » d'une édition dorée est dorée", () => {
  assert.match(lire("src/presentation/ui/app.js"), /avant\.rare = s\.rare;[^\n]*\n\s*imagesComparaison/);
});
