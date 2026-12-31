# Fiche de rentabilité — À neuf ! (mise à jour 0.31.2, 31/12/2026 : prix sur 100 objets, recalcul avec le Pack Prestige à 3,99 €, demande de Jack)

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

## 2. Modèle retenu par Jack (22/12/2026, rythme revu le 31/12/2026 en 0.31.1) : emplacements de TEST seulement, rien de réel n'est branché

Jeu « une session » : beaucoup de joueurs ne jouent qu'une journée. D'où :
- **Pub imposée au bilan** (Jack, 31/12/2026) : la 1re à la fin de la 4e commande, puis toutes les 3 commandes à un objet, toutes les 2 à
  plusieurs objets, sans minimum de minutes ; soit 3 pubs en 10 commandes, 12 en 30, 22 en 56, à n'importe quelle vitesse. Jamais entre
  deux objets, ni pendant un geste, ni dans le tutoriel, ni avec le Pack Prestige.
- **Consentement refusé (0.31.2)** : mêmes pubs, même rythme, NON personnalisées. Règle vérifiée le 31/12/2026 : sans consentement, AdMob sert des
  « limited ads » (aide AdMob 10113207 et 10105530). Moins bien payées et pas toujours disponibles. À faire au branchement : outil de consentement
  certifié Google (UMP), qui remplacera notre fenêtre, et rouvrable depuis les réglages.
- **Pubs récompensées facultatives** : « ×2 sur le gain de cette commande » (une fois par commande) et « coup de pouce »
  (1 ou 2 pubs quand il manque un peu de pièces pour un achat ; 1 pub = environ une commande).
- **Pack Prestige à 3,99 €** (net ≈ 2,80 € après TVA et commission Google ; remplace « Sans pub » à 2,99 €, décision de Jack du 31/12/2026) :
  10 commandes de 2 objets (20 objets, collection à part : le jeu gratuit reste à 100/100), plus de pub imposée, les
  récompensées restent facultatives, 2 ambiances d'atelier. Achat unique, restaurable.
- Rétention légère : commande du jour (+50 %), 3 missions par jour, agrandissement de l'atelier (5 niveaux).

## 3. Revenu par joueur, base 100 objets (recalcul du 31/12/2026)

100 objets = 56 commandes (19 à un objet, 30 à deux, 7 à trois) = environ 2 h de jeu (hypothèse : 1 min par objet + 30 s de menus
par commande). Nombre de pubs imposées calculé avec les vraies règles du jeu (`peutAfficherPubImposee`). Sans les 3 min d'écart (0.31.1), le total ne change pas à vitesse normale ; un joueur
rapide voit maintenant autant de pubs que les autres.

| Profil | Part des joueurs (hypothèse) | Jeu | Pubs imposées | Pubs récompensées | Achète le Pack Prestige (prudent / central / optimiste) |
|---|---|---|---|---|---|
| Une seule journée | 70 % | 10 commandes, ~20 min | 3 | 1,5 | 0 / 0,1 / 0,2 % |
| Quelques jours | 25 % | 30 commandes, ~1 h | 12 | 5 | 0,2 / 1,2 / 2,5 % |
| Va jusqu'au bout | 5 % | 56 commandes, ~2 h | 22 | 10 | 2 / 7 / 15 % |

Un acheteur est supposé acheter au milieu de son parcours (il perd la moitié de ses pubs imposées) et regarder 3 pubs
récompensées de plus pendant ses 10 commandes Prestige. En prudent : pas plus d'acheteurs que l'ancien « Sans pub ».

| Pour 1 000 joueurs (France) | Prudent | Central | Optimiste |
|---|---|---|---|
| Joueurs qui refusent la personnalisation | 40 % | 30 % | 20 % |
| Pubs imposées (2 € / 4 € / 7 € les 1 000 ; servies 60 / 80 / 90 %) | 4,5 € | 14 € | 31 € |
| Pubs imposées non personnalisées, pour ceux qui refusent (hypothèse : 15 / 25 / 40 % du revenu normal) | 0,5 € | 1,5 € | 3 € |
| Pubs récompensées (5 € / 9 € / 15 € les 1 000 ; regardées ×0,5 / ×1 / ×1,6 par rapport au tableau des profils ; même baisse pour ceux qui refusent) | 2,5 € | 15,5 € | 54 € |
| Packs vendus | 1,5 | 7 | 15 |
| Pack Prestige, net 2,80 € par achat | 4 € | 20 € | 42 € |
| **Total avec le Pack Prestige** | **≈ 12 €** | **≈ 51 €** | **≈ 130 €** |
| Rappel : ancien modèle « Sans pub » à 2,99 € | ≈ 12 € | ≈ 41 € | ≈ 109 € |

Tarifs, parts de joueurs et taux d'achat restent des hypothèses jusqu'aux premiers chiffres AdMob et Play Console.

## 4. Prévision selon les téléchargements (avant cotisations URSSAF et impôts)

| Téléchargements par mois | Prudent | Central | Optimiste |
|---|---|---|---|
| 500 (sans promotion) | 6 € | 26 € | 65 € |
| 2 000 (fiche soignée, quelques vidéos courtes) | 24 € | 102 € | 260 € |
| 10 000 (vidéos courtes régulières qui prennent) | 119 € | 512 € | 1 300 € |

**Seuil de rentabilité : 1 joueur** (0 € de coût de fonctionnement). Avis franc : sans promotion, un nouveau jeu casual fait
souvent quelques centaines de téléchargements par mois. Ce qui pèse le plus : le nombre de téléchargements (vidéos), puis les pubs
récompensées et le Pack Prestige (environ 15 € et 20 € pour 1 000 joueurs en central).

## 5. Économie du jeu (0.29.0, réglée sur 100 objets, vérifiée à chaque version par `tests/economie100.test.js`)

- 100 objets en 56 commandes ; joueur correct, sans pub ni bonus : tout est acheté au 90e objet, quel que soit l'ordre d'achat.
- Dépenses : ateliers 5 950 (300 / 750 / 1 700 / 3 200), gammes 1 830, outils 6 380, intérieur 1 660, rue 16 450. Rien de payant.
- **Les 100 objets sont là (0.31.0)** : calcul fait sur le vrai catalogue. Joueur modeste (ni prime, ni mission, ni pub) : tout acheté au 90e objet,
  quel que soit l'ordre d'achat. Très bon joueur (3 étoiles, toutes les missions) : vers le 70e ; à ajuster selon la bêta de Jack.
- Les commandes du Pack Prestige paient comme une commande de 2 objets du même moment, + 25 % : un petit bonus,
  jamais nécessaire, qui ne fait pas sauter le début du jeu.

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
| **Total pour 1 000 joueurs** (même comportement de jeu qu’en §3) | **≈ 10 €** | **≈ 57 €** | **≈ 218 €** |

| Téléchargements par mois (France + anglais) | Prudent | Central | Optimiste |
|---|---|---|---|
| 1 000 (500 FR + 500 EN, sans promotion) | 11 € | 54 € | 174 € |
| 5 000 (1 000 FR + 4 000 EN, vidéos courtes en anglais) | 50 € | 281 € | 1 000 € |

Avis franc : l’anglais ne garantit pas des téléchargements (la concurrence des jeux de nettoyage est forte en anglais),
mais il multiplie le public possible pour un coût de 0 €. Le levier reste la vidéo courte « avant/après ». Les vrais
chiffres viendront d’AdMob (par pays) après la sortie. Toujours **0 € de coût** : seuil de rentabilité 1 joueur.
