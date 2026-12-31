// Pack Prestige (0.29.0) : la fenêtre (offre, puis ambiances et commandes exclusives), la carte du magasin et la section
// de la collection. Ne s'ouvre JAMAIS toute seule : magasin, réglages, écran de fin, collection, bilan (Jack : pas de pop-up).
import { PRESTIGE, AMBIANCES, aPrestige, ambianceDe, nbCommandesPrestige, commandesPrestigeFaites, prochainePrestige, clientPrestige } from "../../domain/prestige.js";
import { IDS_PRESTIGE } from "../../domain/objets.js";
import { t, langue } from "../../domain/i18n.js";
import { fondObjet, definirAmbiance } from "../rendu/etabli.js";

const $ = id => document.getElementById(id);
const el = (balise, props = {}, ...enfants) => { const e = Object.assign(document.createElement(balise), props); e.append(...enfants); return e; };

const apercus = new Map(); // petites images de l'établi, peintes une fois
function apercu(ambiance, etat) {
  if (!apercus.has(ambiance)) {
    const c = el("canvas", { width: 280, height: 210 });
    definirAmbiance(ambiance);
    c.getContext("2d").drawImage(fondObjet("train"), 0, 0, 280, 210);
    definirAmbiance(ambianceDe(etat));
    apercus.set(ambiance, c);
  }
  const copie = el("canvas", { width: 280, height: 210 });
  copie.getContext("2d").drawImage(apercus.get(ambiance), 0, 0);
  return copie;
}

// etat() ; debloquer() : achat (bêta : gratuit) ; choisir(ambiance) ; commencer() : lance la commande ; peutCommencer()
export function installerPrestige({ etat, enVente, debloquer, choisir, commencer, peutCommencer, clic, annoncer }) {
  const visible = () => enVente || aPrestige(etat());
  function remplir() {
    const e = etat(), a = aPrestige(e), total = nbCommandesPrestige();
    const ambiances = el("div", { className: "prestige-ambiances" }, ...AMBIANCES.map(id => {
      const b = el("button", { type: "button", disabled: !a }, apercu(id, e), t(`prestige.ambiance.${id}`));
      b.dataset.ambiance = id;
      if (a) b.setAttribute("aria-pressed", String(ambianceDe(e) === id));
      b.addEventListener("click", () => { choisir(id); remplir(); });
      return b;
    }));
    const contenu = [];
    if (!a) {
      const acheter = el("button", { type: "button", id: "prestige-acheter", className: "bouton primaire", textContent: t("prestige.acheter", { prix: langue() === "en" ? PRESTIGE.prixEn : PRESTIGE.prix }) });
      acheter.addEventListener("click", () => { debloquer(); remplir(); });
      contenu.push(ambiances, el("ul", { className: "prestige-liste" }, ...[
        t("prestige.objets", { commandes: total, objets: IDS_PRESTIGE.length }), t("prestige.pubs"), t("prestige.ambiances")
      ].map(texte => el("li", { textContent: texte }))), el("p", { className: "petit-texte", textContent: t("prestige.libre") }), el("div", { className: "actions" }, acheter));
      if (!PRESTIGE.actif) contenu.push(el("p", { className: "petit-texte", textContent: t("prestige.beta") }));
    } else {
      const k = prochainePrestige(e);
      contenu.push(el("p", { textContent: t("prestige.choisir") }), ambiances, el("p", {}, el("strong", { textContent: t("prestige.progression", { n: commandesPrestigeFaites(e), total }) })));
      if (k === null) contenu.push(el("p", { className: "petit-texte", textContent: t("prestige.toutes") }));
      else if (peutCommencer()) {
        const b = el("button", { type: "button", id: "prestige-commencer", className: "bouton prestige", textContent: t("prestige.commencer", { client: clientPrestige(k) }) });
        b.addEventListener("click", () => { $("prestige").close(); commencer(); });
        contenu.push(el("div", { className: "actions" }, b));
      } else contenu.push(el("p", { className: "petit-texte", textContent: t("prestige.apres") }));
    }
    $("prestige-contenu").replaceChildren(...contenu);
  }
  function ouvrir() {
    if (!visible()) return;
    clic();
    remplir();
    if (!$("prestige").open) $("prestige").showModal();
  }
  // Bouton de la barre du haut, réservé au pack : une touche = ambiance suivante (Classique → Atelier de nuit → Marbre et or)
  $("changer-ambiance").addEventListener("click", () => {
    const suivante = AMBIANCES[(AMBIANCES.indexOf(ambianceDe(etat())) + 1) % AMBIANCES.length];
    choisir(suivante);
    annoncer(t(`prestige.ambiance.${suivante}`));
  });
  $("croix-prestige").addEventListener("click", () => $("prestige").close());
  $("r-prestige").addEventListener("click", () => { $("reglages").close(); ouvrir(); });
  $("fin-prestige").addEventListener("click", () => { $("fin").close(); ouvrir(); });

  return {
    ouvrir,
    maj() { $("changer-ambiance").hidden = !aPrestige(etat()); $("ligne-prestige").hidden = $("fin-prestige").hidden = !visible(); if ($("prestige").open) remplir(); },
    carteMagasin() {
      if (!visible()) return [];
      const b = el("button", { type: "button", className: "carte-prestige", id: "magasin-prestige" }, el("i", { className: "etoile", textContent: "✦", ariaHidden: "true" }),
        el("span", {}, el("strong", { textContent: t("prestige.titre") }), t(aPrestige(etat()) ? "prestige.magasin.a" : "prestige.magasin")));
      b.addEventListener("click", ouvrir);
      return [b];
    },
    // carte(id, arrivee) : même carte que la collection principale
    onglet(carte) {
      if (!visible() || !IDS_PRESTIGE.length) return [];
      const connus = IDS_PRESTIGE.filter(id => etat().collection[id]).length;
      return [{ cle: "prestige", nom: "✦ Prestige", n: connus, total: IDS_PRESTIGE.length, contenu: () => this.sectionCollection(carte) }];
    },
    sectionCollection(carte) {
      const e = etat();
      const entete = el("div", { className: "collection-prestige" }, el("p", { textContent: t("prestige.collection.aide") }));
      return [entete, ...IDS_PRESTIGE.map((id, i) => {
        const c = carte(id, aPrestige(e) ? t("prestige.arrive.n", { n: Math.floor(i / PRESTIGE.objetsParCommande) + 1 }) : t("prestige.arrive"));
        c.classList.add("objet-prestige");
        return c;
      })];
    }
  };
}
