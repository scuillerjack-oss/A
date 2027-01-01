// 0.31.3 : première vidéo de la grande bêta (étape pas finie, poêle mouillée, qualité baissée à tort).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

globalThis.Path2D ??= class { addPath() {} }; // faux navigateur minimal
const { Scene, LENT_MS } = await import("../src/presentation/ui/scene.js");
const { couleursPour, COULEURS_SALETE } = await import("../src/presentation/rendu/salissures.js");

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
function banc(auto = true) {
  const s = Object.create(Scene.prototype);
  Object.assign(s, { o: { qualiteAuto: () => auto }, mesuresFps: [], imagesGeste: 0, qualite: "haute", regler({ qualite }) { this.qualite = qualite; } });
  s.gesteDe = (n, dt, pause = 0) => { s.imagesGeste = 0; if (pause) s.mesurerFps(pause); else s.imagesGeste = 1; for (let i = 0; i < n; i++) s.mesurerFps(dt); s.alleger(); };
  return s;
}

test("qualité : des pauses entre les gestes ne la font jamais baisser", () => {
  const s = banc();
  for (let k = 0; k < 40; k++) s.gesteDe(30, 8.3, 3000);
  assert.equal(s.qualite, "haute");
});

test("qualité : un à-coup isolé ou une seule série lente ne compte pas", () => {
  const s = banc();
  for (let k = 0; k < 6; k++) { s.gesteDe(80, 16); s.gesteDe(10, 300); }
  s.gesteDe(90, 50); s.gesteDe(90, 16); s.gesteDe(90, 50);
  assert.equal(s.qualite, "haute");
});

test("qualité : téléphone vraiment lent → un seul cran, doigt levé ; jamais si le joueur a choisi", () => {
  const s = banc();
  s.imagesGeste = 1;
  for (let i = 0; i < 400; i++) s.mesurerFps(LENT_MS + 20);
  assert.equal(s.qualite, "haute", "rien pendant le geste");
  s.alleger();
  assert.equal(s.qualite, "moyenne");
  for (let k = 0; k < 10; k++) s.gesteDe(90, 80);
  assert.equal(s.qualite, "moyenne", "pas plus bas tout seul");
  const fixe = banc(false);
  for (let k = 0; k < 10; k++) fixe.gesteDe(90, 80);
  assert.equal(fixe.qualite, "haute");
});

test("qualité : aucun message, et le réglage « Moyenne » est gardé", async () => {
  assert.ok(!/onQualiteReduite/.test(lire("src/presentation/ui/app.js") + lire("src/presentation/ui/scene.js")));
  assert.ok(/<option value="moyenne"/.test(lire("index.html")));
  assert.ok(/"moyenne"/.test(lire("src/domain/sauvegarde.js")));
});

test("objet noir : crasse, poussière plus claires ; objet normal : couleurs inchangées", () => {
  for (const type of Object.keys(COULEURS_SALETE)) assert.equal(couleursPour(type, 0), COULEURS_SALETE[type]);
  const lum = ([r, g, b]) => .3 * r + .59 * g + .11 * b;
  assert.ok(lum(couleursPour("graisse", 1).tache) > lum(COULEURS_SALETE.graisse.tache) + 40);
  assert.ok(lum(couleursPour("suie", 1).poussiere) > 110);
});
