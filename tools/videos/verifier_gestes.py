#!/usr/bin/env python3
# Vérification hors navigateur des gestes du générateur de vidéos (0.12.0), lancée par tests/tournage.test.js.
# 1. COUVERTURE : sur des objets simulés (ellipses, formes en L, taches éparses), le planificateur boucle sur la carte
#    de saleté jusqu'à ce qu'il ne reste AUCUNE cellule sale (règle de tampon du jeu reproduite : dose dégressive vers
#    le bord du rayon, un tampon tous les 4 px). Retour de Jack : « on loupe des endroits ».
# 2. GESTES HUMAINS : pas de lignes droites parfaites (courbure non nulle), vitesse variable (accélérations, virages
#    plus lents), aucune téléportation du doigt posé. Retour de Jack : « les diagonales sont parfaites ».
# Sortie : une ligne JSON par vérification ; code de retour 1 si un échec.
import json, math, os, random, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gestes  # noqa: E402

MAILLE, COLS, RANGS = 5, 80, 60
FORCE = {"aspirer": 1.15, "produit": .75, "frotter": .9, "rincer": .75, "secher": .95}
RAYON = {"aspirer": 56, "produit": 48, "frotter": 50, "rincer": 50, "secher": 58}


def objet(forme, rng):
    cel = {}
    for l in range(RANGS):
        for c in range(COLS):
            x, y = (c + .5) * MAILLE, (l + .5) * MAILLE
            if forme == "ellipse":
                dedans = ((x - 200) / 130) ** 2 + ((y - 150) / 100) ** 2 <= 1
            elif forme == "L":
                dedans = (90 <= x <= 170 and 40 <= y <= 260) or (90 <= x <= 320 and 190 <= y <= 260)
            else:  # bouteille
                dedans = (175 <= x <= 225 and 30 <= y <= 110) or ((x - 200) / 100) ** 2 + ((y - 190) / 75) ** 2 <= 1
            if dedans:
                cel[(c, l)] = rng.uniform(.4, 1.0)
    return cel


def tamponner(cel, outil, x, y):
    r = RAYON[outil]
    for l in range(max(0, int((y - r) // MAILLE)), min(RANGS - 1, int((y + r) // MAILLE)) + 1):
        for c in range(max(0, int((x - r) // MAILLE)), min(COLS - 1, int((x + r) // MAILLE)) + 1):
            if (c, l) not in cel:
                continue
            d = math.hypot((c + .5) * MAILLE - x, (l + .5) * MAILLE - y)
            if d >= r:
                continue
            dose = FORCE[outil] * min(1, (1 - d / r) * 1.7) * .2
            cel[(c, l)] = max(0.0, cel[(c, l)] - dose)


def jouer(cel, outil, rng, seuil=.03, limite=60.0):
    main = gestes.Main(rng)
    t, premiere, dernier, essais = 0.0, True, None, 0
    vitesses, sauts = [], 0
    while t < limite:
        if main.restant() < 1 / 60:
            pts = [((c + .5) * MAILLE, (l + .5) * MAILLE, v) for (c, l), v in cel.items() if v > seuil]
            if not pts:
                break
            main.ajouter(gestes.planifier(outil, pts, RAYON[outil], main.derniere, rng, premiere))
            premiere = False
            essais += 1
        p = main.avancer(1 / 60)
        t += 1 / 60
        if p is None:
            dernier = None
            continue
        if dernier is not None:
            d = gestes.dist(dernier, p)
            vitesses.append(d * 60)
            if d > RAYON[outil]:
                sauts += 1
            n = max(1, int(d / 4))
            for k in range(1, n + 1):
                tamponner(cel, outil, dernier[0] + (p[0] - dernier[0]) * k / n, dernier[1] + (p[1] - dernier[1]) * k / n)
        else:
            tamponner(cel, outil, *p)
        dernier = p
    restantes = sum(1 for v in cel.values() if v > seuil)
    return {"duree": round(t, 2), "restantes": restantes, "plans": essais, "vitesses": vitesses, "sauts": sauts}


def humain(rng):
    """Une course de balayage : courbure présente partout, vitesse variable, pas de segment rectiligne parfait."""
    pts = gestes.trace_couloirs("aspirer", [(80, 60, 340), (125, 60, 340), (170, 60, 340)], 56, (60, 80), rng)
    tr = gestes.course("aspirer", pts, (60, 80), rng)
    v = [gestes.dist(tr.pts[i - 1], tr.pts[i]) / max(1e-6, tr.t[i] - tr.t[i - 1]) for i in range(1, len(tr.pts))]
    moy = sum(v) / len(v)
    cv = math.sqrt(sum((x - moy) ** 2 for x in v) / len(v)) / moy
    # plus long morceau « droit » : angle cumulé < 0,5° sur une fenêtre glissante de 40 px
    droit = 0.0
    for i in range(1, len(tr.pts) - 1):
        s, ang, j = 0.0, 0.0, i
        while j < len(tr.pts) - 1 and s < 400:
            a = math.atan2(tr.pts[j][1] - tr.pts[j - 1][1], tr.pts[j][0] - tr.pts[j - 1][0])
            b = math.atan2(tr.pts[j + 1][1] - tr.pts[j][1], tr.pts[j + 1][0] - tr.pts[j][0])
            ang += abs((b - a + math.pi) % (2 * math.pi) - math.pi)
            if ang > math.radians(.5):
                break
            s += gestes.dist(tr.pts[j], tr.pts[j + 1])
            j += 1
        droit = max(droit, s)
    return {"cv_vitesse": round(cv, 3), "plus_long_droit_px": round(droit, 1), "vmin": round(min(v)), "vmax": round(max(v))}


def main():
    ok = True
    for graine in (1, 2, 3):
        for forme in ("ellipse", "L", "bouteille"):
            for outil in gestes.PARAMS:
                rng = random.Random(graine * 100 + len(forme) + len(outil))
                cel = objet(forme, rng)
                r = jouer(cel, outil, rng)
                bon = r["restantes"] == 0 and r["sauts"] == 0 and r["duree"] < 30
                ok &= bon
                print(json.dumps({"verif": "couverture", "forme": forme, "outil": outil, "graine": graine, "ok": bon,
                                  "duree": r["duree"], "restantes": r["restantes"], "plans": r["plans"]}))
    h = humain(random.Random(7))
    bon = h["cv_vitesse"] > .15 and h["plus_long_droit_px"] < 40 and h["vmax"] > 2 * h["vmin"]
    ok &= bon
    print(json.dumps({"verif": "geste humain", "ok": bon, **h}))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
