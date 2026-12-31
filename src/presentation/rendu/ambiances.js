// Ambiances d'atelier du Pack Prestige (0.29.0, images validées par Jack le 31/12/2026) : ardoise et cuivre, marbre et or.
// Seul l'établi change ici ; les couleurs des cartes et du fond sont dans styles.css (html[data-ambiance=…]).
import { W, H, lineaire, radial, trait, ellipse, grain, motif } from "./peinture.js";
import { hasard } from "../../domain/util.js";

export function etabliNuit(g) {
  const rand = hasard(41);
  g.fillStyle = lineaire(g, 0, 0, W, H, ["#46535f", "#36424d", "#2b353f"]); g.fillRect(0, 0, W, H);
  // dalles d'ardoise, décalées, chacune avec sa teinte et ses strates
  const rangs = [[-2, 98], [98, 200], [200, 302]], coupes = [[-10, 148, 290, 412], [-60, 92, 236, 380, 520], [-20, 170, 318, 460]];
  rangs.forEach(([y0, y1], r) => { for (let k = 0; k < coupes[r].length - 1; k++) {
    const x0 = coupes[r][k], x1 = coupes[r][k + 1], t = ["#4b5965", "#3f4c58", "#54616c", "#38444f"][Math.floor(rand() * 4)];
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    g.fillStyle = lineaire(g, x0, y0, x1, y1, [t, "#3d4954", t]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < 26; i++) { const y = y0 + rand() * (y1 - y0), x = x0 + rand() * (x1 - x0), l = 20 + rand() * 90; g.strokeStyle = rand() < .5 ? `rgba(190,208,222,${.05 + rand() * .1})` : `rgba(8,12,18,${.08 + rand() * .16})`; g.lineWidth = .5 + rand() * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y + (rand() - .5) * 9, x + l, y + (rand() - .5) * 7); g.stroke(); }
    for (let i = 0; i < 5; i++) { const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0); ellipse(g, x, y, 14 + rand() * 26, 5 + rand() * 9, `rgba(150,172,190,${.03 + rand() * .05})`, rand()); }
    g.strokeStyle = "rgba(6,10,14,.75)"; g.lineWidth = 3; g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = "rgba(200,218,232,.17)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 2.5, y1 - 3); g.lineTo(x0 + 2.5, y0 + 2.5); g.lineTo(x1 - 3, y0 + 2.5); g.stroke();
    g.restore();
  } });
  motif(g, grain(128, 4, 70), { alpha: .16, mode: "overlay" });
  // cadre en cuivre riveté
  g.strokeStyle = lineaire(g, 0, 0, W, H, ["#8a4e2a", "#e8a878", "#b06a3c", "#f0bd92", "#7c4322"]); g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  g.strokeStyle = "rgba(10,8,6,.55)"; g.lineWidth = 1.2; g.strokeRect(6.6, 6.6, W - 13.2, H - 13.2);
  for (const x of [12, 105, 200, 295, 388]) for (const y of [3.4, H - 3.4]) { ellipse(g, x, y, 2, 2, "#5a2e14"); ellipse(g, x - .5, y - .6, .9, .9, "#ffe0c4"); }
  for (const y of [75, 150, 225]) for (const x of [3.4, W - 3.4]) { ellipse(g, x, y, 2, 2, "#5a2e14"); ellipse(g, x - .5, y - .6, .9, .9, "#ffe0c4"); }
  // lampe chaude au centre : l'objet reste le plus lumineux
  g.fillStyle = radial(g, 190, 130, 10, 200, 150, 290, [[0, "rgba(255,226,176,.34)"], [.45, "rgba(255,214,160,.1)"], [.75, "rgba(8,12,20,.12)"], [1, "rgba(4,8,16,.6)"]]); g.fillRect(0, 0, W, H);
}
export function etabliMarbre(g) {
  const rand = hasard(19);
  g.fillStyle = lineaire(g, 0, 0, W, H, ["#eceae6", "#dfdedb", "#e9e7e3", "#d6d5d3"]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) ellipse(g, rand() * W, rand() * H, 24 + rand() * 70, 10 + rand() * 30, rand() < .5 ? `rgba(255,255,255,${.06 + rand() * .12})` : `rgba(96,108,120,${.04 + rand() * .08})`, rand() * 3);
  // veines douces : un seul tracé par veine, un halo large et flou puis un trait fin irrégulier
  const chemin = (x, y, a, l, pas) => { const p = [[x, y]]; let d = 0; for (let k = 0; k < l; k++) { d = d * .72 + (rand() - .5) * .3; a += d; x += Math.cos(a) * pas; y += Math.sin(a) * pas; p.push([x, y]); } return p; };
  const lisse = p => { let d = `M${p[0]}`; for (let k = 1; k < p.length - 1; k++) d += ` Q${p[k]} ${(p[k][0] + p[k + 1][0]) / 2} ${(p[k][1] + p[k + 1][1]) / 2}`; return new Path2D(d); };
  const tracer = (c, col, e, flou = 0) => { g.save(); g.lineCap = "round"; g.lineJoin = "round"; if (flou) { g.shadowColor = col; g.shadowBlur = flou; } g.strokeStyle = col; g.lineWidth = e; g.stroke(c); g.restore(); };
  // nuages gris fondus en diagonale, puis quelques veines qui s'effilent
  const nuage = (x, y, a, l, e) => tracer(lisse(chemin(x, y, a, l, 14)), "rgba(120,124,132,.10)", e, 22);
  nuage(-30, 20, .6, 44, 34); nuage(-30, 150, .5, 40, 46); nuage(150, -30, .7, 34, 28); nuage(120, 330, -.5, 30, 30);
  const effile = (x, y, a, l, e, col) => { const p = chemin(x, y, a, l, 9); for (let k = 1; k < p.length; k++) { const u = k / p.length, ep = e * (.25 + Math.abs(Math.sin(u * 7 + x)) * .75) * (1 - u * .55); g.save(); g.lineCap = "round"; g.strokeStyle = col; g.lineWidth = ep; g.beginPath(); g.moveTo(...p[k - 1]); g.lineTo(...p[k]); g.stroke(); g.restore(); } };
  effile(-10, 30, .55, 62, 2.6, "rgba(120,124,134,.38)"); effile(-10, 205, .35, 34, 1.8, "rgba(120,124,134,.32)"); effile(250, -10, .8, 34, 1.8, "rgba(120,124,134,.32)");
  effile(-10, 118, .5, 60, 2.4, "rgba(190,142,48,.85)"); effile(318, -10, .75, 26, 1.8, "rgba(190,142,48,.8)");
  motif(g, grain(128, 4, 40), { alpha: .08, mode: "overlay" });
  // bord biseauté en laiton
  g.strokeStyle = lineaire(g, 0, 0, W, H, ["#8f6a1c", "#fbe7a6", "#d9a93f", "#fff3c4", "#a47820"]); g.lineWidth = 7; g.strokeRect(3.5, 3.5, W - 7, H - 7);
  g.strokeStyle = "rgba(90,62,12,.6)"; g.lineWidth = 1; g.strokeRect(7.4, 7.4, W - 14.8, H - 14.8);
  g.strokeStyle = "rgba(217,169,63,.75)"; g.lineWidth = 1.4; g.strokeRect(13, 13, W - 26, H - 26);
  for (const [x, y] of [[13, 13], [W - 13, 13], [13, H - 13], [W - 13, H - 13]]) { ellipse(g, x, y, 5, 5, "#a47820"); ellipse(g, x, y, 3.6, 3.6, "#fbe7a6"); ellipse(g, x, y, 1.8, 1.8, "#a47820"); }
  g.fillStyle = radial(g, 170, 110, 20, 200, 150, 300, [[0, "rgba(255,252,240,.2)"], [.5, "rgba(130,130,136,.05)"], [1, "rgba(60,60,70,.3)"]]); g.fillRect(0, 0, W, H);
}
