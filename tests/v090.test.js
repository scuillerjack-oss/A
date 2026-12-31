// 0.9.0 : musique d'ambiance, décorations de la rue (puits de pièces), consentement publicitaire, retouches de la
// relecture 0.8.0 (tenace restaurée, frottement appliqué, crasses variées entre niveaux, grain par type).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AMBIANCES, ambiancePour, composerMesure, Musique } from "../src/presentation/musique.js";
import { DECORATIONS, TOTAL_DECORATIONS, acheterDecoration, etatDecoration } from "../src/domain/decorations.js";
import { DECORATIONS_DESSINEES } from "../src/presentation/rendu/rue.js";
import { PUB, peutAfficherPubImposee, peutDoublerGain, pubsCoupDePouce, pubPersonnalisee, doitDemanderConsentement, repondreConsentement } from "../src/domain/pub.js";
import { nouvellePartie, creerObjets } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { creerSurface } from "../src/domain/surface.js";
import { OBJETS } from "../src/domain/objets.js";
import { typeCrasse, ficheAuNiveau, NIVEAUX_SALISSURE } from "../src/domain/salissures-niveaux.js";
import { proprietes } from "../src/domain/matieres.js";
import { graineDuType } from "../src/presentation/rendu/salissures.js";
import { TYPES_CRASSE } from "../src/domain/salissures-niveaux.js";

const racine = new URL("..", import.meta.url).pathname;
const lire = f => readFileSync(join(racine, f), "utf8");

// ---------- Musique ----------
test("musique : 3 ambiances qui suivent le niveau d'atelier, partition douce et reproductible", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(ambiancePour), ["cabane", "boutique", "boutique", "enseigne", "enseigne"]);
  assert.equal(Object.keys(AMBIANCES).length, 3);
  const tempos = Object.values(AMBIANCES).map(a => a.tempo);
  assert.equal(new Set(tempos).size, 3, "chaque ambiance a son allure");
  assert.ok(tempos.every(t => t >= 60 && t <= 100), "tempo calme");
  for (const nom of Object.keys(AMBIANCES)) {
    assert.deepEqual(composerMesure(nom, 7, 42), composerMesure(nom, 7, 42), "reproductible");
    const toutes = Array.from({ length: 16 }, (_, i) => composerMesure(nom, i, 42)).flat();
    const melodie = toutes.filter(n => !["nappe", "basse", "balais"].includes(n.voix));
    assert.ok(melodie.length > 10, `${nom} : une vraie mélodie`);
    assert.ok(toutes.every(n => n.temps >= 0 && n.temps < 4.5 && n.force <= 1), "notes dans la mesure, jamais fortes");
    // pas de fausse note : la mélodie reste dans la gamme pentatonique de l'ambiance
    const a = AMBIANCES[nom];
    for (const n of melodie) assert.ok(a.gamme.includes(((n.midi - a.tonique) % 12 + 12) % 12), `${nom} : ${n.midi}`);
    assert.ok(melodie.every(n => n.midi >= 48 && n.midi <= 96), "aigus doux");
  }
  assert.notDeepEqual(composerMesure("cabane", 1, 1), composerMesure("cabane", 5, 1), "la musique varie");
});

// Faux contexte WebAudio : compte les notes planifiées.
function fauxContexte() {
  const noeud = () => ({ connect() {}, gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} },
    frequency: { value: 0 }, detune: { value: 0 }, delayTime: { value: 0 }, type: "", start() { ctx.notes++; }, stop() {}, buffer: null });
  const ctx = { currentTime: 0, state: "running", sampleRate: 8000, destination: {}, notes: 0,
    createGain: noeud, createOscillator: noeud, createBiquadFilter: noeud, createDelay: noeud, createBufferSource: noeud,
    createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
  return ctx;
}

test("musique : réglage séparé, coupée en arrière-plan, reprise au retour, ambiance changée avec l'atelier", () => {
  const ctx = fauxContexte();
  const m = new Musique(() => ctx);
  m.jouer(1);
  assert.ok(m.enCours && ctx.notes > 0 && m.ambiance === "cabane");
  m.suspendre();
  const avant = ctx.notes;
  ctx.currentTime = 30; m.planifier();
  assert.equal(ctx.notes, avant, "plus aucune note en arrière-plan");
  assert.ok(!m.enCours && m.suspendue);
  m.reprendre(4);
  assert.ok(m.enCours && m.ambiance === "enseigne" && ctx.notes > avant);
  m.regler({ actif: false });
  assert.ok(!m.enCours, "musique coupée dans les réglages");
  m.jouer(2);
  assert.ok(!m.enCours, "coupée = ne redémarre pas toute seule");
  clearInterval(m.minuterie);
  // réglages séparés et enregistrés
  const e = nouvellePartie();
  assert.equal(e.reglages.musique, true);
  e.reglages.musique = false; e.reglages.volumeMusique = .3; e.reglages.son = true; e.reglages.langue = "en";
  const r = deserialiser(serialiser(e)).reglages;
  assert.deepEqual([r.musique, r.volumeMusique, r.son, r.langue], [false, .3, true, "en"]);
  assert.ok(lire("src/presentation/ui/app.js").includes('addEventListener("visibilitychange"'));
});

test("musique et sons : aucun fichier audio dans le dépôt du jeu (tout est synthétisé)", () => {
  const sw = lire("sw.js");
  assert.ok(!/\.(mp3|ogg|wav|m4a|aac)'/.test(sw));
});

// ---------- Décorations ----------
test("décorations de la rue : 10 décorations, prix croissants, débloquées par niveau, rien de payant", () => {
  assert.equal(DECORATIONS.length, 10);
  assert.equal(TOTAL_DECORATIONS, 16450);
  for (let i = 1; i < DECORATIONS.length; i++) {
    assert.ok(DECORATIONS[i].prix > DECORATIONS[i - 1].prix);
    assert.ok(DECORATIONS[i].niveauMin >= DECORATIONS[i - 1].niveauMin);
  }
  assert.deepEqual(DECORATIONS.map(d => d.id).sort(), [...DECORATIONS_DESSINEES].sort(), "chacune a son dessin");
  const e = nouvellePartie();
  e.boutique = 3;
  assert.equal(acheterDecoration(e, "jardinieres").raison, "solde");
  e.boutique = 1;
  e.solde = 1000;
  assert.equal(acheterDecoration(e, "banc").raison, "niveau", "bloquée avant la boutique");
  e.boutique = 2;
  assert.equal(acheterDecoration(e, "jardinieres").raison, "niveau", "0.9.1 : rien avant la boutique (niveau 3)");
  assert.ok(DECORATIONS.every(d => d.niveauMin >= 3));
  e.boutique = 3;
  assert.ok(acheterDecoration(e, "jardinieres").ok);
  assert.equal(e.solde, 650);
  assert.equal(acheterDecoration(e, "jardinieres").raison, "deja");
  assert.ok(etatDecoration(e, "jardinieres").possede);
  e.boutique = 5; e.solde = 1e6;
  let r;
  for (const d of DECORATIONS) if (!e.decorations.includes(d.id)) r = acheterDecoration(e, d.id);
  assert.ok(r.complete);
  const relu = deserialiser(serialiser(e));
  assert.deepEqual(relu.decorations, e.decorations, "enregistrées");
  assert.deepEqual(deserialiser(serialiser({ ...e, decorations: ["banc", "inconnue", "banc"] })).decorations, ["banc"], "sauvegarde abîmée tolérée");
});

// ---------- Consentement ----------
test("consentement : demandé au premier lancement, refus réellement posé ; pubs non personnalisées (0.31.2)", () => {
  const e = nouvellePartie();
  assert.ok(doitDemanderConsentement(e));
  repondreConsentement(e, false);
  assert.equal(e.refusPub, true);
  assert.equal(e.consentementPub, "refuse");
  assert.ok(!doitDemanderConsentement(e), "on ne redemande pas");
  const relu = deserialiser(serialiser(e));
  assert.equal(relu.refusPub, true);
  assert.equal(relu.consentementPub, "refuse");
  // 0.31.2 (Jack) : refus = même rythme, sans personnalisation ; sans réponse = aucune
  const ctx = { moment: "bilan", commandesLivrees: 5, enGeste: false, tutoriel: false, sansPub: false };
  assert.equal(peutAfficherPubImposee({ ...ctx, sansReponse: true }), false);
  assert.equal(peutAfficherPubImposee({ ...ctx, sansReponse: false }), true);
  // récompensées : seulement si le joueur la DEMANDE (bouton), non personnalisée
  assert.equal(peutDoublerGain({ accepte: true, refus: true, demandeParJoueur: true }), true);
  assert.equal(peutDoublerGain({ accepte: true, refus: true, demandeParJoueur: false }), false);
  assert.equal(pubsCoupDePouce({ refus: true, manque: 20, niveau: 1, demandeParJoueur: true }), 1);
  assert.equal(pubsCoupDePouce({ refus: true, manque: 20, niveau: 1, demandeParJoueur: false }), 0);
  assert.equal(pubPersonnalisee({ refus: true, consentement: "refuse" }), false);
  assert.equal(pubPersonnalisee({ refus: false, consentement: null }), false, "pas de réponse = pas de personnalisation");
  repondreConsentement(e, true);
  assert.ok(pubPersonnalisee({ refus: e.refusPub, consentement: e.consentementPub }));
  // toujours rien de réel
  assert.equal(PUB.active, false);
  const app = lire("src/presentation/ui/app.js");
  assert.ok(app.includes("refus: etat.refusPub"), "l'écran lit etat.refusPub");
  assert.ok(!/admob|googletag|adsbygoogle/i.test(app + lire("index.html")), "aucun SDK");
  // écran de consentement : bêta seulement (bloc retiré de l'AAB)
  assert.ok(/<!--BETA--><dialog id="consentement"[\s\S]*?<\/dialog><!--\/BETA-->/.test(lire("index.html")));
});

test("anciennes sauvegardes : consentement jamais demandé → demandé une fois, réglages 0.9.0 par défaut", () => {
  const e = nouvellePartie();
  const data = JSON.parse(serialiser(e));
  delete data.consentementPub; delete data.decorations; data.reglages = { son: false, volume: .5, vibration: true, qualite: "auto" };
  delete data.tutoriel.astuces;
  const relu = deserialiser(JSON.stringify(data));
  assert.equal(relu.consentementPub, null);
  assert.deepEqual(relu.decorations, []);
  assert.deepEqual(relu.tutoriel.astuces, []);
  assert.equal(relu.reglages.langue, "auto");
  assert.equal(relu.reglages.musique, true);
  assert.equal(relu.reglages.son, false);
});

// ---------- Retouches de la relecture 0.8.0 ----------
test("relecture 0.8.0 (a) : la reconstruction de secours réapplique la crasse incrustée à son objet", () => {
  const e = nouvellePartie();
  e.numero = 30; e.boutique = 2; e.boutiqueCommande = 2; e.tutoriel.fini = true;
  const attendus = creerObjets(30, e.collection, { boutique: 2 }).map(s => s.id);
  const autre = Object.keys(OBJETS).find(id => !attendus.includes(id) && (OBJETS[id].atelierMin ?? 1) <= 2);
  const surface = creerSurface(autre, 5, true, { niveau: 2 });
  e.objets = [surface];
  e.tenace = { numero: 30, index: 0, palier: 1, objet: autre, outil: "frotter" };
  const relu = deserialiser(serialiser(e));
  assert.equal(relu.objets[0].id, autre, "commande d'origine reconstruite (catalogue changé)");
  assert.equal(relu.objets[0].tenace, 1, "ténacité réappliquée");
  assert.ok(relu.objets[0].cellules.some(c => c.incruste > 0));
  // tenace d'un autre objet : non appliquée
  e.tenace = { numero: 30, index: 0, palier: 1, objet: attendus[0] === autre ? "paillasson" : attendus[0], outil: "frotter" };
  assert.ok(!deserialiser(serialiser(e)).objets[0].tenace);
});

test("relecture 0.8.0 (b) : la crasse résiste vraiment plus à la brosse à chaque niveau (frottement ×0,95 → ×0,85)", () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(n => NIVEAUX_SALISSURE[n].frottement), [1, .95, .92, .88, .85]);
  for (const id of ["paillasson", "theiere", "trophee"]) {
    const valeurs = [1, 2, 3, 4, 5].map(n => proprietes(ficheAuNiveau(id, n)).frottement);
    for (let i = 1; i < 5; i++) assert.ok(valeurs[i] < valeurs[i - 1], `${id} niveau ${i + 1}`);
    const s = creerSurface(id, 3, true, { niveau: 5 });
    assert.ok(Math.abs(s.props.frottement - valeurs[4]) < 1e-9, "appliqué par creerSurface");
  }
});

test("relecture 0.8.0 (c) : le type de crasse change à CHAQUE niveau (tapis, trophée, théière…), grain propre à chaque type", () => {
  for (const id of Object.keys(OBJETS)) {
    const types = [1, 2, 3, 4, 5].map(n => typeCrasse(id, n));
    for (let i = 1; i < 5; i++) assert.notEqual(types[i], types[i - 1], `${id} : ${types.join(" > ")}`);
  }
  assert.equal(new Set([1, 2, 3, 4, 5].map(n => typeCrasse("trophee", n))).size, 5, "trophée : 5 crasses différentes");
  assert.equal(new Set([1, 2, 3, 4, 5].map(n => typeCrasse("theiere", n))).size, 5, "théière : 5 crasses différentes");
  assert.notEqual(typeCrasse("tapis", 2), typeCrasse("tapis", 1), "tapis niveau 2 bien distinct");
  const graines = Object.keys(TYPES_CRASSE).map(graineDuType);
  assert.equal(new Set(graines).size, graines.length, "un grain par type (plus par longueur du nom)");
  assert.notEqual(graineDuType("boue"), graineDuType("suie"));
});

test("musique : contexte encore suspendu au premier appui → démarre dès qu'il a repris", async () => {
  const ctx = fauxContexte();
  ctx.state = "suspended";
  ctx.resume = () => { ctx.state = "running"; return Promise.resolve(); };
  const m = new Musique(() => ctx);
  m.jouer(3);
  assert.ok(!m.enCours);
  await new Promise(r => setTimeout(r, 0));
  assert.ok(m.enCours && m.ambiance === "boutique");
  m.arreter();
});

test("0.9.1 (relecture) : musique coupée → arrière-plan → retour → réactivée : elle rejoue", () => {
  const ctx = fauxContexte();
  const m = new Musique(() => ctx);
  m.jouer(1);
  m.regler({ actif: false });          // coupée dans les réglages
  m.suspendre();                       // appli en arrière-plan
  m.revenir(1);                        // retour au premier plan
  assert.ok(!m.suspendue && !m.enCours, "plus suspendue, mais toujours coupée");
  m.regler({ actif: true });           // réactivée dans les réglages
  m.jouer(1);
  assert.ok(m.enCours, "elle rejoue");
  m.arreter();
  assert.ok(lire("src/presentation/ui/app.js").includes("musique.revenir(etat.boutique)"));
});
