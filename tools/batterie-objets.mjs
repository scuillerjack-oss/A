// Batterie OBJETS (0.30.0) : tous les objets du catalogue (jeu, événements, Prestige) × 5 niveaux de crasse × plusieurs
// graines, avec les vraies règles du jeu. Générique : lit OBJETS, un objet ajouté est donc vérifié tout seul.
//   a) matériel de base seul   b) matériel typique du niveau   c) pires outils (déconseillés) → 100 % et commande acceptée ;
//   d) crasse incrustée de chaque défi : bon matériel → 100 % ; trop faible → finissable, acceptée, reportable ;
//   e) sauvegarde relue en plein nettoyage → même état, et l'objet se finit ;
//   f) toute la saleté est dans l'objet et sous le doigt (doigt gardé dans l'écran), foyers compris ;
//   g) longueur du nettoyage comparée à la médiane du niveau (alerte seulement).
// Usage : node tools/batterie-objets.mjs [--graines=3] [--objets=id1,id2] [--niveaux=1,5]      Code de sortie 1 si échec.
import { OBJETS, IDS_PERMANENTS } from "../src/domain/objets.js";
import { creerSurface, mesurer, tampon, preparerTrait, W, H } from "../src/domain/surface.js";
import { ficheAuNiveau } from "../src/domain/salissures-niveaux.js";
import { OUTILS, pointImpact } from "../src/domain/outils.js";
import { INSTRUMENTS, NIVEAUX_EFFICACITE, efficacite, articleEffectif, kitDepart, meilleurInstrument } from "../src/domain/instruments.js";
import { DEFIS, defisOuverts } from "../src/domain/boutique.js";
import { nouvellePartie, creerObjets, optionsCommande, evaluerCommande, livrer, peutReporter, reporterCommande, commandeSuivante } from "../src/domain/partie.js";
import { enregistrer, charger } from "../src/domain/sauvegarde.js";
import { partieStudio } from "../src/presentation/ui/studio-video.js";
import { balayer, compteur } from "../tests/helpers/robot.js";
import { stockageMemoire } from "../tests/helpers/stockage.js";

const arg = (nom, defaut) => process.argv.find(a => a.startsWith(`--${nom}=`))?.split("=")[1] ?? defaut;
const NUMEROS = [30, 57, 88, 111, 142, 175, 208].slice(0, Number(arg("graines", 3))); // la graine vient du n° de commande
const NIVEAUX = arg("niveaux", "1,2,3,4,5").split(",").map(Number);
const IDS = arg("objets", "") ? arg("objets", "").split(",") : Object.keys(OBJETS);
const PASSES_MAX = 60;
const echecs = [];
let verifications = 0;
const verifier = (cond, message) => { verifications++; if (!cond) echecs.push(message); return Boolean(cond); };

// Partie posée sur UNE commande de cet objet, comme en jeu (même graine, même chemin de sauvegarde).
function partie(id, niveau, numero, tenace = null, materiel = "niveau") {
  const typique = partieStudio(niveau);
  const e = nouvellePartie();
  Object.assign(e, { numero, suite: numero + 1, boutique: niveau, boutiqueCommande: niveau, objetsImposes: [id], tenace });
  e.tutoriel.fini = true;
  if (materiel === "niveau") Object.assign(e, { possedes: typique.possedes, equipes: typique.equipes, instruments: typique.instruments });
  e.objets = creerObjets(numero, e.collection, optionsCommande(e));
  return e;
}

const choisir = {
  base: (outil, matiere) => articleEffectif(outil, 0, meilleurInstrument(kitDepart()[outil], outil, matiere), matiere),
  pire: (outil, matiere) => {
    const pires = [...INSTRUMENTS[outil]].sort((a, b) => NIVEAUX_EFFICACITE.indexOf(efficacite(b.id, matiere)) - NIVEAUX_EFFICACITE.indexOf(efficacite(a.id, matiere)) || a.force - b.force);
    return articleEffectif(outil, 0, pires[0].id, matiere);
  },
  niveau: e => (outil, matiere) => articleEffectif(outil, e.equipes[outil], meilleurInstrument(e.instruments[outil], outil, matiere), matiere)
};

// Nettoie comme un joueur appliqué ; renvoie la longueur de doigt (en largeurs d'écran) et le nombre de passages.
function nettoyer(s, art, etapes = s.props.etapes) {
  const largeur = s.silhouette.boite.x1 - s.silhouette.boite.x0;
  const avant = compteur.lignes;
  let passes = 0;
  for (const outil of etapes) {
    const a = art(outil, s.definition.matiere);
    let n = 0;
    while (!mesurer(s).etapes[outil] && n < PASSES_MAX) { balayer(s, outil, a); n++; }
    passes += n;
  }
  return { longueur: (compteur.lignes - avant) * largeur / W, passes };
}

const mediane = l => { const t = [...l].sort((a, b) => a - b); return t.length ? t[Math.floor(t.length / 2)] : 0; };
const lignes = {};
const notesBasses = [];

for (const id of IDS) {
  const ligne = (lignes[id] = { base: [], niveau: [], pire: [], tenace: 0, note: 100 });
  for (const niveau of NIVEAUX) {
    // foyers de saleté (tous niveaux) dans la silhouette ou au moins à cheval dessus
    const fiche = ficheAuNiveau(id, niveau);
    for (const numero of NUMEROS) {
      const ou = `${id} niv. ${niveau} n° ${numero}`;
      // f) saleté réelle : dans la silhouette, dans l'écran, sous le doigt pour chaque outil de départ
      const e0 = partie(id, niveau, numero);
      const s0 = e0.objets[0];
      verifier(e0.objets.length === 1 && s0.id === id && s0.niveau === niveau, `${ou} : commande mal construite`);
      verifier(s0.cellules.every(c => s0.silhouette.dans(c.x, c.y) && c.x > 0 && c.x < W && c.y > 0 && c.y < H), `${ou} : saleté hors de l’objet`);
      verifier(s0.tachesInitiales > 0 && s0.poussiereInitiale > 0, `${ou} : objet propre au départ`);
      verifier(s0.cellules.filter(c => c.initiale > .05).length > s0.cellules.length * .5, `${ou} : moins de la moitié de l’objet est sale`);

      for (const mode of ["base", "niveau", "pire"]) {
        const e = partie(id, niveau, numero);
        const s = e.objets[0];
        const r = nettoyer(s, mode === "niveau" ? choisir.niveau(e) : choisir[mode]);
        const m = mesurer(s);
        const ev = evaluerCommande(e);
        verifier(m.fini && m.avancement === 100 && !m.limitee, `${ou} [${mode}] : bloqué à ${m.avancement} % (${m.manquantes})`);
        verifier(ev.accepte && !ev.reduite && ev.pieces >= ev.prix, `${ou} [${mode}] : payée ${ev.pieces}/${ev.prix}, acceptée ${ev.accepte}`);
        ligne[mode].push({ niveau, ...r });
        if (mode === "niveau") {
          ligne.note = Math.min(ligne.note, m.note);
          if (ev.etoiles < 3) notesBasses.push(`${ou} : fini à 100 %, note ${m.note}, ${ev.etoiles} étoile(s)`);
          verifier(livrer(e) && commandeSuivante(e) && e.objets.length > 0, `${ou} : livraison ou commande suivante impossible`);
        }
      }
    }

    // d) crasse incrustée de tous les défis ouverts à ce niveau
    const numero = NUMEROS[0];
    for (const d of defisOuverts(niveau)) {
      const ou = `${id} niv. ${niveau} défi ${d.outil} ${d.palier}`;
      if (!OBJETS[id]) continue;
      const tenace = { numero, outil: d.outil, palier: d.palier, objet: id, index: 0 };
      const fort = partie(id, niveau, numero, tenace);
      if (!verifier(fort.objets[0].tenace === d.palier && fort.objets[0].tenaceOutil === d.outil, `${ou} : défi pas posé`)) continue;
      ligne.tenace++;
      nettoyer(fort.objets[0], (o, m) => articleEffectif(o, o === d.outil ? d.palier : 0, meilleurInstrument(kitDepart()[o], o, m), m));
      const mf = mesurer(fort.objets[0]);
      verifier(mf.fini && !mf.limitee && mf.avancement === 100, `${ou} : bon outil, ${mf.avancement} %, limitée ${mf.limitee}`);
      for (let p = 0; p < d.palier; p++) {
        const faible = partie(id, niveau, numero, tenace, "base");
        const reportable = peutReporter(faible);
        nettoyer(faible.objets[0], (o, m) => articleEffectif(o, o === d.outil ? p : 0, meilleurInstrument(kitDepart()[o], o, m), m));
        const m = mesurer(faible.objets[0]), ev = evaluerCommande(faible);
        verifier(m.fini && m.limitee && ev.accepte && ev.pieces > 0 && ev.pieces < ev.prix * 1.01, `${ou} palier ${p} : fini ${m.fini}, limitée ${m.limitee}, acceptée ${ev.accepte}, ${ev.pieces}/${ev.prix}`);
        verifier(reportable && peutReporter(faible) && reporterCommande(faible) && faible.reports.length === 1 && faible.reports[0].objets[0] === id, `${ou} : report impossible`);
        // elle revient, avec son objet et son défi
        for (let k = 0; k < 9 && faible.numero !== numero; k++) { faible.livree = true; commandeSuivante(faible); }
        verifier(faible.numero === numero && faible.objets[0].id === id && faible.objets[0].tenace === d.palier, `${ou} : ne revient pas après un report`);
      }
    }

    // e) sauvegarde relue après chaque étape, au milieu de la suivante
    for (const defi of [null, defisOuverts(niveau).at(-1)].filter((d, i) => i === 0 || d)) {
      const tenace = defi ? { numero, outil: defi.outil, palier: defi.palier, objet: id, index: 0 } : null;
      const st = stockageMemoire();
      let e = partie(id, niveau, numero, tenace, "base");
      const etapes = e.objets[0].props.etapes;
      for (const outil of etapes) {
        const ou = `${id} niv. ${niveau}${defi ? " (défi)" : ""} relecture pendant « ${outil} »`;
        const s = e.objets[0], b = s.silhouette.boite, art = choisir.base(outil, s.definition.matiere);
        const trait = preparerTrait(s, outil, art); // la moitié haute seulement
        for (let y = b.y0; y < (b.y0 + b.y1) / 2; y += 8) for (let x = b.x0; x <= b.x1; x += 4) tampon(trait, x, y);
        enregistrer(st, e);
        const r = charger(st);
        if (!verifier(r.origine === "v2" && r.etat.objets[0]?.id === id && !r.lectureSeule, `${ou} : origine ${r.origine}`)) break;
        const s2 = r.etat.objets[0];
        const ecart = Math.max(...s.cellules.map((c, i) => Math.max(...["poussiere", "tache", "mousse", "eau", "couverture"].map(k => Math.abs(c[k] - s2.cellules[i][k])))));
        const m1 = mesurer(s), m2 = mesurer(s2);
        verifier(ecart <= 1 / 255 + 1e-9, `${ou} : écart ${ecart.toFixed(4)}`);
        verifier(Math.abs(m1.avancement - m2.avancement) <= 2 && Math.abs(m1.note - m2.note) <= 2 && m1.limitee === m2.limitee, `${ou} : ${m1.avancement} % → ${m2.avancement} %, note ${m1.note} → ${m2.note}`);
        verifier(s2.tenace === s.tenace && s2.ordre === s.ordre, `${ou} : défi ou ordre perdu`);
        e = r.etat;
        nettoyer(e.objets[0], choisir.base, [outil]); // on finit l'étape dans la partie relue
        const m = mesurer(e.objets[0]);
        verifier(m.etapes[outil], `${ou} : étape plus finissable après relecture (${Math.floor(m.progression[outil] * 100)} %)`);
      }
      verifier(mesurer(e.objets[0]).fini, `${id} niv. ${niveau}${defi ? " (défi)" : ""} : pas fini après relectures`);
    }

    // f) chaque cellule est atteignable par chaque outil existant, le doigt restant dans l'écran
    const s = creerSurface(id, 4242, true, { niveau });
    if (niveau === 1) for (const outil of OUTILS) for (const i of INSTRUMENTS[outil]) {
      const a = articleEffectif(outil, 0, i.id, s.definition.matiere);
      const ys = Array.from({ length: H + 1 }, (_, y) => pointImpact(outil, 0, y, H, a.decalage).y);
      const rates = s.cellules.filter(c => !ys.some(y => Math.abs(y - c.y) < a.rayon * .35));
      verifier(!rates.length, `${id} / ${i.id} : ${rates.length} cellule(s) hors de portée du doigt`);
    }
    const horsForme = [...fiche.taches, ...fiche.poussiere].filter(([x, y, r]) => !s.cellules.some(c => Math.hypot(c.x - x, c.y - y) < r));
    verifier(!horsForme.length, `${id} niv. ${niveau} : foyer sans effet (hors de l’objet) ${JSON.stringify(horsForme)}`);
  }
}

// g) tableau et objets anormalement longs ou courts (matériel typique du niveau)
const longueur = (id, mode, n) => { const l = lignes[id][mode].filter(x => x.niveau === n).map(x => x.longueur); return l.reduce((a, b) => a + b, 0) / l.length; };
const alertes = [];
const med = Object.fromEntries(["base", "niveau", "pire"].map(mode => [mode, Object.fromEntries(NIVEAUX.map(n => [n, mediane(IDS.map(id => longueur(id, mode, n)))]))]));
const genre = id => (OBJETS[id].prestige ? "Prestige" : OBJETS[id].evenement ? "Événement" : IDS_PERMANENTS.includes(id) ? "jeu" : "?");
console.log(`Longueur de doigt (en largeurs d'écran), matériel typique du niveau ; (base) au niveau ${NIVEAUX.at(-1)}\n`);
console.log("objet".padEnd(16) + "genre".padEnd(11) + "matière".padEnd(11) + NIVEAUX.map(n => `niv.${n}`.padStart(7)).join("") + "   (base)  (pire)  note min  défis");
for (const id of IDS) {
  const v = NIVEAUX.map(n => longueur(id, "niveau", n));
  console.log(id.padEnd(16) + genre(id).padEnd(11) + OBJETS[id].matiere.padEnd(11) + v.map(x => x.toFixed(1).padStart(7)).join("") +
    longueur(id, "base", NIVEAUX.at(-1)).toFixed(1).padStart(9) + longueur(id, "pire", NIVEAUX.at(-1)).toFixed(1).padStart(8) + String(lignes[id].note).padStart(10) + String(lignes[id].tenace).padStart(7));
  if (IDS.length >= 10) NIVEAUX.forEach((n, i) => {
    const k = v[i] / med.niveau[n];
    if (k > 1.8 || k < .5) alertes.push(`${id} niv. ${n} : ${v[i].toFixed(1)} (${k.toFixed(2)} × la médiane ${med.niveau[n].toFixed(1)})`);
  });
}
console.log("MÉDIANE".padEnd(38) + NIVEAUX.map(n => med.niveau[n].toFixed(1).padStart(7)).join("") + med.base[NIVEAUX.at(-1)].toFixed(1).padStart(9) + med.pire[NIVEAUX.at(-1)].toFixed(1).padStart(8));
console.log(`\nALERTES de longueur (> 1,8 × ou < 0,5 × la médiane) : ${alertes.length}`);
alertes.forEach(a => console.log(`  ~ ${a}`));
console.log(`\nFinis à 100 % mais moins de 3 étoiles (matériel du niveau) : ${notesBasses.length}`);
notesBasses.slice(0, 30).forEach(a => console.log(`  ~ ${a}`));
console.log(`\n${IDS.length} objets × ${NIVEAUX.length} niveaux × ${NUMEROS.length} graines, ${DEFIS.length} défis : ${verifications} vérifications, ${echecs.length} échec(s)`);
echecs.slice(0, 80).forEach(m => console.log(`  ÉCHEC ${m}`));
process.exitCode = echecs.length ? 1 : 0;
