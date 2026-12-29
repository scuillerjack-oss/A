// Audit de cohérence 0.6.0 : chaque outil ne fait QUE son travail, et ce qui est affiché correspond à ce qui est fait.
import { test } from "node:test";
import assert from "node:assert/strict";
import { creerSurface, preparerTrait, tampon, prolonger, mesurer, SEUIL_IMPECCABLE } from "../src/domain/surface.js";
import { article } from "../src/domain/outils.js";
import { nouvellePartie, livrer, evaluerCommande } from "../src/domain/partie.js";
import { balayer, nettoyer } from "./helpers/robot.js";

const somme = (s, k) => s.cellules.reduce((t, c) => t + c[k], 0);
const instantane = s => ({ poussiere: somme(s, "poussiere"), tache: somme(s, "tache"), mousse: somme(s, "mousse"), eau: somme(s, "eau") });

test("1. le séchoir ne retire jamais de saleté (seulement l'humidité)", () => {
  const s = creerSurface("tapis", 5);
  balayer(s, "produit", article("produit", 0)); balayer(s, "rincer", article("rincer", 0));
  const avant = instantane(s);
  balayer(s, "secher", article("secher", 2), 3);
  const apres = instantane(s);
  assert.equal(apres.tache, avant.tache);
  assert.equal(apres.poussiere, avant.poussiere);
  assert.ok(apres.eau < avant.eau);
});

test("2. le produit ne nettoie pas tout seul (la mousse ne retire aucune tache)", () => {
  const s = creerSurface("coussin", 5);
  const avant = instantane(s);
  balayer(s, "produit", article("produit", 2), 3);
  assert.equal(instantane(s).tache, avant.tache);
});

test("3. la haute pression rince la mousse et mouille, sans retirer taches ni poussière", () => {
  const s = creerSurface("botte", 5);
  balayer(s, "produit", article("produit", 0));
  const avant = instantane(s);
  balayer(s, "rincer", article("rincer", 2), 2);
  const apres = instantane(s);
  assert.equal(apres.tache, avant.tache);
  assert.equal(apres.poussiere, avant.poussiere);
  assert.ok(apres.mousse < avant.mousse && apres.eau > avant.eau);
});

test("4. l'aspirateur ne retire que la poussière ; la brosse ne retire que les taches", () => {
  const s = creerSurface("paillasson", 5);
  const a = instantane(s);
  balayer(s, "aspirer", article("aspirer", 2), 2);
  const b = instantane(s);
  assert.equal(b.tache, a.tache);
  assert.ok(b.poussiere < a.poussiere);
  balayer(s, "frotter", article("frotter", 2), 2);
  assert.equal(instantane(s).poussiere, b.poussiere);
});

test("5. le pourcentage ne saute pas au séchage ; 100 % = réellement impeccable", () => {
  const s = creerSurface("tapis", 7);
  for (const o of ["aspirer", "produit", "frotter", "rincer"]) balayer(s, o, article(o, 0), 2);
  const avant = mesurer(s).pourcentage;
  balayer(s, "secher", article("secher", 0), 3);
  assert.equal(mesurer(s).pourcentage, avant);
  const m = mesurer(s);
  if (m.pourcentage === 100) assert.ok(m.niveaux.taches <= SEUIL_IMPECCABLE && m.niveaux.poussiere <= SEUIL_IMPECCABLE);
});

test("6. des taches laissées restent visibles et sont signalées (« quelques taches oubliées »), note < 100", () => {
  const s = creerSurface("coffret", 9);
  for (const o of ["aspirer", "produit"]) balayer(s, o, article(o, 0), 2);
  // brosse arrêtée avant la fin : il reste un peu de taches
  const total = somme(s, "initiale");
  const trait = preparerTrait(s, "frotter", article("frotter", 0));
  for (let k = 0; k < 400 && somme(s, "tache") / total > .03; k++) {
    const c = s.cellules.find(c => c.tache > .03);
    tampon(trait, c.x, c.y);
  }
  for (const o of ["rincer", "secher"]) balayer(s, o, article(o, 0), 3);
  const m = mesurer(s);
  assert.ok(m.problemes.some(p => /tache/i.test(p)), m.problemes.join());
  assert.ok(m.pourcentage < 100 && m.note < 100);
});

test("7. sauter le rinçage a une conséquence : la mousse reste et la commande est bien moins payée (0.21.0 : plus refusée)", () => {
  const etat = nouvellePartie();
  const s = etat.objets[0];
  for (const o of ["aspirer", "produit", "frotter"]) balayer(s, o, article(o, 0), 3);
  const ev = evaluerCommande(etat);
  assert.ok(ev.accepte && ev.reduite && ev.etoiles === 1 && ev.pieces <= ev.prix * .65, `${ev.pieces} / ${ev.prix}`);
  assert.ok(ev.objets[0].problemes.includes("Résidus de produit"));
});

test("8. un outil n'agit que dans son rayon autour du point d'impact", () => {
  const s = creerSurface("tapis", 3, false);
  const art = article("aspirer", 0);
  const avant = s.cellules.map(c => c.poussiere);
  tampon(preparerTrait(s, "aspirer", art), 200, 150);
  s.cellules.forEach((c, i) => {
    if (Math.hypot(c.x - 200, c.y - 150) >= art.rayon) assert.equal(c.poussiere, avant[i]);
  });
});

test("9. pièces cohérentes avec la note : refusée = 0 ; acceptée ≥ prix ; 3 étoiles ⇒ satisfaction ≥ 98", () => {
  const sale = nouvellePartie();
  const ev0 = livrer(sale);
  assert.equal(ev0.pieces, 0);
  const propre = nouvellePartie();
  nettoyer(propre.objets[0]);
  const ev = livrer(propre);
  assert.ok(ev.accepte && ev.pieces >= ev.prix);
  if (ev.etoiles === 3) assert.ok(ev.satisfaction >= 98);
});
