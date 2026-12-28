// 0.15.1 (relecture de la PR #19) : outil adapté automatiquement au nouvel objet, aide du produit, petites retouches.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nouvellePartie, adapterOutils, choisirInstrument } from "../src/domain/partie.js";
import { creerSurface, marques, MARQUES_MAX as MARQUES_SURFACE } from "../src/domain/surface.js";
import { MARQUES_MAX } from "../src/domain/instruments.js";
import { ETAPES } from "../src/domain/outils.js";
import { t, definirLangue, aideEtape } from "../src/domain/i18n.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("nouvel objet : le jeu prend en main le MEILLEUR outil possédé de chaque catégorie (0.16.0 : idéal > correct > déconseillé)", () => {
  const e = nouvellePartie();
  const canard = creerSurface("canard", 1); // plastique
  const changes = Object.fromEntries(adapterOutils(e, canard).map(c => [c.categorie, c.apres]));
  assert.deepEqual(changes, { aspirer: "plumeau", produit: "savon-doux", frotter: "eponge-douce", secher: "serviette" });
  assert.equal(e.outilsChoisis.rincer, "haute-pression", "déjà idéal : on ne touche à rien");
  // peluche : haute pression déconseillée → douchette ; shampoing et sèche-cheveux idéaux
  const ours = creerSurface("peluche", 1);
  const c2 = Object.fromEntries(adapterOutils(e, ours).map(c => [c.categorie, c.apres]));
  assert.equal(c2.rincer, "douchette");
  assert.equal(c2.produit, "shampoing-textile");
  assert.equal(c2.secher, "seche-cheveux");
  assert.equal(c2.frotter, undefined, "éponge correcte, grosse brosse déconseillée : éponge gardée");
  assert.equal(c2.aspirer, undefined, "plumeau correct, aspirateur à tapis correct : pas de changement à égalité");
  // le joueur peut toujours rechanger ; à efficacité égale, son choix n'est jamais remplacé
  assert.ok(choisirInstrument(e, "seche-cheveux").ok);
  assert.equal(adapterOutils(e, creerSurface("tapis", 1)).some(c => c.categorie === "secher"), false);
});

test("nouveau joueur qui n'a JAMAIS choisi d'outil : objet en métal → plumeau d'office (et rien de mémorisé n'est requis)", () => {
  const e = nouvellePartie();
  assert.equal(adapterOutils(e, creerSurface("theiere", 1)).find(c => c.categorie === "aspirer")?.apres, "plumeau");
  assert.equal(e.outilsChoisis.aspirer, "plumeau");
  // état sans aucun choix mémorisé (champ absent ou vide) : on part du kit de départ
  for (const vide of [undefined, {}]) {
    const f = nouvellePartie();
    f.outilsChoisis = vide;
    adapterOutils(f, creerSurface("theiere", 1));
    assert.equal(f.outilsChoisis.aspirer, "plumeau");
    assert.equal(f.outilsChoisis.frotter, "grosse-brosse", "catégorie correcte : outil par défaut du kit, gardé");
    assert.equal(Object.keys(f.outilsChoisis).length, 5);
  }
});

test("textes : aide du Produit (tout l'objet) et message discret FR/EN", () => {
  assert.equal(ETAPES.produit.aide, "Couvre tout l’objet de mousse : elle rend la brosse bien plus efficace.");
  definirLangue("en");
  assert.equal(aideEtape("produit"), "Cover the whole item in foam: it makes the brush much more effective.");
  assert.equal(t("outil.auto.un", { outil: "Feather duster", matiere: t("matle.metal") }), "Feather duster picked for metal");
  definirLangue("fr");
  assert.equal(t("outil.auto.un", { outil: "Plumeau", matiere: t("matle.metal") }), "Plumeau choisi pour le métal");
});

test("MARQUES_MAX : une seule valeur, et les marques ne la dépassent jamais", () => {
  assert.equal(MARQUES_SURFACE, MARQUES_MAX);
  const s = creerSurface("theiere", 1);
  s.abime = 1e6;
  assert.equal(marques(s), MARQUES_MAX);
});

// Écran (DOM, non testable sous Node) : garde-fous vérifiés dans le code ; le parcours Playwright les exerce.
test("retouches d'écran : pas de « Rien à faire » avec des zones surlignées, pulsation à ~15 i/s", () => {
  assert.match(lire("src/presentation/ui/app.js"), /trait\.travail <= \.01 && !etat\.livree && !scene\.restantes\?\.length/);
  const scene = lire("src/presentation/ui/scene.js");
  assert.match(scene, /IMAGE_PULSATION_MS = 66/);
  assert.match(scene, /else if \(pulsation\) this\.demanderDans\(IMAGE_PULSATION_MS\)/);
});
