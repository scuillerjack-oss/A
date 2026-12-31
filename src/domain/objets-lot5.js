// Fiches des objets 61 à 70 (lot 5, 0.28.0 ; Jack, 31/12/2026 : « des objets beaux dans le sens bien fait, jamais plus que
// 10 d'un coup », avec « les différents niveaux de salissures du même objet selon le niveau de l'atelier »).
// Mêmes champs que objets-lot4.js ; la place dans le jeu est fixée par ORDRE (programme.js). `debloque` et `atelierMin` ne
// servent plus au tirage depuis la 0.27.0. Dessins : src/presentation/rendu/objets-lot5.js.

export const OBJETS_LOT5 = {
  tasse: {nom: "Tasse chat", matiere: "ceramique", teinte: "#f0a04e", valeur: 17, debloque: 8, histoire: "Zoé y boit son chocolat depuis ses trois ans. Le chat n’a jamais rien dit.", silhouette: "M96 74 L104 26 Q108 18 116 24 L150 54 Q180 48 210 54 L244 24 Q252 18 256 26 L264 74 V92 C330 84 356 116 350 156 C344 204 300 222 258 216 C254 250 244 272 232 278 Q180 290 128 278 C108 268 96 220 96 160 Z M264 122 V190 C296 192 316 178 320 152 C322 124 300 116 264 122 Z", poussiere: [[232,268,33,0.84],[116,44,29,0.8]], taches: [[148,168,36,0.94],[336,140,33,0.9],[232,60,30,0.88]]},
  parapluie: {nom: "Parapluie à pois", matiere: "tissu", teinte: "#d84a38", valeur: 19, debloque: 9, histoire: "Oublié dans le bus 12, retrouvé trois automnes plus tard.", silhouette: "M193 16 H207 V34 C296 38 362 96 374 172 Q348 146 320 174 Q291 146 262 174 Q238 150 212 168 V250 C212 290 150 290 148 252 Q148 242 157 242 Q166 242 166 252 C168 268 190 268 190 250 V168 Q164 150 138 174 Q109 146 80 174 Q52 146 26 172 C38 96 104 38 193 34 Z", poussiere: [[264,64,30,0.84],[40,152,26,0.8]], taches: [[148,128,33,0.94],[360,152,30,0.9],[180,272,27,0.88]]},
  plaid: {nom: "Plaid au crochet", matiere: "laine", teinte: "#3f98a4", valeur: 21, debloque: 12, atelierMin: 2, histoire: "Cent soirées de crochet, et un chien persuadé que c’est son panier.", silhouette: "M29 42 Q39.7 24 50.4 42 Q61.1 24 71.8 42 Q82.5 24 93.2 42 Q103.9 24 114.6 42 Q125.3 24 136.0 42 Q146.7 24 157.4 42 Q168.1 24 178.8 42 Q189.5 24 200.2 42 Q210.9 24 221.6 42 Q232.3 24 243.0 42 Q253.7 24 264.4 42 Q275.1 24 285.8 42 Q296.5 24 307.2 42 Q317.9 24 328.6 42 Q339.3 24 350.0 42 Q360.7 24 371.4 42 Q389.4 52.8 371.4 63.5 Q389.4 74.2 371.4 85.0 Q389.4 95.8 371.4 106.5 Q389.4 117.2 371.4 128.0 Q389.4 138.8 371.4 149.5 Q389.4 160.2 371.4 171.0 Q389.4 181.8 371.4 192.5 Q389.4 203.2 371.4 214.0 Q389.4 224.8 371.4 235.5 Q389.4 246.2 371.4 257.0 Q360.7 275.0 350.0 257.0 Q339.3 275.0 328.6 257.0 Q317.9 275.0 307.2 257.0 Q296.5 275.0 285.8 257.0 Q275.1 275.0 264.4 257.0 Q253.7 275.0 243.0 257.0 Q232.3 275.0 221.6 257.0 Q210.9 275.0 200.2 257.0 Q189.5 275.0 178.8 257.0 Q168.1 275.0 157.4 257.0 Q146.7 275.0 136.0 257.0 Q125.3 275.0 114.6 257.0 Q103.9 275.0 93.2 257.0 Q82.5 275.0 71.8 257.0 Q61.1 275.0 50.4 257.0 Q39.7 275.0 29.0 257.0 Q11 246.2 29 235.5 Q11 224.8 29 214.0 Q11 203.2 29 192.5 Q11 181.8 29 171.0 Q11 160.2 29 149.5 Q11 138.8 29 128.0 Q11 117.2 29 106.5 Q11 95.8 29 85.0 Q11 74.2 29 63.5 Q11 52.8 29 42.0 Z", poussiere: [[40,52,43,0.84],[224,56,39,0.8]], taches: [[148,168,46,0.94],[360,52,43,0.9],[340,256,40,0.88]]},
  licorne: {nom: "Licorne en peluche", matiere: "peluche", teinte: "#f6e4ea", valeur: 22, debloque: 14, atelierMin: 2, histoire: "Elle a fait un vœu : un bain. Aya l’a emmenée jusque dans la boue du pré.", silhouette: "M200 10 L214 54 Q236 58 252 68 C254 48 266 36 280 32 C290 52 286 74 274 90 C288 112 286 140 262 158 C276 168 284 182 288 200 C300 176 326 166 346 178 C366 192 362 224 340 240 C330 246 320 250 310 250 C318 266 304 286 278 286 C262 286 250 280 244 274 Q200 284 156 274 C150 280 138 286 122 286 C96 286 82 266 92 250 C98 240 110 236 118 236 C116 208 122 182 138 160 C116 162 100 146 104 126 C96 110 100 92 112 84 C110 64 114 46 120 32 C134 36 146 48 150 66 Q166 56 186 54 Z", poussiere: [[124,48,33,0.84],[108,264,29,0.8]], taches: [[168,168,36,0.94],[340,212,33,0.9],[276,48,30,0.88]]},
  boxe: {nom: "Gant de boxe", matiere: "cuir", teinte: "#c42c22", valeur: 24, debloque: 16, atelierMin: 2, histoire: "Il a gagné douze combats et perdu contre un placard humide.", silhouette: "M146 206 C120 200 92 186 82 158 C72 134 82 106 104 104 C116 104 126 110 132 120 C126 74 152 22 214 18 C282 14 322 56 320 116 C318 160 302 190 278 208 L282 268 Q282 284 266 284 H160 Q146 284 146 268 Z", poussiere: [[172,52,33,0.84],[256,164,29,0.8]], taches: [[148,168,36,0.94],[288,64,33,0.9],[268,272,30,0.88]]},
  train: {nom: "Locomotive en bois", matiere: "bois", teinte: "#d0422c", valeur: 26, debloque: 18, atelierMin: 3, histoire: "Elle a fait mille fois le tour du salon, avec un arrêt dans la cheminée.", silhouette: "M28 256 Q22 256 26 248 L58 204 V126 Q58 110 74 110 H100 L98 66 H88 Q80 66 80 58 V50 Q80 42 88 42 H140 Q148 42 148 50 V58 Q148 66 140 66 H132 L130 110 H162 V104 Q164 84 188 84 Q212 84 214 104 V110 H232 V64 H222 Q214 64 214 56 V50 Q214 40 224 40 H352 Q362 40 362 50 V56 Q362 64 352 64 H346 V202 H350 Q358 202 358 210 V220 Q358 228 350 228 H333 C338 256 318 279 290 279 C268 279 251 264 247 244 H209 C209 262 198 273 180 273 C164 273 152 262 151 246 H133 C133 262 122 273 104 273 C92 273 82 266 78 256 Z", poussiere: [[36,248,37,0.84],[88,52,33,0.8]], taches: [[148,168,40,0.94],[348,52,37,0.9],[316,240,34,0.88]]},
  manette: {nom: "Manette de jeu", matiere: "plastique", teinte: "#6450c0", valeur: 27, debloque: 20, atelierMin: 3, histoire: "Dix ans de parties en famille, et autant de chips.", silhouette: "M112 78 Q130 58 152 72 Q160 80 170 80 H230 Q240 80 248 72 Q270 58 288 78 C326 88 346 130 362 196 C374 240 348 264 322 254 C300 246 284 214 268 200 H132 C116 214 100 246 78 254 C52 264 26 240 38 196 C54 130 74 88 112 78 Z", poussiere: [[56,232,32,0.84],[240,180,28,0.8]], taches: [[148,164,35,0.94],[348,232,32,0.9],[284,96,29,0.88]]},
  bouleneige: {nom: "Boule à neige", matiere: "verre", teinte: "#5a80c4", valeur: 30, debloque: 22, atelierMin: 3, histoire: "Secoue-la : il devrait neiger sur le chalet. Pour l’instant, on ne voit rien.", silhouette: "M134 206 C110 188 96 158 96 124 C96 66.6 142.6 20 200 20 C257.4 20 304 66.6 304 124 C304 158 290 188 266 206 L286 218 Q296 224 298 236 L304 268 Q306 284 290 284 H110 Q94 284 96 268 L102 236 Q104 224 114 218 Z", poussiere: [[156,52,33,0.84],[108,272,29,0.8]], taches: [[148,168,36,0.94],[292,272,33,0.9],[272,76,30,0.88]]},
  coucou: {nom: "Coucou suisse", matiere: "bois", teinte: "#8a5228", valeur: 41, debloque: 26, atelierMin: 4, histoire: "L’oiseau n’est plus sorti depuis 1974. Il attend que ce soit propre.", silhouette: "M200 14 Q208 14 214 20 L342 110 Q352 120 344 130 Q336 138 326 134 L308 126 V204 Q320 212 308 226 L272 236 V244 C284 250 282 282 264 288 C246 282 244 250 256 244 V240 L212 248 C226 256 226 286 200 288 C174 286 174 256 188 248 L144 240 V244 C156 250 154 282 136 288 C118 282 116 250 128 244 V236 L92 226 Q80 212 92 204 V126 L74 134 Q64 138 56 130 Q48 120 58 110 L186 20 Q192 14 200 14 Z", poussiere: [[200,32,34,0.84],[248,168,30,0.8]], taches: [[148,168,37,0.94],[336,120,34,0.9],[264,268,31,0.88]]},
  voiture: {nom: "Voiture à pédales", matiere: "metal", teinte: "#e2432f", valeur: 46, debloque: 46, atelierMin: 5, histoire: "Championne de la descente du village en 1962. Elle dormait sous un tas de foin.", silhouette: "M24 208 Q20 178 50 162 C62 142 80 138 90 148 C114 138 138 134 160 132 L184 82 Q188 75 195 78 L206 82 Q212 85 210 91 L203 110 H222 Q228 96 238 102 Q243 106 240 116 H246 Q248 84 274 84 Q300 86 302 128 C338 128 368 144 380 174 Q386 200 372 218 Q366 226 353 228 C354 256 334 274 310 274 C286 274 268 256 267 236 H141 C140 256 122 274 98 274 C74 274 55 256 55 230 H44 Q26 226 24 208 Z", poussiere: [[40,212,32,0.84],[252,216,28,0.8]], taches: [[152,168,35,0.94],[364,196,32,0.9],[268,104,29,0.88]]}
};

// Foyers de taches ajoutés un par un du niveau 2 au niveau 5 (salissures-niveaux.js).
export const FOYERS_SUP_LOT5 = {
  tasse: [[244,172,29,0.9],[136,260,29,0.86],[168,96,29,0.92],[192,216,29,0.88]],
  parapluie: [[260,160,26,0.9],[184,52,26,0.86],[84,100,26,0.92],[212,112,26,0.88]],
  plaid: [[36,248,39,0.9],[268,164,39,0.86],[52,152,39,0.92],[212,256,39,0.88]],
  licorne: [[236,256,29,0.9],[256,140,29,0.86],[200,80,29,0.92],[120,116,29,0.88]],
  boxe: [[168,264,29,0.9],[224,100,29,0.86],[204,208,29,0.92],[100,124,29,0.88]],
  train: [[260,132,33,0.9],[224,224,33,0.86],[224,48,33,0.92],[76,132,33,0.88]],
  manette: [[200,100,28,0.9],[72,144,28,0.86],[332,156,28,0.92],[124,92,28,0.88]],
  bouleneige: [[252,176,29,0.9],[200,256,29,0.86],[204,112,29,0.92],[116,108,29,0.88]],
  coucou: [[136,276,30,0.9],[64,120,30,0.86],[260,88,30,0.92],[136,84,30,0.88]],
  voiture: [[116,248,28,0.9],[316,256,28,0.86],[192,92,28,0.92],[220,156,28,0.88]]
};

// Crasse de chaque objet aux niveaux 2, 3, 4 et 5 de l'atelier (niveau 1 : celle de sa matière), selon son histoire.
export const CRASSE_LOT5 = {
  tasse: ["graisse","suie","calcaire","goudron"],
  parapluie: ["boue-sechee","moisi","suie","goudron"],
  plaid: ["graisse","boue-sechee","moisi","goudron"],
  licorne: ["boue-sechee","graisse","moisi","goudron"],
  boxe: ["boue-sechee","moisi","suie","goudron"],
  train: ["boue-sechee","graisse","suie","goudron"],
  manette: ["boue-sechee","graisse","moisi","goudron"],
  bouleneige: ["graisse","suie","moisi","goudron"],
  coucou: ["graisse","moisi","suie","goudron"],
  voiture: ["boue-sechee","graisse","moisi","goudron"]
};

export const OBJETS_LOT5_EN = {
  tasse: ["Cat mug","Zoé has had her cocoa in it since she was three. The cat never complained."],
  parapluie: ["Polka-dot umbrella","Left on the number 12 bus, found again three autumns later."],
  plaid: ["Crochet blanket","A hundred evenings of crochet, and a dog convinced it’s his basket."],
  licorne: ["Plush unicorn","She made one wish: a bath. Aya took her all the way to the muddy meadow."],
  boxe: ["Boxing glove","It won twelve fights, then lost to a damp cupboard."],
  train: ["Wooden steam engine","A thousand laps of the lounge, with one stop in the fireplace."],
  manette: ["Game controller","Ten years of family game nights, and just as many crisps."],
  bouleneige: ["Snow globe","Shake it: it should snow on the cabin. For now, you can’t see a thing."],
  coucou: ["Swiss cuckoo clock","The bird hasn’t come out since 1974. It’s waiting for a clean house."],
  voiture: ["Pedal car","Village downhill champion of 1962. It was asleep under a haystack."]
};
