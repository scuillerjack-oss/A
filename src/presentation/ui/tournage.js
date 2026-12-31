// Mode « tournage » (0.10.0) : CACHÉ, réservé au générateur de vidéos publicitaires (tools/videos/).
// Activé seulement par ?tournage=1 sur le site / l'APK de bêta ; ce fichier est RETIRÉ du build Google Play
// (scripts/build.js) et app.js ne le charge jamais quand les outils de bêta sont désactivés.
// Ce mode ne change aucune règle : il prépare une scène avec les vraies fonctions du jeu (objet, niveau de saleté,
// matériel), masque l'interface superflue et ajoute un calque de montage (textes, doigt, avant/après, carte de fin).
// Il ne touche JAMAIS à la sauvegarde du joueur (sauvegarde bloquée en lecture seule dès l'activation).
// Les bruitages ne sont pas joués en direct : chaque appel est noté avec l'heure du jeu, pour être rejoué hors ligne
// par le générateur (tools/videos/bande-son.html) avec les MÊMES synthés que le jeu.
import { creerSurface, mesurer, preparerTrait, tampon, resteCellule, W, H } from "../../domain/surface.js";
import { pointImpact } from "../../domain/outils.js";
import { articleEnMain } from "../../domain/partie.js";
import { INSTRUMENTS, LOT_OUTILS, meilleurInstrument } from "../../domain/instruments.js";
import { OBJETS } from "../../domain/objets.js";

const STYLE = `
#studio, body.tournage #bulle, body.tournage .barre, body.tournage #indice, body.tournage #jeu .actions, body.tournage #etapes,
body.tournage #objets, body.tournage #alerte, body.tournage #pub-test, body.tournage #compteur-fps,
body.tournage #rue .actions, body.tournage #rue .rue-suivant, body.tournage #rue-decorations,
body.tournage #rue .bourse { display: none !important; }
html, body.tournage { overflow: hidden !important; }
body.tournage #app { contain: paint; } /* le zoom de la caméra ne doit jamais agrandir la page (sinon le téléphone simulé dézoome tout) */
body.tournage .commande, body.tournage #outils, body.tournage #nom-objet { visibility: hidden !important; } /* 0.12.0 : cadre recadré sur l'action */
body.tournage #jeu .zone-jeu { padding-top: var(--tournage-haut, 128px); }
body.tournage #rue { padding-top: 150px; }
body.tournage #app { transform-origin: 0 0; will-change: transform; }
#tournage-fond { position: fixed; inset: -6%; width: 112%; height: 112%; z-index: -1; pointer-events: none;
  filter: blur(14px) brightness(.5) saturate(1.15); display: none; }
#tournage-calque { position: fixed; inset: 0; pointer-events: none; z-index: 9999; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
#tournage-calque .t-texte { position: absolute; left: 7%; right: 7%; text-align: center; color: #fffdf3; font-weight: 800;
  font-family: "Inter", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; line-height: 1.18; letter-spacing: -.01em;
  text-shadow: 0 1px 2px rgba(0,0,0,.35); transition: none; transform-origin: 50% 100%; }
#tournage-calque .t-haut { top: 12.5%; font-size: 21px; }
#tournage-calque .t-bas { top: 66%; font-size: 21px; }
#tournage-calque .t-centre { top: 44%; font-size: 36px; color: #fff3c4; }
/* 0.12.0 : « puces » façon texte natif TikTok/Reels (fond blanc par ligne, texte sombre), plus de contour épais */
#tournage-calque .t-puce { color: #1c1410; text-shadow: none; line-height: 1.62; }
#tournage-calque .t-puce span { background: #fffdf6; padding: .16em .5em; border-radius: .38em; box-shadow: 0 3px 10px rgba(0,0,0,.18);
  -webkit-box-decoration-break: clone; box-decoration-break: clone; }
#tournage-calque .t-sobre { font-weight: 700; color: #fff8e6; text-shadow: 0 2px 12px rgba(0,0,0,.55); letter-spacing: .02em; }
#tournage-calque .t-bandeau { background: rgba(43,28,17,.82); border-radius: 16px; padding: 10px 14px; text-shadow: none; }
#tournage-doigt { position: absolute; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, rgba(255,255,255,.75), rgba(255,255,255,.35) 60%, rgba(255,255,255,.1));
  border: 2px solid rgba(255,255,255,.85); box-shadow: 0 2px 8px rgba(0,0,0,.35); display: none; }
#tournage-doigt.appui { transform: scale(.82); }
#tournage-flash { position: absolute; inset: 0; background: #fffbe8; opacity: 0; }
#tournage-avant { position: absolute; display: none; overflow: hidden; }
#tournage-avant img { position: absolute; left: 0; top: 0; }
#tournage-ligne { position: absolute; width: 4px; margin-left: -2px; background: #fffdf3; box-shadow: 0 0 10px rgba(0,0,0,.5); display: none; }
#tournage-calque .t-etiquette { position: absolute; padding: 5px 11px; border-radius: 999px; font-weight: 800; font-size: 13px;
  font-family: "Inter", "Segoe UI", system-ui, sans-serif; color: #1c1410; background: rgba(255,253,246,.94); letter-spacing: .08em;
  box-shadow: 0 2px 8px rgba(0,0,0,.2); left: auto; right: auto; text-shadow: none; }
#tournage-fin { position: absolute; inset: 0; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  background: radial-gradient(circle at 50% 42%, rgba(107,69,39,.86), rgba(31,20,12,.94) 78%); color: #fffdf3; text-align: center;
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
#tournage-fin > * { will-change: transform, opacity; }
#tournage-fin img { width: 150px; height: 150px; border-radius: 34px; box-shadow: 0 8px 24px rgba(0,0,0,.45); }
#tournage-fin .logo { font-family: Georgia, "Times New Roman", serif; font-size: 58px; font-weight: 700; }
#tournage-fin .logo span { color: #e9b341; }
#tournage-fin .appel { font-family: "Inter", "Segoe UI", system-ui, sans-serif; font-size: 22px; font-weight: 800; background: #2f7a5f; padding: 12px 22px; border-radius: 999px; box-shadow: 0 4px 0 #1d4d3c; }
#tournage-fin .petit { font-family: "Inter", "Segoe UI", system-ui, sans-serif; font-size: 13px; opacity: .7; max-width: 80%; letter-spacing: .02em; }
body.tournage #toast { display: none !important; }
`;

// Les cinq gestes du jeu : on balaie la boîte de l'objet avec les VRAIES règles (tampon), sans écran.
function balayer(surface, outil, art, fraction = 1, pas = 8) {
  const b = surface.silhouette.boite;
  const trait = preparerTrait(surface, outil, art);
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
  etat.lotOutils = LOT_OUTILS; etat.nouveauxOutilsVus = 5;        // 0.15.0 : jamais l'annonce « Nouveaux outils débloqués ! » à l'image
  etat.tutoriel.astuces = ["missions", "pression", "atelier-2", "atelier-3", "atelier-4", "atelier-5"];
  etat.consentementPub = "refuse"; etat.refusPub = true; // aucune fenêtre de consentement (le tournage ne livre jamais : aucune pub à l'image)
  musique.regler({ actif: false });
  scene.regler({ qualite: "haute" });

  // Netteté : le jeu limite la densité du canvas à 2 ; ici on dessine à la densité réelle de l'écran simulé.
  scene.dimensionner = function (force = false) {
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    const densite = (window.devicePixelRatio || 1) * (this.__densite || 1);
    const l = Math.round(width * densite), h = Math.round(height * densite);
    if (force || this.canvas.width !== l || this.canvas.height !== h) {
      this.terminerGeste(); this.canvas.width = l; this.canvas.height = h;
    }
    this.demander();
  };

  // Journal des bruitages (heure du jeu en ms) : rejoué hors ligne avec les synthés du jeu.
  const journal = [];
  audio.preparer = () => {};
  for (const m of ["tenir", "moduler", "texturer", "pschitt", "arreter", "jouer"]) {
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
  // 0.14.0 : fond flou (l'établi agrandi et flouté remplit le haut et le bas de l'image verticale, comme au montage)
  const fond = document.createElement("canvas");
  fond.id = "tournage-fond"; fond.width = 72; fond.height = 128;
  document.body.prepend(fond);
  const textes = {};
  const app = $("app");
  const rectSurface = () => $("surface").getBoundingClientRect();

  const api = {
    version: 1,
    // Prépare une scène : un objet, son niveau de saleté (1 à 5 = niveau d'atelier), le matériel, le décor.
    preparer({ objet, niveau = 1, atelier = niveau, paliers = {}, ameliorations = [], numero = 12, graine = 1 }) {
      const e = jeu.etat();
      e.boutique = atelier; e.boutiqueCommande = atelier; e.nouveauxOutilsVus = 5; e.numero = numero; e.livree = false; e.tenace = null;
      e.atelier = ameliorations;
      for (const [o, p] of Object.entries(paliers)) {
        e.equipes[o] = p;
        if (!e.possedes[o].includes(p)) e.possedes[o].push(p);
      }
      e.objets = [creerSurface(objet, graine, true, { niveau })];
      e.actif = 0;
      // 0.15.0 : à l'écran, le BON outil pour la matière (le plumeau sur la théière) ; le rinçage reste à la haute
      // pression (le jet qui « envoie », et doigtPour() suit son décalage)
      const matiere = e.objets[0].definition.matiere;
      for (const [o, liste] of Object.entries(INSTRUMENTS)) {
        e.instruments[o] = liste.map(i => i.id);
        e.outilsChoisis[o] = o === "rincer" ? "haute-pression" : meilleurInstrument(e.instruments[o], o, matiere);
      }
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
        balayer(s, outil, articleEnMain(e, outil, s), fraction);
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
    texte(id, html, classe = "t-haut", opacite = 1, mouvement = null, flou = 0) {
      let el = textes[id];
      if (!el) { el = textes[id] = document.createElement("div"); calque.append(el); }
      if (el.dataset.c !== classe) { el.className = `t-texte ${classe}`; el.dataset.c = classe; }
      if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
      el.style.opacity = opacite;
      el.style.transform = mouvement ?? `scale(${.85 + .15 * Math.min(1, opacite)})`;
      el.style.filter = flou ? `blur(${flou}px)` : "";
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
      // 0.12.0 : étiquettes gardées dans l'écran visible même quand la caméra zoome (le canvas dépasse alors de l'écran)
      const haut = Math.max(r.top, 0) + 12, gauche = Math.max(r.left, 0) + 14, droite = Math.max(innerWidth - r.right, 0) + 14;
      Object.assign(textes["lib-avant"].style, { right: `${droite}px`, top: `${haut}px`, left: "auto", transform: "none" });
      Object.assign(textes["lib-apres"].style, { left: `${gauche}px`, top: `${haut}px`, right: "auto", transform: "none" });
      if (k >= 1 || k <= 0) { api.effacer(k >= 1 ? "lib-avant" : "lib-apres"); }
    },
    finAvantApres() { api.avantApres(1); api.effacer("lib-apres"); },
    fin(visible, appel = "", petit = "", opacite = 1, anglais = false) {
      const f = $("tournage-fin");
      // 0.14.0 : le DOM n'est réécrit que si le texte change (réécrit à chaque image, le texte manquait sur certaines captures)
      const changer = (el, prop, v) => { if (el.dataset.v !== v) { el[prop] = v; el.dataset.v = v; } };
      changer(f.querySelector(".logo"), "innerHTML", anglais ? "À neuf<span>!</span>" : "À neuf<span>&nbsp;!</span>");
      f.style.display = visible ? "flex" : "none";
      f.style.opacity = opacite;
      changer(f.querySelector(".appel"), "textContent", appel);
      changer(f.querySelector(".petit"), "textContent", petit);
    },
    // 0.12.0 : carte de fin animée élément par élément ([opacité, décalage vertical px, échelle] pour icône, logo, appel, petit)
    finAnimer(parties) {
      const f = $("tournage-fin");
      [...f.children].forEach((el, i) => {
        const [o, dy, k] = parties[i] ?? [1, 0, 1];
        el.style.opacity = o; el.style.transform = `translateY(${dy}px) scale(${k})`;
      });
    },
    // Rue : l'atelier vu de dehors, au niveau donné ; agrandir() = le vrai bouton du jeu (pièces fictives, sauvegarde bloquée)
    rue(niveau = 1) { const e = jeu.etat(); e.boutique = niveau; e.solde = 99999; jeu.changerVue("rue"); },
    agrandir() { jeu.etat().solde = 99999; $("agrandir").click(); return jeu.etat().boutique; },
    // objets du jeu : étapes et niveau d'atelier minimal (le générateur tire ses objets là-dedans)
    catalogue() {
      return Object.keys(OBJETS).map(id => ({ id, atelierMin: OBJETS[id].atelierMin ?? 1, etapes: creerSurface(id, 1).props.etapes,
        evenement: OBJETS[id].evenement ?? OBJETS[id].theme ?? null })); // 0.12.0 : objets d'un événement (--theme)
    },
    journalSon() { return journal.splice(0); },
    // ---- 0.12.0 (vidéos v2) ----
    // Peinture image par image : plus de requestAnimationFrame pour la surface, le générateur peint une fois par image
    // (aucune image dupliquée, ralentis possibles : l'horloge simulée peut avancer de moins de 16 ms).
    imageParImage(actif = true) {
      if (actif && !scene.__demanderOriginal) {
        scene.__demanderOriginal = scene.demander;
        scene.demander = function () { this.sale = true; };
      } else if (!actif && scene.__demanderOriginal) {
        scene.demander = scene.__demanderOriginal; delete scene.__demanderOriginal;
      }
    },
    peindre() {
      if (scene.surface) { scene.image = 0; scene.peindre(performance.now()); }
      if (fond.style.display === "block" && !$("jeu").hidden) {
        const g = fond.getContext("2d"), src = scene.canvas;
        const k = Math.max(fond.width / src.width, fond.height / src.height);
        const l = src.width * k, h = src.height * k;
        g.drawImage(src, (fond.width - l) / 2, (fond.height - h) / 2, l, h);
      }
    },
    fondFlou(actif = true) { fond.style.display = actif ? "block" : "none"; },
    // Densité du canvas (netteté quand la caméra zoome) : multiple de la densité de l'écran simulé.
    densite(k = 1) { scene.__densite = k; scene.dimensionner(true); },
    // Caméra : zoom k, puis le point (gx, gy) du jeu (repère 400 × 300) placé au point (sx, sy) de l'écran (px CSS).
    camera(k, gx, gy, sx, sy) {
      app.style.transform = "";
      const r = rectSurface();
      const lx = r.left + gx * r.width / W, ly = r.top + gy * r.height / H;
      app.style.transform = `translate(${sx - k * lx}px, ${sy - k * ly}px) scale(${k})`;
    },
    // Carte de ce qui reste à faire pour un outil : cellules [col, ligne, reste] (reste > seuil), repère 400 × 300, maille 5.
    carte(outil, seuil = .02) {
      const e = jeu.etat(); const s = e.objets[e.actif];
      const palier = e.equipes[outil] ?? 0;
      const out = [];
      for (const c of s.cellules) { const v = resteCellule(s, outil, c, palier); if (v > seuil) out.push([c.col, c.ligne, Math.round(v * 1000) / 1000]); }
      return out;
    },
    // Où mettre le doigt pour que l'outil agisse en (x, y) (la haute pression agit au-dessus du doigt) : vraie règle du jeu.
    doigtPour(outil, x, y) {
      const e = jeu.etat();
      const decalage = articleEnMain(e, outil).decalage;
      const p0 = pointImpact(outil, x, y, H, decalage);
      if (p0.x === x && p0.y === y) return [x, y];
      let a = y, b = y + H;
      for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (pointImpact(outil, x, m, H, decalage).y < y) a = m; else b = m; }
      return [x, (a + b) / 2];
    },
    cellules() { const e = jeu.etat(); return e.objets[e.actif].cellules.map(c => [c.col, c.ligne, 1]); },
    rayon(outil) { const e = jeu.etat(); return articleEnMain(e, outil).rayon; },
    maintenant() { return performance.now(); }
  };
  window.__tournage = api;
  return api;
}
