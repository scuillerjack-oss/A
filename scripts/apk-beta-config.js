// APK de BÊTA uniquement : l'appli charge le jeu depuis le site GitHub Pages au lieu de l'embarquer.
// Chaque fusion dans main met donc à jour l'appli déjà installée, sans retélécharger l'APK.
// Hors ligne, le service worker sert la dernière version en cache ; sinon Capacitor affiche offline.html.
// L'AAB Google Play n'utilisera PAS ce script : il gardera le jeu embarqué.
// 0.16.3 : l'APK de bêta GARDE son identifiant io.github.scuillerjackoss.aneuf (l'AAB passe à fr.jsgames.aneuf) :
// sinon ce serait une autre appli sur le téléphone, et la sauvegarde de bêta serait perdue. Voir identifiants-appli.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { ID_BETA } from './identifiants-appli.js';

export const BETA_URL = 'https://scuillerjack-oss.github.io/A/';

const path = 'capacitor.config.json';
const cfg = JSON.parse(readFileSync(path, 'utf8'));
cfg.appId = ID_BETA;
cfg.server = { ...(cfg.server || {}), url: BETA_URL, errorPath: 'offline.html', cleartext: false };
writeFileSync(path, JSON.stringify(cfg, null, 2) + '\n');
console.log(`APK de bêta (${ID_BETA}) : le jeu sera chargé depuis ${BETA_URL}`);
