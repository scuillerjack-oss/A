// 0.16.2 : enregistrement du service worker et mise à jour garantie (règles dans src/domain/maj.js).
// Vérifie version.txt (sans cache) au démarrage, à chaque retour au premier plan et toutes les 10 min ;
// nouvelle version → installation du nouveau service worker → rechargement à un moment sûr.
import { MAJ, versionDifferente, nouvelleVersionPrete, momentSur, peutRecharger, noterRechargement, lireJournal, doitVerifier, nettoyerVersion, noterReprise } from '../../domain/maj.js';

const versionPage = nettoyerVersion(document.querySelector('meta[name="a-neuf-version"]')?.content);
const vue = () => document.getElementById('app')?.dataset.vue;
let cible = null;          // version annoncée par le site, différente de la nôtre
let derniere = NaN;        // heure de la dernière vérification réseau
let enregistrement = null;
let rechargementLance = false; // un seul rechargement même si plusieurs signaux arrivent ensemble

function journal() { try { return lireJournal(localStorage.getItem(MAJ.cleJournal)); } catch { return null; } }

async function prete() {
  if (!cible || !enregistrement) return false;
  const noms = await caches.keys().catch(() => []);
  return nouvelleVersionPrete({ cible, caches: noms, installation: Boolean(enregistrement.installing), attente: Boolean(enregistrement.waiting) });
}

async function appliquer(neuve = false) {
  if (rechargementLance || !cible || !momentSur({ vue: vue(), arrierePlan: document.hidden, neuve })) return;
  if (!(await prete())) return;
  // 0.16.3 (relecture) : la préparation est asynchrone ; entre-temps le joueur a pu revenir en pleine partie → on revérifie
  const moment = { vue: vue(), arrierePlan: document.hidden, neuve };
  if (rechargementLance || !cible || !momentSur(moment)) return;
  const maintenant = Date.now();
  if (!peutRecharger(journal(), cible, maintenant)) return; // garde-fou anti-boucle (par version ET toutes versions)
  rechargementLance = true;
  try { localStorage.setItem(MAJ.cleJournal, JSON.stringify(noterRechargement(journal(), cible, maintenant))); } catch { rechargementLance = false; return; }
  // 0.16.3 : rechargé en arrière-plan pendant une partie → au retour, l'atelier se rouvre directement (app.js)
  try {
    const reprise = noterReprise(moment.vue, maintenant);
    if (reprise) sessionStorage.setItem(MAJ.cleReprise, reprise); else sessionStorage.removeItem(MAJ.cleReprise);
  } catch { /* sans sessionStorage : retour sur l'écran titre, comme avant */ }
  location.reload();
}

async function verifier(force = false) {
  const maintenant = Date.now();
  if (!force && !doitVerifier(derniere, maintenant)) return appliquer();
  derniere = maintenant;
  try {
    const r = await fetch(`version.txt?t=${maintenant}`, { cache: 'no-store' });
    if (!r.ok) return;
    const site = nettoyerVersion(await r.text());
    if (!versionDifferente(versionPage, site)) { cible = null; return; }
    cible = site;
    if (!(await prete())) await enregistrement?.update().catch(() => {});
  } catch { return; } // hors ligne : rien à faire
  appliquer();
}

export function demarrerMaj() {
  if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    enregistrement = r;
    // nouveau service worker trouvé : on surveille la fin de son installation
    r.addEventListener('updatefound', () => {
      const sw = r.installing;
      sw?.addEventListener('statechange', () => { if (sw.state === 'activated') appliquer(); });
    });
    r.update().catch(() => {});
    verifier(true);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => appliquer());
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data?.type !== 'a-neuf-nouvelle-version') return;
    e.source?.postMessage?.({ type: 'a-neuf-maj-geree' }); // « je recharge moi-même au bon moment »
    if (versionDifferente(versionPage, e.data.version)) { cible = nettoyerVersion(e.data.version); appliquer(); }
  });
  // retour au premier plan (l'APK réaffiche la page déjà ouverte) : on revérifie ; passage en arrière-plan : moment sûr
  document.addEventListener('visibilitychange', () => { if (document.hidden) appliquer(); else verifier(); });
  setInterval(() => { if (!document.hidden) verifier(); }, MAJ.intervalleMs);
  document.addEventListener('a-neuf-commande-neuve', () => appliquer(true)); // 0.31.4 : avant le premier coup de doigt
  // retour sur l'écran titre (vue changée) : moment sûr
  const app = document.getElementById('app');
  if (app) new MutationObserver(() => appliquer()).observe(app, { attributes: true, attributeFilter: ['data-vue'] });
}

demarrerMaj();
