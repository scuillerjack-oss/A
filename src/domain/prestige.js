// Pack Prestige (0.29.0, décision de Jack du 31/12/2026) : achat unique de 3,99 €, en MODE TEST tant que rien n'est branché.
//  - plus aucune pub imposée (les pubs bonus restent facultatives) ;
//  - des commandes de 2 objets exclusifs, avec leur propre collection : la collection du jeu gratuit reste à 100/100 ;
//  - deux ambiances d'atelier (le bois « Classique » est à tout le monde).
// Le pack possédé = `etat.sansPub` dans la sauvegarde (nom d'origine, gardé pour les parties existantes).
import { IDS_PRESTIGE } from "./objets.js";

export const PRESTIGE = {
  actif: false,        // vente réelle : ne passer à true qu'avec l'accord écrit de Jack (Google Play Billing, restauration d'achat)
  prix: "3,99 €", prixEn: "€3.99",
  objetsParCommande: 2
};
export const AMBIANCES = ["classique", "nuit", "marbre"];
export const aPrestige = etat => etat.sansPub === true;
// Ambiance réellement affichée : le choix est gardé, mais ne s'applique qu'avec le pack.
export const ambianceDe = etat => (aPrestige(etat) && AMBIANCES.includes(etat.reglages?.ambiance) ? etat.reglages.ambiance : "classique");

export const nbCommandesPrestige = () => Math.floor(IDS_PRESTIGE.length / PRESTIGE.objetsParCommande);
export const objetsPrestige = k => IDS_PRESTIGE.slice(k * PRESTIGE.objetsParCommande, (k + 1) * PRESTIGE.objetsParCommande);
export const estCommandePrestige = k => Number.isInteger(k) && k >= 0 && k < nbCommandesPrestige();
const faite = (etat, k) => objetsPrestige(k).every(id => Object.hasOwn(etat.collection ?? {}, id));
export const commandesPrestigeFaites = etat => Array.from({ length: nbCommandesPrestige() }, (_, k) => k).filter(k => faite(etat, k)).length;
// Prochaine commande Prestige à jouer (null : pas de pack, ou toutes finies).
export function prochainePrestige(etat) {
  if (!aPrestige(etat)) return null;
  for (let k = 0; k < nbCommandesPrestige(); k++) if (!faite(etat, k)) return k;
  return null;
}
const CLIENTS_PRESTIGE = ["Madame de Valcourt", "Monsieur Armand", "Comtesse Irina", "Maître Oriol", "Lady Ashby",
  "Docteur Sévigny", "Baronne Elvire", "Signor Bellini", "Professeur Wren", "Madame Solange"];
export const clientPrestige = k => CLIENTS_PRESTIGE[k % CLIENTS_PRESTIGE.length];
