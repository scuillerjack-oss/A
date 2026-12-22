# Fiche de rentabilité — À neuf ! (mise à jour 0.4.0, 22/12/2026)

Règle du studio : « aucun jeu à perte ». Fiche à mettre à jour avant chaque publication.
Chiffres = **ordres de grandeur prudents**, pas des promesses. Les vrais chiffres viendront d’AdMob et de la Play Console.

## 1. Coûts réels

| Poste | Coût |
|---|---|
| Hébergement / serveur | 0 € : le jeu tourne dans le téléphone (sauvegarde locale, aucun serveur) |
| Site de bêta (GitHub Pages) + compilation (GitHub Actions) | 0 € tant que le dépôt est **public** |
| Compte Google Play Console | 0 € (déjà payé, une seule fois) |
| Graphismes, sons, musique | 0 € : tout est dessiné et synthétisé par le code (aucun droit d’auteur à acheter) |
| Polices | 0 € : polices du téléphone (aucune police téléchargée) |
| Temps de Jack | non payé : le seul vrai coût |

**Seuil de rentabilité : 1 joueur.** Le jeu ne peut pas perdre d’argent tant que ces coûts restent à 0 €.

⚠️ Point de vigilance : si le dépôt passe en **privé** après la sortie, GitHub Pages n’est plus gratuit
(il faut GitHub Pro, ~4 $/mois). L’AAB Google Play embarque le jeu et n’a pas besoin du site : il suffira alors
d’arrêter le site de bêta (ou de garder un dépôt public pour la bêta). À trancher avec Jack avant de passer en privé.

## 2. Modèle proposé (0.4.0 : RIEN n’est activé, accord écrit de Jack nécessaire)

Choix adapté à un jeu de nettoyage « casual » joué en petites sessions, sans jamais gêner le geste :
- **Pub récompensée facultative** : au bilan, « Regarder une vidéo pour doubler les pièces de cette commande ».
  Jamais imposée, jamais pendant un geste ni dans le tutoriel (règles déjà codées : `src/domain/pub.js`).
- **Achat « Sans pub » à 2,99 €** (net ≈ 2,12 € après TVA 20 % et commission Google 15 %) : le bonus ×2 est
  accordé sans regarder de vidéo, pour toujours.
- **Pas de pub plein écran imposée** dans ce modèle (elle reste possible plus tard, au plus 1 toutes les 10 min, au bilan).
- Progression 100 % gratuite : le bonus accélère, il ne débloque rien d’exclusif.

## 3. Revenus pour 10 000 joueurs actifs par mois

| Par mois | Prudent | Central | Optimiste |
|---|---|---|---|
| Pubs récompensées (doubler les pièces) | 29 € | 358 € | 2 911 € |
| Achat « Sans pub », net | 64 € | 170 € | 318 € |
| **Total net** | **≈ 92 €** | **≈ 528 €** | **≈ 3 230 €** |
| Après cotisations URSSAF (~22 %, approximatif) | ≈ 72 € | ≈ 410 € | ≈ 2 520 € |
| Coût de fonctionnement | 0 € | 0 € | 0 € |

| Hypothèses | Prudent | Central | Optimiste |
|---|---|---|---|
| Jours de jeu par joueur et par mois | 4 | 8 | 14 |
| Joueurs qui acceptent la vidéo récompensée | 20 % | 35 % | 55 % |
| Vidéos par jour joué (chez ceux qui en regardent) | 1,5 | 2 | 3 |
| Vidéos réellement servies | 60 % | 80 % | 90 % |
| Gain pour 1 000 vidéos récompensées (France) | 4 € | 8 € | 14 € |
| Joueurs qui achètent « Sans pub » (par mois) | 0,3 % | 0,8 % | 1,5 % |

## 4. Seuil et nombre de joueurs pour X € net par mois

**Seuil de rentabilité : 1 joueur** (aucun coût de fonctionnement). Objectifs de revenu ci-dessous en **net avant
cotisations URSSAF** (après TVA et commission Google seulement) : pour garder le même montant après cotisations
(~22 %, approximatif, hors impôt), compter environ 30 % de joueurs en plus.

| Objectif | Prudent | Central | Optimiste |
|---|---|---|---|
| 100 € | ≈ 10 900 joueurs | ≈ 1 900 | ≈ 310 |
| 500 € | ≈ 54 300 | ≈ 9 500 | ≈ 1 550 |
| 1 000 € | ≈ 108 700 | ≈ 18 900 | ≈ 3 100 |

Avis franc : sans pub imposée, le revenu dépend de la bonne volonté des joueurs. C’est le modèle le plus respectueux
(et le mieux noté en boutique), mais il faut beaucoup de joueurs : le cas prudent ne paie qu’un petit complément.
Les chiffres de marché (valeur des vidéos en France, taux d’acceptation) ne seront connus qu’après la sortie ;
premiers virements AdMob à partir de 70 € cumulés. Le test fermé Google Play ne rapportera rien.

## 5. Économie du jeu (simulée par les tests, `tests/partie.test.js`)

- Une commande rapporte 14 à 30 pièces au début (≈ 40 à 70 vers la commande 50), + prime d’ordre 4 et pourboire 3 étoiles.
- Premier achat Pro dès la 2e commande ; tout le matériel Pro vers la 6e ; tout l’Expert vers la 35e commande
  (joueur parfait simulé ; un vrai joueur sera plus lent).
- 0.2.1 : après l’Expert, 5 **améliorations d’atelier** (200 à 480 pièces, 1 660 au total) décorent l’établi et
  donnent chacune +10 % de pièces par commande acceptée (+50 % au total). Simulation : Expert complet commande 35,
  atelier complet commande 58. Rien de payant. Au-delà : prochains contenus (objets rares, défis, nouveaux paliers).
