// 0.29.0 : Pack Prestige (mode test) : commandes exclusives, collection à part, ambiances, aucune vente réelle.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OBJETS, IDS_PERMANENTS, IDS_PRESTIGE } from "../src/domain/objets.js";
import { ORDRE, NB_COMMANDES, catalogueRestaure } from "../src/domain/programme.js";
import { PRESTIGE, ambianceDe, prochainePrestige, nbCommandesPrestige, objetsPrestige, commandesPrestigeFaites } from "../src/domain/prestige.js";
import { nouvellePartie, commencerPrestige, commandeEnCours, commandeSuivante, commandeRevenue, peutReporter } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { peutAfficherPubImposee, PUB } from "../src/domain/pub.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const finir = e => { for (const s of e.objets) e.collection[s.id] = { restaurations: 1, meilleure: 95 }; e.livree = true; };

test("catalogue : objets Prestige par paires, hors de la collection gratuite, aucun doublon de nom", () => {
  assert.ok(IDS_PRESTIGE.length >= 10 && IDS_PRESTIGE.length % 2 === 0);
  assert.ok(IDS_PRESTIGE.every(id => !ORDRE.includes(id) && !IDS_PERMANENTS.includes(id)));
  for (const cle of [o => o.nom, o => o.silhouette]) assert.equal(new Set(Object.values(OBJETS).map(cle)).size, Object.keys(OBJETS).length);
});

test("sans le pack : rien ne démarre, ambiance classique, et le pack n'est pas en vente", () => {
  const e = nouvellePartie();
  e.livree = true; e.reglages.ambiance = "nuit";
  assert.equal(prochainePrestige(e), null);
  assert.equal(commencerPrestige(e), false);
  assert.equal(ambianceDe(e), "classique");
  assert.equal(PRESTIGE.actif, false); assert.equal(PUB.active, false);
});

test("avec le pack : toutes les commandes Prestige s'intercalent sans décaler ni remplir le jeu gratuit", () => {
  const e = nouvellePartie(); e.sansPub = true; e.boutique = 3;
  assert.equal(commencerPrestige(e), false, "pas pendant une commande");
  const normaux = [];
  for (let n = 0; n < 9; n++) { normaux.push(...e.objets.map(s => s.id)); finir(e); commandeSuivante(e, new Date(2027, 2, 10)); }
  assert.deepEqual(normaux, ORDRE.slice(0, normaux.length));
  finir(e); normaux.push(...e.objets.map(s => s.id));
  for (let k = 0; k < nbCommandesPrestige(); k++) {
    assert.equal(prochainePrestige(e), k);
    assert.ok(commencerPrestige(e));
    const c = commandeEnCours(e);
    assert.deepEqual(e.objets.map(s => s.id), objetsPrestige(k));
    assert.ok(c.prestige === k && c.prix > 0 && !c.tenace && !c.rare && !commandeRevenue(e) && !peutReporter(e));
    const relu = deserialiser(serialiser(e)); // fermée et rouverte en pleine commande
    assert.deepEqual([relu.prestige, relu.suite, relu.objets.map(s => s.id), relu.commandeRecreee], [k, e.suite, objetsPrestige(k), false]);
    finir(e);
  }
  assert.equal(commencerPrestige(e), false);
  assert.equal(commandesPrestigeFaites(e), nbCommandesPrestige());
  commandeSuivante(e, new Date(2027, 2, 10));
  assert.equal(e.prestige, null);
  assert.equal(e.numero, 10, "le programme reprend où il en était");
  assert.deepEqual(e.objets.map(s => s.id), ORDRE.slice(normaux.length, normaux.length + e.objets.length));
  assert.ok(!catalogueRestaure(e));
});

test("commande Prestige non acceptée : elle est proposée de nouveau", () => {
  const e = nouvellePartie(); e.sansPub = true; e.livree = true;
  commencerPrestige(e); e.livree = true;
  assert.equal(prochainePrestige(e), 0);
});

test("pack : pubs imposées supprimées, ambiance enregistrée ; valeurs abîmées ignorées", () => {
  assert.equal(peutAfficherPubImposee({ moment: "bilan", commandesLivrees: 30, commandesDepuisPub: 9, nbObjets: 2, tempsDepuisDerniereMs: 1e9, sansPub: true }), false);
  const e = nouvellePartie(); e.sansPub = true; e.reglages.ambiance = "marbre";
  assert.equal(ambianceDe(deserialiser(serialiser(e))), "marbre");
  const d = JSON.parse(serialiser(e)); d.reglages.ambiance = "piège"; d.prestige = 99;
  const r = deserialiser(JSON.stringify(d));
  assert.equal(r.reglages.ambiance, "classique"); assert.equal(r.prestige, null);
});

test("écran : la fenêtre du pack ne s'ouvre jamais seule, et l'achat de test n'existe qu'en bêta", () => {
  const app = lire("src/presentation/ui/app.js"), ui = lire("src/presentation/ui/prestige.js");
  assert.match(app, /enVente: OUTILS_BETA \|\| PRESTIGE\.actif/);
  assert.match(app, /debloquer: \(\) => \{ if \(!OUTILS_BETA\) return;/);
  assert.equal((ui.match(/showModal/g) ?? []).length, 1);
  assert.ok(!/setTimeout|prestige\.ouvrir/.test(ui + app.replace(/import .*/g, "").match(/prestige\.ouvrir/g)), "aucune ouverture automatique");
});

test("version Google Play : ni offre visible, ni bouton de test, tant que la vente n'est pas branchée", () => {
  const html = lire("index.html").replace(/<!--BETA-->[\s\S]*?<!--\/BETA-->/g, "");
  assert.ok(!html.includes("r-sans-pub"));
  for (const id of ["ligne-prestige", "fin-prestige", "prestige-suivante"]) assert.match(html, new RegExp(`id="${id}"[^>]*hidden`), id);
  assert.match(lire("src/presentation/ui/prestige.js"), /const visible = \(\) => enVente \|\| aPrestige\(etat\(\)\)/);
});

test("relecture : une commande Prestige ne fait pas sauter le début du jeu (un peu mieux payée qu'une commande normale)", async () => {
  const { commande } = await import("../src/domain/commandes.js");
  const { NIVEAUX_BOUTIQUE } = await import("../src/domain/boutique.js");
  for (const n of [0, 5, 9, 20, 35, 80]) {
    const p = commande(n, null, { prestige: 0, boutique: 2 }).prix, normal = commande(Math.min(n, NB_COMMANDES - 1), null, { boutique: 2 });
    assert.ok(p > 0 && p <= normal.prix / normal.objets.length * 2 * 1.9, `commande ${n} : ${p}`);
  }
  assert.ok(commande(0, null, { prestige: 0 }).prix < NIVEAUX_BOUTIQUE[2].prix / 2);
});

test("relecture : en Atelier de nuit, le message de crasse incrustée a un fond sombre (texte clair)", () => {
  assert.match(lire("styles.css"), /html\[data-ambiance="nuit"\] \.alerte \{ background: rgba\(31, 41, 51/);
});

test("0.29.1 : trois collections séparées (onglets) ; le bouton d'ambiance est réservé au pack", () => {
  const app = lire("src/presentation/ui/app.js"), ui = lire("src/presentation/ui/prestige.js"), html = lire("index.html");
  assert.match(app, /cle: "jeu"[^\n]*total: ids\.length/);
  assert.match(app, /\.\.\.ongletsEvenements\(etat, carteCollection\), \.\.\.prestige\.onglet\(carteCollection\)/);
  assert.match(html, /id="changer-ambiance"[^>]*hidden/);
  assert.match(ui, /\$\("changer-ambiance"\)\.hidden = !aPrestige\(etat\(\)\)/);
});
