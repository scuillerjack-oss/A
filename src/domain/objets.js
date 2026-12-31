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
import { OBJETS_LOT2 } from "./objets-lot2.js";
import { OBJETS_LOT3 } from "./objets-lot3.js";
import { OBJETS_LOT4 } from "./objets-lot4.js";
import { OBJETS_LOT5 } from "./objets-lot5.js";
import { OBJETS_LOT6 } from "./objets-lot6.js";
import { OBJETS_LOT7 } from "./objets-lot7.js";
import { OBJETS_LOT8 } from "./objets-lot8.js";
import { OBJETS_PRESTIGE } from "./objets-prestige.js";
import { OBJETS_VALENTIN } from "./objets-valentin.js";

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
    poussiere: [[160,190,30,.8],[250,100,26,.75]], taches: [[134,108,29,.94],[253,170,31,.91]]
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
    silhouette: "M174.4 145.2 L121.6 164.4 Q105.6 169.2 110.4 185.2 Q114.4 197.2 148 187.6 L119.2 238.8 Q111.2 253.2 125.6 261.2 L182.4 243.6 Q199.2 237.2 216.8 243.6 L274.4 261.2 Q289.6 254 281.6 238 L252 187.6 Q286.4 197.2 290.4 182.8 Q294.4 170 279.2 163.6 L224.8 145.2 Q245.6 130 239.2 106.8 Q236 96 224 91 C238 70 246 36 236 20 Q226 8 215 24 C206 42 205 66 207 86 Q200 84 193 86 C195 66 194 42 185 24 Q174 8 164 20 C154 36 162 70 176 91 Q162 98 160.8 106.8 Q152.8 130 174.4 145.2 Z",
    poussiere: [[200, 206, 26, .8],[144, 182, 15, .7]], taches: [[127, 178, 17, .78],[133, 240, 21, .86],[269, 242, 20, .87]]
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
    poussiere: [[250,190,30,.8],[170,90,20,.7]],
    taches: [[160,96,22,.85],[230,205,36,.95],[318,168,22,.86],[120,206,24,.8]]
  },
  theiere: {
    nom: "Théière en cuivre", matiere: "metal", teinte: "#c8743f", valeur: 20, debloque: 6,
    toiles: true,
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
    toiles: true,
    histoire: "Un coffret à bijoux retrouvé au grenier, couvert de poussière.",
    silhouette: "M68 122 Q68 62 200 58 Q332 62 332 122 V240 Q332 256 316 256 H84 Q68 256 68 240 Z",
    poussiere: [[112,96,30,.9],[288,100,28,.86],[200,232,30,.8]],
    taches: [[150,182,32,.9],[268,200,30,.92],[210,96,26,.8]]
  },
  carafe: {
    nom: "Carafe en verre", matiere: "verre", teinte: "#9fd3d6", valeur: 16, debloque: 12,
    histoire: "La carafe des grands repas, voilée de calcaire.",
    silhouette: "M176 34 H224 Q230 34 230 42 V58 Q230 66 222 70 L222 96 Q222 112 244 124 Q300 158 300 206 Q300 262 240 266 H160 Q100 262 100 206 Q100 158 156 124 Q178 112 178 96 L178 70 Q170 66 170 58 V42 Q170 34 176 34 Z",
    poussiere: [[200,170,30,.75],[200,60,10,.7]],
    taches: [[200,206,36,.9],[148,182,24,.86],[200,92,12,.8],[258,226,22,.85]]
  }
};


// ---- Objets 11 à 15 (0.2.0) ----
Object.assign(OBJETS, {
  basket: {
    nom: "Basket en toile", matiere: "tissu", teinte: "#e9e4d8", valeur: 16, debloque: 14,
    etapes: ["aspirer", "produit", "frotter", "rincer", "secher"], salete: "boue",
    histoire: "Une basket blanche revenue d’un festival sous la pluie.",
    silhouette: "M60 214 C57 190 66 170 73 150 C79 133 76 116 80 100 Q85 88 98 94 C108 109 128 117 149 110 L161 80 Q168 68 184 72 L203 81 C214 104 234 127 262 141 C290 151 320 155 338 175 C349 187 354 200 353 213 Q362 217 361 230 Q359 250 338 250 H77 Q54 250 52 232 Q52 218 60 214 Z",
    poussiere: [[200, 232, 26, .85], [300, 228, 22, .8]],
    taches: [[150, 140, 24, .85], [262, 182, 28, .92], [108, 200, 22, .82]]
  },
  valise: {
    nom: "Valise rétro", matiere: "plastique", teinte: "#7fc4b8", valeur: 18, debloque: 16,
    toiles: true,
    histoire: "La valise des vacances de 1985, retrouvée dans une cave humide.",
    silhouette: "M90 86 H310 Q330 86 330 106 V246 Q330 262 314 262 H86 Q70 262 70 246 V106 Q70 86 90 86 Z M170 86 V62 Q170 50 182 50 H218 Q230 50 230 62 V86 H218 V64 H182 V86 Z",
    poussiere: [[200,200,34,.8],[120,120,24,.75]],
    taches: [[140, 150, 30, .9], [252, 212, 30, .92], [290, 122, 22, .85], [118, 228, 20, .8]]
  },
  sac: {
    nom: "Sac à dos", matiere: "tissu", teinte: "#c49643", valeur: 18, debloque: 18,
    frottement: .91, eau: 1.09, etapes: ["aspirer", "produit", "frotter", "rincer", "secher"],
    histoire: "Le sac de randonnée de Yanis, qui a dormi dans la boue du camp.",
    silhouette: "M111 73 Q135 58 165 60 L166 45 Q166 29 184 29 H218 Q235 29 235 59 Q278 62 292 88 Q309 111 311 212 Q314 250 280 257 H118 Q86 257 88 224 L91 120 Q92 85 111 73 Z M180 61 H221 L219 46 H183 Z",
    poussiere: [[119, 203, 26, .88], [269, 188, 28, .76]],
    taches: [[155, 112, 29, .89], [229, 202, 35, .95]]
  },
  arrosoir: {
    nom: "Arrosoir en zinc", matiere: "metal", teinte: "#9fb0b4", valeur: 19, debloque: 20,
    toiles: true,
    histoire: "Un vieil arrosoir de jardin, piqué de rouille après des hivers dehors.",
    silhouette: "M132 260 Q120 260 120 250 L125 205 L70 124 Q58 128 50 120 Q44 110 52 100 L62 92 Q72 86 80 96 Q84 106 76 114 L128 178 L130 130 Q132 118 146 118 H150 Q154 60 205 58 Q258 60 262 118 H254 Q268 118 270 130 L280 250 Q280 260 268 260 Z M172 118 Q176 78 205 76 Q236 78 240 118 Z",
    poussiere: [[200, 142, 24, .8], [160, 230, 20, .75]],
    taches: [[204, 205, 32, .92], [250, 160, 22, .88], [160, 236, 20, .85]]
  },
  vase: {
    nom: "Vase en céramique", matiere: "ceramique", teinte: "#2f6f9a", valeur: 17, debloque: 22,
    histoire: "Un vase émaillé de grand-tante, terni par des années sur la cheminée.",
    silhouette: "M170 40 H230 Q238 40 236 50 L230 70 Q228 84 246 96 Q300 130 296 190 Q292 240 248 262 H152 Q108 240 104 190 Q100 130 154 96 Q172 84 170 70 L164 50 Q162 40 170 40 Z",
    poussiere: [[200,140,30,.78],[200,230,22,.72]],
    taches: [[200, 172, 34, .9], [158, 222, 24, .85], [242, 122, 22, .85]]
  }
});

// ---- Objets 16 à 20 (0.3.0) : gant, bonnet, chausson du prototype de Jack (silhouettes et foyers
// d'origine) + guitare et lampe de bureau ----
Object.assign(OBJETS, {
  gant: {
    nom: "Gant en cuir", matiere: "cuir", teinte: "#6b4a34", valeur: 15, debloque: 24,
    histoire: "Un gant de moto doublé, oublié tout l’hiver sur une selle.",
    silhouette: "M142 259 L137 214 Q108 189 81 153 Q68 130 87 121 Q101 114 130 142 L124 62 Q123 46 138 43 Q154 40 158 61 L168 108 L169 41 Q170 23 186 24 Q202 24 204 45 L209 105 L220 42 Q224 24 241 28 Q256 32 252 54 L244 114 L261 70 Q267 54 281 61 Q294 67 288 84 L268 171 Q259 208 234 224 L231 259 Z",
    poussiere: [[196, 236, 18, .8]],
    taches: [[160, 177, 29, .92], [224, 144, 31, .86]]
  },
  bonnet: {
    nom: "Bonnet en laine", matiere: "laine", teinte: "#a55578", valeur: 14, debloque: 26,
    frottement: .91, eau: 1.15,
    histoire: "Le bonnet tricoté main de Romane, tombé dans une flaque de chocolat.",
    silhouette: "M98 214 Q88 209 94 189 L101 175 Q100 73 174 61 Q165 33 190 27 Q218 21 222 55 Q297 62 301 173 L312 192 Q317 213 300 224 Q195 244 98 214 Z",
    poussiere: [[200,120,30,.8],[150,190,22,.72]],
    taches: [[148, 148, 30, .89], [254, 190, 33, .88]]
  },
  chausson: {
    nom: "Chausson fourré", matiere: "tissu", teinte: "#a781ba", valeur: 15, debloque: 28,
    frottement: .94, eau: 1.13, etapes: ["aspirer", "produit", "frotter", "rincer", "secher"],
    histoire: "Un chausson en feutre qui a fait trop d’allers-retours au jardin.",
    silhouette: "M72 209 Q68 182 96 165 Q130 139 157 100 Q181 65 235 74 Q283 77 310 117 Q328 150 327 187 Q327 218 283 229 Q201 248 105 232 Q76 227 72 209 Z",
    poussiere: [[108, 201, 23, .82], [287, 187, 27, .88]],
    taches: [[161, 185, 31, .93], [261, 143, 32, .89]]
  },
  guitare: {
    nom: "Guitare en bois", matiere: "bois", teinte: "#c98a45", valeur: 22, debloque: 30,
    toiles: true,
    histoire: "La guitare folk du grenier, couverte de poussière et de traces de doigts.",
    silhouette: "M110 90 Q160 88 178 112 Q196 104 212 108 Q246 116 252 149 H348 L352 140 H384 Q392 140 392 150 V170 Q392 180 384 180 H352 L348 171 H252 Q246 204 212 212 Q196 216 178 208 Q160 232 110 230 Q42 228 40 160 Q42 92 110 90 Z",
    poussiere: [[90, 186, 26, .8], [204, 140, 20, .75]],
    taches: [[100, 128, 28, .9], [142, 202, 26, .88], [212, 174, 22, .85], [300, 160, 8, .8]]
  },
  lampe: {
    nom: "Lampe en laiton", matiere: "metal", teinte: "#c9a043", valeur: 20, debloque: 32,
    toiles: true,
    histoire: "Une lampe de bureau des années 30, ternie et piquée de vert-de-gris.",
    silhouette: "M130 262 Q120 262 122 252 Q126 238 160 234 H188 V128 H150 Q140 128 142 118 Q152 76 200 72 Q248 76 258 118 Q260 128 250 128 H212 V234 H240 Q274 238 278 252 Q280 262 270 262 Z",
    poussiere: [[200, 92, 22, .8], [168, 248, 14, .75]],
    taches: [[200, 104, 24, .9], [168, 250, 16, .85], [238, 250, 14, .8], [200, 182, 10, .85]]
  }
});

// ---- Objets 21 à 25 (0.6.0) : trousse du prototype de Jack + jante, casque, tableau, fauteuil en rotin ----
Object.assign(OBJETS, {
  trousse: {
    nom: "Trousse d’écolier", matiere: "tissu", teinte: "#60917a", valeur: 14, debloque: 34,
    frottement: 1, eau: .95,
    histoire: "La trousse de Maël, qui a vu passer feutres, colle et goûters écrasés.",
    silhouette: "M65 124 Q76 104 108 99 L277 94 Q300 95 315 112 L336 132 Q346 149 333 176 L309 207 Q296 222 269 223 L109 222 Q83 222 70 202 L56 163 Q50 143 65 124 Z",
    poussiere: [[95, 170, 22, .80], [220, 120, 20, .75]],
    taches: [[165, 148, 31, .89], [283, 182, 30, .93]]
  },
  jante: {
    nom: "Jante chromée", matiere: "metal", teinte: "#c9d1d6", valeur: 23, debloque: 36,
    histoire: "Une jante de voiture ancienne, noire de poussière de frein et de boue.",
    silhouette: "M318 150 C318 215.2 265.2 268 200 268 C134.8 268 82 215.2 82 150 C82 84.8 134.8 32 200 32 C265.2 32 318 84.8 318 150 Z M219.1 60.0 L237.4 66.0 L254.1 75.6 L268.4 88.4 L279.7 104.0 L234.7 122.9 L225.9 114.4 L215.0 108.7 Z M291.5 140.4 L291.5 159.6 L287.5 178.4 L279.7 196.0 L268.4 211.6 L236.5 174.6 L241.8 163.6 L244.0 151.5 Z M237.4 234.0 L219.1 240.0 L200.0 242.0 L180.9 240.0 L162.6 234.0 L187.9 192.3 L200.0 194.0 L212.1 192.3 Z M131.6 211.6 L120.3 196.0 L112.5 178.4 L108.5 159.6 L108.5 140.4 L156.0 151.5 L158.2 163.6 L163.5 174.6 Z M120.3 104.0 L131.6 88.4 L145.9 75.6 L162.6 66.0 L180.9 60.0 L185.0 108.7 L174.1 114.4 L165.3 122.9 Z",
    poussiere: [[150, 60, 24, .9], [290, 110, 22, .85], [96, 150, 18, .8]],
    taches: [[200, 150, 30, .95], [200, 42, 22, .9], [306, 180, 20, .88], [130, 232, 22, .9], [200, 82, 12, .85]]
  },
  casque: {
    nom: "Casque de moto", matiere: "plastique", teinte: "#c0392b", valeur: 21, debloque: 38,
    histoire: "Le casque d’un road-trip, constellé d’insectes et de boue.",
    silhouette: "M96 210 Q84 150 112 104 Q150 46 222 44 Q296 46 326 104 Q348 150 338 196 Q332 230 300 240 L236 248 Q218 250 210 236 L196 214 Q186 204 170 206 L120 214 Q100 218 96 210 Z",
    poussiere: [[260, 100, 28, .85], [300, 200, 22, .8]],
    taches: [[150, 120, 26, .92], [240, 80, 24, .88], [300, 160, 26, .9], [250, 220, 20, .85]]
  },
  tableau: {
    nom: "Tableau ancien", matiere: "bois", teinte: "#c9a043", valeur: 24, debloque: 40, toiles: true,
    histoire: "Un paysage oublié au grenier : sous la crasse, des couleurs éclatantes.",
    silhouette: "M54 40 H346 Q350 40 350 44 V256 Q350 260 346 260 H54 Q50 260 50 256 V44 Q50 40 54 40 Z",
    poussiere: [[100, 70, 30, .9], [300, 80, 28, .88], [200, 230, 30, .85]],
    taches: [[150, 140, 36, .92], [260, 170, 34, .9], [200, 100, 26, .85]]
  },
  fauteuil: {
    nom: "Fauteuil en rotin", matiere: "fibre", teinte: "#c9a06a", valeur: 22, debloque: 42,
    histoire: "Le fauteuil de la véranda, abandonné deux hivers au fond du jardin.",
    silhouette: "M120 250 L124 186 Q100 180 96 150 Q92 80 140 52 Q200 22 260 52 Q308 80 304 150 Q300 180 276 186 L280 250 H262 L258 196 H142 L138 250 Z",
    poussiere: [[200, 90, 30, .85], [130, 130, 24, .8], [270, 140, 22, .8]],
    taches: [[200, 112, 34, .9], [150, 168, 24, .86], [250, 168, 24, .86], [200, 188, 18, .8]]
  }
});

// ---- Objets 26 à 40 (lot 2, 0.8.0) : fiches dans objets-lot2.js ----
Object.assign(OBJETS, OBJETS_LOT2);

// ---- Objets 41 à 50 (lot 3, 0.22.0) : fiches dans objets-lot3.js ----
Object.assign(OBJETS, OBJETS_LOT3);

// ---- Objets 51 à 60 (lot 4, 0.25.0) : fiches dans objets-lot4.js ----
Object.assign(OBJETS, OBJETS_LOT4);

// ---- Objets 61 à 70 (lot 5, 0.28.0) : fiches dans objets-lot5.js ----
Object.assign(OBJETS, OBJETS_LOT5);

// ---- Objets 71 à 80 (lot 6, 0.30.0) : fiches dans objets-lot6.js ----
Object.assign(OBJETS, OBJETS_LOT6);

// ---- Objets 81 à 90 (lot 7, 0.31.0) : fiches dans objets-lot7.js ----
Object.assign(OBJETS, OBJETS_LOT7);
// ---- Objets 91 à 100 (lot 8, 0.31.0) : fiches dans objets-lot8.js ----
Object.assign(OBJETS, OBJETS_LOT8);

// ---- Objets du Pack Prestige (0.29.0) : fiches dans objets-prestige.js, hors du tirage normal (champ `prestige`) ----
Object.assign(OBJETS, OBJETS_PRESTIGE);

// ---- Objets d'événement (0.13.0) : fiches dans objets-valentin.js, hors du tirage normal (champ `evenement`) ----
Object.assign(OBJETS, OBJETS_VALENTIN);

export const IDS_OBJETS = Object.keys(OBJETS);
// Objets du tirage normal des commandes (ni objets d'événement, ni objets Prestige).
export const IDS_PERMANENTS = IDS_OBJETS.filter(id => !OBJETS[id].evenement && !OBJETS[id].prestige);
export const IDS_PRESTIGE = Object.keys(OBJETS_PRESTIGE);

export function fiche(id) {
  const f = OBJETS[id];
  if (!f) throw new Error(`Objet inconnu : ${id}`);
  return f;
}
