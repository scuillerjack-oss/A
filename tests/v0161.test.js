// 0.16.1 (relecture de la PR #21) : choix d'outil manuel respecté, icône Collection, code mort retiré.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nouvellePartie, adapterOutils, choisirInstrument, acheterInstrument, instrumentChoisi } from "../src/domain/partie.js";
import { creerSurface } from "../src/domain/surface.js";
import { INSTRUMENTS } from "../src/domain/instruments.js";
import { OUTILS } from "../src/domain/outils.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const toutPosseder = e => { e.instruments = Object.fromEntries(OUTILS.map(o => [o, INSTRUMENTS[o].map(i => i.id)])); };

test("choix automatique : tant que le joueur n'a rien choisi, le meilleur outil est pris d'office", () => {
  const e = nouvellePartie();
  adapterOutils(e, creerSurface("canard", 1)); // plastique
  assert.equal(instrumentChoisi(e, "produit"), "savon-doux");
  adapterOutils(e, creerSurface("peluche", 1));
  assert.equal(instrumentChoisi(e, "produit"), "shampoing-textile", "automatique : il suit la matière");
});

test("choix MANUEL « correct » ou « idéal » : gardé sur le nouvel objet ; « déconseillé » : remplacé, puis automatique", () => {
  const e = nouvellePartie();
  toutPosseder(e);
  // le joueur prend le savon doux (correct sur une peluche) : gardé, même si le shampoing est idéal
  assert.ok(choisirInstrument(e, "savon-doux").ok);
  assert.equal(adapterOutils(e, creerSurface("peluche", 1)).some(c => c.categorie === "produit"), false);
  assert.equal(instrumentChoisi(e, "produit"), "savon-doux");
  // le joueur prend le dégraissant (idéal sur le métal) ; sur une peluche il est déconseillé → remplacé
  assert.ok(choisirInstrument(e, "degraissant").ok);
  adapterOutils(e, creerSurface("theiere", 1));
  assert.equal(instrumentChoisi(e, "produit"), "degraissant", "idéal : gardé");
  const c = adapterOutils(e, creerSurface("peluche", 1)).find(c => c.categorie === "produit");
  assert.deepEqual([c.avant, c.apres], ["degraissant", "shampoing-textile"]);
  assert.equal(e.choixManuels.produit, undefined, "après remplacement, la catégorie redevient automatique");
  adapterOutils(e, creerSurface("canard", 1));
  assert.equal(instrumentChoisi(e, "produit"), "mousse-active", "automatique à nouveau : le meilleur d'office");
});

test("acheter un outil = choix du joueur ; choix manuels gardés dans la sauvegarde (anciennes sauvegardes : automatique)", () => {
  const e = nouvellePartie();
  e.boutique = 2; e.solde = 500;
  e.objets[e.actif].definition = { ...e.objets[e.actif].definition, matiere: "bois" }; // idéal pour ce chiffon (0.24.0)
  assert.ok(acheterInstrument(e, "chiffon-humide").ok);
  assert.equal(e.choixManuels.rincer, true);
  const relu = deserialiser(serialiser(e));
  assert.deepEqual(relu.choixManuels, { rincer: true });
  const data = JSON.parse(serialiser(e));
  delete data.choixManuels;
  assert.deepEqual(deserialiser(JSON.stringify(data)).choixManuels, {});
  assert.deepEqual(deserialiser(JSON.stringify({ ...data, choixManuels: { rincer: "oui", inconnu: true, secher: true } })).choixManuels, { secher: true });
});

test("l'interface marque le choix du tiroir et du magasin comme manuel", () => {
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /choisirInstrument\(etat, i\.id\);\n\s+vibrer/, "tiroir");
  assert.match(app, /if \(e\.possede\) \{ choisirInstrument\(etat, i\.id\);/, "magasin");
});

test("icône Collection : un album (pas une maison) ; code mort retiré", () => {
  const html = lire("index.html");
  const icone = html.slice(html.indexOf('<button id="ouvrir-collection"'), html.indexOf("</button>", html.indexOf('<button id="ouvrir-collection"')));
  assert.doesNotMatch(icone, /L12 4|12 4l6\.8 5\.2|M3\.4 11\.6/, "pas de toit");
  assert.match(icone, /M12 6\.4v13\.3/, "reliure de l'album");
  assert.doesNotMatch(lire("styles.css"), /#ouvrir-rue/);
  assert.doesNotMatch(html, /id="rue-suivant"/);
  assert.doesNotMatch(lire("src/presentation/ui/tournage.js"), /#rue-suivant/);
});
