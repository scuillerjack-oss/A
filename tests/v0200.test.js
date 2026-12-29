// 0.20.0 — Jack, 29/12 : « que chaque amélioration ait son nouveau défi ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { nouvellePartie, creerObjets, optionsCommande, deciderTenace, livrer, evaluerCommande, acheterOuEquiper, commandeEnCours,
  reporterCommande, commandeSuivante, commandeRevenue } from "../src/domain/partie.js";
import { DEFIS, NIVEAU_MAX, cleDefi } from "../src/domain/boutique.js";
import { paliersDuNiveau, MATERIEL } from "../src/domain/outils.js";
import { mesurer, bloqueParIncrustation } from "../src/domain/surface.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { nettoyer } from "./helpers/robot.js";
import { FR } from "../src/domain/textes-fr.js";
import { EN } from "../src/domain/textes-en.js";
import { FR_V016, EN_V016 } from "../src/domain/textes-v016.js";

function partie(defi, numero = 60, solde = 20) {
  const e = nouvellePartie();
  Object.assign(e, { numero, solde, boutique: defi.niveau, boutiqueCommande: defi.niveau, defisVus: DEFIS.map(cleDefi) });
  e.tutoriel.fini = true;
  const ids = creerObjets(numero, e.collection, optionsCommande(e)).map(s => s.id);
  e.tenace = { numero, outil: defi.outil, palier: defi.palier, objet: ids[0], index: 0 };
  e.objets = creerObjets(numero, e.collection, optionsCommande(e));
  return e;
}

test("un défi nouveau à chaque amélioration, avec du matériel que ce niveau vient d'ouvrir ; rien à la cabane", () => {
  assert.deepEqual(DEFIS.map(d => d.niveau), [2, 3, 4, 5]);
  assert.equal(NIVEAU_MAX, 5);
  for (const d of DEFIS) assert.ok(paliersDuNiveau(d.niveau).some(p => p.outil === d.outil && p.palier === d.palier), cleDefi(d));
  for (let boutique = 1; boutique <= 5; boutique++) {
    const e = nouvellePartie();
    Object.assign(e, { boutique, solde: 5000 });
    const vus = new Set();
    for (let n = 0; n < 400; n++) { const t = deciderTenace(e, n); if (t) vus.add(`${t.outil}-${t.palier}`); }
    assert.deepEqual([...vus].sort(), DEFIS.filter(d => d.niveau <= boutique).map(cleDefi).sort(), `niveau ${boutique}`);
  }
});

test("un nouveau défi n'arrive la première fois que si le matériel est à portée ; les anciens continuent en attendant", () => {
  const e = nouvellePartie();
  Object.assign(e, { boutique: 3, solde: 50, defisVus: ["frotter-1"] });
  e.possedes.frotter = [0, 1];
  const vus = new Set();
  for (let n = 10; n < 200; n++) { const t = deciderTenace(e, n); if (t) vus.add(t.outil); }
  assert.deepEqual([...vus], ["frotter"]);
  e.solde = MATERIEL.aspirer[2].prix;
  let t = null;
  for (let n = 200; !t && n < 207; n++) t = deciderTenace(e, n);
  assert.equal(t?.outil, "aspirer");
});

for (const defi of DEFIS) test(`défi ${cleDefi(defi)} : finissable sans le matériel (payé moins), parfait avec, rouvert si on l'achète`, () => {
  for (const numero of [60, 61, 75]) {
    const e = partie(defi, numero);
    const s = e.objets[0];
    const m = nettoyer(s).mesure;
    assert.ok(m.fini && m.limitee && m.note >= 68 && m.note <= 72, `${s.id} : fini ${m.fini}, note ${m.note}`);
    assert.ok(bloqueParIncrustation(s, 0), "message affiché");
    e.objets.slice(1).forEach(o => nettoyer(o));
    assert.deepEqual(m.problemes, ["Crasse incrustée : brosse trop faible"]);
    // relecture d'une sauvegarde : même résultat
    const r = deserialiser(serialiser(e));
    assert.equal(r.commandeRecreee, false);
    assert.deepEqual([evaluerCommande(r).accepte, evaluerCommande(r).limitee, evaluerCommande(r).pieces], [true, true, evaluerCommande(e).pieces]);
    const reduit = evaluerCommande(e).pieces;
    // achat en cours de route : l'étape se rouvre, puis plein tarif
    e.solde = 5000;
    assert.ok(acheterOuEquiper(e, defi.outil, defi.palier).ok);
    assert.equal(mesurer(s).etapes[defi.outil], false);
    const p = nettoyer(s, e.equipes).mesure;
    assert.ok(p.fini && !p.limitee && p.pourcentage === 100, `${s.id} avec le matériel : ${JSON.stringify(p.problemes)}`);
    assert.ok(evaluerCommande(e).pieces > reduit);
    assert.ok(livrer(e, "2027-01-10").accepte);
  }
});

test("défi bâclé = jamais rentable", () => {
  for (const defi of DEFIS) {
    const e = partie(defi), normal = partie(defi);
    assert.equal(evaluerCommande(e).accepte, false, cleDefi(defi));
    normal.objets.forEach(s => nettoyer(s));
    const canal = { frotter: "tache", aspirer: "poussiere", rincer: "mousse" }[defi.outil];
    e.objets.forEach(s => nettoyer(s));
    // moitié de l'objet jamais travaillée avec l'outil du défi
    for (const s of e.objets) for (const c of s.cellules) if (c.x < 200) c[canal] = 1;
    // 0.21.0 : taches oubliées = refusé ; poussière ou mousse oubliée = accepté mais jamais mieux payé que le travail fini
    if (defi.outil === "frotter") assert.equal(evaluerCommande(e).accepte, false, cleDefi(defi));
    else assert.ok(evaluerCommande(e).pieces < evaluerCommande(normal).pieces, cleDefi(defi));
  }
});

test("report : le défi revient avec le bon outil", () => {
  const date = new Date(2027, 0, 10);
  for (const defi of DEFIS) {
    let e = partie(defi);
    reporterCommande(e, date);
    for (let k = 0; k < 5; k++) { assert.equal(commandeRevenue(e), false); e.livree = true; commandeSuivante(e, date); e = deserialiser(serialiser(e)); }
    assert.ok(commandeRevenue(e));
    assert.equal(commandeEnCours(e).tenace.outil, defi.outil);
    assert.equal(e.objets[0].tenaceOutil, defi.outil);
  }
});

test("sauvegarde 0.19 (brosserie seulement) : défis déjà vus gardés, les nouveaux restent à découvrir", () => {
  const e = nouvellePartie();
  Object.assign(e, { numero: 40, boutique: 4, boutiqueCommande: 4, niveauTenaceVu: 2 });
  e.objets = creerObjets(40, e.collection, optionsCommande(e));
  const brut = JSON.parse(serialiser(e)); delete brut.defisVus;
  const r = deserialiser(JSON.stringify(brut));
  r.solde = 5000;
  assert.equal(deciderTenace(r, 41).outil, "aspirer");
});

test("textes : un message court par défi, en français et en anglais", () => {
  for (const d of DEFIS) {
    for (const T of [FR, EN]) for (const k of [`jeu.tenace.${d.outil}`, `jeu.attention.${d.outil}`, `alerte.texte.${d.outil}`]) assert.ok(T[k] && T[k].length <= 80, k);
    assert.ok(FR_V016[`amelioration.defi.${d.outil}`] && EN_V016[`amelioration.defi.${d.outil}`]);
  }
});

test("mousse collante : sauter le produit et le rinçage ne rapporte pas plus (relecture de la PR)", async () => {
  const { balayer } = await import("./helpers/robot.js");
  const { article } = await import("../src/domain/outils.js");
  const normal = partie(DEFIS[3]), esquive = partie(DEFIS[3]);
  normal.objets.forEach(s => nettoyer(s));
  esquive.objets.slice(1).forEach(s => nettoyer(s));
  for (const o of ["aspirer", "frotter"]) balayer(esquive.objets[0], o, article(o, 0), 30);
  assert.ok(evaluerCommande(esquive).limitee);
  assert.ok(evaluerCommande(esquive).pieces <= evaluerCommande(normal).pieces);
});
