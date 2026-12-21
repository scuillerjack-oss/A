# Capture d'une page locale avec Playwright (Chromium). Usage : python3 -I capture.py URL sortie.png [largeur hauteur]
import sys
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 820
h = int(sys.argv[4]) if len(sys.argv) > 4 else 1600
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": w, "height": h})
    msgs = []
    pg.on("console", lambda m: msgs.append(m.text))
    pg.on("pageerror", lambda e: msgs.append("ERREUR " + str(e)))
    pg.goto(url)
    try:
        pg.wait_for_function("document.title === 'pret'", timeout=20000)
    except Exception as e:
        print("timeout", e)
    pg.screenshot(path=out, full_page=True)
    print("\n".join(msgs))
    b.close()
