// Démarrage et écrans d'À neuf ! (atelier, bilan, magasin, collection, réglages, tutoriel).
import { ETAPES, OUTILS, MATERIEL, PALIERS, puissance, paliersDuNiveau } from "../../domain/outils.js";
import { OBJETS, IDS_PERMANENTS } from "../../domain/objets.js";
import { MATIERES } from "../../domain/matieres.js";
import { graineObjet } from "../../domain/commandes.js";
import { creerSurface, mesurer, etapeSuivante } from "../../domain/surface.js";
import {
  evaluerCommande, livrer, commandeSuivante, acheterOuEquiper, etatArticle, objetActif, articleEquipe, commandeEnCours,
  nouvellePartie, acheterAmelioration, reporterCommande, peutReporter, materielManquant, prochaineCommande, commandeRevenue, commencerPrestige,
  doublerGain, coupDePouce, optionsCommande,
  articleEnMain, instrumentChoisi, adapterOutils, efficaciteEnMain, outilConseille, choisirInstrument, etatInstrument, acheterInstrument
} from "../../domain/partie.js";
import { LOT_OUTILS, outilsDesLots, INSTRUMENTS, instrument, efficacite, nouveauxOutils } from "../../domain/instruments.js";
import { vignetteInstrument } from "../rendu/instruments.js";
import { agrandir, prochainNiveau, infosNiveau, NIVEAU_MAX, DEFIS } from "../../domain/boutique.js";
import { actualiserJournal, reclamerMission, jourDe } from "../../domain/journalier.js";
import { peutAfficherPubImposee, peutDoublerGain, pubsCoupDePouce, peutAfficherMaintenant, pubPersonnalisee,
  doitDemanderConsentement, repondreConsentement } from "../../domain/pub.js";
import { dessinerRue, dessinerEvolution, preparerRue } from "../rendu/rue.js";
import { phaseEvolution, DUREE_EVOLUTION_MS, DUREE_EVOLUTION_REDUITE_MS } from "./evolution.js";
import { DECORATIONS, etatDecoration, acheterDecoration } from "../../domain/decorations.js";
import { nomObjetPhrase,
  t, definirLangue, langue, langueEffective, nomObjet, histoireObjet, nomMatiere, nomEtape, aideEtape, nomArticle,
  effetArticle, nomPalier, nomNiveau, texteNiveau, nomAmelioration, effetAmelioration, nomDecoration, texteMission,
  traduireProbleme, nomInstrument, effetInstrument, instrumentLe, instrumentDe, matiereAvecArticle, nomNiveauPhrase
} from "../../domain/i18n.js";
import { Musique } from "../musique.js";
import { bloqueParIncrustation, PB_INCRUSTEE, PB_ETAPES } from "../../domain/surface.js";
import { creerObjets as creerObjetsDomaine } from "../../domain/partie.js";
const creerObjetsPour = n => creerObjetsDomaine(n, etat.collection);
import { AMELIORATIONS, bonusAtelier } from "../../domain/atelier.js";
import { charger, enregistrer } from "../../domain/sauvegarde.js";
import { MAJ, doitReprendre } from "../../domain/maj.js";
import { Audio, vibrer } from "../audio.js";
import { evenementActif, deciderEvenement, stockageDeTest, objetsEvenementRestants } from "../../domain/evenements.js";
import { decorAvecEvenement, dessinerRueEvenement } from "../rendu/decor-evenement.js";
import { appliquerHabillage, ongletsEvenements, carteRecompenseRue, afficherLigneBilan, lireForcage, installerReglageBeta } from "./decor-evenement.js";
// langue : choix des réglages, sinon celle du téléphone (français si français, anglais sinon)
const languesTelephone = () => (navigator.languages?.length ? [...navigator.languages] : [navigator.language]);
import { ORDRE, commandePrevue, programmeFini, catalogueRestaure } from "../../domain/programme.js";
import { Scene } from "./scene.js";
import { fondObjet, reglagesEau, vignetteObjet, definirAmbiance } from "../rendu/etabli.js";
import { PRESTIGE, ambianceDe, prochainePrestige, clientPrestige, nbCommandesPrestige } from "../../domain/prestige.js";
import { installerPrestige } from "./prestige.js";
import { cheminObjet } from "../rendu/objets.js";
import { CoucheSalete } from "../rendu/salissures.js";
import { vignetteOutil, COULEURS_PALIER } from "../rendu/outils.js";
import { W, H } from "../rendu/peinture.js";

const $ = id => document.getElementById(id);

// ---------- Stockage local (le jeu continue en mémoire si le stockage est bloqué) ----------
const stockage = {
  lire(cle) { try { return localStorage.getItem(cle); } catch { return null; } },
  ecrire(cle, v) { try { localStorage.setItem(cle, v); return true; } catch { return false; } }
};

// Outils de bêta (compteur de fluidité, forçage d’événement, vidéos) : présents sur le site et dans l'APK de bêta,
// RETIRÉS du build Google Play (scripts/build.js remplace la valeur ci-dessous quand ANEUF_PLAY_BUILD est défini).
const OUTILS_BETA = "__OUTILS_BETA__" !== "non";
// 0.14.1 : événement FORCÉ (bêta : réglage caché ou ?evenement=…) → partie de TEST séparée (clés préfixées) ;
// la vraie partie (collection, éditions, arche) n'est jamais touchée. Sinon le calendrier décide, sur la vraie partie.
const evenementForceBeta = OUTILS_BETA ? lireForcage(stockage) : null;
const stockagePartie = evenementForceBeta ? stockageDeTest(stockage) : stockage;

let chargement;
try {
  chargement = charger(stockagePartie);
} catch {
  // Filet de sécurité : jamais d'écran noir. On joue en mémoire sans toucher au stockage.
  chargement = { etat: nouvellePartie(), origine: "secours", lectureSeule: true };
}
let etat = chargement.etat;
let alerteStockage = false;
function sauver() {
  // Stockage plein et copie de secours impossible : on n'écrase pas l'ancienne sauvegarde.
  if (chargement.lectureSeule) return false;
  if (enregistrer(stockagePartie, etat)) return true;
  if (!alerteStockage) {
    alerteStockage = true;
    setTimeout(() => toast(t("jeu.stockage.plein")), 400);
  }
  return false;
}
if (chargement.origine !== "v2") sauver();

const audio = new Audio();
audio.regler({ actif: etat.reglages.son, volume: etat.reglages.volume });
// Musique d'ambiance (0.9.0) : même contexte WebAudio que les bruitages, volume et interrupteur séparés.
const musique = new Musique(() => audio.ctx);
musique.regler({ actif: etat.reglages.musique, volume: etat.reglages.volumeMusique });
function lancerMusique() {
  if (!etat.reglages.musique || document.hidden) return;
  audio.preparer(true);
  musique.jouer(etat.boutique);
}
// Arrière-plan (appli réduite, écran éteint) : musique et sons coupés ; reprise au retour.
document.addEventListener("visibilitychange", () => {
  // 0.16.2 : sauvegarde au passage en arrière-plan (l'appli peut y être rechargée pour se mettre à jour, voir maj.js)
  if (document.hidden) { scene.terminerGeste(); audio.arreter(); musique.suspendre(); sauver(); }
  else {
    // 0.9.1 (relecture) : toujours sortir de l'état « suspendue », même musique coupée ; sinon la réactiver plus tard
    // ne jouait plus rien
    if (etat.reglages.musique) audio.preparer(true);
    musique.revenir(etat.boutique);
  }
});

// 0.31.0 : page rouverte telle quelle par « Retour » (après la confidentialité) : relue depuis la sauvegarde, jamais un ancien état
window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
window.addEventListener("pagehide", () => sauver()); // 0.16.2 : rien de perdu si la page est rechargée

// ---------- Traduction de la page (0.9.0) ----------
function appliquerLangue() {
  definirLangue(langueEffective(etat.reglages.langue, languesTelephone()));
  document.documentElement.lang = langue();
  for (const e of document.querySelectorAll("[data-i18n]")) e.textContent = t(e.dataset.i18n);
  for (const e of document.querySelectorAll("[data-i18n-aria]")) e.setAttribute("aria-label", t(e.dataset.i18nAria));
  for (const lien of document.querySelectorAll('a[href^="privacy.html"]')) lien.setAttribute("href", langue() === "en" ? "privacy.html#en" : "privacy.html");
  for (const b of document.querySelectorAll(".langues [data-choix-langue]")) b.setAttribute("aria-pressed", String(b.dataset.choixLangue === langue()));
  document.dispatchEvent(new Event("langue"));
}
appliquerLangue();

let vue = "titre";
let selection = premiereEtape();
let retourDepuis = "jeu";
let introTutoVue = false;
let bilanTutoVu = false;
let objetBilan = 0;

function premiereEtape() {
  const s = objetActif(etat);
  return etapeSuivante(s) ?? s.props.etapes[0];
}

const palierSelection = () => etat.equipes[selection];

const incrustationsVues = new Set();
const scene = new Scene($("surface"), {
  audio,
  decor: () => decorAvecEvenement(etat.atelier, evenementActif()?.id), // 0.13.0 : décor d'événement
  outil: () => selection,
  palier: palierSelection,
  article: () => articleEnMain(etat, selection),       // 0.15.0 : gamme × outil choisi × matière de l'objet
  instrument: () => instrumentChoisi(etat, selection),
  onDebutGeste: trait => { fermerTiroir(); if (!conseillerOutil(trait)) prevenirOubli(); }, // un seul message à la fois
  onRestantes: () => { if (!toastZonesVu.has(`${etat.numero}-${etat.prestige ?? ""}-${etat.actif}-${selection}`)) { toastZonesVu.add(`${etat.numero}-${etat.prestige ?? ""}-${etat.actif}-${selection}`); $("indice").textContent = t("jeu.zones.restantes"); delete $("indice").dataset.rien; } },
  peutJouer: () => vue === "jeu" && !etat.livree && !document.querySelector("dialog[open]") && !tutoBloque(),
  qualiteAuto: () => etat.reglages.qualite === "auto",
  vibrer: ms => vibrer(etat.reglages.vibration, ms), // légère vibration continue du nettoyeur haute pression
  onProgres: m => afficherMesure(m),
  onEtape: (etape, m) => etapeValidee(etape, m),
  onFinGeste: trait => {
    const bloque = trait.outil === trait.surface.tenaceOutil && bloqueParIncrustation(trait.surface, etat.equipes[trait.outil]);
    // 0.18.0 : prévenu UNE fois par objet, puis le joueur finit tranquillement (payé selon le résultat)
    const cle = `${etat.numero}-${etat.prestige ?? ""}-${etat.actif}-${etat.equipes[trait.outil]}`;
    if (bloque && !incrustationsVues.has(cle)) {
      incrustationsVues.add(cle);
      afficherIncrustation(true);
      $("indice").textContent = t("jeu.bloque");
      sauver();
      majTuto();
      return;
    }
    const mesures = etat.objets.map(mesurer);
    if (mesures.every(m => m.fini) && !etat.livree) {
      $("indice").textContent = mesures.some(m => m.limitee) ? t("jeu.tout.mieux") : t("jeu.tout.fini");
    } else if (bloque && trait.travail <= .01) {
      $("indice").textContent = t("jeu.bloque");
    } else if (trait.travail <= .01 && !etat.livree && !scene.restantes?.length) { // 0.15.1 : pas quand des zones sont surlignées
      $("indice").textContent = t("jeu.rien", { outil: nomEtape(trait.outil) });
      $("indice").dataset.rien = "1";
    } else if ($("indice").dataset.rien && trait.travail > .01) {
      $("indice").textContent = aideEtape(selection); // 0.25.1 : le geste suivant est utile → l'aide revient (« Rien à faire ici » restait)
      delete $("indice").dataset.rien;
    }
    sauver();
    majTuto();
  }
});

function qualiteEffective() {
  return ["reduite", "moyenne"].includes(etat.reglages.qualite) ? etat.reglages.qualite : "haute"; // « auto » commence en haute
}
scene.regler({ qualite: qualiteEffective() });

// ---------- Utilitaires d'interface ----------
function bouton(texte, action, classe = "bouton") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = classe;
  b.textContent = texte;
  b.addEventListener("click", e => { audio.jouer("clic"); action(e); });
  return b;
}

let minuterieToast;
// 0.15.0 : un message long (conseil d'outil) reste plus longtemps et passe à la ligne.
function toast(texte, duree = 1900) {
  const t = $("toast");
  // 0.26.0 : à l'établi, à la place de l'aide ; ailleurs (bilan, rue, accueil), en haut de l'écran (il était invisible)
  const hote = vue === "jeu" ? document.querySelector(".zone-indice") : $("app");
  if (t.parentElement !== hote) hote.append(t);
  t.hidden = true;
  void t.offsetWidth;
  t.textContent = texte;
  t.classList.toggle("long", texte.length > 46);
  t.classList.toggle("haut", Boolean(tiroirOuvert)); // 0.24.0 : jamais caché derrière le tiroir
  t.style.animationDuration = `${duree - 100}ms`;
  t.hidden = false;
  clearTimeout(minuterieToast);
  minuterieToast = setTimeout(() => (t.hidden = true), duree);
}
const toastZonesVu = new Set();

const pourcent = n => (langue() === "fr" ? `${n}\u00a0%` : `${n}%`);
function majSolde(gain = false) {
  document.querySelector(".barre").classList.toggle("riche", etat.solde >= 10000); // petit écran : la bourse ne recouvre plus le titre
  for (const id of ["solde", "solde-magasin", "solde-rue"]) $(id).textContent = etat.solde;
  majBoutonAgrandir();
  if (gain) {
    document.querySelectorAll(".bourse").forEach(b => { b.classList.remove("gain"); void b.offsetWidth; b.classList.add("gain"); });
  }
}

// 0.30.0 : double appui rapide (« Livrer » livrait puis passait aussitôt à la commande suivante, sans montrer le bilan ;
// « Commande Prestige » ouvrait la rue) : juste après un changement d'écran, le 2e appui du même geste tombe sur un
// bouton que le joueur n'a pas encore vu. On l'ignore, comme le « click » qui suit un appui (magasin ouvert depuis le
// tiroir : jamais d'achat involontaire). Le nettoyage, lui, marche tout de suite ; le clavier et les lecteurs d'écran aussi.
// Seulement au même endroit (à 48 px près) : un appui voulu sur un autre bouton passe toujours.
const PAUSE_BOUTONS_MS = 350;
let boutonsJusqua = 0, dernierAppui = { x: -999, y: -999 }, lieuGarde = dernierAppui;
const avalerClicFantome = () => { boutonsJusqua = performance.now() + PAUSE_BOUTONS_MS; lieuGarde = dernierAppui; };
for (const type of ["pointerdown", "click"]) document.addEventListener(type, e => {
  if (!e.isTrusted || (type === "click" && e.detail === 0)) return;
  if (performance.now() < boutonsJusqua && e.target.closest?.("button") && Math.hypot(e.clientX - lieuGarde.x, e.clientY - lieuGarde.y) < 48) {
    e.preventDefault(); e.stopImmediatePropagation();
  } else dernierAppui = { x: e.clientX, y: e.clientY };
}, true);

function changerVue(nouvelle) {
  fermerTutoAtelier();
  const change = nouvelle !== vue;
  scene.terminerGeste();
  fermerTiroir();
  audio.arreter();
  vue = nouvelle;
  $("app").dataset.vue = nouvelle;
  for (const id of ["titre", "jeu", "bilan", "magasin", "collection", "rue"]) $(id).hidden = id !== nouvelle;
  majSolde();
  if (nouvelle === "jeu") afficherJeu();
  else if (nouvelle === "bilan") { afficherBilan(); prechaufferVignettes(); }
  else if (nouvelle === "magasin") afficherMagasin();
  else if (nouvelle === "collection") afficherCollection();
  else if (nouvelle === "rue") afficherRue();
  majPastilleMissions();
  window.scrollTo(0, 0);
  majTuto();
  suivreEvenement();
  if (change) avalerClicFantome(); // après le dessin de l'écran : un appui fait pendant ce temps est ignoré aussi
}

// ---------- Atelier ----------
function afficherJeu() {
  const c = commandeEnCours(etat);
  $("numero").textContent = (c.prestige != null ? `✦ ${t("prestige.jeu", { n: c.prestige + 1, total: nbCommandesPrestige() })}` : t("jeu.commande", { n: etat.numero + 1 })) + (c.guidee ? t("jeu.guidee") : "") +
    (c.rare ? t("jeu.doree") : "") + (c.tenace ? t(`jeu.tenace.${c.tenace.outil}`) : "") + (commandeRevenue(etat) ? t("jeu.retour") : "") +
    (c.evenement ? t("evt.jeu", { nom: t(`evt.${c.evenement}.nom`) }) : "");
  $("alerte").hidden = true;
  if (c.tenace && !commandeRevenue(etat) && etat.equipes[c.tenace.outil] < c.tenace.palier) {
    setTimeout(() => vue === "jeu" && toast(t(`jeu.attention.${c.tenace.outil}`, { client: c.client, objet: nomObjetPhrase(c.tenace.objet) })), 500);
  }
  $("client").textContent = c.client;
  const onglets = $("objets");
  onglets.hidden = etat.objets.length < 2;
  onglets.replaceChildren(...etat.objets.map((s, i) => {
    const b = bouton(nomObjet(s.id), () => choisirObjet(i), "");
    b.append(document.createElement("span"));
    return b;
  }));
  construireOutils();
  choisirObjet(etat.actif, false);
  if (!etat.livree && etat.tutoriel.fini) setTimeout(() => { if (vue === "jeu" && !document.querySelector("dialog[open]")) annoncerNouveauxOutils(); }, 600);
  requestAnimationFrame(() => scene.dimensionner());
}

let objetPose = null; // dernier objet posé sur l'établi
function choisirObjet(index, enregistrerChoix = true) {
  $("alerte").hidden = true; // 0.18.0 : le message ne concerne que l'objet où il est apparu
  etat.actif = index;
  const s = objetActif(etat);
  const f = OBJETS[s.id];
  const etiquette = $("nom-objet");
  etiquette.textContent = `${s.rare ? t("jeu.etiquette.doree") : ""}${nomObjet(s.id)} · ${nomMatiere(f.matiere)}`;
  etiquette.style.animation = "none";
  void etiquette.offsetWidth;
  etiquette.style.animation = "";
  $("etapes").replaceChildren(...s.props.etapes.map((outil, i) => {
    const li = document.createElement("li");
    li.dataset.etape = outil;
    const p = document.createElement("span");
    p.className = "pastille";
    p.textContent = i + 1;
    const n = document.createElement("span");
    n.textContent = nomEtape(outil);
    li.append(p, n);
    return li;
  }));
  scene.charger(s);
  // 0.15.1 : outil mémorisé déconseillé pour cette matière → meilleur outil possédé, petit message discret
  const changes = adapterOutils(etat, s);
  if (changes.length) enregistrerChoix = true; // 0.26.0 : sans message, l'outil et sa pastille ✓ se voient déjà en bas
  const suivante = etapeSuivante(s);
  // 0.24.0 : objet posé → on reprend à son étape à faire (l'aide disait encore « Sèche… » sur un objet tout sale)
  // (retour du magasin sur le même objet : l'outil en main ne change pas, sauf si son étape est finie)
  if (suivante && (s !== objetPose || !s.props.etapes.includes(selection) || mesurer(s).etapes[selection])) selection = suivante;
  objetPose = s;
  if (enregistrerChoix) sauver();
  choisirOutil(selection, false);
  afficherMesure(mesurer(s), true);
}

// ---------- Barre d'outils (0.15.0) : 5 catégories, chacune avec son tiroir d'outils adaptés aux matières ----------
// Réponse instantanée (retour bêta : « il faut appuyer fort ») : l'outil est choisi au POINTERDOWN, pas au « click »
// (qui attend le relâcher et s'annule si le doigt glisse un peu) ; retour visuel et vibration immédiats.
const PASTILLES = { excellent: "✓", correct: "~", deconseille: "!" };
let dernierAppuiOutil = 0;
function surAppui(element, action) {
  element.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault(); // pas de focus/clic fantôme, pas de délai
    dernierAppuiOutil = performance.now();
    action(e);
  });
  // clavier (Entrée, Espace) et lecteurs d'écran : le « click » sans pointeur
  element.addEventListener("click", e => { if (performance.now() - dernierAppuiOutil > 700) action(e); });
}

// Cartes du tiroir : le tiroir défile au doigt, donc on choisit au RELÂCHER si le doigt n'a presque pas bougé
// (< 12 px) ; pas de « click » (300 ms, annulé au moindre glissement).
function surTape(element, action) {
  let depart = null;
  element.addEventListener("pointerdown", e => { depart = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  element.addEventListener("pointerup", e => {
    if (!depart || depart.id !== e.pointerId) return;
    const bouge = Math.hypot(e.clientX - depart.x, e.clientY - depart.y);
    depart = null;
    if (bouge < 12) { dernierAppuiOutil = performance.now(); action(e); }
  });
  element.addEventListener("pointercancel", () => (depart = null));
  element.addEventListener("click", e => { if (performance.now() - dernierAppuiOutil > 700) action(e); });
}

function pastille(niveau) {
  const i = document.createElement("i");
  i.className = `compat compat-${niveau}`;
  i.textContent = PASTILLES[niveau];
  i.setAttribute("aria-hidden", "true");
  return i;
}

function construireOutils() {
  $("outils").replaceChildren(...OUTILS.map(outil => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "outil";
    b.dataset.outil = outil;
    const nom = document.createElement("span");
    nom.className = "outil-nom";
    nom.textContent = nomEtape(outil);
    const precis = document.createElement("span");
    precis.className = "outil-precis";
    b.append(document.createElement("canvas"), nom, precis, pastille("correct"));
    surAppui(b, () => appuiCategorie(outil));
    return b;
  }));
}

// Appui sur une catégorie : on la prend tout de suite ; le tiroir s'ouvre pour choisir l'outil adapté.
// Un 2e appui sur la catégorie en main ouvre/ferme le tiroir.
function appuiCategorie(outil) {
  const b = $("outils").querySelector(`[data-outil="${outil}"]`);
  if (b?.disabled) return;
  vibrer(etat.reglages.vibration, 8);
  audio.preparer();
  audio.jouer("clic");
  if (outil === selection) { basculerTiroir(outil); return; }
  choisirOutil(outil);
  if (etat.tutoriel.fini) ouvrirTiroir(outil); else fermerTiroir();
}

function majBoutonOutil(b) {
  const o = b.dataset.outil;
  const s = objetActif(etat);
  const id = instrumentChoisi(etat, o);
  const niveau = efficacite(id, s.definition.matiere);
  const cle = `${id}-${etat.equipes[o]}`;
  if (b.dataset.vignette !== cle) {
    b.dataset.vignette = cle;
    b.querySelector("canvas").replaceWith(vignetteInstrument(id, etat.equipes[o], 44));
  }
  b.querySelector(".outil-precis").textContent = nomInstrument(id);
  const p = b.querySelector(".compat");
  p.className = `compat compat-${niveau}`;
  p.textContent = PASTILLES[niveau];
  b.setAttribute("aria-pressed", String(o === selection));
  b.setAttribute("aria-label", t("outil.aria", { categorie: nomEtape(o), outil: nomInstrument(id), efficacite: t(`efficacite.${niveau}`) }));
  b.setAttribute("aria-expanded", String(tiroirOuvert === o));
  b.title = `${nomInstrument(id)} · ${nomArticle(o, etat.equipes[o])}`;
  b.disabled = !s.props.etapes.includes(o);
}

function choisirOutil(outil, son = true) {
  $("alerte").hidden = true;
  scene.terminerGeste();
  selection = outil;
  for (const b of $("outils").children) majBoutonOutil(b);
  $("indice").textContent = aideEtape(outil);
  delete $("indice").dataset.rien;
  if (son) majTuto();
  scene.majRestantes();
  afficherMesure(mesurer(objetActif(etat)));
  scene.demander();
}

// ---------- Tiroir d'outils ----------
let tiroirOuvert = null;
function basculerTiroir(outil) { if (tiroirOuvert === outil) fermerTiroir(); else ouvrirTiroir(outil); }
function fermerTiroir() {
  if (!tiroirOuvert) return;
  tiroirOuvert = null;
  $("tiroir").hidden = true;
  for (const b of $("outils").children) b.setAttribute("aria-expanded", "false");
}
function ouvrirTiroir(outil) {
  tiroirOuvert = outil;
  const s = objetActif(etat);
  const palier = etat.equipes[outil];
  $("tiroir-titre").textContent = t("tiroir.titre", { categorie: nomEtape(outil) });
  $("tiroir-liste").replaceChildren(...INSTRUMENTS[outil].map(i => {
    const e = etatInstrument(etat, i.id);
    const niveau = efficacite(i.id, s.definition.matiere);
    const carte = document.createElement("button");
    carte.type = "button";
    carte.className = `carte-outil${e.choisi ? " choisi" : ""}${e.possede ? "" : " absent"}`;
    carte.dataset.instrument = i.id;
    carte.setAttribute("aria-pressed", String(e.choisi));
    const nom = document.createElement("span");
    nom.className = "carte-outil-nom";
    nom.textContent = nomInstrument(i.id);
    const etiquette = document.createElement("span");
    etiquette.className = `carte-outil-effet effet-${niveau}`;
    etiquette.textContent = e.possede ? t(`efficacite.${niveau}`) : e.debloque ? t("tiroir.magasin") : t("tiroir.verrou", { n: i.atelier });
    carte.append(vignetteInstrument(i.id, palier, 48), nom, etiquette);
    if (e.possede) carte.append(pastille(niveau));
    carte.setAttribute("aria-label", `${nomInstrument(i.id)} : ${etiquette.textContent}`);
    surTape(carte, () => {
      if (!e.possede) {
        // 0.24.0 : « Au magasin » ouvre le magasin, directement sur cet outil
        if (e.debloque) { audio.jouer("clic"); fermerTiroir(); ouvrirMagasin(i.id); }
        else toast(t("tiroir.verrou.toast", { outil: nomInstrument(i.id), n: i.atelier }), 2600);
        return;
      }
      choisirInstrument(etat, i.id);
      vibrer(etat.reglages.vibration, 12);
      audio.jouer("clic");
      sauver();
      fermerTiroir();
      choisirOutil(outil, false);
    });
    return carte;
  }));
  $("tiroir").hidden = false;
  $("tiroir").dataset.categorie = outil;
  for (const b of $("outils").children) b.setAttribute("aria-expanded", String(b.dataset.outil === outil));
}
$("tiroir-fermer").addEventListener("click", fermerTiroir);
document.addEventListener("keydown", e => { if (e.key === "Escape") fermerTiroir(); });

// Outil déconseillé pour cette matière : message bienveillant (une fois par objet et par outil), jamais de blocage.
const conseilsVus = new Set();
function conseillerOutil(trait) {
  if (trait.article?.efficacite !== "deconseille") return;
  const s = trait.surface;
  const cle = `${etat.numero}-${s.id}-${trait.article.instrument}`;
  if (conseilsVus.has(cle)) return;
  conseilsVus.add(cle);
  const conseil = outilConseille(etat, trait.outil, s);
  const matiere = matiereAvecArticle(s.definition.matiere);
  toast(conseil && conseil !== trait.article.instrument
    ? t("outil.deconseille", { de: instrumentDe(trait.article.instrument), matiere, le: instrumentLe(conseil) })
    : t("outil.deconseille.seul", { outil: nomInstrument(trait.article.instrument), matiere }), 3600);
  vibrer(etat.reglages.vibration, [10, 40, 10]);
  return true;
}

// 0.31.3 : étape commencée mais pas finie, alors que le joueur tient déjà l'outil d'une étape suivante.
function etapeOubliee(s, m) {
  const ici = s.props.etapes.indexOf(selection);
  return s.props.etapes.find((e, i) => i < ici && !m.etapes[e] && (m.progression?.[e] ?? 0) >= .5) ?? null;
}
const oublisVus = new Set();
function prevenirOubli() {
  const s = objetActif(etat), e = etapeOubliee(s, mesurer(s)), cle = `${etat.numero}-${etat.prestige ?? ""}-${etat.actif}-${e}`;
  if (!e || oublisVus.has(cle)) return; // une fois par étape
  oublisVus.add(cle);
  toast(t("jeu.etape.oubliee", { etape: nomEtape(e) }), 2600);
  vibrer(etat.reglages.vibration, [10, 40, 10]);
}

function afficherMesure(m, tous = false) {
  const s = objetActif(etat);
  // 0.15.0 : la jauge montre l'étape de l'outil en main, mesurée cellule par cellule (100 % = tout est traité)
  const etapeJauge = s.props.etapes.includes(selection) ? selection : etapeSuivante(s, m);
  // 0.18.0 : objet fini malgré une crasse incrustée → « Fait au mieux », pas un faux « 100 % »
  // (0.19.0, Jack : le joueur n'a pas besoin de voir un pourcentage de paiement)
  const auMieux = m.fini && m.limitee;
  const valeur = m.fini ? 100 : Math.floor((m.progression?.[etapeJauge] ?? 0) * 100);
  $("jauge-nom").textContent = auMieux ? t("jeu.resultat") : m.fini ? t("jeu.aneuf.jauge") : nomEtape(etapeJauge);
  // 0.31.3 (vidéo de Jack : cochon laissé à 99 % sans le voir) : étape finie = gros ✓ vert, plus un simple « 100 % »
  const faite = m.fini || Boolean(m.etapes[etapeJauge]);
  $("pourcentage").textContent = faite ? "✓" : pourcent(Math.min(99, valeur));
  $("pourcentage").classList.toggle("faite", faite);
  $("proprete").style.width = `${valeur}%`;
  $("proprete").classList.toggle("fini", m.fini || valeur >= 100);
  $("proprete").dataset.etape = m.fini ? "fini" : etapeJauge;
  const suivante = etapeSuivante(s, m);
  const oubliee = etapeOubliee(s, m);
  for (const li of $("etapes").children) {
    const ok = m.etapes[li.dataset.etape];
    li.classList.toggle("oubliee", li.dataset.etape === oubliee);
    li.classList.toggle("validee", ok);
    li.classList.toggle("suivante", li.dataset.etape === suivante);
    li.firstElementChild.textContent = ok ? "✓" : li.dataset.etape === oubliee ? "!" : s.props.etapes.indexOf(li.dataset.etape) + 1;
  }
  for (const b of $("outils").children) b.classList.toggle("conseille", b.dataset.outil === suivante && b.dataset.outil !== selection);
  [...$("objets").children].forEach((b, i) => {
    const ici = i === etat.actif;
    b.setAttribute("aria-pressed", String(ici));
    if (!ici && !tous) return;
    const r = ici ? m : mesurer(etat.objets[i]);
    b.lastElementChild.textContent = r.fini ? (t(r.limitee ? "jeu.fait" : "jeu.aneuf")) : pourcent(r.avancement);
  });
}

function etapeValidee(etape, m) {
  const puce = [...$("etapes").children].find(li => li.dataset.etape === etape);
  if (puce) { puce.classList.remove("vient"); void puce.offsetWidth; puce.classList.add("vient"); } // le ✓ grossit un instant
  audio.jouer("etape");
  vibrer(etat.reglages.vibration, 15);
  const s = objetActif(etat);
  if (m.fini) {
    if (!m.limitee) { scene.briller(); audio.jouer("propre"); }
    vibrer(etat.reglages.vibration, [20, 40, 30]);
    const reste = etat.objets.findIndex(o => !mesurer(o).fini);
    $("indice").textContent = (reste >= 0 ? t(m.limitee ? "jeu.objet.mieux" : "jeu.objet.fini", { objet: nomObjet(s.id) })
      : t(etat.objets.some(o => mesurer(o).limitee) ? "jeu.peut.livrer.mieux" : "jeu.peut.livrer"));
    delete $("indice").dataset.rien;
    // 0.30.0 : seulement si le joueur n'a rien choisi entre-temps (il était arraché à l'objet qu'il nettoyait)
    const passer = () => {
      if (vue !== "jeu" || etat.livree || objetActif(etat) !== s) return;
      if (scene.geste) setTimeout(passer, 300); else choisirObjet(reste); // doigt encore posé : on attend qu'il se lève
    };
    if (reste >= 0 && reste !== etat.actif) setTimeout(passer, 1300);
  } else {
    const suivante = etapeSuivante(s, m);
    delete $("indice").dataset.rien;
    if (suivante) $("indice").textContent = t("jeu.etape.suivante", { etape: nomEtape(suivante).toLowerCase(), aide: aideEtape(suivante) });
  }
  sauver();
}

// ---------- Crasse incrustée : message explicatif, jamais de blocage sans issue (0.6.0) ----------
function afficherIncrustation(montrer) {
  const c = commandeEnCours(etat);
  if (!montrer || !c.tenace) { $("alerte").hidden = true; return; }
  const requis = MATERIEL[c.tenace.outil][c.tenace.palier];
  const possede = Math.max(...etat.possedes[c.tenace.outil]) >= c.tenace.palier;
  const manque = requis.prix - etat.solde;
  // 0.19.0 (Jack : « c'est beaucoup trop long, il faut le raccourcir ») : une phrase, aucun chiffre de paiement
  $("alerte-texte").textContent = t(possede ? "alerte.possede" : `alerte.texte.${c.tenace.outil}`, { requis: nomArticle(c.tenace.outil, c.tenace.palier) });
  $("alerte-reporter").hidden = !peutReporter(etat);
  // le bouton mis en avant : le magasin si la brosse est à portée, sinon « Finir quand même »
  const aPortee = possede || manque <= 0;
  $("alerte-magasin").classList.toggle("primaire", aPortee);
  $("alerte-finir").classList.toggle("primaire", !aPortee);
  $("alerte").hidden = false;
}
$("alerte-finir").addEventListener("click", () => {
  audio.jouer("clic");
  $("alerte").hidden = true;
  const suivante = etapeSuivante(objetActif(etat));
  delete $("indice").dataset.rien;
  if (suivante) $("indice").textContent = suivante === commandeEnCours(etat).tenace?.outil ? t("jeu.finir") : t("jeu.etape.suivante", { etape: nomEtape(suivante).toLowerCase(), aide: aideEtape(suivante) });
  majTuto();
});
$("alerte-magasin").addEventListener("click", () => { audio.jouer("clic"); $("alerte").hidden = true; ouvrirMagasin(); });
$("alerte-reporter").addEventListener("click", () => {
  if (!reporterCommande(etat)) return;
  incrustationsVues.clear(); // elle reviendra avec le même numéro : le message (et « Reporter ») doit réapparaître
  oublisVus.clear(); toastZonesVu.clear();
  audio.jouer("clic");
  selection = premiereEtape();
  sauver();
  changerVue("jeu");
  toast(t("alerte.reportee"), 2600);
});

// ---------- Livraison ----------
$("livrer").addEventListener("click", () => {
  if (etat.livree) return;
  audio.jouer("clic");
  scene.terminerGeste();
  const ev = evaluerCommande(etat);
  // 0.21.0 (Jack : « un tout petit message » si une étape manque) : une ligne par objet pas fini, et ce que ça coûte.
  // Objet fini (même « au mieux » de l'outil) : rien à signaler, on livre directement.
  const oublis = ev.objets.flatMap((m, i) => (m.fini ? [] : [[nomObjet(etat.objets[i].id), resumeOubli(m)]]));
  if (!oublis.length && ev.accepte) return effectuerLivraison();
  $("problemes").replaceChildren(...oublis.map(([titre, texte]) => {
    const li = document.createElement("li");
    const s = document.createElement("strong");
    s.textContent = titre;
    li.append(s, texte);
    return li;
  }));
  $("livrer-cout").textContent = t(ev.accepte ? "livrer.moins" : "livrer.refus");
  avalerClicFantome();
  $("confirmation").showModal();
});
function resumeOubli(m) {
  return m.manquantes.length === Object.keys(m.progression).length && m.manquantes.every(e => m.progression[e] <= 0) ? t("pb.rien")
    : t("pb.etapes", { etapes: m.manquantes.map(nomEtape).join(", ") });
}
$("reprendre").addEventListener("click", () => $("confirmation").close());
$("confirmer").addEventListener("click", () => { $("confirmation").close(); effectuerLivraison(); });

function effectuerLivraison() {
  const ev = livrer(etat);
  if (!ev) return;
  sauver();
  objetBilan = 0;
  changerVue("bilan");
  // Pub imposée (rythme décidé par Jack) : en bêta, emplacement de TEST uniquement ; rien de réel n'est branché.
  if (OUTILS_BETA && peutAfficherPubImposee({ moment: "bilan", commandesLivrees: etat.stats.livrees,
    commandesDepuisPub: etat.pub.depuis, nbObjets: etat.objets.length, enGeste: false,
    // pas encore de réponse au consentement = pas de pub imposée (la question revient au lancement suivant)
    tutoriel: !etat.tutoriel.fini, sansReponse: doitDemanderConsentement(etat), sansPub: etat.sansPub })) {
    // affichée tout de suite, au bilan ; comptée (derniereMs) seulement si elle s'affiche vraiment
    if (peutAfficherMaintenant({ vue, enGeste: Boolean(scene.geste) })) {
      montrerPubTest(t("pub.imposee"), 5, () => {});
      etat.pub.derniereMs = Date.now();
      etat.pub.depuis = 0;
      sauver();
    }
  }
  if (ev.accepte) {
    audio.jouer("succes");
    setTimeout(() => { audio.jouer("piece"); majSolde(true); }, 600);
    vibrer(etat.reglages.vibration, [15, 60, 15]);
  } else audio.jouer("refus");
}

// 0.27.0 : tous les objets restaurés → écran de fin. On reste sur le bilan : si une mise à jour ajoute des objets, le jeu
// reprend tout seul. Le joueur peut aussi renettoyer ses objets (jamais imposé).
// 0.29.1 : pendant un événement, le jeu continue avec les objets de l'événement pas encore restaurés.
const jeuFini = () => programmeFini(etat) && !etat.tourLibre && !objetsEvenementRestants(etat).length;
// 0.29.1 (Jack : « l'avancement du jeu est indépendant des événements ») : la fin du jeu s'affiche dès 100 / 100, même en plein
// événement ; ses objets restants continuent ensuite (bouton de l'écran de fin, ou commande suivante). Une fois par taille de catalogue.
const cleFin = () => `fin-${ORDRE.length}`;
const finAMontrer = () => jeuFini() || (catalogueRestaure(etat) && !etat.tourLibre && !(etat.tutoriel.astuces ?? []).includes(cleFin()));
function ouvrirFin() {
  if (!(etat.tutoriel.astuces ??= []).includes(cleFin())) { etat.tutoriel.astuces.push(cleFin()); sauver(); majSuivante(); }
  const ev = evenementActif(), reste = objetsEvenementRestants(etat).length;
  $("fin-evenement").hidden = !reste;
  if (reste) $("fin-evenement").textContent = `♥ ${t("fin.evenement", { nom: t(`evt.${ev.id}.nom`), n: ev.objets.length - reste, total: ev.objets.length })}`;
  $("fin-texte").textContent = t("fin.texte", { n: ORDRE.length });
  $("fin-bilan").textContent = t("fin.bilan", { commandes: etat.stats.acceptees, pieces: etat.stats.pieces });
  audio.jouer("propre");
  avalerClicFantome();
  $("fin").showModal();
}
$("fin-collection").addEventListener("click", () => { audio.jouer("clic"); $("fin").close(); retourDepuis = "bilan"; changerVue("collection"); });
$("fin-evenement").addEventListener("click", () => { $("fin").close(); $("suivante").click(); });
$("fin-rejouer").addEventListener("click", () => { $("fin").close(); etat.tourLibre = true; $("suivante").click(); });
$("suivante").addEventListener("click", () => {
  if (finAMontrer()) { ouvrirFin(); return; }
  if (!commandeSuivante(etat)) return;
  audio.jouer("clic");
  selection = premiereEtape();
  const sauve = sauver();
  changerVue("jeu");
  if (sauve) document.dispatchEvent(new Event("a-neuf-commande-neuve")); // moment sûr pour une mise à jour en attente (maj.js)
});

// ---------- Pack Prestige (0.29.0) ----------
function appliquerAmbiance() {
  const a = ambianceDe(etat);
  document.documentElement.dataset.ambiance = a;
  definirAmbiance(a);
  if (scene.surface) scene.demander(); // l'établi change tout de suite
}
function basculerPrestige(actif) {
  etat.sansPub = actif;
  sauver();
  appliquerAmbiance();
  prestige.maj();
  if ($("r-sans-pub")) $("r-sans-pub").textContent = t(actif ? "reglages.desactiver" : "reglages.activer");
  if (vue === "bilan") afficherBilan();
  else if (vue === "magasin") afficherMagasin();
  else if (vue === "collection") afficherCollection();
}
function lancerPrestige() {
  if (!commencerPrestige(etat)) return;
  audio.jouer("clic");
  selection = premiereEtape();
  sauver();
  changerVue("jeu");
}
$("prestige-suivante").addEventListener("click", lancerPrestige);
const prestige = installerPrestige({
  etat: () => etat,
  // Vente : bêta (gratuite, pour tester) ou vraie vente quand elle sera branchée. Google Play : rien d'affiché d'ici là.
  enVente: OUTILS_BETA || PRESTIGE.actif,
  debloquer: () => { if (!OUTILS_BETA) return; basculerPrestige(true); audio.jouer("succes"); toast(t("prestige.merci")); },
  choisir: a => { audio.jouer("clic"); etat.reglages.ambiance = a; sauver(); appliquerAmbiance(); if (vue === "bilan") preparerComparaison(); },
  commencer: lancerPrestige,
  peutCommencer: () => etat.livree,
  clic: () => { audio.jouer("clic"); scene.terminerGeste(); },
  annoncer: texte => toast(texte)
});
appliquerAmbiance();
prestige.maj();

// ---------- Bilan avec avant / après ----------
let partage = .5;
let animationReveal = 0;

// Rafraîchi aussi au retour dans l'appli : un événement a pu commencer ou finir entre-temps (0.29.1).
function majSuivante() {
  const suivante = prochaineCommande(etat);
  $("suivante").textContent = finAMontrer() ? t("fin.voir") : t(suivante.retour ? "bilan.suivante.retour" : "bilan.suivante.client", { client: suivante.client });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && vue === "bilan" && etat.bilan) majSuivante(); });
function afficherBilan() {
  const b = etat.bilan;
  if (!b) { changerVue("jeu"); return; }
  $("bilan-numero").textContent = etat.prestige != null ? `✦ ${t("prestige.jeu", { n: etat.prestige + 1, total: nbCommandesPrestige() })} · ${b.client}` : t("bilan.numero", { n: b.numero + 1, client: b.client });
  $("titre-bilan").textContent = b.accepte ? (b.etoiles === 3 ? t("bilan.orfevre") : t("bilan.acceptee")) : t("bilan.refusee");
  $("etoiles").replaceChildren(...[0, 1, 2].map(i => {
    const s = document.createElement("span");
    s.textContent = "★";
    s.className = i < b.etoiles ? "pleine" : "";
    s.style.animationDelay = `${.25 + i * .22}s`;
    return s;
  }));
  $("etoiles").setAttribute("aria-label", t("bilan.etoiles", { n: b.etoiles }));
  $("satisfaction").textContent = b.limitee ? t("bilan.satisfaction.limitee", { client: b.client }) : t("bilan.satisfaction", { client: b.client, pourcentage: b.satisfaction });
  $("bilan-liste").replaceChildren(...b.objets.map(o => {
    const li = document.createElement("li");
    const s = document.createElement("strong");
    // étape sautée ou matériel manquant : la raison en quelques mots, sans note chiffrée
    const oubli = o.problemes.find(p => p.startsWith(PB_ETAPES));
    const note = oubli || o.problemes.includes(PB_INCRUSTEE) ? "" : ` · ${o.note}/100`;
    s.textContent = `${o.rare ? "✦ " : ""}${nomObjet(o.id)}${o.rare ? t("bilan.doree") : ""}` + note;
    li.append(s, (oubli ? [oubli] : o.problemes).map(traduireProbleme).join(" · ") || t("bilan.impeccable"));
    return li;
  }));
  const details = [];
  if (b.prime) details.push(t("bilan.prime", { n: b.prime }));
  if (b.pourboire) details.push(t("bilan.pourboire", { n: b.pourboire }));
  if (b.bonusPieces) details.push(t("bilan.bonus", { n: b.bonusPieces }));
  $("recompense").textContent = b.accepte
    ? t("bilan.gain", { n: b.pieces }) + (b.limitee ? t("bilan.limitee") : "") + (details.length ? t("bilan.dont", { details: details.join(t("bilan.et")) }) : "")
    : t("bilan.aucune");
  // 0.31.0 : écrit sous le gain (le message flottant cachait le titre du bilan et s'ajoutait à la bulle du tutoriel)
  $("bilan-jour").hidden = !b.bonusJour;
  $("bilan-jour").textContent = b.bonusJour ? t("bilan.jour", { n: b.bonusJour }) : "";
  afficherLigneBilan($("recompense"), b.evenement); // 0.13.0 : progression de la collection d'événement
  const onglets = $("bilan-objets");
  onglets.hidden = etat.objets.length < 2;
  onglets.replaceChildren(...etat.objets.map((s, i) => {
    const bt = bouton(nomObjet(s.id), () => { objetBilan = i; preparerComparaison(); }, "");
    bt.setAttribute("aria-pressed", String(i === objetBilan));
    return bt;
  }));
  preparerComparaison();
  majSuivante();
  // 0.29.0 : commande Prestige, proposée à côté de la suivante (jamais imposée)
  const k = prochainePrestige(etat);
  $("prestige-suivante").hidden = k === null;
  if (k !== null) $("prestige-suivante").textContent = `✦ ${t("prestige.commencer", { client: clientPrestige(k) })}`;
  const bDoubler = $("doubler");
  // pub récompensée : seulement PROPOSÉE (bouton) ; elle ne démarre que si le joueur appuie (demande explicite)
  if (bDoubler) bDoubler.hidden = !(OUTILS_BETA && peutDoublerGain({ accepte: b.accepte, dejaDouble: b.double,
    tutoriel: !etat.tutoriel.fini, refus: etat.refusPub, demandeParJoueur: true }));
}

let imagesComparaison = null;
function imageSurface(surface) {
  const c = document.createElement("canvas");
  c.width = W * 2; c.height = H * 2;
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.drawImage(fondObjet(surface.id, etat.atelier, surface.rare), 0, 0, W, H);
  new CoucheSalete(surface, cheminObjet(surface.id), { ...reglagesEau(surface.id, surface.rare) }).dessiner(g);
  return c;
}

function preparerComparaison() {
  [...$("bilan-objets").children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === objetBilan)));
  const s = etat.objets[objetBilan];
  const c = commandeEnCours(etat);
  const avant = creerSurface(s.id, graineObjet(etat.numero, objetBilan), !c.guidee,
    { niveau: c.guidee ? 1 : etat.boutiqueCommande ?? 1 }); // 0.28.1 : l'« avant » a la saleté du niveau d'atelier, comme sur l'établi
  avant.rare = s.rare; // 0.31.4 : l'« avant » d'une édition dorée est doré aussi
  imagesComparaison = { avant: imageSurface(avant), apres: imageSurface(s) };
  cancelAnimationFrame(animationReveal);
  const debut = performance.now();
  const anim = t => {
    const k = Math.min(1, (t - debut) / 1400);
    partage = 1 - .5 * (1 - Math.pow(1 - k, 3));
    dessinerComparaison();
    if (k < 1) animationReveal = requestAnimationFrame(anim);
  };
  animationReveal = requestAnimationFrame(anim);
}

function dessinerComparaison() {
  if (!imagesComparaison) return;
  const cv = $("comparaison");
  const g = cv.getContext("2d");
  const x = Math.round(cv.width * partage);
  g.drawImage(imagesComparaison.apres, 0, 0, cv.width, cv.height);
  g.save();
  g.beginPath(); g.rect(0, 0, x, cv.height); g.clip();
  g.drawImage(imagesComparaison.avant, 0, 0, cv.width, cv.height);
  g.restore();
  $("poignee").style.left = `${partage * 100}%`;
}

(() => {
  const zone = document.querySelector(".avant-apres");
  let tire = false;
  const placer = e => {
    const r = zone.getBoundingClientRect();
    partage = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    dessinerComparaison();
  };
  zone.addEventListener("pointerdown", e => { tire = true; cancelAnimationFrame(animationReveal); zone.setPointerCapture(e.pointerId); placer(e); });
  zone.addEventListener("pointermove", e => tire && placer(e));
  const fin = () => (tire = false);
  zone.addEventListener("pointerup", fin);
  zone.addEventListener("pointercancel", fin);
})();

// ---------- Logo JS GAMES au lancement (0.23.0) : 1,8 s une fois le jeu prêt ; un appui le passe ----------
for (const evt of ["animationend", "click"]) $("studio")?.addEventListener(evt, e => { if (e.target.id === "studio") e.target.remove(); });
setTimeout(() => { if (performance.now() > 5500) { $("studio")?.remove(); return; } $("studio")?.classList.add("pret"); setTimeout(() => $("studio")?.remove(), 2500); }, 0);

// ---------- Pubs de TEST (bêta seulement) : aucun SDK, aucun revenu, juste le rythme et l'emplacement ----------
function montrerPubTest(texte, secondes, ensuite) {
  const fond = $("pub-test");
  if (!fond) { ensuite(); return; }
  $("pub-test-texte").textContent = texte + (pubPersonnalisee({ refus: etat.refusPub, consentement: etat.consentementPub }) ? "" : t("pub.non.perso"));
  const b = $("pub-test-fermer");
  let reste = secondes;
  b.disabled = true;
  b.textContent = t("pub.fermer.dans", { n: reste });
  fond.hidden = false;
  const minuterie = setInterval(() => {
    reste--;
    if (reste > 0) { b.textContent = t("pub.fermer.dans", { n: reste }); return; }
    clearInterval(minuterie);
    b.disabled = false;
    b.textContent = t("pub.fermer");
  }, 1000);
  b.onclick = () => { b.onclick = null; fond.hidden = true; ensuite(); }; // une pub = une seule récompense
}
// Coup de pouce (0.23.0, idée de Jack) : il manque un peu de pièces pour un achat → bouton « ▶ 1 pub » ou « ▶ 2 pubs ».
// Un appui = une pub, jamais lancée sans lui ; les pièces arrivent après chaque pub. `ensuite(pret)` : le compte y est-il ?
function boutonCoupDePouce(prix, nom, ensuite) {
  if (!OUTILS_BETA) return null;
  const n = pubsCoupDePouce({ manque: prix - etat.solde, niveau: etat.boutique, tutoriel: !etat.tutoriel.fini, refus: etat.refusPub, demandeParJoueur: true });
  if (!n) return null;
  const b = bouton(t(n > 1 ? "pub.pouce.n" : "pub.pouce.un", { n }), () => {
    montrerPubTest(t("pub.pieces"), 3, () => {
      const pieces = coupDePouce(etat, prix);
      if (!pieces) return;
      sauver(); majSolde(true); audio.jouer("piece");
      toast(t("pub.gain", { n: pieces }));
      messageMagasin(t("pub.gain", { n: pieces }));
      ensuite(etat.solde >= prix);
    });
  }, "bouton pub-recompense");
  b.setAttribute("aria-label", t(n > 1 ? "pub.pouce.aria.n" : "pub.pouce.aria.un", { n, article: nom }));
  return b;
}
$("doubler")?.addEventListener("click", () => {
  montrerPubTest(t("pub.doubler"), 3, () => {
    const gain = doublerGain(etat);
    if (gain) { sauver(); majSolde(true); audio.jouer("piece"); toast(t("pub.gain", { n: gain })); $("doubler").hidden = true; }
  });
});
$("r-sans-pub")?.addEventListener("click", () => {
  basculerPrestige(!etat.sansPub);
  toast(etat.sansPub ? t("reglages.sans.pub.on") : t("reglages.sans.pub.off"));
});

// ---------- La rue : agrandir l'atelier (0.7.0) ----------
let animationRue = 0;
let niveauAffiche = 1;
// 0.16.0 (Jack : « trop de texte ») : un gros bouton « Améliorer la cabane » (le nom suit le niveau actuel), le prix,
// et 2-3 avantages en icônes + quelques mots. Le détail (difficulté…) n'apparaît que dans la confirmation.
const ICONES_AVANTAGE = {
  pieces: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4" fill="#e7b94a" stroke="#8a5a16" stroke-width="1.6"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#fff2c4" stroke-width="1.3" opacity=".8"/></svg>',
  outils: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l7.5-7.5" stroke="#5a3b22" stroke-width="2.6" stroke-linecap="round"/><path d="M11.6 9.4c-.9-2.6.9-5.4 3.7-5.4l-1.9 2.4 1.1 2.2 2.3.6 2.2-2.1c.4 3-2.6 5.1-5.3 4.1z" fill="#9fb7c6" stroke="#38505e" stroke-width="1.2" stroke-linejoin="round"/><path d="M14 15.2l4.6 4.6" stroke="#2d604c" stroke-width="2.4" stroke-linecap="round"/><path d="M12.6 13.6l2.8-2.8 2.2 2.2-2.8 2.8z" fill="#d9a93f" stroke="#5a3b22" stroke-width="1"/></svg>',
  objets: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="9" width="8" height="9.5" rx="1.6" fill="#f6ecd8" stroke="#5a3b22" stroke-width="1.5"/><rect x="12.5" y="6" width="8" height="12.5" rx="1.6" fill="#e9d6b0" stroke="#5a3b22" stroke-width="1.5"/><path d="M16.5 9.3v6M13.5 12.3h6" stroke="#2d604c" stroke-width="2" stroke-linecap="round"/></svg>',
  precieux: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h10l3.5 4.6L12 20 3.5 9.1z" fill="#bfe3e6" stroke="#2f5f6b" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.5 9.1h17M9.5 4.5L12 20l2.5-15.5" fill="none" stroke="#2f5f6b" stroke-width="1.1"/></svg>'
};
function avantagesNiveau(suivant) {
  const liste = [];
  const valeur = langue() === "fr" ? String(suivant.valeur).replace(".", ",") : String(suivant.valeur);
  liste.push(["pieces", t("rue.av.pieces", { valeur })]);
  if (nouveauxOutils(suivant.niveau).length || paliersDuNiveau(suivant.niveau).length) liste.push(["outils", t("rue.av.outils")]);
  return liste.slice(0, 3);
}
function majTextesRue() {
  const n = infosNiveau(etat.boutique);
  $("rue-niveau").textContent = t("rue.niveau", { n: n.niveau, max: NIVEAU_MAX });
  $("titre-rue").textContent = nomNiveau(n.niveau);
  const suivant = prochainNiveau(etat);
  const bouton = $("agrandir");
  const avantages = $("rue-avantages");
  $("rue-apport").hidden = !suivant;
  if (suivant) $("rue-apport").textContent = t("rue.apport", { n: suivant.niveau });
  if (!suivant) {
    avantages.replaceChildren();
    const li = document.createElement("li");
    li.className = "avantage max";
    li.textContent = t("rue.max");
    avantages.append(li);
    bouton.hidden = true;
    $("rue-manque").hidden = true;
  } else {
    avantages.replaceChildren(...avantagesNiveau(suivant).map(([icone, texte]) => {
      const li = document.createElement("li");
      li.className = `avantage avantage-${icone}`;
      li.innerHTML = ICONES_AVANTAGE[icone];
      const s = document.createElement("span");
      s.textContent = texte;
      li.append(s);
      return li;
    }));
    bouton.hidden = false;
    $("agrandir-texte").textContent = t("rue.ameliorer", { nom: nomNiveauPhrase(n.niveau) });
    const prix = $("agrandir-prix");
    prix.replaceChildren();
    const p = document.createElement("span"); p.className = "piece"; p.setAttribute("aria-hidden", "true");
    prix.append(p, String(suivant.prix));
    const manque = suivant.prix - etat.solde;
    bouton.disabled = manque > 0;
    bouton.classList.toggle("pret", manque <= 0);
    bouton.setAttribute("aria-label", `${t("rue.ameliorer", { nom: nomNiveauPhrase(n.niveau) })} : ${t("amelioration.prix", { prix: suivant.prix })}`);
    $("rue-manque").hidden = manque <= 0;
    $("rue-manque").textContent = manque > 0 ? encorePieces(manque) : "";
  }
  const pouce = suivant ? boutonCoupDePouce(suivant.prix, nomNiveau(suivant.niveau), pret => { majTextesRue(); if (pret) $("agrandir").click(); }) : null;
  $("rue-pouce").replaceChildren(...(pouce ? [pouce] : []));
  afficherDecorations();
  majSolde();
}

// Décorations de la rue (0.9.0) : le puits de pièces de fin de partie, purement décoratif.
function afficherDecorations() {
  const zone = $("rue-decorations");
  const possedees = etat.decorations ?? [];
  const h3 = document.createElement("h3");
  h3.textContent = `${t("deco.titre")} · ${t("deco.compte", { n: possedees.length, total: DECORATIONS.length })}`;
  const aide = document.createElement("p");
  aide.className = "petit-texte";
  aide.textContent = possedees.length === DECORATIONS.length ? t("deco.complete") : t("deco.aide");
  const liste = document.createElement("div");
  liste.className = "paliers";
  for (const d of DECORATIONS) {
    const e = etatDecoration(etat, d.id);
    const carte = document.createElement("article");
    carte.className = `article${e.possede ? " equipe" : ""}${e.debloquee ? "" : " verrou"}`;
    const nom = document.createElement("span"); nom.className = "nom"; nom.textContent = nomDecoration(d.id);
    const prix = document.createElement("span"); prix.className = "prix";
    prix.append(...contenuPrix(d.prix, e.possede));
    const texte = e.possede ? t("magasin.installe") : !e.debloquee ? t("magasin.palier.verrou", { n: d.niveauMin })
      : e.manque > 0 ? encorePieces(e.manque) : t("magasin.acheter");
    const action = bouton(texte, () => {
      const r = acheterDecoration(etat, d.id);
      if (!r.ok) return;
      sauver();
      audio.jouer("achat");
      vibrer(etat.reglages.vibration, [15, 30, 15]);
      toast(r.complete ? t("deco.complete") : t("deco.installee", { nom: nomDecoration(d.id) }));
      majTextesRue();
    }, `bouton petit${e.abordable ? " primaire" : ""}`);
    action.disabled = !e.abordable;
    action.dataset.decoration = d.id;
    carte.append(nom, prix, action);
    liste.append(carte);
  }
  zone.replaceChildren(h3, aide, liste);
  const recompense = carteRecompenseRue(etat); // 0.13.0 : décoration exclusive d'événement (non achetable)
  if (recompense) zone.append(recompense);
}

// Animation d'évolution « façon Pokémon » (0.16.0, idée de Jack) : 2,6 s où l'on ne peut plus toucher l'écran :
// le bâtiment pulse de plus en plus vite, un flash blanc grossit jusqu'à tout couvrir, le nouveau bâtiment apparaît
// dans des étincelles, son de réussite ; puis tout redevient jouable. Mouvement réduit : version courte (0,9 s, fondu).
let evolution = null; // { debut, duree, reduit, ancien, nouveau, change }
const mouvementReduit = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

function afficherRue() {
  niveauAffiche = etat.boutique;
  majTextesRue();
  // 0.11.0 : dézoom de la porte de l'atelier jusqu'à la rue entière (1,8 s, parallaxe ciel / lointain / rue)
  cancelAnimationFrame(animationRue);
  const cv = $("rue-canvas");
  const g = cv.getContext("2d");
  g.setTransform(cv.width / 400, 0, 0, cv.height / 300, 0, 0);
  preparerRue(g, niveauAffiche); // le décor est peint avant de lancer l'horloge : pas d'à-coup au départ
  const debut = performance.now();
  let suivantPrepare = false;
  const boucle = t => {
    if (vue !== "rue") return;
    const k = Math.min(1, Math.max(0, (t - debut) / 1800));
    const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    let zoom = 1 + 1.5 * (1 - e);
    let ev = null;
    if (evolution) {
      ev = phaseEvolution(evolution, t);
      zoom += ev.pulse;
      if (ev.change && niveauAffiche !== evolution.nouveau) { niveauAffiche = evolution.nouveau; majTextesRue(); }
    }
    g.setTransform(cv.width / 400, 0, 0, cv.height / 300, 0, 0);
    // 0.13.0 : décor d'événement et récompense dans le plan de la rue (ils suivent le zoom et la parallaxe)
    dessinerRue(g, niveauAffiche, t, { zoom, decorations: etat.decorations,
      apres: (gr, px) => dessinerRueEvenement(gr, t, { actif: Boolean(evenementActif()), recompenses: etat.recompensesEvenement ?? [], px }) });
    if (k >= 1 && !suivantPrepare && niveauAffiche < 5) { suivantPrepare = true; preparerRue(g, niveauAffiche + 1); }
    if (ev) {
      dessinerEvolution(g, ev);
      if (ev.fini) finirEvolution();
    }
    animationRue = requestAnimationFrame(boucle);
  };
  animationRue = requestAnimationFrame(boucle);
}

function lancerEvolution(ancien, nouveau) {
  const reduit = mouvementReduit();
  evolution = { debut: performance.now(), duree: reduit ? DUREE_EVOLUTION_REDUITE_MS : DUREE_EVOLUTION_MS, reduit, ancien, nouveau };
  // non interactif pendant l'animation : rien ne se touche (ni boutons, ni retour), lecteurs d'écran prévenus
  $("app").inert = true;
  $("app").setAttribute("aria-busy", "true");
  $("app").classList.add("evolution");
  const annonce = $("rue-evolution");
  annonce.textContent = t("rue.evolution", { nom: nomNiveau(nouveau) });
  annonce.hidden = false;
  annonce.classList.remove("visible");
  setTimeout(() => annonce.classList.add("visible"), reduit ? 300 : DUREE_EVOLUTION_MS * .55);
  audio.jouer("evolution");
  setTimeout(() => audio.jouer("succes"), (reduit ? .45 : .56) * evolution.duree);
  vibrer(etat.reglages.vibration, reduit ? 30 : [20, 60, 20, 60, 40]);
  // filet de sécurité : si l'image ne tourne pas (onglet caché…), on rend la main quand même
  clearTimeout(lancerEvolution.secours);
  lancerEvolution.secours = setTimeout(() => evolution && finirEvolution(), evolution.duree + 600);
}

function finirEvolution() {
  if (!evolution) return;
  const fin = evolution;
  evolution = null;
  clearTimeout(lancerEvolution.secours);
  niveauAffiche = fin.nouveau;
  $("app").inert = false;
  $("app").removeAttribute("aria-busy");
  $("app").classList.remove("evolution");
  setTimeout(() => { $("rue-evolution").hidden = true; $("rue-evolution").classList.remove("visible"); }, 1400);
  majTextesRue();
  toast(t("rue.agrandi", { nom: nomNiveau(fin.nouveau) }));
  lancerMusique(); // l'ambiance suit le niveau de l'atelier
  setTimeout(() => { if (vue === "rue" && !evolution) annoncerNouveauxOutils(); }, 500);
}

// 0.15.0 (Jack : « en bas, à côté de Magasin ») puis 0.16.0 : la maison est en bas, à portée du pouce ; badge qui pulse
// quand l'amélioration suivante est abordable.
surAppui($("agrandir-bas"), () => { audio.jouer("clic"); vibrer(etat.reglages.vibration, 8); retourDepuis = vue; changerVue("rue"); });
function majBoutonAgrandir() {
  const suivant = prochainNiveau(etat);
  const pret = Boolean(suivant && etat.solde >= suivant.prix);
  $("agrandir-bas").classList.toggle("pret", pret);
  $("agrandir-bas").setAttribute("aria-label", pret ? t("jeu.agrandir.pret") : t("jeu.agrandir.aria"));
}

// Annonce « Nouveaux outils débloqués ! » (à l'amélioration, et une fois pour les sauvegardes d'avant la 0.15.0) ;
// 0.16.0 : avec les gammes (Pro, Expert) qui s'ouvrent à ce niveau.
function annoncerNouveauxOutils() {
  const niveau = etat.boutique ?? 1;
  const vus = etat.nouveauxOutilsVus ?? 1;
  const lot = (etat.lotOutils ?? 0) < LOT_OUTILS ? outilsDesLots(etat.lotOutils).filter(id => instrument(id).atelier <= Math.min(vus, niveau)) : [];
  if (niveau <= vus && !lot.length) return false;
  const ids = [...lot];
  const gammes = [];
  for (let n = vus + 1; n <= niveau; n++) { ids.push(...nouveauxOutils(n)); gammes.push(...paliersDuNiveau(n)); }
  etat.nouveauxOutilsVus = Math.max(vus, niveau);
  etat.lotOutils = LOT_OUTILS;
  sauver();
  if (!ids.length && !gammes.length) return false;
  // 0.16.0 (coordinateur : « trop long ») : résumé en 2 lignes au plus (gammes, outils), chacune avec une petite
  // rangée d'icônes ; le détail est au magasin (bouton « Voir le magasin »).
  const lignes = [];
  const ligne = (vignettes, texte) => {
    const li = document.createElement("li");
    li.style.animationDelay = `${.15 + lignes.length * .12}s`;
    const icones = document.createElement("span");
    icones.className = "icones";
    icones.append(...vignettes.slice(0, 5));
    const s = document.createElement("strong");
    s.textContent = texte;
    li.append(icones, s);
    lignes.push(li);
  };
  if (gammes.length) {
    const palier = Math.max(...gammes.map(g => g.palier));
    const memes = gammes.filter(g => g.palier === palier);
    ligne(memes.map(g => vignetteOutil(g.outil, g.palier, 34)), memes.length >= OUTILS.length
      ? t("nouveaux.gammes.toutes", { palier: nomPalier(palier) })
      : t("nouveaux.gammes", { palier: nomPalier(palier), categories: memes.map(g => nomEtape(g.outil)).join(", ") }));
  }
  if (ids.length) {
    ligne(ids.map(id => vignetteInstrument(id, etat.equipes[instrument(id).categorie], 34)),
      ids.length === 1 ? t("nouveaux.outil.un", { outil: nomInstrument(ids[0]) }) : t("nouveaux.outils.n", { n: ids.length }));
  }
  $("nouveaux-liste").replaceChildren(...lignes);
  $("nouveaux-outils").showModal();
  return true;
}
$("nouveaux-voir").addEventListener("click", () => { $("nouveaux-outils").close(); audio.jouer("clic"); ouvrirMagasin(); requestAnimationFrame(() => $("magasin-outils")?.scrollIntoView({ block: "start" })); });
$("nouveaux-plus-tard").addEventListener("click", () => { $("nouveaux-outils").close(); audio.jouer("clic"); });
const fermerRue = () => { if (evolution) return; audio.jouer("clic"); changerVue(retourDepuis === "bilan" ? "bilan" : "jeu"); };
$("fermer-rue").addEventListener("click", fermerRue);
$("croix-rue").addEventListener("click", fermerRue);

// « Améliorer la cabane » : la confirmation dit en quelques mots ce qui change (nouveau bâtiment, prix, difficulté).
$("agrandir").addEventListener("click", () => {
  const suivant = prochainNiveau(etat);
  if (!suivant || etat.solde < suivant.prix || evolution) return;
  audio.jouer("clic");
  const actuel = infosNiveau(etat.boutique);
  $("titre-amelioration").textContent = t("amelioration.titre", { nom: nomNiveauPhrase(actuel.niveau) });
  $("amelioration-prix").replaceChildren();
  const p = document.createElement("span"); p.className = "piece"; p.setAttribute("aria-hidden", "true");
  $("amelioration-prix").append(p, t("amelioration.prix", { prix: suivant.prix }));
  const details = [t("amelioration.devient", { nom: nomNiveau(suivant.niveau) })];
  // 0.20.0 : chaque amélioration annonce son défi (et le matériel qu'il demande)
  const defi = DEFIS.find(d => d.niveau === suivant.niveau);
  details.push(defi ? t(`amelioration.defi.${defi.outil}`, { requis: nomArticle(defi.outil, defi.palier) }) : t("amelioration.sales"));
  details.push(t("amelioration.effet"));
  $("amelioration-details").replaceChildren(...details.map((d, i) => {
    const li = document.createElement("li");
    li.textContent = d;
    if (i === 1 && defi) li.className = "attention";
    return li;
  }));
  $("confirmer-amelioration").showModal();
});
const fermerConfirmationAmelioration = () => { audio.jouer("clic"); $("confirmer-amelioration").close(); };
$("amelioration-annuler").addEventListener("click", fermerConfirmationAmelioration);
$("croix-amelioration").addEventListener("click", fermerConfirmationAmelioration);
$("amelioration-ok").addEventListener("click", () => {
  $("confirmer-amelioration").close();
  const ancien = etat.boutique;
  const r = agrandir(etat);
  if (!r.ok) return;
  sauver();
  majSolde();
  lancerEvolution(ancien, r.niveau.niveau);
});

// ---------- Missions du jour (0.7.0) ----------
function majPastilleMissions() {
  const j = actualiserJournal(etat, jourDe());
  $("pastille-missions").hidden = !j.missions.some(m => !m.reclamee && m.progression >= m.cible);
}
function afficherMissions() {
  const j = actualiserJournal(etat, jourDe());
  $("commande-du-jour").textContent = j.commandeDuJourFaite ? t("missions.jour.fait") : t("missions.jour");
  $("liste-missions").replaceChildren(...j.missions.map(m => {
    const li = document.createElement("li");
    li.className = "mission";
    const ligne = document.createElement("span");
    ligne.textContent = t("missions.ligne", { texte: texteMission(m), progression: m.progression, cible: m.cible, recompense: m.recompense });
    const action = bouton(m.reclamee ? t("missions.recu") : t("missions.reclamer"), () => {
      const r = reclamerMission(etat, m.id);
      if (!r.ok) return;
      sauver(); majSolde(true); audio.jouer("piece");
      afficherMissions(); majPastilleMissions();
    }, "bouton petit");
    action.disabled = m.reclamee || m.progression < m.cible;
    const barre = document.createElement("i");
    barre.className = "barre-mission";
    const rempli = document.createElement("b");
    rempli.style.width = `${Math.round(m.progression / m.cible * 100)}%`;
    barre.append(rempli);
    li.append(ligne, action, barre);
    return li;
  }));
}
$("ouvrir-missions").addEventListener("click", () => { audio.jouer("clic"); afficherMissions(); $("missions").showModal(); });
$("fermer-missions").addEventListener("click", () => $("missions").close());
$("croix-missions").addEventListener("click", () => { audio.jouer("clic"); $("missions").close(); });

// ---------- Magasin ----------
function ouvrirMagasin(idOutil = null) {
  retourDepuis = vue;
  ancreMagasin = null;
  messageMagasin("");
  changerVue("magasin");
  const carte = idOutil && $("articles").querySelector(`article[data-instrument="${idOutil}"]`);
  if (carte) requestAnimationFrame(() => { carte.scrollIntoView({ block: "center" }); carte.classList.add("vise"); });
}
// 0.24.0 : message d'achat flottant, visible même quand on a fait défiler le magasin
function messageMagasin(texte) {
  const m = $("message-magasin");
  m.classList.remove("montre");
  m.textContent = texte;
  if (texte) { void m.offsetWidth; m.classList.add("montre"); }
}
const encorePieces = n => t(n > 1 ? "rue.encore" : "rue.encore.un", { n });
// Prix d'une carte : déjà acheté → « Acheté » (un prix laissait croire qu'il fallait encore payer)
function contenuPrix(prix, possede) {
  if (possede || !prix) return [t(prix ? "magasin.deja" : "magasin.inclus")];
  const p = document.createElement("span"); p.className = "piece";
  return [p, String(prix)];
}
$("ouvrir-magasin").addEventListener("click", () => { audio.jouer("clic"); ouvrirMagasin(); });
$("bilan-magasin").addEventListener("click", () => { audio.jouer("clic"); ouvrirMagasin(); });
const fermerMagasin = () => { audio.jouer("clic"); changerVue(retourDepuis === "bilan" ? "bilan" : "jeu"); };
$("fermer-magasin").addEventListener("click", fermerMagasin);
$("croix-magasin").addEventListener("click", fermerMagasin); // 0.16.0 : croix en haut à droite (en plus de Retour)

// 0.16.0 : petit cadenas des articles pas encore débloqués par le niveau d'atelier
function cadenas() {
  const c = document.createElement("span");
  c.className = "cadenas";
  c.setAttribute("aria-hidden", "true");
  c.innerHTML = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="#d9a93f" stroke="#5a3b22" stroke-width="1.5"/><path d="M8.3 10.5V8a3.7 3.7 0 0 1 7.4 0v2.5" fill="none" stroke="#5a3b22" stroke-width="1.8"/><circle cx="12" cy="15.2" r="1.5" fill="#5a3b22"/></svg>';
  return c;
}

function stat(nom, valeur) {
  const d = document.createElement("span");
  d.className = "stat";
  const n = document.createElement("span");
  n.textContent = nom;
  const i = document.createElement("i");
  const b = document.createElement("b");
  b.style.width = `${Math.round(valeur * 100)}%`;
  i.append(b);
  d.append(n, i);
  return d;
}

function afficherMagasin() {
  majSolde();
  const famillesHtml = OUTILS.map(outil => {
    const famille = document.createElement("section");
    famille.className = "famille";
    const h3 = document.createElement("h3");
    h3.textContent = t("magasin.gamme", { categorie: nomEtape(outil) });
    const paliers = document.createElement("div");
    paliers.className = "paliers";
    MATERIEL[outil].forEach((a, index) => {
      const e = etatArticle(etat, outil, index);
      const carte = document.createElement("article");
      carte.className = `article${e.equipe ? " equipe" : ""}`;
      const nom = document.createElement("span");
      nom.className = "nom";
      nom.textContent = nomArticle(outil, index);
      const pal = document.createElement("span");
      pal.className = "surtitre";
      pal.textContent = nomPalier(index);
      const stats = document.createElement("div");
      stats.className = "stats";
      stats.append(stat(t("magasin.force", { n: puissance(a) }), puissance(a) / 100), stat(t("magasin.rayon", { n: a.rayon }), a.rayon / 50));
      const effet = document.createElement("span");
      effet.className = "effet";
      effet.textContent = effetArticle(outil, index);
      const prix = document.createElement("span");
      prix.className = "prix";
      prix.append(...contenuPrix(a.prix, e.possede));
      const manque = a.prix - etat.solde;
      // 0.16.0 : gamme pas encore débloquée par le niveau d'atelier → grisée, cadenas + « Atelier niveau 2 »
      const verrou = !e.debloque;
      const texte = e.equipe ? t("magasin.equipe") : e.possede ? t("magasin.equiper") : verrou ? t("magasin.palier.verrou", { n: e.niveauRequis })
        : manque > 0 ? encorePieces(manque) : t("magasin.acheter");
      const action = bouton(texte, () => acheter(outil, index), `bouton${!e.possede && !e.equipe && !verrou && manque <= 0 ? " primaire" : ""}${verrou ? " verrouille" : ""}`);
      action.disabled = e.equipe || !e.abordable;
      action.dataset.outil = outil;
      action.dataset.palier = index;
      action.setAttribute("aria-label", verrou ? t("magasin.palier.verrou.aria", { article: nomArticle(outil, index), n: e.niveauRequis })
        : t("magasin.aria", { action: texte, article: nomArticle(outil, index) }));
      if (verrou) {
        carte.classList.add("verrou");
        carte.dataset.niveauRequis = e.niveauRequis;
        carte.append(cadenas());
      }
      carte.append(pal, vignetteOutil(outil, index, 56), nom, stats, effet, prix, action);
      const pouce = !e.possede && !verrou ? boutonCoupDePouce(a.prix, nomArticle(outil, index), pret => (pret ? acheter(outil, index) : afficherMagasin())) : null;
      if (pouce) carte.append(pouce);
      paliers.append(carte);
    });
    famille.append(h3, paliers);
    return famille;
  });
  const avant = boutonAncre()?.getBoundingClientRect().top;
  $("articles").replaceChildren(...prestige.carteMagasin(), sectionOutils(), ...famillesHtml, sectionAtelier());
  const b = avant === undefined ? null : boutonAncre();
  if (b) window.scrollBy({ top: b.getBoundingClientRect().top - avant, behavior: "instant" });
}
// 0.31.4 (vidéo de Jack) : après un achat, les autres cartes changent de hauteur (« ou 1 pub ») et la liste sautait sous le
// doigt. La carte touchée reste exactement à sa place.
let ancreMagasin = null;
const boutonAncre = () => (ancreMagasin ? $("articles").querySelector(ancreMagasin) : null);
$("articles").addEventListener("click", e => {
  const d = e.target.closest("article")?.querySelector("button[data-instrument], button[data-palier], button[data-atelier]")?.dataset;
  ancreMagasin = !d ? null : d.instrument ? `button[data-instrument="${d.instrument}"]` : d.atelier ? `button[data-atelier="${d.atelier}"]`
    : `button[data-outil="${d.outil}"][data-palier="${d.palier}"]`;
}, true);

// 0.15.0 : outils par matière, débloqués par le niveau d'atelier, rangés par catégorie.
function sectionOutils() {
  const famille = document.createElement("section");
  famille.className = "famille outils-matiere";
  famille.id = "magasin-outils";
  const h3 = document.createElement("h3");
  h3.textContent = t("magasin.outils");
  const aide = document.createElement("p");
  aide.className = "petit-texte";
  aide.textContent = t("magasin.outils.aide");
  const regle = document.createElement("p"); // 0.24.0 (Jack : « on a l'impression qu'on peut l'avoir seulement avec une pub »)
  regle.className = "regle-magasin";
  regle.textContent = t(etat.boutique < NIVEAU_MAX ? "magasin.regle" : "magasin.regle.max");
  famille.append(regle, h3, aide);
  const matiere = objetActif(etat)?.definition.matiere;
  for (const outil of OUTILS) {
    const titre = document.createElement("h4");
    titre.textContent = nomEtape(outil);
    const liste = document.createElement("div");
    liste.className = "rayon-outils";
    for (const i of INSTRUMENTS[outil]) {
      const e = etatInstrument(etat, i.id);
      const carte = document.createElement("article");
      carte.className = `article outil-magasin${e.choisi ? " equipe" : ""}${e.debloque || e.possede ? "" : " verrou"}`;
      carte.dataset.instrument = i.id;
      const nom = document.createElement("span"); nom.className = "nom"; nom.textContent = nomInstrument(i.id);
      const ideal = document.createElement("span"); ideal.className = "ideal";
      ideal.textContent = t("magasin.ideal", { matieres: i.e.map(m => nomMatiere(m)).join(", ") || "—" });
      const prix = document.createElement("span"); prix.className = "prix";
      prix.append(...contenuPrix(i.prix, e.possede));
      const texte = e.choisi ? t("magasin.en.main") : e.possede ? t("magasin.prendre") : !e.debloque ? t("magasin.palier.verrou", { n: i.atelier })
        : e.manque > 0 ? encorePieces(e.manque) : t("magasin.acheter");
      const acheterCetOutil = () => {
        const r = acheterInstrument(etat, i.id);
        if (!r.ok) return;
        sauver();
        audio.jouer("achat");
        vibrer(etat.reglages.vibration, 20);
        messageMagasin(t(r.enMain ? "magasin.outil.main" : "magasin.outil.achete", { outil: nomInstrument(i.id), categorie: nomEtape(outil) }));
        majSolde();
        afficherMagasin();
      };
      const action = bouton(texte, () => {
        if (e.possede) { choisirInstrument(etat, i.id); sauver(); afficherMagasin(); return; }
        acheterCetOutil();
      }, `bouton${!e.possede && e.debloque && e.manque <= 0 ? " primaire" : ""}`);
      action.disabled = e.choisi || (!e.possede && (!e.debloque || e.manque > 0));
      action.dataset.instrument = i.id;
      action.setAttribute("aria-label", t("magasin.aria", { action: texte, article: nomInstrument(i.id) }));
      const vignette = vignetteInstrument(i.id, etat.equipes[outil], 56);
      if (!e.debloque && !e.possede) { carte.append(cadenas()); action.classList.add("verrouille"); }
      carte.append(vignette, nom);
      if (matiere && (e.possede || e.debloque)) carte.append(pastille(efficacite(i.id, matiere)));
      carte.title = effetInstrument(i.id);
      carte.append(ideal, prix, action);
      const pouce = !e.possede && e.debloque ? boutonCoupDePouce(i.prix, nomInstrument(i.id), pret => (pret ? acheterCetOutil() : afficherMagasin())) : null;
      if (pouce) carte.append(pouce);
      liste.append(carte);
    }
    famille.append(titre, liste);
  }
  return famille;
}

function sectionAtelier() {
  const famille = document.createElement("section");
  famille.className = "famille atelier";
  const h3 = document.createElement("h3");
  const bonus = Math.round(bonusAtelier(etat.atelier) * 100);
  h3.textContent = bonus ? t("magasin.atelier.bonus", { n: bonus }) : t("magasin.atelier");
  const aide = document.createElement("p");
  aide.className = "petit-texte";
  aide.textContent = t("magasin.atelier.aide");
  const liste = document.createElement("div");
  liste.className = "paliers";
  for (const a of AMELIORATIONS) {
    const possede = etat.atelier.includes(a.id);
    const carte = document.createElement("article");
    carte.className = `article${possede ? " equipe" : ""}`;
    const nom = document.createElement("span"); nom.className = "nom"; nom.textContent = nomAmelioration(a.id);
    const effet = document.createElement("span"); effet.className = "effet"; effet.textContent = effetAmelioration(a.id);
    const prix = document.createElement("span"); prix.className = "prix";
    prix.append(...contenuPrix(a.prix, possede));
    const manque = a.prix - etat.solde;
    const texte = possede ? t("magasin.installe") : manque > 0 ? encorePieces(manque) : t("magasin.acheter");
    const action = bouton(texte, () => {
      const r = acheterAmelioration(etat, a.id);
      if (!r.ok) return;
      sauver();
      audio.jouer("achat");
      messageMagasin(t("magasin.atelier.installee", { nom: nomAmelioration(a.id) }));
      afficherMagasin();
    }, `bouton${!possede && manque <= 0 ? " primaire" : ""}`);
    action.disabled = possede || manque > 0;
    action.dataset.atelier = a.id;
    carte.append(nom, effet, prix, action);
    liste.append(carte);
  }
  famille.append(h3, aide, liste);
  return famille;
}

function acheter(outil, index) {
  const r = acheterOuEquiper(etat, outil, index);
  if (!r.ok) return;
  sauver();
  if (r.achat) { audio.jouer("achat"); vibrer(etat.reglages.vibration, 20); }
  messageMagasin(t(r.achat ? "magasin.achete" : "magasin.equipe.ok", { article: nomArticle(outil, index) }));
  majSolde();
  afficherMagasin();
}

// ---------- Collection ----------
$("ouvrir-collection").addEventListener("click", () => { audio.jouer("clic"); ongletCollection = "jeu"; retourDepuis = vue; changerVue("collection"); });
const fermerCollection = () => { audio.jouer("clic"); changerVue(retourDepuis === "bilan" ? "bilan" : "jeu"); };
$("fermer-collection").addEventListener("click", fermerCollection);
$("croix-collection").addEventListener("click", fermerCollection);

let ongletCollection = "jeu";
// 0.30.0 : vignettes peintes au fil des images, de haut en bas (100 dessins d'un coup figeaient l'écran à l'ouverture).
let aPeindre = [], imageVignettes = 0;
// 0.31.0 : à 100 objets très détaillés, tout peindre faisait saccader le défilement plusieurs secondes sur un téléphone.
// Seules les vignettes proches de l'écran sont peintes ; un objet inconnu n'est qu'une silhouette, remplie d'un trait.
const guetteur = "IntersectionObserver" in window ? new IntersectionObserver(entrees => {
  for (const e of entrees) if (e.isIntersecting && e.target.vignette) {
    guetteur.unobserve(e.target);
    aPeindre.push(e.target.vignette);
  }
  if (aPeindre.length && !imageVignettes) imageVignettes = requestAnimationFrame(peindreVignettes);
}, { rootMargin: "350px 0px" }) : null;
function peindreVignettes() {
  imageVignettes = 0;
  const fin = performance.now() + 14;
  while (aPeindre.length && performance.now() < fin) {
    const [c, id, rare] = aPeindre.shift();
    if (c.isConnected) { const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(vignetteObjet(id, rare), 0, 0); }
  }
  if (aPeindre.length && vue === "collection") imageVignettes = requestAnimationFrame(peindreVignettes);
}
// 0.31.4 : pendant le bilan (rien à nettoyer), on prépare une à une les vignettes déjà gagnées : la collection s'ouvre prête.
let prechauffe = 0;
function prechaufferVignettes() {
  clearTimeout(prechauffe);
  const ids = ORDRE.filter(id => etat.collection[id]).slice(0, 12);
  const suite = () => { if (vue !== "bilan" || !ids.length) return; const id = ids.shift(); vignetteObjet(id, Boolean(etat.collection[id].rare)); prechauffe = setTimeout(suite, 150); };
  prechauffe = setTimeout(suite, 1800); // après l'animation avant / après
}
function afficherCollection() {
  aPeindre = [];
  guetteur?.disconnect();
  // 0.29.1 (Jack) : trois objectifs séparés : la collection du jeu (100), celle de l'événement en cours (10), celle du Pack Prestige (20)
  const ids = ORDRE; // 0.27.0 : dans l'ordre du jeu
  const onglets = [
    { cle: "jeu", nom: t("collection.onglet.jeu"), n: ids.filter(id => etat.collection[id]).length, total: ids.length, contenu: () => ids.map(id => carteCollection(id)) },
    ...ongletsEvenements(etat, carteCollection), ...prestige.onglet(carteCollection)
  ];
  const actif = onglets.find(o => o.cle === ongletCollection) ?? onglets[0];
  $("collection-onglets").hidden = onglets.length < 2;
  $("collection-onglets").replaceChildren(...onglets.map(o => {
    const b = bouton(o.nom, () => { ongletCollection = o.cle; afficherCollection(); }, "");
    b.append(Object.assign(document.createElement("span"), { textContent: `${o.n} / ${o.total}` }));
    b.dataset.onglet = o.cle;
    b.setAttribute("aria-pressed", String(o === actif));
    return b;
  }));
  $("compte-collection").textContent = `${actif.n} / ${actif.total}`;
  $("compte-collection").classList.toggle("complet", actif.n >= actif.total);
  $("vitrines").replaceChildren(...actif.contenu());
  if (!imageVignettes) imageVignettes = requestAnimationFrame(peindreVignettes);
}

// arrivee : texte d'un objet pas encore restauré (par défaut : la commande où il arrive)
function carteCollection(id, arrivee = null) {
  const f = OBJETS[id];
  const fiche = etat.collection[id];
  const d = document.createElement("article");
  d.className = `vitrine-objet${fiche ? "" : " inconnu"}`;
  const c = document.createElement("canvas");
  c.width = 280; c.height = 210;
  const g = c.getContext("2d"); // silhouette tout de suite : 0.31.4, plus de cartes vides le temps de peindre l'objet
  g.scale(280 / W, 210 / H);
  if (fiche) g.fillStyle = "#e0d3b8";
  g.fill(cheminObjet(id), "evenodd");
  if (!fiche) { /* objet inconnu : la silhouette suffit */ } else if (guetteur) { c.vignette = [c, id, Boolean(fiche.rare)]; guetteur.observe(c); }
  else aPeindre.push([c, id, Boolean(fiche.rare)]);
  const nom = document.createElement("strong");
  nom.textContent = fiche ? `${fiche.rare ? "✦ " : ""}${nomObjet(id)}` : "???";
  const info = document.createElement("span");
  info.textContent = fiche
    ? t("collection.info", { matiere: nomMatiere(f.matiere), note: fiche.meilleure, n: fiche.restaurations })
    : arrivee ?? t("collection.arrive", { matiere: nomMatiere(f.matiere), n: commandePrevue(id, etat) });
  const h = document.createElement("span");
  h.className = "histoire";
  h.textContent = fiche ? `${histoireObjet(id)}${fiche.rare ? t("collection.doree") : ""}` : t("collection.inconnu");
  d.append(c, nom, info, h);
  return d;
}

// ---------- Réglages ----------
$("ouvrir-reglages").addEventListener("click", () => {
  audio.jouer("clic");
  scene.terminerGeste();
  $("r-langue").value = langue();
  $("r-musique").checked = etat.reglages.musique;
  $("r-volume-musique").value = etat.reglages.volumeMusique;
  if ($("r-pub-perso")) $("r-pub-perso").checked = etat.consentementPub === "accepte";
  if ($("r-sans-pub")) $("r-sans-pub").textContent = etat.sansPub ? t("reglages.desactiver") : t("reglages.activer");
  $("r-son").checked = etat.reglages.son;
  $("r-volume").value = etat.reglages.volume;
  $("r-vibration").checked = etat.reglages.vibration;
  $("r-qualite").value = etat.reglages.qualite;
  $("reglages").showModal();
});
$("r-son").addEventListener("change", e => { etat.reglages.son = e.target.checked; audio.regler({ actif: e.target.checked }); audio.preparer(); sauver(); });
$("r-musique").addEventListener("change", e => {
  etat.reglages.musique = e.target.checked;
  musique.regler({ actif: e.target.checked });
  if (e.target.checked) lancerMusique();
  sauver();
});
$("r-volume-musique").addEventListener("input", e => { etat.reglages.volumeMusique = Number(e.target.value); musique.regler({ volume: etat.reglages.volumeMusique }); sauver(); });
function choisirLangue(l) {
  etat.reglages.langue = l;
  sauver();
  appliquerLangue();
  rafraichirTextes();
}
$("r-langue").addEventListener("change", e => choisirLangue(e.target.value));
// 0.26.0 : choix Français / English — plein écran tant que rien n'a été choisi (« auto »), puis deux boutons à l'accueil.
function fermerChoixLangue() { $("choix-langue").hidden = true; $("app").inert = false; }
for (const b of document.querySelectorAll("[data-choix-langue]")) b.addEventListener("click", () => {
  audio.preparer(etat.reglages.musique);
  audio.jouer("clic");
  choisirLangue(b.dataset.choixLangue);
  if (!$("choix-langue").hidden) { fermerChoixLangue(); $("jouer").focus({ preventScroll: true }); }
});
if (etat.reglages.langue === "auto") {
  $("choix-langue").hidden = false;
  $("app").inert = true;
}
$("r-pub-perso")?.addEventListener("change", e => { repondreConsentement(etat, e.target.checked); sauver(); });
// Après un changement de langue : l'écran en cours est redessiné dans la nouvelle langue.
function rafraichirTextes() {
  majTexteJouer();
  majVersion();
  prestige.maj();
  if ($("r-sans-pub")) $("r-sans-pub").textContent = etat.sansPub ? t("reglages.desactiver") : t("reglages.activer");
  if (vue === "jeu") afficherJeu();
  else if (vue === "bilan") afficherBilan();
  else if (vue === "magasin") afficherMagasin();
  else if (vue === "collection") afficherCollection();
  else if (vue === "rue") majTextesRue();
  majTuto();
}
$("r-volume").addEventListener("input", e => { etat.reglages.volume = Number(e.target.value); audio.regler({ volume: etat.reglages.volume }); sauver(); });
$("r-vibration").addEventListener("change", e => { etat.reglages.vibration = e.target.checked; vibrer(e.target.checked, 20); sauver(); });
$("r-qualite").addEventListener("change", e => { etat.reglages.qualite = e.target.value; scene.regler({ qualite: qualiteEffective() }); sauver(); });
$("fermer-reglages").addEventListener("click", () => $("reglages").close());
$("croix-reglages").addEventListener("click", () => { audio.jouer("clic"); $("reglages").close(); });

// ---------- Tutoriel (première commande, jouable, court) et astuces des nouveautés (0.9.0) ----------
// Astuces : une courte bulle, une seule fois chacune, au bon moment (jamais pendant un geste : la bulle s'ouvre à la
// fin d'un geste ou à l'ouverture d'un écran ; jamais de pub dans le tutoriel ni sur l'écran de jeu).
// Elles servent aussi aux joueurs qui ont déjà fini le tutoriel avant la 0.9.0.
const ASTUCES = ["missions", "pression"];

function astuceCourante() {
  if (vue !== "jeu" || etat.livree || document.querySelector("dialog[open]")) return null;
  const vues = etat.tutoriel.astuces ?? (etat.tutoriel.astuces = []);
  const pas = id => !vues.includes(id);
  if (pas("missions") && etat.numero >= 2) return { astuce: "missions", texte: t("astuce.missions"), cible: $("ouvrir-missions"), ok: true };
  if (pas("pression") && selection === "rincer" && instrumentChoisi(etat, "rincer") === "haute-pression" && etat.numero >= 1) return { astuce: "pression", texte: t("astuce.pression"), cible: $("surface"), ok: true, haut: true };
  return null;
}

function etapeTuto() {
  if (etat.tutoriel.fini) return astuceCourante();
  if (etat.numero > 0) { etat.tutoriel.fini = true; sauver(); return astuceCourante(); }
  if (vue === "bilan") return bilanTutoVu ? null : { texte: t("tuto.bilan"), ok: true, fin: true };
  if (vue !== "jeu") return null;
  if (!introTutoVue) return { texte: t("tuto.intro"), ok: true, intro: true };
  const s = objetActif(etat);
  const suivante = etapeSuivante(s);
  if (!suivante) return { texte: t("tuto.livrer"), cible: $("livrer") };
  if (selection !== suivante) return { texte: t(`tuto.choisir.${suivante}`), cible: $("outils").querySelector(`[data-outil="${suivante}"]`), haut: true };
  return { texte: t(`tuto.nettoyer.${suivante}`), cible: $("surface"), haut: true };
}

let etapeTutoCourante = null;
function tutoBloque() {
  return Boolean(etapeTutoCourante?.ok);
}

function majTuto() {
  document.querySelectorAll(".cible-tuto").forEach(e => e.classList.remove("cible-tuto"));
  const e = etapeTuto();
  etapeTutoCourante = e;
  const bulle = $("bulle");
  $("app").classList.toggle("avec-bulle", Boolean(e));
  if (!e) { bulle.hidden = true; programmerTutoAtelier(); return; }
  $("bulle-texte").textContent = e.texte;
  $("bulle-ok").hidden = !e.ok;
  $("bulle-passer").textContent = e.astuce ? t("tuto.passer.astuce") : t("tuto.passer");
  bulle.classList.toggle("haut", Boolean(e.haut));
  bulle.hidden = false;
  if (e.cible && e.cible !== $("surface")) e.cible.classList.add("cible-tuto");
}

$("bulle-ok").addEventListener("click", () => {
  audio.preparer();
  audio.jouer("clic");
  const e = etapeTutoCourante;
  if (e?.intro) introTutoVue = true;
  if (e?.fin) { bilanTutoVu = true; etat.tutoriel.fini = true; sauver(); }
  if (e?.astuce) { etat.tutoriel.astuces.push(e.astuce); sauver(); }
  majTuto();
});
$("bulle-passer").addEventListener("click", () => {
  // pendant le tutoriel : passe le tutoriel ; pendant une astuce : plus aucune astuce
  if (etapeTutoCourante?.astuce) etat.tutoriel.astuces = [...new Set([...etat.tutoriel.astuces, ...ASTUCES])];
  etat.tutoriel.fini = true;
  sauver();
  majTuto();
});

// ---------- 0.19.0 : mini-tutoriel de l'atelier (Jack : « 3 secondes qui montrent au joueur qu'il peut évoluer ») ----------
// Dès que le joueur a de quoi passer au niveau suivant : la maison est éclairée, un doigt fait le geste, puis tout
// disparaît. Rien à valider, l'établi reste utilisable. Une seule fois par niveau.
const DUREE_TUTO_ATELIER = 3200;
let minuterieTutoAtelier = 0;
function niveauAMontrer() {
  const suivant = prochainNiveau(etat);
  if (vue !== "jeu" || etat.livree || !etat.tutoriel.fini || !suivant || etat.solde < suivant.prix) return null;
  const cle = `atelier-${suivant.niveau}`;
  return (etat.tutoriel.astuces ?? []).includes(cle) ? null : cle;
}
function programmerTutoAtelier() {
  if (minuterieTutoAtelier || !niveauAMontrer()) return;
  minuterieTutoAtelier = setTimeout(() => {
    minuterieTutoAtelier = 0;
    const cle = niveauAMontrer();
    // occupé (geste, fenêtre, message, tiroir) : on réessaie au prochain moment calme (fin de geste, retour à l'établi)
    if (!cle || scene.geste || etapeTutoCourante || !$("alerte").hidden || !$("tiroir").hidden || document.querySelector("dialog[open]")) return;
    const cible = $("agrandir-bas");
    cible.scrollIntoView({ block: "nearest" });
    const r = cible.getBoundingClientRect();
    const voile = $("tuto-atelier");
    voile.style.setProperty("--x", `${r.left + r.width / 2}px`);
    voile.style.setProperty("--y", `${r.top + r.height / 2}px`);
    voile.style.setProperty("--l", `${r.width + 14}px`);
    voile.style.setProperty("--h", `${r.height + 14}px`);
    voile.hidden = false;
    (etat.tutoriel.astuces ??= []).push(cle);
    sauver();
    audio.jouer("piece");
    setTimeout(fermerTutoAtelier, DUREE_TUTO_ATELIER);
  }, 900);
}
document.addEventListener("close", programmerTutoAtelier, true); // fenêtre refermée (missions, réglages…) : on réessaie
function fermerTutoAtelier() { $("tuto-atelier").hidden = true; }
// toucher l'écran : le voile s'efface aussitôt et le geste passe au jeu
document.addEventListener("pointerdown", fermerTutoAtelier, true);

// ---------- Écran titre ----------
function dessinerVitrine() {
  const cv = $("vitrine");
  const g = cv.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  // 0.13.0 : pendant la Saint-Valentin, la vitrine présente la peluche cœur sur l'établi décoré
  const ev = evenementActif();
  const vedette = ev ? "coeur" : "canard";
  g.drawImage(fondObjet(vedette, decorAvecEvenement([], ev?.id)), 0, 0, W, H);
  const s = creerSurface(vedette, 4242, false);
  s.cellules.forEach(c => { if (c.x > 205) { c.tache = 0; } else { c.tache = Math.max(c.tache, .25 + .2 * Math.sin(c.y / 9)); c.poussiere = c.grain * .5; } });
  const couche = new CoucheSalete(s, cheminObjet(vedette));
  couche.dessiner(g);
  g.save();
  g.globalCompositeOperation = "lighter";
  const gr = g.createLinearGradient(200, 0, 300, 60);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(255,250,220,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.clip(cheminObjet(vedette), "evenodd");
  g.fillStyle = gr; g.fillRect(205, 0, 200, 300);
  g.restore();
}

const version = $("app-version").textContent.trim();
function majVersion() {
  $("version-reglages").textContent = t("reglages.version", { v: version.includes("__") ? t("reglages.version.dev") : version });
  if (version.includes("__")) $("app-version").textContent = t("titre.dev");
}
function majTexteJouer() {
  $("jouer").textContent = etat.numero > 0 || etat.stats.livrees > 0 ? t("titre.reprendre") : t("titre.ouvrir");
}
majVersion();
majTexteJouer();
function ouvrirAtelier() {
  changerVue(etat.livree && etat.bilan ? "bilan" : "jeu");
  if (chargement.origine === "v1") toast(t("lancement.v1"));
  if (chargement.origine === "secours") toast(t("lancement.secours"));
  if (chargement.lectureSeule) toast(t("lancement.lecture.seule"));
  if (chargement.origine === "v2-commande-recreee") toast(t("lancement.recreee"));
  if (evenementForceBeta) toast(t("evt.partie.test"));
  demanderConsentement();
}
$("jouer").addEventListener("click", () => {
  audio.preparer(etat.reglages.musique);
  audio.jouer("clic");
  lancerMusique();
  ouvrirAtelier();
});

// ---------- Consentement publicitaire (0.9.0, bêta : mode test, rien de réel) ----------
// Premier lancement : Accepter / Refuser. Refus = etat.refusPub posé : pubs NON personnalisées, au même rythme (0.31.2) ;
// les récompensées ne démarrent que si le joueur les demande. Modifiable dans les réglages.
function demanderConsentement() {
  const d = $("consentement");
  if (!d || !OUTILS_BETA || !doitDemanderConsentement(etat)) return;
  scene.terminerGeste();
  d.showModal();
}
function repondre(accepte) {
  repondreConsentement(etat, accepte);
  sauver();
  $("consentement").close();
  majTuto();
  if (!etapeTutoCourante) toast(accepte ? t("consent.merci.ok") : t("consent.merci.non")); // 0.31.0 : un seul message à la fois
}
$("consent-accepter")?.addEventListener("click", () => { audio.jouer("clic"); repondre(true); });
$("consent-refuser")?.addEventListener("click", () => { audio.jouer("clic"); repondre(false); });
// Échap ou bouton retour : pas de réponse → la question reviendra au prochain lancement (aucune pub imposée en attendant)
$("consentement")?.addEventListener("cancel", () => majTuto());

new ResizeObserver(() => vue === "jeu" && scene.dimensionner()).observe($("surface"));
window.addEventListener("resize", () => vue === "jeu" && scene.dimensionner());
dessinerVitrine();

// ---------- Compteur de performance caché (?fps=1, ou 5 appuis sur la version dans les réglages) ----------
const CLE_FPS = "a-neuf-compteur-fps";
let compteurFps = null;
// enregistrer : faux pour ?fps=1 (affichage ponctuel), vrai pour les 5 appuis (réglage gardé, pratique dans l'APK).
function basculerCompteurFps(actif, enregistrer = true) {
  if (!actif) { compteurFps?.remove(); compteurFps = null; if (enregistrer) stockage.ecrire(CLE_FPS, "0"); return; }
  if (compteurFps) return;
  if (enregistrer) stockage.ecrire(CLE_FPS, "1");
  compteurFps = document.createElement("div");
  compteurFps.id = "compteur-fps";
  compteurFps.className = "compteur-fps";
  document.body.append(compteurFps);
  let images = 0, debut = performance.now(), pire = 0, precedent = performance.now();
  const boucle = maintenant => {
    if (!compteurFps) return;
    images++;
    pire = Math.max(pire, maintenant - precedent);
    precedent = maintenant;
    if (maintenant - debut >= 1000) {
      const fps = Math.round(images * 1000 / (maintenant - debut));
      compteurFps.textContent = t("fps.ligne", { fps, pire: Math.round(pire), rendu: (scene.dureeRendu ?? 0).toFixed(1), qualite: scene.qualite, dpr: Math.min(devicePixelRatio || 1, 2) });
      compteurFps.dataset.fps = fps;
      images = 0; debut = maintenant; pire = 0;
    }
    requestAnimationFrame(boucle);
  };
  requestAnimationFrame(boucle);
}
if (OUTILS_BETA) {
  if (stockage.lire(CLE_FPS) === "1") basculerCompteurFps(true, false);
  else if (new URLSearchParams(location.search).get("fps") === "1") basculerCompteurFps(true, false);
  let appuisVersion = 0;
  let minuterieAppuis;
  $("version-reglages").addEventListener("click", () => {
    clearTimeout(minuterieAppuis);
    minuterieAppuis = setTimeout(() => (appuisVersion = 0), 3000); // 5 appuis rapprochés, sinon on recommence
    if (++appuisVersion >= 5) { appuisVersion = 0; basculerCompteurFps(!compteurFps); $("r-fps") && ($("r-fps").checked = Boolean(compteurFps)); }
  });
  // Interrupteur visible dans les réglages (bêta seulement)
  $("r-fps")?.addEventListener("change", e => basculerCompteurFps(e.target.checked));
  $("ouvrir-reglages").addEventListener("click", () => { if ($("r-fps")) $("r-fps").checked = Boolean(compteurFps); });
}

// ---------- Événements à thème (0.13.0) ----------
// Forçage réservé à la bêta (réglage caché, ou ?evenement=saint-valentin pour les vidéos) ; sinon le calendrier décide.
// Le réglage caché recharge la page : on bascule ainsi entre la vraie partie et la partie de test.
if (OUTILS_BETA) installerReglageBeta(stockage, () => location.reload());
appliquerHabillage({ qualiteReduite: () => etat.reglages.qualite === "reduite" });
if (evenementActif()) dessinerVitrine();
// 0.31.0 : appli restée ouverte à minuit → le décor suit les objets (il restait jusqu'au prochain lancement, avant comme après l'événement)
function suivreEvenement() {
  if ((evenementActif()?.id ?? null) === (document.documentElement.dataset.evenement ?? null)) return;
  appliquerHabillage({ qualiteReduite: () => etat.reglages.qualite === "reduite" });
  dessinerVitrine();
  if (scene.surface) scene.demander();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) suivreEvenement(); });

/*TOURNAGE*/
// Mode « tournage » caché (0.10.0) : vidéos publicitaires (tools/videos/). Bêta seulement (?tournage=1) ;
// le module est retiré du build Google Play (scripts/build.js) et ce code n'y est jamais exécuté.
if (OUTILS_BETA && new URLSearchParams(location.search).get("tournage") === "1") {
  fermerChoixLangue();
  chargement = { ...chargement, lectureSeule: true }; // sauvegarde du joueur bloquée AVANT tout chargement du module
  window.__tournagePret = import("./tournage.js").then(m => m.installerTournage({
    etat: () => etat, scene, audio, musique, $, changerVue, choisirObjet, choisirOutil,
    bloquerSauvegarde: () => { chargement = { ...chargement, lectureSeule: true }; }
  }));
}
/*/TOURNAGE*/

/*TOURNAGE*/
// 0.28.1 : studio vidéo (bêta) : n'importe quel niveau d'atelier, dans une partie à part jamais enregistrée.
let studioActif = false;
if (OUTILS_BETA) import("./studio-video.js").then(m => {
  const textes = m.installerStudio({
    ancre: $("ligne-evenement") ?? $("ligne-fps"),
    ancreAtelier: $("rue-decorations"),
    actif: () => studioActif,
    reglages: () => etat.reglages,
    filmer: partie => {
      // la vraie partie, une dernière fois ; impossible à enregistrer → pas de studio (rien ne doit être perdu)
      if (!studioActif && !sauver()) { toast(t("jeu.stockage.plein")); return; }
      chargement = { ...chargement, lectureSeule: true };    // … puis plus rien n'est écrit
      studioActif = true;
      partie.tutoriel.astuces = [...ASTUCES, ...[2, 3, 4, 5].map(n => `atelier-${n}`)]; // aucune bulle pendant une prise
      etat = partie;
      selection = premiereEtape();
      niveauAffiche = etat.boutique;
      appliquerAmbiance();
      prestige.maj();
      if ($("reglages").open) $("reglages").close();
      changerVue("jeu");
      lancerMusique(); // l'ambiance du niveau filmé
      toast(t("studio.ouvert"));
    },
    quitter: () => location.reload()                         // la vraie partie est relue depuis le téléphone
  });
  $("ouvrir-reglages").addEventListener("click", textes);
  document.addEventListener("langue", textes);
  // mise à jour reçue pendant le studio : retour à l'écran titre, jamais directement dans la vraie partie sans le dire
  addEventListener("pagehide", () => { if (studioActif) try { sessionStorage.removeItem(MAJ.cleReprise); } catch { /* rien */ } });
}).catch(() => { /* hors ligne et module absent du cache : pas de studio, le jeu continue */ });
/*/TOURNAGE*/

// Accès de test (Playwright) : lecture seule de l'état et du nettoyage automatique.
window.__aNeuf = {
  etat: () => etat,
  vue: () => vue,
  selection: () => selection,
  mesure: () => { const m = mesurer(objetActif(etat)); return { pourcentage: m.pourcentage, fini: m.fini, etapes: m.etapes, suivante: etapeSuivante(objetActif(etat), m) }; },
  boite: () => objetActif(etat).silhouette.boite,
  tuto: () => etapeTutoCourante?.texte ?? null,
  astuce: () => etapeTutoCourante?.astuce ?? null,
  langue: () => langue(),
  musique: () => ({ actif: musique.actif, enCours: musique.enCours, ambiance: musique.ambiance, suspendue: musique.suspendue }),
  // bêta/tests seulement : aller directement à une commande (absent du build Google Play)
  pubDerniere: () => etat.pub.derniereMs,
  allerA: n => { if (!OUTILS_BETA) return; etat.numero = n; etat.suite = null; etat.prestige = null; etat.objetsImposes = null; etat.livree = false; etat.tutoriel.fini = true;
    etat.objets = creerObjetsPour(n); etat.actif = 0; selection = premiereEtape(); changerVue("jeu"); },
  fps: () => scene.dernierFps ?? null,
  // bêta/tests seulement (0.13.0) : préparer la commande n comme en jeu, avec la décision d'événement
  preparerCommande: n => { if (!OUTILS_BETA) return; etat.numero = n; etat.suite = null; etat.prestige = null; etat.objetsImposes = null; etat.livree = false; etat.tutoriel.fini = true;
    etat.boutiqueCommande = etat.boutique; etat.tenace = null; etat.evenement = deciderEvenement(etat, n);
    etat.objets = creerObjetsDomaine(n, etat.collection, optionsCommande(etat)); etat.actif = 0; selection = premiereEtape(); changerVue("jeu"); },
  evenement: () => evenementActif()?.id ?? null,
  // 0.15.0
  progression: () => mesurer(objetActif(etat)).progression,
  avancement: () => mesurer(objetActif(etat)).avancement,
  outil: categorie => instrumentChoisi(etat, categorie ?? selection),
  tiroir: () => tiroirOuvert,
  restantes: () => scene.restantes?.length ?? 0,
  son: () => ({ geste: Boolean(scene.geste), boucle: Boolean(audio.boucle), intensite: scene.geste?.intensiteSon ?? 0,
    texture: scene.geste?.textureSon ?? 0, cle: audio.boucle?.cle ?? null }),
  // 0.16.0
  evolution: () => (evolution ? { ...evolution } : null),
  interactif: () => !$("app").inert,
  niveauAffiche: () => niveauAffiche,
  // bêta/tests seulement : poser un objet précis sur l'établi (vérifications visuelles, captures)
  poserObjet: (id, graine = 7) => { if (!OUTILS_BETA) return; etat.objets = [creerSurface(id, graine, true, { niveau: etat.boutique })];
    etat.actif = 0; etat.livree = false; etat.tutoriel.fini = true; selection = premiereEtape(); changerVue("jeu"); }
};

// 0.16.3 : appli rechargée en arrière-plan pendant une partie (mise à jour, voir maj.js) → au retour, l'atelier est
// déjà rouvert au lieu de l'écran titre. Le son (bloqué par le navigateur sans geste) repart au premier appui.
// En toute fin de module : tout est initialisé avant d'ouvrir l'atelier.
(function reprendreApresMaj() {
  let note = null;
  try { note = sessionStorage.getItem(MAJ.cleReprise); sessionStorage.removeItem(MAJ.cleReprise); } catch { return; }
  if (!note || !doitReprendre(note, Date.now())) return;
  $("studio")?.remove();
  fermerChoixLangue(); // retour en pleine partie : la question attendra le prochain lancement
  ouvrirAtelier();
  document.addEventListener("pointerdown", () => { audio.preparer(etat.reglages.musique); lancerMusique(); }, { once: true, capture: true });
})();
