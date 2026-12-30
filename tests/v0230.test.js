// 0.23.0 : pubs au rythme de Jack, coup de pouce, logo du studio au lancement.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nouvellePartie, livrer, commandeSuivante, coupDePouce, acheterOuEquiper } from "../src/domain/partie.js";
import { serialiser, deserialiser } from "../src/domain/sauvegarde.js";
import { MATERIEL } from "../src/domain/outils.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("coup de pouce : chaque pub donne ce qui manque, au plus sa valeur ; 2 pubs suffisent, puis l'achat passe", () => {
  const e = nouvellePartie();
  e.boutique = 2;
  const prix = MATERIEL.aspirer[1].prix;
  e.boutique = 1; // 1 pub = 70 pièces à la cabane
  e.solde = prix - 100;
  assert.equal(coupDePouce(e, prix), 70);
  assert.equal(coupDePouce(e, prix), 30, "la 2e complète, sans rien donner en trop");
  assert.equal(e.solde, prix);
  assert.equal(coupDePouce(e, prix), 0, "plus rien ne manque");
  e.boutique = 2;
  assert.ok(acheterOuEquiper(e, "aspirer", 1).ok);
  assert.equal(e.solde, 0);
  e.solde = 0;
  assert.equal(coupDePouce(e, 500), 0, "il manque trop : rien");
  assert.equal(e.solde, 0);
});

test("compteur de commandes depuis la dernière pub : avance à la livraison et survit à la sauvegarde", () => {
  const e = nouvellePartie();
  livrer(e);
  assert.equal(e.pub.depuis, null, "aucune pub encore vue");
  commandeSuivante(e);
  e.pub = { derniereMs: 1000, depuis: 0 };
  livrer(e);
  assert.equal(e.pub.depuis, 1);
  assert.deepEqual(deserialiser(serialiser(e)).pub, { derniereMs: 1000, depuis: 1 });
});

test("ancienne sauvegarde sans compteur : repart de 0 si une pub a déjà été vue, sinon « aucune »", () => {
  const relire = pub => { const d = JSON.parse(serialiser(nouvellePartie())); d.pub = pub; return deserialiser(JSON.stringify(d)).pub; };
  assert.deepEqual(relire({ derniereMs: 5000 }), { derniereMs: 5000, depuis: 0 });
  assert.deepEqual(relire({ derniereMs: 0 }), { derniereMs: 0, depuis: null });
  assert.deepEqual(relire({ derniereMs: 5000, depuis: -3 }), { derniereMs: 5000, depuis: 0 });
  assert.deepEqual(relire(null), { derniereMs: 0, depuis: null });
});

test("logo JS GAMES plein écran au lancement, qui s'efface même sans JavaScript", () => {
  assert.match(lire("index.html"), /id="studio" class="ecran-studio"[^>]*><img src="icons\/js-games\.webp"/);
  const css = lire("styles.css");
  assert.match(css, /\.ecran-studio \{[^}]*animation: studio-sortie[^}]*forwards/);
  assert.match(css, /@keyframes studio-sortie \{[^}]*\} to \{[^}]*visibility: hidden/);
});

test("relecture : consentement à jour, une pub = une récompense, l'appui qui passe le logo ne touche pas le jeu", () => {
  for (const f of ["fr", "en"]) assert.ok(!lire(`src/domain/textes-${f}.js`).includes("+30"), f);
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /b\.onclick = \(\) => \{ b\.onclick = null;/);
  assert.match(app, /\["animationend", "click"\]/);
});
