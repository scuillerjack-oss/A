// Fiches des objets 41 à 50 (lot 3, 0.22.0 ; Jack, 29/12/2026 : « une dizaine d'autres objets, envoyés selon le niveau de
// l'atelier »). Mêmes champs que objets-lot2.js. Aucun pour la cabane (elle en a déjà 28) : 3 pour la maisonnette, 3 pour
// la boutique, 2 pour l'atelier de quartier, 2 pour la grande enseigne. `debloque` volontairement bas : dès que le joueur
// améliore son atelier, un objet qu'il n'a jamais vu devient la vedette de ses commandes suivantes.
// Dessins : src/presentation/rendu/objets-lot3.js.

export const OBJETS_LOT3 = {
  skate: {nom: "Skateboard", matiere: "bois", teinte: "#c9824a", valeur: 21, debloque: 9, atelierMin: 2, histoire: "Le premier skate de Yanis, qui a passé l’hiver dans une flaque.", silhouette: "M70 104 H92 V88 Q92 84 96 84 H122 Q126 84 126 88 V104 H274 V88 Q274 84 278 84 H304 Q308 84 308 88 V104 H330 Q378 104 378 150 Q378 196 330 196 H308 V212 Q308 216 304 216 H278 Q274 216 274 212 V196 H126 V212 Q126 216 122 216 H96 Q92 216 92 212 V196 H70 Q22 196 22 150 Q22 104 70 104 Z", poussiere: [[364,164,27,0.84],[280,172,23,0.8]], taches: [[48,140,30,0.94],[208,128,27,0.9],[132,168,24,0.88]]},
  cafetiere: {nom: "Cafetière italienne", matiere: "metal", teinte: "#b9c0c4", valeur: 22, debloque: 11, atelierMin: 2, histoire: "La cafetière du camping de Romane, noircie par vingt étés de réchaud.", silhouette: "M128 272 L146 186 L138 172 L124 98 L100 84 L110 72 H138 L186 52 Q182 32 200 30 Q218 32 214 52 L262 72 H314 Q332 74 330 92 L308 180 H288 L302 98 H276 L262 172 L254 186 L272 272 Z", poussiere: [[256,256,30,0.84],[236,136,26,0.8]], taches: [[148,96,32,0.94],[316,88,30,0.9],[168,200,27,0.88]]},
  casquette: {nom: "Casquette", matiere: "tissu", teinte: "#2f6f8f", valeur: 23, debloque: 13, atelierMin: 2, histoire: "La casquette porte-bonheur de Tom : il refuse de jouer sans elle.", silhouette: "M92 198 C84 112 136 62 204 60 C268 62 302 112 308 176 C344 180 378 198 382 216 Q382 228 366 226 C330 216 290 212 250 214 H110 Q94 214 92 198 Z", poussiere: [[364,212,27,0.84],[168,92,23,0.8]], taches: [[116,168,30,0.94],[256,96,27,0.9],[216,188,24,0.88]]},
  radio: {nom: "Radio rétro", matiere: "plastique", teinte: "#e0a83a", valeur: 27, debloque: 15, atelierMin: 3, histoire: "La radio du bal du village. Elle capte encore, paraît-il.", silhouette: "M50 110 Q50 94 66 94 H100 V66 Q100 48 118 48 H282 Q300 48 300 66 V94 H334 Q350 94 350 110 V244 Q350 260 334 260 H66 Q50 260 50 244 Z M120 68 H280 V94 H120 Z", poussiere: [[336,244,32,0.84],[328,148,27,0.8]], taches: [[76,120,32,0.94],[236,120,32,0.9],[156,244,29,0.88]]},
  accordeon: {nom: "Accordéon", matiere: "bois", teinte: "#a32430", valeur: 29, debloque: 17, atelierMin: 3, histoire: "L’accordéon du grand-père de Camille, muet depuis trente ans.", silhouette: "M58 70 H118 V84 H282 V70 H342 Q354 70 354 82 V238 Q354 250 342 250 H282 V236 H118 V250 H58 Q46 250 46 238 V82 Q46 70 58 70 Z", poussiere: [[340,236,29,0.84],[204,208,25,0.8]], taches: [[72,96,32,0.94],[236,108,29,0.9],[104,236,26,0.88]]},
  photo: {nom: "Appareil photo", matiere: "cuir", teinte: "#3a2c26", valeur: 31, debloque: 19, atelierMin: 3, histoire: "Un appareil des années 50, avec peut-être encore une pellicule dedans.", silhouette: "M70 100 H100 V84 H142 V100 H156 L168 66 H232 L244 100 H266 V86 H312 V100 H330 Q348 100 348 118 V230 Q348 248 330 248 H70 Q52 248 52 230 V118 Q52 100 70 100 Z", poussiere: [[332,232,29,0.84],[320,140,25,0.8]], taches: [[76,124,32,0.94],[232,112,29,0.9],[164,232,26,0.88]]},
  machine: {nom: "Machine à écrire", matiere: "metal", teinte: "#3f6f62", valeur: 35, debloque: 21, atelierMin: 4, histoire: "Elle a tapé trois romans et mille lettres d’amour.", silhouette: "M96 122 H112 V94 H58 Q48 94 48 84 Q48 74 58 74 H342 Q352 74 352 84 Q352 94 342 94 H288 V122 H304 Q316 124 320 136 L354 240 Q358 266 338 266 H62 Q42 266 46 240 L80 136 Q84 124 96 122 Z", poussiere: [[340,252,30,0.84],[116,144,26,0.8]], taches: [[72,240,32,0.94],[212,100,30,0.9],[208,236,27,0.88]]},
  violon: {nom: "Violon", matiere: "bois", teinte: "#a4521f", valeur: 37, debloque: 23, atelierMin: 4, histoire: "Un violon de luthier retrouvé sous un lit, collant de poussière.", silhouette: "M26 150 C24 92 64 70 98 76 C120 80 126 98 144 98 C160 98 166 86 190 88 C222 90 240 114 242 138 H334 Q344 124 362 128 Q380 134 380 150 Q380 166 362 172 Q344 176 334 162 H242 C240 186 222 210 190 212 C166 214 160 202 144 202 C126 202 120 220 98 224 C64 230 24 208 26 150 Z", poussiere: [[364,156,29,0.84],[140,124,25,0.8]], taches: [[52,128,32,0.94],[204,180,29,0.9],[104,208,26,0.88]]},
  scooter: {nom: "Scooter rétro", matiere: "metal", teinte: "#7fc4b4", valeur: 47, debloque: 43, atelierMin: 5, histoire: "Rome, été 1962. Il a traversé l’Italie, puis dormi dans une grange.", silhouette: "M78 56 Q82 42 98 44 L142 54 Q154 58 148 72 L132 78 L150 162 Q156 188 178 190 H196 Q200 150 214 130 Q202 112 222 104 H320 Q342 106 338 124 Q360 150 358 188 Q356 200 342 206 C354 224 346 268 306 268 C274 268 264 246 264 224 H146 C146 248 132 268 104 268 C58 268 56 200 96 190 L94 82 Q76 74 78 56 Z", poussiere: [[344,164,32,0.84],[120,144,27,0.8]], taches: [[92,228,32,0.94],[96,56,32,0.9],[220,196,29,0.88]]},
  globe: {nom: "Globe terrestre", matiere: "bois", teinte: "#3f7fa8", valeur: 49, debloque: 45, atelierMin: 5, histoire: "Le globe du bureau du capitaine : certains pays n’existent même plus.", silhouette: "M200 24 C256 24 302 70 302 126 C302 174 270 210 228 224 L224 244 Q264 246 274 266 Q274 276 264 276 H136 Q126 276 126 266 Q136 246 176 244 L172 224 C130 210 98 174 98 126 C98 70 144 24 200 24 Z", poussiere: [[248,260,28,0.84],[200,52,24,0.8]], taches: [[124,108,31,0.94],[280,108,28,0.9],[172,196,25,0.88]]}
};

// Foyers de taches ajoutés un par un du niveau 2 au niveau 5 (salissures-niveaux.js).
export const FOYERS_SUP_LOT3 = {
  skate: [[292,96,23,0.9],[108,100,23,0.86],[320,140,23,0.92],[160,128,23,0.88]],
  cafetiere: [[200,44,26,0.9],[232,200,26,0.86],[180,144,26,0.92],[200,244,26,0.88]],
  casquette: [[292,188,23,0.9],[172,152,23,0.86],[252,148,23,0.92],[212,120,23,0.88]],
  radio: [[248,212,27,0.9],[76,208,27,0.86],[156,156,27,0.92],[192,200,27,0.88]],
  accordeon: [[340,84,25,0.9],[152,136,25,0.86],[304,160,25,0.92],[80,168,25,0.88]],
  photo: [[64,224,25,0.9],[248,200,25,0.86],[156,148,25,0.92],[104,180,25,0.88]],
  machine: [[300,156,26,0.9],[140,212,26,0.86],[228,168,26,0.92],[276,224,26,0.88]],
  violon: [[212,108,25,0.9],[148,176,25,0.86],[56,180,25,0.92],[96,100,25,0.88]],
  scooter: [[300,248,27,0.9],[268,128,27,0.86],[284,188,27,0.92],[148,200,27,0.88]],
  globe: [[248,180,24,0.9],[196,128,24,0.86],[152,260,24,0.92],[132,160,24,0.88]]
};

// Types de crasse particuliers (sinon : ceux de la matière).
export const CRASSE_LOT3 = {
  cafetiere: ["suie", "graisse", "boue-sechee", "goudron"],
  scooter: ["boue-sechee", "graisse", "suie", "goudron"],
  casquette: ["boue-sechee", "graisse", "moisi", "goudron"]
};

export const OBJETS_LOT3_EN = {
  skate: ["Skateboard","Yanis’s first board, left in a puddle all winter."],
  cafetiere: ["Moka pot","Romane’s camping coffee maker, blackened by twenty summers on the stove."],
  casquette: ["Baseball cap","Tom’s lucky cap: he refuses to play without it."],
  radio: ["Retro radio","The village dance radio. Word is it still picks up a station."],
  accordeon: ["Accordion","Camille’s grandfather’s accordion, silent for thirty years."],
  photo: ["Vintage camera","A 1950s camera, maybe with a roll of film still inside."],
  machine: ["Typewriter","It typed three novels and a thousand love letters."],
  violon: ["Violin","A luthier’s violin found under a bed, sticky with dust."],
  scooter: ["Retro scooter","Rome, summer of 1962. It crossed Italy, then slept in a barn."],
  globe: ["Antique globe","The captain’s globe: some of the countries no longer even exist."]
};
