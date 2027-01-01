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
  (`io.github.scuillerjackoss.aneuf` ; AAB Google Play : `fr.jsgames.aneuf` depuis la 0.16.3), `scripts/apk-beta-config.js` (APK qui charge https://scuillerjack-oss.github.io/A/ depuis la 0.4.2),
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

## Réalisé — 0.4.0 (préparation Google Play, rien de payant)
- **Workflow « AAB Google Play »** (`.github/workflows/android-aab.yml`, adapté d'ARKEN) : jeu **embarqué** (pas de
  chargement depuis le site), build sans la mention « BÊTA », targetSdk vérifié ≥ 35 (Capacitor 8 : 36, vérifié en
  générant le projet Android), versionCode = 10000 + exécution. Signé avec la clé d'importation **seulement** si les
  4 secrets `PLAY_UPLOAD_*` existent ; sinon AAB **non signé** déposé en artefact du workflow (contrôle).
  Publication dans la pré-version « play » seulement si signé et sur `main`.
- **Politique de confidentialité** : `docs/politique-confidentialite.md` + page publiée `privacy.html`
  (générée par `tools/privacy.py`) : aucune donnée collectée, sauvegarde locale, pas de compte ; section pub/achats
  à compléter le jour où Jack les activera. **E-mail de contact à compléter par Jack.**
- **Fiche Play** : `docs/fiche-play-store.md` (nom, description courte de 80 caractères, description longue,
  catégorie Simulation, questionnaire de classification → PEGI 3, sécurité des données, liste des visuels exigés).
- **Visuels boutique** (`tools/captures-play.py`) : 6 captures portrait 1080 × 1920 (`docs/assets/play-1…6-*.png`),
  image de présentation 1024 × 500 (`presentation-1024x500.png`), icône 512 × 512 (`icone-512.png`) ; l'icône de
  lancement adaptative Android (fond noyer + canard) était déjà en place (`android-res/`).
- Retouches : `?fps=1` n'est plus enregistré (affichage ponctuel ; les 5 appuis sur « Version » restent enregistrés) ;
  le compteur d'appuis se remet à zéro après 3 s ; éditions dorées : couleurs d'origine retirées avant la dorure
  (basket entièrement dorée), objets sombres éclaircis (vase) ; message « Tout est à neuf ! » à la fin du nettoyage.
- Fiche de rentabilité refaite pour le modèle « vidéo récompensée facultative + Sans pub » (non activés).

## Réalisé — 0.4.1
- PR #1 à #5 fusionnées dans `main` avec l'accord de Jack (a99eb44).
- E-mail de contact `scuillerjack@gmail.com` dans la politique de confidentialité (md + `privacy.html`) et la fiche Play.
- Adresse de la politique : https://scuillerjack-oss.github.io/a/privacy.html (même base que l'APK de bêta ;
  à confirmer au premier déploiement réussi du site). Test de cohérence ajouté.
- « Déployer la bêta » : si GitHub Pages n'est pas activé, message clair dans le log et le résumé
  (Settings → Pages → Source : GitHub Actions, puis relancer). Le jeton du workflow ne peut pas l'activer lui-même.
- Visuels : éditions dorées sans zones blanches (basket), image de présentation sans lampe coupée,
  capture `play-6-collection` plus variée (notes et nombres différents, édition dorée visible) ;
  fiche de rentabilité : seuils précisés « net avant cotisations URSSAF ».

## Réalisé — 0.4.2
- GitHub Pages activé par Jack ; GitHub publie le site sous **https://scuillerjack-oss.github.io/A/** (nom réel du
  dépôt, avec majuscule). `BETA_URL` de l'APK, URL de la politique (https://scuillerjack-oss.github.io/A/privacy.html),
  fiche Play, README, CLAUDE.md et workflows alignés ; le jeu lui-même n'utilise que des chemins relatifs (aucun `/a/` en dur).

## Réalisé — 0.5.0 (premiers retours de Jack sur son Xiaomi)
- **Sons refaits** : aspirateur = vrai moteur (souffle + grondement + moteur en dents de scie avec vibrato) ;
  produit = « pschitt » court de pulvérisateur, répété toutes les ~0,23 s tant que le doigt bouge ; brosse = frottement
  continu tant que le doigt bouge sur l'objet, plus fort sur une tache (avant : coupé dès qu'il n'y avait rien à retirer) ;
  haute pression = sifflement de jet + éclaboussures. Tous les sons tenus s'arrêtent quand le doigt s'arrête ou sort de l'objet.
- **Coin inatteignable du paillasson** : côté règles, toutes les cellules étaient atteignables (nouveau test
  `tests/atteignable.test.js` : chaque cellule de chaque objet, avec chaque outil de départ, doigt dans l'écran).
  La cause était visuelle : l'agrandissement lissé des cartes (mousse, eau, taches) fondait le bord vers la transparence,
  les coins paraissaient jamais couverts. Les cartes recopient maintenant leurs voisins hors de l'objet.
- **Objets bien plus sales** (les 20) : crasse de fond irrégulière sur tout l'objet, foyers 15 % plus étendus et plus
  denses ; une passe de brosse suffit toujours (tests : 100 % avec le matériel de base, durée bornée).
  Capture : `docs/assets/avant-apres-0.5.0.jpg` (tapis, coussin, canard, guitare).
- **« Essuyer » remplacé par le nettoyeur haute pression** (identifiant `rincer` inchangé, même place : après Frotter,
  avant Sécher) : nom « Haute pression », pistolet à jet aux 3 paliers, jet d'eau en éventail, éclaboussures et gouttes,
  son de jet. Magasin : Nettoyeur compact / pro / expert (index de matériel inchangés : sauvegardes intactes).
- **Fluidité** : interrupteur « Afficher la fluidité (FPS) — bêta » dans les réglages (en plus des 5 appuis) ;
  **retiré du build Google Play** (ni interrupteur, ni 5 appuis, ni `?fps=1` ; test qui le vérifie).
- **Mises à jour de l'APK** : service worker enregistré avec `updateViaCache: "none"` et vérifié à chaque lancement ;
  la nouvelle version s'installe et l'écran titre se recharge tout seul.

## Réalisé — 0.5.1 (relecture de la 0.5.0)
- Textes : l'aide de Sécher parle de mousse « rincée » ; fiche Play et README sans « essuyer » ; test qui interdit
  tout reste d'« essuyer » dans les textes visibles (identifiants internes de sauvegarde inchangés).
- `docs/assets/avant-apres.jpg` refait (sans la démonstration mousse/eau sur le tapis qui ressemblait à un bug) ;
  la démonstration est retirée de `tools/apercu-objets.html`.
- Audio : `moduler()` limité à ~30 automatisations par seconde, seulement si le volume visé change (test).
- Crasse de fond plus organique : plaques + marbrure fine + traînées dans les règles, texture de saleté en pleine
  résolution avec grain, mouchetures et coulures (fini le voile gris flou). Même intensité maximale : nettoyage
  toujours aussi rapide (tests).

## Réalisé — 0.6.0 (retours bêta de Jack du 22/12, 20 h)
- **Haute pression** : le doigt tient le PISTOLET ; le jet part de la buse vers un point d'impact 55 px au-dessus
  (`DECALAGE_IMPACT`, `pointImpact()` dans `src/domain/outils.js`), où se fait le nettoyage. Près du bas de l'écran le
  décalage se réduit jusqu'à 0 : tout reste atteignable (test `tests/atteignable.test.js` mis à jour). Les autres outils
  n'ont pas été décalés (pas naturel pour une brosse ou un aspirateur).
- **Crasse franchement sale et propre à chaque matière** : crasse de fond plus épaisse, foyers plus denses ;
  boue séchée craquelée (textiles, fibres), graisse avec auréoles de café et de vin et traces de doigts (cuir,
  plastique), rouille piquée (métal), calcaire avec auréoles de gouttes (verre, céramique), moisissure (bois),
  poussière feutrée plus dense sur les textiles, **toiles d'araignée** sur les vieux objets (elles partent avec la
  poussière). Durée : +7,6 % de traits sur les 20 objets de la 0.5.1 (test : ≤ +15 %).
- **Paliers ressentis** : la quantité retirée par passage est normalisée (`INTENSITE`) : la crasse épaisse demande
  plusieurs passages au matériel de base, moins au Pro, un à l'Expert. Mesure (robot, 25 objets × 3) : Pro −30 %,
  Expert −49 % de traits (test). Retour : jet plus large et plus dense, son plus fort, plus de particules, brosse qui
  vibre plus fort au palier supérieur.
- **Crasse incrustée (tenace)**, pilotée par un SEUL paramètre `niveauDifficulte` (`src/domain/commandes.js`) :
  niveau 0 jusqu'à la commande 9, 1 (Brosse pro requise) dès la commande 10, 2 (Brosse Expert parfois) dès la 22.
  La première commande de chaque niveau en contient une, puis ~1 sur 4. Jamais dans les commandes guidées.
  Matériel trop faible : l'objet plafonne vers 60-70 % ; message bienveillant « Cette crasse est trop incrustée pour
  ta Brosse souple. Il te faut au moins : Brosse textile (Pro)… » avec boutons **Magasin** et **Reporter la commande**
  (sans pénalité). Le client prévient dans l'en-tête (« ⚠ tache incrustée ») et à l'ouverture.
  Garantie testée : le joueur « strict nécessaire » a toujours de quoi acheter l'outil requis ; sinon il reporte.
  Économie recalée : matériel Pro 110-130 pièces (premier achat Pro vers la commande 5-8).
  **0.7.0** : le niveau d'atelier deviendra la source principale de `niveauDifficulte` (cabane = crasse légère sans
  tenaces ; chaque agrandissement = crasse plus incrustée, objets plus chers, outil requis plus élevé) ; le joueur
  choisit quand agrandir, donc quand ça se durcit ; jamais de blocage sans issue.
- **Toutes les étapes pour tous les objets** : tous s'aspirent (poussière, miettes, poils…) ; une commande en cours
  d'une ancienne version se recharge proprement (aspiration considérée faite).
- **5 objets de plus (25)** : trousse d'écolier (prototype de Jack), jante chromée (trous entre les rayons),
  casque de moto laqué, tableau ancien au cadre doré (le paysage réapparaît), fauteuil en rotin. Débloqués aux
  commandes 35, 37, 39, 41, 43. Chacun nettoyable à 100 % avec le matériel de base (hors commandes tenaces).

## Audit de cohérence 0.6.0 (chaque point a son test dans `tests/coherence.test.js`, sauf mention)
1. **« 100 % » forcé dès que les étapes étaient validées** (il restait jusqu'à 8 % de taches) : c'est ce qui donnait
   l'impression que le séchoir nettoyait. Corrigé : le pourcentage = saleté réellement retirée ; seuils resserrés ;
   « Quelques taches oubliées » signalé (test 5, 6).
2. Le séchoir ne retire que l'humidité, jamais de saleté (test 1).
3. Le produit seul ne retire aucune tache (test 2).
4. La haute pression rince la mousse et **mouille aussi** la surface (c'est un jet d'eau : avant, elle ne mouillait
  que là où il y avait de la mousse) ; elle ne retire ni taches ni poussière (test 3).
5. L'aspirateur ne retire que la poussière, la brosse que les taches (test 4).
6. Sauter le rinçage laisse la mousse : commande refusée, problème affiché (test 7).
7. Un outil n'agit que dans son rayon autour du point d'impact (test 8) ; le cercle affiché est au point d'impact.
8. Pièces, note et étoiles cohérentes : refusée = 0 pièce ; acceptée ≥ prix ; 3 étoiles ⇒ satisfaction ≥ 98 (test 9).
9. Objets sans aspiration alors que tous ont de la poussière visible (test `moteur.test.js`).
10. Message « Rien à frotter ici » trompeur quand la brosse bute sur une crasse incrustée : remplacé par le message
   d'incrustation (vérifié dans le navigateur).

## Réalisé — 0.7.0 (décisions de Jack du 22/12, 20 h 18)
- **Pub imposée** (règle codée et testée, `src/domain/pub.js`) : au bilan, toutes les 3 commandes dès la 5e, ≥ 3 min
  d'écart ; jamais pendant un geste, dans le tutoriel, après refus, ni pour « Sans pub ». En bêta : emplacement de TEST
  (écran « Publicité — mode test » 5 s). Rien de réel (`PUB.active = false`) ; AUCUN emplacement de test dans l'AAB.
- **Pubs récompensées (test)** : « ×2 sur le gain de cette commande » au bilan (une fois) ; « +30 pièces » dans le magasin,
  5 fois par jour, proposé quand il manque jusqu'à 120 pièces pour un outil.
- **« Sans pub » 2,99 €** : interrupteur de TEST dans les réglages (bêta seulement, aucun paiement).
- **Agrandir l'atelier** (bouton 🏠) : dézoom animé sur la rue ; 5 niveaux dessinés (cabane, maisonnette, boutique,
  atelier de quartier, grande enseigne) ; 250 / 600 / 1 200 / 2 200 pièces ; commandes payées ×1,3 à ×2,5, un objet de
  plus par commande dès la boutique, crasse plus épaisse à chaque niveau (`CRASSE_PAR_NIVEAU`).
  **La difficulté (crasse incrustée) vient maintenant du niveau de boutique** : cabane = jamais ; maisonnette/boutique =
  Brosse pro ; atelier de quartier/grande enseigne = Expert parfois. Le numéro de commande ne joue qu'un rôle mineur.
  Décision prise à la création de chaque commande et enregistrée. **Garantie** : la première crasse d'un palier
  n'apparaît que si l'outil est possédé ou achetable ; ensuite, report sans pénalité toujours possible. L'écran de la rue
  prévient avant d'agrandir (« il te faudra une Brosse textile (Pro) »). Simulation : le joueur « strict nécessaire »
  atteint la grande enseigne sans jamais être bloqué (test).
- **Rétention** (bouton 📋) : commande du jour (+50 % sur la 1re commande réussie du jour) et 3 missions par jour
  (restaurer des objets d'une matière, 3 étoiles, livrer des commandes…), récompenses en pièces. Tout reste sur le téléphone.
- Pour l'équipe « OBJETS » : `src/domain/variantes-salissure.js` (variantes de salissure par objet et par niveau) et
  champ de fiche `atelierMin` (niveau de boutique minimal pour recevoir un objet).
- Fiche de rentabilité refaite (3 profils de joueurs, prévision selon les téléchargements).

## Réalisé — 0.7.1 (relecture de la 0.7.0)
- BLOQUANT corrigé : la pub de test s'affiche immédiatement au bilan (plus de minuterie de 1,5 s qui pouvait la faire
  tomber pendant un geste de la commande suivante) ; elle n'est comptée (`derniereMs`) que si elle s'affiche vraiment
  (`peutAfficherMaintenant`, test + étape du parcours Playwright).
- Missions : jamais de nouveau journal pour une date antérieure ou égale au dernier jour vu (horloge remise en arrière).
- ×2 du bilan : double le gain de la commande, pas le bonus « commande du jour ».
- Message « crasse incrustée » placé en haut de l'établi et repliable (bouton « Réduire »).
- Parcours Playwright : rue et agrandissement, missions, pub de test au bilan de la 5e commande.
- **Pour plus tard (prochain lot)** : en fin de partie (grande enseigne + tout le matériel + atelier complet), les pièces
  n'ont plus d'usage : prévoir objets rares à collectionner, événements à thème, défis, décorations supplémentaires.

## Réalisé — 0.8.0 (équipe OBJETS : lot 2 + versions plus sales par niveau, décision de Jack du 22/12)
Branche `mission/objets-lot2` (contient `mission/v0.7.0`, intégrée par merge). Ajouts dans de NOUVEAUX fichiers,
branchés par une ligne.
- **15 nouveaux objets (26 à 40)** — `src/domain/objets-lot2.js` (fiches) + `src/presentation/rendu/objets-lot2.js`
  (un dessin dédié chacun). Niveau de boutique minimal par le champ `atelierMin` de la 0.7.0 (3 objets par niveau, plus
  chers à chaque niveau) ; `debloque` s'applique en plus (un niveau atteint plus tard → règle de découverte).
  | Boutique | Objets (matière, valeur, commande de déblocage) |
  |---|---|
  | 1 cabane | poêle en fonte (métal, 17, 44), ballon en cuir lacé (cuir, 16, 46), tirelire cochon (céramique, 17, 48) |
  | 2 maisonnette | panier en osier (fibre, 21, 25), lanterne tempête (métal, 22, 27), téléphone à cadran (plastique, 23, 29) |
  | 3 boutique | selle de cheval (cuir, 28, 31), poupée ancienne (tissu, 27, 33), gramophone (métal, 30, 35) |
  | 4 atelier de quartier | malle de voyage (bois, 34, 37), vitrail (verre, 36, 39), trophée en argent (métal, 38, 41) |
  | 5 grande enseigne | tapis persan (laine, 46, 50), jukebox (plastique, 48, 52), pendule Napoléon III (bois, 50, 54) |
  Identifiants (sauvegardes, ne jamais renommer) : `poele`, `ballon`, `tirelire`, `panier`, `lanterne`, `telephone`,
  `selle`, `poupee`, `gramophone`, `malle`, `vitrail`, `trophee`, `persan`, `jukebox`, `horloge`.
  (Mon « casque de moto » a été remplacé par le téléphone : la 0.6.0 avait déjà un objet `casque`.) Éditions dorées OK.
- **Versions plus sales des 40 objets, niveaux 1 à 5** — `src/domain/salissures-niveaux.js`, uniquement des données,
  ENREGISTRÉES comme variantes de la 0.7.0 (`variantes-salissure.js`) au chargement : utilisées par
  `creerSurface(…, { niveau })` avec le niveau de boutique, sans autre branchement. Contenu : `NIVEAUX_SALISSURE`
  (1 à 4 foyers de taches en plus, plus larges et denses ; crasse de fond = même progression que `CRASSE_PAR_NIVEAU` ;
  ténacité sans produit), `CRASSE_PAR_MATIERE` / `CRASSE_PAR_OBJET` (boue séchée, graisse, rouille, calcaire,
  moisi, suie, vert-de-gris, goudron), `FOYERS_SUP` (4 foyers placés pour chacun des 40 objets ; repli automatique pour
  un futur objet). Format des variantes étendu (facultatif) : `salete`, `tenacite`, `frottement` (3 lignes dans
  `surface.js`). Couleurs des nouvelles crasses : `src/presentation/rendu/salissures-lot2.js` (`moisi` = celui de la 0.7.0).
- **Tests** (`tests/lot2.test.js`, 8 tests ; robot « jusqu'à 100 % » `tests/helpers/robot-a100.js`) : 15 objets avec
  dessin et `atelierMin`, silhouettes dans le cadre, 100 % au matériel de base ; chaque objet × chaque niveau à 100 % avec
  le matériel conseillé ET au matériel de base (< 60 balayages) ; niveau n+1 toujours plus sale ; niveau 1 identique ;
  variantes enregistrées ; données complètes. Les tests existants couvrent aussi les nouveaux objets (recoins
  atteignables par chaque outil). `partie.test.js` : catalogue vérifié à la cabane ET à la grande enseigne.
- **Captures** : `docs/assets/objets-lot2-propres.jpg`, `objets-lot2-salis.jpg`, `objets-niveaux-1-a-5.jpg`.
  Aperçu : `tools/apercu-objets.html?lot=2`, `?niveau=3`, `?niveaux=tapis,theiere&col=5`.
- **Parcours réel** : `tools/parcours-lot2.py` (sauvegarde de test `tools/sauvegarde-essai.mjs NUMERO BOUTIQUE`) ouvre
  la commande de chaque nouvel objet au bon niveau de boutique, le nettoie au doigt jusqu'à 100 %, livre une commande
  complète, portrait et paysage.
- Reste : régler l'économie avec les nouvelles valeurs (simulation), relecture indépendante.

## Réalisé — 0.9.0 (anglais, musique, tutoriel des nouveautés, relecture 0.8.0, puits de pièces, consentement pub)
Branche `mission/v0.9.0` (depuis `main` 0.8.0, ce5ad66).
- **Anglais** : module de traduction `src/domain/i18n.js` (pur, testé sous Node) + `textes-fr.js` / `textes-en.js`.
  Langue = celle du téléphone (français si `navigator.languages[0]` commence par « fr », anglais sinon) ou choix dans les
  réglages (« Automatique / Français / English », enregistré : `reglages.langue`). Tout est traduit : interface
  (`data-i18n` / `data-i18n-aria` dans `index.html`, `t()` dans `app.js`), 40 objets et leurs histoires, matières, outils,
  matériel, niveaux d’atelier, améliorations, décorations, missions (texte refait depuis leur type), problèmes relevés au
  bilan (`traduireProbleme`), tutoriel, messages, pubs de test. Les données françaises restent dans leurs fiches (source
  unique) ; l’anglais est rangé par identifiant (`DONNEES_EN`). Le paillasson dit « WELCOME » en anglais ; les autres
  inscriptions peintes (« FONTE N°24 », « PARIS »…) sont du décor d’époque, gardées.
  Tests (`tests/i18n.test.js`) : mêmes clés et paramètres dans les 2 langues ; toutes les données traduites ; pas de
  français oublié dans l’anglais ; **aucun texte visible en dur** dans `index.html` (chaque texte et aria-label a sa clé)
  ni dans `app.js` / `scene.js` (détecteur de littéraux, lui-même testé) ; fiche Play anglaise (titre 23/30, courte 75/80,
  longue < 4 000) ; `privacy.html` bilingue (ancre `#en`, source `docs/privacy-policy-en.md`, `tools/privacy.py`).
- **Musique d’ambiance originale** (`src/presentation/musique.js`) : générée en direct (WebAudio), aucun fichier. 3 ambiances
  qui suivent le niveau d’atelier : cabane (guitare pincée sur nappe, 70 bpm), maisonnette/boutique (piano électrique
  lo-fi balancé + balais, 80 bpm), atelier de quartier/grande enseigne (cloche douce, petite basse, balais, 90 bpm).
  Mélodie en pentatonique (jamais de fausse note), une mesure sur 4 qui respire, petit écho chaud. Réglages séparés
  **Musique / volume** et **Bruitages / volume** ; coupée quand l’appli passe en arrière-plan (`visibilitychange`), reprise
  au retour ; change d’ambiance dès l’agrandissement. Tests (partition reproductible, dans la gamme, arrêt en arrière-plan).
- **Tutoriel revu** : la bulle de la haute pression explique le pistolet (« le jet part juste au-dessus ») ; 4 **astuces**
  courtes, une seule fois chacune, avec OK et « Passer les astuces » : haute pression (au 1er choix du pistolet après le
  tutoriel), crasse incrustée (avec le message et le bouton Magasin), agrandir (🏠, dès qu’on a de quoi à la cabane),
  missions (📋, à la 3e commande). Jamais pendant un geste, jamais de pub dedans. Elles servent aussi aux joueurs qui
  avaient fini le tutoriel avant la 0.9.0 (`tutoriel.astuces` dans la sauvegarde).
- **Retouches de la relecture 0.8.0** : (a) la reconstruction de secours d’une commande réapplique `rendreTenace` à son
  objet (test) ; (b) `frottement` vraiment appliqué : ×0,95 / 0,92 / 0,88 / 0,85 aux niveaux 2 à 5 (tests de durée
  toujours verts) ; (c) le type de crasse change à CHAQUE niveau pour les 40 objets (tapis : boue → boue séchée → suie →
  moisi → goudron ; trophée et théière : 5 crasses différentes), ténacité jamais en baisse ; grain de texture tiré du
  nom du type (`graineDuType`, plus de la longueur) ; (d) ligne en double retirée de `tests/partie.test.js` ;
  (e) `tools/parcours-lot2.py` : un seul navigateur (un contexte par objet), attentes réduites, découpable (`--lot 1/3`,
  `--portrait`, `--paysage`) et `--rapide` (densité d’écran 1 : 90 s au lieu de 153 s pour un objet). Joué en 0.9.0 :
  les 15 objets du lot 2 à 100 % au doigt en portrait + 3 commandes livrées (3 lots en parallèle, ≈ 20 min).
- **Puits de pièces : décorations de la rue** (`src/domain/decorations.js`, dessins dans `rendu/rue.js`) : jardinières,
  banc, vélo de livraison, terrasse de café, guirlande lumineuse, lampadaire ancien, chat de l’atelier, fontaine, statue du
  canard doré, plaque « Meilleur atelier de la ville » ; 300 → 3 200 pièces (15 000 au total), débloquées avec le niveau
  d’atelier, achetées depuis l’écran de la rue (🏠), purement décoratives (l’économie ne s’emballe pas), enregistrées
  (`decorations`). Simulation : grande enseigne à la commande 72, toutes les décorations de la 74 à la 108 ; ensuite les
  pièces s’accumulent de nouveau (≈ 500 par commande) → prochain puits avec les événements à thème.
- **Consentement pub (préparation, mode test)** : écran au premier lancement (bêta seulement, bloc retiré de l’AAB) avec
  Accepter / Refuser ; `etat.refusPub` et `etat.consentementPub` réellement posés et enregistrés ; réglage « Publicités
  personnalisées » pour changer d’avis. Refus ⇒ **aucune pub imposée** ; les récompensées (×2, +30 pièces) restent
  proposées par un bouton et ne démarrent que si le joueur appuie (demande explicite), en version non personnalisée —
  conforme à la règle de Jack (« jamais de pub quand le joueur dit non » : là, il dit oui à cette pub) et au RGPD tel
  que Google l’applique. Toujours rien de réel : aucun SDK, `PUB.active = false`.
- Parcours réel (`tools/parcours.py`, portrait + paysage, **en français puis en anglais**) : langue du téléphone,
  consentement accepté (FR) / refusé (EN : aucune pub imposée, ×2 proposé et non personnalisé), musique lancée, coupée en
  arrière-plan et reprise, astuces, décorations, changement de langue dans les réglages gardé au rechargement. Captures :
  `docs/assets/portrait-00-consentement.jpg`, `portrait-12-rue.jpg` (décorations), `portrait-14-reglages.jpg`,
  et en anglais `en-portrait-02-tutoriel.jpg`, `en-portrait-06-magasin.jpg`, `en-paysage-12-rue.jpg`.
- Fiche de rentabilité : section « Marché anglophone » ; fiche Play française mise à jour (40 objets, agrandissement, anglais).

## Réalisé — 0.9.1 (relecture de la 0.9.0)
- BLOQUANT corrigé : musique coupée → appli en arrière-plan → retour → musique réactivée : plus rien ne jouait
  (`suspendue` restait vrai). Au retour au premier plan, `musique.revenir()` sort TOUJOURS de l'état suspendu et ne relance
  que si la musique est activée (test `v090.test.js` + étape du parcours Playwright).
- Décorations de la rue réservées à partir de la **boutique (niveau 3)** pour ne pas détourner les pièces des premiers
  agrandissements (avant : jardinières dès la cabane, banc et vélo dès la maisonnette). La simulation n'en est pas changée
  (le joueur simulé ne décore qu'à la grande enseigne : décorations de la commande 74 à la 108).
- Captures Google Play anglaises : `docs/assets/play-en-1-titre.png` … `play-en-6-collection.png` (1080 × 1920),
  `ANEUF_LOCALE=en python3 -I tools/captures-play.py http://localhost:PORT` (bouton de pub de TEST masqué sur les captures).
- Anglais retouché : « Stain remover » (le nom long débordait de la carte du magasin), « 2 in tips ».

## Réalisé — 0.10.0 (équipe VIDÉOS : générateur de vidéos publicitaires, demande de Jack du 23/12)
- **Mode « tournage » caché** `?tournage=1` (`src/presentation/ui/tournage.js`) : chargé par `app.js` seulement si les
  outils de bêta sont actifs ; **supprimé du build Google Play** (module effacé + retiré du cache `sw.js` de l'AAB par
  `scripts/build.js`). Rien ne change pour le joueur : la page normale ne contient rien du mode tournage, la sauvegarde
  est bloquée en lecture seule pendant un tournage, ni pub ni consentement ni astuce. Il prépare une scène avec les
  vraies fonctions du jeu (objet, niveau de saleté 1-5, matériel, décor), masque l'interface superflue et ajoute un
  calque de montage (textes, doigt stylisé, avant/après en volet, carte de fin). Tests : `tests/tournage.test.js`.
- **Générateur** `tools/videos/generer.py` : pilote le jeu dans Chromium (Playwright), horloge simulée avancée de 1/30 s
  par image (vidéo fluide même sur une machine lente), gestes tactiles réels sur des trajectoires en lacets arrondis,
  captures JPEG envoyées directement à ffmpeg (un MP4 H.264 `veryfast` par plan, collage sans réencodage).
  Vidéo ~30 s, 1080 × 1920, 30 i/s : accroche sur un objet très sale → 2-3 plans (aspirateur, mousse, brosse, haute
  pression) → « À NEUF ! » qui brille → atelier qui passe de la cabane à la grande enseigne (7 sur 10) → avant/après →
  carte de fin « À neuf ! — Bientôt sur Google Play » par défaut (`--appel gratuit` une fois le jeu en ligne). FR et EN.
- **Son** : la musique générative et les bruitages DU JEU, rendus hors ligne (`tools/videos/bande-son.html`, classes
  `Audio` et `Musique` du jeu dans un `OfflineAudioContext`, appels notés pendant le tournage) ; aucun fichier sous licence.
- `python3 -I tools/videos/generer.py --nombre 5 --langue fr` : N vidéos différentes (graine) dans `videos/` (ignoré
  par git) ; 24 accroches FR/EN dans `tools/videos/accroches.json`. Mode d'emploi et conseils : `docs/VIDEOS-PUB.md`.
- Exemples : 3 vidéos FR + 1 EN générées, 3 images clés chacune dans `docs/assets/videos/`.

## Réalisé — 0.10.1 (relecture de la 0.10.0)
- BLOQUANT corrigé : la fin des vidéos vaut maintenant « Bientôt sur Google Play » PAR DÉFAUT (avant, « Gratuit sur
  Google Play » : fausse promesse avant la sortie) ; `--appel gratuit` une fois le jeu en ligne. Test sur la valeur par
  défaut ; vidéo d'exemple `docs/assets/videos/exemple-a-neuf-fr.mp4` régénérée (graine 2029, « Bientôt »).
- La sauvegarde passe en lecture seule AVANT le chargement du module de tournage.
- Le bloc « tournage » d'`app.js` est retiré du build Google Play (balises `/*TOURNAGE*/ … /*/TOURNAGE*/`, comme les blocs BETA).

## Réalisé — 0.31.4 (01/01/2027 au soir, deuxième vidéo de Jack, filmée sur la 0.31.2)
- **Mise à jour** : aussi appliquée au début d'une commande neuve (avant : seulement écran titre ou appli en arrière-plan).
- **Édition dorée** : l'image « avant » du bilan est dorée aussi. **Objets clairs mouillés** : eau plus légère (le mouton blanc reste clair).
- **Magasin** : la carte achetée reste sous le doigt. **Collection** : silhouettes tout de suite, vignettes préparées pendant le bilan.
- **Page de l'atelier en anglais** : ne déborde plus à droite. Missions : le texte ne passe plus sous la croix. Dernières zones : halo uni.

## Réalisé — 0.31.3 (01/01/2027, première vidéo de la grande bêta de Jack)
- **Étape finie = gros ✓ vert** (pastille agrandie qui « saute », ✓ à la place du « 100 % »). Étape laissée en route (cochon à 99 %) : pastille
  orange « ! » qui bat, et un message court une seule fois par étape, au premier coup de doigt de l'outil suivant.
- **Poêle en fonte** : sale, mouillée et sèche se distinguent enfin (crasse terreuse claire, film d'eau clair). Mesuré sur les 130 objets :
  c'était la seule vraiment noire ; les autres gardent leur rendu.
- **Qualité graphique** : une pause du doigt (~1 s) était comptée comme un ralentissement et faisait baisser la qualité à tort. Corrigé. La qualité
  commence en haute ; si le téléphone rame vraiment, elle descend d'un seul cran (« Moyenne »), doigt levé, sans message. Réglages :
  Automatique / Haute / Moyenne / Légère.

## Réalisé — 0.31.2 (nuit du 31/12/2026, refus du consentement)
- **« Refuser » = pubs NON personnalisées, au même rythme** (avant : plus aucune pub imposée, soit un avantage du Pack Prestige offert). Accord de
  Jack après vérification des règles de Google (mode « limited ads » prévu quand le joueur ne consent pas). Texte de la fenêtre corrigé FR et EN.
- Tant que la question n'a pas de réponse : aucune pub imposée. Pubs bonus toujours au choix du joueur. Toujours aucune pub réelle.

## Réalisé — 0.31.1 (31/12/2026, rythme des pubs corrigé par Jack)
- **Pub imposée** : la 1re à la fin de la 4e commande (c'était la 5e), puis toutes les 3 commandes à un objet, toutes les 2 à plusieurs ;
  **plus aucun minimum de minutes**. Toujours au bilan, jamais entre deux objets ni deux commandes de suite ; jamais dans le tutoriel, après un
  refus ou avec le Pack Prestige. Remplace les règles des 29/12 (0.23.0).

## Réalisé — 0.31.0 (nuit du 31/12/2026 : tous les objets sont là, 100 gratuits + 20 Prestige + 10 Saint-Valentin)
- **Lot 7** (81 à 90) : mouton, cactus, toupie, flamant, koala, cerf-volant, chouette en macramé, boîte aux lettres, sacoche, terrarium.
- **Lot 8** (91 à 100) : tortue, phare, lama, épouvantail, carnet de voyage, lampe à lave, montgolfière, télévision, machine à coudre, maison de poupée.
- **Prestige de luxe** (11 à 20, demande de Jack) : escarpin, sac matelassé, lion royal, montre à gousset, paon, yacht, trône, collier, piano, carrosse.
  Le pack est complet : 10 commandes, 20 objets.
- **Saleté plus visible** sur la poêle, le gant, la botte, le ballon, la selle, le blouson et la malle (défaut trouvé par la batterie de la 0.30.0).
- **Audit des décisions de Jack** avant sa grande bêta : décor d'événement qui suit la date même si l'appli reste ouverte à minuit, un seul message à la fois
  (bonus du jour écrit sous le gain), alerte de crasse incrustée entière en paysage, astuce haute pression seulement avec cet outil. Une vraie marque
  écrite sur la malle remplacée (test ajouté). Collection : seules les vignettes visibles sont peintes (100 objets). Politique de confidentialité
  dans les réglages (exigée par Google Play).
- **À juger par Jack** : un très bon joueur a tout acheté vers le 70e objet (les missions paient bien) ; faut-il un but de plus pour la fin ?

## Réalisé — 0.30.0 (31/12/2026, lot 6 : objets 71 à 80, et grande batterie de tests avant la bêta de Jack)
- **10 objets gratuits** (`objets-lot6.js`) : moufles, pichet poule, réveil, pingouin, flacon de parfum, ruche, pieuvre, patin à roulettes, moulin à
  café, sablier ; 5 niveaux de salissure chacun, éparpillés dans l'ordre du jeu (80 objets, 46 commandes). `docs/assets/objets-lot6-*.jpg`.
- **Batteries de tests réutilisables** : `node tools/batterie-objets.mjs` (chaque objet × 5 niveaux × matériel), `tools/batterie-ecran.py`
  (dessin, saleté visible puis disparue, nettoyage au doigt), `tools/batterie-chasse.py` (gestes et enchaînements tordus). À relancer à chaque lot.
- **Bugs corrigés** : double appui (Livrer sautait le bilan, Commande Prestige ouvrait la rue) ; joueur arraché à l'objet qu'il venait de choisir ;
  mémoire des dessins sans limite (267 Mo → 59 Mo) ; ouverture de la collection qui figeait ; objets complexes lents à poser ; progression qui
  sautait en rouvrant en plein rinçage ; paillasson dans la mauvaise langue ; débordements sur petits écrans et en paysage.
- **Résultat** : 100 objets × 5 niveaux × 3 graines avec le matériel de base, celui du niveau et les pires outils : 50 500 vérifications, 0 échec.
- **À juger par Jack** (goût) : crasse peu contrastée sur la poêle niv. 3 et le gant niv. 2 ; lustre long au niv. 1, lampe très rapide.
- Reste : 20 objets gratuits (2 lots), 10 objets Prestige (1 lot).

## Réalisé — 0.29.1 (31/12/2026, règle des événements décidée par Jack)
- **Règle pour tous les événements** (Saint-Valentin, puis Halloween, Noël…) : gratuits, décor à thème, 10 objets de l'événement en plus.
  Contenu total : 100 objets gratuits + 10 par événement + 20 Prestige.
- **Saint-Valentin : du 7 au 16 février** (une semaine avant ; c'était le 1er). Environ 1 objet sur 2 tant que les 10 ne sont pas trouvés.
- **Accessibles à tout moment du jeu** : l'objet de l'événement passe devant un objet du programme, qui vient après. Jeu déjà fini :
  des commandes faites seulement d'objets de l'événement arrivent, puis l'écran de fin revient (testé à 8, 28, 63 et 70 objets).
- **La fin du jeu ne dépend pas des événements** (Jack) : 100 / 100 (120 avec le Pack Prestige) hors événement ; l'écran de fin s'affiche dès
  100 / 100 même pendant un événement, avec un bouton pour continuer l'événement.

- **Trois collections, trois objectifs** (onglets) : le jeu (100/100), l'événement en cours (10/10, année en cours), le Pack Prestige (20/20).
  Hors événement, l'onglet d'un événement ne reste que si le joueur y a déjà des objets.
- **Bouton d'ambiance** (palette, barre du haut), seulement avec le Pack Prestige : une touche = ambiance suivante.

## Réalisé — 0.29.0 (31/12/2026, Pack Prestige en mode test, prix sur 100 objets)
- **Pack Prestige** (3,99 €, achat unique, **aucune vente branchée** : `PRESTIGE.actif = false`, rien d'affiché dans la version Google Play) :
  plus de pub imposée, commandes exclusives de 2 objets avec leur propre collection, 2 ambiances. Règles : `src/domain/prestige.js` ;
  écran : `src/presentation/ui/prestige.js`. Jamais de fenêtre qui s'ouvre seule : magasin, réglages, écran de fin, bilan.
- **Commandes Prestige** : proposées au bilan, elles s'intercalent sans décaler le programme gratuit ni les commandes reportées.
- **10 premiers objets Prestige** (`objets-prestige.js`), 5 niveaux de salissure chacun : `docs/assets/objets-prestige-*.jpg`. Le 2e lot de 10
  s'ajoute À LA SUITE dans `OBJETS_PRESTIGE` (l'ordre donne les commandes).
- **Ambiances** « Atelier de nuit » et « Marbre et or » (validées par Jack) : établi dans `rendu/ambiances.js`, couleurs dans `styles.css`.
- **Prix réglés sur 100 objets** (décision de Jack) : ateliers 300 / 750 / 1 700 / 3 200, outils des ateliers 3 à 5 plus chers, rue 16 450.
- **Bêta** : accès Prestige gratuit (réglages ou bouton « Débloquer »), et 5 boutons sous l'atelier pour essayer n'importe quel niveau
  dans une partie à part (`studio-video.js`), la vraie partie n'est jamais modifiée. Absents de la version Google Play.
- Reste : 30 objets gratuits (3 lots), 10 objets Prestige (1 lot), puis vente réelle (Google Play Billing + restauration d'achat).

## Réalisé — 0.28.1 (31/12/2026, outils de bêta : studio vidéo et Pack Prestige à tester)
- **Studio vidéo** (réglages, bêta seulement) : Jack choisit un niveau d'atelier (1 à 5) et, s'il veut, l'objet ; le jeu ouvre
  une partie à part, avec le matériel de ce niveau et de quoi filmer l'agrandissement suivant. La vraie partie est
  enregistrée juste avant, puis plus rien n'est écrit ; « Revenir à ma partie » recharge le jeu.
  Module `src/presentation/ui/studio-video.js`, retiré du build Google Play (testé).
- **Pack Prestige** : l'interrupteur de test « Sans pub » devient « Pack Prestige — 3,99 € (bêta : gratuit pour tester) ». Pour l'instant il
  retire les pubs imposées ; les 20 objets et les ambiances viendront avec le pack. Aucun paiement branché.
- Décision de Jack : 100 objets gratuits (collection à 100/100) + 20 objets Prestige dans une collection à part.
- Ambiances « Atelier de nuit » et « Marbre et or » : images simulées envoyées à Jack, PAS intégrées (accord attendu).
- Fiche de rentabilité recalculée avec le Pack Prestige.

## Réalisé — 0.28.0 (31/12/2026, lot 5 : objets 61 à 70)
- **10 objets dessinés un par un** (`objets-lot5.js`) : tasse chat, parapluie à pois, plaid au crochet, licorne en peluche, gant de
  boxe, locomotive en bois, manette de jeu, boule à neige, coucou suisse, voiture à pédales. Règle de Jack : jamais plus de 10 d'un coup.
- **5 niveaux de salissure par objet**, choisis selon son histoire (`CRASSE_LOT5`), regardés un par un :
  `docs/assets/objets-lot5-niveaux-1.jpg` et `-2.jpg`.
- **2 outils, seulement là où il y avait un manque** : savon noir (bois et cuir : rien d'idéal en produit avant l'atelier 4) et
  coton-tige géant (bois et recoins : rien d'idéal en frottage avant l'atelier 3). Atelier 2. Dessin, bruitage et effet propres.
- **Prix recalés pour 70 objets / 41 commandes** : ateliers 300 / 650 / 1 200 / 2 000, rue 7 500 ; tout est acheté au 63e objet (90 %).
- **Revenus recalculés sur 100 objets** : ≈ 41 € pour 1 000 joueurs en central (12 € à 109 €), voir `RENTABILITE-A-NEUF.md`.
- Reste : 3 lots de 10 pour arriver à 100 (matières à favoriser : fibre, céramique, verre, laine, peluche).

## Réalisé — 0.27.0 (30/12/2026, plan validé par Jack : « on peut clairement partir là-dessus »)
- **Ordre fixe** (`src/domain/programme.js`) : liste des 60 objets du plus simple au plus précieux et taille de chaque commande
  (36 commandes de 1 à 3 objets). L'atelier ne bloque plus aucun objet et ne change plus leur nombre : il change la saleté,
  les défis (crasse incrustée), le prix payé (×1,5 à ×3) et les outils en vente. `debloque` / `atelierMin` ne servent plus au tirage.
- **Économie terminable** : gains ×4 (`GAIN`), ateliers 300 / 550 / 950 / 1 500, rue 4 500 au total (avant 15 000), missions et coup
  de pouce ajustés. `tests/economie.test.js` : joueur correct (sans pourboire, bonus ni pub), 4 ordres d'achat → tout acheté vers le
  53e objet sur 60. Le test bloque la version si un ajout casse cet équilibre (entre 70 % et 93 % de la partie).
- **Écran de fin** (FR/EN) quand tout est restauré ; « Renettoyer mes objets » facultatif (`tourLibre`). Des objets ajoutés par une
  mise à jour relancent la partie. Éditions dorées dès la 13e commande (environ 1 sur 5).
- Relecture : une commande reportée revient tout de suite quand il ne reste plus rien de neuf (sinon des objets déjà nettoyés
  revenaient en fin de partie) ; « Reporter » masqué pour la toute dernière ; « arrive vers la commande N » suit le joueur.
- Connu : un joueur de la bêta 0.26 au-delà de la 24e commande a gagné ses pièces à l'ancien tarif, il ne pourra pas tout
  acheter avant la fin ; un joueur qui a tout fini ne voyait pas la Saint-Valentin sans « Renettoyer » : corrigé en 0.29.1.
- **Objectif fin janvier : 100 objets** (il en manque 40) : les insérer dans `ORDRE`, dessin + textes FR/EN, puis remonter les prix
  (rue surtout) jusqu'à ce que le test d'économie repasse. 100 objets = environ 56 commandes.

## Réalisé — 0.26.0 (30/12/2026, retours de Jack)
- **Français / English au premier lancement** (écran plein, sous le logo JS GAMES), puis deux boutons à l'accueil et le réglage.
  « Automatique » n'est plus proposé ; une sauvegarde encore en « auto » reçoit la question une fois. Page hors ligne bilingue.
- **100 % seulement quand tout est fait** : `finirEtape()` ne termine plus une zone pas touchée (≥ 97 % suffisait : poignée de la
  cafetière, patte du lapin) ; seulement un reste presque invisible, ou 2 cellules isolées.
- **Plus de rectangle noir sur l'objet** : messages inutiles supprimés (« … en main », « Pour le tissu : … », « ✓ … terminé ») ;
  les autres s'affichent à la place de la ligne d'aide, sous l'établi.
- **Un objet nettoyé ne revient jamais tant qu'il en reste un à découvrir** (`objetsNeufs()`), commandes guidées comprises ;
  catalogue fini → nouveau tour, chacun une fois. Joueur parfait : 60 objets = 30 commandes. L'atelier 5 arrive vers la
  commande 41 : il faut d'autres objets pour couvrir toute la progression. Missions « 3 objets en telle matière » retirées.
- **Google Play** : targetSdk minimum relevé à 36 (Android 16, exigé depuis le 31/08/2026) ; AAB contrôlé (outils de bêta absents).

## Réalisé — 0.25.1 (Jack, 30/12, 19 h 48 : « vérifie qu'il n'y ait pas de faute d'orthographe ou de petites erreurs »)
- Tous les textes relus (interface, 70 objets, 31 outils, ateliers, français et anglais).
- Accords : « Brosse rotative acheté », « Râtelier à outils installée », « installé(e) », « tirelire très incrusté »… → tournures neutres.
- « arrive avec la boutique » (Collection) → « atelier niveau 3 », comme au magasin.
- Espaces insécables : un « ! » ou un « : » ne passe plus seul à la ligne.
- « Rien à faire ici » restait affiché après un geste utile ; bourse qui recouvrait le titre à 10 000 pièces sur petit écran ;
  textes collés aux cartes (missions, décorations) ; captures Google Play refaites.
- Fiche Google Play : 60 objets et 31 outils (elle annonçait 40 objets et du matériel disparu) ; page de confidentialité : note
  interne retirée.

## Réalisé — 0.25.0 (Jack, 30/12, 12 h 08 : « 10 nouveaux objets à nettoyer et également des nouveaux outils »)
10 objets de plus (51 à 60 ; 70 au total avec la Saint-Valentin), `objets-lot4.js`, surtout dans les matières les plus rares :

| Atelier | Nouveaux objets (valeur) |
|---|---|
| Maisonnette | dinosaure en peluche (21), pull de Noël (22), bocal à poisson (23), nain de jardin (24) |
| Boutique | chapeau de paille (28), robot jouet (29), blouson d'aviateur (31) |
| Atelier de quartier | cheval à bascule (35), lampe en vitrail (37) |
| Grande enseigne | soupière en porcelaine (49) |

7 outils de plus (31 au total), chacun avec son dessin, son bruitage, son effet et son mouvement :

| Atelier | Nouveaux outils (prix) |
|---|---|
| Maisonnette | rouleau adhésif (80), éponge et seau (100) |
| Boutique | brosse rotative (160) |
| Atelier de quartier | buse rotative à trois jets (200), canon à air chaud (190) |
| Grande enseigne | aspirateur d'atelier (230), lampe chauffante (230) |

- Choix automatique : à efficacité égale, le jeu prend l'outil acheté (il revenait aux outils gratuits). Choix manuels respectés.
- Annonce « nouveaux outils arrivés au magasin », une seule fois, pour les joueurs déjà avancés.
- Aspirateur à main un peu plus large, pour rester meilleur que le rouleau adhésif, moins cher.
Tests : `tests/lot4.test.js`. Captures : `docs/assets/objets-lot4-propres.jpg`, `objets-lot4-salis.jpg`, `v025-outils-*.jpg`.

## Réalisé — 0.24.0 (Jack, 30/12, vidéo de 6 min : « l'anticalcaire est bloqué », « on a l'impression qu'on peut l'avoir seulement avec une pub »)
- **Magasin** : phrase en tête « Tout s'achète avec tes pièces. Un cadenas ? Améliore ton atelier. » ; article verrouillé = « Atelier
  niveau 3 » (avant : « Débloqué avec la boutique », lu comme « déjà débloqué », et « la boutique » se confondait avec le magasin) ;
  article déjà acheté = « Acheté » au lieu de son prix ; bouton pub discret « ou ▶ 1 pub » sous « Encore 6 pièces ».
- **« 99 % » qui bloque** : à 97 % d'une étape, le geste termine les dernières miettes (nettoyées pour de vrai).
- **Bilan** : étape pas terminée → payé 90 % au plus, 2 étoiles au plus (avant : « Il manque Frotter, Rincer » puis 3 étoiles et 100 %).
- **Anticalcaire** (140 pièces) : ne faisait pas mieux que le savon doux gratuit → plus large et plus fort. Test : chaque outil payant sert.
- Même audit sur tous les outils payants : petite brosse un peu plus large, chamoisine un peu plus forte (« idéal » = vraiment plus rapide).
- Acheter un outil moins bon pour l'objet posé ne remplace plus l'outil idéal en main.
- Objet suivant : l'outil et l'aide reviennent à sa première étape à faire (l'aide disait « Sèche… » sur un objet tout sale).
- Tiroir : toucher un outil « Au magasin » ouvre le magasin dessus ; message plus caché derrière le tiroir ; message d'achat toujours visible.
- Atelier : « Au niveau 3 : » au-dessus des avantages (on ne savait pas s'ils étaient déjà acquis).

## Réalisé — 0.23.0 (Jack, 29/12, 22 h 57 puis 23 h 07 : « clairement go !! »)
Demandes : pub un peu plus fréquente quand les commandes grossissent, achats débloqués contre 1 ou 2 pubs, logo visible au lancement.
- **Pub au bilan** : dès la 5e commande, puis toutes les 3 commandes à un objet, toutes les 2 à plusieurs objets ; ≥ 3 min d'écart.
  Compteur `pub.depuis` enregistré ; si les 3 min ne sont pas passées, la pub attend le bilan suivant.
- **Coup de pouce** : il manque un peu de pièces pour un matériel, un outil ou l'atelier → « ▶ 1 pub » ou « ▶ 2 pubs », jamais plus.
  1 pub = environ une commande (30 / 65 / 150 / 240 / 370 pièces selon l'atelier). Un appui = une pub ; pièces créditées après
  chacune ; achat fait dès que le compte y est (l'atelier garde sa fenêtre de confirmation). Remplace le bonus « +30 pièces ».
- **Logo JS GAMES plein écran** 1,8 s au lancement (un appui le passe), en plus du logo de l'écran titre.
- Rien de réel : `PUB.active` reste à false, emplacements de test en bêta seulement.

## Réalisé — 0.22.0 (Jack, 29/12, 18 h 15 : « une dizaine d'autres objets […] en fonction du niveau de l'atelier »)

10 objets de plus (41 à 50 ; 60 au total avec la Saint-Valentin), `objets-lot3.js` : la cabane en avait déjà 28, les
niveaux suivants seulement 3 chacun.

| Atelier | Nouveaux objets (valeur) |
|---|---|
| Maisonnette | skateboard (21), cafetière italienne (22), casquette (23) |
| Boutique | radio rétro (27), accordéon (29), appareil photo (31) |
| Atelier de quartier | machine à écrire (35), violon (37) |
| Grande enseigne | scooter rétro (47), globe terrestre (49) |

- Mêmes 5 niveaux de saleté que les autres. Dès l'amélioration de l'atelier, un objet jamais vu devient la vedette.
- **Doudou lapin** redessiné avec de vraies longues oreilles (il passait pour un ourson, vu dans les pubs de Jack). Une
  commande en cours qui le contient est recommencée une fois.
- **Marques réelles retirées des dessins** avant publication : jukebox et pendule portaient des noms de marques existantes.
- **Relecture indépendante, bug bloquant corrigé** : une commande en cours pendant une mise à jour du catalogue perdait la
  moitié de son prix et son défi. Elle est maintenant recalculée avec ses propres objets.
Tests : `tests/lot3.test.js`. Captures : `docs/assets/objets-lot3-propres.jpg`, `objets-lot3-salis.jpg`.

## Réalisé — 0.21.0 (Jack, 29/12, 13 h 42)

1. **Étape sautée = moins d'étoiles et moins de pièces, sans blocage** : 15 points de note par étape pas faite
   (`RETENUE_ETAPE`), en plus de ce qui se voit ; paiement à hauteur du résultat, ni prime ni pourboire,
   au moins 30 % du prix. Avant, sauter
   produit, rinçage et séchage rapportait 3 étoiles et tout l'argent. Mousse ou eau oubliées ne font plus refuser la
   commande ; seules les TACHES laissées (ou rien de fait) la font refuser.
2. **Petite confirmation** « Livrer quand même ? » : une ligne par objet (« Il manque : Sécher »), « Tu seras moins payé. »,
   « Reprendre » mis en avant. Le bilan nomme l'étape oubliée, sans pourcentage.
3. **Logo officiel JS GAMES** sur l'écran de lancement (`icons/js-games.webp`, disponible hors ligne) et sur le site du
   studio (dépôt Jsgames : en-tête, accueil, icône d'onglet, image de partage). Reste à faire : l'écran de lancement des
   AUTRES jeux du studio.
Tests : `tests/v0210.test.js`.

## Réalisé — 0.20.0 (Jack, 29/12, 12 h 55 : « que chaque amélioration ait son nouveau défi »)

Une saleté tenace par amélioration (`DEFIS`, `boutique.js`), qui demande la gamme que CE niveau vient d'ouvrir :

| Amélioration | Défi | Matériel | Prix |
|---|---|---|---|
| Maisonnette | tache incrustée | Brosserie Pro | 130 |
| Boutique | poussière incrustée (nouveau) | Dépoussiérage Expert | 220 |
| Atelier de quartier | tache incrustée | Brosserie Expert | 280 |
| Grande enseigne | mousse collante (nouveau) | Rinçage Expert | 230 |

Mêmes règles pour tous : jamais bloquant, paiement réduit d'autant (≈ 30 points), report de 5 commandes, une commande sur
5 au plus sans le matériel, première rencontre seulement si le matériel est à portée. La fenêtre d'amélioration annonce
le défi. Anciennes parties : les défis de brosserie déjà vus le restent (`defisVus` complète `niveauTenaceVu`).
Simulation : niveaux atteints aux mêmes commandes, à une près. Tests : `tests/v0200.test.js`.
Capture : `docs/assets/v020-defis.jpg`.

## Réalisé — 0.19.0 (retours de Jack du 29/12, 11 h 53)

1. **« Reporter la commande » : elle revient vraiment**, à l'identique (client, objets, prix), après 5 autres commandes
   (`RETOUR_REPORT`), objet de nouveau sale. Reportable autant de fois qu'on veut. Les numéros continuent ensuite sans
   trou. Tant qu'elle attend et que la brosse manque, aucune autre crasse incrustée n'est tirée. Annoncée au bilan
   (« Jade est de retour ») et sur l'établi (« de retour »). Sauvegardé (`reports`, `suite`, `objetsImposes`).
2. **Message raccourci** (« c'est beaucoup trop long ») : « Sans la Brosserie Pro : pas 100 % propre, pas 100 % payé. »
   L'astuce longue qui s'y ajoutait est supprimée.
3. **Plus aucun pourcentage de paiement montré** : jauge « Fait au mieux ✓ », bilan « + 19 pièces · pas payé à 100 % »,
   « Il manquait le bon outil ». Le calcul (payé selon le résultat) ne change pas.
4. **Matériel exigé après l'amélioration de l'atelier seulement** : c'était déjà la règle, elle est maintenant testée sur
   400 commandes à chaque niveau (cabane : rien ; niveaux 2-3 : Brosserie Pro ; 4-5 : Pro ou Expert), toujours en vente
   au niveau atteint. Seule la brosserie est exigée aujourd'hui.
5. **Mini-tutoriel de l'atelier (3 s)** dès que le joueur a la somme (250 pièces pour la maisonnette, puis 700, 1 450,
   2 700) : la maison s'éclaire, un doigt montre le geste, tout disparaît seul. Ne bloque rien, un toucher le ferme, une
   fois par niveau. Remplace l'ancienne bulle à valider.
Tests : `tests/v0190.test.js`, `tools/parcours.py`. Capture : `docs/assets/v019-report-et-tuto.jpg`.

## Réalisé — 0.18.0 (retours de Jack du 29/12, 9 h 53, vidéo de 3 min 38)

1. **Crasse incrustée : fini le cercle vicieux** (« ça me bloque, donc je gagne pas d'argent, donc je peux pas acheter la
   brosse »). Avec une brosse trop faible, l'étape « Frotter » se valide quand la brosse a fait son maximum ; on rince, on
   sèche, on livre. La commande est acceptée et **payée à hauteur du résultat** (≈ 70 % pour 1 objet, 85 % pour 2, 90 %
   pour 3), sans prime ni pourboire, 1 étoile. Un travail bâclé reste refusé. Avec la bonne brosse : 100 % + prime +
   pourboire. Brosse achetée en cours de route : « Frotter » se rouvre. Le message n'apparaît qu'une fois par objet
   (avant : à chaque coup de brosse), avec « Finir quand même » ; « Reporter » devient « Passer » (la commande ne
   revenait jamais, contrairement à ce que disait le texte).
2. **Moins fréquente sans la brosse** (« 2 fois sur 3 ou 4 nettoyages, c'est beaucoup ») : une commande sur 5 au plus
   (`ESPACEMENT_TENACE`). Rien ne change pour qui possède la brosse. Simulation d'économie inchangée (niveaux 2 à 5
   atteints aux mêmes commandes).
3. **Basket redessinée** (« elle ressemble pas trop à une basket ») : col, languette, laçage en relief et nœud, bout et
   semelle en caoutchouc crantée. Même identifiant ; une basket en cours de nettoyage est simplement recommencée.
4. **Relecture indépendante** (rien de bloquant), corrigé : zone jamais frottée = oubli (refus) même sur crasse incrustée ;
   le message nomme la brosse à acheter et se ferme en changeant d'objet ou d'outil ; jamais de pourboire si paiement réduit.
Tests : `tests/v0180.test.js`, `tests/tenace.test.js`. Captures : `docs/assets/v018-*.jpg`.

## Réalisé — 0.17.0 (grosse bêta de Jack du 28/12 au soir — retours intégrés au fil de l'eau)

### Retour 1 (21 h 52) : « la douchette ressemble énormément au jet sous haute pression »
- **Visuel** (`src/presentation/rendu/douche.js`, nouveau) : une POMME DE DOUCHE juste sous la zone rincée (cône COURT,
  10 à 30 px), la face percée tournée vers l'objet, la poignée dans la main. Pluie de fines gouttes transparentes qui
  partent doucement et retombent un peu, cône LARGE (≈ 1 × le rayon, contre 0,7 pour l'éventail du nettoyeur), voile de
  brume léger, tache d'eau ronde piquetée de petits ronds (gouttes qui tombent). Plus de bourrelet d'impact, plus de
  gerbe de rebond, plus d'éclaboussures ni de flaques : l'eau perle sur l'objet, ruisselle LENTEMENT en filets fins et
  tombe sans éclabousser (`PluieDouce`, plafonnée à 130 particules, 40 en qualité réduite).
  Comparaison : `docs/assets/v017-douchette-vs-haute-pression.jpg`.
- **Son** (`douche`) : bruissement feutré (graves arrondis, pluie fine à peine audible), lente houle, AUCUN sifflement
  aigu ni pompe ; ≈ 4 fois moins fort que la haute pression (mesure hors ligne : 0,048 contre 0,195 ; fréquence moyenne
  ≈ 1 650 Hz contre 4 350 Hz).
- **Vibration** : 3 ms toutes les 600 ms (à peine perceptible), contre 10 à 18 ms toutes les 140 ms pour la haute pression.
- **Efficacité** : force × 0,85 (rinçage plus progressif), rayon × 1,2 (pluie large), impact plus proche du doigt
  (décalage 40 au lieu de 55) ; excellente sur peluche, tissu ET laine (avant : peluche, tissu), jamais déconseillée.
  Sur la peluche elle rince ≈ 2,7 fois mieux que la haute pression (déconseillée) ; elle reste moins forte que la haute
  pression sur les matières robustes. Texte : « Pluie douce : peluches et textiles fragiles. »

### Vérification : chaque outil d'une même catégorie a un rendu et un son distincts
Avant la 0.17.0, plusieurs outils d'une catégorie partageaient le même son et TOUS partageaient l'effet de leur
catégorie (le plumeau « aspirait » la poussière, la paille de fer faisait des bulles de savon…). Désormais : un son
(`son`, `audio.js`), un effet à l'usage (`STYLE_OUTIL`, `rendu/particules.js`) et un mouvement en main
(`mouvementOutil`, `ui/scene.js`) propres à chaque outil. Tests : `tests/v0170.test.js` (sons et effets tous différents
dans chaque catégorie). Planches en plein geste : `docs/assets/v017-outils-<catégorie>.jpg` (`tools/captures-outils.py`).
Mesure des sons : `python3 -I tools/verifier-sons.py URL` (« brillance » = fréquence moyenne).

| Catégorie | Outil | Son (avant → 0.17.0) | Effet à l'usage | Mouvement |
|---|---|---|---|---|
| Aspirer | Aspirateur à tapis | moteur grave 98 Hz + turbine (inchangé) | poussière aspirée vers la grosse buse | immobile |
| | Plumeau | froufrou doux (inchangé) | poussière qui s'envole sur les côtés, flotte et retombe (avant : aspirée) | balancement |
| | Aspirateur à main | petit moteur 150 Hz → plus aigu (turbine 3 800 Hz, ≈ 3 050 Hz contre 2 250) | aspiration serrée et rapide | léger tremblement |
| | Soufflette | `souffle` partagé → air comprimé sifflant (≈ 5 900 Hz) | poussière CHASSÉE loin + traits d'air | léger tremblement |
| Produit | Shampoing textile | pschitt de vaporisateur (inchangé) | brume blanche | immobile |
| | Savon doux | pschitt → pompe doseuse (grave, courte, toutes les 340 ms) | gouttes de savon + bulles, pas de brume | immobile |
| | Dégraissant | pschitt → gâchette (plus long, plus fort, 270 ms) | brume dense orangée | immobile |
| | Anticalcaire | pschitt → brumisateur (très aigu, 300 ms) | brume très fine bleutée | immobile |
| | Produit métaux | pschitt → pâte à polir frottée (granuleux) | traînées dorées brillantes | petits cercles |
| | Cire et cirage | `chiffon` partagé → frottement cireux grave | traînées de cire brune | petits cercles |
| | Mousse active | pschitt → aérosol continu + crépitement | gros flocons de mousse projetés large | immobile |
| Frotter | Grosse brosse | poils qui grattent (inchangé) | bulles + éclats de crasse | vibration |
| | Éponge douce | squish (inchangé) | grosses bulles savonneuses, pas d'éclats | petits cercles |
| | Petite brosse | `frotter` partagé → poils fins, aigus, rapides (≈ 5 000 Hz) | peu de bulles minuscules, précises | vibration |
| | Chiffon microfibre | `chiffon` partagé → glissement soyeux | petits reflets (la surface brille) | petits cercles |
| | Paille de fer | `frotter` partagé → grattement métallique rêche | paillettes de rouille + étincelles | vibration |
| | Brosse vapeur | `souffle` partagé → chuintement de vapeur + gargouillis | jets de vapeur qui montent + bulles | léger tremblement |
| Rincer | Haute pression | sifflement + pompe (inchangé) | éventail opaque, gerbe, éclaboussures | — |
| | Douchette douce | voir ci-dessus | pluie douce (voir ci-dessus) | — |
| | Chiffon humide | `chiffon` partagé → frottement mouillé grave | gouttes essorées qui coulent doucement (avant : aucun effet) | petits cercles |
| Sécher | Sèche-cheveux | souffle chaud + moteur 210 Hz (inchangé) | vapeur tiède qui s'élève | léger tremblement |
| | Serviette | `chiffon` partagé → éponge épaisse, sourde | gouttes bues par le tissu | petits cercles |
| | Ventilateur | `souffle` partagé → souffle grave + battement des pales (≈ 1 350 Hz) | grands traits d'air dans un même sens | immobile |
| | Chamoisine | `chiffon` partagé → peau qui couine un peu | gouttes bues + reflets | petits cercles |

- Vérifié : `npm test` vert (tests des versions 0.16.2 / 0.16.3 généralisés à « version ≥ »), parcours réel
  `tools/parcours.py` portrait + paysage (132 OK, 0 échec ; `docs/assets/v017-parcours-*.jpg`), aucune erreur JS
  pendant les captures des 24 outils.

## Réalisé — 0.16.3 (identifiant Google Play définitif + relecture de la 0.16.2)
- **Identifiant Google Play `fr.jsgames.aneuf`** (décision de Jack du 28/12, règle du studio `fr.jsgames.<nom-du-jeu>`,
  ajoutée dans `CLAUDE.md`) : `capacitor.config.json` (config de base = AAB, jeu embarqué), `scripts/identifiants-appli.js`
  (les deux identifiants en un seul endroit), fiche Play. L'**APK de bêta garde `io.github.scuillerjackoss.aneuf`** :
  `scripts/apk-beta-config.js` le remet (sinon autre appli sur le téléphone de Jack, sauvegarde de bêta perdue).
  Vérifié à chaque build : `scripts/android-prepare.js` refuse un projet Android dont `applicationId`/`namespace` ne
  correspondent pas (`ANEUF_ID_ATTENDU` posé par chaque workflow) ; l'APK est relu avec `aapt dump badging`, le
  manifeste de l'AAB (`base/manifest/AndroidManifest.xml`) doit contenir `fr.jsgames.aneuf` et pas l'ancien identifiant.
- **Relecture 0.16.2** : (a) `maj.js` (écran) revérifie le moment sûr APRÈS la préparation asynchrone du nouveau
  service worker, juste avant de recharger ; (b) plafond global : au plus 3 rechargements automatiques sur 10 min,
  toutes versions confondues (historique `h` dans le journal ; ancien journal 0.16.2 toujours lu).
- **Reprise** : rechargée en arrière-plan alors que le joueur n'était pas sur l'écran titre, l'appli rouvre
  directement l'atelier (ou le bilan) au retour, si ce retour a lieu dans les 30 min (`sessionStorage`, lu une fois).
  Le son repart au premier appui (le navigateur l'interdit sans geste).
- **Tests** : `tests/v0163.test.js` ; parcours `tools/parcours.py` et `tools/parcours-maj.py` (scénario D : retour
  directement dans l'atelier).

## Réalisé — 0.16.2 (bug de Jack du 28/12 16 h 41 : APK resté en 0.15 alors que la 0.16.1 était en ligne)
- **Cause** : l'APK de bêta (Capacitor, activité `singleTask`, aucun traitement du bouton retour → Android 12+ met
  l'appli en arrière-plan au lieu de la fermer) n'est presque jamais vraiment relancé : toucher l'icône réaffiche la
  MÊME page déjà ouverte. Or la recherche de mise à jour n'avait lieu qu'au chargement d'une page (enregistrement du
  service worker + `update()`), et le rechargement automatique seulement depuis l'écran titre. Page jamais
  rechargée → aucune vérification → 0.15 tant qu'Android ne tue pas le processus. Reproduit dans Chromium : une
  vraie relance (nouvelle page) passe bien de 0.15.1 à 0.16.1 (au 1er lancement sur l'écran titre, au 2e sinon) ;
  une page restée ouverte reste en 0.15 indéfiniment. (Le cache HTTP de 10 min de GitHub Pages n'y est pour rien :
  `updateViaCache: 'none'`, et Capacitor récupère lui-même le HTML.)
- **Correctif** (`src/domain/maj.js` règles pures, `src/presentation/ui/maj.js`, `sw.js`) :
  - la page lit `version.txt?t=…` en `no-store` au démarrage, à CHAQUE retour au premier plan et toutes les 10 min ;
    version différente → `registration.update()` → dès que le cache `a-neuf-<version>` du nouveau service worker
    existe, rechargement à un moment sûr : écran titre visible, ou appli en arrière-plan (partie sauvegardée au
    passage en arrière-plan et à `pagehide`, cellules de l'objet en cours comprises). Jamais sous les yeux du
    joueur en pleine partie. Garde-fou : au plus 2 rechargements automatiques par version visée sur 10 min ;
  - le service worker laisse `version.txt` au réseau, et une fois activé prévient les pages ; une page ancienne
    (0.15 → 0.16.1, qui ne sait recharger que depuis l'écran titre) qui ne répond pas est rechargée dès qu'elle passe
    en arrière-plan (tant que le service worker reste éveillé, ~30 s) ;
  - un seul enregistrement du service worker (`maj.js`, module séparé : marche même si `app.js` plantait).
- **Tests** : `tests/v0162.test.js` ; parcours Playwright `tools/parcours-maj.py` (HTTPS local, en-têtes de GitHub
  Pages) : 0.15.1 installée → nouvelle version au 1er lancement (écran titre) ou au 2e (partie lancée tout de suite),
  sauvegarde intacte ; page restée ouverte → mise à jour au retour au premier plan ; en partie → pas de
  rechargement visible, rechargement en arrière-plan sans perte.
- **Limite honnête** : l'appli de Jack exécute encore le code 0.15 ; tant que sa page n'est pas rechargée une fois,
  rien de ce qu'on publie ne peut l'atteindre. Il doit la fermer vraiment une fois (Forcer l'arrêt), ensuite c'est
  automatique.

## Réalisé — 0.16.2 (suite : haut des pages sous la barre d'état Android, captures de Jack sur son Xiaomi)
- **Cause** : l'APK (Capacitor 8, Android 15+) est bord à bord. Les marges ne s'appuyaient que sur `env()`,
  souvent à 0 dans la WebView, et l'en-tête collant des pages (Magasin, Rue, Collection) collait à `top: 0`, sous
  l'heure, le Wi-Fi et la batterie.
- **Correctif** : variables `--haut-sur/--bas-sur/--gauche-sur/--droite-sur` = max(marges injectées par Capacitor
  `--safe-area-inset-*`, `env()`, secours). Secours de 32 px en haut (`src/domain/bords.js`,
  `src/presentation/ui/bords.js`) seulement sur Android quand la page occupe tout l'écran et qu'aucune marge n'est
  connue. Elles s'appliquent à l'appli entière (écran de jeu, titre, bilan, pages), aux en-têtes collants
  (`top: var(--haut-sur)`), aux fenêtres (`dialog:modal`) et à la bulle du tutoriel. Un bandeau noyer derrière la barre
  d'état fait que rien ne défile dessous. Capacitor : `plugins.SystemBars` (`insetsHandling: css`, icônes claires
  `DARK`, `initialViewportFitValueHint: cover`), pris en compte au prochain APK. Le CSS, lui, arrive par le site.
- **Vérifié** : `tools/captures-bords.py` en 412×915 portrait (barre de 32 px) et en paysage (barre de 24 px, encoche
  de 32 px à gauche), et en mode « rien d'injecté » (secours). 0 échec, contre 15 avant. Captures avant/après dans
  `docs/assets/bords/`.

## Réalisé — 0.16.1 (relecture de la PR #21 : rien de bloquant, retouches du coordinateur)
- Icône Collection (barre du haut) redessinée en **album ouvert** (étoile, petite photo) : elle ne ressemble plus à la
  maison du bas.
- **Choix d'outil manuel respecté** (`choixManuels`, partie.js, enregistré dans la sauvegarde) : tant que le joueur n'a
  rien choisi dans une catégorie, le jeu prend d'office le meilleur outil pour chaque objet ; un choix fait par le joueur
  (tiroir, magasin, achat) est gardé s'il est correct ou idéal pour la nouvelle matière, et remplacé seulement s'il est
  déconseillé (la catégorie redevient alors automatique). Anciennes sauvegardes : tout est automatique.
- Code mort retiré : `#ouvrir-rue` (styles.css), `id="rue-suivant"` (index.html ; le tournage masque `#rue .rue-suivant`).
- **Oubli du cahier 0.16.0** : la force du **Rinçage de base** est passée de `.3` à `.38` (outils.js) pendant les essais de
  durée du produit ; sans effet mesuré sur le robot (3 639 traits), le rinçage de base est simplement un peu plus rapide.
  Gardé tel quel.
- Capture `docs/assets/v016-evolution-apres.jpg` refaite APRÈS l'animation (annonce fermée, lignes de la rue à jour) ;
  l'image prise pendant l'animation devient `v016-evolution-pendant.jpg`.
- Tests : `tests/v0161.test.js`.

## Réalisé — 0.16.0 (équipe 0.16 : retours bêta de Jack du 28/12, sur son Xiaomi)
Note : la capture de Jack montrait une version d'avant la 0.15 (sans bouton « Agrandir » en bas) ; chaque point a été
revérifié sur la 0.15.1 et corrigé là où il restait quelque chose.
1. **Son des outils (« bricolé »)** : volume PLEIN et constant du toucher au lever du doigt, sur l'objet ou non, même
   immobile (« bouton appuyé = bruit ») ; plus aucune atténuation (`intensiteSon` vaut 1 dès que le doigt est posé).
   Seule une légère couleur de texture (+3 dB d'aigus, `texturer()`) quand l'outil retire vraiment de la saleté. Une seule
   voix par geste : jamais coupée ni relancée (test : 2 s doigt immobile hors objet). Sons retravaillés : aspirateur
   = moteur avec harmoniques + turbine + montée en régime (.35 s) ; brosse = va-et-vient naturel (≈ 4,5 Hz) + grain fin
   des poils ; séchoir = souffle chaud (graves arrondis) + petit moteur ; haute pression gardée (« ça envoie », 0.11) avec
   pompe plus riche ; extinction douce au lever (pas de clic). Le produit garde ses « pschitt », même force partout.
2. **Validation seulement à 100 %** : vérifié en vrai (doigt simulé, captures 96-98 % puis 100 % sur l'ourson et la
   théière, 5 étapes). Aspirer, frotter, rincer, sécher : l'image correspondait déjà. **Produit : non** — à 100 %, le bas
   de la théière restait visiblement moins mousseux (mousse à .28-.47 contre 1 ailleurs). Corrigé : une cellule compte
   couverte à `.38` (avant `.22`) et le voile de mousse est plein dès `.42` au rendu (avant il fallait .94) : toute zone
   validée est aussi blanche que le reste. Durée inchangée pour le robot (3 639 traits sur 20 objets, limite 3 664).
   Tests : sur 10 objets × 5 étapes, jamais `etapes[e]` avant progression = 1 et zéro cellule restante ; la scène
   n'annonce « terminé » (onEtape) qu'à 100 % exactement.
3. **Croix de fermeture** (48 px, en haut à droite) sur Magasin, Collection, Rue, Missions, Réglages et la confirmation,
   en plus du Retour du bas. Sur les pages longues, l'en-tête (titre, pièces, croix) reste collé en haut en défilant.
4. **Maison en bas, Collection en haut** : barre du bas = Magasin · Atelier (maison + badge quand on peut améliorer) ·
   Livrer ; la Collection devient une icône dessinée (vitrine) dans la barre du haut, à la place de la maison.
5. **Page de la rue simplifiée** : plus de paragraphe ; sous la scène, 2-3 avantages en icônes + quelques mots
   (« Pièces ×1,5 », « Nouveaux outils au magasin », « Plus d’objets par commande » / « Objets plus précieux » ; plus
   jamais « clients »), puis un gros bouton « Améliorer la cabane » (le nom suit le niveau actuel) avec son prix ;
   « Encore N pièces » dessous s'il en manque. Le détail n'apparaît qu'à l'appui, dans une confirmation de 3 lignes
   (« Ton atelier devient : La maisonnette », crasses incrustées / objets plus sales, « Effet dès la prochaine commande »).
   « Agrandir » disparaît des textes (FR « Améliorer », EN « Upgrade »).
6. **Évolution « façon Pokémon »** (`ui/evolution.js`, dessin `dessinerEvolution` dans rendu/rue.js) : 2,6 s non
   interactives (`#app` inert) : le bâtiment pulse de plus en plus vite, un flash blanc grossit jusqu'à tout couvrir, le
   nouveau bâtiment apparaît dessous avec son nom en grand, étincelles dorées, montée sonore puis « succès », vibration ;
   ensuite tout redevient tactile et l'annonce des nouveaux outils s'ouvre. Mouvement réduit : simple fondu de 0,9 s.
   Filet de sécurité : la main est rendue même si l'animation ne tourne pas (onglet caché).
7. **Gammes débloquées par l'atelier** (`NIVEAU_PALIER`, outils.js) : Standard dès la cabane ; **Pro** de toutes les
   catégories avec la maisonnette ; **Expert** Aspirer + Produit avec la boutique (3), Frotter + Sécher avec l'atelier de
   quartier (4), Rincer avec la grande enseigne (5). Au magasin : carte grisée + cadenas + « Débloqué avec la
   maisonnette » (même présentation pour les outils par matière). Matériel déjà acheté = toujours utilisable (anciennes
   sauvegardes). La première crasse incrustée n'arrive que si la brosse exigée est débloquée ET abordable. L'annonce
   « Nouveaux outils débloqués ! » liste aussi les gammes qui s'ouvrent. Simulation : aucun blocage ; joueur « strict » :
   maisonnette à la 9e commande, grande enseigne à la 48e ; joueur « tout acheter » : tout l'Expert à la 72e (Rinçage
   Expert, dernier), fin de rue vers la 107e ; joueur qui améliore tout de suite : 1er Pro à la 12e, Expert à la 58e.
   Les améliorations de l'établi (lampe…) restent achetables dès la cabane (puits de pièces du début).
8. **Bons outils d'emblée** : à chaque nouvel objet, le jeu prend en main, pour chacune des 5 étapes, le MEILLEUR outil
   possédé pour sa matière (idéal > correct > déconseillé ; avant, seulement si l'outil était déconseillé), avec un petit
   message (« Outils adaptés pour le plastique : Plumeau, Savon doux, Éponge douce, Serviette »). À efficacité égale, le
   choix du joueur est gardé. La barre montre la vignette de l'outil réellement en main. Testé sur tous les objets,
   kit de départ et tout acheté (théière : plumeau / dégraissant… ; ourson : aspirateur à main / shampoing / petite brosse
   / douchette / sèche-cheveux). Les 24 outils couvrent déjà chaque matière avec un outil crédible : rien à ajouter.
- **Ajustements du coordinateur (même version)** : valeur des niveaux **×1,5 / ×2 / ×2,5 / ×3** (maisonnette ×1,5 comme
  l'exemple de Jack ; avant ×1,3 / 1,6 / 2 / 2,5) et prix recalés **250 / 700 / 1 450 / 2 700** (avant 250 / 600 / 1 200 /
  2 200) pour garder le même rythme : joueur « strict » maisonnette 9e, boutique 23e, quartier 34e, enseigne 48e
  commande (identique) ; « tout acheter » : enseigne 66e, fin de rue 97e ; aucun blocage. **Annonce des nouveautés**
  résumée : titre + 2 lignes au plus (« Gammes Pro débloquées au magasin », « 5 nouveaux outils », avec une petite rangée
  d'icônes) + bouton « Voir le magasin ».
- Textes FR + EN : `src/domain/textes-v016.js` (mêmes clés, testé). Nouveaux modules ajoutés à `sw.js`.
- Tests : `tests/v0160.test.js` (17 tests) ; tests 0.15 mis à jour (son plein, outils adaptés, achat Pro après la
  maisonnette, but de fin de partie = établi + rue). Parcours `tools/parcours.py` complété (croix, barres, verrous,
  doigt immobile hors objet, confirmation, animation non interactive puis retour). Captures `docs/assets/v016-*`.

### Reprise (0.16.0)
- Branche `mission/v0.16.0`, PR vers `main` : NE PAS fusionner sans relecture indépendante + accord de Jack.
- Vérifier : `npm test` ; `python3 -m http.server PORT` puis `python3 -I tools/parcours.py http://localhost:PORT/index.html docs/assets`
  et `python3 -I tools/parcours-evenement.py …` ; `node tools/simulation-economie.mjs`.
- À surveiller en bêta : agrément des nouveaux sons sur le haut-parleur du Xiaomi ; ressenti des nouveaux prix d'atelier
  (`NIVEAUX_BOUTIQUE`, boutique.js).

## Réalisé — 0.15.1 (relecture de la PR #19 : rien de bloquant, retouches du coordinateur)
- Aide de l'étape Produit : « Couvre tout l’objet de mousse : elle rend la brosse bien plus efficace. » (FR + EN).
- **Outil adapté automatiquement** : quand un objet est posé et que l'outil mémorisé d'une catégorie est DÉCONSEILLÉ
  pour sa matière, le jeu prend le meilleur outil possédé de cette catégorie (`adapterOutils`, partie.js), avec un petit
  message discret (« Plumeau choisi pour le métal »). Un outil correct n'est jamais remplacé ; le joueur peut toujours
  rechanger dans le tiroir (et le message bienveillant reste s'il reprend un outil déconseillé).
- Plus de « Rien à faire ici avec … » quand des zones restantes sont surlignées.
- Pulsation des zones dorées limitée à ~15 i/s quand rien d'autre ne bouge (`IMAGE_PULSATION_MS`, scene.js : minuterie
  au lieu de requestAnimationFrame).
- Une seule définition de `MARQUES_MAX` (instruments.js, réexportée par surface.js).
- Relecture de la PR #20 : `adapterOutils` parcourt toutes les catégories de l’objet, en partant du kit de départ
  si rien n’est mémorisé (nouveau joueur : plumeau d’office sur la théière).
- Tests : `tests/v0151.test.js`.

## Réalisé — 0.15.0 (équipe GAMEPLAY : retours bêta de Jack du 23/12, 18 h)
1. **Son continu tant que le doigt touche l'écran** : le bruit démarre au toucher et ne s'arrête qu'au lever du doigt,
   même immobile ou hors de l'objet (atténué : 25 % hors de l'objet, 45 % immobile, 60 % sur l'objet sans rien retirer,
   100 % quand ça nettoie). Le produit continue ses « pschitt » (plus faibles hors de l'objet). Règle pure
   `intensiteSon()` (audio.js) testée ; parcours : doigt sorti de l'objet sans se lever → son toujours là, lever → silence.
2. **Pourcentage honnête** : chaque étape se mesure CELLULE PAR CELLULE avec les seuils de VISIBILITÉ du rendu
   (`VISIBLE` dans surface.js : grains ≤ .035, mousse ≥ .22 sur TOUT l'objet, tache ≤ .05, mousse rincée ≤ .05,
   humidité ≤ .06). 100 % d'une étape = toutes les cellules concernées traitées (fini le « 62 % de couverture moyenne »
   validé à tort). Une cellule du bord de la silhouette compte comme couverte de produit quand sa voisine intérieure
   l'est (le rendu étend la mousse au bord : on mesure ce que l'on voit). La jauge du haut montre l'étape de l'outil en
   main (« Produit 95 % »), les onglets l'avancement de l'objet (100 % seulement quand tout est fini) ; la propreté est
   plafonnée à 99 % tant qu'une poussière ou une tache se voit. **Fin pas pénible** : dès 85 % de l'étape, les zones
   restantes sont cerclées de laiton qui respire (la saleté reste visible dessous) + message « Plus que quelques zones :
   elles clignotent ! ». Pour ne pas rallonger le jeu, le produit et le rinçage de base passent de 0,24 à 0,30 de force
   (robot : +9 % de passes au total au lieu de +30 %).
3. **Outils par matière** (`src/domain/instruments.js`, identifiants des 5 catégories inchangés) : 24 outils.
   Aspirer : aspirateur à tapis, plumeau, aspirateur à main, soufflette. Produit : shampoing textile, savon doux,
   dégraissant, anticalcaire, produit métaux, cire et cirage, mousse active. Frotter : grosse brosse, éponge douce,
   petite brosse, chiffon microfibre, paille de fer, brosse vapeur. Rincer : haute pression, douchette douce, chiffon
   humide (agit sous le doigt). Sécher : sèche-cheveux, serviette, ventilateur, chamoisine. Efficacité par matière :
   idéal (× 1,6), correct (× 1), déconseillé (× 0,5 et petites marques : 1 à 4 points de note, signalées au bilan,
   jamais de refus à elles seules). Message bienveillant au 1er geste : « Pas d’aspirateur sur du métal… Prends le
   plumeau : plus rapide, et sans marques ! ». Pastille verte ✓ / laiton ~ / corail ! sur chaque outil, selon l'objet posé.
   **Jamais de blocage** : le kit de départ (2 outils gratuits par catégorie) a au moins un outil correct pour chaque
   catégorie et chaque matière (test sur tous les objets, à chaque niveau). **Qualité** : Standard/Pro/Expert devient la
   gamme de la catégorie (« Brosserie Pro »…), appliquée à tous ses outils : index 0 et 1 inchangés, sauvegardes
   gardées telles quelles. **Tiroir** : appui sur une catégorie = elle passe en main tout de suite et un tiroir en noyer
   s'ouvre au-dessus de la barre (outil dessiné + nom + pastille, outils pas encore achetés grisés avec « Atelier niv. N »
   ou « Au magasin ») ; choix d'un toucher ; dernier outil mémorisé par catégorie ; le tiroir se ferme dès qu'on touche
   l'objet. Pas de tiroir automatique pendant le tutoriel. 19 nouveaux dessins d'outils (`rendu/instruments.js`,
   aperçu : `tools/apercu-outils.html`) et 6 nouveaux bruitages (plumeau, éponge, chiffon, souffle, douchette, aspirateur à main).
4. **Déblocage par l'agrandissement** : niveau 2 = aspirateur à main, dégraissant, petite brosse, chiffon humide,
   ventilateur ; niveau 3 = soufflette, anticalcaire, microfibre, chamoisine ; niveau 4 = produit métaux, cire, paille
   de fer ; niveau 5 = mousse active, brosse vapeur (80 à 240 pièces, au magasin, rubrique « Outils par matière »).
   Annonce « Nouveaux outils débloqués ! » à l'agrandissement (et une fois pour les sauvegardes d'avant la 0.15.0 déjà à
   un niveau ≥ 2) ; la rue annonce les outils du niveau suivant. Simulation (`node tools/simulation-economie.mjs`) :
   aucun blocage, aucune commande refusée ; joueur « tout acheter » : tous les outils en ~72 commandes.
5. **Barre d'outils instantanée** (« on se croirait sur une PlayStation 1 ») : choix au `pointerdown` (plus au « click »,
   qui attend le relâcher et s'annule au moindre glissement du doigt), `touch-action: manipulation`, retour visuel
   `:active` et vibration de 8 ms immédiats, zones ≥ 48 px. Les cartes du tiroir se choisissent au relâcher si le doigt
   a bougé de moins de 12 px (le tiroir défile au doigt). Clavier conservé. Parcours : outil choisi AVANT le relâcher,
   latence mesurée < 50 ms (pointerdown → bouton enfoncé).
6. **Bouton « Agrandir » dans la barre du bas** (Magasin · Agrandir · Collection · Livrer), maison dessinée + libellé,
   fond laiton et pastille corail qui pulse quand le niveau suivant est abordable (même pastille sur la maison du haut,
   gardée). L'astuce « agrandir » pointe vers ce bouton.
- Vidéos : en tournage, l'objet héros est nettoyé avec le BON outil (plumeau sur la théière), le rinçage reste à la haute
  pression ; `doigtPour`/`rayon` suivent l'outil en main.
- **Vidéo de contrôle (théière, `--graine 2027 --objet theiere`)** : deux bugs trouvés et corrigés. (1) L'annonce
  « Nouveaux outils débloqués ! » s'affichait par-dessus la vidéo (le tournage met maintenant `nouveauxOutilsVus = 5`).
  (2) La brosse ne frottait plus du tout et l'« après » restait noir. Cause : un geste démarrait dans un coin arrondi du
  plateau zoomé, le toucher partait sur `<html>` et tout le geste était perdu. Le bug était latent dans le générateur ;
  la 0.15.0 l'a fait apparaître en changeant le tirage des gestes. Correctif dans `tools/videos/generer.py` : le doigt
  est toujours posé sur `#surface` (il glisse vers le centre si besoin), avec un identifiant neuf à chaque pose.
  Résultat vérifié : théière propre, plumeau à l'image pour dépoussiérer le métal.
- Corrigé pendant le travail : textes « (Brosse pro) » du niveau 2 ; catégorie « Haute pression » renommée « Rincer »
  à l'écran (identifiant `rincer` inchangé) ; tuto du produit : « couvre tout le paillasson ».
- Tests : `tests/v0150.test.js` (19 tests : garanties, efficacité, marques, migrations 0.1 → 0.15 et 0.14 → 0.15,
  sauvegarde abîmée, pourcentage honnête sur 6 objets × 5 étapes, son, économie, textes FR/EN) ; parcours
  `tools/parcours.py` complété (latence, tiroir, son hors objet, annonce, badge). Captures : `docs/assets/v015-*`.

### Reprise (0.15.0)
- Branche `mission/v0.15.0`, PR vers `main` (NE PAS fusionner sans relecture indépendante + accord de Jack).
- Vérifier : `npm test` ; `python3 -m http.server PORT` puis `python3 -I tools/parcours.py http://localhost:PORT/index.html docs/assets`
  et `python3 -I tools/parcours-evenement.py …` ; `tools/apercu-outils.html` (tous les outils, 3 qualités) ;
  `node tools/simulation-economie.mjs`.
- Ajouter un outil : une fiche dans `INSTRUMENTS` (instruments.js, `atelier` = niveau de déblocage, `e`/`d` = matières),
  ses formes FR (`FORMES_FR`) et sa traduction (`INSTRUMENTS_EN`) dans textes-outils.js, un dessin dans
  `rendu/instruments.js` (sinon dessin de sa catégorie). Le test « jamais de blocage » vérifie le kit de départ.
- À surveiller en bêta : longueur du magasin (3 rubriques), lisibilité des pastilles en plein soleil, équilibre
  × 1,6 / × 0,5 (réglable dans `EFFICACITE`).

## Réalisé — 0.14.1 (retouches après la relecture de la 0.13.1)
- Branche partie de `main` (979dc53) : la PR #17 (vidéos v2) n'était pas fusionnée au bout d'une heure d'attente ; `main`
  (0.14.0, 550e91a) intégré ensuite par un merge. Le tournage `?tournage=1&evenement=saint-valentin` des vidéos utilise
  désormais la partie de test (déjà en lecture seule) : rien ne change pour le générateur.
- **Événement forcé = partie de TEST séparée** : en bêta, quand la Saint-Valentin est forcée (réglage caché ou
  `?evenement=…`), le jeu lit et enregistre dans des clés préfixées `a-neuf-test-evenement:` (`stockageDeTest`,
  evenements.js). La vraie partie n'est jamais touchée : pas d'arche ni d'édition gagnées pour de faux. Le réglage caché
  recharge la page pour passer d'une partie à l'autre, et un message le rappelle au lancement. Testé (Node + parcours :
  vraie partie intacte après une session forcée).
- Les pétales ne passent plus sur le texte d'aide des étapes (`#indice`).
- `evenement.css` : commentaire corrigé (feuille chargée toute l'année, thème appliqué seulement pendant l'événement).
- **Arche et fanions dans un calque en cache** à la taille du plan de rue (`calqueRue`, 2 calques au plus) : seuls les
  pétales sont redessinés à chaque image.
- **Jet haute pression** : les coulures ne font plus de traits sombres verticaux. Elles sont plus courtes (traîne de 10
  points), translucides (opacité ≤ 0,42, qui s'efface vers la queue), plus ondulées, plus fines, et d'une couleur d'eau
  grise claire (`eauGrise` : crasse diluée dans un gris-bleu).
- Tests : `tests/v0141.test.js` + test de la partie de test dans `tests/evenements.test.js`.

## Réalisé — 0.13.1 (Saint-Valentin intégrée à la nouvelle rue de la 0.11.1)
- `main` intégré par un merge (sans force-push), après la fusion de la PR #15 (VISUEL 0.11.1). Conflits résolus dans `app.js`
  (boucle de la rue), le cahier et `package*.json`.
- Le décor d'événement est dessiné DANS le plan de la rue (`dessinerRue(…, { apres })`) : il suit le zoom et la parallaxe.
  Fanions remontés au-dessus des toits (ils ne cachent plus la grande enseigne) ; l'arche de roses reste au premier plan,
  entre la fontaine et la statue. Les traînées pendant le zoom ont disparu avec la nouvelle rue (toile entièrement repeinte) :
  le contournement « arche en fin de zoom » est retiré.
- Retouches mémoire (relecture de la #15) : le cache de la rue ne garde que le niveau affiché et le suivant (les autres clés
  `rue-*` sont libérées, `libererRues`) ; la brume du jet est un sprite pré-peint posé avec une opacité, au lieu d'un dégradé
  radial créé pour chaque particule.
- Captures `docs/assets/valentin-rue*.jpg` refaites sur la nouvelle rue.

## Réalisé — 0.13.0 (équipe SAINT-VALENTIN : premier événement à thème, demande de Jack du 23/12)
- **Système d'événements générique** (`src/domain/evenements.js`, pur, testé sous Node) : une fiche par événement
  (période en **dates locales** répétée chaque année, part d'objets, liste d'objets, récompense) ; Pâques, Halloween, Noël =
  une fiche + leurs objets (une période peut enjamber le 1er janvier). Saint-Valentin : **du 1er au 16 février inclus**.
  Forçage **bêta seulement** : réglage caché « Forcer la Saint-Valentin (bêta) » (sous « Afficher la fluidité », gardé hors
  sauvegarde de partie, clé `a-neuf-evenement-force`) et `?evenement=saint-valentin` (ex. `?tournage=1&evenement=saint-valentin`
  pour les vidéos). Le forçage n'est lu que si `OUTILS_BETA` (donc jamais dans l'AAB, test). Rien de payant.
- **10 objets Saint-Valentin** (`src/domain/objets-valentin.js`, dessins `src/presentation/rendu/objets-valentin.js`) :
  bouquet de roses en plastique, écrin à bijoux en velours (bague solitaire), peluche cœur, cadre photo doré (portrait de
  mariage sépia), bougeoir en cristal (bougie rouge), boîte de chocolats en métal, carte musicale vintage, coussin cœur en
  satin à volant de dentelle, tourne-disque valise et son slow, cadenas d'amour rouillé (initiales gravées). 7 matières,
  `atelierMin` 1 pour tous (tous les niveaux d'atelier en profitent ; la valeur suit le niveau), versions plus sales aux
  niveaux 2 à 5 (foyers en plus, type de crasse différent à chaque niveau : cire, suie, vert-de-gris sur la dorure…).
  Chacun se nettoie à 100 % à chaque niveau (tests communs à tout le catalogue + test dédié). Textes FR et EN.
- **Commandes** : les objets d'événement ne sont JAMAIS dans le tirage normal (`disponibles` les filtre). Pendant
  l’événement, environ **1 objet sur 3** des commandes générées est un objet Saint-Valentin (mesuré : 33 % à chaque
  niveau d'atelier), jamais dans le tutoriel ; la 1re commande de l'édition en contient toujours un ; on propose d'abord
  ceux pas encore restaurés cette année (les 10 en 8 à 13 commandes réussies selon le niveau). Décision prise à la création de la commande et
  **enregistrée** (`etat.evenement`, comme la crasse incrustée) : la commande se reconstruit à l'identique au rechargement,
  même après le 16 février. Hors événement : commandes strictement identiques à avant (test).
- **Collection** : catégorie « ♥ Saint-Valentin · n / 10 » sous les objets permanents (le compte principal reste sur
  les 40). Objets gardés pour toujours, ils reviennent chaque année. **Récompense** : les 10 restaurés pendant une même
  édition (année) → **arche de roses** sur la petite place devant l'atelier, gardée pour toujours (`recompensesEvenement`),
  annoncée au bilan (« ♥ Saint-Valentin : 3 / 10 objets restaurés ») et dans la rue.
- **Décor non interactif** (`src/presentation/rendu/decor-evenement.js`, `src/presentation/ui/decor-evenement.js`,
  `evenement.css`) : guirlande de cœurs sous la barre de l'atelier et en haut de l'établi (hors étiquette, plaque et lampe),
  pétales posés sur les coins de l'établi, pétales qui tombent doucement dans les marges (calque `pointer-events: none`,
  jamais sur la zone de nettoyage, les cartes, les boutons ni la bulle ; aucun en mouvement réduit ou qualité réduite),
  bouton principal framboise, cadres liserés de rose poudré, jauge rose, bandeau « Saint-Valentin à l'atelier » sur l'écran
  titre (la vitrine présente la peluche cœur), fanions à cœurs au-dessus de la rue et pétales au vent.
- Sauvegarde : 3 champs ajoutés (`evenement`, `evenements`, `recompensesEvenement`), validés à la lecture ; les anciennes
  parties se relisent sans changement (test). Clés et identifiants existants inchangés.
- Tests : `tests/evenements.test.js` (période, forçage, 1 sur 3, tutoriel, hors événement, collection, récompense unique,
  année suivante, sauvegardes) ; suite complète aussi jouée en faisant croire qu'on est le 10 février 2027.
  Parcours réel `tools/parcours-evenement.py` (événement forcé, portrait + paysage, anglais, tournage). Captures
  `docs/assets/valentin-*.jpg` et `valentin-objets-propres.jpg` / `valentin-objets-sales.jpg`.

## Reprise (mise à jour 0.13.0)
- Branche `mission/saint-valentin`, PR vers `main` (NON fusionnée : relecture indépendante + accord de Jack). Équipes en
  parallèle : VISUEL (0.11.0, rue redessinée) et VIDÉOS v2 : après la fusion de VISUEL, intégrer `main` (merge, jamais de
  force-push) et réaligner le décor de la rue (fanions, arche) sur les nouveaux bâtiments.
- Vérifier : `npm test` ; serveur `python3 -m http.server PORT` puis `python3 -I tools/parcours.py http://localhost:PORT/index.html docs/assets`
  et `python3 -I tools/parcours-evenement.py http://localhost:PORT/index.html docs/assets` ; objets :
  `tools/apercu-objets.html?ids=bouquet,ecrin,coeur,cadre,bougeoir,chocolats,carte,satin,vinyle,cadenas&col=5` (`&sale=0`).
- Ajouter un événement : une fiche dans `EVENEMENTS` (evenements.js), ses objets (fiches avec `evenement: "id"`,
  `atelierMin`, foyers et crasses par niveau, textes EN), leurs dessins, les clés `evt.<id>.*` (textes-evenements.js), son
  habillage dans `evenement.css` et `decor-evenement.js` (établi, rue), sa récompense.

## Réalisé — 0.11.0 (équipe VISUEL : retours de Jack du 23/12, « ça se voit que c'est fait par une IA d'il y a 2 ans »)
- **Rue et bâtiments entièrement redessinés** (`rendu/rue.js`, nouveaux `rendu/rue-batiments.js` et `rendu/rue-pinceaux.js`).
  Direction artistique : une petite rue provençale en fin d'après-midi (soleil bas en haut à gauche, ombres violacées,
  jamais noires), palette accordée à l'atelier (noyer, crème, sauge, laiton). Vue légèrement plongeante cohérente pour tous
  les volumes (façade + flanc droit à l'ombre + dessus des toits). Matières peintes : planches veinées à nœuds, tôle ondulée
  rouillée, enduit à la chaux nuancé avec éclats, tuiles canal et génoise, briques nuancées, pierre de taille, ardoises,
  verrières. Décor commun : ciel dégradé avec halo du soleil, nuages peints, oiseaux, collines et village au loin avec clocher
  à campanile (perspective atmosphérique), maisons voisines, muret de pierres sèches, olivier, cyprès, platane au premier plan,
  trottoir de dalles, rue pavée avec ombre longue, flaque, feuilles, pigeons.
  - Niv. 1 **cabane** : planches, tôle, tuyau de poêle qui fume, enseigne clouée de travers, porte vert d'eau écaillée,
    lanterne, fil à linge avec un tapis et un doudou qui sèchent, caisses, chat errant (il devient le chat de l'atelier).
  - Niv. 2 **maisonnette** : enduit ocre, chaînes d'angle, génoise, cheminée, persiennes, jardinières, porte cintrée sauge,
    glycine, lavandes.
  - Niv. 3 **boutique** : devanture en bois peint sauge, lettres dorées, vitrine éclairée avec les objets du jeu (canard,
    théière, tapis, chat endormi…), auvent rayé festonné, balconnets en fer forgé, enseigne-drapeau au canard doré.
  - Niv. 4 **atelier de quartier** : brique, toit en sheds vitrés, grande verrière d'atelier (établi, suspensions allumées),
    porte cochère ouverte sur l'atelier éclairé (la lumière déborde sur le trottoir), guirlande, enseigne peinte.
  - Niv. 5 **grande enseigne** : pierre de taille, toit à la Mansart avec lucarnes, girouette au canard doré, balcon filant,
    devanture laquée vert sapin aux arcades dorées, enseigne lumineuse, buis, lanternes, drapeaux.
  - **Éléments vivants** : fumées, lueurs des lanternes qui vacillent, guirlande, enseigne qui luit, queue du chat, nuages.
  - **Dézoom refait** (1,8 s, départ ×2,5 sur la porte) avec **parallaxe** en trois plans (ciel ×0,08, lointain ×0,35, rue ×1) ;
    éclat d'agrandissement repensé (voile lumineux, nuage de poussière, étoiles dorées).
  - **Les 10 décorations repeintes** dans le même style (chat roux, réverbère avec halo, guinguette, fontaine, statue…).
  - **Performance** : chaque plan est peint une seule fois dans une image en cache (≈ 250 ms dans Chromium de test, à
    l'ouverture de la rue et avant de lancer l'horloge du dézoom ; le niveau suivant est pré-peint dès la fin du dézoom) ;
    ensuite seuls les éléments vivants sont dessinés. Ombres floues par `shadowBlur` (pas de `ctx.filter` sur toute la toile).
    Toile de la rue en 1200 × 900 (au lieu de 800 × 600) pour la netteté.
- **Haute pression qui « envoie »** (nouveau `rendu/jet.js`) : jet épais et continu en cône (cœur blanc, bords translucides
  réfractés, filets d'eau qui défilent, légère vibration du jet), brume, nappe d'eau qui s'étale à l'impact, éclaboussures qui
  rebondissent (sales quand ça nettoie), **coulures d'eau sale** qui descendent sur l'objet et tombent sur l'établi,
  **flaques** sur l'établi qui sèchent. La buse est maintenant juste au-dessus du doigt (le pistolet dépasse en dessous) :
  le jet est long et visible au lieu d'un petit « pschitt » caché sous le doigt. Paliers compact / pro / expert : débit
  visiblement croissant. Le jet s'affiche dès que la gâchette est tenue (aussi hors de l'objet). **Son** plus puissant :
  sifflement + souffle + éclaboussure + grondement de pompe à piston, plus grave et plus fort aux paliers supérieurs.
  **Vibration** légère continue (si le réglage vibration est activé). Particules plafonnées (240, 70 en qualité réduite).
  Identifiant `rincer`, impact décalé et durées de nettoyage : inchangés (tests de durée verts).
- **Audit de cohérence visuelle** (ce qui faisait encore « daté ») :
  1. ✅ émojis 📋 🏠 ⚙ dans la barre du haut → **icônes dessinées** (bloc-notes, maison, engrenage) dans la palette du jeu ;
     astuces reformulées (« le bloc-notes, en haut », « la maison, en haut »).
  2. ✅ fond de page en fausses planches à rayures régulières → **noyer au grain fin** + lumière de lampe d'atelier + vignettage.
  3. ✅ rue « formes géométriques plates » → refonte complète (ci-dessus) ; cadre de la rue avec liseré et ombre douce.
  4. ✅ jet « pulvérisateur » → refonte complète (ci-dessus).
  5. ⏳ (pas corrigé) magasin dense en portrait (3 cartes par ligne, textes de 0,7 rem) ; boutons crème au dégradé générique ;
     écran titre très vide autour du canard ; fenêtres Réglages / Missions sans illustration. Pistes pour une prochaine passe.
- Outils : `tools/apercu-rue.html` (5 niveaux, `?deco=1`, `?z=2.4`, `?pouf=0.4`) et `tools/captures-visuel.py` (rue aux 5
  niveaux + haute pression aux 3 paliers en plein jet, mode tournage). Tests : `tests/visuel.test.js` (débit croissant par
  palier, plafond de particules, flaques bornées, son, modules en cache, toile HD, plus d'émojis dans la barre).
- Captures avant / après : `docs/assets/rue-niveau-1..5-avant.jpg` → `rue-niveau-1..5.jpg` ;
  `docs/assets/haute-pression-avant.jpg` → `haute-pression-compact.jpg`, `-pro.jpg`, `-expert.jpg` (et `haute-pression.jpg`).
- À regarder par Jack sur son Xiaomi : temps d'ouverture de l'écran de la rue (peinture du décor) et fluidité du jet Expert.

## Réalisé — 0.11.1 (retour du coordinateur : le jet Expert restait un filet fin, il faut voir la QUANTITÉ d'eau)
- `rendu/jet.js` refait en **buse à jet plat** : éventail d'eau dense et opaque blanc-bleuté (≈ 30°) dont la largeur
  à l'impact suit le rayon de l'outil (demi-largeur ≈ 17 / 27 / 39 au lieu de 5,5 / 8 / 11 : ×3 à ×3,5), filets d'eau
  qui défilent, bourrelet blanc sur la ligne d'impact, **gerbe de rebond** épaisse (nappe + brume + grosses gouttes),
  écume qui bouillonne ; **zone mouillée qui brille** derrière le jet (film d'eau assombri + reflets, dans la
  silhouette de l'objet) ; **coulures nombreuses d'eau grise** (crasse + mousse) ; **paquets de mousse qui fondent**
  et glissent aux bords du jet. Plafond 260 particules (80 en qualité réduite), coulures ≤ 70, mousse ≤ 40 ;
  ce sont les éclaboussures et la brume qui cèdent la place en premier.
- Captures : `docs/assets/haute-pression-{compact,pro,expert}-0.11.0.jpg` (avant) → `haute-pression-{compact,pro,expert}.jpg`.
  Test ajouté dans `tests/visuel.test.js`.

## Reprise (mise à jour 0.11.0)
- Branche `mission/v0.11.0`, PR vers `main` (pas fusionnée : accord de Jack + relecture indépendante).
- Vérifier : `npm test` ; `python3 -m http.server PORT` puis `python3 -I tools/parcours.py http://localhost:PORT/index.html docs/assets` ;
  `python3 -I tools/captures-visuel.py http://localhost:PORT/index.html /tmp/captures` ; `tools/apercu-rue.html?densite=3`.
- Suite possible : point 5 de l'audit ; les vidéos (`tools/videos/generer.py`) profitent directement de la nouvelle rue et du jet.

## Réalisé — 0.12.0 (équipe VIDÉOS v2 : vidéo de référence, retour de Jack du 23/12)
Retour de Jack sur la 1re vidéo : rythme correct, mais « ça se voit que c'est fait par une IA d'il y a 2 ans » : gestes
trop géométriques (diagonales parfaites) et pourtant des zones loupées, pas assez fluide. Objectif : UNE vidéo de
référence « vrai joueur talentueux + vrai monteur », puis des variantes de même qualité (2-3 par semaine dès mi-janvier).
- **Gestes humains** (`tools/videos/gestes.py`) : splines de Catmull-Rom, vitesse selon la loi de puissance 2/3 du geste
  humain (on ralentit dans les virages), accélérations bornées, dérive lente + tremblement de la main, micro-levers du
  doigt entre deux zones éloignées. Motif par outil : aspirateur = grands balayages en arc qui se chevauchent ; mousse =
  zigzags rapides ; brosse = petits cercles elliptiques appuyés qui commencent par la plus grosse tache ; haute pression =
  arcs réguliers ; séchoir = grands arcs amples.
- **Couverture complète** : le geste est planifié sur la VRAIE carte de saleté du jeu (`__tournage.carte(outil)`), couloirs
  qui se chevauchent puis passes de finition amas par amas jusqu'à 0 cellule sale visible ; le plan ne coupe qu'ensuite
  (sauf la brosse, invisible sous la mousse, dont la fin se fait hors champ). Vérifié sans navigateur par
  `tools/videos/verifier_gestes.py` (27 cas objets × outils + allure humaine) lancé par `npm test`.
- **Fluidité** : 60 i/s, la surface est peinte une fois par image (plus de requestAnimationFrame en tournage : aucune
  image dupliquée, vérifié avec `mpdecimate`), accélérés/ralentis faits par l'horloge du jeu, caméra « opérateur »
  (ressort amorti qui suit la main, zoom avec easing), canvas dessiné à 1,6 × la densité pour rester net en zoom.
- **Montage** : un seul objet héros de la crasse à « À neuf ! » (accroche gros plan → mousse → brosse → haute pression →
  séchage → À neuf → avant/après glissé à la main → carte de fin floutée animée), coupes sur les temps de la musique,
  textes en « puces » façon texte natif TikTok (apparition douce, plus de gros contour), retours à la ligne équilibrés,
  zones sûres TikTok (rien sous 75 % de la hauteur ni contre le bord droit). Plus de rond de doigt : l'outil du jeu suit
  le doigt comme sur un vrai enregistrement d'écran. Interface du jeu (bandeau commande, barre d'outils) masquée en tournage.
- **Son** : musique et bruitages rendus en deux pistes puis mixés comme au montage (bruitages compressés : l'aspirateur
  n'écrase plus tout ; musique à niveau constant et présente ; sonie finale -14 LUFS) ; grille de la musique = grille des coupes.
- **Options** : `--objet ID`, `--rue`, `--fps 30|60`, `--theme saint-valentin` (prévu pour l'événement de l'équipe
  Saint-Valentin : paramètre d'URL `&evenement=saint-valentin`, objets dont la fiche a `evenement: "saint-valentin"`,
  6 accroches dédiées `accroches_saint_valentin`) ; 4 textes de suspense FR/EN ; 1 accroche « canard de bain ».
- Corrigé pendant le travail : `doigtPour` (conversion impact → doigt de la haute pression), page qui s'agrandissait quand
  la caméra zoomait (textes coupés à droite), étiquettes AVANT/APRÈS hors de l'écran en zoom.

### Itérations de la vidéo de référence (critique « monteur exigeant »)
1. **It. 1** (37,6 s) : cadrage avec l'interface du jeu (bandeau, barre d'outils) ; haute pression bloquée 14 s (le doigt
   tombait sur la barre d'outils + conversion impact/doigt inversée) ; brosse 9 s ; textes coupés à droite ; séchage vide.
   → interface masquée, doigt gardé sur la surface, `doigtPour` corrigé, brosse plus rapide.
2. **It. 2** (20,6 s) : progression enfin lisible, mais brosse = 4,7 s de mousse blanche (rien ne bouge), texte « Encore
   plus sale » faux sur un seul objet, aspirateur 15 dB plus fort que la musique.
   → brosse montrée 2,3 s puis finie hors champ, textes de suspense, mixage en deux pistes + compresseur.
3. **It. 3** (20,6 s) : mixage homogène (-17 à -24 dB), caméra trop nerveuse au début, retours à la ligne maladroits,
   carafe en verre = « après » pâle, peu spectaculaire.
   → caméra plus douce (ressort 2,6), retours à la ligne équilibrés, comparaison des 40 objets (écart avant/après mesuré) :
   le **canard de bain** gagne (noir → jaune vif, c'est aussi l'icône du jeu sur la carte de fin).
4. **It. 4** (24,6 s, canard) : très bon avant/après ; accroche sur 3 lignes mal coupées, mousse trop longue (4,3 s),
   séchage un peu long.
   → coupure en lignes par recherche du meilleur découpage, mousse 2,9 s max, séchage accéléré.
5. **It. 5** (22,6 s) : montage validé (rythme, textes, avant/après), MAIS contrôle technique : la vidéo sortait en
   360 × 640 (capture CDP brute sans la densité de l'écran simulé ; les vidéos v1 utilisaient la capture Playwright).
   → capture Playwright (vrais 1080 × 1920), test ajouté.
6. **It. 6 = vidéo de référence** (22,6 s, 1080 × 1920, 60 i/s, 0 image dupliquée) :
   `docs/assets/videos/v2-reference-a-neuf-fr.mp4` + images clés `v2-1-accroche`, `v2-3-haute-pression`, `v2-4-aneuf`,
   `v2-5-avant-apres` (commande : `python3 -I tools/videos/generer.py --graine 2027 --objet canard`).
   Limites honnêtes : l'aspirateur change peu l'image (poussière fine sur une crasse épaisse : l'accroche repose surtout
   sur le gros plan crasseux + le texte) ; le jet de haute pression est encore fin (c'est la 0.11.0 qui le renforce) ;
   la mousse est coupée à 2,9 s (petit saut de progression à la coupe, assumé comme un montage).
7. **It. 7 = référence finale, après intégration de `main` 0.11.1** (même commande, 22,6 s) : le jet de haute pression
   en éventail envoie enfin (retour de Jack « on dirait un pschitt »). À surveiller : les coulures grises du rinçage
   ressemblent par moments à des traits sombres verticaux (effet de la 0.11.1, pas du générateur).

### 0.14.0 (relecture de la PR #17 : rien de bloquant ; demandes du coordinateur)
- `main` intégré (Saint-Valentin 0.13.1 fusionné) → version 0.14.0.
- Mise en page verticale : cadrage plus serré (l'objet remplit ~96 % de la largeur, jamais coupé dans l'accroche) et
  **fond flou** : l'établi agrandi et flouté remplit le haut et le bas de l'image au lieu du marron vide
  (`__tournage.fondFlou`, petit canvas 72 × 128 mis à jour à chaque image).
- Règle « reste à faire » déplacée dans le domaine : `resteCellule()` dans `src/domain/surface.js` (testée), utilisée par
  `__tournage.carte()`.
- Accroche Saint-Valentin « Ton crush… » remplacée par « Un cadeau qui compte… et qui brille à nouveau. » (tous publics).
- Vidéo de référence regénérée (it. 8, mêmes réglages) ; le mp4 du dépôt est réduit à 720 × 1280 (CRF 28, ~3 Mo) ; la
  version pleine définition se regénère avec la commande. Variante Saint-Valentin : `--graine 1402 --theme saint-valentin`
  (bouquet de roses, guirlande de cœurs du décor, 20,6 s ; ~20 min de tournage : les pétales de l'événement coûtent cher).
- Corrigé : sur la 1re variante Saint-Valentin, le texte de la carte de fin disparaissait sur certaines images (le calque
  réécrivait le DOM à chaque image) ; il n'est plus réécrit que s'il change (test ajouté), variante refaite : stable.

### Reprise (vidéos v2)
- Branche `mission/videos-v2`, PR vers `main` (NE PAS fusionner sans relecture + accord de Jack).
- `main` 0.11.1 intégré et référence regénérée (it. 7). Variante testée : `--graine 3031 --rue` (tirelire, 27,9 s) :
  même qualité de gestes ; le plan de la rue marche avec les nouveaux bâtiments mais reste une « carte » d'interface
  plein cadre (sans caméra) : laissé en option, à recadrer si Jack le veut par défaut.
- Prochaines pistes : variantes par objet coloré (canard, tirelire, valise, jukebox, vitrail, tapis persan : meilleurs
  écarts avant/après mesurés), éventuel plan « montage rapide » de 2-3 autres « À neuf ! ».

## Reprise (mise à jour 0.9.0)
- Branche `mission/v0.9.0`, PR vers `main` (pas fusionnée : accord de Jack + relecture indépendante).
- Vérifier : `npm test` ; `python3 -m http.server PORT` puis `python3 -I tools/parcours.py http://localhost:PORT/index.html docs/assets`
  (`fr`, `en` ou rien = les deux) ; `tools/parcours-lot2.py … --lot 1/3` ; `node tools/simulation-economie.mjs`.
- Ajouter un texte : une clé dans `textes-fr.js` ET `textes-en.js` (le test refuse sinon), `t("clé")` dans `app.js` ou
  `data-i18n="clé"` dans `index.html`. Ajouter un objet : sa fiche + son entrée dans `DONNEES_EN.objets`.
- À faire plus tard : événements à thème (après la sortie), traduction des captures Play (captures anglaises à refaire avec
  `tools/captures-play.py` en locale anglaise), relecture de l’anglais par un anglophone si possible.

## GO / NO GO avant publication (checklist du plan de Jack)
| Condition | État au 22/12 (0.4.0) |
|---|---|
| Commandes terminables, aucun blocage critique | ✅ tests : les 20 objets à 100 % avec le matériel de base ; parcours réel portrait + paysage |
| Sauvegarde récupérable | ✅ sauvegarde tolérante aux mises à jour, 3 copies de secours, migration du prototype |
| Performances validées sur Android | ⏳ à mesurer par Jack sur son Xiaomi (compteur : `?fps=1` ou 5 appuis sur « Version ») |
| Interface validée sur Android | ⏳ bêta APK à tester par Jack et des testeurs externes |
| Économie testée | ✅ simulée (Pro à la 2e-6e commande, Expert à la 35e, atelier à la 58e) ; ⏳ à confirmer en bêta |
| Droits des visuels et de l'audio | ✅ tout est dessiné et synthétisé par le code ; prototype de Jack sous licence MIT |
| Fiche Play et déclarations cohérentes avec le jeu | ✅ brouillon prêt (aucune pub, aucune donnée), e-mail de contact ajouté |
| AAB testé | ⏳ workflow prêt ; AAB signé dès que Jack ajoute les secrets de la clé d'importation |
| Exigences du compte (organisation / DUNS, test fermé) | ⏳ côté Jack (Play Console) |
**Verdict actuel : NO GO** tant que les ⏳ ne sont pas levés — normal à ce stade, aucun blocage technique connu.

## Reprise (mise à jour 0.4.0)
- Branches empilées : `mission/v0.1.1-deploiement` → `v0.1.2-sauvegarde` → `v0.2.0` → `v0.3.0` → `v0.4.0`
  (PR #1 à #5, à fusionner dans l'ordre avec l'accord de Jack).
- Vérifier : `npm test` ; `python3 -m http.server PORT` puis `python3 -I tools/parcours.py http://localhost:PORT/index.html`,
  `tools/captures-play.py`, `tools/apercu-objets.html` (`?sale=0`, `?or=1`).

## Reste à faire (mis à jour 0.3.0)
- Mesure réelle sur le Xiaomi de Jack avec le compteur (`?fps=1` ou 5 appuis sur la version).
- Musique facultative ; AAB Google Play (clé d'importation dans les secrets) ; politique de confidentialité ; fiche Play.
- Contenu P2 suivant : défis, commandes VIP, nouveaux objets par mise à jour.

## Reste à faire (mis à jour 0.2.0)
- Objets 16 à 20 (gant, bonnet, chausson, trousse de `docs/objets-a-venir.md`, + un objet bois ou cuir).
- Mesure réelle des performances sur le Xiaomi de Jack ; musique facultative ; AAB Google Play ; fiche Play.
