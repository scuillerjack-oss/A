// 0.28.1 : studio vidéo de la bêta (n'importe quel niveau d'atelier) et Pack Prestige gratuit à tester.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { partieStudio } from "../src/presentation/ui/studio-video.js";
import { commandeEnCours, materielManquant, commandeSuivante } from "../src/domain/partie.js";
import { agrandir } from "../src/domain/boutique.js";
import { instrument } from "../src/domain/instruments.js";
import { niveauPalier, OUTILS } from "../src/domain/outils.js";

const racine = new URL("..", import.meta.url).pathname;
const lire = f => readFileSync(join(racine, f), "utf8");

test("studio vidéo : les 5 niveaux d'atelier, avec le matériel de ce niveau et rien de plus", () => {
  for (let n = 1; n <= 5; n++) {
    const e = partieStudio(n);
    assert.equal(e.boutique, n);
    for (const o of OUTILS) {
      assert.ok(e.possedes[o].every(i => niveauPalier(o, i) <= n), `gammes ${o}`);
      assert.ok(e.instruments[o].every(id => instrument(id).atelier <= n), `outils ${o}`);
    }
    assert.ok(!materielManquant(e), "la commande est toujours faisable");
    assert.ok(e.objets.every(s => !e.collection[s.id]), "objets jamais nettoyés");
    assert.ok(commandeEnCours(e).prix > 0);
    e.livree = true; commandeSuivante(e); // on peut enchaîner les commandes
    assert.ok(e.objets.length);
    if (n < 5) assert.ok(agrandir(e).ok, "de quoi filmer l'agrandissement");
  }
});

test("studio vidéo : objet choisi, et valeurs bizarres sans erreur", () => {
  assert.deepEqual(partieStudio(3, "licorne").objets.map(s => s.id), ["licorne"]);
  assert.equal(partieStudio("9").boutique, 5);
  assert.equal(partieStudio(undefined, "inconnu").boutique, 1);
});

test("studio vidéo : la sauvegarde est bloquée AVANT de remplacer la partie", () => {
  const app = lire("src/presentation/ui/app.js");
  const bloc = app.slice(app.indexOf("filmer: partie =>"));
  assert.ok(bloc.indexOf("!sauver()") < bloc.indexOf("lectureSeule: true") && bloc.indexOf("lectureSeule: true") < bloc.indexOf("etat = partie"));
  assert.ok(!/localStorage|enregistrer\(/.test(lire("src/presentation/ui/studio-video.js")));
});

test("studio vidéo et pack de test : absents du build Google Play", () => {
  const copie = mkdtempSync(join(tmpdir(), "a-neuf-studio-"));
  for (const f of ["package.json", "index.html", "offline.html", "privacy.html", "sw.js", "manifest.webmanifest", "styles.css", "icons", "src", "scripts"]) cpSync(join(racine, f), join(copie, f), { recursive: true });
  try {
    execFileSync("node", ["scripts/build.js", "test"], { cwd: copie, env: { ...process.env, ANEUF_PLAY_BUILD: "1" }, stdio: "pipe" });
    const d = f => readFileSync(join(copie, "dist", f), "utf8");
    assert.ok(!existsSync(join(copie, "dist/src/presentation/ui/studio-video.js")));
    assert.ok(!d("src/presentation/ui/app.js").includes("studio-video") && !d("src/presentation/ui/app.js").includes("studioActif"));
    assert.ok(!d("sw.js").includes("studio-video") && !d("index.html").includes("r-sans-pub"));
  } finally { rmSync(copie, { recursive: true, force: true }); }
});

test("bilan : l'image « avant » a la même saleté que l'objet reçu (niveau d'atelier compris)", async () => {
  const { creerSurface } = await import("../src/domain/surface.js");
  const { graineObjet } = await import("../src/domain/commandes.js");
  for (let n = 1; n <= 5; n++) {
    const e = partieStudio(n, "licorne");
    assert.deepEqual(creerSurface("licorne", graineObjet(e.numero, 0), true, { niveau: e.boutiqueCommande }).cellules, e.objets[0].cellules);
  }
  assert.match(lire("src/presentation/ui/app.js"), /graineObjet\(etat\.numero, objetBilan\), !c\.guidee,\s*\{ niveau: c\.guidee \? 1 : etat\.boutiqueCommande/);
});
