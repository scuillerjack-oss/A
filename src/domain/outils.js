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
  secher: { nom: "Sécher", verbe: "Sèche", aide: "Sèche les zones bleues. Elles apparaissent après avoir rincé la mousse." }
};

export const OUTILS = Object.keys(ETAPES);

export const PALIERS = ["Standard", "Pro", "Expert"];

export const MATERIEL = {
  aspirer: [
    { nom: "Aspirateur d’atelier", prix: 0, rayon: 27, force: .46, effet: "Retire les débris." },
    { nom: "Buse panoramique", prix: 110, rayon: 40, force: .8, effet: "Couvre une surface plus large." },
    { nom: "Aspirateur cyclone", prix: 220, rayon: 56, force: 1.15, effet: "Avale la poussière en une passe." }
  ],
  produit: [
    { nom: "Produit doux", prix: 0, rayon: 24, force: .24, boost: 2.4, effet: "Brosse jusqu’à × 2,4." },
    { nom: "Détachant concentré", prix: 120, rayon: 35, force: .5, boost: 3.1, effet: "Brosse jusqu’à × 3,1." },
    { nom: "Canon à mousse", prix: 240, rayon: 48, force: .75, boost: 3.8, effet: "Brosse jusqu’à × 3,8, couvre large." }
  ],
  frotter: [
    { nom: "Brosse souple", prix: 0, rayon: 25, force: .32, fragile: 1, effet: "Efficace même sans produit." },
    { nom: "Brosse textile", prix: 130, rayon: 37, force: .6, fragile: 1.45, effet: "Plus large, meilleure sur les matières fragiles." },
    { nom: "Brosse rotative", prix: 280, rayon: 50, force: .9, fragile: 1.7, effet: "Vient à bout des taches tenaces." }
  ],
  rincer: [
    { nom: "Nettoyeur compact", prix: 0, rayon: 24, force: .24, mouille: .62, effet: "Rince la mousse au jet d’eau." },
    { nom: "Nettoyeur pro", prix: 115, rayon: 36, force: .5, mouille: .37, effet: "Rince vite, laisse 40 % d’eau en moins." },
    { nom: "Nettoyeur expert", prix: 230, rayon: 50, force: .75, mouille: .22, effet: "Jet large, presque sans eau à sécher." }
  ],
  secher: [
    { nom: "Séchoir compact", prix: 0, rayon: 29, force: .36, effet: "Sèche les zones humides." },
    { nom: "Séchoir grand angle", prix: 125, rayon: 43, force: .65, effet: "Rayon large et séchage accéléré." },
    { nom: "Souffleur turbo", prix: 260, rayon: 58, force: .95, effet: "Sèche tout l’objet en quelques passes." }
  ]
};

// Palier de chaque article (0 standard, 1 pro, 2 expert), utile aux règles de crasse incrustée.
for (const liste of Object.values(MATERIEL)) liste.forEach((a, i) => { a.palier = i; });

// Puissance affichée dans le magasin, sur 100 (0.6.0 : l'Expert atteint 100).
export function puissance(article) {
  return Math.round(Math.min(1, article.force / 1.15) * 100);
}

// 0.6.0 (retour bêta) : le doigt tient le PISTOLET haute pression ; le jet nettoie un peu plus haut, pour que le doigt
// ne cache pas la zone. Près du bas de l'écran, le décalage se réduit jusqu'à 0 : le bas de l'objet reste atteignable.
export const DECALAGE_IMPACT = { rincer: 55 };
export function pointImpact(outil, x, y, hauteur = 300) {
  const d = DECALAGE_IMPACT[outil];
  if (!d) return { x, y };
  const decalage = Math.min(d, Math.max(0, hauteur - y));
  return { x, y: y - decalage };
}

export function article(outil, index) {
  return MATERIEL[outil]?.[index] ?? null;
}
