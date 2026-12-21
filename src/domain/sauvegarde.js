// Sauvegarde locale (sans serveur). Le stockage est injecté : { lire(cle), ecrire(cle, texte) }.
// - Clé actuelle : CLE (format 2, compact : 1 octet par valeur de cellule).
// - Migration : la sauvegarde du prototype CodePen de Jack (CLE_V1 = "a-neuf-atelier-v1")
//   est relue une fois : pièces, numéro de commande, matériel acheté et équipé, réglage du son.
//   L'ancienne clé n'est JAMAIS effacée (retour arrière possible).
// - Seul le cœur de la partie est exigé (numéro, pièces, matériel…). Si la commande en cours ne se reconstruit
//   plus (catalogue ou silhouettes modifiés par une mise à jour), elle est recréée : la partie n'est jamais remise à 0.
// - Une sauvegarde illisible (ou dont la commande a été recréée) est d'abord copiée dans 3 copies de secours tournantes.
import { OUTILS, MATERIEL } from "./outils.js";
import { OBJETS } from "./objets.js";
import { nouvellePartie, creerObjets, REGLAGES_DEFAUT } from "./partie.js";
import { creerSurface } from "./surface.js";
import { commande, graineObjet } from "./commandes.js";
import { encoderOctets, decoderOctets } from "./util.js";

export const CLE = "a-neuf-sauvegarde-v2";
export const CLE_SECOURS = "a-neuf-sauvegarde-v2-secours"; // préfixe : -1 (la plus récente), -2, -3
export const NB_SECOURS = 3;

// Garde les 3 dernières copies de secours, horodatées : { date, texte }.
export function copieSecours(stockage, texte, date = Date.now()) {
  for (let i = NB_SECOURS; i > 1; i--) {
    const precedente = stockage.lire(`${CLE_SECOURS}-${i - 1}`);
    if (precedente !== null && precedente !== undefined) stockage.ecrire(`${CLE_SECOURS}-${i}`, precedente);
  }
  stockage.ecrire(`${CLE_SECOURS}-1`, JSON.stringify({ date, texte }));
}

export function copiesSecours(stockage) {
  const copies = [];
  for (let i = 1; i <= NB_SECOURS; i++) {
    try {
      const c = JSON.parse(stockage.lire(`${CLE_SECOURS}-${i}`));
      if (c && typeof c.texte === "string") copies.push(c);
    } catch { /* absente */ }
  }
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
    collection: etat.collection, tutoriel: etat.tutoriel, reglages: etat.reglages,
    stats: etat.stats, bilan: etat.bilan,
    objets: etat.objets.map(s => ({
      id: s.id, ordre: s.ordre, essuye: s.essuye, seche: s.seche,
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
function restaurerCommande(data) {
  if (!Array.isArray(data.objets) || !data.objets.length) return null;
  const attendus = creerObjets(data.numero);
  const memes = attendus.length === data.objets.length && attendus.every((s, i) => s.id === data.objets[i]?.id);
  // Commande d'origine (ids enregistrés) si le catalogue a changé mais que ses objets existent encore.
  const objets = memes ? attendus
    : data.objets.every(o => OBJETS[o?.id])
      ? data.objets.map((o, i) => creerSurface(o.id, graineObjet(data.numero, i), !commande(data.numero).guidee))
      : null;
  if (!objets) return null;
  for (let i = 0; i < objets.length; i++) {
    const s = objets[i];
    const archive = data.objets[i];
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
  }
  return objets;
}

export function deserialiser(texte) {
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
  const restauree = restaurerCommande(data);
  const objets = restauree ?? creerObjets(data.numero);
  const actif = restauree && Number.isInteger(data.actif) && objets[data.actif] ? data.actif : 0;

  const base = nouvellePartie();
  const collection = {};
  if (data.collection && typeof data.collection === "object") {
    for (const [id, f] of Object.entries(data.collection)) {
      if (OBJETS[id] && estEntier(f?.restaurations) && Number.isFinite(f?.meilleure)) {
        collection[id] = { restaurations: f.restaurations, meilleure: f.meilleure };
      }
    }
  }
  return {
    ...base,
    numero: data.numero, solde: data.solde, actif, livree: data.livree,
    possedes: data.possedes, equipes: data.equipes, objets, collection,
    commandeRecreee: !restauree,
    tutoriel: { fini: Boolean(data.tutoriel?.fini) },
    reglages: { ...REGLAGES_DEFAUT, ...(data.reglages || {}) },
    stats: { ...base.stats, ...(data.stats || {}) },
    bilan: data.livree ? data.bilan ?? null : null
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
  if (!data || !estEntier(data.numero) || !estEntier(data.solde) || typeof data.livree !== "boolean") return null;
  const etat = nouvellePartie();
  // Une commande déjà livrée (et payée) dans l'ancien jeu : on passe à la suivante.
  etat.numero = data.livree ? data.numero + 1 : data.numero;
  etat.solde = data.solde;
  if (materielValide(data.possedes, data.equipes)) {
    etat.possedes = Object.fromEntries(OUTILS.map(o => [o, [...data.possedes[o]].sort((a, b) => a - b)]));
    etat.equipes = { ...data.equipes };
  }
  etat.objets = creerObjets(etat.numero);
  etat.tutoriel = { fini: etat.numero > 0 };
  etat.stats.livrees = data.numero + (data.livree ? 1 : 0);
  if (texteSon === "0") etat.reglages.son = false;
  etat.migreeDeV1 = true;
  return etat;
}

export function charger(stockage) {
  const texte = stockage.lire(CLE);
  if (texte !== null && texte !== undefined) {
    const etat = deserialiser(texte);
    if (etat) {
      // Commande en cours recréée : on garde quand même une copie exacte de l'ancienne sauvegarde.
      if (etat.commandeRecreee) copieSecours(stockage, texte);
      return { etat, origine: etat.commandeRecreee ? "v2-commande-recreee" : "v2" };
    }
    copieSecours(stockage, texte); // jamais perdue : copie avant tout nouvel enregistrement
  }
  const ancienne = stockage.lire(CLE_V1);
  if (ancienne) {
    const etat = migrerV1(ancienne, stockage.lire(CLE_SON_V1));
    if (etat) return { etat, origine: "v1" };
  }
  return { etat: nouvellePartie(), origine: texte ? "secours" : "neuve" };
}

export function enregistrer(stockage, etat) {
  stockage.ecrire(CLE, serialiser(etat));
}
