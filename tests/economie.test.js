// 0.27.0 (Jack) : « que ce soit mathématiquement terminable, même avec les améliorations dans la rue ».
// Ce test bloque la version si un objet, un outil ou un prix ajouté empêche de tout acheter avant la fin, sans aucune pub.
import test from "node:test";
import assert from "node:assert/strict";
import { ORDRE, NB_COMMANDES, objetsProgramme, commandePrevue, programmeFini } from "../src/domain/programme.js";
import { commande, prixDe } from "../src/domain/commandes.js";
import { OBJETS } from "../src/domain/objets.js";
import { nouvellePartie } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { simulerArgent } from "./helpers/economie.js";

const N = ORDRE.length;
const STRATEGIES = {
  "agrandit d'abord": ["atelier", "interieur", "outils", "gammes", "rue"],
  "intérieur d'abord": ["interieur", "atelier", "gammes", "outils", "rue"],
  "outils d'abord": ["outils", "gammes", "interieur", "rue", "atelier"],
  "rue d'abord": ["rue", "outils", "gammes", "interieur", "atelier"]
};

test("programme : chaque objet permanent une seule fois, dans des commandes fixes de 1 à 3 objets", () => {
  assert.deepEqual([...ORDRE].sort(), Object.keys(OBJETS).filter(id => !OBJETS[id].evenement).sort());
  assert.deepEqual(Array.from({ length: NB_COMMANDES }, (_, n) => objetsProgramme(n)).flat(), ORDRE);
  for (let n = 0; n < NB_COMMANDES; n++) {
    const t = objetsProgramme(n).length;
    assert.ok(t >= 1 && t <= 3);
    if (n < 4) assert.equal(t, 1, "débuts à un seul objet");
    assert.deepEqual(commande(n).objets, commande(n, null, { boutique: 5 }).objets, "l'atelier ne change pas les objets");
  }
  assert.equal(commandePrevue(ORDRE[0]), 1);
  assert.equal(commandePrevue(ORDRE.at(-1)), NB_COMMANDES);
});

test("les objets rapportent de plus en plus", () => {
  const moyenne = l => l.reduce((s, id) => s + OBJETS[id].valeur, 0) / l.length;
  const q = Math.floor(N / 4), parts = [0, 1, 2, 3].map(k => moyenne(ORDRE.slice(k * q, (k + 1) * q)));
  for (let k = 1; k < 4; k++) assert.ok(parts[k] > parts[k - 1], parts.join(" "));
  assert.ok(prixDe(["horloge"], 30) > prixDe(["bonnet"], 30));
});

for (const [nom, ordre] of Object.entries(STRATEGIES)) test(`terminable sans pub, joueur correct (${nom}) : tout acheté avant la fin`, () => {
  const r = simulerArgent(ordre);
  assert.deepEqual(r.vus, ORDRE, "tous les objets, une fois chacun, dans l'ordre");
  assert.ok(r.fini !== null && r.fini <= N * .93, `tout acheté à l'objet ${r.fini} sur ${N}`);
  assert.ok(r.fini >= N * .7, `trop facile : tout acheté dès l'objet ${r.fini} sur ${N}`);
  assert.ok(r.ateliers[2] <= 12, `premier agrandissement au ${r.ateliers[2]}e objet`);
});

test("sans jamais agrandir ni rien acheter : tous les objets quand même, dans le même ordre", () => {
  const r = simulerArgent([]);
  assert.deepEqual(r.vus, ORDRE);
  assert.equal(r.etat.boutique, 1);
});

test("fin du jeu : reconnue, gardée, et relancée si une mise à jour ajoute un objet", () => {
  const { etat } = simulerArgent([]);
  assert.ok(programmeFini(etat));
  assert.ok(!programmeFini(nouvellePartie()));
  etat.reports = [{ numero: 3, objets: ["tapis"] }];
  assert.ok(!programmeFini(etat), "une commande reportée attend encore");
  etat.reports = [];
  delete etat.collection.guitare; // comme un objet que le joueur n'a jamais vu
  assert.ok(!programmeFini(etat));
  assert.deepEqual(commande(etat.numero + 1, etat.collection).objets, ["guitare"], "il arrive tout de suite");
  const p = nouvellePartie(); p.tourLibre = true;
  const relu = deserialiser(serialiser(p));
  assert.equal((relu.etat ?? relu).tourLibre, true);
});
