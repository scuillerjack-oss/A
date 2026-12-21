export function stockageMemoire(init = {}) {
  const m = new Map(Object.entries(init));
  return { lire: k => (m.has(k) ? m.get(k) : null), ecrire: (k, v) => m.set(k, String(v)), m };
}
