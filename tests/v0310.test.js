// 0.31.0 : écarts trouvés par l'audit avant la grande bêta. Scénarios complets joués dans un Chrome mobile simulé.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const app = lire("src/presentation/ui/app.js"), html = lire("index.html"), css = lire("styles.css");

test("appli ouverte à minuit : le décor de l'événement commence et s'arrête sans relancer le jeu", () => {
  const suivre = app.slice(app.indexOf("function suivreEvenement()"), app.indexOf("function suivreEvenement()") + 420);
  assert.match(suivre, /evenementActif\(\)\?\.id \?\? null\) === \(document\.documentElement\.dataset\.evenement \?\? null\)/);
  assert.match(suivre, /appliquerHabillage\(/);
  assert.match(app, /if \(!document\.hidden\) suivreEvenement\(\)/, "au retour dans l'appli");
  assert.match(app, /suivreEvenement\(\);\s*if \(change\) avalerClicFantome/, "à chaque changement d'écran");
});

test("astuce « Haute pression » : seulement quand c'est cet outil qui est en main (pas la douchette)", () => {
  assert.match(app, /pas\("pression"\) && selection === "rincer" && instrumentChoisi\(etat, "rincer"\) === "haute-pression"/);
});

test("un seul message à la fois : commande du jour écrite dans le bilan, merci du consentement jamais avec une bulle", () => {
  assert.doesNotMatch(app, /toast\(t\("bilan\.jour"/);
  assert.match(html, /id="bilan-jour"/);
  assert.match(app, /\$\("bilan-jour"\)\.hidden = !b\.bonusJour/);
  assert.match(app, /if \(!etapeTutoCourante\) toast\(accepte/);
});

test("crasse incrustée en paysage : les trois boutons tiennent dans le plateau", () => {
  assert.match(css, /orientation: landscape\) and \(max-width: 960px\), \(max-width: 340px\) \{[\s\S]*?\.alerte-actions \.bouton \{ flex: 1 1 0; min-width: min-content;/);
});

test("dessins : aucune marque réelle écrite sur un objet (la malle portait le nom d'une compagnie maritime)", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const dossier = new URL("../src/presentation/rendu/", import.meta.url);
  for (const f of readdirSync(dossier)) assert.doesNotMatch(readFileSync(new URL(f, dossier), "utf8"), /cunard|nike|adidas|vespa|gibson|singer|vuitton|chanel|lego|sony|nintendo|polaroid|kodak|moulinex|bialetti/i, f);
});

test("collection : seules les vignettes proches de l'écran sont peintes (100 objets), silhouettes simples pour les inconnus", () => {
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /new IntersectionObserver/);
  // 0.31.4 : la silhouette est tracée pour tous, tout de suite ; un objet inconnu n'est jamais envoyé à la peinture détaillée
  assert.match(app, /g\.fill\(cheminObjet\(id\), "evenodd"\);\s*if \(!fiche\) \{[^}]*\} else if \(guetteur\)/);
});

test("politique de confidentialité accessible dans l'appli Google Play (réglages, hors blocs de bêta), avec un retour au jeu", () => {
  const html = lire("index.html").replace(/<!--BETA-->[\s\S]*?<!--\/BETA-->/g, "");
  assert.match(html, /id="r-confidentialite" href="privacy\.html"/);
  assert.match(lire("privacy.html"), /<a href="index\.html">/);
});

test("confidentialité : lisible hors ligne, et sans mention de la bêta dans la version Google Play", () => {
  const sw = lire("sw.js");
  assert.ok(sw.includes("'./privacy.html'") && sw.indexOf("endsWith('/privacy.html')") < sw.indexOf("req.mode === 'navigate'"));
  assert.doesNotMatch(lire("privacy.html").replace(/<!--BETA-->[\s\S]*?<!--\/BETA-->/g, ""), /bêta|beta/i);
  assert.match(lire("scripts/build.js"), /confPath/);
});
