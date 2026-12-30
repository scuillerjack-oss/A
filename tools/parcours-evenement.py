# Parcours réel de l'événement Saint-Valentin (0.13.0) dans un Chrome mobile simulé (Playwright), événement FORCÉ
# (?evenement=saint-valentin, outil de bêta) : habillage, commande avec un objet Saint-Valentin nettoyé à 100 % au doigt
# (vrais événements tactiles), livraison, collection, sauvegarde relue, rue décorée et arche de roses, réglage caché,
# anglais, mode tournage ; puis retour hors événement (aucun habillage). Portrait ET paysage.
# Usage : python3 -I tools/parcours-evenement.py URL dossier_captures
import sys, json
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/assets"
BASE = URL.split("?")[0]
erreurs = []

def ok(cond, msg):
    print(("OK   " if cond else "ÉCHEC ") + msg)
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
    page.eval_on_selector("#surface", "e => e.scrollIntoView({ block: 'nearest' })")
    b = page.evaluate("__aNeuf.boite()")
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    conv = lambda x, y: (r[0] + x * r[2] / 400, r[1] + y * r[3] / 300)
    y = b["y0"] + 4; sens = 0
    while y <= min(300, b["y1"] + 60):
        xs = [b["x0"], b["x1"]] if sens == 0 else [b["x1"], b["x0"]]
        doigt.glisser([conv(xs[0] + (xs[1] - xs[0]) * k / 12, y) for k in range(13)])
        y += pas; sens ^= 1

def nettoyer_objet(page, doigt):
    for _ in range(14):
        m = page.evaluate("__aNeuf.mesure()")
        if m["fini"]: return True
        etape = m["suivante"]
        page.click(f'.outil[data-outil="{etape}"]'); page.wait_for_timeout(100)
        for _ in range(8):
            balayer(page, doigt, 14); page.wait_for_timeout(120)
            if page.evaluate("__aNeuf.mesure()")["etapes"][etape]: break
    # comme un joueur : on repasse la brosse et l'aspirateur jusqu'à 100 %
    for outil in ["aspirer", "frotter", "rincer", "secher"]:
        if page.evaluate("__aNeuf.mesure()")["pourcentage"] >= 100: break
        page.click(f'.outil[data-outil="{outil}"]'); balayer(page, doigt, 10); page.wait_for_timeout(120)
    return page.evaluate("__aNeuf.mesure()")["fini"]

PREPARER = """() => { const e = __aNeuf.etat(); e.consentementPub = 'refuse'; e.tutoriel.fini = true;
  e.tutoriel.astuces = ['incrustee', 'agrandir', 'missions', 'pression']; }"""

def commande_saint_valentin(page, depart):
    # la première commande générée de l'édition contient toujours un objet Saint-Valentin
    for n in range(depart, depart + 30):
        page.evaluate(f"__aNeuf.preparerCommande({n})"); page.wait_for_timeout(150)
        ids = page.evaluate("__aNeuf.etat().objets.map(s => s.id)")
        if page.evaluate("Boolean(__aNeuf.etat().evenement)"): return n, ids
    return None, []

def parcours(p, orientation):
    w, h = (412, 915) if orientation == "portrait" else (915, 412)  # mêmes écrans que tools/parcours.py
    ctx = p.chromium.launch().new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True,
                                          has_touch=True, locale="fr-FR")
    page = ctx.new_page()
    msgs = []
    page.on("pageerror", lambda e: msgs.append(str(e)))
    page.on("console", lambda m: msgs.append(m.text) if m.type == "error" else None)
    doigt = Doigt(page)
    suf = "" if orientation == "portrait" else "-paysage"
    page.goto(f"{BASE}?evenement=saint-valentin"); page.wait_for_timeout(1200)
    ok(page.evaluate("document.documentElement.dataset.evenement") == "saint-valentin", f"{orientation} : habillage Saint-Valentin actif (forcé)")
    ok(page.is_visible("#bandeau-evenement"), f"{orientation} : bandeau « Saint-Valentin » sur l'écran titre")
    ok(page.evaluate("getComputedStyle(document.getElementById('petales-evenement')).pointerEvents") == "none", f"{orientation} : pétales non interactifs")
    page.screenshot(path=f"{OUT}/valentin-titre{suf}.jpg", quality=82)
    page.evaluate(PREPARER)
    if page.is_visible("#choix-langue"): page.click("#choix-fr"); page.wait_for_timeout(200)  # 0.26.0
    page.click("#jouer"); page.wait_for_timeout(400)
    if page.is_visible("#consent-refuser"): page.click("#consent-refuser")
    n, ids = commande_saint_valentin(page, 24)
    ok(n is not None, f"{orientation} : commande Saint-Valentin préparée ({ids})")
    page.wait_for_timeout(600)
    ok("♥" in page.inner_text("#numero"), f"{orientation} : la commande est marquée ♥ Saint-Valentin")
    valentin = page.evaluate("__aNeuf.etat().evenement.objets.map(o => o[1])")
    index = ids.index(valentin[0])
    if index: page.click(f"#objets button:nth-child({index + 1})"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/valentin-jeu{suf}.jpg", quality=82)
    # le décor ne bloque pas le doigt : le point au centre de la surface est bien la surface
    ok(page.evaluate("""() => { const r = document.getElementById('surface').getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.id === 'surface'; }"""), f"{orientation} : le décor ne recouvre pas la zone de nettoyage")
    fini = nettoyer_objet(page, doigt)
    ok(fini, f"{orientation} : {valentin[0]} nettoyé à 100 % au doigt")
    page.wait_for_timeout(1500)
    if len(ids) > 1: page.click(f"#objets button:nth-child({index + 1})"); page.wait_for_timeout(1500)
    page.screenshot(path=f"{OUT}/valentin-propre{suf}.jpg", quality=82)
    for k in range(len(ids)):
        page.click(f"#objets button:nth-child({k + 1})") if len(ids) > 1 else None
        page.wait_for_timeout(300)
        ok(nettoyer_objet(page, doigt), f"{orientation} : objet {k + 1}/{len(ids)} à neuf")
    page.click("#livrer"); page.wait_for_timeout(300)
    if page.is_visible("#confirmer"): page.click("#confirmer")
    page.wait_for_timeout(1200)
    ok(page.evaluate("__aNeuf.vue()") == "bilan", f"{orientation} : commande livrée")
    ligne = page.inner_text("#bilan-evenement") if page.is_visible("#bilan-evenement") else ""
    ok("Saint-Valentin" in ligne and "/ 10" in ligne, f"{orientation} : progression de la collection au bilan ({ligne})")
    if len(ids) > 1: page.click(f"#bilan-objets button:nth-child({index + 1})"); page.wait_for_timeout(500)
    page.screenshot(path=f"{OUT}/valentin-bilan{suf}.jpg", quality=82)
    etat = page.evaluate("__aNeuf.etat()")
    ok(all(etat["collection"].get(v) for v in valentin), f"{orientation} : objet(s) Saint-Valentin ajoutés à la collection")
    # collection : catégorie Saint-Valentin
    page.click("#suivante"); page.wait_for_timeout(500)
    page.click("#ouvrir-collection"); page.wait_for_timeout(700)
    ok(page.is_visible(".collection-evenement"), f"{orientation} : catégorie « Saint-Valentin » dans la collection")
    page.evaluate("document.querySelector('.collection-evenement').scrollIntoView({ block: 'start' })"); page.wait_for_timeout(300)
    page.screenshot(path=f"{OUT}/valentin-collection{suf}.jpg", quality=82)
    page.click("#fermer-collection"); page.wait_for_timeout(300)
    # rue décorée, puis arche de roses (récompense) simulée
    page.click("#agrandir-bas"); page.wait_for_timeout(1600)
    page.screenshot(path=f"{OUT}/valentin-rue{suf}.jpg", quality=82)
    page.evaluate("() => { __aNeuf.etat().recompensesEvenement = ['arche-roses']; }")
    page.click("#fermer-rue"); page.wait_for_timeout(300)
    balayer(page, doigt, 60); page.wait_for_timeout(300)  # un geste : le jeu enregistre la partie (avec la récompense)
    page.click("#agrandir-bas"); page.wait_for_timeout(1600)
    ok(page.is_visible(".recompense-evenement"), f"{orientation} : arche de roses annoncée dans la rue")
    page.screenshot(path=f"{OUT}/valentin-rue-arche{suf}.jpg", quality=82)
    page.click("#fermer-rue"); page.wait_for_timeout(300)
    # sauvegarde relue (rechargement) : collection, progression, décision de la commande
    page.reload(); page.wait_for_timeout(1200)
    e2 = page.evaluate("__aNeuf.etat()")
    ok(all(e2["collection"].get(v) for v in valentin), f"{orientation} : collection Saint-Valentin gardée au rechargement")
    ok(any(e2["evenements"].values()), f"{orientation} : progression de l'édition gardée ({e2['evenements']})")
    ok(e2["recompensesEvenement"] == ["arche-roses"], f"{orientation} : récompense gardée")
    # retour HORS événement (page sans forçage, date de décembre) : plus aucun habillage, la collection reste
    page.goto(BASE); page.wait_for_timeout(1000)
    ok(page.evaluate("!document.documentElement.dataset.evenement && !document.getElementById('petales-evenement') && !document.getElementById('bandeau-evenement')"),
       f"{orientation} : hors événement, aucun habillage")
    # 0.14.1 : tout ce qui précède s'est joué dans la partie de TEST ; la vraie partie est intacte
    vraie = page.evaluate("__aNeuf.etat()")
    ok(vraie["numero"] == 0 and not vraie["recompensesEvenement"] and not vraie["evenements"]
       and not any(vraie["collection"].get(v) for v in valentin), f"{orientation} : vraie partie intacte (forçage = partie de test séparée)")
    page.evaluate(PREPARER)
    if page.is_visible("#choix-langue"): page.click("#choix-fr"); page.wait_for_timeout(200)  # 0.26.0
    page.click("#jouer"); page.wait_for_timeout(400)
    if page.is_visible("#consent-refuser"): page.click("#consent-refuser"); page.wait_for_timeout(200)
    page.click("#ouvrir-collection"); page.wait_for_timeout(600)
    ok(page.is_visible(".collection-evenement"), f"{orientation} : la catégorie reste dans la collection après l'événement")
    page.click("#fermer-collection"); page.wait_for_timeout(300)
    # réglage caché de bêta
    page.click("#ouvrir-reglages"); page.wait_for_timeout(300)
    ok(page.is_visible("#r-evenement"), f"{orientation} : réglage caché « Forcer la Saint-Valentin (bêta) »")
    with page.expect_navigation(): page.click("#r-evenement")  # le réglage recharge la page
    page.wait_for_timeout(900)
    ok(page.evaluate("document.documentElement.dataset.evenement") == "saint-valentin", f"{orientation} : le réglage active l'habillage")
    ok(page.evaluate("__aNeuf.etat().recompensesEvenement")[0:1] == ["arche-roses"], f"{orientation} : le réglage rouvre la partie de test")
    page.reload(); page.wait_for_timeout(900)
    ok(page.evaluate("document.documentElement.dataset.evenement") == "saint-valentin", f"{orientation} : réglage gardé au rechargement")
    if page.is_visible("#choix-langue"): page.click("#choix-fr"); page.wait_for_timeout(200)  # 0.26.0
    page.click("#jouer"); page.wait_for_timeout(300)
    page.click("#ouvrir-reglages"); page.wait_for_timeout(300)
    with page.expect_navigation(): page.click("#r-evenement")
    page.wait_for_timeout(900)
    ok(not page.evaluate("document.documentElement.dataset.evenement"), f"{orientation} : réglage désactivé, habillage retiré")
    ok(page.evaluate("__aNeuf.etat().numero") == 0, f"{orientation} : retour sur la vraie partie")
    ok(not msgs, f"{orientation} : aucune erreur dans la console ({msgs[:3]})")
    ctx.close()

def anglais_et_tournage(p):
    ctx = p.chromium.launch().new_context(viewport={"width": 412, "height": 915}, device_scale_factor=2, is_mobile=True,
                                          has_touch=True, locale="en-US")
    page = ctx.new_page()
    msgs = []
    page.on("pageerror", lambda e: msgs.append(str(e)))
    page.goto(f"{BASE}?evenement=saint-valentin"); page.wait_for_timeout(1200)
    ok("Valentine" in page.inner_text("#bandeau-evenement"), "anglais : bandeau « Valentine’s Day »")
    page.screenshot(path=f"{OUT}/valentin-en-titre.jpg", quality=82)
    page.goto(f"{BASE}?tournage=1&evenement=saint-valentin"); page.wait_for_timeout(1500)
    ok(page.evaluate("document.documentElement.dataset.evenement") == "saint-valentin", "tournage : ?tournage=1&evenement=saint-valentin habille la scène")
    ok(page.evaluate("Boolean(window.__tournagePret)"), "tournage : module de tournage chargé")
    ok(not msgs, f"anglais / tournage : aucune erreur ({msgs[:3]})")
    ctx.close()

with sync_playwright() as p:
    parcours(p, "portrait")
    parcours(p, "paysage")
    anglais_et_tournage(p)

print(f"\n{len(erreurs)} échec(s)" if erreurs else "\nParcours Saint-Valentin : tout est vert")
sys.exit(1 if erreurs else 0)
