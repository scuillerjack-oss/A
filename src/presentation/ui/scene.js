// La surface de jeu : rendu Canvas (établi, objet, saleté, effets, outil) et gestes
// (souris, tactile, stylet, clavier). Gestes fiables : capture du pointeur, points
// intermédiaires (getCoalescedEvents) et interpolation, arrêt propre si le toucher est
// interrompu (appel, notification, perte de focus, changement d'outil).
import { W, H, preparerTrait, tampon, prolonger, mesurer, cellulesRestantes } from "../../domain/surface.js";
import { pointImpact } from "../../domain/outils.js";
import { limite } from "../../domain/util.js";
import { fondObjet } from "../rendu/etabli.js";
import { cheminObjet } from "../rendu/objets.js";
import { CoucheSalete, COULEURS_SALETE } from "../rendu/salissures.js";
import { Particules } from "../rendu/particules.js";
import { dessinerInstrument } from "../rendu/instruments.js";
import { instrument } from "../../domain/instruments.js";
import { intensiteSon, textureSon } from "../audio.js";
import { dessinerJet, EauHautePression } from "../rendu/jet.js";

export const IMAGE_PULSATION_MS = 66; // ≈ 15 i/s

export class Scene {
  constructor(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.o = options; // { audio, outil(), palier(), article(), onProgres(m), onFinGeste(trait), onEtape(outil), peutJouer() }
    this.surface = null;
    this.couche = null;
    this.geste = null;
    this.curseur = null;
    this.particules = new Particules();
    this.eau = new EauHautePression(); // 0.11.0 : eau du nettoyeur haute pression
    this.dernierVibre = 0;
    this.image = 0;
    this.dernierTemps = 0;
    this.derniereMesure = 0;
    this.dernierTravail = 0;
    this.dernierMouvement = 0;
    this.dernierPschitt = 0;
    this.brillance = null;
    this.qualite = "haute";
    this.mesuresFps = [];
    this.etapesValidees = {};
    this.restantes = null; // 0.15.0 : cellules encore à traiter en fin d'étape (surlignées)
    this.installer();
  }

  regler({ qualite }) {
    if (qualite && qualite !== this.qualite) {
      this.qualite = qualite;
      this.particules.actif = qualite !== "reduite";
      this.eau.qualite = qualite === "reduite" ? "reduite" : "haute";
      if (this.surface) this.couche = new CoucheSalete(this.surface, cheminObjet(this.surface.id), { qualite });
      this.dimensionner(true);
    }
  }

  charger(surface) {
    this.terminerGeste();
    this.surface = surface;
    this.couche = new CoucheSalete(surface, cheminObjet(surface.id), { qualite: this.qualite });
    this.particules.liste = [];
    this.eau.vider();
    this.brillance = null;
    this.etapesValidees = { ...mesurer(surface).etapes };
    this.majRestantes();
    this.demander();
  }

  // 0.15.0 : en fin d'étape (≥ 85 % de l'outil en main), les zones encore à traiter clignotent doucement.
  majRestantes(m = mesurer(this.surface)) {
    const etape = this.o.outil();
    const p = m.progression?.[etape];
    const avant = this.restantes;
    this.restantes = this.surface.props.etapes.includes(etape) && p >= .85 && p < 1 ? cellulesRestantes(this.surface, etape) : null;
    if (this.restantes && !avant) this.o.onRestantes?.(etape, this.restantes.length);
    if (this.restantes) this.demander();
  }

  dessinerRestantes(ctx, temps) {
    if (!this.restantes?.length || !this.o.peutJouer()) return false;
    const k = .5 + .5 * Math.sin(temps / 230);
    const r = 4.5 + 2.5 * k;
    ctx.save();
    // halo doux + anneau laiton qui respire : bien visibles, sans cacher la saleté restante
    ctx.beginPath();
    for (const c of this.restantes) { ctx.moveTo(c.x + r + 3, c.y); ctx.arc(c.x, c.y, r + 3, 0, Math.PI * 2); }
    ctx.fillStyle = `rgba(255, 221, 120, ${.07 + .09 * k})`;
    ctx.fill();
    ctx.beginPath();
    for (const c of this.restantes) { ctx.moveTo(c.x + r, c.y); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); }
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(240, 186, 60, ${.3 + .45 * k})`;
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // Bruitage de l'outil en main (0.16.0) : volume plein du toucher au lever du doigt, sur l'objet ou non, même
  // immobile ; seule la texture change un peu quand l'outil nettoie vraiment.
  majSon(temps) {
    const g = this.geste;
    if (!g) return;
    const e = g.etatSon ?? { surObjet: true, nettoie: false };
    const nettoie = e.nettoie && temps - this.dernierTravail < 200;
    g.intensiteSon = intensiteSon({ doigtPose: true });
    g.textureSon = textureSon({ doigtPose: true, surObjet: e.surObjet, nettoie });
    if (g.son === "pschitt") {
      if (!this.dernierPschitt || temps - this.dernierPschitt > 230) {
        this.o.audio.pschitt(g.palier, 1);
        this.dernierPschitt = temps;
      }
    } else {
      this.o.audio.tenir(g.son, g.palier);
      this.o.audio.texturer(g.textureSon === 1);
    }
  }

  // Après une modification extérieure (chargement de sauvegarde, etc.)
  rafraichir() {
    this.couche?.reconstruire();
    this.demander();
  }

  dimensionner(force = false) {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    const densite = this.qualite === "reduite" ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const l = Math.round(width * densite), h = Math.round(height * densite);
    if (force || this.canvas.width !== l || this.canvas.height !== h) {
      this.terminerGeste();
      this.canvas.width = l;
      this.canvas.height = h;
    }
    this.demander();
  }

  demander() {
    clearTimeout(this.minuterie); this.minuterie = 0;
    if (!this.image) this.image = requestAnimationFrame(t => this.peindre(t));
  }

  // Prochaine image dans ms millisecondes (animation lente, sans réveiller l'écran à 60 i/s)
  demanderDans(ms) {
    if (this.image || this.minuterie) return;
    this.minuterie = setTimeout(() => { this.minuterie = 0; this.demander(); }, ms);
  }

  briller() {
    this.brillance = { debut: performance.now() };
    const b = this.surface.silhouette.boite;
    this.particules.etincelles((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 18, Math.min(120, (b.x1 - b.x0) / 2));
    this.demander();
  }

  peindre(temps) {
    this.image = 0;
    if (!this.surface) return;
    const pas = this.dernierTemps ? limite((temps - this.dernierTemps) / 16.67, .25, 4) : 1;
    if (this.geste && this.dernierTemps) this.mesurerFps(temps - this.dernierTemps);
    this.dernierTemps = temps;
    const ctx = this.ctx;
    ctx.setTransform(this.canvas.width / W, 0, 0, this.canvas.height / H, 0, 0);
    const debutRendu = performance.now();
    ctx.drawImage(fondObjet(this.surface.id, this.o.decor?.() ?? [], this.surface.rare), 0, 0, W, H);
    this.couche.dessiner(ctx);

    let encore = false;
    if (this.brillance) {
      const t = (performance.now() - this.brillance.debut) / 1100;
      if (t < 1) {
        ctx.save();
        ctx.clip(cheminObjet(this.surface.id), "evenodd");
        ctx.globalCompositeOperation = "lighter";
        const x = -120 + t * 640;
        const gr = ctx.createLinearGradient(x - 70, 0, x + 70, 60);
        gr.addColorStop(0, "rgba(255,255,255,0)");
        gr.addColorStop(.5, "rgba(255,250,225,.55)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        encore = true;
      } else this.brillance = null;
    }

    if (this.eau.vivante) {
      // la zone que le jet vient de balayer brille (film d'eau), dans la silhouette de l'objet
      ctx.save();
      ctx.clip(cheminObjet(this.surface.id), "evenodd");
      this.eau.dessinerTrainee(ctx);
      ctx.restore();
      this.eau.dessiner(ctx, pas);
      encore = true;
    }
    if (this.particules.vivantes) {
      this.particules.dessiner(ctx, pas);
      encore = true;
    }
    // 0.15.1 : zones dorées seules à animer (doigt levé, rien d'autre ne bouge) : ~15 i/s suffisent (batterie)
    const pulsation = this.dessinerRestantes(ctx, temps);

    if (this.curseur && this.o.peutJouer()) {
      const outil = this.geste?.trait.outil ?? this.o.outil();
      const palier = this.o.palier();
      const art = this.geste?.trait.article ?? this.o.article();
      const idOutil = this.geste?.instrument ?? this.o.instrument?.();
      const jet = instrument(idOutil)?.jet ?? (outil === "rincer" && !idOutil ? "fort" : null);
      const doigt = this.curseur;
      const c = this.impact(doigt, outil);
      ctx.beginPath();
      ctx.arc(c.x, c.y, art.rayon, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,253,243,.9)";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = "rgba(41,78,67,.85)";
      ctx.lineWidth = 1;
      ctx.stroke();
      if (outil === "rincer" && jet) {
        // 0.11.0 : la buse est juste au-dessus du doigt (le pistolet dépasse en dessous, à droite) : le jet est long
        // et bien visible jusqu'au point d'impact, au lieu d'un petit « pschitt » caché sous le doigt.
        const buse = { x: doigt.x + 7, y: Math.max(c.y + 8, doigt.y - 10) };
        const angle = Math.atan2(c.y - buse.y, c.x - buse.x) || -Math.PI / 2;
        const bout = 34 + palier * 3; // bout de la lance dans le dessin du pistolet (repère local : x = bout, y = -8)
        const prise = { x: buse.x - Math.cos(angle) * bout + Math.sin(angle) * -8, y: buse.y - Math.sin(angle) * bout - Math.cos(angle) * -8 };
        if (this.geste) {
          dessinerJet(ctx, buse, c, temps, palier, this.qualite, art.rayon);
          const sale = this.dernierTravail && temps - this.dernierTravailImage < 200 ? COULEURS_SALETE[this.surface.props.salete]?.tache : null;
          this.eau.emettre({ ...c, ox: buse.x, oy: buse.y }, palier, pas, (x, y) => this.surface.silhouette.dans(x, y), sale, sale ? .01 : 0, art.rayon);
          if (temps - this.dernierVibre > 140) { this.dernierVibre = temps; this.o.vibrer?.(10 + palier * 4); }
          encore = true;
        }
        if (jet === "doux") dessinerInstrument(ctx, idOutil, palier, buse.x + 4, buse.y + 16, .9, angle + Math.PI / 2 + .5);
        else dessinerInstrument(ctx, idOutil ?? "haute-pression", palier, prise.x, prise.y, 1, angle);
      } else {
        const x = limite(c.x + 24, 27, W - 27);
        const y = limite(c.y - 25, 28, H - 29);
        const vib = this.geste && outil === "frotter" ? Math.sin(temps / 30) * (1.5 + palier) : 0;
        dessinerInstrument(ctx, idOutil, palier, x + vib, y, .9 + palier * .06, -.24);
      }
    }

    if (this.geste && temps - this.derniereMesure > 110) {
      this.derniereMesure = temps;
      this.progres();
    }
    // son (0.15.0) : continu tant que le doigt TOUCHE l'écran, même immobile ou hors de l'objet ; coupé au lever
    this.majSon(temps);
    this.dureeRendu = performance.now() - debutRendu;
    if (encore || this.geste) this.demander();
    else if (pulsation) this.demanderDans(IMAGE_PULSATION_MS);
  }

  mesurerFps(dt) {
    this.mesuresFps.push(dt);
    if (this.mesuresFps.length >= 90) {
      const moyenne = this.mesuresFps.reduce((a, b) => a + b, 0) / this.mesuresFps.length;
      this.mesuresFps = [];
      this.dernierFps = Math.round(1000 / moyenne);
      if (this.o.qualiteAuto() && moyenne > 26 && this.qualite !== "reduite") {
        this.regler({ qualite: "reduite" });
        this.o.onQualiteReduite?.();
      }
    }
  }

  progres() {
    const m = mesurer(this.surface);
    for (const [etape, ok] of Object.entries(m.etapes)) {
      if (ok && !this.etapesValidees[etape] && this.surface.props.etapes.includes(etape)) this.o.onEtape?.(etape, m);
      this.etapesValidees[etape] = ok;
    }
    this.majRestantes(m);
    this.o.onProgres(m);
    return m;
  }

  position(e, rect) {
    return {
      x: limite((e.clientX - rect.left) * W / rect.width, -1, W + 1),
      y: limite((e.clientY - rect.top) * H / rect.height, -1, H + 1)
    };
  }

  // Le doigt tient l'outil ; l'outil agit au point d'impact (décalé vers le haut pour la haute pression, 0.6.0).
  // 0.15.0 : le décalage dépend de l'outil en main (chiffon humide : sous le doigt).
  impact(p, outil = this.geste?.trait.outil ?? this.o.outil()) {
    const art = this.geste?.trait.article ?? this.o.article?.();
    return pointImpact(outil, p.x, p.y, H, art?.decalage);
  }

  appliquer(de, vers) {
    const modifiees = new Set();
    de = de && this.impact(de);
    vers = this.impact(vers);
    const travail = de ? prolonger(this.geste.trait, de, vers, modifiees) : tampon(this.geste.trait, vers.x, vers.y, modifiees);
    if (modifiees.size) {
      this.couche.modifier(modifiees);
      this.etincellesPropres(modifiees, vers);
    }
    return travail;
  }

  etincellesPropres(modifiees, p) {
    const outil = this.geste.trait.outil;
    if (outil !== "frotter" && outil !== "secher") return;
    let propres = 0;
    for (const c of modifiees) {
      if (outil === "frotter" ? (c.initiale > .35 && c.tache < .02) : (c.eau < .01)) propres++;
    }
    if (propres > 6 && Math.random() < .25) this.particules.etincelles(p.x, p.y, 1, 14);
  }

  installer() {
    const cv = this.canvas;
    cv.addEventListener("pointerdown", e => {
      if (!this.o.peutJouer() || this.geste || (e.pointerType === "mouse" && e.button !== 0)) return;
      const rect = cv.getBoundingClientRect();
      if (!rect.width) return;
      e.preventDefault();
      this.o.audio.preparer();
      const p = this.position(e, rect);
      this.commencerGeste(e.pointerId, p);
      try { cv.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ }
      this.travailler(this.appliquer(null, p), p);
      this.majSon(performance.now()); // le bruit démarre dès que le doigt touche (avant la prochaine image)
      this.demander();
    });
    cv.addEventListener("pointermove", e => {
      if (this.geste?.id === e.pointerId) {
        const rect = cv.getBoundingClientRect();
        if (!rect.width) return;
        const points = e.getCoalescedEvents?.() || [];
        const intervalle = Math.max(1, Math.ceil(points.length / 8));
        let travail = 0;
        for (let i = 0; i < points.length; i += intervalle) {
          const p = this.position(points[i], rect);
          travail += this.appliquer(this.geste.dernier, p);
          this.geste.dernier = p;
        }
        const fin = this.position(e, rect);
        travail += this.appliquer(this.geste.dernier, fin);
        this.geste.dernier = fin;
        this.curseur = fin;
        this.travailler(travail, fin);
        this.demander();
      } else if (!this.geste && e.pointerType === "mouse" && this.o.peutJouer()) {
        this.curseur = this.position(e, cv.getBoundingClientRect());
        this.demander();
      }
    });
    const fin = e => {
      if (!this.geste || (e && e.pointerId !== this.geste.id)) return;
      this.terminerGeste();
    };
    cv.addEventListener("pointerup", fin);
    cv.addEventListener("pointercancel", fin);
    cv.addEventListener("lostpointercapture", fin);
    cv.addEventListener("pointerleave", e => {
      if (e.pointerType === "mouse" && !this.geste) { this.curseur = null; this.demander(); }
    });
    window.addEventListener("blur", () => this.terminerGeste());
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.terminerGeste(); });

    cv.addEventListener("keydown", e => {
      const fleches = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!this.o.peutJouer() || this.geste || (e.code !== "Space" && !fleches[e.key])) return;
      e.preventDefault();
      this.curseur ??= { x: W / 2, y: H / 2 };
      if (e.code === "Space") {
        this.o.audio.preparer();
        this.commencerGeste("clavier", this.curseur);
        this.travailler(this.appliquer(null, this.curseur), this.curseur);
        this.terminerGeste(true);
      } else {
        const [dx, dy] = fleches[e.key];
        this.curseur = { x: limite(this.curseur.x + dx * 8, 0, W), y: limite(this.curseur.y + dy * 8, 0, H) };
      }
      this.demander();
    });
    cv.addEventListener("blur", () => { if (!this.geste) { this.curseur = null; this.demander(); } });
  }

  commencerGeste(id, p) {
    const outil = this.o.outil();
    const idOutil = this.o.instrument?.() ?? null;
    const trait = preparerTrait(this.surface, outil, this.o.article());
    this.geste = { id, dernier: p, trait, palier: this.o.palier(), instrument: idOutil,
      son: outil === "produit" && instrument(idOutil)?.son !== "chiffon" ? "pschitt" : (instrument(idOutil)?.son ?? outil) };
    this.curseur = p;
    this.dernierMouvement = performance.now();
    this.o.onDebutGeste?.(trait);
  }

  travailler(travail, doigt) {
    const outil = this.geste.trait.outil;
    const p = this.impact(doigt, outil);
    const maintenant = performance.now();
    const surObjet = this.surface.silhouette.dans(p.x, p.y) || travail > .003;
    const bouge = !this.geste.dernierSon || Math.hypot(p.x - this.geste.dernierSon.x, p.y - this.geste.dernierSon.y) > .6;
    if (bouge) {
      this.dernierMouvement = maintenant;
      this.geste.dernierSon = p;
    }
    this.geste.etatSon = { surObjet, nettoie: travail > .003 };
    if (travail > .003) this.dernierTravail = this.dernierTravailImage = maintenant;
    if (travail > .003 && outil !== "rincer") { // l'eau de la haute pression est gérée par EauHautePression (0.11.0)
      const couleur = COULEURS_SALETE[this.surface.props.salete]?.tache ?? [90, 60, 35];
      this.particules.emettre(this.geste.trait.outil, p.x, p.y, this.geste.trait.article.rayon * .6, travail * (1 + this.geste.palier * .6), couleur);
    }
  }

  terminerGeste(garderCurseur = false) {
    if (!this.geste) return;
    const g = this.geste;
    this.geste = null;
    this.o.audio.arreter();
    if (typeof g.id === "number" && this.canvas.hasPointerCapture?.(g.id)) {
      try { this.canvas.releasePointerCapture(g.id); } catch { /* déjà relâché */ }
    }
    if (!garderCurseur && g.id !== "clavier") this.curseur = null;
    this.progres();
    this.o.onFinGeste?.(g.trait);
    this.demander();
  }
}
