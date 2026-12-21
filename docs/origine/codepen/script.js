"use strict";

const $ = id => document.getElementById(id);
const W = 400;
const H = 300;
const MAILLE = 5;
const COLS = W / MAILLE;
const RANGS = H / MAILLE;
const PAS = 4;
const CLE = "a-neuf-atelier-v1";
const CLE_SON = "a-neuf-atelier-son";
const limite = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

const ETAPES = {
  aspirer: { nom: "Aspirer", icone: "↟", aide: "Vise les grains foncés." },
  produit: { nom: "Produit", icone: "✦", aide: "Dépose le produit sur les taches." },
  frotter: { nom: "Frotter", icone: "≋", aide: "Brosse les marques brunes. Le produit accélère le nettoyage." },
  rincer: { nom: "Essuyer", icone: "◒", aide: "Retire la mousse avec le chiffon." },
  secher: { nom: "Sécher", icone: "☀", aide: "Passe le séchoir sur les zones bleutées." }
};

const OUTILS = Object.keys(ETAPES);
const ETAPES_TISSU = OUTILS.slice(1);

// Les silhouettes, la grille et les foyers gardent les coordonnées de la v1.
// Les cellules des anciennes sauvegardes dépendent de ces données.
const OBJETS = {
  paillasson: {
    nom: "Paillasson", teinte: "#b88a56", frottement: 1, eau: .9, etapes: OUTILS,
    silhouette: "M87 72 Q64 72 64 96 V203 Q64 227 91 227 H310 Q336 227 336 203 V96 Q336 72 310 72 Z",
    poussiere: [[119,113,36,.95],[228,102,31,.85],[277,179,38,.96],[151,183,34,.88]],
    taches: [[130,154,29,.82],[263,145,34,.94]]
  },
  coussin: {
    nom: "Coussin", teinte: "#d18b70", frottement: .95, eau: 1.05, etapes: ETAPES_TISSU,
    silhouette: "M101 57 Q120 67 200 65 Q280 67 299 57 Q321 70 308 95 Q322 150 310 206 Q321 230 301 243 Q273 231 201 235 Q122 231 100 243 Q81 230 91 206 Q77 150 91 96 Q79 71 101 57 Z",
    poussiere: [], taches: [[134,108,29,.94],[253,170,31,.91]]
  },
  tapis: {
    nom: "Tapis", teinte: "#547775", frottement: .78, eau: 1.18, etapes: OUTILS,
    silhouette: "M48 51 H352 Q365 51 365 65 V235 Q365 249 352 249 H48 Q35 249 35 235 V65 Q35 51 48 51 Z",
    poussiere: [[88,100,35,.88],[194,120,41,.86],[303,197,37,.9],[128,210,29,.74]],
    taches: [[115,161,39,.91],[250,91,36,.9],[278,174,42,.96]]
  },
  doudou: {
    nom: "Doudou", teinte: "#9cb997", frottement: .95, eau: 1.05, etapes: ETAPES_TISSU,
    silhouette: "M169 38 Q156 12 143 26 Q138 33 151 56 Q141 85 168 104 L102 128 Q82 134 88 154 Q93 169 135 157 L99 221 Q89 239 107 249 L178 227 Q199 219 221 227 L293 249 Q312 240 302 220 L265 157 Q308 169 313 151 Q318 135 299 127 L231 104 Q257 85 249 56 Q263 31 252 25 Q240 17 229 39 Q200 25 169 38 Z",
    poussiere: [], taches: [[109,145,20,.78],[116,222,25,.86],[286,225,24,.87]]
  },
  peluche: {
    nom: "Peluche", teinte: "#bc8b68", frottement: .77, eau: 1.24, etapes: OUTILS,
    silhouette: "M158 37 C132 16 107 43 129 65 C118 93 132 115 148 126 C111 128 94 163 108 177 Q116 186 134 180 L128 198 C100 205 98 246 123 254 C149 268 169 249 177 239 Q200 248 223 239 C235 258 255 265 277 254 C302 246 299 205 272 198 L266 180 Q283 186 292 177 C307 159 288 131 252 126 C272 111 282 91 271 65 C293 43 267 16 243 37 Q201 16 158 37 Z",
    poussiere: [[141,154,25,.69],[251,203,31,.77]],
    taches: [[184,160,29,.83],[251,228,27,.93],[159,79,22,.76]]
  }
};

const COMMANDES = [
  { client: "Mila", objets: ["paillasson"], prix: 14 },
  { client: "Noé", objets: ["coussin"], prix: 16 },
  { client: "Inès", objets: ["tapis"], prix: 19 },
  { client: "Jules", objets: ["doudou","coussin"], prix: 23 },
  { client: "Aya", objets: ["peluche","paillasson"], prix: 25 },
  { client: "Lina", objets: ["tapis","doudou","peluche"], prix: 32 }
];

// L’index 0 est inclus. Les anciens achats utilisent les index de ces listes.
const MATERIEL = {
  aspirer: [
    { nom: "Aspirateur d’atelier", prix: 0, rayon: 23, force: .28, gain: "Buse de 23 px." },
    { nom: "Buse panoramique", prix: 26, rayon: 38, force: .32, gain: "Couvre une surface plus large." }
  ],
  produit: [
    { nom: "Produit doux", prix: 0, rayon: 24, force: .24, boost: 2.4, gain: "Frottement jusqu’à × 2,4." },
    { nom: "Détachant concentré", prix: 30, rayon: 26, force: .37, boost: 3.1, gain: "Application plus rapide, frottement jusqu’à × 3,1." }
  ],
  frotter: [
    { nom: "Brosse souple", prix: 0, rayon: 21, force: .18, fragile: 1, gain: "Adaptée à tous les tissus." },
    { nom: "Brosse textile", prix: 32, rayon: 26, force: .24, fragile: 1.45, gain: "Plus large et plus efficace sur les tissus fragiles." }
  ],
  rincer: [
    { nom: "Chiffon humide", prix: 0, rayon: 24, force: .24, mouille: .62, gain: "Essuie et humidifie légèrement." },
    { nom: "Chiffon absorbant", prix: 28, rayon: 29, force: .39, mouille: .37, gain: "Essuie plus vite et laisse environ 40 % d’eau en moins." }
  ],
  secher: [
    { nom: "Séchoir compact", prix: 0, rayon: 25, force: .17, gain: "Rayon de séchage de 25 px." },
    { nom: "Séchoir grand angle", prix: 34, rayon: 41, force: .25, gain: "Rayon de 41 px et séchage accéléré." }
  ]
};

const canvas = $("surface");
const ctx = canvas.getContext("2d");
const masque = document.createElement("canvas").getContext("2d");
const depot = document.createElement("canvas");
depot.width = W;
depot.height = H;
const calque = depot.getContext("2d");
const chemins = Object.fromEntries(
  Object.entries(OBJETS).map(([id, d]) => [id, new Path2D(d.silhouette)])
);
const fonds = new Map();
const cellulesModifiees = new Set();

let vue = "jeu";
let retourMagasin = "jeu";
let declencheurMagasin;
let selection = "aspirer";
let geste = null;
let curseur = null;
let image = 0;
let derniereMesure = 0;
let objetCalque = null;
let sonActif = lire(CLE_SON) !== "0";
let audio;
let bruit;
let voix;

let etat = restaurer() || {
  numero: 0, solde: 0, actif: 0, livree: false,
  possedes: Object.fromEntries(OUTILS.map(outil => [outil, [0]])),
  equipes: Object.fromEntries(OUTILS.map(outil => [outil, 0])),
  objets: creerObjets(0)
};

function lire(cle) {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
}

function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, valeur);
  } catch {
    // Le jeu continue en mémoire.
  }
}

function hasard(seed) {
  let n = seed >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

function commande(numero) {
  if (numero < COMMANDES.length) return COMMANDES[numero];
  const rand = hasard(numero * 431 + 17);
  const clients = ["Sam", "Nina", "Robin", "Léa", "Amir", "Zoé"];
  const candidats = Object.keys(OBJETS);
  const taille = 2 + Math.floor(rand() * 2);
  const objets = Array.from({ length: taille }, () =>
    candidats.splice(Math.floor(rand() * candidats.length), 1)[0]
  );
  return { client: clients[numero % clients.length], objets, prix: 12 + taille * 7 };
}

function creerObjets(numero) {
  return commande(numero).objets.map((id, index) => {
    const definition = OBJETS[id];
    const chemin = chemins[id];
    const rand = hasard(197 + numero * 331 + index * 149);

    function varier(foyers) {
      return foyers.map(([x, y, rayon, intensite]) => {
        if (numero < COMMANDES.length) return [x, y, rayon, intensite];
        const nx = x + (rand() - .5) * 55;
        const ny = y + (rand() - .5) * 45;
        return [
          masque.isPointInPath(chemin, nx, ny) ? nx : x,
          masque.isPointInPath(chemin, nx, ny) ? ny : y,
          rayon * (.8 + rand() * .38),
          intensite
        ];
      });
    }

    function concentration(foyers, x, y, bruitLocal) {
      return foyers.reduce((max, [cx, cy, rayon, intensite]) => {
        const centre = 1 - Math.hypot(x - cx, y - cy) / rayon;
        return Math.max(max, limite(centre * 1.65) * intensite * bruitLocal);
      }, 0);
    }

    const grains = varier(definition.poussiere);
    const marques = varier(definition.taches);
    const grille = Array(COLS * RANGS).fill(null);
    const cellules = [];
    let poussiereInitiale = 0;
    let tachesInitiales = 0;

    for (let ligne = 0; ligne < RANGS; ligne++) {
      for (let col = 0; col < COLS; col++) {
        const x = (col + .5) * MAILLE;
        const y = (ligne + .5) * MAILLE;
        if (!masque.isPointInPath(chemin, x, y)) continue;

        const poussiere = concentration(grains, x, y, .58 + rand() * .42);
        const tache = concentration(marques, x, y, .76 + rand() * .24);
        const c = {
          x, y, poussiere, tache, initiale: tache,
          mousse: 0, eau: 0, couverture: 0, boost: 1,
          dx: (rand() - .5) * MAILLE, dy: (rand() - .5) * MAILLE, grain: rand()
        };
        grille[ligne * COLS + col] = c;
        cellules.push(c);
        poussiereInitiale += poussiere;
        tachesInitiales += tache;
      }
    }

    return {
      id, definition, chemin, grille, cellules, poussiereInitiale, tachesInitiales,
      ordre: true, essuye: false, seche: false
    };
  });
}

function sauvegarder() {
  ecrire(CLE, JSON.stringify({
    numero: etat.numero, solde: etat.solde, actif: etat.actif,
    livree: etat.livree, possedes: etat.possedes, equipes: etat.equipes,
    objets: etat.objets.map(o => ({
      id: o.id, ordre: o.ordre, essuye: o.essuye, seche: o.seche,
      cellules: o.cellules.map(c =>
        [c.poussiere, c.tache, c.mousse, c.eau, c.couverture, c.boost]
          .map(v => Math.round(v * 10000) / 10000)
      )
    }))
  }));
}

function restaurer() {
  try {
    const data = JSON.parse(lire(CLE));
    if (!data || !Number.isSafeInteger(data.numero) || data.numero < 0 ||
        !Number.isSafeInteger(data.solde) || data.solde < 0 ||
        typeof data.livree !== "boolean") return null;

    for (const outil of OUTILS) {
      const liste = data.possedes?.[outil];
      if (!Array.isArray(liste) || !liste.includes(0) ||
          new Set(liste).size !== liste.length ||
          liste.some(i => !Number.isInteger(i) || !MATERIEL[outil][i]) ||
          !liste.includes(data.equipes?.[outil])) return null;
    }

    const objets = creerObjets(data.numero);
    if (!Array.isArray(data.objets) || data.objets.length !== objets.length ||
        !Number.isInteger(data.actif) || !objets[data.actif]) return null;

    for (let i = 0; i < objets.length; i++) {
      const objet = objets[i];
      const archive = data.objets[i];
      if (archive?.id !== objet.id ||
          !Array.isArray(archive.cellules) || archive.cellules.length !== objet.cellules.length ||
          ["ordre", "essuye", "seche"].some(cle => typeof archive[cle] !== "boolean")) return null;

      for (let j = 0; j < objet.cellules.length; j++) {
        const valeurs = archive.cellules[j];
        if (!Array.isArray(valeurs) || valeurs.length !== 6 ||
            valeurs.some((v, k) => !Number.isFinite(v) || (k === 5 ? v < 1 : v < 0 || v > 1))) {
          return null;
        }
        const c = objet.cellules[j];
        [c.poussiere, c.tache, c.mousse, c.eau, c.couverture, c.boost] = valeurs;
      }
      objet.ordre = archive.ordre;
      objet.essuye = archive.essuye;
      objet.seche = archive.seche;
    }

    return { ...data, objets };
  } catch {
    return null;
  }
}

const actif = () => etat.objets[etat.actif];
const articleActif = () => MATERIEL[selection][etat.equipes[selection]];

function mesurer(objet) {
  let poussiere = 0;
  let taches = 0;
  let mousse = 0;
  let eau = 0;
  let couverture = 0;
  const coins = [0, 0, 0, 0];
  const initiaux = [0, 0, 0, 0];

  for (const c of objet.cellules) {
    poussiere += c.poussiere;
    taches += c.tache;
    mousse += c.mousse;
    eau += c.eau;
    couverture += c.couverture * c.initiale;
    const coin = (c.y >= H / 2 ? 2 : 0) + (c.x >= W / 2 ? 1 : 0);
    coins[coin] += c.tache;
    initiaux[coin] += c.initiale;
  }

  const reference = Math.max(12, objet.tachesInitiales);
  poussiere = limite(poussiere / (objet.poussiereInitiale || 1));
  taches = limite(taches / (objet.tachesInitiales || 1));
  mousse = limite(mousse / reference);
  eau = limite(eau / reference);
  couverture /= objet.tachesInitiales || 1;

  const etapes = {
    aspirer: poussiere <= .08,
    produit: couverture >= .62,
    frotter: taches <= .08,
    rincer: objet.essuye && mousse <= .07,
    secher: objet.seche && eau <= .08
  };
  const proprete = Math.round(limite(1 - .35 * poussiere - .65 * taches) * 100);
  const note = Math.max(0, Math.round(100 - 30 * poussiere - 55 * taches - 20 * mousse - 22 * eau));
  const problemes = [];

  if (poussiere > .08) problemes.push("Poussière ou débris encore visibles");
  if (taches > .08) {
    const coin = coins.indexOf(Math.max(...coins));
    problemes.push(`Taches en ${coin < 2 ? "haut" : "bas"} à ${coin % 2 ? "droite" : "gauche"}`);
  }
  if (mousse > .07) problemes.push("Résidus de produit");
  if (eau > .08) problemes.push("Encore humide");

  const foyerOublie = coins.some((masse, i) => initiaux[i] > 4 && masse / initiaux[i] > .55);
  return {
    etapes, proprete, note, problemes,
    fini: objet.definition.etapes.every(outil => etapes[outil]),
    admissible: note >= 82 && eau <= .08 && mousse <= .07 && !foyerOublie
  };
}

function evaluerCommande() {
  const objets = etat.objets.map(mesurer);
  const satisfaction = Math.round(objets.reduce((total, o) => total + o.note, 0) / objets.length);
  const accepte = satisfaction >= 88 && objets.every(o => o.admissible);
  const prime = accepte && objets.every((o, i) => o.fini && etat.objets[i].ordre) ? 4 : 0;
  return { objets, satisfaction, accepte, prime, pieces: accepte ? commande(etat.numero).prix + prime : 0 };
}

function ellipse(g, x, y, rx, ry, couleur) {
  g.fillStyle = couleur;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
}

function trait(g, points, couleur, epaisseur = 1) {
  g.strokeStyle = couleur;
  g.lineWidth = epaisseur;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(...points[0]);
  for (const p of points.slice(1)) g.lineTo(...p);
  g.stroke();
}

function fondObjet(objet) {
  if (fonds.has(objet.id)) return fonds.get(objet.id);

  const support = document.createElement("canvas");
  support.width = W * 2;
  support.height = H * 2;
  const g = support.getContext("2d");
  g.scale(2, 2);

  const rand = hasard(921 + objet.id.length);
  const bois = g.createLinearGradient(0, 0, W, H);
  bois.addColorStop(0, "#faecd4");
  bois.addColorStop(1, "#d1b68f");
  g.fillStyle = bois;
  g.fillRect(0, 0, W, H);

  for (let i = 0; i < 80; i++) {
    const x = rand() * W;
    const y = rand() * H;
    trait(g, [[x,y],[x + 25,y + 1],[x + 95,y - 2]], "#795c3928", .5);
  }
  for (const y of [45, 122, 199, 278]) {
    trait(g, [[0,y],[W,y]], "#8a694844", 1);
    trait(g, [[0,y + 1],[W,y + 1]], "#fff4d280");
  }

  g.save();
  g.shadowColor = "#44301d64";
  g.shadowBlur = 18;
  g.shadowOffsetY = 9;
  g.fillStyle = objet.definition.teinte;
  g.fill(objet.chemin);
  g.restore();

  g.save();
  g.clip(objet.chemin);
  const lumiere = g.createRadialGradient(145, 88, 14, 190, 132, 190);
  lumiere.addColorStop(0, "#fff9e26b");
  lumiere.addColorStop(.55, "#fff9e200");
  lumiere.addColorStop(1, "#452a3d45");
  g.fillStyle = lumiere;
  g.fillRect(0, 0, W, H);

  switch (objet.id) {
    case "tapis":
      g.strokeStyle = "#efdaa2";
      g.lineWidth = 3;
      g.strokeRect(45, 61, 310, 178);
      g.strokeStyle = "#d69575";
      g.strokeRect(54, 70, 292, 160);
      for (let x = 89; x <= 315; x += 55) {
        for (let y = 104; y <= 198; y += 46) {
          trait(g, [[x-24,y],[x,y-19],[x+24,y],[x,y+19],[x-24,y]], "#f0d7a2", 2);
          ellipse(g, x, y, 5, 5, "#e5aa83");
        }
      }
      break;

    case "paillasson":
      g.strokeStyle = "#674a31";
      g.lineWidth = 4;
      g.strokeRect(79, 83, 242, 134);
      g.strokeStyle = "#f3ce8d";
      g.lineWidth = 1.5;
      g.strokeRect(86, 90, 228, 120);
      for (const x of [157, 200, 243]) {
        trait(g, [[x-13,151],[x,137],[x+13,151],[x,165],[x-13,151]], "#694633", 2.5);
        ellipse(g, x, 151, 3, 3, "#f7d99d");
      }
      break;

    case "coussin":
      g.strokeStyle = "#85483b80";
      g.lineWidth = 6;
      g.stroke(objet.chemin);
      g.setLineDash([3, 3]);
      g.strokeStyle = "#ffe8d2";
      g.lineWidth = 1.6;
      g.stroke(new Path2D("M106 74 Q199 87 293 74 Q283 149 294 226 Q200 212 106 226 Q114 149 106 74 Z"));
      g.setLineDash([]);
      for (const x of [139, 179, 219, 259]) {
        for (const y of [114, 151, 188]) {
          trait(g, [[x-4,y],[x,y-5],[x+4,y],[x,y+5],[x-4,y]], "#ffe6c8a8");
        }
      }
      break;

    case "doudou":
      for (let x = 104; x < 309; x += 19) {
        trait(g, [[x,107],[x-4,164],[x+1,254]], "#e1eed0a0", 2);
      }
      ellipse(g, 200, 73, 35, 25, "#e2e8c1");
      ellipse(g, 184, 67, 3, 3.5, "#36433d");
      ellipse(g, 216, 67, 3, 3.5, "#36433d");
      ellipse(g, 174, 78, 5, 2.5, "#d4917e");
      ellipse(g, 226, 78, 5, 2.5, "#d4917e");
      trait(g, [[194,78],[200,82],[206,78]], "#36433d", 1.6);
      trait(g, [[165,107],[191,116],[215,115],[235,107]], "#628567", 2);
      break;

    case "peluche":
      ellipse(g, 141, 50, 13, 14, "#e2ae90");
      ellipse(g, 260, 50, 13, 14, "#e2ae90");
      ellipse(g, 200, 182, 45, 50, "#e3bc96");
      ellipse(g, 141, 229, 24, 19, "#dfb38e");
      ellipse(g, 259, 229, 24, 19, "#dfb38e");
      ellipse(g, 201, 95, 29, 21, "#e9c9a7");
      ellipse(g, 173, 77, 5, 6, "#342a28");
      ellipse(g, 229, 77, 5, 6, "#342a28");
      ellipse(g, 175, 75, 1.4, 1.4, "#fff7e2");
      ellipse(g, 231, 75, 1.4, 1.4, "#fff7e2");
      ellipse(g, 201, 88, 8, 5, "#342a28");
      trait(g, [[191,106],[201,103],[201,91]], "#342a28", 2);
      trait(g, [[201,103],[211,106]], "#342a28", 2);
      trait(g, [[174,122],[200,131],[228,122]], "#487067", 7);
      ellipse(g, 200, 131, 7, 6, "#355b53");
      break;
  }

  const longueur = objet.id === "paillasson" ? 6 : 3;
  g.lineWidth = .7;
  for (const encre of ["#2a181a2b", "#fff3cf49"]) {
    g.strokeStyle = encre;
    g.beginPath();
    for (let i = 0; i < 2800; i++) {
      const x = rand() * W;
      const y = rand() * H;
      g.moveTo(x, y);
      g.lineTo(x + longueur * rand(), y + 1);
    }
    g.stroke();
  }
  g.restore();
  g.strokeStyle = "#52372585";
  g.lineWidth = 1.7;
  g.stroke(objet.chemin);
  fonds.set(objet.id, support);
  return support;
}

// Le décor est mis en cache. Seules les cellules touchées sont redessinées.
function dessinerCellule(c) {
  const x = c.x - MAILLE / 2;
  const y = c.y - MAILLE / 2;
  calque.clearRect(x, y, MAILLE, MAILLE);

  if (c.tache > .008) {
    calque.fillStyle = `rgba(70,39,26,${c.tache * .65})`;
    calque.fillRect(x, y, MAILLE, MAILLE);
  }
  if (c.eau > .008) {
    calque.fillStyle = `rgba(38,120,168,${c.eau * .45})`;
    calque.fillRect(x, y, MAILLE, MAILLE);
  }
  if (c.poussiere > .035) {
    const r = .55 + c.grain * 1.3;
    ellipse(calque, c.x + c.dx * .27, c.y + c.dy * .27, r, r * .8,
      `rgba(62,43,30,${c.poussiere * .94})`);
  }
  if (c.mousse > .008) {
    const r = .8 + c.grain * 1.65;
    const alpha = Math.min(.95, c.mousse * 1.55);
    ellipse(calque, c.x, c.y, r, r, `rgba(170,224,64,${alpha})`);
    ellipse(calque, c.x - .45, c.y - .6, r * .35, r * .3, `rgba(255,255,231,${alpha})`);
  }
}

function peindre(temps) {
  image = 0;
  if (vue !== "jeu") return;

  const objet = actif();
  if (objetCalque !== objet) {
    calque.clearRect(0, 0, W, H);
    for (const c of objet.cellules) dessinerCellule(c);
    objetCalque = objet;
  } else {
    for (const c of cellulesModifiees) dessinerCellule(c);
  }
  cellulesModifiees.clear();

  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.drawImage(fondObjet(objet), 0, 0, W, H);
  ctx.save();
  ctx.clip(objet.chemin);
  ctx.drawImage(depot, 0, 0);
  ctx.restore();

  if (curseur) {
    ctx.beginPath();
    ctx.arc(curseur.x, curseur.y, articleActif().rayon, 0, Math.PI * 2);
    ctx.strokeStyle = "#fffdf3";
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = "#294e43";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (geste && temps - derniereMesure > 110) {
    actualiserMesures();
    derniereMesure = temps;
  }
}

function demanderImage() {
  if (!image) image = requestAnimationFrame(peindre);
}

function dimensionner() {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const densite = Math.min(devicePixelRatio || 1, 2);
  const largeur = Math.round(width * densite);
  const hauteur = Math.round(height * densite);
  if (canvas.width !== largeur || canvas.height !== hauteur) {
    terminerGeste();
    canvas.width = largeur;
    canvas.height = hauteur;
  }
  demanderImage();
}

// Bruit filtré généré localement. Un seul son actif à la fois.
function preparerAudio() {
  if (!sonActif) return;

  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;

    if (!audio) {
      audio = new Audio();
      bruit = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
      const echantillons = bruit.getChannelData(0);
      for (let i = 0; i < echantillons.length; i++) echantillons[i] = Math.random() * 2 - 1;
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {
    // Le nettoyage reste disponible si l’audio est bloqué.
  }
}

function arreterSon() {
  if (!voix) return;
  const ancienne = voix;
  voix = null;
  const temps = audio.currentTime;
  ancienne.volume.gain.cancelScheduledValues(temps);
  ancienne.volume.gain.setTargetAtTime(0, temps, .012);
  ancienne.source.stop(temps + .065);
}

function bruiter(segment, travail, dedans) {
  if (!dedans) {
    arreterSon();
    segment.sprayJoue = false;
    return;
  }
  if (!sonActif || audio?.state !== "running" || travail <= .005) return;

  const outil = segment.outil;
  const index = segment.index;
  const profils = {
    aspirer: ["lowpass", index ? 560 : 390, .095],
    produit: ["highpass", index ? 3350 : 2050, .13],
    frotter: ["bandpass", index ? 1900 : 1250, .13],
    rincer: ["bandpass", index ? 530 : 820, .12],
    secher: ["lowpass", index ? 1230 : 870, .075]
  };

  if (outil === "produit" && segment.sprayJoue) return;
  if (voix) {
    voix.volume.gain.setTargetAtTime(
      profils[outil][2] * limite(travail / 8, .35, 1),
      audio.currentTime, .02
    );
    return;
  }

  const [type, frequence, niveau] = profils[outil];
  const temps = audio.currentTime;
  const source = audio.createBufferSource();
  const filtre = audio.createBiquadFilter();
  const volume = audio.createGain();
  source.buffer = bruit;
  source.loop = outil !== "produit";
  filtre.type = type;
  filtre.frequency.value = frequence;
  filtre.Q.value = outil === "frotter" ? 1.7 : .6;
  source.connect(filtre).connect(volume).connect(audio.destination);
  volume.gain.setValueAtTime(0, temps);
  volume.gain.linearRampToValueAtTime(niveau, temps + .018);

  if (outil === "produit") {
    segment.sprayJoue = true;
    const duree = index ? .26 : .16;
    filtre.frequency.exponentialRampToValueAtTime(frequence * .55, temps + duree);
    volume.gain.linearRampToValueAtTime(0, temps + duree);
    source.stop(temps + duree + .01);
  } else {
    voix = { source, volume };
    volume.gain.setTargetAtTime(niveau * .25, temps + .08, .05);
  }

  source.onended = () => {
    source.disconnect();
    filtre.disconnect();
    volume.disconnect();
  };
  source.start();
}

function afficherSon() {
  $("son").textContent = sonActif ? "Son ✓" : "Son coupé";
  $("son").setAttribute("aria-pressed", String(sonActif));
}

$("son").addEventListener("click", () => {
  sonActif = !sonActif;
  ecrire(CLE_SON, sonActif ? "1" : "0");
  if (sonActif) preparerAudio();
  else arreterSon();
  afficherSon();
});

function preparerGeste(outil) {
  const objet = actif();
  const ordre = objet.definition.etapes;
  const validations = mesurer(objet).etapes;
  const position = ordre.indexOf(outil);
  return {
    outil, objet, index: etat.equipes[outil], article: articleActif(),
    reste: 0, travail: 0, sprayJoue: false,
    horsOrdre: position >= 0 && ordre.slice(0, position).some(etape => !validations[etape])
  };
}

function tampon(x, y, segment) {
  const { objet, outil, article } = segment;
  if (!masque.isPointInPath(objet.chemin, x, y)) return 0;

  const r = article.rayon;
  const gauche = Math.max(0, Math.floor((x - r) / MAILLE));
  const droite = Math.min(COLS - 1, Math.floor((x + r) / MAILLE));
  const haut = Math.max(0, Math.floor((y - r) / MAILLE));
  const bas = Math.min(RANGS - 1, Math.floor((y + r) / MAILLE));
  const fragile = objet.id === "doudou" || objet.id === "peluche";
  let travail = 0;

  for (let ligne = haut; ligne <= bas; ligne++) {
    for (let col = gauche; col <= droite; col++) {
      const c = objet.grille[ligne * COLS + col];
      if (!c) continue;
      const dx = c.x - x;
      const dy = c.y - y;
      const carre = dx * dx + dy * dy;
      if (carre >= r * r) continue;

      const bord = 1 - Math.sqrt(carre) / r;
      const dose = article.force * Math.min(1, bord * 1.7);
      let gain;

      switch (outil) {
        case "aspirer":
          gain = Math.min(c.poussiere, dose);
          c.poussiere -= gain;
          break;
        case "produit":
          gain = Math.min(1 - c.mousse, dose);
          c.mousse += gain;
          c.couverture = Math.max(c.couverture, c.mousse);
          if (gain > 0) c.boost = Math.max(c.boost, article.boost);
          break;
        case "frotter": {
          const multiplicateur = 1 + (c.boost - 1) * Math.min(1, c.mousse * 1.5);
          const force = dose * objet.definition.frottement * (fragile ? article.fragile : 1);
          gain = Math.min(c.tache, force * multiplicateur);
          c.tache -= gain;
          break;
        }
        case "rincer":
          gain = Math.min(c.mousse, dose);
          c.mousse -= gain;
          c.eau = limite(c.eau + gain * article.mouille * objet.definition.eau);
          if (gain > 0) objet.essuye = true;
          if (c.mousse < .001) c.boost = 1;
          break;
        case "secher":
          gain = Math.min(c.eau, dose);
          c.eau -= gain;
          if (gain > 0) objet.seche = true;
          break;
      }

      if (gain > 0) {
        travail += gain;
        cellulesModifiees.add(c);
      }
    }
  }

  segment.travail += travail;
  if (travail > .01 && segment.horsOrdre) objet.ordre = false;
  return travail;
}

function positionPointeur(e, rect) {
  return {
    x: limite((e.clientX - rect.left) * W / rect.width, -1, W + 1),
    y: limite((e.clientY - rect.top) * H / rect.height, -1, H + 1)
  };
}

function prolonger(position) {
  const precedent = geste.dernier;
  const dx = position.x - precedent.x;
  const dy = position.y - precedent.y;
  const distance = Math.hypot(dx, dy);
  let travail = 0;

  if (distance > 0) {
    for (let d = PAS - geste.reste; d <= distance; d += PAS) {
      travail += tampon(precedent.x + dx * d / distance, precedent.y + dy * d / distance, geste);
    }
    geste.reste = (geste.reste + distance) % PAS;
  }

  geste.dernier = position;
  curseur = position;
  return travail;
}

function traiterMouvement(e) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const positions = e.getCoalescedEvents?.() || [];
  let travail = 0;
  // Échantillonne les lots très longs. Le tracé reste continu entre les points retenus.
  const intervalle = Math.max(1, Math.ceil(positions.length / 8));
  for (let i = 0; i < positions.length; i += intervalle) {
    travail += prolonger(positionPointeur(positions[i], rect));
  }

  const fin = positionPointeur(e, rect);
  travail += prolonger(fin);
  bruiter(geste, travail, masque.isPointInPath(geste.objet.chemin, fin.x, fin.y));
  demanderImage();
}

function terminerGeste(e) {
  if (!geste || (e && e.pointerId !== geste.id)) return;
  const termine = geste;
  geste = null;
  curseur = null;
  arreterSon();

  if (canvas.hasPointerCapture(termine.id)) canvas.releasePointerCapture(termine.id);
  if (vue === "jeu") {
    $("indice").textContent = termine.travail > .01
      ? ETAPES[termine.outil].aide
      : "Cherche une zone que cet outil peut traiter.";
    actualiserMesures();
    sauvegarder();
    demanderImage();
  }
}

canvas.addEventListener("pointerdown", e => {
  if (vue !== "jeu" || $("confirmation").open || geste || e.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  e.preventDefault();
  preparerAudio();
  const p = positionPointeur(e, rect);
  geste = { ...preparerGeste(selection), id: e.pointerId, dernier: p };
  canvas.setPointerCapture(e.pointerId);
  curseur = p;
  const travail = tampon(p.x, p.y, geste);
  bruiter(geste, travail, masque.isPointInPath(geste.objet.chemin, p.x, p.y));
  demanderImage();
});

canvas.addEventListener("pointermove", e => {
  if (geste?.id === e.pointerId) {
    traiterMouvement(e);
  } else if (!geste && e.pointerType === "mouse" && vue === "jeu") {
    curseur = positionPointeur(e, canvas.getBoundingClientRect());
    demanderImage();
  }
});

canvas.addEventListener("pointerup", e => {
  if (geste?.id !== e.pointerId) return;
  traiterMouvement(e);
  terminerGeste(e);
});

canvas.addEventListener("pointercancel", terminerGeste);
canvas.addEventListener("lostpointercapture", terminerGeste);
canvas.addEventListener("pointerleave", () => {
  curseur = null;
  arreterSon();
  demanderImage();
});

window.addEventListener("blur", () => {
  terminerGeste();
  arreterSon();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    terminerGeste();
    arreterSon();
  }
});

canvas.addEventListener("keydown", e => {
  const fleches = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
  if (vue !== "jeu" || $("confirmation").open || geste || (e.code !== "Space" && !fleches[e.key])) return;

  e.preventDefault();
  curseur ??= { x: W / 2, y: H / 2 };
  if (e.code === "Space") {
    preparerAudio();
    const segment = preparerGeste(selection);
    const travail = tampon(curseur.x, curseur.y, segment);
    bruiter(segment, travail, masque.isPointInPath(actif().chemin, curseur.x, curseur.y));
    $("indice").textContent = ETAPES[selection].aide;
    actualiserMesures();
    sauvegarder();
  } else {
    arreterSon();
    const [dx, dy] = fleches[e.key];
    curseur = { x: limite(curseur.x + dx * 8, 0, W), y: limite(curseur.y + dy * 8, 0, H) };
  }
  demanderImage();
});

window.addEventListener("keyup", e => {
  if (e.code === "Space" && !geste) arreterSon();
});

canvas.addEventListener("blur", () => {
  if (!geste) {
    curseur = null;
    arreterSon();
    demanderImage();
  }
});

function bouton(texte, action) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texte;
  b.addEventListener("click", action);
  return b;
}

function actualiserMesures(tous = false) {
  const mesure = mesurer(actif());
  $("proprete").value = mesure.proprete;
  $("pourcentage").textContent = `${mesure.proprete} %`;

  for (const li of $("etapes").children) {
    const ok = mesure.etapes[li.dataset.etape];
    li.classList.toggle("validee", ok);
    li.firstElementChild.textContent = ok ? "✓" : "";
    li.setAttribute("aria-label", `${ETAPES[li.dataset.etape].nom}, ${ok ? "terminé" : "à faire"}`);
  }

  [...$("objets").children].forEach((b, i) => {
    const actifIci = i === etat.actif;
    b.setAttribute("aria-pressed", String(actifIci));
    if (!actifIci && !tous) return;
    const resultat = actifIci ? mesure : mesurer(etat.objets[i]);
    b.lastElementChild.textContent = resultat.fini ? "✓ Terminé" : `${resultat.proprete} % propre`;
  });
}

function choisirObjet(index, enregistrer = true) {
  terminerGeste();
  arreterSon();
  curseur = null;
  etat.actif = index;
  $("nom-objet").textContent = actif().definition.nom;

  $("etapes").replaceChildren(...actif().definition.etapes.map(outil => {
    const li = document.createElement("li");
    li.dataset.etape = outil;
    const coche = document.createElement("span");
    coche.className = "pastille";
    coche.setAttribute("aria-hidden", "true");
    const nom = document.createElement("span");
    nom.textContent = ETAPES[outil].nom;
    li.append(coche, nom);
    return li;
  }));

  actualiserMesures(true);
  if (enregistrer) sauvegarder();
  demanderImage();
}

function choisirOutil(outil) {
  terminerGeste();
  arreterSon();
  selection = outil;
  for (const b of $("outils").children) {
    b.setAttribute("aria-pressed", String(b.dataset.outil === outil));
    const article = MATERIEL[b.dataset.outil][etat.equipes[b.dataset.outil]];
    b.title = article.nom;
    b.setAttribute("aria-label", `${ETAPES[b.dataset.outil].nom}, ${article.nom}`);
  }
  $("indice").textContent = ETAPES[outil].aide;
  demanderImage();
}

function afficherJeu() {
  $("numero").textContent = `Commande ${etat.numero + 1}`;
  $("client").textContent = commande(etat.numero).client;
  $("objets").hidden = etat.objets.length < 2;
  $("objets").replaceChildren(...etat.objets.map((objet, i) => {
    const b = bouton(objet.definition.nom, () => choisirObjet(i));
    b.append(document.createElement("span"));
    return b;
  }));
  choisirObjet(etat.actif, false);
  choisirOutil(selection);
  dimensionner();
}

function ligne(titre, details, action) {
  const row = document.createElement("article");
  row.className = "ligne";
  const texte = document.createElement("div");
  const h3 = document.createElement("h3");
  const p = document.createElement("p");
  h3.textContent = titre;
  p.textContent = details;
  texte.append(h3, p);
  row.append(texte);
  if (action) row.append(action);
  return row;
}

function afficherBilan() {
  const { satisfaction, accepte, objets, pieces, prime } = evaluerCommande();
  const verdict = accepte ? "Commande acceptée" : "Commande refusée";
  $("satisfaction").textContent = `${commande(etat.numero).client} · Satisfaction ${satisfaction} % · ${verdict}`;
  $("bilan").replaceChildren(...objets.map((resultat, i) => {
    const details = resultat.problemes.join(" · ") || "Aucun résidu notable";
    return ligne(
      `${etat.objets[i].definition.nom} · ${resultat.note}/100`,
      resultat.admissible ? details : `${details} · Objet insuffisant`
    );
  }));
  $("recompense").textContent = `${pieces} ${pieces === 1 ? "pièce gagnée" : "pièces gagnées"}${
    prime ? `, dont ${prime} pour l’ordre conseillé.` : "."
  }`;
}

function afficherMagasin() {
  const articles = OUTILS.flatMap(outil => MATERIEL[outil].map((article, index) => {
    const possede = etat.possedes[outil].includes(index);
    const equipe = etat.equipes[outil] === index;
    const action = bouton(equipe ? "Équipé" : possede ? "Équiper" : "Acheter",
      () => acheterOuEquiper(outil, index));
    action.dataset.famille = outil;
    action.disabled = equipe || (!possede && etat.solde < article.prix);
    action.setAttribute("aria-label", `${action.textContent} ${article.nom}`);
    const prix = article.prix ? `${article.prix} pièces` : "Inclus";
    return ligne(article.nom, `${prix} · ${article.gain}`, action);
  }));
  $("articles").replaceChildren(...articles);
}

function changerVue(ecran, focus = true) {
  terminerGeste();
  arreterSon();
  vue = ecran;
  for (const id of ["jeu", "resultat", "magasin"]) $(id).hidden = id !== ecran;
  $("solde").textContent = etat.solde;

  if (ecran === "jeu") {
    afficherJeu();
    if (focus) canvas.focus();
  } else if (ecran === "resultat") {
    afficherBilan();
    if (focus) $("titre-resultat").focus();
  } else {
    $("fermer-magasin").textContent = retourMagasin === "jeu" ? "Reprendre le nettoyage" : "Revenir au bilan";
    afficherMagasin();
    if (focus) $("titre-magasin").focus();
  }
}

function acheterOuEquiper(outil, index) {
  if (vue !== "magasin" || etat.equipes[outil] === index) return;

  const article = MATERIEL[outil][index];
  const possede = etat.possedes[outil].includes(index);
  if (!possede) {
    if (etat.solde < article.prix) return;
    etat.solde -= article.prix;
    etat.possedes[outil].push(index);
  }
  etat.equipes[outil] = index;
  sauvegarder();

  $("solde").textContent = etat.solde;
  $("message-magasin").textContent = possede
    ? `${article.nom} équipé.`
    : `${article.nom} acheté et équipé pour ${article.prix} pièces.`;
  afficherMagasin();
  const prochain = $("articles").querySelector(`button[data-famille="${outil}"]:not(:disabled)`);
  (prochain || $("fermer-magasin")).focus();
}

function ouvrirMagasin(e) {
  retourMagasin = vue;
  declencheurMagasin = e.currentTarget;
  $("message-magasin").textContent = "";
  changerVue("magasin");
}

$("magasin-jeu").addEventListener("click", ouvrirMagasin);
$("ouvrir-magasin").addEventListener("click", ouvrirMagasin);
$("fermer-magasin").addEventListener("click", () => {
  changerVue(retourMagasin, false);
  declencheurMagasin?.focus();
});

function livrer() {
  if (etat.livree) return;
  terminerGeste();
  const { pieces } = evaluerCommande();
  etat.livree = true;
  etat.solde += pieces;
  sauvegarder();
  if ($("confirmation").open) $("confirmation").close();
  changerVue("resultat");
}

$("livrer").addEventListener("click", () => {
  if (etat.livree) return;
  terminerGeste();
  arreterSon();
  const evaluation = evaluerCommande();
  const alertes = [];

  evaluation.objets.forEach((mesure, i) => {
    const objet = etat.objets[i];
    const textes = [...mesure.problemes];
    if (!mesure.fini) {
      const restantes = objet.definition.etapes.filter(outil => !mesure.etapes[outil]);
      textes.push(`Étapes conseillées restantes : ${restantes.map(outil => ETAPES[outil].nom).join(", ")}`);
    }
    if (!mesure.admissible) textes.push("Cet objet empêche l’acceptation");
    if (textes.length) alertes.push(`${objet.definition.nom} · ${textes.join(" · ")}`);
  });

  if (!evaluation.accepte) alertes.push("Le résultat actuel ne rapporte aucune pièce.");
  if (!alertes.length) {
    livrer();
    return;
  }

  $("problemes").replaceChildren(...alertes.map(texte => {
    const li = document.createElement("li");
    li.textContent = texte;
    return li;
  }));
  $("confirmation").showModal();
});

$("reprendre").addEventListener("click", () => $("confirmation").close());
$("confirmer").addEventListener("click", livrer);

$("suivante").addEventListener("click", () => {
  if (!etat.livree) return;
  etat.numero++;
  etat.objets = creerObjets(etat.numero);
  etat.actif = 0;
  etat.livree = false;
  selection = actif().definition.etapes[0];
  sauvegarder();
  changerVue("jeu");
});

for (const outil of OUTILS) {
  const b = bouton(ETAPES[outil].nom, () => choisirOutil(outil));
  b.dataset.outil = outil;
  const icone = document.createElement("span");
  icone.className = "icone";
  icone.textContent = ETAPES[outil].icone;
  icone.setAttribute("aria-hidden", "true");
  b.prepend(icone);
  $("outils").append(b);
}

selection = actif().definition.etapes[0];
afficherSon();
new ResizeObserver(dimensionner).observe(canvas);
window.addEventListener("resize", dimensionner);
changerVue(etat.livree ? "resultat" : "jeu", false);

// La fluidité tactile et le rendu sonore restent à vérifier sur ton téléphone.
// Réglages des outils. Le premier nombre correspond au matériel de départ.
const AJUSTEMENTS_OUTILS = {
  aspirer: { forces: [.46, .62], rayons: [27, 38] },
  frotter: { forces: [.32, .43], rayons: [25, 32] },
  secher:  { forces: [.36, .51], rayons: [29, 41] }
};

for (const [outil, reglages] of Object.entries(AJUSTEMENTS_OUTILS)) {
  MATERIEL[outil].forEach((article, i) => {
    article.force = reglages.forces[i];
    article.rayon = reglages.rayons[i];
  });
}

MATERIEL.aspirer[0].gain = "Buse de 27 px pour retirer les débris.";
MATERIEL.frotter[0].gain = "Brosse de 25 px, efficace même sans produit.";
MATERIEL.frotter[1].gain = "Brosse de 32 px, plus efficace sur les tissus fragiles.";
MATERIEL.secher[0].gain = "Rayon de séchage de 29 px.";
ETAPES.aspirer.aide = "Aspire les grains foncés. Une surface sans débris est déjà dépoussiérée.";
ETAPES.frotter.aide = "Frotte les taches brunes. Une passe les éclaircit, le produit accélère le travail.";
ETAPES.secher.aide = "Sèche les zones bleues. Elles apparaissent après avoir essuyé la mousse.";

// L’aspirateur et le séchoir produisent un souffle continu.
// La brosse produit des coups courts. Le spray et le chiffon ont leurs propres sons.
let dernierBruit = -Infinity;
let minuterieSouffle;

bruiter = function (segment, travail, dedans) {
  if (!dedans) {
    arreterSon();
    segment.sprayJoue = false;
    return;
  }
  if (!sonActif || audio?.state !== "running" || travail <= .005) return;

  const outil = segment.outil;
  const ameliore = segment.index === 1;
  const temps = audio.currentTime;
  const souffle = outil === "aspirer" || outil === "secher";

  if (souffle) {
    clearTimeout(minuterieSouffle);
    minuterieSouffle = setTimeout(arreterSon, 135);
    if (voix) return;
  } else {
    if (outil === "produit" && segment.sprayJoue) return;
    if (outil !== "produit" && temps - dernierBruit < .095) return;
    if (outil === "produit") segment.sprayJoue = true;
    dernierBruit = temps;
  }

  const profils = {
    aspirer: { filtre: "lowpass", frequence: ameliore ? 490 : 360, niveau: .20 },
    produit: { filtre: "highpass", frequence: ameliore ? 4100 : 2450, niveau: .24, duree: ameliore ? .23 : .12 },
    frotter: { filtre: "bandpass", frequence: ameliore ? 1450 : 980, niveau: .36, duree: .075 },
    rincer:  { filtre: "bandpass", frequence: ameliore ? 350 : 540, niveau: .29, duree: .14 },
    secher:  { filtre: "bandpass", frequence: ameliore ? 1900 : 1250, niveau: .22 }
  };
  const profil = profils[outil];
  const source = audio.createBufferSource();
  const filtre = audio.createBiquadFilter();
  const volume = audio.createGain();

  source.buffer = bruit;
  source.loop = souffle;
  filtre.type = profil.filtre;
  filtre.frequency.value = profil.frequence;
  filtre.Q.value = outil === "frotter" ? 1.15 : .7;
  source.connect(filtre).connect(volume).connect(audio.destination);
  volume.gain.setValueAtTime(0, temps);
  volume.gain.linearRampToValueAtTime(profil.niveau, temps + .012);

  let moteur;
  let volumeMoteur;
  if (souffle) {
    moteur = audio.createOscillator();
    volumeMoteur = audio.createGain();
    moteur.type = outil === "aspirer" ? "triangle" : "sine";
    moteur.frequency.value = outil === "aspirer"
      ? (ameliore ? 105 : 82)
      : (ameliore ? 410 : 315);
    volumeMoteur.gain.value = outil === "aspirer" ? .19 : .055;
    moteur.connect(volumeMoteur).connect(volume);
    moteur.start(temps);
    voix = { source, volume };
  } else {
    if (outil === "rincer") {
      filtre.frequency.exponentialRampToValueAtTime(180, temps + profil.duree);
    }
    volume.gain.exponentialRampToValueAtTime(.001, temps + profil.duree);
    source.stop(temps + profil.duree + .01);
  }

  source.onended = () => {
    if (moteur) {
      moteur.stop();
      moteur.disconnect();
      volumeMoteur.disconnect();
    }
    source.disconnect();
    filtre.disconnect();
    volume.disconnect();
  };

  source.start(temps, Math.random() * .75);
};

// Des détails propres à chaque matière, intégrés au décor mis en cache.
const fondOriginal = fondObjet;
const decorsRetouches = new WeakSet();

fondObjet = function (objet) {
  const support = fondOriginal(objet);
  if (decorsRetouches.has(support)) return support;

  const g = support.getContext("2d");
  g.save();
  g.clip(objet.chemin);

  if (objet.id === "paillasson") {
    // Bordure de caoutchouc et rangées de fibres épaisses.
    g.lineWidth = 12;
    g.strokeStyle = "#4d3b31";
    g.stroke(objet.chemin);
    for (let x = 95; x < 309; x += 8) {
      trait(g, [[x,102],[x + 3,108],[x,115]], "#fff0bc75", 1.4);
      trait(g, [[x,185],[x + 3,191],[x,198]], "#fff0bc75", 1.4);
    }
  } else if (objet.id === "coussin") {
    // Reflet sur le bombé et passepoil aux quatre coins.
    ellipse(g, 191, 111, 58, 18, "#fff3dc28");
    for (const [x, y] of [[106,79], [293,79], [106,220], [293,220]]) {
      ellipse(g, x, y, 4, 4, "#ffe8d2ba");
    }
  } else if (objet.id === "doudou") {
    // Petit foulard cousu sous le visage.
    trait(g, [[162,107],[188,117],[214,117],[239,107]], "#615682", 8);
    trait(g, [[201,118],[211,136],[205,150]], "#615682", 10);
    ellipse(g, 200, 118, 7, 5, "#8675aa");
  } else if (objet.id === "peluche") {
    // Coussinets brodés sur les pattes.
    for (const x of [141, 259]) {
      ellipse(g, x, 232, 10, 7, "#a85c50");
      for (const dx of [-8, 0, 8]) {
        ellipse(g, x + dx, 222, 2.8, 3.2, "#a85c50");
      }
    }
  }

  g.restore();

  if (objet.id === "tapis") {
    // Franges aux deux extrémités, en dehors de la surface nettoyable.
    for (let y = 69; y <= 232; y += 6) {
      trait(g, [[35,y],[28,y + 1],[24,y + 3]], "#d8bc86", 2);
      trait(g, [[365,y],[372,y + 1],[376,y + 3]], "#d8bc86", 2);
    }
  }

  decorsRetouches.add(support);
  return support;
};

const bilanOriginal = afficherBilan;
afficherBilan = function () {
  bilanOriginal();
  const suivante = commande(etat.numero + 1).objets.map(id => OBJETS[id].nom);
  $("recompense").textContent += ` Prochaine commande : ${suivante.join(", ")}.`;
};

if (vue === "jeu") {
  choisirOutil(selection);
  demanderImage();
} else if (vue === "resultat") {
  afficherBilan();
} else {
  afficherMagasin();
}
// ===== Bruitages tenus, nouveaux objets et progression sur 100 commandes =====

const TOTAL_COMMANDES = 100;
const CLE_PARCOURS = "a-neuf-atelier-parcours-100";
const commandePrecedente = commande;
const pinceauPrecedent = peindre;
const dessinPrecedent = fondObjet;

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

// Mémorise le premier niveau à utiliser le nouveau parcours.
// Les commandes déjà commencées gardent leurs anciennes données.
const numeroAvantExtension = etat.numero;
const departArchive = lire(CLE_PARCOURS);
const departExtension = departArchive !== null && /^\d+$/.test(departArchive)
  ? Number(departArchive)
  : Math.min(TOTAL_COMMANDES, Math.max(6, numeroAvantExtension + 1));

for (const [id, definition] of Object.entries(NOUVEAUX_OBJETS)) {
  OBJETS[id] = definition;
  chemins[id] = new Path2D(definition.silhouette);
}

const anciensObjets = ["paillasson", "coussin", "tapis", "doudou", "peluche"];
const nouveauxObjets = ["gant", "bonnet", "sac", "chausson", "trousse"];
const clientsExtension = ["Lou", "Sacha", "Nora", "Yanis", "Romane", "Éli", "Maël", "Iris"];

// L’ancien générateur doit retrouver son catalogue d’origine sur les anciennes commandes.
function ancienneCommande(numero) {
  if (numero < COMMANDES.length) return commandePrecedente(numero);

  const rand = hasard(numero * 431 + 17);
  const clients = ["Sam", "Nina", "Robin", "Léa", "Amir", "Zoé"];
  const candidats = [...anciensObjets];
  const taille = 2 + Math.floor(rand() * 2);
  const objets = Array.from({ length: taille }, () =>
    candidats.splice(Math.floor(rand() * candidats.length), 1)[0]
  );

  return { client: clients[numero % clients.length], objets, prix: 12 + taille * 7 };
}

commande = function (numero) {
  if (numero < departExtension || numero >= TOTAL_COMMANDES) {
    return ancienneCommande(numero);
  }

  const rang = numero - departExtension;
  const rand = hasard(numero * 607 + 41);
  const vedette = nouveauxObjets[rang % nouveauxObjets.length];
  const taille = numero < 24 ? 2 : numero < 60 ? 3 : 4;
  const objets = [
    vedette,
    anciensObjets[(rang + Math.floor(rang / 5)) % anciensObjets.length]
  ];
  const restants = [...anciensObjets, ...nouveauxObjets]
    .filter(id => !objets.includes(id));

  while (objets.length < taille) {
    objets.push(restants.splice(Math.floor(rand() * restants.length), 1)[0]);
  }

  return {
    client: clientsExtension[rang % clientsExtension.length],
    objets,
    prix: 12 + taille * 7 + Math.floor(numero / 10) * 2
  };
};

ecrire(CLE_PARCOURS, String(departExtension));

// Recharge la sauvegarde une fois les nouvelles formes disponibles.
const partieEtendue = restaurer();
if (partieEtendue) etat = partieEtendue;

// Une seule voix joue pendant l’appui. Chaque outil a son propre timbre.
// La valeur de « travail » n’interrompt plus le son.
const preparerAudioPrecedent = preparerAudio;
let boucleAudio;

function reglageBruit(segment) {
  const premium = segment.index === 1;
  switch (segment.outil) {
    case "aspirer":
      return { type: "lowpass", coupe: 460, ton: premium ? 105 : 82, volume: .22 };
    case "produit":
      return { type: "highpass", coupe: premium ? 3850 : 2250, ton: 0, volume: .21 };
    case "frotter":
      return { type: "bandpass", coupe: premium ? 1500 : 1020, ton: 0, volume: .30, rythme: 12 };
    case "rincer":
      return { type: "bandpass", coupe: premium ? 380 : 620, ton: 0, volume: .26, rythme: 4 };
    case "secher":
      return { type: "bandpass", coupe: premium ? 1800 : 1100, ton: premium ? 390 : 300, volume: .19 };
  }
}

function eteindreBoucle() {
  if (!boucleAudio) return;

  const ancienne = boucleAudio;
  boucleAudio = null;
  const temps = audio.currentTime;
  ancienne.sortie.gain.cancelScheduledValues(temps);
  ancienne.sortie.gain.setTargetAtTime(0, temps, .012);
  for (const source of ancienne.sources) source.stop(temps + .065);
}

arreterSon = eteindreBoucle;

bruiter = function (segment, travail, dedans) {
  if (!dedans || !sonActif || document.hidden) {
    eteindreBoucle();
    return;
  }
  if (audio?.state !== "running" || boucleAudio?.segment === segment) return;

  eteindreBoucle();
  const profil = reglageBruit(segment);
  const temps = audio.currentTime;
  const source = audio.createBufferSource();
  const filtre = audio.createBiquadFilter();
  const texture = audio.createGain();
  const sortie = audio.createGain();
  const sources = [source];
  const noeuds = [source, filtre, texture, sortie];

  source.buffer = bruit;
  source.loop = true;
  filtre.type = profil.type;
  filtre.frequency.value = profil.coupe;
  filtre.Q.value = segment.outil === "frotter" ? 1.15 : .65;
  texture.gain.value = profil.rythme ? .62 : 1;
  sortie.gain.setValueAtTime(0, temps);
  sortie.gain.linearRampToValueAtTime(profil.volume, temps + .035);
  source.connect(filtre).connect(texture).connect(sortie).connect(audio.destination);

  if (profil.ton) {
    const moteur = audio.createOscillator();
    const niveau = audio.createGain();
    moteur.type = segment.outil === "aspirer" ? "triangle" : "sine";
    moteur.frequency.value = profil.ton;
    niveau.gain.value = segment.outil === "aspirer" ? .16 : .055;
    moteur.connect(niveau).connect(sortie);
    sources.push(moteur);
    noeuds.push(moteur, niveau);
  }

  if (profil.rythme) {
    const oscillation = audio.createOscillator();
    const profondeur = audio.createGain();
    oscillation.frequency.value = profil.rythme;
    profondeur.gain.value = .32;
    oscillation.connect(profondeur).connect(texture.gain);
    sources.push(oscillation);
    noeuds.push(oscillation, profondeur);
  }

  source.onended = () => {
    for (const noeud of noeuds) noeud.disconnect();
  };

  boucleAudio = { segment, sources, sortie };
  for (const entree of sources) entree.start(temps);
};

preparerAudio = function () {
  preparerAudioPrecedent();
  if (!sonActif || audio?.state !== "suspended") return;

  // Le premier appui peut arriver avant la fin du déverrouillage audio.
  audio.resume().then(() => {
    if (!geste || vue !== "jeu") return;
    const { x, y } = geste.dernier;
    bruiter(geste, 0, masque.isPointInPath(geste.objet.chemin, x, y));
  }).catch(() => {});
};

canvas.addEventListener("pointermove", e => {
  if (geste?.id !== e.pointerId) return;
  const rect = canvas.getBoundingClientRect();
  const dansCanvas = e.clientX >= rect.left && e.clientX <= rect.right &&
    e.clientY >= rect.top && e.clientY <= rect.bottom;

  if (!dansCanvas) eteindreBoucle();
}, { passive: true });

canvas.addEventListener("pointercancel", eteindreBoucle);
canvas.addEventListener("lostpointercapture", eteindreBoucle);

// Décors mis en cache. Les motifs restent visibles à mesure que la saleté disparaît.
const decorsExtension = new WeakSet();

fondObjet = function (objet) {
  const support = dessinPrecedent(objet);
  if (!NOUVEAUX_OBJETS[objet.id] || decorsExtension.has(support)) return support;

  const g = support.getContext("2d");
  g.save();
  g.clip(objet.chemin);

  switch (objet.id) {
    case "gant":
      g.fillStyle = "#36546d";
      g.fillRect(130, 221, 110, 39);
      for (let x = 145; x < 234; x += 8) {
        trait(g, [[x,226],[x,256]], "#a9c5d2", 1.3);
      }
      trait(g, [[147,132],[171,151],[205,155],[239,140]], "#c5e1e9", 2);
      break;

    case "bonnet":
      ellipse(g, 194, 48, 24, 21, "#e39caa");
      for (let x = 100; x < 310; x += 10) {
        trait(g, [[191,66],[(x + 191) / 2,100],[x,183]], "#ffe0e155", 2.2);
      }
      g.fillStyle = "#75405e";
      g.fillRect(88, 182, 232, 44);
      for (let x = 102; x < 309; x += 7) {
        trait(g, [[x,188],[x,217]], "#e1a4b67a", 1.5);
      }
      break;

    case "sac":
      g.fillStyle = "#80582e";
      g.fill(new Path2D("M127 157 Q127 144 145 144 H257 Q274 145 275 163 V219 Q274 233 255 233 H143 Q126 232 126 215 Z"));
      trait(g, [[133,160],[263,160]], "#fbe0a4", 3);
      trait(g, [[242,160],[242,173]], "#fbe0a4", 3);
      g.fillStyle = "#f4d38b";
      g.fillRect(179, 104, 43, 20);
      trait(g, [[189,112],[211,112]], "#8c5a35", 2);
      break;

    case "chausson":
      ellipse(g, 233, 125, 51, 30, "#6a496e");
      ellipse(g, 233, 131, 41, 22, "#e0bddd");
      trait(g, [[72,213],[115,225],[200,227],[285,216],[321,199]], "#594664", 8);
      for (const x of [126, 145, 164]) {
        trait(g, [[x-5,184],[x,176],[x+5,184],[x,191],[x-5,184]], "#f4d8e9", 1.6);
      }
      break;

    case "trousse":
      trait(g, [[73,127],[171,119],[282,113],[317,131]], "#324c46", 8);
      g.setLineDash([2, 4]);
      trait(g, [[73,127],[171,119],[282,113],[317,131]], "#ffe3ac", 2);
      g.setLineDash([]);
      trait(g, [[277,114],[291,132]], "#ffe3ac", 4);
      g.fillStyle = "#e9c99c";
      g.fillRect(173, 166, 52, 23);
      trait(g, [[185,177],[213,177]], "#5c6354", 2);
      break;
  }

  g.restore();
  decorsExtension.add(support);
  return support;
};

// Chaque amélioration reprend sa couleur et sa silhouette dans l’atelier.
const MATERIEL_PREMIUM = {
  aspirer: { couleur: "#365f77", dessin: "M-14 3 H14 V10 H-14 Z M-5 -13 H5 V3 H-5 Z" },
  produit: { couleur: "#83528e", dessin: "M-8 -5 H8 V13 H-8 Z M-4 -11 H8 V-5 H-4 Z M8 -11 H13 V-8 H8 Z" },
  frotter: { couleur: "#b86b36", dessin: "M-13 -6 Q0 -15 13 -6 V3 H-13 Z M-11 3 H-8 V10 H-11 Z M-3 3 H0 V10 H-3 Z M5 3 H8 V10 H5 Z" },
  rincer: { couleur: "#39775c", dessin: "M-14 -7 L8 -11 L14 7 L-8 12 Z M-9 -4 L6 -7 L10 3 L-5 7 Z" },
  secher: { couleur: "#9b5348", dessin: "M-14 -8 H6 Q13 -8 13 0 Q13 7 6 7 H4 V15 H-3 V7 H-14 Z" }
};

function iconeMagasin(outil) {
  const { couleur, dessin } = MATERIEL_PREMIUM[outil];
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const path = document.createElementNS(ns, "path");
  svg.setAttribute("viewBox", "-18 -18 36 36");
  svg.setAttribute("width", "38");
  svg.setAttribute("height", "38");
  svg.setAttribute("aria-hidden", "true");
  svg.style.flex = "0 0 38px";
  path.setAttribute("d", dessin);
  path.setAttribute("fill", couleur);
  path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  return svg;
}

const magasinAvantIcones = afficherMagasin;
afficherMagasin = function () {
  magasinAvantIcones();

  for (const ligne of $("articles").children) {
    const action = ligne.querySelector("button");
    const outil = action.dataset.famille;
    const titre = ligne.querySelector("h3").textContent;
    if (titre === MATERIEL[outil][1].nom) ligne.prepend(iconeMagasin(outil));
  }
};

peindre = function (temps) {
  pinceauPrecedent(temps);
  if (vue !== "jeu" || !curseur || etat.equipes[selection] !== 1) return;

  const { couleur, dessin } = MATERIEL_PREMIUM[selection];
  const x = limite(curseur.x + 27, 16, W - 16);
  const y = limite(curseur.y - 27, 16, H - 16);
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, 0, 15, 15, "#fffaf0ed");
  ctx.fillStyle = couleur;
  ctx.fill(new Path2D(dessin), "evenodd");
  ctx.restore();
};

const bilanAvantExtension = afficherBilan;
afficherBilan = function () {
  bilanAvantExtension();

  // Remplace l’ancien aperçu pour maîtriser le texte de la dernière commande.
  $("recompense").textContent = $("recompense").textContent
    .split(" Prochaine commande :")[0];

  const fini = etat.numero >= TOTAL_COMMANDES - 1;
  $("suivante").hidden = fini;

  if (fini) {
    $("recompense").textContent += " Parcours terminé.";
  } else {
    const noms = commande(etat.numero + 1).objets.map(id => OBJETS[id].nom);
    $("recompense").textContent += ` Prochaine commande : ${noms.join(", ")}.`;
  }
};

$("suivante").addEventListener("click", e => {
  if (etat.numero >= TOTAL_COMMANDES - 1) e.stopImmediatePropagation();
}, true);

const jeuAvantCompteur = afficherJeu;
afficherJeu = function () {
  jeuAvantCompteur();
  if (etat.numero < TOTAL_COMMANDES) {
    $("numero").textContent = `Commande ${etat.numero + 1} / ${TOTAL_COMMANDES}`;
  }
};

selection = actif().definition.etapes[0];
changerVue(etat.livree ? "resultat" : "jeu", false);
// ===== Outils dessinés en 2D et jet du nettoyeur haute pression =====

MATERIEL.rincer[1].nom = "Nettoyeur haute pression";
MATERIEL.rincer[1].gain = "Lance de 29 px. Retire la mousse et humidifie le tissu traité.";

const silhouettesOutils = {
  chiffon: {
    tissu: "M-24 3 C-20-10-12-17-1-15 C8-17 19-9 24-4 C19 2 24 6 22 13 C16 22 7 11 1 17 C-6 22-13 12-22 14 C-26 13-27 8-24 3 Z"
  },
  spray: {
    bouteille: "M-14 3 C-13-3-7-2-6-8 L4-8 C6-2 12 0 15 7 L18 22 Q19 28 11 29 H-10 Q-18 29-17 21 Z",
    tete: "M-8-8 L-9-13 Q-9-20-1-21 L16-21 Q23-21 25-16 L24-12 H10 Q4-12 3-8 Z",
    gachette: "M12-13 Q10-7 6-3 Q10-3 15-8 L18-13 Z"
  },
  brosse: {
    poignee: "M-28 1 C-29-4-25-10-17-12 C-10-14 2-13 10-10 L24-9 Q30-8 29-4 Q28 0 23 0 L13-1 Q7 7-5 8 L-21 7 Q-27 6-28 1 Z"
  },
  aspirateur: {
    buse: "M-27 5 Q-26-1-18-4 L-5-7 L-2-14 Q1-19 7-17 L18-11 Q22-8 19-4 L14 1 Q23 3 26 9 L26 13 Q24 17 18 17 L-20 15 Q-27 14-27 9 Z"
  },
  sechoir: {
    coque: "M-26-11 L-15-13 Q-4-19 10-16 Q21-14 22-5 Q22 3 13 6 L8 7 L6 24 Q4 27-2 25 L-9 23 Q-12 22-11 17 L-7 7 Q-12 5-15 0 L-26 0 Z"
  },
  lance: {
    poignee: "M-29 1 Q-30-5-24-9 L-9-11 Q-3-12 0-7 L3-3 L-1 4 L-8 6 L-12 19 Q-14 22-19 20 L-25 16 L-20 4 Z",
    garde: "M-8 3 Q4 9-5 16 L-12 16 L-11 12 Q-4 12-6 8 L-10 7 Z"
  }
};

const pathsOutils = Object.fromEntries(
  Object.entries(silhouettesOutils).map(([outil, formes]) => [
    outil, Object.fromEntries(
      Object.entries(formes).map(([nom, dessin]) => [nom, new Path2D(dessin)])
    )
  ])
);

function paletteOutil(g, x, y, teintes) {
  const gradient = g.createLinearGradient(0, x, 0, y);
  teintes.forEach((couleur, i) => gradient.addColorStop(i / (teintes.length - 1), couleur));
  return gradient;
}

function peindreFormeOutil(g, chemin, couleur, bord = "#26383a") {
  g.fillStyle = couleur;
  g.fill(chemin);
  g.lineWidth = 1.15;
  g.strokeStyle = bord;
  g.stroke(chemin);
}

function dessinerOutil(g, outil, premium, x, y, echelle = 1, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(echelle, echelle);

  if (outil === "rincer" && premium) {
    // Lance en métal, raccord et corps moulé de la poignée.
    trait(g, [[-26,15],[-32,24],[-41,26]], "#273637", 4);
    trait(g, [[-2,-5],[26,-7],[35,-8]], "#2b373a", 5);
    trait(g, [[0,-6],[26,-8],[34,-9]], "#acb8b8", 1.5);
    ellipse(g, 33, -8, 4, 3.2, "#e5ba59");
    peindreFormeOutil(g, pathsOutils.lance.poignee,
      paletteOutil(g, -12, 21, ["#f3d16a", "#c79b33", "#655022"]));
    peindreFormeOutil(g, pathsOutils.lance.garde, "#36474b");
    trait(g, [[-8,5],[-5,9],[-8,10]], "#e8c66c", 2);
    for (let i = 0; i < 3; i++) {
      trait(g, [[-22+i*2,9+i*2],[-16+i*2,12+i*2]], "#493a25", 1.1);
    }
  } else if (outil === "rincer") {
    const tissu = pathsOutils.chiffon.tissu;
    peindreFormeOutil(g, tissu,
      paletteOutil(g, -16, 19, ["#f9dfae", "#d9ad72", "#a57a4c"]), "#765c45");
    g.save();
    g.clip(tissu);
    trait(g, [[-23,5],[-12,0],[-3,5],[5,4],[12,-1],[23,1]], "#8b623d76", 3);
    trait(g, [[-17,-2],[-6,-9],[3,-7],[10,-3]], "#fff4d0b0", 2);
    trait(g, [[-9,11],[-1,8],[6,9],[17,14]], "#fff4d083", 1.5);
    for (let i = -20; i < 23; i += 3) {
      trait(g, [[i,-16],[i+8,18]], "#754d391b", .55);
    }
    g.restore();
  } else if (outil === "produit") {
    const p = pathsOutils.spray;
    peindreFormeOutil(g, p.bouteille,
      paletteOutil(g, -7, 29, premium
        ? ["#faf1ff", "#cfb3e1", "#ebd9f2"]
        : ["#f7ffeb", "#a4c894", "#d6ebae"]));
    g.save();
    g.clip(p.bouteille);
    g.fillStyle = premium ? "#8d61af73" : "#6e9a4f73";
    g.fill(new Path2D("M-18 13 Q-9 10 0 13 Q9 16 19 13 V30 H-18 Z"));
    trait(g, [[-9,3],[-12,10],[-13,21]], "#ffffffb5", 2.8);
    trait(g, [[-9,22],[10,22]], "#fffaf0a0", 4);
    g.restore();
    peindreFormeOutil(g, p.tete, premium ? "#704d83" : "#426956");
    peindreFormeOutil(g, p.gachette, premium ? "#d0a6de" : "#b9d584");
    trait(g, [[21,-17],[25,-16]], "#e5ebe6", 2);
  } else if (outil === "frotter") {
    for (let x = -24; x <= 8; x += 2.5) {
      const profondeur = 12 + Math.cos(x * .52) * 2;
      trait(g, [[x,3],[x-1,profondeur],[x+.6,profondeur+3]],
        Math.round(x) % 2 ? "#715843" : "#bda176", 1.6);
    }
    peindreFormeOutil(g, pathsOutils.brosse.poignee,
      paletteOutil(g, -13, 8, premium
        ? ["#f5ba75", "#b86b36", "#764326"]
        : ["#edcb90", "#bb8b55", "#866041"]));
    trait(g, [[-22,-4],[-14,-8],[-1,-8],[7,-6]], "#fff0c088", 1.6);
  } else if (outil === "aspirer") {
    trait(g, [[12,-12],[21,-21],[29,-28]], "#354649", 9);
    trait(g, [[12,-13],[21,-22],[29,-29]], "#839da2", 2);
    peindreFormeOutil(g, pathsOutils.aspirateur.buse,
      paletteOutil(g, -17, 16, premium
        ? ["#92bdce", "#527c91", "#263f4c"]
        : ["#a0b7ad", "#5d776f", "#344a4b"]));
    trait(g, [[-23,11],[-8,12],[9,13],[22,12]], "#1b2d32", 3);
    trait(g, [[-19,4],[-8,1],[9,1],[19,5]], "#d3eaed85", 1.6);
  } else if (outil === "secher") {
    peindreFormeOutil(g, pathsOutils.sechoir.coque,
      paletteOutil(g, -16, 26, premium
        ? ["#e6a492", "#b46a57", "#733f39"]
        : ["#a6bdc2", "#718991", "#40525b"]));
    trait(g, [[-25,-10],[-25,-2]], "#34474d", 3);
    ellipse(g, 13, -5, 5, 5, "#4b5455");
    for (let i = -2; i <= 2; i += 2) {
      trait(g, [[11+i,-8],[11+i,-2]], "#b2c4c0", .8);
    }
    trait(g, [[-5,10],[-3,15]], "#f0d7ae", 2);
  }

  g.restore();
}

function dessinerJet(g, cible, temps) {
  const origineX = cible.x - 42;
  const origineY = cible.y + 35;

  const filet = g.createLinearGradient(origineX, origineY, cible.x, cible.y);
  filet.addColorStop(0, "#f7fffff2");
  filet.addColorStop(.55, "#a9eaffdc");
  filet.addColorStop(1, "#e8fcff35");
  trait(g, [[origineX,origineY],[cible.x,cible.y]], filet, 2.7);

  for (let i = 0; i < 22; i++) {
    const avance = (temps / (130 + i * 4) + i * .38197) % 1;
    const ecart = Math.sin(i * 6.37) * avance * 7;
    const x = origineX + (cible.x - origineX) * avance + ecart;
    const y = origineY + (cible.y - origineY) * avance + ecart * .65;
    ellipse(g, x, y, 1.2, .65, "#f1fdffe3");
  }

  for (let i = 0; i < 8; i++) {
    const avance = (temps / 190 + i / 8) % 1;
    const angle = i * 2.4;
    const rayon = 3 + avance * 12;
    ellipse(g, cible.x + Math.cos(angle) * rayon,
      cible.y + Math.sin(angle) * rayon * .57,
      1.6 - avance, 1.1 - avance * .55,
      `rgba(208,246,255,${.85 * (1-avance)})`);
  }
}

// Repart du rendu du jeu avec son cercle de visée.
// Le dessin détaillé prend la place du symbole géométrique.
peindre = function (temps) {
  pinceauPrecedent(temps);
  if (vue !== "jeu" || !curseur) return;

  const premium = etat.equipes[selection] === 1;
  const pression = selection === "rincer" && premium;
  const enContact = geste && masque.isPointInPath(actif().chemin, curseur.x, curseur.y);

  if (pression && enContact) {
    dessinerJet(ctx, curseur, temps);
    dessinerOutil(ctx, selection, true, curseur.x - 66, curseur.y + 55, 1, -.56);
    demanderImage();
  } else {
    const x = limite(curseur.x + 24, 27, W - 27);
    const y = limite(curseur.y - 25, 28, H - 29);
    dessinerOutil(ctx, selection, premium, x, y, .83, -.24);
  }
};

// Les illustrations du magasin utilisent les mêmes dessins que l’atelier.
afficherMagasin = function () {
  magasinAvantIcones();

  for (const ligne of $("articles").children) {
    const action = ligne.querySelector("button");
    const outil = action.dataset.famille;
    const titre = ligne.querySelector("h3").textContent;
    const premium = titre === MATERIEL[outil][1].nom;
    const visuel = document.createElement("canvas");
    visuel.width = 124;
    visuel.height = 96;
    visuel.setAttribute("aria-hidden", "true");
    Object.assign(visuel.style, {
      width: "62px",
      height: "48px",
      aspectRatio: "auto",
      flex: "0 0 62px",
      cursor: "default",
      touchAction: "auto",
      borderRadius: "8px",
      background: premium ? "#efe6d2" : "#f3eee1"
    });
    const mini = visuel.getContext("2d");
    mini.scale(2, 2);
    dessinerOutil(mini, outil, premium, 31, 24, .69, -.19);
    ligne.prepend(visuel);
  }
};

if (vue === "jeu") {
  choisirOutil(selection);
  demanderImage();
} else if (vue === "magasin") {
  afficherMagasin();
}
