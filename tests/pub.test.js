import { test } from "node:test";
import assert from "node:assert/strict";
import { PUB, peutAfficherMaintenant, peutAfficherPub, peutAfficherPubImposee, peutDoublerGain, peutBonusPieces, peutProposerPubRecompensee } from "../src/domain/pub.js";

const ctx = { moment: "bilan", commandesLivrees: 5, enGeste: false, tutoriel: false, refus: false, sansPub: false, tempsDepuisDerniereMs: 4 * 60000 };

test("aucune pub réelle active", () => {
  assert.equal(PUB.active, false);
  assert.equal(peutAfficherPub(ctx), false);
  assert.equal(peutProposerPubRecompensee(ctx), false);
});

test("pub imposée (décision de Jack 22/12) : au bilan, toutes les 3 commandes dès la 5e, ≥ 3 min d'écart", () => {
  const livrees = n => peutAfficherPubImposee({ ...ctx, commandesLivrees: n });
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(livrees), [5, 8, 11]);
  assert.equal(peutAfficherPubImposee({ ...ctx, tempsDepuisDerniereMs: 2 * 60000 }), false, "≥ 3 min");
  assert.equal(peutAfficherPubImposee({ ...ctx, moment: "nettoyage" }), false, "seulement au bilan");
  assert.equal(peutAfficherPubImposee({ ...ctx, enGeste: true }), false, "jamais pendant un geste");
  assert.equal(peutAfficherPubImposee({ ...ctx, tutoriel: true }), false, "jamais dans le tutoriel");
  assert.equal(peutAfficherPubImposee({ ...ctx, refus: true }), false, "jamais après refus");
  assert.equal(peutAfficherPubImposee({ ...ctx, sansPub: true }), false, "jamais pour « Sans pub »");
});

test("pubs récompensées : ×2 une fois par commande acceptée ; bonus pièces limité par jour, même en « Sans pub »", () => {
  assert.ok(peutDoublerGain({ accepte: true, dejaDouble: false }));
  assert.equal(peutDoublerGain({ accepte: true, dejaDouble: true }), false);
  assert.equal(peutDoublerGain({ accepte: false, dejaDouble: false }), false);
  assert.ok(peutBonusPieces({ utilisesAujourdhui: 4 }));
  assert.equal(peutBonusPieces({ utilisesAujourdhui: PUB.piecesParJour }), false);
  assert.equal(peutBonusPieces({ utilisesAujourdhui: 0, tutoriel: true }), false);
});

test("la pub de test ne s'affiche que si le joueur est encore sur le bilan et ne touche pas l'écran", () => {
  assert.ok(peutAfficherMaintenant({ vue: "bilan", enGeste: false }));
  assert.equal(peutAfficherMaintenant({ vue: "jeu", enGeste: false }), false);
  assert.equal(peutAfficherMaintenant({ vue: "bilan", enGeste: true }), false);
});
