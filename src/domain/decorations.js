// Décorations de la rue (0.9.0) : le « puits » de pièces de fin de partie (relecture 0.7.1 / 0.8.0 : après la grande
// enseigne et tout le matériel, les pièces s'accumulaient sans usage). Purement décoratives (aucun bonus : l'économie
// ne s'emballe pas), elles s'installent devant l'atelier, dans la rue, et restent quand l'atelier s'agrandit.
// Chacune se débloque à un niveau de boutique, à partir de la boutique (niveau 3, 0.9.1 : pour ne pas détourner les
// pièces des premiers agrandissements) ; prix croissants (0.29.0, réglés sur 100 objets : total 16450 pièces, pour que tout soit achetable avant la fin, voir tests/economie.test.js).
// Rien de payant : uniquement des pièces du jeu. Identifiants enregistrés dans les sauvegardes : ne jamais les renommer.
export const DECORATIONS = [
  { id: "jardinieres", nom: "Jardinières fleuries", prix: 350, niveauMin: 3 },
  { id: "banc", nom: "Banc en fer forgé", prix: 550, niveauMin: 3 },
  { id: "velo", nom: "Vélo de livraison", prix: 750, niveauMin: 3 },
  { id: "terrasse", nom: "Terrasse de café", prix: 1000, niveauMin: 3 },
  { id: "guirlande", nom: "Guirlande lumineuse", prix: 1300, niveauMin: 3 },
  { id: "lampadaire", nom: "Lampadaire ancien", prix: 1650, niveauMin: 4 },
  { id: "chat", nom: "Le chat de l’atelier", prix: 2000, niveauMin: 4 },
  { id: "fontaine", nom: "Fontaine", prix: 2400, niveauMin: 5 },
  { id: "statue", nom: "Statue du canard doré", prix: 2950, niveauMin: 5 },
  { id: "plaque", nom: "Plaque « Meilleur atelier de la ville »", prix: 3500, niveauMin: 5 }
];

export const decoration = id => DECORATIONS.find(d => d.id === id) ?? null;
export const TOTAL_DECORATIONS = DECORATIONS.reduce((s, d) => s + d.prix, 0);

export function decorationsValides(liste) {
  return Array.isArray(liste) && new Set(liste).size === liste.length && liste.every(id => decoration(id));
}

export function etatDecoration(etat, id) {
  const d = decoration(id);
  if (!d) return null;
  const possede = (etat.decorations ?? []).includes(id);
  const debloquee = (etat.boutique ?? 1) >= d.niveauMin;
  return { possede, debloquee, abordable: !possede && debloquee && etat.solde >= d.prix, manque: Math.max(0, d.prix - etat.solde) };
}

export function acheterDecoration(etat, id) {
  const d = decoration(id);
  if (!d) return { ok: false, raison: "inconnu" };
  const e = etatDecoration(etat, id);
  if (e.possede) return { ok: false, raison: "deja" };
  if (!e.debloquee) return { ok: false, raison: "niveau" };
  if (etat.solde < d.prix) return { ok: false, raison: "solde" };
  etat.solde -= d.prix;
  etat.decorations = [...(etat.decorations ?? []), id];
  return { ok: true, decoration: d, complete: etat.decorations.length === DECORATIONS.length };
}
