// Améliorations d'atelier : l'usage des pièces après le matériel Expert (simulation 0.1.0 : tout l'Expert
// est acheté vers la 35e commande). Chacune se voit sur l'établi ET donne +10 % de pièces par commande acceptée
// (+50 % atelier complet ; 0.2.1 : +4 % était imperceptible, ≈ +2 pièces). Rien de payant : uniquement des pièces du jeu.
// Les identifiants sont dans les sauvegardes : ne jamais les renommer.
export const AMELIORATIONS = [
  { id: "lampe", nom: "Lampe d’atelier", prix: 200, bonus: .1, effet: "Une lumière chaude sur l’établi. +10 % de pièces." },
  { id: "plante", nom: "Plante verte", prix: 260, bonus: .1, effet: "Un coin de verdure. +10 % de pièces." },
  { id: "outils", nom: "Râtelier à outils", prix: 320, bonus: .1, effet: "Des outils bien rangés. +10 % de pièces." },
  { id: "radio", nom: "Radio vintage", prix: 400, bonus: .1, effet: "L’ambiance des vieux ateliers. +10 % de pièces." },
  { id: "enseigne", nom: "Plaque « À neuf ! » en laiton", prix: 480, bonus: .1, effet: "La fierté de la maison. +10 % de pièces." }
];

export const amelioration = id => AMELIORATIONS.find(a => a.id === id) ?? null;

export function bonusAtelier(possedees = []) {
  return possedees.reduce((s, id) => s + (amelioration(id)?.bonus ?? 0), 0);
}

export function atelierValide(liste) {
  return Array.isArray(liste) && new Set(liste).size === liste.length && liste.every(id => amelioration(id));
}
