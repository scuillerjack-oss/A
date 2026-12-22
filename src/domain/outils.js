// Les cinq gestes du prototype de Jack, et le matériel en trois paliers.
// Les index 0 et 1 reprennent EXACTEMENT les réglages finaux du CodePen
// (y compris le bloc « AJUSTEMENTS_OUTILS ») : les achats des anciennes
// sauvegardes (index 0 et 1) gardent donc le même sens. L'index 2 est nouveau.

export const ETAPES = {
  aspirer: { nom: "Aspirer", verbe: "Aspire", aide: "Aspire les grains foncés. Une surface sans débris est déjà dépoussiérée." },
  produit: { nom: "Produit", verbe: "Vaporise", aide: "Dépose le produit sur les taches : il rend la brosse bien plus efficace." },
  frotter: { nom: "Frotter", verbe: "Frotte", aide: "Frotte les taches brunes. Une passe les éclaircit, le produit accélère le travail." },
  // 0.5.0 : l'ancien « Essuyer » (chiffon) devient le nettoyeur haute pression. Identifiant `rincer` inchangé (sauvegardes).
  rincer: { nom: "Haute pression", verbe: "Rince", aide: "Rince toute la mousse au jet d’eau haute pression." },
  secher: { nom: "Sécher", verbe: "Sèche", aide: "Sèche les zones bleues. Elles apparaissent après avoir essuyé la mousse." }
};

export const OUTILS = Object.keys(ETAPES);

export const PALIERS = ["Standard", "Pro", "Expert"];

export const MATERIEL = {
  aspirer: [
    { nom: "Aspirateur d’atelier", prix: 0, rayon: 27, force: .46, effet: "Retire les débris." },
    { nom: "Buse panoramique", prix: 26, rayon: 38, force: .62, effet: "Couvre une surface plus large." },
    { nom: "Aspirateur cyclone", prix: 220, rayon: 46, force: .85, effet: "Avale la poussière en une passe." }
  ],
  produit: [
    { nom: "Produit doux", prix: 0, rayon: 24, force: .24, boost: 2.4, effet: "Brosse jusqu’à × 2,4." },
    { nom: "Détachant concentré", prix: 30, rayon: 26, force: .37, boost: 3.1, effet: "Brosse jusqu’à × 3,1." },
    { nom: "Canon à mousse", prix: 240, rayon: 34, force: .55, boost: 3.8, effet: "Brosse jusqu’à × 3,8, couvre large." }
  ],
  frotter: [
    { nom: "Brosse souple", prix: 0, rayon: 25, force: .32, fragile: 1, effet: "Efficace même sans produit." },
    { nom: "Brosse textile", prix: 32, rayon: 32, force: .43, fragile: 1.45, effet: "Plus large, meilleure sur les matières fragiles." },
    { nom: "Brosse rotative", prix: 280, rayon: 38, force: .6, fragile: 1.7, effet: "Vient à bout des taches tenaces." }
  ],
  rincer: [
    { nom: "Nettoyeur compact", prix: 0, rayon: 24, force: .24, mouille: .62, effet: "Rince la mousse au jet d’eau." },
    { nom: "Nettoyeur pro", prix: 28, rayon: 29, force: .39, mouille: .37, effet: "Rince vite, laisse 40 % d’eau en moins." },
    { nom: "Nettoyeur expert", prix: 230, rayon: 36, force: .55, mouille: .22, effet: "Jet large, presque sans eau à sécher." }
  ],
  secher: [
    { nom: "Séchoir compact", prix: 0, rayon: 29, force: .36, effet: "Sèche les zones humides." },
    { nom: "Séchoir grand angle", prix: 34, rayon: 41, force: .51, effet: "Rayon large et séchage accéléré." },
    { nom: "Souffleur turbo", prix: 260, rayon: 48, force: .72, effet: "Sèche tout l’objet en quelques passes." }
  ]
};

// Puissance affichée dans le magasin, sur 100.
export function puissance(article) {
  return Math.round(Math.min(1, article.force / .85) * 100);
}

export function article(outil, index) {
  return MATERIEL[outil]?.[index] ?? null;
}
