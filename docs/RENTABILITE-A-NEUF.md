# Fiche de rentabilité — À neuf ! (mise à jour 0.28.0, 31/12/2026 : recalcul sur une base de 100 objets, demande de Jack)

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

## 3. Revenu par joueur, base 100 objets (recalcul du 31/12/2026)

100 objets = 56 commandes (19 à un objet, 30 à deux, 7 à trois) = environ 2 h de jeu (hypothèse : 1 min par objet + 30 s de menus
par commande). Nombre de pubs imposées calculé avec les vraies règles du jeu (`peutAfficherPubImposee`, 3 min d'écart comprises).

| Profil | Part des joueurs (hypothèse) | Jeu | Pubs imposées | Pubs récompensées | Achète « Sans pub » |
|---|---|---|---|---|---|
| Une seule journée | 70 % | 10 commandes, ~20 min | 3 | 1,5 | ~0 % |
| Quelques jours | 25 % | 30 commandes, ~1 h | 12 | 5 | 0,5 % |
| Va jusqu'au bout | 5 % | 56 commandes, ~2 h | 22 | 10 | 4 % |

| Pour 1 000 joueurs (France) | Prudent | Central | Optimiste |
|---|---|---|---|
| Joueurs qui refusent les pubs (aucune pub imposée) | 40 % | 30 % | 20 % |
| Pubs imposées (2 € / 4 € / 7 € les 1 000 ; servies 60 / 80 / 90 %) | 4,5 € | 14 € | 31 € |
| Pubs récompensées (5 € / 9 € / 15 € les 1 000) | 4 € | 20 € | 60 € |
| « Sans pub », net 2,12 € par achat | 3 € | 7 € | 17 € |
| **Total** | **≈ 12 €** | **≈ 41 €** | **≈ 109 €** |

L'ancienne estimation (≈ 70 € en central) supposait un jeu sans fin (180 commandes pour les fans) et oubliait les joueurs qui
refusent les pubs. Les tarifs, parts de joueurs et taux d'acceptation restent des hypothèses jusqu'aux premiers chiffres AdMob.

## 4. Prévision selon les téléchargements (avant cotisations URSSAF et impôts)

| Téléchargements par mois | Prudent | Central | Optimiste |
|---|---|---|---|
| 500 (sans promotion) | 6 € | 20 € | 55 € |
| 2 000 (fiche soignée, quelques vidéos courtes) | 24 € | 82 € | 220 € |
| 10 000 (vidéos courtes régulières qui prennent) | 120 € | 410 € | 1 090 € |

**Seuil de rentabilité : 1 joueur** (0 € de coût de fonctionnement). Avis franc : sans promotion, un nouveau jeu casual fait
souvent quelques centaines de téléchargements par mois. Ce qui pèse le plus : le nombre de téléchargements (vidéos), puis les pubs
récompensées (moitié du revenu), puis les nouveaux objets qui font revenir les joueurs qui ont fini.

## 5. Économie du jeu (0.27.0, vérifiée à chaque version par `tests/economie.test.js`)

- 70 objets en 41 commandes ; joueur correct, sans pub ni bonus : tout est acheté vers le 63e objet, quel que soit l'ordre d'achat.
- Dépenses : ateliers 4 150, gammes 1 830, outils 3 360, intérieur 1 660, rue 7 500. Rien de payant.
- À chaque lot d'objets ajouté : remonter les prix (rue d'abord) jusqu'à ce que le test repasse.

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
| **Total pour 1 000 joueurs** (même comportement de jeu qu’en §3) | **≈ 9 €** | **≈ 48 €** | **≈ 200 €** |

| Téléchargements par mois (France + anglais) | Prudent | Central | Optimiste |
|---|---|---|---|
| 1 000 (500 FR + 500 EN, sans promotion) | 10 € | 45 € | 155 € |
| 5 000 (1 000 FR + 4 000 EN, vidéos courtes en anglais) | 48 € | 230 € | 910 € |

Avis franc : l’anglais ne garantit pas des téléchargements (la concurrence des jeux de nettoyage est forte en anglais),
mais il multiplie le public possible pour un coût de 0 €. Le levier reste la vidéo courte « avant/après ». Les vrais
chiffres viendront d’AdMob (par pays) après la sortie. Toujours **0 € de coût** : seuil de rentabilité 1 joueur.
