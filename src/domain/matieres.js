// Familles de matières : chacune réagit différemment à la mousse, à l'eau et au frottement.
//  - frottement : vitesse à laquelle la brosse retire les taches (1 = référence) ;
//  - eau : quantité d'eau absorbée quand on essuie la mousse (plus = plus long à sécher) ;
//  - fragile : la brosse « textile » et la brosse rotative y sont plus efficaces ;
//  - tenacite : part d'efficacité perdue par la brosse SANS produit (0 = aucune, 0,5 = moitié) ;
//  - etapes : ordre conseillé par défaut (les textiles ne s'aspirent pas, comme chez Jack).
import { OUTILS } from "./outils.js";

// 0.6.0 (retour bêta) : TOUS les objets s'aspirent (poussière, miettes, poils, sable…) : chaque outil garde son sens.
const SANS_ASPIRER = OUTILS;

export const MATIERES = {
  tissu:     { nom: "Tissu",     frottement: .95, eau: 1.05, fragile: true,  tenacite: 0,   salete: "boue",     etapes: SANS_ASPIRER },
  peluche:   { nom: "Peluche",   frottement: .77, eau: 1.24, fragile: true,  tenacite: 0,   salete: "boue",     etapes: OUTILS },
  fibre:     { nom: "Fibre",     frottement: 1,   eau: .9,   fragile: false, tenacite: 0,   salete: "boue",     etapes: OUTILS },
  laine:     { nom: "Laine",     frottement: .78, eau: 1.18, fragile: false, tenacite: 0,   salete: "boue",     etapes: OUTILS },
  cuir:      { nom: "Cuir",      frottement: .85, eau: 1.2,  fragile: false, tenacite: .2,  salete: "graisse",  etapes: OUTILS },
  bois:      { nom: "Bois",      frottement: .85, eau: 1,    fragile: false, tenacite: .15, salete: "moisi",     etapes: OUTILS },
  metal:     { nom: "Métal",     frottement: 1,   eau: .6,   fragile: false, tenacite: .45, salete: "rouille",  etapes: OUTILS },
  plastique: { nom: "Plastique", frottement: 1.15, eau: .7,  fragile: false, tenacite: 0,   salete: "graisse",  etapes: SANS_ASPIRER },
  ceramique: { nom: "Céramique", frottement: 1.1, eau: .75, fragile: false, tenacite: .1, salete: "calcaire", etapes: SANS_ASPIRER },
  verre:     { nom: "Verre",     frottement: 1.2, eau: .8,   fragile: false, tenacite: .1,  salete: "calcaire", etapes: SANS_ASPIRER }
};

// Valeurs effectives d'un objet : la fiche peut préciser ou remplacer celles de sa matière.
export function proprietes(fiche) {
  const m = MATIERES[fiche.matiere];
  if (!m) throw new Error(`Matière inconnue : ${fiche.matiere}`);
  return {
    frottement: fiche.frottement ?? m.frottement,
    eau: fiche.eau ?? m.eau,
    fragile: fiche.fragile ?? m.fragile,
    tenacite: fiche.tenacite ?? m.tenacite,
    salete: fiche.salete ?? m.salete,
    etapes: fiche.etapes ?? m.etapes,
    nomMatiere: m.nom
  };
}
