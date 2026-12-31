import { test } from "node:test";
import assert from "node:assert/strict";
import { PUB, peutAfficherMaintenant, peutAfficherPub, peutAfficherPubImposee, peutDoublerGain, pubsCoupDePouce, valeurCoupDePouce, peutProposerPubRecompensee } from "../src/domain/pub.js";

const ctx = { moment: "bilan", commandesLivrees: 5, enGeste: false, tutoriel: false, sansReponse: false, sansPub: false };

test("aucune pub réelle active", () => {
  assert.equal(PUB.active, false);
  assert.equal(peutAfficherPub(ctx), false);
  assert.equal(peutProposerPubRecompensee(ctx), false);
});

// Joue des commandes de suite et renvoie les numéros où une pub s'affiche (objets(n) = taille de la commande n).
function numerosAvecPub(total, objets) {
  let depuis = null; const vues = [];
  for (let n = 1; n <= total; n++) {
    if (depuis !== null) depuis++;
    if (peutAfficherPubImposee({ ...ctx, commandesLivrees: n, commandesDepuisPub: depuis, nbObjets: objets(n) })) { vues.push(n); depuis = 0; }
  }
  return vues;
}
test("pub imposée (Jack, 31/12) : 1re au bout de la 4e ; toutes les 3 commandes à un objet, toutes les 2 à plusieurs, sans minimum de minutes", () => {
  assert.deepEqual(numerosAvecPub(14, () => 1), [4, 7, 10, 13]);
  assert.deepEqual(numerosAvecPub(12, () => 2), [4, 6, 8, 10, 12]);
  assert.deepEqual(numerosAvecPub(16, n => (n < 10 ? 1 : 3)), [4, 7, 10, 12, 14, 16]);
  assert.ok(peutAfficherPubImposee({ ...ctx, commandesLivrees: 6, commandesDepuisPub: 2, nbObjets: 2, tempsDepuisDerniereMs: 1000 }), "joueur rapide : la pub n'est pas sautée");
  for (let nb = 1; nb <= 3; nb++) assert.equal(peutAfficherPubImposee({ ...ctx, commandesLivrees: 20, commandesDepuisPub: 1, nbObjets: nb }), false, "jamais à deux commandes de suite");
  assert.equal(peutAfficherPubImposee({ ...ctx, commandesLivrees: 3 }), false, "pas avant la 4e");
  assert.equal(peutAfficherPubImposee({ ...ctx, moment: "nettoyage" }), false, "seulement au bilan");
  assert.equal(peutAfficherPubImposee({ ...ctx, enGeste: true }), false, "jamais pendant un geste");
  assert.equal(peutAfficherPubImposee({ ...ctx, tutoriel: true }), false, "jamais dans le tutoriel");
  assert.ok(peutAfficherPubImposee({ ...ctx, refus: true }), "0.31.2 : refus = pub non personnalisée, même rythme");
  assert.equal(peutAfficherPubImposee({ ...ctx, sansReponse: true }), false, "jamais avant la réponse au consentement");
  assert.equal(peutAfficherPubImposee({ ...ctx, sansPub: true }), false, "jamais pour « Sans pub »");
});

test("pubs récompensées : ×2 une fois par commande acceptée ; coup de pouce de 1 ou 2 pubs, même en « Sans pub »", () => {
  assert.ok(peutDoublerGain({ accepte: true, dejaDouble: false }));
  assert.equal(peutDoublerGain({ accepte: true, dejaDouble: true }), false);
  assert.equal(peutDoublerGain({ accepte: false, dejaDouble: false }), false);
  const pubs = (manque, niveau = 2) => pubsCoupDePouce({ manque, niveau });
  assert.deepEqual([50, 150, 151, 280, 300, 301, 400].map(m => pubs(m)), [1, 1, 2, 2, 2, 0, 0], "atelier niveau 2 : 1 pub = 150 pièces");
  assert.deepEqual([0, -10, NaN].map(m => pubs(m)), [0, 0, 0], "rien ne manque : rien à proposer");
  assert.equal(pubsCoupDePouce({ manque: 20, niveau: 2, tutoriel: true }), 0, "jamais dans le tutoriel");
  assert.equal(pubsCoupDePouce({ manque: 20, niveau: 2, enGeste: true }), 0);
  assert.deepEqual([1, 2, 3, 4, 5, 9, undefined].map(n => valeurCoupDePouce(n)), [70, 150, 330, 500, 800, 800, 70]);
});

test("la pub de test ne s'affiche que si le joueur est encore sur le bilan et ne touche pas l'écran", () => {
  assert.ok(peutAfficherMaintenant({ vue: "bilan", enGeste: false }));
  assert.equal(peutAfficherMaintenant({ vue: "jeu", enGeste: false }), false);
  assert.equal(peutAfficherMaintenant({ vue: "bilan", enGeste: true }), false);
});
