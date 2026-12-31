"""Silhouettes des objets Prestige et du lot 6, tirées de leur peinture (contour de ce qui est dessiné).
Usage : python3 -m http.server 8765, puis python3 -I tools/silhouette-prestige.py couronne,harpe [port]
ou, pour un autre fichier : python3 -I tools/silhouette-prestige.py moufles,poule 8765 lot6 (ou piano,trone 8765 prestige2)
Affiche, pour chaque objet, le champ `silhouette` à recopier dans src/domain/objets-prestige.js (objets-prestige2.js, objets-lot6.js).
(Vérifier ensuite que les foyers restent dans la silhouette : tests/objets-prestige.test.js.)"""
import base64, sys
import cv2, numpy as np
from playwright.sync_api import sync_playwright

SANS_TROU = {"harpe", "lustre"}  # l'établi se voit entre les cordes et les bras, mais tout se nettoie
# aire minimale d'un trou gardé : les petits jours (rayons des roues, volutes) se nettoient avec le reste
TROU_MIN = {"carrosse": 500, "yacht": 250, "lion": 250, "trone": 250, "piano": 250, "montgolfiere": 900}
port = sys.argv[2] if len(sys.argv) > 2 else "8765"
lot = sys.argv[3] if len(sys.argv) > 3 else "prestige"
rond = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
PEINDRE = """async ([id, lot]) => { const m = await import(`/src/presentation/rendu/objets-${lot}.js`); const c = document.createElement('canvas');
  c.width = 1600; c.height = 1200; const g = c.getContext('2d'); g.scale(4, 4); m[`PEINTURES_${lot.toUpperCase()}`][id](g, null); return c.toDataURL(); }"""

with sync_playwright() as pw:
    page = pw.chromium.launch().new_page()
    page.goto(f"http://localhost:{port}/tools/apercu-objets.html?sale=0&ids=tasse")
    for objet in sys.argv[1].split(","):
        png = base64.b64decode(page.evaluate(PEINDRE, [objet, lot]).split(",")[1])
        m = (cv2.imdecode(np.frombuffer(png, np.uint8), -1)[:, :, 3] > 150).astype(np.uint8) * 255
        m = cv2.copyMakeBorder(m, 40, 40, 40, 40, cv2.BORDER_CONSTANT)
        # bouche les fentes, retire les filaments, rentre d'un cheveu, puis lisse
        m = cv2.erode(cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, rond(15)), cv2.MORPH_OPEN, rond(13)), rond(5))
        m = (cv2.GaussianBlur(m, (0, 0), 2) > 127).astype(np.uint8)
        contours, h = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        grand = max((i for i in range(len(contours)) if h[0][i][3] < 0), key=lambda i: cv2.contourArea(contours[i]))
        gardes = [grand] + [i for i in range(len(contours)) if h[0][i][3] == grand and cv2.contourArea(contours[i]) / 16 > TROU_MIN.get(objet, 120) and objet not in SANS_TROU]
        d = " ".join("M" + " L".join(f"{round((x - 40) / 4, 1):g} {round((y - 40) / 4, 1):g}" for x, y in cv2.approxPolyDP(contours[i], 1.0, True)[:, 0, :]) + " Z" for i in gardes)
        print(f"{objet}: {d}")
