# Vérification des bruitages tenus (0.16.0) : rendu hors ligne (OfflineAudioContext) de chaque outil pendant 2 s,
# doigt posé, texture qui alterne ; affiche le niveau moyen, les creux/pics relatifs (aucune coupure : min > 0,4) et le
# silence après le lever du doigt. 0.17.0 : tous les bruitages d'outil + « brillance » (fréquence moyenne, Hz, par
# passages à zéro) pour comparer les outils d'une même catégorie. Usage : python3 -I tools/verifier-sons.py http://localhost:PORT/index.html
import sys, json
from playwright.sync_api import sync_playwright
URL = sys.argv[1]
JS = """async () => {
  const { Audio } = await import('./src/presentation/audio.js');
  const res = {};
  for (const outil of ['aspirer','frotter','rincer','secher','plumeau','eponge','chiffon','douche','souffle','aspirateur-main','soufflette','ventilateur','vapeur','brosse-fine','paille','microfibre','chiffon-humide','serviette','chamoisine','aerosol','pate','cire','rouleau','aspirateur-atelier','brosse-rotative','eponge-seau','buse-rotative','air-chaud','lampe-chauffante']) {
    const sr = 22050, duree = 2.4;
    const ctx = new OfflineAudioContext(1, sr * duree, sr);
    let horloge = 0;
    const h = new Proxy(ctx, { get(c, n) { if (n === 'currentTime') return horloge; if (n === 'state') return 'running'; const v = Reflect.get(c, n); return typeof v === 'function' ? v.bind(c) : v; } });
    const a = new Audio(); a.ctx = h; a.maitre = ctx.createGain(); a.maitre.gain.value = 1; a.maitre.connect(ctx.destination);
    a.bruit = ctx.createBuffer(1, sr * 2, sr); const d = a.bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    a.tenir(outil, 0);
    for (let t = .05; t < 2; t += 1/30) { horloge = t; a.tenir(outil, 0); a.texturer(Math.floor(t * 2) % 2 === 1); }
    horloge = 2.0; a.arreter();
    const buf = await ctx.startRendering(); const x = buf.getChannelData(0);
    const fen = Math.round(sr * .05), rms = [];
    for (let i = 0; i + fen <= x.length; i += fen) { let s = 0; for (let k = i; k < i + fen; k++) s += x[k] * x[k]; rms.push(Math.sqrt(s / fen)); }
    const tenu = rms.slice(8, 38); // 0,4 s → 1,9 s (après la montée en régime)
    const moy = tenu.reduce((p, q) => p + q, 0) / tenu.length;
    let zc = 0; for (let i = sr * .4; i < sr * 1.9; i++) if ((x[i] > 0) !== (x[i - 1] > 0)) zc++;
    res[outil] = { brillance: Math.round(zc / 1.5 / 2), moyenne: +moy.toFixed(4), min: +(Math.min(...tenu) / moy).toFixed(2), max: +(Math.max(...tenu) / moy).toFixed(2), apres: +(rms.slice(-6).reduce((p,q)=>p+q,0)/6).toFixed(5), pic: +Math.max(...x.map(Math.abs)).toFixed(2) };
  }
  return res;
}"""
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(); page.goto(URL); page.wait_for_timeout(500)
    for k, v in page.evaluate(JS).items(): print(k, v)
    b.close()
