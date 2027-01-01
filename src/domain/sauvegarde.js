// Sauvegarde locale (sans serveur). Le stockage est injecté : { lire(cle), ecrire(cle, texte) }.
// - Clé actuelle : CLE (format 2, compact : 1 octet par valeur de cellule).
// - Migration : la sauvegarde du prototype CodePen de Jack (CLE_V1 = "a-neuf-atelier-v1")
//   est relue une fois : pièces, numéro de commande, matériel acheté et équipé, réglage du son.
//   L'ancienne clé n'est JAMAIS effacée (retour arrière possible).
// - Seul le cœur de la partie est exigé (numéro, pièces, matériel…). Si la commande en cours ne se reconstruit
//   plus (catalogue ou silhouettes modifiés par une mise à jour), elle est recréée : la partie n'est jamais remise à 0.
// - Une sauvegarde illisible (ou dont la commande a été recréée) est d'abord copiée dans 3 copies de secours tournantes.
//   Si cette copie ne peut pas être écrite (stockage plein), l'ancienne sauvegarde n'est PAS écrasée
//   (charger() renvoie lectureSeule : true et le jeu continue en mémoire).
// - Le stockage peut renvoyer n'importe quoi : aucune exception ne sort de charger() (jamais d'écran noir).
// - stockage.ecrire(cle, texte) renvoie true si l'écriture a réussi (false ou exception sinon).
import { AMBIANCES, estCommandePrestige } from "./prestige.js";
import { OUTILS, MATERIEL } from "./outils.js";
import { OBJETS } from "./objets.js";
import { nouvellePartie, creerObjets, REGLAGES_DEFAUT } from "./partie.js";
import { creerSurface, rendreTenace } from "./surface.js";
import { DEFIS, cleDefi, estDefi } from "./boutique.js";
import { commande, graineObjet } from "./commandes.js";
import { encoderOctets, decoderOctets } from "./util.js";
import { atelierValide } from "./atelier.js";
import { decoration } from "./decorations.js";
import { decisionValide, progressionValide, recompensesValides } from "./evenements.js";
import { instrumentsValides, choixValides } from "./instruments.js";

export const CLE = "a-neuf-sauvegarde-v2";
export const CLE_SECOURS = "a-neuf-sauvegarde-v2-secours"; // préfixe : -1 (la plus récente), -2, -3
export const NB_SECOURS = 3;

const CLE_SECOURS_ANCIENNE = CLE_SECOURS; // 0.1.0-0.1.1 : une seule copie, texte brut, sans suffixe

function ecrireVerifie(stockage, cle, texte) {
  try {
    const ok = stockage.ecrire(cle, texte);
    return ok !== false && stockage.lire(cle) === texte;
  } catch {
    return false;
  }
}

// Garde les 3 dernières copies de secours, horodatées : { date, texte }. Renvoie true si la copie est bien écrite.
export function copieSecours(stockage, texte, date = Date.now()) {
  try {
    for (let i = NB_SECOURS; i > 1; i--) {
      const precedente = stockage.lire(`${CLE_SECOURS}-${i - 1}`);
      if (precedente !== null && precedente !== undefined) stockage.ecrire(`${CLE_SECOURS}-${i}`, precedente);
    }
  } catch { /* rotation impossible : on tente quand même la copie la plus récente */ }
  return ecrireVerifie(stockage, `${CLE_SECOURS}-1`, JSON.stringify({ date, texte }));
}

// Copies de secours, de la plus récente à la plus ancienne (dont l'ancienne copie unique de la 0.1.0).
export function copiesSecours(stockage) {
  const copies = [];
  for (let i = 1; i <= NB_SECOURS; i++) {
    try {
      const c = JSON.parse(stockage.lire(`${CLE_SECOURS}-${i}`));
      if (c && typeof c.texte === "string") copies.push(c);
    } catch { /* absente */ }
  }
  try {
    const ancienne = stockage.lire(CLE_SECOURS_ANCIENNE);
    if (typeof ancienne === "string" && ancienne) copies.push({ date: null, texte: ancienne, ancienne: true });
  } catch { /* absente */ }
  return copies;
}
export const CLE_V1 = "a-neuf-atelier-v1";
export const CLE_SON_V1 = "a-neuf-atelier-son";

const CANAUX = [
  ["poussiere", 1], ["tache", 1], ["mousse", 1], ["eau", 1], ["couverture", 1], ["boost", 3]
];

const estEntier = (n, min = 0) => Number.isSafeInteger(n) && n >= min;

export function serialiser(etat) {
  return JSON.stringify({
    v: 2,
    numero: etat.numero, solde: etat.solde, actif: etat.actif, livree: etat.livree,
    possedes: etat.possedes, equipes: etat.equipes,
    collection: etat.collection, atelier: etat.atelier, tutoriel: etat.tutoriel,
    boutique: etat.boutique, boutiqueCommande: etat.boutiqueCommande, tenace: etat.tenace, niveauTenaceVu: etat.niveauTenaceVu, defisVus: etat.defisVus ?? [], derniereTenace: etat.derniereTenace ?? null,
    reports: etat.reports ?? [], suite: etat.suite ?? null, objetsImposes: etat.objetsImposes ?? null, // 0.19.0
    prestige: etat.prestige ?? null, // 0.29.0
    journal: etat.journal, pub: etat.pub, sansPub: etat.sansPub, refusPub: etat.refusPub, reglages: etat.reglages,
    consentementPub: etat.consentementPub ?? null, decorations: etat.decorations ?? [], tourLibre: etat.tourLibre === true,
    evenement: etat.evenement ?? null, evenements: etat.evenements ?? {}, recompensesEvenement: etat.recompensesEvenement ?? [],
    stats: etat.stats, bilan: etat.bilan,
    // 0.15.0 : outils par matière (absents des sauvegardes plus anciennes : kit de départ)
    instruments: etat.instruments, outilsChoisis: etat.outilsChoisis, nouveauxOutilsVus: etat.nouveauxOutilsVus ?? 1, lotOutils: etat.lotOutils ?? 0,
    choixManuels: etat.choixManuels ?? {}, // 0.16.1
    objets: etat.objets.map(s => ({
      id: s.id, ordre: s.ordre, essuye: s.essuye, seche: s.seche, abime: Math.round((s.abime ?? 0) * 1000) / 1000,
      canaux: Object.fromEntries(CANAUX.map(([nom, echelle]) => [
        nom,
        encoderOctets(s.cellules.map(c => nom === "boost" ? c.boost - 1 : c[nom]), echelle)
      ]))
    }))
  });
}

function materielValide(possedes, equipes) {
  for (const outil of OUTILS) {
    const liste = possedes?.[outil];
    if (!Array.isArray(liste) || !liste.includes(0) || new Set(liste).size !== liste.length ||
        liste.some(i => !Number.isInteger(i) || !MATERIEL[outil][i]) ||
        !liste.includes(equipes?.[outil])) return false;
  }
  return true;
}

// Reconstruit les objets de la commande en cours et y recopie l'état des cellules ; null si impossible.
function restaurerCommande(data, collection, options = {}) {
  if (!Array.isArray(data.objets) || !data.objets.length) return null;
  const attendus = creerObjets(data.numero, collection, options);
  const memes = attendus.length === data.objets.length && attendus.every((s, i) => s.id === data.objets[i]?.id);
  // Commande d'origine (ids enregistrés) si le catalogue a changé mais que ses objets existent encore.
  const connus = data.objets.every(o => typeof o?.id === "string" && Object.hasOwn(OBJETS, o.id));
  // 0.22.0 : recréés comme à l'origine (édition dorée, défi, niveau de saleté) à partir de leurs identifiants.
  const refaits = !memes && connus ? creerObjets(data.numero, collection, { ...options, objets: data.objets.map(o => o.id) }) : null;
  const objets = memes ? attendus
    : refaits && refaits.length === data.objets.length && refaits.every((s, i) => s.id === data.objets[i].id) ? refaits
    : connus
      ? data.objets.map((o, i) => {
        const s = Object.assign(creerSurface(o.id, graineObjet(data.numero, i), !commande(data.numero).guidee, { niveau: options.boutique ?? 1 }), { rare: false });
        // 0.9.0 (relecture 0.8.0) : la crasse incrustée enregistrée est réappliquée à SON objet, sinon la commande
        // reconstruite de secours aurait perdu sa ténacité (objet nettoyable avec la brosse de base).
        const t = options.tenace;
        if (t && t.index === i && t.objet === o.id) rendreTenace(s, t.palier, t.outil);
        return s;
      })
      : null;
  if (!objets) return null;
  for (let i = 0; i < objets.length; i++) {
    const s = objets[i];
    const archive = data.objets[i];
    if (!archive || typeof archive !== "object") return null;
    if (["ordre", "essuye", "seche"].some(k => typeof archive[k] !== "boolean")) return null;
    const n = s.cellules.length;
    const valeurs = {};
    for (const [nom, echelle] of CANAUX) {
      valeurs[nom] = decoderOctets(archive.canaux?.[nom], n, echelle);
      if (!valeurs[nom]) return null; // silhouette retouchée : nombre de cellules différent
    }
    s.cellules.forEach((c, j) => {
      // Arrondi à l'octet : une valeur sous 1/255 est considérée comme propre.
      c.poussiere = Math.min(c.poussiere, valeurs.poussiere[j]);
      c.tache = Math.min(c.tache, valeurs.tache[j]);
      c.mousse = valeurs.mousse[j];
      c.eau = valeurs.eau[j];
      c.couverture = valeurs.couverture[j];
      c.boost = 1 + valeurs.boost[j];
    });
    s.ordre = archive.ordre; s.essuye = archive.essuye; s.seche = archive.seche;
    // 0.15.0 : marques d'outil déconseillé (absentes avant) ; cellules mouillées à sécher (eauMax n'est pas enregistré :
    // une cellule rincée — elle avait du produit — compte comme mouillée, même si elle est déjà sèche)
    // 0.30.0 : seulement si sa mousse est partie : en plein rinçage, l'étape « Sécher » se croyait à moitié faite après
    // une relecture (68 % → 78 % affichés en rouvrant le jeu)
    s.abime = Number.isFinite(archive.abime) && archive.abime >= 0 ? archive.abime : 0;
    for (const c of s.cellules) c.eauMax = Math.max(c.eau, s.essuye && c.couverture > .02 && c.mousse < c.couverture - .01 ? .07 : 0);
  }
  return objets;
}

const QUALITES = ["auto", "haute", "moyenne", "reduite"];
function reglagesValides(r) {
  const d = { ...REGLAGES_DEFAUT };
  if (!r || typeof r !== "object") return d;
  if (typeof r.son === "boolean") d.son = r.son;
  if (Number.isFinite(r.volume) && r.volume >= 0 && r.volume <= 1) d.volume = r.volume;
  if (typeof r.vibration === "boolean") d.vibration = r.vibration;
  if (QUALITES.includes(r.qualite)) d.qualite = r.qualite;
  if (["auto", "fr", "en"].includes(r.langue)) d.langue = r.langue;
  if (AMBIANCES.includes(r.ambiance)) d.ambiance = r.ambiance;
  if (typeof r.musique === "boolean") d.musique = r.musique;
  if (Number.isFinite(r.volumeMusique) && r.volumeMusique >= 0 && r.volumeMusique <= 1) d.volumeMusique = r.volumeMusique;
  return d;
}

function statsValides(s, base) {
  const d = { ...base };
  if (!s || typeof s !== "object") return d;
  for (const k of Object.keys(base)) if (estEntier(s[k])) d[k] = s[k];
  return d;
}

function journalValide(j) {
  if (!j || typeof j !== "object" || typeof j.jour !== "string" || !Array.isArray(j.missions)) return null;
  const missions = j.missions.filter(m => m && typeof m.id === "string" && typeof m.texte === "string" &&
    estEntier(m.cible) && estEntier(m.progression) && estEntier(m.recompense) && typeof m.reclamee === "boolean")
    .map(m => ({ id: m.id, type: String(m.type), matiere: typeof m.matiere === "string" ? m.matiere : null, texte: m.texte,
      cible: m.cible, progression: Math.min(m.cible, m.progression), recompense: m.recompense, reclamee: m.reclamee }));
  return { jour: j.jour, commandeDuJourFaite: j.commandeDuJourFaite === true, piecesPub: estEntier(j.piecesPub) ? j.piecesPub : 0, missions };
}

function bilanValide(b) {
  if (!b || typeof b !== "object" || !estEntier(b.numero) || typeof b.client !== "string" ||
      !Number.isFinite(b.satisfaction) || typeof b.accepte !== "boolean" || !estEntier(b.etoiles) || b.etoiles > 3 ||
      !estEntier(b.pieces) || !Array.isArray(b.objets)) return null;
  const objets = b.objets.filter(o => o && typeof o.id === "string" && Object.hasOwn(OBJETS, o.id) && Number.isFinite(o.note))
    .map(o => ({ id: o.id, note: o.note, admissible: Boolean(o.admissible), rare: o.rare === true,
      problemes: Array.isArray(o.problemes) ? o.problemes.filter(p => typeof p === "string") : [] }));
  const entier = v => (estEntier(v) ? v : 0);
  return { numero: b.numero, client: b.client, satisfaction: b.satisfaction, accepte: b.accepte, etoiles: b.etoiles,
    pieces: b.pieces, prime: entier(b.prime), pourboire: entier(b.pourboire), bonusPieces: entier(b.bonusPieces),
    bonusJour: entier(b.bonusJour), double: b.double === true, limitee: b.limitee === true, objets };
}

export function deserialiser(texte) {
  try {
    return deserialiserBrut(texte);
  } catch {
    return null; // jamais d'exception vers l'écran : la sauvegarde est traitée comme illisible (et copiée)
  }
}

function tenaceValide(t, numero) {
  return t && t.numero === numero && Number.isInteger(t.index) && estDefi(t.outil, t.palier) &&
    typeof t.objet === "string" && Object.hasOwn(OBJETS, t.objet) ? { ...t } : null;
}
const idsValides = l => (Array.isArray(l) && l.length && l.every(id => typeof id === "string" && Object.hasOwn(OBJETS, id)) ? [...l] : null);
// 0.19.0 : commandes reportées ; une entrée abîmée est simplement oubliée.
function reportsValides(liste, limite) {
  if (!Array.isArray(liste)) return [];
  return liste.filter(r => r && estEntier(r.numero) && r.numero < limite && estEntier(r.dans) && r.dans <= 100 &&
    Number.isInteger(r.boutique) && r.boutique >= 1 && r.boutique <= 5 && idsValides(r.objets) && tenaceValide(r.tenace, r.numero))
    .slice(0, 20)
    .map(r => ({ numero: r.numero, boutique: r.boutique, tenace: tenaceValide(r.tenace, r.numero), evenement: decisionValide(r.evenement, r.numero),
      objets: idsValides(r.objets), dans: r.dans }));
}

function deserialiserBrut(texte) {
  let data;
  try {
    data = JSON.parse(texte);
  } catch {
    return null;
  }
  if (!data || data.v !== 2 || !estEntier(data.numero) || !estEntier(data.solde) ||
      typeof data.livree !== "boolean" || !materielValide(data.possedes, data.equipes)) return null;

  // La commande en cours est restaurée si elle se reconstruit à l'identique. Sinon (objet ajouté au catalogue,
  // silhouette retouchée, commandes guidées modifiées…) on la RECRÉE : le cœur de la partie n'est jamais perdu.
  const collection = {};
  if (data.collection && typeof data.collection === "object") {
    for (const [id, f] of Object.entries(data.collection)) {
      if (Object.hasOwn(OBJETS, id) && estEntier(f?.restaurations) && Number.isFinite(f?.meilleure)) {
        collection[id] = { restaurations: f.restaurations, meilleure: f.meilleure, ...(f.rare === true ? { rare: true } : {}) };
      }
    }
  }
  const niveau = v => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : 1);
  const boutique = niveau(data.boutique);
  const boutiqueCommande = Math.min(boutique, niveau(data.boutiqueCommande));
  const tenace = tenaceValide(data.tenace, data.numero);
  const suite = estEntier(data.suite) && data.suite > data.numero ? data.suite : null; // 0.19.0
  const prestige = suite !== null && estCommandePrestige(data.prestige) ? data.prestige : null; // 0.29.0
  const objetsImposes = suite !== null ? idsValides(data.objetsImposes) : null;
  const evenementCommande = decisionValide(data.evenement, data.numero); // 0.13.0
  const reports = reportsValides(data.reports, suite ?? data.numero);
  const options = { boutique: boutiqueCommande, tenace, evenement: evenementCommande, objets: objetsImposes, prestige, exclus: reports.flatMap(r => r.objets) };
  let restauree = null;
  try {
    restauree = restaurerCommande(data, collection, options);
  } catch {
    restauree = null; // données de cellules inattendues : commande recréée
  }
  const objets = restauree ?? creerObjets(data.numero, collection, options);
  for (const s of objets) s.palierEnMain = data.equipes[s.tenaceOutil]; // 0.18.0
  const actif = restauree && Number.isInteger(data.actif) && objets[data.actif] ? data.actif : 0;

  const base = nouvellePartie();
  const instruments = instrumentsValides(data.instruments);
  return {
    ...base,
    numero: data.numero, solde: data.solde, actif, livree: data.livree,
    possedes: data.possedes, equipes: data.equipes, objets, collection,
    commandeRecreee: !restauree,
    atelier: atelierValide(data.atelier) ? [...data.atelier] : [],
    boutique, boutiqueCommande, tenace,
    defisVus: Array.isArray(data.defisVus) ? DEFIS.map(cleDefi).filter(k => data.defisVus.includes(k)) : [], // 0.20.0
    niveauTenaceVu: Number.isInteger(data.niveauTenaceVu) && data.niveauTenaceVu >= 0 && data.niveauTenaceVu <= 2 ? data.niveauTenaceVu : 0,
    derniereTenace: estEntier(data.derniereTenace) && data.derniereTenace <= Math.max(data.numero, suite ?? 0) ? data.derniereTenace : tenace?.numero ?? null,
    suite, objetsImposes, reports, prestige,
    journal: journalValide(data.journal),
    pub: pubValide(data.pub),
    sansPub: data.sansPub === true,
    refusPub: data.refusPub === true,
    tutoriel: { fini: data.tutoriel?.fini === true,
      astuces: Array.isArray(data.tutoriel?.astuces) ? [...new Set(data.tutoriel.astuces.filter(a => typeof a === "string"))] : [] },
    consentementPub: ["accepte", "refuse"].includes(data.consentementPub) ? data.consentementPub : null,
    decorations: Array.isArray(data.decorations) ? [...new Set(data.decorations.filter(id => typeof id === "string" && decoration(id)))] : [],
    tourLibre: data.tourLibre === true, // 0.27.0
    evenement: evenementCommande,
    evenements: progressionValide(data.evenements),
    recompensesEvenement: recompensesValides(data.recompensesEvenement),
    reglages: reglagesValides(data.reglages),
    instruments, outilsChoisis: choixValides(data.outilsChoisis, instruments),
    // 0.16.1 : catégories choisies à la main (absent des sauvegardes plus anciennes : tout est automatique)
    choixManuels: Object.fromEntries(OUTILS.filter(o => data.choixManuels?.[o] === true).map(o => [o, true])),
    lotOutils: Number.isInteger(data.lotOutils) && data.lotOutils > 0 ? data.lotOutils : 0, // absent : annonce à faire
    nouveauxOutilsVus: Number.isInteger(data.nouveauxOutilsVus) && data.nouveauxOutilsVus >= 1 && data.nouveauxOutilsVus <= 5 ? data.nouveauxOutilsVus : 1,
    stats: statsValides(data.stats, base.stats),
    bilan: data.livree ? bilanValide(data.bilan) : null
  };
}

// Relit la sauvegarde du prototype CodePen (clé "a-neuf-atelier-v1").
export function migrerV1(texte, texteSon = null) {
  let data;
  try {
    data = JSON.parse(texte);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  if (!data || !estEntier(data.numero) || !estEntier(data.solde) || typeof data.livree !== "boolean") return null;
  const etat = nouvellePartie();
  // Une commande déjà livrée (et payée) dans l'ancien jeu : on passe à la suivante.
  etat.numero = data.livree ? data.numero + 1 : data.numero;
  etat.solde = data.solde;
  if (materielValide(data.possedes, data.equipes)) {
    etat.possedes = Object.fromEntries(OUTILS.map(o => [o, [...data.possedes[o]].sort((a, b) => a - b)]));
    etat.equipes = { ...data.equipes };
  }
  etat.objets = creerObjets(etat.numero, etat.collection);
  etat.tutoriel = { fini: etat.numero > 0 };
  etat.stats.livrees = data.numero + (data.livree ? 1 : 0);
  if (texteSon === "0") etat.reglages.son = false;
  etat.migreeDeV1 = true;
  return etat;
}

export function charger(stockage) {
  let texte = null;
  try {
    texte = stockage.lire(CLE);
  } catch {
    texte = null;
  }
  if (texte !== null && texte !== undefined) {
    const etat = deserialiser(texte);
    if (etat) {
      if (!etat.commandeRecreee) return { etat, origine: "v2" };
      // Commande en cours recréée : copie exacte de l'ancienne sauvegarde d'abord ; si impossible, ne pas l'écraser.
      const copie = copieSecours(stockage, texte);
      return { etat, origine: "v2-commande-recreee", lectureSeule: !copie };
    }
    const copie = copieSecours(stockage, texte); // jamais perdue : copie avant tout nouvel enregistrement
    if (!copie) return { etat: nouvellePartie(), origine: "secours", lectureSeule: true };
  }
  try {
    const ancienne = stockage.lire(CLE_V1);
    if (ancienne) {
      const etat = migrerV1(ancienne, stockage.lire(CLE_SON_V1));
      if (etat) return { etat, origine: "v1" };
    }
  } catch { /* ancienne sauvegarde illisible : partie neuve, l'ancienne clé reste intacte */ }
  return { etat: nouvellePartie(), origine: texte ? "secours" : "neuve" };
}

export function enregistrer(stockage, etat) {
  try {
    return stockage.ecrire(CLE, serialiser(etat)) !== false;
  } catch {
    return false;
  }
}

// 0.23.0 : « depuis » = commandes livrées depuis la dernière pub imposée. Ancienne sauvegarde qui en a déjà vu une : on repart de 0.
function pubValide(pub) {
  const derniereMs = Number.isFinite(pub?.derniereMs) ? pub.derniereMs : 0;
  const depuis = Number.isInteger(pub?.depuis) && pub.depuis >= 0 ? pub.depuis : derniereMs > 0 ? 0 : null;
  return { derniereMs, depuis };
}
