// Construit dist/ (le site publié) et tamponne la version « version+commit » dans index.html et sw.js.
// Usage : node scripts/build.js [commit]   (par défaut $GITHUB_SHA, sinon "local")
import { cpSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
// Seuls les fichiers du jeu sont publiés (pas les tests, docs, scripts, outils).
export const PUBLISHED = ['index.html', 'offline.html', 'privacy.html', 'sw.js', 'manifest.webmanifest', 'styles.css', 'icons', 'src'];

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const commit = (process.argv[2] || process.env.GITHUB_SHA || 'local').slice(0, 7);
const version = `${pkg.version}+${commit}`;

if (existsSync(out)) rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const entry of PUBLISHED) cpSync(join(root, entry), join(out, entry), { recursive: true });
for (const file of ['index.html', 'sw.js']) {
  const path = join(out, file);
  const before = readFileSync(path, 'utf8');
  if (!before.includes('__VERSION__')) throw new Error(`${file} ne contient pas __VERSION__`);
  writeFileSync(path, before.replaceAll('__VERSION__', version));
}
// Build Google Play (ANEUF_PLAY_BUILD, workflow android-aab.yml) : pas de mention « BÊTA » sur l'écran titre.
if (process.env.ANEUF_PLAY_BUILD) {
  const indexPath = join(out, 'index.html');
  const html = readFileSync(indexPath, 'utf8');
  if (!html.includes('VERSION BÊTA')) throw new Error('index.html ne contient pas la mention VERSION BÊTA');
  // Outils de bêta retirés : ni interrupteur « Afficher la fluidité », ni 5 appuis, ni ?fps=1.
  // 0.9.0 : la mention « VERSION BÊTA » (traduite) est elle-même dans un bloc BETA.
  const sansBeta = html.replace(/<!--BETA-->[\s\S]*?<!--\/BETA-->/g, '');
  if (sansBeta.includes('r-fps')) throw new Error('index.html : bloc BETA mal balisé');
  writeFileSync(indexPath, sansBeta);
  const confPath = join(out, 'privacy.html'); // 0.31.0 : la page est ouverte depuis les réglages du jeu
  writeFileSync(confPath, readFileSync(confPath, 'utf8').replace(/<!--BETA-->[\s\S]*?<!--\/BETA-->/g, ''));
  const appPath = join(out, 'src', 'presentation', 'ui', 'app.js');
  const app = readFileSync(appPath, 'utf8');
  if (!app.includes('"__OUTILS_BETA__"')) throw new Error('app.js : marqueur __OUTILS_BETA__ absent');
  writeFileSync(appPath, app.replace('"__OUTILS_BETA__"', '"non"'));
  // 0.10.0 : le mode « tournage » (vidéos publicitaires) n'existe pas dans l'AAB : module supprimé et retiré du cache.
  // 0.28.1 : le « studio vidéo » de la bêta non plus.
  const reserves = ['tournage.js', 'studio-video.js'];
  for (const f of reserves) rmSync(join(out, 'src', 'presentation', 'ui', f));
  const appPlay = readFileSync(appPath, 'utf8');
  const sansTournage = appPlay.replace(/\/\*TOURNAGE\*\/[\s\S]*?\/\*\/TOURNAGE\*\/\n?/g, '');
  if (sansTournage === appPlay || reserves.some(f => sansTournage.includes(f))) throw new Error('app.js : bloc TOURNAGE mal balisé');
  writeFileSync(appPath, sansTournage);
  const swPath = join(out, 'sw.js');
  let sw = readFileSync(swPath, 'utf8');
  for (const f of reserves) {
    const ligne = `  './src/presentation/ui/${f}',\n`;
    if (!sw.includes(ligne)) throw new Error(`sw.js : ${f} absent de ASSETS`);
    sw = sw.replace(ligne, '');
  }
  writeFileSync(swPath, sw);
}
writeFileSync(join(out, '.nojekyll'), '');
writeFileSync(join(out, 'version.txt'), `${version}\n`);
console.log(`dist/ prêt — version ${version}`);
