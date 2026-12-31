// Versions plus sales des objets, par niveau de difficulté 1 à 5 (0.8.0, lot 2).
// TOUT EST EN DONNÉES : le moteur lit ces tables, aucune règle n'est écrite en dur pour un objet.
// Branchement (0.7.0) : ce fichier ENREGISTRE ses versions comme variantes (variantes-salissure.js) ; creerSurface(id,
// graine, varier, { niveau }) les utilise avec le niveau de boutique. Niveau 1 = l'objet tel qu'il est, à l'identique ;
// 2 à 5 = foyers supplémentaires, plus larges et plus denses, crasse de fond plus épaisse (même progression que
// CRASSE_PAR_NIVEAU de surface.js), type de crasse plus dur selon la matière (boue séchée, graisse, rouille, calcaire,
// moisissure, suie, vert-de-gris, goudron), brosse un peu moins efficace et plus tenace sans produit.
import { OBJETS, fiche as ficheObjet } from "./objets.js";
import { MATIERES } from "./matieres.js";
import { enregistrerVariantes } from "./variantes-salissure.js";
import { FOYERS_SUP_LOT3, CRASSE_LOT3 } from "./objets-lot3.js";
import { FOYERS_SUP_LOT4, CRASSE_LOT4 } from "./objets-lot4.js";
import { FOYERS_SUP_LOT5, CRASSE_LOT5 } from "./objets-lot5.js";
import { FOYERS_SUP_LOT6, CRASSE_LOT6 } from "./objets-lot6.js";
import { FOYERS_SUP_LOT7, CRASSE_LOT7 } from "./objets-lot7.js";
import { FOYERS_SUP_LOT8, CRASSE_LOT8 } from "./objets-lot8.js";
import { FOYERS_SUP_PRESTIGE, CRASSE_PRESTIGE } from "./objets-prestige.js";
import { FOYERS_SUP_VALENTIN, CRASSE_VALENTIN } from "./objets-valentin.js";

export const NIVEAU_MAX = 5;

// Réglages par niveau :
//  - foyers : nombre de foyers de taches supplémentaires pris dans FOYERS_SUP ;
//  - rayon, intensite : agrandissement et densité des foyers de taches (intensité plafonnée à 1) ;
//  - crasse : multiplicateur de la crasse de fond (= CRASSE_PAR_NIVEAU de surface.js, plafonnée à CRASSE_MAX) ;
//  - frottement : la crasse résiste davantage à la brosse (0.9.0 : vraiment appliqué, ×0,95 au niveau 2 → ×0,85 au 5) ;
//  - tenacite : part d'efficacité perdue par la brosse SANS produit, ajoutée à celle de la matière ;
//  - materiel : palier de matériel conseillé (0 standard, 1 pro, 2 expert) pour finir à 100 % en un temps raisonnable.
export const NIVEAUX_SALISSURE = {
  1: { foyers: 0, rayon: 1,    intensite: 1,    crasse: 1,    frottement: 1,   tenacite: 0,   materiel: 0 },
  2: { foyers: 1, rayon: 1.06, intensite: 1.04, crasse: 1.12, frottement: .95, tenacite: .05, materiel: 0 },
  3: { foyers: 2, rayon: 1.12, intensite: 1.08, crasse: 1.24, frottement: .92, tenacite: .1,  materiel: 1 },
  4: { foyers: 3, rayon: 1.18, intensite: 1.12, crasse: 1.36, frottement: .88, tenacite: .15, materiel: 1 },
  5: { foyers: 4, rayon: 1.25, intensite: 1.16, crasse: 1.5,  frottement: .85, tenacite: .2,  materiel: 2 }
};

export const CRASSE_BASE = .62; // = CRASSE de surface.js (crasse de fond d'un objet sans réglage)
export const CRASSE_MAX = .95;
export const TENACITE_MAX = .7;

// Types de crasse : ténacité supplémentaire (sans produit). La couleur est dans src/presentation/rendu/salissures-lot2.js.
export const TYPES_CRASSE = {
  boue:           { nom: "Boue",          tenacite: 0 },
  graisse:        { nom: "Graisse",       tenacite: .05 },
  calcaire:       { nom: "Calcaire",      tenacite: .08 },
  rouille:        { nom: "Rouille",       tenacite: .1 },
  "boue-sechee":  { nom: "Boue séchée",   tenacite: .08 },
  moisi:          { nom: "Moisissure",    tenacite: .1 }, // type de la 0.7.0 (texture dédiée)
  suie:           { nom: "Suie",          tenacite: .06 },
  "vert-de-gris": { nom: "Vert-de-gris",  tenacite: .12 },
  goudron:        { nom: "Goudron",       tenacite: .15 }
};

// Type de crasse aux niveaux 2, 3, 4, 5 selon la matière (niveau 1 : celui de la fiche, inchangé).
// 0.9.0 (relecture 0.8.0) : chaque niveau a un type DIFFÉRENT du précédent (progression visible : boue → boue
// séchée → moisi → goudron…), et le niveau 2 diffère toujours du niveau 1 (test `lot2.test.js`).
export const CRASSE_PAR_MATIERE = {
  tissu:     ["graisse", "boue-sechee", "moisi", "goudron"],
  peluche:   ["graisse", "boue-sechee", "moisi", "goudron"],
  fibre:     ["suie", "boue-sechee", "moisi", "goudron"],
  laine:     ["boue-sechee", "suie", "moisi", "goudron"],
  cuir:      ["boue-sechee", "moisi", "suie", "goudron"],
  bois:      ["graisse", "boue-sechee", "suie", "goudron"],
  metal:     ["graisse", "boue-sechee", "suie", "goudron"],
  plastique: ["boue-sechee", "suie", "moisi", "goudron"],
  ceramique: ["graisse", "suie", "moisi", "goudron"],
  verre:     ["graisse", "suie", "moisi", "goudron"]
};

// Exceptions par objet (cuivre et laiton verdissent, l'argent noircit, l'osier moisit…).
export const CRASSE_PAR_OBJET = {
  theiere:    ["suie", "graisse", "vert-de-gris", "goudron"],
  lampe:      ["graisse", "suie", "vert-de-gris", "goudron"],
  gramophone: ["suie", "graisse", "vert-de-gris", "goudron"],
  trophee:    ["graisse", "suie", "vert-de-gris", "goudron"],
  arrosoir:   ["boue-sechee", "graisse", "suie", "goudron"],
  lanterne:   ["suie", "graisse", "boue-sechee", "goudron"],
  poele:      ["boue-sechee", "calcaire", "vert-de-gris", "rouille"], // 0.31.0 : la suie et la graisse ne se voyaient pas sur la fonte noire
  // 0.31.0 : la boue séchée a la couleur du cuir et du bois bruns ; suie et traces de sel ou de calcaire se voient
  botte:      ["suie", "calcaire", "moisi", "goudron"],
  ballon:     ["suie", "calcaire", "moisi", "goudron"],
  selle:      ["suie", "calcaire", "moisi", "goudron"],
  blouson:    ["suie", "calcaire", "moisi", "goudron"],
  malle:      ["graisse", "calcaire", "suie", "goudron"],
  gant:       ["suie", "graisse", "moisi", "goudron"], // 0.31.0 : la boue avait la couleur du cuir
  basket:     ["boue-sechee", "graisse", "moisi", "goudron"],
  casque:     ["boue-sechee", "suie", "moisi", "goudron"],
  horloge:    ["suie", "graisse", "boue-sechee", "goudron"],
  vitrail:    ["suie", "graisse", "moisi", "goudron"]
};

// Foyers supplémentaires de chaque objet [x, y, rayon, intensité], ajoutés un par un du niveau 2 au niveau 5.
// Placés loin des foyers d'origine, avec une marge dans la silhouette (vérifié par les tests).
// Un objet absent de cette table (futurs objets) en reçoit d'office : voir foyersSup().
export const FOYERS_SUP = {
  paillasson: [[320, 84, 25, .9], [80, 212, 25, .86], [216, 216, 25, .92], [204, 156, 25, .88]],
  coussin: [[300, 228, 24, .9], [100, 228, 24, .86], [216, 224, 24, .92], [196, 136, 24, .88]],
  tapis: [[352, 64, 30, .9], [212, 236, 30, .86], [48, 236, 30, .92], [352, 140, 30, .88]],
  doudou: [[226, 46, 14, .9], [264, 168, 17, .86], [174, 46, 14, .92], [200, 144, 17, .88]],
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
  trousse: [[208, 212, 22, .9], [292, 108, 22, .86], [144, 212, 22, .92], [116, 112, 22, .88]],
  jante: [[232, 252, 16, .9], [256, 60, 16, .86], [240, 196, 16, .92], [148, 128, 16, .88]],
  casque: [[108, 204, 24, .9], [180, 188, 24, .86], [180, 64, 24, .92], [236, 160, 24, .88]],
  tableau: [[60, 248, 30, .9], [336, 248, 30, .86], [60, 156, 30, .92], [336, 152, 30, .88]],
  fauteuil: [[268, 72, 21, .9], [140, 64, 21, .86], [224, 52, 21, .92], [180, 52, 21, .88]],
  poele: [[232, 92, 23, .9], [260, 156, 23, .86], [152, 244, 23, .92], [172, 60, 23, .88]],
  ballon: [[228, 52, 25, .9], [100, 140, 25, .86], [296, 116, 25, .92], [188, 248, 25, .88]],
  tirelire: [[288, 108, 24, .9], [204, 236, 24, .86], [128, 104, 24, .92], [264, 252, 24, .88]],
  panier: [[80, 156, 22, .9], [320, 164, 22, .86], [200, 252, 22, .92], [176, 140, 22, .88]],
  lanterne: [[268, 256, 20, .9], [136, 172, 20, .86], [152, 116, 20, .92], [248, 116, 20, .88]],
  telephone: [[324, 96, 24, .9], [272, 152, 24, .86], [136, 164, 24, .92], [236, 244, 24, .88]],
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

// 0.13.0 : objets de la Saint-Valentin (données dans objets-valentin.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_VALENTIN);
Object.assign(CRASSE_PAR_OBJET, CRASSE_VALENTIN);

// 0.22.0 : objets 41 à 50 (données dans objets-lot3.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_LOT3);
Object.assign(CRASSE_PAR_OBJET, CRASSE_LOT3);
// 0.25.0 : objets 51 à 60 (données dans objets-lot4.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_LOT4);
Object.assign(CRASSE_PAR_OBJET, CRASSE_LOT4);
// 0.28.0 : objets 61 à 70 (données dans objets-lot5.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_LOT5);
Object.assign(CRASSE_PAR_OBJET, CRASSE_LOT5);
// 0.30.0 : objets 71 à 80 (données dans objets-lot6.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_LOT6);
Object.assign(CRASSE_PAR_OBJET, CRASSE_LOT6);
// 0.31.0 : objets 81 à 90 (données dans objets-lot7.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_LOT7);
Object.assign(CRASSE_PAR_OBJET, CRASSE_LOT7);
// 0.31.0 : objets 91 à 100 (données dans objets-lot8.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_LOT8);
Object.assign(CRASSE_PAR_OBJET, CRASSE_LOT8);
// 0.29.0 : objets du Pack Prestige (données dans objets-prestige.js).
Object.assign(FOYERS_SUP, FOYERS_SUP_PRESTIGE);
Object.assign(CRASSE_PAR_OBJET, CRASSE_PRESTIGE);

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
    // les foyers en plus sont des taches (la poussière, elle, s'épaissit déjà avec la crasse de fond) : l'étape
    // « Aspirer » validée laisse ainsi toujours un objet à 100 % de dépoussiérage, comme au niveau 1
    taches: [...f.taches.map(grossir), ...sup],
    poussiere: f.poussiere,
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

// Objets commandables à ce niveau de boutique (champ `atelierMin` de la 0.7.0 ; absent = dès la cabane).
export const objetsDuNiveau = niveau => Object.keys(OBJETS).filter(id => (OBJETS[id].atelierMin ?? 1) <= niveauValide(niveau));

// Variante (format de variantes-salissure.js, étendu en 0.8.0 : salete, tenacite, frottement) d'un objet à un niveau.
export function varianteDe(id, niveau) {
  const f = ficheAuNiveau(id, niveau);
  return { crasse: f.crasse, poussiere: f.poussiere, taches: f.taches, salete: f.salete, tenacite: f.tenacite, frottement: f.frottement };
}

// Enregistre les niveaux 2 à 5 de tous les objets du catalogue (appelé au chargement ; rappelable pour un objet ajouté).
export function enregistrerVersionsSales(ids = Object.keys(OBJETS)) {
  enregistrerVariantes(Object.fromEntries(ids.map(id => [id, Object.fromEntries([2, 3, 4, 5].map(n => [n, varianteDe(id, n)]))])));
}
enregistrerVersionsSales();
