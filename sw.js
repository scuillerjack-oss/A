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
// Réseau d'abord, mais au plus ~3 s : au-delà (réseau de chantier, 3G faible), la copie en cache est servie
// tout de suite (si elle existe) et le réseau met quand même le cache à jour en arrière-plan.
// Seules les réponses valides de même origine remplacent la copie.
const DELAI_RESEAU_MS = 3000;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const reseau = fetch(e.request).then(r => {
    if (r.ok && r.type === 'basic') { const copie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copie)).catch(() => {}); }
    return r;
  });
  const secours = () => caches.match(e.request).then(r => r || caches.match('./index.html'));
  const delai = new Promise(ok => setTimeout(ok, DELAI_RESEAU_MS))
    .then(() => caches.match(e.request))
    .then(r => r || reseau); // rien en cache : on continue d'attendre le réseau
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith(Promise.race([reseau, delai]).catch(secours));
});
