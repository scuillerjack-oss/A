// Nettoyeur haute pression (0.11.0, retour de Jack : « ça doit ENVOYER », pas un pulvérisateur) :
// jet épais et continu en cône (cœur blanc brillant, bords translucides, filets d'eau qui défilent),
// brume et gerbes à l'impact, éclaboussures qui rebondissent, coulures d'eau sale qui descendent en
// emportant la crasse, gouttes qui tombent et laissent des flaques sur l'établi.
// Paliers compact / pro / expert : débit visiblement croissant (largeur, densité, quantité d'eau).
// Purement visuel : les règles (`rincer`, durées testées) ne changent pas. Particules plafonnées,
// version allégée en qualité réduite.
const PLAFOND = { haute: 240, reduite: 70 };

// Débit visuel par palier.
export const DEBIT = [
  { largeur: 5.5, gouttes: 3, coulure: .16, brume: .5, filets: 5 },
  { largeur: 8, gouttes: 5, coulure: .26, brume: .75, filets: 7 },
  { largeur: 11, gouttes: 8, coulure: .38, brume: 1, filets: 9 }
];

function bruit(t, k) { return Math.sin(t * 12.9898 + k * 78.233) * 43758.5453 % 1; }

// Corps du jet, de la buse (origine) au point d'impact (cible).
export function dessinerJet(g, origine, cible, temps, palier = 0, qualite = "haute") {
  const d = DEBIT[palier] ?? DEBIT[0];
  const dx = cible.x - origine.x, dy = cible.y - origine.y;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  // le jet vibre très légèrement (pression)
  const tremble = Math.sin(temps / 23) * .5 + Math.sin(temps / 7.3) * .3;
  const c = { x: cible.x + nx * tremble, y: cible.y + ny * tremble };
  const w0 = 1.8 + palier * .6, w1 = d.largeur;
  const cone = (a, b) => {
    g.beginPath();
    g.moveTo(origine.x + nx * a, origine.y + ny * a);
    g.lineTo(c.x + nx * b, c.y + ny * b);
    g.quadraticCurveTo(c.x + ux * b * .6, c.y + uy * b * .6, c.x - nx * b, c.y - ny * b);
    g.lineTo(origine.x - nx * a, origine.y - ny * a);
    g.closePath();
  };
  g.save();
  // brume autour du jet et de l'impact
  g.fillStyle = radial(g, c.x, c.y, 0, w1 * 3.4, [[0, `rgba(235,248,255,${.32 + palier * .06})`], [1, "rgba(235,248,255,0)"]]);
  g.fillRect(c.x - w1 * 3.6, c.y - w1 * 3.6, w1 * 7.2, w1 * 7.2);
  // halo translucide, corps, cœur blanc
  cone(w0 * 2.2, w1 * 1.55);
  g.fillStyle = "rgba(190,228,250,.2)"; g.fill();
  cone(w0, w1);
  const corps = g.createLinearGradient(origine.x, origine.y, c.x, c.y);
  corps.addColorStop(0, "rgba(240,252,255,.85)");
  corps.addColorStop(1, "rgba(200,236,255,.5)");
  g.fillStyle = corps; g.fill();
  g.strokeStyle = "rgba(110,170,215,.45)"; g.lineWidth = .45; g.stroke(); // bords réfractés : l'eau se lit sur fond clair
  cone(w0 * .5, w1 * .34);
  const coeur = g.createLinearGradient(origine.x, origine.y, c.x, c.y);
  coeur.addColorStop(0, "rgba(255,255,255,1)");
  coeur.addColorStop(1, "rgba(255,255,255,.7)");
  g.fillStyle = coeur; g.fill();
  // filets d'eau qui défilent à toute vitesse dans le jet
  if (qualite !== "reduite") {
    g.lineCap = "round";
    for (let i = 0; i < d.filets; i++) {
      const e = ((i * .618) % 1 - .5) * 1.6;
      g.strokeStyle = i % 3 ? "rgba(255,255,255,.75)" : "rgba(150,205,240,.55)";
      g.lineWidth = .45 + (i % 2) * .25;
      g.setLineDash([3 + (i % 3) * 2, 4 + (i % 4) * 2]);
      g.lineDashOffset = -(temps * (.9 + (i % 3) * .2)) - i * 7;
      g.beginPath();
      g.moveTo(origine.x + nx * e * w0, origine.y + ny * e * w0);
      g.lineTo(c.x + nx * e * w1, c.y + ny * e * w1);
      g.stroke();
    }
    g.setLineDash([]);
  }
  // éclat à la buse
  disque(g, origine.x, origine.y, 1.6 + palier * .4, 1.2 + palier * .3, "rgba(255,255,255,.95)");
  // impact : l'eau s'écrase et s'étale en NAPPE vers l'avant et sur les côtés (pas une étoile)
  const t = temps / 1000;
  const nappe = (cote, k) => {
    const ang = Math.atan2(uy, ux) + cote * (.9 + .25 * Math.sin(t * 9 + k));
    const r = w1 * (1.9 + palier * .25 + .35 * Math.sin(t * 13 + k * 2));
    const ex = c.x + Math.cos(ang) * r, ey = c.y + Math.sin(ang) * r * .8;
    const mx = c.x + Math.cos(ang - cote * .5) * r * .9, my = c.y + Math.sin(ang - cote * .5) * r * .75;
    g.beginPath();
    g.moveTo(c.x - nx * cote * w1 * .2, c.y - ny * cote * w1 * .2);
    g.quadraticCurveTo(mx, my, ex, ey);
    g.quadraticCurveTo((c.x + ex) / 2 + ux * w1 * .5, (c.y + ey) / 2 + uy * w1 * .5, c.x + ux * w1 * .3, c.y + uy * w1 * .3);
    g.closePath();
  };
  for (const cote of [-1, 1]) for (let k = 0; k < 2; k++) {
    nappe(cote, k * 3.1);
    g.fillStyle = k ? "rgba(235,248,255,.32)" : "rgba(215,238,252,.22)"; g.fill();
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = .5; g.stroke();
  }
  // mousse blanche à l'impact
  g.fillStyle = radial(g, c.x, c.y, 0, w1 * 1.3, [[0, "rgba(255,255,255,.95)"], [.55, "rgba(240,250,255,.6)"], [1, "rgba(240,250,255,0)"]]);
  g.beginPath(); g.ellipse(c.x, c.y, w1 * 1.3, w1, Math.atan2(uy, ux), 0, Math.PI * 2); g.fill();
  if (qualite !== "reduite") for (let i = 0; i < 6 + palier * 3; i++) {
    const a = bruit(Math.floor(temps / 40), i) * Math.PI * 2, r = w1 * (.4 + Math.abs(bruit(Math.floor(temps / 40), i + 7)) * .9);
    disque(g, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * .7, .9 + palier * .2, .7 + palier * .15, "rgba(255,255,255,.85)");
  }
  g.restore();
}

function radial(g, x, y, r0, r1, arrets) {
  const d = g.createRadialGradient(x, y, r0, x, y, r1);
  for (const [k, c] of arrets) d.addColorStop(k, c);
  return d;
}
function disque(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }

// Eau projetée : éclaboussures, brume, coulures sales, gouttes qui tombent, flaques sur l'établi.
export class EauHautePression {
  constructor() {
    this.liste = [];
    this.flaques = [];
    this.qualite = "haute";
    this.attente = 0;
  }

  get vivante() { return this.liste.length > 0 || this.flaques.length > 0; }

  vider() { this.liste = []; this.flaques = []; }

  ajouter(p) {
    const max = PLAFOND[this.qualite] ?? PLAFOND.haute;
    while (this.liste.length >= max) this.liste.shift();
    this.liste.push({ vie: 0, ...p });
  }

  // À chaque image tant que le jet est ouvert. dans(x, y) : le point est-il sur l'objet ?
  // sale : couleur [r, g, b] de la crasse emportée (ou null : eau claire) ; travail : quantité nettoyée.
  emettre(c, palier, pas, dans, sale = null, travail = 0) {
    const d = DEBIT[palier] ?? DEBIT[0];
    const reduite = this.qualite === "reduite";
    const surObjet = dans(c.x, c.y);
    this.attente += d.gouttes * pas * (reduite ? .4 : 1);
    while (this.attente >= 1) {
      this.attente--;
      const dir = Math.atan2(c.y - (c.oy ?? c.y + 40), c.x - (c.ox ?? c.x));
      const a = dir + (Math.random() - .5) * Math.PI * 1.5;
      const v = 2.2 + Math.random() * (3 + palier * 1.2);
      this.ajouter({ type: "eclabousse", x: c.x + Math.cos(a) * d.largeur * .4, y: c.y + Math.sin(a) * d.largeur * .3,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 1.4, duree: 16 + Math.random() * 16, taille: .7 + Math.random() * (1 + palier * .3),
        sale: surObjet && sale && Math.random() < .5 ? sale : null, dans });
    }
    if (!reduite && Math.random() < d.brume * pas * .6) {
      this.ajouter({ type: "brume", x: c.x + (Math.random() - .5) * d.largeur, y: c.y + (Math.random() - .5) * d.largeur * .6,
        vx: (Math.random() - .5) * .9, vy: -.25 - Math.random() * .5, duree: 26 + Math.random() * 18, taille: d.largeur * (.8 + Math.random() * .6) });
    }
    // coulures : l'eau ruisselle vers le bas en emportant la saleté (plus foncée quand ça nettoie)
    if (surObjet && Math.random() < d.coulure * pas * (reduite ? .5 : 1) * (travail > .003 ? 1.6 : 1)) {
      this.ajouter({ type: "coulure", x: c.x + (Math.random() - .5) * d.largeur * 1.6, y: c.y + d.largeur * .4,
        vy: .5 + Math.random() * .7, phase: Math.random() * 6, duree: 55 + Math.random() * 40,
        largeur: 1.8 + Math.random() * (1.4 + palier * .6), points: [], sale: travail > .003 ? sale : null, dans });
    }
  }

  // ctx dans le repère 400 × 300 ; pas = images écoulées.
  dessiner(ctx, pas = 1) {
    // flaques sur l'établi (sous tout le reste)
    const flaques = [];
    for (const f of this.flaques) {
      f.vie += pas;
      if (f.vie >= f.duree) continue;
      flaques.push(f);
      const a = Math.min(1, f.vie / 8) * (1 - f.vie / f.duree);
      ctx.fillStyle = `rgba(52,30,16,${.22 * a})`;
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
        if (p.type !== "brume" && this.flaques.length < 40 && !(p.dans ?? (() => false))(p.x, p.y) && Math.random() < .35) {
          this.flaques.push({ x: p.x, y: p.y, r: 1.6 + Math.random() * 2.4, vie: 0, duree: 200 + Math.random() * 120 });
        }
        continue;
      }
      garde.push(p);
      switch (p.type) {
        case "eclabousse": {
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy += .22 * pas; p.vx *= .96;
          const a = .9 * (1 - t * t);
          const col = p.sale ? `rgba(${p.sale[0]},${p.sale[1]},${p.sale[2]},${a * .85})` : `rgba(168,214,240,${a * .9})`;
          ctx.strokeStyle = col; ctx.lineWidth = p.taille * .9; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .6, p.y - p.vy * .6); ctx.stroke();
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * .75, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath(); ctx.arc(p.x - p.taille * .25, p.y - p.taille * .25, p.taille * .3, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "brume": {
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= .97;
          const r = p.taille * (1 + t * 1.4);
          ctx.fillStyle = radial(ctx, p.x, p.y, 0, r, [[0, `rgba(240,250,255,${.42 * Math.sin(Math.PI * t)})`], [1, "rgba(240,250,255,0)"]]);
          ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
          break;
        }
        case "coulure": {
          p.y += p.vy * pas; p.vy = Math.min(1.8, p.vy + .015 * pas);
          p.x += Math.sin(p.vie * .12 + p.phase) * .12 * pas;
          p.points.push([p.x, p.y]);
          if (p.points.length > 16) p.points.shift();
          const a = Math.min(1, (1 - t) * 1.6);
          const base = p.sale ? `rgba(${p.sale[0]},${p.sale[1]},${p.sale[2]},${.7 * a})` : `rgba(170,210,235,${.4 * a})`;
          ctx.lineCap = "round"; ctx.lineJoin = "round";
          ctx.strokeStyle = base; ctx.lineWidth = p.largeur;
          ctx.beginPath(); p.points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
          ctx.strokeStyle = `rgba(255,255,255,${.45 * a})`; ctx.lineWidth = p.largeur * .3;
          ctx.beginPath(); p.points.forEach(([x, y], i) => i ? ctx.lineTo(x - p.largeur * .25, y) : ctx.moveTo(x - p.largeur * .25, y)); ctx.stroke();
          // goutte en tête de coulure
          ctx.fillStyle = p.sale ? `rgba(${p.sale[0]},${p.sale[1]},${p.sale[2]},${.7 * a})` : `rgba(190,225,245,${.7 * a})`;
          ctx.beginPath(); ctx.ellipse(p.x, p.y + .4, p.largeur * .7, p.largeur * .9, 0, 0, Math.PI * 2); ctx.fill();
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
