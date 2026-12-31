# Règles du projet À NEUF ! — à lire par toute session Claude

Jack est le propriétaire et le décideur (JS GAMES). Il pilote depuis son téléphone Android, souvent
depuis un chantier : messages courts, en français, livrables prêts à l'emploi.

Jeu : atelier de restauration 2D (nettoyer, livrer des commandes, gagner des pièces, acheter du matériel).
Objectif : publication Google Play fin janvier 2027. Dépôt GitHub : `scuillerjack-oss/A`
(site de bêta : https://scuillerjack-oss.github.io/A/).

## Documents de référence (`docs/`)
- `V1-cahier-des-charges.md` : plan, décisions, section « Réalisé » et « Reprise ».
- `RENTABILITE-A-NEUF.md` : fiche de rentabilité (à mettre à jour avant chaque publication).
- `origine/codepen/` : le prototype CodePen ORIGINAL de Jack (référence intouchable de départ).
- `objets-a-venir.md` : objets du prototype pas encore redessinés (gant, bonnet, sac, chausson, trousse).

## Fusion dans `main`
Après le socle initial, tout passe par une branche + Pull Request. Une PR n'est fusionnée que si :
1. les workflows `Tests` et `APK Android de bêta` sont verts ;
2. le parcours réel a été vérifié dans un Chrome mobile simulé (`python3 -I tools/parcours.py`, portrait ET paysage) ;
3. une relecture indépendante n'a rien trouvé de bloquant.
Jack laisse à Claude le contrôle de GitHub ; ne jamais contourner un garde-fou.

## Bêta sur téléphone
APK : https://github.com/scuillerjack-oss/A/releases/download/beta/a-neuf-beta.apk
(publié à chaque fusion dans `main`, signé avec la clé de bêta PUBLIQUE `android-debug/`). Il charge le jeu
depuis le site : chaque fusion met à jour l'appli déjà installée.

## Interdits sans accord explicite de Jack, écrit dans la conversation
- `git push --force`, `git reset --hard` sur une branche partagée, pousser directement sur `main` (hors socle initial).
- Supprimer une branche, un fichier de jeu ou le dépôt. Reconstruire le jeu « de zéro ».
- Renommer un identifiant d'objet (`paillasson`, `coussin`, …), d'outil (`aspirer`, `produit`, `frotter`, `rincer`,
  `secher`) ou une clé de sauvegarde (`a-neuf-sauvegarde-v2`, et l'ancienne `a-neuf-atelier-v1` qu'on ne supprime jamais).
- Changer le sens des index de matériel 0 et 1 (ils viennent des sauvegardes du prototype).
- Créer ou activer quoi que ce soit de payant (pub réelle, achat intégré). Mettre une clé, un mot de passe ou un
  keystore dans le dépôt (seule exception : la clé de DÉBOGAGE publique `android-debug/aneuf-debug.keystore`).

## Obligatoire à chaque version
- `npm test` vert avant tout push ; un test pour chaque bug corrigé.
- Monter `version` dans `package.json` ; vérifier après déploiement que `version.txt` publié = le commit fusionné.
- Mettre à jour le cahier de la version avec ce qui a réellement été fait.
- En cas d'ambiguïté : s'arrêter et poser UNE question claire à Jack.

## Technique
- PWA sans compilation : fichiers servis tels quels ; `scripts/build.js` copie vers `dist/` et remplace `__VERSION__`.
- Tous les chemins sont relatifs (le site vit sous `/A/`, nom réel du dépôt).
- `src/domain/` : règles pures, SANS DOM, testables sous Node (surface, objets, matières, outils, commandes,
  partie, sauvegarde, pub). `src/presentation/` : rendu Canvas, audio, écrans.
- Ajouter un objet = ajouter une fiche dans `src/domain/objets.js` (+ un dessin dédié dans
  `src/presentation/rendu/objets.js`, sinon rendu générique de sa matière). Aucune règle à toucher.
- Nouveau module : l'ajouter à `ASSETS` de `sw.js` (un test le vérifie).
- Vérification visuelle : `python3 -m http.server 8765` puis `python3 -I tools/parcours.py` (captures dans
  `docs/assets/`) et `tools/apercu-objets.html` (tous les objets salis).

## Règles du studio (valables pour tous les projets de Jack)
- Relance automatique après la limite de quota : reprendre le travail en cours dès la réinitialisation.
- **Aucun jeu à perte** : fiche de rentabilité dans `docs/`, mise à jour avant chaque publication ; 0 € de fonctionnement.
- **Jamais de pub quand le joueur dit non** ; jamais pendant un geste ni dans le tutoriel ; jamais pour un « Sans pub ».
  **À neuf ! : décision de Jack du 31/12/2026 : 1re pub au bilan de la 4e commande, puis toutes les 3 commandes à un objet,
  toutes les 2 à plusieurs objets, sans minimum de minutes ; refus du consentement = pubs NON personnalisées au même rythme
  (« limited ads » de Google), seul le Pack Prestige les supprime (0.31.2) ; « coup de pouce » facultatif : 1 ou 2 pubs au plus par achat** (règles codées et testées dans `src/domain/pub.js` ; rien de réel tant que `PUB.active = false`).
- **Identifiant d'application Google Play** : `fr.jsgames.<nom-du-jeu>` pour tous les jeux publiés (décision de Jack du
  28/12/2026) ; à fixer avant la toute première publication, il ne change plus ensuite. À neuf ! : `fr.jsgames.aneuf`
  (l'APK de bêta garde `io.github.scuillerjackoss.aneuf`, voir `scripts/identifiants-appli.js`).
- Les documents de travail vivent dans `docs/`.
