// 0.13.1 — retouches mémoire relevées en relecture de la 0.11.1, et décor d'événement dans le plan de la rue.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("rue : le cache ne garde que le niveau affiché et le suivant (autres clés rue-* libérées)", () => {
  const rue = lire("src/presentation/rendu/rue.js");
  const f = rue.match(/function libererRues\(niveau, px\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(f, "libererRues présent");
  // la règle elle-même, rejouée sur une table de clés
  const caches = new Map(["rue-1-560", "rue-2-560", "rue-3-560", "rue-4-560", "rue-2-700", "ciel-200", "loin-320"].map(k => [k, 1]));
  new Function("caches", `${f}; libererRues(2, 560);`)(caches);
  assert.deepEqual([...caches.keys()].sort(), ["ciel-200", "loin-320", "rue-2-560", "rue-3-560"]);
  assert.ok(/libererRues\(niveau, pxRue\);\s*const rue = planRue\(niveau, pxRue\)/.test(rue));
});

test("jet : la brume est un sprite pré-peint (plus de dégradé radial créé par particule dans le navigateur)", () => {
  const jet = lire("src/presentation/rendu/jet.js");
  const brume = jet.match(/case "brume": \{[\s\S]*?break;/)[0];
  assert.ok(brume.includes("drawImage(sprite"), "sprite posé avec drawImage");
  assert.ok(/if \(sprite\) \{[\s\S]*?\} else \{/.test(brume), "dégradé seulement sans DOM (tests)");
});

test("rue : le décor d'événement est dessiné dans le plan de la rue (suit le zoom), via l'option apres", () => {
  assert.ok(lire("src/presentation/rendu/rue.js").includes("apres?.(g, pxRue);"));
  assert.ok(/apres: \(gr, px\) => dessinerRueEvenement\(gr, t, \{[^}]*px \}/.test(lire("src/presentation/ui/app.js")));
});
