// 0.21.0 — Jack, 29/12, 13 h 42 : une étape sautée coûte des étoiles et une partie du paiement, sans bloquer ;
// petite confirmation avant de livrer ; logo JS GAMES au lancement.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { nouvellePartie, creerObjets, optionsCommande, evaluerCommande, livrer } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { balayer } from "./helpers/robot.js";
import { article, OUTILS } from "../src/domain/outils.js";
import { mesurer } from "../src/domain/surface.js";
import { FR } from "../src/domain/textes-fr.js";
import { EN } from "../src/domain/textes-en.js";
import { traduireProbleme } from "../src/domain/i18n.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
function commande(numero, sautees) {
  const e = nouvellePartie();
  e.numero = numero; e.tutoriel.fini = true;
  e.objets = creerObjets(numero, e.collection, optionsCommande(e));
  for (const s of e.objets) for (const o of OUTILS) if (!sautees.includes(o)) {
    for (let k = 0; k < 40 && !mesurer(s).etapes[o]; k++) balayer(s, o, article(o, 0));
  }
  return e;
}

test("étape sautée : acceptée, moins d'étoiles, moins de pièces, et de moins en moins", () => {
  for (const numero of [3, 5, 12, 20, 33, 60]) {
    const plein = evaluerCommande(commande(numero, []));
    assert.ok(plein.etoiles === 3 && !plein.reduite && plein.pieces > plein.prix, `commande ${numero}`);
    let precedent = plein.pieces;
    for (const sautees of [["secher"], ["rincer", "secher"], ["aspirer", "produit", "rincer", "secher"]]) {
      const ev = evaluerCommande(commande(numero, sautees));
      const nom = `commande ${numero}, sans ${sautees}`;
      assert.ok(ev.accepte && ev.reduite, nom);
      assert.ok(ev.etoiles < 3 && ev.pourboire === 0 && ev.prime === 0, nom);
      assert.ok(ev.pieces < precedent, `${nom} : ${ev.pieces} contre ${precedent}`);
      precedent = ev.pieces;
    }
    // l'astuce d'avant (ni produit ni rinçage ni séchage) ne paie plus
    const astuce = evaluerCommande(commande(numero, ["produit", "rincer", "secher"]));
    assert.ok(astuce.accepte && astuce.etoiles === 1 && astuce.pieces <= astuce.prix * .7, `commande ${numero} : ${astuce.pieces} / ${astuce.prix}`);
  }
});

test("une seule étape sautée sur UN objet d'une grosse commande : 3 étoiles perdues quand même", () => {
  for (const numero of [33, 60, 90]) {
    const e = commande(numero, []);
    e.objets[0] = commande(numero, ["secher"]).objets[0];
    assert.ok(evaluerCommande(e).etoiles < 3, `commande ${numero}`);
  }
});

test("rien fait, ou taches laissées : toujours refusé", () => {
  assert.equal(evaluerCommande(commande(12, OUTILS)).accepte, false);
  assert.equal(evaluerCommande(commande(12, ["frotter"])).accepte, false);
});

test("bilan : l'étape oubliée est nommée, gardée après relecture, traduite", () => {
  const e = commande(12, ["rincer", "secher"]);
  livrer(e, "2027-01-10");
  assert.ok(e.bilan.limitee);
  const r = deserialiser(serialiser(e));
  const oubli = r.bilan.objets[0].problemes.find(p => p.startsWith("Étapes oubliées"));
  assert.equal(traduireProbleme(oubli), "Pas terminé\u00a0: Rincer, Sécher");
});

test("confirmation : très courte, « Reprendre » mis en avant", () => {
  for (const T of [FR, EN]) for (const k of ["livrer.titre", "livrer.moins", "livrer.refus"]) assert.ok(T[k].length <= 55, k);
  const html = lire("index.html");
  assert.match(html, /id="reprendre"[^>]*class="bouton primaire"/);
  assert.match(html, /id="livrer-cout"/);
});

test("logo du studio au lancement, disponible hors ligne et léger", () => {
  assert.match(lire("index.html"), /class="logo-studio" src="icons\/js-games\.webp"[^>]*alt="JS GAMES"/);
  assert.ok(lire("sw.js").includes("'./icons/js-games.webp'"));
  assert.ok(statSync(new URL("../icons/js-games.webp", import.meta.url)).size < 60000);
});

test("relecture : une goutte de produit n'esquive pas la mousse collante ; sauter plus paie toujours moins", async () => {
  const { DEFIS, cleDefi } = await import("../src/domain/boutique.js");
  const { preparerTrait, tampon } = await import("../src/domain/surface.js");
  for (const numero of [12, 20, 60]) {
    const partie = () => {
      const e = nouvellePartie();
      Object.assign(e, { numero, boutique: 5, boutiqueCommande: 5, defisVus: DEFIS.map(cleDefi) });
      const id = creerObjets(numero, e.collection, optionsCommande(e))[0].id;
      e.tenace = { numero, outil: "rincer", palier: 2, objet: id, index: 0 };
      e.objets = creerObjets(numero, e.collection, optionsCommande(e));
      return e;
    };
    const finir = (s, sauf = []) => { for (const o of OUTILS) if (!sauf.includes(o)) for (let k = 0; k < 40 && !mesurer(s).etapes[o]; k++) balayer(s, o, article(o, 0)); };
    const honnete = partie(), goutte = partie();
    honnete.objets.forEach(s => finir(s));
    goutte.objets.slice(1).forEach(s => finir(s));
    const s = goutte.objets[0], c = s.cellules[Math.floor(s.cellules.length / 2)];
    finir(s, ["produit", "rincer", "secher"]);
    for (const [o, n] of [["produit", 12], ["rincer", 40], ["secher", 40]]) for (let k = 0; k < n; k++) tampon(preparerTrait(s, o, article(o, 0)), c.x, c.y);
    assert.ok(evaluerCommande(goutte).pieces < evaluerCommande(honnete).pieces, `commande ${numero}`);
  }
  // un objet seul : oublier le séchage coûte moins cher que sauter trois étapes
  const sans = l => evaluerCommande(commande(3, l)).pieces;
  assert.ok(sans(["secher"]) > sans(["produit", "rincer", "secher"]));
});

test("relecture : trois fois rien d'oublié → pas de bilan contradictoire ; paiement réduit → jamais 3 étoiles", () => {
  for (const part of [.01, .05, .1, .3]) {
    const e = commande(12, []);
    const s = e.objets[0];
    s.cellules.slice(0, Math.round(s.cellules.length * part)).forEach(c => { c.eau = .3; });
    const ev = evaluerCommande(e);
    assert.ok(ev.accepte);
    assert.ok(ev.reduite ? ev.etoiles < 3 && ev.pieces < ev.prix : ev.pieces >= ev.prix, `${part}`);
  }
});
