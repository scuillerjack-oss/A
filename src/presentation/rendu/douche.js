// Douchette douce (0.17.0, retour bêta de Jack du 28/12 : « la douchette ressemble énormément au jet sous haute
// pression ») : une POMME DE DOUCHE à faible pression, à l'opposé du nettoyeur (jet.js) :
//  - une pluie de fines gouttes qui partent en douceur de la pomme, en cône LARGE et COURT, et retombent un peu
//    (pas d'éventail opaque, pas de bourrelet d'impact, pas de gerbe de rebond) ;
//  - un voile de brume très léger ;
//  - à l'arrivée, une tache d'eau ronde et douce piquetée de petits ronds (gouttes qui tombent) ;
//  - l'eau ruisselle LENTEMENT, en filets fins, quelques gouttes perlent sur l'objet puis tombent sans éclabousser.
// Purement visuel : les règles de rinçage (surface.js) ne changent pas. Particules plafonnées, allégées en qualité réduite.
import { eauGrise } from "./jet.js";

const PLAFOND = { haute: 130, moyenne: 85, reduite: 40 };
const MAX_TYPE = { perle: 40, ruisselle: 30, brume: 10, mousse: 16 };

// Débit visuel de la pomme par palier : nombre de gouttes en vol, ouverture du cône (part du rayon), vitesse.
export const PLUIE = [
  { gouttes: 34, ouverture: .95, periode: 640, perles: 1.2, ruisselle: .3 },
  { gouttes: 42, ouverture: 1, periode: 600, perles: 1.6, ruisselle: .4 },
  { gouttes: 50, ouverture: 1.05, periode: 560, perles: 2, ruisselle: .5 }
];
// Vibration du téléphone pendant le rinçage : franche pour la haute pression, à peine perceptible pour la douchette.
export const VIBRATION_JET = { fort: { ms: 10, parPalier: 4, periode: 140 }, doux: { ms: 3, parPalier: 0, periode: 600 } };
// Distance pomme → impact (cône court) et demi-largeur de la face de la pomme.
export const LONGUEUR_CONE = { min: 10, max: 30 };
const FACE = 6;

function bruit(t, k) { const v = Math.sin(t * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }
function disque(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), 0, 0, Math.PI * 2); g.fill(); }

// Position de la pomme : juste sous le point d'impact (cône court), au-dessus du doigt qui tient la poignée.
export function pommeDouche(doigt, impact) {
  const ecart = Math.max(0, doigt.y - impact.y);
  return { x: impact.x + 5, y: impact.y + Math.max(LONGUEUR_CONE.min, Math.min(LONGUEUR_CONE.max, ecart * .75)) };
}

export const demiLargeurPluie = (palier, rayon = 24) => rayon * (PLUIE[palier] ?? PLUIE[0]).ouverture;

function repere(o, c) {
  const dx = c.x - o.x, dy = c.y - o.y, L = Math.hypot(dx, dy) || 1;
  return { L, ux: dx / L, uy: dy / L, nx: -dy / L, ny: dx / L };
}

// La pluie, de la pomme à la zone mouillée.
export function dessinerDouche(g, pomme, cible, temps, palier = 0, qualite = "haute", rayon = 24) {
  const d = PLUIE[palier] ?? PLUIE[0];
  const { L, ux, uy, nx, ny } = repere(pomme, cible);
  const hw = demiLargeurPluie(palier, rayon);
  const pt = (t, e) => {
    const w = FACE + (hw - FACE) * t;
    return [pomme.x + (cible.x - pomme.x) * t + nx * e * w, pomme.y + (cible.y - pomme.y) * t + ny * e * w + 2.5 * t * t]; // retombe un peu
  };
  g.save();
  // 1. voile de brume très léger dans le cône (transparent : on voit l'objet à travers)
  g.beginPath();
  g.moveTo(...pt(0, -1)); g.lineTo(...pt(1, -1.08));
  g.quadraticCurveTo(cible.x + ux * hw * .25, cible.y + uy * hw * .25, ...pt(1, 1.08));
  g.lineTo(...pt(0, 1)); g.closePath();
  const voile = g.createLinearGradient(pomme.x, pomme.y, cible.x, cible.y);
  voile.addColorStop(0, "rgba(200,230,250,.34)"); voile.addColorStop(1, "rgba(200,230,250,.1)");
  g.fillStyle = voile; g.fill();
  // 2. zone d'arrivée : tache d'eau ronde et douce (pas de ligne d'impact)
  const ang = Math.atan2(ny, nx);
  const tache = g.createRadialGradient(cible.x, cible.y, 0, cible.x, cible.y, hw);
  tache.addColorStop(0, "rgba(236,248,255,.24)"); tache.addColorStop(1, "rgba(236,248,255,0)");
  g.fillStyle = tache;
  g.beginPath(); g.ellipse(cible.x, cible.y, hw * 1.05, hw * .62, ang, 0, Math.PI * 2); g.fill();
  // 3. fines gouttes qui tombent en douceur (petits traits courts, transparents)
  const n = qualite === "reduite" ? Math.round(d.gouttes * .45) : d.gouttes;
  g.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const e = bruit(k, 1) * 2 - 1;
    const t = ((temps / (d.periode * (.85 + bruit(k, 5) * .3))) + bruit(k, 2)) % 1;
    const [x, y] = pt(t, e * (.9 + bruit(k, 3) * .1));
    const a = .9 * Math.sin(Math.PI * Math.min(1, t * 1.15));
    const l = 3 + bruit(k, 4) * 2;
    g.strokeStyle = `rgba(70,140,200,${a * .85})`; g.lineWidth = 1 + bruit(k, 6) * .5;
    g.beginPath(); g.moveTo(x - ux * l, y - uy * l); g.lineTo(x, y); g.stroke();
    g.strokeStyle = `rgba(255,255,255,${a * .9})`; g.lineWidth = .45;
    g.beginPath(); g.moveTo(x - ux * l * .7, y - uy * l * .7); g.lineTo(x, y); g.stroke();
  }
  // 4. petits ronds là où les gouttes tombent (ils s'élargissent et s'effacent), dans la tache d'eau
  const m = qualite === "reduite" ? 4 : 7 + palier * 2;
  const cadence = 140;
  g.lineWidth = .6;
  for (let i = 0; i < m; i++) {
    const ph = ((temps / cadence) + bruit(i, 8)) % 1, cycle = Math.floor(temps / cadence + bruit(i, 8));
    const e = bruit(cycle, i) * 2 - 1, f = (bruit(cycle, i + 20) * 2 - 1) * .55;
    const x = cible.x + nx * e * hw * .9 + ux * f * hw * .5, y = cible.y + ny * e * hw * .9 + uy * f * hw * .5;
    g.strokeStyle = `rgba(90,150,205,${.55 * (1 - ph)})`;
    g.beginPath(); g.ellipse(x, y, .6 + ph * 2.6, (.6 + ph * 2.6) * .6, 0, 0, Math.PI * 2); g.stroke();
  }
  // 5. la face de la pomme laisse sortir l'eau : légère lueur, pas d'éclat de buse
  disque(g, pomme.x, pomme.y, FACE * .9, FACE * .45, "rgba(240,250,255,.35)");
  g.restore();
}

// Eau de la douchette : zone mouillée qui s'étend doucement, gouttes qui perlent, filets qui ruissellent lentement,
// un peu de mousse qui glisse, légère brume. Même interface qu'EauHautePression (jet.js).
export class PluieDouce {
  constructor() {
    this.liste = [];
    this.trainee = [];
    this.qualite = "haute";
    this.attente = 0;
  }

  get vivante() { return this.liste.length > 0 || this.trainee.length > 0; }

  vider() { this.liste = []; this.trainee = []; }

  ajouter(p) {
    const reduite = this.qualite === "reduite";
    const max = PLAFOND[this.qualite] ?? PLAFOND.haute;
    if (MAX_TYPE[p.type] && this.liste.filter(q => q.type === p.type).length >= MAX_TYPE[p.type] * (reduite ? .4 : 1)) return;
    while (this.liste.length >= max) {
      const i = this.liste.findIndex(q => q.type === "perle" || q.type === "brume");
      this.liste.splice(i >= 0 ? i : 0, 1);
    }
    this.liste.push({ vie: 0, ...p });
  }

  // c : impact (+ ox, oy : pomme) ; dans(x, y) : sur l'objet ? sale : couleur de la crasse emportée (ou null).
  emettre(c, palier, pas, dans, sale = null, travail = 0, rayon) {
    const d = PLUIE[palier] ?? PLUIE[0];
    const reduite = this.qualite === "reduite";
    const hw = demiLargeurPluie(palier, rayon);
    const surObjet = dans(c.x, c.y);
    const hasard = () => {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
      return { x: c.x + Math.cos(a) * r * hw, y: c.y + Math.sin(a) * r * hw * .62 };
    };
    if (surObjet) { this.trainee.push({ x: c.x, y: c.y, hw, vie: 0 }); if (this.trainee.length > 70) this.trainee.shift(); }
    const grise = sale ? [Math.round(sale[0] * .55 + 70), Math.round(sale[1] * .55 + 72), Math.round(sale[2] * .55 + 72)] : [170, 178, 182];
    // gouttes qui perlent sur l'objet (immobiles, puis s'effacent)
    this.attente += d.perles * pas * (reduite ? .4 : 1);
    while (this.attente >= 1) {
      this.attente--;
      const p = hasard();
      if (dans(p.x, p.y)) this.ajouter({ type: "perle", x: p.x, y: p.y, duree: 40 + Math.random() * 40, taille: .7 + Math.random() * 1.1 });
    }
    if (!reduite && Math.random() < .18 * pas) {
      const p = hasard();
      this.ajouter({ type: "brume", x: p.x, y: p.y, vx: (Math.random() - .5) * .3, vy: -.15 - Math.random() * .2,
        duree: 40 + Math.random() * 20, taille: hw * (.35 + Math.random() * .25) });
    }
    if (!surObjet) return;
    // filets d'eau qui ruissellent lentement vers le bas
    if (Math.random() < d.ruisselle * pas * (reduite ? .5 : 1) * (travail > .003 ? 1.3 : 1)) {
      const p = hasard();
      if (dans(p.x, p.y)) this.ajouter({ type: "ruisselle", x: p.x, y: p.y + hw * .3, vy: .22 + Math.random() * .2, phase: Math.random() * 6,
        duree: 60 + Math.random() * 40, largeur: 1 + Math.random() * .8, points: [], sale: eauGrise(grise), dans });
    }
    // la mousse fond et glisse doucement
    if (Math.random() < .25 * pas * (reduite ? .4 : 1)) {
      const p = hasard();
      if (dans(p.x, p.y)) this.ajouter({ type: "mousse", x: p.x, y: p.y, vy: .15 + Math.random() * .15, duree: 40 + Math.random() * 20,
        taille: 1.2 + Math.random() * 1.2 });
    }
  }

  // Zone mouillée (ronde, douce) derrière la pomme, dans la silhouette de l'objet.
  dessinerTrainee(ctx) {
    if (!this.trainee.length) return;
    ctx.save();
    for (const t of this.trainee) {
      const k = 1 - t.vie / 90;
      ctx.fillStyle = `rgba(40,60,80,${.012 * k})`;
      ctx.beginPath(); ctx.ellipse(t.x, t.y, t.hw * 1.05, t.hw * .75, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(235,248,255,${.02 * k})`;
      ctx.beginPath(); ctx.ellipse(t.x - t.hw * .2, t.y - t.hw * .15, t.hw * .6, t.hw * .35, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  dessiner(ctx, pas = 1) {
    this.trainee = this.trainee.filter(t => (t.vie += pas) < 90);
    const garde = [];
    for (const p of this.liste) {
      p.vie += pas;
      const t = p.vie / p.duree;
      if (t >= 1) continue;
      garde.push(p);
      switch (p.type) {
        case "perle": {
          const a = Math.min(1, p.vie / 6) * (1 - t);
          disque(ctx, p.x, p.y, p.taille, p.taille * .85, `rgba(150,200,232,${.55 * a})`);
          disque(ctx, p.x - p.taille * .3, p.y - p.taille * .3, p.taille * .35, p.taille * .3, `rgba(255,255,255,${.9 * a})`);
          break;
        }
        case "brume": {
          p.x += p.vx * pas; p.y += p.vy * pas;
          const r = p.taille * (1 + t * .8);
          const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          gr.addColorStop(0, `rgba(242,250,255,${.22 * Math.sin(Math.PI * t)})`); gr.addColorStop(1, "rgba(242,250,255,0)");
          ctx.fillStyle = gr; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
          break;
        }
        case "mousse": {
          p.y += p.vy * pas;
          const s = p.taille * (1 - t * .7);
          disque(ctx, p.x, p.y, s, s * .8, `rgba(250,252,255,${.75 * (1 - t)})`);
          break;
        }
        case "ruisselle": {
          p.y += p.vy * pas; p.vy = Math.min(.7, p.vy + .004 * pas);
          p.x += Math.sin(p.vie * .12 + p.phase) * .15 * pas;
          p.points.push([p.x, p.y]);
          if (p.points.length > 14) p.points.shift();
          const a = Math.min(1, (1 - t) * 1.6);
          const [r, gg, b] = p.sale;
          ctx.lineCap = "round";
          for (let i = 1; i < p.points.length; i++) {
            const k = i / (p.points.length - 1 || 1);
            ctx.strokeStyle = `rgba(${r},${gg},${b},${.26 * a * k})`;
            ctx.lineWidth = p.largeur * (.4 + .6 * k);
            ctx.beginPath(); ctx.moveTo(...p.points[i - 1]); ctx.lineTo(...p.points[i]); ctx.stroke();
          }
          disque(ctx, p.x, p.y, p.largeur * .55, p.largeur * .7, `rgba(${r},${gg},${b},${.32 * a})`);
          // en quittant l'objet, la goutte tombe simplement (pas d'éclaboussure)
          if (!p.dans(p.x, p.y)) { p.vie = p.duree; this.ajouter({ type: "goutte", x: p.x, y: p.y, vy: .6, duree: 18, taille: p.largeur * .7 }); }
          break;
        }
        case "goutte": {
          p.y += p.vy * pas; p.vy += .1 * pas;
          disque(ctx, p.x, p.y, p.taille * .7, p.taille, `rgba(150,200,232,${.6 * (1 - t)})`);
          break;
        }
      }
    }
    this.liste = garde;
  }
}
