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

test("PWA : chemins relatifs (site sous /a/), version tamponnée, manifeste valide", () => {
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
  assert.ok(lire("scripts/apk-beta-config.js").includes("https://scuillerjack-oss.github.io/a/"));
});

test("service worker : réseau d'abord avec un délai maximum (~3 s) avant le cache", () => {
  const sw = lire("sw.js");
  const m = sw.match(/DELAI_RESEAU_MS = (\d+)/);
  assert.ok(m && Number(m[1]) <= 3000 && Number(m[1]) >= 1000);
  assert.ok(sw.includes("Promise.race"));
});
