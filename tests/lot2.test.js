// 0.8.0 — Lot 2 : objets 26 à 40 et versions plus sales par niveau (1 à 5) de TOUS les objets.
import { test } from "node:test";
import assert from "node:assert/strict";
import { OBJETS, IDS_OBJETS } from "../src/domain/objets.js";
import { OBJETS_LOT2 } from "../src/domain/objets-lot2.js";
import { MATIERES } from "../src/domain/matieres.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import {
  NIVEAUX_SALISSURE, NIVEAU_MAX, TYPES_CRASSE, CRASSE_PAR_MATIERE, CRASSE_PAR_OBJET, FOYERS_SUP, CRASSE_MAX,
  ficheAuNiveau, foyersSup, typeCrasse, materielConseille, objetsDuNiveau, niveauValide, enregistrerVersionsSales
} from "../src/domain/salissures-niveaux.js";
import { VARIANTES_SALISSURE, variante } from "../src/domain/variantes-salissure.js";
import { COULEURS_SALETE_LOT2 } from "../src/presentation/rendu/salissures-lot2.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";

const LOT2 = Object.keys(OBJETS_LOT2);
const NIVEAUX = [1, 2, 3, 4, 5];

test("lot 2 : 15 objets (26 à 40) au catalogue, chacun avec son dessin dédié et un niveau d'atelier 1 à 5", () => {
  assert.equal(LOT2.length, 15);
  for (const id of LOT2) {
    const f = OBJETS[id];
    assert.ok(f, `${id} absent du catalogue`);
    assert.ok(MATIERES[f.matiere], id);
    assert.ok(Number.isInteger(f.atelierMin) && f.atelierMin >= 1 && f.atelierMin <= 5, id);
    assert.ok(aUnDessinDedie(id), `${id} sans dessin dédié`);
    assert.ok(f.histoire && f.nom, id);
  }
  // les 20 premiers gardent leur ordre et leurs identifiants (sauvegardes)
  assert.deepEqual(IDS_OBJETS.slice(0, 5), ["paillasson", "coussin", "tapis", "doudou", "peluche"]);
  // chaque niveau d'atelier reçoit 3 objets, plus chers que ceux du niveau précédent
  for (const n of NIVEAUX) assert.equal(LOT2.filter(id => OBJETS[id].atelierMin === n).length, 3, `niveau ${n}`);
  for (let n = 2; n <= 5; n++) {
    const min = Math.min(...LOT2.filter(id => OBJETS[id].atelierMin === n).map(id => OBJETS[id].valeur));
    const max = Math.max(...LOT2.filter(id => OBJETS[id].atelierMin === n - 1).map(id => OBJETS[id].valeur));
    assert.ok(min > max, `les objets du niveau ${n} valent plus que ceux du niveau ${n - 1}`);
  }
  // variété : au moins 8 familles de matières dans le lot
  assert.ok(new Set(LOT2.map(id => OBJETS[id].matiere)).size >= 8);
  assert.deepEqual(objetsDuNiveau(1).filter(id => LOT2.includes(id)).sort(), LOT2.filter(id => OBJETS[id].atelierMin === 1).sort());
  assert.equal(objetsDuNiveau(5).length, IDS_OBJETS.length);
});

test("lot 2 : silhouettes dans le cadre (marge de 10 px) et assez grandes pour être nettoyées au doigt", () => {
  for (const id of LOT2) {
    const s = forme(OBJETS[id].silhouette);
    const { x0, y0, x1, y1 } = s.boite;
    assert.ok(x0 >= 10 && y0 >= 10 && x1 <= W - 10 && y1 <= H - 10, `${id} sort du cadre : ${x0},${y0} → ${x1},${y1}`);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
  }
});

test("lot 2 : chaque objet se nettoie à 100 % avec le matériel de départ", () => {
  for (const id of LOT2) for (const graine of [17, 4242]) {
    const { mesure, gestes } = nettoyerA100(creerSurface(id, graine, true), 0);
    assert.ok(mesure.fini && mesure.admissible, `${id} : ${mesure.problemes}`);
    assert.equal(mesure.pourcentage, 100, id);
    assert.ok(gestes < 60, `${id} trop long : ${gestes}`);
  }
});

test("niveaux : le niveau 1 est l'objet d'origine, à l'identique (aucun changement pour les parties en cours)", () => {
  for (const id of IDS_OBJETS) {
    assert.equal(ficheAuNiveau(id, 1), OBJETS[id]);
    const a = creerSurface(id, 321, true), b = creerSurface(id, 321, true, { niveau: 1 });
    assert.deepEqual(a.cellules.map(c => [c.tache, c.poussiere]), b.cellules.map(c => [c.tache, c.poussiere]));
  }
  // les versions plus sales passent par le mécanisme de variantes de la 0.7.0
  for (const id of IDS_OBJETS) for (const n of [2, 3, 4, 5]) assert.ok(variante(id, n)?.salete, `${id} niveau ${n} : variante non enregistrée`);
  assert.equal(niveauValide(0), 1);
  assert.equal(niveauValide(9), NIVEAU_MAX);
  assert.equal(niveauValide("3"), 3);
});

test("niveaux : données complètes et valides pour chaque matière et chaque objet", () => {
  const typesConnus = new Set(["boue", "graisse", "rouille", "calcaire", "moisi", ...Object.keys(COULEURS_SALETE_LOT2)]);
  for (const t of Object.keys(TYPES_CRASSE)) assert.ok(typesConnus.has(t), `${t} sans couleur`);
  for (const m of Object.keys(MATIERES)) {
    assert.equal(CRASSE_PAR_MATIERE[m]?.length, 4, m);
    for (const t of CRASSE_PAR_MATIERE[m]) assert.ok(TYPES_CRASSE[t], `${m} : ${t}`);
  }
  for (const [id, l] of Object.entries(CRASSE_PAR_OBJET)) {
    assert.ok(OBJETS[id], id);
    assert.equal(l.length, 4);
    for (const t of l) assert.ok(TYPES_CRASSE[t], `${id} : ${t}`);
  }
  for (const n of NIVEAUX) assert.ok(NIVEAUX_SALISSURE[n]);
  for (const id of IDS_OBJETS) {
    assert.ok(FOYERS_SUP[id], `${id} sans foyers supplémentaires`);
    const s = forme(OBJETS[id].silhouette);
    for (const [x, y] of FOYERS_SUP[id]) assert.ok(s.dans(x, y), `${id} : foyer ${x},${y} hors silhouette`);
    for (const n of NIVEAUX) {
      const f = ficheAuNiveau(id, n);
      assert.ok(TYPES_CRASSE[typeCrasse(id, n)] || n === 1, `${id} niveau ${n}`);
      for (const [x, y] of [...f.poussiere, ...f.taches]) assert.ok(s.dans(x, y), `${id} niveau ${n} : foyer hors silhouette`);
      if (n > 1) assert.ok(f.crasse <= CRASSE_MAX && f.tenacite <= .7);
    }
  }
});

test("niveaux : chaque niveau est plus sale que le précédent (plus de foyers, crasse plus épaisse, plus tenace)", () => {
  for (const id of IDS_OBJETS) {
    let avant = null;
    for (const n of NIVEAUX) {
      const s = creerSurface(id, 55, true, { niveau: n });
      const sale = s.tachesInitiales + s.poussiereInitiale;
      const f = ficheAuNiveau(id, n);
      if (avant) {
        assert.ok(sale > avant.sale, `${id} : niveau ${n} pas plus sale que ${n - 1}`);
        assert.ok(f.taches.length + f.poussiere.length > avant.foyers, `${id} niveau ${n} : pas de foyer en plus`);
        assert.ok(s.props.tenacite >= avant.tenacite, `${id} niveau ${n} : moins tenace`);
      }
      avant = { sale, foyers: f.taches.length + f.poussiere.length, tenacite: s.props.tenacite };
    }
  }
});

test("niveaux : chaque objet, à chaque niveau, se nettoie à 100 % avec le matériel conseillé — et reste faisable au matériel de base", () => {
  assert.deepEqual(NIVEAUX.map(materielConseille), [0, 0, 1, 1, 2]);
  for (const id of IDS_OBJETS) for (const n of NIVEAUX) {
    for (const palier of new Set([materielConseille(n), 0])) {
      const { mesure, gestes } = nettoyerA100(creerSurface(id, 17 + n, true, { niveau: n }), palier);
      assert.ok(mesure.fini && mesure.admissible, `${id} niveau ${n} palier ${palier} : ${mesure.problemes}`);
      assert.equal(mesure.pourcentage, 100, `${id} niveau ${n} palier ${palier}`);
      assert.ok(gestes < 60, `${id} niveau ${n} palier ${palier} trop long : ${gestes}`);
    }
  }
});

test("niveaux : un futur objet sans entrée dans FOYERS_SUP (objets 21 à 25…) reçoit quand même ses versions plus sales", () => {
  OBJETS.objet_essai = { nom: "Essai", matiere: "bois", teinte: "#000", valeur: 1, debloque: 999,
    silhouette: "M90 70 H310 V230 H90 Z", poussiere: [[150, 120, 30, .8]], taches: [[250, 180, 30, .9]] };
  try {
    enregistrerVersionsSales(["objet_essai"]);
    assert.equal(foyersSup("objet_essai").length, 4);
    const s = creerSurface("objet_essai", 3, true, { niveau: 5 });
    assert.ok(s.tachesInitiales > creerSurface("objet_essai", 3, true, { niveau: 1 }).tachesInitiales);
    assert.equal(nettoyerA100(s, 2).mesure.pourcentage, 100);
  } finally {
    delete OBJETS.objet_essai;
    delete VARIANTES_SALISSURE.objet_essai;
  }
});
