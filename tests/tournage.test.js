// 0.10.0 : mode « tournage » caché (vidéos publicitaires, tools/videos/). Rien ne change pour le joueur :
// activé seulement par ?tournage=1 en bêta, absent du build Google Play, sauvegarde du joueur jamais touchée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const racine = new URL("..", import.meta.url).pathname;
const lire = f => readFileSync(join(racine, f), "utf8");

test("tournage : chargé seulement avec ?tournage=1 ET les outils de bêta (jamais par défaut)", () => {
  const app = lire("src/presentation/ui/app.js");
  const i = app.indexOf('import("./tournage.js")');
  assert.ok(i > 0, "import dynamique présent");
  assert.ok(!/^import .*tournage/m.test(app), "jamais importé statiquement");
  const garde = app.slice(app.lastIndexOf("if (", i), i);
  assert.ok(garde.includes("OUTILS_BETA") && garde.includes('get("tournage") === "1"'), garde);
  const bloc = app.slice(app.indexOf("/*TOURNAGE*/"), app.indexOf("/*/TOURNAGE*/"));
  assert.ok(bloc.indexOf("lectureSeule: true") > 0 && bloc.indexOf("lectureSeule: true") < bloc.indexOf('import("./tournage.js")'),
    "la sauvegarde du joueur est bloquée AVANT le chargement du module");
});

test("tournage : la page de jeu normale ne contient aucun élément du mode tournage", () => {
  assert.ok(!lire("index.html").includes("tournage"));
  assert.ok(!lire("styles.css").includes("tournage"));
});

test("tournage : totalement absent du build Google Play (module supprimé, retiré du cache hors ligne)", () => {
  const copie = mkdtempSync(join(tmpdir(), "a-neuf-tournage-"));
  for (const f of ["package.json", "index.html", "offline.html", "privacy.html", "sw.js", "manifest.webmanifest", "styles.css", "icons", "src", "scripts"]) {
    cpSync(join(racine, f), join(copie, f), { recursive: true });
  }
  try {
    execFileSync("node", ["scripts/build.js", "test"], { cwd: copie, env: { ...process.env, ANEUF_PLAY_BUILD: "1" }, stdio: "pipe" });
    assert.ok(!existsSync(join(copie, "dist/src/presentation/ui/tournage.js")), "module absent de l'AAB");
    const sw = readFileSync(join(copie, "dist/sw.js"), "utf8");
    assert.ok(!sw.includes("tournage"), "plus listé dans le cache hors ligne de l'AAB");
    const app = readFileSync(join(copie, "dist/src/presentation/ui/app.js"), "utf8");
    assert.ok(app.includes('const OUTILS_BETA = "non" !== "non"'), "garde désactivée dans l'AAB");
    assert.ok(!app.includes("tournage") && !app.includes("TOURNAGE"), "bloc tournage retiré de app.js dans l'AAB");
    // chaque fichier listé dans le cache de l'AAB existe (sinon l'installation hors ligne échouerait)
    for (const m of sw.matchAll(/'\.\/([^']+)'/g)) if (m[1]) assert.ok(existsSync(join(copie, "dist", m[1])), m[1]);
    execFileSync("node", ["scripts/build.js", "test"], { cwd: copie, env: { ...process.env, ANEUF_PLAY_BUILD: "" }, stdio: "pipe" });
    assert.ok(existsSync(join(copie, "dist/src/presentation/ui/tournage.js")), "présent sur le site de bêta");
  } finally {
    rmSync(copie, { recursive: true, force: true });
  }
});

test("tournage : le module ne touche à aucune règle du jeu (ni écriture de sauvegarde, ni stockage)", () => {
  const t = lire("src/presentation/ui/tournage.js");
  assert.ok(!t.includes("localStorage") && !/enregistrer\(/.test(t), "aucune écriture de sauvegarde");
  assert.ok(!t.includes("PUB.active"), "aucune pub");
});

test("vidéos : au moins 20 accroches FR/EN, objets existants, textes complets, vidéos non versionnées", async () => {
  const { OBJETS } = await import("../src/domain/objets.js");
  const d = JSON.parse(lire("tools/videos/accroches.json"));
  assert.ok(d.accroches.length >= 20);
  for (const a of d.accroches) {
    assert.ok(a.fr && a.en, JSON.stringify(a));
    assert.ok(a.fr.length <= 70 && a.en.length <= 70, `accroche trop longue pour l'écran : ${a.fr}`);
    for (const o of a.objets ?? []) assert.ok(OBJETS[o], `objet inconnu : ${o}`);
  }
  for (const l of ["fr", "en"]) {
    const t = d.textes[l];
    for (const o of ["aspirer", "produit", "frotter", "rincer", "secher"]) assert.ok(t.outils[o]);
    for (const k of ["aneuf", "rue", "rue_fin", "resultat", "petit"]) assert.ok(t[k]);
    assert.ok(t.appel.gratuit && t.appel.bientot && t.avant_apres.length === 2 && t.relance.length >= 1);
  }
  assert.ok(/^\/?videos\/?$/m.test(lire(".gitignore")), "videos/ dans .gitignore");
});

test("vidéos : la fin par défaut dit « Bientôt sur Google Play » (jamais « Gratuit » avant la sortie)", () => {
  const g = lire("tools/videos/generer.py");
  assert.match(g, /"--appel", choices=\[[^\]]*\], default="bientot"/);
  assert.ok(!/default="gratuit"/.test(g));
});

// 0.12.0 (vidéos v2, retour de Jack : « on loupe des endroits », « les diagonales sont parfaites »)
test("vidéos v2 : gestes humains et couverture complète (aucune cellule sale oubliée, simulation de la règle du jeu)", () => {
  const sortie = execFileSync("python3", ["-I", join(racine, "tools/videos/verifier_gestes.py")], { encoding: "utf8" });
  const lignes = sortie.trim().split("\n").map(l => JSON.parse(l));
  assert.ok(lignes.length >= 46, "toutes les vérifications ont tourné");
  for (const l of lignes) assert.ok(l.ok, JSON.stringify(l));
});

test("vidéos v2 : 60 i/s, plus de rond de doigt, sons recalés sur les accélérés, option --theme, carte de saleté du jeu", () => {
  const g = lire("tools/videos/generer.py");
  assert.match(g, /"--fps", type=int, choices=\[30, 60\], default=60/);
  assert.ok(g.includes('"--theme"') && g.includes("saint-valentin"));
  assert.ok(!g.includes("__tournage.doigt("), "plus de rond de doigt dessiné par-dessus le jeu");
  assert.ok(g.includes("__tournage.carte(") && g.includes("__tournage.peindre()"));
  // bug trouvé pendant les itérations : la capture CDP brute sortait du 360 × 640 au lieu de 1080 × 1920
  assert.ok(!g.includes("Page.captureScreenshot") && g.includes('self.page.screenshot(type="jpeg"'), "capture en vrais pixels de l'appareil");
  const t = lire("src/presentation/ui/tournage.js");
  for (const f of ["imageParImage(", "peindre()", "camera(", "carte(", "doigtPour(", "finAnimer("]) assert.ok(t.includes(f), f);
  const d = JSON.parse(lire("tools/videos/accroches.json"));
  assert.ok(d.accroches_saint_valentin.length >= 5);
  for (const a of d.accroches_saint_valentin) assert.ok(a.fr && a.en && a.fr.length <= 70 && a.en.length <= 70, JSON.stringify(a));
});

test("0.14.0 : resteCellule (domaine) suit les règles du jeu : plancher incrusté si la brosse est trop faible", async () => {
  const { creerSurface, resteCellule, rendreTenace, COUVERTURE_VISEE } = await import("../src/domain/surface.js");
  const s = creerSurface("canard", 3, true, { niveau: 5 });
  const c = s.cellules[Math.floor(s.cellules.length / 2)];
  assert.equal(resteCellule(s, "aspirer", c), c.poussiere);
  assert.equal(resteCellule(s, "produit", c), COUVERTURE_VISEE);
  assert.equal(resteCellule(s, "rincer", c), 0);
  rendreTenace(s, 2);
  assert.ok(Math.abs(resteCellule(s, "frotter", c, 0) - (c.tache - c.incruste)) < 1e-9, "brosse trop faible : le plancher ne compte pas");
  assert.equal(resteCellule(s, "frotter", c, 2), c.tache);
});

test("0.14.0 : le calque de montage ne réécrit pas le DOM à chaque image (texte manquant sur des captures de fin)", () => {
  const t = lire("src/presentation/ui/tournage.js");
  assert.ok(t.includes("el.dataset.h !== html") && t.includes("const changer = (el, prop, v)"), "réécriture seulement si le texte change");
  assert.ok(t.includes("fondFlou(") && t.includes("resteCellule("), "fond flou et règle du domaine");
});
