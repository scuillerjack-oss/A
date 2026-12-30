// Objets 26 à 40 (lot 2, 0.8.0) : de quoi remplir un atelier qui grandit.
// UNE FICHE = DES DONNÉES (mêmes champs que objets.js) + `atelierMin` (0.7.0) : niveau de boutique minimal (1 cabane →
// 5 grande enseigne) pour recevoir l'objet ; `debloque` (numéro de commande) s'applique en plus. Un objet dont le
// niveau est atteint après son numéro de déblocage arrive par la règle de découverte (commandes.js).
// Objets simples pour la cabane, plus précieux et plus complexes ensuite (valeur croissante).
// Les identifiants sont dans les sauvegardes : ne jamais les renommer.
// Le dessin dédié de chaque objet vit dans src/presentation/rendu/objets-lot2.js.

export const OBJETS_LOT2 = {
  // ---------------- Niveau 1 : la cabane
  poele: {
    nom: "Poêle en fonte", matiere: "metal", teinte: "#3b3a3c", valeur: 17, debloque: 44, atelierMin: 1,
    histoire: "La poêle à crêpes de la grand-mère de Malo, oubliée au fond d’un cabanon.",
    silhouette: "M263 138 L352 134 Q376 134 376 152 Q376 170 352 170 L263 166 C255.7 220.2 207.6 259.5 153 255.8 C98.4 252.1 56 206.7 56 152 C56 97.3 98.4 51.9 153 48.2 C207.6 44.5 255.7 83.8 263.1 138 Z",
    poussiere: [[120, 100, 30, .85], [330, 152, 16, .8]],
    taches: [[150, 160, 40, .95], [208, 206, 28, .9], [104, 196, 24, .85]]
  },
  ballon: {
    nom: "Ballon en cuir", matiere: "cuir", teinte: "#8a5530", valeur: 16, debloque: 46, atelierMin: 1,
    histoire: "Le ballon lacé du club de 1954, retrouvé dans la boue derrière les vestiaires.",
    silhouette: "M200 38 C261.9 38 312 88.1 312 150 C312 211.9 261.9 262 200 262 C138.1 262 88 211.9 88 150 C88 88.1 138.1 38 200 38 Z",
    poussiere: [[160, 92, 28, .85], [250, 220, 26, .8]],
    taches: [[230, 130, 32, .92], [150, 196, 30, .9], [262, 182, 20, .85]]
  },
  tirelire: {
    nom: "Tirelire cochon", matiere: "ceramique", teinte: "#f0a7b4", valeur: 17, debloque: 48, atelierMin: 1,
    histoire: "La tirelire de Zoé, couverte de feutre et de confiture. Elle tinte encore !",
    silhouette: "M92 128 Q70 118 58 126 Q46 134 50 156 Q54 178 76 180 Q84 214 112 230 L116 258 Q118 266 128 266 H146 Q154 266 154 258 L156 244 Q196 254 236 244 L238 258 Q240 266 248 266 H266 Q276 266 276 258 L280 226 Q318 200 324 164 Q340 160 346 148 Q350 136 340 134 Q334 146 324 146 Q316 98 262 84 L268 56 Q270 48 262 50 L236 76 Q200 70 168 76 L146 52 Q138 46 136 56 L138 86 Q108 100 92 128 Z",
    poussiere: [[200, 110, 26, .8], [130, 236, 14, .75]],
    taches: [[170, 160, 34, .92], [256, 186, 30, .9], [74, 150, 16, .85]]
  },
  // ---------------- Niveau 2 : la maisonnette
  panier: {
    nom: "Panier en osier", matiere: "fibre", teinte: "#c69a5b", valeur: 21, debloque: 25, atelierMin: 2,
    frottement: .95, eau: .95,
    histoire: "Le panier du marché de Nora, qui a passé l’été dans le potager.",
    silhouette: "M70 128 H100 Q104 36 200 32 Q296 36 300 128 H330 Q338 128 336 138 L312 252 Q308 266 292 266 H108 Q92 266 88 252 L64 138 Q62 128 70 128 Z M118 128 Q122 52 200 50 Q278 52 282 128 Z",
    poussiere: [[150, 200, 30, .88], [270, 230, 24, .8], [112, 80, 10, .75]],
    taches: [[230, 180, 34, .92], [120, 236, 22, .86], [290, 92, 10, .85]]
  },
  lanterne: {
    nom: "Lanterne tempête", matiere: "metal", teinte: "#b3402e", valeur: 22, debloque: 27, atelierMin: 2,
    histoire: "La lanterne du bateau de pêche de Sacha, rouge de rouille et noire de suie.",
    silhouette: "M200 26 Q228 26 232 52 L236 74 H256 Q266 74 262 86 L250 100 Q276 140 274 178 Q272 206 256 214 H268 Q280 214 280 226 V256 Q280 268 266 268 H134 Q120 268 120 256 V226 Q120 214 132 214 H144 Q128 206 126 178 Q124 140 150 100 L138 86 Q134 74 144 74 H164 L168 52 Q172 26 200 26 Z M200 38 Q182 38 180 56 L178 70 H222 L220 56 Q218 38 200 38 Z",
    poussiere: [[200, 86, 14, .8], [200, 244, 20, .8]],
    taches: [[200, 150, 30, .92], [160, 236, 18, .88], [244, 176, 16, .86]]
  },
  telephone: {
    nom: "Téléphone à cadran", matiere: "plastique", teinte: "#a32020", valeur: 23, debloque: 29, atelierMin: 2,
    histoire: "Le téléphone en bakélite de la mercerie, couvert de traces de doigts et jauni par le tabac.",
    silhouette: "M84 258 Q70 258 74 244 L100 160 Q80 150 66 120 Q56 96 72 82 Q90 70 112 80 Q130 90 140 98 H260 Q270 90 288 80 Q310 70 328 82 Q344 96 334 120 Q320 150 300 160 L326 244 Q330 258 316 258 Z",
    poussiere: [[200, 120, 22, .8], [110, 236, 20, .78]],
    taches: [[200, 196, 34, .94], [86, 110, 18, .88], [292, 226, 22, .86]]
  },
  // ---------------- Niveau 3 : la boutique
  selle: {
    nom: "Selle de cheval", matiere: "cuir", teinte: "#8b4f26", valeur: 28, debloque: 31, atelierMin: 3,
    histoire: "La selle de concours d’Iris, rangée dix ans dans une écurie humide.",
    silhouette: "M60 96 Q58 70 80 72 Q96 76 104 100 Q150 132 220 128 Q268 122 300 86 Q314 66 334 76 Q350 88 340 116 Q330 150 300 166 L306 236 Q306 252 290 252 H178 Q160 252 158 236 L150 170 Q100 160 76 136 Q62 120 60 96 Z",
    poussiere: [[200, 146, 24, .82], [232, 230, 20, .78]],
    taches: [[110, 128, 24, .9], [300, 120, 22, .9], [230, 196, 30, .93]]
  },
  poupee: {
    nom: "Poupée ancienne", matiere: "tissu", teinte: "#5b7fb0", valeur: 27, debloque: 33, atelierMin: 3,
    fragile: true,
    histoire: "Une poupée de 1900 à tête de porcelaine, sortie d’une malle au grenier.",
    silhouette: "M200 26 Q236 26 238 62 Q238 84 222 94 L250 104 Q262 110 272 134 L284 160 Q290 172 280 176 Q270 178 264 166 L254 146 L258 160 Q300 200 318 252 Q322 268 304 270 H96 Q78 268 82 252 Q100 200 142 160 L146 146 L136 166 Q130 178 120 176 Q110 172 116 160 L128 134 Q138 110 150 104 L178 94 Q162 84 162 62 Q164 26 200 26 Z",
    poussiere: [[200, 130, 22, .8], [140, 240, 22, .8]],
    taches: [[230, 220, 30, .92], [170, 196, 24, .88], [200, 62, 14, .8]]
  },
  gramophone: {
    nom: "Gramophone", matiere: "metal", teinte: "#c9973f", valeur: 30, debloque: 35, atelierMin: 3,
    histoire: "Le gramophone du café de la gare, pavillon en laiton terni et caisse poussiéreuse.",
    silhouette: "M76 196 H150 L156 182 Q200 150 266 68 C284 44 340 36 362 66 C380 92 372 134 342 150 C326 158 310 158 300 152 Q250 186 214 196 H226 Q238 196 238 208 V252 Q238 264 226 264 H76 Q64 264 64 252 V208 Q64 196 76 196 Z",
    poussiere: [[150, 232, 26, .86], [320, 70, 16, .78]],
    taches: [[318, 104, 28, .94], [110, 226, 20, .88], [230, 156, 14, .86]]
  },
  // ---------------- Niveau 4 : le magasin
  malle: {
    nom: "Malle de voyage", matiere: "bois", teinte: "#6d3f22", valeur: 34, debloque: 37, atelierMin: 4,
    histoire: "La malle-cabine d’un paquebot des années 20, couverte d’étiquettes et de moisissure.",
    silhouette: "M56 92 Q56 80 68 80 H170 V66 Q170 58 178 58 H222 Q230 58 230 66 V80 H332 Q344 80 344 92 V254 Q344 266 332 266 H68 Q56 266 56 254 Z",
    poussiere: [[110, 120, 30, .88], [290, 230, 28, .84], [200, 70, 8, .7]],
    taches: [[160, 200, 34, .92], [272, 140, 32, .92], [96, 236, 20, .86]]
  },
  vitrail: {
    nom: "Vitrail", matiere: "verre", teinte: "#3c6fb0", valeur: 36, debloque: 39, atelierMin: 4,
    histoire: "Un vitrail de chapelle déposé pour restauration, voilé de suie et de calcaire.",
    silhouette: "M90 272 V140 Q96 70 200 24 Q304 70 310 140 V272 Z",
    poussiere: [[200, 80, 22, .8], [140, 240, 24, .8]],
    taches: [[200, 170, 36, .92], [262, 230, 26, .88], [130, 150, 24, .86]]
  },
  trophee: {
    nom: "Trophée en argent", matiere: "metal", teinte: "#c8ccd0", valeur: 38, debloque: 41, atelierMin: 4,
    histoire: "La coupe du championnat régional de 1972, noircie au fond d’une vitrine.",
    silhouette: "M130 40 H270 Q276 40 274 48 Q272 60 270 66 Q300 62 318 74 Q340 92 330 122 Q318 150 282 158 Q268 176 232 186 V206 Q232 214 248 220 L262 226 H278 Q288 226 288 236 V258 Q288 268 278 268 H122 Q112 268 112 258 V236 Q112 226 122 226 H138 L152 220 Q168 214 168 206 V186 Q132 176 118 158 Q82 150 70 122 Q60 92 82 74 Q100 62 130 66 Q128 60 126 48 Q124 40 130 40 Z M128 82 Q104 80 96 96 Q90 114 104 128 Q114 138 126 140 Q120 112 128 82 Z M272 82 Q296 80 304 96 Q310 114 296 128 Q286 138 274 140 Q280 112 272 82 Z",
    poussiere: [[200, 60, 16, .8], [200, 248, 22, .8]],
    taches: [[200, 112, 34, .94], [170, 160, 22, .88], [312, 100, 12, .85], [88, 100, 12, .85]]
  },
  // ---------------- Niveau 5 : la grande enseigne
  persan: {
    nom: "Tapis persan", matiere: "laine", teinte: "#8e2a2a", valeur: 46, debloque: 50, atelierMin: 5,
    frottement: .76, eau: 1.2,
    histoire: "Un tapis d’Ispahan noué main, sorti d’un château après une inondation.",
    silhouette: "M42 44 H358 Q368 44 368 54 V246 Q368 256 358 256 H42 Q32 256 32 246 V54 Q32 44 42 44 Z",
    poussiere: [[90, 96, 36, .9], [300, 210, 40, .9], [200, 150, 30, .8]],
    taches: [[150, 190, 40, .94], [270, 100, 38, .92], [70, 220, 26, .88], [330, 70, 20, .85]]
  },
  jukebox: {
    nom: "Jukebox", matiere: "plastique", teinte: "#d9562e", valeur: 48, debloque: 52, atelierMin: 5,
    histoire: "Le jukebox d’un diner de 1956, sorti d’un hangar couvert de graisse et de poussière.",
    silhouette: "M80 268 V130 Q80 36 200 30 Q320 36 320 130 V268 Q320 276 310 276 H90 Q80 276 80 268 Z",
    poussiere: [[200, 70, 26, .84], [120, 250, 22, .8]],
    taches: [[200, 150, 36, .94], [270, 230, 28, .9], [110, 170, 22, .86]]
  },
  horloge: {
    nom: "Pendule Napoléon III", matiere: "bois", teinte: "#4a2414", valeur: 50, debloque: 54, atelierMin: 5,
    histoire: "La pendule de cheminée d’un notaire, marqueterie et laiton sous des années de suie.",
    silhouette: "M50 262 Q50 250 62 250 H84 L96 170 Q100 150 130 140 Q150 72 200 64 Q250 72 270 140 Q300 150 304 170 L316 250 H338 Q350 250 350 262 V268 Q350 274 342 274 H58 Q50 274 50 268 Z",
    poussiere: [[200, 96, 22, .82], [100, 230, 20, .8], [300, 230, 20, .8]],
    taches: [[200, 196, 34, .94], [140, 168, 22, .88], [262, 168, 22, .88]]
  }
};
