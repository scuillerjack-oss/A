import { test } from "node:test";
import assert from "node:assert/strict";
import { creerSurface, mesurer, preparerTrait, prolonger, tampon, PAS } from "../src/domain/surface.js";
import { OBJETS, IDS_OBJETS } from "../src/domain/objets.js";
import { MATIERES, proprietes } from "../src/domain/matieres.js";
import { forme } from "../src/domain/geometrie.js";
import { article } from "../src/domain/outils.js";
import { nettoyer, balayer } from "./helpers/robot.js";

test("au moins 10 objets pilotes, 6 familles de matières de base représentées", () => {
  assert.ok(IDS_OBJETS.length >= 10);
  const familles = new Set(IDS_OBJETS.map(id => OBJETS[id].matiere));
  for (const m of ["tissu", "cuir", "bois", "metal", "plastique", "verre"]) assert.ok(familles.has(m), m);
});

test("chaque fiche est valide : matière connue, foyers dans la silhouette, étapes connues", () => {
  for (const id of IDS_OBJETS) {
    const f = OBJETS[id];
    assert.ok(MATIERES[f.matiere], id);
    const s = forme(f.silhouette);
    for (const [x, y] of [...f.poussiere, ...f.taches]) assert.ok(s.dans(x, y), `${id} foyer ${x},${y} hors silhouette`);
    assert.ok(proprietes(f).etapes.length >= 3);
    assert.ok(f.valeur > 0 && Number.isInteger(f.debloque));
  }
});

test("les salissures sont reproductibles pour une même graine, et varient avec la graine", () => {
  const a = creerSurface("tapis", 1234), b = creerSurface("tapis", 1234), c = creerSurface("tapis", 999);
  assert.deepEqual(a.cellules.map(x => x.tache), b.cellules.map(x => x.tache));
  assert.notDeepEqual(a.cellules.map(x => x.tache), c.cellules.map(x => x.tache));
});

test("les trous de silhouette (anse de la théière) ne contiennent aucune cellule", () => {
  const s = creerSurface("theiere", 1, false);
  assert.ok(!s.silhouette.dans(312, 182));
  assert.ok(s.cellules.every(c => !(Math.abs(c.x - 312) < 4 && Math.abs(c.y - 182) < 10)));
});

test("chaque objet se nettoie jusqu'à 100 % avec le matériel de départ (difficulté réalisable)", () => {
  for (const id of IDS_OBJETS) {
    for (const graine of [17, 4242]) {
      const s = creerSurface(id, graine, true);
      const { mesure, gestes } = nettoyer(s);
      assert.ok(mesure.fini, `${id} non fini`);
      assert.equal(mesure.pourcentage, 100);
      assert.ok(mesure.admissible, `${id} non admissible : ${mesure.problemes}`);
      assert.ok(gestes < 60, `${id} trop long : ${gestes} balayages`);
    }
  }
});

test("le matériel expert retire plus de saleté par geste que le standard", () => {
  const reste = index => {
    const s = creerSurface("tapis", 5, false);
    const trait = preparerTrait(s, "aspirer", article("aspirer", index));
    tampon(trait, 194, 120);
    return mesurer(s).niveaux.poussiere;
  };
  assert.ok(reste(2) < reste(1) && reste(1) < reste(0));
});

test("interpolation : un geste très rapide (2 points éloignés) nettoie tout le trajet", () => {
  const s = creerSurface("tapis", 3, false);
  const trait = preparerTrait(s, "aspirer", article("aspirer", 0));
  tampon(trait, 60, 100);
  prolonger(trait, { x: 60, y: 100 }, { x: 340, y: 100 });
  const ligne = s.cellules.filter(c => Math.abs(c.y - 100) < 3 && c.x > 70 && c.x < 330);
  assert.ok(ligne.length > 40);
  assert.ok(ligne.every(c => c.poussiere < c.poussiereDepart || c.poussiereDepart === 0));
  assert.ok(PAS <= 5);
});

test("le produit accélère la brosse ; le métal résiste sans produit (ténacité)", () => {
  const frotte = (id, avecProduit) => {
    const s = creerSurface(id, 8, false);
    const [x, y] = OBJETS[id].taches[0];
    if (avecProduit) tampon(preparerTrait(s, "produit", article("produit", 0)), x, y);
    tampon(preparerTrait(s, "frotter", article("frotter", 0)), x, y);
    const avant = s.cellules.reduce((t, c) => t + c.initiale, 0);
    return 1 - s.cellules.reduce((t, c) => t + c.tache, 0) / avant; // part retirée
  };
  assert.ok(frotte("theiere", true) > frotte("theiere", false));
  // sans produit, le métal (ténacité .45) perd plus que le plastique (0)
  const ratioMetal = frotte("theiere", false) / frotte("theiere", true);
  const ratioPlastique = frotte("canard", false) / frotte("canard", true);
  assert.ok(ratioMetal < ratioPlastique);
});

test("hors de l'ordre conseillé, la prime d'ordre est perdue (règle du prototype)", () => {
  const s = creerSurface("paillasson", 2, false);
  balayer(s, "frotter", article("frotter", 0));
  assert.equal(s.ordre, false);
});

test("tous les objets s'aspirent (0.6.0, retour bêta) et ont de la poussière au départ", () => {
  for (const id of IDS_OBJETS) {
    assert.ok(proprietes(OBJETS[id]).etapes.includes("aspirer"), id);
    assert.ok(creerSurface(id, 3).poussiereInitiale > 0, id);
  }
});

test("ajouter un objet = ajouter une fiche : aucune règle à modifier", async () => {
  const { OBJETS: catalogue } = await import("../src/domain/objets.js");
  catalogue.essai = {
    nom: "Boîte d’essai", matiere: "plastique", teinte: "#58a", valeur: 10, debloque: 999,
    silhouette: "M100 80 H300 V220 H100 Z", poussiere: [], taches: [[200, 150, 40, .9]]
  };
  try {
    const s = creerSurface("essai", 7);
    const { mesure } = nettoyer(s);
    assert.ok(mesure.fini && mesure.admissible);
  } finally {
    delete catalogue.essai;
  }
});
