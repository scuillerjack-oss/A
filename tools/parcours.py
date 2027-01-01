# Parcours réel dans un Chrome mobile simulé (Playwright) : tutoriel, nettoyage à 100 % au doigt
# (vrais événements tactiles via CDP), livraison, achat, rechargement de la sauvegarde.
# 0.9.0 : joué en FRANÇAIS (téléphone fr-FR, consentement pub accepté) puis en ANGLAIS (téléphone en-US, consentement
# refusé : pubs non personnalisées, récompensée seulement sur demande) ; captures anglaises dans /tmp (3 copiées dans docs/assets).
# Usage : python3 -I tools/parcours.py URL dossier_captures [fr|en|tout]
import sys, json, os, shutil
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
OUT = sys.argv[2] if len(sys.argv) > 2 else "docs/assets"
LANGUES = {"fr": ["fr"], "en": ["en"]}.get(sys.argv[3] if len(sys.argv) > 3 else "tout", ["fr", "en"])
OUT_EN = "/tmp/parcours-en"
os.makedirs(OUT_EN, exist_ok=True)
erreurs = []
# textes attendus du tutoriel selon la langue
TEXTES = {"fr": {"bienvenue": "Bienvenue", "aspir": "aspir", "livrer": "Livrer", "magasin": "Magasin"},
          "en": {"bienvenue": "Welcome", "aspir": "vacuum", "livrer": "Deliver", "magasin": "Shop"}}

def fermer_astuce(page):
    # astuces des nouveautés (0.9.0) : une bulle « OK » à la fois, jamais pendant un geste
    vues = []
    for _ in range(4):
        a = page.evaluate("__aNeuf.astuce()")
        if not a or not page.is_visible("#bulle-ok"): break
        vues.append(a); page.click("#bulle-ok"); page.wait_for_timeout(150)
    return vues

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
        ASTUCES_VUES.extend(fermer_astuce(page))
        for _ in range(6):
            balayer(page, doigt, 14)
            page.wait_for_timeout(150)
            if page.evaluate("__aNeuf.mesure()")["etapes"][etape]: break
        if etape == "produit" and capture_mousse:
            page.wait_for_timeout(300); page.screenshot(path=capture_mousse); capture_mousse = None
    return page.evaluate("__aNeuf.mesure()")["fini"]

ASTUCES_VUES = []

def fermer_annonce(page):
    # 0.15.0 : annonce « Nouveaux outils débloqués ! » après un agrandissement
    if page.is_visible("#nouveaux-outils"):
        page.click("#nouveaux-plus-tard"); page.wait_for_timeout(200); return True
    return False

def centre(page, sel):
    r = page.eval_on_selector(sel, "e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }")
    return (r[0], r[1])

def verifier_v015(page, doigt, nom, langue):
    """0.15.0 : barre d'outils instantanée (pointerdown, latence mesurée), tiroir d'outils, son continu hors de l'objet."""
    page.evaluate("""() => { window.__lat = []; let t0 = 0;
      window.addEventListener('pointerdown', () => { t0 = performance.now(); }, true);
      new MutationObserver(ms => { for (const m of ms) if (m.target.getAttribute('aria-pressed') === 'true' && t0) { __lat.push(performance.now() - t0); t0 = 0; } })
        .observe(document.getElementById('outils'), { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); }""")
    for cat in ["frotter", "secher", "produit"]:
        x, y = centre(page, f'.outil[data-outil="{cat}"]')
        doigt.ev("touchStart", [(x, y)])
        page.wait_for_timeout(60)
        choisi_avant_relacher = page.evaluate("__aNeuf.selection()") == cat
        doigt.ev("touchEnd", [])
        page.wait_for_timeout(120)
        ok(choisi_avant_relacher, f"outil « {cat} » choisi dès le toucher, avant de relâcher (pointerdown)")
    lat = page.evaluate("__lat")
    ok(len(lat) == 3 and max(lat) < 50, f"latence de la barre d'outils < 50 ms ({[round(v, 1) for v in lat]} ms)")
    taille = page.eval_on_selector('.outil[data-outil="frotter"]', "e => { const b = e.getBoundingClientRect(); return Math.min(b.width, b.height); }")
    ok(taille >= 48, f"zone tactile d'un outil ≥ 48 px ({round(taille)} px)")
    ok(page.evaluate("__aNeuf.tiroir()") == "produit", "le tiroir de la catégorie s'ouvre")
    if nom == "portrait" and langue == "fr":
        page.screenshot(path=f"{OUT}/v015-tiroir-outils.png")
    # choix d'un outil dans le tiroir (au relâcher, sans glisser)
    x, y = centre(page, '.carte-outil[data-instrument="savon-doux"]')
    doigt.ev("touchStart", [(x, y)]); doigt.ev("touchEnd", []); page.wait_for_timeout(200)
    ok(page.evaluate("__aNeuf.outil('produit')") == "savon-doux" and page.evaluate("__aNeuf.tiroir()") is None, "outil choisi dans le tiroir, tiroir refermé")
    x, y = centre(page, '.outil[data-outil="produit"]')
    doigt.ev("touchStart", [(x, y)]); doigt.ev("touchEnd", []); page.wait_for_timeout(150)
    x, y = centre(page, '.carte-outil[data-instrument="shampoing-textile"]')
    doigt.ev("touchStart", [(x, y)]); doigt.ev("touchEnd", []); page.wait_for_timeout(150)
    ok(page.evaluate("__aNeuf.outil('produit')") == "shampoing-textile", "dernier outil choisi mémorisé")
    # son : le doigt sort de l'objet sans se lever → le bruit continue (atténué) ; lever → silence
    x, y = centre(page, '.outil[data-outil="frotter"]')
    doigt.ev("touchStart", [(x, y)]); doigt.ev("touchEnd", []); page.wait_for_timeout(150)
    b = page.evaluate("__aNeuf.boite()")
    p1 = logique_vers_ecran(page, (b["x0"] + b["x1"]) / 2, (b["y0"] + b["y1"]) / 2)
    p2 = logique_vers_ecran(page, 6, 8)  # coin de l'établi, hors de l'objet
    doigt.ev("touchStart", [p1]); page.wait_for_timeout(120)
    for k in range(1, 9): doigt.ev("touchMove", [(p1[0] + (p2[0] - p1[0]) * k / 8, p1[1] + (p2[1] - p1[1]) * k / 8)])
    page.wait_for_timeout(400)
    s1 = page.evaluate("__aNeuf.son()")
    doigt.ev("touchEnd", []); page.wait_for_timeout(200)
    s2 = page.evaluate("__aNeuf.son()")
    ok(s1["geste"] and s1["boucle"] and s1["intensite"] == 1, f"doigt posé HORS de l'objet : le bruit continue À VOLUME PLEIN ({s1})")
    ok(not s2["geste"] and not s2["boucle"], "doigt levé : le bruit s'arrête")
    # 0.16.0 : doigt posé IMMOBILE hors de l'objet pendant 1,2 s : même voix, volume plein, jamais relancée
    doigt.ev("touchStart", [p2]); page.wait_for_timeout(150)
    cles = []
    for _ in range(6):
        page.wait_for_timeout(200); s3 = page.evaluate("__aNeuf.son()"); cles.append((s3["cle"], s3["intensite"], s3["boucle"]))
    doigt.ev("touchEnd", []); page.wait_for_timeout(200)
    ok(all(c[2] and c[1] == 1 for c in cles) and len({c[0] for c in cles}) == 1, f"doigt immobile hors de l'objet : son continu, volume plein, une seule voix ({cles[0]})")
    ok(not page.evaluate("__aNeuf.son()")["boucle"], "lever du doigt : silence")

def parcours(p, largeur, hauteur, nom, langue="fr"):
    print(f"\n=== {nom} {largeur}×{hauteur} — {langue} ===")
    T = TEXTES[langue]
    OUT = globals()["OUT"] if langue == "fr" else OUT_EN
    ASTUCES_VUES.clear()
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": largeur, "height": hauteur}, device_scale_factor=2.625, is_mobile=True, has_touch=True,
                        locale="fr-FR" if langue == "fr" else "en-US")
    page = ctx.new_page()
    page.on("pageerror", lambda e: erreurs.append(f"{nom}: erreur JS {e}"))
    page.goto(URL, wait_until="commit"); page.wait_for_selector("#studio", state="visible", timeout=5000); page.wait_for_timeout(600)
    ok(page.is_visible("#studio img"), "logo JS GAMES plein écran au lancement")
    page.wait_for_selector("#studio", state="detached", timeout=5000)
    ok(page.is_visible("#jouer"), "le logo s'efface tout seul, l'écran titre est là")
    # 0.26.0 : choix de la langue au premier lancement (ici : toujours l'inverse d'abord, puis la bonne à l'accueil)
    ok(page.is_visible("#choix-langue") and page.evaluate("document.querySelector('#app').inert"), "choix de la langue au premier lancement")
    page.screenshot(path=f"{OUT}/{nom}-00-langue.png")
    page.click("#choix-en" if langue == "fr" else "#choix-fr"); page.wait_for_timeout(200)
    ok(not page.is_visible("#choix-langue") and page.evaluate("__aNeuf.langue()") != langue, "langue choisie appliquée, même si le téléphone est dans l'autre")
    page.click(f'.langues [data-choix-langue="{langue}"]'); page.wait_for_timeout(200)
    ok(page.evaluate("__aNeuf.langue()") == langue, f"langue changée depuis l'accueil : {langue}")
    page.screenshot(path=f"{OUT}/{nom}-01-titre.png")
    page.click("#jouer"); page.wait_for_timeout(600)
    ok(page.evaluate("__aNeuf.vue()") == "jeu", "l'atelier s'ouvre")
    # consentement pub (bêta, mode test) au premier lancement
    ok(page.is_visible("#consentement"), "écran de consentement au premier lancement")
    if langue == "fr":
        page.screenshot(path=f"{OUT}/{nom}-00-consentement.png")
    page.click("#consent-accepter" if langue == "fr" else "#consent-refuser"); page.wait_for_timeout(300)
    e = page.evaluate("__aNeuf.etat()")
    ok(e["refusPub"] == (langue == "en") and e["consentementPub"] == ("accepte" if langue == "fr" else "refuse"), f"consentement enregistré ({e['consentementPub']})")
    ok(page.evaluate("__aNeuf.musique()")["enCours"], "musique d'ambiance lancée (cabane)")
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    m = page.evaluate("__aNeuf.musique()")
    ok(m["suspendue"] and not m["enCours"], "musique coupée en arrière-plan")
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    ok(page.evaluate("__aNeuf.musique()")["enCours"], "musique reprise au retour")
    # 0.9.1 (relecture) : musique coupée → arrière-plan → retour → réactivée : elle doit rejouer
    page.click("#ouvrir-reglages"); page.wait_for_timeout(150); page.click("#r-musique"); page.wait_for_timeout(100)
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    page.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }")
    page.click("#r-musique"); page.wait_for_timeout(300); page.click("#fermer-reglages"); page.wait_for_timeout(100)
    m = page.evaluate("__aNeuf.musique()")
    ok(m["enCours"] and not m["suspendue"], "musique coupée, arrière-plan, retour, réactivée : elle rejoue")
    ok(T["bienvenue"] in (page.evaluate("__aNeuf.tuto()") or ""), "le tutoriel démarre")
    page.screenshot(path=f"{OUT}/{nom}-02-tutoriel.png")
    page.click("#bulle-ok"); page.wait_for_timeout(200)
    ok(T["aspir"] in (page.evaluate("__aNeuf.tuto()") or "").lower(), "le tutoriel guide vers l'aspiration")
    doigt = Doigt(page)
    fini = nettoyer_objet(page, doigt, f"{OUT}/{nom}-03-mousse.png")
    page.wait_for_timeout(700)
    page.screenshot(path=f"{OUT}/{nom}-04-propre-100.png")
    m = page.evaluate("__aNeuf.mesure()")
    ok(fini and m["pourcentage"] == 100, f"paillasson nettoyé au doigt jusqu'à 100 % ({m['pourcentage']} %)")
    ok(T["livrer"] in (page.evaluate("__aNeuf.tuto()") or ""), "le tutoriel montre Livrer")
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
    verifier_v015(page, doigt, nom, langue)
    ok(nettoyer_objet(page, doigt), "coussin nettoyé à 100 %")
    ok("pression" not in ASTUCES_VUES, f"douchette en main : pas d'astuce haute pression ({ASTUCES_VUES})")
    page.wait_for_timeout(500)
    page.click("#livrer"); page.wait_for_timeout(1500)
    solde = page.evaluate("__aNeuf.etat().solde")
    page.click("#bilan-magasin"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/{nom}-06-magasin.png", full_page=True)
    # 0.6.0 : le matériel Pro coûte 110+ pièces ; on crédite des pièces de test pour vérifier l'achat
    page.evaluate("__aNeuf.etat().solde += 120"); solde += 120
    page.click("#croix-magasin"); page.wait_for_timeout(200)
    ok(page.evaluate("__aNeuf.vue()") == "bilan", "croix du magasin : retour au bilan")
    page.click("#bilan-magasin"); page.wait_for_timeout(300)
    # 0.16.0 : à la cabane, la gamme Pro est grisée (cadenas, « Débloqué avec la maisonnette »)
    ok(page.is_disabled('button[data-outil="aspirer"][data-palier="1"]') and page.locator('.article.verrou .cadenas').count() >= 10,
       "cabane : gammes Pro et Expert grisées avec cadenas")
    if nom == "portrait" and langue == "fr": page.screenshot(path=f"{OUT}/v016-magasin-verrou.png")
    page.evaluate("__aNeuf.etat().boutique = 2"); page.click("#croix-magasin"); page.wait_for_timeout(200); page.click("#bilan-magasin"); page.wait_for_timeout(300)
    page.click('button[data-outil="aspirer"][data-palier="1"]'); page.wait_for_timeout(300)
    e = page.evaluate("__aNeuf.etat()")
    ok(e["possedes"]["aspirer"] == [0, 1] and e["equipes"]["aspirer"] == 1 and e["solde"] == solde - 110, f"Buse panoramique achetée ({solde} → {e['solde']})")
    ok(page.is_disabled('button[data-outil="aspirer"][data-palier="1"]'), "pas de double achat (bouton « Équipé » désactivé)")
    page.screenshot(path=f"{OUT}/{nom}-07-achat.png", full_page=True)
    page.evaluate("__aNeuf.etat().boutique = 1")  # retour à la cabane (l'amélioration est testée plus loin, avec son annonce)
    # rechargement
    page.reload(); page.wait_for_timeout(1000)
    page.click("#jouer"); page.wait_for_timeout(600)
    e2 = page.evaluate("__aNeuf.etat()")
    ok(e2["solde"] == e["solde"] and e2["equipes"]["aspirer"] == 1 and e2["numero"] == 1 and e2["livree"], "sauvegarde rechargée à l'identique")
    ok(page.evaluate("__aNeuf.vue()") == "bilan", "reprise sur le bilan en attente")
    page.evaluate("__aNeuf.etat().boutique = 1")  # la sauvegarde avait la maisonnette de test : retour à la cabane
    page.click("#suivante"); page.wait_for_timeout(500)
    vues = fermer_astuce(page)
    ok("missions" in vues, f"astuce missions (bloc-notes) à la 3e commande ({vues})")
    ok(page.eval_on_selector("#ouvrir-collection", "e => e.closest('.barre') !== null") and page.eval_on_selector("#agrandir-bas", "e => e.closest('.actions-jeu') !== null"),
       "Collection en haut, maison (atelier) en bas")
    page.click("#ouvrir-collection"); page.wait_for_timeout(400)
    page.screenshot(path=f"{OUT}/{nom}-08-collection.png", full_page=True)
    t48 = page.eval_on_selector("#croix-collection", "e => { const b = e.getBoundingClientRect(); return [Math.min(b.width, b.height), b.right, b.top]; }")
    ok(t48[0] >= 48 and t48[2] < 120, f"croix de la collection en haut à droite, ≥ 48 px ({t48})")
    page.click("#croix-collection"); page.wait_for_timeout(400)
    ok(page.evaluate("__aNeuf.vue()") == "jeu", "croix de la collection : retour à l'atelier")
    page.screenshot(path=f"{OUT}/{nom}-09-commande-3.png")
    # Améliorations d'atelier (0.2.0) : on crédite des pièces de test, on achète tout, l'établi change.
    page.evaluate("() => { const e = __aNeuf.etat(); e.solde = 3000; e.boutique = 1; }")
    page.click("#ouvrir-magasin"); page.wait_for_timeout(700)  # au-delà de la protection contre le double appui
    for a in ["lampe", "plante", "outils", "radio", "enseigne"]:
        page.click(f'button[data-atelier="{a}"]'); page.wait_for_timeout(120)
    e = page.evaluate("__aNeuf.etat()")
    ok(len(e["atelier"]) == 5 and e["solde"] == 3000 - 1660, f"5 améliorations d'atelier achetées (reste {e['solde']})")
    ok(page.is_disabled('button[data-atelier="lampe"]'), "amélioration : pas de double achat")
    page.screenshot(path=f"{OUT}/{nom}-10-magasin-atelier.png", full_page=True)
    page.click("#fermer-magasin"); page.wait_for_timeout(500)
    fermer_astuce(page)
    # 0.19.0 : mini-tutoriel de 3 s qui montre la maison, puis disparaît tout seul, une seule fois par niveau
    page.wait_for_selector("#tuto-atelier", state="visible", timeout=4000)
    page.wait_for_timeout(900); page.screenshot(path=f"{OUT}/{nom}-10b-tuto-atelier.png")
    halo = page.evaluate("""() => { const a = document.querySelector('.tuto-halo').getBoundingClientRect(), b = document.querySelector('#agrandir-bas').getBoundingClientRect(), c = document.querySelector('.tuto-texte').getBoundingClientRect();
      return Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.height / 2 - b.y - b.height / 2) < 3 && c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= a.top; }""")
    ok(halo, "mini-tutoriel atelier : halo sur la maison, texte à l'écran juste au-dessus")
    page.wait_for_selector("#tuto-atelier", state="hidden", timeout=3500)
    ok("atelier-2" in page.evaluate("__aNeuf.etat().tutoriel.astuces"), "mini-tutoriel atelier : disparaît tout seul, vu une fois")
    ok(page.is_visible("#agrandir-bas") and "pret" in (page.get_attribute("#agrandir-bas", "class") or ""), "bouton Agrandir en bas, avec badge quand c'est abordable")
    page.screenshot(path=f"{OUT}/{nom}-11-atelier-decore.png")
    # 0.7.0 : la rue et l'agrandissement de l'atelier
    page.evaluate("__aNeuf.etat().solde = 400")
    page.click("#agrandir-bas"); page.wait_for_timeout(1300)
    ok(page.inner_text("#agrandir-texte") == ("Améliorer la cabane" if langue == "fr" else "Upgrade the shack") and page.locator("#rue-avantages li").count() in (2, 3),
       f"rue : gros bouton « {page.inner_text('#agrandir-texte')} » et {page.locator('#rue-avantages li').count()} avantages courts")
    ok("client" not in page.inner_text("#rue-avantages").lower() and ("×1,5" in page.inner_text("#rue-avantages") or "×1.5" in page.inner_text("#rue-avantages")), "avantages : « Pièces ×1,5 », pas de « clients »")
    if nom == "portrait" and langue == "fr": page.screenshot(path=f"{OUT}/v016-rue.png")
    page.click("#agrandir"); page.wait_for_timeout(300)
    ok(page.is_visible("#confirmer-amelioration"), "confirmation avant d'améliorer (le détail en quelques mots)")
    if nom == "portrait" and langue == "fr": page.screenshot(path=f"{OUT}/v016-confirmation.png")
    page.click("#amelioration-ok"); page.wait_for_timeout(250)
    ok(not page.evaluate("__aNeuf.interactif()") and page.evaluate("__aNeuf.evolution()") is not None, "évolution : écran non interactif pendant l'animation")
    # un appui sur la croix pendant l'animation ne fait rien
    x, y = centre(page, "#croix-rue"); page.mouse.click(x, y); page.wait_for_timeout(100)
    ok(page.evaluate("__aNeuf.vue()") == "rue", "évolution : la croix ne répond pas pendant l'animation")
    page.wait_for_timeout(1250)
    if nom == "portrait" and langue == "fr": page.screenshot(path=f"{OUT}/v016-evolution-flash.png")
    page.wait_for_timeout(600)
    if nom == "portrait" and langue == "fr": page.screenshot(path=f"{OUT}/v016-evolution-pendant.png")
    page.wait_for_timeout(900)
    ok(page.evaluate("__aNeuf.interactif()") and page.evaluate("__aNeuf.evolution()") is None and page.evaluate("__aNeuf.niveauAffiche()") == 2,
       "évolution finie (≈ 2,6 s) : maisonnette affichée, l'écran redevient interactif")
    page.wait_for_timeout(600)
    ok(page.is_visible("#nouveaux-outils") and 1 <= page.locator("#nouveaux-liste li").count() <= 2, "annonce « Nouveaux outils débloqués ! » résumée (2 lignes + bouton)")
    if nom == "portrait" and langue == "fr": page.wait_for_timeout(500); page.screenshot(path=f"{OUT}/v016-annonce-outils.png")
    fermer_annonce(page)
    # 0.16.1 : capture « après » une fois l'animation terminée, l'annonce fermée et les lignes de la rue (avantages, bouton) à jour
    page.wait_for_timeout(700)
    if nom == "portrait" and langue == "fr": page.screenshot(path=f"{OUT}/v016-evolution-apres.png")
    e = page.evaluate("__aNeuf.etat()")
    ok(e["boutique"] == 2 and e["solde"] == 400 - 300, f"atelier agrandi en maisonnette (reste {e['solde']})")
    ok(page.evaluate("__aNeuf.musique()")["ambiance"] == "boutique", "l'ambiance musicale change avec l'atelier")
    # 0.9.0 : décorations de la rue (puits de pièces)
    page.evaluate("() => { const e = __aNeuf.etat(); e.solde = 1100; e.boutique = 3; }"); page.click("#croix-rue"); page.wait_for_timeout(200)
    ok(page.evaluate("__aNeuf.vue()") == "jeu", "croix de la rue : retour à l'atelier")
    page.click("#agrandir-bas"); page.wait_for_timeout(1300)
    page.click('button[data-decoration="jardinieres"]'); page.wait_for_timeout(300)
    page.click('button[data-decoration="velo"]'); page.wait_for_timeout(300)
    e = page.evaluate("__aNeuf.etat()")
    ok(e["decorations"] == ["jardinieres", "velo"] and e["solde"] == 1100 - 350 - 750, f"décorations achetées ({e['decorations']}, reste {e['solde']})")
    ok(page.is_disabled('button[data-decoration="fontaine"]'), "décoration de la grande enseigne verrouillée")
    page.screenshot(path=f"{OUT}/{nom}-12-rue.png", full_page=True)
    page.click("#fermer-rue"); page.wait_for_timeout(900)
    fermer_annonce(page)  # boutique passée à 3 par le test : l'annonce du niveau 3 s'affiche une fois
    # missions du jour
    page.click("#ouvrir-missions"); page.wait_for_timeout(300)
    ok(page.locator("#liste-missions li").count() == 3, "3 missions du jour affichées")
    page.click("#croix-missions"); page.wait_for_timeout(200)
    ok(not page.is_visible("#missions"), "croix des missions : fenêtre fermée")
    # pub de TEST au bilan de la 4e commande livrée (bêta seulement)
    page.evaluate("() => { const e = __aNeuf.etat(); e.stats.livrees = 3; e.pub.derniereMs = 0; e.pub.depuis = null; e.objets.forEach(s => s.cellules.forEach(c => { c.poussiere = 0; c.tache = 0; c.mousse = 0; c.eau = 0; })); e.objets.forEach(s => { s.essuye = true; s.seche = true; }); }")
    page.click("#livrer"); page.wait_for_timeout(600)
    if page.is_visible("#confirmation"): page.click("#confirmer"); page.wait_for_timeout(600)
    if langue == "fr":
        ok(page.is_visible("#pub-test") and page.evaluate("__aNeuf.pubDerniere()") > 0, "pub de test affichée au bilan de la 4e commande, et comptée")
        page.wait_for_timeout(5300); page.click("#pub-test-fermer"); page.wait_for_timeout(200)
        ok(not page.is_visible("#pub-test"), "pub de test fermée après le délai")
    else:
        ok(page.is_visible("#pub-test") and "non-personalised" in page.inner_text("#pub-test-texte"), "consentement refusé : pub NON personnalisée au bilan de la 4e commande")
        page.wait_for_timeout(5300); page.click("#pub-test-fermer"); page.wait_for_timeout(200)
        ok(page.is_visible("#doubler"), "pub récompensée ×2 toujours proposée (seulement si le joueur la demande)")
        page.click("#doubler"); page.wait_for_timeout(300)
        ok(page.is_visible("#pub-test") and "non-personalised" in page.inner_text("#pub-test-texte"), "pub demandée : non personnalisée")
        page.wait_for_timeout(3300); page.click("#pub-test-fermer"); page.wait_for_timeout(200)
        page.screenshot(path=f"{OUT}/{nom}-13-bilan.png")
    page.click("#suivante"); page.wait_for_timeout(1800)
    ok(not page.is_visible("#pub-test"), "aucune pub pendant la commande suivante")
    # 0.27.0 : écran de fin quand tout le catalogue est restauré, puis nouveau tour seulement si le joueur le demande
    page.evaluate("async () => { const { ORDRE } = await import('./src/domain/programme.js'); const e = __aNeuf.etat(); e.reports = []; for (const id of ORDRE) e.collection[id] ??= { restaurations: 1, meilleure: 100 }; }")
    if page.evaluate("__aNeuf.vue()") == "jeu":
        page.evaluate("() => { for (const s of __aNeuf.etat().objets) for (const c of s.cellules) { c.poussiere = c.tache = c.mousse = c.eau = 0; } }")
        page.click("#livrer"); page.wait_for_timeout(500)
        if page.is_visible("#confirmer"): page.click("#confirmer")
        page.wait_for_timeout(2500)
        if page.is_visible("#pub-test"): page.wait_for_selector("#pub-test-fermer:not([disabled])", timeout=9000); page.click("#pub-test-fermer")
    page.click("#suivante"); page.wait_for_timeout(300)
    ok(page.is_visible("#fin") and page.inner_text("#titre-fin") == ("Tout est à neuf !" if langue == "fr" else "Everything is good as new!").replace(" !", "\u00a0!"), "écran de fin du jeu")
    page.screenshot(path=f"{OUT}/{nom}-15-fin.png")
    page.click("#fin-rejouer"); page.wait_for_timeout(500)
    ok(page.evaluate("__aNeuf.vue()") == "jeu" and page.evaluate("__aNeuf.etat().tourLibre"), "nouveau tour à la demande du joueur")
    # changement de langue dans les réglages
    autre = "en" if langue == "fr" else "fr"
    page.click("#ouvrir-reglages"); page.wait_for_timeout(200)
    page.select_option("#r-langue", autre); page.wait_for_timeout(300)
    ok(page.evaluate("__aNeuf.langue()") == autre and page.inner_text("#titre-reglages") == ("Settings" if autre == "en" else "Réglages"), f"langue changée dans les réglages ({autre})")
    if langue == "fr": page.screenshot(path=f"{OUT}/{nom}-14-reglages.png")
    page.click("#croix-reglages"); page.wait_for_timeout(200)
    ok(not page.is_visible("#reglages"), "croix des réglages : fenêtre fermée")
    ok(page.inner_text("#ouvrir-magasin") == TEXTES[autre]["magasin"], "écran redessiné dans la nouvelle langue")
    page.reload(); page.wait_for_timeout(900)
    ok(page.evaluate("__aNeuf.langue()") == autre, "choix de langue gardé après rechargement")
    # Compteur de performance caché (0.3.0) : ?fps=1
    page.goto(URL + "?fps=1"); page.wait_for_timeout(2300)
    fps = page.get_attribute("#compteur-fps", "data-fps")
    ok(fps is not None and int(fps) > 0, f"compteur FPS affiché avec ?fps=1 ({fps} i/s dans le navigateur de test, sans valeur pour un vrai téléphone)")
    b.close()

with sync_playwright() as p:
    for langue in LANGUES:
        parcours(p, 412, 915, "portrait", langue)
        parcours(p, 915, 412, "paysage", langue)

# Captures allégées (JPEG) pour ne pas alourdir le dépôt.
try:
    from PIL import Image
    import glob, os
    # seulement les captures du parcours (les visuels boutique play-*.png, icône, présentation restent en PNG)
    for dossier in (OUT, OUT_EN):
        for f in glob.glob(f"{dossier}/portrait-*.png") + glob.glob(f"{dossier}/paysage-*.png") + glob.glob(f"{dossier}/v015-*.png") + glob.glob(f"{dossier}/v016-*.png"):
            im = Image.open(f).convert("RGB")
            if im.width > 1000: im = im.resize((im.width * 2 // 5, im.height * 2 // 5), Image.LANCZOS)
            im.save(f[:-4] + ".jpg", quality=84); os.remove(f)
    # 3 captures anglaises gardées dans le dépôt
    for n in ["portrait-02-tutoriel", "portrait-06-magasin", "paysage-12-rue"]:
        if os.path.exists(f"{OUT_EN}/{n}.jpg"): shutil.copy(f"{OUT_EN}/{n}.jpg", f"{OUT}/en-{n}.jpg")
except ImportError:
    pass

print("\n" + ("TOUT EST VERT" if not erreurs else f"{len(erreurs)} ÉCHEC(S) :\n" + "\n".join(erreurs)))
sys.exit(1 if erreurs else 0)

