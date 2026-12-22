// Fabrique une sauvegarde de test (format 2) à une commande donnée, matériel Expert, tutoriel fini.
// Usage : node tools/sauvegarde-essai.mjs NUMERO  → texte de la sauvegarde sur la sortie standard.
// Sert à tools/parcours-lot2.py (vérifier les objets 26 à 40 dans le vrai jeu).
import { nouvellePartie, creerObjets } from "../src/domain/partie.js";
import { serialiser } from "../src/domain/sauvegarde.js";
const numero = Number(process.argv[2] ?? 44);
const etat = nouvellePartie();
etat.numero = numero;
etat.tutoriel.fini = true;
etat.solde = 500;
for (const o of Object.keys(etat.equipes)) { etat.possedes[o] = [0, 1, 2]; etat.equipes[o] = 2; }
etat.objets = creerObjets(numero, etat.collection);
process.stdout.write(serialiser(etat));
