// Commandes : d'abord guidées et courtes (un objet, puis deux), puis générées par graine.
// Une même commande (même numéro) donne toujours les mêmes objets et les mêmes salissures.
import { hasard } from "./util.js";
import { OBJETS } from "./objets.js";
import { infosNiveau } from "./boutique.js";
import { estCommandePrestige, objetsPrestige, clientPrestige } from "./prestige.js";
import { ORDRE, COMMANDES_GUIDEES, NB_COMMANDES, objetsProgramme, tailleCommande } from "./programme.js";

// 0.27.0 : pièces par point de `valeur` d'un objet (réglé avec tests/economie.test.js : tout se paie avant la fin du jeu).
export const GAIN = 4;
export const prixDe = (objets, numero) => GAIN * (objets.reduce((s, id) => s + OBJETS[id].valeur, 0) + Math.floor(numero / 10) * 2);

export const GUIDEES = ["Mila", "Noé", "Inès", "Jules", "Aya", "Lina", "Hugo", "Rose"].map((client, n) => ({
  client, objets: COMMANDES_GUIDEES[n], prix: prixDe(COMMANDES_GUIDEES[n], 0), ...(n ? {} : { tutoriel: true })
}));

const CLIENTS = ["Sam", "Nina", "Robin", "Léa", "Amir", "Zoé", "Lou", "Sacha", "Nora", "Yanis",
  "Romane", "Éli", "Maël", "Iris", "Jade", "Hugo", "Camille", "Tom", "Anaïs", "Malo"];

// collection (facultative) : objets déjà restaurés par le joueur ({ id: {...} }), voir objetsSuivants().
// Objets rares (0.3.0) : à partir de la commande RARES.depuis, environ 1 commande générée sur 5 (0.27.0 : 36 commandes en tout) contient
// UNE « édition dorée » d'un de ses objets (même nettoyage, prime ×2 sur cet objet, trophée dans la collection).
export const RARES = { depuis: 12, chance: .2 };

function avecRare(c) {
  if (c.guidee || c.numero < RARES.depuis) return c;
  const rand = hasard(c.numero * 977 + 5);
  if (rand() >= RARES.chance) return c;
  const rare = c.objets[Math.floor(rand() * c.objets.length)];
  return { ...c, rare, prix: c.prix + GAIN * OBJETS[rare].valeur };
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

// 0.29.0 (relecture) : une commande Prestige paie comme une commande normale de 2 objets du même moment du jeu, + 25 %.
// Payée à la valeur de ses objets, une seule suffisait pour l'atelier 2 dès la 1re commande : le début du jeu était sauté.
export const BONUS_PRESTIGE = 1.25;
function prixPrestige(numero) {
  const p = objetsProgramme(Math.min(numero, NB_COMMANDES - 1)), n = Math.min(numero, NB_COMMANDES - 1);
  return prixDe(p, n) / p.length * 2 * BONUS_PRESTIGE;
}

// options (0.7.0) : { boutique, tenace } — niveau de boutique au moment de la commande (valeur, taille) et crasse
// incrustée DÉCIDÉE à la création de la commande (partie.js, enregistrée dans la sauvegarde).
// 0.13.0 : options.evenement — objets d'événement DÉCIDÉS à la création de la commande (evenements.js, enregistrés).
export function commande(numero, collection = null, options = {}) {
  const boutique = options.boutique ?? 1;
  // 0.29.0 : commande Prestige (pack), hors programme : ses 2 objets, sans crasse incrustée ni édition dorée
  if (estCommandePrestige(options.prestige)) {
    const objets = objetsPrestige(options.prestige);
    return { numero, guidee: false, prestige: options.prestige, client: clientPrestige(options.prestige), objets, boutique,
      prix: Math.round(prixPrestige(numero) * infosNiveau(boutique).valeur) };
  }
  let c = avecRare(avecObjets(avecEvenement(commandeSansRare(numero, collection, options.exclus), options.evenement), options.objets));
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
  const seuls = e.objets.map(([, id]) => id).filter(id => OBJETS[id]);
  if (e.seul && seuls.length) return { ...c, objets: seuls, prix: prixDe(seuls, c.numero), evenement: e.id }; // 0.29.1 : jeu fini
  const objets = [...c.objets];
  for (const [index, id] of e.objets) if (index < objets.length && OBJETS[id] && !objets.includes(id)) objets[index] = id;
  if (objets.join() === c.objets.join()) return c;
  return { ...c, objets, prix: prixDe(objets, c.numero), evenement: e.id };
}

// 0.27.0 : la prochaine commande sert les premiers objets du programme pas encore nettoyés (programme.js) ; le niveau
// d'atelier n'y change rien. Un objet nettoyé ne revient jamais. Quand tout est restauré, le jeu est fini ; si le joueur
// demande un nouveau tour depuis l'écran de fin, les moins restaurés reviennent, dans l'ordre.
// exclus : objets d'une commande reportée (ils reviendront avec elle). Sans collection : le programme tel quel.
export const exclusDe = etat => (etat.reports ?? []).flatMap(r => r.objets ?? []);
function objetsSuivants(numero, collection, exclus) {
  const taille = tailleCommande(numero);
  const fois = id => (Object.hasOwn(collection ?? {}, id) ? collection[id].restaurations ?? 1 : 0);
  if (!collection || !Object.keys(collection).length) {
    const prevus = objetsProgramme(numero);
    return prevus.length ? prevus : Array.from({ length: taille }, (_, k) => ORDRE[(numero * 3 + k) % ORDRE.length]);
  }
  const libres = ORDRE.filter(id => OBJETS[id] && !exclus.includes(id));
  const catalogue = libres.length ? libres : ORDRE;
  const tour = Math.min(...catalogue.map(fois));
  return catalogue.filter(id => fois(id) === tour).slice(0, taille);
}

function commandeSansRare(numero, collection, exclus = []) {
  if (numero < GUIDEES.length) return { numero, guidee: true, ...GUIDEES[numero] };
  const objets = objetsSuivants(numero, collection, exclus);
  return { numero, guidee: false, client: CLIENTS[numero % CLIENTS.length], objets, prix: prixDe(objets, numero) };
}

// Graine des salissures (formule du prototype de Jack).
export const graineObjet = (numero, index) => 197 + numero * 331 + index * 149;
