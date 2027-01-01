// Nettoyeur haute pression (0.11.0 puis 0.11.1, retours de Jack : « ça doit ENVOYER », c'est la QUANTITÉ d'eau
// qui doit se voir) : buse à jet plat — un ÉVENTAIL d'eau dense et opaque (≈ 30°) qui s'écrase en ligne sur
// l'objet, une nappe qui balaie la surface et la fait briller, une gerbe de rebond épaisse (brume + grosses
// gouttes), de nombreuses coulures d'eau grise qui emportent la mousse et la crasse, la mousse qui fond.
// La largeur de l'éventail suit le rayon d'action de l'outil (compact 24, pro 36, expert 50) : le débit se voit.
// Purement visuel : les règles (`rincer`, durées testées) ne changent pas. Particules plafonnées,
// version allégée en qualité réduite.
const PLAFOND = { haute: 260, moyenne: 160, reduite: 80 };

// Teinte d'une coulure : la crasse diluée dans l'eau (mélangée à un gris-bleu clair), jamais un trait sombre.
export function eauGrise(c) {
  const eau = [196, 214, 224];
  return c.map((v, i) => Math.round(v * .45 + eau[i] * .55));
}

// Sprite de brume (disque flou blanc bleuté, opacité pleine au centre), peint une seule fois.
let brume = null;
function spriteBrume() {
  if (brume) return brume;
  if (typeof document === "undefined") return null;
  brume = document.createElement("canvas");
  brume.width = brume.height = 64;
  const g = brume.getContext("2d");
  const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, "rgba(242,250,255,1)");
  d.addColorStop(1, "rgba(242,250,255,0)");
  g.fillStyle = d;
  g.fillRect(0, 0, 64, 64);
  return brume;
}
const MAX_TYPE = { coulure: 70, mousse: 40 };

// Débit visuel par palier (largeur = demi-largeur de l'éventail à l'impact, en part du rayon de l'outil).
export const DEBIT = [
  { largeur: .7, gouttes: 6, coulure: .55, brume: .8, filets: 14, mousse: .5 },
  { largeur: .74, gouttes: 10, coulure: .85, brume: 1.2, filets: 20, mousse: .8 },
  { largeur: .78, gouttes: 15, coulure: 1.2, brume: 1.7, filets: 26, mousse: 1.1 }
];
const RAYON_DEFAUT = [24, 36, 50];

function bruit(t, k) { const v = Math.sin(t * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }
function radial(g, x, y, r0, r1, arrets) {
  const d = g.createRadialGradient(x, y, r0, x, y, r1);
  for (const [k, c] of arrets) d.addColorStop(k, c);
  return d;
}
function disque(g, x, y, rx, ry, c, rot = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, Math.PI * 2); g.fill(); }

// Demi-largeur de l'éventail à l'impact.
export function demiLargeur(palier, rayon) { return (rayon ?? RAYON_DEFAUT[palier] ?? 24) * (DEBIT[palier] ?? DEBIT[0]).largeur; }

// Repère du jet : u = direction buse → impact, n = normale (le long de la ligne d'impact).
function repere(origine, cible) {
  const dx = cible.x - origine.x, dy = cible.y - origine.y;
  const L = Math.hypot(dx, dy) || 1;
  return { L, ux: dx / L, uy: dy / L, nx: -dy / L, ny: dx / L };
}

// L'éventail d'eau, de la buse à la ligne d'impact.
export function dessinerJet(g, origine, cible, temps, palier = 0, qualite = "haute", rayon) {
  const d = DEBIT[palier] ?? DEBIT[0];
  const { L, ux, uy, nx, ny } = repere(origine, cible);
  const hw = demiLargeur(palier, rayon);
  const w0 = 2 + palier * .6;
  const ond = Math.sin(temps / 29) * .8; // la pression fait légèrement onduler l'éventail
  const c = { x: cible.x + nx * ond, y: cible.y + ny * ond };
  const pt = (t, e) => { // t : 0 buse → 1 impact ; e : -1 … 1 en travers
    const w = w0 + (hw - w0) * Math.pow(t, .9);
    return [origine.x + (c.x - origine.x) * t + nx * e * w, origine.y + (c.y - origine.y) * t + ny * e * w];
  };
  const eventail = (k, avance = 0) => {
    g.beginPath();
    g.moveTo(...pt(0, -k)); g.lineTo(...pt(1, -k));
    g.quadraticCurveTo(c.x + ux * hw * avance, c.y + uy * hw * avance, ...pt(1, k)); // bord avant bombé
    g.lineTo(...pt(0, k)); g.closePath();
  };
  g.save();
  // 1. halo de brume autour de l'éventail
  eventail(1.35, .5);
  g.fillStyle = "rgba(205,232,250,.22)"; g.fill();
  // 2. volume d'eau opaque blanc-bleuté
  eventail(1, .25);
  const corps = g.createLinearGradient(origine.x, origine.y, c.x, c.y);
  corps.addColorStop(0, "rgba(250,254,255,.96)");
  corps.addColorStop(.55, "rgba(226,243,253,.86)");
  corps.addColorStop(1, "rgba(205,234,252,.8)");
  g.fillStyle = corps; g.fill();
  g.strokeStyle = "rgba(95,155,205,.55)"; g.lineWidth = .6; g.stroke(); // bords réfractés : l'eau se lit sur fond clair
  // 3. épaisseur de la nappe (bords bleutés, cœur blanc) et filets d'eau qui filent
  g.save(); eventail(1, .25); g.clip();
  const [ax, ay] = pt(1, -1), [bx, by] = pt(1, 1);
  const travers = g.createLinearGradient(ax, ay, bx, by);
  travers.addColorStop(0, "rgba(140,190,230,.35)"); travers.addColorStop(.45, "rgba(255,255,255,0)");
  travers.addColorStop(.6, "rgba(255,255,255,.35)"); travers.addColorStop(1, "rgba(120,175,220,.3)");
  g.fillStyle = travers; g.fillRect(Math.min(origine.x, c.x) - hw * 2, Math.min(origine.y, c.y) - hw * 2, L + hw * 4, L + hw * 4);
  const n = qualite === "reduite" ? Math.round(d.filets / 2) : d.filets;
  g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const e = (i / (n - 1)) * 2 - 1 + (bruit(i, 3) - .5) * .08;
    g.strokeStyle = i % 3 === 0 ? "rgba(120,180,225,.5)" : "rgba(255,255,255,.85)";
    g.lineWidth = .5 + bruit(i, 7) * .6;
    if (qualite !== "reduite") { g.setLineDash([4 + bruit(i, 1) * 6, 3 + bruit(i, 2) * 5]); g.lineDashOffset = -temps * (1 + bruit(i, 4) * .6); }
    g.beginPath(); g.moveTo(...pt(0, e)); g.lineTo(...pt(1, e)); g.stroke();
  }
  g.setLineDash([]);
  g.restore();
  // 4. éclat à la buse
  disque(g, origine.x, origine.y, w0 * 1.1, w0 * .8, "rgba(255,255,255,1)");
  // 5. ligne d'impact : l'eau s'écrase en bourrelet blanc éblouissant
  const ang = Math.atan2(ny, nx);
  g.fillStyle = radial(g, c.x, c.y, 0, hw * 1.25, [[0, "rgba(255,255,255,.98)"], [.7, "rgba(240,250,255,.75)"], [1, "rgba(240,250,255,0)"]]);
  g.beginPath(); g.ellipse(c.x, c.y, hw * 1.25, hw * .38 + 2, ang, 0, Math.PI * 2); g.fill();
  // 6. gerbe de rebond : nappe d'eau qui repart vers l'avant et sur les côtés
  const tt = temps / 1000;
  for (const [k, a] of [[1.25, .3], [1, .42]]) {
    const av = hw * (.55 + .12 * Math.sin(tt * 11 + k));
    g.beginPath();
    g.moveTo(...pt(1, -k * .9));
    g.bezierCurveTo(c.x - nx * hw * k * 1.15 + ux * av, c.y - ny * hw * k * 1.15 + uy * av,
      c.x + nx * hw * k * 1.15 + ux * av, c.y + ny * hw * k * 1.15 + uy * av, ...pt(1, k * .9));
    g.closePath();
    g.fillStyle = `rgba(232,246,255,${a})`; g.fill();
  }
  // écume qui bouillonne sur la ligne d'impact
  const m = qualite === "reduite" ? 6 : 10 + palier * 6;
  const f = Math.floor(temps / 45);
  for (let i = 0; i < m; i++) {
    const e = bruit(f, i) * 2 - 1, av = (bruit(f, i + 40) - .3) * hw * .5;
    disque(g, c.x + nx * e * hw + ux * av, c.y + ny * e * hw + uy * av, 1 + bruit(f, i + 9) * (1.4 + palier * .4), .8 + bruit(f, i + 5), "rgba(255,255,255,.9)");
  }
  g.restore();
}

// Eau projetée : nappe brillante qui suit le jet, éclaboussures, brume, mousse qui fond, coulures grises,
// gouttes qui tombent et flaques sur l'établi.
export class EauHautePression {
  constructor() {
    this.liste = [];
    this.flaques = [];
    this.trainee = []; // passages récents du jet (zone mouillée qui brille)
    this.qualite = "haute";
    this.attente = 0;
  }

  get vivante() { return this.liste.length > 0 || this.flaques.length > 0 || this.trainee.length > 0; }

  vider() { this.liste = []; this.flaques = []; this.trainee = []; }

  ajouter(p) {
    const max = PLAFOND[this.qualite] ?? PLAFOND.haute;
    if (MAX_TYPE[p.type] && this.liste.filter(q => q.type === p.type).length >= MAX_TYPE[p.type] * (this.qualite === "reduite" ? .4 : 1)) return;
    while (this.liste.length >= max) {
      // on sacrifie d'abord une éclaboussure ou de la brume (les coulures et la mousse durent)
      const i = this.liste.findIndex(q => q.type === "eclabousse" || q.type === "brume");
      this.liste.splice(i >= 0 ? i : 0, 1);
    }
    this.liste.push({ vie: 0, ...p });
  }

  // À chaque image tant que le jet est ouvert. c : impact (+ ox, oy : buse) ; dans(x, y) : sur l'objet ?
  // sale : couleur [r, g, b] de la crasse emportée (ou null) ; travail : quantité nettoyée ; rayon : de l'outil.
  emettre(c, palier, pas, dans, sale = null, travail = 0, rayon) {
    const d = DEBIT[palier] ?? DEBIT[0];
    const reduite = this.qualite === "reduite";
    const hw = demiLargeur(palier, rayon);
    const { ux, uy, nx, ny } = repere({ x: c.ox ?? c.x, y: c.oy ?? c.y + 40 }, c);
    const surObjet = dans(c.x, c.y);
    const sur = (e, av = 0) => ({ x: c.x + nx * e * hw + ux * av, y: c.y + ny * e * hw + uy * av });
    // nappe mouillée : on garde la ligne d'impact des dernières images
    if (surObjet) { this.trainee.push({ x: c.x, y: c.y, nx, ny, hw, vie: 0 }); if (this.trainee.length > 60) this.trainee.shift(); }
    // eau grise : la crasse (si ça nettoie) mêlée à la mousse
    const grise = sale ? [Math.round(sale[0] * .55 + 70), Math.round(sale[1] * .55 + 72), Math.round(sale[2] * .55 + 72)] : [150, 158, 160];
    this.attente += d.gouttes * pas * (reduite ? .35 : 1);
    while (this.attente >= 1) {
      this.attente--;
      const p = sur(Math.random() * 2 - 1, (Math.random() - .3) * hw * .3);
      const a = Math.atan2(uy, ux) + (Math.random() - .5) * Math.PI * 1.7; // rebond surtout vers l'avant et les côtés
      const v = 2 + Math.random() * (3.4 + palier * 1.3);
      this.ajouter({ type: "eclabousse", x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75 - 1,
        duree: 14 + Math.random() * 14, taille: .9 + Math.random() * (1.4 + palier * .5),
        sale: surObjet && Math.random() < .45 ? grise : null, dans });
    }
    if (!reduite) for (let k = 0; k < 2; k++) if (Math.random() < d.brume * pas * .5) {
      const p = sur(Math.random() * 2 - 1, hw * .2);
      this.ajouter({ type: "brume", x: p.x, y: p.y, vx: ux * .6 + (Math.random() - .5) * .8, vy: uy * .6 - .3,
        duree: 24 + Math.random() * 16, taille: hw * (.45 + Math.random() * .4) });
    }
    if (!surObjet) return;
    // coulures : l'eau grise ruisselle vers le bas en emportant mousse et crasse
    for (let nc = d.coulure * pas * (reduite ? .4 : 1) * (travail > .003 ? 1.4 : 1); nc > 0; nc--) {
      if (Math.random() >= Math.min(1, nc)) continue;
      const p = sur(Math.random() * 2 - 1, hw * .2);
      if (dans(p.x, p.y)) this.ajouter({ type: "coulure", x: p.x, y: p.y, vy: .6 + Math.random() * .8, phase: Math.random() * 6,
        duree: 32 + Math.random() * 22, largeur: 1.8 + Math.random() * (1.4 + palier * .5), points: [], sale: eauGrise(grise), dans });
    }
    // la mousse fond : paquets décollés aux deux bouts de la ligne d'impact, qui glissent et se dissolvent
    if (Math.random() < d.mousse * pas * (reduite ? .4 : 1)) {
      const e = Math.random() < .5 ? -1 : 1, p = sur(e * (.8 + Math.random() * .3), hw * (.1 + Math.random() * .2));
      if (dans(p.x, p.y)) this.ajouter({ type: "mousse", x: p.x, y: p.y, vx: nx * e * (.4 + Math.random() * .5), vy: .3 + Math.random() * .4,
        duree: 30 + Math.random() * 20, taille: 1.8 + Math.random() * (1.6 + palier * .5) });
    }
  }

  // Zone mouillée qui brille derrière le jet (à dessiner dans la silhouette de l'objet).
  dessinerTrainee(ctx) {
    const tr = this.trainee; // vieillie dans dessiner()
    if (tr.length < 2) return;
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let i = 1; i < tr.length; i++) {
      const a = tr[i - 1], b = tr[i];
      const k = 1 - b.vie / 80;
      ctx.strokeStyle = `rgba(40,60,80,${.16 * k})`; ctx.lineWidth = b.hw * 2.1; // assombri : mouillé
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = `rgba(235,248,255,${.3 * k})`; ctx.lineWidth = b.hw * 1.5; // film d'eau
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${.55 * k})`; ctx.lineWidth = .9; // reflets
      for (const e of [-.55, .1, .6]) {
        ctx.beginPath(); ctx.moveTo(a.x + a.nx * e * a.hw, a.y + a.ny * e * a.hw); ctx.lineTo(b.x + b.nx * e * b.hw, b.y + b.ny * e * b.hw); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ctx dans le repère 400 × 300 ; pas = images écoulées.
  dessiner(ctx, pas = 1) {
    this.trainee = this.trainee.filter(t => (t.vie += pas) < 80);
    // flaques sur l'établi (sous tout le reste)
    const flaques = [];
    for (const f of this.flaques) {
      f.vie += pas;
      if (f.vie >= f.duree) continue;
      flaques.push(f);
      const a = Math.min(1, f.vie / 8) * (1 - f.vie / f.duree);
      ctx.fillStyle = `rgba(52,30,16,${.24 * a})`;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * .55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${.35 * a})`;
      ctx.beginPath(); ctx.ellipse(f.x - f.r * .3, f.y - f.r * .2, f.r * .35, f.r * .12, 0, 0, Math.PI * 2); ctx.fill();
    }
    this.flaques = flaques;
    const garde = [];
    for (const p of this.liste) {
      p.vie += pas;
      const t = p.vie / p.duree;
      if (t >= 1) {
        // en retombant hors de l'objet, l'eau laisse une petite flaque
        if ((p.type === "eclabousse" || p.type === "coulure") && this.flaques.length < 40 && p.dans && !p.dans(p.x, p.y) && Math.random() < .35) {
          this.flaques.push({ x: p.x, y: p.y, r: 1.8 + Math.random() * 2.8, vie: 0, duree: 200 + Math.random() * 120 });
        }
        continue;
      }
      garde.push(p);
      switch (p.type) {
        case "eclabousse": {
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy += .22 * pas; p.vx *= .96;
          const a = .92 * (1 - t * t);
          const col = p.sale ? `rgba(${p.sale[0]},${p.sale[1]},${p.sale[2]},${a * .85})` : `rgba(190,226,248,${a})`;
          ctx.strokeStyle = col; ctx.lineWidth = p.taille; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .7, p.y - p.vy * .7); ctx.stroke();
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath(); ctx.arc(p.x - p.taille * .2, p.y - p.taille * .2, p.taille * .32, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "brume": {
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= .96; p.vy *= .96;
          // relecture 0.11.1 : un sprite de brume pré-peint, posé avec une opacité, au lieu d'un dégradé par particule
          const r = p.taille * (1 + t * 1.3), sprite = spriteBrume();
          if (sprite) {
            ctx.globalAlpha = .5 * Math.sin(Math.PI * t);
            ctx.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
            ctx.globalAlpha = 1;
          } else { // sans DOM (tests sous Node) : l'ancien dégradé
            ctx.fillStyle = radial(ctx, p.x, p.y, 0, r, [[0, `rgba(242,250,255,${.5 * Math.sin(Math.PI * t)})`], [1, "rgba(242,250,255,0)"]]);
            ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
          }
          break;
        }
        case "mousse": {
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= .95; p.vy = Math.min(1.2, p.vy + .02 * pas);
          const s = p.taille * (1 - t * .8), a = 1 - t;
          for (const [dx, dy, k] of [[0, 0, 1], [s * .8, s * .2, .7], [-s * .7, s * .3, .65], [s * .1, -s * .6, .6]]) {
            disque(ctx, p.x + dx, p.y + dy, s * k, s * k * .85, `rgba(250,252,255,${.85 * a})`);
            disque(ctx, p.x + dx - s * k * .3, p.y + dy - s * k * .3, s * k * .3, s * k * .25, `rgba(255,255,255,${a})`);
          }
          break;
        }
        case "coulure": {
          // 0.14.1 (retour de relecture : « traits sombres verticaux ») : filet d'eau court, translucide, ondulé,
          // qui s'affine et s'efface vers la queue ; la tête est une goutte claire
          p.y += p.vy * pas; p.vy = Math.min(1.5, p.vy + .012 * pas);
          p.x += Math.sin(p.vie * .2 + p.phase) * .32 * pas;
          p.points.push([p.x, p.y]);
          if (p.points.length > 10) p.points.shift();
          const a = Math.min(1, (1 - t) * 1.6);
          const [r, gg, b] = p.sale;
          const n = p.points.length;
          ctx.lineCap = "round";
          for (let i = 1; i < n; i++) {
            const k = i / (n - 1 || 1);
            ctx.strokeStyle = `rgba(${r},${gg},${b},${.34 * a * k})`;
            ctx.lineWidth = p.largeur * (.3 + .7 * k);
            ctx.beginPath(); ctx.moveTo(...p.points[i - 1]); ctx.lineTo(...p.points[i]); ctx.stroke();
          }
          ctx.fillStyle = `rgba(${r},${gg},${b},${.42 * a})`;
          ctx.beginPath(); ctx.ellipse(p.x, p.y + .4, p.largeur * .62, p.largeur * .82, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${.55 * a})`;
          ctx.beginPath(); ctx.arc(p.x - p.largeur * .22, p.y - p.largeur * .1, p.largeur * .2, 0, Math.PI * 2); ctx.fill();
          // sortie de l'objet : la goutte tombe sur l'établi
          if (!p.dans(p.x, p.y) && !p.tombee) {
            p.tombee = true;
            this.ajouter({ type: "eclabousse", x: p.x, y: p.y, vx: 0, vy: 1.6, duree: 12, taille: p.largeur * .8, sale: p.sale, dans: () => false });
          }
          break;
        }
      }
    }
    this.liste = garde;
  }
}
