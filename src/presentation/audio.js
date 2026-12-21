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

  preparer() {
    if (!this.actif) return;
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

  profil(outil, palier) {
    const k = [1, 1.25, 1.5][palier] ?? 1;
    switch (outil) {
      case "aspirer": return { type: "lowpass", coupe: 380 * k, ton: 80 * k, volume: .22 };
      case "produit": return { type: "highpass", coupe: 2250 * k, ton: 0, volume: .2 };
      case "frotter": return { type: "bandpass", coupe: 1000 * k, ton: 0, volume: .3, rythme: 11 + palier * 3 };
      case "rincer": return { type: "bandpass", coupe: palier === 1 ? 380 : 620 / k, ton: 0, volume: .26, rythme: palier === 1 ? 0 : 4 };
      case "secher": return { type: "bandpass", coupe: 1100 * k, ton: 300 * k, volume: .19 };
    }
    return null;
  }

  // Son tenu tant que l'outil travaille sur l'objet.
  tenir(outil, palier) {
    if (!this.pret) return;
    const cle = `${outil}-${palier}`;
    if (this.boucle?.cle === cle) return;
    this.arreter();
    const a = this.ctx;
    const p = this.profil(outil, palier);
    const t = a.currentTime;
    const source = a.createBufferSource();
    const filtre = a.createBiquadFilter();
    const texture = a.createGain();
    const sortie = a.createGain();
    const sources = [source];
    const noeuds = [source, filtre, texture, sortie];
    source.buffer = this.bruit;
    source.loop = true;
    filtre.type = p.type;
    filtre.frequency.value = p.coupe;
    filtre.Q.value = outil === "frotter" ? 1.15 : .65;
    texture.gain.value = p.rythme ? .62 : 1;
    sortie.gain.setValueAtTime(0, t);
    sortie.gain.linearRampToValueAtTime(p.volume, t + .035);
    source.connect(filtre).connect(texture).connect(sortie).connect(this.maitre);
    if (p.ton) {
      const moteur = a.createOscillator();
      const niveau = a.createGain();
      moteur.type = outil === "aspirer" ? "triangle" : "sine";
      moteur.frequency.value = p.ton;
      niveau.gain.value = outil === "aspirer" ? .16 : .055;
      moteur.connect(niveau).connect(sortie);
      sources.push(moteur);
      noeuds.push(moteur, niveau);
    }
    if (p.rythme) {
      const lfo = a.createOscillator();
      const prof = a.createGain();
      lfo.frequency.value = p.rythme;
      prof.gain.value = .32;
      lfo.connect(prof).connect(texture.gain);
      sources.push(lfo);
      noeuds.push(lfo, prof);
    }
    source.onended = () => noeuds.forEach(n => n.disconnect());
    this.boucle = { cle, sources, sortie };
    sources.forEach(s => s.start(t, s === source ? Math.random() * 1.5 : 0));
  }

  arreter() {
    if (!this.boucle || !this.ctx) return;
    const b = this.boucle;
    this.boucle = null;
    const t = this.ctx.currentTime;
    b.sortie.gain.cancelScheduledValues(t);
    b.sortie.gain.setTargetAtTime(0, t, .012);
    b.sources.forEach(s => s.stop(t + .07));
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

// Vibration facultative (réglage), très courte.
export function vibrer(actif, motif = 12) {
  if (!actif) return;
  try {
    navigator.vibrate?.(motif);
  } catch {
    // non disponible
  }
}
