# Fiche Google Play — À neuf ! (brouillon prêt à copier)

À saisir dans la Play Console (Présence sur le Store → Fiche principale). Rien n’est publié automatiquement.

## Identité
- **Nom de l’application** (30 caractères max) : `À neuf ! L’atelier` (18)
- **Identifiant du paquet** : `fr.jsgames.aneuf` (décision de Jack du 28/12/2026, règle du studio `fr.jsgames.<nom-du-jeu>` ;
  définitif dès le premier envoi : ne plus le changer). L'APK de bêta garde `io.github.scuillerjackoss.aneuf` (autre appli,
  sauvegarde de bêta conservée) : voir `scripts/identifiants-appli.js`.
- **Catégorie** : Jeux → **Simulation** (alternative : Occasionnel / Casual)
- **Tags suggérés** : nettoyage, relaxant, restauration, satisfaisant
- **Coordonnées** : e-mail de contact : `scuillerjack@gmail.com` (obligatoire) ; site facultatif : https://scuillerjack-oss.github.io/A/
- **Politique de confidentialité (URL)** : https://scuillerjack-oss.github.io/A/privacy.html
  (même adresse de base que l'APK de bêta, `scripts/apk-beta-config.js` ; à confirmer au premier déploiement du site)

## Description courte (80 caractères max)
`Nettoie et restaure des objets sales dans ton atelier : relaxant et satisfaisant` (80 caractères, la limite)

## Description longue (4 000 caractères max)
```
Bienvenue dans ton atelier de restauration !

Des clients t’apportent leurs objets les plus abîmés : un paillasson boueux, un ourson tout gris,
une théière noircie, une botte couverte de boue, une guitare oubliée au grenier… À toi de leur
rendre leur éclat.

✨ UN NETTOYAGE VRAIMENT SATISFAISANT
Aspire la poussière, vaporise le produit, frotte les taches, rince la mousse au jet haute pression, sèche les zones
humides. Chaque geste se voit et s’entend : bulles, gouttes, étincelles… jusqu’au « À neuf ! ».

🧵 100 OBJETS, 10 MATIÈRES
Tissu, laine, cuir, bois, métal, plastique, verre, céramique… Chaque matière réagit à sa façon :
le métal résiste sans produit, la peluche boit l’eau, le verre se voile de calcaire.

🧰 33 OUTILS À COLLECTIONNER
Gagne des pièces à chaque commande et trouve l’outil idéal pour chaque matière : plumeau, brosse vapeur,
brosse rotative, canon à air chaud… en qualité Pro puis Expert. Puis embellis ton atelier.

🏠 DE LA CABANE À LA GRANDE ENSEIGNE
Améliore ton atelier en 5 étapes : des commandes plus grosses, mieux payées… et des objets
de plus en plus crasseux. Décore ta rue, relève les missions du jour, sur une musique douce d’atelier.

⭐ ÉTOILES, PRIMES ET ÉDITIONS DORÉES
Livre un travail impeccable pour obtenir 3 étoiles et un pourboire. Compare l’avant et l’après
d’un glissement de doigt. Les plus attentifs trouveront de rares éditions dorées pour leur collection.

📱 PENSÉ POUR LE TÉLÉPHONE
Jouable en portrait et en paysage, hors ligne, sans compte. Ta partie reste sur ton téléphone.
Disponible en français et en anglais.

Un jeu JS GAMES, conçu en France.
```

## English listing (0.9.0 — Play Console → Store presence → Main store listing → Manage translations → English)
Add English (United States) and English (United Kingdom) as translations; the game asks for the language on first launch
(French or English), then keeps two language buttons on the title screen (also in the settings).
- **App name** (30 characters max): `À neuf! Restore & Clean` (23)
- **Short description** (80 characters max): `Clean & restore filthy objects in your cosy workshop: relaxing & satisfying` (75)
- **Full description** (4,000 characters max):
```
Welcome to your restoration workshop!

Customers bring you their most battered belongings: a muddy doormat, a grey teddy bear,
a blackened teapot, a boot caked in mud, a guitar forgotten in the attic… Your job: make them
good as new.

✨ TRULY SATISFYING CLEANING
Vacuum the dust, spray the cleaner, scrub the stains, blast the foam away with the pressure washer,
dry the damp spots. Every move can be seen and heard: bubbles, droplets, sparkles… all the way to
"good as new!".

🧵 100 ITEMS, 10 MATERIALS
Fabric, wool, leather, wood, metal, plastic, glass, ceramic… Each material behaves its own way:
metal resists without cleaner, plush soaks up water, glass clouds over with limescale.

🧰 UPGRADE YOUR GEAR
Earn coins with every order and find the ideal tool for each material among 33: feather duster,
steam brush, drill brush, hot air blower… in Pro then Expert quality. Stubborn grime needs the right one!

🏠 FROM SHACK TO FLAGSHIP STORE
Upgrade your workshop in 5 stages: bigger, better-paid orders… and ever dirtier items.
Decorate your street, complete daily missions, all to a gentle workshop soundtrack.

⭐ STARS, BONUSES AND GOLDEN EDITIONS
Deliver spotless work to earn 3 stars and a tip. Compare before and after with a swipe.
The most attentive will find rare golden editions for their collection.

📱 MADE FOR YOUR PHONE
Play in portrait or landscape, offline, no account. Your progress stays on your phone.
Available in English and French.

A JS GAMES game, made in France.
```
- **Privacy policy (URL)**: https://scuillerjack-oss.github.io/A/privacy.html (French and English on the same page, `#en`).
- **Phone screenshots (English)**: `docs/assets/play-en-1-titre.png` … `play-en-6-collection.png` (1080 × 1920),
  regenerate with `ANEUF_LOCALE=en python3 -I tools/captures-play.py http://localhost:PORT`.

## Classification du contenu (questionnaire IARC à remplir dans la Play Console)
- Violence, peur, sexualité, langage grossier, drogues, jeux d’argent : **non**.
- Interaction entre utilisateurs, partage de position, achats numériques : **non** (dans cette version).
- Contenu généré par les utilisateurs : **non**.
- Résultat attendu : **PEGI 3 / Tout public**.
- **Public cible** : 13 ans et plus conseillé (si « moins de 13 ans » est coché, la règle « Familles » de Google
  impose des exigences supplémentaires sur la pub ; à décider avec Jack avant d’activer la pub).
- **Sécurité des données** : « Aucune donnée collectée ni partagée » ; données chiffrées en transit : sans objet.
- **Annonces** : « Non, mon application ne contient pas d’annonces » (à changer le jour où la pub sera activée).

## Éléments graphiques
| Élément | Exigence Google Play | Fichier prêt |
|---|---|---|
| Icône | PNG 32 bits, 512 × 512, ≤ 1 Mo | `docs/assets/icone-512.png` |
| Image de présentation | JPEG ou PNG 24 bits (sans transparence), 1024 × 500 | `docs/assets/presentation-1024x500.png` |
| Captures téléphone | 2 à 8, JPEG ou PNG 24 bits, côtés de 320 à 3 840 px, rapport ≤ 2:1 ; 1080 × 1920 recommandé | `docs/assets/play-1-titre.png` … `play-6-collection.png` (1080 × 1920) |
| Captures tablette 7" et 10" | facultatives (sauf pour être mis en avant sur tablette) | à faire plus tard |
| Vidéo YouTube | facultative | — |

Régénérer les captures : `python3 -m http.server PORT` puis `python3 -I tools/captures-play.py http://localhost:PORT`.

## Avant l’envoi
- [ ] Secrets de la clé d’importation dans GitHub (`PLAY_UPLOAD_KEYSTORE_BASE64`, `PLAY_UPLOAD_KEYSTORE_PASSWORD`,
      `PLAY_UPLOAD_KEY_ALIAS`, `PLAY_UPLOAD_KEY_PASSWORD`) → le workflow « AAB Google Play » produit l’AAB signé.
- [x] E-mail de contact complété dans la politique de confidentialité et la fiche (scuillerjack@gmail.com).
- [ ] Test fermé avec testeurs (exigence Google pour les nouveaux comptes personnels : 12 testeurs pendant 14 jours ;
      à vérifier dans la Play Console selon le type de compte, organisation ou personnel).
