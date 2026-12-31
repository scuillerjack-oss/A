// 0.16.0 (retours bêta de Jack du 28/12) : son plein tant que le doigt est posé, validation seulement à 100 %,
// croix de fermeture, maison en bas / collection en haut, page de la rue simplifiée, évolution « façon Pokémon »,
// gammes débloquées par le niveau d'atelier, bons outils proposés d'emblée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Audio, intensiteSon, textureSon } from "../src/presentation/audio.js";
import { creerSurface, mesurer, preparerTrait, tampon, prolonger, cellulesRestantes, VISIBLE } from "../src/domain/surface.js";
import { IDS_OBJETS, OBJETS } from "../src/domain/objets.js";
import { OUTILS, MATERIEL, NIVEAU_PALIER, niveauPalier, paliersDuNiveau, article } from "../src/domain/outils.js";
import { INSTRUMENTS, IDS_INSTRUMENTS, efficacite } from "../src/domain/instruments.js";
import { nouvellePartie, etatArticle, acheterOuEquiper, adapterOutils, instrumentChoisi, deciderTenace } from "../src/domain/partie.js";
import { agrandir, NIVEAUX_BOUTIQUE, NIVEAU_MAX } from "../src/domain/boutique.js";
import { phaseEvolution, DUREE_EVOLUTION_MS, DUREE_EVOLUTION_REDUITE_MS } from "../src/presentation/ui/evolution.js";
import { FR_V016, EN_V016 } from "../src/domain/textes-v016.js";
import { t, definirLangue, nomNiveauPhrase } from "../src/domain/i18n.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// ---------- Faux navigateur minimal pour charger la scène sous Node ----------
const vide = () => new Proxy(function () {}, { get: (c, k) => (k === Symbol.toPrimitive ? () => 0 : vide()), apply: () => vide(), construct: () => vide() });
globalThis.Path2D ??= class { constructor() { return vide(); } };
globalThis.window ??= { addEventListener() {}, devicePixelRatio: 1 };
globalThis.document ??= { addEventListener() {}, createElement: () => vide() };
globalThis.requestAnimationFrame ??= () => 1;
const { Scene } = await import("../src/presentation/ui/scene.js");
function fausseScene(options = {}) {
  const canvas = { getContext: () => vide(), addEventListener() {}, getBoundingClientRect: () => ({ width: 400, height: 300, left: 0, top: 0 }) };
  return new Scene(canvas, { outil: () => "aspirer", palier: () => 0, article: () => article("aspirer", 0), peutJouer: () => true,
    onProgres() {}, qualiteAuto: () => false, ...options });
}

// ---------- 1. Son ----------
test("son : volume PLEIN tant que le doigt est posé (sur l'objet ou non, immobile ou non) ; texture seule quand ça nettoie", () => {
  for (const surObjet of [true, false]) for (const nettoie of [true, false]) for (const bouge of [true, false]) {
    assert.equal(intensiteSon({ doigtPose: true, surObjet, nettoie, bouge }), 1);
  }
  assert.equal(intensiteSon({ doigtPose: false }), 0);
  assert.equal(textureSon({ doigtPose: true, surObjet: true, nettoie: true }), 1);
  assert.equal(textureSon({ doigtPose: true, surObjet: false, nettoie: false }), 0);
});

test("son : doigt posé IMMOBILE HORS de l'objet pendant 2 s → une seule voix, jamais coupée ni relancée, volume plein", () => {
  const appels = [];
  const audio = { tenir: (...a) => appels.push(["tenir", ...a]), texturer: n => appels.push(["texturer", n]), pschitt: (...a) => appels.push(["pschitt", ...a]),
    arreter: () => appels.push(["arreter"]), preparer() {} };
  const scene = fausseScene({ audio });
  scene.geste = { id: 1, son: "aspirer", palier: 1, etatSon: { surObjet: false, nettoie: false } };
  scene.dernierMouvement = -10000;
  for (let temps = 0; temps <= 2000; temps += 16) scene.majSon(temps);
  const tenir = appels.filter(a => a[0] === "tenir");
  assert.ok(tenir.length > 100);
  assert.ok(tenir.every(a => a[1] === "aspirer" && a[2] === 1), "toujours la même voix");
  assert.equal(appels.filter(a => a[0] === "arreter").length, 0, "jamais coupée pendant que le doigt est posé");
  assert.equal(scene.geste.intensiteSon, 1);
  assert.ok(appels.filter(a => a[0] === "texturer").every(a => a[1] === false), "hors objet : pas de texture « ça nettoie »");
  // produit : « pschitt » réguliers, même force hors de l'objet
  appels.length = 0;
  scene.geste = { id: 2, son: "pschitt", palier: 0, etatSon: { surObjet: false, nettoie: false } };
  scene.dernierPschitt = 0;
  for (let temps = 0; temps <= 1000; temps += 16) scene.majSon(temps);
  const ps = appels.filter(a => a[0] === "pschitt");
  assert.ok(ps.length >= 4 && ps.every(a => a[2] === 1));
});

test("son : Audio.tenir() monte au volume du profil et texturer() ne touche JAMAIS au volume", () => {
  const a = new Audio();
  const rampes = [];
  const noeud = () => ({ connect: x => x ?? noeud(), disconnect() {}, start() {}, stop() {},
    gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime: v => rampes.push(v), cancelScheduledValues() {}, setTargetAtTime() {} },
    frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, Q: { value: 0 }, type: "" });
  a.ctx = { currentTime: 0, state: "running", createGain: noeud, createBiquadFilter: noeud, createBufferSource: noeud, createOscillator: noeud };
  a.maitre = noeud();
  a.bruit = {};
  for (const outil of ["aspirer", "frotter", "rincer", "secher", "plumeau", "eponge", "chiffon", "douche", "souffle", "aspirateur-main"]) {
    rampes.length = 0;
    a.boucle = null;
    a.tenir(outil, 0);
    assert.ok(a.boucle, outil);
    assert.equal(rampes[0], a.profil(outil, 0).volume, `${outil} : volume plein dès l'attaque`);
    let volumeTouche = false;
    a.boucle.sortie.gain.setTargetAtTime = () => { volumeTouche = true; };
    a.texturer(true); a.ctx.currentTime += 1; a.texturer(false);
    assert.equal(volumeTouche, false, outil);
  }
  // profils retravaillés : moteur riche (harmoniques + turbine) pour l'aspirateur, va-et-vient naturel pour la brosse
  assert.ok(a.profil("aspirer", 0).moteur.harmoniques.length >= 2 && a.profil("aspirer", 0).moteur.sifflement);
  assert.ok(a.profil("frotter", 0).rythme < 6 && a.profil("frotter", 0).grain);
  assert.ok(a.profil("secher", 0).couches.some(c => c.type === "lowpass"), "souffle chaud");
});

// ---------- 2. Aucune validation avant 100 % ----------
function balayerPas(surface, outil, art, apres) {
  const { x0, y0, x1, y1 } = surface.silhouette.boite;
  const pas = Math.max(6, art.rayon * .7);
  const trait = preparerTrait(surface, outil, art);
  let k = 0;
  for (let y = y0 + 2; y <= y1 - 2 + pas * .3; y += pas, k++) {
    const yy = Math.min(y, y1 - 2);
    const a = { x: k % 2 ? x1 : x0, y: yy }, b = { x: k % 2 ? x0 : x1, y: yy };
    tampon(trait, a.x, a.y);
    // par petits morceaux : on regarde l'état à chaque bout de geste, comme la scène toutes les 110 ms
    const n = 6;
    for (let i = 0; i < n; i++) {
      prolonger(trait, { x: a.x + (b.x - a.x) * i / n, y: yy }, { x: a.x + (b.x - a.x) * (i + 1) / n, y: yy });
      apres();
    }
  }
}

test("validation : sur 10 objets × 5 étapes, une étape n'est JAMAIS validée avant que 100 % de ses cellules soient traitées", () => {
  const ids = ["peluche", "theiere", "paillasson", "coussin", "canard", ...IDS_OBJETS.filter(id => ["bois", "verre", "cuir", "laine"].includes(OBJETS[id].matiere)).slice(0, 5)];
  for (const id of ids) {
    const s = creerSurface(id, 31);
    for (const etape of s.props.etapes) {
      const art = article(etape, 0);
      for (let passe = 0; passe < 40 && !mesurer(s).etapes[etape]; passe++) {
        balayerPas(s, etape, art, () => {
          const m = mesurer(s);
          if (m.etapes[etape]) {
            assert.equal(m.progression[etape], 1, `${id}/${etape}`);
            assert.equal(cellulesRestantes(s, etape).length, 0, `${id}/${etape} : aucune cellule restante à la validation`);
          } else assert.ok(m.progression[etape] < 1 || (etape === "rincer" && !s.essuye) || (etape === "secher" && !s.seche), `${id}/${etape}`);
        });
      }
      assert.ok(mesurer(s).etapes[etape], `${id}/${etape} finit par être validée`);
    }
  }
});

test("validation : la scène n'annonce « étape terminée » (onEtape) qu'à 100 % exactement", () => {
  const s = creerSurface("peluche", 5);
  const annonces = [];
  const scene = fausseScene({ outil: () => "produit", onEtape: (e, m) => annonces.push([e, m.progression[e]]) });
  scene.surface = s;
  scene.etapesValidees = {};
  for (const etape of s.props.etapes) {
    const art = article(etape, 0);
    for (let passe = 0; passe < 40 && !mesurer(s).etapes[etape]; passe++) balayerPas(s, etape, art, () => scene.progres());
  }
  assert.deepEqual(annonces.map(a => a[0]), s.props.etapes);
  assert.ok(annonces.every(a => a[1] === 1), JSON.stringify(annonces));
});

test("produit : validé seulement quand la mousse se voit pleinement (≥ .38 partout à l'intérieur ; voile plein dès .42)", () => {
  assert.equal(VISIBLE.couverture, .38);
  const s = creerSurface("theiere", 11);
  const art = article("produit", 0);
  for (let k = 0; k < 40 && !mesurer(s).etapes.produit; k++) balayerPas(s, "produit", art, () => {});
  assert.ok(mesurer(s).etapes.produit);
  assert.ok(s.cellules.filter(c => !c.voisins).every(c => c.couverture >= .38));
  assert.match(lire("src/presentation/rendu/salissures.js"), /Math\.max\(0, c\.mousse - \.02\) \/ \.4\)/);
});

// ---------- 3. Croix de fermeture ----------
test("croix : en haut à droite de Magasin, Collection, Rue, Missions, Réglages (et confirmation), branchées, ≥ 48 px", () => {
  const html = lire("index.html");
  const app = lire("src/presentation/ui/app.js");
  for (const id of ["croix-magasin", "croix-collection", "croix-rue", "croix-missions", "croix-reglages", "croix-amelioration"]) {
    assert.match(html, new RegExp(`class="croix" id="${id}"`), id);
    assert.match(app, new RegExp(`\\$\\("${id}"\\)\\.addEventListener\\("click"`), `${id} branchée`);
  }
  // le bouton Retour du bas reste
  for (const id of ["fermer-magasin", "fermer-collection", "fermer-rue", "fermer-missions", "fermer-reglages"]) assert.match(html, new RegExp(`id="${id}"`));
  const css = lire("styles.css");
  assert.match(css, /\.croix \{[^}]*width: 48px; height: 48px;/);
  assert.match(css, /\.ecran-carte \.entete-carte \{[^}]*position: sticky; top: var\(--haut-sur\);/, "en-tête (et croix) toujours visible en défilant, sous la barre d'état (0.16.2)");
  assert.equal(FR_V016["fermer.croix"], "Fermer");
  assert.equal(EN_V016["fermer.croix"], "Close");
});

// ---------- 4. Barre du haut / du bas ----------
test("barres : Collection en haut (icône), maison (Atelier) en bas avec Magasin et Livrer", () => {
  const html = lire("index.html");
  const haut = html.slice(html.indexOf('<header class="barre">'), html.indexOf("</header>"));
  const bas = html.slice(html.indexOf('<div class="actions actions-jeu">'), html.indexOf("</div>", html.indexOf('<div class="actions actions-jeu">')));
  assert.match(haut, /id="ouvrir-collection"[^>]*class="bouton rond"/);
  assert.doesNotMatch(haut, /ouvrir-rue/);
  assert.doesNotMatch(bas, /ouvrir-collection/);
  assert.deepEqual([...bas.matchAll(/id="([\w-]+)"/g)].map(m => m[1]), ["ouvrir-magasin", "agrandir-bas", "livrer"]);
  assert.match(bas, /data-i18n="jeu.atelier.bouton">Atelier/);
  assert.match(FR_V016["astuce.agrandir"], /améliorer ton atelier/); // 0.19.0 : le mini-tutoriel MONTRE la maison
});

// ---------- 5. Page de la rue ----------
test("rue : « Améliorer la cabane » (le nom suit le niveau), avantages courts, sans « clients » ; détail dans la confirmation", () => {
  definirLangue("fr");
  assert.equal(t("rue.ameliorer", { nom: nomNiveauPhrase(1) }), "Améliorer la cabane");
  assert.equal(t("rue.ameliorer", { nom: nomNiveauPhrase(2) }), "Améliorer la maisonnette");
  assert.equal(t("rue.ameliorer", { nom: nomNiveauPhrase(4) }), "Améliorer l’atelier de quartier");
  assert.equal(t("rue.av.pieces", { valeur: "1,5" }), "Pièces ×1,5");
  // valeurs des niveaux (coordinateur, 0.16.0) : ×1,5 / ×2 / ×2,5 / ×3
  assert.deepEqual(NIVEAUX_BOUTIQUE.slice(1).map(n => n.valeur), [1, 1.5, 2, 2.5, 3]);
  for (const [k, v] of Object.entries(FR_V016)) if (k.startsWith("rue.av.")) assert.ok(v.length <= 28 && !/client/i.test(v), k);
  definirLangue("en");
  assert.equal(t("rue.ameliorer", { nom: nomNiveauPhrase(1) }), "Upgrade the shack");
  definirLangue("fr");
  const html = lire("index.html");
  const rue = html.slice(html.indexOf('<section id="rue"'), html.indexOf("</section>", html.indexOf('<section id="rue-decorations"')));
  assert.doesNotMatch(rue, /id="rue-texte"/, "plus de paragraphe de description");
  assert.match(rue, /class="bouton primaire bouton-ameliorer"/);
  assert.match(html, /<dialog id="confirmer-amelioration"/);
  const app = lire("src/presentation/ui/app.js");
  assert.match(app, /\.slice\(0, 3\)/, "au plus 3 avantages");
  assert.match(app, /amelioration\.defi\./, "la difficulté n'est dite que dans la confirmation");
});

// ---------- 6. Évolution « façon Pokémon » ----------
test("évolution : 2,6 s, pulsations puis flash blanc plein au changement de bâtiment, puis retour ; version courte si mouvement réduit", () => {
  assert.ok(DUREE_EVOLUTION_MS >= 2000 && DUREE_EVOLUTION_MS <= 3000);
  assert.ok(DUREE_EVOLUTION_REDUITE_MS < 1000);
  const ev = { debut: 0, duree: DUREE_EVOLUTION_MS, reduit: false };
  let premierChangement = null, pulseMax = 0;
  for (let t = 0; t <= DUREE_EVOLUTION_MS + 50; t += 10) {
    const p = phaseEvolution(ev, t);
    if (t < DUREE_EVOLUTION_MS) assert.equal(p.fini, false);
    if (p.change && premierChangement === null) { premierChangement = t; assert.ok(p.flash >= .99, "le bâtiment change sous le flash blanc"); }
    if (!p.change) pulseMax = Math.max(pulseMax, Math.abs(p.pulse));
  }
  assert.ok(pulseMax > .02, "le bâtiment pulse avant le flash");
  assert.ok(premierChangement > 1000 && premierChangement < 1800);
  const fin = phaseEvolution(ev, DUREE_EVOLUTION_MS);
  assert.ok(fin.fini && fin.flash === 0 && fin.change);
  const r = { debut: 0, duree: DUREE_EVOLUTION_REDUITE_MS, reduit: true };
  assert.equal(phaseEvolution(r, 100).pulse, 0, "mouvement réduit : pas de pulsation");
  assert.ok(phaseEvolution(r, DUREE_EVOLUTION_REDUITE_MS).fini);
});

test("évolution : écran non interactif pendant l'animation (inert), rendu à la fin ; la croix ne ferme pas la rue pendant", () => {
  const app = lire("src/presentation/ui/app.js");
  const lancer = app.slice(app.indexOf("function lancerEvolution("), app.indexOf("function finirEvolution("));
  const finir = app.slice(app.indexOf("function finirEvolution("), app.indexOf("surAppui($(\"agrandir-bas\")"));
  assert.match(lancer, /\$\("app"\)\.inert = true/);
  assert.match(lancer, /prefers-reduced-motion|reduit/);
  assert.match(lancer, /setTimeout\(\(\) => evolution && finirEvolution\(\)/, "filet de sécurité : la main est toujours rendue");
  assert.match(finir, /\$\("app"\)\.inert = false/);
  assert.match(app, /const fermerRue = \(\) => \{ if \(evolution\) return;/);
  assert.match(lire("src/presentation/audio.js"), /case "evolution":/);
  assert.match(lire("sw.js"), /ui\/evolution\.js/);
  assert.match(lire("sw.js"), /domain\/textes-v016\.js/);
});

// ---------- 7. Gammes débloquées par le niveau d'atelier ----------
test("magasin : chaque gamme a son niveau d'atelier ; chaque niveau 2 à 5 en débloque au moins une ; Standard dès la cabane", () => {
  for (const o of OUTILS) {
    assert.equal(NIVEAU_PALIER[o].length, MATERIEL[o].length);
    assert.equal(niveauPalier(o, 0), 1);
    assert.ok(niveauPalier(o, 1) <= niveauPalier(o, 2));
  }
  for (let n = 2; n <= NIVEAU_MAX; n++) assert.ok(paliersDuNiveau(n).length >= 1, `niveau ${n}`);
  // la brosse exigée par la crasse incrustée est ouverte au niveau qui l'impose
  for (const niv of NIVEAUX_BOUTIQUE.slice(1)) if (niv.difficulte) assert.ok(niveauPalier("frotter", niv.difficulte) <= niv.niveau);
});

test("magasin : gamme verrouillée non achetable (même avec les pièces), débloquée au bon niveau ; possédée = toujours utilisable", () => {
  const e = nouvellePartie();
  e.solde = 5000;
  const pro = etatArticle(e, "aspirer", 1);
  assert.equal(pro.debloque, false);
  assert.equal(pro.niveauRequis, 2);
  assert.equal(pro.abordable, false);
  assert.deepEqual(acheterOuEquiper(e, "aspirer", 1), { ok: false, raison: "verrou" });
  assert.equal(e.solde, 5000);
  assert.ok(agrandir(e).ok);
  assert.ok(acheterOuEquiper(e, "aspirer", 1).ok);
  assert.equal(acheterOuEquiper(e, "aspirer", 2).raison, "verrou", "Expert : niveau 3");
  // ancienne sauvegarde : Pro acheté à la cabane avant la 0.16.0 → gardé et ré-équipable
  const v = nouvellePartie();
  v.possedes.frotter = [0, 1]; v.equipes.frotter = 0;
  assert.equal(etatArticle(v, "frotter", 1).debloque, true);
  assert.ok(acheterOuEquiper(v, "frotter", 1).ok);
});

test("crasse incrustée : la première n'arrive que si la brosse requise est débloquée ET abordable (jamais de blocage)", () => {
  const e = nouvellePartie();
  e.boutique = 2; e.solde = 5000;
  // cas artificiel : niveau 2 mais Brosserie Pro rendue inaccessible → pas de crasse incrustée
  const avant = NIVEAU_PALIER.frotter[1];
  NIVEAU_PALIER.frotter[1] = 3;
  try { assert.equal(deciderTenace(e, 12), null); } finally { NIVEAU_PALIER.frotter[1] = avant; }
  assert.ok(deciderTenace(e, 12));
});

test("économie (simulation) : jamais de blocage, les 5 niveaux atteints, gammes achetées seulement au bon niveau", async () => {
  const { simuler } = await import("../tools/simulation-economie.mjs");
  const strict = simuler({ strategie: "strict", commandes: 60 });
  assert.ok(!strict.journal.some(l => l.bloque));
  assert.equal(strict.etat.boutique, 5);
  const tout = simuler({ strategie: "tout", commandes: 100 });
  assert.ok(!tout.journal.some(l => l.bloque));
  for (const l of tout.journal.filter(l => l.niveau)) {
    const [o, p] = OUTILS.flatMap(o => MATERIEL[o].map((a, i) => [o, i, a.nom])).find(x => x[2] === l.achat);
    assert.ok(l.niveau >= niveauPalier(o, p), `${l.achat} acheté au niveau ${l.niveau}`);
  }
  assert.ok(OUTILS.every(o => tout.etat.possedes[o].includes(2)), "tout l'Expert acheté en 100 commandes");
});

// ---------- 8. Les bons outils, d'emblée ----------
test("outils : pour CHAQUE objet, le jeu prend en main le meilleur outil possédé de chacune des 5 étapes (kit, puis tout acheté)", () => {
  const rang = { excellent: 0, correct: 1, deconseille: 2 };
  for (const tout of [false, true]) {
    const e = nouvellePartie();
    if (tout) e.instruments = Object.fromEntries(OUTILS.map(o => [o, INSTRUMENTS[o].map(i => i.id)]));
    for (const id of IDS_OBJETS) {
      const s = creerSurface(id, 3);
      adapterOutils(e, s);
      for (const o of s.props.etapes) {
        const choisi = instrumentChoisi(e, o);
        const meilleur = Math.min(...e.instruments[o].map(i => rang[efficacite(i, s.definition.matiere)]));
        assert.equal(rang[efficacite(choisi, s.definition.matiere)], meilleur, `${id}/${o} : ${choisi}`);
        assert.notEqual(efficacite(choisi, s.definition.matiere), "deconseille", `${id}/${o}`);
      }
    }
  }
  // exemples de la femme de Jack (tout acheté) : doudou / théière
  const e = nouvellePartie();
  e.instruments = Object.fromEntries(OUTILS.map(o => [o, INSTRUMENTS[o].map(i => i.id)]));
  adapterOutils(e, creerSurface("theiere", 1));
  // 0.25.0 : à efficacité égale, l'outil acheté passe avant celui du kit (jamais d'aspirateur sur une théière)
  assert.equal(instrumentChoisi(e, "aspirer"), "soufflette");
  assert.equal(instrumentChoisi(e, "produit"), "produit-metaux");
  assert.equal(instrumentChoisi(e, "secher"), "air-chaud");
  adapterOutils(e, creerSurface("peluche", 1));
  assert.equal(instrumentChoisi(e, "aspirer"), "aspirateur-main");
  assert.equal(instrumentChoisi(e, "produit"), "shampoing-textile");
  assert.equal(instrumentChoisi(e, "frotter"), "petite-brosse");
  assert.equal(instrumentChoisi(e, "rincer"), "douchette");
  assert.equal(instrumentChoisi(e, "secher"), "lampe-chauffante");
  // la barre montre l'outil réellement en main (vignette de l'outil, pas celle de la catégorie)
  assert.match(lire("src/presentation/ui/app.js"), /vignetteInstrument\(id, etat\.equipes\[o\], 44\)/);
  assert.equal(IDS_INSTRUMENTS.length, 33);
});

test("annonce des nouveautés : résumée en 2 lignes au plus (gammes, outils) + bouton « Voir le magasin »", () => {
  const app = lire("src/presentation/ui/app.js");
  const f = app.slice(app.indexOf("function annoncerNouveauxOutils("), app.indexOf('$("nouveaux-voir")'));
  assert.equal((f.match(/ ligne\(/g) ?? []).length, 2, "deux lignes au plus");
  assert.doesNotMatch(lire("index.html"), /data-i18n="nouveaux.texte"/);
  definirLangue("fr");
  assert.equal(t("nouveaux.gammes.toutes", { palier: "Pro" }), "Gammes Pro débloquées au magasin");
  assert.equal(t("nouveaux.outils.n", { n: 5 }), "5 nouveaux outils");
  assert.equal(t("nouveaux.voir"), "Voir le magasin");
});

test("textes 0.16.0 : mêmes clés et mêmes {paramètres} en français et en anglais", () => {
  const params = v => [...v.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(",");
  assert.deepEqual(Object.keys(EN_V016).sort(), Object.keys(FR_V016).sort());
  for (const k of Object.keys(FR_V016)) assert.equal(params(EN_V016[k]), params(FR_V016[k]), k);
});
