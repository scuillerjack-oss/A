// Traduction (0.9.0) : français et anglais. Module pur, sans DOM, testable sous Node.
//  - langueDuTelephone(langues) : français si la langue du téléphone est le français, anglais sinon ;
//  - definirLangue(l) / langue() : langue en cours ; t(cle, params) : texte de l'interface ;
//  - nomObjet(id), histoireObjet(id), nomMatiere(m), nomEtape(o), aideEtape(o), nomArticle(o, i), effetArticle(o, i),
//    nomPalier(i), nomNiveau(n), texteNiveau(n), nomAmelioration(id), effetAmelioration(id), nomDecoration(id),
//    texteMission(m), traduireProbleme(texte) : textes des données du jeu dans la langue en cours.
// En français, les données sont lues dans leurs fiches (source unique) ; en anglais, dans DONNEES_EN.
import { FR } from "./textes-fr.js";
import { EN, DONNEES_EN } from "./textes-en.js";
import { OBJETS } from "./objets.js";
import { MATIERES } from "./matieres.js";
import { ETAPES, MATERIEL, PALIERS } from "./outils.js";
import { infosNiveau } from "./boutique.js";
import { PB_ETAPES } from "./surface.js";
import { amelioration } from "./atelier.js";
import { decoration } from "./decorations.js";
import { instrument } from "./instruments.js";
import { FR_OUTILS, EN_OUTILS, FORMES_FR, INSTRUMENTS_EN } from "./textes-outils.js";
import { FR_V016, EN_V016 } from "./textes-v016.js";

// 0.15.0 : textes des outils par matière
Object.assign(FR, FR_OUTILS);
Object.assign(EN, EN_OUTILS);
// 0.16.0 : après les outils (quelques clés réécrites volontairement)
Object.assign(FR, FR_V016);
Object.assign(EN, EN_V016);

export const LANGUES = ["fr", "en"];
export const DICTIONNAIRES = { fr: FR, en: EN };
let courante = "fr";

// langues : navigator.languages (ou [navigator.language]). La première langue reconnue décide.
export function langueDuTelephone(langues = []) {
  const liste = (Array.isArray(langues) ? langues : [langues]).filter(l => typeof l === "string" && l);
  if (!liste.length) return "fr";
  return liste[0].toLowerCase().startsWith("fr") ? "fr" : "en";
}

// choix : "fr", "en" ou "auto" / null (= langue du téléphone).
export function langueEffective(choix, langues) {
  return LANGUES.includes(choix) ? choix : langueDuTelephone(langues);
}

export function definirLangue(l) {
  courante = LANGUES.includes(l) ? l : "fr";
  return courante;
}
export const langue = () => courante;

// 0.25.1 : espaces insécables du français (« nouvel objet ! » ne se coupe plus juste avant le « ! »).
export const insecable = s => (courante === "fr" ? s.replace(/ (?=[!?:;»%])/g, "\u00a0").replace(/« /g, "«\u00a0") : s);

export function t(cle, params = {}) {
  const v = DICTIONNAIRES[courante][cle] ?? FR[cle];
  if (v === undefined) return cle;
  if (typeof v === "function") return insecable(v(params));
  return insecable(v.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? String(params[k]) : m)));
}

const en = () => courante === "en";

export const nomObjet = id => (en() && DONNEES_EN.objets[id]?.[0]) || OBJETS[id]?.nom || id;
// 0.25.1 : dans une phrase, seule la 1re lettre baisse (« pull de Noël », « Persian rug » en anglais)
export const nomObjetPhrase = id => { const s = nomObjet(id); return en() ? s : s.charAt(0).toLowerCase() + s.slice(1); };
export const histoireObjet = id => (en() && DONNEES_EN.objets[id]?.[1]) || insecable(OBJETS[id]?.histoire ?? "");
export const nomMatiere = m => (en() && DONNEES_EN.matieres[m]) || MATIERES[m]?.nom || m;
export const nomEtape = o => (en() && DONNEES_EN.etapes[o]?.[0]) || ETAPES[o]?.nom || o;
export const aideEtape = o => (en() && DONNEES_EN.etapes[o]?.[1]) || insecable(ETAPES[o]?.aide ?? "");
export const nomArticle = (o, i) => (en() && DONNEES_EN.materiel[o]?.[i]?.[0]) || MATERIEL[o]?.[i]?.nom || "";
export const effetArticle = (o, i) => (en() && DONNEES_EN.materiel[o]?.[i]?.[1]) || insecable(MATERIEL[o]?.[i]?.effet ?? "");
export const nomPalier = i => (en() && DONNEES_EN.paliers[i]) || PALIERS[i] || "";
export const nomNiveau = n => (en() && DONNEES_EN.niveaux[infosNiveau(n).niveau]?.[0]) || infosNiveau(n).nom;
// 0.16.0 : nom du niveau dans une phrase (« Améliorer la cabane », « Upgrade the shack »)
export const nomNiveauPhrase = n => { const s = nomNiveau(n); return s.charAt(0).toLowerCase() + s.slice(1); };
export const texteNiveau = n => (en() && DONNEES_EN.niveaux[infosNiveau(n).niveau]?.[1]) || insecable(infosNiveau(n).texte);
export const nomAmelioration = id => (en() && DONNEES_EN.ameliorations[id]?.[0]) || insecable(amelioration(id)?.nom ?? id);
export const effetAmelioration = id => (en() && DONNEES_EN.ameliorations[id]?.[1]) || insecable(amelioration(id)?.effet ?? "");
export const nomDecoration = id => (en() && DONNEES_EN.decorations[id]) || insecable(decoration(id)?.nom ?? id);

// Mission du jour : texte refait à partir de son type (le texte enregistré dans la sauvegarde reste en secours).
export function texteMission(m) {
  if (m.type === "matiere" && m.matiere) return t("mission.matiere", { matiere: nomMatiere(m.matiere).toLowerCase() });
  if (["etoiles", "objets", "commandes", "ordre"].includes(m.type)) return t(`mission.${m.type}`);
  return m.texte;
}

// Problèmes relevés par mesurer() (surface.js, textes français enregistrés dans le bilan) → langue en cours.
const PROBLEMES = {
  "Poussière ou débris encore visibles": "pb.poussiere",
  "Quelques taches oubliées": "pb.oubliees",
  "Crasse incrustée : brosse trop faible": "pb.incrustee",
  "Résidus de produit": "pb.produit",
  "Encore humide": "pb.humide",
  "Petites marques (outil déconseillé)": "pb.marques"
};
export function traduireProbleme(texte) {
  if (PROBLEMES[texte]) return t(PROBLEMES[texte]);
  const m = /^Taches en (haut|bas) à (droite|gauche)$/.exec(texte);
  if (texte.startsWith(PB_ETAPES)) return t("pb.etapes", { etapes: texte.slice(PB_ETAPES.length).split(", ").map(nomEtape).join(", ") });
  if (m) return t("pb.taches", { vertical: t(`pb.${m[1]}`), horizontal: t(`pb.${m[2]}`) });
  return texte;
}

// 0.15.0 : outils par matière (instruments.js)
export const nomInstrument = id => (en() && INSTRUMENTS_EN[id]?.[0]) || instrument(id)?.nom || id;
export const effetInstrument = id => (en() && INSTRUMENTS_EN[id]?.[1]) || insecable(instrument(id)?.effet ?? "");
// « le plumeau » / « de plumeau » (anglais : « the feather duster » / « feather duster »)
export const instrumentLe = id => (en() ? `the ${nomInstrument(id).toLowerCase()}` : FORMES_FR[id]?.[0] ?? nomInstrument(id));
export const instrumentDe = id => (en() ? nomInstrument(id).toLowerCase() : FORMES_FR[id]?.[1] ?? nomInstrument(id));
export const matiereAvecArticle = m => t(`mat.${m}`);
