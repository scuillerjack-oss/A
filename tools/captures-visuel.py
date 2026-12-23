# Captures de l'équipe VISUEL (0.11.0) : la rue aux 5 niveaux (canvas seul + écran complet) et la haute pression
# en plein jet aux 3 paliers. Joue le VRAI jeu en mode tournage (?tournage=1 : sauvegarde en lecture seule).
# Usage : python3 -I tools/captures-visuel.py http://localhost:PORT/index.html docs/assets [suffixe]
import sys, os
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/assets"
SUF = sys.argv[3] if len(sys.argv) > 3 else ""
os.makedirs(OUT, exist_ok=True)
erreurs = []

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx = nav.new_context(viewport={"width": 412, "height": 915}, device_scale_factor=2.625, is_mobile=True, has_touch=True, locale="fr-FR")
    page = ctx.new_page()
    page.on("pageerror", lambda e: erreurs.append(str(e)))
    page.goto(URL + ("&" if "?" in URL else "?") + "tournage=1")
    page.wait_for_function("window.__tournagePret && window.__tournage", timeout=20000)
    # --- la rue ---
    for n in range(1, 6):
        page.evaluate(f"__tournage.rue({n})")
        page.wait_for_timeout(2600)
        page.locator("#rue-canvas").screenshot(path=f"{OUT}/rue-niveau-{n}{SUF}.jpg", type="jpeg", quality=90)
        print("rue", n)
    page.evaluate("__tournage.rue(3)"); page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/rue-dezoom{SUF}.jpg", type="jpeg", quality=88)
    # --- la haute pression, en plein jet ---
    cdp = ctx.new_cdp_session(page)
    def touche(t, pts): cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y, "id": 1} for x, y in pts]})
    for palier, nom in enumerate(["compact", "pro", "expert"]):
        page.evaluate(f"""() => {{ __tournage.preparer({{ objet: 'tapis', niveau: 2, paliers: {{ rincer: {palier} }}, graine: 7 }});
          __tournage.avancer('aspirer'); __tournage.avancer('produit'); __tournage.avancer('frotter'); __tournage.outil('rincer'); }}""")
        page.wait_for_timeout(400)
        b = page.evaluate("__tournage.boite()")
        cx = (b["x0"] + b["x1"]) / 2
        def ecran(x, y): return page.evaluate(f"__tournage.versEcran({x}, {y})")
        x0, y0 = ecran(b["x0"] + 20, b["y0"] + 95)
        touche("touchStart", [(x0, y0)])
        for k in range(1, 70):
            x, y = ecran(b["x0"] + 20 + (k % 35) * (b["x1"] - b["x0"] - 40) / 35 * (1 if (k // 35) % 2 == 0 else -1) + (0 if (k // 35) % 2 == 0 else (b["x1"] - b["x0"] - 40)), b["y0"] + 95 + (k // 35) * 10)
            touche("touchMove", [(x, y)])
            page.wait_for_timeout(16)
        page.screenshot(path=f"{OUT}/haute-pression-{nom}{SUF}.jpg", type="jpeg", quality=88, clip={"x": 0, "y": 60, "width": 412, "height": 420})
        touche("touchEnd", [])
        page.wait_for_timeout(300)
        print("haute pression", nom)
    nav.close()
print("ERREURS :", erreurs) if erreurs else print("aucune erreur JS")
sys.exit(1 if erreurs else 0)
