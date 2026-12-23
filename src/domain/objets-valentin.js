// Objets de l'événement Saint-Valentin (0.13.0, demande de Jack du 23/12/2026).
// MÊMES CHAMPS que objets.js, plus `evenement` : l'objet n'entre JAMAIS dans le tirage normal des commandes
// (commandes.js le filtre) ; il n'arrive que pendant l'événement, à raison d'environ 1 objet sur 3 (evenements.js).
// Une fois restauré, il reste dans la collection (catégorie « Saint-Valentin ») et revient l'année suivante.
// atelierMin 1 pour tous : tous les niveaux d'atelier en profitent (la valeur suit le niveau via boutique.js).
// Les identifiants sont dans les sauvegardes : ne jamais les renommer.
// Le dessin dédié de chaque objet vit dans src/presentation/rendu/objets-valentin.js.
// Ce fichier n'importe rien : salissures-niveaux.js et objets.js l'importent sans dépendance circulaire.

// Cœur paramétrique (x = 16 sin³t ; y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t) à volants : chaque segment est une
// courbe dont le point de contrôle est poussé vers l'extérieur (bord festonné du coussin en satin).
function coeurFestonne(cx, cy, ex, ey, n = 40, volant = 9) {
  const pt = t => [cx + ex * 16 * Math.sin(t) ** 3,
    cy - ey * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  const r = v => Math.round(v * 10) / 10;
  const points = Array.from({ length: n }, (_, k) => pt((k / n) * Math.PI * 2));
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let k = 0; k < n; k++) {
    const a = points[k], b = points[(k + 1) % n];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = mx - cx, dy = my - (cy + 10), l = Math.hypot(dx, dy) || 1;
    d += ` Q${r(mx + dx / l * volant)} ${r(my + dy / l * volant)} ${r(b[0])} ${r(b[1])}`;
  }
  return `${d} Z`;
}

export const EVENEMENT_VALENTIN = "saint-valentin";

const commun = { evenement: EVENEMENT_VALENTIN, debloque: 0, atelierMin: 1 };

export const OBJETS_VALENTIN = {
  bouquet: {
    ...commun, nom: "Bouquet de roses en plastique", matiere: "plastique", teinte: "#c8283f", valeur: 15,
    histoire: "Le bouquet « éternel » que Paul offre à Jeanne chaque 14 février depuis 1987. Éternel, mais gras de cuisine.",
    silhouette: "M190 276 L132 156 Q104 146 106 116 Q96 88 120 72 Q122 44 152 40 Q172 22 200 32 Q228 22 248 40 Q278 44 280 72 Q304 88 294 116 Q296 146 268 156 L210 276 Q200 282 190 276 Z",
    poussiere: [[200, 200, 22, .85], [150, 80, 18, .8]],
    taches: [[200, 110, 30, .92], [250, 130, 22, .88], [200, 240, 14, .85]]
  },
  ecrin: {
    ...commun, nom: "Écrin à bijoux en velours", matiere: "tissu", teinte: "#7a1f3d", valeur: 18,
    frottement: .9, eau: 1.1,
    histoire: "L’écrin de la bague de fiançailles de Mamie Lou, retrouvé au fond d’un tiroir, le velours tout terne.",
    silhouette: "M104 150 L96 62 Q95 46 112 46 H288 Q305 46 304 62 L296 150 H314 Q326 150 326 162 V250 Q326 266 310 266 H90 Q74 266 74 250 V162 Q74 150 86 150 Z",
    poussiere: [[120, 240, 22, .85], [280, 80, 20, .8]],
    taches: [[200, 100, 30, .92], [250, 210, 28, .9], [140, 190, 22, .86]]
  },
  coeur: {
    ...commun, nom: "Peluche cœur", matiere: "peluche", teinte: "#e0566e", valeur: 16,
    histoire: "Gagnée à la fête foraine pour un premier rendez-vous, elle a passé trente étés sur une plage arrière.",
    silhouette: "M200 84 C190 58 166 44 140 46 C104 48 80 76 82 112 C83 128 88 142 96 154 L74 168 Q60 178 70 190 Q80 198 94 188 L112 176 C134 202 162 224 184 240 L170 258 Q166 274 182 274 Q194 274 196 262 L200 252 L204 262 Q206 274 218 274 Q234 274 230 258 L216 240 C238 224 266 202 288 176 L306 188 Q320 198 330 190 Q340 178 326 168 L304 154 C312 142 317 128 318 112 C320 76 296 48 260 46 C234 44 210 58 200 84 Z",
    poussiere: [[150, 100, 24, .82], [250, 170, 20, .8]],
    taches: [[200, 150, 32, .94], [130, 130, 20, .88], [262, 100, 22, .86]]
  },
  cadre: {
    ...commun, nom: "Cadre photo doré", matiere: "bois", teinte: "#c9a043", valeur: 19,
    histoire: "Le portrait de mariage des grands-parents d’Amir, sous des années de suie de cheminée.",
    silhouette: "M172 54 Q148 34 156 22 Q168 10 194 32 Q200 24 206 32 Q232 10 244 22 Q252 34 228 54 C262 60 300 108 300 160 C300 220.8 255.2 270 200 270 C144.8 270 100 220.8 100 160 C100 108 138 60 172 54 Z",
    poussiere: [[200, 92, 20, .8], [140, 230, 20, .78]],
    taches: [[200, 170, 34, .92], [262, 210, 22, .88], [130, 130, 20, .86]]
  },
  bougeoir: {
    ...commun, nom: "Bougeoir en cristal", matiere: "verre", teinte: "#d6e8f0", valeur: 20,
    // gabarit d'origine élargi ×1,5 et allongé ×1,17 (assez de surface pour nettoyer au doigt)
    histoire: "Le bougeoir des dîners aux chandelles d’un petit bistrot, noyé sous la cire fondue et le calcaire.",
    silhouette: "M182 106.8 V29.4 Q182 20 200 20 Q218 20 218 29.4 V106.8 H269 Q284 106.8 278 118.5 Q269 127.9 236 130.2 L227 146.7 Q260 151.3 257 167.8 Q254 184.2 224 188.9 L221 219.4 Q293 231.1 320 259.2 Q329 275.7 305 278 H95 Q71 275.7 80 259.2 Q107 231.1 179 219.4 L176 188.9 Q146 184.2 143 167.8 Q140 151.3 173 146.7 L164 130.2 Q131 127.9 122 118.5 Q116 106.8 131 106.8 Z",
    poussiere: [[200, 252.2, 22, 0.82], [200, 52.8, 12, 0.78]],
    taches: [[200, 165.4, 22, 0.92], [140, 263.9, 12, 0.86], [260, 263.9, 12, 0.86], [200, 118.5, 10, 0.84]]
  },
  chocolats: {
    ...commun, nom: "Boîte de chocolats en métal", matiere: "metal", teinte: "#b3243a", valeur: 17,
    histoire: "La boîte en fer où Nina range toutes ses lettres d’amour depuis le lycée. Plus un seul chocolat dedans.",
    silhouette: "M80 96 H158 Q140 70 150 56 Q164 44 196 80 Q200 74 204 80 Q236 44 250 56 Q260 70 242 96 H320 Q334 96 334 110 V128 Q334 134 328 136 V250 Q328 264 314 264 H86 Q72 264 72 250 V136 Q66 134 66 128 V110 Q66 96 80 96 Z",
    poussiere: [[110, 200, 24, .85], [290, 116, 16, .8]],
    taches: [[200, 190, 34, .93], [280, 226, 24, .88], [130, 116, 16, .86]]
  },
  carte: {
    ...commun, nom: "Carte musicale vintage", matiere: "fibre", teinte: "#f1dcc8", valeur: 16,
    frottement: 1.05, eau: .8,
    histoire: "Une carte qui joue « La vie en rose » quand on l’ouvre… à condition de la débarrasser de sa poussière.",
    silhouette: "M64 66 L200 92 L336 66 Q344 65 344 73 V240 Q344 247 337 248 L200 270 L63 248 Q56 247 56 240 V73 Q56 65 64 66 Z",
    poussiere: [[110, 200, 24, .85], [290, 110, 20, .8]],
    taches: [[200, 170, 30, .92], [270, 200, 26, .88], [120, 120, 22, .86]]
  },
  satin: {
    ...commun, nom: "Coussin cœur en satin", matiere: "tissu", teinte: "#d8344c", valeur: 16,
    frottement: .95, eau: 1.05,
    histoire: "Le coussin de la chambre des jeunes mariés, constellé de rouge à lèvres et de champagne.",
    silhouette: coeurFestonne(200, 140, 10, 8),
    poussiere: [[140, 110, 24, .82], [250, 200, 22, .8]],
    taches: [[200, 160, 34, .94], [270, 110, 24, .88], [150, 190, 22, .86]]
  },
  vinyle: {
    ...commun, nom: "Tourne-disque et son slow", matiere: "bois", teinte: "#8a4a2a", valeur: 24,
    histoire: "La valise tourne-disque des boums de 1972, avec sur le plateau le slow où tout a commencé.",
    silhouette: "M98 28 H302 Q314 28 314 40 V112 H330 Q344 112 344 126 V248 Q344 262 330 262 H70 Q56 262 56 248 V126 Q56 112 70 112 H86 V40 Q86 28 98 28 Z",
    poussiere: [[120, 70, 24, .85], [300, 240, 20, .8]],
    taches: [[180, 180, 34, .93], [290, 160, 22, .88], [240, 70, 22, .86]]
  },
  cadenas: {
    ...commun, nom: "Cadenas d’amour rouillé", matiere: "metal", teinte: "#b5452f", valeur: 18,
    histoire: "Un cadenas d’amoureux décroché d’un pont après vingt hivers. Les initiales sont encore là, sous la rouille.",
    silhouette: "M132 124 V96 Q132 24 200 24 Q268 24 268 96 V114 C300 116 314 140 312 168 C308 212 250 240 200 272 C150 240 92 212 88 168 C86 140 100 116 132 114 Z M156 110 V96 Q156 48 200 48 Q244 48 244 96 V110 Q222 112 200 132 Q178 112 156 110 Z",
    poussiere: [[200, 38, 10, .8], [160, 232, 16, .78]],
    taches: [[200, 190, 32, .94], [130, 160, 22, .88], [268, 170, 20, .86]]
  }
};

export const IDS_VALENTIN = Object.keys(OBJETS_VALENTIN);

// Foyers supplémentaires des niveaux 2 à 5 (même format que FOYERS_SUP de salissures-niveaux.js).
export const FOYERS_SUP_VALENTIN = {
  bouquet: [[130, 110, 20, .9], [270, 100, 20, .86], [200, 60, 20, .92], [200, 170, 20, .88]],
  ecrin: [[300, 240, 22, .9], [130, 80, 22, .86], [200, 236, 22, .92], [260, 130, 20, .88]],
  coeur: [[160, 190, 18, .9], [280, 130, 18, .86], [200, 110, 20, .92], [232, 206, 16, .88]],
  cadre: [[270, 120, 20, .9], [200, 248, 20, .86], [118, 190, 20, .92], [200, 40, 10, .88]],
  bougeoir: [[200, 88, 10, 0.9], [239, 116.2, 10, 0.86], [200, 238.1, 14, 0.92], [164, 167.8, 12, 0.88]],
  chocolats: [[300, 170, 22, .9], [110, 244, 18, .86], [200, 112, 14, .92], [160, 66, 10, .88]],
  carte: [[320, 230, 18, .9], [80, 90, 16, .86], [200, 250, 14, .92], [150, 240, 18, .88]],
  satin: [[110, 90, 20, .9], [290, 80, 20, .86], [200, 240, 18, .92], [200, 124, 20, .88]],
  vinyle: [[90, 230, 20, .9], [200, 50, 18, .86], [320, 130, 14, .92], [140, 140, 18, .88]],
  cadenas: [[144, 96, 10, .9], [256, 96, 10, .86], [200, 240, 16, .92], [290, 160, 14, .88]]
};

// Type de crasse aux niveaux 2 à 5 (niveau 1 : celui de la matière). Chaque niveau diffère du précédent.
export const CRASSE_VALENTIN = {
  bouquet:   ["boue-sechee", "suie", "moisi", "goudron"],       // poussière grasse de cuisine, puis cave
  bougeoir:  ["graisse", "suie", "moisi", "goudron"],           // cire, fumée de bougie
  cadre:     ["suie", "graisse", "vert-de-gris", "goudron"],    // dorure qui verdit
  chocolats: ["graisse", "boue-sechee", "suie", "goudron"],
  cadenas:   ["boue-sechee", "graisse", "vert-de-gris", "goudron"], // pont : vase, puis vert-de-gris
  vinyle:    ["graisse", "boue-sechee", "suie", "goudron"]
};

// Textes anglais (rangés par identifiant, comme DONNEES_EN.objets de textes-en.js).
export const OBJETS_VALENTIN_EN = {
  bouquet: ["Plastic rose bouquet", "The “everlasting” bouquet Paul has given Jeanne every 14 February since 1987. Everlasting, but greasy from the kitchen."],
  ecrin: ["Velvet jewellery box", "Grandma Lou’s engagement ring box, found at the back of a drawer, its velvet gone dull."],
  coeur: ["Plush heart", "Won at the funfair on a first date, it spent thirty summers on a car’s back shelf."],
  cadre: ["Gilded photo frame", "Amir’s grandparents’ wedding portrait, under years of chimney soot."],
  bougeoir: ["Crystal candlestick", "The candlelit-dinner candlestick of a little bistro, drowned in melted wax and limescale."],
  chocolats: ["Chocolate tin", "The tin where Nina has kept every love letter since high school. Not a single chocolate left."],
  carte: ["Vintage musical card", "A card that plays “La Vie en rose” when opened… once you get the dust off it."],
  satin: ["Satin heart cushion", "The newlyweds’ bedroom cushion, dotted with lipstick and champagne."],
  vinyle: ["Record player and slow song", "The suitcase record player from the 1972 parties, with the slow dance where it all began."],
  cadenas: ["Rusty love lock", "A love lock taken down from a bridge after twenty winters. The initials are still there, under the rust."]
};
