// Variantes de salissure par niveau (0.7.0) : point d'entrée pour l'équipe « OBJETS » (lot 2).
// Une variante remplace, pour un objet et un niveau de boutique, ses foyers de poussière/taches et/ou l'intensité
// de crasse de fond. Sans entrée : calcul standard (foyers de la fiche × facteur de crasse du niveau).
//
// Format : enregistrerVariantes({ tapis: { 3: { crasse: .8, poussiere: [[x, y, r, i]…], taches: [[x, y, r, i]…] } } })
// Les fichiers de données (ex. src/domain/salissures-niveaux.js) appellent enregistrerVariantes() à leur chargement.
export const VARIANTES_SALISSURE = {};

export function enregistrerVariantes(table) {
  for (const [id, niveaux] of Object.entries(table || {})) {
    VARIANTES_SALISSURE[id] = { ...(VARIANTES_SALISSURE[id] || {}), ...niveaux };
  }
}

export function variante(id, niveau) {
  return Object.hasOwn(VARIANTES_SALISSURE, id) ? VARIANTES_SALISSURE[id][niveau] ?? null : null;
}
