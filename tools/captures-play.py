# Captures « boutique » Google Play (portrait 1080 × 1920, PNG) + image de présentation 1024 × 500 + icône 512.
# Usage (serveur local lancé à la racine du dépôt) : python3 -I tools/captures-play.py http://localhost:PORT
import sys, os, shutil
from playwright.sync_api import sync_playwright
BASE = sys.argv[1].rstrip("/")
OUT = "docs/assets"
# 0.9.1 : ANEUF_LOCALE=en (ou en-US) → captures de la fiche anglaise play-en-*.png (présentation et icône inchangées)
LOCALE = os.environ.get("ANEUF_LOCALE", "fr-FR")
if LOCALE == "en": LOCALE = "en-US"
ANGLAIS = LOCALE.startswith("en")
PREFIXE = "play-en-" if ANGLAIS else "play-"

def glisser(page, cdp, pts):
    ev = lambda t, p: cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y, "id": 1} for x, y in p]})
    ev("touchStart", [pts[0]])
    for p in pts[1:]: ev("touchMove", [p])
    ev("touchEnd", [])

def balayer(page, cdp, jusqua=1.0):
    b = page.evaluate("__aNeuf.boite()")
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    conv = lambda x, y: (r[0] + x * r[2] / 400, r[1] + y * r[3] / 300)
    y = b["y0"] + 4; sens = 0
    # le doigt descend jusqu'à 60 px sous l'objet : la haute pression nettoie au-dessus du doigt (0.6.0)
    while y <= min(300, b["y1"] + 60):
        xa, xb = (b["x0"], b["x0"] + (b["x1"] - b["x0"]) * jusqua)
        xs = [xa, xb] if sens == 0 else [xb, xa]
        glisser(page, cdp, [conv(xs[0] + (xs[1] - xs[0]) * k / 12, y) for k in range(13)])
        y += 14; sens ^= 1

def etape(page, cdp, outil, jusqua=1.0):
    page.click(f'.outil[data-outil="{outil}"]'); page.wait_for_timeout(100)
    for _ in range(5):
        balayer(page, cdp, jusqua); page.wait_for_timeout(120)
        if jusqua < 1 or page.evaluate("__aNeuf.mesure()")["etapes"][outil]: break

with sync_playwright() as p:
    b = p.chromium.launch()
    # 0.9.0 : langue des captures = locale du navigateur (ANEUF_LOCALE=en-US pour les captures de la fiche anglaise)
    ctx = b.new_context(viewport={"width": 360, "height": 640}, device_scale_factor=3, is_mobile=True, has_touch=True,
                        locale=LOCALE)
    page = ctx.new_page()
    page.goto(BASE + "/index.html"); page.wait_for_selector("#studio", state="detached"); page.wait_for_timeout(500)  # après le logo JS GAMES
    if page.is_visible("#choix-langue"): page.click("#choix-en" if LOCALE.startswith("en") else "#choix-fr"); page.wait_for_timeout(200)  # 0.26.0
    page.evaluate("document.querySelectorAll('.version, .langues').forEach(e => e.style.visibility = 'hidden')")  # pas de « BÊTA dev » en boutique
    page.screenshot(path=f"{OUT}/{PREFIXE}1-titre.png")
    page.click("#jouer"); page.wait_for_timeout(400)
    if page.is_visible("#consentement"): page.click("#consent-accepter"); page.wait_for_timeout(200)  # bêta (0.9.0)
    page.click("#bulle-passer"); page.wait_for_timeout(200)
    # commande 1 : on aspire puis on mousse la moitié de l'objet
    cdp = ctx.new_cdp_session(page)
    etape(page, cdp, "aspirer")
    etape(page, cdp, "produit", .55)
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    glisser(page, cdp, [(r[0] + r[2] * (.5 + k / 100), r[1] + r[3] * .5) for k in range(14)])  # geste utile : l'aide de l'étape est affichée
    page.wait_for_timeout(300)
    page.screenshot(path=f"{OUT}/{PREFIXE}2-nettoyage.png")
    etape(page, cdp, "produit"); etape(page, cdp, "frotter"); etape(page, cdp, "rincer"); etape(page, cdp, "secher")
    page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/{PREFIXE}3-a-neuf.png")
    page.click("#livrer"); page.wait_for_timeout(1800)
    page.evaluate("document.getElementById('doubler')?.setAttribute('hidden', '')")  # pas de bouton de pub de TEST en boutique
    page.screenshot(path=f"{OUT}/{PREFIXE}4-avant-apres.png")
    # magasin et collection avec une partie avancée (pièces et collection de démonstration)
    page.evaluate("""() => { const e = __aNeuf.etat(); e.solde = 640;
      const notes = { paillasson: [3, 96], coussin: [2, 100], tapis: [1, 91], doudou: [4, 98], peluche: [2, 94], canard: [5, 100],
        theiere: [1, 89], botte: [2, 95], coffret: [1, 99], carafe: [3, 92], basket: [1, 97], valise: [2, 90], sac: [1, 93] };
      for (const [id, [n, m]] of Object.entries(notes)) e.collection[id] = { restaurations: n, meilleure: m };
      e.collection.canard.rare = true; e.possedes.aspirer = [0,1]; e.equipes.aspirer = 1; }""")
    page.click("#bilan-magasin"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/{PREFIXE}5-magasin.png")
    page.click("#fermer-magasin"); page.wait_for_timeout(300)
    page.click("#suivante"); page.wait_for_timeout(400)
    page.click("#ouvrir-collection"); page.wait_for_timeout(500)
    # on fait défiler jusqu'aux objets les plus variés (édition dorée, métal, cuir, bois, verre, objets à découvrir)
    page.evaluate("document.querySelector('.vitrine-objet:nth-child(5)').scrollIntoView({ block: 'start' })")
    page.wait_for_timeout(300)
    page.screenshot(path=f"{OUT}/{PREFIXE}6-collection.png")
    # image de présentation et icône (une seule version, en français)
    if ANGLAIS:
        b.close(); print("captures boutique anglaises prêtes"); sys.exit(0)
    pg2 = b.new_page(viewport={"width": 1024, "height": 500})
    pg2.goto(BASE + "/tools/presentation.html"); pg2.wait_for_function("document.title === 'pret'")
    pg2.locator("#c").screenshot(path=f"{OUT}/presentation-1024x500.png")
    b.close()
shutil.copy("icons/icon-512.png", f"{OUT}/icone-512.png")
print("captures boutique prêtes")
