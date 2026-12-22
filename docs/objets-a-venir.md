# Objets à venir (repris du prototype CodePen de Jack)

Ces objets existaient dans l'extension « 100 commandes » du prototype. 0.2.0 : le **sac à dos** est entré au catalogue (redessiné). 0.3.0 : gant, bonnet et chausson sont entrés à leur tour. Reste la **trousse**, pas encore dans le catalogue : il leur faut un dessin détaillé du niveau des 10 objets pilotes.
Pour les ajouter : recopier la fiche dans `src/domain/objets.js` (ajouter `matiere`, `valeur`, `debloque`,
`histoire`), puis un dessin dans `src/presentation/rendu/objets.js`.

```js
const NOUVEAUX_OBJETS = {
  gant: {
    nom: "Gant", teinte: "#6389a9",
    silhouette: "M142 259 L137 214 Q108 189 81 153 Q68 130 87 121 Q101 114 130 142 L124 62 Q123 46 138 43 Q154 40 158 61 L168 108 L169 41 Q170 23 186 24 Q202 24 204 45 L209 105 L220 42 Q224 24 241 28 Q256 32 252 54 L244 114 L261 70 Q267 54 281 61 Q294 67 288 84 L268 171 Q259 208 234 224 L231 259 Z",
    poussiere: [],
    taches: [[160,177,29,.92],[224,144,31,.86]],
    frottement: .95, eau: 1.05, etapes: ETAPES_TISSU
  },
  bonnet: {
    nom: "Bonnet", teinte: "#a55578",
    silhouette: "M98 214 Q88 209 94 189 L101 175 Q100 73 174 61 Q165 33 190 27 Q218 21 222 55 Q297 62 301 173 L312 192 Q317 213 300 224 Q195 244 98 214 Z",
    poussiere: [],
    taches: [[148,148,30,.89],[254,190,33,.88]],
    frottement: .91, eau: 1.15, etapes: ETAPES_TISSU
  },
  sac: {
    nom: "Sac à dos", teinte: "#c49643",
    silhouette: "M111 73 Q135 58 165 60 L166 45 Q166 29 184 29 H218 Q235 29 235 59 Q278 62 292 88 Q309 111 311 212 Q314 250 280 257 H118 Q86 257 88 224 L91 120 Q92 85 111 73 Z M180 61 H221 L219 46 H183 Z",
    poussiere: [[119,203,26,.88],[269,188,28,.76]],
    taches: [[155,112,29,.89],[229,202,35,.95]],
    frottement: .91, eau: 1.09, etapes: OUTILS
  },
  chausson: {
    nom: "Chausson", teinte: "#a781ba",
    silhouette: "M72 209 Q68 182 96 165 Q130 139 157 100 Q181 65 235 74 Q283 77 310 117 Q328 150 327 187 Q327 218 283 229 Q201 248 105 232 Q76 227 72 209 Z",
    poussiere: [[108,201,23,.82],[287,187,27,.88]],
    taches: [[161,185,31,.93],[261,143,32,.89]],
    frottement: .94, eau: 1.13, etapes: OUTILS
  },
  trousse: {
    nom: "Trousse", teinte: "#60917a",
    silhouette: "M65 124 Q76 104 108 99 L277 94 Q300 95 315 112 L336 132 Q346 149 333 176 L309 207 Q296 222 269 223 L109 222 Q83 222 70 202 L56 163 Q50 143 65 124 Z",
    poussiere: [[95,170,22,.80]],
    taches: [[165,148,31,.89],[283,182,30,.93]],
    frottement: 1, eau: .95, etapes: OUTILS
  }
};
```
