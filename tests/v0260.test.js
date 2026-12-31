// 0.26.0 : choix Français / English au premier lancement, puis à l'accueil ; exigence Google Play (targetSdk 36).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { nouvellePartie, livrer, commandeSuivante, acheterOuEquiper, materielManquant, reporterCommande, optionsCommande, creerObjets } from "../src/domain/partie.js";
import { OBJETS } from "../src/domain/objets.js";
import { creerSurface, mesurer, finirEtape, cellulesRestantes, FINITION, MIETTES } from "../src/domain/surface.js";
import { article } from "../src/domain/outils.js";
import { deciderEvenement } from "../src/domain/evenements.js";
import { missionsDuJour } from "../src/domain/journalier.js";
import { nettoyerAvecOutils } from "./helpers/robot.js";
const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("langue : question posée tant que rien n'est choisi, choix gardé par la sauvegarde", () => {
  const etat = nouvellePartie();
  assert.equal(etat.reglages.langue, "auto", "nouvelle partie : à choisir");
  for (const l of ["fr", "en"]) {
    etat.reglages.langue = l;
    const relu = deserialiser(serialiser(etat));
    assert.equal((relu.etat ?? relu).reglages.langue, l);
  }
  assert.match(lire("src/presentation/ui/app.js"), /if \(etat\.reglages\.langue === "auto"\) \{\s*\$\("choix-langue"\)\.hidden = false;/);
});

test("langue : deux boutons à l'écran de choix ET à l'accueil, conservés dans le build Google Play", () => {
  const play = lire("index.html").replace(/<!--BETA-->[\s\S]*?<!--\/BETA-->/g, "");
  for (const l of ["fr", "en"]) assert.equal(play.split(`data-choix-langue="${l}"`).length - 1, 2);
  assert.doesNotMatch(play, /<option value="auto" data-i18n="reglages\.langue/);
});

test("page hors ligne lisible dans les deux langues", () => {
  assert.match(lire("offline.html"), /Pas de connexion[\s\S]*<p lang="en">[\s\S]*No internet connection/);
});

test("un objet nettoyé ne revient jamais tant qu'il reste un objet à découvrir (même sans jamais agrandir), puis un tour complet", () => {
  const total = Object.values(OBJETS).filter(o => !o.evenement && !o.prestige).length;
  for (const boutique of [1]) {
    const etat = nouvellePartie();
    etat.boutique = boutique;
    for (const o of Object.keys(etat.equipes)) { etat.possedes[o] = [0, 1, 2]; etat.equipes[o] = 2; }
    const vus = [];
    for (let k = 0; new Set(vus).size < total && k < 80; k++) {
      for (const s of etat.objets) { assert.ok(!vus.includes(s.id), `${s.id} déjà nettoyé (commande ${k + 1})`); vus.push(s.id); }
      etat.objets.forEach(s => nettoyerAvecOutils(s, etat));
      assert.ok(livrer(etat, "2027-03-10").accepte);
      commandeSuivante(etat, new Date(2027, 2, 10));
    }
    assert.equal(vus.length, total);
    assert.ok(etat.objets.length >= 1, "catalogue fini : le jeu continue");
    assert.equal(etat.collection[etat.objets[0].id].restaurations, 1);
  }
});

test("commande reportée : ses objets ne sortent pas ailleurs en attendant", () => {
  const etat = nouvellePartie();
  Object.assign(etat, { numero: 12, boutique: 2, boutiqueCommande: 2 });
  etat.objets = creerObjets(12, etat.collection, optionsCommande(etat));
  etat.tenace = { numero: 12, outil: "frotter", palier: 1, objet: etat.objets[0].id, index: 0 };
  const ids = etat.objets.map(s => s.id);
  assert.ok(reporterCommande(etat, new Date(2027, 2, 10)));
  for (let k = 0; k < 5; k++) {
    assert.ok(etat.objets.every(s => !ids.includes(s.id)));
    etat.livree = true;
    commandeSuivante(etat, new Date(2027, 2, 10));
  }
  assert.deepEqual(etat.objets.map(s => s.id), ids, "puis elle revient avec eux");
});

test("événement : jamais deux fois le même objet pendant une édition", () => {
  const etat = nouvellePartie();
  const tous = Object.keys(OBJETS).filter(id => OBJETS[id].evenement);
  etat.boutique = 5;
  etat.evenements = { "saint-valentin-2027": tous.slice(1) };
  for (let n = 10; n < 80; n++) for (const [, id] of deciderEvenement(etat, n, new Date(2027, 1, 8))?.objets ?? []) assert.equal(id, tous[0]);
  etat.evenements["saint-valentin-2027"] = tous;
  for (let n = 10; n < 80; n++) assert.equal(deciderEvenement(etat, n, new Date(2027, 1, 8)), null);
});

test("missions : plus de « 3 objets de telle matière », infaisable sans doublon", () => {
  for (let j = 1; j <= 28; j++) assert.ok(missionsDuJour(`2027-02-${String(j).padStart(2, "0")}`).every(m => m.type !== "matiere"));
});

test("100 % : une petite zone jamais touchée n'est plus terminée toute seule (vidéo de Jack du 30/12)", () => {
  for (const [outil, champ, sale, fait] of [["aspirer", "poussiere", .6, 0], ["frotter", "tache", .6, 0], ["produit", "couverture", 0, 1], ["rincer", "mousse", .8, 0], ["secher", "eau", .5, 0]]) {
    const s = creerSurface("cafetiere", 5, true);
    for (const c of s.cellules) { c.poussiereDepart = c.initiale = 1; c.couverture = 1; c.eauMax = 1; c.poussiere = c.tache = c.mousse = c.eau = 0; c[champ] = fait; }
    s.essuye = s.seche = true;
    const zone = [...s.cellules].sort((a, b) => b.x - a.x).slice(0, 20); // bout de la poignée
    for (const c of zone) c[champ] = sale;
    const p = mesurer(s).progression[outil];
    assert.ok(p >= FINITION && p < 1, `${outil} : ${p}`);
    assert.equal(finirEtape(s, outil, article(outil, 0)).length, 0, outil);
    assert.ok(cellulesRestantes(s, outil).length > MIETTES);
    // mais un reste presque invisible ne bloque pas à 99 %
    const pale = { aspirer: .05, frotter: .08, produit: .34, rincer: .08, secher: .08 }[outil];
    for (const c of zone) c[champ] = pale;
    finirEtape(s, outil, article(outil, 0));
    assert.equal(mesurer(s).progression[outil], 1, `${outil} : reste invisible terminé`);
  }
});

test("messages : rien ne s'affiche sur l'objet", () => {
  const html = lire("index.html");
  assert.ok(html.indexOf('id="toast"') > html.indexOf('class="zone-indice"'));
  assert.doesNotMatch(lire("src/presentation/ui/app.js"), /outil\.choisi"|outil\.auto/);
});
