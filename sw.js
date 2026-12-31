// Service worker : le jeu fonctionne hors ligne. Le nom du cache contient la version
// (tamponnée par scripts/build.js), ce qui force la mise à jour à chaque déploiement.
const CACHE = 'a-neuf-__VERSION__';
const ASSETS = [
  './privacy.html',
  './',
  './index.html',
  './offline.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/js-games.webp',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './src/domain/util.js',
  './src/domain/geometrie.js',
  './src/domain/outils.js',
  './src/domain/instruments.js',
  './src/domain/textes-outils.js',
  './src/domain/textes-v016.js',
  './src/presentation/ui/evolution.js',
  './src/domain/matieres.js',
  './src/domain/objets.js',
  './src/domain/objets-lot2.js',
  './src/domain/objets-lot3.js',
  './src/domain/objets-lot4.js',
  './src/domain/objets-lot5.js',
  './src/domain/objets-lot6.js',
  './src/domain/objets-lot7.js',
  './src/domain/objets-lot8.js',
  './src/domain/objets-prestige.js',
  './src/domain/objets-prestige2.js',
  './src/domain/objets-valentin.js',
  './src/domain/evenements.js',
  './src/domain/textes-evenements.js',
  './src/domain/salissures-niveaux.js',
  './src/domain/surface.js',
  './src/domain/commandes.js',
  './src/domain/programme.js',
  './src/domain/prestige.js',
  './src/domain/partie.js',
  './src/domain/sauvegarde.js',
  './src/domain/pub.js',
  './src/domain/atelier.js',
  './src/domain/boutique.js',
  './src/domain/journalier.js',
  './src/domain/variantes-salissure.js',
  './src/domain/decorations.js',
  './src/domain/textes-fr.js',
  './src/domain/textes-en.js',
  './src/domain/i18n.js',
  './src/presentation/rendu/rue.js',
  './src/presentation/rendu/jet.js',
  './src/presentation/rendu/douche.js',
  './src/presentation/rendu/rue-batiments.js',
  './src/presentation/rendu/rue-pinceaux.js',
  './src/presentation/audio.js',
  './src/presentation/musique.js',
  './src/presentation/rendu/peinture.js',
  './src/presentation/rendu/objets.js',
  './src/presentation/rendu/objets-lot2.js',
  './src/presentation/rendu/objets-lot3.js',
  './src/presentation/rendu/objets-lot4.js',
  './src/presentation/rendu/objets-lot5.js',
  './src/presentation/rendu/objets-lot6.js',
  './src/presentation/rendu/objets-lot7.js',
  './src/presentation/rendu/objets-lot8.js',
  './src/presentation/rendu/objets-prestige.js',
  './src/presentation/rendu/objets-prestige2.js',
  './src/presentation/rendu/objets-valentin.js',
  './src/presentation/rendu/decor-evenement.js',
  './src/presentation/ui/decor-evenement.js',
  './src/presentation/ui/evenement.css',
  './src/presentation/rendu/etabli.js',
  './src/presentation/rendu/ambiances.js',
  './src/presentation/rendu/salissures.js',
  './src/presentation/rendu/salissures-lot2.js',
  './src/presentation/rendu/outils.js',
  './src/presentation/rendu/instruments.js',
  './src/presentation/rendu/particules.js',
  './src/presentation/ui/scene.js',
  './src/presentation/ui/prestige.js',
  './src/presentation/ui/tournage.js',
  './src/presentation/ui/studio-video.js',
  './src/domain/maj.js',
  './src/domain/bords.js',
  './src/presentation/ui/bords.js',
  './src/presentation/ui/maj.js',
  './src/presentation/ui/app.js'
];
const VERSION = '__VERSION__';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('a-neuf-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())
  .then(() => { annoncerVersion(); })));

// 0.16.2 : une fois activé, ce service worker prévient les pages ouvertes. Une page 0.16.2 ou plus récente répond
// (« a-neuf-maj-geree ») et recharge elle-même à un moment sûr. Une page plus ancienne (0.15, 0.16.0, 0.16.1) ne
// sait recharger que depuis l'écran titre : si elle ne répond pas, on la recharge dès qu'elle passe en
// arrière-plan (appli réduite), dans les secondes qui suivent (tant que le navigateur garde ce service worker éveillé, ~30 s) — sinon l'APK pouvait rester des heures sur l'ancienne page.
const pagesGerees = new Set();
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'a-neuf-maj-geree' && e.source) pagesGerees.add(e.source.id);
});
const SURVEILLANCE_MS = 30 * 1000, PAS_MS = 2000;
function annoncerVersion() {
  const fin = Date.now() + SURVEILLANCE_MS;
  const tour = () => self.clients.matchAll({ type: 'window' }).then(liste => {
    const anciennes = liste.filter(c => !pagesGerees.has(c.id));
    for (const c of anciennes) if (c.visibilityState === 'hidden' && c.navigate) c.navigate(c.url).catch(() => {});
    const restantes = anciennes.filter(c => c.visibilityState !== 'hidden');
    if (restantes.length && Date.now() < fin) return new Promise(ok => setTimeout(ok, PAS_MS)).then(tour);
  });
  return self.clients.matchAll({ type: 'window' })
    .then(liste => liste.forEach(c => c.postMessage({ type: 'a-neuf-nouvelle-version', version: VERSION })))
    .then(() => new Promise(ok => setTimeout(ok, 1500))) // laisse aux pages récentes le temps de répondre
    .then(tour).catch(() => {});
}

// Une page et ses fichiers viennent TOUJOURS de la même version :
//  - fichiers du jeu (JS, CSS, icônes) : servis depuis le cache de CE service worker (sa version), réseau en secours ;
//  - pages (navigation) : réseau d'abord, au plus 3 s. Si le réseau renvoie une page d'une AUTRE version
//    (nouveau déploiement), on sert la page en cache de notre version et on lance la mise à jour du service worker :
//    la nouvelle version s'ouvre au lancement suivant, complète (jamais de HTML neuf avec des JS anciens).
const DELAI_RESEAU_MS = 3000;
const versionDe = html => (html.match(/<meta name="a-neuf-version" content="([^"]*)"/) || [])[1] || null;

function pageEnCache() {
  return caches.open(CACHE).then(c => c.match('./index.html'));
}

function servirPage(requete) {
  const reseau = fetch(requete).then(async r => {
    if (!r.ok || r.type !== 'basic') return r;
    const texte = await r.clone().text();
    const version = versionDe(texte);
    if (version && version !== VERSION) {
      self.registration.update().catch(() => {});
      return (await pageEnCache()) || r;
    }
    return r;
  });
  const delai = new Promise(ok => setTimeout(ok, DELAI_RESEAU_MS)).then(pageEnCache).then(r => r || reseau);
  return Promise.race([reseau, delai]).catch(() => pageEnCache().then(r => r || caches.match('./offline.html')));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/version.txt')) return; // 0.16.2 : toujours le réseau (contrôle de mise à jour)
  // 0.31.0 : politique de confidentialité (lien des réglages) : sa vraie page, même hors ligne
  if (url.pathname.endsWith('/privacy.html')) { e.respondWith(caches.open(CACHE).then(c => c.match('./privacy.html')).then(r => r || fetch(req))); return; }
  if (req.mode === 'navigate') { e.respondWith(servirPage(req)); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req)));
});
