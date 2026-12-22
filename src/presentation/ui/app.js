// Démarrage et écrans d'À neuf ! (atelier, bilan, magasin, collection, réglages, tutoriel).
import { ETAPES, OUTILS, MATERIEL, PALIERS, puissance } from "../../domain/outils.js";
import { OBJETS } from "../../domain/objets.js";
import { MATIERES } from "../../domain/matieres.js";
import { commande, graineObjet } from "../../domain/commandes.js";
import { creerSurface, mesurer, etapeSuivante } from "../../domain/surface.js";
import {
  evaluerCommande, livrer, commandeSuivante, acheterOuEquiper, etatArticle, objetActif, articleEquipe, commandeEnCours,
  nouvellePartie, acheterAmelioration, reporterCommande, peutReporter, materielManquant,
  doublerGain, bonusPiecesPub, optionsCommande
} from "../../domain/partie.js";
import { agrandir, prochainNiveau, infosNiveau, NIVEAU_MAX } from "../../domain/boutique.js";
import { actualiserJournal, reclamerMission, jourDe } from "../../domain/journalier.js";
import { PUB, peutAfficherPubImposee, peutDoublerGain, peutBonusPieces, peutAfficherMaintenant } from "../../domain/pub.js";
import { dessinerRue, dessinerPouf } from "../rendu/rue.js";
import { bloqueParIncrustation } from "../../domain/surface.js";
import { creerObjets as creerObjetsDomaine } from "../../domain/partie.js";
const creerObjetsPour = n => creerObjetsDomaine(n, etat.collection);
import { AMELIORATIONS, bonusAtelier } from "../../domain/atelier.js";
import { charger, enregistrer } from "../../domain/sauvegarde.js";
import { Audio, vibrer } from "../audio.js";
import { Scene } from "./scene.js";
import { fondObjet, objetSeul } from "../rendu/etabli.js";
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

let chargement;
try {
  chargement = charger(stockage);
} catch {
  // Filet de sécurité : jamais d'écran noir. On joue en mémoire sans toucher au stockage.
  chargement = { etat: nouvellePartie(), origine: "secours", lectureSeule: true };
}
let etat = chargement.etat;
let alerteStockage = false;
function sauver() {
  // Stockage plein et copie de secours impossible : on n'écrase pas l'ancienne sauvegarde.
  if (chargement.lectureSeule) return;
  if (!enregistrer(stockage, etat) && !alerteStockage) {
    alerteStockage = true;
    setTimeout(() => toast("Stockage du téléphone plein : progression non enregistrée"), 400);
  }
}
if (chargement.origine !== "v2") sauver();

const audio = new Audio();
audio.regler({ actif: etat.reglages.son, volume: etat.reglages.volume });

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

const scene = new Scene($("surface"), {
  audio,
  decor: () => etat.atelier,
  outil: () => selection,
  palier: palierSelection,
  article: () => articleEquipe(etat, selection),
  peutJouer: () => vue === "jeu" && !etat.livree && !document.querySelector("dialog[open]") && !tutoBloque(),
  qualiteAuto: () => etat.reglages.qualite === "auto",
  onQualiteReduite: () => toast("Qualité réduite pour plus de fluidité"),
  onProgres: m => afficherMesure(m),
  onEtape: (etape, m) => etapeValidee(etape, m),
  onFinGeste: trait => {
    const bloque = trait.outil === "frotter" && bloqueParIncrustation(trait.surface, etat.equipes.frotter);
    if (bloque) {
      afficherIncrustation(true);
      $("indice").textContent = "Crasse incrustée : ta brosse n’en vient pas à bout. Il faut un matériel plus puissant.";
      sauver();
      return;
    }
    const fini = etat.objets.every(o => mesurer(o).fini);
    if (fini && !etat.livree) {
      $("indice").textContent = "Tout est à neuf ! Appuie sur « Livrer » pour rendre la commande.";
    } else if (trait.travail <= .01 && !etat.livree) {
      $("indice").textContent = `Rien à ${ETAPES[trait.outil].nom.toLowerCase()} ici : cherche une zone que cet outil peut traiter.`;
    }
    sauver();
    majTuto();
  }
});

function qualiteEffective() {
  return etat.reglages.qualite === "reduite" ? "reduite" : "haute";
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
function toast(texte) {
  const t = $("toast");
  t.hidden = true;
  void t.offsetWidth;
  t.textContent = texte;
  t.hidden = false;
  clearTimeout(minuterieToast);
  minuterieToast = setTimeout(() => (t.hidden = true), 1900);
}

function majSolde(gain = false) {
  for (const id of ["solde", "solde-magasin", "solde-rue"]) $(id).textContent = etat.solde;
  if (gain) {
    document.querySelectorAll(".bourse").forEach(b => { b.classList.remove("gain"); void b.offsetWidth; b.classList.add("gain"); });
  }
}

function changerVue(nouvelle) {
  scene.terminerGeste();
  audio.arreter();
  vue = nouvelle;
  $("app").dataset.vue = nouvelle;
  for (const id of ["titre", "jeu", "bilan", "magasin", "collection", "rue"]) $(id).hidden = id !== nouvelle;
  majSolde();
  if (nouvelle === "jeu") afficherJeu();
  else if (nouvelle === "bilan") afficherBilan();
  else if (nouvelle === "magasin") afficherMagasin();
  else if (nouvelle === "collection") afficherCollection();
  else if (nouvelle === "rue") afficherRue();
  majPastilleMissions();
  window.scrollTo(0, 0);
  majTuto();
}

// ---------- Atelier ----------
function afficherJeu() {
  const c = commandeEnCours(etat);
  $("numero").textContent = `Commande ${etat.numero + 1}${c.guidee ? " · guidée" : ""}${c.decouverte ? " · nouvel objet !" : ""}${c.rare ? " · édition dorée ✦" : ""}${c.tenace ? " · ⚠ tache incrustée" : ""}`;
  $("alerte").hidden = true;
  if (c.tenace && etat.equipes[c.tenace.outil] < c.tenace.palier) {
    setTimeout(() => vue === "jeu" && toast(`${c.client} : « Attention, ${OBJETS[c.tenace.objet].nom.toLowerCase()} très incrusté ! »`), 500);
  }
  $("client").textContent = c.client;
  const onglets = $("objets");
  onglets.hidden = etat.objets.length < 2;
  onglets.replaceChildren(...etat.objets.map((s, i) => {
    const b = bouton(OBJETS[s.id].nom, () => choisirObjet(i), "");
    b.append(document.createElement("span"));
    return b;
  }));
  construireOutils();
  choisirObjet(etat.actif, false);
  requestAnimationFrame(() => scene.dimensionner());
}

function choisirObjet(index, enregistrerChoix = true) {
  etat.actif = index;
  const s = objetActif(etat);
  const f = OBJETS[s.id];
  const etiquette = $("nom-objet");
  etiquette.textContent = `${s.rare ? "✦ Édition dorée · " : ""}${f.nom} · ${MATIERES[f.matiere].nom}`;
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
    n.textContent = ETAPES[outil].nom;
    li.append(p, n);
    return li;
  }));
  scene.charger(s);
  const suivante = etapeSuivante(s);
  if (suivante && !s.props.etapes.includes(selection)) selection = suivante;
  if (enregistrerChoix) sauver();
  choisirOutil(selection, false);
  afficherMesure(mesurer(s), true);
}

function construireOutils() {
  $("outils").replaceChildren(...OUTILS.map(outil => {
    const b = bouton("", () => choisirOutil(outil), "outil");
    b.dataset.outil = outil;
    const nom = document.createElement("span");
    nom.textContent = ETAPES[outil].nom;
    const pastille = document.createElement("i");
    pastille.className = "palier";
    b.append(vignetteOutil(outil, etat.equipes[outil], 44), nom, pastille);
    return b;
  }));
}

function choisirOutil(outil, son = true) {
  scene.terminerGeste();
  selection = outil;
  const s = objetActif(etat);
  for (const b of $("outils").children) {
    const o = b.dataset.outil;
    const art = articleEquipe(etat, o);
    b.setAttribute("aria-pressed", String(o === outil));
    b.setAttribute("aria-label", `${ETAPES[o].nom} : ${art.nom}`);
    b.title = art.nom;
    b.querySelector(".palier").style.background = COULEURS_PALIER[etat.equipes[o]];
    b.disabled = !s.props.etapes.includes(o);
  }
  $("indice").textContent = ETAPES[outil].aide;
  if (son) majTuto();
  scene.demander();
}

function afficherMesure(m, tous = false) {
  const s = objetActif(etat);
  $("pourcentage").textContent = `${m.pourcentage} %`;
  $("proprete").style.width = `${m.pourcentage}%`;
  $("proprete").classList.toggle("fini", m.fini);
  const suivante = etapeSuivante(s, m);
  for (const li of $("etapes").children) {
    const ok = m.etapes[li.dataset.etape];
    li.classList.toggle("validee", ok);
    li.classList.toggle("suivante", li.dataset.etape === suivante);
    li.firstElementChild.textContent = ok ? "✓" : s.props.etapes.indexOf(li.dataset.etape) + 1;
  }
  for (const b of $("outils").children) b.classList.toggle("conseille", b.dataset.outil === suivante && b.dataset.outil !== selection);
  [...$("objets").children].forEach((b, i) => {
    const ici = i === etat.actif;
    b.setAttribute("aria-pressed", String(ici));
    if (!ici && !tous) return;
    const r = ici ? m : mesurer(etat.objets[i]);
    b.lastElementChild.textContent = r.fini ? "✓ À neuf" : `${r.pourcentage} %`;
  });
}

function etapeValidee(etape, m) {
  audio.jouer("etape");
  vibrer(etat.reglages.vibration, 15);
  const s = objetActif(etat);
  if (m.fini) {
    scene.briller();
    audio.jouer("propre");
    vibrer(etat.reglages.vibration, [20, 40, 30]);
    const reste = etat.objets.findIndex(o => !mesurer(o).fini);
    toast(reste >= 0 ? `${OBJETS[s.id].nom} à neuf ! Au suivant.` : "Tout est à neuf ! Tu peux livrer.");
    if (reste >= 0 && reste !== etat.actif) setTimeout(() => { if (vue === "jeu") choisirObjet(reste); }, 1300);
  } else {
    toast(`✓ ${ETAPES[etape].nom} : terminé`);
    const suivante = etapeSuivante(s, m);
    if (suivante) $("indice").textContent = `Étape suivante : ${ETAPES[suivante].nom.toLowerCase()}. ${ETAPES[suivante].aide}`;
  }
  sauver();
}

// ---------- Crasse incrustée : message explicatif, jamais de blocage sans issue (0.6.0) ----------
function afficherIncrustation(montrer) {
  const c = commandeEnCours(etat);
  if (!montrer || !c.tenace) { $("alerte").hidden = true; return; }
  const requis = MATERIEL[c.tenace.outil][c.tenace.palier];
  const actuel = articleEquipe(etat, c.tenace.outil);
  const possede = Math.max(...etat.possedes[c.tenace.outil]) >= c.tenace.palier;
  const manque = requis.prix - etat.solde;
  let texte = `Cette crasse est trop incrustée pour ta ${actuel.nom}. Il te faut au moins : ${requis.nom} (${["", "Pro", "Expert"][c.tenace.palier]}).`;
  if (possede) texte += " Tu l’as déjà : équipe-la au magasin.";
  else if (manque <= 0) texte += ` Elle coûte ${requis.prix} pièces au magasin.`;
  else texte += ` Il te manque ${manque} pièces : tu peux reporter cette commande sans pénalité et y revenir plus tard.`;
  $("alerte-texte").textContent = texte;
  $("alerte-reporter").hidden = !peutReporter(etat);
  if ($("alerte").hidden) { $("alerte").classList.remove("repliee"); $("alerte-replier").textContent = "Réduire"; }
  $("alerte").hidden = false;
}
$("alerte-replier").addEventListener("click", () => {
  const replie = $("alerte").classList.toggle("repliee");
  $("alerte-replier").textContent = replie ? "⚠ Crasse incrustée" : "Réduire";
  $("alerte-replier").setAttribute("aria-expanded", String(!replie));
});
$("alerte-magasin").addEventListener("click", () => { audio.jouer("clic"); $("alerte").hidden = true; ouvrirMagasin(); });
$("alerte-reporter").addEventListener("click", () => {
  if (!reporterCommande(etat)) return;
  audio.jouer("clic");
  selection = premiereEtape();
  sauver();
  toast("Commande reportée, sans pénalité.");
  changerVue("jeu");
});

// ---------- Livraison ----------
$("livrer").addEventListener("click", () => {
  if (etat.livree) return;
  audio.jouer("clic");
  scene.terminerGeste();
  const ev = evaluerCommande(etat);
  const alertes = [];
  ev.objets.forEach((m, i) => {
    const s = etat.objets[i];
    const textes = [...m.problemes];
    if (!m.fini) {
      const restantes = s.props.etapes.filter(o => !m.etapes[o]);
      textes.push(`étapes restantes : ${restantes.map(o => ETAPES[o].nom).join(", ")}`);
    }
    if (textes.length) alertes.push([OBJETS[s.id].nom, textes.join(" · ")]);
  });
  if (!ev.accepte) alertes.push(["Attention", "en l’état, le client refusera : aucune pièce gagnée."]);
  if (!alertes.length) return effectuerLivraison();
  $("problemes").replaceChildren(...alertes.map(([titre, texte]) => {
    const li = document.createElement("li");
    const s = document.createElement("strong");
    s.textContent = titre;
    li.append(s, texte);
    return li;
  }));
  $("confirmation").showModal();
});
$("reprendre").addEventListener("click", () => $("confirmation").close());
$("confirmer").addEventListener("click", () => { $("confirmation").close(); effectuerLivraison(); });

function effectuerLivraison() {
  const ev = livrer(etat);
  if (!ev) return;
  sauver();
  objetBilan = 0;
  changerVue("bilan");
  if (ev.bonusJour) setTimeout(() => toast(`Commande du jour : +${ev.bonusJour} pièces !`), 900);
  // Pub imposée (rythme décidé par Jack) : en bêta, emplacement de TEST uniquement ; rien de réel n'est branché.
  if (OUTILS_BETA && peutAfficherPubImposee({ moment: "bilan", commandesLivrees: etat.stats.livrees, enGeste: false,
    tutoriel: !etat.tutoriel.fini, refus: etat.refusPub, sansPub: etat.sansPub, tempsDepuisDerniereMs: Date.now() - (etat.pub.derniereMs || 0) })) {
    // affichée tout de suite, au bilan ; comptée (derniereMs) seulement si elle s'affiche vraiment
    if (peutAfficherMaintenant({ vue, enGeste: Boolean(scene.geste) })) {
      montrerPubTest("Publicité imposée (une toutes les 3 commandes dès la 5e)", 5, () => {});
      etat.pub.derniereMs = Date.now();
      sauver();
    }
  }
  if (ev.accepte) {
    audio.jouer("succes");
    setTimeout(() => { audio.jouer("piece"); majSolde(true); }, 600);
    vibrer(etat.reglages.vibration, [15, 60, 15]);
  } else audio.jouer("refus");
}

$("suivante").addEventListener("click", () => {
  if (!commandeSuivante(etat)) return;
  audio.jouer("clic");
  selection = premiereEtape();
  sauver();
  changerVue("jeu");
});

// ---------- Bilan avec avant / après ----------
let partage = .5;
let animationReveal = 0;

function afficherBilan() {
  const b = etat.bilan;
  if (!b) { changerVue("jeu"); return; }
  $("bilan-numero").textContent = `Commande ${b.numero + 1} · ${b.client}`;
  $("titre-bilan").textContent = b.accepte ? (b.etoiles === 3 ? "Travail d’orfèvre !" : "Commande acceptée") : "Commande refusée";
  $("etoiles").replaceChildren(...[0, 1, 2].map(i => {
    const s = document.createElement("span");
    s.textContent = "★";
    s.className = i < b.etoiles ? "pleine" : "";
    s.style.animationDelay = `${.25 + i * .22}s`;
    return s;
  }));
  $("etoiles").setAttribute("aria-label", `${b.etoiles} étoile${b.etoiles > 1 ? "s" : ""} sur 3`);
  $("satisfaction").textContent = `Satisfaction de ${b.client} : ${b.satisfaction} %`;
  $("bilan-liste").replaceChildren(...b.objets.map(o => {
    const li = document.createElement("li");
    const s = document.createElement("strong");
    s.textContent = `${o.rare ? "✦ " : ""}${OBJETS[o.id].nom}${o.rare ? " (édition dorée, prime ×2)" : ""} · ${o.note}/100`;
    li.append(s, o.problemes.join(" · ") || "Impeccable, aucun résidu.");
    return li;
  }));
  const details = [];
  if (b.prime) details.push(`${b.prime} de prime pour l’ordre conseillé`);
  if (b.pourboire) details.push(`${b.pourboire} de pourboire`);
  if (b.bonusPieces) details.push(`${b.bonusPieces} de bonus d’atelier`);
  $("recompense").textContent = b.accepte
    ? `+ ${b.pieces} pièces${details.length ? ` (dont ${details.join(" et ")})` : ""}`
    : "Aucune pièce : nettoie chaque étape avant de livrer.";
  const onglets = $("bilan-objets");
  onglets.hidden = etat.objets.length < 2;
  onglets.replaceChildren(...etat.objets.map((s, i) => {
    const bt = bouton(OBJETS[s.id].nom, () => { objetBilan = i; preparerComparaison(); }, "");
    bt.setAttribute("aria-pressed", String(i === objetBilan));
    return bt;
  }));
  preparerComparaison();
  const suivante = commande(etat.numero + 1, etat.collection, { boutique: etat.boutique });
  $("suivante").textContent = `Commande suivante · ${suivante.client}`;
  const bDoubler = $("doubler");
  if (bDoubler) bDoubler.hidden = !(OUTILS_BETA && peutDoublerGain({ accepte: b.accepte, dejaDouble: b.double, tutoriel: !etat.tutoriel.fini, refus: false }));
}

let imagesComparaison = null;
function imageSurface(surface) {
  const c = document.createElement("canvas");
  c.width = W * 2; c.height = H * 2;
  const g = c.getContext("2d");
  g.scale(2, 2);
  g.drawImage(fondObjet(surface.id, etat.atelier, surface.rare), 0, 0, W, H);
  new CoucheSalete(surface, cheminObjet(surface.id)).dessiner(g);
  return c;
}

function preparerComparaison() {
  [...$("bilan-objets").children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === objetBilan)));
  const s = etat.objets[objetBilan];
  const c = commandeEnCours(etat);
  const avant = creerSurface(s.id, graineObjet(etat.numero, objetBilan), !c.guidee);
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

// ---------- Pubs de TEST (bêta seulement) : aucun SDK, aucun revenu, juste le rythme et l'emplacement ----------
function montrerPubTest(texte, secondes, ensuite) {
  const fond = $("pub-test");
  if (!fond) { ensuite(); return; }
  $("pub-test-texte").textContent = texte;
  const b = $("pub-test-fermer");
  let reste = secondes;
  b.disabled = true;
  b.textContent = `Fermer (${reste})`;
  fond.hidden = false;
  const minuterie = setInterval(() => {
    reste--;
    if (reste > 0) { b.textContent = `Fermer (${reste})`; return; }
    clearInterval(minuterie);
    b.disabled = false;
    b.textContent = "Fermer";
  }, 1000);
  b.onclick = () => { fond.hidden = true; ensuite(); };
}
$("doubler")?.addEventListener("click", () => {
  montrerPubTest("Pub récompensée : ×2 sur le gain de cette commande", 3, () => {
    const gain = doublerGain(etat);
    if (gain) { sauver(); majSolde(true); audio.jouer("piece"); toast(`+${gain} pièces !`); $("doubler").hidden = true; }
  });
});
$("r-sans-pub")?.addEventListener("click", () => {
  etat.sansPub = !etat.sansPub;
  $("r-sans-pub").textContent = etat.sansPub ? "Désactiver (test)" : "Activer";
  sauver();
  toast(etat.sansPub ? "« Sans pub » activé (mode test, aucun paiement)" : "« Sans pub » désactivé");
});

// ---------- La rue : agrandir l'atelier (0.7.0) ----------
let animationRue = 0;
let poufDebut = 0;
let niveauAffiche = 1;
function majTextesRue() {
  const n = infosNiveau(etat.boutique);
  $("rue-niveau").textContent = `Niveau ${n.niveau} / ${NIVEAU_MAX}`;
  $("titre-rue").textContent = n.nom;
  $("rue-texte").textContent = n.texte;
  const suivant = prochainNiveau(etat);
  const zone = $("rue-suivant");
  zone.replaceChildren();
  if (!suivant) {
    zone.textContent = "Ton atelier est au maximum. Bravo !";
    $("agrandir").hidden = true;
  } else {
    const t = document.createElement("strong");
    t.textContent = `Prochain niveau : ${suivant.nom} — ${suivant.prix} pièces`;
    const e = document.createElement("span");
    e.textContent = `Commandes payées ×${String(suivant.valeur).replace(".", ",")}${suivant.objetsEnPlus ? ", plus d’objets par commande" : ""}. ${suivant.texte}`;
    zone.append(t, e);
    if (suivant.difficulte > infosNiveau(etat.boutique).difficulte) {
      const a = document.createElement("span");
      a.className = "alerte-outil";
      a.textContent = suivant.difficulte === 1
        ? "Les clients apporteront des crasses incrustées : il te faudra une Brosse textile (Pro)."
        : "Crasses très incrustées : il te faudra une Brosse rotative (Expert).";
      zone.append(a);
    }
    $("agrandir").hidden = false;
    const manque = suivant.prix - etat.solde;
    $("agrandir").disabled = manque > 0;
    $("agrandir").textContent = manque > 0 ? `Il manque ${manque} pièces` : `Agrandir (${suivant.prix})`;
  }
  majSolde();
}

function afficherRue() {
  niveauAffiche = etat.boutique;
  poufDebut = 0;
  majTextesRue();
  // dézoom : on part de la porte de l'atelier et on recule jusqu'à voir la rue
  const debut = performance.now();
  cancelAnimationFrame(animationRue);
  const cv = $("rue-canvas");
  const g = cv.getContext("2d");
  const boucle = t => {
    if (vue !== "rue") return;
    const k = Math.min(1, (t - debut) / 1000);
    const z = 1 + 2.2 * Math.pow(1 - k, 3);
    g.setTransform(2 * z, 0, 0, 2 * z, 400 - 2 * z * 200, 300 - 2 * z * 200 * .95);
    dessinerRue(g, niveauAffiche, t);
    if (poufDebut) {
      const p = (t - poufDebut) / 800;
      if (p >= .4 && niveauAffiche !== etat.boutique) niveauAffiche = etat.boutique;
      if (p < 1) dessinerPouf(g, p); else poufDebut = 0;
    }
    animationRue = requestAnimationFrame(boucle);
  };
  animationRue = requestAnimationFrame(boucle);
}
$("ouvrir-rue").addEventListener("click", () => { audio.jouer("clic"); retourDepuis = vue; changerVue("rue"); });
$("fermer-rue").addEventListener("click", () => { audio.jouer("clic"); changerVue(retourDepuis === "bilan" ? "bilan" : "jeu"); });
$("agrandir").addEventListener("click", () => {
  const r = agrandir(etat);
  if (!r.ok) return;
  sauver();
  audio.jouer("succes");
  vibrer(etat.reglages.vibration, [20, 40, 20]);
  poufDebut = performance.now(); // le bâtiment change à mi-éclat (boucle d'animation)
  setTimeout(majTextesRue, 350);
  toast(`${r.niveau.nom} ! Effet dès la prochaine commande.`);
});

// ---------- Missions du jour (0.7.0) ----------
function majPastilleMissions() {
  const j = actualiserJournal(etat, jourDe());
  $("pastille-missions").hidden = !j.missions.some(m => !m.reclamee && m.progression >= m.cible);
}
function afficherMissions() {
  const j = actualiserJournal(etat, jourDe());
  $("commande-du-jour").textContent = j.commandeDuJourFaite
    ? "Commande du jour : bonus déjà gagné aujourd’hui. Reviens demain !"
    : "Commande du jour : +50 % de pièces sur ta prochaine commande réussie !";
  $("liste-missions").replaceChildren(...j.missions.map(m => {
    const li = document.createElement("li");
    li.className = "mission";
    const t = document.createElement("span");
    t.textContent = `${m.texte} (${m.progression}/${m.cible}) — ${m.recompense} pièces`;
    const action = bouton(m.reclamee ? "Reçu ✓" : "Réclamer", () => {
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
    li.append(t, action, barre);
    return li;
  }));
}
$("ouvrir-missions").addEventListener("click", () => { audio.jouer("clic"); afficherMissions(); $("missions").showModal(); });
$("fermer-missions").addEventListener("click", () => $("missions").close());

// ---------- Magasin ----------
function ouvrirMagasin() {
  retourDepuis = vue;
  $("message-magasin").textContent = "";
  changerVue("magasin");
}
$("ouvrir-magasin").addEventListener("click", () => { audio.jouer("clic"); ouvrirMagasin(); });
$("bilan-magasin").addEventListener("click", () => { audio.jouer("clic"); ouvrirMagasin(); });
$("fermer-magasin").addEventListener("click", () => { audio.jouer("clic"); changerVue(retourDepuis === "bilan" ? "bilan" : "jeu"); });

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
    h3.textContent = ETAPES[outil].nom;
    const paliers = document.createElement("div");
    paliers.className = "paliers";
    MATERIEL[outil].forEach((a, index) => {
      const e = etatArticle(etat, outil, index);
      const carte = document.createElement("article");
      carte.className = `article${e.equipe ? " equipe" : ""}`;
      const nom = document.createElement("span");
      nom.className = "nom";
      nom.textContent = a.nom;
      const pal = document.createElement("span");
      pal.className = "surtitre";
      pal.textContent = PALIERS[index];
      const stats = document.createElement("div");
      stats.className = "stats";
      stats.append(stat(`Force ${puissance(a)}`, puissance(a) / 100), stat(`Rayon ${a.rayon}`, a.rayon / 50));
      const effet = document.createElement("span");
      effet.className = "effet";
      effet.textContent = a.effet;
      const prix = document.createElement("span");
      prix.className = "prix";
      if (a.prix) {
        const p = document.createElement("span"); p.className = "piece";
        prix.append(p, String(a.prix));
      } else prix.textContent = "Inclus";
      const manque = a.prix - etat.solde;
      const texte = e.equipe ? "Équipé" : e.possede ? "Équiper" : manque > 0 ? `Il manque ${manque}` : "Acheter";
      const action = bouton(texte, () => acheter(outil, index), `bouton${!e.possede && !e.equipe && manque <= 0 ? " primaire" : ""}`);
      action.disabled = e.equipe || !e.abordable;
      action.dataset.outil = outil;
      action.dataset.palier = index;
      action.setAttribute("aria-label", `${texte} : ${a.nom}`);
      carte.append(pal, vignetteOutil(outil, index, 56), nom, stats, effet, prix, action);
      paliers.append(carte);
    });
    famille.append(h3, paliers);
    return famille;
  });
  const extras = [];
  // Pub récompensée « pièces » (bêta, test) : surtout utile quand il manque un peu de pièces pour un outil.
  const j = actualiserJournal(etat, jourDe());
  const manqueUnPeu = OUTILS.some(o => MATERIEL[o].some((a, i) => !etat.possedes[o].includes(i) && a.prix > etat.solde && a.prix - etat.solde <= 120));
  if (OUTILS_BETA && manqueUnPeu && peutBonusPieces({ utilisesAujourdhui: j.piecesPub })) {
    const b = bouton(`▶ +${PUB.piecesRecompense} pièces (pub de test, ${PUB.piecesParJour - j.piecesPub} restantes aujourd’hui)`, () => {
      montrerPubTest("Pub récompensée : pièces", 3, () => {
        if (bonusPiecesPub(etat, jourDe())) { sauver(); majSolde(true); audio.jouer("piece"); afficherMagasin(); }
      });
    }, "bouton pub-recompense");
    extras.push(b);
  }
  $("articles").replaceChildren(...extras, ...famillesHtml, sectionAtelier());
}

function sectionAtelier() {
  const famille = document.createElement("section");
  famille.className = "famille atelier";
  const h3 = document.createElement("h3");
  const bonus = Math.round(bonusAtelier(etat.atelier) * 100);
  h3.textContent = `Atelier${bonus ? ` · +${bonus} % de pièces` : ""}`;
  const aide = document.createElement("p");
  aide.className = "petit-texte";
  aide.textContent = "Embellis ton établi : chaque amélioration se voit à l’écran et rapporte un peu plus à chaque commande.";
  const liste = document.createElement("div");
  liste.className = "paliers";
  for (const a of AMELIORATIONS) {
    const possede = etat.atelier.includes(a.id);
    const carte = document.createElement("article");
    carte.className = `article${possede ? " equipe" : ""}`;
    const nom = document.createElement("span"); nom.className = "nom"; nom.textContent = a.nom;
    const effet = document.createElement("span"); effet.className = "effet"; effet.textContent = a.effet;
    const prix = document.createElement("span"); prix.className = "prix";
    const p = document.createElement("span"); p.className = "piece"; prix.append(p, String(a.prix));
    const manque = a.prix - etat.solde;
    const texte = possede ? "Installé" : manque > 0 ? `Il manque ${manque}` : "Acheter";
    const action = bouton(texte, () => {
      const r = acheterAmelioration(etat, a.id);
      if (!r.ok) return;
      sauver();
      audio.jouer("achat");
      $("message-magasin").textContent = `${a.nom} installée dans l’atelier !`;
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
  $("message-magasin").textContent = r.achat ? `${r.article.nom} acheté et équipé !` : `${r.article.nom} équipé.`;
  majSolde();
  afficherMagasin();
}

// ---------- Collection ----------
$("ouvrir-collection").addEventListener("click", () => { audio.jouer("clic"); retourDepuis = vue; changerVue("collection"); });
$("fermer-collection").addEventListener("click", () => { audio.jouer("clic"); changerVue(retourDepuis === "bilan" ? "bilan" : "jeu"); });

function afficherCollection() {
  const ids = Object.keys(OBJETS);
  const connus = ids.filter(id => etat.collection[id]);
  $("compte-collection").textContent = `${connus.length} / ${ids.length}`;
  $("vitrines").replaceChildren(...ids.map(id => {
    const f = OBJETS[id];
    const fiche = etat.collection[id];
    const d = document.createElement("article");
    d.className = `vitrine-objet${fiche ? "" : " inconnu"}`;
    const c = document.createElement("canvas");
    c.width = 280; c.height = 210;
    c.getContext("2d").drawImage(objetSeul(id, Boolean(fiche?.rare)), 0, 0, 280, 210);
    const nom = document.createElement("strong");
    nom.textContent = fiche ? `${fiche.rare ? "✦ " : ""}${f.nom}` : "???";
    const info = document.createElement("span");
    info.textContent = fiche
      ? `${MATIERES[f.matiere].nom} · meilleure note ${fiche.meilleure}/100 · ×${fiche.restaurations}`
      : `${MATIERES[f.matiere].nom} · arrive vers la commande ${Math.max(1, f.debloque + 1)}`;
    const h = document.createElement("span");
    h.className = "histoire";
    h.textContent = fiche ? `${f.histoire}${fiche.rare ? " Édition dorée restaurée !" : ""}` : "Pas encore restauré.";
    d.append(c, nom, info, h);
    return d;
  }));
}

// ---------- Réglages ----------
$("ouvrir-reglages").addEventListener("click", () => {
  audio.jouer("clic");
  scene.terminerGeste();
  $("r-son").checked = etat.reglages.son;
  $("r-volume").value = etat.reglages.volume;
  $("r-vibration").checked = etat.reglages.vibration;
  $("r-qualite").value = etat.reglages.qualite;
  $("reglages").showModal();
});
$("r-son").addEventListener("change", e => { etat.reglages.son = e.target.checked; audio.regler({ actif: e.target.checked }); audio.preparer(); sauver(); });
$("r-volume").addEventListener("input", e => { etat.reglages.volume = Number(e.target.value); audio.regler({ volume: etat.reglages.volume }); sauver(); });
$("r-vibration").addEventListener("change", e => { etat.reglages.vibration = e.target.checked; vibrer(e.target.checked, 20); sauver(); });
$("r-qualite").addEventListener("change", e => { etat.reglages.qualite = e.target.value; scene.regler({ qualite: qualiteEffective() }); sauver(); });
$("fermer-reglages").addEventListener("click", () => $("reglages").close());

// ---------- Tutoriel (première commande, jouable, court) ----------
const TEXTES_TUTO = {
  choisir: {
    aspirer: "Choisis l’aspirateur en bas.",
    produit: "Bien ! Prends maintenant le produit.",
    frotter: "Prends la brosse.",
    rincer: "Prends le nettoyeur haute pression.",
    secher: "Dernier outil : le séchoir."
  },
  nettoyer: {
    aspirer: "Glisse ton doigt sur le paillasson pour aspirer les grains foncés.",
    produit: "Vaporise le produit sur les taches brunes : la mousse les ramollit.",
    frotter: "Frotte les taches jusqu’à ce qu’elles disparaissent.",
    rincer: "Rince toute la mousse blanche au jet d’eau.",
    secher: "Sèche les zones bleues encore humides."
  }
};

function etapeTuto() {
  if (etat.tutoriel.fini) return null;
  if (etat.numero > 0) { etat.tutoriel.fini = true; sauver(); return null; }
  if (vue === "bilan") return bilanTutoVu ? null : { texte: "Bravo ! Fais glisser l’image pour comparer avant/après. Tes pièces servent à acheter du meilleur matériel au Magasin.", ok: true, fin: true };
  if (vue !== "jeu") return null;
  if (!introTutoVue) return { texte: "Bienvenue dans ton atelier ! Mila t’apporte son paillasson tout sale. On le remet à neuf ensemble ?", ok: true, intro: true };
  const s = objetActif(etat);
  const suivante = etapeSuivante(s);
  if (!suivante) return { texte: "C’est à neuf ! Appuie sur « Livrer » pour rendre le paillasson à Mila.", cible: $("livrer") };
  if (selection !== suivante) return { texte: TEXTES_TUTO.choisir[suivante], cible: $("outils").querySelector(`[data-outil="${suivante}"]`), haut: true };
  return { texte: TEXTES_TUTO.nettoyer[suivante], cible: $("surface"), haut: true };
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
  if (!e) { bulle.hidden = true; return; }
  $("bulle-texte").textContent = e.texte;
  $("bulle-ok").hidden = !e.ok;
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
  majTuto();
});
$("bulle-passer").addEventListener("click", () => {
  etat.tutoriel.fini = true;
  sauver();
  majTuto();
});

// ---------- Écran titre ----------
function dessinerVitrine() {
  const cv = $("vitrine");
  const g = cv.getContext("2d");
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.drawImage(fondObjet("canard"), 0, 0, W, H);
  const s = creerSurface("canard", 4242, false);
  s.cellules.forEach(c => { if (c.x > 205) { c.tache = 0; } else { c.tache = Math.max(c.tache, .25 + .2 * Math.sin(c.y / 9)); c.poussiere = c.grain * .5; } });
  const couche = new CoucheSalete(s, cheminObjet("canard"));
  couche.dessiner(g);
  g.save();
  g.globalCompositeOperation = "lighter";
  const gr = g.createLinearGradient(200, 0, 300, 60);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(255,250,220,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.clip(cheminObjet("canard"), "evenodd");
  g.fillStyle = gr; g.fillRect(205, 0, 200, 300);
  g.restore();
}

const version = $("app-version").textContent.trim();
$("version-reglages").textContent = `Version ${version.includes("__") ? "de développement" : version}.`;
if (version.includes("__")) $("app-version").textContent = "dev";
$("jouer").textContent = etat.numero > 0 || etat.stats.livrees > 0 ? "Reprendre l’atelier" : "Ouvrir l’atelier";
$("jouer").addEventListener("click", () => {
  audio.preparer();
  audio.jouer("clic");
  changerVue(etat.livree && etat.bilan ? "bilan" : "jeu");
  if (chargement.origine === "v1") toast("Ta partie du prototype a été reprise !");
  if (chargement.origine === "secours") toast("Sauvegarde illisible : copie de secours gardée.");
  if (chargement.lectureSeule) toast("Stockage plein : ancienne partie protégée, celle-ci ne sera pas enregistrée.");
  if (chargement.origine === "v2-commande-recreee") toast("Mise à jour : ta commande en cours a été renouvelée.");
});

new ResizeObserver(() => vue === "jeu" && scene.dimensionner()).observe($("surface"));
window.addEventListener("resize", () => vue === "jeu" && scene.dimensionner());
dessinerVitrine();

// ---------- Compteur de performance caché (?fps=1, ou 5 appuis sur la version dans les réglages) ----------
const CLE_FPS = "a-neuf-compteur-fps";
// Outils de bêta (compteur de fluidité) : présents sur le site et dans l'APK de bêta, RETIRÉS du build Google Play
// (scripts/build.js remplace la valeur ci-dessous quand ANEUF_PLAY_BUILD est défini).
const OUTILS_BETA = "__OUTILS_BETA__" !== "non";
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
  const boucle = t => {
    if (!compteurFps) return;
    images++;
    pire = Math.max(pire, t - precedent);
    precedent = t;
    if (t - debut >= 1000) {
      const fps = Math.round(images * 1000 / (t - debut));
      compteurFps.textContent = `${fps} i/s · pire ${Math.round(pire)} ms · rendu ${(scene.dureeRendu ?? 0).toFixed(1)} ms · ${scene.qualite} · ×${Math.min(devicePixelRatio || 1, 2)}`;
      compteurFps.dataset.fps = fps;
      images = 0; debut = t; pire = 0;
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

// Accès de test (Playwright) : lecture seule de l'état et du nettoyage automatique.
window.__aNeuf = {
  etat: () => etat,
  vue: () => vue,
  selection: () => selection,
  mesure: () => { const m = mesurer(objetActif(etat)); return { pourcentage: m.pourcentage, fini: m.fini, etapes: m.etapes, suivante: etapeSuivante(objetActif(etat), m) }; },
  boite: () => objetActif(etat).silhouette.boite,
  tuto: () => etapeTutoCourante?.texte ?? null,
  // bêta/tests seulement : aller directement à une commande (absent du build Google Play)
  pubDerniere: () => etat.pub.derniereMs,
  allerA: n => { if (!OUTILS_BETA) return; etat.numero = n; etat.livree = false; etat.tutoriel.fini = true;
    etat.objets = creerObjetsPour(n); etat.actif = 0; selection = premiereEtape(); changerVue("jeu"); },
  fps: () => scene.dernierFps ?? null
};
