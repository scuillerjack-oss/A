# 0.16.2 — Parcours « mise à jour garantie » dans Chromium (Playwright), en HTTPS local avec les en-têtes de
# GitHub Pages (Cache-Control: max-age=600, ETag). Service worker réel, profil persistant (= appli installée).
#  A : 0.15.x installée, le joueur lance une partie tout de suite → nouvelle version au 2e lancement, sauvegarde intacte
#  B : 0.15.x installée, joueur sur l'écran titre → nouvelle version dès le 1er lancement (rechargement auto)
#  C : appli restée ouverte (APK singleTask : l'icône réaffiche la même page) → mise à jour au retour au premier plan
#  D : en pleine partie : jamais rechargé sous les yeux du joueur ; rechargé en arrière-plan, partie sauvegardée,
#      et au retour l'atelier est rouvert directement (0.16.3)
# Usage : python3 -I tools/parcours-maj.py DIST_0.15 DIST_NOUVELLE DIST_NOUVELLE_BIS
#   (DIST_0.15 : `git worktree add /tmp/v015 6f7983e && (cd /tmp/v015 && node scripts/build.js 6f7983e)` → /tmp/v015/dist ;
#    les deux autres : `node scripts/build.js aaa1111` puis `node scripts/build.js bbb2222`, dist/ copié à chaque fois)
import sys, os, shutil, ssl, threading, tempfile, subprocess, hashlib, http.server
from playwright.sync_api import sync_playwright
TMP = tempfile.mkdtemp(prefix='aneuf-maj-')
subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', TMP + '/k.pem', '-out', TMP + '/c.pem',
                '-days', '1', '-subj', '/CN=localhost'], check=True, capture_output=True)
COURANT = {'dist': None}
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        p = self.path.split('?')[0]
        if not p.startswith('/A/'): self.send_error(404); return
        rel = p[3:] or 'index.html'
        if rel.endswith('/'): rel += 'index.html'
        f = os.path.join(COURANT['dist'], rel)
        if not os.path.isfile(f): self.send_error(404); return
        data = open(f, 'rb').read(); et = '"' + hashlib.md5(data).hexdigest() + '"'
        if self.headers.get('If-None-Match') == et:
            self.send_response(304); self.send_header('ETag', et); self.send_header('Cache-Control', 'max-age=600'); self.end_headers(); return
        ct = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png',
              '.webmanifest': 'application/manifest+json', '.txt': 'text/plain'}.get(os.path.splitext(f)[1], 'application/octet-stream')
        self.send_response(200); self.send_header('Content-Type', ct); self.send_header('ETag', et)
        self.send_header('Cache-Control', 'max-age=600'); self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)
    def log_message(self, *a): pass
serveur = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
ctx_ssl = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx_ssl.load_cert_chain(TMP + '/c.pem', TMP + '/k.pem')
serveur.socket = ctx_ssl.wrap_socket(serveur.socket, server_side=True)
threading.Thread(target=serveur.serve_forever, daemon=True).start()
URL = f'https://localhost:{serveur.server_address[1]}/A/'; prof = TMP + '/profil'
V15, V162, V163 = [os.path.abspath(a) for a in sys.argv[1:4]]
N1, N2 = [open(os.path.join(d, 'version.txt')).read().strip() for d in (V162, V163)]
assert N1 != N2, 'les deux nouvelles versions doivent différer'
err=[]
def ok(c,m): print(('OK   ' if c else 'ÉCHEC ')+m); c or err.append(m)
def servir(d): COURANT['dist'] = d
def ouvrir(pw):
    ctx=pw.chromium.launch_persistent_context(prof,args=['--ignore-certificate-errors'],ignore_https_errors=True,viewport={'width':400,'height':800})
    p=ctx.pages[0] if ctx.pages else ctx.new_page(); return ctx,p
def ver(p): return p.evaluate("document.getElementById('app-version').textContent.trim()")
def solde(p): return str(p.evaluate('__aNeuf.etat().solde'))
def vue_apres(p): return p.evaluate("document.getElementById('app').dataset.vue")
def save(p): return p.evaluate("localStorage.getItem('a-neuf-sauvegarde-v2')")
with sync_playwright() as pw:
    # A : 0.15.1 installée, joueur qui lance une partie tout de suite → nouvelle version au plus tard au 2e lancement
    shutil.rmtree(prof,ignore_errors=True); servir(V15)
    ctx,p=ouvrir(pw); p.goto(URL); p.wait_for_timeout(3000)
    p.evaluate("(() => { const s = JSON.parse(localStorage.getItem('a-neuf-sauvegarde-v2')); s.solde = 4321; window.__aNeuf && (__aNeuf.etat().solde = 4321); localStorage.setItem('a-neuf-sauvegarde-v2', JSON.stringify(s)); })()")
    s0=save(p); ctx.close()
    servir(V162)
    ctx,p=ouvrir(pw); p.goto(URL); p.wait_for_timeout(200)
    try: p.click('#jouer', timeout=1500)
    except Exception as e: print('pas de #jouer', e)
    p.wait_for_timeout(5000); v1=ver(p); print('A lancement 1 (Jouer tout de suite) :', v1, p.evaluate("document.getElementById('app').dataset.vue")); ctx.close()
    ctx,p=ouvrir(pw); p.goto(URL); p.wait_for_timeout(3000); v2=ver(p); print('A lancement 2 :', v2)
    ok(v2 == N1, 'A : 0.15.1 → nouvelle version au 2e lancement au plus tard')
    ok(solde(p) == '4321', f'A : sauvegarde intacte (solde affiché {solde(p)})')
    ctx.close()
    # B : 0.15.1 installée, reste sur l'écran titre → nouvelle version dès le 1er lancement (rechargement auto)
    shutil.rmtree(prof,ignore_errors=True); servir(V15)
    ctx,p=ouvrir(pw); p.goto(URL); p.wait_for_timeout(3000); ctx.close()
    servir(V162); ctx,p=ouvrir(pw); p.goto(URL); p.wait_for_timeout(6000); v=ver(p); print('B lancement 1 :', v)
    ok(v == N1, 'B : nouvelle version dès le 1er lancement (écran titre)'); ctx.close()
    # C : nouvelle version OUVERTE (appli jamais relancée, comme l'APK singleTask) ; déploiement version suivante ; retour au premier plan
    ctx,p=ouvrir(pw); p.goto(URL); p.wait_for_timeout(3000); ok(ver(p) == N1,'C : départ nouvelle version')
    servir(V163); p.wait_for_timeout(6000)
    p.evaluate("""() => { window.__h = false; Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__h });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__h ? 'hidden' : 'visible' });
      window.__h = true; document.dispatchEvent(new Event('visibilitychange'));
      window.__h = false; document.dispatchEvent(new Event('visibilitychange')); }""")
    p.wait_for_timeout(6000); v=ver(p); print('C après retour au premier plan :', v)
    ok(v == N2, 'C : page restée ouverte → version suivante au retour au premier plan, sans relance')
    # D : même chose mais en pleine partie : pas de rechargement visible ; rechargement quand l'appli passe en arrière-plan hors partie
    p.evaluate("(() => { const s = JSON.parse(localStorage.getItem('a-neuf-sauvegarde-v2')); s.solde = 777; __aNeuf.etat().solde = 777; localStorage.setItem('a-neuf-sauvegarde-v2', JSON.stringify(s)); })()"); p.wait_for_timeout(300)
    servir(V162)  # « nouvelle » version différente
    if p.is_visible('#choix-langue'): p.click('#choix-fr'); p.wait_for_timeout(200)  # 0.26.0
    p.click('#jouer'); p.wait_for_timeout(6000); s_d = solde(p)
    p.evaluate("""() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__h });
      window.__h = true; document.dispatchEvent(new Event('visibilitychange')); window.__h = false; document.dispatchEvent(new Event('visibilitychange')); }""")
    p.wait_for_timeout(5000); v=ver(p); vue=p.evaluate("document.getElementById('app').dataset.vue")
    ok(v == N2 and vue == 'jeu', f'D : en pleine partie, pas de rechargement ({v}, vue={vue})')
    # anti-boucle : journal présent
    p.evaluate("() => { window.__h = true; document.dispatchEvent(new Event('visibilitychange')); }")
    p.wait_for_timeout(4000); v=ver(p); print('D après passage en arrière-plan :', v)
    ok(vue_apres(p) == 'jeu' and solde(p) == '777' and s_d == '777', f'D : rechargé en arrière-plan, retour DIRECT dans l\'atelier (0.16.3), pièces intactes ({solde(p)}, vue={vue_apres(p)})')
    ok(v == N1, 'D : en partie, mise à jour appliquée en arrière-plan')
    print('journal', p.evaluate("localStorage.getItem('a-neuf-maj-journal')"))
    ctx.close()
print('ÉCHECS:', err)
sys.exit(1 if err else 0)
