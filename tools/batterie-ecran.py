# Batterie ÉCRAN (0.30.0) : chaque objet vraiment dessiné par le jeu, dans un Chrome mobile simulé.
#   rendu  : tous les objets × 5 niveaux de crasse : dessin non vide, saleté bien visible, puis disparue après nettoyage
#            (image finale comparée pixel par pixel à l'objet propre) ; saleté posée là où l'objet est dessiné.
#   pose   : tous les objets posés sur l'établi dans le vrai jeu (412×915 fr, 360×640 en, 915×412 paysage), aucune erreur,
#            nom qui tient dans le cadre, et nettoyés → le canvas du jeu = l'objet propre.
#   doigt  : objets variés (toutes les matières) nettoyés AU DOIGT, 5 étapes, jusqu'à 100 %, puis livrés (3 étoiles).
# Générique : lit OBJETS. Usage : python3 -I tools/batterie-ecran.py [URL] [rendu|pose|doigt|tout] [dossier des images douteuses]
import sys, os, json, base64
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/index.html"
QUOI = sys.argv[2] if len(sys.argv) > 2 else "tout"
OUT = sys.argv[3] if len(sys.argv) > 3 else "/tmp/batterie-ecran"
RACINE = URL.rsplit("/", 1)[0] + "/"
os.makedirs(OUT, exist_ok=True)
echecs, alertes, verifs = [], [], 0
DOIGT = ["harpe", "lustre", "masque", "eventail", "paillasson", "theiere", "canard", "vase", "carafe", "coffret", "persan",
         "peluche", "selle", "basket", "tapisserie", "coeur"]

def ok(cond, msg, dire=False):
    global verifs
    verifs += 1
    if not cond: echecs.append(msg); print("ÉCHEC " + msg, flush=True)
    elif dire: print("OK    " + msg, flush=True)
    return bool(cond)

def ouvrir(nav, largeur, hauteur, langue="fr", densite=1):
    ctx = nav.new_context(viewport={"width": largeur, "height": hauteur}, screen={"width": largeur, "height": hauteur}, device_scale_factor=densite,
                          is_mobile=True, has_touch=True, locale="fr-FR" if langue == "fr" else "en-US", service_workers="block")
    page = ctx.new_page()
    page.erreurs = []
    page.on("pageerror", lambda e: page.erreurs.append(str(e)))
    page.on("console", lambda m: page.erreurs.append(m.text) if m.type == "error" else None)
    page.goto(URL); page.wait_for_selector("#jouer")
    page.wait_for_timeout(300)
    page.evaluate("document.getElementById('studio')?.remove()")
    page.click(f"#choix-{langue}")
    page.click("#jouer"); page.wait_for_timeout(300)
    if page.is_visible("#consent-refuser"): page.click("#consent-refuser")
    page.wait_for_timeout(200)
    page.evaluate("""() => { const e = __aNeuf.etat(); e.tutoriel.fini = true; e.lotOutils = 99; e.nouveauxOutilsVus = 5;
      e.tutoriel.astuces = ['missions','pression','atelier-2','atelier-3','atelier-4','atelier-5']; e.sansPub = true; }""")
    return page

# Outils communs dans la page : mêmes modules que le jeu (même adresse = mêmes objets en mémoire).
OUTILLAGE = """async () => {
  const m = async f => import(new URL(f, location.href).href);
  const [obj, surf, etab, sal, robot, dess, part, stud] = [await m('src/domain/objets.js'), await m('src/domain/surface.js'), await m('src/presentation/rendu/etabli.js'),
    await m('src/presentation/rendu/salissures.js'), await m('tests/helpers/robot.js'), await m('src/presentation/rendu/objets.js'), await m('src/domain/partie.js'),
    await m('src/presentation/ui/studio-video.js')];
  const W = 400, H = 300, E = 2;
  const toile = () => { const c = document.createElement('canvas'); c.width = W * E; c.height = H * E; return c; };
  const pixels = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data;
  const rendre = (id, s, decor = []) => { const c = toile(), g = c.getContext('2d', { willReadFrequently: true }); g.scale(E, E); g.drawImage(etab.fondObjet(id, decor), 0, 0, W, H);
    if (s) new sal.CoucheSalete(s, dess.cheminObjet(id)).dessiner(g); return c; };
  // part des pixels de la silhouette dont la couleur change de plus de `seuil`, écart moyen et maximal
  const masques = new Map();
  const masque = id => { if (!masques.has(id)) { const c = toile(), g = c.getContext('2d'); g.scale(E, E); g.fill(dess.cheminObjet(id), 'evenodd'); const d = pixels(c); const m = new Uint8Array(d.length / 4);
      for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 127 ? 1 : 0; masques.set(id, m); } return masques.get(id); };
  const comparer = (a, b, id) => { const M = masque(id); let n = 0, somme = 0, max = 0, v10 = 0, v25 = 0, v45 = 0, hors = 0;
    for (let i = 0; i < M.length; i++) { const j = i * 4, d = Math.max(Math.abs(a[j] - b[j]), Math.abs(a[j + 1] - b[j + 1]), Math.abs(a[j + 2] - b[j + 2]));
      if (!M[i]) { if (d > 25) hors++; continue; } n++; somme += d; if (d > max) max = d; if (d > 10) v10++; if (d > 25) v25++; if (d > 45) v45++; }
    return { n, moyen: somme / n, max, p10: v10 / n, p25: v25 / n, n45: v45, p45: v45 / n, hors }; };
  window.__b = { obj, surf, etab, sal, robot, dess, part, stud, W, H, E, toile, pixels, rendre, masque, comparer, ids: Object.keys(obj.OBJETS) };
  return __b.ids;
}"""

RENDU = """(id) => {
  const { surf, etab, robot, pixels, rendre, comparer, stud, dess, part, W, H, E } = __b;
  const r = { niveaux: [] };
  const propre = pixels(rendre(id, null)), vide = pixels((() => { const c = __b.toile(); c.getContext('2d').drawImage(etab.fondObjet('coussin'), 0, 0); return c; })());
  // dessin non vide : l'objet se distingue de l'établi, et il n'est pas d'une seule couleur
  const seul = etab.objetSeul(id), ds = seul.getContext('2d').getImageData(0, 0, seul.width, seul.height).data;
  let opaques = 0; const teintes = new Set();
  for (let i = 0; i < ds.length; i += 4) if (ds[i + 3] > 128) { opaques++; if (i % 52 === 0) teintes.add((ds[i] >> 4) << 8 | (ds[i + 1] >> 4) << 4 | ds[i + 2] >> 4); }
  r.opaques = opaques / (seul.width * seul.height); r.teintes = teintes.size;
  // saleté posée dans le vide (cellules où rien n'est dessiné) et cellules hors du tracé de rendu
  const s0 = surf.creerSurface(id, 7, true, { niveau: 1 }), ctx = document.createElement('canvas').getContext('2d'), ch = dess.cheminObjet(id);
  const k = seul.width / W;
  r.cellules = s0.cellules.length;
  r.dansLeVide = s0.cellules.filter(c => ds[(Math.floor(c.y * k) * seul.width + Math.floor(c.x * k)) * 4 + 3] < 100).length;
  r.horsTrace = s0.cellules.filter(c => !ctx.isPointInPath(ch, c.x, c.y, 'evenodd')).length;
  // parties dessinées (opaques) hors de la silhouette : jamais salies
  let hors = 0; const M = __b.masque(id);
  for (let i = 0; i < M.length; i++) if (!M[i] && ds[i * 4 + 3] > 240) hors++;
  r.jamaisSale = hors / Math.max(1, opaques);
  for (let niveau = 1; niveau <= 5; niveau++) {
    const e = stud.partieStudio(niveau, null), s = surf.creerSurface(id, 100 + niveau, true, { niveau });
    const sale = comparer(pixels(rendre(id, s)), propre, id);
    const res = robot.nettoyerAvecOutils(s, e);
    const fin = rendre(id, s), net = comparer(pixels(fin), propre, id);
    // au pire permis par les règles : chaque cellule juste sous le seuil « propre » (ce que le joueur peut laisser à 100 %)
    for (const c of s.cellules) { c.tache = Math.min(.05, c.initiale); c.poussiere = Math.min(.035, c.poussiereDepart); c.mousse = 0; c.eau = 0; }
    const limite = comparer(pixels(rendre(id, s)), propre, id);
    r.niveaux.push({ niveau, limite, fini: res.mesure.fini, note: res.mesure.note, sale, net, image: net.p25 > .004 || net.hors > 40 ? fin.toDataURL('image/jpeg', .85) : null });
  }
  return r;
}"""

def rendu(nav):
    page = ouvrir(nav, 412, 915)
    ids = page.evaluate(OUTILLAGE)
    print(f"\n== RENDU : {len(ids)} objets × 5 niveaux ==")
    print("objet            sali à l'écran (part de l'objet qui change, niv. 1 à 5)   reste après nettoyage (moyen/255, pire part > 25)")
    for i, id_ in enumerate(ids):
        r = page.evaluate(RENDU, id_)
        ok(r["opaques"] > .04 and r["teintes"] >= 8, f"{id_} : dessin vide ou uni ({r['opaques']:.2f}, {r['teintes']} teintes)")
        ok(r["horsTrace"] <= r["cellules"] * .01, f"{id_} : {r['horsTrace']} cellules hors du tracé dessiné (saleté invisible)")
        ok(r["dansLeVide"] <= r["cellules"] * .03, f"{id_} : {r['dansLeVide']}/{r['cellules']} cellules sales là où rien n'est dessiné")
        ok(r["jamaisSale"] <= .12, f"{id_} : {r['jamaisSale']:.0%} du dessin hors de la silhouette (jamais sali)")
        for n in r["niveaux"]:
            ou = f"{id_} niv. {n['niveau']}"
            ok(n["fini"], f"{ou} : pas fini")
            vu = f"{ou} : saleté peu visible au départ ({n['sale']['p25']:.0%} de l'objet, écart {n['sale']['moyen']:.0f})"
            ok(n["sale"]["p25"] > .15 and n["sale"]["moyen"] > 12, vu)
            if n["sale"]["p25"] < .5: alertes.append(vu) # couleur de crasse proche de celle de l'objet : à juger à l'œil
            ok(n["net"]["p25"] <= .004 and n["net"]["moyen"] < 5, f"{ou} : restes visibles à 100 % ({n['net']['p25']:.1%} > 25, moyen {n['net']['moyen']:.1f}, max {n['net']['max']})")
            ok(n["limite"]["p25"] <= .02, f"{ou} : à la limite permise (100 % affiché), saleté encore visible sur {n['limite']['p25']:.1%} de l'objet (max {n['limite']['max']})")
            ok(n["net"]["hors"] <= 40, f"{ou} : saleté hors de l'objet ({n['net']['hors']} px)")
            if n["image"]: open(f"{OUT}/reste-{id_}-{n['niveau']}.jpg", "wb").write(base64.b64decode(n["image"].split(",")[1]))
        print(id_.ljust(16), " ".join(f"{n['sale']['p25']:4.0%}" for n in r["niveaux"]), "   écart", " ".join(f"{n['sale']['moyen']:3.0f}" for n in r["niveaux"]),
              "   reste", f"{max(n['net']['moyen'] for n in r['niveaux']):.1f}  {max(n['net']['p25'] for n in r['niveaux']):.2%}  limite {max(n['limite']['p25'] for n in r['niveaux']):.2%}", "  hors silhouette", f"{r['jamaisSale']:.0%}", " vide", r["dansLeVide"], flush=True)
    ok(not page.erreurs, f"rendu : erreurs console {page.erreurs[:3]}")
    page.context.close()

POSE_NET = """(id) => { // le canvas du jeu, une fois l'objet propre, contre l'objet propre redessiné à la même taille
  const cv = document.getElementById('surface'), c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(c.width / 400, 0, 0, c.height / 300, 0, 0); g.drawImage(__b.etab.fondObjet(id, []), 0, 0, 400, 300);
  const a = cv.getContext('2d').getImageData(0, 0, c.width, c.height).data, b = g.getImageData(0, 0, c.width, c.height).data;
  let n = 0, t = 0, somme = 0; for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i+1] - b[i+1]), Math.abs(a[i+2] - b[i+2])); t++; somme += d; if (d > 25) n++; }
  return { part: n / t, moyen: somme / t, largeur: c.width }; }"""

DEBORDE = """() => { // éléments visibles du jeu qui sortent de l'écran, ou textes coupés
  const r = [], L = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > L + 1) r.push('page plus large que l’écran');
  for (const e of document.querySelectorAll('#jeu button, #jeu p, #jeu h2, #nom-objet, #jeu li')) { const b = e.getBoundingClientRect(); if (!b.width || e.closest('[hidden]')) continue;
    if (b.left < -1 || b.right > L + 1) r.push((e.id || e.className || e.tagName) + ' ' + Math.round(b.left) + '→' + Math.round(b.right)); }
  const n = document.getElementById('nom-objet').getBoundingClientRect(), s = document.getElementById('surface').getBoundingClientRect();
  if (n.right > s.right + 1 || n.left < s.left - 1) r.push('nom de l’objet hors du plateau');
  return r; }"""

def pose(nav):
    for largeur, hauteur, langue in [(412, 915, "fr"), (360, 640, "en"), (915, 412, "fr")]:
        page = ouvrir(nav, largeur, hauteur, langue)
        ids = page.evaluate(OUTILLAGE)
        print(f"\n== POSE dans le jeu : {largeur}×{hauteur} {langue}, {len(ids)} objets ==", flush=True)
        for i, id_ in enumerate(ids):
            avant = len(page.erreurs)
            page.evaluate("([id, n]) => { const e = __aNeuf.etat(); e.boutique = n; e.boutiqueCommande = n; __aNeuf.poserObjet(id); }", [id_, i % 5 + 1])
            page.wait_for_timeout(60)
            sale = page.evaluate(POSE_NET, id_)
            ok(sale["largeur"] > 100 and sale["moyen"] > 3, f"{id_} {largeur}×{hauteur} : saleté pas dessinée dans le jeu ({sale})")
            d = page.evaluate(DEBORDE)
            ok(not d, f"{id_} {largeur}×{hauteur} {langue} : {d[:3]}")
            # nettoyé par les règles, puis l'écran est redessiné (aller-retour au magasin, comme un joueur)
            page.evaluate("() => { const e = __aNeuf.etat(); __b.robot.nettoyerAvecOutils(e.objets[0], __b.stud.partieStudio(e.boutique)); document.getElementById('ouvrir-magasin').click(); document.getElementById('fermer-magasin').click(); }")
            page.wait_for_timeout(60)
            net = page.evaluate(POSE_NET, id_)
            ok(net["part"] < .003 and page.evaluate("__aNeuf.mesure().fini"), f"{id_} {largeur}×{hauteur} : restes visibles dans le jeu une fois fini ({net})")
            ok(page.inner_text("#pourcentage").replace("\u00a0", "").strip() == "100%", f"{id_} : la jauge n'affiche pas 100 % ({page.inner_text('#pourcentage')})")
            ok(len(page.erreurs) == avant, f"{id_} : erreur console {page.erreurs[avant:][:2]}")
        print(f"   {len(ids)} objets posés et nettoyés", flush=True)
        page.context.close()

class Doigt:
    def __init__(self, page):
        self.page, self.cdp = page, page.context.new_cdp_session(page)
    def ev(self, type_, pts):
        self.cdp.send("Input.dispatchTouchEvent", {"type": type_, "touchPoints": [{"x": p[0], "y": p[1], "id": p[2] if len(p) > 2 else 1} for p in pts]})
    def glisser(self, pts):
        self.ev("touchStart", [pts[0]])
        for p in pts[1:]: self.ev("touchMove", [p])
        self.ev("touchEnd", [])
    def taper(self, sel):
        b = self.page.eval_on_selector(sel, "e => { e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }")
        self.ev("touchStart", [b]); self.ev("touchEnd", [])

def balayer(page, doigt, pas):
    b = page.evaluate("__aNeuf.boite()")
    r = page.eval_on_selector("#surface", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    conv = lambda x, y: (r[0] + min(398, max(2, x)) * r[2] / 400, r[1] + min(299, y) * r[3] / 300)
    y, sens = b["y0"] + 4, 0
    while y <= min(300, b["y1"] + 60):
        xs = [b["x0"], b["x1"]] if sens == 0 else [b["x1"], b["x0"]]
        doigt.glisser([conv(xs[0] + (xs[1] - xs[0]) * k / 10, y) for k in range(11)])
        y += pas; sens ^= 1

def doigt_(nav):
    print("\n== AU DOIGT : 5 étapes jusqu'à 100 %, puis livraison ==", flush=True)
    page = ouvrir(nav, 412, 915)
    ids = page.evaluate(OUTILLAGE)
    matieres = page.evaluate("() => Object.fromEntries(__b.ids.map(i => [i, __b.obj.OBJETS[i].matiere]))")
    choix = [i for i in DOIGT if i in ids]
    for i in ids:  # toute matière pas encore couverte
        if matieres[i] not in [matieres[c] for c in choix]: choix.append(i)
    doigt = Doigt(page)
    for i, id_ in enumerate(choix):
        niveau = i % 5 + 1
        page.evaluate("""([id, n]) => { const e = __aNeuf.etat(), t = __b.stud.partieStudio(n); Object.assign(e, { boutique: n, boutiqueCommande: n, numero: 40, suite: null, tenace: null, evenement: null,
          prestige: null, objetsImposes: null, possedes: t.possedes, equipes: t.equipes, instruments: t.instruments, choixManuels: {} }); __aNeuf.poserObjet(id); }""", [id_, niveau])
        page.wait_for_timeout(150)
        etapes, passes = page.evaluate("__aNeuf.etat().objets[0].props.etapes"), 0
        for etape in etapes:
            if page.evaluate("__aNeuf.selection()") != etape: doigt.taper(f'.outil[data-outil="{etape}"]'); page.wait_for_timeout(80)
            if page.evaluate("__aNeuf.tiroir()"): doigt.taper("#tiroir-fermer"); page.wait_for_timeout(80)
            ok(page.evaluate("__aNeuf.selection()") == etape, f"{id_} : outil {etape} pas pris")
            for _ in range(8):
                if page.evaluate("__aNeuf.mesure()")["etapes"][etape]: break
                balayer(page, doigt, 13); passes += 1
            m = page.evaluate("__aNeuf.mesure()")
            if not ok(m["etapes"][etape], f"{id_} niv. {niveau} : étape {etape} pas finie au doigt après 8 passages ({page.evaluate('__aNeuf.progression()')[etape]:.1%}, {page.evaluate('__aNeuf.restantes()')} zones)"):
                page.screenshot(path=f"{OUT}/doigt-{id_}-{etape}.png")
        page.wait_for_timeout(1500)  # brillance finie
        net = page.evaluate(POSE_NET, id_)
        page.locator("#surface").screenshot(path=f"{OUT}/doigt-{id_}.png")
        ok(net["part"] < .003, f"{id_} : restes visibles à l'écran après le doigt ({net})")
        doigt.taper("#livrer"); page.wait_for_timeout(500)
        b = page.evaluate("() => ({ vue: __aNeuf.vue(), b: __aNeuf.etat().bilan })")
        ok(b["vue"] == "bilan" and b["b"]["accepte"] and b["b"]["etoiles"] == 3, f"{id_} ({matieres[id_]}, niv. {niveau}) : {passes} balayages, livré, {b['b'] and b['b']['etoiles']} étoiles, {b['b'] and b['b']['pieces']} pièces", True)
        ok(not page.erreurs, f"{id_} : erreurs {page.erreurs[:2]}"); page.erreurs.clear()
    print("   matières couvertes :", sorted({matieres[c] for c in choix}))
    page.context.close()

with sync_playwright() as p:
    nav = p.chromium.launch()
    if QUOI in ("rendu", "tout"): rendu(nav)
    if QUOI in ("pose", "tout"): pose(nav)
    if QUOI in ("doigt", "tout"): doigt_(nav)
    nav.close()
print(f"\nBatterie écran : {verifs} vérifications, {len(echecs)} échec(s)")
for e in echecs[:60]: print("  -", e)
print(f"À regarder (goût, pas des erreurs) : {len(alertes)}")
for a in alertes: print("  ~", a)
sys.exit(1 if echecs else 0)
