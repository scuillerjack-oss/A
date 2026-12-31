// 0.30.0 : bugs trouvés par les batteries de tests (tools/batterie-objets.mjs, tools/batterie-ecran.py).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OBJETS } from "../src/domain/objets.js";
import { forme, pointDans } from "../src/domain/geometrie.js";
import { creerSurface, mesurer, preparerTrait, tampon } from "../src/domain/surface.js";
import { article } from "../src/domain/outils.js";
import { nouvellePartie } from "../src/domain/partie.js";
import { charger, enregistrer } from "../src/domain/sauvegarde.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { balayer } from "./helpers/robot.js";

test("silhouettes : le test rapide « dans l'objet » donne exactement la même réponse que le calcul complet", () => {
  for (const [id, o] of Object.entries(OBJETS)) {
    const f = forme(o.silhouette);
    for (let y = 2.5; y < 300; y += 5) for (let x = 2.5; x < 400; x += 5) {
      const [a, b] = [x + (y % 3) / 3, y + (x % 7) / 7]; // hors grille aussi
      if (f.dans(x, y) !== pointDans(f.polygones, x, y) || f.dans(a, b) !== pointDans(f.polygones, a, b)) assert.fail(`${id} en ${x},${y}`);
    }
  }
});

test("jeu fermé en plein rinçage : la progression affichée est la même à la réouverture", () => {
  const e = nouvellePartie();
  const s = e.objets[0], b = s.silhouette.boite;
  for (const outil of ["aspirer", "produit", "frotter"]) while (!mesurer(s).etapes[outil]) balayer(s, outil, article(outil, 0));
  const trait = preparerTrait(s, "rincer", article("rincer", 0));
  for (let y = b.y0; y < (b.y0 + b.y1) / 2; y += 8) for (let x = b.x0; x <= b.x1; x += 4) tampon(trait, x, y);
  const st = stockageMemoire();
  enregistrer(st, e);
  const relu = mesurer(charger(st).etat.objets[0]), avant = mesurer(s);
  assert.ok(avant.progression.rincer > .2 && avant.progression.rincer < .9);
  assert.ok(Math.abs(relu.avancement - avant.avancement) <= 1, `${avant.avancement} % → ${relu.avancement} %`);
  assert.ok(Math.abs(relu.note - avant.note) <= 1, `note ${avant.note} → ${relu.note}`);
});

const app = readFileSync(new URL("../src/presentation/ui/app.js", import.meta.url), "utf8");
const etabli = readFileSync(new URL("../src/presentation/rendu/etabli.js", import.meta.url), "utf8");

// Les scénarios complets (vrais appuis, vraies images) sont dans tools/batterie-chasse.py ; ici, on garde les protections en place.
test("double appui : les boutons d'un écran qui vient de s'ouvrir attendent un instant (Livrer sautait le bilan)", () => {
  assert.match(app, /if \(change\) avalerClicFantome\(\);[^\n]*\n\}/, "en toute fin de changement d'écran, après le dessin");
  assert.match(app, /avalerClicFantome\(\);\s*\$\("fin"\)\.showModal\(\)/);
  assert.match(app, /avalerClicFantome\(\);\s*\$\("confirmation"\)\.showModal\(\)/);
  assert.match(app, /!e\.isTrusted \|\| \(type === "click" && e\.detail === 0\)/, "clavier et lecteurs d'écran jamais bloqués");
  assert.match(app, /Math\.hypot\(e\.clientX - lieuGarde\.x, e\.clientY - lieuGarde\.y\) < 48/, "seulement au même endroit");
});

test("objet fini : le passage au suivant n'arrache pas le joueur à l'objet qu'il a choisi, ni en plein geste", () => {
  assert.match(app, /objetActif\(etat\) !== s\) return;\s*if \(scene\.geste\) setTimeout\(passer, 300\); else choisirObjet\(reste\)/);
});

test("mémoire : nombre de grands dessins gardés limité, vignettes légères, et le paillasson suit la langue", () => {
  assert.match(etabli, /if \(fonds\.size > FONDS_MAX\) fonds\.delete\(fonds\.keys\(\)\.next\(\)\.value\)/);
  assert.ok(Number(etabli.match(/FONDS_MAX = (\d+)/)[1]) <= 12);
  assert.equal(etabli.match(/\$\{langue\(\)\}\|/g).length, 2, "BIENVENUE / WELCOME : fond et vignette");
  assert.match(app, /requestAnimationFrame\(peindreVignettes\)/);
});
