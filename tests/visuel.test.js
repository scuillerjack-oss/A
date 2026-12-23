// 0.11.0 (équipe VISUEL) : haute pression qui « envoie » et rue redessinée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EauHautePression, DEBIT } from "../src/presentation/rendu/jet.js";
import { Audio } from "../src/presentation/audio.js";

// Contexte Canvas factice : toutes les méthodes existent et ne font rien.
const ctxFactice = () => new Proxy({}, {
  get: (o, k) => k in o ? o[k] : (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}),
  set: (o, k, v) => { o[k] = v; return true; }
});

test("haute pression : le débit visuel augmente à chaque palier (compact < pro < expert)", () => {
  for (const cle of ["largeur", "gouttes", "coulure", "brume", "filets"]) {
    assert.ok(DEBIT[0][cle] < DEBIT[1][cle] && DEBIT[1][cle] < DEBIT[2][cle], cle);
  }
  const compter = palier => {
    const eau = new EauHautePression();
    for (let i = 0; i < 6; i++) eau.emettre({ x: 200, y: 150, ox: 200, oy: 190 }, palier, 1, () => true, [90, 60, 35], .01);
    return eau.liste.length;
  };
  assert.ok(compter(2) > compter(0) * 1.6, `expert ${compter(2)} contre compact ${compter(0)}`);
});

test("haute pression : particules plafonnées (mobile), allégées en qualité réduite, flaques bornées", () => {
  const eau = new EauHautePression();
  const ctx = ctxFactice();
  for (let i = 0; i < 300; i++) { eau.emettre({ x: 200, y: 150 }, 2, 1, (x, y) => y < 160, [90, 60, 35], .01); eau.dessiner(ctx, 1); }
  assert.ok(eau.flaques.length > 0, "l'eau qui tombe hors de l'objet laisse des flaques");
  assert.ok(eau.liste.some(p => p.type === "coulure"), "des coulures descendent sur l'objet");
  for (let i = 0; i < 300; i++) { eau.emettre({ x: 200, y: 150 }, 2, 4, (x, y) => y < 160, [90, 60, 35], .01); eau.dessiner(ctx, 1); }
  assert.ok(eau.liste.length <= 260, `${eau.liste.length} particules`);
  assert.ok(eau.flaques.length <= 40, `${eau.flaques.length} flaques`);
  eau.qualite = "reduite";
  for (let i = 0; i < 300; i++) eau.emettre({ x: 200, y: 150 }, 2, 4, () => true, null, 0);
  assert.ok(eau.liste.length <= 80);
  for (let i = 0; i < 500; i++) eau.dessiner(ctx, 2);
  assert.equal(eau.vivante, false, "tout finit par sécher");
});

test("haute pression : son plus puissant (grondement de pompe grave + sifflement), plus fort aux paliers supérieurs", () => {
  const a = new Audio();
  const p0 = a.profil("rincer", 0), p2 = a.profil("rincer", 2);
  assert.ok(p0.volume >= .4);
  assert.ok(p0.couches.some(c => c.type === "lowpass" && c.f <= 260), "grondement grave");
  assert.ok(p0.couches.some(c => c.type === "highpass" && c.f >= 3000), "sifflement");
  assert.ok(p2.moteur.f > p0.moteur.f);
});

test("rue 0.11.0 : 5 bâtiments dessinés, modules en cache hors ligne, toile de la rue en haute définition", () => {
  const src = readFileSync(new URL("../src/presentation/rendu/rue-batiments.js", import.meta.url), "utf8");
  assert.match(src, /export const BATIMENTS = \{ 1: cabane, 2: maisonnette, 3: boutique, 4: atelierQuartier, 5: grandeEnseigne \}/);
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const m of ["rue.js", "rue-batiments.js", "rue-pinceaux.js", "jet.js"]) assert.ok(sw.includes(`rendu/${m}`), m);
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /id="rue-canvas"[^>]*width="1200" height="900"/);
  assert.ok(!/[📋🏠⚙]/u.test(html.match(/<header class="barre">[\s\S]*?<\/header>/)[0]), "icônes dessinées, plus d'émojis dans la barre");
});

test("haute pression 0.11.1 : éventail large qui suit le rayon de l'outil, nappe brillante, mousse qui fond", async () => {
  const { demiLargeur } = await import("../src/presentation/rendu/jet.js");
  assert.ok(demiLargeur(0, 24) >= 16, "compact : ≈ 3× l'ancien jet (5,5)");
  assert.ok(demiLargeur(2, 50) >= 36, "expert encore plus large");
  const eau = new EauHautePression();
  for (let i = 0; i < 40; i++) eau.emettre({ x: 200, y: 150, ox: 200, oy: 195 }, 1, 1, () => true, [90, 60, 35], .01, 36);
  assert.ok(eau.trainee.length > 0, "zone mouillée suivie");
  assert.ok(eau.liste.some(p => p.type === "mousse"), "paquets de mousse qui fondent");
  assert.ok(eau.liste.filter(p => p.type === "coulure").length >= 10, "coulures nombreuses");
});
