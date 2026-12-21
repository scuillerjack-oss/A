import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

// Bug 0.1.0 : « run: echo "### Bêta publiée : …" » n'était pas du YAML valide (« : » dans une valeur nue),
// le workflow de déploiement ne démarrait même pas. Garde-fou : aucune ligne « run: » sur une seule ligne
// ne doit contenir « : » suivi d'un espace.
test("workflows : pas de « : » dans une commande run sur une ligne (YAML invalide)", () => {
  const dossier = new URL("../.github/workflows/", import.meta.url);
  for (const f of readdirSync(dossier)) {
    readFileSync(new URL(f, dossier), "utf8").split("\n").forEach((ligne, i) => {
      const m = ligne.match(/^\s*(?:-\s*)?run:\s*(.+)$/);
      if (m && m[1] !== "|" && !/^["']/.test(m[1])) assert.ok(!/: /.test(m[1]), `${f}:${i + 1} : ${ligne.trim()}`);
    });
  }
});
