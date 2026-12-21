// Règles du studio pour la publicité (V1 : AUCUNE pub réelle, seulement l'emplacement en mode test).
//  - jamais quand le joueur a dit non ;
//  - jamais pendant un geste de nettoyage, jamais pendant le tutoriel ;
//  - au plus une pub imposée toutes les ~10 minutes de jeu, seulement à un moment calme
//    (bilan de commande, menu) ; jamais pour un joueur Premium.
export const PUB = {
  active: false,            // V1 : rien n'est branché. Ne passer à true qu'avec l'accord écrit de Jack.
  mode: "test",
  intervalleMs: 10 * 60 * 1000,
  momentsCalmes: ["bilan", "menu"]
};

export function peutAfficherPub({ moment, enGeste, tutoriel, refus, premium, tempsDepuisDerniereMs }, config = PUB) {
  if (!config.active) return false;
  if (refus || premium || enGeste || tutoriel) return false;
  if (!config.momentsCalmes.includes(moment)) return false;
  return tempsDepuisDerniereMs >= config.intervalleMs;
}

// Pub récompensée : uniquement proposée (jamais imposée), jamais pendant un geste ni le tutoriel.
export function peutProposerPubRecompensee({ enGeste, tutoriel, refus }, config = PUB) {
  return Boolean(config.active) && !enGeste && !tutoriel && !refus;
}
