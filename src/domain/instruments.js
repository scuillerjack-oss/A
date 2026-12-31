// Outils par matière (0.15.0, retour bêta de Jack) : chacune des 5 catégories (aspirer, produit, frotter, rincer,
// sécher — identifiants inchangés) contient plusieurs OUTILS, adaptés aux matières. On n'aspire pas une théière :
// on la dépoussière au plumeau. Module pur, sans DOM.
//
// - Efficacité d'un outil selon la matière : « excellent » (plus rapide), « correct », « deconseille » (lent, et il
//   laisse de petites marques : quelques points de note en moins, jamais de refus à lui seul).
// - La QUALITÉ (Standard / Pro / Expert, MATERIEL de outils.js, index 0 et 1 inchangés) est la gamme de la catégorie :
//   elle s'applique à tous ses outils. Les achats des anciennes sauvegardes sont donc gardés tels quels.
// - Le kit de départ (prix 0, atelier 1) donne dans CHAQUE catégorie au moins un outil correct pour CHAQUE matière :
//   jamais de blocage, à aucun niveau (vérifié par un test). Les outils suivants se débloquent en agrandissant
//   l'atelier et s'achètent au magasin : ce sont les outils « excellents » qui rendent le travail plus rapide.
// Les identifiants d'outil sont enregistrés dans les sauvegardes : ne jamais les renommer.
import { OUTILS, MATERIEL, DECALAGE_IMPACT } from "./outils.js";

export const EFFICACITE = { excellent: 1.6, correct: 1, deconseille: .5 };
export const NIVEAUX_EFFICACITE = ["excellent", "correct", "deconseille"];
// Marques laissées par un outil déconseillé : au plus MARQUES_MAX points de note en moins.
export const MARQUES_MAX = 4;

const TEXTILES = ["tissu", "fibre", "laine"];
const DURS = ["metal", "plastique", "ceramique", "verre"];

// e : matières où l'outil excelle ; d : où il est déconseillé ; les autres : correct.
// rayon / force : forme de l'outil (multiplie la gamme). dessin : vignette (rendu/outils.js). son : bruitage.
// 0.17.0 : chaque outil d'une même catégorie a son PROPRE bruitage (son) et son propre effet à l'usage
// (rendu/particules.js, STYLE_OUTIL) ; geste (facultatif) : mouvement de la vignette en main (chiffon : petits cercles).
export const INSTRUMENTS = {
  aspirer: [
    { id: "aspirateur-tapis", nom: "Aspirateur à tapis", atelier: 1, prix: 0, dessin: "aspirateur", son: "aspirer",
      e: TEXTILES, d: DURS, effet: "Pour les tapis, tissus et paillassons." },
    { id: "plumeau", nom: "Plumeau", atelier: 1, prix: 0, dessin: "plumeau", son: "plumeau", geste: "plumeau", rayon: 1.1,
      e: [...DURS, "bois"], d: ["fibre", "laine"], effet: "Pour le métal, le plastique, le verre, la céramique et le bois." },
    { id: "aspirateur-main", nom: "Aspirateur à main", atelier: 2, prix: 90, dessin: "aspirateur-main", son: "aspirateur-main", rayon: .95, force: 1.15,
      e: ["peluche", "tissu", "cuir"], d: ["metal", "verre", "ceramique"], effet: "Embout brosse : peluches, doudous et cuir." },
    { id: "soufflette", nom: "Soufflette", atelier: 3, prix: 210, dessin: "soufflette", son: "soufflette", rayon: 1.15,
      e: ["bois", "metal", "ceramique", "cuir"], d: [], effet: "Chasse la poussière des recoins, sur tout." },
    // 0.25.0 (Jack, 30/12 : « également des nouveaux outils pour diversifier le plus possible le jeu ») : 7 outils
    { id: "rouleau-adhesif", nom: "Rouleau adhésif", atelier: 2, prix: 80, dessin: "rouleau", son: "rouleau", geste: "rouleau", rayon: .9, force: 1.15,
      e: ["peluche", "laine", "tissu"], d: ["metal", "verre", "ceramique", "bois"], effet: "Attrape poils et peluches sur les textiles." },
    { id: "aspirateur-atelier", nom: "Aspirateur d’atelier", atelier: 5, prix: 690, dessin: "aspirateur-atelier", son: "aspirateur-atelier", geste: "tremble", rayon: 1.3, force: 1.1,
      e: [...TEXTILES, "plastique", "bois"], d: ["verre", "ceramique"], effet: "Énorme : tapis, tissus, bois et plastique." } // on n'aspire pas une théière
  ],
  produit: [
    { id: "shampoing-textile", nom: "Shampoing textile", atelier: 1, prix: 0, dessin: "shampoing", son: "pschitt",
      e: [...TEXTILES, "peluche"], d: ["bois", "metal"], effet: "Pour les tissus, la laine et les peluches." },
    { id: "savon-doux", nom: "Savon doux", atelier: 1, prix: 0, dessin: "savon", son: "pompe",
      e: ["plastique", "verre", "ceramique"], d: [], effet: "Doux pour tout, idéal sur le plastique et le verre." },
    { id: "degraissant", nom: "Dégraissant", atelier: 2, prix: 100, dessin: "degraissant", son: "gachette",
      e: ["plastique", "metal", "ceramique"], d: ["peluche", "tissu", "laine", "cuir", "bois"], effet: "Graisse et suie sur les objets durs." },
    { id: "anticalcaire", nom: "Anticalcaire", atelier: 3, prix: 200, dessin: "anticalcaire", son: "brumisateur", rayon: 1.1, force: 1.1, // 0.24.0 : ne faisait pas mieux que le savon doux gratuit
      e: ["verre", "ceramique"], d: ["peluche", ...TEXTILES, "cuir", "bois"], effet: "Plus rapide que le savon sur le verre et la céramique." },
    // 0.28.0 (Jack, 31/12 : « si certains objets nécessitent un nouvel outil alors on part dessus ») : rien d'idéal pour
    // savonner le bois et le cuir avant l'atelier 4 (locomotive, coucou, gant de boxe…)
    { id: "savon-noir", nom: "Savon noir", atelier: 2, prix: 100, dessin: "savon-noir", son: "savon-noir", geste: "chiffon",
      e: ["bois", "cuir"], d: ["verre", ...TEXTILES], effet: "Le secret des grands-mères pour le bois et le cuir." },
    { id: "produit-metaux", nom: "Produit pour métaux", atelier: 4, prix: 360, dessin: "metaux", son: "pate", geste: "chiffon", force: 1.1,
      e: ["metal"], d: ["peluche", ...TEXTILES, "cuir", "bois", "plastique"], effet: "Rouille et ternissure : fait briller le métal." },
    { id: "cire-bois", nom: "Cire et cirage", atelier: 4, prix: 320, dessin: "cire", son: "cire", geste: "chiffon", rayon: 1.1, force: 1.1, // 0.28.0 : mieux que le savon noir
      e: ["bois", "cuir"], d: ["peluche", ...TEXTILES, "verre", "metal"], effet: "Nourrit le bois et le cuir." },
    { id: "mousse-active", nom: "Mousse active", atelier: 5, prix: 660, dessin: "mousse", son: "aerosol", rayon: 1.25,
      e: [...TEXTILES, "plastique", "ceramique"], d: [], effet: "Couvre très large, sur tout." }
  ],
  frotter: [
    { id: "grosse-brosse", nom: "Grosse brosse", atelier: 1, prix: 0, dessin: "brosse", son: "frotter", rayon: 1.1,
      e: ["fibre", "laine"], d: ["peluche", "verre"], effet: "Pour les tapis et les paillassons." },
    { id: "eponge-douce", nom: "Éponge douce", atelier: 1, prix: 0, dessin: "eponge", son: "eponge", geste: "chiffon",
      e: ["plastique", "verre", "ceramique"], d: [], effet: "Douce pour tout, idéale sur le plastique et le verre." },
    { id: "petite-brosse", nom: "Petite brosse", atelier: 2, prix: 110, dessin: "brosse-dents", son: "brosse-fine", rayon: .85, force: 1.3,
      e: ["peluche", "tissu", "cuir"], d: [], effet: "Précise : yeux des peluches, coutures, recoins." },
    // 0.28.0 : rien d'idéal pour frotter le bois avant l'atelier 3, ni pour les petits recoins (boutons, sculptures)
    { id: "coton-tige", nom: "Coton-tige géant", atelier: 2, prix: 90, dessin: "coton-tige", son: "coton-tige", geste: "chiffon", rayon: .8, force: 1.35,
      e: ["bois", "plastique"], d: ["fibre", "laine"], effet: "Se glisse partout : boutons, sculptures, rainures." },
    { id: "microfibre", nom: "Chiffon microfibre", atelier: 3, prix: 180, dessin: "microfibre", son: "microfibre", geste: "chiffon",
      e: ["verre", "metal", "bois"], d: ["fibre", "laine"], effet: "Fait briller le verre, le métal et le bois." },
    { id: "paille-de-fer", nom: "Paille de fer", atelier: 4, prix: 340, dessin: "paille", son: "paille", force: 1.2,
      e: ["metal"], d: ["peluche", ...TEXTILES, "cuir", "bois", "plastique", "verre", "ceramique"], effet: "Arrache la rouille. Seulement sur le métal !" },
    { id: "brosse-vapeur", nom: "Brosse vapeur", atelier: 5, prix: 720, dessin: "vapeur", son: "vapeur", rayon: 1.15, force: 1.15,
      e: ["tissu", "cuir", "ceramique", "plastique", "bois"], d: [], effet: "La vapeur décolle tout, en douceur." },
    { id: "brosse-rotative", nom: "Brosse rotative", atelier: 3, prix: 220, dessin: "rotative", son: "brosse-rotative", geste: "tourne", rayon: 1.1, force: 1.15,
      e: ["fibre", "laine", "plastique", "ceramique"], d: ["peluche", "verre"], effet: "Montée sur visseuse : elle tourne toute seule." }
  ],
  rincer: [
    { id: "haute-pression", nom: "Haute pression", atelier: 1, prix: 0, dessin: "pistolet", son: "rincer", jet: "fort",
      e: ["fibre", "laine", "plastique", "metal", "ceramique"], d: ["peluche"], effet: "Pour les objets robustes." },
    { id: "douchette", nom: "Douchette douce", atelier: 1, prix: 0, dessin: "douchette", son: "douche", jet: "doux", mouille: 1.15,
      // 0.17.0 (retour bêta de Jack : « ressemble énormément au jet haute pression ») : pomme de douche à faible
      // pression : pluie large et courte (rayon × 1,2), rinçage plus progressif (force × 0,85), impact plus proche.
      rayon: 1.2, force: .85, decalage: 40,
      e: ["peluche", "tissu", "laine"], d: [], effet: "Pluie douce : peluches et textiles fragiles." },
    { id: "chiffon-humide", nom: "Chiffon humide", atelier: 2, prix: 90, dessin: "chiffon", son: "chiffon-humide", geste: "chiffon", decalage: 0, mouille: .55,
      e: ["bois", "cuir", "verre"], d: ["fibre", "laine"], effet: "Rince sans tremper : bois, cuir, verre." },
    { id: "eponge-seau", nom: "Éponge et seau", atelier: 2, prix: 100, dessin: "seau", son: "eponge-seau", geste: "chiffon", decalage: 0, mouille: .8, rayon: 1.15,
      e: ["ceramique", "plastique", "verre", "metal"], d: ["fibre", "laine"], effet: "Rince large : céramique, plastique, verre, métal." },
    { id: "buse-rotative", nom: "Buse rotative", atelier: 4, prix: 400, dessin: "buse", son: "buse-rotative", jet: "tourne", rayon: 1.35, force: 1.05,
      e: ["fibre", "laine", "plastique", "metal", "ceramique"], d: ["peluche", "tissu", "cuir"], effet: "Trois jets qui tournent : rince très large." }
  ],
  secher: [
    { id: "seche-cheveux", nom: "Sèche-cheveux", atelier: 1, prix: 0, dessin: "sechoir", son: "secher",
      e: ["tissu", "peluche", "laine", "fibre"], d: [], effet: "Air chaud, idéal sur les textiles." },
    { id: "serviette", nom: "Serviette", atelier: 1, prix: 0, dessin: "serviette", son: "serviette", geste: "chiffon",
      e: ["plastique", "ceramique", "metal", "bois"], d: [], effet: "Essuie les objets durs." },
    { id: "sechage-air", nom: "Ventilateur", atelier: 2, prix: 80, dessin: "ventilateur", son: "ventilateur", rayon: 1.4, force: .85,
      e: ["laine", "cuir", "bois"], d: [], effet: "Séchage à l’air, large et en douceur." },
    { id: "chamoisine", nom: "Chamoisine", atelier: 3, prix: 170, dessin: "chamoisine", son: "chamoisine", geste: "chiffon", force: 1.2,
      e: ["verre", "metal", "cuir"], d: ["fibre", "laine", "peluche"], effet: "Sèche sans traces le verre et le métal." },
    { id: "air-chaud", nom: "Canon à air chaud", atelier: 4, prix: 380, dessin: "air-chaud", son: "air-chaud", geste: "tremble", rayon: 1.2, force: 1.15,
      e: ["fibre", "metal", "plastique", "ceramique"], d: ["cuir", "peluche"], effet: "Puissant : paillassons, métal, plastique." },
    { id: "lampe-chauffante", nom: "Lampe chauffante", atelier: 5, prix: 690, dessin: "lampe-chauffante", son: "lampe-chauffante", rayon: 1.5, force: 1.05,
      e: ["tissu", "peluche", "laine", "cuir", "bois"], d: [], effet: "Chaleur douce et très large." }
  ]
};

const PAR_ID = {};
for (const liste of Object.values(INSTRUMENTS)) liste.sort((a, b) => a.atelier - b.atelier); // affichage : dans l'ordre des ateliers
for (const [categorie, liste] of Object.entries(INSTRUMENTS)) for (const i of liste) {
  i.categorie = categorie;
  i.rayon ??= 1; i.force ??= 1;
  PAR_ID[i.id] = i;
}
export const instrument = id => PAR_ID[id] ?? null;
export const IDS_INSTRUMENTS = Object.keys(PAR_ID);
// Outils ajoutés après coup (0.25.0) : annoncés une fois aux joueurs dont l'atelier les vend déjà (etat.lotOutils).
export const LOT_OUTILS = 2;
const OUTILS_PAR_LOT = {
  1: ["rouleau-adhesif", "eponge-seau", "brosse-rotative", "buse-rotative", "air-chaud", "aspirateur-atelier", "lampe-chauffante"],
  2: ["savon-noir", "coton-tige"] // 0.28.0
};
export const outilsDesLots = depuis => Object.entries(OUTILS_PAR_LOT).filter(([lot]) => Number(lot) > (depuis ?? 0)).flatMap(([, ids]) => ids);

export function efficacite(id, matiere) {
  const i = instrument(id);
  if (!i) return "correct";
  if (i.e.includes(matiere)) return "excellent";
  if (i.d.includes(matiere)) return "deconseille";
  return "correct";
}

// Kit de départ (gratuit) et outils débloqués par un niveau d'atelier.
export const kitDepart = () => Object.fromEntries(OUTILS.map(o => [o, INSTRUMENTS[o].filter(i => i.prix === 0).map(i => i.id)]));
export const choixDepart = () => Object.fromEntries(OUTILS.map(o => [o, INSTRUMENTS[o][0].id]));
export const debloque = (id, niveauAtelier) => (instrument(id)?.atelier ?? 99) <= niveauAtelier;
export const nouveauxOutils = niveau => IDS_INSTRUMENTS.filter(id => instrument(id).atelier === niveau);

// Meilleur outil POSSÉDÉ pour une matière (excellent > correct > déconseillé ; à égalité, l'outil
// ACHETÉ s'il est plus puissant que ceux du kit, sinon l'ordre de la liste). 0.25.0 : le jeu oubliait les outils payés.
export const puissance = id => { const i = instrument(id); return i?.prix ? i.force * i.rayon ** 2 : 1; };
export function meilleurInstrument(possedes, categorie, matiere) {
  const rang = id => NIVEAUX_EFFICACITE.indexOf(efficacite(id, matiere));
  return INSTRUMENTS[categorie].map(i => i.id).filter(id => possedes?.includes(id))
    .sort((a, b) => rang(a) - rang(b) || puissance(b) - puissance(a))[0] ?? null;
}

// Article réellement utilisé : gamme (palier de MATERIEL) × forme de l'outil × efficacité sur la matière.
// Sans outil (robots de test, anciens appels), l'article de la gamme est rendu tel quel (efficacité « correcte »).
export function articleEffectif(categorie, palier, idInstrument, matiere) {
  const base = MATERIEL[categorie]?.[palier] ?? MATERIEL[categorie][0];
  const i = instrument(idInstrument);
  if (!i || i.categorie !== categorie) return base;
  const niveau = efficacite(i.id, matiere);
  return {
    ...base,
    rayon: Math.round(base.rayon * i.rayon),
    force: base.force * i.force * EFFICACITE[niveau],
    mouille: base.mouille != null ? base.mouille * (i.mouille ?? 1) : undefined,
    decalage: i.decalage ?? DECALAGE_IMPACT[categorie] ?? 0,
    instrument: i.id, efficacite: niveau, palier: base.palier
  };
}

// Validation des données enregistrées (sauvegardes) : listes d'outils possédés et choix par catégorie.
// Toute valeur inconnue est ignorée ; le kit de départ est toujours présent (jamais de perte).
export function instrumentsValides(possedes) {
  const kit = kitDepart();
  return Object.fromEntries(OUTILS.map(o => {
    const liste = Array.isArray(possedes?.[o]) ? possedes[o].filter(id => instrument(id)?.categorie === o) : [];
    return [o, INSTRUMENTS[o].map(i => i.id).filter(id => kit[o].includes(id) || liste.includes(id))];
  }));
}
export function choixValides(choix, possedes) {
  return Object.fromEntries(OUTILS.map(o => [o, possedes[o].includes(choix?.[o]) ? choix[o] : possedes[o][0]]));
}
