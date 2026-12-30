// La surface nettoyable d'un objet : une grille de cellules de 5 × 5 px dans le repère
// 400 × 300 du prototype. Chaque cellule porte poussière, tache, mousse, eau.
// Les règles (tampon, mesurer) viennent du CodePen de Jack ; elles sont rendues
// paramétrables par la fiche de l'objet et sa matière.
import { limite, hasard, bruit2D } from "./util.js";
import { forme } from "./geometrie.js";
import { fiche as ficheObjet } from "./objets.js";
import { proprietes } from "./matieres.js";
import { variante } from "./variantes-salissure.js";
import { MARQUES_MAX } from "./instruments.js";
import "./salissures-niveaux.js"; // 0.8.0 : enregistre les versions plus sales de tous les objets (variantes)

export const W = 400;
export const H = 300;
export const MAILLE = 5;
export const COLS = W / MAILLE;
export const RANGS = H / MAILLE;
export const PAS = 4; // distance entre deux « tampons » d'un même trait
// 0.6.0 : quantité retirée par tampon. Avant, un seul passage suffisait quel que soit le matériel (la puissance ne se
// sentait pas) ; désormais la crasse épaisse demande plusieurs passages au matériel de base, moins au Pro, un à l'Expert.
export let INTENSITE = .2;
export const reglerIntensite = v => (INTENSITE = v);

// Intensité de la crasse de fond (0.5.0), réglable par fiche (champ `crasse`).
export const CRASSE = .62;

// 0.6.0 (audit de cohérence) : seuils resserrés ; « 100 % » n'est plus forcé quand les étapes sont validées.
export const SEUILS = { poussiere: .05, couverture: .62, taches: .05, mousse: .05, eau: .06 };
// En dessous de ce reste de taches, l'objet est considéré impeccable (au-dessus : « quelques taches oubliées »).
export const SEUIL_IMPECCABLE = .015;

// graine : identique pour une même commande => salissures reproductibles.
// varier : faux pour les commandes guidées (foyers exacts de la fiche).
// options (0.7.0) : { niveau } = niveau de boutique (1 à 5) : crasse plus épaisse à chaque niveau, ou variante
// de salissure enregistrée pour cet objet (src/domain/variantes-salissure.js).
export const CRASSE_PAR_NIVEAU = [1, 1, 1.12, 1.24, 1.36, 1.5];
export function creerSurface(id, graine, varier = true, options = {}) {
  const fiche = ficheObjet(id);
  const niveau = options.niveau ?? 1;
  const v = variante(id, niveau);
  const facteur = CRASSE_PAR_NIVEAU[niveau] ?? 1;
  const definition = {
    ...fiche,
    poussiere: v?.poussiere ?? fiche.poussiere,
    taches: v?.taches ?? fiche.taches,
    crasse: v?.crasse ?? (fiche.crasse ?? CRASSE) * facteur,
    // 0.8.0 : une variante peut aussi durcir la crasse (type, ténacité sans produit, résistance à la brosse)
    ...(v?.salete ? { salete: v.salete } : {}),
    ...(v?.tenacite != null ? { tenacite: v.tenacite } : {}),
    ...(v?.frottement != null ? { frottement: v.frottement } : {})
  };
  const props = proprietes(definition);
  const silhouette = forme(definition.silhouette);
  const rand = hasard(graine);
  const bruit = bruit2D(graine);

  const deplacer = foyers => foyers.map(([x, y, rayon, intensite]) => {
    if (!varier) return [x, y, rayon, intensite];
    const nx = x + (rand() - .5) * 55;
    const ny = y + (rand() - .5) * 45;
    const ok = silhouette.dans(nx, ny);
    return [ok ? nx : x, ok ? ny : y, rayon * (.92 + rand() * .4), intensite];
  });

  // 0.5.0 : foyers 15 % plus étendus (objets plus sales, avant/après plus spectaculaire)
  const agrandir = foyers => foyers.map(([x, y, r, i]) => [x, y, r * 1.15, i]);
  const grains = agrandir(deplacer(definition.poussiere));
  const marques = agrandir(deplacer(definition.taches));

  // Bords irréguliers : le rayon effectif ondule avec un bruit lissé.
  const concentration = (foyers, x, y, local, decalage) => foyers.reduce((max, [cx, cy, rayon, intensite]) => {
    const ondulation = .78 + .5 * bruit(x / 21 + decalage, y / 21 - decalage);
    const centre = 1 - Math.hypot(x - cx, y - cy) / (rayon * ondulation);
    return Math.max(max, limite(centre * 1.65) * intensite * local);
  }, 0);

  const grille = new Array(COLS * RANGS).fill(null);
  const cellules = [];
  let poussiereInitiale = 0;
  let tachesInitiales = 0;

  for (let ligne = 0; ligne < RANGS; ligne++) {
    for (let col = 0; col < COLS; col++) {
      const x = (col + .5) * MAILLE;
      const y = (ligne + .5) * MAILLE;
      if (!silhouette.dans(x, y)) continue;
      const grainBruit = .58 + rand() * .42;
      const tacheBruit = .76 + rand() * .24;
      // 0.5.0 : en plus des foyers, une crasse de fond sur tout l'objet (voile irrégulier) pour un vrai
      // avant/après ; une passe de brosse l'enlève, le nettoyage ne devient pas pénible.
      // 0.5.1 : crasse plus organique : grandes plaques + marbrure fine + traînées obliques (traces de doigts, coulures)
      const plaques = bruit(x / 26 + 5.1, y / 26 - 2.3);
      const marbrure = bruit(x / 6.5 - 9, y / 6.5 + 4);
      const trainee = Math.max(0, Math.sin((x * .55 + y) / 9 + 6 * bruit(x / 40, y / 40))) ** 6;
      const crasse = (definition.crasse ?? CRASSE) * Math.min(1.25, (.3 + .85 * plaques) * (.55 + .7 * marbrure) + .35 * trainee * plaques);
      const film = (definition.crasse ?? CRASSE) * .55 * (.4 + .8 * bruit(x / 17 - 7, y / 17 + 3));
      const poussiere = Math.max(film, concentration(grains, x, y, grainBruit, 3.7));
      const foyer = Math.min(1, concentration(marques, x, y, tacheBruit * (.85 + .3 * bruit(x / 9, y / 9)), 11.3) * 1.4);
      const tache = Math.min(1, Math.max(crasse, foyer));
      const c = {
        i: cellules.length, col, ligne, x, y,
        poussiere, tache, initiale: tache, poussiereDepart: poussiere, foyer,
        incruste: 0, // part de tache qu'un matériel trop faible ne peut pas retirer (voir rendreTenace)
        mousse: 0, eau: 0, couverture: 0, boost: 1, eauMax: 0,
        dx: (rand() - .5) * MAILLE, dy: (rand() - .5) * MAILLE, grain: rand()
      };
      grille[ligne * COLS + col] = c;
      cellules.push(c);
      poussiereInitiale += poussiere;
      tachesInitiales += tache;
    }
  }

  // 0.15.0 : cellules du BORD de la silhouette et leurs voisines intérieures. Au rendu, les pixels juste hors de
  // l'objet recopient leur voisine la plus couverte (salissures.js, etendreBords) : une cellule de bord sans mousse
  // à côté d'une cellule couverte paraît couverte. La mesure du produit suit ce que l'on voit.
  for (const c of cellules) {
    const voisins = [];
    let bord = false;
    for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {
      if (!dl && !dc) continue;
      const l = c.ligne + dl, k = c.col + dc;
      const v = l >= 0 && l < RANGS && k >= 0 && k < COLS ? grille[l * COLS + k] : null;
      if (v) voisins.push(v.i); else bord = true;
    }
    if (bord) c.voisins = voisins; // indices (pas de références : l'état reste sérialisable)
  }

  return {
    id, definition, props, silhouette, graine, varier, niveau, grille, cellules,
    poussiereInitiale, tachesInitiales,
    ordre: true, essuye: false, seche: false,
    abime: 0, // 0.15.0 : travail fait avec un outil déconseillé pour cette matière (petites marques)
    palierEnMain: 0, // 0.18.0 : palier du matériel utilisé contre la saleté tenace (posé par tampon(), l'achat et la relecture de sauvegarde)
    tenace: 0, // palier minimal de matériel pour finir l'objet (0 = aucune saleté tenace)
    tenaceOutil: "frotter" // 0.20.0 : catégorie concernée (frotter : taches ; aspirer : poussière ; rincer : mousse)
  };
}

// Crasse incrustée (0.6.0) : toute la saleté de l'objet ne descend pas sous PLANCHER_INCRUSTE × sa valeur de départ
// tant que la brosse est d'un palier inférieur à `palier` : le matériel de base plafonne vers 60-70 % de propreté.
export const PLANCHER_INCRUSTE = .55;
export const PB_ETAPES = "Étapes oubliées : "; // suivi des identifiants d'étapes (traduit par i18n.js)
export const PB_INCRUSTEE = "Crasse incrustée : brosse trop faible"; // texte enregistré dans le bilan (traduit par i18n.js)
export const RETENUE_ETAPE = 15; // points de note perdus par étape entièrement sautée
export const RETENUE_TENACE = 55 * PLANCHER_INCRUSTE; // points de note perdus quand tout l'objet garde sa saleté tenace (≈ 30)
export const PLANCHER_MOUSSE = .2; // 0.20.0 : mousse collante qu'un rinçage trop faible laisse sur chaque cellule
export function rendreTenace(surface, palier, outil = "frotter") {
  surface.tenace = palier;
  surface.tenaceOutil = outil;
  for (const c of surface.cellules) c.incruste = outil === "rincer" ? PLANCHER_MOUSSE : (outil === "aspirer" ? c.poussiere : c.tache) * PLANCHER_INCRUSTE;
  return surface;
}

// Le joueur est-il bloqué par une crasse incrustée avec ce palier de brosse ? (pour le message explicatif)
const CANAL = { frotter: "tache", aspirer: "poussiere", rincer: "mousse" };
export function bloqueParIncrustation(surface, palier) {
  if (!surface.tenace || palier >= surface.tenace) return false;
  const canal = CANAL[surface.tenaceOutil];
  return surface.cellules.some(c => c.incruste > 0 && c[canal] > .035 && c[canal] <= c.incruste + .01);
}

// 0.18.0 (Jack : « ça me bloque, donc pas d'argent, donc pas de brosse : cercle vicieux ») : ce que la brosse en main ne
// peut PAS retirer d'une cellule. Ce reste ne bloque plus l'étape « Frotter » : l'objet se finit, il est juste moins payé.
// 0.20.0 : la même règle vaut pour l'aspirateur (poussière) et le rinçage (mousse).
export const plancherTenace = (surface, c, outil) => (outil === surface.tenaceOutil && surface.tenace > (surface.palierEnMain ?? 0) ? c.incruste : 0);

// Prépare un trait : retient l'outil, le matériel et si l'ordre conseillé est respecté.
export function preparerTrait(surface, outil, article) {
  const ordre = surface.props.etapes;
  const validations = mesurer(surface).etapes;
  const position = ordre.indexOf(outil);
  return {
    outil, article, surface, travail: 0, reste: 0,
    horsOrdre: position >= 0 && ordre.slice(0, position).some(e => !validations[e])
  };
}

// Applique l'outil autour du point (x, y). Renvoie la quantité de travail utile
// et remplit trait.modifiees (Set de cellules) si fourni.
export function tampon(trait, x, y, modifiees) {
  const { surface, outil, article } = trait;
  const { props } = surface;
  if (outil === surface.tenaceOutil) surface.palierEnMain = article.palier ?? 0;
  const r = article.rayon;
  const gauche = Math.max(0, Math.floor((x - r) / MAILLE));
  const droite = Math.min(COLS - 1, Math.floor((x + r) / MAILLE));
  const haut = Math.max(0, Math.floor((y - r) / MAILLE));
  const bas = Math.min(RANGS - 1, Math.floor((y + r) / MAILLE));
  let travail = 0;

  for (let ligne = haut; ligne <= bas; ligne++) {
    for (let col = gauche; col <= droite; col++) {
      const c = surface.grille[ligne * COLS + col];
      if (!c) continue;
      const dx = c.x - x;
      const dy = c.y - y;
      const carre = dx * dx + dy * dy;
      if (carre >= r * r) continue;

      const bord = 1 - Math.sqrt(carre) / r;
      const dose = article.force * Math.min(1, bord * 1.7) * INTENSITE;
      let gain = 0;

      switch (outil) {
        case "aspirer":
          gain = Math.max(0, Math.min(c.poussiere - plancherTenace(surface, c, outil), dose));
          c.poussiere -= gain;
          break;
        case "produit":
          gain = Math.min(1 - c.mousse, dose);
          c.mousse += gain;
          c.couverture = Math.max(c.couverture, c.mousse);
          if (gain > 0) c.boost = Math.max(c.boost, article.boost);
          break;
        case "frotter": {
          const mousse = Math.min(1, c.mousse * 1.5);
          const multiplicateur = 1 + (c.boost - 1) * mousse;
          const tenacite = 1 - props.tenacite * (1 - mousse);
          const force = dose * props.frottement * (props.fragile ? article.fragile : 1) * tenacite;
          // crasse incrustée : une brosse trop faible ne descend pas sous le plancher
          const plancher = plancherTenace(surface, c, outil);
          gain = Math.max(0, Math.min(c.tache - plancher, force * multiplicateur));
          c.tache -= gain;
          break;
        }
        case "rincer": {
          gain = Math.max(0, Math.min(c.mousse - plancherTenace(surface, c, outil), dose));
          c.mousse -= gain;
          // 0.6.0 (audit) : c'est un jet d'eau : il mouille aussi là où il n'y a plus de mousse (un peu)
          const jet = dose * .25 * article.mouille * props.eau;
          const avant = c.eau;
          c.eau = limite(Math.max(c.eau, Math.min(.5, c.eau + jet)) + gain * article.mouille * props.eau);
          if (c.eau > c.eauMax) c.eauMax = c.eau;
          if (c.eau > avant) modifiees?.add(c);
          if (gain > 0) surface.essuye = true;
          if (c.mousse < .001) c.boost = 1;
          break;
        }
        case "secher":
          gain = Math.min(c.eau, dose);
          c.eau -= gain;
          if (gain > 0) surface.seche = true;
          break;
      }

      if (gain > 0) {
        if (article.efficacite === "deconseille") surface.abime = (surface.abime ?? 0) + gain;
        travail += gain;
        modifiees?.add(c);
      }
    }
  }

  trait.travail += travail;
  if (travail > .01 && trait.horsOrdre) surface.ordre = false;
  return travail;
}

// Prolonge un trait d'un point à un autre en posant un tampon tous les PAS pixels :
// un geste rapide ne laisse pas de trous (interpolation).
export function prolonger(trait, de, vers, modifiees) {
  const dx = vers.x - de.x;
  const dy = vers.y - de.y;
  const distance = Math.hypot(dx, dy);
  let travail = 0;
  if (distance > 0) {
    for (let d = PAS - trait.reste; d <= distance; d += PAS) {
      travail += tampon(trait, de.x + dx * d / distance, de.y + dy * d / distance, modifiees);
    }
    trait.reste = (trait.reste + distance) % PAS;
  }
  return travail;
}

// 0.15.0 (retour bêta de Jack : « 100 % avant que tout soit couvert ») : chaque étape se mesure CELLULE PAR CELLULE,
// avec les seuils de VISIBILITÉ du rendu (salissures.js) : une cellule « à traiter » qui se voit encore empêche le 100 %.
//  - aspirer : cellules poussiéreuses au départ ; traitée quand les grains ne se dessinent plus (≤ .035) ;
//  - produit : TOUT l'objet ; traitée quand la mousse se voit franchement (couverture ≥ .38 depuis la 0.16.0, et le voile de mousse est plein dès .42 au rendu : à .22,
//    le bas de la théière restait visiblement moins mousseux alors que l'étape était validée ; une cellule du bord
//    est aussi couverte à l'œil quand sa voisine intérieure l'est, voir creerSurface) ;
//  - frotter : cellules tachées au départ ; traitée quand la tache n'est plus visible (≤ .05) ;
//  - rincer : cellules qui ont reçu du produit ; traitée quand il n'y reste plus de mousse visible (≤ .05) ;
//  - secher : cellules mouillées ; traitée quand l'humidité ne se voit plus (≤ .06).
export const VISIBLE = { poussiere: .035, couverture: .38, tache: .05, mousse: .05, eau: .06 };
const seuil = (visible, surface, c, outil) => (surface ? Math.max(visible, plancherTenace(surface, c, outil) + .01) : visible);
const REGLES_ETAPES = {
  aspirer: { concernee: c => c.poussiereDepart > VISIBLE.poussiere, 
    faite: (c, cellules, surface) => c.poussiere <= seuil(VISIBLE.poussiere, surface, c, "aspirer") },
  produit: { concernee: () => true,
    faite: (c, cellules) => c.couverture >= VISIBLE.couverture ||
      (c.voisins?.some(i => !cellules[i].voisins && cellules[i].couverture >= VISIBLE.couverture) ?? false) },
  frotter: { concernee: c => c.initiale > VISIBLE.tache, 
    faite: (c, cellules, surface) => c.tache <= seuil(VISIBLE.tache, surface, c, "frotter") },
  rincer: { concernee: c => c.couverture > .02 || c.mousse > VISIBLE.mousse, 
    faite: (c, cellules, surface) => c.mousse <= seuil(VISIBLE.mousse, surface, c, "rincer") },
  secher: { concernee: c => c.eauMax > VISIBLE.eau || c.eau > VISIBLE.eau, faite: c => c.eau <= VISIBLE.eau }
};
export const celluleConcernee = (etape, c) => REGLES_ETAPES[etape]?.concernee(c) ?? false;
export const celluleFaite = (etape, c, cellules = [], surface = null) => REGLES_ETAPES[etape]?.faite(c, cellules, surface) ?? true;

// Cellules encore à traiter pour une étape (surlignage des zones restantes en fin d'étape).
export function cellulesRestantes(surface, etape) {
  const r = REGLES_ETAPES[etape];
  return r ? surface.cellules.filter(c => r.concernee(c) && !r.faite(c, surface.cellules, surface)) : [];
}

// 0.24.0 (vidéo de Jack : « Frotter 99 % », puis « Il manque : Frotter, Rincer » alors que rien ne se voit) : quand il ne
// reste que des miettes (≥ 97 % de l'étape), le geste en cours les termine pour de vrai. Renvoie les cellules nettoyées.
export const FINITION = .97;
// 0.26.0 (vidéo de Jack : la poignée et la patte finies toutes seules, « 100 % » avant la fin) : on ne termine que ce qui
// ne se voit presque plus (à peine au-dessus du seuil), ou 2 petits points isolés. Une zone pas touchée reste au joueur.
export const MIETTES = 2;
const PRESQUE = {
  aspirer: (c, plancher) => c.poussiere <= Math.max(.07, plancher + .02),
  produit: c => c.couverture >= .3,
  frotter: (c, plancher) => c.tache <= Math.max(.1, plancher + .03),
  rincer: (c, plancher) => c.mousse <= Math.max(.1, plancher + .03),
  secher: c => c.eau <= .1
};
export function finirEtape(surface, outil, article = {}, mesure = mesurer(surface)) {
  const p = mesure.progression[outil];
  if (!(p >= FINITION && p < 1)) return [];
  const restes = cellulesRestantes(surface, outil);
  if (restes.length > MIETTES && !restes.every(c => PRESQUE[outil](c, plancherTenace(surface, c, outil)))) return [];
  for (const c of restes) {
    const plancher = plancherTenace(surface, c, outil); // le défi « tenace » reste entier
    switch (outil) {
      case "aspirer": c.poussiere = Math.min(c.poussiere, plancher); break;
      case "produit":
        c.mousse = Math.max(c.mousse, COUVERTURE_VISEE);
        c.couverture = Math.max(c.couverture, c.mousse);
        c.boost = Math.max(c.boost, article.boost ?? 1);
        break;
      case "frotter": c.tache = Math.min(c.tache, plancher); break;
      case "rincer":
        c.mousse = Math.min(c.mousse, plancher);
        c.eau = Math.max(c.eau, .3); // rincée = mouillée, comme ses voisines
        c.eauMax = Math.max(c.eauMax, c.eau);
        if (c.mousse < .001) c.boost = 1;
        surface.essuye = true;
        break;
      case "secher": c.eau = 0; surface.seche = true; break;
    }
  }
  return restes;
}

// Petites marques d'un outil déconseillé : 0 à MARQUES_MAX points de note (définition unique : instruments.js).
export { MARQUES_MAX };
export function marques(surface) {
  const ratio = (surface.abime ?? 0) / Math.max(1, surface.cellules.length);
  return ratio > .002 ? Math.min(MARQUES_MAX, Math.ceil(ratio * 8)) : 0;
}

export function mesurer(surface) {
  let poussiere = 0, taches = 0, mousse = 0, eau = 0, couverture = 0;
  // 0.18.0 : saleté tenace que le matériel en main ne peut pas retirer (taches, poussière ou mousse selon le défi)
  const outilTenace = surface.tenaceOutil, canal = CANAL[outilTenace];
  let residu = 0;
  const coins = [0, 0, 0, 0];
  const initiaux = [0, 0, 0, 0];
  const concernees = { aspirer: 0, produit: 0, frotter: 0, rincer: 0, secher: 0 };
  const faites = { aspirer: 0, produit: 0, frotter: 0, rincer: 0, secher: 0 };

  for (const c of surface.cellules) {
    poussiere += c.poussiere;
    taches += c.tache;
    // seulement là où l'outil a vraiment fait son maximum : une zone jamais travaillée reste un oubli du joueur
    const plancher = plancherTenace(surface, c, outilTenace);
    const reste = plancher && c[canal] <= plancher + .01 ? c[canal] : 0;
    residu += reste;
    mousse += c.mousse;
    eau += c.eau;
    couverture += c.couverture * c.initiale;
    const coin = (c.y >= H / 2 ? 2 : 0) + (c.x >= W / 2 ? 1 : 0);
    coins[coin] += c.tache - (outilTenace === "frotter" ? reste : 0);
    initiaux[coin] += c.initiale;
    for (const e in REGLES_ETAPES) {
      const r = REGLES_ETAPES[e];
      if (r.concernee(c)) { concernees[e]++; if (r.faite(c, surface.cellules, surface)) faites[e]++; }
    }
  }

  const reference = Math.max(12, surface.tachesInitiales);
  poussiere = surface.poussiereInitiale ? limite(poussiere / surface.poussiereInitiale) : 0;
  taches = surface.tachesInitiales ? limite(taches / surface.tachesInitiales) : 0;
  // ce que le joueur POUVAIT retirer (jugé comme un oubli), sans le reste tenace
  const sansResidu = (outil, total, base) => Math.max(0, total - (outilTenace === outil && base ? limite(residu / base) : 0));
  const oubliees = sansResidu("frotter", taches, surface.tachesInitiales);
  const poussiereOubliee = sansResidu("aspirer", poussiere, surface.poussiereInitiale);
  const mousseOubliee = sansResidu("rincer", limite(mousse / reference), reference);
  // part tenace restante, de 0 à 1 (1 = tout l'objet au plancher)
  const maximum = outilTenace === "rincer" ? surface.cellules.length * PLANCHER_MOUSSE
    : (outilTenace === "aspirer" ? surface.poussiereInitiale : surface.tachesInitiales) * PLANCHER_INCRUSTE;
  let partTenace = maximum ? limite(residu / maximum) : 0;
  mousse = limite(mousse / reference);
  eau = limite(eau / reference);
  couverture = surface.tachesInitiales ? couverture / surface.tachesInitiales : 1;

  // progression de chaque étape, de 0 à 1 ; 1 = toutes les cellules concernées réellement traitées
  const ratio = e => (concernees[e] ? faites[e] / concernees[e] : 1);
  const progression = {
    aspirer: ratio("aspirer"),
    produit: ratio("produit"),
    frotter: ratio("frotter"),
    rincer: concernees.rincer ? ratio("rincer") : (surface.essuye ? 1 : 0),
    secher: concernees.secher ? ratio("secher") : (surface.seche ? 1 : 0)
  };
  const etapes = {
    aspirer: progression.aspirer >= 1,
    produit: progression.produit >= 1,
    frotter: progression.frotter >= 1,
    rincer: surface.essuye && progression.rincer >= 1,
    secher: surface.seche && progression.secher >= 1
  };

  // relecture 0.20.0 : sauter le produit et le rinçage n'esquive pas la mousse collante (elle payait alors plein tarif)
  if (outilTenace === "rincer" && surface.tenace > (surface.palierEnMain ?? 0) && (!etapes.rincer || !etapes.produit)) partTenace = 1; // une goutte de produit ne suffit pas
  const limitee = partTenace > .027;

  let proprete = Math.floor(limite(1 - .35 * poussiere - .65 * taches) * 100 + .5 - 1e-9);
  // 0.15.0 : jamais « 100 % » tant qu'une poussière ou une tache se voit encore
  if (proprete >= 100 && (progression.aspirer < 1 || progression.frotter < 1 || limitee)) proprete = 99;
  const penalite = marques(surface);
  // 0.21.0 (Jack : une étape sautée coûte des étoiles et une partie du paiement, sans bloquer) : chaque étape pas faite
  // retire jusqu'à RETENUE_ETAPE points, en plus de ce qui se voit (poussière, mousse, eau).
  const manquantes = surface.props.etapes.filter(e => !etapes[e]);
  const retenueEtapes = RETENUE_ETAPE * manquantes.reduce((t, e) => t + 1 - Math.min(1, progression[e]), 0);
  const brut = 100 - 30 * poussiereOubliee - 55 * oubliees - 20 * mousseOubliee - 22 * eau;
  const note = Math.max(0, Math.round(brut - RETENUE_TENACE * partTenace - retenueEtapes) - penalite);
  const problemes = [];
  if (poussiereOubliee > SEUILS.poussiere || progression.aspirer < 1) problemes.push("Poussière ou débris encore visibles");
  if (oubliees > SEUILS.taches) {
    const coin = coins.indexOf(Math.max(...coins));
    problemes.push(`Taches en ${coin < 2 ? "haut" : "bas"} à ${coin % 2 ? "droite" : "gauche"}`);
  } else if (oubliees > SEUIL_IMPECCABLE || progression.frotter < 1) {
    problemes.push("Quelques taches oubliées");
  }
  if (limitee && progression[outilTenace] >= 1) problemes.push(PB_INCRUSTEE);
  if (mousseOubliee > SEUILS.mousse) problemes.push("Résidus de produit");
  if (eau > SEUILS.eau) problemes.push("Encore humide");
  if (manquantes.length) problemes.push(`${PB_ETAPES}${manquantes.join(", ")}`);
  if (penalite) problemes.push("Petites marques (outil déconseillé)");

  const foyerOublie = coins.some((masse, i) => initiaux[i] > 4 && masse / initiaux[i] > .55);
  const fini = surface.props.etapes.every(o => etapes[o]);
  const suivies = surface.props.etapes;
  const avancement = fini ? 100
    : Math.min(99, Math.floor(suivies.reduce((t, e) => t + progression[e], 0) / suivies.length * 100));
  return {
    etapes, proprete, note, problemes, fini, progression, avancement, marques: penalite,
    limitee, // reste de la crasse incrustée que la brosse ne peut pas retirer (paiement réduit)
    manquantes, // étapes pas terminées
    // Ce qui décide si le client ACCEPTE : les taches (0.21.0). Le reste (étape sautée, saleté tenace) réduit le paiement.
    effort: Math.max(0, Math.round(100 - 55 * oubliees) - penalite),
    niveaux: { poussiere, taches, mousse, eau, couverture },
    // Pourcentage = saleté réellement retirée (0.6.0) : il ne saute plus à 100 % au séchage.
    pourcentage: proprete,
    admissible: Math.round(100 - 55 * oubliees) - penalite >= 82 && !foyerOublie
  };
}

// 0.14.0 : ce qu'il reste à faire sur une cellule pour un outil (0 = rien de visible), avec les mêmes règles que tampon()
// et mesurer() : plancher de crasse incrustée si la brosse est trop faible, mousse visée = couverture du produit.
// Sert au générateur de vidéos (gestes planifiés sur la vraie carte de saleté).
export const COUVERTURE_VISEE = .75;
export function resteCellule(surface, outil, c, palier = 0) {
  const plancher = outil === surface.tenaceOutil && surface.tenace > palier ? c.incruste : 0;
  switch (outil) {
    case "aspirer": return Math.max(0, c.poussiere - plancher);
    case "produit": return Math.max(0, COUVERTURE_VISEE - c.couverture);
    case "frotter": return Math.max(0, c.tache - plancher);
    case "rincer": return Math.max(0, c.mousse - plancher);
    case "secher": return c.eau;
    default: return 0;
  }
}

// Prochaine étape conseillée non validée (ou null si tout est fait).
export function etapeSuivante(surface, mesure = mesurer(surface)) {
  return surface.props.etapes.find(o => !mesure.etapes[o]) ?? null;
}
