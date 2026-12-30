// Fiches des objets 51 à 60 (lot 4, 0.25.0 ; Jack, 30/12/2026 : « 10 nouveaux objets à nettoyer et également des nouveaux
// outils pour diversifier le plus possible le jeu »). Mêmes champs que objets-lot3.js. Priorité aux matières les plus
// rares (peluche, laine, verre, céramique) : 4 pour la maisonnette, 3 pour la boutique, 2 pour l'atelier de quartier,
// 1 pour la grande enseigne. Dessins : src/presentation/rendu/objets-lot4.js.

export const OBJETS_LOT4 = {
  dino: {nom: "Dinosaure en peluche", matiere: "peluche", teinte: "#6fae5a", valeur: 21, debloque: 10, atelierMin: 2, histoire: "Le dinosaure de Timéo dort toujours dans le bac à sable.", silhouette: "M30 214 C46 214 62 204 74 188 L62 170 L84 164 L80 138 L104 142 L110 114 L132 126 L146 96 L164 116 L188 92 L198 114 C216 112 226 100 231 84 L214 66 L237 64 C246 46 270 36 304 40 C346 44 366 68 362 94 C358 114 334 122 304 122 C288 124 284 140 284 160 C284 196 272 214 262 222 V252 Q262 266 246 266 H226 Q212 266 212 252 V236 H160 V252 Q160 266 144 266 H124 Q110 266 110 252 V236 C84 244 52 240 30 226 Q22 218 30 214 Z", poussiere: [[348,72,28,0.84],[236,76,24,0.8]], taches: [[116,200,31,0.94],[268,200,28,0.9],[148,112,25,0.88]]},
  pull: {nom: "Pull de Noël", matiere: "laine", teinte: "#b8343a", valeur: 22, debloque: 12, atelierMin: 2, histoire: "Le pull du réveillon : dinde, chocolat et une bataille de purée.", silhouette: "M150 40 Q200 62 250 40 L292 54 Q318 64 330 96 L374 212 L328 234 L292 156 V268 H108 V156 L72 234 L26 212 L70 96 Q82 64 108 54 Z", poussiere: [[360,208,33,0.84],[212,256,29,0.8]], taches: [[108,140,36,0.94],[268,56,33,0.9],[216,148,30,0.88]]},
  bocal: {nom: "Bocal à poisson", matiere: "verre", teinte: "#8fd0dc", valeur: 23, debloque: 14, atelierMin: 2, histoire: "Rassure-toi : Bubulle est en vacances dans un seau.", silhouette: "M140 34 H260 Q270 34 268 44 Q264 58 254 68 C306 90 336 128 336 172 C336 216 306 250 268 266 Q262 270 250 270 H150 Q138 270 132 266 C94 250 64 216 64 172 C64 128 94 90 146 68 Q136 58 132 44 Q130 34 140 34 Z", poussiere: [[324,192,32,0.84],[212,260,28,0.8]], taches: [[120,168,35,0.94],[240,44,32,0.9],[224,148,29,0.88]]},
  nain: {nom: "Nain de jardin", matiere: "ceramique", teinte: "#c8402f", valeur: 24, debloque: 16, atelierMin: 2, histoire: "Il garde le potager depuis 1987. Personne n’a jamais osé le doucher.", silhouette: "M206 14 C234 42 258 86 264 120 Q270 134 256 140 Q262 160 254 176 C286 184 304 206 306 236 Q306 252 290 254 H284 Q292 278 276 282 H124 Q108 278 116 254 H110 Q94 252 94 236 C96 206 114 184 146 176 Q138 160 144 140 Q130 134 136 120 C142 82 172 38 206 14 Z", poussiere: [[276,272,26,0.84],[204,28,22,0.8]], taches: [[152,132,29,0.94],[124,272,26,0.9],[256,124,23,0.88]]},
  chapeau: {nom: "Chapeau de paille", matiere: "fibre", teinte: "#e0bc6a", valeur: 28, debloque: 18, atelierMin: 3, histoire: "Le chapeau des vendanges de Louise, tombé dix fois dans la cuve.", silhouette: "M24 206 C24 186 70 172 116 168 C112 110 140 62 200 60 C260 62 288 110 284 168 C330 172 376 186 376 206 C376 236 290 254 200 254 C110 254 24 236 24 206 Z", poussiere: [[364,208,28,0.84],[240,240,24,0.8]], taches: [[120,200,31,0.94],[244,84,28,0.9],[140,100,25,0.88]]},
  robot: {nom: "Robot jouet", matiere: "plastique", teinte: "#4f9fc0", valeur: 29, debloque: 20, atelierMin: 3, histoire: "Un robot à remonter des années 60. Il fait encore « bip », parfois.", silhouette: "M190 16 H210 V44 H250 Q264 44 264 58 V104 Q264 118 250 118 H224 V128 H270 Q284 128 284 142 V146 H316 Q330 146 330 160 V212 Q330 226 316 226 H302 Q288 226 288 212 V180 H284 V212 Q284 226 270 226 H262 V268 Q262 282 248 282 H218 Q206 282 206 270 V226 H194 V270 Q194 282 182 282 H152 Q138 282 138 268 V226 H130 Q116 226 116 212 V180 H112 V212 Q112 226 98 226 H84 Q70 226 70 212 V160 Q70 146 84 146 H116 V142 Q116 128 130 128 H176 V118 H150 Q136 118 136 104 V58 Q136 44 150 44 H190 Z", poussiere: [[320,156,28,0.84],[252,272,24,0.8]], taches: [[140,200,31,0.94],[200,28,28,0.9],[216,132,25,0.88]]},
  blouson: {nom: "Blouson d’aviateur", matiere: "cuir", teinte: "#6b4226", valeur: 31, debloque: 22, atelierMin: 3, histoire: "Le blouson du grand-père de Hugo, pilote de l’aviation postale.", silhouette: "M136 46 Q160 26 200 34 Q240 26 264 46 L298 58 Q324 68 332 100 L362 222 Q362 236 346 240 L326 244 Q314 244 310 232 L290 160 V252 Q290 268 274 268 H126 Q110 268 110 252 V160 L90 232 Q86 244 74 244 L54 240 Q38 236 38 222 L68 100 Q76 68 102 58 Z", poussiere: [[352,224,34,0.84],[188,256,30,0.8]], taches: [[108,108,37,0.94],[280,64,34,0.9],[52,228,31,0.88]]},
  cheval: {nom: "Cheval à bascule", matiere: "bois", teinte: "#d9a05a", valeur: 35, debloque: 24, atelierMin: 4, histoire: "Quatre générations ont galopé dessus sans jamais quitter le salon.", silhouette: "M40 214 Q52 206 60 220 Q82 244 112 252 L128 182 C112 172 106 156 110 140 Q92 152 86 188 Q66 172 72 142 Q82 110 120 106 Q170 120 216 106 C236 90 244 62 260 44 L262 24 L280 36 Q298 34 310 46 L346 84 Q354 96 342 106 Q328 112 316 102 L298 100 Q292 130 286 148 C286 164 280 174 270 182 L288 252 Q320 244 340 220 Q348 206 360 214 Q372 224 360 240 Q310 284 200 284 Q90 284 40 240 Q28 224 40 214 Z M146 256 Q200 262 254 256 L240 190 Q200 200 160 190 Z", poussiere: [[356,228,26,0.84],[204,272,22,0.8]], taches: [[132,132,29,0.94],[300,52,26,0.9],[68,248,23,0.88]]},
  abatjour: {nom: "Lampe en vitrail", matiere: "verre", teinte: "#3f9a86", valeur: 37, debloque: 26, atelierMin: 4, histoire: "Des centaines d’éclats de verre, et presque autant de toiles d’araignée.", silhouette: "M188 22 H212 V34 C280 42 336 94 350 156 Q352 170 340 170 H216 V234 Q250 240 262 262 Q264 276 252 276 H148 Q136 276 138 262 Q150 240 184 234 V170 H60 Q48 170 50 156 C64 94 120 42 188 34 Z", poussiere: [[340,160,27,0.84],[240,52,23,0.8]], taches: [[116,132,30,0.94],[212,264,27,0.9],[220,156,24,0.88]]},
  soupiere: {nom: "Soupière en porcelaine", matiere: "ceramique", teinte: "#dfe8f2", valeur: 49, debloque: 46, atelierMin: 5, histoire: "Offerte par une duchesse, paraît-il. On y rangeait les clés du garage.", silhouette: "M188 38 Q184 20 200 20 Q216 20 212 38 L214 48 C266 54 304 78 314 108 L326 112 Q330 114 328 120 L358 116 Q382 120 380 146 Q374 178 322 182 C308 212 276 230 244 236 L256 260 Q258 272 246 272 H154 Q142 272 144 260 L156 236 C124 230 92 212 78 182 Q26 178 20 146 Q18 120 42 116 L72 120 Q70 114 74 112 L86 108 C96 78 134 54 186 48 Z M336 136 Q356 134 358 146 Q354 160 330 164 Z M64 136 Q44 134 42 146 Q46 160 70 164 Z", poussiere: [[368,132,31,0.84],[244,260,27,0.8]], taches: [[120,176,34,0.94],[200,32,31,0.9],[248,140,28,0.88]]}
};

// Foyers de taches ajoutés un par un du niveau 2 au niveau 5 (salissures-niveaux.js).
export const FOYERS_SUP_LOT4 = {
  dino: [[192,224,24,0.9],[212,152,24,0.86],[48,224,24,0.92],[280,132,24,0.88]],
  pull: [[164,56,29,0.9],[40,208,29,0.86],[120,256,29,0.92],[328,124,29,0.88]],
  bocal: [[144,48,28,0.9],[128,252,28,0.86],[300,112,28,0.92],[280,248,28,0.88]],
  nain: [[200,216,22,0.9],[276,196,22,0.86],[120,200,22,0.92],[200,92,22,0.88]],
  chapeau: [[200,164,24,0.9],[36,208,24,0.86],[284,176,24,0.92],[172,244,24,0.88]],
  robot: [[148,88,24,0.9],[172,272,24,0.86],[256,196,24,0.92],[80,156,24,0.88]],
  blouson: [[212,148,30,0.9],[184,44,30,0.86],[300,152,30,0.92],[132,192,30,0.88]],
  cheval: [[248,160,22,0.9],[144,216,22,0.86],[284,264,22,0.92],[240,92,22,0.88]],
  abatjour: [[152,52,23,0.9],[304,92,23,0.86],[148,264,23,0.92],[60,160,23,0.88]],
  soupiere: [[32,132,27,0.9],[120,80,27,0.86],[156,260,27,0.92],[296,200,27,0.88]]
};

// Types de crasse particuliers (sinon : ceux de la matière). Le nain verdit, le bocal aussi (algues).
export const CRASSE_LOT4 = {
  nain: ["boue-sechee", "moisi", "vert-de-gris", "goudron"],
  bocal: ["graisse", "moisi", "vert-de-gris", "goudron"],
  dino: ["boue-sechee", "graisse", "moisi", "goudron"],
  abatjour: ["suie", "graisse", "vert-de-gris", "goudron"]
};

export const OBJETS_LOT4_EN = {
  dino: ["Plush dinosaur","Timeo’s dinosaur always sleeps in the sandbox."],
  pull: ["Christmas jumper","Christmas Eve’s jumper: turkey, chocolate and a mash fight."],
  bocal: ["Fishbowl","Don’t worry: Bubbles is on holiday in a bucket."],
  nain: ["Garden gnome","Guarding the veggie patch since 1987. Nobody ever dared to shower him."],
  chapeau: ["Straw hat","Louise’s harvest hat: it fell in the vat ten times."],
  robot: ["Toy robot","A wind-up robot from the 60s. It still goes “beep”, sometimes."],
  blouson: ["Aviator jacket","Hugo’s grandfather flew the airmail in this jacket."],
  cheval: ["Rocking horse","Four generations galloped on it without ever leaving the lounge."],
  abatjour: ["Stained-glass lamp","Hundreds of glass pieces, and nearly as many cobwebs."],
  soupiere: ["Porcelain tureen","A gift from a duchess, they say. It was used to store garage keys."]
};
