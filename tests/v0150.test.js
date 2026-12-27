// 0.15.0 (retours bêta de Jack du 23/12) : outils par matière, pourcentage honnête, son continu, déblocage par l'atelier.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  INSTRUMENTS, IDS_INSTRUMENTS, instrument, efficacite, kitDepart, nouveauxOutils, articleEffectif, meilleurInstrument,
  instrumentsValides, EFFICACITE
} from "../src/domain/instruments.js";
import { OUTILS, MATERIEL, article } from "../src/domain/outils.js";
import { MATIERES } from "../src/domain/matieres.js";
import { OBJETS, IDS_OBJETS } from "../src/domain/objets.js";
import { creerSurface, mesurer, preparerTrait, tampon, cellulesRestantes, VISIBLE, MARQUES_MAX, celluleConcernee, celluleFaite } from "../src/domain/surface.js";
import {
  nouvellePartie, acheterInstrument, choisirInstrument, etatInstrument, articleEnMain, outilConseille, acheterOuEquiper,
  livrer, commandeSuivante
} from "../src/domain/partie.js";
import { agrandir, NIVEAU_MAX } from "../src/domain/boutique.js";
import { charger, enregistrer, serialiser, deserialiser, CLE, CLE_V1 } from "../src/domain/sauvegarde.js";
import { FR, } from "../src/domain/textes-fr.js";
import { t, definirLangue, instrumentLe, instrumentDe, nomInstrument, traduireProbleme } from "../src/domain/i18n.js";
import { FORMES_FR, INSTRUMENTS_EN } from "../src/domain/textes-outils.js";
import { intensiteSon } from "../src/presentation/audio.js";
import { stockageMemoire } from "./helpers/stockage.js";
import { balayer, nettoyer, nettoyerAvecOutils } from "./helpers/robot.js";

const MATS = Object.keys(MATIERES);

// ---------- 3. Outils par matière ----------
test("outils : 5 catégories inchangées, chacune avec plusieurs outils ; identifiants uniques et traduits", () => {
  assert.deepEqual(Object.keys(INSTRUMENTS), OUTILS);
  for (const o of OUTILS) assert.ok(INSTRUMENTS[o].length >= 3, o);
  assert.equal(new Set(IDS_INSTRUMENTS).size, IDS_INSTRUMENTS.length);
  for (const id of IDS_INSTRUMENTS) {
    assert.ok(FORMES_FR[id] && INSTRUMENTS_EN[id], `textes de ${id}`);
    const i = instrument(id);
    for (const m of [...i.e, ...i.d]) assert.ok(MATS.includes(m), `${id} : matière ${m}`);
    assert.ok(!i.e.some(m => i.d.includes(m)), `${id} : excellent et déconseillé à la fois`);
  }
});

test("on n'aspire pas une théière : plumeau idéal, aspirateur déconseillé ; on n'aspire pas un canard en plastique", () => {
  assert.equal(efficacite("plumeau", "metal"), "excellent");
  assert.equal(efficacite("aspirateur-tapis", "metal"), "deconseille");
  assert.equal(efficacite("aspirateur-tapis", "plastique"), "deconseille");
  assert.equal(efficacite("aspirateur-tapis", "fibre"), "excellent");
  assert.equal(efficacite("petite-brosse", "peluche"), "excellent");
  assert.equal(efficacite("haute-pression", "peluche"), "deconseille");
  assert.equal(efficacite("douchette", "peluche"), "excellent");
  assert.equal(efficacite("paille-de-fer", "metal"), "excellent");
  assert.equal(efficacite("paille-de-fer", "verre"), "deconseille");
  const e = nouvellePartie();
  const theiere = creerSurface("theiere", 3);
  assert.equal(outilConseille(e, "aspirer", theiere), "plumeau");
  definirLangue("fr");
  const msg = t("outil.deconseille", { de: instrumentDe("aspirateur-tapis"), matiere: t("mat.metal"), le: instrumentLe("plumeau") });
  assert.equal(msg, "Pas d’aspirateur sur du métal… Prends le plumeau : plus rapide, et sans marques !");
  definirLangue("en");
  assert.match(t("outil.deconseille", { de: instrumentDe("aspirateur-tapis"), matiere: t("mat.metal"), le: instrumentLe("plumeau") }), /^No carpet vacuum on metal… Grab the feather duster/);
  definirLangue("fr");
});

test("JAMAIS DE BLOCAGE : à chaque niveau d'atelier, le kit de départ a un outil au moins correct par catégorie et par matière", () => {
  const kit = kitDepart();
  for (const o of OUTILS) {
    assert.ok(kit[o].length >= 2, o);
    for (const m of MATS) assert.ok(kit[o].some(id => efficacite(id, m) !== "deconseille"), `${o} × ${m}`);
  }
  // et donc pour chaque objet du catalogue (événements compris), à chaque niveau
  for (let niveau = 1; niveau <= NIVEAU_MAX; niveau++) {
    for (const id of IDS_OBJETS) {
      if ((OBJETS[id].atelierMin ?? 1) > niveau) continue;
      for (const o of creerSurface(id, 1).props.etapes) {
        assert.notEqual(efficacite(meilleurInstrument(kit[o], o, OBJETS[id].matiere), OBJETS[id].matiere), "deconseille", `${id} ${o} niv ${niveau}`);
      }
    }
  }
});

test("aucun objet impossible : avec le seul kit de départ, tous les objets (niveaux 1 et 5) se finissent à 100 %", () => {
  const e = nouvellePartie();
  for (const niveau of [1, 5]) for (const id of IDS_OBJETS) {
    const s = creerSurface(id, 11 + niveau, true, { niveau });
    const r = nettoyerAvecOutils(s, e);
    assert.ok(r.mesure.fini && r.mesure.avancement === 100, `${id} niveau ${niveau}`);
    assert.ok(r.gestes <= 30, `${id} niveau ${niveau} : ${r.gestes} passes (durée raisonnable)`);
  }
});

test("le bon outil = plus rapide ; un outil déconseillé = plus lent", () => {
  const passes = (id, cat, inst) => {
    let n = 0;
    for (const g of [1, 2, 3]) {
      const s = creerSurface(id, g, true, { niveau: 5 });
      for (const o of s.props.etapes) {
        const a = articleEffectif(o, 0, o === cat ? inst : null, s.definition.matiere);
        let k = 0; while (!mesurer(s).etapes[o] && k < 60) { balayer(s, o, a); k++; if (o === cat) n++; }
      }
    }
    return n;
  };
  assert.ok(passes("theiere", "frotter", "paille-de-fer") < passes("theiere", "frotter", "eponge-douce"));
  assert.ok(passes("theiere", "aspirer", "plumeau") < passes("theiere", "aspirer", "aspirateur-tapis"));
  assert.ok(passes("peluche", "frotter", "petite-brosse") < passes("peluche", "frotter", "eponge-douce"));
  assert.ok(EFFICACITE.excellent > 1 && EFFICACITE.deconseille < 1);
});

test("outil déconseillé : de petites marques (≤ 4 points), signalées, sans refus à elles seules", () => {
  const s = creerSurface("theiere", 4);
  const mauvais = articleEffectif("aspirer", 0, "aspirateur-tapis", "metal");
  assert.equal(mauvais.efficacite, "deconseille");
  for (let k = 0; k < 40 && !mesurer(s).etapes.aspirer; k++) balayer(s, "aspirer", mauvais);
  for (const o of ["produit", "frotter", "rincer", "secher"]) for (let k = 0; k < 40 && !mesurer(s).etapes[o]; k++) balayer(s, o, article(o, 0));
  const m = mesurer(s);
  assert.ok(m.fini);
  assert.ok(m.marques >= 1 && m.marques <= MARQUES_MAX, `${m.marques}`);
  assert.ok(m.problemes.includes("Petites marques (outil déconseillé)"));
  assert.ok(m.admissible, "jamais de refus pour des marques seules");
  definirLangue("en");
  assert.equal(traduireProbleme("Petites marques (outil déconseillé)"), "Small marks (tool not advised)");
  definirLangue("fr");
  // le bon outil ne laisse aucune marque
  const propre = creerSurface("theiere", 4);
  nettoyerAvecOutils(propre, nouvellePartie());
  assert.equal(mesurer(propre).marques, 0);
});

test("la qualité (Standard/Pro/Expert) s'applique à l'outil choisi ; sans outil, l'article de la gamme est inchangé", () => {
  assert.equal(articleEffectif("frotter", 1, null, "metal"), MATERIEL.frotter[1]);
  const pro = articleEffectif("frotter", 1, "eponge-douce", "plastique");
  assert.equal(pro.palier, 1);
  assert.ok(Math.abs(pro.force - MATERIEL.frotter[1].force * EFFICACITE.excellent) < 1e-9);
  const e = nouvellePartie();
  e.solde = 500;
  acheterOuEquiper(e, "frotter", 1);
  assert.equal(articleEnMain(e, "frotter").palier, 1);
  assert.equal(articleEffectif("rincer", 0, "chiffon-humide", "bois").decalage, 0, "le chiffon agit sous le doigt");
  assert.equal(articleEffectif("rincer", 0, "haute-pression", "bois").decalage, 55);
});

// ---------- 4. Déblocage par l'agrandissement de l'atelier ----------
test("chaque agrandissement débloque de nouveaux outils, vendus au magasin ; le dernier choisi est mémorisé", () => {
  for (let n = 2; n <= NIVEAU_MAX; n++) assert.ok(nouveauxOutils(n).length >= 1, `niveau ${n}`);
  const e = nouvellePartie();
  e.solde = 5000;
  assert.equal(acheterInstrument(e, "petite-brosse").raison, "verrou");
  assert.equal(acheterInstrument(e, "plumeau").raison, "deja");
  assert.ok(agrandir(e).ok);
  const avant = e.solde;
  const r = acheterInstrument(e, "petite-brosse");
  assert.ok(r.ok);
  assert.equal(e.solde, avant - instrument("petite-brosse").prix);
  assert.equal(e.outilsChoisis.frotter, "petite-brosse", "l'outil acheté passe en main");
  assert.ok(choisirInstrument(e, "eponge-douce").ok);
  assert.equal(e.outilsChoisis.frotter, "eponge-douce");
  assert.equal(choisirInstrument(e, "paille-de-fer").ok, false, "pas un outil non possédé");
  assert.equal(etatInstrument(e, "paille-de-fer").debloque, false);
  const relu = deserialiser(serialiser(e));
  assert.equal(relu.outilsChoisis.frotter, "eponge-douce");
  assert.ok(relu.instruments.frotter.includes("petite-brosse"));
});

// ---------- Sauvegardes : migration 0.1 → 0.15 sans perte ----------
test("migration : une sauvegarde 0.14 (sans outils par matière) garde pièces, gamme achetée et partie ; kit de départ ajouté", () => {
  const e = nouvellePartie();
  e.solde = 321; e.boutique = 3; e.numero = 0;
  e.possedes.frotter = [0, 1]; e.equipes.frotter = 1; e.possedes.aspirer = [0, 1, 2]; e.equipes.aspirer = 2;
  const data = JSON.parse(serialiser(e));
  delete data.instruments; delete data.outilsChoisis; delete data.nouveauxOutilsVus;
  for (const o of data.objets) delete o.abime;
  const relu = deserialiser(JSON.stringify(data));
  assert.ok(relu && !relu.commandeRecreee);
  assert.equal(relu.solde, 321);
  assert.deepEqual(relu.possedes.frotter, [0, 1]);
  assert.equal(relu.equipes.frotter, 1, "index de matériel 1 inchangé");
  assert.equal(relu.equipes.aspirer, 2);
  assert.deepEqual(relu.instruments, kitDepart());
  assert.equal(relu.outilsChoisis.aspirer, "aspirateur-tapis");
  assert.equal(relu.nouveauxOutilsVus, 1, "l'annonce des outils débloqués (niveaux 2 et 3) sera montrée une fois");
  assert.equal(relu.objets[0].abime, 0);
});

test("migration : sauvegarde du prototype CodePen (a-neuf-atelier-v1, « 0.1 ») → 0.15, matériel gardé + kit d'outils", () => {
  const v1 = { numero: 4, solde: 60, actif: 0, livree: false,
    possedes: { aspirer: [0, 1], produit: [0], frotter: [0, 1], rincer: [0], secher: [0] },
    equipes: { aspirer: 1, produit: 0, frotter: 1, rincer: 0, secher: 0 }, objets: [] };
  const st = stockageMemoire({ [CLE_V1]: JSON.stringify(v1) });
  const { etat, origine } = charger(st);
  assert.equal(origine, "v1");
  assert.deepEqual(etat.possedes.aspirer, [0, 1]);
  assert.equal(etat.equipes.frotter, 1);
  assert.deepEqual(etat.instruments, kitDepart());
  enregistrer(st, etat);
  const { etat: relu } = charger(st);
  assert.deepEqual(relu.instruments, kitDepart());
  assert.ok(st.lire(CLE_V1));
});

test("sauvegarde abîmée : outils inconnus ou d'une autre catégorie ignorés, kit toujours présent, choix réparé", () => {
  const e = nouvellePartie();
  const data = JSON.parse(serialiser(e));
  data.instruments = { aspirer: ["plumeau", "inconnu", "eponge-douce"], frotter: "n'importe quoi" };
  data.outilsChoisis = { aspirer: "inconnu", frotter: "paille-de-fer", produit: 42 };
  data.nouveauxOutilsVus = 99;
  const relu = deserialiser(JSON.stringify(data));
  assert.deepEqual(relu.instruments, instrumentsValides(null));
  assert.equal(relu.outilsChoisis.aspirer, "aspirateur-tapis");
  assert.equal(relu.outilsChoisis.frotter, "grosse-brosse");
  assert.equal(relu.nouveauxOutilsVus, 1);
});

test("aller-retour : marques d'outil déconseillé et cellules mouillées conservées (pourcentage de séchage stable)", () => {
  const e = nouvellePartie();
  const s = e.objets[0];
  nettoyer(s); // jusqu'à la fin
  const t1 = preparerTrait(s, "rincer", article("rincer", 0));
  tampon(t1, 200, 150); // re-mouille un peu
  s.abime = .8;
  const m = mesurer(s);
  const relu = deserialiser(serialiser(e)).objets[0];
  assert.equal(relu.abime, .8);
  const r = mesurer(relu);
  assert.equal(r.marques, m.marques);
  assert.ok(r.progression.secher <= 1 && r.progression.secher >= 0);
  assert.equal(r.etapes.secher, m.etapes.secher);
});

// ---------- 2. Pourcentage honnête ----------
test("pourcentage honnête : le Produit n'atteint 100 % que quand TOUT l'objet est couvert de mousse visible", () => {
  const s = creerSurface("peluche", 5);
  const art = article("produit", 0);
  const trait = preparerTrait(s, "produit", art);
  // le joueur couvre tout sauf le bas de l'ourson
  const { x0, y0, x1, y1 } = s.silhouette.boite;
  for (let y = y0; y <= y1 - 40; y += 8) for (let x = x0; x <= x1; x += 4) tampon(trait, x, y);
  const m = mesurer(s);
  assert.ok(!m.etapes.produit, "pas validé : le bas de l'ourson n'a pas de produit");
  assert.ok(m.progression.produit < 1 && Math.floor(m.progression.produit * 100) < 100);
  const restantes = cellulesRestantes(s, "produit");
  assert.ok(restantes.length > 0 && restantes.every(c => c.couverture < VISIBLE.couverture));
  // on finit : 100 % = chaque cellule couverte
  for (let k = 0; k < 20 && !mesurer(s).etapes.produit; k++) balayer(s, "produit", art);
  assert.ok(mesurer(s).etapes.produit);
  assert.ok(s.cellules.every(c => celluleFaite("produit", c, s.cellules)));
  assert.ok(s.cellules.filter(c => !c.voisins).every(c => c.couverture >= VISIBLE.couverture), "intérieur : chaque cellule couverte");
  assert.equal(cellulesRestantes(s, "produit").length, 0);
});

test("pourcentage honnête : aucune étape à 100 % avec une zone visiblement non traitée (5 étapes, 6 objets)", () => {
  for (const id of ["paillasson", "peluche", "theiere", "canard", "coffret", "tapis"]) {
    const s = creerSurface(id, 21, true, { niveau: 3 });
    for (const o of s.props.etapes) {
      for (let k = 0; k < 40 && !mesurer(s).etapes[o]; k++) {
        balayer(s, o, article(o, 0));
        const m = mesurer(s);
        if (Math.floor(m.progression[o] * 100) === 100) {
          assert.equal(cellulesRestantes(s, o).length, 0, `${id} ${o} : 100 % affiché avec des zones restantes`);
        }
      }
    }
    const m = mesurer(s);
    assert.ok(m.fini && m.avancement === 100 && m.pourcentage === 100, id);
  }
});

test("avancement d'un objet : jamais 100 % avant la fin ; propreté plafonnée à 99 % tant qu'une tache se voit", () => {
  const s = creerSurface("coffret", 9);
  for (const o of ["aspirer", "produit"]) for (let k = 0; k < 40 && !mesurer(s).etapes[o]; k++) balayer(s, o, article(o, 0));
  // brosse presque finie : une seule cellule tachée visible
  for (let k = 0; k < 40 && !mesurer(s).etapes.frotter; k++) balayer(s, "frotter", article("frotter", 0));
  const c = s.cellules.find(c => celluleConcernee("frotter", c));
  c.tache = .2;
  const m = mesurer(s);
  assert.ok(!m.etapes.frotter && m.pourcentage <= 99 && m.avancement < 100);
});

// ---------- 1. Son : il ne s'arrête qu'au lever du doigt ----------
test("son : tant que le doigt touche l'écran, le bruit continue (atténué hors de l'objet) ; coupé au lever", () => {
  assert.equal(intensiteSon({ doigtPose: false, surObjet: true, nettoie: true }), 0);
  const dehors = intensiteSon({ doigtPose: true, surObjet: false, nettoie: false });
  const dessus = intensiteSon({ doigtPose: true, surObjet: true, nettoie: false });
  const nettoie = intensiteSon({ doigtPose: true, surObjet: true, nettoie: true });
  const immobile = intensiteSon({ doigtPose: true, surObjet: true, nettoie: false, bouge: false });
  assert.ok(dehors > 0, "hors de l'objet : atténué mais pas coupé");
  assert.ok(dehors < dessus && dessus < nettoie && immobile > 0);
});

// ---------- 4. Économie : pas de blocage, progression motivante ----------
test("économie (simulation) : jamais bloqué, chaque niveau d'atelier atteint, tous les outils achetables", async () => {
  const { simuler } = await import("../tools/simulation-economie.mjs");
  const strict = simuler({ strategie: "strict", commandes: 60 });
  assert.ok(!strict.journal.some(l => l.bloque), "aucun blocage");
  assert.equal(strict.etat.boutique, 5);
  const tout = simuler({ strategie: "tout", commandes: 100 });
  assert.ok(!tout.journal.some(l => l.bloque));
  const achetes = OUTILS.flatMap(o => tout.etat.instruments[o]);
  assert.equal(achetes.length, IDS_INSTRUMENTS.length, "tous les outils achetés en 100 commandes");
  assert.ok(tout.journal.filter(l => l.accepte === false).length === 0, "aucune commande refusée");
});

test("FR et EN : tous les nouveaux textes existent dans les deux langues", () => {
  for (const k of ["outil.deconseille", "nouveaux.titre", "jeu.agrandir", "tiroir.titre", "pb.marques", "magasin.outils"]) assert.ok(FR[k], k);
  definirLangue("en");
  assert.equal(t("nouveaux.titre"), "New tools unlocked!");
  assert.equal(nomInstrument("plumeau"), "Feather duster");
  definirLangue("fr");
  assert.equal(nomInstrument("plumeau"), "Plumeau");
});

test("l'état de la partie reste un arbre simple (aucune référence entre cellules : sérialisable par les outils de test)", () => {
  const e = nouvellePartie();
  for (const s of e.objets) for (const c of s.cellules) {
    for (const v of Object.values(c)) assert.ok(v === null || typeof v !== "object" || (Array.isArray(v) && v.every(x => typeof x === "number")));
  }
  assert.doesNotThrow(() => JSON.stringify(e.objets[0].cellules));
});

test("vidéos (tournage) : jamais l'annonce « Nouveaux outils débloqués ! » à l'image (bug trouvé sur la vidéo de contrôle)", async () => {
  const { readFileSync } = await import("node:fs");
  const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
  assert.match(lire("src/presentation/ui/tournage.js"), /nouveauxOutilsVus = 5/);
  assert.match(lire("src/presentation/ui/app.js"), /function annoncerNouveauxOutils\(\) \{\n\s+if \(document\.body\.classList\.contains\("tournage"\)\) return false;/);
});
