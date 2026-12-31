// 0.24.0 : incohérences relevées sur la vidéo de Jack (30/12).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nouvellePartie, creerObjets, optionsCommande, evaluerCommande, acheterInstrument, instrumentChoisi, objetActif } from "../src/domain/partie.js";
import { mesurer, finirEtape, cellulesRestantes, FINITION } from "../src/domain/surface.js";
import { INSTRUMENTS, articleEffectif } from "../src/domain/instruments.js";
import { MATIERES } from "../src/domain/matieres.js";
import { OUTILS, article } from "../src/domain/outils.js";
import { t, definirLangue } from "../src/domain/i18n.js";
import { balayer } from "./helpers/robot.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const poser = numero => {
  const e = nouvellePartie();
  e.numero = numero; e.tutoriel.fini = true;
  e.objets = creerObjets(numero, e.collection, optionsCommande(e));
  return e;
};
const faire = (s, o) => { for (let k = 0; k < 40 && !mesurer(s).etapes[o]; k++) balayer(s, o, article(o, 0)); };
// remet quelques cellules sales : l'étape retombe juste sous 100 %
const salir = (s, o, part) => {
  const champ = { aspirer: "poussiere", frotter: "tache", rincer: "mousse", secher: "eau" }[o];
  const concernees = s.cellules.filter(c => ({ aspirer: c.poussiereDepart > .035, frotter: c.initiale > .05, rincer: c.couverture > .02, secher: c.eauMax > .06 })[o]);
  concernees.slice(0, Math.max(1, Math.floor(concernees.length * part))).forEach(c => { c[champ] = .065; }); // 0.26.0 : à peine au-dessus du seuil visible
};

test("plus que des miettes (≥ 97 %) : le geste termine l'étape ; en dessous, rien ne se termine tout seul", () => {
  for (const o of ["aspirer", "frotter", "rincer", "secher"]) {
    const s = poser(20).objets[0];
    for (const e of OUTILS) faire(s, e);
    salir(s, o, .02);
    const p = mesurer(s).progression[o];
    assert.ok(p >= FINITION && p < 1, `${o} : ${p}`);
    assert.ok(finirEtape(s, o, article(o, 0)).length > 0);
    assert.equal(mesurer(s).etapes[o], true, o);
    assert.equal(cellulesRestantes(s, o).length, 0);
    salir(s, o, .1); // trop de cellules
    assert.equal(finirEtape(s, o, article(o, 0)).length, 0, `${o} à 90 % : au joueur de finir`);
  }
  const s = poser(20).objets[0];
  faire(s, "aspirer"); faire(s, "produit");
  s.cellules.filter(c => !c.voisins).slice(0, 2).forEach(c => { c.couverture = 0; c.mousse = 0; });
  finirEtape(s, "produit", article("produit", 0));
  assert.equal(mesurer(s).etapes.produit, true);
});

test("étape pas terminée : payée moins, jamais 3 étoiles, même si presque rien ne se voit", () => {
  const e = poser(20);
  for (const s of e.objets) for (const o of OUTILS) faire(s, o);
  assert.equal(evaluerCommande(e).etoiles, 3);
  salir(e.objets[0], "frotter", .02);
  const ev = evaluerCommande(e);
  assert.ok(ev.accepte && ev.reduite);
  assert.ok(ev.etoiles < 3 && ev.pieces < ev.prix && ev.pourboire === 0);
});

test("acheter un outil moins bon pour l'objet posé ne remplace pas celui en main", () => {
  const e = poser(20);
  e.boutique = 2; e.solde = 1000;
  e.objets[0].definition = { ...objetActif(e).definition, matiere: "metal" };
  e.actif = 0;
  e.outilsChoisis = { ...e.outilsChoisis, rincer: "haute-pression", produit: "savon-doux" };
  assert.equal(acheterInstrument(e, "chiffon-humide").enMain, false);
  assert.equal(instrumentChoisi(e, "rincer"), "haute-pression");
  assert.equal(acheterInstrument(e, "degraissant").enMain, true, "meilleur : en main");
  assert.equal(instrumentChoisi(e, "produit"), "degraissant");
});

test("chaque outil payant fait mieux que les moins chers sur au moins une matière (l'anticalcaire n'apportait rien)", () => {
  const puissance = (cat, id, m) => { const a = articleEffectif(cat, 0, id, m); return a.force * a.rayon ** 2; };
  for (const cat of OUTILS) for (const i of INSTRUMENTS[cat].filter(x => x.prix > 0)) {
    const avant = INSTRUMENTS[cat].filter(x => x !== i && x.prix < i.prix);
    assert.ok(Object.keys(MATIERES).some(m => avant.every(x => puissance(cat, i.id, m) > puissance(cat, x.id, m) * 1.05)), i.id);
  }
});

test("magasin : verrou = niveau d'atelier, prix remplacé par « Acheté », la pub vient en complément", () => {
  for (const l of ["fr", "en"]) {
    definirLangue(l);
    assert.match(t("magasin.palier.verrou", { n: 3 }), l === "fr" ? /^Atelier niveau 3$/ : /^Workshop level 3$/);
    assert.match(t("magasin.regle"), l === "fr" ? /pièces/ : /coins/);
    assert.match(t("pub.pouce.un"), l === "fr" ? /^ou / : /^or /);
  }
  definirLangue("fr");
  const app = lire("src/presentation/ui/app.js");
  assert.ok(!app.includes('"magasin.manque"'));
  assert.equal(app.match(/contenuPrix\(/g).length, 5);
  assert.match(app, /s !== objetPose [^\n]*selection = suivante;/, "nouvel objet : on reprend à son étape à faire");
});

test("tiroir → magasin : le clic du même appui est avalé (il achetait l'article placé dessous)", () => {
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /if \(change\) avalerClicFantome\(\);/); // 0.30.0 : à chaque changement d'écran
  assert.match(app, /stopImmediatePropagation\(\)/);
});

test("relecture : doigt levé → les miettes partent aussi ; achat au bilan pris en main ; singulier et anglais corrects", () => {
  assert.match(lire("src/presentation/ui/scene.js"), /this\.progres\(g\.trait\)/);
  const e = poser(20);
  e.boutique = 2; e.solde = 1000; e.livree = true;
  e.objets[e.actif].definition = { ...objetActif(e).definition, matiere: "metal" };
  assert.equal(acheterInstrument(e, "chiffon-humide").enMain, true);
  assert.equal(t("rue.encore.un"), "Encore 1 pièce");
  definirLangue("en");
  assert.match(t("pb.etapes", { etapes: "Scrub" }), /^Not finished/);
  definirLangue("fr");
});
