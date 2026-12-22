# À neuf ! — V1 (0.1.0) : cahier des charges

Date : 21-22/12/2026. Sources : prototype CodePen de Jack (`docs/origine/codepen/`, base gardée), reconstruction GPT
(idées reprises : paliers d’outils, commandes générées, avant/après, collection), plan PDF de Jack (P0/P1/P2, GO/NO GO).
Décision de Jack : 15 à 20 objets TRÈS beaux au lancement, puis des mises à jour (objectif 100+ dans l’année).

## Plan de la V1
1. Socle PWA (comme ARKEN) : sans compilation, chemins relatifs (`/a/`), manifeste, service worker, `build.js`,
   tests `node --test`, workflows Tests / Déployer la bêta / APK de bêta, CLAUDE.md, fiche de rentabilité.
2. Moteur repris du code de Jack, rendu paramétrable (un objet = une fiche), migration de sa sauvegarde.
3. Sensations : mousse, gouttes, particules, traînées humides, reflet « propre », sons par outil, vibration, avant/après.
4. 8 à 10 objets pilotes très soignés, 6 familles de matières.
5. Progression : commandes guidées puis générées, bilan, pièces, magasin 3 paliers, tutoriel jouable.

## Décisions prises (à valider par Jack en bêta)
- **Moteur de Jack conservé** : mêmes 5 gestes, même grille 400 × 300 en cellules de 5 px, mêmes seuils de validation,
  même calcul de note et d’acceptation (satisfaction ≥ 88 %), même prime d’ordre (4 pièces), mêmes réglages
  d’outils (index 0 et 1 = valeurs finales du CodePen). Ajouts : 3e palier « Expert », étoiles (94 % = 2★, 98 % = 3★),
  pourboire aux 3 étoiles (15 % du prix), « 100 % » affiché seulement quand l’objet est réellement prêt.
- **Matières** (`src/domain/matieres.js`) : tissu, peluche, fibre, laine, cuir, bois, métal, plastique, verre. Chacune règle
  le frottement, l’eau absorbée, la fragilité et la **ténacité** (le métal perd 45 % d’efficacité sans produit).
  Les textiles et le verre/plastique ne s’aspirent pas.
- **10 objets pilotes** : paillasson, coussin, tapis, doudou lapin, ourson (silhouettes et foyers de Jack, redessinés),
  canard de bain (plastique), théière en cuivre (métal), botte (cuir), coffret (bois), carafe (verre).
  Les 5 autres objets du prototype (gant, bonnet, sac, chausson, trousse) sont gardés dans `docs/objets-a-venir.md`.
- **Commandes** : 8 guidées (1 objet, puis 2), puis générées par graine ; chaque nouvel objet est la vedette de sa
  première commande ; tous les objets apparaissent avant la commande 40 ; pas de fin à 100 commandes.
- **Sauvegarde** : nouvelle clé `a-neuf-sauvegarde-v2` (compacte). L’ancienne `a-neuf-atelier-v1` est relue une fois :
  pièces, numéro de commande, matériel acheté/équipé, son. Elle n’est jamais effacée. Seule perte assumée :
  un nettoyage EN COURS dans le prototype repart sale (les objets de la commande ont changé).
  Une sauvegarde illisible est copiée dans `a-neuf-sauvegarde-v2-secours` avant toute réécriture.
- **Prix Expert** 220 à 280 pièces (simulation : tout l’Expert vers la 35e commande).
- **Orientation libre** : portrait ET paysage (mise en page dédiée au paysage).
- **Pub** : aucune dans la V1 ; règles du studio codées et testées (`src/domain/pub.js`, `PUB.active = false`),
  emplacement prévu dans le bilan (`#emplacement-pub`, caché, mode test).

## Réalisé (V1 0.1.0)
- Socle complet : `index.html`, `styles.css`, `sw.js` (hors ligne, cache versionné), `manifest.webmanifest`, icônes
  générées depuis le dessin du canard (`tools/icones.py`), `offline.html`, `scripts/build.js`, `capacitor.config.json`
  (`io.github.scuillerjackoss.aneuf`), `scripts/apk-beta-config.js` (APK qui charge https://scuillerjack-oss.github.io/a/),
  `scripts/android-prepare.js`, clé de bêta publique `android-debug/aneuf-debug.keystore`, ressources Android.
- Workflows : `tests.yml`, `deploy.yml` (GitHub Pages), `android-apk.yml` (release « beta »). L’AAB viendra plus tard.
- Domaine sans DOM (`src/domain/`) : lecture des silhouettes SVG sans navigateur (`geometrie.js`, trous pair-impair),
  surface, matières, outils 3 paliers, objets, commandes, partie/économie, sauvegarde + migration, règles de pub.
- Présentation : établi en planches, 10 dessins détaillés (textures procédurales : fibres, tissage, grain de cuir,
  veines du bois, métal brossé, verre avec réfraction), saleté douce et marbrée, voile de poussière, grains, mousse
  en bulles, humidité qui assombrit, gouttelettes ; particules par outil (poussière aspirée, brume, bulles et éclats,
  gouttes, souffle, étincelles « propre »), balayage brillant quand l’objet est à neuf ; outils dessinés (3 paliers),
  jet du nettoyeur haute pression ; sons synthétisés par outil + sons d’interface ; vibration facultative.
- Gestes : capture du pointeur, points intermédiaires + interpolation tous les 4 px, arrêt propre (annulation,
  perte de focus, appli en arrière-plan), clavier (flèches + Espace).
- Écrans : titre, atelier, bilan avec étoiles et **avant/après à faire glisser**, magasin (5 outils × 3 paliers, force,
  rayon, effet, prix, « Il manque N », pas de double achat, rééquipement gratuit), collection, réglages
  (son, volume, vibration, qualité auto/haute/réduite), tutoriel jouable sur la 1re commande (passable).
- Qualité réduite automatique si le rendu descend sous ~38 images/s pendant un geste.
- Tests : 33 tests `node --test` (moteur, chaque objet nettoyable à 100 % avec le matériel de départ, économie,
  sauvegarde, migration, pub, socle). Parcours Playwright `tools/parcours.py` vert en portrait 412×915 ET paysage
  915×412 : tutoriel, nettoyage au doigt (vrais événements tactiles) jusqu’à 100 %, livraison, 2e commande, achat,
  rechargement. Captures : `docs/assets/`.

## Reste à faire (prochaines versions)
- Objets 11 à 20 (dont les 5 de `docs/objets-a-venir.md`) au même niveau de dessin.
- Mesure réelle des performances sur le téléphone de Jack (Xiaomi) : le 60 FPS n’est pas prouvé sans mesure réelle.
- Musique originale facultative ; usage des pièces après l’Expert (décoration de l’atelier, objets rares) ;
  commandes VIP ; défis.
- AAB Google Play (workflow + clé d’importation dans les secrets), politique de confidentialité, fiche Play.
- Pub récompensée et « Sans pub » : seulement avec l’accord écrit de Jack, après la fiche de rentabilité à jour.

## Reprise (si une session est coupée)
- Tout est dans le dépôt : `npm test`, puis `python3 -m http.server 8765` et `python3 -I tools/parcours.py`.
- Repartir de la section « Reste à faire » ; un objet = une fiche + un dessin (voir CLAUDE.md, « Technique »).

## Réalisé — 0.1.1 et 0.1.2
- **0.1.1** : `deploy.yml` corrigé (ligne YAML invalide, le déploiement ne démarrait pas), activation de Pages par
  `actions/configure-pages`, test anti-régression sur tous les workflows.
- **0.1.2 (relecture indépendante)** : la sauvegarde ne repart plus jamais à 0 après une mise à jour du contenu.
  Seul le cœur est exigé (numéro, pièces, matériel, collection, stats, tutoriel, réglages). Si la commande en cours ne
  se reconstruit plus (objet ajouté au catalogue, silhouette retouchée, commandes guidées modifiées), elle est
  reprise avec ses objets d'origine si possible, sinon recréée ; une copie exacte de l'ancienne sauvegarde est gardée.
  3 copies de secours tournantes et horodatées (`a-neuf-sauvegarde-v2-secours-1..3`).
  Service worker : réseau d'abord, mais au plus 3 s avant de servir le cache. Tests : scénario « commande 20,
  500 pièces, ajout d'un objet debloque:14 » et « silhouette retouchée ».

## Réalisé — 0.2.0
- **Robustesse (relecture)** : `Object.hasOwn` pour les ids d'objets, aucune exception ne sort du chargement
  (stockage corrompu, `__proto__`, stockage qui lève des erreurs : toujours une partie jouable, jamais d'écran noir) ;
  réglages, statistiques, bilan et atelier validés champ par champ ; si la copie de secours ne peut pas être écrite
  (stockage plein), l'ancienne sauvegarde n'est **pas** écrasée (jeu en mémoire, message au joueur) ; l'ancienne
  copie unique `a-neuf-sauvegarde-v2-secours` (0.1.0) est encore lue.
- **Service worker** : fichiers du jeu servis depuis le cache de LEUR version (pré-chargés sans cache HTTP) ;
  pages réseau d'abord avec 3 s maximum ; une page d'une autre version n'est jamais mélangée aux anciens fichiers :
  la nouvelle version s'installe et s'ouvre au lancement suivant (ou tout de suite si le joueur est sur l'écran titre).
  Vérifié dans Chromium : version A servie → déploiement B → la page reste A (cohérente) → rechargement : B → hors ligne : B.
- **Objets 11 à 15** (dessins détaillés) : basket en toile (tissu, avec aspiration), valise rétro (plastique moulé,
  étiquettes de voyage), sac à dos (le sac du prototype de Jack, redessiné), arrosoir en zinc (métal galvanisé,
  rouille), vase en céramique émaillée (nouvelle matière **céramique**). Débloqués aux commandes 15, 17, 19, 21, 23.
  Chacun nettoyable à 100 % avec le matériel de base (test sur 2 graines). Catalogue : **15 objets**.
- **Économie après l'Expert** : 5 améliorations d'atelier (lampe, plante, râtelier à outils, radio, plaque en laiton ;
  300 à 800 pièces) visibles sur l'établi et +4 % de pièces chacune (porté à +10 % en 0.2.1). Simulation : Expert complet commande 35,
  atelier complet commande 73. Rien de payant. L'étiquette du nom de l'objet s'estompe pour laisser voir le décor.
- Tests : 44 tests ; parcours Playwright portrait + paysage avec achat des améliorations.
  Captures : `docs/assets/objets-15-salis.jpg`, `objets-15-propres.jpg`, `*-10-magasin-atelier.jpg`, `*-11-atelier-decore.jpg`.

## Réalisé — 0.2.1 (relecture de la PR #3)
- Décor : radio rentrée dans l'établi (x ≈ 340), plaque « À NEUF ! » déplacée en haut au centre, hors de la zone
  de l'étiquette du nom d'objet. Vérifié en portrait et en paysage.
- **Améliorations d'atelier rendues sensibles** (choix) : **+10 % de pièces chacune** (+50 % atelier complet) et prix
  baissés : 200 / 260 / 320 / 400 / 480 (1 660 au total). Simulation (joueur parfait) : Expert complet commande 35,
  atelier complet commande 58 ; bonus de +17 pièces à la commande 50, +40 à la commande 70 (≈ 120 pièces par commande).
  Pas d'inflation absurde : le gain par commande passe d'environ 80 à 120, sans effet sur les prix du matériel déjà acheté.
  Au-delà de la commande 58, les pièces s'accumulent à nouveau : prochains contenus (objets rares, défis).
- **Découverte des nouveaux objets** : tout objet débloqué que le joueur n'a jamais restauré devient la vedette de sa
  prochaine commande générée (« Commande N · nouvel objet ! »), même pour un joueur déjà au-delà des commandes 15-23
  (mise à jour de contenu, partie reprise du prototype). Commande toujours reproductible (elle dépend du numéro et
  de la collection) ; la sauvegarde la reconstruit avec la même collection.

## Réalisé — 0.3.0
- **Objets 16 à 20** (catalogue : **20 objets**) : gant en cuir, bonnet en laine, chausson fourré (silhouettes et
  foyers du prototype de Jack, redessinés), guitare en bois et lampe de bureau en laiton (nouveaux). Débloqués aux
  commandes 25, 27, 29, 31, 33. Tous nettoyables à 100 % avec le matériel de base (test sur 2 graines).
- **Objets rares (P2 léger)** : à partir de la commande 50, environ 1 commande générée sur 8 contient une
  **édition dorée** d'un de ses objets (même nettoyage, prime ×2 sur cet objet). Livrée et acceptée, elle devient un
  trophée « ✦ » dans la collection (vignette dorée). Aucun nouveau système : un champ `rare` sur la commande.
- **Plante de l'établi** déplacée en bas à gauche (hors de la zone de l'étiquette), outils décalés à côté.
- **Compteur de performance caché** : ajouter `?fps=1` à l'adresse, OU appuyer 5 fois sur la ligne « Version… » des
  réglages (pratique dans l'APK, réglage gardé). Affiche images/s, pire image, temps de rendu, qualité, densité d'écran.
- **Correctif (relecture 0.2.1)** : une sauvegarde 0.2.0 reprise en pleine commande garde ses objets d'origine ;
  l'en-tête « nouvel objet ! » et le prix suivent désormais les objets réellement sur l'établi (`commandeEnCours`).
- Tests : 49 ; parcours Playwright portrait + paysage (avec compteur FPS). Captures : `docs/assets/objets-20-salis.jpg`,
  `objets-20-propres.jpg`, `objets-20-editions-dorees.jpg`.

## Reste à faire (mis à jour 0.3.0)
- Mesure réelle sur le Xiaomi de Jack avec le compteur (`?fps=1` ou 5 appuis sur la version).
- Musique facultative ; AAB Google Play (clé d'importation dans les secrets) ; politique de confidentialité ; fiche Play.
- Contenu P2 suivant : défis, commandes VIP, nouveaux objets par mise à jour.

## Reste à faire (mis à jour 0.2.0)
- Objets 16 à 20 (gant, bonnet, chausson, trousse de `docs/objets-a-venir.md`, + un objet bois ou cuir).
- Mesure réelle des performances sur le Xiaomi de Jack ; musique facultative ; AAB Google Play ; fiche Play.
