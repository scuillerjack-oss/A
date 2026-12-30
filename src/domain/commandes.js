// Commandes : d'abord guidées et courtes (un objet, puis deux), puis générées par graine.
// Une même commande (même numéro) donne toujours les mêmes objets et les mêmes salissures.
import { hasard } from "./util.js";
import { OBJETS, IDS_OBJETS } from "./objets.js";
import { infosNiveau } from "./boutique.js";

export const GUIDEES = [
  { client: "Mila", objets: ["paillasson"], prix: 14, tutoriel: true },
  { client: "Noé", objets: ["coussin"], prix: 16 },
  { client: "Inès", objets: ["tapis"], prix: 19 },
  { client: "Jules", objets: ["canard"], prix: 16 },
  { client: "Aya", objets: ["doudou", "basket"], prix: 26 },
  { client: "Lina", objets: ["peluche"], prix: 20 },
  { client: "Hugo", objets: ["theiere"], prix: 23 },
  { client: "Rose", objets: ["botte", "coffret"], prix: 34 }
];

const CLIENTS = ["Sam", "Nina", "Robin", "Léa", "Amir", "Zoé", "Lou", "Sacha", "Nora", "Yanis",
  "Romane", "Éli", "Maël", "Iris", "Jade", "Hugo", "Camille", "Tom", "Anaïs", "Malo"];

// atelierMin (0.7.0, facultatif dans la fiche) : niveau de boutique minimal pour recevoir cet objet.
// 0.13.0 : les objets d'un événement (champ `evenement`) n'entrent jamais dans le tirage normal (voir evenements.js).
export function disponibles(numero, boutique = 1) {
  return Object.keys(OBJETS).filter(id => !OBJETS[id].evenement && OBJETS[id].debloque <= numero && (OBJETS[id].atelierMin ?? 1) <= boutique);
}

// Objets qui deviennent disponibles exactement à cette commande.
export function nouveautes(numero, boutique = 1) {
  return Object.keys(OBJETS).filter(id => !OBJETS[id].evenement && OBJETS[id].debloque === numero && (OBJETS[id].atelierMin ?? 1) <= boutique);
}

export function tailleCommande(numero, rand) {
  if (numero < 15) return 1 + (rand() < .45 ? 1 : 0);
  if (numero < 40) return 2;
  if (numero < 70) return 2 + (rand() < .5 ? 1 : 0);
  return 3;
}

// collection (facultative) : objets déjà restaurés par le joueur ({ id: {...} }), voir objetsNeufs().
// Objets rares (0.3.0) : à partir de la commande RARES.depuis, environ 1 commande générée sur 8 contient
// UNE « édition dorée » d'un de ses objets (même nettoyage, prime ×2 sur cet objet, trophée dans la collection).
export const RARES = { depuis: 50, chance: .125 };

function avecRare(c) {
  if (c.guidee || c.numero < RARES.depuis) return c;
  const rand = hasard(c.numero * 977 + 5);
  if (rand() >= RARES.chance) return c;
  const rare = c.objets[Math.floor(rand() * c.objets.length)];
  return { ...c, rare, prix: c.prix + OBJETS[rare].valeur };
}

// Crasse incrustée, pilotée par UN paramètre : le niveau de difficulté (0 : jamais ; 1 : Brosse pro ; 2 : Expert aussi).
//  - 0.6.0 : il dérivait du numéro de commande (niveauDifficulte, gardé pour référence) ;
//  - 0.7.0 : il vient du NIVEAU DE BOUTIQUE (boutique.js) : le joueur choisit quand agrandir, donc quand ça se durcit.
//    La décision est prise à la création de chaque commande (partie.js) et enregistrée.
// Jamais dans les commandes guidées. La première commande de chaque niveau en contient une (le joueur découvre la règle),
// ensuite environ 1 commande sur 4.
export const TENACES = { pro: 9, expert: 21, chance: .25, outil: "frotter" };

export function niveauDifficulte(numero) {
  return numero >= TENACES.expert ? 2 : numero >= TENACES.pro ? 1 : 0;
}

export function tenacePour(numero, objets, niveau = niveauDifficulte(numero), premiere = numero === TENACES.pro || numero === TENACES.expert) {
  if (!niveau || numero < GUIDEES.length) return null;
  const rand = hasard(numero * 541 + 77);
  const tirage = rand();
  let palier = 0;
  if (premiere) palier = niveau;
  else if (tirage < TENACES.chance) palier = niveau >= 2 && rand() < .5 ? 2 : 1;
  if (!palier) return null;
  const index = Math.floor(rand() * objets.length);
  return { outil: TENACES.outil, palier, objet: objets[index], index };
}

// options (0.7.0) : { boutique, tenace } — niveau de boutique au moment de la commande (valeur, taille) et crasse
// incrustée DÉCIDÉE à la création de la commande (partie.js, enregistrée dans la sauvegarde).
// 0.13.0 : options.evenement — objets d'événement DÉCIDÉS à la création de la commande (evenements.js, enregistrés).
export function commande(numero, collection = null, options = {}) {
  const boutique = options.boutique ?? 1;
  let c = avecRare(avecObjets(avecEvenement(commandeSansRare(numero, collection, boutique, options.exclus), options.evenement), options.objets));
  const valeur = infosNiveau(boutique).valeur;
  if (!c.guidee && valeur !== 1) c = { ...c, prix: Math.round(c.prix * valeur), boutique };
  const t = options.tenace;
  if (!c.guidee && t && t.numero === numero && c.objets[t.index] === t.objet) c = { ...c, tenace: t };
  return c;
}

// 0.19.0 : une commande reportée revient avec SES objets, même si la collection du joueur a changé entre-temps.
function avecObjets(c, objets) {
  if (c.guidee || !Array.isArray(objets) || !objets.length || !objets.every(id => OBJETS[id]) || objets.join() === c.objets.join()) return c;
  return { ...c, objets: [...objets], prix: prixDe(objets, c.numero) };
}

// Remplace les objets désignés par la décision d'événement ({ id, numero, objets: [[index, idObjet], …] }).
function avecEvenement(c, e) {
  if (c.guidee || !e || e.numero !== c.numero || !Array.isArray(e.objets)) return c;
  const objets = [...c.objets];
  for (const [index, id] of e.objets) if (index < objets.length && OBJETS[id] && !objets.includes(id)) objets[index] = id;
  if (objets.join() === c.objets.join()) return c;
  return { ...c, objets, prix: prixDe(objets, c.numero), evenement: e.id };
}

// 0.26.0 (Jack : « un objet nettoyé ne peut plus réapparaître ») : on ne propose que les objets les MOINS restaurés.
// Tant qu'il reste un objet jamais nettoyé, aucun ancien ne revient ; si l'atelier du joueur n'en a plus, les objets des
// ateliers suivants arrivent en avance. Catalogue entièrement restauré : un nouveau tour commence, chacun une fois.
// exclus : objets d'une commande reportée (ils reviendront avec elle).
export const exclusDe = etat => (etat.reports ?? []).flatMap(r => r.objets ?? []);
function objetsNeufs(numero, collection, boutique, taille, rand, exclus) {
  const fois = id => (Object.hasOwn(collection, id) ? collection[id].restaurations ?? 1 : 0);
  const atelier = id => OBJETS[id].atelierMin ?? 1;
  const parArrivee = (a, b) => OBJETS[a].debloque - OBJETS[b].debloque;
  const tous = Object.keys(OBJETS).filter(id => !OBJETS[id].evenement);
  const libres = tous.filter(id => !exclus.includes(id));
  const catalogue = libres.length ? libres : tous;
  const tour = Math.min(...catalogue.map(fois));
  const neufs = catalogue.filter(id => fois(id) === tour);
  const ouverts = new Set(disponibles(numero, boutique));
  const ici = neufs.filter(id => ouverts.has(id)).sort(parArrivee);
  const avance = neufs.filter(id => !ouverts.has(id)).sort((a, b) => atelier(a) - atelier(b) || parArrivee(a, b));
  const objets = [];
  // après une amélioration, une nouveauté de CET atelier ouvre chaque commande tant qu'il en reste
  const vedette = boutique > 1 ? ici.findIndex(id => atelier(id) === boutique) : -1;
  if (vedette >= 0) objets.push(ici.splice(vedette, 1)[0]);
  while (objets.length < taille && ici.length) objets.push(ici.splice(Math.floor(rand() * Math.min(ici.length, 5)), 1)[0]);
  while (objets.length < taille && avance.length) objets.push(avance.shift());
  return objets;
}

function commandeSansRare(numero, collection, boutique = 1, exclus = []) {
  if (numero < GUIDEES.length) return { numero, guidee: true, ...GUIDEES[numero] };
  const c = commandeDeBase(numero, boutique);
  if (!collection) return c;
  const objets = objetsNeufs(numero, collection, boutique, c.objets.length, hasard(numero * 607 + 43), exclus);
  return { ...c, objets, prix: prixDe(objets, numero) };
}

export const prixDe = (objets, numero) => objets.reduce((s, id) => s + OBJETS[id].valeur, 0) + Math.floor(numero / 10) * 2;

function commandeDeBase(numero, boutique = 1) {
  const rand = hasard(numero * 607 + 41);
  const candidats = disponibles(numero, boutique);
  const taille = Math.min(candidats.length, tailleCommande(numero, rand) + (infosNiveau(boutique).objetsEnPlus ?? 0));
  const objets = [];
  // Un objet tout juste débloqué est la vedette de sa première commande.
  for (const id of nouveautes(numero, boutique)) if (objets.length < taille) objets.push(id);
  const reste = candidats.filter(id => !objets.includes(id));
  while (objets.length < taille) objets.push(reste.splice(Math.floor(rand() * reste.length), 1)[0]);

  return { numero, guidee: false, client: CLIENTS[numero % CLIENTS.length], objets, prix: prixDe(objets, numero) };
}

// Graine des salissures (formule du prototype de Jack).
export const graineObjet = (numero, index) => 197 + numero * 331 + index * 149;
