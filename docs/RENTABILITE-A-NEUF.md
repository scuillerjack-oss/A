# Fiche de rentabilité — À neuf ! (mise à jour 0.9.0, 23/12/2026 : anglais, musique, décorations de la rue)

Règle du studio : « aucun jeu à perte ». Fiche à mettre à jour avant chaque publication.
Chiffres = **ordres de grandeur prudents**, pas des promesses. Les vrais chiffres viendront d’AdMob et de la Play Console.

## 1. Coûts réels

| Poste | Coût |
|---|---|
| Hébergement / serveur | 0 € : le jeu tourne dans le téléphone (sauvegarde locale, aucun serveur) |
| Site de bêta (GitHub Pages) + compilation (GitHub Actions) | 0 € tant que le dépôt est **public** |
| Compte Google Play Console | 0 € (déjà payé, une seule fois) |
| Graphismes, sons, musique | 0 € : tout est dessiné et synthétisé par le code, musique d’ambiance comprise (0.9.0, générée en direct, aucun fichier ni droit à payer) |
| Traduction anglaise | 0 € : faite dans le jeu (0.9.0), fiche Play anglaise prête |
| Polices | 0 € : polices du téléphone (aucune police téléchargée) |
| Vidéos publicitaires (TikTok / Reels / Shorts) | 0 € : générées sur l'ordinateur à partir du vrai jeu (0.10.0, `tools/videos/`), musique et bruitages du jeu ; publication sur ses propres comptes (gratuit) |
| Temps de Jack | non payé : le seul vrai coût |

**Seuil de rentabilité : 1 joueur.** Le jeu ne peut pas perdre d’argent tant que ces coûts restent à 0 €.

⚠️ Point de vigilance : si le dépôt passe en **privé** après la sortie, GitHub Pages n’est plus gratuit
(il faut GitHub Pro, ~4 $/mois). L’AAB Google Play embarque le jeu et n’a pas besoin du site : il suffira alors
d’arrêter le site de bêta (ou de garder un dépôt public pour la bêta). À trancher avec Jack avant de passer en privé.

## 2. Modèle retenu par Jack (22/12/2026, rythme revu le 29/12/2026 en 0.23.0) : emplacements de TEST seulement, rien de réel n'est branché

Jeu « une session » : beaucoup de joueurs ne jouent qu'une journée. D'où :
- **Pub imposée au bilan** : dès la 5e commande, puis toutes les 3 commandes à un objet, toutes les 2 à plusieurs objets,
  au moins 3 min d'écart (simulation sans la limite des 3 min : 3 pubs en 10 commandes, 7 en 20, 17 en 40) ; jamais pendant
  un geste, jamais dans le tutoriel, jamais après refus du consentement, jamais pour « Sans pub ».
- **Pubs récompensées facultatives** : « ×2 sur le gain de cette commande » (une fois par commande) et « coup de pouce »
  (1 ou 2 pubs quand il manque un peu de pièces pour un achat ; 1 pub = environ une commande).
- **Achat « Sans pub » à 2,99 €** (net ≈ 2,12 €) : plus de pub imposée, les récompensées restent possibles.
- Rétention légère : commande du jour (+50 %), 3 missions par jour, agrandissement de l'atelier (5 niveaux).

⚠️ **0.27.0 : le jeu a une fin** (36 commandes avec 60 objets, environ 56 avec 100). Un joueur qui finit voit au plus une quinzaine
de pubs imposées (une vingtaine avec 100 objets) : la ligne « Fans » ci-dessous (~180 commandes, 58 pubs) est donc **surestimée**
et le total aussi. À recalculer avant la publication, une fois le nombre d'objets fixé.

## 3. Revenu par joueur (3 profils)

Hypothèses de jeu (≈ 1 min par objet, ≈ 1,5 objet par commande) :

| Profil | Part des joueurs | Jeu | Pubs imposées vues | Pubs récompensées | Achète « Sans pub » |
|---|---|---|---|---|---|
| Une seule journée | 70 % | ~20 min, ~10 commandes | 2 | 1,5 | ~0 % |
| Quelques jours | 25 % | 3 jours, ~30 commandes | 9 | 6 | 1 % |
| Fans | 5 % | 15 jours, ~180 commandes | 58 | 40 | 10 % |

Pour 1 000 joueurs : ≈ 6 550 pubs imposées et ≈ 4 550 pubs récompensées (cas central), 7 à 8 achats « Sans pub ».

| Pour 1 000 joueurs | Prudent | Central | Optimiste |
|---|---|---|---|
| Pubs imposées (France : 2 € / 4 € / 7 € les 1 000 ; servies 60 / 80 / 90 %) | 8 € | 21 € | 41 € |
| Pubs récompensées (5 € / 9 € / 15 € les 1 000 ; moins ou plus de joueurs qui acceptent) | 8 € | 33 € | 80 € |
| « Sans pub » (0,5-5 % / 1-10 % / 1,5-15 % selon le profil), net | 8 € | 16 € | 24 € |
| **Total net pour 1 000 joueurs** | **≈ 24 €** | **≈ 70 €** | **≈ 145 €** |
| Soit par joueur | ≈ 0,02 € | ≈ 0,07 € | ≈ 0,15 € |

## 4. Prévision selon les téléchargements (net avant cotisations URSSAF, ~22 %)

| Téléchargements par mois | Prudent | Central | Optimiste |
|---|---|---|---|
| 500 (sans aucune promotion, petite fiche) | 12 € | 35 € | 73 € |
| 2 000 (fiche soignée, quelques vidéos courtes) | 48 € | 140 € | 290 € |
| 10 000 (vidéos courtes régulières qui prennent) | 240 € | 700 € | 1 450 € |

**Seuil de rentabilité : 1 joueur** (0 € de coût de fonctionnement). Avis franc : sans promotion, un nouveau jeu casual
fait souvent quelques centaines de téléchargements par mois ; ce sont les vidéos courtes (TikTok, Shorts, Reels) qui peuvent
faire passer à quelques milliers. Le modèle « pub au bilan dès la 5e commande » multiplie le revenu d'un joueur d'un
jour par ≈ 4 par rapport à « une pub toutes les 10 minutes », sans gêner le geste. Les chiffres réels (valeur des pubs,
taux d'acceptation, rétention) ne seront connus qu'après la sortie ; premiers virements AdMob à partir de 70 € cumulés.

## 5. Économie du jeu (simulée par les tests, `tests/partie.test.js`)

- Une commande rapporte 14 à 30 pièces au début (≈ 40 à 70 vers la commande 50), + prime d’ordre 4 et pourboire 3 étoiles.
- Premier achat Pro dès la 2e commande ; tout le matériel Pro vers la 6e ; tout l’Expert vers la 35e commande
  (joueur parfait simulé ; un vrai joueur sera plus lent).
- 0.2.1 : après l’Expert, 5 **améliorations d’atelier** (200 à 480 pièces, 1 660 au total) décorent l’établi et
  donnent chacune +10 % de pièces par commande acceptée (+50 % au total). Simulation : Expert complet commande 35,
  atelier complet commande 58. Rien de payant. Au-delà : prochains contenus (objets rares, défis, nouveaux paliers).

- **0.9.0 : décorations de la rue** (le « puits » de pièces de fin de partie) : 10 décorations purement décoratives
  (300 à 3 200 pièces, **15 000 au total**), débloquées avec le niveau d’atelier. Simulation (`node tools/simulation-economie.mjs`,
  joueur parfait « tout », 160 commandes) : maisonnette commande 47, boutique 54, atelier de quartier 62, grande enseigne 72 ;
  décorations achetées de la commande 74 à la **108** (la dernière, la plaque, à la 108). Sans elles, ce joueur finissait
  avec ≈ 25 700 pièces sans usage à la commande 150. Après la 108, les pièces s’accumulent à nouveau (≈ 500 par commande
  avec l’atelier complet) : prochain puits à prévoir avec les événements à thème (après la sortie).

## 6. Marché anglophone (0.9.0)

Le jeu est maintenant en anglais pour tous les téléphones qui ne sont pas réglés en français (choix aussi dans les
réglages), avec une fiche Play anglaise (`docs/fiche-play-store.md`). Effets attendus, en ordres de grandeur :
- **Plus de joueurs possibles** : une fiche uniquement française ne se montre bien qu’aux joueurs francophones ;
  en anglais, la fiche peut apparaître dans les recherches du monde entier (« cleaning game », « restore », « ASMR »).
  Les vidéos courtes (TikTok/Shorts) en anglais touchent un public bien plus large.
- **Pubs mieux payées aux États-Unis, au Royaume-Uni, au Canada, en Australie** : souvent 2 à 4 fois la France pour un
  jeu casual ; mais une grosse part des téléchargements anglophones vient aussi de pays où la pub paie bien moins (Inde,
  Philippines, Nigeria…). Valeur moyenne retenue pour 1 000 joueurs « monde anglophone » :

| Pour 1 000 joueurs anglophones (mélange de pays) | Prudent | Central | Optimiste |
|---|---|---|---|
| Valeur des pubs par rapport à la France | ×0,7 | ×1,2 | ×2 |
| **Total net pour 1 000 joueurs** (même comportement de jeu qu’en §3) | **≈ 17 €** | **≈ 85 €** | **≈ 290 €** |

| Téléchargements par mois (France + anglais) | Prudent | Central | Optimiste |
|---|---|---|---|
| 1 000 (500 FR + 500 EN, sans promotion) | 20 € | 78 € | 220 € |
| 5 000 (1 000 FR + 4 000 EN, vidéos courtes en anglais) | 92 € | 410 € | 1 300 € |

Avis franc : l’anglais ne garantit pas des téléchargements (la concurrence des jeux de nettoyage est forte en anglais),
mais il multiplie le public possible pour un coût de 0 €. Le levier reste la vidéo courte « avant/après ». Les vrais
chiffres viendront d’AdMob (par pays) après la sortie. Toujours **0 € de coût** : seuil de rentabilité 1 joueur.
