// Dessins dédiés des objets 61 à 70 (lot 5, 0.28.0), même style que rendu/objets-lot4.js (Canvas 2D, repère 400 × 300).
// Branchés dans DESSINS de rendu/objets.js. Fiches : src/domain/objets-lot5.js. Aucune marque, aucun personnage existant.
import {
  W, H, ellipse, trait, courbe, remplir, lineaire, radial, ombreInterne,
  grain, tissage, grainCuir, veinesBois, fibres, motif, eclairage, reflet, couture
} from "./peinture.js";

function dansForme(g, chemin, dessin) {
  g.save();
  g.clip(chemin, "evenodd");
  dessin();
  g.restore();
}
// Finition commune (identique à rendu/objets-lot4.js) : grain, lumière d'atelier, volume, liseré clair, contour.
function finition(g, chemin, { volume = 14, lumiere = 1, liseré = .4, grainForce = .07 } = {}) {
  dansForme(g, chemin, () => {
    motif(g, grain(128, 9, 60), { alpha: grainForce, mode: "overlay" });
    eclairage(g, lumiere);
  });
  ombreInterne(g, chemin, "rgba(20,8,0,.55)", volume, 0, 0);
  ombreInterne(g, chemin, `rgba(255,248,230,${liseré})`, 6, -2, -3);
  g.save();
  g.lineWidth = 1.4;
  g.strokeStyle = "rgba(40,22,10,.55)";
  g.stroke(chemin);
  g.restore();
}
const laitonV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, [[0, "#6e4f14"], [.25, "#d9a93f"], [.45, "#fff0b0"], [.6, "#c9a043"], [1, "#5a3e0c"]]);
const chromeV = (g, x0, x1) => lineaire(g, x0, 0, x1, 0, ["#6d777d", "#f6f8f9", "#aab3b8", "#eef1f2", "#5c666c"]);
const cercle = (g, x, y, r, couleur, e) => { g.strokeStyle = couleur; g.lineWidth = e; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); };
// Pièce peinte en relief : aplat, ombre et filet clair.
function piece(g, d, couleur, { contour = "rgba(40,18,6,.5)", e = 1.4 } = {}) { remplir(g, d, couleur); courbe(g, d, contour, e); }

// ------------------------------------------------------------------ 61. Tasse chat
function tasse(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 90, 0, 350, 0, ["#f0a04e", "#ffc67e", "#f7ae5c", "#d8823a", "#c06c28"]);
    g.fillRect(0, 0, W, H);
    // oreilles : intérieur rose
    for (const s of [-1, 1]) remplir(g, `M${180 + s * 72} 36 L${180 + s * 76} 70 L${180 + s * 44} 62 Z`, radial(g, 180 + s * 68, 44, 2, 180 + s * 64, 58, 26, ["#ffc3bd", "#ee8f86"]));
    // intérieur de la tasse et chocolat chaud
    ellipse(g, 180, 68, 74, 13, "#a85a1e"); ellipse(g, 180, 69, 70, 11, lineaire(g, 0, 58, 0, 82, ["#6b3516", "#8d4a22"]));
    ellipse(g, 164, 68, 24, 5, "rgba(255,236,210,.85)"); ellipse(g, 190, 72, 18, 3.6, "rgba(255,236,210,.7)");
    courbe(g, "M106 68 Q180 90 254 68", "rgba(255,240,214,.75)", 2.4);
    // rayures du front et des joues
    for (const [x, l] of [[180, 26], [164, 19], [196, 19]]) remplir(g, `M${x - 5} 86 Q${x} 82 ${x + 5} 86 L${x + 1.5} ${88 + l} Q${x} ${91 + l} ${x - 1.5} ${88 + l} Z`, "#b8621f");
    for (const s of [-1, 1]) for (const [y, l] of [[176, 26], [196, 22], [216, 16]]) remplir(g, `M${180 + s * 88} ${y - 5} Q${180 + s * (88 - l)} ${y - 1} ${180 + s * (86 - l)} ${y + 1} Q${180 + s * (88 - l)} ${y + 4} ${180 + s * 88} ${y + 6} Z`, "rgba(184,98,31,.85)");
    // ventre et museau crème
    ellipse(g, 180, 242, 56, 40, radial(g, 172, 230, 4, 180, 242, 58, ["#fff7e4", "#ffe9c6", "#f0cb98"]));
    for (const s of [-1, 1]) ellipse(g, 180 + s * 15, 172, 20, 16, radial(g, 176 + s * 15, 166, 1, 180 + s * 15, 172, 21, ["#fffaf0", "#ffeed2"]));
    // yeux heureux, joues, truffe, moustaches
    for (const s of [-1, 1]) {
      const x = 180 + s * 38;
      ellipse(g, x, 140, 14, 16, "#fffdf4"); ellipse(g, x, 141, 11, 14, radial(g, x, 146, 1, x, 141, 14, ["#9fd67a", "#4f9a4a", "#2c6a34"]));
      ellipse(g, x, 141, 5.5, 10.5, "#1f140c"); ellipse(g, x - 3, 134.500, 3.200, 3.800, "#ffffff"); ellipse(g, x + 3, 147, 1.600, 1.900, "#ffffffcc");
      ellipse(g, 180 + s * 58, 168, 11, 7, "rgba(238,110,96,.4)");
      for (const [dy, dl] of [[-4, 0], [3, 4], [10, 0]]) courbe(g, `M${180 + s * 38} ${170 + dy * .5} Q${180 + s * 56} ${168 + dy} ${180 + s * (74 + dl)} ${166 + dy * 1.500}`, "rgba(110,58,20,.65)", 1.500);
    }
    remplir(g, "M170 158 Q180 153 190 158 Q188 167 180 169 Q172 167 170 158 Z", radial(g, 177, 158, 1, 180, 161, 11, ["#ffb1aa", "#e0655e"]));
    courbe(g, "M180 169 V175 M180 175 Q172 184 163 178 M180 175 Q188 184 197 178", "#7a3a16", 2.200);
    // petites pattes en relief et cœur
    for (const s of [-1, 1]) { ellipse(g, 180 + s * 36, 262, 20, 13, radial(g, 176 + s * 36, 257, 2, 180 + s * 36, 262, 21, ["#fffaf0", "#f6d6a6"])); for (const k of [-6, 0, 6]) trait(g, [[180 + s * 36 + k, 262], [180 + s * 36 + k, 270]], "rgba(150,90,40,.5)", 1.400); }
    remplir(g, "M180 240 C166 230 164 218 172 215 C177 213 180 217 180 220 C180 217 183 213 188 215 C196 218 194 230 180 240 Z", "#e2604a");
    // anse = queue rayée
    courbe(g, "M262 107 C314 100 338 122 334 154 C328 188 300 206 258 202", "rgba(255,226,180,.45)", 5);
    for (const [x, y, a] of [[290, 104, .25], [318, 116, .9], [335, 142, 1.500], [328, 172, 2.200], [304, 194, 2.800]]) { g.save(); g.translate(x, y); g.rotate(a); remplir(g, "M-4 -20 L5 -20 L4 20 L-5 20 Z", "rgba(184,98,31,.85)"); g.restore(); }
  });
  finition(g, chemin, { volume: 15, liseré: .65, grainForce: .03 });
  dansForme(g, chemin, () => { reflet(g, 112, 142, 8, 40, .95, .04); reflet(g, 120, 214, 6, 18, .6, -.1); reflet(g, 250, 130, 4, 30, .45); reflet(g, 306, 106, 14, 4, .8, .35); });
}

// ------------------------------------------------------------------ 62. Parapluie
function parapluie(g, chemin) {
  dansForme(g, chemin, () => {
    // canne et poignée en bois
    g.fillStyle = lineaire(g, 190, 0, 212, 0, ["#5a6268", "#f2f5f6", "#a4adb2", "#4e565c"]); g.fillRect(188, 150, 26, 70);
    remplir(g, "M140 212 H222 V296 H140 Z", lineaire(g, 150, 0, 214, 0, ["#e2a868", "#a8652e", "#d99a58", "#7c431a"]));
    remplir(g, "M188 206 H214 V218 H188 Z", laitonV(g, 190, 212));
    courbe(g, "M196 222 V246 C194 272 166 270 164 250", "rgba(255,232,196,.55)", 2.600);
    // huit pans, teintes alternées
    const bords = [24, 80, 138, 200, 262, 320, 376], tons = [["#f27d62", "#d84a38", "#9e2a20"], ["#fff3d6", "#f4ddac", "#cfae74"]];
    const cx = x => 200 + (x - 200) * .92;
    for (let k = 0; k < 6; k++) {
      const a = bords[k], b = bords[k + 1];
      const d = `M200 30 C${200 + (a - 200) * .55} ${36} ${cx(a)} 100 ${a} 178 Q${(a + b) / 2} 146 ${b} 178 C${cx(b)} 100 ${200 + (b - 200) * .55} 36 200 30 Z`;
      remplir(g, d, lineaire(g, a, 60, b, 170, tons[k % 2]));
      // semis : pois sur le crème, étoiles sur le rouge
      g.save(); g.clip(new Path2D(d));
      for (const [u, v] of [[.5, .2], [.3, .42], [.72, .46], [.5, .66], [.2, .74], [.84, .78], [.5, .95], [.16, .99], [.86, 1.02]]) { // pois espacés, en quinconce
        const x = 200 + (a + (b - a) * u - 200) * Math.sqrt(v), y = 34 + v * 122, t = 3 + v * 3.600;
        ellipse(g, x, y, t, t * .94, k % 2 ? ["#d84a38", "#3f86a8", "#f0b13c"][Math.round(u * 10 + v * 7) % 3] : "rgba(255,244,216,.95)");
      }
      g.restore();
      // baleine : creux sombre et arête claire
      courbe(g, `M200 32 C${200 + (b - 200) * .55} 36 ${cx(b)} 100 ${b} 176`, "rgba(70,18,8,.5)", 3); courbe(g, `M198 32 C${198 + (b - 200) * .55} 36 ${cx(b) - 2} 100 ${b - 3} 174`, "rgba(255,250,232,.5)", 1.400);
      couture(g, `M${a + 4} 171 Q${(a + b) / 2} 139 ${b - 4} 171`, k % 2 ? "rgba(168,60,40,.75)" : "rgba(255,236,206,.8)", 1.300);
      // ombre sous le bord
      courbe(g, `M${a} 180 Q${(a + b) / 2} 148 ${b} 180`, "rgba(40,14,4,.45)", 3);
    }
    motif(g, tissage(3, "rgba(255,255,255,.08)", "rgba(0,0,0,.07)"), { alpha: 1 });
    // embout et boules au bout des baleines
    remplir(g, "M193 14 H207 V38 H193 Z", laitonV(g, 193, 207)); ellipse(g, 200, 37, 14, 5, laitonV(g, 186, 214));
    for (const x of bords) ellipse(g, Math.min(370, Math.max(30, x)), 172, 4.200, 4.200, radial(g, x - 1, 170, .5, x, 172, 5, ["#fff6d2", "#d9a93f", "#7a5414"]));
  });
  finition(g, chemin, { volume: 12, liseré: .4, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 120, 82, 34, 12, .5, -.7); reflet(g, 214, 70, 7, 22, .35, -.2); });
}

// ------------------------------------------------------------------ 63. Plaid au crochet (carrés de grand-mère)
function plaid(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = "#f6ead2"; g.fillRect(0, 0, W, H);
    const pal = [["#f3b63c", "#e2604a", "#f6ead2", "#2f7a86"], ["#e88aa0", "#f6ead2", "#7a4f9a", "#3f9a86"], ["#f6ead2", "#3f86b8", "#f3b63c", "#c23a4a"], ["#e2604a", "#f3c65e", "#4f9a5a", "#f6ead2"], ["#7a4f9a", "#e88aa0", "#f3b63c", "#2f5f86"]];
    const t = 61, x0 = 47, y0 = 58;
    // une maille : petit arc clair sur ombre
    const maille = (x, y, a, c) => {
      g.save(); g.translate(x, y); g.rotate(a);
      ellipse(g, 0, .9, 3.500, 2.500, "rgba(60,30,14,.38)"); ellipse(g, 0, 0, 3.200, 2.100, c);
      g.strokeStyle = "rgba(255,255,255,.42)"; g.lineWidth = .8; g.beginPath(); g.arc(0, .3, 1.900, Math.PI * 1.100, Math.PI * 1.900); g.stroke(); g.restore();
    };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const cx = x0 + i * t + t / 2, cy = y0 + j * t + t / 2, c = pal[(i * 2 + j * 3) % 5];
      g.fillStyle = "rgba(90,52,26,.28)"; g.fillRect(cx - t / 2, cy - t / 2, t, t);
      // cœur en fleur puis tours carrés de groupes de 3 mailles
      for (let r = 0; r < 4; r++) {
        const R = 7 + r * 6.700, n = 2 + r;
        if (r === 0) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; maille(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, a + Math.PI / 2, c[0]); } ellipse(g, cx, cy, 2.600, 2.600, "rgba(60,30,14,.5)"); continue; }
        for (let cote = 0; cote < 4; cote++) for (let k = 0; k < n; k++) for (const m of [-1, 0, 1]) {
          const u = ((k + .5) / n * 2 - 1) * R + m * 3.700, a = cote * Math.PI / 2;
          maille(cx + Math.cos(a) * u - Math.sin(a) * R, cy + Math.sin(a) * u + Math.cos(a) * R, a, c[r]);
        }
      }
    }
    // assemblage crème entre les carrés
    for (let i = 0; i <= 5; i++) for (let y = y0; y <= y0 + 3 * t; y += 5) maille(x0 + i * t, y, Math.PI / 2, "#fff6e2");
    for (let j = 0; j <= 3; j++) for (let x = x0; x <= x0 + 5 * t; x += 5) maille(x, y0 + j * t, 0, "#fff6e2");
    // bordure bleu canard et coquilles rouges
    for (const [o, c] of [[7, "#2f7a86"], [13, "#3f98a4"]]) {
      for (let x = x0 - o; x <= x0 + 5 * t + o; x += 5) { maille(x, y0 - o, 0, c); maille(x, y0 + 3 * t + o, 0, c); }
      for (let y = y0 - o; y <= y0 + 3 * t + o; y += 5) { maille(x0 - o, y, Math.PI / 2, c); maille(x0 + 5 * t + o, y, Math.PI / 2, c); }
    }
    const coquille = (x, y, a) => { for (let k = 0; k <= 6; k++) { const b = a + (k / 6 - .5) * Math.PI; maille(x + Math.cos(b) * 8, y + Math.sin(b) * 8, b + Math.PI / 2, "#c23a4a"); } ellipse(g, x + Math.cos(a) * 2, y + Math.sin(a) * 2, 3.500, 3.500, "#e2604a"); };
    for (let k = 0; k < 16; k++) { coquille(39.500 + k * 21.400, 42, -Math.PI / 2); coquille(39.500 + k * 21.400, 257, Math.PI / 2); }
    for (let k = 0; k < 10; k++) { coquille(30, 53 + k * 21.500, Math.PI); coquille(369, 53 + k * 21.500, 0); }
    // plis doux
    for (const d of ["M20 96 Q140 120 220 84 T390 104", "M10 204 Q120 180 230 212 T392 196"]) { courbe(g, d, "rgba(40,18,8,.13)", 18); g.save(); g.translate(0, -11); courbe(g, d, "rgba(255,250,236,.16)", 13); g.restore(); }
    motif(g, fibres(5, 900, 5), { alpha: .3 });
  });
  finition(g, chemin, { volume: 12, liseré: .35 });
}

// ------------------------------------------------------------------ 64. Licorne en peluche
function licorne(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 180, 120, 10, 200, 170, 190, ["#ffffff", "#fbf2f4", "#dfc9d6"]);
    g.fillRect(0, 0, W, H);
    const arc = ["#f2798f", "#f7a65a", "#f8d766", "#7fcb8c", "#6fb7e0", "#a98be0"];
    // queue arc-en-ciel
    arc.forEach((c, k) => courbe(g, `M284 ${236 - k * 2} C${296 + k * 2} ${200 - k * 4} ${326 + k * 2} ${186 - k * 5} ${344 - k * 3} ${200 - k * 1}  C${356 - k * 4} ${212} ${344 - k * 6} ${230 - k} ${322 - k * 3} ${238 - k * 4}`, c, 10));
    for (let k = 0; k < 6; k++) courbe(g, `M290 ${228 - k * 6} C304 ${200 - k * 3} 330 ${188 - k * 3} 346 ${204 + k * 2}`, "rgba(255,255,255,.28)", 1.200);
    // corps assis
    ellipse(g, 200, 220, 80, 64, radial(g, 180, 190, 6, 200, 220, 86, ["#ffffff", "#fbf1f4", "#e3cdd9"]));
    ellipse(g, 200, 232, 46, 40, radial(g, 192, 220, 3, 200, 232, 48, ["#fff4f6", "#fbdbe3", "#efbfcd"]));
    // cœur brodé
    remplir(g, "M200 252 C180 238 176 220 188 216 C195 214 200 220 200 224 C200 220 205 214 212 216 C224 220 220 238 200 252 Z", "#f2798f"); couture(g, "M200 248 C184 236 181 222 189 219 C195 217 200 223 200 228 C200 223 205 217 211 219 C219 222 216 236 200 248 Z", "rgba(255,240,244,.85)", 1.100, [3, 2.500]);
    // pattes : sabots lilas
    for (const s of [-1, 1]) {
      const x = 200 + s * 78;
      ellipse(g, x, 260, 34, 24, radial(g, x - 8, 250, 3, x, 260, 36, ["#ffffff", "#f6e9ee", "#d7bccb"]));
      ellipse(g, x + s * 6, 264, 22, 18, radial(g, x, 256, 2, x + s * 6, 264, 24, ["#cdb4f2", "#a98be0", "#7a5cb8"]));
      remplir(g, `M${x + s * 6} 274 C${x + s * 6 - 9} 266 ${x + s * 6 - 8} 258 ${x + s * 6 - 3} 258 Q${x + s * 6} 258 ${x + s * 6} 262 Q${x + s * 6} 258 ${x + s * 6 + 3} 258 C${x + s * 6 + 8} 258 ${x + s * 6 + 9} 266 ${x + s * 6} 274 Z`, "rgba(255,240,250,.75)");
      // bras
      const d = `M${200 + s * 52} 172 C${200 + s * 82} 176 ${200 + s * 86} 208 ${200 + s * 66} 222 C${200 + s * 54} 228 ${200 + s * 44} 218 ${200 + s * 48} 206 Z`;
      remplir(g, d, radial(g, 200 + s * 60, 186, 2, 200 + s * 62, 200, 34, ["#ffffff", "#f7eaef", "#dcc2d0"])); courbe(g, d, "rgba(150,104,130,.4)", 1.600);
      remplir(g, `M${200 + s * 75} 210 C${200 + s * 74} 222 ${200 + s * 56} 230 ${200 + s * 47} 214 Q${200 + s * 60} 214 ${200 + s * 75} 210 Z`, "#a98be0");
    }
    // tête
    ellipse(g, 200, 114, 78, 58, radial(g, 176, 86, 6, 200, 114, 84, ["#ffffff", "#fdf5f7", "#e6d0dc"]));
    courbe(g, "M138 152 Q200 186 262 152", "rgba(150,104,130,.35)", 4);
    // oreilles
    for (const s of [-1, 1]) remplir(g, `M${200 + s * 58} 74 C${200 + s * 58} 56 ${200 + s * 68} 42 ${200 + s * 76} 38 C${200 + s * 80} 52 ${200 + s * 78} 68 ${200 + s * 68} 80 Z`, "#f8b8c8");
    // museau
    ellipse(g, 200, 140, 38, 25, radial(g, 192, 130, 2, 200, 140, 40, ["#ffe9ee", "#fbd0da", "#f0aebf"]));
    for (const s of [-1, 1]) { ellipse(g, 200 + s * 13, 134, 3, 4.200, "#c46a84", s * .3); }
    courbe(g, "M186 148 Q200 160 214 148", "#b4546e", 2.600);
    // yeux, cils, joues
    for (const s of [-1, 1]) {
      const x = 200 + s * 44;
      ellipse(g, x, 110, 11, 13, "#33203a"); ellipse(g, x, 114, 8, 8, "rgba(140,96,190,.75)"); ellipse(g, x, 108, 6, 7, "#1c1020"); ellipse(g, x - 3.500, 104.500, 3.600, 4.200, "#ffffff"); ellipse(g, x + 4, 115, 1.800, 2, "#ffffff");
      for (const k of [0, 1, 2]) courbe(g, `M${x + s * (6 + k * 2.500)} ${100 + k * 4} q${s * 5} ${-5 + k} ${s * 9} ${-6 + k * 2}`, "#33203a", 1.900);
      ellipse(g, 200 + s * 60, 130, 11, 7, "rgba(248,130,156,.4)");
    }
    // crinière : mèches arc-en-ciel tombant sur le côté gauche, frange
    const meches = [["M196 58 C160 54 128 66 118 96 C108 120 106 140 122 156 C112 128 128 104 150 92 C170 82 188 76 196 58 Z", 0], ["M190 56 C150 46 116 60 106 92 C98 116 100 138 112 150 C106 118 120 94 146 80 C166 70 182 66 190 56 Z", 4],
      ["M202 58 C176 60 146 76 134 104 C128 124 128 142 134 158 C140 130 150 114 168 100 C186 88 198 76 202 58 Z", 1], ["M206 58 C188 66 166 80 156 100 C152 110 152 118 154 124 C164 108 178 98 192 88 C202 80 206 70 206 58 Z", 2], ["M198 58 C214 62 230 72 234 90 C224 82 208 82 198 76 Z", 3], ["M200 56 C222 56 244 66 252 82 C236 76 218 76 204 70 Z", 5]];
    for (const [d, k] of meches) { remplir(g, d, arc[k]); courbe(g, d, "rgba(90,40,80,.3)", 1.200); }
    for (const d of ["M184 64 C152 70 128 88 122 128", "M188 70 C164 82 144 96 138 132", "M176 60 C140 62 116 78 108 112", "M196 74 C184 86 168 92 160 108", "M210 64 C224 68 238 72 244 78"]) courbe(g, d, "rgba(255,255,255,.5)", 1.500);
    // corne torsadée dorée
    const corne = "M200 6 L218 64 Q200 74 182 64 Z";
    remplir(g, corne, laitonV(g, 184, 216));
    g.save(); g.clip(new Path2D(corne)); for (let k = 0; k < 7; k++) { courbe(g, `M180 ${26 + k * 8} Q200 ${32 + k * 8} 222 ${14 + k * 8}`, "rgba(110,70,10,.6)", 2); courbe(g, `M180 ${28.500 + k * 8} Q200 ${34.500 + k * 8} 222 ${16.500 + k * 8}`, "rgba(255,250,214,.75)", 1.100); } g.restore();
    // petite couronne de fleurs
    for (const [x, y, c] of [[182, 66, "#f2798f"], [200, 70, "#fff3d0"], [218, 66, "#6fb7e0"]]) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ellipse(g, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.800, 3, c, a); } ellipse(g, x, y, 3, 3, "#f3b63c"); }
    motif(g, fibres(6, 1100, 5), { alpha: .28 });
  });
  finition(g, chemin, { volume: 18, liseré: .5, grainForce: .05 });
}

// ------------------------------------------------------------------ 65. Gant de boxe
function boxe(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 190, 70, 8, 210, 120, 180, ["#ff7a62", "#d8352a", "#a01c18", "#5e0c0c"]);
    g.fillRect(0, 0, W, H);
    motif(g, grainCuir(), { alpha: .85 });
    // pouce
    const pouce = "M150 206 C122 200 94 186 82 158 C72 134 82 106 104 104 C122 104 134 120 140 142 C146 160 160 168 176 172 Q178 196 150 206 Z";
    remplir(g, pouce, radial(g, 104, 126, 4, 118, 150, 66, ["#ff8a70", "#d8352a", "#8a1613"]));
    courbe(g, "M110 106 C126 108 136 124 142 144 C148 162 162 170 180 174", "rgba(50,4,4,.65)", 4);
    couture(g, "M104 112 C118 112 128 128 134 148 C140 166 156 176 172 180", "rgba(255,214,190,.75)", 1.300);
    // plis des phalanges et couture du dessus
    courbe(g, "M150 74 Q220 52 306 82", "rgba(60,4,4,.4)", 3.500); courbe(g, "M150 77 Q220 55 306 85", "rgba(255,190,170,.4)", 1.400);
    courbe(g, "M154 116 Q230 98 314 124", "rgba(60,4,4,.32)", 3); courbe(g, "M154 119 Q230 101 314 127", "rgba(255,190,170,.32)", 1.300);
    couture(g, "M158 178 Q222 192 290 176", "rgba(255,214,190,.75)", 1.300); courbe(g, "M156 184 Q222 198 288 182", "rgba(50,4,4,.45)", 2.600);
    // étoile blanche cousue
    let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 13 : 30; d += `${k ? "L" : "M"}${(236 + Math.cos(a) * r).toFixed(1)} ${(134 + Math.sin(a) * r * .96).toFixed(1)} `; }
    d += "Z"; remplir(g, d, "rgba(60,4,4,.4)"); g.save(); g.translate(-1.500, -2); remplir(g, d, radial(g, 226, 122, 2, 236, 134, 32, ["#fffdf4", "#f6e8cc", "#d9bf94"])); couture(g, d, "rgba(190,60,40,.8)", 1.100, [3, 2.500]); g.restore();
    // manchette blanche, liserés et bande de serrage
    remplir(g, "M140 204 Q210 220 284 204 L286 290 H140 Z", lineaire(g, 144, 0, 282, 0, ["#cfc0a4", "#fffaf0", "#f3e6cc", "#b09c7a"]));
    remplir(g, "M140 204 Q210 220 284 204 L284 214 Q210 230 140 214 Z", lineaire(g, 144, 0, 282, 0, ["#7a5414", "#f0c95e", "#fff3bf", "#d9a93f", "#6e4f14"]));
    remplir(g, "M140 228 Q210 242 286 228 V258 Q210 272 140 258 Z", lineaire(g, 144, 0, 282, 0, ["#7e1512", "#e2483a", "#c42c22", "#6e0f0d"]));
    couture(g, "M146 233 Q210 246 280 233", "rgba(255,224,204,.8)", 1.200); couture(g, "M146 254 Q210 267 280 254", "rgba(255,224,204,.8)", 1.200);
    remplir(g, "M222 236 Q246 236 268 232 V258 Q246 263 222 264 Z", "#fff6e2"); courbe(g, "M222 236 Q246 236 268 232 V258 Q246 263 222 264 Z", "rgba(90,40,20,.5)", 1.300);
    // numéro de champion : deux petites médailles (dessin inventé)
    for (const x of [236, 254]) { ellipse(g, x, 248.500, 7, 7, laitonV(g, x - 7, x + 7)); ellipse(g, x, 248.500, 4.200, 4.200, "#c42c22"); }
    for (let x = 152; x < 282; x += 9) trait(g, [[x, 272], [x, 283]], "rgba(120,92,54,.35)", 2);
  });
  finition(g, chemin, { volume: 20, liseré: .4 });
  dansForme(g, chemin, () => { reflet(g, 190, 46, 40, 12, .85, -.32); reflet(g, 100, 130, 7, 17, .75, .2); reflet(g, 166, 96, 6, 24, .4, .25); reflet(g, 296, 100, 5, 20, .3, -.2); });
}

// ------------------------------------------------------------------ 66. Locomotive en bois
function roueBois(g, x, y, r, c) {
  ellipse(g, x, y, r, r, "#4a2412"); ellipse(g, x, y, r - 2, r - 2, radial(g, x - r * .3, y - r * .3, 1, x, y, r, c));
  cercle(g, x, y, r - 5, "rgba(255,244,214,.75)", 2.200);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + .2; trait(g, [[x + Math.cos(a) * r * .28, y + Math.sin(a) * r * .28], [x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72]], "#fff0cc", r * .11); }
  ellipse(g, x, y, r * .3, r * .3, laitonV(g, x - r * .3, x + r * .3)); ellipse(g, x, y, r * .12, r * .12, "#5a3e0c");
}
function train(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#d9a463"), 0, 0, W, H);
    const peint = (d, c, bois = .22) => { g.save(); g.clip(new Path2D(d)); g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalAlpha = bois; g.globalCompositeOperation = "multiply"; g.drawImage(veinesBois("#d9a463"), 0, 0, W, H); g.restore(); courbe(g, d, "rgba(50,22,6,.5)", 1.400); };
    // chaudière verte et cerclages
    peint("M58 108 H234 V206 H58 Z", lineaire(g, 0, 108, 0, 206, ["#3c8a68", "#7cc79c", "#3f9a74", "#1f5f46"]));
    for (const x of [84, 146, 204]) remplir(g, `M${x} 108 h9 v98 h-9 Z`, lineaire(g, 0, 108, 0, 206, ["#a87a1e", "#fff0b0", "#d9a93f", "#6e4f14"]));
    // face avant et phare
    peint("M52 116 H72 V200 H52 Z", lineaire(g, 0, 112, 0, 204, ["#8a2214", "#f07a5a", "#d0422c", "#7a1c10"]));
    // cheminée
    peint("M96 62 H132 L130 112 H100 Z", lineaire(g, 94, 0, 134, 0, ["#7a1c10", "#f07a5a", "#d0422c", "#6e180e"]));
    peint("M76 40 H152 V68 H76 Z", lineaire(g, 78, 0, 150, 0, ["#6e4f14", "#fff0b0", "#d9a93f", "#5a3e0c"]), .1);
    trait(g, [[82, 55], [146, 55]], "rgba(90,60,12,.5)", 1.600);
    // dôme en laiton
    peint("M160 112 V104 Q162 82 188 82 Q214 82 216 104 V112 Z", radial(g, 180, 92, 1, 188, 100, 30, ["#fff6cc", "#e0b04a", "#8a6418"]), .08);
    // cabine : bleu, fenêtre, conducteur en bois
    peint("M230 58 H348 V208 H230 Z", lineaire(g, 230, 0, 348, 0, ["#2c6a9c", "#5fa8d6", "#3f86b8", "#1f4e78"]));
    peint("M210 38 H366 V66 H210 Z", lineaire(g, 0, 38, 0, 66, ["#f58a6a", "#d0422c", "#8a2214"]));
    trait(g, [[218, 60], [358, 60]], "rgba(255,226,190,.55)", 1.800);
    piece(g, "M250 82 Q250 76 256 76 H322 Q328 76 328 82 V136 H250 Z", lineaire(g, 0, 76, 0, 136, ["#fff3cc", "#ffe2a0", "#f3c46a"]), { contour: "#fff0cc", e: 5 });
    ellipse(g, 288, 112, 16, 17, radial(g, 283, 106, 1, 288, 112, 18, ["#ffe6c4", "#eebd88", "#c98a54"]));
    remplir(g, "M270 104 Q272 88 288 88 Q304 88 306 104 Q288 98 270 104 Z", "#2f5f86"); remplir(g, "M264 105 Q276 98 292 102 L290 107 Q276 105 264 109 Z", "#1c3c58");
    ellipse(g, 282, 112, 2, 2.600, "#2a1608"); ellipse(g, 292, 112, 2, 2.600, "#2a1608"); courbe(g, "M282 119 Q287 123 293 119", "#8a3a1a", 1.800);
    remplir(g, "M264 136 Q268 126 288 126 Q308 126 312 136 Z", "#d0422c");
    // panneau : étoile sur la cabine
    piece(g, "M250 150 H328 V194 H250 Z", "#2f6f9e", { contour: "#f3c65e", e: 2.200 });
    let d = ""; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 7 : 16; d += `${k ? "L" : "M"}${(289 + Math.cos(a) * r).toFixed(1)} ${(173 + Math.sin(a) * r).toFixed(1)} `; }
    piece(g, d + "Z", "#f8d766");
    // châssis et chasse-pierres
    peint("M50 200 H362 V230 H50 Z", lineaire(g, 0, 200, 0, 230, ["#e8604a", "#c23a28", "#7a1c10"]));
    trait(g, [[58, 208], [354, 208]], "#f3c65e", 2.400);
    peint("M20 262 L62 200 H90 V262 Z", lineaire(g, 20, 0, 90, 0, ["#f8d766", "#e0a83a", "#a8741c"]));
    for (const k of [0, 1, 2, 3]) trait(g, [[34 + k * 13, 250], [64 + k * 6, 208]], "rgba(110,64,12,.6)", 3);
    ellipse(g, 62, 136, 13, 15, laitonV(g, 49, 75)); ellipse(g, 61, 136, 9, 11, radial(g, 58, 132, 1, 61, 136, 11, ["#ffffff", "#fff0a8", "#f0b13c"]));
    // roues et bielle
    roueBois(g, 104, 244, 29, ["#ff9a72", "#d8482f", "#8a2214"]); roueBois(g, 180, 244, 29, ["#ff9a72", "#d8482f", "#8a2214"]); roueBois(g, 290, 236, 43, ["#ff9a72", "#d8482f", "#8a2214"]);
    courbe(g, "M104 250 L180 250 L290 246", "#5a3e0c", 9); courbe(g, "M104 249 L180 249 L290 245", "#e8c46a", 5.500);
    for (const [x, y] of [[104, 250], [180, 250], [290, 246]]) ellipse(g, x, y, 5, 5, radial(g, x - 1, y - 2, .5, x, y, 6, ["#fff6cc", "#a8741c"]));
    // chevilles de bois
    for (const [x, y] of [[238, 200], [340, 200], [238, 72], [340, 72], [66, 192]]) { ellipse(g, x, y, 3.400, 3.400, "#e8bd80"); cercle(g, x, y, 3.400, "rgba(70,34,10,.6)", 1); }
  });
  finition(g, chemin, { volume: 11, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 150, 122, 70, 4, .6); reflet(g, 112, 48, 26, 3, .8); reflet(g, 286, 45, 60, 3, .55); reflet(g, 184, 92, 9, 5, .8); reflet(g, 238, 110, 3, 34, .45); });
}

// ------------------------------------------------------------------ 67. Manette de jeu
function manette(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = radial(g, 170, 90, 10, 200, 150, 200, ["#8f7ae0", "#6450c0", "#3c2c86"]);
    g.fillRect(0, 0, W, H);
    // poignées à grain et ligne de moule
    for (const s of [-1, 1]) {
      const X = x => 200 + s * x;
      const d = `M${X(152)} 118 C${X(170)} 150 ${X(184)} 200 ${X(180)} 236 C${X(168)} 268 ${X(128)} 268 ${X(104)} 232 C${X(124)} 226 ${X(144)} 196 ${X(152)} 118 Z`;
      remplir(g, d, lineaire(g, X(180), 120, X(110), 250, ["#4a3a9e", "#30246e", "#221850"]));
      g.save(); g.clip(new Path2D(d)); for (let x = 96; x < 190; x += 6) for (let y = 116; y < 266; y += 6) ellipse(g, X(x + (y / 6 % 2) * 3), y, 1.500, 1.500, "rgba(190,176,255,.28)"); g.restore();
      courbe(g, d, "rgba(20,12,50,.6)", 1.800);
      // gâchettes
      piece(g, `M${X(110)} 68 Q${X(82)} 56 ${X(48)} 72 L${X(48)} 86 Q${X(82)} 72 ${X(114)} 86 Z`, lineaire(g, 0, 62, 0, 86, ["#6a6478", "#3a3546", "#1e1a28"]));
    }
    // façade claire centrale
    piece(g, "M150 88 H250 Q262 130 244 176 H156 Q138 130 150 88 Z", lineaire(g, 0, 88, 0, 176, ["#7c68d4", "#5a46b4"]), { contour: "rgba(210,200,255,.45)" });
    // croix directionnelle
    ellipse(g, 116, 120, 32, 32, "#2a2060"); ellipse(g, 116, 119, 29, 29, radial(g, 108, 108, 2, 116, 119, 32, ["#7462cc", "#43349a"]));
    piece(g, "M107 96 H125 V110 H139 V128 H125 V142 H107 V128 H93 V110 H107 Z", lineaire(g, 0, 96, 0, 142, ["#5a5468", "#2c2836", "#16131e"]), { contour: "#0e0b16" });
    for (const [x, y, a] of [[116, 101, 0], [134, 119, 1.570], [116, 137, 3.140], [98, 119, 4.710]]) { g.save(); g.translate(x, y); g.rotate(a); remplir(g, "M0 -3.500 L4 3 H-4 Z", "rgba(236,230,255,.75)"); g.restore(); }
    // quatre boutons bonbon (couleurs seules, aucun symbole de marque)
    ellipse(g, 284, 120, 34, 34, "#2a2060"); ellipse(g, 284, 119, 31, 31, radial(g, 276, 108, 2, 284, 119, 34, ["#7462cc", "#43349a"]));
    for (const [x, y, c] of [[284, 101, ["#fff0b0", "#f8c83a", "#b8820e"]], [302, 119, ["#ffc0b0", "#ee5a44", "#9e2414"]], [284, 137, ["#c4f2c0", "#4fb060", "#1f6a34"]], [266, 119, ["#c4e6ff", "#4fa0dc", "#1f5a90"]]]) { ellipse(g, x, y + 1.800, 10, 10, "rgba(10,4,30,.6)"); ellipse(g, x, y, 9, 9, radial(g, x - 3, y - 3.500, .5, x, y, 10, c)); ellipse(g, x - 2.500, y - 3.500, 3.400, 2.200, "rgba(255,255,255,.8)", -.5); }
    // joysticks
    for (const x of [160, 240]) {
      ellipse(g, x, 170, 25, 25, "#1c1442"); ellipse(g, x, 169, 22, 22, radial(g, x - 6, 160, 1, x, 169, 24, ["#5a5468", "#2c2836", "#120f1a"]));
      cercle(g, x, 168, 16, "rgba(236,230,255,.35)", 1.600); ellipse(g, x, 168, 13, 13, radial(g, x + 3, 173, 1, x, 168, 14, ["#5e586e", "#2a2634"]));
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; trait(g, [[x + Math.cos(a) * 18, 169 + Math.sin(a) * 18], [x + Math.cos(a) * 20.500, 169 + Math.sin(a) * 20.500]], "rgba(236,230,255,.4)", 1.400); }
    }
    // centre : voyant, deux boutons et haut-parleur
    ellipse(g, 200, 110, 13, 13, "#2a2060"); ellipse(g, 200, 110, 10.500, 10.500, radial(g, 197, 106, 1, 200, 110, 11, ["#eafcff", "#6fe0ec", "#1f8aa0"]));
    remplir(g, "M200 103 L202 108 L207 108.500 L203 112 L204.500 117 L200 114 L195.500 117 L197 112 L193 108.500 L198 108 Z", "#ffffffd9");
    for (const x of [176, 224]) piece(g, `M${x - 7} 107 h14 q3 0 3 3 q0 3 -3 3 h-14 q-3 0 -3 -3 q0 -3 3 -3 Z`, "#2a2634", { contour: "rgba(220,212,255,.4)", e: 1 });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) ellipse(g, 188 + j * 6, 132 + i * 6, 1.500, 1.500, "rgba(20,12,50,.7)");
    ["#6ff08c", "#6ff08c", "#6ff08c", "#4a4080"].forEach((c, k) => ellipse(g, 191 + k * 6, 156, 2, 2, c));
    courbe(g, "M132 200 H268", "rgba(20,12,50,.5)", 2); courbe(g, "M132 202 H268", "rgba(200,190,255,.35)", 1.200);
  });
  finition(g, chemin, { volume: 14, liseré: .5, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 146, 92, 26, 5, .6, -.12); reflet(g, 62, 150, 6, 32, .4, .3); reflet(g, 332, 146, 4, 26, .3, -.3); reflet(g, 200, 93, 34, 3, .5); });
}

// ------------------------------------------------------------------ 68. Boule à neige (verre : l'établi se voit un peu à travers)
function bouleneige(g, chemin, fiche, fond) {
  const globe = "M134 206 C110 188 96 158 96 124 C96 66.600 142.600 20 200 20 C257.400 20 304 66.600 304 124 C304 158 290 188 266 206 Q200 226 134 206 Z";
  dansForme(g, chemin, () => {
    // globe
    g.save(); g.clip(new Path2D(globe));
    if (fond) { g.save(); g.globalAlpha = .4; g.drawImage(fond, 0, 0, W, H); g.restore(); }
    g.fillStyle = lineaire(g, 0, 20, 0, 214, ["rgba(38,62,128,.92)", "rgba(88,128,196,.9)", "rgba(196,216,240,.92)"]); g.fillRect(80, 10, 240, 210);
    // lune, étoiles, montagnes
    ellipse(g, 252, 66, 13, 13, "#fff6d2"); ellipse(g, 247, 63, 12, 12, "rgba(62,90,158,.95)");
    for (const [x, y] of [[140, 62], [168, 44], [214, 40], [276, 98], [120, 98], [232, 88]]) { trait(g, [[x - 3, y], [x + 3, y]], "#fff8dc", 1.200); trait(g, [[x, y - 3], [x, y + 3]], "#fff8dc", 1.200); }
    remplir(g, "M90 172 L132 112 L152 138 L186 92 L222 140 L250 108 L312 176 V220 H90 Z", lineaire(g, 0, 90, 0, 190, ["#8fa8d0", "#b9cbe6"]));
    for (const d of ["M132 112 L120 129 L130 126 L136 132 L144 128 Z", "M186 92 L171 112 L181 109 L188 116 L196 110 L202 113 Z", "M250 108 L238 122 L247 120 L253 126 L264 123 Z"]) remplir(g, d, "#ffffff");
    // sapins enneigés
    const sapin = (x, y, h) => { remplir(g, `M${x - 3} ${y - 6} h6 v10 h-6 Z`, "#5a3418"); for (let k = 0; k < 3; k++) { const w = h * (.36 - k * .08), b = y - 4 - k * h * .25; remplir(g, `M${x - w} ${b} Q${x} ${b + 5} ${x + w} ${b} L${x} ${b - h * .42} Z`, k % 2 ? "#2f7a50" : "#256644"); remplir(g, `M${x - w * .46} ${b - h * .22} L${x} ${b - h * .42} L${x + w * .46} ${b - h * .22} Q${x + w * .2} ${b - h * .16} ${x} ${b - h * .22} Q${x - w * .2} ${b - h * .16} ${x - w * .46} ${b - h * .22} Z`, "#ffffff"); } };
    sapin(126, 186, 62); sapin(148, 192, 48); sapin(276, 186, 64); sapin(256, 193, 44);
    // chalet
    remplir(g, "M170 146 H236 V194 H170 Z", lineaire(g, 170, 0, 236, 0, ["#b0683a", "#d08a52", "#94512a"])); for (let y = 152; y < 194; y += 7) trait(g, [[170, y], [236, y]], "rgba(70,30,10,.4)", 1.200);
    remplir(g, "M216 108 H228 V136 H216 Z", "#a8442e"); remplir(g, "M213 104 H231 V111 H213 Z", "#ffffff");
    for (const [x, y, r] of [[224, 96, 4], [229, 88, 5], [226, 78, 6]]) ellipse(g, x, y, r, r * .8, "rgba(255,255,255,.5)");
    remplir(g, "M158 152 L203 114 L248 152 L240 158 L203 128 L166 158 Z", "#ffffff"); courbe(g, "M166 158 L203 128 L240 158", "rgba(110,140,190,.6)", 2);
    remplir(g, "M196 194 V172 Q203 164 210 172 V194 Z", "#6a2c16"); ellipse(g, 207, 184, 1.300, 1.300, "#f8d766");
    for (const x of [178, 217]) { remplir(g, `M${x} 164 h12 v13 h-12 Z`, "#ffe07a"); trait(g, [[x + 6, 164], [x + 6, 177]], "#6a2c16", 1.400); trait(g, [[x, 170.500], [x + 12, 170.500]], "#6a2c16", 1.400); }
    ellipse(g, 203, 146, 5, 5, "#ffe07a"); ellipse(g, 203, 178, 30, 20, "rgba(255,224,122,.12)");
    // sol de neige et bonhomme
    remplir(g, "M84 196 Q130 178 176 192 Q220 200 262 188 Q296 182 316 196 V230 H84 Z", lineaire(g, 0, 182, 0, 222, ["#ffffff", "#dfe9f6", "#aebfda"]));
    ellipse(g, 160, 200, 9, 8, "#ffffff"); ellipse(g, 160, 188, 6.500, 6, "#ffffff"); cercle(g, 160, 200, 9, "rgba(110,140,190,.5)", 1); cercle(g, 160, 188, 6.300, "rgba(110,140,190,.5)", 1);
    trait(g, [[154, 193], [166, 193]], "#d8482f", 3); ellipse(g, 158, 187, 1, 1, "#22140c"); ellipse(g, 162, 187, 1, 1, "#22140c"); trait(g, [[160, 189], [165, 190]], "#f08a2e", 1.800); remplir(g, "M154 183 h12 v-2 h-2 v-6 h-8 v6 h-2 Z", "#22140c");
    // flocons
    for (let k = 0; k < 95; k++) { const a = k * 2.399, r = Math.sqrt(k / 95) * 100; ellipse(g, 200 + Math.cos(a) * r, 118 + Math.sin(a) * r * .95, 1.200 + k % 3 * .6, 1.200 + k % 3 * .6, `rgba(255,255,255,${.65 + k % 3 * .15})`); }
    g.restore();
    // verre : bord épais
    ombreInterne(g, new Path2D(globe), "rgba(14,30,80,.75)", 16, 0, 0); ombreInterne(g, new Path2D(globe), "rgba(255,255,255,.9)", 5, 2, 2);
    // socle en bois rouge, filets dorés
    remplir(g, "M134 202 Q200 224 266 202 L306 222 V292 H94 V222 Z", lineaire(g, 94, 0, 306, 0, ["#5e1a12", "#b8402c", "#e06a50", "#a8301e", "#4e140c"]));
    g.save(); g.globalAlpha = .2; g.globalCompositeOperation = "multiply"; g.fillStyle = "#fff"; g.restore();
    remplir(g, "M130 200 Q200 222 270 200 L280 212 Q200 236 120 212 Z", laitonV(g, 124, 276));
    remplir(g, "M96 268 H304 V278 H96 Z", laitonV(g, 98, 302));
    piece(g, "M150 234 H250 Q256 234 256 240 V258 Q256 264 250 264 H150 Q144 264 144 258 V240 Q144 234 150 234 Z", laitonV(g, 144, 256));
    for (const x of [152, 248]) ellipse(g, x, 249, 2, 2, "#5a3e0c");
    // gravure : flocon et branches
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; trait(g, [[200, 249], [200 + Math.cos(a) * 10, 249 + Math.sin(a) * 10]], "#5a3e0c", 1.800); }
    for (const s of [-1, 1]) { courbe(g, `M${200 + s * 16} 249 H${200 + s * 40}`, "#5a3e0c", 1.600); for (let k = 0; k < 4; k++) courbe(g, `M${200 + s * (20 + k * 6)} 249 l${s * 5} -5 M${200 + s * (20 + k * 6)} 249 l${s * 5} 5`, "#5a3e0c", 1.300); }
    // étoiles dorées du socle
    for (const s of [-1, 1]) for (const [x, y] of [[80, 238], [72, 254]]) ellipse(g, 200 + s * x, y, 2.600, 2.600, "#f3d27a");
  });
  finition(g, chemin, { volume: 9, liseré: .5, grainForce: .02 });
  dansForme(g, chemin, () => { reflet(g, 130, 86, 11, 40, .95, .55); reflet(g, 158, 44, 18, 6, .85, -.5); reflet(g, 284, 152, 5, 26, .6, .35); reflet(g, 140, 226, 22, 4, .6, .1); });
}

// ------------------------------------------------------------------ 69. Coucou suisse
function coucou(g, chemin) {
  dansForme(g, chemin, () => {
    g.drawImage(veinesBois("#8a5228"), 0, 0, W, H);
    const bois = (d, teinte, e = 1.800) => { g.save(); g.clip(new Path2D(d)); g.drawImage(veinesBois(teinte), 0, 0, W, H); g.restore(); courbe(g, d, "rgba(40,18,4,.6)", e); };
    // façade à planches
    bois("M92 100 L200 24 L308 100 V226 L200 248 L92 226 Z", "#b87a42");
    for (let x = 110; x < 300; x += 18) trait(g, [[x, 60], [x, 238]], "rgba(60,28,8,.32)", 1.800);
    // toit : tuiles de bois et rive
    for (const s of [-1, 1]) {
      const X = x => 200 + s * x;
      bois(`M200 12 L${X(146)} 114 Q${X(152)} 126 ${X(138)} 136 L200 46 Z`, "#6a3a1a", 1.400);
      remplir(g, `M200 12 L${X(148)} 114 Q${X(152)} 128 ${X(138)} 137 L200 46 Z`, "rgba(60,24,6,.25)");
      for (let k = 0; k < 9; k++) { const x = 12 + k * 14.500, y = 28 + k * 10.400; remplir(g, `M${X(x - 7)} ${y - 8} L${X(x + 8)} ${y + 3} L${X(x + 4)} ${y + 17} Q${X(x - 3)} ${y + 18} ${X(x - 8)} ${y + 8} Z`, k % 2 ? "#8a4e24" : "#a0602e"); courbe(g, `M${X(x + 8)} ${y + 3} L${X(x + 4)} ${y + 17} Q${X(x - 3)} ${y + 18} ${X(x - 8)} ${y + 8}`, "rgba(40,16,4,.6)", 1.300); }
    }
    ombreInterne(g, new Path2D("M100 128 L200 52 L300 128 V230 L200 250 L100 230 Z"), "rgba(30,10,0,.6)", 12, 0, 8);
    // feuilles de vigne et baies sculptées
    const feuille = (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); remplir(g, `M0 0 Q${l * .3} ${-l * .42} ${l * .62} ${-l * .26} Q${l * .8} ${-l * .3} ${l} 0 Q${l * .8} ${l * .3} ${l * .62} ${l * .26} Q${l * .3} ${l * .42} 0 0 Z`, lineaire(g, 0, -l * .4, 0, l * .4, ["#8fc05a", "#4f8a3a", "#2c5a26"])); trait(g, [[2, 0], [l * .9, 0]], "rgba(230,255,200,.6)", 1.300); for (const k of [.3, .55]) { trait(g, [[l * k, 0], [l * (k + .16), -l * .18]], "rgba(230,255,200,.45)", 1); trait(g, [[l * k, 0], [l * (k + .16), l * .18]], "rgba(230,255,200,.45)", 1); } g.restore(); };
    for (const [x, y, a, l] of [[200, 38, 2.500, 30], [200, 38, .64, 30], [106, 216, -.7, 34], [294, 216, -2.440, 34], [106, 218, .25, 36], [294, 218, 2.890, 36]]) feuille(x, y, a, l);
    for (const [x, y] of [[196, 40], [204, 40], [200, 33], [108, 214], [292, 214], [114, 207], [286, 207]]) ellipse(g, x, y, 4.500, 4.500, radial(g, x - 1.500, y - 2, .5, x, y, 5, ["#ffb0a0", "#e2483a", "#8a1a10"]));
    // porte ouverte et oiseau
    piece(g, "M176 108 V84 Q178 64 200 64 Q222 64 224 84 V108 Z", "#1f0e06", { contour: "#e0b04a", e: 2.600 });
    for (const s of [-1, 1]) piece(g, `M${200 + s * 24} 84 L${200 + s * 40} 78 V106 L${200 + s * 24} 108 Z`, "#c23a28", { contour: "rgba(40,10,4,.6)" });
    ellipse(g, 200, 92, 13, 12, radial(g, 195, 87, 1, 200, 92, 14, ["#9ad8f4", "#3f98cc", "#1f5a8a"])); ellipse(g, 201, 98, 8, 7, "#fff0d0"); ellipse(g, 195, 82, 9, 8.500, radial(g, 192, 79, 1, 195, 82, 10, ["#b4e4fa", "#4fa8d8", "#2a6a9a"]));
    remplir(g, "M188 80 L176 82 L188 86 Z", "#f3a22e"); ellipse(g, 192, 80, 2, 2.200, "#1a0c06"); ellipse(g, 191.400, 79.300, .7, .7, "#fff"); remplir(g, "M206 88 Q216 90 212 100 Q202 98 206 88 Z", "#2a6a9a");
    remplir(g, "M170 107 H230 V113 H170 Z", "#8a4e24");
    // cadran
    ellipse(g, 200, 164, 47, 47, "#3a1c0a"); ellipse(g, 200, 163, 44, 44, radial(g, 186, 146, 4, 200, 163, 46, ["#a86a38", "#74401c", "#4a240c"])); ellipse(g, 200, 163, 29, 29, radial(g, 192, 152, 2, 200, 163, 32, ["#fffaf0", "#f6e4c2", "#d9bc8a"]));
    const rom = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    g.fillStyle = "#fff3d6"; g.font = "bold 10px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    rom.forEach((c, k) => { const a = -Math.PI / 2 + k * Math.PI / 6; g.fillText(c, 200 + Math.cos(a) * 36.500, 163.500 + Math.sin(a) * 36.500); });
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ellipse(g, 200 + Math.cos(a) * 9, 163 + Math.sin(a) * 9, 6, 3.600, "#e2604a", a); } ellipse(g, 200, 163, 4.500, 4.500, "#f3c65e");
    trait(g, [[200, 163], [186, 146]], "#2a1206", 4); trait(g, [[200, 163], [218, 136]], "#2a1206", 3); ellipse(g, 200, 163, 3, 3, "#e8c46a");
    // fleurs peintes sur la façade
    for (const s of [-1, 1]) for (const [x, y, c] of [[74, 140, "#fff3d6"], [80, 164, "#f3c65e"], [72, 186, "#e88aa0"]]) { for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4 - 1.570; ellipse(g, 200 + s * x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.800, 3.200, c, a); } ellipse(g, 200 + s * x, y, 2.600, 2.600, "#8a3a14"); }
    // bandeau bas sculpté
    bois("M86 212 L200 232 L314 212 V228 L200 252 L86 228 Z", "#6a3a1a");
    for (let k = -5; k <= 5; k++) ellipse(g, 200 + k * 19, 236 - Math.abs(k) * 3.600, 5, 5, radial(g, 198 + k * 19, 234 - Math.abs(k) * 3.600, 1, 200 + k * 19, 236 - Math.abs(k) * 3.600, 6, ["#e8bd80", "#a8652e"]));
    // balancier et poids en pomme de pin
    ellipse(g, 200, 266, 22, 21, laitonV(g, 178, 222)); cercle(g, 200, 266, 15, "rgba(90,62,12,.55)", 1.600); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ellipse(g, 200 + Math.cos(a) * 6.500, 266 + Math.sin(a) * 6.500, 4.600, 2.800, "rgba(110,70,10,.7)", a); }
    for (const x of [136, 264]) { remplir(g, `M${x - 20} 242 H${x + 20} V290 H${x - 20} Z`, lineaire(g, x - 16, 0, x + 16, 0, ["#4a240c", "#b87438", "#5a2e10"])); for (let r = 0; r < 6; r++) for (let q = -2; q <= 2; q++) courbe(g, `M${x + q * 8 + (r % 2) * 4 - 4} ${248 + r * 7} q4 7 8 0`, "rgba(30,10,0,.7)", 1.700); }
  });
  finition(g, chemin, { volume: 11, liseré: .45, grainForce: .05 });
  dansForme(g, chemin, () => { reflet(g, 184, 144, 14, 7, .45, -.6); reflet(g, 194, 256, 9, 5, .8, -.4); reflet(g, 142, 66, 26, 4, .35, -.62); });
}

// ------------------------------------------------------------------ 70. Voiture à pédales
function roueVoiture(g, x, y) {
  ellipse(g, x, y, 43, 43, "#17120f"); ellipse(g, x, y, 41, 41, radial(g, x - 12, y - 14, 3, x, y, 43, ["#4a423c", "#2a2420", "#120e0c"]));
  ellipse(g, x, y, 31, 31, radial(g, x - 8, y - 8, 2, x, y, 33, ["#fffdf4", "#f3ead6", "#cdbf9e"])); ellipse(g, x, y, 23, 23, "#8e1c14"); ellipse(g, x, y, 21.500, 21.500, radial(g, x - 7, y - 8, 1, x, y, 23, ["#ff8e72", "#dc3d2c", "#8e1c14"]));
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; trait(g, [[x + Math.cos(a) * 9, y + Math.sin(a) * 9], [x + Math.cos(a) * 20, y + Math.sin(a) * 20]], "#ffe9c4", 2); }
  ellipse(g, x, y, 10.500, 10.500, chromeV(g, x - 10, x + 10)); ellipse(g, x, y, 4, 4, "#8e1c14"); cercle(g, x, y, 37, "rgba(255,255,255,.12)", 1.600);
}
function voiture(g, chemin) {
  dansForme(g, chemin, () => {
    g.fillStyle = lineaire(g, 0, 106, 0, 232, ["#ff8a6c", "#e2432f", "#c42c1e", "#7e160e"]);
    g.fillRect(0, 0, W, H);
    // habitacle sombre, siège en cuir capitonné
    remplir(g, "M190 90 H300 V160 H190 Z", lineaire(g, 0, 100, 0, 156, ["#5a2c18", "#2a120a"]));
    piece(g, "M244 160 V116 Q246 82 274 82 Q304 84 304 132 V160 Z", radial(g, 266, 98, 3, 272, 122, 46, ["#e8b070", "#b06a34", "#6a3614"]), { e: 2 });
    for (const x of [259, 274, 289]) couture(g, `M${x} 90 Q${x - 1} 120 ${x} 150`, "rgba(255,232,196,.65)", 1.100);
    for (const [x, y] of [[266, 104], [281, 104], [266, 124], [281, 124]]) ellipse(g, x, y, 2, 2, "#5a2c10");
    // volant et colonne
    trait(g, [[208, 146], [231, 118]], chromeV(g, 206, 232), 4.500);
    g.save(); g.translate(231, 116); g.rotate(.5); g.strokeStyle = "#1c1410"; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 6, 6, 17, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1.300; g.beginPath(); g.ellipse(-1, 6, 7, 17, 0, Math.PI * .8, Math.PI * 1.500); g.stroke(); g.restore();
    // pare-brise
    piece(g, "M160 136 L186 79 Q188 76 194 78 L208 83 Q211 85 209 90 L192 136 Z", lineaire(g, 164, 0, 210, 0, ["rgba(176,220,232,1)", "rgba(240,252,254,1)", "rgba(140,194,210,1)"]), { contour: "#8d979c", e: 5 });
    trait(g, [[178, 124], [195, 88]], "rgba(255,255,255,.95)", 3.500);
    // carrosserie : capot, caisse, arrière bombé
    const caisse = "M20 210 Q16 176 50 160 C90 142 140 134 188 132 L200 136 Q214 154 248 154 Q286 154 302 130 C338 128 368 142 380 172 Q386 200 372 226 H40 Z";
    remplir(g, caisse, lineaire(g, 0, 130, 0, 226, ["#ff9a7c", "#ee4e38", "#cf3020", "#8a1a10"]));
    courbe(g, "M198 135 Q214 154 248 154 Q286 154 303 129", "rgba(70,6,2,.6)", 6); courbe(g, "M198 134 Q214 153 248 153 Q286 153 303 128", "#eef2f4", 3.500);
    // bande crème et filet, numéro de course
    remplir(g, "M22 186 C90 160 150 156 206 166 C270 176 340 174 382 176 L382 192 C330 194 270 194 206 184 C150 176 90 180 20 204 Z", "#fff0d0"); courbe(g, "M22 209 C90 185 150 181 206 189 C270 199 330 199 382 197", "#f3c65e", 2.200);
    ellipse(g, 226, 180, 24, 24, "#8a1a10"); ellipse(g, 226, 180, 22, 22, "#fffaf0"); g.fillStyle = "#22140c"; g.font = "bold 30px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("7", 226, 181);
    // ouïes du capot
    for (let k = 0; k < 5; k++) { trait(g, [[118 + k * 11, 146 - k * 1.200], [114 + k * 11, 160 - k]], "rgba(70,6,2,.75)", 4); trait(g, [[120 + k * 11, 147 - k * 1.200], [116 + k * 11, 160 - k]], "rgba(255,200,180,.6)", 1.200); }
    // calandre, phare, pare-chocs
    piece(g, "M18 206 Q18 178 40 166 L52 162 Q46 184 50 212 L24 216 Z", chromeV(g, 18, 54)); for (const k of [0, 1, 2, 3]) courbe(g, `M${26 + k * 6} ${178 - k * 3} Q${24 + k * 6} 196 ${28 + k * 6} 212`, "rgba(30,36,40,.7)", 2);
    ellipse(g, 72, 156, 15, 15, chromeV(g, 57, 87)); ellipse(g, 69, 156, 11, 12, radial(g, 65, 151, 1, 69, 156, 13, ["#ffffff", "#fff3b8", "#e8b84a"]));
    // ailes au-dessus des roues
    for (const x of [98, 310]) { const d = `M${x - 54} 226 C${x - 54} 168 ${x + 54} 168 ${x + 54} 226 L${x + 44} 226 C${x + 40} 182 ${x - 40} 182 ${x - 44} 226 Z`; remplir(g, d, lineaire(g, 0, 180, 0, 226, ["#ffb09a", "#e2432f", "#8a1a10"])); courbe(g, d, "rgba(70,6,2,.5)", 1.400); remplir(g, `M${x - 45} 230 C${x - 42} 182 ${x + 42} 182 ${x + 45} 230 Z`, "#2a0c06"); }
    // marchepied chromé, pédalier
    remplir(g, "M138 214 H272 V236 H138 Z", chromeV(g, 138, 272)); trait(g, [[142, 220], [268, 220]], "rgba(255,255,255,.9)", 2);
    for (let x = 150; x < 266; x += 10) trait(g, [[x, 225], [x + 4, 231]], "rgba(40,46,50,.6)", 2);
    // feu arrière, bouchon
    ellipse(g, 372, 184, 6, 9, radial(g, 370, 180, 1, 372, 184, 9, ["#ffd0c0", "#f0402a", "#7e120a"])); ellipse(g, 346, 144, 8, 5, chromeV(g, 338, 354), .3);
    roueVoiture(g, 98, 231); roueVoiture(g, 310, 231);
  });
  finition(g, chemin, { volume: 11, liseré: .55, grainForce: .03 });
  dansForme(g, chemin, () => { reflet(g, 130, 143, 52, 4, .85, -.14); reflet(g, 328, 144, 28, 5, .8, .14); reflet(g, 80, 203, 12, 4, .4, -.6); reflet(g, 292, 203, 12, 4, .4, -.6); });
}

export const DESSINS_LOT5 = { tasse, parapluie, plaid, licorne, boxe, train, manette, bouleneige, coucou, voiture };
