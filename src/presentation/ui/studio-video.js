// 0.28.1 : « Studio vidéo » (bêta seulement, demande de Jack) : rejouer n'importe quel niveau d'atelier, avec l'objet
// voulu, pour filmer. La partie du studio est une partie NEUVE, en mémoire : app.js bloque la sauvegarde avant de
// l'installer, et la quitter recharge la page, donc la vraie partie revient intacte.
// Module retiré du build Google Play (scripts/build.js) : les joueurs ne l'ont jamais.
import { nouvellePartie, creerObjets, deciderTenace, optionsCommande } from "../../domain/partie.js";
import { creerSurface } from "../../domain/surface.js";
import { OUTILS, MATERIEL, niveauPalier } from "../../domain/outils.js";
import { INSTRUMENTS } from "../../domain/instruments.js";
import { DECORATIONS } from "../../domain/decorations.js";
import { infosNiveau, NIVEAU_MAX, defisOuverts, cleDefi } from "../../domain/boutique.js";
import { IDS_PERMANENTS, IDS_PRESTIGE } from "../../domain/objets.js";
import { graineObjet } from "../../domain/commandes.js";
import { objetsProgramme } from "../../domain/programme.js";
import { t, nomObjet } from "../../domain/i18n.js";

// Commande où un joueur arrive en général à chaque niveau (toujours après les commandes guidées).
const COMMANDE_DU_NIVEAU = [0, 8, 14, 20, 27, 35];

// Partie typique d'un niveau d'atelier : tout son matériel, et de quoi filmer l'agrandissement suivant.
export function partieStudio(niveau, objet = null, reglages = null) {
  const e = nouvellePartie();
  const n = Math.min(NIVEAU_MAX, Math.max(1, Math.round(Number(niveau)) || 1));
  if (reglages) e.reglages = { ...reglages };
  e.boutique = e.boutiqueCommande = e.nouveauxOutilsVus = n;
  e.numero = COMMANDE_DU_NIVEAU[n];
  e.solde = n < NIVEAU_MAX ? infosNiveau(n + 1).prix + 200 : 3000;
  e.stats.livrees = e.stats.acceptees = e.numero;
  for (const o of OUTILS) {
    e.possedes[o] = MATERIEL[o].map((_, i) => i).filter(i => niveauPalier(o, i) <= n);
    e.equipes[o] = e.possedes[o].at(-1);
    e.instruments[o] = INSTRUMENTS[o].filter(i => i.atelier <= n).map(i => i.id);
  }
  e.decorations = DECORATIONS.filter(d => d.niveauMin < n).map(d => d.id);
  for (let k = 0; k < e.numero; k++) for (const id of objetsProgramme(k)) e.collection[id] = { restaurations: 1, meilleure: 100 };
  e.defisVus = defisOuverts(n).map(cleDefi);
  // rien ne doit couper une prise : ni tutoriel, ni question sur les pubs, ni pub imposée
  e.tutoriel.fini = true;
  e.consentementPub = "refuse"; e.sansPub = true;
  if (IDS_PERMANENTS.includes(objet) || IDS_PRESTIGE.includes(objet)) e.objets = [creerSurface(objet, graineObjet(e.numero, 0), true, { niveau: n })];
  else {
    e.tenace = deciderTenace(e, e.numero);
    e.objets = creerObjets(e.numero, e.collection, optionsCommande(e));
  }
  return e;
}

// Ligne des réglages + fenêtre de choix. actif() : le studio est-il ouvert ? filmer(partie) ; quitter().
export function installerStudio({ ancre, ancreAtelier, actif, filmer, quitter, reglages }) {
  if (!ancre || document.getElementById("ligne-studio")) return;
  const el = (balise, props = {}, ...enfants) => { const e = Object.assign(document.createElement(balise), props); e.append(...enfants); return e; };
  const niveau = el("select", { id: "studio-niveau" }), objet = el("select", { id: "studio-objet" });
  const nomNiveau = el("span"), nomObjetChoisi = el("span"), titre = el("span"), note = el("p", { className: "petit-texte" });
  const go = el("button", { type: "button", id: "studio-filmer", className: "bouton petit primaire" });
  const fin = el("button", { type: "button", id: "studio-quitter", className: "bouton petit" });
  const bloc = el("div", { id: "ligne-studio", className: "studio-video" }, el("strong", {}, titre),
    el("label", { className: "ligne-reglage" }, nomNiveau, niveau), el("label", { className: "ligne-reglage" }, nomObjetChoisi, objet),
    note, el("div", { className: "actions" }, fin, go));
  for (let n = 1; n <= NIVEAU_MAX; n++) niveau.append(el("option", { value: String(n) }));
  objet.append(el("option", { value: "" }));
  for (const id of IDS_PERMANENTS) objet.append(el("option", { value: id }));
  const groupe = el("optgroup"); // 0.29.0 : objets du Pack Prestige
  for (const id of IDS_PRESTIGE) groupe.append(el("option", { value: id }));
  if (IDS_PRESTIGE.length) objet.append(groupe);
  // 0.29.0 (Jack : « régresser le niveau de l'atelier à tout moment pour tout bêta testeur ») : 5 boutons sous l'atelier
  const noteAtelier = el("strong"), retour = el("button", { type: "button", id: "beta-retour", className: "bouton petit" });
  const niveaux = el("div", {}, ...[1, 2, 3, 4, 5].map(n => {
    const b = el("button", { type: "button", className: "bouton", textContent: String(n) });
    b.dataset.betaNiveau = n;
    b.addEventListener("click", () => { filmer(partieStudio(n, null, reglages())); textes(); });
    return b;
  }));
  retour.addEventListener("click", quitter);
  ancreAtelier?.after(el("section", { className: "beta-niveaux", id: "beta-niveaux" }, noteAtelier, niveaux, retour));
  const textes = () => {
    titre.textContent = t("studio.titre"); nomNiveau.textContent = t("studio.niveau"); nomObjetChoisi.textContent = t("studio.objet");
    note.textContent = t(actif() ? "studio.note.actif" : "studio.note"); go.textContent = t("studio.filmer"); fin.textContent = t("studio.quitter");
    fin.hidden = retour.hidden = !actif();
    noteAtelier.textContent = t("studio.niveaux"); retour.textContent = t("studio.quitter"); groupe.label = t("studio.prestige");
    for (const o of niveau.options) o.textContent = t("studio.niveau.n", { n: o.value });
    for (const o of objet.options) o.textContent = o.value ? nomObjet(o.value) : t("studio.objet.commande");
  };
  go.addEventListener("click", () => { filmer(partieStudio(niveau.value, objet.value || null, reglages())); textes(); });
  fin.addEventListener("click", quitter);
  ancre.after(bloc);
  textes();
  return textes;
}
