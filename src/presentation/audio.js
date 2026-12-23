// Bruitages synthétisés en direct (WebAudio) : aucun fichier son, aucun droit à payer.
// Le son tenu par outil reprend la dernière version du prototype de Jack (une seule voix
// pendant l'appui, timbre propre à chaque outil) ; les paliers changent la hauteur.
export class Audio {
  constructor() {
    this.actif = true;
    this.volume = .8;
    this.ctx = null;
    this.bruit = null;
    this.maitre = null;
    this.boucle = null;
  }

  // forcer : crée le contexte même si les bruitages sont coupés (la musique d'ambiance, 0.9.0, le partage)
  preparer(forcer = false) {
    if (!this.actif && !forcer) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this.ctx) {
        this.ctx = new Ctx();
        this.maitre = this.ctx.createGain();
        this.maitre.gain.value = this.volume;
        this.maitre.connect(this.ctx.destination);
        this.bruit = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
        const d = this.bruit.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    } catch {
      // le jeu continue sans son
    }
  }

  get pret() {
    return this.actif && this.ctx?.state === "running";
  }

  regler({ actif, volume }) {
    if (actif !== undefined) this.actif = actif;
    if (volume !== undefined) this.volume = volume;
    if (this.maitre) this.maitre.gain.value = this.volume;
    if (!this.actif) this.arreter();
  }

  // 0.5.0 (retour bêta) : l'aspirateur a un vrai moteur, le produit fait « pschitt » (jets courts, voir pschitt()),
  // la brosse sonne en continu tant que le doigt bouge (plus fort sur une tache), le nettoyeur haute pression siffle.
  profil(outil, palier) {
    const k = [1, 1.18, 1.36][palier] ?? 1;
    switch (outil) {
      case "aspirer": return { couches: [
        { type: "bandpass", f: 1100 * k, q: .7, g: .55 },
        { type: "lowpass", f: 320, q: .5, g: .7 }
      ], moteur: { type: "sawtooth", f: 92 * k, g: .09, filtre: 650, vibrato: 5 }, volume: .32 };
      case "frotter": return { couches: [
        { type: "bandpass", f: 1700 * k, q: 1.1, g: .9 },
        { type: "highpass", f: 4200, q: .4, g: .25 }
      ], rythme: 8 + palier * 3, volume: .3 };
      // 0.11.0 (Jack : « ça doit envoyer ») : sifflement aigu + souffle du jet + éclaboussure à l'impact
      // + grondement de la pompe à piston ; plus fort et plus grave aux paliers Pro / Expert.
      case "rincer": return { couches: [
        { type: "highpass", f: 3600, q: .4, g: .5 },
        { type: "bandpass", f: 1700 * k, q: .5, g: .85 },
        { type: "bandpass", f: 650, q: .8, g: .6 },
        { type: "lowpass", f: 200 + palier * 30, q: .7, g: .95 }
      ], moteur: { type: "sawtooth", f: 46 + palier * 4, g: .05, filtre: 260, vibrato: 6 }, rythme: 28, profondeur: .16, volume: .42 };
      case "secher": return { couches: [{ type: "bandpass", f: 1100 * k, q: .65, g: 1 }],
        moteur: { type: "sine", f: 300 * k, g: .05, filtre: 2000, vibrato: 0 }, volume: .2 };
      // 0.15.0 : un bruitage par famille d'outils (on n'entend pas un moteur d'aspirateur en passant le plumeau)
      case "aspirateur-main": return { couches: [
        { type: "bandpass", f: 1500 * k, q: .8, g: .6 },
        { type: "lowpass", f: 420, q: .5, g: .5 }
      ], moteur: { type: "sawtooth", f: 140 * k, g: .07, filtre: 900, vibrato: 7 }, volume: .26 };
      case "plumeau": return { couches: [
        { type: "bandpass", f: 2600 * k, q: .5, g: .7 },
        { type: "highpass", f: 5200, q: .3, g: .25 }
      ], rythme: 5, profondeur: .45, volume: .14 };
      case "souffle": return { couches: [
        { type: "bandpass", f: 900 * k, q: .45, g: .9 },
        { type: "highpass", f: 3000, q: .3, g: .3 }
      ], volume: .2 };
      case "eponge": return { couches: [
        { type: "bandpass", f: 700 * k, q: 1.3, g: .9 },
        { type: "lowpass", f: 300, q: .6, g: .4 }
      ], rythme: 6 + palier * 2, profondeur: .4, volume: .22 };
      case "chiffon": return { couches: [
        { type: "bandpass", f: 1300 * k, q: .7, g: .8 }
      ], rythme: 4, profondeur: .5, volume: .16 };
      case "douche": return { couches: [
        { type: "highpass", f: 2400, q: .3, g: .45 },
        { type: "bandpass", f: 900, q: .5, g: .6 }
      ], rythme: 14, profondeur: .12, volume: .26 };
    }
    return null;
  }

  // Son tenu tant que le doigt TOUCHE l'écran (0.15.0) ; le produit utilise pschitt(). `outil` = bruitage de l'outil
  // en main (aspirer, plumeau, eponge…, voir profil()).
  tenir(outil, palier) {
    if (!this.pret || outil === "produit" || outil === "pschitt") return;
    const cle = `${outil}-${palier}`;
    if (this.boucle?.cle === cle) return;
    this.arreter();
    const a = this.ctx;
    const p = { ...(this.profil(outil, palier) ?? this.profil("frotter", palier)) };
    p.volume *= 1 + palier * .18; // le matériel Pro/Expert s'entend plus puissant
    const t = a.currentTime;
    const sortie = a.createGain();
    const texture = a.createGain();
    const sources = [];
    const noeuds = [sortie, texture];
    sortie.gain.setValueAtTime(0, t);
    sortie.gain.linearRampToValueAtTime(p.volume * .6, t + .04);
    texture.gain.value = 1;
    texture.connect(sortie).connect(this.maitre);
    for (const c of p.couches) {
      const src = a.createBufferSource();
      src.buffer = this.bruit;
      src.loop = true;
      const f = a.createBiquadFilter();
      f.type = c.type; f.frequency.value = c.f; f.Q.value = c.q;
      const gc = a.createGain();
      gc.gain.value = c.g;
      src.connect(f).connect(gc).connect(texture);
      sources.push(src);
      noeuds.push(src, f, gc);
    }
    if (p.moteur) {
      const m = a.createOscillator();
      m.type = p.moteur.type; m.frequency.value = p.moteur.f;
      const fm = a.createBiquadFilter();
      fm.type = "lowpass"; fm.frequency.value = p.moteur.filtre;
      const gm = a.createGain();
      gm.gain.value = p.moteur.g;
      m.connect(fm).connect(gm).connect(sortie);
      sources.push(m);
      noeuds.push(m, fm, gm);
      if (p.moteur.vibrato) {
        const v = a.createOscillator();
        const pv = a.createGain();
        v.frequency.value = p.moteur.vibrato; pv.gain.value = 3;
        v.connect(pv).connect(m.frequency);
        sources.push(v); noeuds.push(v, pv);
      }
    }
    if (p.rythme) {
      const lfo = a.createOscillator();
      const prof = a.createGain();
      lfo.frequency.value = p.rythme;
      prof.gain.value = p.profondeur ?? .3;
      lfo.connect(prof).connect(texture.gain);
      sources.push(lfo);
      noeuds.push(lfo, prof);
    }
    sources[0].onended = () => noeuds.forEach(n => n.disconnect());
    this.boucle = { cle, sources, sortie, volume: p.volume };
    sources.forEach(src => src.start(t, src.buffer ? Math.random() * 1.5 : 0));
  }

  // intensite : 0 = le doigt bouge sans rien nettoyer, 1 = il nettoie (tache, poussière…).
  // Limité à ~30 mises à jour par seconde (les événements tactiles peuvent arriver bien plus vite), et seulement
  // si la cible change : la file d'automatisation WebAudio ne grossit pas pendant un long geste.
  moduler(intensite) {
    if (!this.boucle || !this.ctx) return;
    const cible = this.boucle.volume * (.35 + .65 * Math.min(1, intensite));
    const t = this.ctx.currentTime;
    const b = this.boucle;
    if (b.derniereCible === cible || (b.derniereModulation !== undefined && t - b.derniereModulation < 1 / 30)) return;
    b.derniereModulation = t;
    b.derniereCible = cible;
    b.sortie.gain.cancelScheduledValues(t);
    b.sortie.gain.setTargetAtTime(cible, t, .05);
  }

  // « Pschitt » du pulvérisateur : jet court de bruit aigu. gain < 1 : atténué (doigt hors de l'objet, 0.15.0).
  pschitt(palier = 0, gain = 1) {
    if (!this.pret) return;
    const a = this.ctx;
    const t = a.currentTime;
    const src = a.createBufferSource();
    src.buffer = this.bruit;
    const f = a.createBiquadFilter();
    f.type = "highpass";
    f.frequency.setValueAtTime(2600 + palier * 500, t);
    f.frequency.exponentialRampToValueAtTime(5200 + palier * 600, t + .12);
    const b = a.createBiquadFilter();
    b.type = "peaking"; b.frequency.value = 6000; b.gain.value = 6;
    const g = a.createGain();
    const duree = .16 + palier * .04;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.34 * gain, t + .008);
    g.gain.exponentialRampToValueAtTime(Math.max(.002, .12 * gain), t + duree * .6);
    g.gain.exponentialRampToValueAtTime(.001, t + duree);
    src.connect(f).connect(b).connect(g).connect(this.maitre);
    src.start(t, Math.random() * 1.5);
    src.stop(t + duree + .02);
    src.onended = () => { src.disconnect(); f.disconnect(); b.disconnect(); g.disconnect(); };
  }

  arreter() {
    if (!this.boucle || !this.ctx) return;
    const b = this.boucle;
    this.boucle = null;
    const t = this.ctx.currentTime;
    b.sortie.gain.cancelScheduledValues(t);
    b.sortie.gain.setTargetAtTime(0, t, .015);
    b.sources.forEach(src => src.stop(t + .08));
  }

  note(freq, debut, duree, { type = "sine", volume = .2 } = {}) {
    const a = this.ctx;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, debut);
    g.gain.linearRampToValueAtTime(volume, debut + .01);
    g.gain.exponentialRampToValueAtTime(.001, debut + duree);
    o.connect(g).connect(this.maitre);
    o.start(debut);
    o.stop(debut + duree + .02);
    o.onended = () => { o.disconnect(); g.disconnect(); };
  }

  // Petits sons d'interface.
  jouer(nom) {
    if (!this.pret) return;
    const t = this.ctx.currentTime;
    switch (nom) {
      case "clic": this.note(880, t, .06, { type: "triangle", volume: .08 }); break;
      case "etape": [784, 1175].forEach((f, i) => this.note(f, t + i * .08, .35, { volume: .12 })); break;
      case "propre": [1047, 1319, 1568, 2093].forEach((f, i) => this.note(f, t + i * .07, .5, { type: "triangle", volume: .1 })); break;
      case "piece": [1568, 2093].forEach((f, i) => this.note(f, t + i * .06, .25, { type: "square", volume: .05 })); break;
      case "achat": [523, 659, 784, 1047].forEach((f, i) => this.note(f, t + i * .06, .3, { type: "triangle", volume: .12 })); break;
      case "refus": [392, 311].forEach((f, i) => this.note(f, t + i * .14, .3, { type: "sine", volume: .12 })); break;
      case "succes": [523, 659, 784, 1047, 1319].forEach((f, i) => this.note(f, t + i * .09, .6, { type: "triangle", volume: .11 })); break;
    }
  }
}

// 0.15.0 (retour bêta de Jack : « le bruit doit continuer du moment que le doigt est en contact sur l'écran ») :
// le son ne s'arrête QU'AU LEVER DU DOIGT. Il est plein quand l'outil nettoie, un peu plus bas quand il passe sur
// l'objet sans rien retirer ou reste immobile, et atténué (jamais coupé) hors de l'objet.
export const INTENSITE_SON = { nettoie: 1, surObjet: .6, immobile: .45, dehors: .25 };
export function intensiteSon({ doigtPose, surObjet, nettoie, bouge = true }) {
  if (!doigtPose) return 0;
  if (!surObjet) return INTENSITE_SON.dehors;
  if (nettoie) return INTENSITE_SON.nettoie;
  return bouge ? INTENSITE_SON.surObjet : INTENSITE_SON.immobile;
}

// Vibration facultative (réglage), très courte.
export function vibrer(actif, motif = 12) {
  if (!actif) return;
  try {
    navigator.vibrate?.(motif);
  } catch {
    // non disponible
  }
}
