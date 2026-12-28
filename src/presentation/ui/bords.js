// 0.16.2 : applique la marge de secours du haut (règle dans src/domain/bords.js) sur --haut-secours.
import { margeSecoursHaut } from '../../domain/bords.js';

const racine = document.documentElement;
const sonde = document.createElement('div');
sonde.style.cssText = 'position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;'
  + 'height:max(var(--safe-area-inset-top, 0px), env(safe-area-inset-top, 0px))';

function android() {
  const cap = window.Capacitor;
  if (cap?.getPlatform) return cap.getPlatform() === 'android';
  return /Android/i.test(navigator.userAgent) && /; wv\)/.test(navigator.userAgent); // WebView Android
}

function appliquer() {
  if (!sonde.isConnected) document.body.appendChild(sonde);
  const marge = margeSecoursHaut({
    android: android(), hauteurFenetre: window.innerHeight, hauteurEcran: screen.height,
    hautConnu: sonde.getBoundingClientRect().height
  });
  const actuelle = racine.style.getPropertyValue('--haut-secours');
  const voulue = marge ? `${marge}px` : '';
  if (actuelle !== voulue) voulue ? racine.style.setProperty('--haut-secours', voulue) : racine.style.removeProperty('--haut-secours');
}

appliquer();
addEventListener('resize', appliquer);
addEventListener('orientationchange', () => setTimeout(appliquer, 300));
// Capacitor injecte ses marges plus tard (style de <html>) : on recalcule
new MutationObserver(appliquer).observe(racine, { attributes: true, attributeFilter: ['style'] });
