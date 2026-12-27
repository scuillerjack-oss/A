#!/usr/bin/env python3
# Générateur de vidéos publicitaires d'À neuf ! (TikTok / Reels / Shorts) — v2 (0.12.0).
# Filme le VRAI jeu dans Chromium (Playwright), en mode « tournage » caché (?tournage=1, absent du build Google Play),
# image par image sur une horloge simulée, puis monte avec ffmpeg : 1080 × 1920, 60 i/s, H.264, 20-30 s.
#
# v2 : UN objet héros suivi de la crasse à « À neuf ! » (aspirateur → mousse → brosse → haute pression → séchage),
# gestes humains planifiés sur la VRAIE carte de saleté (gestes.py : aucune zone oubliée), caméra qui suit la main en
# douceur, accélérés / ralentis (l'horloge du jeu avance plus ou moins vite par image : aucune image dupliquée),
# coupes calées sur le tempo de la musique, textes façon « natif TikTok », avant/après glissé à la main, carte de fin.
#
# Usage (depuis la racine du dépôt) :
#   python3 -I tools/videos/generer.py --nombre 3 --langue fr
# Options : --langue fr|en|tout   --graine N (mêmes vidéos à chaque fois)   --appel bientot|gratuit (par défaut « bientôt »)
#           --objet ID (objet héros imposé)   --theme saint-valentin   --rue (montrer l'atelier qui grandit)
#           --fps 60|30   --sortie videos   --images DOSSIER (4 images clés par vidéo)   --url http://…/index.html
import argparse, base64, functools, json, math, os, random, shutil, subprocess, sys, tempfile, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gestes  # noqa: E402
from gestes import adoucir, doux, sortie_ressort, points_carte  # noqa: E402

RACINE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LARGEUR, HAUTEUR, DENSITE = 360, 640, 3          # écran simulé → images 1080 × 1920
ETAPES = ["aspirer", "produit", "frotter", "rincer", "secher"]
DECORS = ["lampe", "plante", "outils", "radio", "enseigne"]
TEMPO = {"cabane": 70, "boutique": 80, "enseigne": 90}   # src/presentation/musique.js (AMBIANCES)
# ce qui reste « visible » pour chaque outil (seuil sur la carte de saleté du jeu) : on nettoie jusqu'à 0 cellule
SEUIL_VISUEL = {"aspirer": .03, "produit": .1, "frotter": .045, "rincer": .03, "secher": .03}
THEMES = {"saint-valentin": {"url": "&evenement=saint-valentin", "accroches": "accroches_saint_valentin"}}
FPS = 60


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


class Encodeur:
    """Toute la vidéo en un seul flux : les images JPEG passent directement à ffmpeg (aucun fichier image sur disque)."""

    def __init__(self, chemin, fps):
        self.chemin = chemin
        self.p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(fps),
                                   "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                                   "-pix_fmt", "yuv420p", "-r", str(fps), "-g", str(fps), "-an", chemin], stdin=subprocess.PIPE)

    def ajouter(self, jpeg):
        self.p.stdin.write(jpeg)

    def fermer(self):
        self.p.stdin.close()
        if self.p.wait() != 0:
            raise RuntimeError(f"ffmpeg a échoué pour {self.chemin}")


JS_IMAGE = """(a) => {
  const T = window.__tournage;
  if (a.camera) T.camera(...a.camera);
  for (const t of a.textes || []) T.texte(...t);
  for (const id of a.effacer || []) T.effacer(id);
  let ecran = null;
  if (a.point) ecran = T.versEcran(a.point[0], a.point[1]);
  return ecran;
}"""


class Plateau:
    """Pilote la page : par image, place la caméra et les textes, pose le doigt (vrai toucher CDP), avance l'horloge
    du jeu de vitesse × 1/FPS s, peint la surface UNE fois, capture en JPEG."""

    def __init__(self, page, encodeur, fps):
        self.page = page
        self.cdp = page.context.new_cdp_session(page)
        self.enc = encodeur
        self.fps = fps
        self.total = 0               # images montées
        self.horloge = 0.0           # temps du jeu écoulé depuis le début (ms, flottant)
        self.reperes = []            # (heure du jeu en ms, heure vidéo en s) pour recaler les sons
        self.musique_evts = []
        self.touche = False
        self.cles = {}
        self.repetition = bool(os.environ.get("A_NEUF_VIDEO_REPETITION"))

    def js(self, expr, arg=None):
        return self.page.evaluate(expr, arg)

    def toucher(self, ecran):
        if ecran is None:
            if self.touche:
                self.cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
                self.touche = False
            return
        # 0.15.0 : un identifiant de toucher NEUF à chaque pose du doigt (sinon Chrome pouvait ignorer une nouvelle pose
        # avec l'identifiant d'un toucher qu'il croyait encore actif : la brosse ne frottait plus du tout)
        if not self.touche:
            self.id_toucher = getattr(self, "id_toucher", 0) + 1
            # 0.15.0 : le doigt doit se POSER sur la surface de jeu. Un geste qui démarrait dans un coin arrondi du
            # plateau (ou hors du cadre zoomé) touchait <html> : tout le geste était perdu (brosse sans effet à l'image).
            ecran = self.page.evaluate("""(p) => {
              const cv = document.getElementById('surface');
              const r = cv.getBoundingClientRect();
              const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
              for (let k = 0; k <= 20; k++) {
                const x = p[0] + (cx - p[0]) * k / 20, y = p[1] + (cy - p[1]) * k / 20;
                if (document.elementFromPoint(x, y) === cv) return [x, y];
              }
              return [cx, cy];
            }""", list(ecran))
        pt = [{"x": ecran[0], "y": ecran[1], "id": self.id_toucher, "radiusX": 9, "radiusY": 9, "force": .8}]
        self.cdp.send("Input.dispatchTouchEvent", {"type": "touchMove" if self.touche else "touchStart", "touchPoints": pt})
        self.touche = True

    def avancer(self, ms):
        avant = round(self.horloge)
        self.horloge += ms
        pas = round(self.horloge) - avant
        if pas > 0:
            self.page.clock.run_for(pas)

    def image(self, etat=None, vitesse=1.0, cle=None, capturer=True):
        etat = dict(etat or {})
        etat["textes"] = [x for x in etat.get("textes", []) if x]
        ecran = self.js(JS_IMAGE, etat)
        self.toucher(ecran)
        self.avancer(vitesse * 1000 / self.fps)
        self.js("__tournage.peindre()")
        if not capturer:
            return
        if self.repetition:      # répétition (réglages) : même temps, aucune capture
            self.reperes.append((0, self.total / self.fps))
            self.total += 1
            return
        # capture Playwright = vrais pixels de l'appareil (1080 × 1920) ; la capture CDP brute rendrait 360 × 640
        jpeg = self.page.screenshot(type="jpeg", quality=90)
        self.enc.ajouter(jpeg)
        self.reperes.append((self.js("__tournage.maintenant()"), self.total / self.fps))
        if cle:
            self.cles[cle] = jpeg
        self.total += 1

    def lever(self):
        self.toucher(None)

    @property
    def t(self):
        return self.total / self.fps

    def sons(self):
        """Journal des bruitages du jeu (heure du jeu) → heures de la vidéo (accélérés et ralentis compris)."""
        evts = self.js("__tournage.journalSon()")
        sortie = []
        import bisect
        heures = [h for h, _ in self.reperes]
        for e in evts:
            i = bisect.bisect_left(heures, e["t"])
            if i >= len(heures):
                continue
            if i == 0:
                v = self.reperes[0][1]
            else:
                (h0, v0), (h1, v1) = self.reperes[i - 1], self.reperes[i]
                v = v0 + (v1 - v0) * ((e["t"] - h0) / (h1 - h0) if h1 > h0 else 0)
            sortie.append({"t": round(v, 4), "m": e["m"], "args": e["args"]})
        return sortie


# ---------------------------------------------------------------- mixage (comme un monteur : bruitages compressés, musique présente)
def sonie(chemin):
    """Sonie intégrée (LUFS) mesurée par ffmpeg (ebur128) ; -70 si silence."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", chemin, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True)
    lignes = [l for l in r.stderr.splitlines() if l.strip().startswith("I:")]
    try:
        return float(lignes[-1].split()[1])
    except (IndexError, ValueError):
        return -70.0


def mixer(pistes, temp, musique_lufs=-20.5, bruitages_lufs=-16.5):
    """Bruitages : compresseur (l'aspirateur ne doit plus écraser le reste) ; musique : niveau constant et présent ;
    puis sonie finale -14 LUFS (réseaux sociaux) et limiteur."""
    comp = os.path.join(temp, "bruitages-comp.wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", pistes["bruitages"], "-af",
                    "acompressor=threshold=0.06:ratio=4:attack=4:release=140:makeup=2", comp], check=True)
    gm = musique_lufs - sonie(pistes["musique"])
    gb = bruitages_lufs - sonie(comp)
    sortie = os.path.join(temp, "son.wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", pistes["musique"], "-i", comp, "-filter_complex",
                    f"[0]volume={gm:.2f}dB[m];[1]volume={gb:.2f}dB[b];[m][b]amix=inputs=2:normalize=0,"
                    "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.89:level=false", sortie], check=True)
    return sortie


# ---------------------------------------------------------------- caméra
class Camera:
    """Caméra « opérateur » : zoom et cadrage qui suivent la main avec retard (ressort amorti), jamais de saccade."""

    def __init__(self, boite, fps):
        self.fps = fps
        self.boite = boite
        self.centre = ((boite["x0"] + boite["x1"]) / 2, (boite["y0"] + boite["y1"]) / 2)
        # 0.14.0 : cadrage serré : l'objet remplit ~96 % de la largeur (ou ~58 % de la hauteur), sans jamais être coupé
        w, h = boite["x1"] - boite["x0"], boite["y1"] - boite["y0"]
        echelle = LARGEUR / 400
        self.k_base = max(1.15, min(2.1, .96 * LARGEUR / (w * echelle), .58 * HAUTEUR / (h * echelle)))
        self.pos = list(self.centre)
        self.vit = [0.0, 0.0]
        self.premiere = True
        self.k = self.k_base
        self.ecran = (LARGEUR / 2, HAUTEUR * .55)

    def suivre(self, cible, k, suivi=.35, raideur=2.6):
        """cible : point d'action (repère du jeu) ou None ; k : zoom voulu ; suivi : part de la main dans le cadrage."""
        dt = 1 / self.fps
        if self.premiere and cible is not None:
            self.pos = [self.centre[0] + (cible[0] - self.centre[0]) * suivi, self.centre[1] + (cible[1] - self.centre[1]) * suivi * .8]
        self.premiere = False
        but = self.centre if cible is None else (self.centre[0] + (cible[0] - self.centre[0]) * suivi,
                                                  self.centre[1] + (cible[1] - self.centre[1]) * suivi * .8)
        w = raideur
        for i in (0, 1):  # ressort critique
            a = w * w * (but[i] - self.pos[i]) - 2 * w * self.vit[i]
            self.vit[i] += a * dt
            self.pos[i] += self.vit[i] * dt
        self.k = k
        return [self.k, self.pos[0], self.pos[1], self.ecran[0], self.ecran[1]]


# ---------------------------------------------------------------- textes (puces façon texte natif des réseaux)
def equilibrer(texte, largeur=23):
    """Coupe une phrase en lignes d'à peu près même longueur (≤ largeur caractères si possible), de préférence après
    une ponctuation : pas de mot seul sur une ligne, comme un monteur qui place ses retours à la ligne à la main."""
    if "\n" in texte or len(texte) <= largeur:
        return texte
    mots = texte.split(" ")
    n = max(2, math.ceil(len(texte) / largeur))
    meilleur = None

    def essayer(debut, reste, lignes):
        nonlocal meilleur
        if reste == 1:
            lignes = lignes + [" ".join(mots[debut:])]
            longueurs = [len(l) for l in lignes]
            cout = max(longueurs) - min(longueurs) + 4 * max(0, max(longueurs) - largeur)
            cout -= sum(6 for l in lignes[:-1] if l[-1] in ".,;:…!?")
            if meilleur is None or cout < meilleur[0]:
                meilleur = (cout, lignes)
            return
        for i in range(debut + 1, len(mots) - reste + 2):
            essayer(i, reste - 1, lignes + [" ".join(mots[debut:i])])
    essayer(0, min(n, len(mots)), [])
    return "\n".join(meilleur[1])


def puce(texte):
    return "<br>".join(f"<span>{ligne}</span>" for ligne in equilibrer(texte).split("\n"))


def anim_texte(id_, html, classe, t, t_in, t_out=None, dur_in=.32, dur_out=.22):
    """Apparition : monte de 14 px, léger rebond, flou → net ; disparition : fond + monte un peu."""
    if t < t_in:
        return None
    u = (t - t_in) / dur_in
    o = adoucir(u * 1.6)
    dy = 14 * (1 - sortie_ressort(u))
    k = .94 + .06 * sortie_ressort(u)
    flou = max(0.0, 5 * (1 - u * 2))
    if t_out is not None and t >= t_out:
        v = (t - t_out) / dur_out
        o *= 1 - adoucir(v)
        dy -= 8 * adoucir(v)
    return [id_, html, classe, round(o, 3), f"translateY({dy:.2f}px) scale({k:.4f})", round(flou, 2)]


# ---------------------------------------------------------------- plan d'une vidéo (tiré d'une graine)
def choisir_plan(graine, catalogue, accroches, deja=(), objet=None, theme=None):
    rng = random.Random(graine)
    if theme and not objet:   # objets de l'événement en priorité (fiche d'objet : evenement = theme)
        catalogue = [o for o in catalogue if o.get("evenement") == theme] or catalogue
    par_id = {o["id"]: o for o in catalogue}
    libres = [a for a in accroches if a["fr"] not in deja] or accroches
    if objet:
        avec = [a for a in libres if objet in a.get("objets", [])] or [a for a in libres if not a.get("objets")] or libres
        acc = rng.choice(avec)
        heros = objet
    else:
        acc = rng.choice(libres)
        candidats = [o for o in acc.get("objets", []) if o in par_id] or list(par_id)
        heros = rng.choice(candidats)
    niveau = max(rng.choice([4, 5, 5]), par_id[heros]["atelierMin"])
    decor = DECORS[:]
    rng.shuffle(decor)
    return {
        "graine": graine, "accroche": acc,
        "heros": {"objet": heros, "niveau": niveau, "atelier": niveau, "graine": rng.randint(1, 99999),
                  "numero": rng.randint(8, 70), "ameliorations": decor[:niveau - 1],
                  "paliers": {"aspirer": 2, "produit": 2, "frotter": 2, "rincer": 2, "secher": rng.choice([1, 2])}},
        "musique": rng.randint(1, 10 ** 6), "relance": rng.randrange(4),
    }


# ---------------------------------------------------------------- un outil, de la saleté à zéro, filmé
class Rythme:
    """Grille de la musique : les coupes tombent sur un temps (ou un demi-temps)."""

    def __init__(self, tempo):
        self.temps = 60 / tempo

    def prochaine(self, t, division=1):
        p = self.temps / division
        return math.ceil(t / p - 1e-6) * p


def tourner_outil(pl, cam, main, outil, rng, rythme, opts):
    """Nettoie l'objet avec cet outil jusqu'à ce qu'il ne reste RIEN de visible ; s'arrête sur un temps de la musique.
    opts : vitesse(t) (accéléré/ralenti), zoom(t), suivi, textes(t) → liste, preroll (images non filmées)."""
    pl.js("(o) => __tournage.outil(o)", outil)
    r = pl.js("(o) => __tournage.rayon(o)", outil)
    # conversion impact → doigt (vraie règle du jeu : la haute pression agit au-dessus du doigt)
    table = [pl.js("([o, y]) => __tournage.doigtPour(o, 200, y)", [outil, y])[1] - y for y in range(0, 305, 5)]

    def doigt(p):
        i = max(0, min(len(table) - 2, int(p[1] // 5)))
        u = max(0.0, min(1.0, p[1] / 5 - i))
        # le doigt reste sur la surface (sinon le geste ne commence pas ou part sur l'interface)
        return [max(1.5, min(398.5, p[0])), max(1.5, min(298.5, p[1] + table[i] + (table[i + 1] - table[i]) * u))]

    seuil = SEUIL_VISUEL[outil]
    premiere = True
    essais = 0
    fini_t = None
    t0 = pl.t
    k_local = 0
    preroll = opts.get("preroll", 0)
    fin = None
    hors_champ = False
    while True:
        t = pl.t - t0
        if fini_t is None and main.restant() < 2.5 / FPS:
            pts = points_carte(pl.js("([o, s]) => __tournage.carte(o, s)", [outil, seuil]))
            mesure = pl.js("__tournage.mesure()")
            if not pts and mesure["etapes"].get(outil, True):
                fini_t = t
            elif essais > 40:
                fini_t = t
            else:
                if not pts:   # étape pas encore validée par le jeu mais plus rien de visible : un balayage large de tout l'objet
                    pts = points_carte(pl.js("([o, s]) => __tournage.carte(o, s)", [outil, 0])) or points_carte(pl.js("__tournage.cellules()"))
                main.ajouter(gestes.planifier(outil, pts, r, main.derniere, rng, premiere))
                premiere = False
                essais += 1
        if fini_t is not None and fin is None:
            fin = rythme.prochaine(pl.t + opts.get("queue", .18), 2) - t0
        if fin is not None and t >= fin - 1e-6:
            break
        if hors_champ and fini_t is not None:
            break
        if not hors_champ and opts.get("visible_max") and fini_t is None and t >= rythme.prochaine(t0 + opts["visible_max"], 2) - t0 - 1e-6:
            hors_champ = True   # la suite (invisible sous la mousse) se termine hors champ : coupe franche sur le temps
        vitesse = opts["vitesse"](t) if fini_t is None else 1.0
        p = main.avancer(vitesse / FPS) if fini_t is None else None
        if fini_t is not None:
            main.vider()
        etat = {"camera": cam.suivre(main.derniere if p else None, opts["zoom"](t), opts.get("suivi", .35)),
                "textes": [x for x in opts.get("textes", lambda t: [])(t) if x]}
        if p:
            etat["point"] = doigt(p)
        capturer = k_local >= preroll and not hors_champ
        if k_local < preroll:
            t0 = pl.t + 0  # le temps du plan ne commence qu'à la première image filmée
        pl.image(etat, vitesse=vitesse, capturer=capturer, cle=opts.get("cle") if capturer and abs(t - opts.get("t_cle", -9)) < .5 / FPS else None)
        k_local += 1
        if fini_t is None and t > opts.get("duree_max", 14):
            fini_t = t
    pl.lever()
    if os.environ.get("A_NEUF_VIDEO_DEBUG"):
        print(f"    {outil}: {pl.t - t0:.2f} s vidéo, {essais} plans de geste, fini à {fini_t:.2f} s", file=sys.stderr, flush=True)
    return pl.t - t0


# ---------------------------------------------------------------- une vidéo complète
def tourner(navigateur, url, plan, langue, sortie, textes_tous, appel, dossier_images, theme, rue):
    textes = textes_tous[langue]
    rng = random.Random(plan["graine"] * 7 + (1 if langue == "en" else 0))
    temp = tempfile.mkdtemp(prefix="a-neuf-video-")
    ctx = navigateur.new_context(viewport={"width": LARGEUR, "height": HAUTEUR}, device_scale_factor=DENSITE,
                                 is_mobile=True, has_touch=True, locale="fr-FR" if langue == "fr" else "en-US")
    page = ctx.new_page()
    erreurs = []
    page.on("pageerror", lambda e: erreurs.append(str(e)))
    page.clock.install(time=1767225600000)
    page.goto(url + "index.html?tournage=1" + (THEMES[theme]["url"] if theme else ""))
    page.wait_for_function("window.__tournagePret")
    page.evaluate("window.__tournagePret")
    page.evaluate("__tournage.imageParImage(true); __tournage.densite(1.8); __tournage.fondFlou(true)")
    image_seule = os.path.join(temp, "image.mp4")
    enc = Encodeur(image_seule, FPS)
    pl = Plateau(page, enc, FPS)
    debut = time.time()

    h = plan["heros"]
    info = pl.js("(s) => __tournage.preparer(s)", h)
    ambiance = "cabane" if h["atelier"] <= 1 else "boutique" if h["atelier"] <= 3 else "enseigne"
    rythme = Rythme(TEMPO[ambiance])
    B = rythme.temps
    cam = Camera(info["boite"], FPS)
    kb = cam.k_base
    main = gestes.Main(rng)
    pl.page.clock.run_for(50)
    pl.js("__tournage.peindre(); __tournage.photoAvant()")
    accroche = plan["accroche"][langue]
    t_rel = textes["suspense"][plan["relance"] % len(textes["suspense"])]

    # 1. ACCROCHE + aspirateur : gros plan crasseux, la main déjà en mouvement dès la 1re image
    pl_t0 = pl.t
    dz = rng.choice([1.03, 1.05])   # léger zoom de départ : gros plan sans couper l'objet
    duree = tourner_outil(pl, cam, main, "aspirer", rng, rythme, {
        "preroll": 8, "suivi": .25, "cle": "1-accroche", "t_cle": .9,
        "zoom": lambda t: kb * (dz - (dz - 1.0) * doux(t / 2.6)),
        "vitesse": lambda t: 1.0 + .45 * doux((t - 1.6) / 1.0),
        "textes": lambda t: [anim_texte("acc", puce(accroche), "t-haut t-puce", t, .12, 2.5)]})
    t_acc_fin = pl.t
    # 2. MOUSSE : zigzags rapides
    t1 = pl.t
    tourner_outil(pl, cam, main, "produit", rng, rythme, {
        "suivi": .4, "zoom": lambda t: kb * (1.0 + .03 * doux(t / 2.5)),
        "vitesse": lambda t: 1.35 + .9 * doux((t - .4) / .7), "visible_max": 2.9})
    pl.js("__tournage.effacer('acc')")
    # 3. BROSSE : on insiste sur la grosse tache (léger ralenti), puis accéléré
    tourner_outil(pl, cam, main, "frotter", rng, rythme, {
        "suivi": .55, "zoom": lambda t: kb * (1.12 - .12 * doux((t - 1.2) / 1.5)),
        "vitesse": lambda t: .8 + 1.2 * doux((t - 1.0) / 1.0), "duree_max": 30, "visible_max": 2.3,
        "cle": "2-brosse", "t_cle": .8,
        "textes": lambda t: [anim_texte("rel", puce(t_rel), "t-haut t-puce", t, .35, 9)]})
    pl.js("__tournage.effacer('rel')")
    # 4. HAUTE PRESSION : le jet démarre pile sur la coupe
    tourner_outil(pl, cam, main, "rincer", rng, rythme, {
        "suivi": .4, "zoom": lambda t: kb * (1.06 - .06 * doux(t / 3)),
        "vitesse": lambda t: .85 + .7 * doux((t - .7) / 1.0), "cle": "3-haute-pression", "t_cle": 1.0,
        "textes": lambda t: [anim_texte("hp", puce(textes["outils"]["rincer"]), "t-haut t-puce", t, .1, 1.6)]})
    pl.js("__tournage.effacer('hp')")
    # 5. SÉCHAGE → « À NEUF ! » (le jeu fait briller l'objet), punch-in léger puis on recule
    t_s = pl.t
    tourner_outil(pl, cam, main, "secher", rng, rythme, {
        "suivi": .3, "zoom": lambda t: kb * (1.02 - .02 * doux(t / 2)), "queue": .05,
        "vitesse": lambda t: 1.4 + .6 * doux((t - .4) / .8)})
    t_aneuf = pl.t
    n = round((2 * B if B > .6 else 3 * B) * FPS)
    for k in range(n):
        t = k / FPS
        punch = .05 * math.sin(math.pi * min(1, t / .5)) if t < .5 else 0
        etat = {"camera": cam.suivre(None, kb * (1.02 + punch - .07 * doux((t - .3) / 1.2)), 0),
                "textes": [anim_texte("an", puce(textes["aneuf"].capitalize() if textes["aneuf"].isupper() else textes["aneuf"]),
                                      "t-haut t-puce", t, .08)]}
        pl.image(etat, cle="4-aneuf" if k == round(.7 * FPS) else None)
    pl.js("__tournage.effacer()")
    musique_niveaux = [{"t": 0, "niveau": h["atelier"]}]

    # 6. (option) l'atelier grandit — la vue de la rue du jeu
    if rue:
        pl.js("__tournage.rue(1)")
        n = round(8 * B * FPS)
        for k in range(n):
            t = k / FPS
            if k in {round(FPS * B * x) for x in (1.5, 3, 4.5, 6)}:
                niveau = pl.js("__tournage.agrandir()")
                musique_niveaux.append({"t": pl.t, "niveau": niveau})
            pl.image({"textes": [anim_texte("rue", puce(textes["rue"]), "t-haut t-puce", t, .1)]})
        pl.js("__tournage.effacer()")
        pl.js("(s) => __tournage.preparer(s)", h)
        for e in ETAPES:
            pl.js("(e) => __tournage.avancer(e)", e)

    # 7. AVANT / APRÈS : le volet glissé « à la main » (aller, petit retour, puis jusqu'au bout)
    cles_volet = [(0, 0), (.3, 0), (1.0, .64), (1.3, .55), (2.0, 1.0)]

    def volet(t):
        for (ta, ka), (tb, kb_) in zip(cles_volet, cles_volet[1:]):
            if t <= tb:
                return ka + (kb_ - ka) * doux((t - ta) / (tb - ta))
        return 1.0
    av, ap = textes["avant_apres"]
    n = round(rythme.prochaine(2.55, 1) * FPS)
    brille = False
    for k in range(n):
        t = k / FPS
        u = volet(t)
        pl.js("([u, l]) => __tournage.avantApres(u, l)", [u, [av, ap]])
        if u >= 1 and not brille:
            pl.js("__tournage.briller()")
            pl.sons_en_plus = getattr(pl, "sons_en_plus", []) + [(pl.t, "jouer", ["propre"])]
            brille = True
        etat = {"camera": cam.suivre(None, kb * .97, 0),
                "textes": [anim_texte("res", puce(textes["resultat"]), "t-haut t-puce", t, .05)]}
        pl.image(etat, cle="5-avant-apres" if k == round(.95 * FPS) else None)
    pl.js("__tournage.finAvantApres(); __tournage.effacer()")

    # 8. CARTE DE FIN : flou sur l'objet propre, puis icône, nom, appel, petite ligne (en cascade)
    t_fin = pl.t
    n = round(2.6 * FPS)
    for k in range(n):
        t = k / FPS
        pl.js("([a, p, o, en]) => __tournage.fin(true, a, p, o, en)", [textes["appel"][appel], textes["petit"], adoucir(t / .3), langue == "en"])
        parties = []
        for i, d in enumerate((.12, .26, .42, .6)):
            u = (t - d) / .45
            parties.append([round(adoucir(u * 1.8), 3), round(18 * (1 - sortie_ressort(u)), 2), round(.9 + .1 * sortie_ressort(u), 4)])
        pl.js("(p) => __tournage.finAnimer(p)", parties)
        pl.image({"camera": cam.suivre(None, kb * (.97 + .03 * doux(t / 2.6)), 0)}, cle="6-fin" if k == n - 12 else None)
    pl.js("__tournage.fin(false)")
    duree = pl.t
    if pl.repetition:
        enc.p.kill()
        ctx.close()
        shutil.rmtree(temp, ignore_errors=True)
        print(f"  répétition : {duree:.1f} s ({time.time() - debut:.0f} s)", flush=True)
        return None
    enc.fermer()
    sons = pl.sons() + [{"t": t, "m": m, "args": a} for t, m, a in getattr(pl, "sons_en_plus", [])]
    sons.append({"t": t_fin + .1, "m": "jouer", "args": ["succes"]})

    # bande son hors ligne (synthés du jeu), musique plus présente, calée sur la même grille que les coupes
    page.goto(url + "tools/videos/bande-son.html")
    page.wait_for_function("window.bandeSonPrete")
    commun = {"duree": duree, "evenements": sons, "musique": musique_niveaux, "graine": plan["musique"], "depart": 0}
    pistes = {}
    for nom_piste, vm, vs in (("musique", .9, 0), ("bruitages", 0, .6)):   # deux pistes, mixées comme au montage
        wav = page.evaluate("(p) => window.rendre(p)", {**commun, "volumeMusique": vm, "volumeSons": vs})
        pistes[nom_piste] = os.path.join(temp, nom_piste + ".wav")
        with open(pistes[nom_piste], "wb") as f:
            f.write(base64.b64decode(wav))
    ctx.close()
    if erreurs:
        raise RuntimeError("erreurs dans la page : " + " | ".join(erreurs[:3]))
    chemin_wav = mixer(pistes, temp)
    nom = f"a-neuf-{langue}-{plan['graine']}" + (f"-{theme}" if theme else "")
    final = os.path.join(sortie, nom + ".mp4")
    partiel = os.path.join(sortie, nom + ".partiel.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", image_seule, "-i", chemin_wav, "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-af", f"afade=t=in:d=0.04,afade=t=out:st={duree - 0.6:.2f}:d=0.6",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", partiel], check=True)
    os.replace(partiel, final)
    if dossier_images:
        os.makedirs(dossier_images, exist_ok=True)
        for c, jpeg in pl.cles.items():
            with open(os.path.join(dossier_images, f"{nom}-{c}.jpg"), "wb") as f:
                f.write(jpeg)
    shutil.rmtree(temp, ignore_errors=True)
    print(f"  {final}  ({duree:.1f} s, {pl.total} images, tourné en {time.time() - debut:.0f} s)", flush=True)
    return final


def main():
    global FPS
    ap = argparse.ArgumentParser(description="Vidéos publicitaires d'À neuf ! (vraies images du jeu)")
    ap.add_argument("--nombre", type=int, default=1)
    ap.add_argument("--langue", choices=["fr", "en", "tout"], default="fr")
    ap.add_argument("--graine", type=int, default=None, help="même graine = mêmes vidéos")
    ap.add_argument("--appel", choices=["bientot", "gratuit"], default="bientot",
                    help="texte de fin : « Bientôt sur Google Play » (par défaut) ; --appel gratuit une fois le jeu en ligne")
    ap.add_argument("--objet", default=None, help="objet héros imposé (identifiant du jeu, ex. theiere)")
    ap.add_argument("--theme", choices=sorted(THEMES), default=None, help="événement du jeu (objets, décor, accroches dédiées)")
    ap.add_argument("--rue", action="store_true", help="ajouter le plan de l'atelier qui grandit (vue de la rue)")
    ap.add_argument("--fps", type=int, choices=[30, 60], default=60)
    ap.add_argument("--sortie", default=os.path.join(RACINE, "videos"))
    ap.add_argument("--images", default=None, help="dossier où copier les images clés de chaque vidéo")
    ap.add_argument("--url", default=None, help="URL du jeu (par défaut : serveur local sur les fichiers du dépôt)")
    a = ap.parse_args()
    FPS = a.fps
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg introuvable : installe-le (sudo apt install ffmpeg).")
    with open(os.path.join(RACINE, "tools", "videos", "accroches.json"), encoding="utf-8") as f:
        donnees = json.load(f)
    accroches = donnees["accroches"]
    if a.theme:
        accroches = donnees.get(THEMES[a.theme]["accroches"]) or accroches
    os.makedirs(a.sortie, exist_ok=True)
    graine = a.graine if a.graine is not None else int(time.time()) % 100000
    langues = ["fr", "en"] if a.langue == "tout" else [a.langue]
    httpd, url = (None, a.url.rsplit("/", 1)[0] + "/") if a.url else demarrer_serveur()
    faites = []
    with sync_playwright() as p:
        nav = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        page = nav.new_page()
        page.goto(url + "index.html?tournage=1" + (THEMES[a.theme]["url"] if a.theme else ""))
        page.wait_for_function("window.__tournagePret")
        page.evaluate("window.__tournagePret")
        catalogue = page.evaluate("__tournage.catalogue()")
        page.close()
        if a.objet and a.objet not in {o["id"] for o in catalogue}:
            sys.exit(f"objet inconnu : {a.objet}")
        if a.theme and not any(o.get("evenement") == a.theme for o in catalogue):
            print(f"Attention : aucun objet de l'événement « {a.theme} » dans cette version du jeu (objets habituels).", flush=True)
        deja = []
        print(f"À neuf ! — {a.nombre} vidéo(s), graine {graine}, langue(s) {', '.join(langues)}, {FPS} i/s", flush=True)
        for i in range(a.nombre):
            plan = choisir_plan(graine + i, catalogue, accroches, deja, a.objet, a.theme)
            deja.append(plan["accroche"]["fr"])
            for langue in langues:
                faites.append(tourner(nav, url, plan, langue, a.sortie, donnees["textes"], a.appel, a.images, a.theme, a.rue))
        nav.close()
    if httpd:
        httpd.shutdown()
    print(f"Terminé : {len(faites)} vidéo(s) dans {a.sortie}")


if __name__ == "__main__":
    main()
