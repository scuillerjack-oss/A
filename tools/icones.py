# Régénère les icônes PNG à partir du dessin du jeu. Usage (serveur local lancé à la racine) :
#   python3 -I tools/icones.py http://localhost:8765
import sys, base64, os
from playwright.sync_api import sync_playwright
base = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto(base + "/tools/icones.html"); pg.wait_for_function("document.title === 'pret'")
    for chemin, url in pg.evaluate("ICONES").items():
        os.makedirs(os.path.dirname(chemin), exist_ok=True)
        open(chemin, "wb").write(base64.b64decode(url.split(",")[1]))
        print(chemin)
    b.close()
