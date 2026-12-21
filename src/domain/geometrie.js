// Lecture des silhouettes SVG (« M L H V Q C Z », absolues ou relatives) sans DOM.
// Le moteur s'en sert pour savoir quelles cellules appartiennent à l'objet.
// Règle de remplissage : pair-impair (« evenodd »), comme le rendu Canvas,
// ce qui permet de faire des trous (anse d'une théière, poignée d'un sac).

const ARGUMENTS = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, Z: 0, T: 2, S: 4 };

function lexer(d) {
  const jetons = [];
  const re = /([MLHVQCZTSmlhvqczts])|(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)/g;
  let m;
  while ((m = re.exec(d))) jetons.push(m[1] ?? Number(m[2]));
  return jetons;
}

// Renvoie une liste de polygones (tableaux de [x, y]).
export function aplatir(d, finesse = 10) {
  const jetons = lexer(d);
  const polygones = [];
  let courant = null;
  let x = 0, y = 0, departX = 0, departY = 0;
  let cmd = null;
  let i = 0;
  let ctrlX = null, ctrlY = null;

  const fermer = () => {
    if (courant && courant.length > 2) polygones.push(courant);
    courant = null;
  };

  while (i < jetons.length) {
    if (typeof jetons[i] === "string") cmd = jetons[i++];
    if (!cmd) throw new Error("Silhouette invalide : commande attendue");
    const haut = cmd.toUpperCase();
    const rel = cmd !== haut;
    const n = ARGUMENTS[haut];
    if (n === undefined) throw new Error(`Commande non gérée : ${cmd}`);
    const a = jetons.slice(i, i + n);
    if (a.length < n || a.some(v => typeof v !== "number")) {
      if (haut === "Z") { /* rien */ } else throw new Error("Silhouette invalide : arguments manquants");
    }
    i += n;
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;

    switch (haut) {
      case "M":
        fermer();
        x = ox + a[0]; y = oy + a[1];
        departX = x; departY = y;
        courant = [[x, y]];
        cmd = rel ? "l" : "L"; // coordonnées suivantes = lignes
        ctrlX = null;
        break;
      case "L":
        x = ox + a[0]; y = oy + a[1];
        courant.push([x, y]);
        ctrlX = null;
        break;
      case "H":
        x = ox + a[0];
        courant.push([x, y]);
        ctrlX = null;
        break;
      case "V":
        y = oy + a[0];
        courant.push([x, y]);
        ctrlX = null;
        break;
      case "Q":
      case "T": {
        let cx, cy, ex, ey;
        if (haut === "Q") { cx = ox + a[0]; cy = oy + a[1]; ex = ox + a[2]; ey = oy + a[3]; }
        else {
          cx = ctrlX === null ? x : 2 * x - ctrlX; cy = ctrlY === null ? y : 2 * y - ctrlY;
          ex = ox + a[0]; ey = oy + a[1];
        }
        for (let k = 1; k <= finesse; k++) {
          const t = k / finesse, u = 1 - t;
          courant.push([u * u * x + 2 * u * t * cx + t * t * ex, u * u * y + 2 * u * t * cy + t * t * ey]);
        }
        ctrlX = cx; ctrlY = cy;
        x = ex; y = ey;
        break;
      }
      case "C":
      case "S": {
        let c1x, c1y, c2x, c2y, ex, ey;
        if (haut === "C") {
          c1x = ox + a[0]; c1y = oy + a[1]; c2x = ox + a[2]; c2y = oy + a[3]; ex = ox + a[4]; ey = oy + a[5];
        } else {
          c1x = ctrlX === null ? x : 2 * x - ctrlX; c1y = ctrlY === null ? y : 2 * y - ctrlY;
          c2x = ox + a[0]; c2y = oy + a[1]; ex = ox + a[2]; ey = oy + a[3];
        }
        for (let k = 1; k <= finesse; k++) {
          const t = k / finesse, u = 1 - t;
          courant.push([
            u * u * u * x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * ex,
            u * u * u * y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * ey
          ]);
        }
        ctrlX = c2x; ctrlY = c2y;
        x = ex; y = ey;
        break;
      }
      case "Z":
        x = departX; y = departY;
        fermer();
        ctrlX = null;
        break;
    }
  }
  fermer();
  return polygones;
}

export function pointDans(polygones, px, py) {
  let dedans = false;
  for (const poly of polygones) {
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dedans = !dedans;
    }
  }
  return dedans;
}

export function boite(polygones) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const poly of polygones) for (const [x, y] of poly) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
}

const cache = new Map();
export function forme(d) {
  if (!cache.has(d)) {
    const polygones = aplatir(d);
    cache.set(d, { polygones, boite: boite(polygones), dans: (x, y) => pointDans(polygones, x, y) });
  }
  return cache.get(d);
}
