# Gestes « humains » pour le générateur de vidéos d'À neuf ! (0.12.0, vidéos v2).
# Aucune dépendance : trajectoires en splines (Catmull-Rom centripète), vitesse qui suit la loi de puissance 2/3 du
# mouvement humain (on ralentit dans les virages, on accélère dans les lignes droites), accélérations bornées,
# dérive lente + léger tremblement de la main, et un planificateur qui part de la VRAIE carte de saleté du jeu
# (cellules encore sales) pour ne jamais laisser de zone oubliée à l'écran.
# Repère : celui du jeu (400 × 300). Les positions planifiées sont celles du POINT D'IMPACT de l'outil ;
# la conversion en position du doigt (haute pression : jet au-dessus du doigt) est faite par l'appelant.
import bisect, math

MAILLE = 5


def dist(a, b):
    return math.hypot(b[0] - a[0], b[1] - a[1])


def adoucir(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


def doux(u):  # ease in-out plus marqué (quintique)
    u = max(0.0, min(1.0, u))
    return u * u * u * (u * (6 * u - 15) + 10)


def sortie_ressort(u):  # easeOutBack léger
    u = max(0.0, min(1.0, u))
    c = 1.4
    return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2


class Bruit:
    """Bruit lisse 1D (somme de sinus à phases aléatoires) : dérive de la main, variations de vitesse."""

    def __init__(self, rng, freqs, amp):
        n = len(freqs)
        self.c = [(amp * rng.uniform(.7, 1.0) / math.sqrt(n), f * rng.uniform(.85, 1.15), rng.uniform(0, 6.283)) for f in freqs]

    def __call__(self, t):
        return sum(a * math.sin(6.283185 * f * t + p) for a, f, p in self.c)


def catmull(points, pas=1.5):
    """Spline de Catmull-Rom centripète passant par tous les points ; échantillonnée tous les ~pas px."""
    pts = [tuple(p) for i, p in enumerate(points) if i == 0 or dist(p, points[i - 1]) > .5]
    if len(pts) == 1:
        return pts
    debut = (2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1])
    fin = (2 * pts[-1][0] - pts[-2][0], 2 * pts[-1][1] - pts[-2][1])
    P = [debut] + pts + [fin]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        t0 = 0.0
        t1 = t0 + max(1e-3, dist(p0, p1)) ** .5
        t2 = t1 + max(1e-3, dist(p1, p2)) ** .5
        t3 = t2 + max(1e-3, dist(p2, p3)) ** .5
        n = max(2, int(dist(p1, p2) / pas))
        for k in range(n):
            t = t1 + (t2 - t1) * k / n
            def lerp(a, b, ta, tb):
                u = (t - ta) / (tb - ta)
                return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
            a1, a2, a3 = lerp(p0, p1, t0, t1), lerp(p1, p2, t1, t2), lerp(p2, p3, t2, t3)
            b1, b2 = lerp(a1, a2, t0, t2), lerp(a2, a3, t1, t3)
            out.append(lerp(b1, b2, t1, t2))
    out.append(pts[-1])
    return out


class Trajet:
    """Une course du doigt : points + heures (s). pos(t) interpolé ; doigt posé pendant toute la course."""

    def __init__(self, pts, temps):
        self.pts, self.t = pts, temps
        self.duree = temps[-1]

    def pos(self, t):
        if t <= 0:
            return self.pts[0]
        if t >= self.duree:
            return self.pts[-1]
        i = bisect.bisect_right(self.t, t)
        ta, tb = self.t[i - 1], self.t[i]
        u = (t - ta) / (tb - ta) if tb > ta else 0
        a, b = self.pts[i - 1], self.pts[i]
        return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)


def profil(pts, v_max, v_min=60.0, accel=3200.0, v_debut=None, v_fin=None, r0=70.0, bruit=None):
    """Vitesse humaine le long d'un chemin : v ∝ R^(1/3) (loi de puissance 2/3), accélération bornée. Renvoie un Trajet."""
    n = len(pts)
    if n < 2:
        return Trajet(list(pts) * 2, [0.0, .05])
    ds = [dist(pts[i - 1], pts[i]) for i in range(1, n)]
    courb = [0.0] * n
    for i in range(1, n - 1):
        a = math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])
        b = math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])
        d = abs((b - a + math.pi) % (2 * math.pi) - math.pi)
        courb[i] = d / max(.3, (ds[i - 1] + ds[i]) / 2)
    lisse = []
    for i in range(n):  # courbure lissée (fenêtre ±4)
        f = courb[max(0, i - 4):i + 5]
        lisse.append(sum(f) / len(f))
    v = [max(v_min, min(v_max, v_max * ((1 / max(lisse[i], 1e-4)) / r0) ** (1 / 3))) for i in range(n)]
    v[0] = v_debut if v_debut is not None else v_min
    for i in range(1, n):
        v[i] = min(v[i], math.sqrt(v[i - 1] ** 2 + 2 * accel * ds[i - 1]))
    v[-1] = min(v[-1], v_fin if v_fin is not None else v_min)
    for i in range(n - 2, -1, -1):
        v[i] = min(v[i], math.sqrt(v[i + 1] ** 2 + 2 * accel * ds[i]))
    t = [0.0]
    for i in range(1, n):
        vm = max(8.0, (v[i] + v[i - 1]) / 2)
        if bruit:
            vm *= max(.6, 1 + bruit(t[-1]))
        t.append(t[-1] + ds[i - 1] / vm)
    return Trajet(list(pts), t)


def echantillonner(fonction, duree, hz=240):
    n = max(2, int(duree * hz))
    temps = [duree * k / (n - 1) for k in range(n)]
    return Trajet([fonction(t) for t in temps], temps)


# ------------------------------------------------------------------ main (le doigt du joueur)
class Main:
    """File de courses (doigt posé) et de levers (doigt en l'air). avancer(dt) → position du doigt ou None (levé)."""

    def __init__(self, rng):
        self.rng = rng
        self.file = []           # [("trajet", Trajet) | ("lever", durée)]
        self.courant = None
        self.t = 0.0             # heure dans l'élément courant
        self.horloge = 0.0       # heure absolue (pour le bruit de la main)
        self.derive_x = Bruit(rng, [.55, 1.05, 1.9], 2.6)
        self.derive_y = Bruit(rng, [.5, 1.2, 2.1], 2.2)
        self.tremb_x = Bruit(rng, [8.3, 10.7], .45)
        self.tremb_y = Bruit(rng, [9.1, 11.6], .45)
        self.derniere = None     # dernière position d'impact (sans bruit)

    def vide(self):
        return self.courant is None and not self.file

    def ajouter(self, elements):
        self.file.extend(elements)

    def vider(self):
        self.file, self.courant, self.t = [], None, 0.0

    def restant(self):
        """Temps (s) encore planifié dans la file."""
        tot = 0.0
        if self.courant:
            n, v = self.courant
            tot += (v.duree if n == "trajet" else v) - self.t
        for n, v in self.file:
            tot += v.duree if n == "trajet" else v
        return tot

    def avancer(self, dt):
        """Avance de dt secondes ; renvoie la position bruitée du doigt, ou None si le doigt est levé."""
        self.horloge += dt
        self.t += dt
        while True:
            if self.courant is None:
                if not self.file:
                    self.t = 0.0
                    return None
                self.courant = self.file.pop(0)
            nature, val = self.courant
            duree = val.duree if nature == "trajet" else val
            if self.t <= duree:
                break
            self.t -= duree
            if nature == "trajet":
                self.derniere = val.pts[-1]
            self.courant = None
        nature, val = self.courant
        if nature == "lever":
            return None
        p = val.pos(self.t)
        self.derniere = p
        return self._bruite(p)

    def _bruite(self, p):
        h = self.horloge
        return (p[0] + self.derive_x(h) + self.tremb_x(h), p[1] + self.derive_y(h) + self.tremb_y(h))


# ------------------------------------------------------------------ carte de saleté → zones
def points_carte(carte):
    return [((c + .5) * MAILLE, (l + .5) * MAILLE, v) for c, l, v in carte]


def amas(points, taille):
    """Regroupe les cellules sales en amas connexes (grille grossière de « taille » px, 8 voisins)."""
    cases = {}
    for x, y, v in points:
        cases.setdefault((int(x // taille), int(y // taille)), []).append((x, y, v))
    vus, sortie = set(), []
    for k in cases:
        if k in vus:
            continue
        pile, groupe = [k], []
        vus.add(k)
        while pile:
            c = pile.pop()
            groupe.extend(cases[c])
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    v = (c[0] + dx, c[1] + dy)
                    if v in cases and v not in vus:
                        vus.add(v)
                        pile.append(v)
        xs, ys = [p[0] for p in groupe], [p[1] for p in groupe]
        masse = sum(p[2] for p in groupe)
        cx = sum(p[0] * p[2] for p in groupe) / masse
        cy = sum(p[1] * p[2] for p in groupe) / masse
        sortie.append({"pts": groupe, "masse": masse, "c": (cx, cy), "boite": (min(xs), min(ys), max(xs), max(ys))})
    return sortie


def couloirs(points, ecart, marge, rng):
    """Couloirs horizontaux couvrant les cellules sales : [(y, xa, xb)] du haut vers le bas, chevauchement compris."""
    if not points:
        return []
    ys = [p[1] for p in points]
    y0, y1 = min(ys), max(ys)
    n = max(1, math.ceil((y1 - y0) / ecart) + 1) if y1 - y0 > ecart * .35 else 1
    sortie = []
    for i in range(n):
        y = y0 + (y1 - y0) * (i / (n - 1) if n > 1 else .5)
        bande = [p[0] for p in points if abs(p[1] - y) <= ecart * .62]
        if not bande:
            continue
        sortie.append((y + rng.uniform(-.06, .06) * ecart, min(bande) - marge, max(bande) + marge))
    return sortie


# ------------------------------------------------------------------ motifs propres à chaque outil
# ecart : espacement des couloirs (× rayon) ; v : vitesse max (px du jeu / s) ; vmin : vitesse dans les virages serrés
PARAMS = {
    "aspirer": {"ecart": .78, "marge": .12, "v": 560, "vmin": 95, "accel": 3000, "arc": (.12, .32)},
    "produit": {"ecart": 1.2, "marge": .1, "v": 720, "vmin": 150, "accel": 4800, "arc": (0, .1)},
    "frotter": {"ecart": .8, "marge": .05, "v": 280, "vmin": 120, "accel": 900, "arc": (0, .1)},
    "rincer": {"ecart": .74, "marge": .14, "v": 430, "vmin": 170, "accel": 2300, "arc": (.22, .32)},
    "secher": {"ecart": .86, "marge": .14, "v": 520, "vmin": 120, "accel": 2400, "arc": (.35, .6)},
}


def trace_couloirs(outil, lanes, r, depart, rng, gauche_droite=None):
    """Points de passage d'un balayage en couloirs, avec virages arrondis et arcs de bras."""
    P = PARAMS[outil]
    if depart is not None and len(lanes) > 1 and abs(lanes[-1][0] - depart[1]) < abs(lanes[0][0] - depart[1]):
        lanes = lanes[::-1]
    if gauche_droite is None:
        xa, xb = lanes[0][1], lanes[0][2]
        gauche_droite = depart is None or abs(depart[0] - xa) <= abs(depart[0] - xb)
    pts = []
    signe_arc = 1 if rng.random() < .5 else -1
    for i, (y, xa, xb) in enumerate(lanes):
        a, b = (xa, xb) if gauche_droite else (xb, xa)
        longueur = abs(b - a)
        inclin = rng.uniform(-.12, .12) * P["ecart"] * r
        if outil == "produit":
            # zigzags rapides : le pulvérisateur fait des « Z » serrés le long du couloir
            pas = max(10.0, .5 * r)
            n = max(2, int(longueur / pas))
            h = .42 * P["ecart"] * r
            for k in range(n + 1):
                u = k / n
                pts.append((a + (b - a) * u, y + inclin * (u - .5) + (h if k % 2 else -h) * rng.uniform(.75, 1.05)))
        else:
            arc = rng.uniform(*P["arc"]) * r * (signe_arc if outil != "rincer" else 1)
            n = 4 if longueur > 2 * r else 2
            for k in range(n + 1):
                u = k / n
                pts.append((a + (b - a) * u, y + inclin * (u - .5) + arc * math.sin(math.pi * u)))
            if outil != "rincer":
                signe_arc = -signe_arc if rng.random() < .6 else signe_arc
        if i + 1 < len(lanes):  # virage arrondi entre deux couloirs
            y2 = lanes[i + 1][0]
            sens = 1 if b > a else -1
            pts.append((b + sens * rng.uniform(.12, .3) * r, (y + y2) / 2))
        gauche_droite = not gauche_droite
    return pts


def cercles(chemin, r, rng, v_centre, duree_min=0.0, rayon=.33):
    """Petits cercles appuyés (brosse) dont le centre suit lentement le chemin."""
    centre = profil(catmull(chemin, 1.0), v_centre, v_min=v_centre * .45, accel=650, v_debut=v_centre * .5, v_fin=v_centre * .5)
    D = max(centre.duree, duree_min, .25)
    w0 = rng.uniform(2.0, 2.6)
    ph = rng.uniform(0, 6.283)
    a, b = rayon * r * rng.uniform(.9, 1.1), rayon * r * rng.uniform(.62, .78)
    th = rng.uniform(-.65, -.2)
    bw, br = Bruit(rng, [.7, 1.6], .5), Bruit(rng, [.9, 2.3], .18)
    sens = 1 if rng.random() < .75 else -1
    ct, st = math.cos(th), math.sin(th)

    def f(t):
        c = centre.pos(t * centre.duree / D)
        entree = adoucir(t / .18) * adoucir((D - t) / .14)
        phi = ph + sens * 6.283 * (w0 * t + .12 * bw(t))
        k = (1 + br(t)) * entree
        x, y = a * k * math.cos(phi), b * k * math.sin(phi)
        return (c[0] + x * ct - y * st, c[1] + x * st + y * ct)
    return echantillonner(f, D)


def course(outil, pts, depart, rng, v_debut=None):
    P = PARAMS[outil]
    chemin = ([depart] if depart is not None else []) + pts
    bruit = Bruit(rng, [.8, 1.7], .1)
    return profil(catmull(chemin), P["v"] * rng.uniform(.92, 1.08), v_min=P["vmin"], accel=P["accel"],
                  v_debut=v_debut if v_debut is not None else P["vmin"], v_fin=P["vmin"], bruit=bruit)


def planifier(outil, points, r, depart, rng, premiere):
    """Prochain morceau de geste, d'après les cellules encore sales (points = [(x, y, reste)]).
    premiere : grand balayage de tout l'objet ; ensuite : passes de finition, amas par amas, le plus proche d'abord."""
    if not points:
        return []
    P = PARAMS[outil]
    elements = []
    if premiere:
        lanes = couloirs(points, P["ecart"] * r, P["marge"] * r, rng)
        pts = trace_couloirs(outil, lanes, r, depart, rng)
        if depart is not None and dist(depart, pts[0]) > 2.6 * r:
            elements.append(("lever", rng.uniform(.1, .2)))
            depart = None
        if outil == "frotter":
            # d'abord la plus grosse tache (on insiste), puis le balayage en cercles
            gros = max(amas(points, max(8, .5 * r)), key=lambda a: a["masse"])
            elements.append(("trajet", cercles(([depart] if depart else []) + [gros["c"]], r, rng, P["v"],
                                               duree_min=min(1.1, .25 + gros["masse"] / 30))))
            elements.append(("trajet", cercles([gros["c"]] + pts, r, rng, P["v"])))
        else:
            elements.append(("trajet", course(outil, pts, depart, rng)))
        return elements
    groupes = amas(points, max(8, .55 * r))
    ref = depart or groupes[0]["c"]
    g = min(groupes, key=lambda a: dist(ref, a["c"]) / (1 + .15 * a["masse"]))
    x0, y0, x1, y1 = g["boite"]
    petit = max(x1 - x0, y1 - y0) < .9 * r
    if depart is not None and dist(depart, g["c"]) > 3.2 * r:
        elements.append(("lever", rng.uniform(.1, .22)))
        depart = None
    if outil == "frotter":
        if petit:
            chemin = ([depart] if depart else []) + [g["c"]]
            elements.append(("trajet", cercles(chemin, r, rng, P["v"], duree_min=min(1.0, .35 + g["masse"] / 25), rayon=.28)))
        else:
            lanes = couloirs(g["pts"], .55 * r, .05 * r, rng)
            pts = trace_couloirs(outil, lanes, r, depart, rng)
            elements.append(("trajet", cercles(([depart] if depart else []) + pts, r, rng, P["v"] * 1.15, rayon=.3)))
        return elements
    if petit:
        ang = rng.uniform(-.5, .5) + (0 if rng.random() < .7 else math.pi / 2)
        u = (math.cos(ang), math.sin(ang))
        c = g["c"]
        L = .55 * r
        pts = [(c[0] - L * u[0], c[1] - L * u[1]), (c[0] + L * u[0], c[1] + L * u[1]), (c[0] - .4 * L * u[0], c[1] - .4 * L * u[1])]
    else:
        lanes = couloirs(g["pts"], P["ecart"] * .8 * r, P["marge"] * r, rng)
        pts = trace_couloirs(outil, lanes, r, depart, rng)
    elements.append(("trajet", course(outil, pts, depart, rng)))
    return elements
