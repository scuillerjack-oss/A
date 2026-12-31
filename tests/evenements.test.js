// 0.13.0 — Événements à thème : Saint-Valentin (période, 1 objet sur 3, objets finissables, récompense de collection,
// aucune régression hors événement, sauvegardes intactes).
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { OBJETS, IDS_OBJETS, IDS_PERMANENTS } from "../src/domain/objets.js";
import { OBJETS_VALENTIN, IDS_VALENTIN, FOYERS_SUP_VALENTIN } from "../src/domain/objets-valentin.js";
import {
  stockageDeTest, PREFIXE_TEST,
  EVENEMENTS, enPeriode, evenementActif, forcerEvenement, editionDe, joursRestants, deciderEvenement, noterRestaurations,
  objetsEvenementRestants, decisionValide, progressionValide, recompensesValides, estObjetEvenement
} from "../src/domain/evenements.js";
import { commande, GUIDEES } from "../src/domain/commandes.js";
import { ORDRE, programmeFini } from "../src/domain/programme.js";
import { nouvellePartie, livrer, commandeSuivante, reporterCommande, peutReporter, creerObjets, optionsCommande, commandeEnCours } from "../src/domain/partie.js";
import { serialiser, deserialiser, charger, enregistrer } from "../src/domain/sauvegarde.js";
import { forme } from "../src/domain/geometrie.js";
import { creerSurface, W, H } from "../src/domain/surface.js";
import { typeCrasse } from "../src/domain/salissures-niveaux.js";
import { DONNEES_EN } from "../src/domain/textes-en.js";
import { FR } from "../src/domain/textes-fr.js";
import { aUnDessinDedie } from "../src/presentation/rendu/objets.js";
import { nettoyerA100 } from "./helpers/robot-a100.js";
import { nettoyer } from "./helpers/robot.js";
import { stockageMemoire } from "./helpers/stockage.js";

const SV = "saint-valentin";
const FEV = (j, annee = 2027) => new Date(annee, 1, j, 10, 0, 0); // dates LOCALES
const HORS = new Date(2027, 2, 10, 10, 0, 0);
afterEach(() => forcerEvenement(null));

test("période : une semaine avant, du 7 au 16 février inclus, en dates locales, chaque année", () => {
  const ev = EVENEMENTS[SV];
  assert.ok(enPeriode(ev, FEV(7)) && enPeriode(ev, FEV(14)) && enPeriode(ev, FEV(16)));
  assert.ok(enPeriode(ev, new Date(2027, 1, 7, 0, 0, 1)), "dès minuit le 7");
  assert.ok(enPeriode(ev, new Date(2027, 1, 16, 23, 59, 59)), "jusqu'au 16 au soir");
  assert.ok(!enPeriode(ev, new Date(2027, 1, 6, 23, 59)) && !enPeriode(ev, new Date(2027, 1, 17, 0, 0, 1)));
  assert.ok(enPeriode(ev, FEV(10, 2031)), "revient l'année suivante");
  assert.equal(evenementActif(FEV(14))?.id, SV);
  assert.equal(evenementActif(new Date(2026, 11, 23)), null);
  assert.equal(evenementActif(HORS), null);
  assert.equal(editionDe(ev, FEV(9)), "saint-valentin-2027");
  assert.equal(joursRestants(ev, FEV(14)), 3);
  assert.equal(joursRestants(ev, FEV(16)), 1);
  assert.equal(joursRestants(ev, HORS), null);
  // période qui enjambe le 1er janvier (futur événement de Noël) : gérée
  assert.ok(enPeriode({ debut: [12, 20], fin: [1, 5] }, new Date(2027, 0, 2)));
  assert.ok(!enPeriode({ debut: [12, 20], fin: [1, 5] }, new Date(2027, 5, 2)));
});

test("forçage (bêta / tournage) : active l'événement hors période ; identifiant inconnu ignoré", () => {
  assert.equal(forcerEvenement(SV), SV);
  assert.equal(evenementActif(HORS)?.id, SV);
  assert.equal(forcerEvenement("inconnu"), null);
  assert.equal(evenementActif(HORS), null);
});

test("10 objets Saint-Valentin : fiches complètes, dessin dédié, cabane comprise, hors tirage normal", () => {
  assert.equal(IDS_VALENTIN.length, 10);
  assert.deepEqual(EVENEMENTS[SV].objets, IDS_VALENTIN);
  for (const id of IDS_VALENTIN) {
    const f = OBJETS[id];
    assert.ok(f && f === OBJETS_VALENTIN[id], id);
    assert.equal(f.evenement, SV);
    assert.equal(f.atelierMin, 1, `${id} : tous les niveaux d'atelier en profitent`);
    assert.ok(f.valeur >= 14 && f.valeur <= 26, id);
    assert.ok(aUnDessinDedie(id), `${id} sans dessin dédié`);
    assert.ok(estObjetEvenement(id));
    assert.ok(IDS_OBJETS.includes(id) && !IDS_PERMANENTS.includes(id));
    assert.ok(DONNEES_EN.objets[id]?.[0] && DONNEES_EN.objets[id][1].length > 20, `${id} : anglais`);
    const s = forme(f.silhouette);
    const { x0, y0, x1, y1 } = s.boite;
    assert.ok(x0 >= 10 && y0 >= 10 && x1 <= W - 10 && y1 <= H - 10, `${id} sort du cadre`);
    assert.ok(creerSurface(id, 1).cellules.length >= 900, `${id} trop petit`);
    assert.equal(FOYERS_SUP_VALENTIN[id].length, 4);
    // niveaux de saleté cohérents : type de crasse différent à chaque niveau
    for (let n = 2; n <= 5; n++) assert.notEqual(typeCrasse(id, n), typeCrasse(id, n - 1), `${id} niveau ${n}`);
  }
  assert.ok(new Set(IDS_VALENTIN.map(id => OBJETS[id].matiere)).size >= 6, "variété de matières");
  assert.ok(ORDRE.every(id => !estObjetEvenement(id)));
  assert.ok(FR["evt.saint-valentin.nom"]);
});

test("chaque objet Saint-Valentin se nettoie à 100 % à chaque niveau (matériel de base et matériel conseillé)", () => {
  for (const id of IDS_VALENTIN) for (const n of [1, 3, 5]) for (const palier of [0, n >= 5 ? 2 : n >= 3 ? 1 : 0]) {
    const { mesure, gestes } = nettoyerA100(creerSurface(id, 31 + n, true, { niveau: n }), palier);
    assert.ok(mesure.fini && mesure.admissible, `${id} niveau ${n} palier ${palier} : ${mesure.problemes}`);
    assert.equal(mesure.pourcentage, 100, `${id} niveau ${n}`);
    assert.ok(gestes < 60, `${id} trop long`);
  }
});

function etatTest(boutique = 1) {
  const etat = nouvellePartie();
  etat.boutique = boutique;
  etat.collection = Object.fromEntries(IDS_PERMANENTS.map(id => [id, { restaurations: 1, meilleure: 100 }]));
  etat.tourLibre = true; // jeu déjà fini une fois, le joueur renettoie : tirage normal
  return etat;
}

test("pendant l'événement : environ 1 objet sur 2 est un objet Saint-Valentin (tous niveaux d'atelier)", () => {
  for (let b = 1; b <= 5; b++) {
    const etat = etatTest(b);
    let total = 0, saintValentin = 0;
    for (let n = GUIDEES.length; n < GUIDEES.length + 400; n++) {
      const d = deciderEvenement(etat, n, FEV(11));
      const c = commande(n, etat.collection, { boutique: b, evenement: d });
      assert.equal(new Set(c.objets).size, c.objets.length, "sans doublon");
      total += c.objets.length;
      saintValentin += c.objets.filter(estObjetEvenement).length;
      if (d) assert.equal(c.evenement, SV);
    }
    const part = saintValentin / total;
    assert.ok(part > .43 && part < .57, `boutique ${b} : ${(part * 100).toFixed(1)} %`);
  }
});

test("jamais dans les commandes guidées (tutoriel) ; la 1re commande de l'édition en contient un", () => {
  const etat = nouvellePartie();
  for (let n = 0; n < GUIDEES.length; n++) assert.equal(deciderEvenement(etat, n, FEV(11)), null);
  const e2 = etatTest(2);
  const d = deciderEvenement(e2, 20, FEV(8));
  assert.ok(d && d.objets.length >= 1);
  assert.equal(d.edition, "saint-valentin-2027");
  assert.deepEqual(e2.evenements, { "saint-valentin-2027": [] });
});

test("hors événement : aucune commande ne change (aucune régression), aucun objet Saint-Valentin", () => {
  const etat = etatTest(3);
  for (let n = 0; n < 200; n++) {
    assert.equal(deciderEvenement(etat, n, HORS), null);
    assert.deepEqual(commande(n, etat.collection, { boutique: 3, evenement: null }), commande(n, etat.collection, { boutique: 3 }));
    assert.ok(commande(n, null, { boutique: 5 }).objets.every(id => !estObjetEvenement(id)));
  }
  // partie réelle hors période : commandeSuivante ne décide rien
  const p = nouvellePartie();
  p.objets.forEach(s => nettoyer(s, p.equipes));
  livrer(p);
  for (let k = 0; k < 15; k++) { p.livree = true; commandeSuivante(p, HORS); assert.equal(p.evenement, null); }
  assert.ok(p.objets.every(s => !estObjetEvenement(s.id)));
});

test("partie pendant l'événement : objet livré → collection (catégorie Saint-Valentin) et progression de l'édition", () => {
  const p = etatTest(1);
  p.numero = 20; p.livree = true; p.tutoriel.fini = true;
  let essais = 0;
  do { p.livree = true; commandeSuivante(p, FEV(9)); essais++; } while (!p.evenement && essais < 20);
  assert.ok(p.evenement, "une commande Saint-Valentin arrive vite");
  const ids = p.objets.map(s => s.id);
  const sv = ids.filter(estObjetEvenement);
  assert.ok(sv.length >= 1);
  assert.deepEqual(commandeEnCours(p).objets, ids);
  p.objets.forEach(s => nettoyer(s, p.equipes));
  const ev = livrer(p);
  assert.ok(ev.accepte);
  for (const id of sv) assert.equal(p.collection[id].restaurations, 1);
  assert.deepEqual(ev.evenement.nouveaux.sort(), [...sv].sort());
  assert.deepEqual(p.evenements["saint-valentin-2027"].sort(), [...sv].sort());
  // après l'événement, l'objet reste dans la collection et plus aucun objet Saint-Valentin n'arrive
  p.livree = true; commandeSuivante(p, HORS);
  assert.equal(p.evenement, null);
  assert.ok(p.collection[sv[0]]);
});

test("récompense : les 10 objets restaurés pendant une édition débloquent l'arche de roses, une seule fois, pour toujours", () => {
  const etat = etatTest(1);
  let n = 30, commandes = 0;
  while (restants(etat) && commandes < 80) {
    etat.numero = n;
    etat.evenement = deciderEvenement(etat, n, FEV(12));
    const objets = commande(n, etat.collection, { boutique: 1, evenement: etat.evenement }).objets;
    const r = noterRestaurations(etat, objets);
    if (restants(etat)) assert.equal(r?.recompense ?? null, null);
    else assert.equal(r.recompense, "arche-roses");
    n++; commandes++;
  }
  assert.ok(commandes < 25, `${commandes} commandes pour tout restaurer (faisable en 10 jours)`);
  assert.deepEqual(etat.recompensesEvenement, ["arche-roses"]);
  // une autre commande ne la redonne pas
  etat.numero = n; etat.evenement = { id: SV, edition: "saint-valentin-2027", numero: n, objets: [[0, "bouquet"]] };
  assert.equal(noterRestaurations(etat, ["bouquet"]).recompense, null);
  assert.deepEqual(etat.recompensesEvenement, ["arche-roses"]);
  // l'année suivante, la progression repart de zéro et les objets reviennent (la récompense reste)
  const d = deciderEvenement(etat, n + 1, FEV(9, 2028));
  assert.equal(d.edition, "saint-valentin-2028");
  assert.deepEqual(etat.evenements["saint-valentin-2028"], []);
  function restants(e) { return IDS_VALENTIN.some(id => !(e.evenements?.["saint-valentin-2027"] ?? []).includes(id)); }
});

test("sauvegarde : la commande Saint-Valentin se reconstruit à l'identique, progression et récompense conservées", () => {
  const p = etatTest(2);
  p.numero = 40;
  p.evenement = deciderEvenement(p, 40, FEV(8));
  p.boutiqueCommande = 2;
  p.objets = creerObjets(40, p.collection, optionsCommande(p));
  p.evenements["saint-valentin-2027"] = ["cadenas"];
  p.recompensesEvenement = ["arche-roses"];
  assert.ok(p.objets.some(s => estObjetEvenement(s.id)));
  const st = stockageMemoire();
  enregistrer(st, p);
  forcerEvenement(null);
  const { etat, origine } = charger(st); // relu HORS période : la commande garde ses objets
  assert.equal(origine, "v2");
  assert.equal(etat.commandeRecreee, false);
  assert.deepEqual(etat.objets.map(s => s.id), p.objets.map(s => s.id));
  assert.deepEqual(etat.evenement, p.evenement);
  assert.deepEqual(etat.evenements, { "saint-valentin-2027": ["cadenas"] });
  assert.deepEqual(etat.recompensesEvenement, ["arche-roses"]);
});

test("sauvegarde : anciennes parties sans champs d'événement intactes ; données invalides nettoyées", () => {
  const p = nouvellePartie();
  const ancien = JSON.parse(serialiser(p));
  delete ancien.evenement; delete ancien.evenements; delete ancien.recompensesEvenement;
  const relu = deserialiser(JSON.stringify(ancien));
  assert.ok(relu && !relu.commandeRecreee);
  assert.equal(relu.evenement, null);
  assert.deepEqual(relu.evenements, {});
  assert.deepEqual(relu.recompensesEvenement, []);
  assert.deepEqual(relu.objets.map(s => s.id), p.objets.map(s => s.id));
  // valeurs corrompues
  assert.equal(decisionValide({ id: "x", numero: 3, edition: "x-2027", objets: [[0, "bouquet"]] }, 3), null);
  assert.equal(decisionValide({ id: SV, numero: 4, edition: "saint-valentin-2027", objets: [[0, "bouquet"]] }, 3), null);
  assert.equal(decisionValide({ id: SV, numero: 3, edition: "saint-valentin-2027", objets: [[0, "paillasson"]] }, 3), null);
  assert.deepEqual(progressionValide({ "saint-valentin-2027": ["bouquet", "bouquet", "tapis", 4], "autre-2027": ["x"], "saint-valentin": [] }),
    { "saint-valentin-2027": ["bouquet"] });
  assert.deepEqual(recompensesValides(["arche-roses", "arche-roses", "inconnue", 3]), ["arche-roses"]);
  assert.deepEqual(recompensesValides(null), []);
  // une sauvegarde avec un objet Saint-Valentin en collection se relit (objet connu du catalogue)
  p.collection.bouquet = { restaurations: 2, meilleure: 97 };
  assert.deepEqual(deserialiser(serialiser(p)).collection.bouquet, { restaurations: 2, meilleure: 97 });
});

test("forçage réservé à la bêta : app.js ne lit ?evenement / le réglage caché que si les outils de bêta sont actifs", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/presentation/ui/app.js", import.meta.url), "utf8");
  assert.ok(app.includes("const evenementForceBeta = OUTILS_BETA ? lireForcage(stockage) : null;"), "forçage lu seulement en bêta");
  assert.ok(app.includes("const stockagePartie = evenementForceBeta ? stockageDeTest(stockage) : stockage;"), "partie de test séparée");
  assert.ok(app.includes("charger(stockagePartie)") && app.includes("enregistrer(stockagePartie, etat)"));
  assert.ok(!/charger\(stockage\)|enregistrer\(stockage,/.test(app), "la sauvegarde passe toujours par stockagePartie");
  assert.ok(app.indexOf("const OUTILS_BETA") < app.indexOf("charger(stockagePartie)"));
  assert.equal(app.match(/lireForcage\(/g).length, 1);
  assert.equal(app.match(/installerReglageBeta\(/g).length, 1);
  assert.equal(app.match(/"__OUTILS_BETA__"/g).length, 1, "un seul marqueur (remplacé par scripts/build.js)");
});

test("événement forcé en bêta : la partie de test vit dans des clés séparées, la vraie partie n'est jamais touchée", () => {
  const st = stockageMemoire();
  const vraie = nouvellePartie(); vraie.solde = 123;
  enregistrer(st, vraie);
  const avant = [...st.m.entries()];
  const test = stockageDeTest(st);
  const { etat, origine } = charger(test);
  assert.equal(origine, "neuve", "la partie de test ne lit pas la vraie");
  etat.recompensesEvenement = ["arche-roses"]; etat.evenements = { "saint-valentin-2027": ["bouquet"] };
  enregistrer(test, etat);
  for (const [k, v] of avant) assert.equal(st.m.get(k), v, `${k} inchangée`);
  assert.ok([...st.m.keys()].some(k => k.startsWith(PREFIXE_TEST)));
  const relue = charger(st).etat;
  assert.equal(relue.solde, 123);
  assert.deepEqual(relue.recompensesEvenement, []);
  assert.deepEqual(charger(test).etat.recompensesEvenement, ["arche-roses"]);
});

// 0.29.1 — Jack, 31/12 : « 10 à trouver pendant l'événement […] si des joueurs sont déjà à x % du jeu terminé, les 10 objets
// sont quand même accessibles ».
test("à 0, 40, 90 ou 100 % du jeu : les 10 objets arrivent, une fois chacun, sans rien perdre du programme", () => {
  for (const faits of [8, 28, 63, ORDRE.length]) for (const boutique of [1, 5]) {
    const e = nouvellePartie();
    Object.assign(e, { numero: 30, boutique, livree: true, solde: 0 });
    for (const id of ORDRE.slice(0, faits)) e.collection[id] = { restaurations: 1, meilleure: 90 };
    const vus = [];
    for (let k = 0; !(programmeFini(e) && !objetsEvenementRestants(e, FEV(8)).length); k++) {
      assert.ok(k < 80, `se termine (${faits})`);
      commandeSuivante(e, FEV(8));
      const relu = deserialiser(serialiser(e));
      assert.deepEqual([relu.objets.map(s => s.id), relu.commandeRecreee], [e.objets.map(s => s.id), false]);
      const ids = e.objets.map(s => s.id);
      assert.deepEqual(commandeEnCours(e).objets, ids);
      for (const id of ids) { assert.ok(!vus.includes(id) && !ORDRE.slice(0, faits).includes(id), `${id} déjà vu (${faits})`); vus.push(id); }
      noterRestaurations(e, ids);
      for (const id of ids) e.collection[id] = { restaurations: 1, meilleure: 95 };
      e.livree = true;
    }
    assert.deepEqual(vus.filter(estObjetEvenement).sort(), [...IDS_VALENTIN].sort());
    assert.equal(vus.length, ORDRE.length - faits + 10);
    assert.deepEqual(e.recompensesEvenement, ["arche-roses"]);
  }
});

test("bannière de l'événement : retraduite quand le joueur choisit sa langue", async () => {
  const { readFileSync } = await import("node:fs");
  const ui = readFileSync(new URL("../src/presentation/ui/decor-evenement.js", import.meta.url), "utf8");
  for (const cle of ["bandeau", "periode"]) assert.ok(ui.includes(`dataset.i18n = \`evt.\${ev.id}.${cle}\``), cle);
});

test("relecture : dernier objet d'événement dans une commande reportée, jeu fini → elle revient tout de suite, rien n'est resservi", () => {
  for (const [annee, date] of [[2027, FEV(9)], [2027, HORS], [2028, FEV(9, 2028)]]) {
    const e = nouvellePartie(), edition = `saint-valentin-${annee}`;
    Object.assign(e, { numero: 40, boutique: 4, boutiqueCommande: 4 });
    for (const id of ORDRE) e.collection[id] = { restaurations: 1, meilleure: 90 };
    for (const id of IDS_VALENTIN) if (id !== "cadenas" || annee === 2028) e.collection[id] = { restaurations: 1, meilleure: 90 };
    e.evenements[edition] = IDS_VALENTIN.filter(id => id !== "cadenas");
    e.reports = [{ numero: 30, boutique: 4, dans: 5, objets: ["cadenas"], evenement: { id: SV, edition, numero: 30, objets: [[0, "cadenas"]] },
      tenace: { numero: 30, outil: "frotter", palier: 2, objet: "cadenas", index: 0 } }];
    e.livree = true;
    assert.ok(!programmeFini(e), "il reste un objet");
    commandeSuivante(e, date);
    assert.deepEqual(e.objets.map(s => s.id), ["cadenas"]);
    assert.equal(peutReporter(e, date), false, "plus rien d'autre : on la finit");
    assert.equal(reporterCommande(e, date), false);
    noterRestaurations(e, ["cadenas"]); e.collection.cadenas = { restaurations: 1, meilleure: 95 }; e.livree = true;
    assert.ok(programmeFini(e) && !objetsEvenementRestants(e, date).length);
    assert.deepEqual(e.recompensesEvenement, ["arche-roses"]);
  }
});

test("la fin du jeu est indépendante des événements (écran affiché dès que le programme est restauré)", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../src/presentation/ui/app.js", import.meta.url), "utf8");
  assert.match(app, /finAMontrer = \(\) => jeuFini\(\) \|\| \(catalogueRestaure\(etat\) && !etat\.tourLibre/);
  assert.match(app, /if \(finAMontrer\(\)\) \{ ouvrirFin\(\); return; \}/);
});
