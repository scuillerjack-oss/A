// 0.16.2 : mise à jour garantie de l'appli (règles pures, sans DOM, testables sous Node).
// Cause du bug du 28/12 : l'APK de bêta (Capacitor, launchMode singleTask) n'est presque jamais vraiment relancé :
// toucher l'icône ou revenir avec « retour » réaffiche la MÊME page déjà ouverte. Aucune navigation, donc aucune
// vérification de mise à jour : l'appli restait en 0.15 tant qu'Android ne tuait pas le processus.
// Désormais la page lit elle-même version.txt (sans cache) au démarrage, à chaque retour au premier plan et toutes
// les 10 min ; si le site a une autre version, elle fait installer le nouveau service worker puis recharge à un
// moment sûr (écran titre visible, ou appli en arrière-plan, partie sauvegardée).

export const MAJ = {
  intervalleMs: 10 * 60 * 1000, // vérification périodique quand l'appli reste ouverte au premier plan
  ecartMinMs: 5 * 1000,         // pas deux vérifications réseau à moins de 5 s (retours au premier plan rapprochés)
  maxRechargements: 2,          // garde-fou anti-boucle : au plus 2 rechargements automatiques par version visée…
  fenetreMs: 10 * 60 * 1000,    // … sur 10 minutes
  maxRechargementsTotal: 3,     // 0.16.3 : et au plus 3 rechargements automatiques sur 10 min, toutes versions confondues
  repriseMs: 30 * 60 * 1000,    // 0.16.3 : rechargé en arrière-plan pendant une partie → rouvrir l'atelier si retour < 30 min
  cleReprise: 'a-neuf-maj-reprise',
  cleJournal: 'a-neuf-maj-journal'
};

export const nettoyerVersion = v => String(v ?? '').trim();

// Version servie par le site (contenu de version.txt) différente de celle de la page en cours ?
// Une page de développement (__VERSION__ non tamponné) ou une réponse vide/inattendue ne déclenche rien.
export function versionDifferente(versionPage, versionSite) {
  const page = nettoyerVersion(versionPage), site = nettoyerVersion(versionSite);
  if (!page || !site || page.includes('__') || site.includes('__')) return false;
  if (site.length > 64 || /[\s<>]/.test(site)) return false; // page d'erreur HTML au lieu de version.txt
  return site !== page;
}

// Le nouveau service worker est prêt quand son cache (nommé d'après sa version) existe et qu'aucun autre
// n'est encore en cours d'installation ou en attente.
export const nomCache = version => `a-neuf-${nettoyerVersion(version)}`;
export function nouvelleVersionPrete({ cible, caches = [], installation = false, attente = false }) {
  return Boolean(cible) && caches.includes(nomCache(cible)) && !installation && !attente;
}

// Moment sûr pour recharger sans rien faire perdre : écran titre visible (rien en cours), ou appli en arrière-plan
// (le joueur ne voit rien ; la partie, cellules de l'objet en cours comprises, est sauvegardée au passage en
// arrière-plan par app.js). Jamais sous les yeux du joueur en pleine partie, au magasin, etc.
// 0.31.4 : ou commande toute neuve (rien de commencé) ; Jack a joué une soirée entière sur l'ancienne version, sans jamais
// repasser par l'écran titre.
export function momentSur({ vue, arrierePlan, neuve }) {
  return Boolean(arrierePlan) || (Boolean(neuve) && vue === 'jeu') || vue === 'titre';
}

function journalCourant(journal, cible, maintenant) {
  if (journal && journal.cible === cible && maintenant - journal.t < MAJ.fenetreMs && maintenant >= journal.t) return journal;
  return { cible, n: 0, t: maintenant };
}
// 0.16.3 : historique de TOUS les rechargements récents (h), quelle que soit la version visée : si le site alternait
// entre plusieurs versions (déploiements rapprochés, cache incohérent), le plafond par version ne suffisait pas.
const recents = (journal, maintenant) =>
  (Array.isArray(journal?.h) ? journal.h : []).filter(t => Number.isFinite(t) && t <= maintenant && maintenant - t < MAJ.fenetreMs);
export function peutRecharger(journal, cible, maintenant) {
  return journalCourant(journal, cible, maintenant).n < MAJ.maxRechargements &&
    recents(journal, maintenant).length < MAJ.maxRechargementsTotal;
}
export function noterRechargement(journal, cible, maintenant) {
  const j = journalCourant(journal, cible, maintenant);
  return { cible, n: j.n + 1, t: j.t, h: [...recents(journal, maintenant), maintenant] };
}
export function lireJournal(texte) {
  try {
    const j = JSON.parse(texte);
    if (!(j && typeof j.cible === 'string' && Number.isFinite(j.n) && Number.isFinite(j.t))) return null;
    return { ...j, h: Array.isArray(j.h) ? j.h.filter(Number.isFinite) : [] }; // journal 0.16.2 (sans h) accepté
  } catch { return null; }
}

// 0.16.3 : rechargement fait en arrière-plan alors que le joueur n'était pas sur l'écran titre → au retour, on rouvre
// directement l'atelier au lieu de l'écran titre. Rien à noter si le joueur était déjà sur l'écran titre.
export function noterReprise(vue, maintenant) {
  return vue && vue !== 'titre' ? JSON.stringify({ vue, t: maintenant }) : null;
}
export function doitReprendre(texte, maintenant) {
  try {
    const r = JSON.parse(texte);
    return Boolean(r && typeof r.vue === 'string' && r.vue !== 'titre' && Number.isFinite(r.t) &&
      r.t <= maintenant && maintenant - r.t < MAJ.repriseMs);
  } catch { return false; }
}

// Faut-il interroger le site maintenant ?
export function doitVerifier(derniere, maintenant) {
  return !Number.isFinite(derniere) || maintenant - derniere >= MAJ.ecartMinMs || maintenant < derniere;
}
