# Génère privacy.html (publié sur le site) à partir de docs/politique-confidentialite.md.
# Usage : python3 -I tools/privacy.py
import re, html
md = open("docs/politique-confidentialite.md", encoding="utf-8").read().split("\n")
corps = md[4:]  # sans le titre ni la ligne « Dernière mise à jour »
blocs, courant = [], None
for l in corps:
    if not l.strip():
        courant = None; continue
    if l.startswith("## "):
        blocs.append(["h2", l[3:]]); courant = None
    elif l.startswith("- "):
        courant = ["li", l[2:]]; blocs.append(courant)
    elif courant is not None:
        courant[1] += " " + l.strip()
    else:
        courant = ["p", l.strip()]; blocs.append(courant)
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w])_(.+?)_(?![\w])", r"<em>\1</em>", t)
    return re.sub(r"`(.+?)`", r"<code>\1</code>", t)
out, liste = [], False
for k, t in blocs:
    if k == "li" and not liste: out.append("<ul>"); liste = True
    if k != "li" and liste: out.append("</ul>"); liste = False
    out.append(f"<{k}>{inline(t)}</{k}>")
if liste: out.append("</ul>")
date = re.search(r"Dernière mise à jour : ([^.]+)\.", "\n".join(md)).group(1)
page = f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>À neuf ! — Politique de confidentialité</title>
<style>body{{margin:0;background:#f6ecd8;color:#2a2622;font:16px/1.6 system-ui,sans-serif}}main{{max-width:44rem;margin:auto;padding:24px 18px 48px}}
h1{{font:700 2rem Georgia,serif;margin:.2em 0}}h1 span{{color:#b8862a}}h2{{font:700 1.2rem Georgia,serif;margin-top:1.6em}}em{{color:#6f6253}}</style></head>
<body><main><h1>À neuf<span> !</span> — Politique de confidentialité</h1>
<p><em>Dernière mise à jour : {date} — JS GAMES</em></p>
{chr(10).join(out)}
</main></body></html>
"""
open("privacy.html", "w", encoding="utf-8").write(page)
print("privacy.html régénéré")
