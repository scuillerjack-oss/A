import { test } from "node:test";
import assert from "node:assert/strict";
import { commande, RARES, GUIDEES } from "../src/domain/commandes.js";
import { nouvellePartie, creerObjets, livrer, commandeSuivante } from "../src/domain/partie.js";
import { OBJETS } from "../src/domain/objets.js";
import { charger, enregistrer } from "../src/domain/sauvegarde.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { nettoyer } from "./helpers/robot.js";

test("objets rares : jamais avant la commande 50, environ 1 commande sur 8 ensuite, prime ×2 sur l'objet", () => {
  for (let n = 0; n < RARES.depuis; n++) assert.equal(commande(n).rare, undefined);
  let rares = 0;
  for (let n = RARES.depuis; n < RARES.depuis + 400; n++) {
    const c = commande(n);
    assert.deepEqual(c, commande(n), "reproductible");
    if (c.rare) {
      rares++;
      assert.ok(c.objets.includes(c.rare));
      const sansPrime = c.objets.reduce((s, id) => s + OBJETS[id].valeur, 0) + Math.floor(n / 10) * 2;
      assert.equal(c.prix, sansPrime + OBJETS[c.rare].valeur);
    }
  }
  assert.ok(rares >= 30 && rares <= 75, `${rares} commandes rares sur 400`);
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
