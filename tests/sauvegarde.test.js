import { test } from "node:test";
import assert from "node:assert/strict";
import { charger, enregistrer, serialiser, deserialiser, copiesSecours, copieSecours, CLE, CLE_V1, CLE_SON_V1 } from "../src/domain/sauvegarde.js";
import { OBJETS } from "../src/domain/objets.js";
import { commande } from "../src/domain/commandes.js";
import { creerObjets } from "../src/domain/partie.js";
import { nouvellePartie, livrer, commandeSuivante, acheterOuEquiper } from "../src/domain/partie.js";
import { mesurer, preparerTrait, tampon } from "../src/domain/surface.js";
import { article } from "../src/domain/outils.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { nettoyer } from "./helpers/robot.js";

test("partie neuve quand rien n'est enregistré", () => {
  const { etat, origine } = charger(stockageMemoire());
  assert.equal(origine, "neuve");
  assert.equal(etat.numero, 0);
  assert.equal(etat.tutoriel.fini, false);
});

test("aller-retour : un nettoyage en cours est restauré à l'identique (à l'octet près)", () => {
  const st = stockageMemoire();
  const etat = nouvellePartie();
  const s = etat.objets[0];
  const trait = preparerTrait(s, "aspirer", article("aspirer", 0));
  tampon(trait, 119, 113); tampon(trait, 228, 102);
  tampon(preparerTrait(s, "produit", article("produit", 0)), 130, 154);
  etat.solde = 57;
  enregistrer(st, etat);
  const { etat: relu, origine } = charger(st);
  assert.equal(origine, "v2");
  assert.equal(relu.solde, 57);
  const a = mesurer(s), b = mesurer(relu.objets[0]);
  assert.ok(Math.abs(a.niveaux.poussiere - b.niveaux.poussiere) < .01);
  assert.ok(Math.abs(a.niveaux.couverture - b.niveaux.couverture) < .01);
  assert.equal(relu.objets[0].ordre, s.ordre);
});

test("aller-retour après livraison, achats et collection", () => {
  const st = stockageMemoire();
  const etat = nouvellePartie();
  nettoyer(etat.objets[0]);
  livrer(etat);
  etat.solde += 150;
  etat.boutique = 2; // 0.16.0 : gamme Pro débloquée avec la maisonnette
  assert.ok(acheterOuEquiper(etat, "aspirer", 1).ok);
  enregistrer(st, etat);
  const { etat: relu } = charger(st);
  assert.equal(relu.livree, true);
  assert.ok(relu.bilan.accepte);
  assert.deepEqual(relu.possedes.aspirer, [0, 1]);
  assert.equal(relu.equipes.aspirer, 1);
  assert.equal(relu.collection.paillasson.restaurations, 1);
  commandeSuivante(relu);
  assert.equal(relu.numero, 1);
});

test("sauvegarde illisible : copiée en secours, jamais perdue, partie neuve", () => {
  const st = stockageMemoire({ [CLE]: "{pas du json" });
  const { etat, origine } = charger(st);
  assert.equal(origine, "secours");
  assert.equal(copiesSecours(st)[0].texte, "{pas du json");
  assert.equal(etat.numero, 0);
});

test("sauvegarde trafiquée (solde négatif, matériel inconnu) refusée", () => {
  const etat = nouvellePartie();
  const data = JSON.parse(serialiser(etat));
  assert.ok(deserialiser(JSON.stringify(data)));
  assert.equal(deserialiser(JSON.stringify({ ...data, solde: -5 })), null);
  assert.equal(deserialiser(JSON.stringify({ ...data, possedes: { ...data.possedes, aspirer: [0, 9] } })), null);
  // Commande en cours illisible : la partie est gardée, la commande est recréée (0.1.2).
  const sansObjets = deserialiser(JSON.stringify({ ...data, objets: [] }));
  assert.ok(sansObjets && sansObjets.commandeRecreee && sansObjets.objets.length > 0);
});

test("migration de la sauvegarde CodePen de Jack (a-neuf-atelier-v1) sans perte de pièces ni de matériel", () => {
  const v1 = {
    numero: 7, solde: 83, actif: 0, livree: false,
    possedes: { aspirer: [0, 1], produit: [0], frotter: [0, 1], rincer: [0], secher: [0] },
    equipes: { aspirer: 1, produit: 0, frotter: 0, rincer: 0, secher: 0 },
    objets: [{ id: "tapis", ordre: true, essuye: false, seche: false, cellules: [] }]
  };
  const st = stockageMemoire({ [CLE_V1]: JSON.stringify(v1), [CLE_SON_V1]: "0" });
  const { etat, origine } = charger(st);
  assert.equal(origine, "v1");
  assert.equal(etat.solde, 83);
  assert.equal(etat.numero, 7);
  assert.deepEqual(etat.possedes.frotter, [0, 1]);
  assert.equal(etat.equipes.aspirer, 1);
  assert.equal(etat.tutoriel.fini, true);
  assert.equal(etat.reglages.son, false);
  enregistrer(st, etat);
  assert.ok(st.lire(CLE_V1), "l'ancienne clé n'est jamais effacée");
  assert.equal(charger(st).origine, "v2", "la nouvelle sauvegarde prend le relais");
});

test("migration v1 d'une commande déjà livrée : on reprend à la suivante", () => {
  const v1 = { numero: 2, solde: 40, actif: 0, livree: true,
    possedes: { aspirer: [0], produit: [0], frotter: [0], rincer: [0], secher: [0] },
    equipes: { aspirer: 0, produit: 0, frotter: 0, rincer: 0, secher: 0 }, objets: [] };
  const { etat } = charger(stockageMemoire({ [CLE_V1]: JSON.stringify(v1) }));
  assert.equal(etat.numero, 3);
  assert.equal(etat.livree, false);
  assert.equal(etat.solde, 40);
});

test("migration v1 avec un matériel illisible : pièces gardées, matériel de départ", () => {
  const v1 = { numero: 1, solde: 12, actif: 0, livree: false, possedes: null, equipes: null, objets: [] };
  const { etat } = charger(stockageMemoire({ [CLE_V1]: JSON.stringify(v1) }));
  assert.equal(etat.solde, 12);
  assert.deepEqual(etat.possedes.aspirer, [0]);
});

test("taille de sauvegarde raisonnable (< 60 ko pour 3 objets)", () => {
  const etat = nouvellePartie();
  assert.ok(serialiser(etat).length < 60000);
});

test("trois copies de secours tournantes et horodatées", () => {
  const st = stockageMemoire();
  for (const [i, t] of ["a", "b", "c", "d"].entries()) copieSecours(st, t, 1000 + i);
  assert.deepEqual(copiesSecours(st).map(c => c.texte), ["d", "c", "b"]);
  assert.equal(copiesSecours(st)[0].date, 1003);
});

function partieCommande20() {
  const etat = nouvellePartie();
  etat.numero = 20; etat.solde = 500; etat.objets = creerObjets(20);
  etat.possedes.frotter = [0, 1, 2]; etat.equipes.frotter = 2;
  etat.collection.canard = { restaurations: 3, meilleure: 97 };
  etat.tutoriel.fini = true;
  return etat;
}

test("mise à jour du catalogue (nouvel objet debloque:14) : pièces, numéro et matériel conservés", () => {
  const st = stockageMemoire();
  const avant = partieCommande20();
  enregistrer(st, avant);
  const idsAvant = commande(20).objets.join();
  OBJETS.nouveau = { nom: "Nouveau", matiere: "bois", teinte: "#963", valeur: 15, debloque: 14,
    silhouette: "M90 70 H310 V230 H90 Z", poussiere: [[150, 120, 30, .8]], taches: [[250, 180, 30, .9]] };
  try {
    const { etat, origine } = charger(st);
    assert.ok(origine === "v2" || origine === "v2-commande-recreee", origine);
    assert.equal(etat.numero, 20);
    assert.equal(etat.solde, 500);
    assert.equal(etat.equipes.frotter, 2);
    assert.equal(etat.collection.canard.restaurations, 3);
    assert.equal(etat.tutoriel.fini, true);
    assert.ok(etat.objets.length > 0);
    assert.equal(etat.objets.map(s => s.id).join(), idsAvant, "la commande en cours garde ses objets d'origine");
  } finally {
    delete OBJETS.nouveau;
  }
});

test("silhouette retouchée par une mise à jour : commande recréée, partie intacte, copie de secours", () => {
  const st = stockageMemoire();
  const avant = partieCommande20();
  const id = avant.objets[0].id;
  enregistrer(st, avant);
  const ancienne = OBJETS[id].silhouette;
  OBJETS[id].silhouette = "M60 60 H340 V240 H60 Z";
  try {
    const { etat, origine } = charger(st);
    assert.equal(origine, "v2-commande-recreee");
    assert.equal(etat.numero, 20);
    assert.equal(etat.solde, 500);
    assert.equal(etat.actif, 0);
    assert.ok(copiesSecours(st).length === 1, "copie exacte de l'ancienne sauvegarde gardée");
  } finally {
    OBJETS[id].silhouette = ancienne;
  }
});

test("0.6.0 : une commande en cours d'avant l'aspiration des tissus se recharge proprement (aspiration déjà faite)", () => {
  const etat = nouvellePartie();
  etat.numero = 1; etat.tutoriel.fini = true;
  etat.objets = creerObjets(1); // coussin
  etat.objets[0].cellules.forEach(c => { c.poussiere = 0; }); // ancienne partie : aucune poussière enregistrée
  const st = stockageMemoire();
  enregistrer(st, etat);
  const { etat: relu, origine } = charger(st);
  assert.equal(origine, "v2");
  assert.ok(mesurer(relu.objets[0]).etapes.aspirer, "l'étape Aspirer ne bloque pas une partie reprise");
});
