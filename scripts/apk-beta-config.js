// APK de BÊTA uniquement : l'appli charge le jeu depuis le site GitHub Pages au lieu de l'embarquer.
// Chaque fusion dans main met donc à jour l'appli déjà installée, sans retélécharger l'APK.
// Hors ligne, le service worker sert la dernière version en cache ; sinon Capacitor affiche offline.html.
// L'AAB Google Play n'utilisera PAS ce script : il gardera le jeu embarqué.
import { readFileSync, writeFileSync } from 'node:fs';

export const BETA_URL = 'https://scuillerjack-oss.github.io/a/';

const path = 'capacitor.config.json';
const cfg = JSON.parse(readFileSync(path, 'utf8'));
cfg.server = { ...(cfg.server || {}), url: BETA_URL, errorPath: 'offline.html', cleartext: false };
writeFileSync(path, JSON.stringify(cfg, null, 2) + '\n');
console.log(`APK de bêta : le jeu sera chargé depuis ${BETA_URL}`);
