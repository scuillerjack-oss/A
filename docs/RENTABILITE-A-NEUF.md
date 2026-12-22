# Fiche de rentabilité — À neuf ! (V1 0.1.0, 22/12/2026)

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

## 2. Modèle proposé (rien n’est activé dans la V1)

- **Pub récompensée facultative** : « doubler les pièces de cette commande » au bilan. Jamais imposée.
- **Pub plein écran** : au plus une toutes les ~10 minutes, seulement au bilan ou au menu, jamais pendant un
  geste, jamais dans le tutoriel, jamais pour un joueur « Sans pub ». Règles déjà codées et testées (`src/domain/pub.js`, `PUB.active = false`).
- **Achat « Sans pub »** à 2,99 € (net ≈ 2,12 € après TVA 20 % et commission Google 15 %).
- Pas de monnaie payante dans la V1 : progression 100 % gratuite (le plan de Jack l’exige : « sans blocage »).

## 3. Revenus pour 10 000 joueurs actifs par mois

| Par mois | Prudent | Central | Optimiste |
|---|---|---|---|
| Pubs plein écran (bilan) | 36 € | 192 € | 756 € |
| Pubs récompensées (doubler les pièces) | 24 € | 307 € | 2 117 € |
| Achat « Sans pub », net | 64 € | 170 € | 318 € |
| **Total net** | **≈ 124 €** | **≈ 669 €** | **≈ 3 190 €** |
| Après cotisations URSSAF (~22 %, approximatif) | ≈ 97 € | ≈ 520 € | ≈ 2 490 € |
| Coût de fonctionnement | 0 € | 0 € | 0 € |

| Hypothèses | Prudent | Central | Optimiste |
|---|---|---|---|
| Jours de jeu par joueur et par mois | 4 | 8 | 14 |
| Pubs plein écran par jour joué (plafond 1 / 10 min) | 1 | 1 | 1,2 |
| Pubs réellement servies | 60 % | 80 % | 90 % |
| Gain pour 1 000 pubs plein écran (France) | 1,50 € | 3 € | 5 € |
| Joueurs qui regardent la pub récompensée | 25 % | 40 % | 60 % |
| Pubs récompensées par jour joué (chez ceux qui en regardent) | 1 | 1,5 | 2 |
| Gain pour 1 000 pubs récompensées | 4 € | 8 € | 14 € |
| Joueurs qui achètent « Sans pub » (par mois) | 0,3 % | 0,8 % | 1,5 % |

## 4. Combien de joueurs pour X € net par mois ?

| Objectif | Prudent | Central | Optimiste |
|---|---|---|---|
| 100 € | ≈ 8 100 joueurs | ≈ 1 500 | ≈ 310 |
| 500 € | ≈ 40 300 | ≈ 7 500 | ≈ 1 570 |
| 1 000 € | ≈ 80 600 | ≈ 15 000 | ≈ 3 130 |

Avis franc : un jeu de nettoyage « satisfaisant » se joue en sessions courtes et fréquentes, ce qui convient mieux
à la pub que la stratégie (ARKEN). Mais le revenu dépend entièrement du nombre de joueurs, inconnu avant la sortie :
le test fermé Google Play ne rapportera presque rien. Premiers virements AdMob à partir de 70 € cumulés.

## 5. Économie du jeu (simulée par les tests, `tests/partie.test.js`)

- Une commande rapporte 14 à 30 pièces au début (≈ 40 à 70 vers la commande 50), + prime d’ordre 4 et pourboire 3 étoiles.
- Premier achat Pro dès la 2e commande ; tout le matériel Pro vers la 6e ; tout l’Expert vers la 35e commande
  (joueur parfait simulé ; un vrai joueur sera plus lent).
- 0.2.1 : après l’Expert, 5 **améliorations d’atelier** (200 à 480 pièces, 1 660 au total) décorent l’établi et
  donnent chacune +10 % de pièces par commande acceptée (+50 % au total). Simulation : Expert complet commande 35,
  atelier complet commande 58. Rien de payant. Au-delà : prochains contenus (objets rares, défis, nouveaux paliers).
