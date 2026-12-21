// Catalogue des objets. UN OBJET = UNE FICHE DE DONNÉES : ajouter un objet ne touche
// à aucune règle du moteur. Champs :
//  - id (jamais renommé : il est dans les sauvegardes), nom, matiere (voir matieres.js) ;
//  - silhouette : chemin SVG dans le repère 400 × 300 de l'établi (pair-impair pour les trous) ;
//  - poussiere / taches : foyers [x, y, rayon, intensité] ;
//  - valeur : pièces apportées dans une commande générée ; debloque : numéro de commande
//    à partir duquel l'objet entre dans le tirage ;
//  - facultatif : frottement, eau, fragile, tenacite, etapes (sinon ceux de la matière) ;
//  - teinte : couleur principale (le dessin détaillé vit dans src/presentation/rendu/objets.js ;
//    sans dessin dédié, l'objet est peint avec le rendu générique de sa matière).
//
// Les cinq premiers objets reprennent les silhouettes et foyers du prototype de Jack.

export const OBJETS = {
  paillasson: {
    nom: "Paillasson", matiere: "fibre", teinte: "#b88a56", valeur: 14, debloque: 0,
    frottement: 1, eau: .9,
    histoire: "Le paillasson de l’entrée de Mila, piétiné tout l’hiver.",
    silhouette: "M87 72 Q64 72 64 96 V203 Q64 227 91 227 H310 Q336 227 336 203 V96 Q336 72 310 72 Z",
    poussiere: [[119,113,36,.95],[228,102,31,.85],[277,179,38,.96],[151,183,34,.88]],
    taches: [[130,154,29,.82],[263,145,34,.94]]
  },
  coussin: {
    nom: "Coussin", matiere: "tissu", teinte: "#d18b70", valeur: 14, debloque: 1,
    frottement: .95, eau: 1.05,
    histoire: "Un coussin brodé qui a connu trop de soirées chocolat chaud.",
    silhouette: "M101 57 Q120 67 200 65 Q280 67 299 57 Q321 70 308 95 Q322 150 310 206 Q321 230 301 243 Q273 231 201 235 Q122 231 100 243 Q81 230 91 206 Q77 150 91 96 Q79 71 101 57 Z",
    poussiere: [], taches: [[134,108,29,.94],[253,170,31,.91]]
  },
  tapis: {
    nom: "Tapis", matiere: "laine", teinte: "#547775", valeur: 18, debloque: 2,
    frottement: .78, eau: 1.18,
    histoire: "Un tapis de laine à losanges, hérité de la grand-mère d’Inès.",
    silhouette: "M48 51 H352 Q365 51 365 65 V235 Q365 249 352 249 H48 Q35 249 35 235 V65 Q35 51 48 51 Z",
    poussiere: [[88,100,35,.88],[194,120,41,.86],[303,197,37,.9],[128,210,29,.74]],
    taches: [[115,161,39,.91],[250,91,36,.9],[278,174,42,.96]]
  },
  doudou: {
    nom: "Doudou lapin", matiere: "tissu", teinte: "#9cb997", valeur: 15, debloque: 4,
    frottement: .95, eau: 1.05,
    histoire: "Le compagnon de toutes les nuits de Jules. À rendre avant ce soir !",
    silhouette: "M169 38 Q156 12 143 26 Q138 33 151 56 Q141 85 168 104 L102 128 Q82 134 88 154 Q93 169 135 157 L99 221 Q89 239 107 249 L178 227 Q199 219 221 227 L293 249 Q312 240 302 220 L265 157 Q308 169 313 151 Q318 135 299 127 L231 104 Q257 85 249 56 Q263 31 252 25 Q240 17 229 39 Q200 25 169 38 Z",
    poussiere: [], taches: [[109,145,20,.78],[116,222,25,.86],[286,225,24,.87]]
  },
  peluche: {
    nom: "Ourson", matiere: "peluche", teinte: "#bc8b68", valeur: 17, debloque: 5,
    frottement: .77, eau: 1.24,
    histoire: "Un ourson de foire, gagné à la pêche aux canards il y a vingt ans.",
    silhouette: "M158 37 C132 16 107 43 129 65 C118 93 132 115 148 126 C111 128 94 163 108 177 Q116 186 134 180 L128 198 C100 205 98 246 123 254 C149 268 169 249 177 239 Q200 248 223 239 C235 258 255 265 277 254 C302 246 299 205 272 198 L266 180 Q283 186 292 177 C307 159 288 131 252 126 C272 111 282 91 271 65 C293 43 267 16 243 37 Q201 16 158 37 Z",
    poussiere: [[141,154,25,.69],[251,203,31,.77]],
    taches: [[184,160,29,.83],[251,228,27,.93],[159,79,22,.76]]
  },
  canard: {
    nom: "Canard de bain", matiere: "plastique", teinte: "#f2c230", valeur: 13, debloque: 3,
    histoire: "Le roi de la baignoire, retrouvé tout au fond du jardin.",
    silhouette: "M60 120 Q64 102 96 100 L118 98 Q122 60 166 56 Q214 56 218 104 Q216 130 200 146 Q240 150 290 146 Q320 140 340 118 Q356 112 356 132 Q360 176 340 212 Q316 254 236 256 H170 Q96 254 82 214 Q74 180 104 156 Q116 150 124 146 Q114 138 112 128 L96 132 Q64 134 60 120 Z",
    poussiere: [],
    taches: [[160,96,22,.85],[230,205,36,.95],[318,168,22,.86],[120,206,24,.8]]
  },
  theiere: {
    nom: "Théière en cuivre", matiere: "metal", teinte: "#c8743f", valeur: 20, debloque: 6,
    histoire: "Une théière de brocante, noircie par des années de fourneau.",
    silhouette: "M152 250 Q108 236 104 200 L70 128 Q58 104 50 96 Q48 88 58 90 Q72 98 84 116 L120 150 Q124 120 150 106 Q164 98 180 96 Q182 80 194 76 Q192 66 200 62 Q208 66 206 76 Q218 80 220 96 Q236 98 250 106 Q276 120 282 150 Q296 128 318 134 Q344 144 338 182 Q332 216 290 230 Q276 246 248 250 Z M302 158 Q322 152 325 178 Q321 202 302 210 Q307 186 302 158 Z",
    poussiere: [[200,118,26,.8],[160,226,22,.75]],
    taches: [[168,170,32,.95],[246,196,30,.92],[214,132,20,.8]]
  },
  botte: {
    nom: "Botte en cuir", matiere: "cuir", teinte: "#7a4a2c", valeur: 18, debloque: 8,
    histoire: "Une botte d’équitation revenue boueuse d’une balade sous l’orage.",
    silhouette: "M122 40 Q120 30 132 30 H214 Q226 30 225 42 L228 148 Q230 172 254 182 L318 200 Q348 210 350 236 V246 Q350 262 332 262 H126 Q110 262 110 246 L114 150 Z",
    poussiere: [[168,236,24,.85],[300,226,22,.8]],
    taches: [[162,102,30,.9],[250,208,28,.92],[188,178,26,.82]]
  },
  coffret: {
    nom: "Coffret en bois", matiere: "bois", teinte: "#9a6236", valeur: 19, debloque: 10,
    histoire: "Un coffret à bijoux retrouvé au grenier, couvert de poussière.",
    silhouette: "M68 122 Q68 62 200 58 Q332 62 332 122 V240 Q332 256 316 256 H84 Q68 256 68 240 Z",
    poussiere: [[112,96,30,.9],[288,100,28,.86],[200,232,30,.8]],
    taches: [[150,182,32,.9],[268,200,30,.92],[210,96,26,.8]]
  },
  carafe: {
    nom: "Carafe en verre", matiere: "verre", teinte: "#9fd3d6", valeur: 16, debloque: 12,
    histoire: "La carafe des grands repas, voilée de calcaire.",
    silhouette: "M176 34 H224 Q230 34 230 42 V58 Q230 66 222 70 L222 96 Q222 112 244 124 Q300 158 300 206 Q300 262 240 266 H160 Q100 262 100 206 Q100 158 156 124 Q178 112 178 96 L178 70 Q170 66 170 58 V42 Q170 34 176 34 Z",
    poussiere: [],
    taches: [[200,206,36,.9],[148,182,24,.86],[200,92,12,.8],[258,226,22,.85]]
  }
};

export const IDS_OBJETS = Object.keys(OBJETS);

export function fiche(id) {
  const f = OBJETS[id];
  if (!f) throw new Error(`Objet inconnu : ${id}`);
  return f;
}
