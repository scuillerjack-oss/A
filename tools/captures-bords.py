# 0.16.2 — Bords d'écran (barre d'état Android, encoche) : captures des pages plein écran avec une marge simulée.
# La WebView Capacitor bord à bord : la page passe sous la barre d'état. On simule les marges que Capacitor injecte
# (--safe-area-inset-*) : 32 px en haut en portrait ; en paysage, encoche à gauche (32 px) et barre d'état 24 px.
# Usage : python3 -I tools/captures-bords.py URL dossier [simuler_secours]
#   simuler_secours=1 : AUCUNE variable injectée (env() = 0, cas de la WebView qui ne donne rien) : la marge de
#   secours de bords.js doit s'appliquer (page bord à bord détectée : innerHeight = screen.height).
import sys, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; OUT = sys.argv[2]; SECOURS = len(sys.argv) > 3 and sys.argv[3] == '1'
os.makedirs(OUT, exist_ok=True)
erreurs = []
def ok(c, m): print(('OK   ' if c else 'ÉCHEC ') + m); c or erreurs.append(m)
FORMATS = {'portrait': (412, 915, dict(top=32, left=0, right=0, bottom=0)), 'paysage': (915, 412, dict(top=24, left=32, right=0, bottom=0))}
with sync_playwright() as pw:
    nav = pw.chromium.launch()
    for nom, (w, h, ins) in FORMATS.items():
        ctx = nav.new_context(viewport={'width': w, 'height': h}, screen={'width': w, 'height': h}, is_mobile=True, has_touch=True,
                              device_scale_factor=2, locale='fr-FR')
        if SECOURS:
            ctx.add_init_script("window.Capacitor = { getPlatform: () => 'android', isNativePlatform: () => true };")
        else:
            ctx.add_init_script("document.addEventListener('DOMContentLoaded', () => { const s = document.documentElement.style;"
                                + "".join(f"s.setProperty('--safe-area-inset-{k}', '{v}px');" for k, v in ins.items()) + "});")
        p = ctx.new_page(); p.goto(URL); p.wait_for_timeout(1200)
        attendu = 32 if SECOURS else ins['top']
        def verifier(ecran, sel):
            r = p.eval_on_selector(sel, "e => e.getBoundingClientRect().top")
            ok(r >= attendu - 0.5, f"{nom} {ecran} : {sel} commence à {r:.0f} px (barre d'état {attendu} px)")
            if not SECOURS and ins['left']:
                g = p.eval_on_selector(sel, "e => e.getBoundingClientRect().left")
                ok(g >= ins['left'] - 0.5, f"{nom} {ecran} : {sel} à {g:.0f} px du bord gauche (encoche {ins['left']} px)")
        p.screenshot(path=f"{OUT}/{nom}-titre.png")
        p.evaluate("__aNeuf.allerA && __aNeuf.allerA(3)"); p.wait_for_timeout(500)
        p.screenshot(path=f"{OUT}/{nom}-jeu.png"); verifier('jeu', '#jeu .barre')
        for ecran, bouton, sel in [('magasin', '#ouvrir-magasin', '#magasin .entete-carte'), ('rue', '#agrandir-bas', '#rue .entete-carte'),
                                   ('collection', '#ouvrir-collection', '#collection .entete-carte')]:
            p.evaluate("document.querySelectorAll('dialog[open]').forEach(d => d.close())")
            p.evaluate("v => document.querySelector(v).click()", bouton); p.wait_for_timeout(500)
            verifier(ecran, sel)
            p.evaluate("window.scrollTo(0, 600)"); p.wait_for_timeout(200)
            verifier(ecran + ' (défilé)', sel)
            p.screenshot(path=f"{OUT}/{nom}-{ecran}-defile.png")
            p.evaluate("window.scrollTo(0, 0)"); p.wait_for_timeout(100); p.screenshot(path=f"{OUT}/{nom}-{ecran}.png")
            p.evaluate(f"document.querySelector('#{ecran} .croix')?.click()"); p.wait_for_timeout(300)
        p.evaluate("document.querySelectorAll('dialog[open]').forEach(d => d.close())")
        p.click('#ouvrir-reglages'); p.wait_for_timeout(400)
        verifier('réglages', '#reglages'); p.screenshot(path=f"{OUT}/{nom}-reglages.png")
        p.evaluate("document.getElementById('reglages').close()")
        p.click('#ouvrir-missions'); p.wait_for_timeout(400)
        verifier('missions', '#missions'); p.screenshot(path=f"{OUT}/{nom}-missions.png")
        ctx.close()
    nav.close()
print('ÉCHECS :', erreurs); sys.exit(1 if erreurs else 0)
