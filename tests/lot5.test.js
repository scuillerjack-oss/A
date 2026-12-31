// 0.28.0 — Jack, 31/12 : « des objets beaux dans le sens bien fait, jamais plus que 10 d'un coup », « créer les différents
// niveaux de salissures du même objet », et de nouveaux outils seulement s'ils sont nécessaires.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ORDRE } from "../src/domain/programme.js";
import { OBJETS } from "../src/domain/objets.js";
import { OBJETS_LOT5, OBJETS_LOT5_EN, FOYERS_SUP_LOT5, CRASSE_LOT5 } from "../src/domain/objets-lot5.js";
import { ficheAuNiveau, typeCrasse } from "../src/domain/salissures-niveaux.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import { MATIERES } from "../src/domain/matieres.js";
import { INSTRUMENTS, outilsDesLots, instrument, LOT_OUTILS } from "../src/domain/instruments.js";
import { nouvellePartie, acheterInstrument, adapterOutils, objetActif } from "../src/domain/partie.js";
import { FORMES_FR, INSTRUMENTS_EN } from "../src/domain/textes-outils.js";
import { STYLE_OUTIL } from "../src/presentation/rendu/particules.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";

const LOT5 = Object.keys(OBJETS_LOT5);

test("lot 5 : 10 objets dessinés, traduits, dans le cadre, à leur place dans l'ordre du jeu", () => {
  assert.equal(LOT5.length, 10);
  assert.equal(ORDRE.length, 100);
  for (const id of LOT5) {
    assert.ok(ORDRE.includes(id) && aUnDessinDedie(id) && OBJETS_LOT5_EN[id]?.length === 2 && OBJETS[id].histoire, id);
    const f = forme(OBJETS[id].silhouette), { x0, y0, x1, y1 } = f.boite;
    assert.ok(x0 >= 10 && y0 >= 10 && x1 <= W - 10 && y1 <= H - 10, id);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
    for (const [x, y] of [...OBJETS[id].taches, ...OBJETS[id].poussiere, ...FOYERS_SUP_LOT5[id]]) assert.ok(f.dans(x, y), `${id} : foyer ${x},${y}`);
  }
  assert.ok(new Set(LOT5.map(id => OBJETS[id].matiere)).size >= 8, "matières variées");
});

test("lot 5 : 5 niveaux de salissure choisis pour chaque objet, chacun différent du précédent et plus sale", () => {
  for (const id of LOT5) {
    assert.equal(CRASSE_LOT5[id].length, 4, id);
    const types = [1, 2, 3, 4, 5].map(n => typeCrasse(id, n)), fiches = [1, 2, 3, 4, 5].map(n => ficheAuNiveau(id, n));
    assert.equal(new Set(types.slice(1)).size, 4, `${id} : ${types}`);
    for (let n = 1; n < 5; n++) {
      assert.notEqual(types[n], types[n - 1], `${id} niveau ${n + 1}`);
      assert.equal(fiches[n].taches.length, fiches[0].taches.length + n);
      if (n > 1) assert.ok(fiches[n].crasse >= fiches[n - 1].crasse);
    }
  }
});

test("lot 5 : 100 % atteignable à chaque niveau de salissure", () => {
  for (const id of LOT5) {
    assert.equal(nettoyerA100(creerSurface(id, 17, true), 0).mesure.pourcentage, 100, id);
    assert.equal(nettoyerA100(creerSurface(id, 4242, true, { niveau: 5 }), 2).mesure.pourcentage, 100, `${id} niveau 5`);
  }
});

test("outils : dès l'atelier 2, un outil idéal pour chaque matière en produit et pour le bois et le cuir en frottage", () => {
  const ideal = (c, m) => INSTRUMENTS[c].some(i => i.atelier <= 2 && i.e.includes(m));
  for (const m of Object.keys(MATIERES)) assert.ok(ideal("produit", m), m);
  for (const m of ["bois", "cuir", "peluche", "plastique"]) assert.ok(ideal("frotter", m), m);
  assert.deepEqual(outilsDesLots(1), ["savon-noir", "coton-tige"], "seuls les nouveaux sont annoncés aux joueurs de la 0.27");
  assert.deepEqual(outilsDesLots(LOT_OUTILS), []);
  for (const id of outilsDesLots(1)) assert.ok(FORMES_FR[id] && INSTRUMENTS_EN[id] && STYLE_OUTIL[id] && instrument(id), id);
});

test("relecture : la cire (bois et cuir) n'est jamais mise en main toute seule sur du métal", () => {
  const e = nouvellePartie();
  e.boutique = 5; e.solde = 5000;
  assert.ok(acheterInstrument(e, "cire-bois").ok);
  const poser = matiere => { e.objets[e.actif].definition = { ...objetActif(e).definition, matiere }; adapterOutils(e); return e.outilsChoisis.produit; };
  assert.equal(poser("bois"), "cire-bois");
  assert.notEqual(poser("metal"), "cire-bois");
});
