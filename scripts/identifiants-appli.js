// Identifiants d'application Android (« paquet ») — À NE JAMAIS CHANGER une fois publiés.
//  - Google Play (AAB, jeu embarqué) : fr.jsgames.aneuf — règle du studio, décision de Jack du 28/12/2026 :
//    `fr.jsgames.<nom-du-jeu>`, fixé avant la toute première publication, il ne change plus ensuite.
//  - APK de BÊTA (charge le site) : GARDE io.github.scuillerjackoss.aneuf. Un autre identifiant serait une AUTRE appli
//    sur le téléphone de Jack : sa sauvegarde de bêta (liée à l'appli installée) serait perdue.
// capacitor.config.json porte l'identifiant Google Play ; scripts/apk-beta-config.js (APK de bêta seulement) le remplace
// par celui de la bêta ; scripts/android-prepare.js vérifie que le projet Android généré porte le bon.
export const ID_GOOGLE_PLAY = 'fr.jsgames.aneuf';
export const ID_BETA = 'io.github.scuillerjackoss.aneuf';

// Identifiant attendu pour une config Capacitor donnée : bêta = config qui charge le site (server.url).
export const identifiantAttendu = cfg => (cfg?.server?.url ? ID_BETA : ID_GOOGLE_PLAY);
