// État d'une partie et règles de progression : commandes, livraison, pièces, magasin, collection.
import { OUTILS, MATERIEL, article } from "./outils.js";
import { commande, graineObjet, prixDe } from "./commandes.js";
import { creerSurface, mesurer, rendreTenace } from "./surface.js";
import { OBJETS } from "./objets.js";
import { amelioration, bonusAtelier } from "./atelier.js";

export const REGLAGES_DEFAUT = { son: true, volume: .8, vibration: true, qualite: "auto" };

export function creerObjets(numero, collection = null) {
  const c = commande(numero, collection);
  return c.objets.map((id, index) => {
    const s = creerSurface(id, graineObjet(numero, index), !c.guidee);
    s.rare = c.rare === id;
    if (c.tenace && c.tenace.index === index) rendreTenace(s, c.tenace.palier);
    return s;
  });
}

export function nouvellePartie() {
  return {
    numero: 0, solde: 0, actif: 0, livree: false,
    possedes: Object.fromEntries(OUTILS.map(o => [o, [0]])),
    equipes: Object.fromEntries(OUTILS.map(o => [o, 0])),
    objets: creerObjets(0),
    collection: {},
    atelier: [],
    tutoriel: { fini: false },
    reglages: { ...REGLAGES_DEFAUT },
    stats: { livrees: 0, acceptees: 0, pieces: 0, reportees: 0 },
    bilan: null
  };
}

// Commande en cours, alignée sur les objets RÉELLEMENT sur l'établi (0.3.0) : une sauvegarde d'une version
// précédente peut avoir gardé ses objets d'origine alors que la règle de découverte en proposerait d'autres.
export function commandeEnCours(etat) {
  const c = commande(etat.numero, etat.collection);
  const ids = etat.objets.map(s => s.id);
  const rare = etat.objets.find(s => s.rare)?.id;
  if (ids.join() === c.objets.join() && rare === c.rare) return c;
  const prix = (c.guidee && ids.join() === c.objets.join() ? c.prix : prixDe(ids, etat.numero)) + (rare ? OBJETS[rare].valeur : 0);
  return {
    ...c, objets: ids, prix,
    decouverte: ids.includes(c.decouverte) ? c.decouverte : undefined,
    rare
  };
}
export const objetActif = etat => etat.objets[etat.actif];
export const articleEquipe = (etat, outil) => article(outil, etat.equipes[outil]);

export function etoilesPour(satisfaction, accepte) {
  if (!accepte) return 0;
  return satisfaction >= 98 ? 3 : satisfaction >= 94 ? 2 : 1;
}

export function evaluerCommande(etat) {
  const c = commandeEnCours(etat);
  const objets = etat.objets.map(mesurer);
  const satisfaction = Math.round(objets.reduce((t, o) => t + o.note, 0) / objets.length);
  const accepte = satisfaction >= 88 && objets.every(o => o.admissible);
  // Prime du prototype : 4 pièces si tout est fini dans l'ordre conseillé.
  const prime = accepte && objets.every((o, i) => o.fini && etat.objets[i].ordre) ? 4 : 0;
  const etoiles = etoilesPour(satisfaction, accepte);
  const pourboire = etoiles === 3 ? Math.max(2, Math.round(c.prix * .15)) : 0;
  const base = c.prix + prime + pourboire;
  // Améliorations d'atelier : +4 % chacune sur les pièces d'une commande acceptée.
  const bonusPieces = accepte ? Math.round(base * bonusAtelier(etat.atelier)) : 0;
  const pieces = accepte ? base + bonusPieces : 0;
  return { objets, satisfaction, accepte, prime, pourboire, bonusPieces, etoiles, pieces, prix: c.prix, client: c.client };
}

export function livrer(etat) {
  if (etat.livree) return null;
  const evaluation = evaluerCommande(etat);
  etat.livree = true;
  etat.solde += evaluation.pieces;
  etat.stats.livrees++;
  etat.stats.pieces += evaluation.pieces;
  if (evaluation.accepte) {
    etat.stats.acceptees++;
    etat.objets.forEach((s, i) => {
      const fiche = etat.collection[s.id] ?? { restaurations: 0, meilleure: 0 };
      fiche.restaurations++;
      fiche.meilleure = Math.max(fiche.meilleure, evaluation.objets[i].note);
      if (s.rare) fiche.rare = true; // trophée « édition dorée » dans la collection
      etat.collection[s.id] = fiche;
    });
  }
  etat.bilan = {
    numero: etat.numero, client: evaluation.client, satisfaction: evaluation.satisfaction,
    accepte: evaluation.accepte, etoiles: evaluation.etoiles, pieces: evaluation.pieces,
    prime: evaluation.prime, pourboire: evaluation.pourboire, bonusPieces: evaluation.bonusPieces,
    objets: evaluation.objets.map((m, i) => ({ id: etat.objets[i].id, note: m.note, problemes: m.problemes, admissible: m.admissible, rare: Boolean(etat.objets[i].rare) }))
  };
  return evaluation;
}

export function commandeSuivante(etat) {
  if (!etat.livree) return false;
  etat.numero++;
  etat.objets = creerObjets(etat.numero, etat.collection);
  etat.actif = 0;
  etat.livree = false;
  return true;
}

// Reporter une commande à crasse incrustée (0.6.0) : sans pénalité, on passe à la suivante. Jamais de blocage sans issue.
export function peutReporter(etat) {
  return !etat.livree && Boolean(commandeEnCours(etat).tenace);
}
export function reporterCommande(etat) {
  if (!peutReporter(etat)) return false;
  etat.numero++;
  etat.objets = creerObjets(etat.numero, etat.collection);
  etat.actif = 0;
  etat.stats.reportees = (etat.stats.reportees ?? 0) + 1;
  return true;
}

// Matériel requis par la commande en cours et absent de l'équipement possédé (null si rien ne manque).
export function materielManquant(etat) {
  const t = commandeEnCours(etat).tenace;
  if (!t) return null;
  const meilleur = Math.max(...etat.possedes[t.outil]);
  if (meilleur >= t.palier) return null;
  return { outil: t.outil, palier: t.palier, article: MATERIEL[t.outil][t.palier] };
}

// Magasin : pas de double achat, rééquipement libre du matériel possédé.
export function etatArticle(etat, outil, index) {
  const a = MATERIEL[outil][index];
  const possede = etat.possedes[outil].includes(index);
  const equipe = etat.equipes[outil] === index;
  return { article: a, possede, equipe, abordable: possede || etat.solde >= a.prix };
}

export function acheterOuEquiper(etat, outil, index) {
  const a = MATERIEL[outil]?.[index];
  if (!a) return { ok: false, raison: "inconnu" };
  if (etat.equipes[outil] === index) return { ok: false, raison: "deja-equipe" };
  const possede = etat.possedes[outil].includes(index);
  if (!possede) {
    if (etat.solde < a.prix) return { ok: false, raison: "solde" };
    etat.solde -= a.prix;
    etat.possedes[outil].push(index);
    etat.possedes[outil].sort((x, y) => x - y);
  }
  etat.equipes[outil] = index;
  return { ok: true, achat: !possede, article: a };
}

export const objetsCollection = () => Object.keys(OBJETS);

// Améliorations d'atelier : achat unique, pas de double achat.
export function acheterAmelioration(etat, id) {
  const a = amelioration(id);
  if (!a) return { ok: false, raison: "inconnu" };
  if (etat.atelier.includes(id)) return { ok: false, raison: "deja" };
  if (etat.solde < a.prix) return { ok: false, raison: "solde" };
  etat.solde -= a.prix;
  etat.atelier.push(id);
  return { ok: true, amelioration: a };
}
