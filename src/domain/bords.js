// 0.16.2 : marge de secours en haut de l'écran (règle pure, sans DOM).
// L'APK de bêta (Capacitor 8, Android 15+) affiche le jeu bord à bord : la page passe sous la barre d'état.
// Capacitor injecte normalement --safe-area-inset-top (et le navigateur fournit env(safe-area-inset-top)) ; certaines
// WebView ne donnent pourtant rien (0). Si la page occupe TOUT l'écran du téléphone Android (bord à bord) et
// qu'aucune marge n'est connue, on réserve une hauteur de barre d'état par défaut.
export const BORDS = { secoursHautPx: 32, toleranceePx: 4 };

export function margeSecoursHaut({ android, hauteurFenetre, hauteurEcran, hautConnu }) {
  if (!android || hautConnu > 0) return 0;
  if (!(hauteurFenetre > 0) || !(hauteurEcran > 0)) return 0;
  const bordABord = hauteurFenetre >= hauteurEcran - BORDS.toleranceePx;
  return bordABord ? BORDS.secoursHautPx : 0;
}
