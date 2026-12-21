// Personnalise le projet Android généré par `npx cap add android` (dossier android/, NON commité :
// il est régénéré à chaque build dans GitHub Actions).
//  1. icônes et écran de lancement À neuf ! (android-res/ → android/app/src/main/res/) ;
//  2. versionCode / versionName lus dans l'environnement au moment du build Gradle ;
//  3. signature STABLE avec la clé de bêta publique android-debug/aneuf-debug.keystore ;
//  4. signature « play » avec la clé d'importation Google Play UNIQUEMENT si ANEUF_PLAY_STORE_FILE est
//     défini au build (futur workflow AAB, clé dans les secrets GitHub). Aucun secret dans ce fichier.
import { cpSync, readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = join(root, 'android', 'app');
const res = join(app, 'src', 'main', 'res');
const gradleFile = join(app, 'build.gradle');
if (!existsSync(gradleFile)) throw new Error('android/ absent : lancer d\'abord `npx cap add android`');

for (const dir of readdirSync(res)) {
  if (dir.startsWith('drawable')) rmSync(join(res, dir, 'splash.png'), { force: true });
}
cpSync(join(root, 'android-res', 'res'), res, { recursive: true });

let gradle = readFileSync(gradleFile, 'utf8');
const MARK = '// A-NEUF';
if (!gradle.includes(MARK)) {
  const replace = (re, by, what) => {
    if (!re.test(gradle)) throw new Error(`build.gradle : ${what} introuvable (gabarit Capacitor modifié ?)`);
    gradle = gradle.replace(re, by);
  };
  replace(/versionCode \d+/, 'versionCode((System.getenv("ANEUF_VERSION_CODE") ?: "1").toInteger())', 'versionCode');
  replace(/versionName "[^"]*"/, 'versionName(System.getenv("ANEUF_VERSION_NAME") ?: "local")', 'versionName');
  gradle += `
${MARK} : signature de BÊTA stable (clé publique de débogage, voir android-debug/README.md).
def aneufPlayStore = System.getenv("ANEUF_PLAY_STORE_FILE")
android {
    signingConfigs {
        aneufBeta {
            storeFile rootProject.file('../android-debug/aneuf-debug.keystore')
            storeType 'pkcs12'
            storePassword 'android'
            keyAlias 'aneufdebug'
            keyPassword 'android'
        }
        if (aneufPlayStore) {
            aneufPlay {
                storeFile file(aneufPlayStore)
                storeType 'pkcs12'
                storePassword System.getenv("ANEUF_PLAY_STORE_PASSWORD")
                keyAlias System.getenv("ANEUF_PLAY_KEY_ALIAS")
                keyPassword System.getenv("ANEUF_PLAY_KEY_PASSWORD")
            }
        }
    }
    buildTypes {
        debug { signingConfig signingConfigs.aneufBeta }
        release { signingConfig(aneufPlayStore ? signingConfigs.aneufPlay : signingConfigs.aneufBeta) }
    }
}
`;
  writeFileSync(gradleFile, gradle);
}
console.log('android/ personnalisé : icônes, version, signature de bêta');
