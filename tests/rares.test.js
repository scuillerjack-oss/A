import { test } from "node:test";
import assert from "node:assert/strict";
import { commande, prixDe, GAIN, RARES, GUIDEES } from "../src/domain/commandes.js";
import { nouvellePartie, creerObjets, livrer, commandeSuivante } from "../src/domain/partie.js";
import { OBJETS } from "../src/domain/objets.js";
import { NB_COMMANDES } from "../src/domain/programme.js";
import { charger, enregistrer } from "../src/domain/sauvegarde.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { nettoyer } from "./helpers/robot.js";

test("objets rares : jamais au début, environ 1 commande sur 5 ensuite, prime ×2 sur l'objet", () => {
  for (let n = 0; n < RARES.depuis; n++) assert.equal(commande(n).rare, undefined);
  let rares = 0;
  for (let n = RARES.depuis; n < RARES.depuis + 400; n++) {
    const c = commande(n);
    assert.deepEqual(c, commande(n), "reproductible");
    if (c.rare) {
      rares++;
      assert.ok(c.objets.includes(c.rare));
      assert.equal(c.prix, prixDe(c.objets, n) + GAIN * OBJETS[c.rare].valeur);
    }
  }
  assert.ok(rares >= 55 && rares <= 105, `${rares} commandes rares sur 400`);
});

test("au moins 3 éditions dorées dans une partie complète", () => {
  const n = Array.from({ length: NB_COMMANDES }, (_, k) => commande(k).rare).filter(Boolean).length;
  assert.ok(n >= 3 && n <= Math.ceil(NB_COMMANDES / 5), `${n}`);
});

test("une édition dorée livrée devient un trophée de la collection, conservé par la sauvegarde", () => {
  let n = RARES.depuis;
  while (!commande(n).rare) n++;
  const etat = nouvellePartie();
  etat.numero = n; etat.tutoriel.fini = true;
  etat.objets = creerObjets(n);
  const c = commande(n);
  const surface = etat.objets.find(s => s.rare);
  assert.equal(surface.id, c.rare);
  etat.objets.forEach(s => nettoyer(s));
  const ev = livrer(etat);
  assert.ok(ev.accepte && ev.pieces >= c.prix);
  assert.equal(etat.collection[c.rare].rare, true);
  assert.ok(etat.bilan.objets.some(o => o.rare));
  const st = stockageMemoire();
  enregistrer(st, etat);
  const relu = charger(st).etat;
  assert.equal(relu.collection[c.rare].rare, true);
  commandeSuivante(relu);
  assert.ok(relu.objets.length > 0);
});
