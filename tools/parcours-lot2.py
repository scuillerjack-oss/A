# Parcours réel des objets 26 à 40 (0.8.0) dans un Chrome mobile simulé (Playwright), portrait ET paysage :
# une sauvegarde de test (tools/sauvegarde-essai.mjs) ouvre directement la commande où l'objet est la vedette ;
# l'objet est nettoyé AU DOIGT (vrais événements tactiles) jusqu'à 100 %, puis une commande complète est livrée.
# Usage : python3 -I tools/parcours-lot2.py URL dossier_captures [ids séparés par des virgules] [--lot K/N] [--portrait|--paysage] [--rapide]
# 0.9.0 (relecture 0.8.0) : plus rapide (un seul navigateur, un contexte par objet, attentes réduites) et découpable :
#   --lot 1/3 ne joue que le 1er tiers des objets (à lancer en parallèle sur 3 terminaux), --portrait / --paysage une orientation,
#   --rapide : densité d’écran 1 (≈ 40 % plus vite : 90 s au lieu de 153 s pour la poêle).
import sys, json, subprocess, os
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/parcours-lot2"
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)
erreurs = []
# commande où chaque objet du lot 2 est la vedette (son numéro de déblocage) et niveau de boutique (atelierMin)
COMMANDES = {"poele": (44, 1), "ballon": (46, 1), "tirelire": (48, 1), "panier": (25, 2), "lanterne": (27, 2), "telephone": (29, 2),
             "selle": (31, 3), "poupee": (33, 3), "gramophone": (35, 3), "malle": (37, 4), "vitrail": (39, 4), "trophee": (41, 4),
             "persan": (50, 5), "jukebox": (52, 5), "horloge": (54, 5)}
ARGS = [a for i, a in enumerate(sys.argv[3:], 3) if not a.startswith("--") and sys.argv[i - 1] != "--lot"]
OPTIONS = [a for a in sys.argv[3:] if a.startswith("--")]
CHOIX = ARGS[0].split(",") if ARGS else list(COMMANDES)
LOT = next((sys.argv[i + 1] for i, a in enumerate(sys.argv) if a == "--lot" and i + 1 < len(sys.argv)), None)
if LOT:
    k, n = map(int, LOT.split("/"))
    CHOIX = [c for i, c in enumerate(CHOIX) if i % n == k - 1]
ORIENTATIONS = ["portrait", "paysage"]
# --rapide : écran en densité 1 (rendu bien plus léger, mêmes règles et mêmes gestes ; captures moins fines)
ECHELLE = 1 if "--rapide" in OPTIONS else 2.625
if "--portrait" in OPTIONS: ORIENTATIONS = ["portrait"]
if "--paysage" in OPTIONS: ORIENTATIONS = ["paysage"]

def ok(cond, msg):
    print(("OK   " if cond else "ÉCHEC ") + msg, flush=True)
    if not cond: erreurs.append(msg)

class Doigt:
    def __init__(self, page):
        self.cdp = page.context.new_cdp_session(page)
    def ev(self, type_, pts):
        self.cdp.send("Input.dispatchTouchEvent", {"type": type_, "touchPoints": [{"x": x, "y": y, "id": 1} for x, y in pts]})
    def glisser(self, points):
        self.ev("touchStart", [points[0]])
        for p in points[1:]: self.ev("touchMove", [p])
        self.ev("touchEnd", [])

def balayer(page, doigt, pas=14):
    b = page.evaluate("__aNeuf.boite()")
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    conv = lambda x, y: (r[0] + x * r[2] / 400, r[1] + y * r[3] / 300)
    y = b["y0"] + 4; sens = 0
    # le doigt descend jusqu'à 60 px sous l'objet : la haute pression nettoie au-dessus du doigt (comme parcours.py)
    while y <= min(300, b["y1"] + 60):
        xs = [b["x0"], b["x1"]] if sens == 0 else [b["x1"], b["x0"]]
        doigt.glisser([conv(xs[0] + (xs[1] - xs[0]) * k / 12, y) for k in range(13)])
        y += pas; sens ^= 1

def nettoyer_objet(page, doigt):
    for _ in range(20):
        m = page.evaluate("__aNeuf.mesure()")
        if m["fini"] and m["pourcentage"] == 100: return True
        etape = m["suivante"] or ("frotter" if m["pourcentage"] < 100 else None)
        if etape is None: return m["fini"]
        page.click(f'.outil[data-outil="{etape}"]'); page.wait_for_timeout(60)
        fermer_bulles(page)
        for _ in range(6):
            balayer(page, doigt, 14); page.wait_for_timeout(60)
            if page.evaluate("__aNeuf.mesure()")["etapes"][etape]: break
    page.wait_for_timeout(400)
    return page.evaluate("__aNeuf.mesure()")["fini"]

def fermer_bulles(page):
    # 0.9.0 : consentement pub (bêta) et astuces des nouveautés, qui bloquent l'établi tant qu'on n'a pas répondu
    if page.is_visible("#consentement"): page.click("#consent-accepter"); page.wait_for_timeout(100)
    for _ in range(4):
        if not page.evaluate("__aNeuf.astuce()") or not page.is_visible("#bulle-ok"): break
        page.click("#bulle-ok"); page.wait_for_timeout(80)

NAVIGATEUR = None
def ouvrir(p, largeur, hauteur, numero, boutique):
    global NAVIGATEUR
    sauvegarde = subprocess.run(["node", os.path.join(RACINE, "tools", "sauvegarde-essai.mjs"), str(numero), str(boutique)], capture_output=True, text=True, check=True).stdout
    NAVIGATEUR = NAVIGATEUR or p.chromium.launch()
    b = NAVIGATEUR.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=ECHELLE, is_mobile=True, has_touch=True)
    ctx = b
    ctx.add_init_script(f"if (!sessionStorage.getItem('essai')) {{ localStorage.setItem('a-neuf-sauvegarde-v2', {json.dumps(sauvegarde)}); sessionStorage.setItem('essai', '1'); }}")
    page = ctx.new_page()
    page.on("pageerror", lambda e: erreurs.append(f"erreur JS {e}"))
    page.goto(URL); page.wait_for_timeout(700)
    if page.is_visible("#choix-langue"): page.click("#choix-fr"); page.wait_for_timeout(200)  # 0.26.0
    page.click("#jouer"); page.wait_for_timeout(400)
    fermer_bulles(page)
    return b, page

def parcours(p, largeur, hauteur, nom, ids, livrer_id):
    print(f"\n=== {nom} {largeur}×{hauteur} ===", flush=True)
    for id_ in ids:
        numero, boutique = COMMANDES[id_]
        b, page = ouvrir(p, largeur, hauteur, numero, boutique)
        e = page.evaluate("__aNeuf.etat()")
        ok(page.evaluate("__aNeuf.vue()") == "jeu" and e["objets"][0]["id"] == id_, f"{id_} : commande {numero + 1} ouverte, objet sur l'établi")
        page.screenshot(path=f"{OUT}/{nom}-{id_}-sale.png")
        doigt = Doigt(page)
        fini = nettoyer_objet(page, doigt)
        m = page.evaluate("__aNeuf.mesure()")
        ok(fini and m["pourcentage"] == 100, f"{id_} nettoyé au doigt jusqu'à 100 % ({m['pourcentage']} %)" + ("" if fini else f" — étapes : {m['etapes']}"))
        page.wait_for_timeout(500)
        page.screenshot(path=f"{OUT}/{nom}-{id_}-propre.png")
        if id_ == livrer_id:
            n = len(e["objets"])
            for i in range(1, n):
                page.click(f"#objets button:nth-child({i + 1})"); page.wait_for_timeout(300)
                ok(nettoyer_objet(page, doigt), f"objet {i + 1}/{n} de la commande nettoyé")
            page.wait_for_timeout(400)
            page.click("#livrer"); page.wait_for_timeout(1800)
            e = page.evaluate("__aNeuf.etat()")
            ok(page.evaluate("__aNeuf.vue()") == "bilan" and e["bilan"]["accepte"], f"commande {numero + 1} livrée et acceptée ({e['bilan']['pieces']} pièces)")
            page.screenshot(path=f"{OUT}/{nom}-{id_}-bilan.png")
            page.click("#bulle-ok") if page.is_visible("#bulle-ok") else None
            page.click("#ouvrir-collection") if page.is_visible("#ouvrir-collection") else None
        b.close()

with sync_playwright() as p:
    if "portrait" in ORIENTATIONS:
        parcours(p, 412, 915, "portrait", CHOIX, CHOIX[0])
    if "paysage" in ORIENTATIONS:
        paysage = [i for i in ["poele", "gramophone", "horloge"] if i in CHOIX] or CHOIX[:1]
        parcours(p, 915, 412, "paysage", paysage, paysage[-1])
    if NAVIGATEUR: NAVIGATEUR.close()

print("\nRÉSULTAT :", "OK" if not erreurs else f"{len(erreurs)} ÉCHEC(S)")
for e in erreurs: print(" -", e)
sys.exit(1 if erreurs else 0)
