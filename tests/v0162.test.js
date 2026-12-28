// 0.16.2 : mise à jour garantie (bug de Jack du 28/12 : APK resté en 0.15 alors que la 0.16.1 était en ligne).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MAJ, versionDifferente, nouvelleVersionPrete, momentSur, peutRecharger, noterRechargement, lireJournal, doitVerifier, nomCache } from "../src/domain/maj.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("BUG 28/12 : une version différente sur le site est détectée (page restée ouverte en 0.15)", () => {
  assert.equal(versionDifferente("0.15.1+6f7983e", "0.16.1+594c003\n"), true);
  assert.equal(versionDifferente("0.16.2+abc1234", " 0.16.2+abc1234 \n"), false);
  // page de développement, réponse vide ou page d'erreur HTML : rien
  assert.equal(versionDifferente("__VERSION__", "0.16.2+abc"), false);
  assert.equal(versionDifferente("0.16.2+abc", ""), false);
  assert.equal(versionDifferente("0.16.2+abc", "<!DOCTYPE html><html>404</html>"), false);
});

test("nouvelle version prête seulement quand son cache existe et que plus rien ne s'installe", () => {
  const cible = "0.16.3+def";
  assert.equal(nomCache(cible), "a-neuf-0.16.3+def");
  assert.equal(nouvelleVersionPrete({ cible, caches: ["a-neuf-0.16.2+abc"] }), false);
  assert.equal(nouvelleVersionPrete({ cible, caches: ["a-neuf-0.16.3+def"], installation: true }), false);
  assert.equal(nouvelleVersionPrete({ cible, caches: ["a-neuf-0.16.3+def"], attente: true }), false);
  assert.equal(nouvelleVersionPrete({ cible, caches: ["a-neuf-0.16.3+def"] }), true);
});

test("jamais de rechargement sous les yeux du joueur hors écran titre ; toujours possible en arrière-plan", () => {
  assert.equal(momentSur({ vue: "titre", arrierePlan: false }), true);
  for (const vue of ["jeu", "bilan", "magasin", "collection", "rue"]) {
    assert.equal(momentSur({ vue, arrierePlan: false }), false, vue);
    assert.equal(momentSur({ vue, arrierePlan: true }), true, vue);
  }
});

test("garde-fou anti-boucle : au plus 2 rechargements par version visée sur 10 min", () => {
  let j = null; const t0 = 1_000_000;
  assert.ok(peutRecharger(j, "v2", t0)); j = noterRechargement(j, "v2", t0);
  assert.ok(peutRecharger(j, "v2", t0 + 1000)); j = noterRechargement(j, "v2", t0 + 1000);
  assert.equal(peutRecharger(j, "v2", t0 + 2000), false);
  assert.ok(peutRecharger(j, "v2", t0 + MAJ.fenetreMs + 1), "de nouveau permis après 10 min");
  assert.ok(peutRecharger(j, "v3", t0 + 3000), "une autre version visée repart à zéro");
  assert.deepEqual(lireJournal(JSON.stringify(j)), j);
  assert.equal(lireJournal("{pas du json"), null);
  assert.equal(lireJournal('{"cible":1}'), null);
});

test("vérifications réseau espacées (retours au premier plan rapprochés)", () => {
  assert.ok(doitVerifier(NaN, 0));
  assert.equal(doitVerifier(10_000, 10_000 + MAJ.ecartMinMs - 1), false);
  assert.ok(doitVerifier(10_000, 10_000 + MAJ.ecartMinMs));
  assert.ok(doitVerifier(10_000, 5_000), "horloge reculée : on vérifie");
});

test("la page vérifie au démarrage, au retour au premier plan et périodiquement, version.txt sans cache", () => {
  const maj = lire("src/presentation/ui/maj.js");
  assert.match(maj, /version\.txt\?t=\$\{/);
  assert.match(maj, /cache: 'no-store'/);
  assert.match(maj, /visibilitychange/);
  assert.match(maj, /setInterval\(/);
  assert.match(maj, /updateViaCache: 'none'/);
  assert.match(maj, /a-neuf-maj-geree/);
  const index = lire("index.html");
  assert.ok(index.includes('<script type="module" src="src/presentation/ui/maj.js"></script>'));
  assert.ok(!index.includes('navigator.serviceWorker.register'), "un seul enregistrement, dans maj.js");
});

test("le service worker laisse passer version.txt, prévient les pages et recharge les anciennes en arrière-plan", () => {
  const sw = lire("sw.js");
  assert.match(sw, /version\.txt'\)\) return;/);
  assert.match(sw, /a-neuf-nouvelle-version/);
  assert.match(sw, /visibilityState === 'hidden'/);
  assert.match(sw, /c\.navigate\(c\.url\)/);
  assert.match(sw, /self\.skipWaiting\(\)/);
  assert.match(sw, /self\.clients\.claim\(\)/);
  assert.match(sw, /'\.\/src\/domain\/maj\.js'/);
  assert.match(sw, /'\.\/src\/presentation\/ui\/maj\.js'/);
});

test("la partie est sauvegardée au passage en arrière-plan et à la fermeture de la page", () => {
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /musique\.suspendre\(\); sauver\(\); \}/);
  assert.match(app, /addEventListener\("pagehide", \(\) => sauver\(\)\)/);
});

test("version ≥ 0.16.2 (0.17.0 : n'importe quelle version suivante)", () => {
  const [a, b, c] = JSON.parse(lire("package.json")).version.split(".").map(Number);
  assert.ok(a > 0 || b > 16 || (b === 16 && c >= 2));
});

// ---------- 0.16.2 (2) : bug de Jack (Xiaomi) — le haut des pages passait sous la barre d'état Android ----------
import { margeSecoursHaut, BORDS } from "../src/domain/bords.js";

test("BUG barre d'état : marge de secours seulement sur Android bord à bord sans marge connue", () => {
  assert.equal(margeSecoursHaut({ android: true, hauteurFenetre: 915, hauteurEcran: 915, hautConnu: 0 }), BORDS.secoursHautPx);
  assert.ok(BORDS.secoursHautPx >= 28 && BORDS.secoursHautPx <= 32);
  assert.equal(margeSecoursHaut({ android: true, hauteurFenetre: 915, hauteurEcran: 915, hautConnu: 36 }), 0, "Capacitor/env() connus : pas de doublon");
  assert.equal(margeSecoursHaut({ android: true, hauteurFenetre: 851, hauteurEcran: 915, hautConnu: 0 }), 0, "fenêtre sous la barre (pas bord à bord)");
  assert.equal(margeSecoursHaut({ android: false, hauteurFenetre: 915, hauteurEcran: 915, hautConnu: 0 }), 0, "navigateur d'ordinateur");
  assert.equal(margeSecoursHaut({ android: true, hauteurFenetre: 0, hauteurEcran: 915, hautConnu: 0 }), 0);
});

test("BUG barre d'état : pages, en-têtes collants et fenêtres décalés de la zone sûre", () => {
  const css = lire("styles.css");
  assert.match(css, /--haut-sur: max\(var\(--safe-area-inset-top, 0px\), env\(safe-area-inset-top, 0px\), var\(--haut-secours, 0px\)\)/);
  assert.match(css, /\.app \{ min-height: 100dvh; padding: var\(--haut-sur\) var\(--droite-sur\) var\(--bas-sur\) var\(--gauche-sur\); \}/);
  assert.match(css, /position: sticky; top: var\(--haut-sur\)/);
  assert.match(css, /\.app::before \{[^}]*height: var\(--haut-sur\); background: var\(--noyer\)/);
  assert.match(css, /dialog:modal \{\s*inset: var\(--haut-sur\)/);
  assert.ok(!/env\(safe-area-inset-[a-z]+\)(?!, 0px)/.test(css), "plus d'env() seul : toujours via les variables --*-sur");
  assert.match(lire("index.html"), /viewport-fit=cover/);
  assert.ok(lire("index.html").includes('<script type="module" src="src/presentation/ui/bords.js"></script>'));
  const cap = JSON.parse(lire("capacitor.config.json"));
  assert.deepEqual(cap.plugins.SystemBars, { insetsHandling: "css", style: "DARK", initialViewportFitValueHint: "cover" });
});
