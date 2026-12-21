// Service worker : le jeu fonctionne hors ligne. Le nom du cache contient la version
// (tamponnée par scripts/build.js), ce qui force la mise à jour à chaque déploiement.
const CACHE = 'a-neuf-__VERSION__';
const ASSETS = [
  './',
  './index.html',
  './offline.html',
  './styles.css',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './src/domain/util.js',
  './src/domain/geometrie.js',
  './src/domain/outils.js',
  './src/domain/matieres.js',
  './src/domain/objets.js',
  './src/domain/surface.js',
  './src/domain/commandes.js',
  './src/domain/partie.js',
  './src/domain/sauvegarde.js',
  './src/domain/pub.js',
  './src/presentation/audio.js',
  './src/presentation/rendu/peinture.js',
  './src/presentation/rendu/objets.js',
  './src/presentation/rendu/etabli.js',
  './src/presentation/rendu/salissures.js',
  './src/presentation/rendu/outils.js',
  './src/presentation/rendu/particules.js',
  './src/presentation/ui/scene.js',
  './src/presentation/ui/app.js'
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
// Réseau d'abord, cache en secours ; seules les réponses valides de même origine remplacent la copie.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && r.type === 'basic') { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)).catch(() => {}); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
