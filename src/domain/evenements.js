// Événements à thème (0.13.0) : système GÉNÉRIQUE et réutilisable (Saint-Valentin d'abord ; Pâques, Halloween,
// Noël plus tard = une fiche de plus dans EVENEMENTS + ses objets). Module pur, sans DOM, testable sous Node.
//  - Période en DATES LOCALES du téléphone (mois/jour inclus), répétée chaque année.
//  - Forçage (bêta seulement) : réglage caché ou mode tournage `?tournage=1&evenement=saint-valentin` ; c'est la couche
//    d'écran qui appelle forcerEvenement() (jamais dans le build Google Play).
//  - Pendant l'événement, environ 1 objet sur 3 des commandes générées est un objet de l'événement. La décision est
//    prise à la création de la commande et ENREGISTRÉE (comme la crasse incrustée) : la commande se reconstruit
//    à l'identique au rechargement, même après la fin de l'événement.
//  - Récompense de collection : restaurer TOUS les objets de l'événement pendant une même édition (année) débloque une
//    décoration exclusive de la rue, gardée pour toujours.
// Rien n'est payant.
import { hasard } from "./util.js";
import { OBJETS } from "./objets.js";
import { commande, GUIDEES } from "./commandes.js";
import { EVENEMENT_VALENTIN, IDS_VALENTIN } from "./objets-valentin.js";

// debut / fin : [mois (1-12), jour], bornes incluses. recompense : identifiant de la décoration exclusive (sauvegarde).
export const EVENEMENTS = {
  [EVENEMENT_VALENTIN]: {
    id: EVENEMENT_VALENTIN, nom: "Saint-Valentin", debut: [2, 1], fin: [2, 16], proportion: 1 / 3,
    objets: IDS_VALENTIN, recompense: "arche-roses"
  }
};

export const evenement = id => (Object.hasOwn(EVENEMENTS, id) ? EVENEMENTS[id] : null);

// Identifiants JAMAIS à renommer : ils sont enregistrés (etat.evenement, etat.evenements, etat.recompensesEvenement).
export const estObjetEvenement = id => Boolean(OBJETS[id]?.evenement);

const cleJour = (mois, jour) => mois * 100 + jour;

export function enPeriode(ev, date = new Date()) {
  const j = cleJour(date.getMonth() + 1, date.getDate());
  const a = cleJour(...ev.debut), b = cleJour(...ev.fin);
  return a <= b ? j >= a && j <= b : j >= a || j <= b; // une période peut enjamber le 1er janvier (Noël)
}

let force = null;
// Bêta / tournage : force un événement (id) ou rend la main au calendrier (null). Identifiant inconnu = ignoré.
export function forcerEvenement(id) {
  force = evenement(id) ? id : null;
  return force;
}
export const evenementForce = () => force;

// Événement en cours (fiche) ou null.
export function evenementActif(date = new Date()) {
  if (force) return EVENEMENTS[force];
  return Object.values(EVENEMENTS).find(ev => enPeriode(ev, date)) ?? null;
}

// Édition = événement + année (la Saint-Valentin 2027, 2028…) : la récompense se joue sur une même édition.
export const editionDe = (ev, date = new Date()) => `${ev.id}-${date.getFullYear()}`;

// Nombre de jours restants (jour en cours compris) ; null hors période ou si l'événement est forcé hors période.
export function joursRestants(ev, date = new Date()) {
  if (!enPeriode(ev, date)) return null;
  const fin = new Date(date.getFullYear() + (date.getMonth() + 1 > ev.fin[0] ? 1 : 0), ev.fin[0] - 1, ev.fin[1]);
  const debut = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((fin - debut) / 86400000) + 1;
}

// Objets de l'événement déjà restaurés pendant cette édition.
export const restauresEdition = (etat, edition) => etat.evenements?.[edition] ?? [];

// Décision pour la commande `numero` (appelée à sa création) : { id, edition, numero, objets: [[index, idObjet], …] }
// ou null. Jamais pendant les commandes guidées (tutoriel). L'objet « découverte » (jamais restauré) n'est jamais
// remplacé. La toute première commande d'une édition contient toujours un objet de l'événement (le joueur le découvre).
// On propose d'abord les objets pas encore restaurés pendant cette édition, pour que la récompense soit atteignable.
export function deciderEvenement(etat, numero, date = new Date()) {
  const ev = evenementActif(date);
  if (!ev || numero < GUIDEES.length) return null;
  const edition = editionDe(ev, date);
  const base = commande(numero, etat.collection, { boutique: etat.boutique ?? 1 });
  const rand = hasard(numero * 389 + 11 + date.getFullYear() * 7);
  const premiere = !Object.hasOwn(etat.evenements ?? {}, edition);
  const deja = restauresEdition(etat, edition);
  const candidats = ev.objets.filter(id => (OBJETS[id].atelierMin ?? 1) <= (etat.boutique ?? 1));
  const choisis = [];
  base.objets.forEach((id, index) => {
    const tirage = rand();
    if (id === base.decouverte) return;
    if (!(tirage < ev.proportion || (premiere && !choisis.length && index === base.objets.length - 1))) return;
    const libres = candidats.filter(c => !choisis.some(([, o]) => o === c));
    const neufs = libres.filter(c => !deja.includes(c));
    const liste = neufs.length ? neufs : libres;
    if (!liste.length) return;
    choisis.push([index, liste[Math.floor(rand() * liste.length)]]);
  });
  if (!choisis.length) return null;
  if (premiere) etat.evenements = { ...(etat.evenements ?? {}), [edition]: [] };
  return { id: ev.id, edition, numero, objets: choisis };
}

// À la livraison ACCEPTÉE : note les objets de l'événement restaurés pour l'édition de la commande.
// Renvoie { id, edition, nouveaux, restaures, total, recompense } (recompense : identifiant débloqué à l'instant).
export function noterRestaurations(etat, ids) {
  const decision = etat.evenement;
  if (!decision || decision.numero !== etat.numero) return null;
  const ev = evenement(decision.id);
  if (!ev) return null;
  const avant = restauresEdition(etat, decision.edition);
  const nouveaux = [...new Set(ids.filter(id => ev.objets.includes(id) && !avant.includes(id)))];
  const restaures = [...avant, ...nouveaux];
  etat.evenements = { ...(etat.evenements ?? {}), [decision.edition]: restaures };
  let recompense = null;
  const gagnees = etat.recompensesEvenement ?? [];
  if (ev.objets.every(id => restaures.includes(id)) && !gagnees.includes(ev.recompense)) {
    etat.recompensesEvenement = [...gagnees, ev.recompense];
    recompense = ev.recompense;
  }
  return { id: ev.id, edition: decision.edition, nouveaux, restaures: restaures.length, total: ev.objets.length, recompense };
}

// ---------- Partie de test (0.14.1) ----------
// Quand un événement est FORCÉ en bêta, le jeu enregistre dans des clés séparées (préfixe) : la vraie partie du joueur
// n'est ni lue ni écrite (pas d'arche ni d'édition gagnées « pour de faux »). Les réglages d'outils (fps, forçage) restent
// dans le stockage normal.
export const PREFIXE_TEST = "a-neuf-test-evenement:";
export function stockageDeTest(stockage) {
  return { lire: cle => stockage.lire(PREFIXE_TEST + cle), ecrire: (cle, v) => stockage.ecrire(PREFIXE_TEST + cle, v) };
}

// ---------- Validation à la lecture d'une sauvegarde (sauvegarde.js) ----------
const RECOMPENSES = new Set(Object.values(EVENEMENTS).map(ev => ev.recompense));

export function decisionValide(d, numero) {
  const ev = d && typeof d === "object" ? evenement(d.id) : null;
  if (!ev || d.numero !== numero || typeof d.edition !== "string" || !d.edition.startsWith(`${ev.id}-`) || !Array.isArray(d.objets)) return null;
  const objets = d.objets.filter(p => Array.isArray(p) && Number.isInteger(p[0]) && p[0] >= 0 && ev.objets.includes(p[1]))
    .map(([i, id]) => [i, id]);
  return objets.length ? { id: ev.id, edition: d.edition, numero, objets } : null;
}

export function progressionValide(p) {
  const r = {};
  if (!p || typeof p !== "object") return r;
  for (const [edition, liste] of Object.entries(p)) {
    const ev = evenement(edition.replace(/-\d{4}$/, ""));
    if (ev && /-\d{4}$/.test(edition) && Array.isArray(liste)) r[edition] = [...new Set(liste.filter(id => ev.objets.includes(id)))];
  }
  return r;
}

export const recompensesValides = l => (Array.isArray(l) ? [...new Set(l.filter(id => RECOMPENSES.has(id)))] : []);
