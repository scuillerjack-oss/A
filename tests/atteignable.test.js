import { test } from "node:test";
import assert from "node:assert/strict";
import { creerSurface, preparerTrait, tampon, prolonger, W, H } from "../src/domain/surface.js";
import { IDS_OBJETS } from "../src/domain/objets.js";
import { article, pointImpact } from "../src/domain/outils.js";

// Retour bêta 0.4 (paillasson) : « un coin en haut à droite est impossible à atteindre avec le produit ».
// Garantie : pour chaque objet et chaque outil de départ, en gardant le doigt DANS l'écran de jeu (0..400 × 0..300),
// CHAQUE cellule nettoyable peut être amenée au propre (ou couverte de mousse pour le produit).
const borne = (v, max) => Math.min(max, Math.max(0, v));

// Le DOIGT reste dans l'écran ; l'outil agit au point d'impact (décalé vers le haut pour la haute pression, 0.6.0).
function passe(surface, outil) {
  const art = article(outil, 0);
  const { x0, y0, x1, y1 } = surface.silhouette.boite;
  const trait = preparerTrait(surface, outil, art);
  const pas = art.rayon * .5;
  for (let doigtY = 0, sens = 0; doigtY <= H; doigtY += pas / 2, sens ^= 1) {
    const y = pointImpact(outil, 0, doigtY, H).y;
    if (y < y0 - art.rayon || y > y1 + art.rayon) continue;
    const a = { x: borne(sens ? x1 + 4 : x0 - 4, W), y };
    const b = { x: borne(sens ? x0 - 4 : x1 + 4, W), y };
    trait.reste = 0;
    tampon(trait, a.x, a.y);
    prolonger(trait, a, b);
  }
}

test("haute pression : l'impact est au-dessus du doigt, et rejoint le doigt tout en bas de l'écran", () => {
  assert.equal(pointImpact("rincer", 100, 150).y, 95);
  assert.equal(pointImpact("rincer", 100, 300).y, 300);
  assert.equal(pointImpact("frotter", 100, 150).y, 150);
  for (let y = 0; y < 300; y += 1) assert.ok(pointImpact("rincer", 0, y + 1).y >= pointImpact("rincer", 0, y).y, "continu et croissant");
});

const OBJECTIFS = {
  aspirer: c => c.poussiere < .01,
  produit: c => c.mousse > .9,
  frotter: c => c.tache < .02,
  rincer: c => c.mousse < .01,
  secher: c => c.eau < .01
};

test("chaque cellule de chaque objet est atteignable par chaque outil de départ", () => {
  for (const id of IDS_OBJETS) {
    const s = creerSurface(id, 4242, true);
    for (const outil of ["aspirer", "produit", "frotter", "rincer", "secher"]) {
      for (let k = 0; k < 25 && !s.cellules.every(OBJECTIFS[outil]); k++) passe(s, outil);
      const ratees = s.cellules.filter(c => !OBJECTIFS[outil](c));
      assert.equal(ratees.length, 0, `${id} / ${outil} : ${ratees.length} cellule(s) inatteignable(s), ex. ${ratees[0]?.x},${ratees[0]?.y}`);
    }
  }
});
