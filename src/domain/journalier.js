// Rétention légère (0.7.0) : « commande du jour » (bonus de pièces sur la 1re commande acceptée du jour) et
// 3 missions simples renouvelées chaque jour. Aucune donnée envoyée : tout reste sur le téléphone.
// La date est injectée (jour = "AAAA-MM-JJ") pour rester testable.
import { hasard } from "./util.js";
import { MATIERES } from "./matieres.js";
import { OBJETS } from "./objets.js";

export const BONUS_COMMANDE_DU_JOUR = .5; // +50 % de pièces

export const jourDe = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const MODELES = [
  { type: "matiere", texte: m => `Restaurer 3 objets en ${MATIERES[m].nom.toLowerCase()}`, cible: 3, recompense: 40 },
  { type: "etoiles", texte: () => "Finir une commande à 3 étoiles", cible: 1, recompense: 35 },
  { type: "objets", texte: () => "Restaurer 5 objets", cible: 5, recompense: 45 },
  { type: "commandes", texte: () => "Livrer 3 commandes acceptées", cible: 3, recompense: 40 },
  { type: "ordre", texte: () => "Finir 2 commandes dans l’ordre conseillé", cible: 2, recompense: 35 }
];

function matieresPresentes() {
  return [...new Set(Object.values(OBJETS).map(f => f.matiere))];
}

export function missionsDuJour(jour) {
  const graine = [...jour].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rand = hasard(graine);
  const modeles = [...MODELES];
  const choisis = [];
  while (choisis.length < 3) choisis.push(modeles.splice(Math.floor(rand() * modeles.length), 1)[0]);
  const matieres = matieresPresentes();
  return choisis.map((m, i) => {
    const matiere = m.type === "matiere" ? matieres[Math.floor(rand() * matieres.length)] : null;
    return { id: `${jour}-${i}`, type: m.type, matiere, texte: m.texte(matiere), cible: m.cible, progression: 0, recompense: m.recompense, reclamee: false };
  });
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
