// Commandes : d'abord guidées et courtes (un objet, puis deux), puis générées par graine.
// Une même commande (même numéro) donne toujours les mêmes objets et les mêmes salissures.
import { hasard } from "./util.js";
import { OBJETS, IDS_OBJETS } from "./objets.js";

export const GUIDEES = [
  { client: "Mila", objets: ["paillasson"], prix: 14, tutoriel: true },
  { client: "Noé", objets: ["coussin"], prix: 16 },
  { client: "Inès", objets: ["tapis"], prix: 19 },
  { client: "Jules", objets: ["canard"], prix: 16 },
  { client: "Aya", objets: ["doudou", "paillasson"], prix: 26 },
  { client: "Lina", objets: ["peluche"], prix: 20 },
  { client: "Hugo", objets: ["theiere"], prix: 23 },
  { client: "Rose", objets: ["canard", "coussin"], prix: 27 }
];

const CLIENTS = ["Sam", "Nina", "Robin", "Léa", "Amir", "Zoé", "Lou", "Sacha", "Nora", "Yanis",
  "Romane", "Éli", "Maël", "Iris", "Jade", "Hugo", "Camille", "Tom", "Anaïs", "Malo"];

export function disponibles(numero) {
  return IDS_OBJETS.filter(id => OBJETS[id].debloque <= numero);
}

// Objets qui deviennent disponibles exactement à cette commande.
export function nouveautes(numero) {
  return IDS_OBJETS.filter(id => OBJETS[id].debloque === numero);
}

export function tailleCommande(numero, rand) {
  if (numero < 15) return 1 + (rand() < .45 ? 1 : 0);
  if (numero < 40) return 2;
  if (numero < 70) return 2 + (rand() < .5 ? 1 : 0);
  return 3;
}

export function commande(numero) {
  if (numero < GUIDEES.length) return { numero, guidee: true, ...GUIDEES[numero] };

  const rand = hasard(numero * 607 + 41);
  const candidats = disponibles(numero);
  const taille = Math.min(candidats.length, tailleCommande(numero, rand));
  const objets = [];
  // Un objet tout juste débloqué est la vedette de sa première commande.
  for (const id of nouveautes(numero)) if (objets.length < taille) objets.push(id);
  const reste = candidats.filter(id => !objets.includes(id));
  while (objets.length < taille) objets.push(reste.splice(Math.floor(rand() * reste.length), 1)[0]);

  const prix = objets.reduce((s, id) => s + OBJETS[id].valeur, 0) + Math.floor(numero / 10) * 2;
  return { numero, guidee: false, client: CLIENTS[numero % CLIENTS.length], objets, prix };
}

// Graine des salissures (formule du prototype de Jack).
export const graineObjet = (numero, index) => 197 + numero * 331 + index * 149;
