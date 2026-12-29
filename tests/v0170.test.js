// 0.17.0 (retours bêta de Jack du 28/12 au soir) : la douchette n'est plus une « haute pression bis », et chaque outil
// d'une même catégorie a un rendu, un son et un mouvement qui lui sont propres.
import { test } from "node:test";
import assert from "node:assert/strict";
import { INSTRUMENTS, instrument, efficacite, articleEffectif } from "../src/domain/instruments.js";
import { Audio, IMPULSIONS, estImpulsion } from "../src/presentation/audio.js";
import { STYLE_OUTIL, Particules } from "../src/presentation/rendu/particules.js";
import { PluieDouce, dessinerDouche, pommeDouche, VIBRATION_JET, LONGUEUR_CONE, PLUIE } from "../src/presentation/rendu/douche.js";
import { DEBIT } from "../src/presentation/rendu/jet.js";
import { readFileSync } from "node:fs";

test("version 0.17.0 ou plus récente", () => {
  const [a, b] = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version.split(".").map(Number);
  assert.ok(a > 0 || b >= 17);
});

const ctxFactice = () => new Proxy({}, {
  get: (o, k) => k in o ? o[k] : (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}),
  set: (o, k, v) => { o[k] = v; return true; }
});
const vide = () => new Proxy(function () {}, { get: (c, k) => (k === Symbol.toPrimitive ? () => 0 : vide()), apply: () => vide(), construct: () => vide() });
globalThis.Path2D ??= class { constructor() { return vide(); } };
globalThis.window ??= { addEventListener() {}, devicePixelRatio: 1 };
globalThis.document ??= { addEventListener() {}, createElement: () => vide() };
globalThis.requestAnimationFrame ??= () => 1;
const { Scene, mouvementOutil } = await import("../src/presentation/ui/scene.js");

// ---------- 1. Douchette ----------
test("douchette : pomme de douche douce (cône plus large, rinçage plus progressif, impact proche), excellente sur les textiles", () => {
  const d = instrument("douchette"), hp = instrument("haute-pression");
  assert.equal(d.jet, "doux");
  assert.ok(d.rayon > hp.rayon, "pluie plus large");
  assert.ok(d.force < hp.force, "moins de pression : rinçage plus progressif");
  assert.ok(d.decalage < 55, "cône court : la pomme est près de la zone rincée");
  for (const m of ["peluche", "tissu", "laine"]) assert.equal(efficacite("douchette", m), "excellent", m);
  assert.deepEqual(d.d, [], "douce pour tout : jamais déconseillée");
  // efficace sur un textile : mieux que la haute pression sur la peluche (déconseillée), pas plus forte qu'elle sur ses matières
  const surPeluche = articleEffectif("rincer", 0, "douchette", "peluche"), hpPeluche = articleEffectif("rincer", 0, "haute-pression", "peluche");
  assert.ok(surPeluche.force > hpPeluche.force * 2);
  assert.ok(surPeluche.force < articleEffectif("rincer", 0, "haute-pression", "plastique").force);
  assert.equal(surPeluche.decalage, 40);
});

test("douchette : son doux (aucune pompe, aucun sifflement aigu, deux fois moins fort que la haute pression)", () => {
  const a = new Audio();
  const douche = a.profil("douche", 0), hp = a.profil("rincer", 0);
  assert.equal(douche.moteur, undefined, "pas de pompe");
  assert.ok(douche.volume <= hp.volume / 2, `${douche.volume} contre ${hp.volume}`);
  assert.ok(!douche.couches.some(c => c.type === "highpass" && c.g > .2), "pas de sifflement aigu");
  assert.ok(douche.rythme < 2, "lente houle, pas de vibration rapide de pompe");
  assert.ok(douche.couches.some(c => c.type === "lowpass"), "bruissement feutré");
});

test("douchette : vibration à peine perceptible (la haute pression garde sa vibration franche)", () => {
  assert.ok(VIBRATION_JET.doux.ms <= 4 && VIBRATION_JET.doux.parPalier === 0);
  assert.ok(VIBRATION_JET.doux.periode >= VIBRATION_JET.fort.periode * 4);
  const vibrations = [];
  const canvas = { getContext: () => vide(), addEventListener() {}, getBoundingClientRect: () => ({ width: 400, height: 300, left: 0, top: 0 }) };
  const scene = new Scene(canvas, { outil: () => "rincer", palier: () => 2, peutJouer: () => true, onProgres() {}, qualiteAuto: () => false,
    vibrer: ms => vibrations.push(ms) });
  for (let t = 0; t <= 3000; t += 16) scene.vibrerJet(t, "doux", 2);
  const doux = vibrations.splice(0);
  scene.dernierVibre = 0;
  for (let t = 0; t <= 3000; t += 16) scene.vibrerJet(t, "fort", 2);
  assert.ok(doux.length * 3 < vibrations.length && Math.max(...doux) < Math.min(...vibrations));
});

test("douchette : pluie fine en cône court, AUCUNE éclaboussure ni flaque, eau qui ruisselle lentement, tout sèche", () => {
  const p = pommeDouche({ x: 200, y: 190 }, { x: 200, y: 150 });
  assert.ok(p.y - 150 >= LONGUEUR_CONE.min && p.y - 150 <= LONGUEUR_CONE.max, "cône court");
  assert.ok(PLUIE.every((d, i) => d.ouverture > DEBIT[i].largeur), "cône plus ouvert que l'éventail du nettoyeur");
  const ctx = ctxFactice();
  for (const palier of [0, 1, 2]) for (const t of [0, 300, 900]) dessinerDouche(ctx, p, { x: 200, y: 150 }, t, palier, "haute", 29);
  dessinerDouche(ctx, p, { x: 200, y: 150 }, 100, 0, "reduite", 29);
  const pluie = new PluieDouce();
  const types = new Set();
  for (let i = 0; i < 400; i++) {
    pluie.emettre({ x: 200, y: 150, ox: p.x, oy: p.y }, 2, 1, (x, y) => y < 170, [90, 60, 35], .01, 29);
    pluie.dessiner(ctx, 1);
    for (const q of pluie.liste) {
      types.add(q.type);
      if (q.type === "ruisselle") assert.ok(q.vy <= .7, "ruisselle lentement");
    }
  }
  assert.ok(!types.has("eclabousse"), "pas de gerbe de rebond");
  assert.ok(types.has("perle") && types.has("ruisselle"));
  assert.ok(pluie.liste.length <= 130, `${pluie.liste.length} particules`);
  pluie.vider();
  pluie.qualite = "reduite";
  for (let i = 0; i < 200; i++) pluie.emettre({ x: 200, y: 150 }, 2, 4, () => true, null, 0, 29);
  assert.ok(pluie.liste.length <= 40);
  for (let i = 0; i < 300; i++) pluie.dessiner(ctx, 2);
  assert.equal(pluie.vivante, false, "tout finit par sécher");
});

// ---------- 2. Chaque outil d'une catégorie a son propre son, son propre effet ----------
test("chaque outil d'une même catégorie a un bruitage DIFFÉRENT, et chaque bruitage existe", () => {
  const a = new Audio();
  for (const [categorie, liste] of Object.entries(INSTRUMENTS)) {
    const sons = liste.map(i => i.son);
    assert.equal(new Set(sons).size, sons.length, `${categorie} : ${sons.join(", ")}`);
    for (const s of sons) assert.ok(estImpulsion(s) || a.profil(s, 0), `${s} sans son`);
  }
  // profils réellement différents (pas deux noms pour le même son)
  const empreintes = new Set();
  for (const s of new Set(Object.values(INSTRUMENTS).flat().map(i => i.son))) {
    empreintes.add(JSON.stringify(estImpulsion(s) ? IMPULSIONS[s] : a.profil(s, 0)));
  }
  assert.equal(empreintes.size, new Set(Object.values(INSTRUMENTS).flat().map(i => i.son)).size);
});

test("chaque outil d'une même catégorie a un effet à l'usage DIFFÉRENT (particules), et cet effet existe", () => {
  const ctx = ctxFactice();
  for (const [categorie, liste] of Object.entries(INSTRUMENTS)) {
    const styles = liste.map(i => STYLE_OUTIL[i.id]);
    assert.ok(styles.every(Boolean), categorie);
    assert.equal(new Set(styles).size, styles.length, `${categorie} : ${styles.join(", ")}`);
    for (const i of liste) {
      if (i.jet) continue; // jets : EauHautePression / PluieDouce
      const p = new Particules();
      for (let k = 0; k < 30; k++) { p.emettre(categorie, 200, 150, 20, 1, [90, 60, 35], i.id); p.dessiner(ctx, 1); }
      assert.ok(p.liste.length > 0, `${i.id} : aucun effet`);
    }
  }
});

test("mouvement de l'outil en main : brosses qui vibrent, chiffons en petits cercles, plumeau qui balance, flacons immobiles", () => {
  const trace = id => [0, 40, 80, 120].map(t => mouvementOutil(instrument(id), instrument(id).categorie, t, 0));
  const bouge = id => trace(id).some(m => Math.abs(m.dx) + Math.abs(m.dy) + Math.abs(m.rot) > .05);
  for (const id of ["grosse-brosse", "petite-brosse", "paille-de-fer", "microfibre", "eponge-douce", "chiffon-humide", "serviette", "chamoisine", "plumeau", "seche-cheveux"]) {
    assert.ok(bouge(id), id);
  }
  for (const id of ["aspirateur-tapis", "shampoing-textile", "sechage-air"]) assert.ok(!bouge(id), id);
  assert.ok(trace("microfibre").some(m => Math.abs(m.dy) > .5), "chiffon : cercle (bouge aussi en hauteur)");
  assert.ok(trace("grosse-brosse").every(m => m.dy === 0), "brosse : va-et-vient horizontal");
});

test("produits en flacon : chaque flacon a son « pschitt » (pompe, gâchette, brumisateur), joué à son rythme", () => {
  const appels = [];
  const canvas = { getContext: () => vide(), addEventListener() {}, getBoundingClientRect: () => ({ width: 400, height: 300, left: 0, top: 0 }) };
  const scene = new Scene(canvas, { outil: () => "produit", palier: () => 0, peutJouer: () => true, onProgres() {}, qualiteAuto: () => false,
    audio: { tenir: (...a) => appels.push(["tenir", ...a]), texturer() {}, pschitt: (...a) => appels.push(["pschitt", ...a]), arreter() {} } });
  for (const son of ["pompe", "gachette", "brumisateur"]) {
    appels.length = 0;
    scene.geste = { id: 1, son, palier: 0, etatSon: { surObjet: true, nettoie: false } };
    scene.dernierPschitt = 0;
    for (let t = 0; t <= 2000; t += 16) scene.majSon(t);
    const ps = appels.filter(a => a[0] === "pschitt");
    assert.ok(ps.length > 3 && ps.every(a => a[3] === son), son);
    assert.ok(Math.abs(ps.length - 2000 / IMPULSIONS[son].periode) <= 2, `${son} : ${ps.length}`);
  }
  // la mousse active (aérosol), la pâte et la cire sont des sons tenus
  for (const s of ["aerosol", "pate", "cire"]) assert.ok(!estImpulsion(s) && new Audio().profil(s, 0), s);
});
