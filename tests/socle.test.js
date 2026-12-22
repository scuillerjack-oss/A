import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const racine = new URL("..", import.meta.url).pathname;
const lire = f => readFileSync(join(racine, f), "utf8");
function fichiers(dossier) {
  return readdirSync(join(racine, dossier)).flatMap(n => {
    const p = join(dossier, n);
    return statSync(join(racine, p)).isDirectory() ? fichiers(p) : [p];
  });
}

test("chaque module de src/ est dans le cache hors ligne (sw.js), et inversement", () => {
  const sw = lire("sw.js");
  const listes = [...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]).filter(Boolean);
  for (const f of fichiers("src")) assert.ok(listes.includes(f), `${f} absent de sw.js`);
  for (const f of listes) assert.ok(existsSync(join(racine, f)), `${f} listé mais introuvable`);
});

test("PWA : chemins relatifs (site sous /A/), version tamponnée, manifeste valide", () => {
  const html = lire("index.html");
  assert.ok(html.includes("__VERSION__"));
  assert.ok(lire("sw.js").includes("__VERSION__"));
  assert.ok(!/(src|href)="\//.test(html), "aucun chemin absolu");
  const m = JSON.parse(lire("manifest.webmanifest"));
  assert.equal(m.start_url.startsWith("./"), true);
  for (const i of m.icons) assert.ok(existsSync(join(racine, i.src)));
});

test("aucune clé secrète dans le dépôt (seule la clé de débogage publique)", () => {
  const cles = fichiers(".").filter(f => !f.includes("node_modules") && !f.startsWith(".git/") && /\.(keystore|jks|p12|pem|key)$/.test(f));
  assert.deepEqual(cles, ["android-debug/aneuf-debug.keystore"]);
});

test("l'APK de bêta pointe sur le site GitHub Pages du dépôt « a »", () => {
  assert.ok(lire("scripts/apk-beta-config.js").includes("https://scuillerjack-oss.github.io/A/"));
});

test("service worker : délai de 3 s pour les pages seulement, fichiers servis depuis le cache de leur version", () => {
  const sw = lire("sw.js");
  const m = sw.match(/DELAI_RESEAU_MS = (\d+)/);
  assert.ok(m && Number(m[1]) <= 3000 && Number(m[1]) >= 1000);
  assert.ok(sw.includes("req.mode === 'navigate'"));
  assert.ok(sw.includes("const VERSION = '__VERSION__'"));
  // la page publiée porte sa version, comparée par le service worker
  assert.ok(lire("index.html").includes('<meta name="a-neuf-version" content="__VERSION__">'));
  // l'ancienne pratique (cache rempli page par page, toutes versions mélangées) a disparu
  assert.ok(!sw.includes("c.put(e.request"));
});

test("AAB Google Play : jeu embarqué, signé seulement avec les secrets, targetSdk vérifié", () => {
  const aab = lire(".github/workflows/android-aab.yml");
  assert.ok(!aab.includes("node scripts/apk-beta-config.js"), "l'AAB ne charge pas le jeu depuis le site");
  assert.ok(aab.includes("secrets.PLAY_UPLOAD_KEYSTORE_BASE64"));
  assert.ok(aab.includes("ANEUF_AAB_NON_SIGNE"));
  assert.ok(aab.includes("bundleRelease"));
  assert.ok(/TARGET_SDK_MINIMUM = (3[5-9]|[4-9]\d)/.test(lire("scripts/android-prepare.js")));
});

test("politique de confidentialité publiée sur le site, fiche Play prête", () => {
  const html = lire("privacy.html");
  assert.ok(html.includes("ne collecte aucune donnée personnelle"));
  assert.ok(!/_\[|\]_/.test(html), "italiques bien converties");
  assert.ok(lire("scripts/build.js").includes("'privacy.html'"));
  const fiche = lire("docs/fiche-play-store.md");
  const courte = fiche.match(/`(Nettoie[^`]+)`/)[1];
  assert.ok([...courte].length <= 80, `description courte : ${[...courte].length} caractères`);
});

test("contact et adresse de la politique de confidentialité cohérents avec le site de bêta", async () => {
  const email = "scuillerjack@gmail.com";
  for (const f of ["privacy.html", "docs/politique-confidentialite.md", "docs/fiche-play-store.md"]) {
    assert.ok(lire(f).includes(email), `${f} sans l'e-mail de contact`);
    assert.ok(!lire(f).includes("[e-mail"), `${f} : e-mail encore à compléter`);
  }
  const beta = lire("scripts/apk-beta-config.js").match(/BETA_URL = '([^']+)'/)[1];
  assert.ok(lire("docs/fiche-play-store.md").includes(`${beta}privacy.html`));
});

test("déploiement : message clair si GitHub Pages n'est pas activé", () => {
  const d = lire(".github/workflows/deploy.yml");
  assert.ok(d.includes("continue-on-error: true") && d.includes("GitHub Pages non activé"));
});

test("adresse du site = nom réel du dépôt (A, majuscule) ; aucun chemin /a/ en dur dans le jeu", () => {
  const beta = lire("scripts/apk-beta-config.js").match(/BETA_URL = '([^']+)'/)[1];
  assert.equal(beta, "https://scuillerjack-oss.github.io/A/");
  for (const f of ["README.md", "CLAUDE.md", "docs/fiche-play-store.md", "docs/politique-confidentialite.md"]) {
    assert.ok(!lire(f).includes("github.io/a/"), `${f} contient encore github.io/a/`);
  }
  for (const f of ["index.html", "sw.js", "manifest.webmanifest", "privacy.html", "offline.html", ...fichiers("src")]) {
    assert.ok(!/["'(]\/a\//.test(lire(f)), `${f} : chemin /a/ en dur`);
  }
});

test("compteur de fluidité : présent en bêta, totalement absent du build Google Play", async () => {
  const { execFileSync } = await import("node:child_process");
  const { mkdtempSync, cpSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  // build Google Play dans une copie temporaire du dépôt (ne touche pas dist/ du dépôt)
  const copie = mkdtempSync(join(tmpdir(), "a-neuf-play-"));
  for (const f of ["package.json", "index.html", "offline.html", "privacy.html", "sw.js", "manifest.webmanifest", "styles.css", "icons", "src", "scripts"]) {
    cpSync(join(racine, f), join(copie, f), { recursive: true });
  }
  try {
    execFileSync("node", ["scripts/build.js", "test"], { cwd: copie, env: { ...process.env, ANEUF_PLAY_BUILD: "1" }, stdio: "pipe" });
    const html = readFileSync(join(copie, "dist/index.html"), "utf8");
    const app = readFileSync(join(copie, "dist/src/presentation/ui/app.js"), "utf8");
    assert.ok(!html.includes("r-fps") && !html.includes("fluidité"), "pas d'interrupteur dans l'AAB");
    assert.ok(!html.includes("BÊTA"));
    assert.ok(!html.includes('id="pub-test"') && !html.includes('id="doubler"') && !html.includes('id="r-sans-pub"'),
      "aucune pub ni achat de TEST dans l'AAB (rien de réel n'est branché)");
    assert.ok(app.includes('const OUTILS_BETA = "non" !== "non"'), "5 appuis et ?fps=1 désactivés dans l'AAB");
    execFileSync("node", ["scripts/build.js", "test"], { cwd: copie, env: { ...process.env, ANEUF_PLAY_BUILD: "" }, stdio: "pipe" });
    assert.ok(readFileSync(join(copie, "dist/index.html"), "utf8").includes('id="r-fps"'), "interrupteur présent en bêta");
  } finally {
    rmSync(copie, { recursive: true, force: true });
  }
});

test("plus aucun « essuyer » dans les textes visibles (l'outil est devenu le nettoyeur haute pression)", async () => {
  const { ETAPES, MATERIEL } = await import("../src/domain/outils.js");
  const textes = [...Object.values(ETAPES).flatMap(e => [e.nom, e.verbe, e.aide]),
    ...Object.values(MATERIEL).flat().flatMap(a => [a.nom, a.effet]),
    lire("index.html"), lire("docs/fiche-play-store.md")];
  for (const t of textes) assert.ok(!/essui|essuy/i.test(t), t.slice(0, 80));
  // les textes du tutoriel (app.js) non plus
  const app = lire("src/presentation/ui/app.js");
  assert.ok(!/["'`][^"'`]*(essui|essuy)[^"'`]*["'`]/i.test(app));
});
