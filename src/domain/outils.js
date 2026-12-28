// Les cinq gestes du prototype de Jack, et le matériel en trois paliers.
// Les index 0 et 1 reprennent EXACTEMENT les réglages finaux du CodePen
// (y compris le bloc « AJUSTEMENTS_OUTILS ») : les achats des anciennes
// sauvegardes (index 0 et 1) gardent donc le même sens. L'index 2 est nouveau.

export const ETAPES = {
  aspirer: { nom: "Aspirer", verbe: "Aspire", aide: "Retire la poussière et les grains foncés : aspirateur pour les tissus, plumeau pour les objets durs." },
  produit: { nom: "Produit", verbe: "Vaporise", aide: "Couvre tout l’objet de mousse : elle rend la brosse bien plus efficace." },
  frotter: { nom: "Frotter", verbe: "Frotte", aide: "Frotte les taches brunes. Une passe les éclaircit, le produit accélère le travail." },
  // 0.5.0 : l'ancien « Essuyer » (chiffon) devient le nettoyeur haute pression. Identifiant `rincer` inchangé (sauvegardes).
  rincer: { nom: "Rincer", verbe: "Rince", aide: "Rince toute la mousse : haute pression, douchette ou chiffon humide." },
  secher: { nom: "Sécher", verbe: "Sèche", aide: "Sèche les zones bleues. Elles apparaissent après avoir rincé la mousse." }
};

export const OUTILS = Object.keys(ETAPES);

export const PALIERS = ["Standard", "Pro", "Expert"];

export const MATERIEL = {
  aspirer: [
    { nom: "Dépoussiérage de base", prix: 0, rayon: 27, force: .46, effet: "Retire les débris." },
    { nom: "Dépoussiérage Pro", prix: 110, rayon: 40, force: .8, effet: "Couvre une surface plus large." },
    { nom: "Dépoussiérage Expert", prix: 220, rayon: 56, force: 1.15, effet: "Avale la poussière en une passe." }
  ],
  produit: [
    { nom: "Produits de base", prix: 0, rayon: 24, force: .3, boost: 2.4, effet: "Brosse jusqu’à × 2,4." },
    { nom: "Produits Pro", prix: 120, rayon: 35, force: .5, boost: 3.1, effet: "Brosse jusqu’à × 3,1." },
    { nom: "Produits Expert", prix: 240, rayon: 48, force: .75, boost: 3.8, effet: "Brosse jusqu’à × 3,8, couvre large." }
  ],
  frotter: [
    { nom: "Brosserie de base", prix: 0, rayon: 25, force: .32, fragile: 1, effet: "Efficace même sans produit." },
    { nom: "Brosserie Pro", prix: 130, rayon: 37, force: .6, fragile: 1.45, effet: "Plus large, meilleure sur les matières fragiles." },
    { nom: "Brosserie Expert", prix: 280, rayon: 50, force: .9, fragile: 1.7, effet: "Vient à bout des taches tenaces." }
  ],
  rincer: [
    { nom: "Rinçage de base", prix: 0, rayon: 24, force: .38, mouille: .62, effet: "Rince la mousse." },
    { nom: "Rinçage Pro", prix: 115, rayon: 36, force: .5, mouille: .37, effet: "Rince vite, 40 % d’eau en moins à sécher." },
    { nom: "Rinçage Expert", prix: 230, rayon: 50, force: .75, mouille: .22, effet: "Rince large, presque sans eau à sécher." }
  ],
  secher: [
    { nom: "Séchage de base", prix: 0, rayon: 29, force: .36, effet: "Sèche les zones humides." },
    { nom: "Séchage Pro", prix: 125, rayon: 43, force: .65, effet: "Rayon large et séchage accéléré." },
    { nom: "Séchage Expert", prix: 260, rayon: 58, force: .95, effet: "Sèche tout en quelques passes." }
  ]
};

// 0.16.0 (retour bêta de Jack : « chaque amélioration de l'atelier débloque une nouvelle amélioration ») : niveau
// d'atelier requis pour ACHETER chaque gamme, par catégorie. Standard : dès la cabane ; Pro : la maisonnette ;
// Expert réparti sur les niveaux 3 à 5. Le matériel déjà possédé reste utilisable (anciennes sauvegardes).
// La Brosserie Pro (crasse incrustée du niveau 2) et la Brosserie Expert (niveau 4) sont ouvertes au niveau qui les exige.
export const NIVEAU_PALIER = {
  aspirer: [1, 2, 3],
  produit: [1, 2, 3],
  frotter: [1, 2, 4],
  rincer: [1, 2, 5],
  secher: [1, 2, 4]
};
export const niveauPalier = (outil, index) => NIVEAU_PALIER[outil]?.[index] ?? 1;
// Gammes qui s'ouvrent à un niveau d'atelier donné : [{ outil, palier }]
export const paliersDuNiveau = niveau => Object.entries(NIVEAU_PALIER)
  .flatMap(([outil, niveaux]) => niveaux.map((n, palier) => ({ outil, palier, n })))
  .filter(p => p.n === niveau && p.palier > 0).map(({ outil, palier }) => ({ outil, palier }));

// Palier de chaque article (0 standard, 1 pro, 2 expert), utile aux règles de crasse incrustée.
for (const liste of Object.values(MATERIEL)) liste.forEach((a, i) => { a.palier = i; });

// Puissance affichée dans le magasin, sur 100 (0.6.0 : l'Expert atteint 100).
export function puissance(article) {
  return Math.round(Math.min(1, article.force / 1.15) * 100);
}

// 0.6.0 (retour bêta) : le doigt tient le PISTOLET haute pression ; le jet nettoie un peu plus haut, pour que le doigt
// ne cache pas la zone. Près du bas de l'écran, le décalage se réduit jusqu'à 0 : le bas de l'objet reste atteignable.
export const DECALAGE_IMPACT = { rincer: 55 };
// 0.15.0 : `decalage` (facultatif) vient de l'outil choisi (le chiffon humide agit sous le doigt : 0).
export function pointImpact(outil, x, y, hauteur = 300, decalageOutil = DECALAGE_IMPACT[outil]) {
  const d = decalageOutil;
  if (!d) return { x, y };
  const decalage = Math.min(d, Math.max(0, hauteur - y));
  return { x, y: y - decalage };
}

export function article(outil, index) {
  return MATERIEL[outil]?.[index] ?? null;
}
