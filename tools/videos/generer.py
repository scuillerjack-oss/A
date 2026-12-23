#!/usr/bin/env python3
# Générateur de vidéos publicitaires d'À neuf ! (TikTok / Reels / Shorts) — 0.10.0.
# Filme le VRAI jeu dans Chromium (Playwright), en mode « tournage » caché (?tournage=1, absent du build Google Play),
# image par image sur une horloge simulée (vidéo fluide même sur une machine lente), puis monte avec ffmpeg :
# 1080 × 1920, 30 i/s, H.264, ~30 s, bande son = musique générative + bruitages du jeu rendus hors ligne.
#
# Usage (depuis la racine du dépôt) :
#   python3 -I tools/videos/generer.py --nombre 5 --langue fr
# Options : --langue fr|en|tout   --graine N (mêmes vidéos à chaque fois)   --appel bientot|gratuit (par défaut « bientôt » ; « gratuit » une fois le jeu en ligne)
#           --doigt oui|non|auto  --sortie videos   --images DOSSIER (3 images clés par vidéo)   --url http://…/index.html
import argparse, base64, functools, json, math, os, random, shutil, subprocess, sys, tempfile, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FPS = 30
LARGEUR, HAUTEUR, DENSITE = 360, 640, 3          # écran simulé → images 1080 × 1920
ETAPES = ["aspirer", "produit", "frotter", "rincer", "secher"]
DECORS = ["lampe", "plante", "outils", "radio", "enseigne"]
X264 = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS)]


# ---------------------------------------------------------------- serveur local (fichiers du dépôt, sans compilation)
class Silencieux(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def demarrer_serveur():
    httpd = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Silencieux, directory=RACINE))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, f"http://127.0.0.1:{httpd.server_address[1]}/"


# ---------------------------------------------------------------- outils
def adoucir(u):
    u = max(0.0, min(1.0, u))
    return u * u * (3 - 2 * u)


class Encodeur:
    """Un fichier vidéo par plan : les images JPEG passent directement à ffmpeg (aucun PNG sur disque)."""

    def __init__(self, chemin):
        self.chemin = chemin
        self.temp = chemin[:-4] + ".partiel.mp4"
        self.p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS),
                                   "-c:v", "mjpeg", "-i", "-", *X264, "-an", self.temp], stdin=subprocess.PIPE)
        self.images = 0

    def ajouter(self, jpeg):
        self.p.stdin.write(jpeg)
        self.images += 1

    def fermer(self):
        self.p.stdin.close()
        if self.p.wait() != 0:
            raise RuntimeError(f"ffmpeg a échoué pour {self.chemin}")
        os.replace(self.temp, self.chemin)


JS_IMAGE = """(a) => {
  const T = window.__tournage;
  if (a.zoom !== undefined) T.zoom(a.zoom);
  if (a.flash !== undefined) T.flash(a.flash);
  for (const [id, html, classe, op] of a.textes || []) T.texte(id, html, classe, op);
  for (const id of a.effacer || []) T.effacer(id);
  let ecran = null;
  if (a.point) { ecran = T.versEcran(a.point[0], a.point[1]); T.doigt(ecran[0], ecran[1], a.doigt, true); }
  else T.doigt(0, 0, false);
  return ecran;
}"""


class Plateau:
    """Pilote la page du jeu : un appel par image, horloge avancée de 1/30 s, capture JPEG."""

    def __init__(self, page, dossier, doigt):
        self.page = page
        self.cdp = page.context.new_cdp_session(page)
        self.dossier = dossier
        self.doigt = doigt
        self.total = 0               # images déjà montées (toutes scènes)
        self.sons = []               # événements sonores en temps vidéo (s)
        self.plans = []
        self.touche = False
        self.cles = {}               # images clés (jpeg) pour la doc

    def js(self, expr, arg=None):
        return self.page.evaluate(expr, arg)

    def toucher(self, ecran):
        if ecran is None:
            if self.touche:
                self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                self.touche = False
            return
        pt = [{"x": ecran[0], "y": ecran[1], "id": 1, "radiusX": 8, "radiusY": 8, "force": 1}]
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchMove" if self.touche else "touchStart", "touchPoints": pt})
        self.touche = True

    def debut_plan(self, nom):
        self.js("__tournage.journalSon()")
        self.enc = Encodeur(os.path.join(self.dossier, f"plan-{len(self.plans):02d}-{nom}.mp4"))
        self.t0_page = self.js("__tournage.maintenant()")
        self.v0 = self.total / FPS
        self.k = 0

    def image(self, etat=None, cle=None):
        etat = etat or {}
        ecran = self.js(JS_IMAGE, etat)
        self.toucher(ecran)
        n = self.total + 1
        self.page.clock.run_for(round(n * 1000 / FPS) - round(self.total * 1000 / FPS))
        jpeg = self.page.screenshot(type="jpeg", quality=88)
        self.enc.ajouter(jpeg)
        if cle:
            self.cles[cle] = jpeg
        self.total += 1
        self.k += 1

    def fin_plan(self, sons_en_plus=()):
        self.toucher(None)
        self.js("__tournage.doigt(0,0,false)")
        for e in self.js("__tournage.journalSon()"):
            t = self.v0 + max(0.0, e["t"] - self.t0_page - 1000 / FPS) / 1000
            self.sons.append({"t": round(t, 4), "m": e["m"], "args": e["args"]})
        for t, m, args in sons_en_plus:
            self.sons.append({"t": self.v0 + t, "m": m, "args": args})
        self.enc.fermer()
        self.plans.append(self.enc.chemin)


# ---------------------------------------------------------------- trajectoires de doigt (naturelles, fluides)
def trajet(boite, rayon, duree, rng, de=0.0, a=1.0, impact_haut=0):
    """Balayage en lacets arrondis sur la boîte de l'objet (coordonnées du jeu 400 × 300) ; le doigt ralentit aux
    bords comme un vrai doigt, avec un léger tremblement. impact_haut : la haute pression nettoie au-dessus du doigt."""
    marge = rayon * 0.35
    x0 = boite["x0"] + marge + (boite["x1"] - boite["x0"] - 2 * marge) * de
    x1 = boite["x0"] + marge + (boite["x1"] - boite["x0"] - 2 * marge) * a
    y0, y1 = boite["y0"] + marge, boite["y1"] - marge
    lignes = max(2, math.ceil((y1 - y0) / (rayon * 1.05)) + 1)
    t_ligne = duree / lignes
    ph1, ph2 = rng.uniform(0, 6.3), rng.uniform(0, 6.3)
    sens = rng.random() < 0.5

    def pos(t):
        u = max(0.0, t) / t_ligne
        k = int(u)
        f = u - k
        s = (1 - math.cos(math.pi * f)) / 2
        aller = (k % 2 == 0) != sens
        x = x0 + (x1 - x0) * (s if aller else 1 - s)
        m = lignes - 1                       # descend puis remonte (aller-retour), jamais de saut
        c = (k + adoucir(f)) % (2 * m)
        y = y0 + (y1 - y0) * (c if c <= m else 2 * m - c) / m
        x += 3.0 * math.sin(t * 6.1 + ph1)
        y += 2.5 * math.sin(t * 4.3 + ph2)
        return [x, min(300.0, y + impact_haut)]
    return pos


RAYONS = {  # rayon du matériel (src/domain/outils.js, MATERIEL) : sert seulement à espacer les lacets
    "aspirer": [27, 40, 56], "produit": [24, 35, 48], "frotter": [25, 37, 50], "rincer": [24, 36, 50], "secher": [29, 43, 58]}


# ---------------------------------------------------------------- plan d'une vidéo (tiré d'une graine)
def choisir_plan(graine, catalogue, accroches, deja=()):
    rng = random.Random(graine)
    par_id = {o["id"]: o for o in catalogue}
    libres = [a for a in accroches if a["fr"] not in deja] or accroches
    acc = rng.choice(libres)
    candidats = [o for o in acc.get("objets", []) if o in par_id] or list(par_id)
    utilises = set()

    def objet_pour(outil, ids=None, dernier=False):
        ids = ids or [o["id"] for o in catalogue]
        ok = [i for i in ids if i not in utilises and (outil in par_id[i]["etapes"]) and (not dernier or par_id[i]["etapes"][-1] == outil)]
        if not ok:
            ok = [i for i in ids if i not in utilises and outil in par_id[i]["etapes"]] or [o["id"] for o in catalogue if outil in o["etapes"]]
        i = rng.choice(ok)
        utilises.add(i)
        return i

    def scene_objet(id_, niveau_min=3):
        niveau = max(rng.randint(niveau_min, 5), par_id[id_]["atelierMin"])
        decor = DECORS[:]
        rng.shuffle(decor)
        return {"objet": id_, "niveau": niveau, "atelier": niveau, "graine": rng.randint(1, 99999),
                "numero": rng.randint(8, 70), "ameliorations": decor[:niveau - 1],
                "paliers": {e: rng.choice([1, 2, 2]) for e in ETAPES}}

    a = rng.choice(candidats)
    utilises.add(a)
    accroche = scene_objet(a, 4)
    accroche["outil"] = par_id[a]["etapes"][0]
    milieu_outils = [e for e in ["aspirer", "produit", "frotter", "rincer"] if e != accroche["outil"]]
    nb = 3 if rng.random() < 0.75 else 2
    milieu_outils = sorted(rng.sample(milieu_outils, nb), key=ETAPES.index)
    milieux = []
    for outil in milieu_outils:
        s = scene_objet(objet_pour(outil))
        s["outil"] = outil
        milieux.append(s)
    final = scene_objet(objet_pour("secher", dernier=True))
    final["outil"] = par_id[final["objet"]]["etapes"][-1]
    rue = rng.random() < 0.7
    bonus = None
    if not rue or nb == 2:                    # sans la rue (ou avec 2 plans seulement) : un 2e « à neuf » sur un autre objet
        bonus = scene_objet(objet_pour("rincer", dernier=False), 4)
        bonus["outil"] = par_id[bonus["objet"]]["etapes"][-1]
    return {
        "graine": graine, "accroche": acc, "a": accroche, "milieux": milieux, "final": final, "bonus": bonus,
        "rue": rue, "doigt": rng.random() < 0.7,
        "relance": rng.randrange(4), "musique": rng.randint(1, 10 ** 6),
    }


# ---------------------------------------------------------------- tournage des plans
def pop(k, n_in=6):
    return adoucir(k / n_in)


def preparer(pl, s, etapes_avant=None, fraction_derniere=None):
    info = pl.js("(s) => __tournage.preparer(s)", s)
    etapes = info["etapes"]
    outil = s["outil"]
    for e in etapes[:etapes.index(outil)] if etapes_avant is None else etapes_avant:
        pl.js("(e) => __tournage.avancer(e)", e)
    if fraction_derniere:
        pl.js("([e, f]) => __tournage.avancer(e, f)", [outil, fraction_derniere])
    pl.js("(o) => __tournage.outil(o)", outil)
    return info


def plan_nettoyage(pl, s, duree, rng, textes=(), zoom=(1.06, 1.0), flash=True, attente=0, cle=None):
    info = preparer(pl, s)
    outil = s["outil"]
    rayon = RAYONS[outil][s["paliers"][outil]]
    pos = trajet(info["boite"], rayon, duree - attente / FPS, rng, impact_haut=55 if outil == "rincer" else 0)
    pl.debut_plan(f"{outil}-{s['objet']}")
    n = round(duree * FPS)
    for k in range(n):
        etat = {"zoom": zoom[0] + (zoom[1] - zoom[0]) * adoucir(k / n), "doigt": pl.doigt,
                "flash": 0.6 * (1 - pop(k, 5)) if flash else 0,
                "textes": [[i, h, c, pop(k - d) if k < n - 5 else (n - k) / 5] for i, h, c, d in textes]}
        if k >= attente:
            etat["point"] = pos((k - attente) / FPS)
        pl.image(etat, cle=cle if k == n // 2 else None)
    pl.js("__tournage.effacer()")
    pl.fin_plan()


def plan_a_neuf(pl, s, rng, texte_aneuf, flash=True, cle=None):
    info = preparer(pl, s, fraction_derniere=0.5)
    outil = s["outil"]
    rayon = RAYONS[outil][s["paliers"][outil]]
    pos = trajet(info["boite"], rayon, 1.6, rng, de=0.42, a=1.0, impact_haut=55 if outil == "rincer" else 0)
    pl.debut_plan(f"aneuf-{s['objet']}")
    k, fini_a = 0, None
    while True:
        etat = {"zoom": 1.0 + 0.05 * adoucir(k / 60), "doigt": pl.doigt, "flash": 0.6 * (1 - pop(k, 5)) if flash else 0}
        if fini_a is None:
            etat["point"] = pos(k / FPS)
            if k % 4 == 0 and pl.js("__tournage.mesure()")["fini"]:
                fini_a = k
        if fini_a is not None:
            j = k - fini_a
            etat["textes"] = [["aneuf", texte_aneuf, "t-centre", pop(j, 5)]]
        pl.image(etat, cle=cle if fini_a is not None and k - fini_a == 12 else None)
        k += 1
        if fini_a is None and k > 7 * FPS:      # filet de sécurité : jamais de boucle sans fin
            fini_a = k
        if fini_a is not None and k - fini_a >= 42:
            break
    pl.js("__tournage.effacer()")
    pl.fin_plan()


def plan_rue(pl, textes, musique):
    pl.js("__tournage.rue(1)")
    pl.debut_plan("rue")
    n = round(5.0 * FPS)
    agrandir = {round(FPS * t) for t in (1.25, 2.05, 2.85, 3.65)}
    for k in range(n):
        if k in agrandir:
            niveau = pl.js("__tournage.agrandir()")
            musique.append({"t": pl.v0 + k / FPS, "niveau": niveau})
        tx = [["rue", textes["rue"], "t-haut", pop(k)]]
        if k >= 2.4 * FPS:
            tx.append(["rue2", textes["rue_fin"], "t-bas", pop(k - round(2.4 * FPS))])
        pl.image({"flash": 0.6 * (1 - pop(k, 5)), "textes": tx})
    pl.js("__tournage.effacer()")
    pl.fin_plan()


def plan_avant_apres(pl, s, textes, cle=None):
    info = pl.js("(s) => __tournage.preparer(s)", s)
    pl.page.clock.run_for(60)
    pl.js("__tournage.photoAvant()")
    for e in info["etapes"]:
        pl.js("(e) => __tournage.avancer(e)", e)
    pl.js("__tournage.outil('secher')")
    pl.debut_plan(f"avant-apres-{s['objet']}")
    n = round(4.2 * FPS)
    avant, apres = textes["avant_apres"]
    a0, a1 = 10, 52
    for k in range(n):
        u = adoucir((k - a0) / (a1 - a0))
        pl.js("([u, l]) => __tournage.avantApres(u, l)", [u, [avant, apres]])
        if k == a1:
            pl.js("__tournage.briller()")
        pl.image({"flash": 0.6 * (1 - pop(k, 5)), "textes": [["res", textes["resultat"], "t-haut", pop(k)]]},
                 cle=cle if k == (a0 + a1) // 2 else None)
    pl.js("__tournage.finAvantApres(); __tournage.effacer()")
    pl.fin_plan(sons_en_plus=[(a1 / FPS, "jouer", ["propre"])])


def plan_fin(pl, textes, appel, anglais, cle=None):
    pl.debut_plan("fin")
    n = round(3.0 * FPS)
    for k in range(n):
        pl.js("([a, p, o, en]) => __tournage.fin(true, a, p, o, en)", [textes["appel"][appel], textes["petit"], pop(k, 8), anglais])
        pl.image({"flash": 0.5 * (1 - pop(k, 6))}, cle=cle if k == n - 10 else None)
    pl.js("__tournage.fin(false)")
    pl.fin_plan(sons_en_plus=[(0.05, "jouer", ["succes"])])


# ---------------------------------------------------------------- une vidéo complète
def tourner(navigateur, url, plan, langue, sortie, textes_tous, appel, doigt_force, dossier_images):
    textes = textes_tous[langue]
    rng = random.Random(plan["graine"] * 7 + (1 if langue == "en" else 0))
    temp = tempfile.mkdtemp(prefix="a-neuf-video-")
    ctx = navigateur.new_context(viewport={"width": LARGEUR, "height": HAUTEUR}, device_scale_factor=DENSITE,
                                 is_mobile=True, has_touch=True, locale="fr-FR" if langue == "fr" else "en-US")
    page = ctx.new_page()
    erreurs = []
    page.on("pageerror", lambda e: erreurs.append(str(e)))
    page.clock.install(time=1767225600000)
    page.goto(url + "index.html?tournage=1")
    page.wait_for_function("window.__tournagePret")
    page.evaluate("window.__tournagePret")
    doigt = plan["doigt"] if doigt_force is None else doigt_force
    pl = Plateau(page, temp, doigt)
    musique = [{"t": 0, "niveau": plan["a"]["atelier"]}]
    debut = time.time()

    accroche = plan["accroche"][langue]
    a = plan["a"]
    plan_nettoyage(pl, a, 4.5, rng, textes=[("acc", accroche, "t-haut", 0)], zoom=(1.14, 1.0), flash=False,
                   attente=16, cle="1-accroche")
    musique.append({"t": pl.total / FPS, "niveau": plan["milieux"][0]["atelier"]})
    for i, s in enumerate(plan["milieux"]):
        tx = [("outil", textes["outils"][s["outil"]], "t-bas t-bandeau", 2)]
        if i == len(plan["milieux"]) - 1:
            tx.append(("rel", textes["relance"][plan["relance"]], "t-haut", 4))
        plan_nettoyage(pl, s, 3.6, rng, textes=tx, zoom=(1.0, 1.07) if i % 2 == 0 else (1.08, 1.0),
                       cle="2-nettoyage" if s["outil"] in ("produit", "rincer") and "2-nettoyage" not in pl.cles else None)
    plan_a_neuf(pl, plan["final"], rng, textes["aneuf"], cle="2b-aneuf")
    if plan["bonus"]:
        plan_a_neuf(pl, plan["bonus"], rng, textes["aneuf"])
    if plan["rue"]:
        plan_rue(pl, textes, musique)
    plan_avant_apres(pl, a, textes, cle="3-avant-apres")
    plan_fin(pl, textes, appel, langue == "en", cle="4-fin")
    duree = pl.total / FPS

    # bande son hors ligne (synthés du jeu)
    page.goto(url + "tools/videos/bande-son.html")
    page.wait_for_function("window.bandeSonPrete")
    wav = page.evaluate("(p) => window.rendre(p)", {"duree": duree, "evenements": pl.sons, "musique": musique,
                                                    "graine": plan["musique"], "volumeMusique": .6, "volumeSons": .5})
    ctx.close()
    if erreurs:
        raise RuntimeError("erreurs dans la page : " + " | ".join(erreurs[:3]))
    chemin_wav = os.path.join(temp, "son.wav")
    with open(chemin_wav, "wb") as f:
        f.write(base64.b64decode(wav))

    # montage : plans collés sans réencodage, puis son (AAC) ajouté sans toucher à l'image
    liste = os.path.join(temp, "plans.txt")
    with open(liste, "w") as f:
        for p in pl.plans:
            f.write(f"file '{p}'\n")
    image_seule = os.path.join(temp, "image.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", liste, "-c", "copy", image_seule], check=True)
    nom = f"a-neuf-{langue}-{plan['graine']}"
    final = os.path.join(sortie, nom + ".mp4")
    partiel = os.path.join(sortie, nom + ".partiel.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", image_seule, "-i", chemin_wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.9:level=false,afade=t=in:d=0.15,afade=t=out:st={duree - 0.8:.2f}:d=0.8",
                    "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", partiel], check=True)
    os.replace(partiel, final)
    if dossier_images:
        os.makedirs(dossier_images, exist_ok=True)
        cles = ["1-accroche", "2-nettoyage" if "2-nettoyage" in pl.cles else "2b-aneuf", "3-avant-apres"]
        for c in cles:
            with open(os.path.join(dossier_images, f"{nom}-{c}.jpg"), "wb") as f:
                f.write(pl.cles[c])
    shutil.rmtree(temp, ignore_errors=True)
    print(f"  {final}  ({duree:.1f} s, {len(pl.plans)} plans, tourné en {time.time() - debut:.0f} s)", flush=True)
    return final


def main():
    ap = argparse.ArgumentParser(description="Vidéos publicitaires d'À neuf ! (vraies images du jeu)")
    ap.add_argument("--nombre", type=int, default=1)
    ap.add_argument("--langue", choices=["fr", "en", "tout"], default="fr")
    ap.add_argument("--graine", type=int, default=None, help="même graine = mêmes vidéos")
    ap.add_argument("--appel", choices=["bientot", "gratuit"], default="bientot",
                    help="texte de fin : « Bientôt sur Google Play » (par défaut) ; --appel gratuit une fois le jeu en ligne")
    ap.add_argument("--doigt", choices=["auto", "oui", "non"], default="auto")
    ap.add_argument("--sortie", default=os.path.join(RACINE, "videos"))
    ap.add_argument("--images", default=None, help="dossier où copier 3 images clés par vidéo")
    ap.add_argument("--url", default=None, help="URL du jeu (par défaut : serveur local sur les fichiers du dépôt)")
    a = ap.parse_args()
    for outil in ("ffmpeg",):
        if not shutil.which(outil):
            sys.exit(f"{outil} introuvable : installe-le (sudo apt install ffmpeg).")
    with open(os.path.join(RACINE, "tools", "videos", "accroches.json"), encoding="utf-8") as f:
        donnees = json.load(f)
    os.makedirs(a.sortie, exist_ok=True)
    graine = a.graine if a.graine is not None else int(time.time()) % 100000
    langues = ["fr", "en"] if a.langue == "tout" else [a.langue]
    doigt = None if a.doigt == "auto" else a.doigt == "oui"
    httpd, url = (None, a.url.rsplit("/", 1)[0] + "/") if a.url else demarrer_serveur()
    faites = []
    with sync_playwright() as p:
        nav = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        page = nav.new_page()
        page.goto(url + "index.html?tournage=1")
        page.wait_for_function("window.__tournagePret")
        page.evaluate("window.__tournagePret")
        catalogue = page.evaluate("__tournage.catalogue()")
        page.close()
        deja = []
        print(f"À neuf ! — {a.nombre} vidéo(s), graine {graine}, langue(s) {', '.join(langues)}", flush=True)
        for i in range(a.nombre):
            plan = choisir_plan(graine + i, catalogue, donnees["accroches"], deja)
            deja.append(plan["accroche"]["fr"])
            for langue in langues:
                faites.append(tourner(nav, url, plan, langue, a.sortie, donnees["textes"], a.appel, doigt, a.images))
        nav.close()
    if httpd:
        httpd.shutdown()
    print(f"Terminé : {len(faites)} vidéo(s) dans {a.sortie}")


if __name__ == "__main__":
    main()
