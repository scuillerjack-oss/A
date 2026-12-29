// 0.18.0 — retours de Jack du 29/12 : la crasse incrustée ne bloque plus, elle réduit le paiement ; elle est plus rare
// tant qu'on n'a pas la brosse.
import { test } from "node:test";
import assert from "node:assert/strict";
import { creerObjets, nouvellePartie, deciderTenace, livrer, evaluerCommande, optionsCommande, acheterOuEquiper,
  commandeEnCours, ESPACEMENT_TENACE } from "../src/domain/partie.js";
import { mesurer, PLANCHER_INCRUSTE } from "../src/domain/surface.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { nettoyer } from "./helpers/robot.js";

function partieTenace(numero = 14, solde = 34, boutique = 2) {
  const e = nouvellePartie();
  Object.assign(e, { numero, solde, boutique, boutiqueCommande: boutique, niveauTenaceVu: 1 });
  e.tutoriel.fini = true;
  const objet = creerObjets(numero, e.collection, optionsCommande(e))[0].id;
  e.tenace = { numero, outil: "frotter", palier: 1, objet, index: 0 };
  e.objets = creerObjets(numero, e.collection, optionsCommande(e));
  assert.ok(commandeEnCours(e).tenace);
  return e;
}

test("situation de Jack : 34 pièces, brosse de base, crasse incrustée → la commande se finit et rapporte (pas 100 %)", () => {
  for (const numero of [14, 15, 20, 31]) {
    const e = partieTenace(numero);
    for (const s of e.objets) assert.ok(nettoyer(s).mesure.fini, "toutes les étapes se valident");
    const estime = Math.round(100 - 55 * PLANCHER_INCRUSTE / e.objets.length);
    const ev = livrer(e, "2027-01-01");
    assert.ok(ev.accepte && ev.limitee);
    assert.ok(Math.abs(ev.satisfaction - estime) <= 1, `attendu ${estime} %, payé ${ev.satisfaction} %`);
    assert.equal(ev.prime + ev.pourboire, 0);
    assert.equal(ev.pieces - ev.bonusJour, Math.round(ev.prix * ev.satisfaction / 100));
    assert.ok(ev.pieces - ev.bonusJour < ev.prix && ev.pieces > 0);
    assert.ok(e.solde > 34);
    assert.equal(ev.etoiles, 1);
  }
});

test("la bonne brosse reste rentable : même commande, plein tarif", () => {
  const base = partieTenace(), pro = partieTenace(14, 500);
  assert.ok(acheterOuEquiper(pro, "frotter", 1).ok);
  base.objets.forEach(s => nettoyer(s));
  pro.objets.forEach(s => nettoyer(s, { frotter: 1 }));
  const a = evaluerCommande(base), b = evaluerCommande(pro);
  assert.ok(!b.limitee && b.etoiles === 3 && b.pieces > a.pieces * 1.3, `${a.pieces} contre ${b.pieces}`);
});

test("un travail bâclé reste refusé, même avec une crasse incrustée", () => {
  const e = partieTenace();
  assert.equal(evaluerCommande(e).accepte, false, "rien fait");
  // relecture de la PR : 35 % de l'objet jamais frotté, tout le reste au mieux → refusé, brosse de base comme Pro
  for (const palier of [0, 1]) {
    const f = partieTenace(14, 500);
    if (palier) acheterOuEquiper(f, "frotter", 1);
    for (const s of f.objets) {
      const avant = s.cellules.map(c => c.tache);
      nettoyer(s, { frotter: palier });
      const xs = s.cellules.map(c => c.x).sort((a, b) => a - b), limite = xs[Math.floor(xs.length * .35)];
      s.cellules.forEach((c, i) => { if (c.x < limite) c.tache = avant[i]; });
    }
    assert.equal(evaluerCommande(f).accepte, false, `palier ${palier}`);
    if (palier) { acheterOuEquiper(f, "frotter", 0); assert.equal(evaluerCommande(f).accepte, false, "repasser à la brosse de base n'aide pas"); }
  }
});

test("brosse achetée en cours de commande : « Frotter » se rouvre et l'objet peut être fini à 100 %", () => {
  const e = partieTenace(14, 500);
  const s = e.objets[0];
  assert.ok(nettoyer(s).mesure.limitee);
  acheterOuEquiper(e, "frotter", 1);
  assert.equal(mesurer(s).etapes.frotter, false);
  const m = nettoyer(s, { frotter: 1 }).mesure;
  assert.ok(m.fini && !m.limitee && m.pourcentage === 100);
});

test("sauvegarde relue : même résultat, même bilan, espacement gardé", () => {
  const e = partieTenace();
  e.derniereTenace = 14;
  e.objets.forEach(s => nettoyer(s));
  const r = deserialiser(serialiser(e));
  assert.equal(r.derniereTenace, 14);
  assert.ok(evaluerCommande(r).accepte && evaluerCommande(r).limitee);
  assert.ok(mesurer(r.objets[0]).fini);
  livrer(r, "2027-01-01");
  assert.equal(deserialiser(serialiser(r)).bilan.limitee, true);
  const ancienne = JSON.parse(serialiser(e)); delete ancienne.derniereTenace; // sauvegarde 0.17
  assert.equal(deserialiser(JSON.stringify(ancienne)).derniereTenace, 14);
});

test("sans la brosse requise, jamais deux crasses incrustées rapprochées", () => {
  for (const boutique of [2, 3, 5]) {
    const e = nouvellePartie();
    Object.assign(e, { boutique, solde: 20, niveauTenaceVu: 2 });
    let derniere = -99, total = 0;
    for (let n = 8; n < 208; n++) {
      if (!deciderTenace(e, n)) continue;
      assert.ok(n - derniere >= ESPACEMENT_TENACE, `commandes ${derniere} et ${n}`);
      derniere = n; total++;
    }
    assert.ok(total > 5 && total < 40, `${total} sur 200 (niveau ${boutique})`);
  }
});
