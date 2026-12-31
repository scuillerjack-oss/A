// Petites particules d'ambiance : poussière aspirée, brume du spray, éclats de mousse,
// gouttes, souffle chaud, étincelles de propreté. Pool borné pour rester fluide.
const MAX = 260;

// 0.17.0 : effet à l'usage PROPRE à chaque outil (deux outils d'une même catégorie ne se ressemblent plus).
// Outil absent de la liste : effet de sa catégorie (aspirer, produit, frotter, rincer, secher).
export const STYLE_OUTIL = {
  "aspirateur-tapis": "aspirer", "aspirateur-main": "aspire-main", plumeau: "plumeau", soufflette: "soufflette",
  "shampoing-textile": "produit", "savon-doux": "savon", degraissant: "gachette", anticalcaire: "brumisateur",
  "produit-metaux": "lustre-or", "cire-bois": "lustre-cire", "mousse-active": "mousse",
  "grosse-brosse": "frotter", "eponge-douce": "eponge", "petite-brosse": "brosse-fine", microfibre: "reflet",
  "paille-de-fer": "paille", "brosse-vapeur": "vapeur-brosse",
  "haute-pression": "rincer", douchette: "douche", "chiffon-humide": "humide",
  "seche-cheveux": "secher", serviette: "absorbe", "sechage-air": "ventilateur", chamoisine: "reflet",
  // 0.25.0
  "rouleau-adhesif": "rouleau", "aspirateur-atelier": "tornade", "brosse-rotative": "rotative",
  "eponge-seau": "essore", "buse-rotative": "rincer-tourne", "air-chaud": "air-chaud", "lampe-chauffante": "chaleur",
  "savon-noir": "savon-noir", "coton-tige": "coton" // 0.28.0
};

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
  // 0.17.0 : `idOutil` (facultatif) choisit l'effet PROPRE à l'outil en main (STYLE_OUTIL) ; sinon celui de la catégorie.
  emettre(outil, x, y, rayon, travail, couleurSalete = [90, 60, 35], idOutil = null) {
    if (!this.actif) return;
    const style = STYLE_OUTIL[idOutil] ?? outil;
    const n = Math.min(6, 1 + Math.floor(travail * 3));
    const clair = couleurSalete.map(v => Math.round(v * .6 + 230 * .4)); // poussière soulevée : plus claire
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = rayon * (.5 + Math.random() * .6);
      switch (style) {
        case "aspirer": // aspirateur à tapis : la poussière converge vers la grosse buse
          this.ajouter({ type: "aspire", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, cx: x, cy: y, duree: 22 + Math.random() * 10,
            taille: .8 + Math.random() * 1.4, couleur: couleurSalete });
          break;
        case "aspire-main": // aspirateur à main : aspiration serrée et rapide, embout brosse
          this.ajouter({ type: "aspire", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5, cx: x, cy: y, duree: 11 + Math.random() * 5,
            taille: .6 + Math.random() * .9, couleur: couleurSalete });
          break;
        case "plumeau": // plumeau : la poussière s'envole sur les côtés, flotte puis retombe lentement
          if (Math.random() < .7) this.ajouter({ type: "envol", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .4,
            vx: (Math.random() < .5 ? -1 : 1) * (.6 + Math.random() * 1.2), vy: -.4 - Math.random() * .5,
            duree: 40 + Math.random() * 25, taille: 1.4 + Math.random() * 2, couleur: clair });
          break;
        case "soufflette": // soufflette : la poussière est CHASSÉE loin, dans le sens du jet d'air, avec des traits d'air
          this.ajouter({ type: "envol", x: x + Math.cos(a) * r * .3, y: y + Math.sin(a) * r * .3,
            vx: -2.4 - Math.random() * 2, vy: -1.2 - Math.random() * 1.6, frein: .94,
            duree: 22 + Math.random() * 10, taille: .9 + Math.random() * 1.3, couleur: clair });
          if (i === 0) this.ajouter({ type: "air", x: x + 10, y: y - 10, vx: -3.2, vy: -1.6, duree: 12, taille: 8 + Math.random() * 6 });
          break;
        case "produit": // vaporisateur (shampoing) : brume blanche
        case "gachette": // dégraissant : brume plus dense, teintée orangé
        case "brumisateur": // anticalcaire : brume TRÈS fine, bleutée, en nuage
          this.ajouter({ type: "brume", x: x + 18 + Math.random() * 8, y: y - 18 - Math.random() * 6,
            vx: -1.2 - Math.random() * 1.6 + Math.cos(a) * .5, vy: 1 + Math.random() * 1.3 + Math.sin(a) * .5,
            duree: 18 + Math.random() * 14, taille: style === "brumisateur" ? .4 + Math.random() * .6 : style === "gachette" ? 1 + Math.random() * 1.8 : .7 + Math.random() * 1.5,
            couleur: { produit: [235, 255, 240], gachette: [255, 214, 186], brumisateur: [205, 236, 255] }[style] });
          break;
        case "savon-noir": // savon noir : bulles ambrées et petites éclaboussures brunes
          if (Math.random() < .5) this.ajouter({ type: "goutte", x: x + (Math.random() - .5) * r, y: y - 4, vx: (Math.random() - .5) * .8, vy: -.3,
            duree: 16, taille: 1 + Math.random(), couleur: [122, 78, 36] });
          if (Math.random() < .6) this.ajouter({ type: "envol", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .5, vx: Math.cos(a) * .3, vy: -.5 - Math.random() * .4,
            duree: 26 + Math.random() * 14, taille: 1.4 + Math.random() * 1.8, couleur: [246, 214, 150] });
          break;
        case "coton": // coton-tige : minuscules grains délogés des rainures, en tout petit cercle
          this.ajouter({ type: "envol", x: x + Math.cos(a) * r * .25, y: y + Math.sin(a) * r * .25, vx: Math.cos(a) * 1.1, vy: Math.sin(a) * 1.1 - .2,
            duree: 14 + Math.random() * 8, taille: .5 + Math.random() * .7, couleur: couleurSalete });
          break;
        case "savon": // savon doux (pompe) : quelques gouttes de savon et des bulles, pas de brume
          if (Math.random() < .5) this.ajouter({ type: "goutte", x: x + (Math.random() - .5) * r, y: y - 6, vx: (Math.random() - .5) * .4, vy: .4,
            duree: 16 + Math.random() * 8, taille: 1 + Math.random(), couleur: [240, 214, 176] });
          else this.ajouter({ type: "bulle", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6, vx: Math.cos(a) * .3, vy: -.3,
            duree: 26 + Math.random() * 12, taille: 1.2 + Math.random() * 1.6 });
          break;
        case "mousse": // mousse active : gros flocons de mousse projetés large
          this.ajouter({ type: "flocon", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .8, vx: Math.cos(a) * .5, vy: Math.sin(a) * .4,
            duree: 26 + Math.random() * 14, taille: 2.4 + Math.random() * 2.6 });
          break;
        case "lustre-or": // produit métaux : la pâte s'étale en traînées dorées brillantes
        case "lustre-cire": // cire : traînées de cire brune, satinées
          if (Math.random() < .6) this.ajouter({ type: "lustre", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5, angle: a,
            duree: 24 + Math.random() * 14, taille: 4 + Math.random() * 5, couleur: style === "lustre-or" ? [240, 205, 110] : [176, 112, 58] });
          break;
        case "frotter": // grosse brosse : mousse et éclats de crasse arrachés
        case "brosse-fine": // petite brosse : peu de bulles, minuscules, précises
        case "eponge": // éponge : mousse savonneuse, grosses bulles, pas d'éclats
          if (style === "brosse-fine" && i > 1) break;
          this.ajouter({ type: style === "eponge" || Math.random() < .6 ? "bulle" : "eclat",
            x: x + Math.cos(a) * r * (style === "brosse-fine" ? .3 : .6), y: y + Math.sin(a) * r * (style === "brosse-fine" ? .3 : .6),
            vx: Math.cos(a) * (.6 + Math.random() * 1.2) * (style === "eponge" ? .4 : 1), vy: Math.sin(a) * (.6 + Math.random() * 1.2) - .4,
            duree: 20 + Math.random() * 16, taille: (1 + Math.random() * 2.2) * (style === "brosse-fine" ? .5 : style === "eponge" ? 1.4 : 1), couleur: couleurSalete });
          break;
        case "paille": // paille de fer : paillettes de rouille et petites étincelles métalliques
          this.ajouter({ type: "eclat", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5,
            vx: Math.cos(a) * (1 + Math.random() * 1.6), vy: Math.sin(a) * (1 + Math.random()) - .8,
            duree: 16 + Math.random() * 10, taille: .8 + Math.random() * 1.2, couleur: [168, 84, 38] });
          if (Math.random() < .4) this.ajouter({ type: "point", x: x + Math.cos(a) * r * .4, y: y + Math.sin(a) * r * .4,
            vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2 - 1, duree: 8 + Math.random() * 6, taille: .9 });
          break;
        case "reflet": // microfibre, chamoisine : la surface se met à briller (petits reflets)
          if (Math.random() < .5) this.ajouter({ type: "reflet", x: x + Math.cos(a) * r * .7, y: y + Math.sin(a) * r * .7, duree: 16 + Math.random() * 10,
            taille: 1.6 + Math.random() * 1.8 });
          if (idOutil === "chamoisine" && Math.random() < .5) this.ajouter({ type: "aspire", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, cx: x, cy: y,
            duree: 16 + Math.random() * 6, taille: .7 + Math.random() * .7, couleur: [120, 190, 230] });
          break;
        case "vapeur-brosse": // brosse vapeur : jets de vapeur qui montent et bulles
          this.ajouter({ type: "vapeur", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .3, vx: (Math.random() - .5) * .5, vy: -.9 - Math.random() * .8,
            duree: 26 + Math.random() * 14, taille: 2.5 + Math.random() * 3, fort: true });
          if (Math.random() < .3) this.ajouter({ type: "bulle", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5, vx: 0, vy: -.3,
            duree: 20, taille: 1 + Math.random() });
          break;
        case "rincer":
          // éclaboussures projetées par le jet puis gouttes qui retombent
          this.ajouter({ type: "goutte", x: x + Math.cos(a) * r * .3, y: y + Math.sin(a) * r * .2,
            vx: Math.cos(a) * (1.4 + Math.random() * 2.2), vy: Math.sin(a) * (1 + Math.random() * 1.6) - 1.2,
            duree: 22 + Math.random() * 14, taille: .9 + Math.random() * 1.6 });
          if (Math.random() < .4) this.ajouter({ type: "brume", x, y, vx: (Math.random() - .5) * 1.4, vy: -.4 - Math.random() * .6,
            duree: 20 + Math.random() * 12, taille: 1.5 + Math.random() * 2 });
          break;
        case "humide": // chiffon humide : l'eau essorée perle et coule doucement, sans projection
          if (Math.random() < .45) this.ajouter({ type: "goutte", x: x + Math.cos(a) * r * .6, y: y + Math.abs(Math.sin(a)) * r * .5,
            vx: 0, vy: .2, gravite: .03, duree: 26 + Math.random() * 10, taille: .8 + Math.random() * .8 });
          break;
        case "secher": // sèche-cheveux : vapeur tiède qui s'élève
          if (Math.random() < .5) this.ajouter({ type: "vapeur", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6,
            vx: (Math.random() - .5) * .4, vy: -.5 - Math.random() * .6, duree: 30 + Math.random() * 18, taille: 3 + Math.random() * 4 });
          break;
        case "ventilateur": // ventilateur : grands traits d'air qui balaient tout dans le même sens
          if (i === 0 && Math.random() < .6) this.ajouter({ type: "air", x: x + 30, y: y + (Math.random() - .5) * r * 1.6, vx: -2.6, vy: 0,
            duree: 18, taille: 12 + Math.random() * 8 });
          if (Math.random() < .25) this.ajouter({ type: "vapeur", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6,
            vx: -1.2, vy: -.1, duree: 24, taille: 2 + Math.random() * 2 });
          break;
        case "rouleau": // rouleau adhésif : poils et peluches arrachés d'un coup, collés au rouleau
          this.ajouter({ type: "aspire", x: x + (Math.random() - .5) * r * 2, y: y + (Math.random() - .5) * 8, cx: x, cy: y - 6, duree: 9 + Math.random() * 5,
            taille: 1.1 + Math.random() * 1.3, couleur: clair });
          break;
        case "tornade": // aspirateur d'atelier : tourbillon très large qui s'engouffre dans la buse
          for (const k of [0, .5]) this.ajouter({ type: "aspire", x: x + Math.cos(a + k) * r * 1.25, y: y + Math.sin(a + k) * r * 1.25, cx: x + Math.cos(a + 1.6) * 5, cy: y + Math.sin(a + 1.6) * 5,
            duree: 18 + Math.random() * 8, taille: 1 + Math.random() * 1.8, couleur: k ? clair : couleurSalete });
          break;
        case "rotative": // brosse rotative : crasse et mousse éjectées en cercle, dans le sens de rotation
          this.ajouter({ type: Math.random() < .5 ? "bulle" : "eclat", x: x + Math.cos(a) * r * .6, y: y + Math.sin(a) * r * .6,
            vx: -Math.sin(a) * (1.8 + Math.random() * 1.4), vy: Math.cos(a) * (1.8 + Math.random() * 1.4),
            duree: 14 + Math.random() * 10, taille: 1 + Math.random() * 1.8, couleur: couleurSalete });
          break;
        case "essore": // éponge gorgée d'eau : gouttes qui coulent et fines bulles de rinçage
          this.ajouter({ type: "goutte", x: x + Math.cos(a) * r * .8, y: y + Math.abs(Math.sin(a)) * r * .6,
            vx: Math.cos(a) * .4, vy: .5, gravite: .05, duree: 22 + Math.random() * 12, taille: 1.1 + Math.random() * 1.3 });
          if (Math.random() < .3) this.ajouter({ type: "bulle", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5, vx: 0, vy: -.25, duree: 22, taille: 1 + Math.random() * 1.2 });
          break;
        case "air-chaud": // canon à air chaud : l'eau est poussée et s'évapore en volutes rapides
          this.ajouter({ type: "vapeur", x: x + Math.cos(a) * r * .5, y: y + Math.sin(a) * r * .5, vx: -1 - Math.random(), vy: -1 - Math.random() * .8,
            duree: 20 + Math.random() * 10, taille: 2.5 + Math.random() * 3, fort: true });
          if (i === 0 && Math.random() < .5) this.ajouter({ type: "air", x: x + 14, y: y - 8, vx: -3.6, vy: -1, duree: 12, taille: 9 + Math.random() * 6 });
          break;
        case "chaleur": // lampe chauffante : lueur orangée qui flotte et vapeur lente
          this.ajouter({ type: "brume", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .8, vx: 0, vy: -.25, duree: 26 + Math.random() * 12,
            taille: 1.6 + Math.random() * 2, couleur: [255, 178, 96] });
          if (Math.random() < .4) this.ajouter({ type: "vapeur", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .6, vx: 0, vy: -.45, duree: 34, taille: 3 + Math.random() * 3 });
          break;
        case "absorbe": // serviette : l'eau est BUE par le tissu (gouttes bleues attirées sous la serviette)
          this.ajouter({ type: "aspire", x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, cx: x, cy: y, duree: 18 + Math.random() * 8,
            taille: .8 + Math.random() * 1, couleur: [120, 190, 230] });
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
        case "brume": {
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= .96; p.vy *= .96;
          const [r, g, b] = p.couleur ?? [235, 255, 240];
          ctx.fillStyle = `rgba(${r},${g},${b},${.75 * (1 - t)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * (1 + t), 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "envol": { // poussière soulevée (plumeau, soufflette)
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= p.frein ?? .97; p.vy = p.vy * (p.frein ?? .97) + .012 * pas;
          const [r, g, b] = p.couleur;
          ctx.fillStyle = `rgba(${r},${g},${b},${.55 * Math.sin(Math.PI * t)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille * (1 + t * .6), 0, Math.PI * 2); ctx.fill();
          break;
        }
        case "air": { // trait d'air (soufflette, ventilateur)
          p.x += p.vx * pas; p.y += p.vy * pas;
          const L = Math.hypot(p.vx, p.vy) || 1;
          ctx.strokeStyle = `rgba(255,255,255,${.55 * Math.sin(Math.PI * t)})`; ctx.lineWidth = .9; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx / L * p.taille, p.y - p.vy / L * p.taille); ctx.stroke();
          break;
        }
        case "flocon": { // mousse active : flocon de mousse qui gonfle puis s'affaisse
          p.x += p.vx * pas; p.y += p.vy * pas; p.vx *= .93; p.vy *= .93;
          const s = p.taille * (.6 + Math.sin(Math.PI * Math.min(1, t * 1.4)) * .5), a = 1 - t * t;
          for (const [dx, dy, k] of [[0, 0, 1], [s * .7, s * .25, .7], [-s * .6, s * .3, .65]]) {
            ctx.fillStyle = `rgba(250,253,255,${.9 * a})`;
            ctx.beginPath(); ctx.arc(p.x + dx, p.y + dy, s * k, 0, Math.PI * 2); ctx.fill();
          }
          ctx.strokeStyle = `rgba(150,185,200,${.5 * a})`; ctx.lineWidth = .5;
          ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, Math.PI * 2); ctx.stroke();
          break;
        }
        case "lustre": { // traînée de pâte ou de cire, étalée en arc, qui brille puis s'estompe
          const [r, g, b] = p.couleur, a = Math.sin(Math.PI * t);
          ctx.strokeStyle = `rgba(${r},${g},${b},${.55 * a})`; ctx.lineWidth = 1.6; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille, p.angle, p.angle + 1.6); ctx.stroke();
          ctx.strokeStyle = `rgba(255,250,230,${.7 * a})`; ctx.lineWidth = .6;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille - .6, p.angle + .3, p.angle + 1.1); ctx.stroke();
          break;
        }
        case "reflet": { // petit reflet en croix (surface qui brille)
          const a = Math.sin(Math.PI * t), s = p.taille * (.5 + a * .5);
          ctx.strokeStyle = `rgba(255,255,255,${.9 * a})`; ctx.lineWidth = .7;
          ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x + s, p.y); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x, p.y + s); ctx.stroke();
          break;
        }
        case "point": // étincelle métallique (paille de fer)
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy += .15 * pas;
          ctx.fillStyle = `rgba(255,236,170,${1 - t})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.taille, 0, Math.PI * 2); ctx.fill();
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
          p.x += p.vx * pas; p.y += p.vy * pas; p.vy += (p.gravite ?? .12) * pas;
          ctx.fillStyle = p.couleur ? `rgba(${p.couleur[0]},${p.couleur[1]},${p.couleur[2]},${.85 * (1 - t)})` : `rgba(120,190,230,${.85 * (1 - t)})`;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, p.taille * .75, p.taille * 1.15, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${.9 * (1 - t)})`;
          ctx.beginPath(); ctx.arc(p.x - p.taille * .25, p.y - p.taille * .35, p.taille * .28, 0, Math.PI * 2); ctx.fill();
          break;
        case "vapeur":
          p.x += p.vx * pas; p.y += p.vy * pas;
          ctx.fillStyle = `rgba(255,250,240,${(p.fort ? .45 : .28) * Math.sin(Math.PI * t)})`;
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
