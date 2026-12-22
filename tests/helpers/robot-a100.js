// Robot « jusqu'à 100 % » (0.8.0) : comme un joueur, il continue d'aspirer et de frotter tant que le pourcentage
// n'est pas à 100 (le robot de base s'arrête dès que l'étape est validée, ce qui peut laisser 99 %).
import { mesurer } from "../../src/domain/surface.js";
import { article } from "../../src/domain/outils.js";
import { balayer } from "./robot.js";

const FINI = {
  aspirer: m => m.niveaux.poussiere < .004,
  frotter: m => m.niveaux.taches < .004
};

export function nettoyerA100(surface, palier = 0, maxPasses = 40) {
  let gestes = 0;
  for (const outil of surface.props.etapes) {
    const art = article(outil, palier);
    const ok = () => { const m = mesurer(surface); return m.etapes[outil] && (FINI[outil]?.(m) ?? true); };
    let n = 0;
    while (!ok() && n < maxPasses) { balayer(surface, outil, art); n++; }
    gestes += n;
  }
  return { mesure: mesurer(surface), gestes };
}
