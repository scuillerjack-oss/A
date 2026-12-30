// Rétention légère (0.7.0) : « commande du jour » (bonus de pièces sur la 1re commande acceptée du jour) et
// 3 missions simples renouvelées chaque jour. Aucune donnée envoyée : tout reste sur le téléphone.
// La date est injectée (jour = "AAAA-MM-JJ") pour rester testable.
import { hasard } from "./util.js";
import { OBJETS } from "./objets.js";

export const BONUS_COMMANDE_DU_JOUR = .5; // +50 % de pièces

export const jourDe = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const MODELES = [
  // 0.26.0 : plus de « 3 objets en telle matière » (chaque objet ne vient qu'une fois) ; celles déjà données restent valables
  { type: "etoiles", texte: () => "Finir une commande à 3 étoiles", cible: 1, recompense: 100 },
  { type: "objets", texte: () => "Restaurer 5 objets", cible: 5, recompense: 130 },
  { type: "commandes", texte: () => "Livrer 3 commandes acceptées", cible: 3, recompense: 120 },
  { type: "ordre", texte: () => "Finir 2 commandes dans l’ordre conseillé", cible: 2, recompense: 100 }
];

export function missionsDuJour(jour) {
  const graine = [...jour].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rand = hasard(graine);
  const modeles = [...MODELES];
  const choisis = [];
  while (choisis.length < 3) choisis.push(modeles.splice(Math.floor(rand() * modeles.length), 1)[0]);
  return choisis.map((m, i) => ({ id: `${jour}-${i}`, type: m.type, matiere: null, texte: m.texte(), cible: m.cible, progression: 0, recompense: m.recompense, reclamee: false }));
}

// Remet à jour le journal si on a changé de jour.
// 0.7.1 : jamais de nouveau journal pour une date antérieure ou égale au dernier jour vu (horloge remise en arrière
// = pas de doublon de missions ni de bonus). Les dates "AAAA-MM-JJ" se comparent comme du texte.
export function actualiserJournal(etat, jour) {
  if (etat.journal && jour <= etat.journal.jour) return etat.journal;
  etat.journal = { jour, commandeDuJourFaite: false, piecesPub: 0, missions: missionsDuJour(jour) };
  return etat.journal;
}

// Après une livraison : progression des missions et bonus « commande du jour ». Renvoie le bonus de pièces accordé.
export function enregistrerLivraison(etat, evaluation, surfaces, jour) {
  const j = actualiserJournal(etat, jour);
  let bonus = 0;
  if (evaluation.accepte && !j.commandeDuJourFaite) {
    bonus = Math.round(evaluation.pieces * BONUS_COMMANDE_DU_JOUR);
    j.commandeDuJourFaite = true;
  }
  if (evaluation.accepte) {
    for (const m of j.missions) {
      if (m.reclamee || m.progression >= m.cible) continue;
      if (m.type === "matiere") m.progression += surfaces.filter(s => OBJETS[s.id].matiere === m.matiere).length;
      else if (m.type === "etoiles" && evaluation.etoiles === 3) m.progression += 1;
      else if (m.type === "objets") m.progression += surfaces.length;
      else if (m.type === "commandes") m.progression += 1;
      else if (m.type === "ordre" && evaluation.prime > 0) m.progression += 1;
      m.progression = Math.min(m.cible, m.progression);
    }
  }
  return bonus;
}

export function reclamerMission(etat, id) {
  const m = etat.journal?.missions.find(x => x.id === id);
  if (!m || m.reclamee || m.progression < m.cible) return { ok: false };
  m.reclamee = true;
  etat.solde += m.recompense;
  return { ok: true, recompense: m.recompense };
}
