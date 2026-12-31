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

  // 0.16.0 (retour bêta de Jack : « bricolé ») : sons retravaillés, plus riches et plus vrais.
  //  couches : bruits filtrés ; moteur : oscillateurs (fondamentale + harmoniques, montée en régime au démarrage) ;
  //  rythme : va-et-vient de la texture (brosse, éponge…) ; volume : niveau CONSTANT tant que le doigt est posé.
  profil(outil, palier) {
    const k = [1, 1.18, 1.36][palier] ?? 1;
    switch (outil) {
      // aspirateur : moteur grave + sifflement de turbine + souffle d'air aspiré, montée en régime (.35 s)
      case "aspirer": return { couches: [
        { type: "bandpass", f: 950 * k, q: .6, g: .5 },
        { type: "lowpass", f: 280, q: .6, g: .75 },
        { type: "highpass", f: 5200, q: .3, g: .08 }
      ], moteur: { type: "sawtooth", f: 98 * k, g: .07, filtre: 900, vibrato: 3.2, harmoniques: [[2.01, .45], [3.02, .2]],
        sifflement: { f: 2350 * k, g: .018 }, montee: .35 }, volume: .46, eclat: 1500 };
      // brosse : poils qui grattent, va-et-vient régulier (≈ 4,5 allers-retours par seconde) et grain fin
      case "frotter": return { couches: [
        { type: "bandpass", f: 2600 * k, q: .9, g: .8 },
        { type: "bandpass", f: 5200, q: .7, g: .35 },
        { type: "lowpass", f: 520, q: .5, g: .18 }
      ], rythme: 4.4 + palier * .6, profondeur: .55, grain: 23, volume: .3, eclat: 3000 };
      // haute pression : sifflement aigu + souffle du jet + éclaboussure + grondement de la pompe à piston
      case "rincer": return { couches: [
        { type: "highpass", f: 3600, q: .4, g: .5 },
        { type: "bandpass", f: 1700 * k, q: .5, g: .85 },
        { type: "bandpass", f: 650, q: .8, g: .6 },
        { type: "lowpass", f: 200 + palier * 30, q: .7, g: .95 }
      ], moteur: { type: "sawtooth", f: 46 + palier * 4, g: .055, filtre: 260, vibrato: 6, harmoniques: [[2, .35]], montee: .2 },
        rythme: 28, profondeur: .14, volume: .44, eclat: 2200 };
      // sèche-cheveux : souffle chaud et doux (graves arrondis), petit ronronnement de moteur
      case "secher": return { couches: [
        { type: "bandpass", f: 720 * k, q: .55, g: .95 },
        { type: "lowpass", f: 1400, q: .4, g: .55 },
        { type: "highpass", f: 4200, q: .3, g: .06 }
      ], moteur: { type: "triangle", f: 210 * k, g: .03, filtre: 700, vibrato: 4, harmoniques: [[2, .3]], montee: .25 }, volume: .32, eclat: 1100 };
      // 0.15.0 : un bruitage par famille d'outils (on n'entend pas un moteur d'aspirateur en passant le plumeau)
      // 0.17.0 : aspirateur à main plus aigu que l'aspirateur à tapis (petit moteur, turbine qui siffle plus haut)
      case "aspirateur-main": return { couches: [
        { type: "bandpass", f: 2200 * k, q: .8, g: .6 },
        { type: "lowpass", f: 600, q: .5, g: .3 }
      ], moteur: { type: "sawtooth", f: 150 * k, g: .06, filtre: 1100, vibrato: 5, harmoniques: [[2.02, .35]],
        sifflement: { f: 3800 * k, g: .014 }, montee: .25 }, volume: .36, eclat: 1900 };
      case "plumeau": return { couches: [
        { type: "bandpass", f: 2600 * k, q: .5, g: .7 },
        { type: "highpass", f: 5200, q: .3, g: .25 }
      ], rythme: 3.6, profondeur: .5, volume: .17, eclat: 3200 };
      case "souffle": return { couches: [
        { type: "bandpass", f: 900 * k, q: .45, g: .9 },
        { type: "highpass", f: 3000, q: .3, g: .3 }
      ], volume: .22, eclat: 1400 };
      case "eponge": return { couches: [
        { type: "bandpass", f: 700 * k, q: 1.3, g: .9 },
        { type: "lowpass", f: 300, q: .6, g: .4 }
      ], rythme: 3.8 + palier, profondeur: .45, grain: 14, volume: .24, eclat: 1000 };
      case "chiffon": return { couches: [
        { type: "bandpass", f: 1300 * k, q: .7, g: .8 }
      ], rythme: 3.4, profondeur: .5, volume: .19, eclat: 1800 };
      // 0.17.0 (retour bêta de Jack : la douchette « ressemble énormément au jet haute pression ») : pomme de douche à
      // faible pression : un bruissement doux et feutré (graves arrondis, pluie fine à peine audible), une lente houle,
      // AUCUN sifflement aigu ni pompe. Deux fois moins fort que la haute pression.
      case "douche": return { couches: [
        { type: "lowpass", f: 1500, q: .3, g: .8 },
        { type: "bandpass", f: 3600, q: .5, g: .16 }
      ], rythme: .7, profondeur: .1, volume: .19, eclat: 900 };
      // 0.17.0 : un bruitage PROPRE à chaque outil d'une même catégorie (voir docs/V1-cahier, « Réalisé 0.17.0 »)
      // soufflette : air comprimé, sifflement d'air aigu et continu
      case "soufflette": return { couches: [
        { type: "highpass", f: 2600, q: .5, g: .8 },
        { type: "bandpass", f: 5200, q: .7, g: .4 }
      ], volume: .26, eclat: 5000 };
      // ventilateur : souffle grave et large, ronron lent du moteur, battement des pales
      case "ventilateur": return { couches: [
        { type: "lowpass", f: 420, q: .4, g: .9 },
        { type: "bandpass", f: 800, q: .4, g: .3 }
      ], moteur: { type: "triangle", f: 55, g: .02, filtre: 300, harmoniques: [[2, .4]], montee: .6 },
        rythme: 11, profondeur: .2, volume: .26, eclat: 800 };
      // brosse vapeur : chuintement de vapeur aigu + petit gargouillis grave
      case "vapeur": return { couches: [
        { type: "highpass", f: 4500, q: .3, g: .6 },
        { type: "bandpass", f: 300, q: 2, g: .5 }
      ], rythme: 6.5, profondeur: .3, volume: .24, eclat: 4000 };
      // petite brosse : poils fins, plus aigus et plus rapides que la grosse brosse, plus discrets
      case "brosse-fine": return { couches: [
        { type: "bandpass", f: 4200, q: 1.1, g: .8 },
        { type: "highpass", f: 7000, q: .3, g: .25 }
      ], rythme: 7.5 + palier, profondeur: .5, grain: 31, volume: .2, eclat: 5000 };
      // paille de fer : grattement métallique rêche (résonances serrées), crissant
      case "paille": return { couches: [
        { type: "bandpass", f: 3300, q: 3, g: .9 },
        { type: "bandpass", f: 6200, q: 2, g: .4 },
        { type: "highpass", f: 8000, q: .3, g: .2 }
      ], rythme: 5.2, profondeur: .6, grain: 41, volume: .26, eclat: 6000 };
      // chiffon microfibre : glissement soyeux, lent
      case "microfibre": return { couches: [
        { type: "bandpass", f: 1900, q: .5, g: .7 }
      ], rythme: 2.8, profondeur: .35, volume: .16, eclat: 2400 };
      // chiffon humide : frottement mouillé, « squish » grave
      case "chiffon-humide": return { couches: [
        { type: "bandpass", f: 480, q: 1.6, g: .9 },
        { type: "bandpass", f: 1400, q: .9, g: .35 }
      ], rythme: 3, profondeur: .55, grain: 11, volume: .22, eclat: 700 };
      // serviette : éponge épaisse, frottement sourd et lent
      case "serviette": return { couches: [
        { type: "lowpass", f: 700, q: .4, g: .8 },
        { type: "bandpass", f: 1200, q: .6, g: .3 }
      ], rythme: 2.2, profondeur: .45, volume: .18, eclat: 900 };
      // chamoisine : peau qui couine un peu sur le verre (résonance étroite), va-et-vient marqué
      case "chamoisine": return { couches: [
        { type: "bandpass", f: 2400, q: 4, g: .9 },
        { type: "bandpass", f: 900, q: 1, g: .3 }
      ], rythme: 3.6, profondeur: .5, volume: .17, eclat: 2400 };
      // mousse active : aérosol continu + crépitement de la mousse
      case "aerosol": return { couches: [
        { type: "highpass", f: 3800, q: .4, g: .7 },
        { type: "bandpass", f: 7000, q: .8, g: .3 }
      ], rythme: 9, profondeur: .25, grain: 37, volume: .22, eclat: 6000 };
      // produit métaux : pâte à polir, frottement granuleux
      case "pate": return { couches: [
        { type: "bandpass", f: 1900, q: 1.1, g: .7 },
        { type: "highpass", f: 4800, q: .3, g: .3 }
      ], rythme: 3.2, profondeur: .55, grain: 19, volume: .22, eclat: 3000 };
      // 0.25.0 : rouleau adhésif : petits « scratch » de papier collant
      case "rouleau": return { couches: [
        { type: "bandpass", f: 3000, q: 1.4, g: .8 },
        { type: "highpass", f: 6500, q: .4, g: .35 }
      ], rythme: 6, profondeur: .6, grain: 27, volume: .2, eclat: 4500 };
      // aspirateur d'atelier : gros moteur grave et souffle puissant
      case "aspirateur-atelier": return { couches: [
        { type: "lowpass", f: 900, q: .5, g: .95 },
        { type: "bandpass", f: 1500 * k, q: .6, g: .5 }
      ], moteur: { type: "sawtooth", f: 72 * k, g: .07, filtre: 700, vibrato: 4, harmoniques: [[2.01, .4]],
        sifflement: { f: 2100 * k, g: .01 }, montee: .4 }, volume: .38, eclat: 1500 };
      // brosse rotative : moteur de visseuse et poils qui battent très vite
      case "brosse-rotative": return { couches: [
        { type: "bandpass", f: 3000 * k, q: .9, g: .7 },
        { type: "bandpass", f: 1200, q: .8, g: .35 }
      ], moteur: { type: "sawtooth", f: 118 * k, g: .05, filtre: 1300, vibrato: 7, harmoniques: [[2, .4]], montee: .15 },
        rythme: 15, profondeur: .35, volume: .3, eclat: 3400 };
      // éponge et seau : gros « floc » mouillé et lent
      case "eponge-seau": return { couches: [
        { type: "bandpass", f: 380, q: 1.2, g: .9 },
        { type: "bandpass", f: 2300, q: .6, g: .3 }
      ], rythme: 2.1, profondeur: .5, grain: 9, volume: .24, eclat: 900 };
      // buse rotative : jet d'eau haché par la rotation
      case "buse-rotative": return { couches: [
        { type: "highpass", f: 2800, q: .4, g: .55 },
        { type: "bandpass", f: 1250 * k, q: .6, g: .9 }
      ], moteur: { type: "sawtooth", f: 58 + palier * 4, g: .04, filtre: 300, vibrato: 5, harmoniques: [[2, .3]], montee: .2 },
        rythme: 9, profondeur: .4, volume: .32, eclat: 2400 };
      // canon à air chaud : souffle plus grave et plus fort que le sèche-cheveux
      case "air-chaud": return { couches: [
        { type: "lowpass", f: 760 * k, q: .5, g: 1 },
        { type: "bandpass", f: 2000, q: .5, g: .3 }
      ], moteur: { type: "sawtooth", f: 96 * k, g: .035, filtre: 500, vibrato: 3, harmoniques: [[2, .35]], montee: .35 }, volume: .36, eclat: 1300 };
      // lampe chauffante : bourdonnement électrique doux, presque silencieuse
      case "lampe-chauffante": return { couches: [
        { type: "lowpass", f: 320, q: .5, g: .6 }
      ], moteur: { type: "triangle", f: 100, g: .05, filtre: 420, harmoniques: [[2, .4], [3, .15]], montee: .5 }, volume: .2, eclat: 700 };
      // cire : frottement cireux, doux et grave
      // 0.28.0 : savon noir : pâte qui glisse et mousse, grave et onctueux
      case "savon-noir": return { couches: [
        { type: "bandpass", f: 520, q: 1.1, g: .8 },
        { type: "bandpass", f: 2900, q: .6, g: .22 }
      ], rythme: 2.7, profondeur: .5, grain: 9, volume: .21, eclat: 1100 };
      // coton-tige géant : petits frottements feutrés et rapides
      case "coton-tige": return { couches: [
        { type: "bandpass", f: 2700, q: 1.6, g: .6 },
        { type: "lowpass", f: 600, q: .5, g: .35 }
      ], rythme: 9, profondeur: .6, grain: 23, volume: .17, eclat: 3200 };
      case "cire": return { couches: [
        { type: "bandpass", f: 650, q: .9, g: .8 },
        { type: "lowpass", f: 300, q: .5, g: .3 }
      ], rythme: 2.4, profondeur: .5, volume: .2, eclat: 900 };
    }
    return null;
  }

  // Son tenu tant que le doigt TOUCHE l'écran (0.15.0) ; le produit utilise pschitt(). `outil` = bruitage de l'outil
  // en main (aspirer, plumeau, eponge…, voir profil()). 0.16.0 : volume PLEIN et constant du toucher au lever du doigt
  // (« bouton appuyé = bruit », sur l'objet ou non, immobile ou non) ; seule une légère couleur de texture change quand
  // l'outil nettoie vraiment (voir texturer()). Une seule voix par geste : jamais de coupure ni de relance.
  tenir(outil, palier) {
    if (!this.pret || outil === "produit" || estImpulsion(outil)) return;
    const cle = `${outil}-${palier}`;
    if (this.boucle?.cle === cle) return;
    this.arreter();
    const a = this.ctx;
    const p = { ...(this.profil(outil, palier) ?? this.profil("frotter", palier)) };
    p.volume *= 1 + palier * .18; // le matériel Pro/Expert s'entend plus puissant
    const t = a.currentTime;
    const sortie = a.createGain();
    const texture = a.createGain();
    // légère couleur « ça travaille » : un peu plus de mordant dans les aigus quand l'outil retire de la saleté
    const eclat = a.createBiquadFilter();
    eclat.type = "peaking"; eclat.frequency.value = p.eclat ?? 2000; eclat.Q.value = .8; eclat.gain.value = 0;
    const sources = [];
    const noeuds = [sortie, texture, eclat];
    sortie.gain.setValueAtTime(0, t);
    sortie.gain.linearRampToValueAtTime(p.volume, t + .03); // attaque franche, puis niveau constant
    texture.gain.value = 1;
    texture.connect(eclat).connect(sortie).connect(this.maitre);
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
      const m = p.moteur;
      const fm = a.createBiquadFilter();
      fm.type = "lowpass"; fm.frequency.value = m.filtre;
      fm.connect(eclat);
      noeuds.push(fm);
      const montee = m.montee ?? 0;
      // fondamentale + harmoniques légèrement désaccordées : un vrai moteur, pas un bip
      for (const [mult, gain] of [[1, 1], ...(m.harmoniques ?? [])]) {
        const o = a.createOscillator();
        o.type = m.type;
        const f = m.f * mult;
        if (montee) { o.frequency.setValueAtTime(f * .55, t); o.frequency.exponentialRampToValueAtTime(f, t + montee); }
        else o.frequency.value = f;
        const g = a.createGain();
        g.gain.value = m.g * gain;
        o.connect(g).connect(fm);
        sources.push(o); noeuds.push(o, g);
        if (m.vibrato) {
          const v = a.createOscillator();
          const pv = a.createGain();
          v.frequency.value = m.vibrato; pv.gain.value = 1.6 * mult;
          v.connect(pv).connect(o.frequency);
          sources.push(v); noeuds.push(v, pv);
        }
      }
      if (m.sifflement) { // turbine
        const s = a.createOscillator();
        s.type = "sine";
        if (montee) { s.frequency.setValueAtTime(m.sifflement.f * .5, t); s.frequency.exponentialRampToValueAtTime(m.sifflement.f, t + montee * 1.4); }
        else s.frequency.value = m.sifflement.f;
        const gs = a.createGain();
        gs.gain.value = m.sifflement.g;
        s.connect(gs).connect(sortie);
        sources.push(s); noeuds.push(s, gs);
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
    if (p.grain) { // grain fin des poils, par-dessus le va-et-vient
      const lfo = a.createOscillator();
      const prof = a.createGain();
      lfo.type = "triangle"; lfo.frequency.value = p.grain;
      prof.gain.value = .12;
      lfo.connect(prof).connect(texture.gain);
      sources.push(lfo); noeuds.push(lfo, prof);
    }
    sources[0].onended = () => noeuds.forEach(n => n.disconnect());
    this.boucle = { cle, sources, sortie, eclat, volume: p.volume };
    sources.forEach(src => src.start(t, src.buffer ? Math.random() * 1.5 : 0));
  }

  // 0.16.0 : le VOLUME ne bouge plus pendant le geste ; seule la texture s'éclaircit un peu (+3 dB vers les aigus)
  // quand l'outil nettoie vraiment. Limité à ~30 mises à jour par seconde, et seulement si la cible change.
  texturer(nettoie) {
    if (!this.boucle || !this.ctx) return;
    const cible = nettoie ? 3 : 0;
    const t = this.ctx.currentTime;
    const b = this.boucle;
    if (b.derniereCible === cible || (b.derniereModulation !== undefined && t - b.derniereModulation < 1 / 30)) return;
    b.derniereModulation = t;
    b.derniereCible = cible;
    b.eclat.gain.cancelScheduledValues(t);
    b.eclat.gain.setTargetAtTime(cible, t, .08);
  }
  // compatibilité (anciens appels) : l'intensité ne règle plus que la texture
  moduler(intensite) { this.texturer(intensite >= 1); }

  // « Pschitt » du pulvérisateur : jet court de bruit aigu (0.16.0 : même force partout, sur l'objet ou non).
  // 0.17.0 : `variante` (IMPULSIONS) : chaque flacon a son propre bruit (pompe du savon, gâchette du dégraissant…).
  pschitt(palier = 0, gain = 1, variante = "pschitt") {
    if (!this.pret) return;
    const v = IMPULSIONS[variante] ?? IMPULSIONS.pschitt;
    const a = this.ctx;
    const t = a.currentTime;
    const src = a.createBufferSource();
    src.buffer = this.bruit;
    const f = a.createBiquadFilter();
    f.type = v.type;
    if (v.q) f.Q.value = v.q;
    f.frequency.setValueAtTime(v.f0 + palier * 500, t);
    f.frequency.exponentialRampToValueAtTime(v.f1 + palier * 600, t + .12);
    const b = a.createBiquadFilter();
    b.type = "peaking"; b.frequency.value = v.pic; b.gain.value = 6;
    const g = a.createGain();
    const duree = v.duree + palier * .04;
    gain *= v.gain / .34;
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
    b.sortie.gain.setTargetAtTime(0, t, .025); // relâché : extinction courte et douce (pas de clic)
    b.sources.forEach(src => src.stop(t + .14));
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
      // 0.16.0 : montée de l'évolution de l'atelier (≈ 1,4 s) : arpège qui accélère + souffle qui enfle, puis
      // « succes » au flash blanc
      case "evolution": {
        for (let i = 0; i < 14; i++) {
          const debut = t + 1.42 * (1 - Math.pow(1 - i / 14, 1.5));
          this.note(330 * Math.pow(2, i / 6), debut, .22, { type: "triangle", volume: .045 + i * .004 });
        }
        const src = this.ctx.createBufferSource();
        src.buffer = this.bruit;
        const f = this.ctx.createBiquadFilter();
        f.type = "bandpass"; f.Q.value = .9;
        f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(4200, t + 1.45);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + 1.4); g.gain.exponentialRampToValueAtTime(.001, t + 1.75);
        src.connect(f).connect(g).connect(this.maitre);
        src.start(t, Math.random()); src.stop(t + 1.8);
        src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
        break;
      }
      case "succes": [523, 659, 784, 1047, 1319].forEach((f, i) => this.note(f, t + i * .09, .6, { type: "triangle", volume: .11 })); break;
    }
  }
}

// 0.17.0 : bruits courts répétés tant que le doigt est posé (produits en flacon), un par outil.
//  type / f0 → f1 : filtre et balayage ; duree (s) ; gain ; pic : fréquence mise en avant ; periode (ms) entre deux.
export const IMPULSIONS = {
  pschitt: { type: "highpass", f0: 2600, f1: 5200, duree: .16, gain: .34, pic: 6000, periode: 230 }, // shampoing (vaporisateur)
  pompe: { type: "bandpass", q: 1.2, f0: 1100, f1: 650, duree: .13, gain: .24, pic: 900, periode: 340 }, // savon : pompe doseuse
  gachette: { type: "highpass", f0: 1800, f1: 4200, duree: .22, gain: .38, pic: 3500, periode: 270 }, // dégraissant : gâchette
  brumisateur: { type: "highpass", f0: 5000, f1: 7500, duree: .28, gain: .22, pic: 8000, periode: 300 } // anticalcaire : brume fine
};
export const estImpulsion = son => Object.hasOwn(IMPULSIONS, son);

// 0.15.0 puis 0.16.0 (retour bêta de Jack : « bouton appuyé = bruit, même si tu aspires rien ») : tant que le doigt
// est posé, le bruit est à VOLUME PLEIN, sur l'objet ou non, immobile ou non. Il ne s'arrête qu'au lever du doigt.
// `texture` (0 ou 1) : légère couleur du son quand l'outil retire vraiment de la saleté (pas un changement de volume).
export const INTENSITE_SON = { pose: 1, leve: 0 };
export function intensiteSon({ doigtPose }) {
  return doigtPose ? INTENSITE_SON.pose : INTENSITE_SON.leve;
}
export function textureSon({ doigtPose, surObjet, nettoie }) {
  return doigtPose && surObjet && nettoie ? 1 : 0;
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
