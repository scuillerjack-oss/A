// 0.25.1 — Jack, 30/12 : « vérifie qu'il n'y ait pas de faute d'orthographe ou de petites erreurs qu'on aurait pu oublier ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DICTIONNAIRES, t, definirLangue, insecable, histoireObjet, nomObjetPhrase, nomNiveau } from "../src/domain/i18n.js";
import { IDS_PERMANENTS } from "../src/domain/objets.js";
import { IDS_INSTRUMENTS } from "../src/domain/instruments.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("accords : jamais de participe accordé au hasard après un nom variable (« Brosse rotative acheté »), jamais « (e) »", () => {
  for (const [cle, v] of Object.entries(DICTIONNAIRES.fr)) {
    if (typeof v !== "string") continue;
    assert.doesNotMatch(v, /\{(article|outil|nom|objet)\} (est )?(acheté|équipé|installé|choisi|déconseillé|incrusté|très)/, cle);
    assert.doesNotMatch(v, /\(e\)|\(s\)/, cle);
    assert.doesNotMatch(v, / {2}|'/, `${cle} : espace double ou apostrophe droite`);
  }
});

test("espaces insécables en français seulement", () => {
  definirLangue("fr");
  assert.equal(insecable("Dit : « oui » ! 100 %"), "Dit\u00a0: «\u00a0oui\u00a0»\u00a0! 100\u00a0%");
  assert.ok(t("rue.max").endsWith("\u00a0!"));
  assert.ok(histoireObjet("bocal").includes("\u00a0:"));
  definirLangue("en");
  assert.equal(insecable("a : b"), "a : b");
  definirLangue("fr");
});

test("fiche Google Play : les nombres annoncés sont ceux du jeu ; page de confidentialité sans note interne", () => {
  const fiche = lire("docs/fiche-play-store.md");
  assert.ok(fiche.includes(`${IDS_PERMANENTS.length} OBJETS`) && fiche.includes(`${IDS_PERMANENTS.length} ITEMS`));
  assert.ok(fiche.includes(`${IDS_INSTRUMENTS.length} OUTILS`) && fiche.includes(`among ${IDS_INSTRUMENTS.length}`));
  assert.doesNotMatch(lire("privacy.html"), /à compléter par|par Jack/i);
});

test("« Rien à faire ici » s'efface au geste utile suivant ; pourcentages écrits selon la langue", () => {
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /dataset\.rien && trait\.travail > \.01/);
  assert.equal(app.match(/pourcent\(/g).length, 2);
});

test("relecture : pas de « de Inès », noms propres gardés dans les phrases, « Étape suivante » jamais écrasé", () => {
  definirLangue("fr");
  assert.doesNotMatch(Object.values(DICTIONNAIRES.fr).join("|"), /\b(de|que|le|la) \{client\}/);
  assert.equal(nomObjetPhrase("pull"), "pull de Noël");
  definirLangue("en");
  assert.equal(nomObjetPhrase("persan"), "Persian rug");
  assert.notEqual(nomNiveau(3).toLowerCase(), "the shop", "à ne pas confondre avec le magasin");
  definirLangue("fr");
  assert.equal(lire("src/presentation/ui/app.js").match(/delete \$\("indice"\)\.dataset\.rien;/g).length, 6);
});
