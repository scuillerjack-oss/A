// Mode « tournage » (0.10.0) : CACHÉ, réservé au générateur de vidéos publicitaires (tools/videos/).
// Activé seulement par ?tournage=1 sur le site / l'APK de bêta ; ce fichier est RETIRÉ du build Google Play
// (scripts/build.js) et app.js ne le charge jamais quand les outils de bêta sont désactivés.
// Ce mode ne change aucune règle : il prépare une scène avec les vraies fonctions du jeu (objet, niveau de saleté,
// matériel), masque l'interface superflue et ajoute un calque de montage (textes, doigt, avant/après, carte de fin).
// Il ne touche JAMAIS à la sauvegarde du joueur (sauvegarde bloquée en lecture seule dès l'activation).
// Les bruitages ne sont pas joués en direct : chaque appel est noté avec l'heure du jeu, pour être rejoué hors ligne
// par le générateur (tools/videos/bande-son.html) avec les MÊMES synthés que le jeu.
import { creerSurface, mesurer, preparerTrait, tampon, W, H } from "../../domain/surface.js";
import { article } from "../../domain/outils.js";
import { OBJETS } from "../../domain/objets.js";

const STYLE = `
body.tournage #bulle, body.tournage .barre, body.tournage #indice, body.tournage #jeu .actions, body.tournage #etapes,
body.tournage #objets, body.tournage #alerte, body.tournage #pub-test, body.tournage #compteur-fps,
body.tournage #rue .actions, body.tournage #rue-suivant, body.tournage #rue-decorations,
body.tournage #rue .bourse { display: none !important; }
body.tournage { overflow: hidden; }
body.tournage #jeu .zone-jeu { padding-top: var(--tournage-haut, 128px); }
body.tournage #rue { padding-top: 150px; }
body.tournage #app { transform-origin: 50% 45%; will-change: transform; }
#tournage-calque { position: fixed; inset: 0; pointer-events: none; z-index: 9999; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
#tournage-calque .t-texte { position: absolute; left: 5%; right: 5%; text-align: center; color: #fffdf3; font-weight: 900;
  line-height: 1.12; letter-spacing: .01em; text-shadow: 0 2px 0 #3a2414, 0 0 14px rgba(0,0,0,.65);
  -webkit-text-stroke: 1.2px #3a2414; paint-order: stroke fill; transition: none; }
#tournage-calque .t-haut { top: 6.5%; font-size: 27px; }
#tournage-calque .t-bas { bottom: 9%; font-size: 25px; }
#tournage-calque .t-centre { top: 40%; font-size: 46px; color: #ffe27a; }
#tournage-calque .t-bandeau { background: rgba(43,28,17,.82); border-radius: 16px; padding: 10px 14px; -webkit-text-stroke: 0; text-shadow: none; }
#tournage-doigt { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, rgba(255,255,255,.75), rgba(255,255,255,.35) 60%, rgba(255,255,255,.1));
  border: 2px solid rgba(255,255,255,.85); box-shadow: 0 2px 8px rgba(0,0,0,.35); display: none; }
#tournage-doigt.appui { transform: scale(.82); }
#tournage-flash { position: absolute; inset: 0; background: #fffbe8; opacity: 0; }
#tournage-avant { position: absolute; display: none; overflow: hidden; }
#tournage-avant img { position: absolute; left: 0; top: 0; }
#tournage-ligne { position: absolute; width: 4px; margin-left: -2px; background: #fffdf3; box-shadow: 0 0 10px rgba(0,0,0,.5); display: none; }
#tournage-calque .t-etiquette { position: absolute; padding: 4px 10px; border-radius: 10px; font-weight: 900; font-size: 15px;
  color: #fffdf3; background: rgba(43,28,17,.8); letter-spacing: .06em; }
#tournage-fin { position: absolute; inset: 0; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  background: radial-gradient(circle at 50% 40%, #6b4527, #2b1c11 75%); color: #fffdf3; text-align: center; }
#tournage-fin img { width: 150px; height: 150px; border-radius: 34px; box-shadow: 0 8px 24px rgba(0,0,0,.45); }
#tournage-fin .logo { font-family: Georgia, "Times New Roman", serif; font-size: 58px; font-weight: 700; }
#tournage-fin .logo span { color: #e9b341; }
#tournage-fin .appel { font-size: 24px; font-weight: 800; background: #2f7a5f; padding: 12px 22px; border-radius: 999px; box-shadow: 0 4px 0 #1d4d3c; }
#tournage-fin .petit { font-size: 15px; opacity: .8; max-width: 80%; }
`;

// Les cinq gestes du jeu : on balaie la boîte de l'objet avec les VRAIES règles (tampon), sans écran.
function balayer(surface, outil, palier, fraction = 1, pas = 8) {
  const b = surface.silhouette.boite;
  const trait = preparerTrait(surface, outil, article(outil, palier));
  const xMax = b.x0 + (b.x1 - b.x0) * fraction;
  for (let y = b.y0; y <= b.y1; y += pas) for (let x = b.x0; x <= xMax; x += pas) tampon(trait, x, y);
}

export function installerTournage(jeu) {
  // jeu : { etat(), scene, audio, musique, changerVue(v), choisirObjet(i, enregistrer), choisirOutil(o, son),
  //         bloquerSauvegarde(), $ }
  const { scene, audio, musique, $ } = jeu;
  jeu.bloquerSauvegarde();
  const etat = jeu.etat();
  etat.reglages.musique = false;     // aucune musique en direct (elle est rendue hors ligne par le générateur)
  etat.reglages.vibration = false;
  etat.reglages.qualite = "haute";   // l'horloge du tournage est simulée : jamais de baisse de qualité automatique
  etat.tutoriel.fini = true;
  etat.tutoriel.astuces = ["incrustee", "agrandir", "missions", "pression"];
  etat.consentementPub = "refuse"; etat.refusPub = true; // aucune fenêtre de consentement, aucune pub
  musique.regler({ actif: false });
  scene.regler({ qualite: "haute" });

  // Netteté : le jeu limite la densité du canvas à 2 ; ici on dessine à la densité réelle de l'écran simulé.
  scene.dimensionner = function (force = false) {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    const densite = window.devicePixelRatio || 1;
    const l = Math.round(width * densite), h = Math.round(height * densite);
    if (force || this.canvas.width !== l || this.canvas.height !== h) {
      this.terminerGeste(); this.canvas.width = l; this.canvas.height = h;
    }
    this.demander();
  };

  // Journal des bruitages (heure du jeu en ms) : rejoué hors ligne avec les synthés du jeu.
  const journal = [];
  audio.preparer = () => {};
  for (const m of ["tenir", "moduler", "pschitt", "arreter", "jouer"]) {
    const original = audio[m].bind(audio);
    audio[m] = (...args) => { journal.push({ t: performance.now(), m, args }); return original(...args); };
  }

  document.body.classList.add("tournage");
  const style = document.createElement("style");
  style.textContent = STYLE;
  document.head.append(style);
  const calque = document.createElement("div");
  calque.id = "tournage-calque";
  calque.innerHTML = `<div id="tournage-avant"><img alt=""></div><div id="tournage-ligne"></div><div id="tournage-doigt"></div>
    <div id="tournage-fin"><img src="icons/icon-512.png" alt=""><div class="logo">À neuf<span>&nbsp;!</span></div>
    <div class="appel"></div><div class="petit"></div></div><div id="tournage-flash"></div>`;
  document.body.append(calque);
  const textes = {};
  const app = $("app");
  const rectSurface = () => $("surface").getBoundingClientRect();

  const api = {
    version: 1,
    // Prépare une scène : un objet, son niveau de saleté (1 à 5 = niveau d'atelier), le matériel, le décor.
    preparer({ objet, niveau = 1, atelier = niveau, paliers = {}, ameliorations = [], numero = 12, graine = 1 }) {
      const e = jeu.etat();
      e.boutique = atelier; e.boutiqueCommande = atelier; e.numero = numero; e.livree = false; e.tenace = null;
      e.atelier = ameliorations;
      for (const [o, p] of Object.entries(paliers)) {
        e.equipes[o] = p;
        if (!e.possedes[o].includes(p)) e.possedes[o].push(p);
      }
      e.objets = [creerSurface(objet, graine, true, { niveau })];
      e.actif = 0;
      jeu.changerVue("jeu");
      scene.dimensionner(true);
      const s = e.objets[0];
      return { etapes: s.props.etapes, boite: s.silhouette.boite };
    },
    // Avance une étape hors caméra (fraction de la largeur de l'objet), avec les vraies règles de nettoyage.
    avancer(outil, fraction = 1) {
      const e = jeu.etat();
      const s = e.objets[e.actif];
      for (let k = 0; k < 40; k++) {
        balayer(s, outil, e.equipes[outil], fraction);
        if (fraction < 1 || mesurer(s).etapes[outil]) break;
      }
      jeu.choisirObjet(e.actif, false);
      return mesurer(s).pourcentage;
    },
    outil(o) { jeu.choisirOutil(o, false); },
    mesure() { const e = jeu.etat(); const m = mesurer(e.objets[e.actif]); return { pourcentage: m.pourcentage, fini: m.fini, etapes: m.etapes }; },
    boite() { const e = jeu.etat(); return e.objets[e.actif].silhouette.boite; },
    // conversion coordonnées du jeu (400 × 300) → écran (CSS px), en tenant compte du zoom du montage
    versEcran(x, y) { const r = rectSurface(); return [r.left + x * r.width / W, r.top + y * r.height / H]; },
    briller() { scene.briller(); },
    zoom(k = 1, dx = 0, dy = 0) { app.style.transform = k === 1 && !dx && !dy ? "" : `translate(${dx}px, ${dy}px) scale(${k})`; },
    texte(id, html, classe = "t-haut", opacite = 1) {
      let el = textes[id];
      if (!el) { el = textes[id] = document.createElement("div"); calque.append(el); }
      el.className = `t-texte ${classe}`;
      el.innerHTML = html;
      el.style.opacity = opacite;
      el.style.transform = `scale(${.85 + .15 * Math.min(1, opacite)})`;
    },
    effacer(id) { if (id) { textes[id]?.remove(); delete textes[id]; } else for (const k of Object.keys(textes)) api.effacer(k); },
    flash(v) { $("tournage-flash").style.opacity = v; },
    doigt(x, y, visible = true, appui = false) {
      const d = $("tournage-doigt");
      d.style.display = visible ? "block" : "none";
      d.style.left = `${x}px`; d.style.top = `${y}px`;
      d.classList.toggle("appui", appui);
    },
    // Avant / après : photo de l'objet sale, puis volet qui révèle l'objet propre (k = 0 → tout « avant », 1 → tout « après »)
    photoAvant() { $("tournage-avant").querySelector("img").src = $("surface").toDataURL("image/jpeg", .92); },
    avantApres(k, libelles = ["AVANT", "APRÈS"]) {
      const r = rectSurface();
      const zone = $("tournage-avant"), ligne = $("tournage-ligne"), img = zone.querySelector("img");
      const visible = k < 1;
      zone.style.display = ligne.style.display = visible ? "block" : "none";
      const x = r.left + r.width * k;
      Object.assign(zone.style, { left: `${x}px`, top: `${r.top}px`, width: `${r.width * (1 - k)}px`, height: `${r.height}px` });
      Object.assign(img.style, { left: `${-r.width * k}px`, width: `${r.width}px`, height: `${r.height}px` });
      Object.assign(ligne.style, { left: `${x}px`, top: `${r.top}px`, height: `${r.height}px` });
      api.texte("lib-avant", libelles[0], "t-etiquette", k < .97 ? 1 : 0);
      api.texte("lib-apres", libelles[1], "t-etiquette", k > .03 ? 1 : 0);
      Object.assign(textes["lib-avant"].style, { right: `${innerWidth - r.right + 8}px`, top: `${r.top + 8}px`, left: "auto", transform: "none" });
      Object.assign(textes["lib-apres"].style, { left: `${r.left + 8}px`, top: `${r.top + 8}px`, right: "auto", transform: "none" });
      if (k >= 1 || k <= 0) { api.effacer(k >= 1 ? "lib-avant" : "lib-apres"); }
    },
    finAvantApres() { api.avantApres(1); api.effacer("lib-apres"); },
    fin(visible, appel = "", petit = "", opacite = 1, anglais = false) {
      const f = $("tournage-fin");
      f.querySelector(".logo").innerHTML = anglais ? "À neuf<span>!</span>" : "À neuf<span>&nbsp;!</span>";
      f.style.display = visible ? "flex" : "none";
      f.style.opacity = opacite;
      f.querySelector(".appel").textContent = appel;
      f.querySelector(".petit").textContent = petit;
    },
    // Rue : l'atelier vu de dehors, au niveau donné ; agrandir() = le vrai bouton du jeu (pièces fictives, sauvegarde bloquée)
    rue(niveau = 1) { const e = jeu.etat(); e.boutique = niveau; e.solde = 99999; jeu.changerVue("rue"); },
    agrandir() { jeu.etat().solde = 99999; $("agrandir").click(); return jeu.etat().boutique; },
    // objets du jeu : étapes et niveau d'atelier minimal (le générateur tire ses objets là-dedans)
    catalogue() {
      return Object.keys(OBJETS).map(id => ({ id, atelierMin: OBJETS[id].atelierMin ?? 1, etapes: creerSurface(id, 1).props.etapes }));
    },
    journalSon() { return journal.splice(0); },
    maintenant() { return performance.now(); }
  };
  window.__tournage = api;
  return api;
}
