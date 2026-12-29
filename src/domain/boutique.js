// Agrandissement de l'atelier (0.7.0, idée de Jack) : 5 niveaux de bâtiment, vus depuis la rue.
// Chaque niveau coûte des pièces et augmente la valeur des commandes ET leur difficulté (crasse plus épaisse,
// crasse incrustée qui exige un meilleur matériel) : c'est le cap qui pousse à améliorer le matériel.
// Le joueur choisit quand agrandir, donc quand ça se durcit. Jamais de blocage sans issue (voir partie.js).
// Identifiants de niveau (1 à 5) enregistrés dans les sauvegardes.
export const NIVEAUX_BOUTIQUE = [
  null,
  { niveau: 1, nom: "La cabane", prix: 0, valeur: 1, objetsEnPlus: 0, difficulte: 0, chanceTenace: 0,
    texte: "Un établi sous un toit de planches : le début de l’aventure." },
  { niveau: 2, nom: "La maisonnette", prix: 250, valeur: 1.5, objetsEnPlus: 0, difficulte: 1, chanceTenace: .25,
    texte: "Des objets mieux payés… et quelques crasses incrustées (Brosserie Pro)." },
  { niveau: 3, nom: "La boutique", prix: 700, valeur: 2, objetsEnPlus: 1, difficulte: 1, chanceTenace: .35,
    texte: "Une vitrine sur la rue : des commandes plus grosses et plus sales." },
  { niveau: 4, nom: "L’atelier de quartier", prix: 1450, valeur: 2.5, objetsEnPlus: 1, difficulte: 2, chanceTenace: .35,
    texte: "Tout le quartier vient chez toi : crasses très incrustées (matériel Expert)." },
  { niveau: 5, nom: "La grande enseigne", prix: 2700, valeur: 3, objetsEnPlus: 1, difficulte: 2, chanceTenace: .45,
    texte: "La référence de la ville : les objets les plus précieux… et les plus sales." }
];
export const NIVEAU_MAX = 5;

export const infosNiveau = n => NIVEAUX_BOUTIQUE[Math.min(NIVEAU_MAX, Math.max(1, n | 0))];

// Difficulté (crasse incrustée) : SOURCE PRINCIPALE = niveau de boutique ; le numéro de commande ne joue qu'un rôle
// mineur (au-delà de la 60e commande, un peu plus de chances de tomber sur une crasse incrustée).
export function niveauDifficulteBoutique(niveauBoutique) {
  return infosNiveau(niveauBoutique).difficulte;
}
// 0.20.0 (Jack : « que chaque amélioration ait son nouveau défi ») : une saleté tenace par amélioration, qui demande la
// gamme que CE niveau vient d'ouvrir au magasin (outils.js, NIVEAU_PALIER). Rien à la cabane.
export const DEFIS = [
  { niveau: 2, outil: "frotter", palier: 1 }, // taches incrustées → Brosserie Pro
  { niveau: 3, outil: "aspirer", palier: 2 }, // poussière incrustée → Dépoussiérage Expert
  { niveau: 4, outil: "frotter", palier: 2 }, // taches très incrustées → Brosserie Expert
  { niveau: 5, outil: "rincer", palier: 2 }   // mousse collante → Rinçage Expert
];
export const defisOuverts = niveauBoutique => DEFIS.filter(d => d.niveau <= niveauBoutique);
export const estDefi = (outil, palier) => DEFIS.some(d => d.outil === outil && d.palier === palier);
export const cleDefi = d => `${d.outil}-${d.palier}`;
export function chanceTenace(niveauBoutique, numero) {
  const base = infosNiveau(niveauBoutique).chanceTenace;
  return base ? Math.min(.6, base + (numero > 60 ? .05 : 0)) : 0;
}

export function prochainNiveau(etat) {
  return etat.boutique >= NIVEAU_MAX ? null : infosNiveau(etat.boutique + 1);
}

// Agrandir : effet à partir de la PROCHAINE commande (la commande en cours ne change pas).
export function agrandir(etat) {
  const suivant = prochainNiveau(etat);
  if (!suivant) return { ok: false, raison: "max" };
  if (etat.solde < suivant.prix) return { ok: false, raison: "solde" };
  etat.solde -= suivant.prix;
  etat.boutique = suivant.niveau;
  return { ok: true, niveau: suivant };
}
