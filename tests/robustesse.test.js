import { test } from "node:test";
import assert from "node:assert/strict";
import { charger, enregistrer, serialiser, deserialiser, copiesSecours, CLE, CLE_SECOURS, CLE_V1 } from "../src/domain/sauvegarde.js";
import { nouvellePartie, livrer, acheterAmelioration, evaluerCommande } from "../src/domain/partie.js";
import { AMELIORATIONS, bonusAtelier } from "../src/domain/atelier.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { nettoyer } from "./helpers/robot.js";

const ok = r => assert.ok(r && r.etat && Array.isArray(r.etat.objets) && r.etat.objets.length > 0);

test("aucune exception au démarrage, quoi qu'il y ait dans le stockage", () => {
  const base = JSON.parse(serialiser(nouvellePartie()));
  const poisons = [
    "null", "42", "[]", '"texte"', "{}", "{\"v\":2}",
    JSON.stringify({ ...base, objets: [{ id: "__proto__" }] }),
    JSON.stringify({ ...base, objets: [{ id: "constructor", ordre: true, essuye: true, seche: true, canaux: {} }] }),
    JSON.stringify({ ...base, objets: [null] }),
    JSON.stringify({ ...base, objets: [{ id: "paillasson", ordre: true, essuye: true, seche: true, canaux: { tache: 5 } }] }),
    JSON.stringify({ ...base, collection: { __proto__: { restaurations: 1, meilleure: 2 }, toString: 3 } }),
    JSON.stringify({ ...base, reglages: { volume: "fort", qualite: "ultra", son: "oui" }, stats: { livrees: -4 } }),
    JSON.stringify({ ...base, livree: true, bilan: { objets: "x" } }),
    JSON.stringify({ ...base, atelier: ["lampe", "lampe"] })
  ];
  for (const texte of poisons) {
    const r = charger(stockageMemoire({ [CLE]: texte }));
    ok(r);
  }
  // un stockage qui lève des exceptions
  const casse = { lire() { throw new Error("bloqué"); }, ecrire() { throw new Error("bloqué"); } };
  ok(charger(casse));
  ok(charger(stockageMemoire({ [CLE_V1]: "{\"numero\":\"x\"}" })));
});

test("réglages, statistiques, bilan et atelier invalides sont remplacés par des valeurs sûres", () => {
  const base = JSON.parse(serialiser(nouvellePartie()));
  const etat = deserialiser(JSON.stringify({ ...base, reglages: { volume: 7, qualite: "ultra", son: "oui", vibration: false },
    stats: { livrees: -4, pieces: 12 }, atelier: ["lampe", "inconnue"] }));
  assert.equal(etat.reglages.volume, .8);
  assert.equal(etat.reglages.qualite, "auto");
  assert.equal(etat.reglages.son, true);
  assert.equal(etat.reglages.vibration, false);
  assert.equal(etat.stats.livrees, 0);
  assert.equal(etat.stats.pieces, 12);
  assert.deepEqual(etat.atelier, []);
  const livree = deserialiser(JSON.stringify({ ...base, livree: true, bilan: { numero: "x" } }));
  assert.equal(livree.bilan, null);
});

test("stockage plein : si la copie de secours échoue, l'ancienne sauvegarde n'est pas écrasée", () => {
  const st = stockageMemoire({ [CLE]: "{abîmée" });
  const plein = { lire: k => st.lire(k), ecrire: (k, v) => (k === CLE ? st.ecrire(k, v) : false) };
  const r = charger(plein);
  assert.equal(r.lectureSeule, true);
  assert.equal(st.lire(CLE), "{abîmée");
});

test("l'ancienne copie de secours unique (0.1.0) est encore lue", () => {
  const st = stockageMemoire({ [CLE_SECOURS]: "{vieille copie" });
  assert.equal(copiesSecours(st).at(-1).texte, "{vieille copie");
});

test("améliorations d'atelier : usage des pièces après l'Expert, bonus de pièces, pas de double achat", () => {
  const etat = nouvellePartie();
  etat.solde = 10000;
  for (const a of AMELIORATIONS) assert.ok(acheterAmelioration(etat, a.id).ok);
  assert.equal(acheterAmelioration(etat, "lampe").raison, "deja");
  assert.equal(etat.solde, 10000 - AMELIORATIONS.reduce((s, a) => s + a.prix, 0));
  assert.ok(Math.abs(bonusAtelier(etat.atelier) - .2) < 1e-9);
  nettoyer(etat.objets[0]);
  const ev = evaluerCommande(etat);
  assert.ok(ev.bonusPieces > 0 && ev.pieces > ev.prix);
  const st = stockageMemoire();
  enregistrer(st, etat);
  assert.deepEqual(charger(st).etat.atelier, AMELIORATIONS.map(a => a.id));
  livrer(etat);
});
