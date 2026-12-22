# Parcours réel dans un Chrome mobile simulé (Playwright) : tutoriel, nettoyage à 100 % au doigt
# (vrais événements tactiles via CDP), livraison, achat, rechargement de la sauvegarde.
# Usage : python3 -I tools/parcours.py URL dossier_captures
import sys, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/assets"
erreurs = []

def ok(cond, msg):
    print(("OK   " if cond else "ÉCHEC ") + msg)
    if not cond: erreurs.append(msg)

class Doigt:
    def __init__(self, page):
        self.page = page
        self.cdp = page.context.new_cdp_session(page)
    def ev(self, type_, pts):
        self.cdp.send("Input.dispatchTouchEvent", {"type": type_, "touchPoints": [{"x": x, "y": y, "id": 1} for x, y in pts]})
    def glisser(self, points):
        self.ev("touchStart", [points[0]])
        for p in points[1:]:
            self.ev("touchMove", [p])
        self.ev("touchEnd", [])

def logique_vers_ecran(page, x, y):
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    return (r[0] + x * r[2] / 400, r[1] + y * r[3] / 300)

def balayer(page, doigt, pas=14):
    b = page.evaluate("__aNeuf.boite()")
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    conv = lambda x, y: (r[0] + x * r[2] / 400, r[1] + y * r[3] / 300)
    y = b["y0"] + 4; sens = 0
    # le doigt descend jusqu'à 60 px sous l'objet : la haute pression nettoie au-dessus du doigt (0.6.0)
    while y <= min(300, b["y1"] + 60):
        xs = [b["x0"], b["x1"]] if sens == 0 else [b["x1"], b["x0"]]
        pts = []
        n = 12
        for k in range(n + 1):
            x = xs[0] + (xs[1] - xs[0]) * k / n
            pts.append(conv(x, y))
        doigt.glisser(pts)
        y += pas; sens ^= 1

def nettoyer_objet(page, doigt, capture_mousse=None):
    for _ in range(12):
        m = page.evaluate("__aNeuf.mesure()")
        if m["fini"]: return True
        etape = m["suivante"]
        page.click(f'.outil[data-outil="{etape}"]')
        page.wait_for_timeout(120)
        for _ in range(6):
            balayer(page, doigt, 14)
            page.wait_for_timeout(150)
            if page.evaluate("__aNeuf.mesure()")["etapes"][etape]: break
        if etape == "produit" and capture_mousse:
            page.wait_for_timeout(300); page.screenshot(path=capture_mousse); capture_mousse = None
    return page.evaluate("__aNeuf.mesure()")["fini"]

def parcours(p, largeur, hauteur, nom):
    print(f"\n=== {nom} {largeur}×{hauteur} ===")
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2.625, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    page.on("pageerror", lambda e: erreurs.append(f"{nom}: erreur JS {e}"))
    page.goto(URL); page.wait_for_timeout(1200)
    page.screenshot(path=f"{OUT}/{nom}-01-titre.png")
    page.click("#jouer"); page.wait_for_timeout(600)
    ok(page.evaluate("__aNeuf.vue()") == "jeu", "l'atelier s'ouvre")
    ok("Bienvenue" in (page.evaluate("__aNeuf.tuto()") or ""), "le tutoriel démarre")
    page.screenshot(path=f"{OUT}/{nom}-02-tutoriel.png")
    page.click("#bulle-ok"); page.wait_for_timeout(200)
    ok("aspir" in (page.evaluate("__aNeuf.tuto()") or ""), "le tutoriel guide vers l'aspiration")
    doigt = Doigt(page)
    fini = nettoyer_objet(page, doigt, f"{OUT}/{nom}-03-mousse.png")
    page.wait_for_timeout(700)
    page.screenshot(path=f"{OUT}/{nom}-04-propre-100.png")
    m = page.evaluate("__aNeuf.mesure()")
    ok(fini and m["pourcentage"] == 100, f"paillasson nettoyé au doigt jusqu'à 100 % ({m['pourcentage']} %)")
    ok("Livrer" in (page.evaluate("__aNeuf.tuto()") or ""), "le tutoriel montre Livrer")
    page.click("#livrer"); page.wait_for_timeout(1800)
    ok(page.evaluate("__aNeuf.vue()") == "bilan", "bilan affiché")
    e = page.evaluate("__aNeuf.etat()")
    ok(e["bilan"]["accepte"] and e["solde"] > 0, f"commande acceptée, {e['solde']} pièces")
    page.screenshot(path=f"{OUT}/{nom}-05-bilan.png")
    page.click("#bulle-ok"); page.wait_for_timeout(200)
    # 2e commande (coussin) pour gagner de quoi acheter
    page.click("#suivante"); page.wait_for_timeout(500)
    ok(page.evaluate("__aNeuf.etat().numero") == 1, "commande suivante")
    ok(page.evaluate("__aNeuf.tuto()") is None, "tutoriel terminé")
    ok(nettoyer_objet(page, doigt), "coussin nettoyé à 100 %")
    page.wait_for_timeout(500)
    page.click("#livrer"); page.wait_for_timeout(1500)
    solde = page.evaluate("__aNeuf.etat().solde")
    page.click("#bilan-magasin"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/{nom}-06-magasin.png", full_page=True)
    # 0.6.0 : le matériel Pro coûte 110+ pièces ; on crédite des pièces de test pour vérifier l'achat
    page.evaluate("__aNeuf.etat().solde += 120"); solde += 120
    page.click("#fermer-magasin"); page.wait_for_timeout(200); page.click("#bilan-magasin"); page.wait_for_timeout(300)
    page.click('button[data-outil="aspirer"][data-palier="1"]'); page.wait_for_timeout(300)
    e = page.evaluate("__aNeuf.etat()")
    ok(e["possedes"]["aspirer"] == [0, 1] and e["equipes"]["aspirer"] == 1 and e["solde"] == solde - 110, f"Buse panoramique achetée ({solde} → {e['solde']})")
    ok(page.is_disabled('button[data-outil="aspirer"][data-palier="1"]'), "pas de double achat (bouton « Équipé » désactivé)")
    page.screenshot(path=f"{OUT}/{nom}-07-achat.png", full_page=True)
    # rechargement
    page.reload(); page.wait_for_timeout(1000)
    page.click("#jouer"); page.wait_for_timeout(600)
    e2 = page.evaluate("__aNeuf.etat()")
    ok(e2["solde"] == e["solde"] and e2["equipes"]["aspirer"] == 1 and e2["numero"] == 1 and e2["livree"], "sauvegarde rechargée à l'identique")
    ok(page.evaluate("__aNeuf.vue()") == "bilan", "reprise sur le bilan en attente")
    page.click("#suivante"); page.wait_for_timeout(500)
    page.click("#ouvrir-collection"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/{nom}-08-collection.png", full_page=True)
    page.click("#fermer-collection"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/{nom}-09-commande-3.png")
    # Améliorations d'atelier (0.2.0) : on crédite des pièces de test, on achète tout, l'établi change.
    page.evaluate("__aNeuf.etat().solde = 3000")
    page.click("#ouvrir-magasin"); page.wait_for_timeout(300)
    for a in ["lampe", "plante", "outils", "radio", "enseigne"]:
        page.click(f'button[data-atelier="{a}"]'); page.wait_for_timeout(120)
    e = page.evaluate("__aNeuf.etat()")
    ok(len(e["atelier"]) == 5 and e["solde"] == 3000 - 1660, f"5 améliorations d'atelier achetées (reste {e['solde']})")
    ok(page.is_disabled('button[data-atelier="lampe"]'), "amélioration : pas de double achat")
    page.screenshot(path=f"{OUT}/{nom}-10-magasin-atelier.png", full_page=True)
    page.click("#fermer-magasin"); page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/{nom}-11-atelier-decore.png")
    # 0.7.0 : la rue et l'agrandissement de l'atelier
    page.evaluate("__aNeuf.etat().solde = 400")
    page.click("#ouvrir-rue"); page.wait_for_timeout(1300)
    page.click("#agrandir"); page.wait_for_timeout(1200)
    e = page.evaluate("__aNeuf.etat()")
    ok(e["boutique"] == 2 and e["solde"] == 400 - 250, f"atelier agrandi en maisonnette (reste {e['solde']})")
    page.screenshot(path=f"{OUT}/{nom}-12-rue.png")
    page.click("#fermer-rue"); page.wait_for_timeout(300)
    # missions du jour
    page.click("#ouvrir-missions"); page.wait_for_timeout(300)
    ok(page.locator("#liste-missions li").count() == 3, "3 missions du jour affichées")
    page.click("#fermer-missions"); page.wait_for_timeout(200)
    # pub de TEST au bilan de la 5e commande livrée (bêta seulement)
    page.evaluate("() => { const e = __aNeuf.etat(); e.stats.livrees = 4; e.pub.derniereMs = 0; e.objets.forEach(s => s.cellules.forEach(c => { c.poussiere = 0; c.tache = 0; c.mousse = 0; c.eau = 0; })); e.objets.forEach(s => { s.essuye = true; s.seche = true; }); }")
    page.click("#livrer"); page.wait_for_timeout(600)
    if page.is_visible("#confirmation"): page.click("#confirmer"); page.wait_for_timeout(600)
    ok(page.is_visible("#pub-test") and page.evaluate("__aNeuf.pubDerniere()") > 0, "pub de test affichée au bilan de la 5e commande, et comptée")
    page.wait_for_timeout(5300); page.click("#pub-test-fermer"); page.wait_for_timeout(200)
    ok(not page.is_visible("#pub-test"), "pub de test fermée après le délai")
    page.click("#suivante"); page.wait_for_timeout(1800)
    ok(not page.is_visible("#pub-test"), "aucune pub pendant la commande suivante")
    # Compteur de performance caché (0.3.0) : ?fps=1
    page.goto(URL + "?fps=1"); page.wait_for_timeout(2300)
    fps = page.get_attribute("#compteur-fps", "data-fps")
    ok(fps is not None and int(fps) > 0, f"compteur FPS affiché avec ?fps=1 ({fps} i/s dans le navigateur de test, sans valeur pour un vrai téléphone)")
    b.close()

with sync_playwright() as p:
    parcours(p, 412, 915, "portrait")
    parcours(p, 915, 412, "paysage")

# Captures allégées (JPEG) pour ne pas alourdir le dépôt.
try:
    from PIL import Image
    import glob, os
    # seulement les captures du parcours (les visuels boutique play-*.png, icône, présentation restent en PNG)
    for f in glob.glob(f"{OUT}/portrait-*.png") + glob.glob(f"{OUT}/paysage-*.png"):
        im = Image.open(f).convert("RGB")
        if im.width > 1000: im = im.resize((im.width * 2 // 5, im.height * 2 // 5), Image.LANCZOS)
        im.save(f[:-4] + ".jpg", quality=84); os.remove(f)
except ImportError:
    pass

print("\n" + ("TOUT EST VERT" if not erreurs else f"{len(erreurs)} ÉCHEC(S) :\n" + "\n".join(erreurs)))
sys.exit(1 if erreurs else 0)

