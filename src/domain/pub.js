// Publicité et achat « Sans pub ». 0.7.0 : RIEN de réel n'est branché (PUB.active = false) ; en bêta, des
// emplacements de TEST simulent le rythme décidé par Jack, pour qu'il le juge en jouant.
//
// Décision de Jack (22/12/2026), jeu joué en une session : pub imposée seulement au BILAN, toutes les 3 commandes
// à partir de la 5e (5e, 8e, 11e…), au moins 3 minutes d'écart ; jamais pendant un geste, jamais dans le tutoriel,
// jamais si le joueur a refusé le consentement, jamais pour un joueur « Sans pub ».
// Pubs récompensées (toujours facultatives) : « ×2 sur le gain de cette commande » (une fois par commande) et un petit
// bonus de pièces limité à PUB.piecesParJour fois par jour. « Sans pub » supprime les pubs imposées, garde les
// récompensées facultatives.
export const PUB = {
  active: false,            // Ne passer à true qu'avec l'accord écrit de Jack (SDK, consentement, fiche Play à jour).
  mode: "test",
  premiereCommande: 5,
  toutesLes: 3,
  ecartMinMs: 3 * 60 * 1000,
  piecesParJour: 5,
  piecesRecompense: 30,
  prixSansPub: "2,99 €"
};

// Pub imposée au bilan ? commandesLivrees = nombre de commandes livrées, y compris celle du bilan affiché.
export function peutAfficherPubImposee({ moment, commandesLivrees, enGeste, tutoriel, refus, sansPub, tempsDepuisDerniereMs }, config = PUB) {
  if (moment !== "bilan" || enGeste || tutoriel || refus || sansPub) return false;
  if (commandesLivrees < config.premiereCommande) return false;
  if ((commandesLivrees - config.premiereCommande) % config.toutesLes !== 0) return false;
  return tempsDepuisDerniereMs >= config.ecartMinMs;
}

// Compatibilité 0.1-0.6 : même règle, sous l'ancien nom, et seulement si la pub réelle est active.
export function peutAfficherPub(contexte, config = PUB) {
  if (!config.active) return false;
  return peutAfficherPubImposee({ ...contexte, sansPub: contexte.sansPub ?? contexte.premium }, config);
}

// Pub récompensée « ×2 » au bilan : facultative, une fois par commande, commande acceptée seulement.
export function peutDoublerGain({ enGeste, tutoriel, refus, dejaDouble, accepte }) {
  return !enGeste && !tutoriel && !refus && !dejaDouble && Boolean(accepte);
}

// Bonus de pièces par pub récompensée : limité par jour.
export function peutBonusPieces({ enGeste, tutoriel, refus, utilisesAujourdhui }, config = PUB) {
  return !enGeste && !tutoriel && !refus && utilisesAujourdhui < config.piecesParJour;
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
