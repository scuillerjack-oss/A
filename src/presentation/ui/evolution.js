// Animation d'évolution de l'atelier « façon Pokémon » (0.16.0, idée de Jack) : règles de temps pures, sans DOM
// (testées sous Node). Pendant toute la durée, l'écran n'est pas interactif (app.js) ; le dessin est dans rendu/rue.js.
export const DUREE_EVOLUTION_MS = 2600;
export const DUREE_EVOLUTION_REDUITE_MS = 900; // mouvement réduit : simple fondu blanc

// Phase de l'animation à l'instant t : pulse (zoom en plus), flash (0 → 1 → 0), change (nouveau bâtiment visible),
// etincelles (0 → 1), fini.
export function phaseEvolution(ev, t) {
  const k = Math.min(1, Math.max(0, (t - ev.debut) / ev.duree));
  if (ev.reduit) {
    const flash = k < .45 ? k / .45 : Math.max(0, 1 - (k - .45) / .55);
    return { k, pulse: 0, flash: flash * .9, rayon: 1, change: k >= .45, etincelles: 0, fini: k >= 1 };
  }
  // 0 → .5 : pulsations de plus en plus rapides ; .35 → .55 : le flash grossit ; .55 : changement ; .55 → .85 : il se
  // retire, étincelles ; .85 → 1 : calme
  const pulsation = k < .55 ? Math.sin(Math.pow(k / .55, 1.7) * Math.PI * 9) * .035 * (.4 + k / .55) : 0;
  const montee = Math.min(1, Math.max(0, (k - .3) / .25));
  const retrait = Math.min(1, Math.max(0, (k - .58) / .27));
  const flash = k < .58 ? montee * montee : 1 - retrait;
  return { k, pulse: pulsation, flash, rayon: .15 + .85 * montee, change: k >= .55,
    etincelles: k >= .55 ? Math.min(1, (k - .55) / .4) : 0, fini: k >= 1 };
}

