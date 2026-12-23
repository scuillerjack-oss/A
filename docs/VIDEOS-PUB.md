# Vidéos publicitaires d'À neuf ! (TikTok, Instagram Reels, YouTube Shorts)

Depuis la 0.10.0, le dépôt contient un **générateur de vidéos** : il joue le VRAI jeu tout seul dans un navigateur
invisible, filme le nettoyage image par image, monte une vidéo verticale de ~30 s (1080 × 1920, 30 images/s) avec
textes, musique du jeu et bruitages du jeu, en français ou en anglais. Chaque vidéo est différente (objets, niveaux de
saleté, ordre, accroche, musique, doigt visible ou non), tirée d'une « graine ».

## 1 commande

Sur l'ordinateur, dans le dossier du dépôt :

```
python3 -I tools/videos/generer.py --nombre 5 --langue fr
```

Les vidéos arrivent dans `videos/` (dossier jamais envoyé sur GitHub). Compter ~8 minutes par vidéo sur un petit
ordinateur (la vidéo reste parfaitement fluide : le temps du jeu est avancé image par image).

Options utiles :
- `--langue en` (anglais) ou `--langue tout` (chaque vidéo en FR **et** en EN, mêmes images) ;
- `--graine 2027` : refaire exactement les mêmes vidéos (sinon, nouvelle graine à chaque fois) ;
- par défaut, la fin dit « Bientôt sur Google Play » ; **`--appel gratuit`** (« Gratuit sur Google Play ») seulement
  **une fois le jeu en ligne** (voir les règles) ;
- `--doigt oui` / `--doigt non` : montrer (ou pas) le rond du doigt sur l'écran (par défaut : 7 vidéos sur 10) ;
- `--images DOSSIER` : 3 images clés par vidéo (pour une miniature ou un post Instagram).

Il faut : Python 3, Playwright avec Chromium (`pip install playwright` puis `playwright install chromium`), ffmpeg.

## Ce que contient une vidéo (~30 s)
1. **Accroche** (0-4,5 s) : un objet TRÈS sale (niveau 4-5), la phrase d'accroche en haut, le premier coup d'aspirateur.
2. **3 ou 2 plans de nettoyage** (3,6 s chacun) : d'autres objets, mousse, brosse, haute pression… avec le nom de l'outil.
3. **« À NEUF ! »** : le dernier geste, l'objet brille (l'effet du jeu), le petit air de victoire du jeu.
4. **L'atelier grandit** (7 vidéos sur 10) : la vraie vue de la rue, de la cabane à la grande enseigne ;
   sinon un 2e « à neuf » sur un autre objet.
5. **Avant / après** de l'objet de l'accroche (volet qui glisse).
6. **Carte de fin** : icône, « À neuf ! », « Bientôt sur Google Play » (ou « Gratuit sur Google Play » avec `--appel gratuit`, jeu en ligne), « Images réelles du jeu ».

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

Les textes importants sont au centre de l'image (jamais dans les 15 % du bas ni le bord droit, où les applis mettent
leurs boutons).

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
  (`preparer`, `avancer`, `outil`, `rue`, `agrandir`, `photoAvant`, `avantApres`, `texte`, `zoom`, `doigt`, `fin`, `journalSon`…).
- Horloge : `page.clock` de Playwright (horloge simulée) avancée de 1/30 s par image ; gestes = vrais événements
  tactiles (CDP) sur des trajectoires en lacets arrondis.
- Son : chaque appel aux bruitages est noté pendant le tournage, puis `tools/videos/bande-son.html` rejoue ces appels
  et la partition générative avec les classes `Audio` et `Musique` du jeu dans un `OfflineAudioContext`.
- Montage : un MP4 par plan (JPEG → ffmpeg, H.264 `veryfast`), collés sans réencodage, son AAC ajouté sans toucher à
  l'image (`loudnorm` -14 LUFS, niveau conseillé pour les réseaux).
