import { test } from "node:test";
import assert from "node:assert/strict";
import { PUB, peutAfficherPub, peutProposerPubRecompensee } from "../src/domain/pub.js";

const calme = { moment: "bilan", enGeste: false, tutoriel: false, refus: false, premium: false, tempsDepuisDerniereMs: 11 * 60000 };

test("V1 : aucune pub active", () => {
  assert.equal(PUB.active, false);
  assert.equal(peutAfficherPub(calme), false);
  assert.equal(peutProposerPubRecompensee(calme), false);
});

test("règles du studio quand la pub sera activée", () => {
  const cfg = { ...PUB, active: true };
  assert.equal(peutAfficherPub(calme, cfg), true);
  assert.equal(peutAfficherPub({ ...calme, refus: true }, cfg), false, "jamais quand le joueur dit non");
  assert.equal(peutAfficherPub({ ...calme, enGeste: true }, cfg), false, "jamais pendant un geste");
  assert.equal(peutAfficherPub({ ...calme, tutoriel: true }, cfg), false, "jamais dans le tutoriel");
  assert.equal(peutAfficherPub({ ...calme, premium: true }, cfg), false);
  assert.equal(peutAfficherPub({ ...calme, moment: "nettoyage" }, cfg), false);
  assert.equal(peutAfficherPub({ ...calme, tempsDepuisDerniereMs: 5 * 60000 }, cfg), false, "au plus toutes les 10 min");
  assert.equal(peutProposerPubRecompensee({ ...calme, enGeste: true }, cfg), false);
});
