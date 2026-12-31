// Publicité et Pack Prestige (`sansPub` dans la sauvegarde). 0.7.0 : RIEN de réel n'est branché (PUB.active = false) ; en bêta, des
// emplacements de TEST simulent le rythme décidé par Jack, pour qu'il le juge en jouant.
//
// Décision de Jack (31/12/2026, 0.31.1) : pub imposée seulement au BILAN ; la 1re à la fin de la 4e commande, puis une toutes
// les 3 commandes si la commande n'a qu'un objet, toutes les 2 si elle en a plusieurs. Aucun minimum de minutes (« si le
// joueur va vite, il passe à côté de trop de pubs »). Donc jamais entre deux objets, ni à deux commandes de suite.
// Jamais pendant un geste, jamais dans le tutoriel, jamais avec le Pack Prestige. Refus = non personnalisée (0.31.2).
// Pubs récompensées (toujours facultatives) : « ×2 sur le gain de cette commande » (une fois par commande) et le « coup de
// pouce » : il manque un peu de pièces pour un achat → 1 ou 2 pubs. Le Pack Prestige garde les récompensées facultatives.
export const PUB = {
  active: false,            // Ne passer à true qu'avec l'accord écrit de Jack (SDK, consentement, fiche Play à jour).
  mode: "test",
  premiereCommande: 4,
  toutesLes: 3,             // commandes d'un seul objet
  toutesLesPlusieurs: 2,    // commandes de 2 objets ou plus
  // Coup de pouce : 1 pub = à peu près le gain d'une commande, selon le niveau d'atelier (1 à 5 ; mesuré par simulation).
  coupDePouce: [70, 150, 330, 500, 800],
  coupDePoucePubsMax: 2,    // jamais plus de 2 pubs pour un achat : au-delà, il faut jouer
  prixSansPub: "3,99 €"  // 0.28.1 : Pack Prestige (décision de Jack du 31/12/2026)
};

// sansReponse = la question du consentement n'a pas encore de réponse.
// Pub imposée au bilan ? commandesLivrees = nombre de commandes livrées, y compris celle du bilan affiché ;
// commandesDepuisPub = commandes livrées depuis la dernière pub imposée (null : aucune pub encore vue) ;
// nbObjets = objets de la commande livrée.
export function peutAfficherPubImposee({ moment, commandesLivrees, commandesDepuisPub = null, nbObjets = 1, enGeste, tutoriel, sansReponse, sansPub }, config = PUB) {
  if (moment !== "bilan" || enGeste || tutoriel || sansReponse || sansPub) return false;
  if (commandesLivrees < config.premiereCommande) return false;
  return commandesDepuisPub === null || commandesDepuisPub >= (nbObjets > 1 ? config.toutesLesPlusieurs : config.toutesLes);
}

// Compatibilité 0.1-0.6 : même règle, sous l'ancien nom, et seulement si la pub réelle est active.
export function peutAfficherPub(contexte, config = PUB) {
  if (!config.active) return false;
  return peutAfficherPubImposee({ ...contexte, sansPub: contexte.sansPub ?? contexte.premium }, config);
}

// Consentement (0.9.0, revu avec Jack le 31/12/2026, 0.31.2). La question porte sur la PERSONNALISATION :
//  - « Accepter » : pubs personnalisées ; « Refuser » : mêmes pubs, au même rythme, mais NON personnalisées (mode « limited
//    ads » de Google AdMob, prévu quand l'utilisateur ne consent pas) ; seul le Pack Prestige supprime les pubs imposées ;
//  - pas encore de réponse : aucune pub imposée, la question revient au lancement suivant ;
//  - pubs RÉCOMPENSÉES : jamais imposées. Un bouton les propose, elles ne démarrent que si le joueur appuie dessus
//    (règle de Jack « jamais de pub quand le joueur dit non »).
export function pubPersonnalisee({ refus, consentement }) {
  return !refus && consentement === "accepte";
}

// Pub récompensée « ×2 » au bilan : facultative, une fois par commande, commande acceptée seulement.
export function peutDoublerGain({ enGeste, tutoriel, refus, dejaDouble, accepte, demandeParJoueur = true }) {
  return !enGeste && !tutoriel && !(refus && !demandeParJoueur) && !dejaDouble && Boolean(accepte);
}

// Coup de pouce : combien de pubs pour les pièces qui manquent ? 0 = pas proposé (rien ne manque, ou il manque trop).
export function pubsCoupDePouce({ manque, niveau, enGeste, tutoriel, refus, demandeParJoueur = true }, config = PUB) {
  if (enGeste || tutoriel || (refus && !demandeParJoueur) || !(manque > 0)) return 0;
  const pubs = Math.ceil(manque / valeurCoupDePouce(niveau, config));
  return pubs <= config.coupDePoucePubsMax ? pubs : 0;
}
export function valeurCoupDePouce(niveau, config = PUB) {
  const v = config.coupDePouce;
  return v[Math.min(v.length, Math.max(1, niveau || 1)) - 1];
}

// Écran de consentement : au premier lancement, tant que le joueur n'a pas répondu (jamais pendant le tutoriel actif
// d'une commande : il s'affiche à l'ouverture de l'atelier, avant le premier geste).
export function doitDemanderConsentement(etat) {
  return etat.consentementPub !== "accepte" && etat.consentementPub !== "refuse";
}

// Réponse du joueur : refusPub est réellement posé (lu par toutes les règles ci-dessus).
export function repondreConsentement(etat, accepte) {
  etat.consentementPub = accepte ? "accepte" : "refuse";
  etat.refusPub = !accepte;
  return etat;
}

// Ancien nom (0.1-0.6) : seulement si la pub réelle est active.
export function peutProposerPubRecompensee({ enGeste, tutoriel, refus }, config = PUB) {
  return Boolean(config.active) && !enGeste && !tutoriel && !refus;
}

// Moment d'affichage effectif (0.7.1) : on ne montre la pub que si le joueur est TOUJOURS sur le bilan et ne touche
// pas l'écran de jeu ; sinon elle est annulée (elle n'est pas comptée).
export function peutAfficherMaintenant({ vue, enGeste }) {
  return vue === "bilan" && !enGeste;
}
