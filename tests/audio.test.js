import { test } from "node:test";
import assert from "node:assert/strict";
import { Audio } from "../src/presentation/audio.js";

// Faux contexte WebAudio minimal : on compte les automatisations demandées.
test("audio : moduler() limite les automatisations à ~30 par seconde", () => {
  const a = new Audio();
  let appels = 0;
  const horloge = { t: 0 };
  a.ctx = { get currentTime() { return horloge.t; }, state: "running" };
  a.boucle = { volume: .3, sortie: { gain: { cancelScheduledValues() {}, setTargetAtTime() { appels++; } } } };
  for (let i = 0; i < 600; i++) {          // 600 événements en 1 seconde, intensité qui alterne
    horloge.t = i / 600;
    a.moduler(i % 2);
  }
  assert.ok(appels <= 31, `${appels} automatisations en 1 s`);
  assert.ok(appels >= 20);
});
