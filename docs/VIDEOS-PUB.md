# Vidéos publicitaires d'À neuf ! (TikTok, Instagram Reels, YouTube Shorts)

Depuis la 0.10.0, le dépôt contient un **générateur de vidéos** : il joue le VRAI jeu tout seul dans un navigateur
invisible, filme le nettoyage image par image et monte une vidéo verticale (1080 × 1920) avec textes, musique du jeu et
bruitages du jeu, en français ou en anglais. **Depuis la 0.12.0 (« vidéos v2 »)** : 60 images/s, gestes de vrai joueur,
caméra de monteur, un seul objet suivi de la crasse au « À neuf ! » (retour de Jack sur la 1re vidéo : « ça se voit que
c'est fait par une IA »). Chaque vidéo est différente (objet, saleté, accroche, musique, gestes), tirée d'une « graine ».

## 1 commande

Sur l'ordinateur, dans le dossier du dépôt :

```
python3 -I tools/videos/generer.py --nombre 3 --langue fr
```

Les vidéos arrivent dans `videos/` (dossier jamais envoyé sur GitHub). Compter **~6 minutes par vidéo** sur un petit
ordinateur (la vidéo reste parfaitement fluide : le temps du jeu est avancé image par image).

Options utiles :
- `--langue en` (anglais) ou `--langue tout` (chaque vidéo en FR **et** en EN, mêmes images) ;
- `--graine 2027` : refaire exactement les mêmes vidéos (sinon, nouvelle graine à chaque fois) ;
- `--objet theiere` : choisir l'objet héros (identifiant du jeu : `tapis`, `jukebox`, `basket`…) ;
- `--theme saint-valentin` : vidéo de l'événement (un objet de l'événement, son décor, accroches dédiées) ;
- `--rue` : ajouter le plan « ton atelier s'agrandit » (vue de la rue) ;
- par défaut, la fin dit « Bientôt sur Google Play » ; **`--appel gratuit`** (« Gratuit sur Google Play ») seulement
  **une fois le jeu en ligne** (voir les règles) ;
- `--fps 30` : vidéo en 30 images/s (fichier plus léger ; 60 par défaut, plus fluide) ;
- `--images DOSSIER` : images clés de chaque vidéo (accroche, brosse, haute pression, à neuf, avant/après, fin) pour
  une miniature ou un post Instagram.

Il faut : Python 3, Playwright avec Chromium (`pip install playwright` puis `playwright install chromium`), ffmpeg.

## Ce que contient une vidéo (20-30 s)
Un seul objet, du début à la fin (comme les vidéos « satisfaisantes » qui marchent) :
1. **Accroche** (0-3 s) : gros plan sur l'objet TRÈS sale (niveau 4-5), l'aspirateur déjà en mouvement dès la
   1re image, la phrase d'accroche ; la caméra recule doucement.
2. **Mousse** : zigzags rapides du pulvérisateur.
3. **Brosse** : petits cercles appuyés, d'abord sur la plus grosse tache (léger ralenti), texte de suspense
   (« Attends la fin… »).
4. **Haute pression** : arcs réguliers, la mousse part, l'objet apparaît (le jet démarre pile sur la coupe).
5. **Séchage → « À neuf ! »** : l'objet brille (l'effet du jeu), petit « punch » de caméra.
6. *(option `--rue`)* l'atelier grandit.
7. **Avant / après** : le volet est glissé « à la main » (aller, petit retour, puis jusqu'au bout).
8. **Carte de fin** : l'objet propre flouté, icône, « À neuf ! », « Bientôt sur Google Play », « Images réelles du jeu ».

Les coupes tombent sur les temps de la musique ; accélérés et ralentis sont faits en avançant l'horloge du jeu plus ou
moins vite à chaque image (jamais d'image dupliquée). Les gestes sont planifiés sur la vraie carte de saleté du jeu :
la main repasse sur chaque zone encore sale jusqu'à ce qu'il ne reste rien (aucune zone oubliée à l'écran).

Les accroches sont dans `tools/videos/accroches.json` (24 en FR et EN). Tu peux en ajouter : une ligne
`{ "fr": "…", "en": "…" }`, et `"objets": ["tapis"]` si la phrase parle d'un objet précis (la vidéo commence alors par lui).

## Publier : conseils
**Fréquence** : 3 à 5 vidéos par semaine, régulièrement (mieux vaut 3 chaque semaine que 15 d'un coup).
Une vidéo = une publication sur les 3 plateformes (le même fichier convient aux trois).

**Horaires** (heure française, à ajuster avec les statistiques du compte après 2-3 semaines) :
- semaine : 12 h-13 h (pause déjeuner) ou 18 h 30-21 h ;
- week-end : 10 h-12 h ou 17 h-20 h.

**Formats** :
| Plateforme | Format | Durée | À faire |
|---|---|---|---|
| TikTok | 9:16, 1080 × 1920 | 30 s parfait (jusqu'à 10 min) | ajouter un son tendance PAR-DESSUS est possible, mais garder le son du jeu en fond |
| Instagram Reels | 9:16, 1080 × 1920 | 30 s parfait (jusqu'à 3 min) | choisir l'image « avant/après » comme couverture (`--images`) |
| YouTube Shorts | 9:16, 1080 × 1920 | < 60 s | titre court + `#Shorts` |

Les textes sont placés dans la zone sûre des applis : sous le bandeau du haut (12 % de la hauteur), jamais dans le
quart du bas (légende, musique) ni contre le bord droit (boutons j'aime / partager).

**Légende** (exemples) :
- FR : « Tu tiendrais jusqu'à l'avant/après ? 🧽✨ À neuf ! — bientôt sur Google Play » (après la sortie : « gratuit sur Google Play »)
- EN : « Can you watch until the before/after? 🧽✨ À neuf! — coming soon to Google Play » (after release: « free on Google Play »)

**Hashtags** (5 à 8 par vidéo, en mélangeant) :
- FR : `#satisfaisant #nettoyage #asmr #jeumobile #avantapres #jeuandroid #relaxant #restauration`
- EN : `#satisfying #cleaning #asmr #mobilegame #beforeandafter #androidgame #oddlysatisfying #restoration`
- Toujours : `#aneuf` (le nom du jeu) et, sur YouTube, `#Shorts`.

**Astuce** : la 1re seconde décide de tout. Si une vidéo marche mieux que les autres, regarde son accroche et
refais-en d'autres dans le même esprit (ajoute des accroches proches dans `accroches.json`).

## Règles (à respecter à chaque publication)
- **Que des vraies images du jeu** : le générateur filme le jeu tel qu'il est (le mode tournage ne fait que cacher des
  boutons et ajouter les textes). Ne jamais retoucher une vidéo pour montrer quelque chose qui n'existe pas.
- **Pas de fausse promesse** : pas d'argent à gagner, pas de cadeau, pas de fonctionnalité future présentée comme déjà là.
  Le matériel Pro/Expert et les grands niveaux d'atelier montrés existent vraiment dans le jeu (ils se débloquent en
  jouant : ne pas écrire « dès le début »).
- **« Gratuit sur Google Play » seulement quand le jeu est en ligne** : d'ici là, garder le réglage par défaut (« Bientôt »), puis `--appel gratuit`.
- Le jeu affichera des pubs : ne jamais écrire « sans pub ».
- Musique et bruitages : ceux du jeu, synthétisés par le code (aucun droit à payer). Si tu ajoutes un son tendance
  de TikTok, utilise seulement ceux que l'appli propose (licence de la plateforme), jamais un MP3 trouvé ailleurs.
- Les vidéos ne coûtent rien (0 €) : elles sont faites sur l'ordinateur, aucun service payant.

## Pour les sessions Claude (technique)
- Mode tournage : `?tournage=1` (site et APK de bêta seulement), module `src/presentation/ui/tournage.js`, chargé par
  `app.js` derrière `OUTILS_BETA` ; supprimé du build Google Play par `scripts/build.js` (tests `tests/tournage.test.js`).
  Il bloque la sauvegarde en lecture seule, coupe pubs/consentement/astuces, et expose `window.__tournage`
  (`preparer`, `avancer`, `outil`, `rue`, `agrandir`, `photoAvant`, `avantApres`, `texte`, `fin`, `finAnimer`,
  `journalSon`, et depuis la 0.12.0 : `imageParImage`, `peindre`, `densite`, `camera`, `carte`, `doigtPour`, `rayon`,
  `cellules`). `catalogue()` renvoie aussi `evenement` (champ `evenement` — ou `theme` — de la fiche d'objet) : c'est
  ce que lit `--theme` pour choisir l'objet héros de l'événement (paramètre d'URL `&evenement=saint-valentin`).
- Horloge : `page.clock` de Playwright (horloge simulée) avancée de vitesse × 1/60 s par image ; la surface est peinte
  UNE fois par image (`imageParImage`, plus de requestAnimationFrame) : ni image dupliquée, ni saut. Gestes = vrais
  événements tactiles (CDP).
- Gestes (`tools/videos/gestes.py`, sans dépendance) : splines de Catmull-Rom, vitesse selon la loi de puissance 2/3 du
  geste humain (ralentit dans les virages), accélérations bornées, dérive + tremblement de la main ; motifs par outil
  (aspirateur : grands balayages en arc qui se chevauchent ; mousse : zigzags ; brosse : petits cercles elliptiques qui
  insistent sur les taches ; haute pression : arcs réguliers ; séchoir : grands arcs) ; puis passes de finition amas par
  amas d'après `__tournage.carte(outil)` jusqu'à 0 cellule sale. `tools/videos/verifier_gestes.py` (lancé par
  `npm test`) vérifie la couverture complète et l'allure humaine sur des objets simulés.
- Cadre vertical : l'objet remplit ~96 % de la largeur ; le haut et le bas de l'image montrent l'établi agrandi et
  flouté (`fondFlou`), comme un monteur qui recadre une vidéo horizontale.
- Caméra : ressort amorti qui suit la main avec retard, zoom par plan avec easing ; densité du canvas × 1,6 pour rester
  net quand on zoome. Pas de rond de doigt : l'outil du jeu suit le doigt, comme sur un vrai enregistrement d'écran.
- Son : chaque appel aux bruitages est noté (heure du jeu) puis recalé sur l'heure de la vidéo (accélérés compris) ;
  `tools/videos/bande-son.html` rejoue ces appels et la partition générative du jeu (`depart: 0` : même grille que les
  coupes) dans un `OfflineAudioContext`.
- Montage : un seul flux JPEG → ffmpeg (H.264 `veryfast`, CRF 18, 60 i/s), son AAC ajouté sans toucher à l'image
  (`loudnorm` -14 LUFS).
- Réglages rapides : `A_NEUF_VIDEO_DEBUG=1` (durée de chaque plan), `A_NEUF_VIDEO_REPETITION=1` (répétition sans
  capture, pour régler les durées).
