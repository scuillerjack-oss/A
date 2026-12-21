// Sauvegarde locale (sans serveur). Le stockage est injecté : { lire(cle), ecrire(cle, texte) }.
// - Clé actuelle : CLE (format 2, compact : 1 octet par valeur de cellule).
// - Migration : la sauvegarde du prototype CodePen de Jack (CLE_V1 = "a-neuf-atelier-v1")
//   est relue une fois : pièces, numéro de commande, matériel acheté et équipé, réglage du son.
//   L'ancienne clé n'est JAMAIS effacée (retour arrière possible).
// - Une sauvegarde illisible n'est jamais écrasée sans copie : elle est d'abord recopiée dans CLE_SECOURS.
import { OUTILS, MATERIEL } from "./outils.js";
import { OBJETS } from "./objets.js";
import { nouvellePartie, creerObjets, REGLAGES_DEFAUT } from "./partie.js";
import { encoderOctets, decoderOctets } from "./util.js";

export const CLE = "a-neuf-sauvegarde-v2";
export const CLE_SECOURS = "a-neuf-sauvegarde-v2-secours";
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

export function deserialiser(texte) {
  let data;
  try {
    data = JSON.parse(texte);
  } catch {
    return null;
  }
  if (!data || data.v !== 2 || !estEntier(data.numero) || !estEntier(data.solde) ||
      typeof data.livree !== "boolean" || !materielValide(data.possedes, data.equipes)) return null;

  const objets = creerObjets(data.numero);
  if (!Array.isArray(data.objets) || data.objets.length !== objets.length ||
      !Number.isInteger(data.actif) || !objets[data.actif]) return null;

  for (let i = 0; i < objets.length; i++) {
    const s = objets[i];
    const archive = data.objets[i];
    if (archive?.id !== s.id || ["ordre", "essuye", "seche"].some(k => typeof archive[k] !== "boolean")) return null;
    const n = s.cellules.length;
    const valeurs = {};
    for (const [nom, echelle] of CANAUX) {
      valeurs[nom] = decoderOctets(archive.canaux?.[nom], n, echelle);
      if (!valeurs[nom]) return null;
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
    numero: data.numero, solde: data.solde, actif: data.actif, livree: data.livree,
    possedes: data.possedes, equipes: data.equipes, objets, collection,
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
    if (etat) return { etat, origine: "v2" };
    stockage.ecrire(CLE_SECOURS, texte); // jamais perdue : copie avant tout nouvel enregistrement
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
