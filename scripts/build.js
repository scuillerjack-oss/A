// Construit dist/ (le site publié) et tamponne la version « version+commit » dans index.html et sw.js.
// Usage : node scripts/build.js [commit]   (par défaut $GITHUB_SHA, sinon "local")
import { cpSync, readFileSync, writeFileSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
// Seuls les fichiers du jeu sont publiés (pas les tests, docs, scripts, outils).
export const PUBLISHED = ['index.html', 'offline.html', 'sw.js', 'manifest.webmanifest', 'styles.css', 'icons', 'src'];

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
writeFileSync(join(out, '.nojekyll'), '');
writeFileSync(join(out, 'version.txt'), `${version}\n`);
console.log(`dist/ prêt — version ${version}`);
