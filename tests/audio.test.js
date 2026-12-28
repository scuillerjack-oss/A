import { test } from "node:test";
import assert from "node:assert/strict";
import { Audio } from "../src/presentation/audio.js";

// Faux contexte WebAudio minimal : on compte les automatisations demandées.
test("audio : texturer() (via moduler) limite les automatisations à ~30 par seconde, sans toucher au volume", () => {
  const a = new Audio();
  let appels = 0;
  const horloge = { t: 0 };
  a.ctx = { get currentTime() { return horloge.t; }, state: "running" };
  let volumeTouche = 0;
  a.boucle = { volume: .3, sortie: { gain: { cancelScheduledValues() {}, setTargetAtTime() { volumeTouche++; } } },
    eclat: { gain: { cancelScheduledValues() {}, setTargetAtTime() { appels++; } } } };
  for (let i = 0; i < 600; i++) {          // 600 événements en 1 seconde, intensité qui alterne
    horloge.t = i / 600;
    a.moduler(i % 2);
  }
  assert.ok(appels <= 31, `${appels} automatisations en 1 s`);
  assert.ok(appels >= 20);
  assert.equal(volumeTouche, 0, "0.16.0 : le volume ne bouge jamais pendant le geste");
});
