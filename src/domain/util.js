// Outils communs du moteur. Aucun accès au DOM : tout est testable sous Node.

export const limite = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

// Générateur pseudo-aléatoire reproductible (repris du prototype CodePen de Jack).
export function hasard(graine) {
  let n = graine >>> 0;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

// Bruit de valeur 2D lissé, reproductible : donne des taches aux bords irréguliers.
export function bruit2D(graine) {
  const taille = 64;
  const rand = hasard(graine * 7919 + 13);
  const table = Float32Array.from({ length: taille * taille }, rand);
  const lisse = t => t * t * (3 - 2 * t);
  const v = (x, y) => table[((y & 63) * taille) + (x & 63)];
  return (x, y) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = lisse(x - x0);
    const fy = lisse(y - y0);
    const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * fx;
    const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * fx;
    return a + (b - a) * fy;
  };
}

// Encode une liste de valeurs 0..1 en texte compact (1 octet par valeur, base64).
export function encoderOctets(valeurs, echelle = 1) {
  const octets = new Uint8Array(valeurs.length);
  for (let i = 0; i < valeurs.length; i++) {
    octets[i] = Math.round(limite(valeurs[i] / echelle) * 255);
  }
  let texte = "";
  for (let i = 0; i < octets.length; i += 0x8000) {
    texte += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  }
  return btoa(texte);
}

export function decoderOctets(texte, longueur, echelle = 1) {
  if (typeof texte !== "string") return null;
  let brut;
  try {
    brut = atob(texte);
  } catch {
    return null;
  }
  if (brut.length !== longueur) return null;
  const valeurs = new Float32Array(longueur);
  for (let i = 0; i < longueur; i++) valeurs[i] = (brut.charCodeAt(i) / 255) * echelle;
  return valeurs;
}
