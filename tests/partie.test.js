import { test } from "node:test";
import assert from "node:assert/strict";
import { nouvellePartie, evaluerCommande, livrer, commandeSuivante, acheterOuEquiper, etatArticle } from "../src/domain/partie.js";
import { commande, GUIDEES, disponibles } from "../src/domain/commandes.js";
import { OBJETS, IDS_OBJETS, IDS_PERMANENTS } from "../src/domain/objets.js";
import { MATERIEL, OUTILS } from "../src/domain/outils.js";
import { nettoyer } from "./helpers/robot.js";
import { agrandir, prochainNiveau } from "../src/domain/boutique.js";

const toutNettoyer = etat => etat.objets.forEach(s => nettoyer(s, etat.equipes));

test("les premières commandes sont guidées et courtes (1 objet puis 2)", () => {
  assert.equal(commande(0).objets.length, 1);
  assert.ok(commande(0).tutoriel);
  assert.ok(GUIDEES.slice(0, 4).every(c => c.objets.length === 1));
  assert.ok(GUIDEES.some(c => c.objets.length === 2));
});

test("les commandes générées sont reproductibles, sans doublon et n'utilisent que des objets débloqués", () => {
  for (let n = GUIDEES.length; n < 200; n++) {
    const c = commande(n);
    assert.deepEqual(c, commande(n));
    assert.equal(new Set(c.objets).size, c.objets.length);
    assert.ok(c.objets.every(id => OBJETS[id].debloque <= n));
    assert.ok(c.prix > 0);
  }
  // 0.8.0 : les objets à `atelierMin` > 1 n'arrivent qu'avec une boutique assez grande
  // 0.13.0 : les objets d'événement (Saint-Valentin) ne sont jamais tirés hors de leur événement
  assert.equal(disponibles(500, 5).length, IDS_PERMANENTS.length);
  assert.ok(IDS_PERMANENTS.length < IDS_OBJETS.length);
  assert.ok(disponibles(500, 1).every(id => (OBJETS[id].atelierMin ?? 1) === 1));
});

test("chaque objet du catalogue apparaît dans les 50 premières commandes (56 pour la grande enseigne, 50 objets)", () => {
  const cabane = new Set();
  for (let n = 0; n < 50; n++) commande(n).objets.forEach(id => cabane.add(id));
  assert.deepEqual([...cabane].sort(), IDS_PERMANENTS.filter(id => (OBJETS[id].atelierMin ?? 1) === 1).sort());
  const enseigne = new Set();
  for (let n = 0; n < 56; n++) commande(n, null, { boutique: 5 }).objets.forEach(id => enseigne.add(id));
  assert.deepEqual([...enseigne].sort(), [...IDS_PERMANENTS].sort());
});

test("commande nettoyée à fond : acceptée, payée, collection mise à jour, puis commande suivante", () => {
  const etat = nouvellePartie();
  toutNettoyer(etat);
  const ev = livrer(etat);
  assert.ok(ev.accepte);
  assert.ok(ev.etoiles >= 1);
  assert.equal(etat.solde, ev.pieces);
  assert.ok(ev.pieces >= commande(0).prix);
  assert.equal(etat.collection.paillasson.restaurations, 1);
  assert.equal(livrer(etat), null, "pas de double livraison");
  assert.ok(commandeSuivante(etat));
  assert.equal(etat.numero, 1);
  assert.equal(etat.livree, false);
});

test("commande bâclée : refusée, 0 pièce", () => {
  const etat = nouvellePartie();
  const ev = livrer(etat);
  assert.equal(ev.accepte, false);
  assert.equal(etat.solde, 0);
});

test("magasin : 3 paliers par outil, prix croissants, pas de double achat, rééquipement libre", () => {
  for (const o of OUTILS) {
    assert.equal(MATERIEL[o].length, 3);
    assert.ok(MATERIEL[o][0].prix === 0 && MATERIEL[o][1].prix < MATERIEL[o][2].prix);
    assert.ok(MATERIEL[o][0].rayon < MATERIEL[o][1].rayon && MATERIEL[o][1].rayon < MATERIEL[o][2].rayon);
  }
  const etat = nouvellePartie();
  assert.equal(acheterOuEquiper(etat, "frotter", 1).raison, "verrou", "0.16.0 : gamme Pro débloquée avec la maisonnette");
  etat.boutique = 2;
  assert.equal(acheterOuEquiper(etat, "frotter", 1).raison, "solde");
  etat.solde = 200;
  assert.ok(acheterOuEquiper(etat, "frotter", 1).achat);
  assert.equal(etat.solde, 200 - MATERIEL.frotter[1].prix);
  assert.equal(acheterOuEquiper(etat, "frotter", 1).raison, "deja-equipe");
  const r = acheterOuEquiper(etat, "frotter", 0);
  assert.ok(r.ok && !r.achat);
  const r2 = acheterOuEquiper(etat, "frotter", 1);
  assert.ok(r2.ok && !r2.achat, "rééquiper ne recoûte rien");
  assert.equal(etat.solde, 200 - MATERIEL.frotter[1].prix);
  assert.deepEqual(etat.possedes.frotter, [0, 1]);
  assert.ok(etatArticle(etat, "frotter", 1).equipe);
});

test("économie : le premier achat Pro arrive vite, tout l'Expert demande une vraie progression", () => {
  const etat = nouvellePartie();
  let premierAchat = null, toutExpert = null;
  for (let n = 0; n < 150 && toutExpert === null; n++) {
    toutNettoyer(etat);
    livrer(etat);
    // 0.16.0 : les gammes s'ouvrent avec le niveau d'atelier : le joueur améliore son atelier dès qu'il le peut
    if (prochainNiveau(etat) && etat.solde >= prochainNiveau(etat).prix) agrandir(etat);
    for (const o of OUTILS) for (const i of [1, 2]) {
      if (!etat.possedes[o].includes(i) && etat.solde >= MATERIEL[o][i].prix && acheterOuEquiper(etat, o, i).ok) premierAchat ??= n + 1;
    }
    if (OUTILS.every(o => etat.possedes[o].includes(2))) toutExpert = n + 1;
    commandeSuivante(etat);
  }
  // 0.16.0 : le premier achat Pro suit la maisonnette (≈ 9 commandes) ; l'Expert s'étale sur les niveaux 3 à 5
  assert.ok(premierAchat >= 6 && premierAchat <= 14, `premier achat Pro après ${premierAchat} commandes (visé : 9-12)`);
  assert.ok(toutExpert >= 25 && toutExpert <= 90, `tout l'expert après ${toutExpert} commandes`);
  console.log(`# premier achat Pro : commande ${premierAchat} ; tout l'Expert : commande ${toutExpert}`);
});

test("économie : après l'Expert, améliorations d'atelier et décorations de la rue donnent un but aux pièces", async () => {
  // 0.16.0 : l'Expert arrive avec les niveaux d'atelier (donc avec de meilleurs gains) : le but suivant combine les
  // améliorations de l'établi et les décorations de la rue (puits de pièces de fin de partie, 0.9.0).
  const { AMELIORATIONS } = await import("../src/domain/atelier.js");
  const { DECORATIONS, acheterDecoration } = await import("../src/domain/decorations.js");
  const { acheterAmelioration } = await import("../src/domain/partie.js");
  const etat = nouvellePartie();
  let toutExpert = null, toutAtelier = null;
  for (let n = 0; n < 260 && toutAtelier === null; n++) {
    toutNettoyer(etat);
    livrer(etat);
    if (prochainNiveau(etat) && etat.solde >= prochainNiveau(etat).prix) agrandir(etat);
    for (const o of OUTILS) for (const i of [1, 2]) {
      if (!etat.possedes[o].includes(i) && etat.solde >= MATERIEL[o][i].prix) acheterOuEquiper(etat, o, i);
    }
    if (toutExpert === null && OUTILS.every(o => etat.possedes[o].includes(2))) toutExpert = n + 1;
    if (toutExpert !== null) {
      for (const a of AMELIORATIONS) if (!etat.atelier.includes(a.id) && etat.solde >= a.prix) acheterAmelioration(etat, a.id);
      for (const d of DECORATIONS) acheterDecoration(etat, d.id);
    }
    if (etat.atelier.length === AMELIORATIONS.length && (etat.decorations ?? []).length === DECORATIONS.length) toutAtelier = n + 1;
    commandeSuivante(etat);
  }
  assert.ok(toutAtelier - toutExpert >= 15, `atelier et rue complets ${toutAtelier - toutExpert} commandes après l'Expert`);
  console.log(`# Expert complet : commande ${toutExpert} ; atelier et rue complets : commande ${toutAtelier}`);
});

test("découverte : un joueur déjà loin rencontre chaque nouvel objet jamais restauré, un par commande", async () => {
  const { creerObjets } = await import("../src/domain/partie.js");
  const anciens = ["paillasson", "coussin", "tapis", "doudou", "peluche", "canard", "theiere", "botte", "coffret", "carafe"];
  const etat = nouvellePartie();
  etat.numero = 60;
  etat.tutoriel.fini = true;
  // joueur déjà loin = matériel Expert (sinon une commande à crasse incrustée refusée repropose la même découverte)
  for (const o of Object.keys(etat.equipes)) { etat.possedes[o] = [0, 1, 2]; etat.equipes[o] = 2; }
  for (const id of anciens) etat.collection[id] = { restaurations: 2, meilleure: 95 };
  etat.objets = creerObjets(60, etat.collection);
  const decouverts = [];
  for (let k = 0; k < 16; k++) {
    const c = commande(etat.numero, etat.collection);
    assert.deepEqual(c, commande(etat.numero, etat.collection), "reproductible");
    assert.deepEqual(etat.objets.map(s => s.id), c.objets);
    if (c.decouverte) decouverts.push(c.decouverte);
    toutNettoyer(etat);
    livrer(etat);
    commandeSuivante(etat, new Date(2027, 2, 10)); // 0.13.0 : date fixe hors événement (le test ne dépend pas du jour)
  }
  for (const id of ["basket", "valise", "sac", "arrosoir", "vase"]) assert.ok(etat.collection[id], `${id} jamais proposé`);
  assert.equal(new Set(decouverts).size, decouverts.length, "chaque découverte une seule fois");
});

test("découverte : sans collection, les commandes générées restent celles d'avant", () => {
  for (let n = GUIDEES.length; n < 60; n++) assert.deepEqual(commande(n, null), commande(n));
});

test("sauvegarde d'avant la découverte (commande 38, tapis + doudou) : en-tête et prix suivent les objets enregistrés", async () => {
  const { creerSurface } = await import("../src/domain/surface.js");
  const { commandeEnCours } = await import("../src/domain/partie.js");
  const { prixDe, graineObjet } = await import("../src/domain/commandes.js");
  const etat = nouvellePartie();
  etat.numero = 38; etat.tutoriel.fini = true;
  for (const id of ["paillasson", "coussin", "tapis", "doudou", "peluche", "canard", "theiere", "botte", "coffret", "carafe"]) {
    etat.collection[id] = { restaurations: 1, meilleure: 90 };
  }
  let n = 38;
  while (!commande(n, etat.collection).decouverte) n++;
  etat.numero = n;
  etat.objets = ["tapis", "doudou"].map((id, i) => creerSurface(id, graineObjet(n, i), true));
  const c = commandeEnCours(etat);
  assert.deepEqual(c.objets, ["tapis", "doudou"]);
  assert.equal(c.decouverte, undefined, "pas de « nouvel objet ! » à tort");
  assert.equal(c.prix, prixDe(["tapis", "doudou"], n));
  etat.objets.forEach(s => nettoyer(s));
  assert.ok(livrer(etat).pieces >= c.prix);
});
