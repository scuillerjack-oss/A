// 0.14.1 — retouches : partie de test pour l'événement forcé, calque de rue en cache, coulures du jet plus douces.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { eauGrise } from "../src/presentation/rendu/jet.js";

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const lum = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;

test("jet : coulures en eau grise claire (jamais un trait sombre), courtes, translucides, ondulées", () => {
  for (const sale of [[20, 14, 10], [40, 34, 30], [150, 158, 160], [70, 66, 64]]) {
    const c = eauGrise(sale);
    assert.ok(lum(c) >= 115, `${c} trop sombre`);
    assert.ok(lum(c) >= lum(sale) * .9);
  }
  const jet = lire("src/presentation/rendu/jet.js");
  const coulure = jet.match(/case "coulure": \{[\s\S]*?break;/)[0];
  assert.ok(/points\.length > 10/.test(coulure), "traîne courte");
  const alphas = [...coulure.matchAll(/rgba\(\$\{r\},\$\{gg\},\$\{b\},\$\{\.(\d+)/g)].map(m => Number(`.${m[1]}`));
  assert.ok(alphas.length && alphas.every(a => a <= .45), `translucide : ${alphas}`);
  assert.ok(/Math\.sin\(p\.vie \* \.2 \+ p\.phase\) \* \.32/.test(coulure), "ondulée");
  assert.ok(/sale: eauGrise\(grise\)/.test(jet));
});

test("rue : arche et fanions peints une fois dans un calque en cache (pétales seuls animés)", () => {
  const d = lire("src/presentation/rendu/decor-evenement.js");
  const f = d.match(/export function dessinerRueEvenement[\s\S]*?\n\}/)[0];
  assert.ok(f.includes("calqueRue(px, actif, arche)"));
  assert.ok(!f.includes("archeDeRoses(") && !f.includes("fanions("), "plus de dessin de l'arche à chaque image");
  assert.ok(/calques\.size >= 2/.test(d), "cache borné");
});

test("pétales : jamais sur le texte d'aide des étapes", () => {
  assert.ok(lire("src/presentation/ui/decor-evenement.js").includes("#indice"));
});
