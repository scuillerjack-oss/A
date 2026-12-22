// Petites particules d'ambiance : poussière aspirée, brume du spray, éclats de mousse,
// gouttes, souffle chaud, étincelles de propreté. Pool borné pour rester fluide.
const MAX = 260;

export class Particules {
  constructor() {
    this.liste = [];
    this.actif = true;
  }

  get vivantes() {
    return this.liste.length > 0;
  }

  ajouter(p) {
    if (!this.actif) return;
    if (this.liste.length >= MAX) this.liste.shift();
    this.liste.push({ vie: 0, ...p });
  }

  // Émet selon l'outil autour du point (x, y) ; travail = quantité nettoyée (intensité).
  emettre(outil, x, y, rayon, travail, couleurSalete = [90, 60, 35]) {
    if (!this.actif) return;
    const n = Math.min(6, 1 + Math.floor(travail * 3));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = rayon * (.5 + Math.random() * .6);
      switch (outil) {
        case "aspirer":
          this.ajouter({ type: "aspire", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, cx: x, cy: y, duree: 22 + Math.random() * 10,
            taille: .8 + Math.random() * 1.4, couleur: couleurSalete });
          break;
        case "produit":
          this.ajouter({ type: "brume", x: x + 18 + Math.random() * 8, y: y - 18 - Math.random() * 6,
            vx: -1.2 - Math.random() * 1.6 + Math.cos(a) * .5, vy: 1 + Math.random() * 1.3 + Math.sin(a) * .5,
            duree: 18 + Math.random() * 14, taille: .7 + Math.random() * 1.5 });
          break;
        case "frotter":
          this.ajouter({ type: Math.random() < .6 ? "bulle" : "eclat", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6,
            vx: Math.cos(a) * (.6 + Math.random() * 1.2), vy: Math.sin(a) * (.6 + Math.random() * 1.2) - .4,
            duree: 20 + Math.random() * 16, taille: 1 + Math.random() * 2.2, couleur: couleurSalete });
          break;
        case "rincer":
          // éclaboussures projetées par le jet puis gouttes qui retombent
          this.ajouter({ type: "goutte", x: x + Math.cos(a) * r * .3, y: y + Math.sin(a) * r * .2,
            vx: Math.cos(a) * (1.4 + Math.random() * 2.2), vy: Math.sin(a) * (1 + Math.random() * 1.6) - 1.2,
            duree: 22 + Math.random() * 14, taille: .9 + Math.random() * 1.6 });
          if (Math.random() < .4) this.ajouter({ type: "brume", x, y, vx: (Math.random() - .5) * 1.4, vy: -.4 - Math.random() * .6,
            duree: 20 + Math.random() * 12, taille: 1.5 + Math.random() * 2 });
          break;
        case "secher":
          if (Math.random() < .5) this.ajouter({ type: "vapeur", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6,
            vx: (Math.random() - .5) * .4, vy: -.5 - Math.random() * .6, duree: 30 + Math.random() * 18, taille: 3 + Math.random() * 4 });
          break;
      }
    }
  }

  etincelles(x, y, n = 8, etendue = 30) {
    for (let i = 0; i < n; i++) {
      this.ajouter({ type: "etincelle", x: x + (Math.random() - .5) * etendue * 2, y: y + (Math.random() - .5) * etendue * 2,
        vx: 0, vy: -.15, duree: 30 + Math.random() * 30, taille: 2.5 + Math.random() * 4.5, retard: Math.floor(Math.random() * 20) });
    }
  }

  // ctx dans le repère 400 × 300 ; pas = images écoulées (1 à 60 FPS).
  dessiner(ctx, pas = 1) {
    const garde = [];
    for (const p of this.liste) {
      if (p.retard > 0) { p.retard -= pas; garde.push(p); continue; }
      p.vie += pas;
      const t = p.vie / p.duree;
      if (t >= 1) continue;
      garde.push(p);
      ctx.save();
      switch (p.type) {
        case "aspire": {
          const k = Math.min(1, t * 1.3);
          const x = p.x + (p.cx - p.x) * k * k, y = p.y + (p.cy - p.y) * k * k;
          ctx.fillStyle = `rgba(${p.couleur[0]},${p.couleur[1]},${p.couleur[2]},${.9 * (1 - t)})`;
          ctx.beginPath(); ctx.arc(x, y, p.taille * (1 - k * .6), 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "brume":
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= .96; p.vy *= .96;
          ctx.fillStyle = `rgba(235,255,240,${.75 * (1 - t)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * (1 + t), 0, Math.PI * 2); ctx.fill();
          break;
        case "bulle":
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy -= .02 * pas;
          ctx.strokeStyle = `rgba(150,180,195,${.8 * (1 - t)})`;
          ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - t)})`;
          ctx.lineWidth = .6;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * (1 + t * .5), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = `rgba(255,255,255,${1 - t})`;
          ctx.beginPath(); ctx.arc(p.x - p.taille * .35, p.y - p.taille * .35, p.taille * .3, 0, Math.PI * 2); ctx.fill();
          break;
        case "eclat":
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy += .08 * pas;
          ctx.fillStyle = `rgba(${p.couleur[0]},${p.couleur[1]},${p.couleur[2]},${.85 * (1 - t)})`;
          ctx.fillRect(p.x, p.y, p.taille * .8, p.taille * .6);
          break;
        case "goutte":
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy += .12 * pas;
          ctx.fillStyle = `rgba(120,190,230,${.85 * (1 - t)})`;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.taille * .75, p.taille * 1.15, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${.9 * (1 - t)})`;
          ctx.beginPath(); ctx.arc(p.x - p.taille * .25, p.y - p.taille * .35, p.taille * .28, 0, Math.PI * 2); ctx.fill();
          break;
        case "vapeur":
          p.x += p.vx * pas; p.y += p.vy * pas;
          ctx.fillStyle = `rgba(255,250,240,${.28 * Math.sin(Math.PI * t)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * (1 + t * 1.5), 0, Math.PI * 2); ctx.fill();
          break;
        case "etincelle": {
          p.y += p.vy * pas;
          const a = Math.sin(Math.PI * t);
          const s = p.taille * (.4 + a * .8);
          ctx.translate(p.x, p.y);
          ctx.rotate(t * 1.2);
          ctx.fillStyle = `rgba(255,252,225,${a})`;
          ctx.beginPath();
          ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath(); ctx.arc(0, 0, s * .18, 0, Math.PI * 2); ctx.fill();
          break;
        }
      }
      ctx.restore();
    }
    this.liste = garde;
  }
}
