# Chasse aux bugs (0.30.0) : parcours réels ET tordus dans un Chrome mobile simulé. Chaque scénario part d'une appli neuve.
# Usage : python3 -I tools/batterie-chasse.py [URL] [scénario,scénario…|tout] [dossier d'images]
import sys, os, json, re, traceback
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
QUOI = sys.argv[2] if len(sys.argv) > 2 else "tout"
OUT = sys.argv[3] if len(sys.argv) > 3 else "/tmp/batterie-chasse"
os.makedirs(OUT, exist_ok=True)
CLE = "a-neuf-sauvegarde-v2"
echecs, verifs, courant = [], 0, ""

def ok(cond, msg):
    global verifs
    verifs += 1
    if not cond: echecs.append(f"[{courant}] {msg}")
    print(("  ok    " if cond else "  ÉCHEC ") + msg, flush=True)
    return bool(cond)

MODULES = """async () => { const m = async f => import(new URL(f, location.origin + location.pathname).href);
  window.__m = { surf: await m('src/domain/surface.js'), part: await m('src/domain/partie.js'), prog: await m('src/domain/programme.js'), obj: await m('src/domain/objets.js'),
    evt: await m('src/domain/evenements.js'), save: await m('src/domain/sauvegarde.js'), robot: await m('tests/helpers/robot.js'), stud: await m('src/presentation/ui/studio-video.js') };
  // nettoie toute la commande avec les outils possédés, puis redessine l'écran
  window.__finir = () => { const e = __aNeuf.etat(); for (const s of e.objets) __m.robot.nettoyerAvecOutils(s, e); return e.objets.every(s => __m.surf.mesurer(s).fini); };
  // partie avancée : niveau d'atelier n, commande k, matériel typique
  window.__avancer = (n, k, solde = 5000) => { const e = __aNeuf.etat(), t = __m.stud.partieStudio(n); Object.assign(e, { boutique: n, boutiqueCommande: n, solde, possedes: t.possedes, equipes: t.equipes, instruments: t.instruments, defisVus: t.defisVus, collection: {} });
    for (let i = 0; i < k; i++) for (const id of __m.prog.objetsProgramme(i)) e.collection[id] = { restaurations: 1, meilleure: 100 };
    e.nouveauxOutilsVus = 5; e.lotOutils = 99; e.tutoriel.fini = true; e.tutoriel.astuces = ['missions','pression','atelier-2','atelier-3','atelier-4','atelier-5']; __aNeuf.preparerCommande(k); };
}"""

def ouvrir(nav, w=412, h=915, langue="fr", suite="", init=None, jouer=True, consent="refuser", densite=1):
    ctx = nav.new_context(viewport={"width": w, "height": h}, screen={"width": w, "height": h}, device_scale_factor=densite, is_mobile=True, has_touch=True,
                          locale="fr-FR" if langue == "fr" else "en-US", service_workers="block")
    if init: ctx.add_init_script(init)
    page = ctx.new_page(); page.erreurs = []
    page.on("pageerror", lambda e: page.erreurs.append(str(e)))
    page.on("console", lambda m: page.erreurs.append(m.text) if m.type == "error" else None)
    page.goto(URL + suite); demarrer(page, langue, jouer, consent)
    return page

def demarrer(page, langue="fr", jouer=True, consent="refuser"):
    page.wait_for_function("window.__aNeuf"); page.wait_for_timeout(250)
    page.evaluate("document.getElementById('studio')?.remove()")
    page.evaluate(MODULES)
    if page.is_visible("#choix-langue"): page.click(f"#choix-{langue}")
    if jouer:
        page.click("#jouer"); page.wait_for_timeout(500)  # les boutons d'un écran qui vient de s'ouvrir ignorent les appuis 0,35 s
        if page.is_visible(f"#consent-{consent}"): page.click(f"#consent-{consent}")
        page.wait_for_timeout(100)

class Doigt:
    def __init__(self, page): self.page, self.cdp = page, page.context.new_cdp_session(page)
    def ev(self, t, pts): self.cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": [{"x": x, "y": y, "id": i} for x, y, i in pts]})
    def centre(self, sel):
        self.page.eval_on_selector(sel, "async e => { e.scrollIntoView({ block: e.closest('#articles') ? 'center' : 'nearest' }); for (let k = 0; k < 3; k++) await new Promise(requestAnimationFrame); }")
        return self.page.eval_on_selector(sel, "e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }")
    def tap(self, x, y, i=1): self.ev("touchStart", [(x, y, i)]); self.ev("touchEnd", [])
    def taper(self, sel): self.tap(*self.centre(sel))
    def double(self, sel, ecart=70):
        x, y = self.centre(sel); self.tap(x, y); self.page.wait_for_timeout(ecart); self.tap(x, y)
    def surface(self, x, y):
        r = self.page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
        return (r[0] + x * r[2] / 400, r[1] + y * r[3] / 300)

etat = lambda page, expr: page.evaluate(f"(() => {{ const e = __aNeuf.etat(); return {expr}; }})()")
vue = lambda page: page.evaluate("__aNeuf.vue()")
sauvegarde = lambda page: page.evaluate(f"localStorage.getItem('{CLE}')")

def bilan(sc, page):
    ok(not page.erreurs, f"aucune erreur console {page.erreurs[:3]}")
    page.context.close()

# --------------------------------------------------------------------------------------------------------------
def s_geste(nav):
    """Un doigt frotte, un autre appuie partout : outil, objet, ambiance, langue, chaque fenêtre."""
    page = ouvrir(nav); d = Doigt(page)
    page.evaluate("() => { __avancer(3, 23); const e = __aNeuf.etat(); e.sansPub = true; }")
    page.evaluate("document.getElementById('ouvrir-magasin').click(); document.getElementById('fermer-magasin').click()")
    page.evaluate("document.getElementById('changer-ambiance').hidden = false"); page.wait_for_timeout(200)
    b = page.evaluate("__aNeuf.boite()")
    def geste(cible, apres=None, nom=None):
        p = d.surface((b["x0"] + b["x1"]) / 2, (b["y0"] + b["y1"]) / 2)
        d.ev("touchStart", [(*p, 1)]); d.ev("touchMove", [(p[0] + 12, p[1], 1)]); page.wait_for_timeout(60)
        ok(page.evaluate("__aNeuf.son().geste"), f"{nom or cible} : geste en cours")
        t = d.centre(cible)
        d.ev("touchStart", [(p[0] + 12, p[1], 1), (*t, 2)]); d.ev("touchEnd", [(*t, 2)]); page.wait_for_timeout(120)  # le 2e doigt se lève, le 1er reste posé
        # Chrome n'envoie pas de « click » pour un 2e doigt (seuls les boutons à réponse immédiate marchent) : on force le clic
        if cible not in ('.outil[data-outil="frotter"]', "#agrandir-bas"): page.evaluate("s => document.querySelector(s).click()", cible); page.wait_for_timeout(60)
        d.ev("touchMove", [(p[0] + 30, p[1] + 5, 1)]); page.wait_for_timeout(60)
        r = apres() if apres else None
        d.ev("touchEnd", []); page.wait_for_timeout(100)
        s = page.evaluate("__aNeuf.son()")
        ok(not s["geste"] and not s["boucle"], f"{nom or cible} : plus de geste ni de bruit une fois les doigts levés")
        return r
    geste('.outil[data-outil="frotter"]')
    ok(page.evaluate("__aNeuf.selection()") == "frotter", "outil changé en plein geste")
    page.evaluate("document.getElementById('tiroir-fermer').click()")
    if page.is_visible("#objets"):
        geste("#objets button:nth-child(2)"); ok(etat(page, "e.actif") == 1, f"objet changé en plein geste ({etat(page, 'e.objets.length')} objets)")
    geste("#changer-ambiance"); ok(page.evaluate("document.documentElement.dataset.ambiance") == "nuit", f"ambiance changée en plein geste")
    for ouvre, ferme, nom in [("#ouvrir-missions", "#fermer-missions", "missions"), ("#ouvrir-reglages", "#fermer-reglages", "réglages"), ("#ouvrir-collection", "#fermer-collection", "collection"),
                         ("#ouvrir-magasin", "#fermer-magasin", "magasin"), ("#agrandir-bas", "#fermer-rue", "rue")]:
        geste(ouvre, nom=nom)
        ouvert = page.is_visible(ferme)
        ok(ouvert, f"{nom} : fenêtre ouverte en plein geste")
        page.wait_for_timeout(400)
        if ouvert: page.click(ferme); page.wait_for_timeout(150)
        ok(vue(page) == "jeu" and not page.evaluate("!!document.querySelector('dialog[open]')"), f"{nom} : retour à l'établi")
    # langue en plein geste (réglages ouverts pendant que le doigt reste posé)
    p = d.surface(200, 150); d.ev("touchStart", [(*p, 1)]); page.evaluate("document.querySelector('[data-choix-langue=en]').click()"); page.wait_for_timeout(100)
    d.ev("touchMove", [(p[0] + 20, p[1], 1)]); d.ev("touchEnd", []); page.wait_for_timeout(100)
    ok(page.evaluate("__aNeuf.langue()") == "en" and page.inner_text("#livrer").strip().lower().startswith("deliver"), "langue changée en plein geste")
    ok(not page.evaluate("__aNeuf.son().geste"), "langue : geste terminé")
    p = d.surface(200, 150); d.ev("touchStart", [(*p, 1)]); page.wait_for_timeout(60); ok(page.evaluate("__aNeuf.son().geste"), "après tout ça, un nouveau geste marche"); d.ev("touchEnd", [])
    bilan(s_geste, page)

def s_auto(nav):
    """Objet fini : le jeu passe tout seul au suivant après 1,3 s. Jamais si le joueur a déjà choisi autre chose."""
    page = ouvrir(nav); d = Doigt(page)
    trouve = page.evaluate("() => { for (let k = 20; k < 40; k++) if (__m.prog.tailleCommande(k) >= 3) { __avancer(3, k); return __aNeuf.etat().objets.length; } return 0; }")
    ok(trouve >= 3, f"commande de {trouve} objets")
    # objet 0 nettoyé sauf le séchage d'une petite zone, finie au doigt
    page.evaluate("""() => { const e = __aNeuf.etat(), s = e.objets[0]; __m.robot.nettoyerAvecOutils(s, e); const b = s.silhouette.boite; const c = s.cellules.reduce((a, c) => Math.hypot(c.x - (b.x0 + b.x1) / 2, c.y - (b.y0 + b.y1) / 2) < Math.hypot(a.x - (b.x0 + b.x1) / 2, a.y - (b.y0 + b.y1) / 2) ? c : a);
      for (const v of s.cellules) if (Math.hypot(v.x - c.x, v.y - c.y) < 14) { v.eau = .5; v.eauMax = .5; } window.__c = [c.x, c.y];
      document.getElementById('ouvrir-magasin').click(); document.getElementById('fermer-magasin').click(); }""")
    page.wait_for_timeout(150)
    ok(page.evaluate("__aNeuf.selection()") == "secher", "il reste à sécher")
    c = page.evaluate("__c"); p = d.surface(*c)
    d.ev("touchStart", [(*p, 1)])
    for k in range(20): d.ev("touchMove", [(p[0] + (k % 5) * 3 - 6, p[1] + (k % 3) * 3, 1)])
    d.ev("touchEnd", []); page.wait_for_timeout(150)
    ok(page.evaluate("__aNeuf.mesure().fini"), "objet 1 fini au doigt")
    d.taper("#objets button:nth-child(3)"); page.wait_for_timeout(100)
    p = d.surface(200, 150); d.ev("touchStart", [(*p, 1)])
    for k in range(17): d.ev("touchMove", [(p[0] + k * 2, p[1], 1)]); page.wait_for_timeout(90)
    ok(etat(page, "e.actif") == 2 and page.evaluate("__aNeuf.son().geste"), f"le joueur a choisi l'objet 3 et le nettoie : on ne le déplace pas (objet {etat(page, 'e.actif') + 1})")
    d.ev("touchEnd", [])
    bilan(s_auto, page)

def s_double(nav):
    """Double appui rapide sur chaque bouton important : l'action ne compte qu'une fois et rien d'autre n'est déclenché."""
    page = ouvrir(nav); d = Doigt(page)
    page.evaluate("() => __avancer(2, 12, 400)")
    # Livrer (terminé) : le bilan doit rester affiché
    for ecart in (60, 120, 200):
        page.evaluate("() => { __finir(); }"); n = etat(page, "e.numero")
        d.double("#livrer", ecart); page.wait_for_timeout(400)
        ok(vue(page) == "bilan" and etat(page, "e.stats.livrees") >= 1, f"double appui sur Livrer ({ecart} ms) : on voit le bilan (vue {vue(page)}, commande {n} → {etat(page, 'e.numero')})")
        if vue(page) != "bilan": page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }") if vue(page) == "jeu" else page.evaluate("document.getElementById('fermer-magasin').click()"); page.wait_for_timeout(200)
        n = etat(page, "e.numero")
        d.double("#suivante", ecart); page.wait_for_timeout(400)
        ok(vue(page) == "jeu" and etat(page, "e.numero") == n + 1 and not page.evaluate("!!document.querySelector('dialog[open]')"),
           f"double appui sur Commande suivante ({ecart} ms) : une seule commande passée, rien d'ouvert (vue {vue(page)}, fenêtre {page.evaluate('document.querySelector(`dialog[open]`)?.id ?? null')})")
        page.evaluate("document.querySelectorAll('dialog[open]').forEach(x => x.close())")
        if vue(page) != "jeu": page.evaluate("document.getElementById('fermer-magasin').click(); document.getElementById('fermer-rue').click()"); page.wait_for_timeout(200)
    # Acheter : gamme, outil, amélioration
    page.evaluate("() => { const e = __aNeuf.etat(); e.solde = 5000; e.possedes = { aspirer: [0], produit: [0], frotter: [0], rincer: [0], secher: [0] }; e.equipes = { aspirer: 0, produit: 0, frotter: 0, rincer: 0, secher: 0 }; e.instruments.frotter = ['grosse-brosse', 'eponge-douce']; document.getElementById('ouvrir-magasin').click(); }"); page.wait_for_timeout(600)
    for sel, nom in [('#articles button[data-outil="aspirer"][data-palier="1"]', "gamme"), ('#articles button[data-instrument="petite-brosse"]', "outil"), ("#articles button[data-atelier]", "atelier")]:
        prix = int(re.sub(r"\D", "", page.eval_on_selector(sel, "e => e.closest('article').querySelector('.prix').textContent")))
        avant = etat(page, "e.solde"); d.double(sel); page.wait_for_timeout(400)
        ok(etat(page, "e.solde") == avant - prix, f"double appui sur Acheter ({nom}) : payé une fois ({avant} → {etat(page, 'e.solde')}, prix {prix})")
    page.click("#fermer-magasin"); page.wait_for_timeout(150)
    # Améliorer l'atelier
    d.taper("#agrandir-bas"); page.wait_for_timeout(300); av = etat(page, "[e.solde, e.boutique]")
    d.double("#agrandir"); page.wait_for_timeout(300)
    if page.is_visible("#amelioration-ok"): d.double("#amelioration-ok")
    page.wait_for_timeout(3600); ap = etat(page, "[e.solde, e.boutique]")
    ok(ap[1] == av[1] + 1, f"double appui sur Améliorer : un seul niveau ({av} → {ap})")
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(x => x.close())")
    page.evaluate("document.getElementById('rue').scrollIntoView()")
    page.click("#fermer-rue"); page.wait_for_timeout(200)
    # Pack Prestige : commande Prestige
    page.evaluate("() => { __aNeuf.etat().sansPub = true; __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(500)
    n = etat(page, "e.numero"); d.double("#prestige-suivante"); page.wait_for_timeout(500)
    ok(etat(page, "e.prestige") == 0 and etat(page, "e.numero") == n and vue(page) == "jeu" and not page.evaluate("!!document.querySelector('dialog[open]')"), f"double appui sur Commande Prestige : une seule commande (prestige {etat(page, 'e.prestige')}, vue {vue(page)})")
    bilan(s_double, page)

RESUME = """() => { const e = __aNeuf.etat(); return { numero: e.numero, solde: e.solde, livree: e.livree, prestige: e.prestige, suite: e.suite, boutique: e.boutique, actif: e.actif, objets: e.objets.map(s => s.id), rares: e.objets.map(s => !!s.rare),
  mesures: e.objets.map(s => { const m = __m.surf.mesurer(s); return [m.avancement, m.note]; }), collection: Object.keys(e.collection).sort(), evenements: e.evenements, evenement: e.evenement, bilan: e.livree && e.bilan && [e.bilan.pieces, e.bilan.etoiles, e.bilan.double], decorations: e.decorations,
  instruments: e.instruments, equipes: e.equipes, reports: e.reports, tenace: e.tenace, ambiance: e.reglages.ambiance, sansPub: e.sansPub, stats: e.stats, tourLibre: e.tourLibre }; }"""
def rouvrir(page, nom, attendue):
    avant = page.evaluate(RESUME); page.reload(); demarrer(page); apres = page.evaluate(RESUME)
    diff = {k: (avant[k], apres[k]) for k in avant if avant[k] != apres[k] and not (k == "mesures" and all(abs(a - b) <= 1 for x, y in zip(avant[k], apres[k]) for a, b in zip(x, y)))}
    ok(not diff, f"{nom} : rien de perdu en rouvrant {str(diff)[:300] if diff else ''}")
    ok(vue(page) == attendue, f"{nom} : on revient sur « {attendue} » ({vue(page)})")

def s_reouverture(nav):
    """Fermer et rouvrir l'appli à chaque écran."""
    page = ouvrir(nav); d = Doigt(page)
    rouvrir(page, "tutoriel", "jeu")
    page.evaluate("() => { __avancer(4, 24); const e = __aNeuf.etat(), s = e.objets[0]; for (const o of ['aspirer', 'produit', 'frotter']) while (!__m.surf.mesurer(s).etapes[o]) __m.robot.balayer(s, o, __m.part.articleEnMain(e, o, s)); __aNeuf.etat().sansPub = true; }")
    rouvrir(page, "en plein nettoyage", "jeu")
    for o, nom in [("#ouvrir-magasin", "magasin"), ("#ouvrir-collection", "collection"), ("#agrandir-bas", "rue"), ("#ouvrir-reglages", "réglages"), ("#ouvrir-missions", "missions")]:
        page.evaluate(f"document.querySelector('{o}').click()"); page.evaluate(f"document.querySelector('{o}').dispatchEvent(new PointerEvent('pointerdown', {{ pointerType: 'touch', bubbles: true, cancelable: true }}))") if o == "#agrandir-bas" else None
        page.wait_for_timeout(250); rouvrir(page, nom, "jeu")
    page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(300); rouvrir(page, "bilan", "bilan")
    page.wait_for_timeout(300); page.evaluate("document.getElementById('prestige-suivante').click()"); page.wait_for_timeout(200)
    ok(etat(page, "e.prestige") == 0, "commande Prestige commencée"); rouvrir(page, "commande Prestige", "jeu")
    page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(300); rouvrir(page, "bilan Prestige", "bilan")
    page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(200)
    ok(etat(page, "e.prestige") is None and etat(page, "e.numero") == 25, f"après la commande Prestige, la commande normale suivante arrive (n° {etat(page, 'e.numero') + 1})")
    # commande à crasse incrustée reportée
    page.evaluate("() => { const e = __aNeuf.etat(); e.tenace = { numero: e.numero, outil: 'rincer', palier: 2, objet: e.objets[0].id, index: 0 }; e.objets = __m.part.creerObjets(e.numero, e.collection, __m.part.optionsCommande(e)); document.getElementById('ouvrir-magasin').click(); document.getElementById('fermer-magasin').click(); }")
    rouvrir(page, "crasse incrustée", "jeu"); ok(etat(page, "e.objets[0].tenace") == 2, "crasse incrustée toujours là")
    page.evaluate("document.getElementById('alerte-reporter').click()"); page.wait_for_timeout(200); ok(etat(page, "e.reports.length") == 1, "commande reportée"); rouvrir(page, "après un report", "jeu")
    bilan(s_reouverture, page)

def s_rotation(nav):
    """Rotation portrait / paysage en plein nettoyage, doigt posé ; deux doigts sur l'objet."""
    page = ouvrir(nav); d = Doigt(page); page.evaluate("() => __avancer(2, 10)"); page.wait_for_timeout(150)
    for k, (w, h) in enumerate([(915, 412), (412, 915), (640, 360), (360, 640)]):
        p = d.surface(200, 150); d.ev("touchStart", [(*p, 1)]); d.ev("touchMove", [(p[0] + 15, p[1], 1)])
        page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(300)
        try: d.ev("touchMove", [(p[0] + 20, p[1], 1)]); d.ev("touchEnd", [])
        except Exception as e: ok(False, f"doigt après rotation : {e}")
        page.wait_for_timeout(150)
        r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.width, b.height, e.width, e.height, b.top, b.bottom, b.left, b.right]; }")
        ok(abs(r[0] / r[1] - 4 / 3) < .03 and abs(r[2] - r[0]) <= 1, f"{w}×{h} : plateau net et pas déformé ({[round(x) for x in r]})")
        ok(r[4] >= -1 and r[5] <= h + 1 and r[6] >= -1 and r[7] <= w + 1, f"{w}×{h} : plateau entier à l'écran")
        ok(not page.evaluate("__aNeuf.son().geste"), f"{w}×{h} : geste terminé proprement")
        p = d.surface(200, 150); d.ev("touchStart", [(*p, 1)]); page.wait_for_timeout(50); ok(page.evaluate("__aNeuf.son().geste"), f"{w}×{h} : on peut continuer"); d.ev("touchEnd", [])
    # deux doigts
    p, q = d.surface(150, 150), d.surface(260, 170)
    d.ev("touchStart", [(*p, 1)]); d.ev("touchStart", [(*p, 1), (*q, 2)])
    for k in range(6): d.ev("touchMove", [(p[0] + k * 3, p[1], 1), (q[0], q[1] + k * 3, 2)])
    ok(page.evaluate("__aNeuf.son().geste"), "deux doigts : on nettoie toujours")
    d.ev("touchEnd", [(p[0] + 15, p[1], 1)]); page.wait_for_timeout(100)  # le 1er doigt se lève
    ok(not page.evaluate("__aNeuf.son().geste"), "deux doigts : le geste suit le premier doigt et s'arrête avec lui")
    d.ev("touchMove", [(q[0] + 9, q[1], 2)]); d.ev("touchEnd", []); page.wait_for_timeout(60)
    ok(page.evaluate("visualViewport.scale") == 1, "deux doigts : la page n'est pas zoomée")
    d.ev("touchStart", [(*p, 1)]); d.ev("touchCancel", []); page.wait_for_timeout(60); ok(not page.evaluate("__aNeuf.son().geste || __aNeuf.son().boucle"), "toucher annulé (appel, notification) : rien ne reste bloqué")
    bilan(s_rotation, page)

def s_stockage(nav):
    """Stockage du téléphone plein, ou bloqué : on joue quand même, prévenu une fois."""
    for nom, init in [("plein", "Storage.prototype.setItem = function () { throw new DOMException('plein', 'QuotaExceededError'); };"),
                      ("bloqué", "Object.defineProperty(window, 'localStorage', { get() { throw new Error('interdit'); } }); Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('interdit'); } });")]:
        page = ouvrir(nav, init=init); page.evaluate("() => { __avancer(2, 9); }")
        page.wait_for_timeout(500)
        for k in range(3):
            page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200)
            ok(vue(page) == "bilan", f"stockage {nom} : livraison {k + 1}")
            page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(200)
        ok(etat(page, "e.numero") == 12, f"stockage {nom} : trois commandes jouées"); bilan(s_stockage, page)
    # plein EN COURS de partie : l'ancienne sauvegarde reste lisible
    page = ouvrir(nav); page.evaluate("() => { __avancer(2, 9); __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200); bonne = sauvegarde(page)
    page.evaluate("() => { Storage.prototype.setItem = function () { throw new DOMException('plein', 'QuotaExceededError'); }; }")
    page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(700)
    ok(page.is_visible("#toast"), f"plein en cours de partie : le joueur est prévenu ({page.inner_text('#toast') if page.is_visible('#toast') else ''})")
    ok(sauvegarde(page) == bonne, "plein en cours de partie : dernière bonne sauvegarde intacte")
    page.reload(); demarrer(page); ok(vue(page) == "bilan" and etat(page, "e.numero") == 9, "relue sans perte"); bilan(s_stockage, page)

def s_studio(nav):
    """Studio vidéo et boutons de niveau : la vraie sauvegarde ne change jamais."""
    page = ouvrir(nav); d = Doigt(page)
    page.evaluate("() => { __avancer(2, 13, 345); __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(300)
    page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(200)
    vraie = page.evaluate(RESUME)
    d.taper("#agrandir-bas"); page.wait_for_timeout(300)
    page.click('[data-beta-niveau="5"]'); page.wait_for_timeout(300)
    texte = sauvegarde(page); ok(etat(page, "e.boutique") == 5 and vue(page) == "jeu", "bouton niveau 5 : partie de test ouverte")
    def tout_faire():
        page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200)
        for s in ("#bilan-magasin", "#fermer-magasin", "#suivante", "#ouvrir-collection", "#fermer-collection", "#ouvrir-magasin"): page.evaluate(f"document.querySelector('{s}').click()"); page.wait_for_timeout(80)
        page.evaluate("() => { document.querySelector('#articles .bouton.primaire')?.click(); document.getElementById('fermer-magasin').click(); document.getElementById('changer-ambiance').click(); }")
        page.evaluate("() => { document.getElementById('ouvrir-reglages').click(); document.getElementById('r-sans-pub').click(); document.getElementById('r-son').click(); document.getElementById('r-langue').value = 'en'; document.getElementById('r-langue').dispatchEvent(new Event('change')); document.getElementById('fermer-reglages').click(); }")
        page.evaluate("document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide'))"); page.wait_for_timeout(100)
    tout_faire(); ok(sauvegarde(page) == texte, "niveau 5 : commande, achats, réglages, langue… la vraie sauvegarde n'a pas bougé")
    for n in (1, 3, 4, 2):
        page.evaluate("document.getElementById('agrandir-bas').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, cancelable: true }))"); page.wait_for_timeout(200)
        page.click(f'[data-beta-niveau="{n}"]'); page.wait_for_timeout(200); ok(etat(page, "e.boutique") == n and vue(page) == "jeu", f"niveau {n}")
        tout_faire(); ok(sauvegarde(page) == texte, f"niveau {n} : vraie sauvegarde intacte")
    page.evaluate("document.getElementById('agrandir-bas').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, cancelable: true }))"); page.wait_for_timeout(200)
    page.click("#beta-retour"); page.wait_for_timeout(500); demarrer(page); apres = page.evaluate(RESUME)
    ok(apres == vraie, f"retour à sa partie : tout est identique {[(k, vraie[k], apres[k]) for k in vraie if vraie[k] != apres[k]][:2]}")
    # studio des réglages, objet choisi
    page.evaluate("document.getElementById('ouvrir-reglages').click()"); page.select_option("#studio-niveau", "4"); page.select_option("#studio-objet", "harpe"); page.click("#studio-filmer"); page.wait_for_timeout(300)
    texte = sauvegarde(page); ok(etat(page, "e.objets[0].id") == "harpe" and etat(page, "e.objets[0].niveau") == 4, "studio : harpe, niveau 4"); tout_faire(); ok(sauvegarde(page) == texte, "studio : vraie sauvegarde intacte")
    page.reload(); demarrer(page); ok(page.evaluate(RESUME) == vraie, "appli fermée en plein studio : la vraie partie revient"); bilan(s_studio, page)

def s_valentin(nav):
    """Saint-Valentin forcée : partie à part, 10 objets, récompense, onglets, fin du jeu puis événement."""
    page = ouvrir(nav); page.evaluate("() => { __avancer(2, 13, 345); __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200); vraie = sauvegarde(page); erreurs = list(page.erreurs)
    page.goto(URL + "?evenement=saint-valentin"); demarrer(page)
    ok(page.evaluate("__aNeuf.evenement()") == "saint-valentin" and etat(page, "e.numero") == 0, "événement forcé : partie de test séparée")
    # joueur à 100 % : l'écran de fin d'abord, puis les objets de l'événement
    page.evaluate("() => { __avancer(5, 200, 100); const e = __aNeuf.etat(); for (const id of __m.prog.ORDRE.slice(0, -1)) e.collection[id] = { restaurations: 1, meilleure: 100 }; delete e.collection[__m.prog.ORDRE.at(-1)]; e.evenements = {}; e.sansPub = true; __aNeuf.preparerCommande(45); }")
    for k in range(5):  # finit le jeu (le dernier objet peut laisser sa place à un objet de l'événement)
        page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200)
        if page.evaluate("__m.prog.catalogueRestaure(__aNeuf.etat())"): break
        page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(150)
    ok(page.evaluate("__m.prog.catalogueRestaure(__aNeuf.etat())"), "tout le jeu restauré pendant l'événement")
    page.wait_for_timeout(500); page.click("#suivante"); page.wait_for_timeout(600); ok(page.evaluate("document.getElementById('fin').open") and page.is_visible("#fin-evenement"), f"écran de fin à 100 %, avec l'événement à continuer ({page.inner_text('#fin-evenement')})")
    page.screenshot(path=f"{OUT}/fin-evenement.png")
    d = Doigt(page); n = etat(page, "e.numero"); d.double("#fin-evenement"); page.wait_for_timeout(400)
    ok(vue(page) == "jeu" and etat(page, "e.numero") == n + 1 and not page.evaluate("!!document.querySelector('dialog[open]')"), f"double appui sur Continuer l'événement : une commande (vue {vue(page)}, fenêtre {page.evaluate('document.querySelector(`dialog[open]`)?.id ?? null')})")
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(x => x.close())")
    vus = []
    for k in range(14):
        ids = etat(page, "e.objets.map(s => s.id)"); vus += ids
        ok(all(page.evaluate("i => __m.obj.OBJETS[i].evenement", i) for i in ids), f"commande d'événement : {ids}")
        page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200)
        if not page.evaluate("__m.evt.objetsEvenementRestants(__aNeuf.etat()).length"): break
        page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(150)
    ok(len(vus) == len(set(vus)), f"jamais deux fois le même objet d'événement ({len(vus)})")
    ok(etat(page, "e.recompensesEvenement") == ["arche-roses"], "10 / 10 : récompense gagnée"); page.screenshot(path=f"{OUT}/recompense.png")
    page.evaluate("() => { __aNeuf.etat().sansPub = true; document.getElementById('suivante').click(); }"); page.wait_for_timeout(300)
    ok(page.evaluate("document.getElementById('fin').open") and not page.is_visible("#fin-evenement"), "tout fini : écran de fin sans bouton d'événement"); page.wait_for_timeout(500)
    page.click("#fin-collection"); page.wait_for_timeout(600)
    for i, (cle, attendu) in enumerate([("jeu", None), ("saint-valentin", "10 / 10"), ("prestige", "0 / 20")]):
        page.click(f'[data-onglet="{cle}"]'); page.wait_for_timeout(200)
        t = page.inner_text("#compte-collection"); ok(t == attendu if attendu else t.split(" / ")[0] == t.split(" / ")[1], f"onglet {cle} : {t}, {page.evaluate('document.querySelectorAll(`#vitrines article`).length')} vitrines")
    page.click("#fermer-collection"); page.wait_for_timeout(200); ok(vue(page) == "bilan", "retour au bilan")
    page.reload(); demarrer(page); ok(etat(page, "e.recompensesEvenement") == ["arche-roses"], "récompense gardée après réouverture")
    page.erreurs += erreurs
    page.goto(URL + "?evenement=non"); demarrer(page, jouer=False)
    ok(sauvegarde(page) == vraie, "la vraie partie n'a jamais été touchée par la partie de test"); bilan(s_valentin, page)

def s_prestige(nav):
    """Pack Prestige : activé / désactivé en pleine commande Prestige ; les commandes ; retour à la normale."""
    page = ouvrir(nav); page.evaluate("() => { __avancer(3, 15); __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200)
    page.wait_for_timeout(400); ok(page.is_hidden("#prestige-suivante") and page.is_hidden("#changer-ambiance"), "sans le pack : ni commande Prestige ni bouton d'ambiance")
    basculer = lambda: (page.evaluate("document.getElementById('ouvrir-reglages').click()"), page.evaluate("document.getElementById('r-sans-pub').click()"), page.evaluate("document.getElementById('fermer-reglages').click()"), page.wait_for_timeout(150))
    basculer(); ok(page.is_visible("#prestige-suivante"), "pack activé au bilan : la commande Prestige apparaît")
    page.click("#prestige-suivante"); page.wait_for_timeout(200); n = etat(page, "e.numero")
    basculer(); ok(vue(page) == "jeu" and etat(page, "e.prestige") == 0 and page.is_hidden("#changer-ambiance"), "pack désactivé en pleine commande Prestige : on peut la finir")
    page.reload(); demarrer(page); ok(etat(page, "e.prestige") == 0 and len(etat(page, "e.objets.map(s => s.id)")) == 2, "… même en rouvrant l'appli")
    page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(200); ok(vue(page) == "bilan" and page.is_hidden("#prestige-suivante"), "livrée ; plus de commande Prestige proposée")
    page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(200); ok(etat(page, "e.prestige") is None and etat(page, "e.numero") == n + 1, "commande normale ensuite")
    basculer(); faites = 1
    for _ in range(12):
        page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(120)
        if page.is_hidden("#prestige-suivante"): break
        page.evaluate("document.getElementById('prestige-suivante').click()"); page.wait_for_timeout(120); faites += 1
    total = page.evaluate("import('/src/domain/prestige.js').then(m => m.nbCommandesPrestige())")
    ok(faites == total and page.evaluate("__m.obj.IDS_PRESTIGE.every(i => __aNeuf.etat().collection[i])"), f"{faites} commandes Prestige sur {total} enchaînées, tous les objets restaurés")
    basculer(); ok(page.evaluate("document.documentElement.dataset.ambiance") == "classique", "sans pack : ambiance classique"); page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(200)
    ok(etat(page, "e.objets.every(s => !s.definition.prestige)"), "le jeu normal reprend"); bilan(s_prestige, page)

CONTROLE = """() => { // textes coupés, boutons qui sortent de l'écran ou se chevauchent (fenêtre ouverte seulement si elle existe)
  const r = [], L = document.documentElement.clientWidth, dlg = document.querySelector('dialog[open]') ?? (document.getElementById('pub-test') && !document.getElementById('pub-test').hidden ? document.getElementById('pub-test') : null);
  const zone = dlg ?? document.querySelector('.ecran:not([hidden])');
  if (document.documentElement.scrollWidth > L + 1) r.push(`page large de ${document.documentElement.scrollWidth} px`);
  if (dlg) { const b = dlg.getBoundingClientRect(); if (b.top < -1 || b.bottom > innerHeight + 1 || b.left < -1 || b.right > L + 1) r.push(`fenêtre ${dlg.id} hors de l’écran`); }
  const visible = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 1 && b.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]') && !e.classList.contains('sr'); };
  const nom = e => (e.id ? '#' + e.id : e.className?.toString().split(' ').slice(0, 2).join('.') || e.tagName) + ' « ' + (e.textContent || '').trim().slice(0, 28) + ' »';
  const fixes = [];
  for (const e of zone.querySelectorAll('button, p, h2, h3, h4, li, span, strong, a, select, small')) {
    if (!visible(e)) continue; const b = e.getBoundingClientRect(); const defile = e.closest('.tiroir-liste, .rayon-outils, .paliers, nav');
    if (!defile && (b.left < -1 || b.right > L + 1)) r.push(`${nom(e)} sort de l’écran (${Math.round(b.left)}→${Math.round(b.right)})`);
    const s = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && s.display !== 'inline' && (s.overflowX !== 'visible' || (e.tagName === 'BUTTON' && !e.classList.contains('outil')))) r.push(`${nom(e)} texte coupé (${e.scrollWidth} > ${e.clientWidth})${s.textOverflow === 'ellipsis' ? ' …' : ''}`);
    if (e.tagName === 'BUTTON' && !defile) fixes.push([e, b]);
  }
  // texte plus large que sa carte ou son bouton (débordement visible), bourse et titre l'un sur l'autre, plateau entier
  for (const carte of zone.querySelectorAll('.article, .vitrine-objet, .bouton, .carte-outil, .avantage')) { if (!visible(carte)) continue; const c = carte.getBoundingClientRect();
    for (const e of carte.querySelectorAll('span, strong')) if (visible(e) && !e.children.length && e.textContent.trim() && !e.closest('.stat')) { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); if (b.right > c.right + 1 || b.left < c.left - 1) r.push(`« ${e.textContent.trim().slice(0, 26)} » dépasse de sa carte de ${Math.round(Math.max(b.right - c.right, c.left - b.left))} px`); } }
  for (const b of zone.querySelectorAll('.bourse')) if (visible(b)) { const c = b.getBoundingClientRect(); if (c.left < 0 || c.right > L) r.push(`bourse hors de l’écran (${Math.round(c.left)}→${Math.round(c.right)})`);
    const h = b.parentElement.querySelector('h2'); if (h) { const g = document.createRange(); g.selectNodeContents(h); const t = g.getBoundingClientRect(); if (t.right > c.left + 1 && t.bottom > c.top) r.push(`titre « ${h.textContent} » sous la bourse`); } }
  if (zone.id === 'jeu') { const b = document.getElementById('surface').getBoundingClientRect(); if (b.bottom > innerHeight + 2) r.push(`plateau coupé en bas de ${Math.round(b.bottom - innerHeight)} px`); }
  for (let i = 0; i < fixes.length; i++) for (let j = i + 1; j < fixes.length; j++) { const [e, a] = fixes[i], [f, b] = fixes[j]; if (e.contains(f) || f.contains(e)) continue;
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (x > 3 && y > 3) r.push(`${nom(e)} et ${nom(f)} se chevauchent (${Math.round(x)}×${Math.round(y)})`); }
  return [...new Set(r)]; }"""

def s_ecrans(nav):
    """Petits écrans, français et anglais : rien ne dépasse, rien n'est coupé, rien ne se chevauche."""
    for (w, h), langue in [((320, 568), "fr"), ((360, 640), "fr"), ((360, 640), "en"), ((320, 568), "en"), ((640, 360), "fr"), ((915, 412), "fr"), ((780, 360), "en"), ((412, 915), "en")]:
        page = ouvrir(nav, w, h, langue, jouer=False); nom = f"{w}x{h}-{langue}"
        def controle(ecran):
            page.wait_for_timeout(200); r = page.evaluate(CONTROLE); ok(not r, f"{nom} {ecran} {r[:4] if r else ''}")
            page.screenshot(path=f"{OUT}/{nom}-{ecran}.png")
        controle("titre"); page.click("#jouer"); page.wait_for_timeout(500); controle("consentement"); page.click("#consent-accepter"); controle("tutoriel")
        page.evaluate("() => { __avancer(5, 23, 12345); __aNeuf.etat().sansPub = false; document.getElementById('r-sans-pub').click(); document.getElementById('ouvrir-magasin').click(); document.getElementById('fermer-magasin').click(); document.getElementById('changer-ambiance').click(); }")
        page.wait_for_timeout(2100); controle("jeu")
        page.evaluate("() => { document.querySelector('.outil[data-outil=frotter]').click(); const b = document.querySelector('.outil[data-outil=frotter]'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' })); if (!__aNeuf.tiroir()) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' })); }"); controle("tiroir"); page.evaluate("document.getElementById('tiroir-fermer').click()")
        page.evaluate("document.getElementById('livrer').click()"); controle("confirmation"); page.evaluate("document.getElementById('reprendre').click()")
        for o, f, e in [("ouvrir-missions", "fermer-missions", "missions"), ("ouvrir-reglages", "fermer-reglages", "reglages"), ("ouvrir-collection", "fermer-collection", "collection"), ("ouvrir-magasin", "fermer-magasin", "magasin")]:
            page.evaluate(f"document.getElementById('{o}').click()"); controle(e)
            if e == "magasin": page.evaluate("document.getElementById('magasin-prestige').click()"); controle("prestige"); page.evaluate("document.getElementById('croix-prestige').click()")
            page.evaluate(f"document.getElementById('{f}').click()")
        page.evaluate("() => { __aNeuf.etat().boutique = 2; document.getElementById('agrandir-bas').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' })); }"); page.wait_for_timeout(1900); controle("rue")
        page.evaluate("document.getElementById('agrandir').click()"); controle("amelioration"); page.evaluate("document.getElementById('amelioration-annuler').click(); __aNeuf.etat().boutique = 5; document.getElementById('fermer-rue').click()")
        page.evaluate("() => { __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(1600); controle("bilan")
        page.evaluate("() => { const e = __aNeuf.etat(); for (const id of __m.prog.ORDRE) e.collection[id] = { restaurations: 1, meilleure: 100 }; document.getElementById('suivante').click(); }"); controle("fin")
        bilan(s_ecrans, page)

COMPTE_TOILES = """(() => { const c = Document.prototype.createElement; window.__toiles = []; Document.prototype.createElement = function (t, ...a) { const e = c.call(this, t, ...a); if (String(t).toLowerCase() === 'canvas') __toiles.push(new WeakRef(e)); return e; };
  window.__mo = () => { let o = 0, n = 0; __toiles = __toiles.filter(r => r.deref()); for (const r of __toiles) { const e = r.deref(); o += e.width * e.height * 4; n++; } return [Math.round(o / 1048576), n]; }; })();"""
def s_memoire(nav):
    """60 objets à la suite puis la collection : la mémoire et le temps par image ne grimpent pas."""
    page = ouvrir(nav, init=COMPTE_TOILES, suite="?fps=1"); d = Doigt(page); cdp = page.context.new_cdp_session(page)
    def mesure():
        cdp.send("HeapProfiler.collectGarbage"); page.wait_for_timeout(100); cdp.send("HeapProfiler.collectGarbage")
        js = cdp.send("Runtime.getHeapUsage")["usedSize"] / 1048576; mo, n = page.evaluate("__mo()"); return js, mo, n
    def image():  # temps de dessin moyen pendant un vrai geste
        p = d.surface(120, 150); d.ev("touchStart", [(*p, 1)])
        for k in range(25): d.ev("touchMove", [(p[0] + (k % 12) * 10, p[1] + k % 7, 1)]); page.wait_for_timeout(16)
        t = page.evaluate("async () => { const t = []; for (let k = 0; k < 10; k++) { await new Promise(requestAnimationFrame); const a = performance.now(); await new Promise(requestAnimationFrame); t.push(performance.now() - a); } return t.sort((a, b) => a - b)[5]; }"); d.ev("touchEnd", []); return t
    page.evaluate("() => { __avancer(5, 1, 0); }"); releves = []
    ids = page.evaluate("__m.prog.ORDRE.slice(0, 60)")
    for k, i in enumerate(ids):
        page.evaluate("i => __aNeuf.poserObjet(i)", i); page.wait_for_timeout(40)
        if k in (4, 19, 39, 59): t = image(); m = mesure(); releves.append((k + 1, *m, t)); print(f"  objet {k + 1} : JS {m[0]:.0f} Mo, dessins {m[1]} Mo ({m[2]}), {t:.0f} ms par image", flush=True)
    a, z = releves[0], releves[-1]
    ok(z[1] < a[1] + 15, f"mémoire du code stable ({a[1]:.0f} → {z[1]:.0f} Mo)")
    ok(z[2] < a[2] + 40, f"mémoire des dessins stable ({a[2]} → {z[2]} Mo)")
    ok(z[4] < a[4] * 1.6 + 8, f"temps par image stable ({a[4]:.0f} → {z[4]:.0f} ms)")
    page.evaluate("() => { const e = __aNeuf.etat(); for (const id of Object.keys(__m.obj.OBJETS)) e.collection[id] = { restaurations: 1, meilleure: 100 }; e.sansPub = true; }")
    t = page.evaluate("() => { const a = performance.now(); document.getElementById('ouvrir-collection').click(); return performance.now() - a; }"); page.wait_for_timeout(1500)
    haut = page.evaluate("document.documentElement.scrollHeight")
    for y in range(0, haut, 500): page.evaluate("y => window.scrollTo(0, y)", y); page.wait_for_timeout(450)
    page.wait_for_timeout(1500)
    ok(page.evaluate("[...document.querySelectorAll('#vitrines canvas')].every(c => c.getContext('2d').getImageData(60, 30, 160, 150).data.some(v => v))"), "collection : toutes les vignettes sont peintes"); m = mesure()
    print(f"  collection : ouverte en {t:.0f} ms, dessins {m[1]} Mo ({m[2]})"); page.evaluate("document.getElementById('fermer-collection').click()"); m2 = mesure(); print(f"  collection refermée : dessins {m2[1]} Mo ({m2[2]})")
    ok(m2[1] < a[2] + 90, f"collection refermée : la mémoire des dessins reste raisonnable ({m2[1]} Mo)")
    t2 = page.evaluate("() => { const a = performance.now(); document.getElementById('ouvrir-collection').click(); return performance.now() - a; }"); print(f"  2e ouverture : {t2:.0f} ms")
    bilan(s_memoire, page)

def s_partie(nav):
    """Partie complète, de la première commande à l'écran de fin, dans le vrai jeu, avec achats et agrandissements."""
    page = ouvrir(nav); vus, achats, niveaux, vides, reports, trois = [], 0, [], 0, 0, 0
    if page.is_visible("#bulle-passer"): page.click("#bulle-passer")
    for tour in range(140):
        page.evaluate("document.querySelectorAll('dialog[open]').forEach(x => x.close())")
        if vue(page) != "jeu": ok(False, f"tour {tour} : vue {vue(page)}"); break
        if etat(page, "e.tenace") and etat(page, "e.possedes[e.tenace.outil].at(-1) < e.tenace.palier"):
            page.evaluate("() => { __finir(); }")
            if page.evaluate("__m.part.peutReporter(__aNeuf.etat())") and reports < 2: reports += 1; page.evaluate("document.getElementById('alerte-reporter').click()"); page.wait_for_timeout(60); continue
        fini = page.evaluate("__finir()"); ids = etat(page, "e.objets.map(s => s.id)"); vus += ids
        if not fini: ok(False, f"tour {tour} : {ids} pas fini")
        page.evaluate("document.getElementById('livrer').click()"); page.wait_for_timeout(60)
        if vue(page) != "bilan": ok(False, f"tour {tour} : livraison bloquée {page.evaluate('document.querySelector(`dialog[open]`)?.id')}"); break
        trois += etat(page, "e.bilan.etoiles") == 3
        # agrandir dès que possible, puis acheter ce qui est à portée (d'abord l'atelier, comme un joueur)
        while page.evaluate("(() => { const e = __aNeuf.etat(); const n = [0, 0, 300, 750, 1700, 3200][e.boutique + 1]; return e.boutique < 5 && e.solde >= n; })()"):
            page.evaluate("() => { document.getElementById('suivante').dataset.x = 1; document.getElementById('agrandir-bas').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'touch' })); }"); page.wait_for_timeout(100)
            page.evaluate("document.getElementById('agrandir').click(); document.getElementById('amelioration-ok').click()"); page.wait_for_timeout(3700)
            niveaux.append((len(vus), etat(page, "e.boutique"))); page.evaluate("document.querySelectorAll('dialog[open]').forEach(x => x.close()); document.getElementById('fermer-rue').click()"); page.wait_for_timeout(100)
            if vue(page) != "bilan": ok(False, f"retour de la rue : {vue(page)}"); break
        page.evaluate("document.getElementById('bilan-magasin').click()"); page.wait_for_timeout(50)
        for _ in range(6):
            r = page.evaluate("() => { const b = [...document.querySelectorAll('#articles article .bouton.primaire:not([disabled])')].filter(b => !b.classList.contains('pub-recompense')); if (!b.length) return false; const s = __aNeuf.etat().solde; b[0].click(); return s - __aNeuf.etat().solde; }")
            if not r: break
            achats += 1
        if etat(page, "e.solde") < 0: ok(False, "solde négatif")
        page.evaluate("document.getElementById('fermer-magasin').click()"); page.wait_for_timeout(50)
        page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(80)
        if page.evaluate("document.getElementById('fin').open"): break
    n = page.evaluate("__m.prog.ORDRE.length")
    ok(page.evaluate("document.getElementById('fin').open"), f"écran de fin atteint après {tour + 1} commandes : « {page.inner_text('#fin-texte')} » {page.inner_text('#fin-bilan')}")
    ok(sorted(vus) == sorted(page.evaluate("__m.prog.ORDRE")), f"chaque objet du jeu nettoyé une fois et une seule ({len(vus)} pour {n}, doublons {sorted({v for v in vus if vus.count(v) > 1})})")
    ok(etat(page, "e.boutique") == 5, f"atelier niveau 5 atteint, sans pub (objets nettoyés au passage de chaque niveau : {niveaux})")
    ok(etat(page, "e.reports.length") == 0, f"{reports} commande(s) reportée(s), toutes revenues"); print(f"  {achats} achats, {trois} commandes à 3 étoiles, solde final {etat(page, 'e.solde')}")
    reste = page.evaluate("() => { document.getElementById('fin').close(); document.getElementById('bilan-magasin').click(); return [...document.querySelectorAll('#articles article:not(.equipe) .prix')].map(p => p.textContent).filter(t => /\\d/.test(t)); }"); print(f"  articles pas achetés à la fin : {reste}")
    page.screenshot(path=f"{OUT}/fin-magasin.png"); page.evaluate("document.getElementById('fermer-magasin').click(); document.getElementById('suivante').click()"); page.wait_for_timeout(300); page.screenshot(path=f"{OUT}/fin.png")
    page.reload(); demarrer(page); ok(vue(page) == "bilan", "jeu fini, appli rouverte : bilan"); page.wait_for_timeout(500); page.click("#suivante"); page.wait_for_timeout(600)
    ok(page.evaluate("document.getElementById('fin').open"), "écran de fin de nouveau proposé"); page.click("#fin-rejouer"); page.wait_for_timeout(300)
    ok(vue(page) == "jeu" and etat(page, "e.tourLibre"), "« Renettoyer mes objets » relance une commande"); bilan(s_partie, page)

def s_pubs(nav):
    """Pubs de test : double appui sur Fermer et sur ×2 (une seule récompense) ; fenêtres fermées par « retour »."""
    page = ouvrir(nav, consent="accepter"); d = Doigt(page)
    page.evaluate("() => { __avancer(2, 12, 0); const e = __aNeuf.etat(); e.stats.livrees = 11; __finir(); document.getElementById('livrer').click(); }"); page.wait_for_timeout(500)
    ok(page.is_visible("#pub-test"), "pub de test imposée au bilan")
    d.double("#pub-test-fermer"); page.wait_for_timeout(200); ok(page.is_visible("#pub-test"), "impossible à fermer avant la fin du compte à rebours")
    page.wait_for_timeout(5300); n = etat(page, "e.numero"); d.double("#pub-test-fermer"); page.wait_for_timeout(500)
    ok(page.is_hidden("#pub-test") and vue(page) == "bilan" and etat(page, "e.numero") == n, f"double appui sur Fermer : on reste au bilan (vue {vue(page)})")
    avant, gain = etat(page, "e.solde"), etat(page, "e.bilan.pieces - (e.bilan.bonusJour || 0)")
    d.double("#doubler"); page.wait_for_timeout(3500); d.double("#pub-test-fermer"); page.wait_for_timeout(500)
    ok(etat(page, "e.solde") == avant + gain and page.is_hidden("#doubler"), f"×2 compté une seule fois ({avant} → {etat(page, 'e.solde')}, gain {gain})")
    page.evaluate("document.getElementById('suivante').click()"); page.wait_for_timeout(500)
    for o, dlg in [("ouvrir-missions", "missions"), ("ouvrir-reglages", "reglages"), ("livrer", "confirmation")]:
        page.evaluate(f"document.getElementById('{o}').click()"); page.wait_for_timeout(100); page.keyboard.press("Escape"); page.wait_for_timeout(150)
        ok(not page.evaluate(f"document.getElementById('{dlg}').open") and vue(page) == "jeu" and not etat(page, "e.livree"), f"{dlg} : fermée par « retour », rien de livré")
    p = d.surface(200, 150); d.ev("touchStart", [(*p, 1)]); page.wait_for_timeout(50); ok(page.evaluate("__aNeuf.son().geste"), "on peut nettoyer ensuite"); d.ev("touchEnd", [])
    bilan(s_pubs, page)

SCENARIOS = {k[2:]: v for k, v in list(globals().items()) if k.startswith("s_")}
with sync_playwright() as p:
    nav = p.chromium.launch()
    for nom, f in SCENARIOS.items():
        if QUOI != "tout" and nom not in QUOI.split(","): continue
        courant = nom; print(f"\n== {nom} : {f.__doc__}", flush=True)
        try: f(nav)
        except Exception as e: ok(False, f"scénario interrompu : {type(e).__name__} {str(e)[:300]} (ligne {traceback.extract_tb(e.__traceback__)[-1].lineno if False else [x.lineno for x in traceback.extract_tb(e.__traceback__) if 'batterie-chasse' in x.filename][-1]})")
    nav.close()
print(f"\nChasse aux bugs : {verifs} vérifications, {len(echecs)} échec(s)")
for e in echecs: print("  -", e)
sys.exit(1 if echecs else 0)
