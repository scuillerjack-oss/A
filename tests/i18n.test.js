// 0.9.0 : traduction anglaise. Toutes les clés existent dans les deux langues, toutes les données du jeu sont
// traduites, la langue suit le téléphone, et AUCUN texte visible n'est écrit en dur dans l'interface.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { FR } from "../src/domain/textes-fr.js";
import { EN, DONNEES_EN } from "../src/domain/textes-en.js";
import {
  t, definirLangue, langueDuTelephone, langueEffective, nomObjet, histoireObjet, nomMatiere, nomEtape, aideEtape,
  nomArticle, effetArticle, nomNiveau, texteNiveau, nomAmelioration, nomDecoration, texteMission, traduireProbleme
} from "../src/domain/i18n.js";
import { OBJETS } from "../src/domain/objets.js";
import { MATIERES } from "../src/domain/matieres.js";
import { ETAPES, MATERIEL, OUTILS } from "../src/domain/outils.js";
import { AMELIORATIONS } from "../src/domain/atelier.js";
import { DECORATIONS } from "../src/domain/decorations.js";
import { missionsDuJour } from "../src/domain/journalier.js";
import { creerSurface, mesurer } from "../src/domain/surface.js";

const racine = new URL("..", import.meta.url).pathname;
const lire = f => readFileSync(join(racine, f), "utf8");
const params = v => (typeof v === "function" ? "fonction" : [...v.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(","));

test("i18n : mêmes clés et mêmes paramètres en français et en anglais", () => {
  assert.deepEqual(Object.keys(EN).sort(), Object.keys(FR).sort());
  for (const k of Object.keys(FR)) assert.equal(params(EN[k]), params(FR[k]), k);
  for (const k of Object.keys(EN)) assert.ok(typeof EN[k] === "function" || EN[k].trim() || k === "titre.dev", `${k} vide`);
});

test("i18n : langue du téléphone (français si français, anglais sinon), choix des réglages prioritaire", () => {
  assert.equal(langueDuTelephone(["fr-FR", "en-US"]), "fr");
  assert.equal(langueDuTelephone(["fr"]), "fr");
  assert.equal(langueDuTelephone(["fr-CA"]), "fr");
  assert.equal(langueDuTelephone(["en-GB"]), "en");
  assert.equal(langueDuTelephone(["de-DE", "fr-FR"]), "en", "la langue principale décide");
  assert.equal(langueDuTelephone(["es"]), "en");
  assert.equal(langueDuTelephone([]), "fr", "inconnue : français (langue d'origine)");
  assert.equal(langueEffective("auto", ["en-US"]), "en");
  assert.equal(langueEffective("fr", ["en-US"]), "fr");
  assert.equal(langueEffective("en", ["fr-FR"]), "en");
  assert.equal(definirLangue("xx"), "fr");
});

test("i18n : toutes les données du jeu sont traduites en anglais (objets, matières, outils, matériel, niveaux, atelier, rue)", () => {
  assert.deepEqual(Object.keys(DONNEES_EN.objets).sort(), Object.keys(OBJETS).sort());
  for (const [id, [nom, histoire]] of Object.entries(DONNEES_EN.objets)) assert.ok(nom && histoire.length > 20, id);
  assert.deepEqual(Object.keys(DONNEES_EN.matieres).sort(), Object.keys(MATIERES).sort());
  assert.deepEqual(Object.keys(DONNEES_EN.etapes).sort(), Object.keys(ETAPES).sort());
  for (const o of OUTILS) assert.equal(DONNEES_EN.materiel[o].length, MATERIEL[o].length, o);
  assert.deepEqual(Object.keys(DONNEES_EN.niveaux), ["1", "2", "3", "4", "5"]);
  assert.deepEqual(Object.keys(DONNEES_EN.ameliorations).sort(), AMELIORATIONS.map(a => a.id).sort());
  assert.deepEqual(Object.keys(DONNEES_EN.decorations).sort(), DECORATIONS.map(d => d.id).sort());
  definirLangue("en");
  try {
    assert.equal(nomObjet("paillasson"), "Doormat");
    assert.equal(nomMatiere("metal"), "Metal");
    assert.equal(nomEtape("rincer"), "Rinse");
    assert.ok(aideEtape("secher").startsWith("Dry"));
    assert.equal(nomArticle("frotter", 2), "Expert brushes");
    assert.ok(effetArticle("produit", 1).includes("3.1"));
    assert.equal(nomNiveau(5), "The flagship store");
    assert.ok(texteNiveau(1).length > 10);
    assert.equal(nomAmelioration("radio"), "Vintage radio");
    assert.equal(nomDecoration("chat"), "The workshop cat");
    assert.equal(t("jeu.commande", { n: 3 }), "Order 3");
    assert.equal(t("bilan.etoiles", { n: 1 }), "1 star out of 3");
    assert.equal(t("bilan.etoiles", { n: 3 }), "3 stars out of 3");
  } finally { definirLangue("fr"); }
  // en français : lu dans les fiches (source unique)
  assert.equal(nomObjet("horloge"), OBJETS.horloge.nom);
  assert.equal(histoireObjet("canard"), OBJETS.canard.histoire);
  assert.equal(t("bilan.etoiles", { n: 2 }), "2 étoiles sur 3");
});

test("i18n : l'anglais ne contient pas de français oublié", () => {
  // mots autorisés avec accent : la marque, des prénoms, des mots empruntés par l'anglais
  const autorises = /À neuf|Inès|Zoé|Maël|Noé|Léa|Éli|Café|café|château|Macramé|éclair|€/g;
  const valeurs = [...Object.values(EN).filter(v => typeof v === "string"), ...JSON.stringify(DONNEES_EN).split('","')];
  for (const v of valeurs) {
    const reste = v.replace(autorises, "");
    assert.ok(!/[àâçéèêëîïôûùœ«»]/i.test(reste), `accent français : ${v}`);
    assert.ok(!/\b(pièces?|commande|atelier|nettoie|les|des|une|avec|pour|sans)\b/i.test(reste), `mot français : ${v}`);
  }
});

test("i18n : missions et problèmes enregistrés en français s'affichent dans la langue choisie", () => {
  const missions = missionsDuJour("2027-01-15");
  definirLangue("en");
  try {
    for (const m of missions) assert.ok(!/[éè’]|Restaurer|Livrer|Finir/.test(texteMission(m)), texteMission(m));
    assert.equal(texteMission({ type: "matiere", matiere: "laine", texte: "Restaurer 3 objets en laine" }), "Restore 3 wool items");
    // tous les problèmes que mesurer() peut produire
    const vus = new Set();
    for (const id of Object.keys(OBJETS).slice(0, 12)) {
      const s = creerSurface(id, 3, true);
      for (const c of s.cellules) { c.mousse = .5; c.eau = .5; }
      mesurer(s).problemes.forEach(p => vus.add(p));
      for (const c of s.cellules) { c.poussiere = 0; c.mousse = 0; c.eau = 0; c.tache = Math.min(c.tache, .02); }
      mesurer(s).problemes.forEach(p => vus.add(p));
    }
    for (const coin of ["Taches en haut à droite", "Taches en bas à gauche"]) vus.add(coin);
    assert.ok(vus.size >= 5, [...vus].join(" | "));
    for (const p of vus) {
      const en = traduireProbleme(p);
      assert.notEqual(en, p, `problème non traduit : ${p}`);
      assert.ok(!/[éèà]/.test(en), en);
    }
    assert.equal(traduireProbleme("Taches en haut à droite"), "Stains top right");
  } finally { definirLangue("fr"); }
});

// ---------- Aucun texte en dur dans l'interface ----------
const AUTORISES_HTML = new Set(["À neuf", "Choisis ta langue", "Choose your language", /* 0.26.0 : écran bilingue */ "Français", "English", "__VERSION__", "!"]);

test("i18n : index.html — chaque texte visible et chaque aria-label passe par data-i18n", () => {
  const html = lire("index.html").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "").replace(/&nbsp;/g, " ");
  const oublis = [];
  for (const m of html.matchAll(/<([^>]+)>([^<]*)/g)) {
    const [, balise, texte] = m;
    const net = texte.trim();
    if (net && /\p{L}/u.test(net) && !AUTORISES_HTML.has(net) && !balise.startsWith("/") && !/data-i18n=/.test(balise)) oublis.push(net);
    if (net && /\p{L}/u.test(net) && balise.startsWith("/") && !AUTORISES_HTML.has(net)) oublis.push(net);
    const aria = balise.match(/aria-label="([^"]*)"/);
    if (aria && /\p{L}/u.test(aria[1]) && !/data-i18n-aria=/.test(balise)) oublis.push(`aria-label : ${aria[1]}`);
  }
  assert.deepEqual(oublis, []);
  for (const m of lire("index.html").matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)) assert.ok(FR[m[1]] !== undefined, `clé inconnue : ${m[1]}`);
});

// Littéraux de texte d'un fichier JS (commentaires retirés).
function litteraux(code) {
  const sans = code.split("\n").map(l => (/^\s*\/\//.test(l) ? "" : l.replace(/\s\/\/ .*$/, ""))).join("\n");
  return [...sans.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`\n]*)`/g)].map(m => m[1] ?? m[2] ?? m[3]);
}
function suspect(s) {
  if (/[À-ÿ’«»]/.test(s.replace(/[✦✓★⚠▶×·…—]/g, ""))) return true;                  // accent ou typographie française
  if (/\b[A-Z][a-z]{2,}\s+[a-z]{2,}/.test(s)) return true;                           // « Rien à faire » / « Order now »
  if (/\b[a-z]{3,}\s+[a-z]{3,}\b.*[.!?:]\s*$/.test(s)) return true;                   // phrase terminée
  return false;
}

test("i18n : aucun texte visible en dur dans les écrans (app.js, scene.js) — tout passe par t()", () => {
  for (const f of ["src/presentation/ui/app.js", "src/presentation/ui/scene.js"]) {
    const restes = litteraux(lire(f)).filter(suspect)
      .filter(s => !/^(?:\.|#|\[)/.test(s))                                         // sélecteurs CSS
      .filter(s => !/^[\w-]+(?: [\w-]+)*$/.test(s) || /[A-Z]/.test(s));              // listes de classes
    assert.deepEqual(restes, [], `${f} : textes en dur`);
  }
  // chaque clé t("…") utilisée existe en français (et donc en anglais, test plus haut)
  const app = lire("src/presentation/ui/app.js");
  for (const m of app.matchAll(/\bt\("([^"]+)"/g)) assert.ok(FR[m[1]] !== undefined, `clé inconnue : ${m[1]}`);
  for (const o of OUTILS) for (const k of ["choisir", "nettoyer"]) assert.ok(FR[`tuto.${k}.${o}`], `tuto.${k}.${o}`);
  for (const k of ["etoiles", "objets", "commandes", "ordre", "matiere"]) assert.ok(FR[`mission.${k}`]);
});

test("i18n : le détecteur de texte en dur attrape bien un oubli", () => {
  assert.ok(suspect("Commande reportée, sans pénalité."));
  assert.ok(suspect("Order postponed with no penalty."));
  assert.ok(!suspect("bouton petit primaire"));
  assert.ok(!suspect("700 9px system-ui"));
});

test("fiche Play anglaise (titre ≤ 30, courte ≤ 80, longue ≤ 4000) et politique de confidentialité bilingue", () => {
  const fiche = lire("docs/fiche-play-store.md");
  const en = fiche.slice(fiche.indexOf("## English listing"));
  assert.ok(en.length > 100, "section anglaise présente");
  const titre = en.match(/\*\*App name\*\*[^`]*`([^`]+)`/)[1];
  const courte = en.match(/\*\*Short description\*\*[^`]*`([^`]+)`/)[1];
  const longue = en.match(/```\n([\s\S]+?)```/)[1];
  assert.ok([...titre].length <= 30, `titre : ${[...titre].length}`);
  assert.ok([...courte].length <= 80, `courte : ${[...courte].length}`);
  assert.ok([...longue].length <= 4000 && longue.length > 600, `longue : ${[...longue].length}`);
  const privacy = lire("privacy.html");
  assert.ok(privacy.includes('id="en"') && privacy.includes("does not collect any personal data"));
  assert.ok(privacy.includes("ne collecte aucune donnée personnelle"));
});
