// Habillage d'écran des événements à thème (0.13.0) : thème de couleurs (evenement.css), bandeau sur l'écran titre,
// pétales qui tombent doucement dans les marges, section « Saint-Valentin » de la collection, carte de la récompense
// dans la rue, réglage caché de bêta. RIEN n'est interactif dans le décor (pointer-events: none) et les pétales ne
// passent JAMAIS sur la zone de nettoyage ni sur les cartes de texte. Mouvement réduit ou qualité réduite : pas de pétales.
import { t } from "../../domain/i18n.js";
import { EVENEMENTS, evenementActif, editionDe, restauresEdition, forcerEvenement, evenementForce } from "../../domain/evenements.js";

export const CLE_FORCAGE = "a-neuf-evenement-force"; // réglage caché de bêta (hors sauvegarde de partie)

let petales = null;

function lienCss() {
  if (document.getElementById("css-evenement")) return;
  const l = document.createElement("link");
  l.id = "css-evenement"; l.rel = "stylesheet"; l.href = "src/presentation/ui/evenement.css";
  document.head.append(l);
}

// Applique (ou retire) l'habillage de l'événement en cours. options : { qualiteReduite: () => bool }
export function appliquerHabillage(options = {}) {
  const ev = evenementActif();
  const racine = document.documentElement;
  lienCss(); // toujours : la catégorie d'événement de la collection est stylée toute l'année
  if (!ev) {
    delete racine.dataset.evenement;
    document.getElementById("bandeau-evenement")?.remove();
    arreterPetales();
    return null;
  }
  racine.dataset.evenement = ev.id;
  majBandeau(ev);
  const reduit = matchMedia?.("(prefers-reduced-motion: reduce)").matches || options.qualiteReduite?.();
  if (reduit) arreterPetales(); else lancerPetales();
  return ev;
}

function majBandeau(ev) {
  const accroche = document.querySelector("#titre .accroche");
  if (!accroche) return;
  let b = document.getElementById("bandeau-evenement");
  if (!b) {
    b = document.createElement("p");
    b.id = "bandeau-evenement";
    b.className = "bandeau-evenement";
    accroche.after(b);
  }
  const titre = document.createElement("strong");
  titre.dataset.i18n = `evt.${ev.id}.bandeau`; // retraduit si le joueur change de langue (0.29.1)
  titre.textContent = t(`evt.${ev.id}.bandeau`);
  const periode = document.createElement("small");
  periode.dataset.i18n = `evt.${ev.id}.periode`;
  periode.textContent = t(`evt.${ev.id}.periode`);
  b.replaceChildren(titre, periode);
}

// ---------- Pétales (calque fixe, sans interaction) ----------
function lancerPetales() {
  if (petales) return;
  const c = document.createElement("canvas");
  c.id = "petales-evenement";
  c.className = "petales-evenement";
  c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const g = c.getContext("2d");
  const liste = Array.from({ length: 12 }, (_, k) => ({ x: Math.random(), y: Math.random(), v: .018 + (k % 4) * .006,
    s: 4.5 + (k % 3) * 1.6, a: Math.random() * 6, va: (k % 2 ? 1 : -1) * (.4 + (k % 3) * .2), ph: Math.random() * 6,
    c: ["#d94a62", "#f2a4b1", "#c8384f", "#ffd3da"][k % 4] }));
  let zones = [], majZones = 0, avant = performance.now();
  const boucle = maintenant => {
    if (!petales) return;
    petales.raf = requestAnimationFrame(boucle);
    if (document.hidden) { avant = maintenant; return; }
    const dt = Math.min(.05, (maintenant - avant) / 1000); avant = maintenant;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    if (maintenant - majZones > 400) {
      majZones = maintenant;
      // zones interdites : plateau de nettoyage, cartes de texte, boîtes de dialogue, bulle du tutoriel
      zones = [...document.querySelectorAll("#surface, .ecran:not([hidden]) .carte, .ecran:not([hidden]) button, .outils, .etapes, #indice, #bulle:not([hidden]), .alerte:not([hidden]), #toast:not([hidden])")]
        .map(e => e.getBoundingClientRect()).filter(r => r.width && r.height);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    for (const p of liste) {
      p.y += p.v * dt * 10; p.a += p.va * dt; p.ph += dt;
      if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); }
      const x = p.x * w + Math.sin(p.ph * .8) * 18, y = p.y * h;
      if (zones.some(r => x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8)) continue;
      g.save(); g.translate(x, y); g.rotate(p.a); g.scale(1, .55 + .45 * Math.abs(Math.sin(p.ph)));
      g.globalAlpha = .7; g.fillStyle = p.c;
      g.beginPath(); g.moveTo(0, -p.s); g.bezierCurveTo(p.s * .9, -p.s * .6, p.s * .7, p.s * .8, 0, p.s);
      g.bezierCurveTo(-p.s * .7, p.s * .8, -p.s * .9, -p.s * .6, 0, -p.s); g.fill();
      g.restore();
    }
  };
  petales = { c, raf: requestAnimationFrame(boucle) };
}

function arreterPetales() {
  if (!petales) return;
  cancelAnimationFrame(petales.raf);
  petales.c.remove();
  petales = null;
}

// ---------- Collection : un onglet par événement (0.29.1), objectif 10 / 10 ----------
// Pendant l'événement : ce qui est restauré CETTE année ; le reste de l'année, l'onglet ne reste que si le joueur a déjà des objets
// (gardés pour toujours). carte(id) : fabrique de vignette de l'écran collection (app.js).
export function ongletsEvenements(etat, carte) {
  return Object.values(EVENEMENTS).map(ev => {
    const enCours = evenementActif()?.id === ev.id;
    const n = enCours ? restauresEdition(etat, editionDe(ev)).length : ev.objets.filter(id => etat.collection[id]).length;
    return { cle: ev.id, nom: `♥ ${t(`evt.${ev.id}.nom`)}`, n, total: ev.objets.length, visible: enCours || n > 0, contenu: () => sectionsCollection(etat, carte, ev.id) };
  }).filter(o => o.visible);
}
function sectionsCollection(etat, carte, seulement) {
  const elements = [];
  for (const ev of [EVENEMENTS[seulement]]) {
    const entete = document.createElement("div");
    entete.className = "collection-evenement";
    entete.dataset.evenement = ev.id;
    const aide = document.createElement("p");
    const gagnee = (etat.recompensesEvenement ?? []).includes(ev.recompense);
    aide.textContent = gagnee ? t("evt.collection.gagnee")
      : t(`evt.${ev.id}.aide`, { total: ev.objets.length });
    entete.append(aide);
    elements.push(entete, ...ev.objets.map(id => {
      const c = carte(id, t(`evt.${ev.id}.arrive`));
      c.classList.add("objet-evenement");
      return c;
    }));
  }
  return elements;
}

// ---------- Rue : carte de la récompense d'événement (non achetable) ----------
export function carteRecompenseRue(etat) {
  const ev = evenementActif();
  const gagnees = etat.recompensesEvenement ?? [];
  const evRecompense = Object.values(EVENEMENTS).find(e => gagnees.includes(e.recompense)) ?? ev;
  if (!evRecompense) return null;
  const p = document.createElement("p");
  p.className = "recompense-evenement petit-texte";
  const gagnee = gagnees.includes(evRecompense.recompense);
  p.textContent = gagnee
    ? `♥ ${t(`evt.recompense.${evRecompense.recompense}`)} · ${t("evt.collection.gagnee")}`
    : `♥ ${t(`evt.recompense.${evRecompense.recompense}`)} · ${t(`evt.${evRecompense.id}.aide`, { total: evRecompense.objets.length })}`;
  return p;
}

// ---------- Bilan : ligne de progression sous la récompense ----------
export function messageBilan(resultat) {
  if (!resultat) return null;
  if (resultat.recompense) return t("evt.bilan.recompense");
  if (!resultat.nouveaux.length) return null;
  return t("evt.bilan", { nom: t(`evt.${resultat.id}.nom`), n: resultat.restaures, total: resultat.total });
}
export function afficherLigneBilan(apres, resultat) {
  document.getElementById("bilan-evenement")?.remove();
  const texte = messageBilan(resultat);
  if (!texte || !apres) return;
  const p = document.createElement("p");
  p.id = "bilan-evenement";
  p.className = "bilan-evenement";
  p.textContent = texte;
  apres.after(p);
}


// ---------- Forçage (bêta seulement : app.js n'appelle ceci que si les outils de bêta sont actifs) ----------
// Priorité : ?evenement=… dans l'adresse (tournage des vidéos), sinon le réglage caché enregistré.
export function lireForcage(stockage, recherche = location.search) {
  const url = new URLSearchParams(recherche).get("evenement");
  if (url !== null) return forcerEvenement(url || null);
  return forcerEvenement(stockage.lire(CLE_FORCAGE) || null);
}

// Ligne de réglage « Forcer la Saint-Valentin (bêta) », ajoutée après celle du compteur de fluidité.
export function installerReglageBeta(stockage, surChangement) {
  const ancre = document.getElementById("ligne-fps");
  if (!ancre || document.getElementById("r-evenement")) return;
  const ligne = document.createElement("label");
  ligne.className = "ligne-reglage";
  ligne.id = "ligne-evenement";
  const texte = document.createElement("span");
  texte.dataset.i18n = "evt.reglage";
  texte.textContent = t("evt.reglage");
  const caseA = document.createElement("input");
  caseA.type = "checkbox"; caseA.id = "r-evenement";
  caseA.checked = evenementForce() === "saint-valentin";
  caseA.addEventListener("change", () => {
    stockage.ecrire(CLE_FORCAGE, caseA.checked ? "saint-valentin" : "");
    surChangement(); // app.js recharge la page : partie de test ↔ vraie partie
  });
  ligne.append(texte, caseA);
  ancre.after(ligne);
}
