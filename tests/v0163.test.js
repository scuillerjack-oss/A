// 0.16.3 : identifiant Google Play fr.jsgames.aneuf (APK de bêta inchangé), garde-fous de la mise à jour, reprise.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAJ, peutRecharger, noterRechargement, lireJournal, noterReprise, doitReprendre } from "../src/domain/maj.js";
import { ID_GOOGLE_PLAY, ID_BETA, identifiantAttendu } from "../scripts/identifiants-appli.js";

const racine = new URL("../", import.meta.url).pathname;
const lire = f => readFileSync(join(racine, f), "utf8");

test("identifiants : AAB Google Play = fr.jsgames.aneuf, APK de bêta = io.github.scuillerjackoss.aneuf", () => {
  assert.equal(ID_GOOGLE_PLAY, "fr.jsgames.aneuf");
  assert.equal(ID_BETA, "io.github.scuillerjackoss.aneuf", "la bêta garde son identifiant (sauvegarde de Jack)");
  assert.match(ID_GOOGLE_PLAY, /^fr\.jsgames\.[a-z0-9]+$/, "règle du studio fr.jsgames.<nom-du-jeu>");
  const cap = JSON.parse(lire("capacitor.config.json"));
  assert.equal(cap.appId, ID_GOOGLE_PLAY, "config de base (AAB, jeu embarqué)");
  assert.equal(cap.server.url, undefined, "la config de base n'est pas celle de la bêta");
  assert.equal(identifiantAttendu(cap), ID_GOOGLE_PLAY);
  assert.equal(identifiantAttendu({ ...cap, server: { url: "https://scuillerjack-oss.github.io/A/" } }), ID_BETA);
});

test("apk-beta-config.js remet l'identifiant de bêta ; l'AAB ne le touche pas", () => {
  const copie = mkdtempSync(join(tmpdir(), "aneuf-id-"));
  try {
    cpSync(join(racine, "capacitor.config.json"), join(copie, "capacitor.config.json"));
    cpSync(join(racine, "scripts"), join(copie, "scripts"), { recursive: true });
    cpSync(join(racine, "package.json"), join(copie, "package.json"));
    execFileSync("node", [join(copie, "scripts/apk-beta-config.js")], { cwd: copie, stdio: "pipe" });
    const cfg = JSON.parse(readFileSync(join(copie, "capacitor.config.json"), "utf8"));
    assert.equal(cfg.appId, ID_BETA);
    assert.equal(cfg.server.url, "https://scuillerjack-oss.github.io/A/");
    assert.equal(identifiantAttendu(cfg), ID_BETA);
  } finally { rmSync(copie, { recursive: true, force: true }); }
});

test("workflows : chaque build vérifie son identifiant (préparation et fichier final)", () => {
  const aab = lire(".github/workflows/android-aab.yml"), apk = lire(".github/workflows/android-apk.yml");
  assert.ok(aab.includes("ANEUF_ID_ATTENDU: fr.jsgames.aneuf"));
  assert.ok(aab.includes("base/manifest/AndroidManifest.xml") && aab.includes("grep -aq 'fr.jsgames.aneuf'"));
  assert.ok(!aab.includes("node scripts/apk-beta-config.js"), "l'AAB garde la config de base (fr.jsgames.aneuf)");
  assert.ok(apk.includes("ANEUF_ID_ATTENDU: io.github.scuillerjackoss.aneuf"));
  assert.ok(apk.includes("package: name='io.github.scuillerjackoss.aneuf'"));
  assert.ok(apk.indexOf("node scripts/apk-beta-config.js") < apk.indexOf("\n          npx cap add android"), "identifiant de bêta posé avant la génération");
  const prep = lire("scripts/android-prepare.js");
  assert.ok(prep.includes("identifiantAttendu") && prep.includes("applicationId") && prep.includes("namespace"));
  assert.ok(lire("docs/fiche-play-store.md").includes("`fr.jsgames.aneuf`"));
  assert.ok(lire("CLAUDE.md").includes("`fr.jsgames.<nom-du-jeu>` pour tous les jeux publiés"));
});

test("relecture 0.16.2 : moment sûr revérifié APRÈS la préparation asynchrone, avant de recharger", () => {
  const maj = lire("src/presentation/ui/maj.js");
  const corps = maj.slice(maj.indexOf("async function appliquer"), maj.indexOf("async function verifier"));
  const iPrete = corps.indexOf("await prete()");
  assert.ok(iPrete > 0);
  const apres = corps.slice(iPrete);
  assert.ok(/momentSur\(/.test(apres), "momentSur après await prete()");
  assert.ok(apres.indexOf("momentSur(") < apres.indexOf("location.reload()"));
});

test("relecture 0.16.2 : au plus 3 rechargements par 10 min, toutes versions confondues", () => {
  assert.equal(MAJ.maxRechargementsTotal, 3);
  let j = null, t = 1_000_000;
  // versions qui alternent : le plafond par version (2) ne bloquerait jamais
  for (const [i, v] of ["a", "b", "c"].entries()) {
    assert.equal(peutRecharger(j, v, t + i * 1000), true, `rechargement ${i + 1}`);
    j = lireJournal(JSON.stringify(noterRechargement(j, v, t + i * 1000)));
  }
  assert.equal(peutRecharger(j, "d", t + 5000), false, "4e version en moins de 10 min : bloqué");
  assert.equal(peutRecharger(j, "a", t + 5000), false);
  assert.equal(peutRecharger(j, "d", t + MAJ.fenetreMs + 1000), true, "10 min plus tard : de nouveau permis");
  // plafond par version toujours là
  let k = noterRechargement(noterRechargement(null, "x", t), "x", t + 1);
  assert.equal(peutRecharger(k, "x", t + 2), false);
  // journal 0.16.2 (sans historique) toujours lu ; horloge reculée : pas de blocage éternel
  assert.deepEqual(lireJournal(JSON.stringify({ cible: "x", n: 1, t })).h, []);
  assert.equal(peutRecharger({ cible: "y", n: 0, t, h: [t + 9e9, t + 9e9, t + 9e9] }, "z", t), true);
});

test("reprise : rechargé en arrière-plan pendant une partie → l'atelier se rouvre, pas l'écran titre", () => {
  const t = 5_000_000;
  assert.equal(noterReprise("titre", t), null, "déjà sur l'écran titre : rien à reprendre");
  const n = noterReprise("jeu", t);
  assert.equal(doitReprendre(n, t + 60_000), true);
  assert.equal(doitReprendre(noterReprise("magasin", t), t + 1), true);
  assert.equal(doitReprendre(n, t + MAJ.repriseMs + 1), false, "trop ancien");
  assert.equal(doitReprendre(n, t - 1), false, "horloge reculée");
  for (const x of [null, "", "{", "null", '{"vue":"titre","t":1}']) assert.equal(doitReprendre(x, t), false);
  const maj = lire("src/presentation/ui/maj.js"), app = lire("src/presentation/ui/app.js");
  assert.ok(maj.includes("sessionStorage.setItem(MAJ.cleReprise"));
  assert.ok(maj.indexOf("sessionStorage.setItem(MAJ.cleReprise") < maj.indexOf("location.reload()"));
  // lu une seule fois (effacé aussitôt), en toute fin d'app.js (tout est initialisé)
  assert.ok(app.includes("sessionStorage.removeItem(MAJ.cleReprise)"));
  assert.ok(app.lastIndexOf("reprendreApresMaj") > app.lastIndexOf("window.__aNeuf"));
});

test("version ≥ 0.16.3", () => {
  const [a, b, c] = JSON.parse(lire("package.json")).version.split(".").map(Number);
  assert.ok(a > 0 || b > 16 || (b === 16 && c >= 3));
});
