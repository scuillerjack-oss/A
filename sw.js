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
  './src/domain/instruments.js',
  './src/domain/textes-outils.js',
  './src/domain/textes-v016.js',
  './src/presentation/ui/evolution.js',
  './src/domain/matieres.js',
  './src/domain/objets.js',
  './src/domain/objets-lot2.js',
  './src/domain/objets-valentin.js',
  './src/domain/evenements.js',
  './src/domain/textes-evenements.js',
  './src/domain/salissures-niveaux.js',
  './src/domain/surface.js',
  './src/domain/commandes.js',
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
  './src/presentation/rendu/rue-batiments.js',
  './src/presentation/rendu/rue-pinceaux.js',
  './src/presentation/audio.js',
  './src/presentation/musique.js',
  './src/presentation/rendu/peinture.js',
  './src/presentation/rendu/objets.js',
  './src/presentation/rendu/objets-lot2.js',
  './src/presentation/rendu/objets-valentin.js',
  './src/presentation/rendu/decor-evenement.js',
  './src/presentation/ui/decor-evenement.js',
  './src/presentation/ui/evenement.css',
  './src/presentation/rendu/etabli.js',
  './src/presentation/rendu/salissures.js',
  './src/presentation/rendu/salissures-lot2.js',
  './src/presentation/rendu/outils.js',
  './src/presentation/rendu/instruments.js',
  './src/presentation/rendu/particules.js',
  './src/presentation/ui/scene.js',
  './src/presentation/ui/tournage.js',
  './src/presentation/ui/app.js'
];
const VERSION = '__VERSION__';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('a-neuf-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));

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
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(servirPage(req)); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || fetch(req)));
});
