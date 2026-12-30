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
  "bonnet", "carafe", "valise", "gant", "vase", "trousse", "poele", "ballon", "tirelire", "chausson",
  "arrosoir", "sac", "lampe", "dino", "casque", "fauteuil", "skate", "pull", "lanterne", "guitare",
  "telephone", "casquette", "cafetiere", "bocal", "panier", "jante", "nain", "tableau", "poupee", "radio",
  "selle", "chapeau", "robot", "accordeon", "gramophone", "photo", "blouson", "malle", "abatjour", "machine",
  "cheval", "vitrail", "violon", "trophee", "soupiere", "persan", "scooter", "jukebox", "globe", "horloge"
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
// Commande (à partir de 1) où un objet arrive, pour la collection.
export function commandePrevue(id) {
  for (let n = 0; n < NB_COMMANDES; n++) if (objetsProgramme(n).includes(id)) return n + 1;
  return null;
}
// Tout le catalogue est restauré, et plus aucune commande reportée n'attend : fin du jeu (écran de fin, app.js).
export const programmeFini = etat => ORDRE.every(id => Object.hasOwn(etat.collection ?? {}, id)) && !(etat.reports ?? []).length;
