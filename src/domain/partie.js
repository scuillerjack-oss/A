// État d'une partie et règles de progression : commandes, livraison, pièces, magasin, collection.
import { prochainePrestige } from "./prestige.js";
import { OUTILS, MATERIEL, article, niveauPalier } from "./outils.js";
import { commande, exclusDe, graineObjet, prixDe, GAIN, GUIDEES } from "./commandes.js";
import { defisOuverts, cleDefi, chanceTenace, infosNiveau } from "./boutique.js";
import { enregistrerLivraison, jourDe } from "./journalier.js";
import { pubsCoupDePouce, valeurCoupDePouce } from "./pub.js";
import { hasard } from "./util.js";
import { creerSurface, mesurer, rendreTenace } from "./surface.js";
import { OBJETS } from "./objets.js";
import { objetsRestants, catalogueRestaure } from "./programme.js";
import { amelioration, bonusAtelier } from "./atelier.js";
import { objetsEvenementRestants, deciderEvenement, noterRestaurations } from "./evenements.js";
import { kitDepart, choixDepart, instrument, debloque, articleEffectif, efficacite, meilleurInstrument, puissance, LOT_OUTILS } from "./instruments.js";

// 0.9.0 : langue ("auto" = celle du téléphone), musique d'ambiance séparée des bruitages (son/volume).
export const REGLAGES_DEFAUT = { son: true, volume: .8, vibration: true, qualite: "auto", langue: "auto", musique: true, volumeMusique: .5, ambiance: "classique" };

// options : { boutique, tenace } (voir optionsCommande)
export function creerObjets(numero, collection = null, options = {}) {
  const c = commande(numero, collection, options);
  return c.objets.map((id, index) => {
    const s = creerSurface(id, graineObjet(numero, index), !c.guidee, { niveau: c.guidee ? 1 : options.boutique ?? 1 });
    s.rare = c.rare === id;
    if (c.tenace && c.tenace.index === index) rendreTenace(s, c.tenace.palier, c.tenace.outil);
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
    tutoriel: { fini: false, astuces: [] }, // astuces : bulles des nouveautés déjà vues (0.9.0)
    reglages: { ...REGLAGES_DEFAUT },
    stats: { livrees: 0, acceptees: 0, pieces: 0, reportees: 0 },
    bilan: null,
    // 0.7.0
    boutique: 1,          // niveau du bâtiment (1 cabane … 5 grande enseigne)
    boutiqueCommande: 1,  // niveau au moment où la commande en cours a été créée (effet à la commande suivante)
    tenace: null,         // crasse incrustée décidée pour la commande en cours ({ numero, outil, palier, objet, index })
    // 0.19.0 : commandes reportées, qui reviennent vraiment ([{ numero, boutique, tenace, evenement, objets, dans }])
    reports: [],
    suite: null,          // pendant une commande revenue : numéro de la prochaine commande nouvelle
    objetsImposes: null,  // pendant une commande revenue : ses objets d'origine
    derniereTenace: null, // 0.18.0 : numéro de la dernière commande à crasse incrustée (espacement)
    defisVus: [],         // 0.20.0 : défis de matériel déjà rencontrés (["frotter-1", "aspirer-2", …])
    niveauTenaceVu: 0,    // plus haut palier de crasse incrustée déjà rencontré (pour la garantie « jamais bloqué »)
    journal: null,        // commande du jour et missions (journalier.js)
    pub: { derniereMs: 0, depuis: null }, // depuis : commandes livrées depuis la dernière pub imposée (null : aucune vue)
    sansPub: false,       // achat « Sans pub » (mode test en 0.7.0)
    prestige: null,       // 0.29.0 : numéro (0, 1, …) de la commande Prestige en cours, sinon null
    refusPub: false,      // consentement publicitaire refusé
    // 0.9.0
    consentementPub: null, // null = jamais demandé ; "accepte" ou "refuse" (écran de consentement, bêta)
    tourLibre: false,      // 0.27.0 : jeu fini, le joueur a demandé à renettoyer ses objets
    decorations: [],       // décorations de la rue achetées (decorations.js)
    // 0.13.0 : événements à thème (evenements.js)
    evenement: null,          // objets d'événement décidés pour la commande en cours ({ id, edition, numero, objets })
    evenements: {},           // objets d'événement restaurés par édition ({ "saint-valentin-2027": ["bouquet", …] })
    recompensesEvenement: [], // décorations exclusives gagnées (["arche-roses"])
    // 0.15.0 : outils par matière (instruments.js) : possédés par catégorie, et dernier outil choisi par catégorie
    instruments: kitDepart(),
    outilsChoisis: choixDepart(),
    choixManuels: {},         // 0.16.1 : catégories où le joueur a choisi lui-même son outil
    lotOutils: LOT_OUTILS,    // dernier lot d'outils ajoutés déjà annoncé (0.25.0)
    nouveauxOutilsVus: 1      // plus haut niveau d'atelier dont l'annonce « Nouveaux outils » a été vue
  };
}

export const optionsCommande = etat => ({ boutique: etat.boutiqueCommande ?? 1, tenace: etat.tenace ?? null, evenement: etat.evenement ?? null, objets: etat.objetsImposes ?? null, prestige: etat.prestige ?? null, exclus: exclusDe(etat) });

// Crasse incrustée de la prochaine commande, décidée à sa création (0.7.0) : la difficulté vient du niveau de
// boutique. GARANTIE : la première crasse d'un nouveau palier n'apparaît que si le joueur possède déjà l'outil requis
// ou a de quoi l'acheter ; les suivantes peuvent apparaître quand même (la commande se reporte alors sans pénalité).
// 0.18.0 (Jack : « 2 fois sur 3 ou 4 nettoyages, c'est beaucoup ») : sans l'outil requis, une crasse incrustée au plus
// toutes les ESPACEMENT_TENACE commandes, et la commande se finit quand même (payée selon le résultat).
export const ESPACEMENT_TENACE = 5;
// niveauTenaceVu : ancien compteur (≤ 0.19, brosserie seulement), toujours lu pour les parties en cours.
const defiVu = (etat, d) => (etat.defisVus ?? []).includes(cleDefi(d)) || (d.outil === "frotter" && (etat.niveauTenaceVu ?? 0) >= d.palier);
export function deciderTenace(etat, numero) {
  const defis = defisOuverts(etat.boutique ?? 1);
  if (!defis.length || numero < GUIDEES.length) return null;
  const objets = commande(numero, etat.collection, { boutique: etat.boutique, evenement: etat.evenement ?? null, exclus: exclusDe(etat) }).objets;
  const rand = hasard(numero * 541 + 77 + etat.boutique * 13);
  const possede = d => Math.max(...etat.possedes[d.outil]) >= d.palier;
  // 1) un défi jamais rencontré arrive dès qu'il est faisable (matériel possédé, ou de quoi l'acheter) ;
  // 2) sinon, tirage parmi les défis déjà connus, le plus récent sortant plus souvent.
  const aPortee = d => possede(d) || (etat.solde >= MATERIEL[d.outil][d.palier].prix && etat.boutique >= niveauPalier(d.outil, d.palier));
  let defi = defis.find(d => !defiVu(etat, d) && aPortee(d));
  if (!defi && rand() < chanceTenace(etat.boutique, numero)) {
    const connus = defis.filter(d => defiVu(etat, d));
    defi = rand() < .4 ? connus.at(-1) : connus[Math.floor(rand() * connus.length)];
  }
  if (!defi) return null;
  const ecart = numero - (etat.derniereTenace ?? -99);
  // 0.19.0 : ni tant qu'une commande reportée attend déjà un matériel manquant
  if (!possede(defi) && (etat.reports?.length || (ecart > 0 && ecart < ESPACEMENT_TENACE))) return null;
  etat.derniereTenace = numero;
  if (!defiVu(etat, defi)) etat.defisVus = [...(etat.defisVus ?? []), cleDefi(defi)];
  const index = Math.floor(rand() * objets.length);
  return { numero, outil: defi.outil, palier: defi.palier, objet: objets[index], index };
}

function preparerCommande(etat, date = new Date()) {
  etat.boutiqueCommande = etat.boutique ?? 1;
  etat.evenement = deciderEvenement(etat, etat.numero, date); // 0.13.0 : avant la crasse incrustée (mêmes objets)
  etat.tenace = etat.evenement?.seul ? null : deciderTenace(etat, etat.numero);
  etat.objets = creerObjets(etat.numero, etat.collection, optionsCommande(etat));
  etat.actif = 0;
}

// Commande en cours, alignée sur les objets RÉELLEMENT sur l'établi (0.3.0) : une sauvegarde d'une version
// précédente peut avoir gardé ses objets d'origine alors que la règle de découverte en proposerait d'autres.
export function commandeEnCours(etat) {
  const ids = etat.objets.map(s => s.id);
  let c = commande(etat.numero, etat.collection, optionsCommande(etat));
  // 0.22.0 : objets différents du tirage (catalogue agrandi par une mise à jour) → la commande est recalculée avec SES
  // objets : même prix (niveau d'atelier compris), même défi, même possibilité de report.
  if (ids.join() !== c.objets.join()) {
    c = commande(etat.numero, etat.collection, { ...optionsCommande(etat), objets: ids });
  }
  const rare = etat.objets.find(s => s.rare)?.id;
  if (ids.join() === c.objets.join() && rare === c.rare) return c;
  const valeur = c.guidee ? 1 : infosNiveau(etat.boutiqueCommande ?? 1).valeur;
  const base = c.guidee && ids.join() === c.objets.join() ? c.prix : prixDe(ids, etat.numero);
  return { ...c, objets: ids, prix: Math.round((base + (rare ? GAIN * OBJETS[rare].valeur : 0)) * valeur), rare };
}
export const objetActif = etat => etat.objets[etat.actif];
export const articleEquipe = (etat, outil) => article(outil, etat.equipes[outil]);

// ---------- Outils par matière (0.15.0) ----------
export const matiereActive = etat => objetActif(etat)?.definition?.matiere ?? null;
export const instrumentChoisi = (etat, categorie) => etat.outilsChoisis?.[categorie] ?? etat.instruments?.[categorie]?.[0] ?? null;
// Article réellement en main : gamme de la catégorie × outil choisi × efficacité sur la matière de l'objet actif.
export function articleEnMain(etat, categorie, surface = objetActif(etat)) {
  return articleEffectif(categorie, etat.equipes[categorie], instrumentChoisi(etat, categorie), surface?.definition?.matiere);
}
export function efficaciteEnMain(etat, categorie, surface = objetActif(etat)) {
  return efficacite(instrumentChoisi(etat, categorie), surface?.definition?.matiere);
}
// Meilleur outil possédé pour l'objet actif (conseil du message bienveillant).
export function outilConseille(etat, categorie, surface = objetActif(etat)) {
  return meilleurInstrument(etat.instruments[categorie], categorie, surface?.definition?.matiere);
}
// 0.15.1 / 0.16.0 / 0.16.1 (Jack : « le jeu te propose direct le bon outil ») : nouvel objet posé → dans chaque catégorie :
//  - tant que le joueur n'a PAS choisi lui-même (choix automatique), le jeu prend d'office le MEILLEUR outil possédé
//    pour la matière (idéal > correct > déconseillé) ;
//  - un choix MANUEL (tiroir, magasin, achat) est gardé s'il est correct ou idéal pour la nouvelle matière ; il n'est
//    remplacé (par le meilleur) que s'il est DÉCONSEILLÉ, et la catégorie repasse alors en choix automatique.
// Le joueur peut toujours rechanger dans le tiroir. Renvoie les outils changés.
const RANG_EFFICACITE = { excellent: 0, correct: 1, deconseille: 2 };
export function adapterOutils(etat, surface = objetActif(etat)) {
  const matiere = surface?.definition?.matiere;
  if (!matiere) return [];
  const changes = [];
  // toutes les catégories de l'objet, même celles où le joueur n'a encore rien choisi (outil par défaut du kit)
  etat.outilsChoisis = { ...choixDepart(), ...(etat.outilsChoisis ?? {}) };
  etat.instruments = etat.instruments ?? kitDepart();
  etat.choixManuels = etat.choixManuels ?? {};
  for (const categorie of surface.props?.etapes ?? OUTILS) {
    const actuel = instrumentChoisi(etat, categorie);
    const manuel = etat.choixManuels[categorie] === true;
    if (manuel && efficacite(actuel, matiere) !== "deconseille") continue;
    const meilleur = meilleurInstrument(etat.instruments[categorie], categorie, matiere);
    const gain = RANG_EFFICACITE[efficacite(actuel, matiere)] - RANG_EFFICACITE[efficacite(meilleur, matiere)];
    if (meilleur && meilleur !== actuel && (gain > 0 || (gain === 0 && puissance(meilleur) > puissance(actuel)))) {
      etat.outilsChoisis[categorie] = meilleur;
      delete etat.choixManuels[categorie];
      changes.push({ categorie, avant: actuel, apres: meilleur });
    }
  }
  return changes;
}

// manuel (0.16.1) : vrai quand c'est le joueur qui choisit (tiroir, magasin) ; voir adapterOutils.
export function choisirInstrument(etat, id, { manuel = true } = {}) {
  const i = instrument(id);
  if (!i || !etat.instruments[i.categorie]?.includes(id)) return { ok: false, raison: "non-possede" };
  etat.outilsChoisis[i.categorie] = id;
  etat.choixManuels = { ...(etat.choixManuels ?? {}) };
  if (manuel) etat.choixManuels[i.categorie] = true; else delete etat.choixManuels[i.categorie];
  return { ok: true, instrument: i };
}
export function etatInstrument(etat, id) {
  const i = instrument(id);
  const possede = Boolean(i && etat.instruments[i.categorie]?.includes(id));
  const ouvert = Boolean(i && debloque(id, etat.boutique));
  return { instrument: i, possede, debloque: ouvert, choisi: possede && instrumentChoisi(etat, i.categorie) === id,
    abordable: possede || (ouvert && etat.solde >= i.prix), manque: i ? Math.max(0, i.prix - etat.solde) : 0 };
}
// Achat d'un outil débloqué par le niveau d'atelier ; il est pris en main, sauf si l'outil actuel convient mieux à l'objet
// posé (0.24.0 : acheter le chiffon humide ne remplace plus la haute pression, idéale sur le métal).
export function acheterInstrument(etat, id) {
  const e = etatInstrument(etat, id);
  if (!e.instrument) return { ok: false, raison: "inconnu" };
  if (e.possede) return { ok: false, raison: "deja" };
  if (!e.debloque) return { ok: false, raison: "verrou" };
  if (etat.solde < e.instrument.prix) return { ok: false, raison: "solde" };
  etat.solde -= e.instrument.prix;
  const cat = e.instrument.categorie;
  etat.instruments[cat] = [...etat.instruments[cat], id];
  const matiere = matiereActive(etat);
  const rang = i => (matiere ? RANG_EFFICACITE[efficacite(i, matiere)] : 0);
  // depuis le bilan, l'objet comparé est déjà livré : l'achat est pris en main (adapterOutils ajuste ensuite)
  const enMain = etat.livree || rang(id) <= rang(instrumentChoisi(etat, cat));
  if (enMain) {
    etat.outilsChoisis[cat] = id;
    etat.choixManuels = { ...(etat.choixManuels ?? {}), [cat]: true }; // acheté puis pris en main : choix du joueur
  }
  return { ok: true, instrument: e.instrument, enMain };
}

export function etoilesPour(satisfaction, accepte) {
  if (!accepte) return 0;
  return satisfaction >= 98 ? 3 : satisfaction >= 94 ? 2 : 1;
}

export const PAIEMENT_INCOMPLET = .9; // 0.24.0
export const PAIEMENT_MINIMUM = .3; // 0.21.0 : une commande acceptée rapporte toujours au moins 30 % de son prix
export function evaluerCommande(etat) {
  const c = commandeEnCours(etat);
  const objets = etat.objets.map(mesurer);
  const satisfaction = Math.round(objets.reduce((t, o) => t + o.note, 0) / objets.length);
  // 0.18.0 : la crasse incrustée qu'une brosse trop faible ne peut pas retirer ne fait plus refuser la commande ; elle
  // est payée à hauteur du résultat (satisfaction de 70 % → 70 % du prix, sans prime ni pourboire).
  const limitee = objets.some(o => o.limitee);
  const effort = Math.round(objets.reduce((t, o) => t + o.effort, 0) / objets.length);
  const accepte = effort >= 88 && objets.every(o => o.admissible);
  // Prime du prototype : 4 pièces si tout est fini dans l'ordre conseillé.
  const prime = accepte && !limitee && objets.every((o, i) => o.fini && etat.objets[i].ordre) ? 4 : 0;
  // 0.21.0 : étape sautée → même règle, payée à hauteur du résultat
  const incomplete = accepte && (limitee || objets.some(o => !o.fini));
  // 0.24.0 : une étape pas terminée est toujours payée un peu moins (le jeu l'annonce) et jamais « Travail d'orfèvre »
  const plafond = objets.some(o => !o.fini) ? PAIEMENT_INCOMPLET : 1;
  const prixPaye = incomplete ? Math.round(c.prix * Math.max(PAIEMENT_MINIMUM, Math.min(plafond, satisfaction / 100))) : c.prix;
  const reduite = prixPaye < c.prix;
  // un paiement réduit ne va jamais avec 3 étoiles
  const etoiles = Math.min(reduite ? 2 : 3, etoilesPour(satisfaction, accepte));
  const pourboire = etoiles === 3 ? Math.max(2, Math.round(c.prix * .15)) : 0;
  const base = prixPaye + prime + pourboire;
  // Améliorations d'atelier : +4 % chacune sur les pièces d'une commande acceptée.
  const bonusPieces = accepte ? Math.round(base * bonusAtelier(etat.atelier)) : 0;
  const pieces = accepte ? base + bonusPieces : 0;
  return { objets, satisfaction, accepte, prime, pourboire, bonusPieces, etoiles, pieces, limitee: accepte && limitee, reduite, prix: c.prix, client: c.client };
}

export function livrer(etat, jour = jourDe()) {
  if (etat.livree) return null;
  const evaluation = evaluerCommande(etat);
  // commande du jour (+50 % sur la 1re commande acceptée du jour) et progression des missions (0.7.0)
  const bonusJour = enregistrerLivraison(etat, evaluation, etat.objets, jour);
  evaluation.bonusJour = bonusJour;
  evaluation.pieces += bonusJour;
  etat.livree = true;
  etat.solde += evaluation.pieces;
  etat.stats.livrees++;
  if (etat.pub.depuis !== null) etat.pub.depuis++;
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
    evaluation.evenement = noterRestaurations(etat, etat.objets.map(s => s.id)); // 0.13.0
  }
  etat.bilan = {
    numero: etat.numero, client: evaluation.client, satisfaction: evaluation.satisfaction,
    accepte: evaluation.accepte, etoiles: evaluation.etoiles, pieces: evaluation.pieces,
    prime: evaluation.prime, pourboire: evaluation.pourboire, bonusPieces: evaluation.bonusPieces, bonusJour,
    limitee: evaluation.reduite, // payée selon le résultat (saleté tenace, 0.18.0 ; étape sautée, 0.21.0)
    double: false,
    evenement: evaluation.evenement ?? null, // 0.13.0 : progression de la collection d'événement (non enregistrée)
    objets: evaluation.objets.map((m, i) => ({ id: etat.objets[i].id, note: m.note, problemes: m.problemes, admissible: m.admissible, rare: Boolean(etat.objets[i].rare) }))
  };
  return evaluation;
}

export function commandeSuivante(etat, date = new Date()) {
  if (!etat.livree) return false;
  etat.livree = false;
  avancer(etat, date);
  return true;
}

// 0.19.0 : commande suivante = une commande reportée arrivée à échéance, sinon la prochaine nouvelle.
const numeroNouveau = etat => etat.suite ?? etat.numero + 1;
// 0.27.0 (relecture) : commande reportée à servir maintenant : échue, ou la plus proche s'il ne reste rien de neuf ailleurs
// (sinon des objets déjà nettoyés reviendraient en attendant). ecoule : 1 si les compteurs n'ont pas encore avancé.
// 0.29.1 (relecture) : tout le programme restauré, il ne reste qu'une commande reportée (objets d'un événement) : elle revient tout de suite.
function reportAServir(etat, ecoule = 0, date = new Date()) {
  const reports = etat.reports ?? [];
  const i = reports.findIndex(x => x.dans <= ecoule);
  if (i >= 0 || !reports.length || (catalogueRestaure(etat) ? etat.tourLibre || objetsEvenementRestants(etat, date).length : objetsRestants(etat).length)) return i;
  return reports.indexOf(reports.reduce((a, b) => (b.dans < a.dans ? b : a)));
}
function avancer(etat, date) {
  if (etat.tourLibre && !catalogueRestaure(etat)) etat.tourLibre = false; // une mise à jour a ajouté des objets
  const nouveau = numeroNouveau(etat);
  etat.prestige = null;
  etat.reports = (etat.reports ?? []).map(r => ({ ...r, dans: r.dans - 1 }));
  const i = reportAServir(etat, 0, date);
  if (i < 0) {
    etat.numero = nouveau; etat.suite = null; etat.objetsImposes = null;
    preparerCommande(etat, date);
    return;
  }
  const [r] = etat.reports.splice(i, 1);
  Object.assign(etat, { numero: r.numero, suite: nouveau, boutiqueCommande: r.boutique, tenace: r.tenace, evenement: r.evenement,
    objetsImposes: r.objets, derniereTenace: nouveau - 1, actif: 0 });
  etat.objets = creerObjets(etat.numero, etat.collection, optionsCommande(etat));
}
// Annonce du bilan : client de la prochaine commande, et s'il s'agit d'une commande reportée qui revient.
export function prochaineCommande(etat) {
  const r = (etat.reports ?? [])[reportAServir(etat, 1)];
  return { client: commande(r ? r.numero : numeroNouveau(etat)).client, retour: Boolean(r) };
}
export const commandeRevenue = etat => etat.suite != null && etat.prestige == null;

// 0.29.0 : commande Prestige (pack), quand le joueur la demande, depuis le bilan. Elle s'intercale : la prochaine commande
// normale (etat.suite) et les commandes reportées attendent, rien n'est perdu ni avancé.
export function commencerPrestige(etat) {
  const k = prochainePrestige(etat);
  if (k === null || !etat.livree) return false;
  Object.assign(etat, { suite: numeroNouveau(etat), prestige: k, livree: false, tenace: null, evenement: null, objetsImposes: null,
    boutiqueCommande: etat.boutique ?? 1, actif: 0 });
  etat.objets = creerObjets(etat.numero, etat.collection, optionsCommande(etat));
  return true;
}

// Reporter une commande à crasse incrustée (0.6.0) : sans pénalité, on passe à la suivante.
// 0.19.0 (Jack) : elle revient vraiment, après RETOUR_REPORT autres commandes, le temps d'économiser pour la brosse.
export const RETOUR_REPORT = 5;
export function peutReporter(etat, date = new Date()) {
  if (catalogueRestaure(etat) && !etat.tourLibre && !objetsEvenementRestants(etat, date).some(id => !etat.objets.some(s => s.id === id))) return false;
  // rien d'autre à nettoyer en attendant : on la finit telle quelle (« Finir quand même ») ou on passe au magasin
  if (!catalogueRestaure(etat) && !objetsRestants(etat, etat.objets.map(s => s.id)).length) return false;
  return !etat.livree && Boolean(commandeEnCours(etat).tenace);
}
export function reporterCommande(etat, date = new Date()) {
  if (!peutReporter(etat, date)) return false;
  const report = { numero: etat.numero, boutique: etat.boutiqueCommande ?? 1, tenace: etat.tenace, evenement: etat.evenement ?? null,
    objets: etat.objets.map(s => s.id), dans: RETOUR_REPORT + 1 }; // + 1 : avancer() compte déjà la commande qui suit
  // une autre commande reportée revient au même moment : chacune son tour
  while ((etat.reports ??= []).some(r => r.dans === report.dans)) report.dans++;
  etat.reports.push(report);
  avancer(etat, date);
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
// 0.16.0 : une gamme pas encore possédée ne s'achète qu'au niveau d'atelier requis (NIVEAU_PALIER).
export function etatArticle(etat, outil, index) {
  const a = MATERIEL[outil][index];
  const possede = etat.possedes[outil].includes(index);
  const equipe = etat.equipes[outil] === index;
  const niveauRequis = niveauPalier(outil, index);
  const debloque = possede || (etat.boutique ?? 1) >= niveauRequis;
  return { article: a, possede, equipe, debloque, niveauRequis, abordable: possede || (debloque && etat.solde >= a.prix) };
}

export function acheterOuEquiper(etat, outil, index) {
  const a = MATERIEL[outil]?.[index];
  if (!a) return { ok: false, raison: "inconnu" };
  if (etat.equipes[outil] === index) return { ok: false, raison: "deja-equipe" };
  const possede = etat.possedes[outil].includes(index);
  if (!possede) {
    if ((etat.boutique ?? 1) < niveauPalier(outil, index)) return { ok: false, raison: "verrou" };
    if (etat.solde < a.prix) return { ok: false, raison: "solde" };
    etat.solde -= a.prix;
    etat.possedes[outil].push(index);
    etat.possedes[outil].sort((x, y) => x - y);
  }
  etat.equipes[outil] = index;
  // 0.18.0 : meilleur matériel en main → la saleté tenace des objets en cours redevient « à faire »
  for (const s of etat.objets) if (s.tenaceOutil === outil) s.palierEnMain = index;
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

// Pub récompensée « ×2 sur le gain de cette commande » (0.7.0, simulée en bêta) : une seule fois par commande.
export function doublerGain(etat) {
  const b = etat.bilan;
  if (!etat.livree || !b || !b.accepte || b.double) return 0;
  b.double = true;
  // ×2 sur le gain de la commande seulement, pas sur le bonus « commande du jour » (0.7.1)
  const gain = b.pieces - (b.bonusJour ?? 0);
  etat.solde += gain;
  etat.stats.pieces += gain;
  return gain;
}

// Coup de pouce (0.23.0) : UNE pub regardée pour un achat de ce prix. Donne ce qui manque, au plus la valeur d'une pub :
// chaque pub est créditée tout de suite, rien n'est perdu si le joueur s'arrête entre les deux.
export function coupDePouce(etat, prix) {
  const manque = prix - etat.solde;
  if (!pubsCoupDePouce({ manque, niveau: etat.boutique })) return 0;
  const pieces = Math.min(manque, valeurCoupDePouce(etat.boutique));
  etat.solde += pieces;
  return pieces;
}
