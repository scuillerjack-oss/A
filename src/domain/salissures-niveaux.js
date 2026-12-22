// Versions plus sales des objets, par niveau de difficulté 1 à 5 (0.8.0, lot 2).
// TOUT EST EN DONNÉES : le moteur lit ces tables, aucune règle n'est écrite en dur pour un objet.
// Usage : creerSurface(id, graine, varier, niveau) — niveau 1 (ou absent) = l'objet tel qu'il est aujourd'hui,
// à l'identique ; 2 à 5 = foyers supplémentaires, plus larges et plus denses, crasse de fond plus épaisse, type de
// crasse plus dur selon la matière (boue séchée, graisse, rouille, calcaire, moisissure, suie, vert-de-gris, goudron).
// Pensé pour le niveau d'atelier de la 0.7.0 (cabane = 1 … grande enseigne = 5) : passer ce niveau à creerSurface.
import { OBJETS, fiche as ficheObjet } from "./objets.js";
import { MATIERES } from "./matieres.js";

export const NIVEAU_MAX = 5;

// Réglages par niveau :
//  - foyers : nombre de foyers supplémentaires pris dans FOYERS_SUP (alternés tache / poussière) ;
//  - rayon, intensite : agrandissement et densité de TOUS les foyers (intensité plafonnée à 1) ;
//  - crasse : multiplicateur de la crasse de fond (plafonnée à CRASSE_MAX) ;
//  - frottement : la crasse résiste davantage à la brosse ;
//  - tenacite : part d'efficacité perdue par la brosse SANS produit, ajoutée à celle de la matière ;
//  - materiel : palier de matériel conseillé (0 standard, 1 pro, 2 expert) pour finir à 100 % en un temps raisonnable.
export const NIVEAUX_SALISSURE = {
  1: { foyers: 0, rayon: 1,    intensite: 1,    crasse: 1,    frottement: 1,   tenacite: 0,   materiel: 0 },
  2: { foyers: 1, rayon: 1.06, intensite: 1.04, crasse: 1.08, frottement: .97, tenacite: .05, materiel: 0 },
  3: { foyers: 2, rayon: 1.12, intensite: 1.08, crasse: 1.16, frottement: .94, tenacite: .1,  materiel: 1 },
  4: { foyers: 3, rayon: 1.18, intensite: 1.12, crasse: 1.24, frottement: .9,  tenacite: .15, materiel: 1 },
  5: { foyers: 4, rayon: 1.25, intensite: 1.16, crasse: 1.3,  frottement: .86, tenacite: .2,  materiel: 2 }
};

export const CRASSE_BASE = .62; // = CRASSE de surface.js (crasse de fond d'un objet sans réglage)
export const CRASSE_MAX = .8;
export const TENACITE_MAX = .7;

// Types de crasse : ténacité supplémentaire (sans produit). La couleur est dans src/presentation/rendu/salissures-lot2.js.
export const TYPES_CRASSE = {
  boue:           { nom: "Boue",          tenacite: 0 },
  graisse:        { nom: "Graisse",       tenacite: .05 },
  calcaire:       { nom: "Calcaire",      tenacite: .08 },
  rouille:        { nom: "Rouille",       tenacite: .1 },
  "boue-sechee":  { nom: "Boue séchée",   tenacite: .08 },
  moisissure:     { nom: "Moisissure",    tenacite: .1 },
  suie:           { nom: "Suie",          tenacite: .06 },
  "vert-de-gris": { nom: "Vert-de-gris",  tenacite: .12 },
  goudron:        { nom: "Goudron",       tenacite: .15 }
};

// Type de crasse aux niveaux 2, 3, 4, 5 selon la matière (niveau 1 : celui de la fiche, inchangé).
export const CRASSE_PAR_MATIERE = {
  tissu:     ["boue", "boue-sechee", "moisissure", "moisissure"],
  peluche:   ["boue", "boue-sechee", "moisissure", "moisissure"],
  fibre:     ["boue-sechee", "boue-sechee", "moisissure", "goudron"],
  laine:     ["boue", "boue-sechee", "moisissure", "suie"],
  cuir:      ["graisse", "boue-sechee", "moisissure", "goudron"],
  bois:      ["graisse", "moisissure", "suie", "goudron"],
  metal:     ["graisse", "rouille", "suie", "goudron"],
  plastique: ["graisse", "boue-sechee", "moisissure", "goudron"],
  ceramique: ["calcaire", "moisissure", "calcaire", "suie"],
  verre:     ["calcaire", "suie", "calcaire", "moisissure"]
};

// Exceptions par objet (cuivre et laiton verdissent, l'argent noircit, l'osier moisit…).
export const CRASSE_PAR_OBJET = {
  theiere:    ["suie", "vert-de-gris", "vert-de-gris", "goudron"],
  lampe:      ["graisse", "vert-de-gris", "vert-de-gris", "suie"],
  gramophone: ["graisse", "vert-de-gris", "vert-de-gris", "suie"],
  trophee:    ["graisse", "suie", "vert-de-gris", "suie"],
  arrosoir:   ["boue-sechee", "rouille", "rouille", "goudron"],
  lanterne:   ["suie", "rouille", "suie", "goudron"],
  poele:      ["graisse", "rouille", "suie", "goudron"],
  basket:     ["boue-sechee", "boue-sechee", "goudron", "goudron"],
  casque:     ["boue-sechee", "graisse", "goudron", "goudron"],
  horloge:    ["suie", "suie", "moisissure", "goudron"],
  vitrail:    ["suie", "suie", "calcaire", "moisissure"]
};

// Foyers supplémentaires de chaque objet [x, y, rayon, intensité], ajoutés un par un du niveau 2 au niveau 5.
// Placés loin des foyers d'origine, avec une marge dans la silhouette (vérifié par les tests).
// Un objet absent de cette table (objets 21 à 25 de la 0.6.0, futurs objets) en reçoit d'office : voir foyersSup().
export const FOYERS_SUP = {
  paillasson: [[320, 84, 25, .9], [80, 212, 25, .86], [216, 216, 25, .92], [204, 156, 25, .88]],
  coussin: [[300, 228, 24, .9], [100, 228, 24, .86], [216, 224, 24, .92], [196, 136, 24, .88]],
  tapis: [[352, 64, 30, .9], [212, 236, 30, .86], [48, 236, 30, .92], [352, 140, 30, .88]],
  doudou: [[244, 36, 20, .9], [280, 132, 20, .86], [152, 32, 20, .92], [196, 100, 20, .88]],
  peluche: [[268, 44, 23, .9], [148, 248, 23, .86], [248, 120, 23, .92], [208, 40, 23, .88]],
  canard: [[76, 120, 23, .9], [176, 164, 23, .86], [176, 244, 23, .92], [304, 232, 23, .88]],
  theiere: [[84, 132, 20, .9], [324, 152, 20, .86], [112, 188, 20, .92], [268, 144, 20, .88]],
  botte: [[212, 40, 22, .9], [132, 40, 22, .86], [124, 160, 22, .92], [216, 124, 22, .88]],
  coffret: [[80, 244, 28, .9], [80, 164, 28, .86], [320, 244, 28, .92], [320, 160, 28, .88]],
  carafe: [[140, 252, 20, .9], [268, 156, 20, .86], [164, 132, 20, .92], [216, 252, 20, .88]],
  basket: [[208, 156, 20, .9], [164, 192, 20, .86], [320, 180, 20, .92], [72, 232, 20, .88]],
  valise: [[208, 96, 27, .9], [316, 248, 27, .86], [80, 176, 27, .92], [312, 184, 27, .88]],
  sac: [[264, 76, 25, .9], [224, 132, 25, .86], [176, 244, 25, .92], [172, 172, 25, .88]],
  arrosoir: [[60, 108, 18, .9], [268, 248, 18, .86], [232, 76, 18, .92], [140, 168, 18, .88]],
  vase: [[176, 52, 22, .9], [284, 200, 22, .86], [120, 148, 22, .92], [252, 248, 22, .88]],
  gant: [[136, 56, 20, .9], [240, 40, 20, .86], [88, 136, 20, .92], [272, 100, 20, .88]],
  bonnet: [[188, 40, 22, .9], [280, 112, 22, .86], [144, 84, 22, .92], [200, 220, 22, .88]],
  chausson: [[180, 92, 22, .9], [224, 224, 22, .86], [240, 88, 22, .92], [204, 144, 22, .88]],
  guitare: [[380, 152, 19, .9], [156, 108, 19, .86], [52, 148, 19, .92], [156, 156, 19, .88]],
  lampe: [[156, 116, 14, .9], [244, 116, 14, .86], [200, 224, 14, .92], [200, 144, 14, .88]],
  poele: [[232, 92, 23, .9], [260, 156, 23, .86], [152, 244, 23, .92], [172, 60, 23, .88]],
  ballon: [[228, 52, 25, .9], [100, 140, 25, .86], [296, 116, 25, .92], [188, 248, 25, .88]],
  tirelire: [[288, 108, 24, .9], [204, 236, 24, .86], [128, 104, 24, .92], [264, 252, 24, .88]],
  panier: [[80, 156, 22, .9], [320, 164, 22, .86], [200, 252, 22, .92], [176, 140, 22, .88]],
  lanterne: [[268, 256, 20, .9], [136, 172, 20, .86], [152, 116, 20, .92], [248, 116, 20, .88]],
  casque: [[84, 160, 27, .9], [276, 76, 27, .86], [232, 152, 27, .92], [136, 80, 27, .88]],
  selle: [[168, 216, 19, .9], [292, 208, 19, .86], [72, 84, 19, .92], [256, 148, 19, .88]],
  poupee: [[308, 256, 22, .9], [268, 152, 22, .86], [136, 140, 22, .92], [284, 208, 22, .88]],
  gramophone: [[224, 252, 19, .9], [256, 96, 19, .86], [176, 180, 19, .92], [284, 148, 19, .88]],
  malle: [[332, 92, 29, .9], [216, 252, 29, .86], [200, 140, 29, .92], [332, 176, 29, .88]],
  vitrail: [[296, 124, 27, .9], [132, 80, 27, .86], [204, 260, 27, .92], [260, 72, 27, .88]],
  trophee: [[260, 164, 21, .9], [124, 236, 21, .86], [276, 240, 21, .92], [140, 52, 21, .88]],
  persan: [[180, 56, 30, .9], [220, 244, 30, .86], [356, 148, 30, .92], [44, 152, 30, .88]],
  jukebox: [[308, 112, 30, .9], [108, 76, 30, .86], [200, 264, 30, .92], [268, 56, 30, .88]],
  horloge: [[168, 260, 23, .9], [236, 256, 23, .86], [152, 116, 23, .92], [248, 116, 23, .88]]
};

export const niveauValide = n => Math.min(NIVEAU_MAX, Math.max(1, Math.floor(Number(n) || 1)));

export function typeCrasse(id, niveau) {
  const f = ficheObjet(id);
  const n = niveauValide(niveau);
  if (n === 1) return f.salete ?? MATIERES[f.matiere].salete;
  return (CRASSE_PAR_OBJET[id] ?? CRASSE_PAR_MATIERE[f.matiere])[n - 2];
}

// Foyers supplémentaires : ceux de la table, sinon (objet sans entrée) des copies décalées de ses foyers d'origine,
// rapprochées du centre du foyer d'origine pour rester dans la silhouette.
export function foyersSup(id) {
  if (FOYERS_SUP[id]) return FOYERS_SUP[id];
  const f = ficheObjet(id);
  const base = [...f.taches, ...f.poussiere];
  return [0, 1, 2, 3].map(k => {
    const [x, y, r] = base[k % base.length];
    const a = k * 2.4 + 1;
    return [x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, Math.max(14, r * .8), .88];
  });
}

const cache = new Map();

// Fiche de l'objet au niveau demandé (niveau 1 = la fiche d'origine, même objet en mémoire).
export function ficheAuNiveau(id, niveau = 1) {
  const n = niveauValide(niveau);
  const f = ficheObjet(id);
  if (n === 1) return f;
  const cle = `${id}|${n}`;
  if (cache.has(cle)) return cache.get(cle);
  const reglage = NIVEAUX_SALISSURE[n];
  const m = MATIERES[f.matiere];
  const grossir = ([x, y, r, i]) => [x, y, r * reglage.rayon, Math.min(1, i * reglage.intensite)];
  const sup = foyersSup(id).slice(0, reglage.foyers).map(grossir);
  const type = typeCrasse(id, n);
  const derivee = {
    ...f,
    niveau: n,
    taches: [...f.taches.map(grossir), ...sup.filter((_, k) => k % 2 === 0)],
    poussiere: [...f.poussiere.map(grossir), ...sup.filter((_, k) => k % 2 === 1)],
    crasse: Math.min(CRASSE_MAX, (f.crasse ?? CRASSE_BASE) * reglage.crasse),
    salete: type,
    frottement: (f.frottement ?? m.frottement) * reglage.frottement,
    tenacite: Math.min(TENACITE_MAX, (f.tenacite ?? m.tenacite) + reglage.tenacite + TYPES_CRASSE[type].tenacite)
  };
  cache.set(cle, derivee);
  return derivee;
}

// Palier de matériel conseillé à ce niveau (0 standard, 1 pro, 2 expert).
export const materielConseille = niveau => NIVEAUX_SALISSURE[niveauValide(niveau)].materiel;

// Objets commandables à ce niveau d'atelier (les objets sans `niveauAtelier` sont ceux de la cabane).
export const objetsDuNiveau = niveau => Object.keys(OBJETS).filter(id => (OBJETS[id].niveauAtelier ?? 1) <= niveauValide(niveau));
