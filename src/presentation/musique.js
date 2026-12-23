// Musique d'ambiance ORIGINALE (0.9.0), générée en direct par WebAudio : aucun fichier, aucune licence.
// Trois ambiances « atelier cosy » qui changent avec le niveau de l'atelier :
//  - cabane (niveau 1) : guitare pincée douce sur nappe chaude, lent ;
//  - boutique (niveaux 2-3) : piano électrique « lo-fi » balancé, balais légers ;
//  - enseigne (niveaux 4-5) : plus lumineux, petite basse ronde et balais.
// La partition est composée mesure par mesure (fonctions pures, testables sous Node) à partir d'une graine :
// elle varie sans jamais se répéter à l'identique pendant de longues minutes, toujours dans la même tonalité douce.
// Volume et interrupteur séparés des bruitages ; coupée quand l'appli passe en arrière-plan (app.js).

// Petit générateur pseudo-aléatoire (même principe que src/domain/util.js, recopié pour rester autonome).
function hasard(graine) {
  let s = (graine >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Accords en demi-tons depuis la tonique ; mélodie dans la gamme pentatonique (jamais de fausse note sur ces accords).
export const AMBIANCES = {
  cabane: {
    tonique: 48, tempo: 70, swing: 0, densite: .38, voixMelodie: "guitare", basse: false, balais: false,
    accords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]],
    gamme: [0, 2, 4, 7, 9]
  },
  boutique: {
    tonique: 53, tempo: 80, swing: .16, densite: .42, voixMelodie: "piano", basse: false, balais: true,
    accords: [[2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 7, 11], [-3, 0, 4, 7]],
    gamme: [0, 2, 4, 7, 9]
  },
  enseigne: {
    tonique: 55, tempo: 90, swing: .1, densite: .5, voixMelodie: "cloche", basse: true, balais: true,
    accords: [[0, 4, 7, 11], [4, 7, 11, 14], [5, 9, 12, 16], [7, 11, 14, 17]],
    gamme: [0, 2, 4, 7, 9]
  }
};

export const ambiancePour = niveau => (niveau <= 1 ? "cabane" : niveau <= 3 ? "boutique" : "enseigne");

export const midiVersHz = m => 440 * Math.pow(2, (m - 69) / 12);

// Composition d'une mesure (4 temps) : liste de notes { temps (en temps), duree (en temps), midi, voix, force }.
export function composerMesure(nom, index, graine = 1) {
  const a = AMBIANCES[nom] ?? AMBIANCES.cabane;
  const rand = hasard(graine * 7919 + index * 104729 + nom.length * 31);
  const accord = a.accords[Math.floor(index / 2) % a.accords.length];
  const notes = [];
  // nappe : l'accord tenu sur toute la mesure (renouvelée toutes les 2 mesures, avec l'accord)
  if (index % 2 === 0) for (const d of accord) notes.push({ temps: 0, duree: 8, midi: a.tonique + d, voix: "nappe", force: .5 });
  // basse ronde : tonique de l'accord sur les temps 1 et 3
  if (a.basse) for (const temps of [0, 2]) notes.push({ temps, duree: 1.5, midi: a.tonique - 12 + accord[0], voix: "basse", force: .7 });
  // balais : contretemps très doux
  if (a.balais) for (let k = 0; k < 4; k++) notes.push({ temps: k + .5 + a.swing * .5, duree: .1, midi: 0, voix: "balais", force: .3 + rand() * .2 });
  // mélodie : marche aléatoire dans la pentatonique, sur une grille de croches, avec des silences (respiration)
  const echelle = [];
  for (const o of [12, 24]) for (const d of a.gamme) echelle.push(a.tonique + o + d);
  let pos = Math.floor(rand() * echelle.length);
  const repos = index % 4 === 3; // une mesure sur 4 presque silencieuse
  for (let croche = 0; croche < 8; croche++) {
    if (rand() > (repos ? a.densite * .3 : a.densite)) continue;
    pos = Math.max(0, Math.min(echelle.length - 1, pos + Math.round((rand() - .5) * 4)));
    const temps = croche / 2 + (croche % 2 ? a.swing * .5 : 0);
    notes.push({ temps, duree: rand() < .3 ? 1.5 : .75, midi: echelle[pos], voix: a.voixMelodie, force: .55 + rand() * .35 });
  }
  return notes;
}

// ---------- Lecture WebAudio ----------
export class Musique {
  // contexte : fonction qui renvoie l'AudioContext partagé avec les bruitages (ou null)
  constructor(contexte) {
    this.contexte = contexte;
    this.actif = true;
    this.volume = .5;
    this.ambiance = "cabane";
    this.enCours = false;
    this.suspendue = false;
    this.minuterie = null;
    this.mesure = 0;
    this.prochaine = 0; // heure (ctx) de la prochaine mesure
    this.sortie = null;
    this.graine = Math.floor(Math.random() * 1e6);
    this.bruit = null;
  }

  regler({ actif, volume }) {
    if (volume !== undefined) this.volume = volume;
    if (actif !== undefined) this.actif = actif;
    if (this.sortie && this.ctx) this.sortie.gain.setTargetAtTime(this.gainCible(), this.ctx.currentTime, .3);
    if (!this.actif) this.arreter();
  }

  gainCible() {
    return this.actif && !this.suspendue ? this.volume * .32 : 0;
  }

  get ctx() {
    return this.contexte?.() ?? null;
  }

  preparerSortie() {
    const ctx = this.ctx;
    if (!ctx || this.sortie) return Boolean(this.sortie);
    // chaîne : sortie → filtre doux → destination, + petit écho chaud (délai filtré)
    this.sortie = ctx.createGain();
    this.sortie.gain.value = 0;
    const filtre = ctx.createBiquadFilter();
    filtre.type = "lowpass"; filtre.frequency.value = 3200;
    const delai = ctx.createDelay(1);
    delai.delayTime.value = .36;
    const retour = ctx.createGain(); retour.gain.value = .22;
    const filtreEcho = ctx.createBiquadFilter(); filtreEcho.type = "lowpass"; filtreEcho.frequency.value = 1400;
    this.sortie.connect(filtre);
    filtre.connect(ctx.destination);
    filtre.connect(delai); delai.connect(filtreEcho); filtreEcho.connect(retour); retour.connect(delai);
    retour.connect(ctx.destination);
    this.bruit = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .2), ctx.sampleRate);
    const d = this.bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }

  // Lance (ou change) l'ambiance du niveau d'atelier ; le changement se fait à la mesure suivante.
  jouer(niveau) {
    this.ambiance = ambiancePour(niveau);
    if (!this.actif || this.suspendue) return;
    const ctx = this.ctx;
    // contexte encore suspendu (premier appui, retour d'arrière-plan) : on relance quand il a vraiment repris
    if (ctx && ctx.state === "suspended" && ctx.resume && !this.attente) {
      this.attente = true;
      ctx.resume().then(() => { this.attente = false; this.jouer(niveau); }, () => { this.attente = false; });
      return;
    }
    if (!ctx || ctx.state !== "running" || !this.preparerSortie()) return;
    this.sortie.gain.setTargetAtTime(this.gainCible(), ctx.currentTime, 1.2);
    if (this.enCours) return;
    this.enCours = true;
    this.prochaine = ctx.currentTime + .15;
    this.planifier();
    this.minuterie = setInterval(() => this.planifier(), 250);
  }

  // Planifie les mesures qui commencent dans la prochaine seconde et demie.
  planifier() {
    const ctx = this.ctx;
    if (!ctx || !this.enCours) return;
    while (this.prochaine < ctx.currentTime + 1.5) {
      const a = AMBIANCES[this.ambiance];
      const temps = 60 / a.tempo;
      for (const n of composerMesure(this.ambiance, this.mesure, this.graine)) this.note(n, this.prochaine + n.temps * temps, n.duree * temps);
      this.prochaine += 4 * temps;
      this.mesure++;
    }
  }

  note({ midi, voix, force }, debut, duree) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.connect(this.sortie);
    const env = g.gain;
    env.setValueAtTime(0, debut);
    const f = midiVersHz(midi);
    const osc = (type, freq, cible = g) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.connect(cible); return o; };
    let sources = [];
    let fin = debut + duree;
    if (voix === "nappe") {
      const filtre = ctx.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 900; filtre.connect(g);
      sources = [osc("triangle", f, filtre), osc("sine", f * 1.004, filtre)];
      env.linearRampToValueAtTime(.05 * force, debut + 1.6);
      env.setValueAtTime(.05 * force, fin);
      env.linearRampToValueAtTime(0, fin + 1.8);
      fin += 1.9;
    } else if (voix === "guitare") {
      const filtre = ctx.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 2200; filtre.connect(g);
      sources = [osc("triangle", f, filtre), osc("sawtooth", f, filtre)];
      sources[1].detune.value = 4;
      env.linearRampToValueAtTime(.16 * force, debut + .008);
      env.exponentialRampToValueAtTime(.001, debut + 1.1);
      fin = debut + 1.15;
    } else if (voix === "piano" || voix === "cloche") {
      // piano électrique : modulation de fréquence qui s'éteint (attaque brillante, corps rond)
      const porteuse = osc("sine", f);
      const mod = ctx.createOscillator(); mod.frequency.value = f * (voix === "cloche" ? 3.5 : 2);
      const prof = ctx.createGain();
      prof.gain.setValueAtTime(f * (voix === "cloche" ? 1.2 : .9), debut);
      prof.gain.exponentialRampToValueAtTime(1, debut + .6);
      mod.connect(prof); prof.connect(porteuse.frequency);
      sources = [porteuse, mod];
      env.linearRampToValueAtTime(.14 * force, debut + .01);
      env.exponentialRampToValueAtTime(.001, debut + Math.max(.9, duree + .6));
      fin = debut + Math.max(.95, duree + .65);
    } else if (voix === "basse") {
      sources = [osc("sine", f)];
      env.linearRampToValueAtTime(.2 * force, debut + .02);
      env.exponentialRampToValueAtTime(.001, debut + duree);
    } else if (voix === "balais") {
      const s = ctx.createBufferSource(); s.buffer = this.bruit;
      const filtre = ctx.createBiquadFilter(); filtre.type = "highpass"; filtre.frequency.value = 6500;
      s.connect(filtre); filtre.connect(g);
      sources = [s];
      env.linearRampToValueAtTime(.035 * force, debut + .005);
      env.exponentialRampToValueAtTime(.001, debut + .12);
      fin = debut + .14;
    }
    for (const s of sources) { s.start(debut); s.stop(fin + .05); }
  }

  arreter() {
    clearInterval(this.minuterie);
    this.minuterie = null;
    this.enCours = false;
    if (this.sortie && this.ctx) this.sortie.gain.setTargetAtTime(0, this.ctx.currentTime, .05);
  }

  // Arrière-plan : on coupe tout (plus aucune note planifiée) ; au retour, on reprend l'ambiance en cours.
  suspendre() {
    this.suspendue = true;
    this.arreter();
  }

  reprendre(niveau) {
    this.suspendue = false;
    this.jouer(niveau);
  }

  // Retour au premier plan (0.9.1, relecture) : on sort TOUJOURS de l'état « suspendue », même musique coupée
  // (sinon, réactivée plus tard dans les réglages, elle ne jouait plus) ; elle ne redémarre que si elle est activée.
  revenir(niveau) {
    this.suspendue = false;
    if (this.actif) this.jouer(niveau);
  }
}
