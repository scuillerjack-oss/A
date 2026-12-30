# 0.17.0 : chaque outil EN PLEIN GESTE (doigt posé qui balaie l'objet), une planche par catégorie, pour vérifier que
# deux outils d'une même catégorie ne se ressemblent pas à l'usage (douchette ≠ haute pression, etc.).
# Joue le VRAI jeu en mode tournage (?tournage=1 : sauvegarde en lecture seule).
# Usage : python3 -I tools/captures-outils.py http://localhost:PORT/index.html docs/assets [prefixe]
import sys, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/assets"
PREFIXE = sys.argv[3] if len(sys.argv) > 3 else "v017-outils"
TMP = "/tmp/captures-outils"
os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
erreurs = []
SEULEMENT = os.environ.get("SEULEMENT")  # une catégorie (essais)
# objet adapté à chaque outil (matière où il est bon) et palier de la gamme
OUTILS = {
    "aspirer": [("aspirateur-tapis", "tapis"), ("plumeau", "theiere"), ("aspirateur-main", "peluche"), ("soufflette", "coffret"), ("rouleau-adhesif", "pull"), ("aspirateur-atelier", "robot")],
    "produit": [("shampoing-textile", "coussin"), ("savon-doux", "canard"), ("degraissant", "theiere"), ("anticalcaire", "carafe"),
                ("produit-metaux", "theiere"), ("cire-bois", "coffret"), ("mousse-active", "coussin")],
    "frotter": [("grosse-brosse", "paillasson"), ("eponge-douce", "canard"), ("petite-brosse", "peluche"), ("microfibre", "carafe"),
                ("paille-de-fer", "theiere"), ("brosse-vapeur", "coffret"), ("brosse-rotative", "robot")],
    "rincer": [("haute-pression", "paillasson"), ("douchette", "peluche"), ("chiffon-humide", "coffret"), ("eponge-seau", "soupiere"), ("buse-rotative", "nain")],
    "secher": [("seche-cheveux", "coussin"), ("serviette", "canard"), ("sechage-air", "coffret"), ("chamoisine", "carafe"), ("air-chaud", "robot"), ("lampe-chauffante", "dino")],
}
AVANT = {"aspirer": [], "produit": ["aspirer"], "frotter": ["aspirer", "produit"], "rincer": ["aspirer", "produit", "frotter"],
         "secher": ["aspirer", "produit", "frotter", "rincer"]}

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = nav.new_context(viewport={"width": 412, "height": 915}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="fr-FR")
    page = ctx.new_page()
    page.on("pageerror", lambda e: erreurs.append(str(e)))
    page.goto(URL + ("&" if "?" in URL else "?") + "tournage=1")
    page.wait_for_function("window.__tournagePret && window.__tournage", timeout=20000)
    cdp = ctx.new_cdp_session(page)
    def touche(t, pts): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y, "id": 1} for x, y in pts]})
    for cat, liste in OUTILS.items():
        if SEULEMENT and cat != SEULEMENT: continue
        images = []
        for idOutil, objet in liste:
            page.evaluate(f"""() => {{ __tournage.preparer({{ objet: '{objet}', niveau: 3, atelier: 5, graine: 7 }});
              for (const o of {AVANT[cat]}) __tournage.avancer(o);
              __aNeuf.etat().outilsChoisis['{cat}'] = '{idOutil}'; __tournage.outil('{cat}'); }}""")
            page.wait_for_timeout(300)
            b = page.evaluate("__tournage.boite()")
            jet = cat == "rincer" and idOutil not in ("chiffon-humide", "eponge-seau")
            dy = 50 if jet else 0  # le doigt tient le jet sous la zone rincée
            cy = (b["y0"] + b["y1"]) / 2
            ecran = lambda x, y: page.evaluate(f"__tournage.versEcran({x}, {y})")
            x0, x1 = b["x0"] + 25, b["x1"] - 25
            touche("touchStart", [ecran(x0, cy + dy)])
            for k in range(1, 46):
                f = (k % 30) / 30
                x = x0 + (x1 - x0) * (f if (k // 30) % 2 == 0 else 1 - f)
                touche("touchMove", [ecran(x, cy + dy + (k % 7) - 3)])
                page.wait_for_timeout(18)
            r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
            chemin = f"{TMP}/{idOutil}.png"
            page.screenshot(path=chemin, clip={"x": r[0], "y": r[1], "width": r[2], "height": r[3]})
            touche("touchEnd", [])
            page.wait_for_timeout(250)
            images.append((idOutil, chemin))
            print(cat, idOutil)
        # planche : 2 colonnes
        ims = [Image.open(c).convert("RGB") for _, c in images]
        w, h = ims[0].size
        w2, h2 = w // 2, h // 2
        cols = 2; rangs = (len(ims) + 1) // 2
        planche = Image.new("RGB", (cols * w2, rangs * (h2 + 26)), "#2a2622")
        d = ImageDraw.Draw(planche)
        for n, ((idOutil, _), im) in enumerate(zip(images, ims)):
            x, y = (n % cols) * w2, (n // cols) * (h2 + 26)
            planche.paste(im.resize((w2, h2)), (x, y + 26))
            d.text((x + 8, y + 6), idOutil, fill="#fff6e4")
        planche.save(f"{OUT}/{PREFIXE}-{cat}.jpg", quality=86)
    nav.close()
print("ERREURS :", erreurs) if erreurs else print("aucune erreur JS")
sys.exit(1 if erreurs else 0)
