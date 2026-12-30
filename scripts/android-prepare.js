// Personnalise le projet Android généré par `npx cap add android` (dossier android/, NON commité :
// il est régénéré à chaque build dans GitHub Actions).
//  1. icônes et écran de lancement À neuf ! (android-res/ → android/app/src/main/res/) ;
//  2. versionCode / versionName lus dans l'environnement au moment du build Gradle ;
//  3. signature STABLE avec la clé de bêta publique android-debug/aneuf-debug.keystore ;
//  4. signature « play » avec la clé d'importation Google Play UNIQUEMENT si ANEUF_PLAY_STORE_FILE est
//     défini au build (workflow android-aab.yml, clé dans les secrets GitHub). Aucun secret dans ce fichier.
//     Sans clé et avec ANEUF_AAB_NON_SIGNE=1 : AAB non signé (artefact de contrôle).
//  5. vérifie l'identifiant d'application (0.16.3) : AAB Google Play = fr.jsgames.aneuf, APK de bêta =
//     io.github.scuillerjackoss.aneuf (scripts/identifiants-appli.js) ;
//  6. vérifie que targetSdk respecte l'exigence Google Play (≥ TARGET_SDK_MINIMUM).
import { cpSync, readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { identifiantAttendu } from './identifiants-appli.js';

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
        release {
            // Play : clé d'importation (secrets) ; AAB sans secrets : NON signé (ANEUF_AAB_NON_SIGNE) ; APK de bêta : clé publique.
            if (aneufPlayStore) { signingConfig signingConfigs.aneufPlay }
            else if (!System.getenv("ANEUF_AAB_NON_SIGNE")) { signingConfig signingConfigs.aneufBeta }
        }
    }
}
`;
  writeFileSync(gradleFile, gradle);
}
// 5. Identifiant d'application : celui de capacitor.config.json (remplacé par apk-beta-config.js pour la bêta) doit être
// celui attendu pour CE build, et le projet généré doit le porter (applicationId ET namespace).
const cfg = JSON.parse(readFileSync(join(root, 'capacitor.config.json'), 'utf8'));
const attendu = process.env.ANEUF_ID_ATTENDU || identifiantAttendu(cfg);
if (cfg.appId !== attendu) throw new Error(`capacitor.config.json : appId ${cfg.appId} ≠ ${attendu} attendu pour ce build`);
const appId = (gradle.match(/applicationId\s+"([^"]+)"/) || [])[1];
const namespace = (gradle.match(/namespace\s*=?\s*"([^"]+)"/) || [])[1];
if (appId !== attendu) throw new Error(`build.gradle : applicationId ${appId} ≠ ${attendu}`);
if (namespace && namespace !== attendu) throw new Error(`build.gradle : namespace ${namespace} ≠ ${attendu}`);
// 6. Exigence Google Play : nouvelles applis et mises à jour en targetSdk 36 minimum (Android 16) depuis le 31/08/2026 ; Capacitor 8 = 36.
export const TARGET_SDK_MINIMUM = 36;
const variables = readFileSync(join(root, 'android', 'variables.gradle'), 'utf8');
const target = Number((variables.match(/targetSdkVersion\s*=\s*(\d+)/) || [])[1]);
if (!(target >= TARGET_SDK_MINIMUM)) throw new Error(`targetSdkVersion ${target} < ${TARGET_SDK_MINIMUM} exigé par Google Play`);
console.log(`android/ personnalisé : ${appId}, icônes, version, signature ; targetSdk ${target}`);
