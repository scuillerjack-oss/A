// Programme du jeu (0.27.0, décision de Jack du 30/12/2026) : « chaque objet et chaque commande ont un ordre dans le
// moteur ; la seule variable, c'est l'état de l'objet selon le niveau de l'atelier et des outils ».
//  - ORDRE : tous les objets permanents, du plus simple au plus précieux. Le niveau d'atelier ne bloque aucun objet.
//  - tailleCommande(n) : nombre d'objets de la commande n, fixe.
// AJOUTER UN OBJET : l'insérer ici à sa place (un test refuse tout oubli ou doublon), puis vérifier les prix
// (tests/economie.test.js : tout doit rester achetable avant la fin, sans pub). Un joueur déjà plus loin le recevra
// à sa prochaine commande : on sert toujours le premier objet de la liste qu'il n'a pas encore nettoyé.
export const COMMANDES_GUIDEES = [
  ["paillasson"], ["coussin"], ["tapis"], ["canard"], ["doudou", "basket"], ["peluche"], ["theiere"], ["botte", "coffret"]
];

export const ORDRE = [
  ...COMMANDES_GUIDEES.flat(),
  "bonnet", "carafe", "valise", "gant", "moufles", "vase", "tasse", "mouton", "trousse", "poele", "ballon", "tirelire", "cactus", "chausson",
  "poule", "arrosoir", "sac", "toupie", "parapluie", "lampe", "dino", "flamant", "reveil", "casque", "fauteuil", "skate", "pingouin", "plaid",
  "pull", "lanterne", "licorne", "guitare", "telephone", "koala", "casquette", "boxe", "cafetiere", "parfum", "cerfvolant", "bocal", "panier",
  "jante", "tortue", "macrame", "nain", "train", "ruche", "tableau", "boitelettres", "poupee", "pieuvre", "phare", "manette", "radio", "selle",
  "chapeau", "sacoche", "lama", "bouleneige", "patin", "robot", "terrarium", "epouvantail", "accordeon", "gramophone", "carnet", "moulin", "photo",
  "blouson", "malle", "lampelave", "abatjour", "machine", "cheval", "sablier", "montgolfiere", "coucou", "vitrail", "violon", "television",
  "trophee", "voiture", "maisonpoupee", "soupiere", "persan", "scooter", "couture", "jukebox", "globe", "horloge"
];

const RYTHME = [2, 1, 2, 3, 2]; // à partir de la 21e commande : 2 objets en moyenne
export function tailleCommande(numero) {
  if (numero < COMMANDES_GUIDEES.length) return COMMANDES_GUIDEES[numero].length;
  if (numero < 20) return 1 + numero % 2;
  return RYTHME[(numero - 20) % RYTHME.length];
}

// Objets de la commande n dans le programme (vide après la dernière).
const DEBUTS = [0];
export function objetsProgramme(numero) {
  while (DEBUTS.length <= numero) DEBUTS.push(DEBUTS.at(-1) + tailleCommande(DEBUTS.length - 1));
  return ORDRE.slice(DEBUTS[numero], DEBUTS[numero] + tailleCommande(numero));
}
export const NB_COMMANDES = (() => { let n = 0; while (objetsProgramme(n).length) n++; return n; })();
// Objets jamais nettoyés, dans l'ordre (hors ceux d'une commande reportée, qui reviendront avec elle).
export function objetsRestants(etat, sauf = []) {
  const reportes = (etat.reports ?? []).flatMap(r => r.objets ?? []);
  return ORDRE.filter(id => !Object.hasOwn(etat.collection ?? {}, id) && !reportes.includes(id) && !sauf.includes(id));
}
// Commande (à partir de 1) où un objet arrive : d'après le programme, ou d'après ce qu'il reste à CE joueur.
export function commandePrevue(id, etat = null) {
  if (!etat) {
    for (let n = 0; n < NB_COMMANDES; n++) if (objetsProgramme(n).includes(id)) return n + 1;
    return null;
  }
  const enCours = etat.livree ? [] : etat.objets.map(s => s.id);
  let n = etat.suite ?? etat.numero + (etat.livree || enCours.length ? 1 : 0);
  if (enCours.includes(id)) return etat.numero + 1;
  let rang = objetsRestants(etat, enCours).indexOf(id);
  if (rang < 0) rang = objetsRestants(etat, enCours).length; // reportée : vers la fin au plus tard
  while (rang >= tailleCommande(n)) rang -= tailleCommande(n++);
  return n + 1;
}
// Tout le catalogue est restauré, et plus aucune commande reportée n'apporte d'objet à nettoyer : fin du jeu (app.js).
export const catalogueRestaure = etat => ORDRE.every(id => Object.hasOwn(etat.collection ?? {}, id));
export const programmeFini = etat => catalogueRestaure(etat) &&
  !(etat.reports ?? []).some(r => (r.objets ?? []).some(id => !Object.hasOwn(etat.collection, id) ||
    // objet d'événement déjà restauré une autre année, pas encore pour cette édition (0.29.1)
    ((r.evenement?.objets ?? []).some(([, o]) => o === id) && !(etat.evenements?.[r.evenement.edition] ?? []).includes(id))));
