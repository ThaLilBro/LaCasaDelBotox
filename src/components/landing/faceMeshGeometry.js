// Geometría del rostro en vista 3/4 mirando a la IZQUIERDA y ligeramente hacia ARRIBA.
// Espacio de coordenadas 440 x 540. Todos los paneles comparten vértices exactos
// (malla "low-poly" anatómica), de modo que no quedan huecos ni solapes.

export const VIEWBOX = { width: 440, height: 540 };

// Inclinación general de la cabeza: el rostro mira hacia arriba (rotación horaria
// alrededor de la zona del oído, así la nariz y el mentón se elevan).
const TILT = (9 * Math.PI) / 180;
const PIVOT = [300, 262];
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);
const rot = ([x, y]) => {
  const dx = x - PIVOT[0];
  const dy = y - PIVOT[1];
  return [+(PIVOT[0] + dx * COS - dy * SIN).toFixed(1), +(PIVOT[1] + dx * SIN + dy * COS).toFixed(1)];
};
const unrot = ([x, y]) => {
  const dx = x - PIVOT[0];
  const dy = y - PIVOT[1];
  return [PIVOT[0] + dx * COS + dy * SIN, PIVOT[1] - dx * SIN + dy * COS];
};
// Rota todas las parejas "x y" de un trazo SVG escrito con comandos absolutos M/C/Z
const rp = (d) =>
  d.replace(/(-?\d+\.?\d*)[ ]+(-?\d+\.?\d*)/g, (_, x, y) => {
    const [rx, ry] = rot([parseFloat(x), parseFloat(y)]);
    return `${rx} ${ry}`;
  });

const V0 = {
  // ── Perfil frontal (silueta) ──────────────────────────────────────────
  crown: [262, 38],
  top: [206, 50],
  p0: [162, 70], // inicio de la frente
  p1: [143, 100], // frente
  p2: [141, 130], // arco supraorbitario
  p3: [150, 158], // nasion (raíz nasal)
  p4: [130, 184], // dorso nasal
  p5: [104, 222], // punta nasal
  p5b: [108, 234], // base de la punta
  p6: [122, 243], // subnasal
  pUl0: [118, 257], // arco de cupido
  pUl: [108, 269], // labio superior (punta)
  pSt: [121, 283], // estomion
  pLl: [109, 297], // labio inferior (punta)
  pMl: [125, 313], // surco mentolabial
  pog: [116, 339], // pogonion (mentón)
  chinB: [126, 357], // curva inferior del mentón
  menton: [150, 366],

  // ── Cejas / órbita ───────────────────────────────────────────────────
  A: [168, 147], // inicio ceja cercana
  browArch: [206, 136],
  templeLo: [258, 152], // cola de ceja / sien
  B: [170, 176], // esquina interna superior de la órbita
  n1: [158, 204], // pared lateral de la nariz
  orbOut: [268, 196], // borde orbitario externo
  orbLowOut: [240, 222],
  orbLowMid: [206, 228],
  orbLowIn: [178, 224],

  // ── Mejilla ──────────────────────────────────────────────────────────
  arch: [274, 216], // arco cigomático
  cheekBack: [284, 262],
  K1: [214, 296],
  K2: [256, 284],

  // ── Surco nasogeniano y boca ─────────────────────────────────────────
  N1: [152, 238], // ala nasal
  N2: [158, 262],
  N3: [172, 290], // comisura labial
  L1: [166, 316],

  // ── Mandíbula ────────────────────────────────────────────────────────
  Jc: [186, 358],
  J1: [222, 346],
  Jb: [254, 326],
  G: [282, 300], // ángulo mandibular

  // ── Cráneo ───────────────────────────────────────────────────────────
  templeHi: [248, 96],
  t2: [292, 108],
  t3: [304, 150],
  t4: [340, 172],
  t5: [342, 240],
  crownB: [322, 62],
  back1: [376, 140],
  back2: [388, 222],
  occiput: [372, 296],
  occ1: [346, 316],
  earTop: [298, 172],
  earLow: [294, 246],

  // ── Cuello ───────────────────────────────────────────────────────────
  sub1: [186, 358],
  nf1: [190, 418],
  nf2: [192, 500],
  nkMid: [228, 404],
  nkBot: [240, 500],
  nb1: [346, 376],
  nb2: [352, 500],
};

const V = Object.fromEntries(Object.entries(V0).map(([k, p]) => [k, rot(p)]));

// ───────────────────────── Paneles interactivos ─────────────────────────
export const INTERACTIVE_PANELS = [
  {
    zoneId: 'frente',
    points: [V.p0, V.top, V.templeHi, V.templeLo, V.browArch, V.A, V.p2, V.p1],
  },
  {
    zoneId: 'entrecejo',
    points: [V.p2, V.A, V.B, V.p3],
  },
  {
    zoneId: 'ojos',
    points: [V.A, V.browArch, V.templeLo, V.orbOut, V.orbLowOut, V.orbLowMid, V.orbLowIn, V.n1, V.B],
  },
  {
    zoneId: 'nariz',
    points: [V.p3, V.B, V.n1, V.N1, V.p6, V.p5b, V.p5, V.p4],
  },
  {
    zoneId: 'pomulos',
    points: [V.orbLowIn, V.orbLowMid, V.orbLowOut, V.arch, V.cheekBack, V.K2, V.K1, V.N3, V.N2, V.N1, V.n1],
  },
  {
    zoneId: 'labios',
    points: [V.p6, V.N1, V.N2, V.N3, V.L1, V.pMl, V.pLl, V.pSt, V.pUl, V.pUl0],
  },
  {
    zoneId: 'mandibula',
    points: [V.N3, V.K1, V.K2, V.cheekBack, V.G, V.Jb, V.J1, V.Jc, V.L1],
  },
  {
    zoneId: 'menton',
    points: [V.pMl, V.L1, V.Jc, V.menton, V.chinB, V.pog],
  },
];

// ───────────────────────── Paneles estructurales ────────────────────────
export const STRUCTURAL_PANELS = [
  // Cráneo y sien
  { points: [V.top, V.crown, V.crownB, V.t2, V.templeHi], dissolve: 0.12 },
  { points: [V.templeHi, V.t2, V.t3, V.templeLo], dissolve: 0.14 },
  { points: [V.crownB, V.back1, V.t4, V.t3, V.t2], dissolve: 0.48 },
  { points: [V.templeLo, V.t3, V.earTop, V.orbOut], dissolve: 0.1 },
  { points: [V.t3, V.t4, V.t5, V.earLow, V.earTop], dissolve: 0.38 },
  { points: [V.back1, V.back2, V.t5, V.t4], dissolve: 0.7 },
  // Región cigomática / pre-auricular
  { points: [V.orbOut, V.orbLowOut, V.arch], dissolve: 0.05 },
  { points: [V.orbOut, V.arch, V.cheekBack, V.earLow, V.earTop], dissolve: 0.12 },
  { points: [V.cheekBack, V.earLow, V.G], dissolve: 0.1 },
  { points: [V.earLow, V.t5, V.occ1, V.G], dissolve: 0.34 },
  { points: [V.t5, V.back2, V.occiput, V.occ1], dissolve: 0.68 },
  // Cuello
  { points: [V.Jc, V.J1, V.nkMid, V.nf1], dissolve: 0.14 },
  { points: [V.J1, V.Jb, V.G, V.occ1, V.nb1, V.nkMid], dissolve: 0.34 },
  { points: [V.nf1, V.nkMid, V.nkBot, V.nf2], dissolve: 0.55 },
  { points: [V.nkMid, V.nb1, V.nb2, V.nkBot], dissolve: 0.76 },
];

// ───────────────────────── Utilidades de trazo ──────────────────────────
// Curva suave (Catmull-Rom → Bézier) que pasa exactamente por los puntos dados.
function smooth(pts) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

// Ojo cercano en perspectiva 3/4 (mirando a la izquierda y hacia arriba)
const EYE_CENTER = [207, 182];
export const EYE = {
  shape: rp('M 176 189 C 190 174, 216 167, 236 174 C 218 192, 194 196, 176 189 Z'),
  upperLid: rp('M 176 189 C 190 174, 216 167, 236 174'),
  lowerLid: rp('M 176 189 C 194 196, 218 192, 236 174'),
  crease: rp('M 180 180 C 196 161, 222 156, 244 165'),
  lash: rp('M 236 174 C 242 173, 246 170, 251 163'),
  underFold: rp('M 184 201 C 202 209, 226 205, 246 188'),
  iris: (() => {
    const [cx, cy] = rot([196, 183]);
    const [gx, gy] = rot([193.2, 180.4]);
    return { cx, cy, r: 9.2, pupilR: 3.6, glintX: gx, glintY: gy };
  })(),
};

export const FEATURE_PATHS = {
  // Perfil
  skullTop: smooth([V.crown, V.top, V.p0]),
  profile: smooth([V.p0, V.p1, V.p2, V.p3, V.p4, V.p5, V.p5b, V.p6]),
  lips: smooth([V.p6, V.pUl0, V.pUl, V.pSt, V.pLl, V.pMl, V.pog, V.chinB, V.menton]),
  jaw: smooth([V.menton, V.Jc, V.J1, V.Jb, V.G]),
  ramus: smooth([V.G, rot([284, 286]), V.cheekBack]),

  // Cuello
  neckFront: smooth([V.sub1, V.nf1, V.nf2]),
  neckBack: '',
  skullBack: smooth([V.crown, V.crownB, V.back1, V.back2, V.occiput, V.occ1, rot([347, 346]), V.nb1, V.nb2]),

  // Ceja
  brow: rp('M 164 151 C 176 142, 190 136, 206 135 C 226 135, 244 143, 258 152'),

  // Nariz
  alaCrease: rp('M 156 206 C 160 222, 158 234, 146 240 C 138 244, 128 245, 120 244'),
  nostril: rp('M 131 238 C 135 241, 141 240, 143 235'),
  sidewall: rp('M 150 168 C 156 182, 158 196, 156 206'),

  // Labios (3/4)
  lipSeam: rp('M 121 283 C 138 288, 156 292, 170 291'),
  upperBorder: rp('M 118 257 C 130 258, 148 271, 168 288'),
  lowerBorder: rp('M 109 297 C 124 308, 148 311, 166 300'),

  // Contornos sutiles de relieve
  cheekbone: rp('M 178 226 C 210 234, 248 228, 274 216'),
  masseter: rp('M 262 286 C 252 302, 234 320, 206 332'),

  // Oreja
  earOuter: rp('M 302 176 C 324 169, 332 196, 325 218 C 319 236, 308 246, 298 240'),
  earInner: rp('M 308 189 C 319 188, 322 203, 317 215 C 313 225, 306 229, 302 227'),
};

// Puntos ancla (nodos pulsantes) de cada zona, ya rotados con la inclinación de la cabeza
export const ZONE_ANCHORS = {
  frente: [rot([196, 100])],
  entrecejo: [rot([157, 148])],
  ojos: [rot([252, 186]), rot([206, 214])],
  nariz: [rot([128, 208])],
  pomulos: [rot([222, 254])],
  labios: [rot([141, 276])],
  mandibula: [rot([244, 314])],
  menton: [rot([150, 340])],
};

export function pointsToString(pts) {
  return pts.map(([x, y]) => `${x},${y}`).join(' ');
}

export function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distanceToPolygonEdges(x, y, poly) {
  let minDist = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j];
    const [bx, by] = poly[i];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    const d = Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
    if (d < minDist) minDist = d;
  }
  return minDist;
}

// Relieve 3D aproximado (0..1.25) para curvar la retícula de puntos
function getSurfaceElevation(x, y) {
  const bumps = [
    { cx: 180, cy: 100, rx: 54, ry: 48, h: 0.7 }, // frente
    { cx: 112, cy: 214, rx: 22, ry: 24, h: 0.95 }, // nariz
    { cx: 214, cy: 244, rx: 44, ry: 32, h: 0.88 }, // pómulo
    { cx: 120, cy: 284, rx: 20, ry: 18, h: 0.66 }, // labios
    { cx: 128, cy: 342, rx: 24, ry: 22, h: 0.66 }, // mentón
    { cx: 232, cy: 330, rx: 50, ry: 22, h: 0.54 }, // mandíbula
    { cx: 296, cy: 150, rx: 78, ry: 100, h: 0.6 }, // cráneo
  ];
  let z = 0.16;
  for (const b of bumps) {
    const nx = (x - b.cx) / b.rx;
    const ny = (y - b.cy) / b.ry;
    const d2 = nx * nx + ny * ny;
    if (d2 < 2.2) z += b.h * Math.exp(-d2 * 1.45);
  }
  return Math.min(1.25, z);
}

function hash2D(i, j) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function buildFaceDots() {
  const dots = [];
  const stepX = 6.5;
  const stepY = 6.3;

  for (let row = 0, gy = 22; gy <= 520; row++, gy += stepY) {
    const rowOffset = (row % 2) * (stepX * 0.5);
    for (let col = 0, gx = 80 + rowOffset; gx <= 400; col++, gx += stepX) {
      const z = getSurfaceElevation(gx, gy);
      const warpX = gx - (z - 0.35) * 3.4 + Math.sin(gy * 0.032) * 1.2;
      const warpY = gy - (z - 0.35) * 2.8 + Math.cos(gx * 0.028) * 1.0;

      // Hueco del ojo para que la línea del párpado se lea limpia
      const [ux, uy] = unrot([warpX, warpY]);
      const eyeD = ((ux - 207) / 34) ** 2 + ((uy - 182) / 12) ** 2;
      if (eyeD < 1) continue;

      let zoneId = null;
      let dissolve = 0;
      let edgeDist = 99;

      for (const panel of INTERACTIVE_PANELS) {
        if (pointInPolygon(warpX, warpY, panel.points)) {
          zoneId = panel.zoneId;
          edgeDist = distanceToPolygonEdges(warpX, warpY, panel.points);
          break;
        }
      }

      let inHead = zoneId !== null;
      if (!inHead) {
        for (const sp of STRUCTURAL_PANELS) {
          if (pointInPolygon(warpX, warpY, sp.points)) {
            inHead = true;
            dissolve = sp.dissolve;
            edgeDist = distanceToPolygonEdges(warpX, warpY, sp.points);
            break;
          }
        }
      }

      const rnd = hash2D(row, col);
      const rnd2 = hash2D(col + 19, row + 43);

      if (!inHead) {
        const backDrift = warpX > 330 && warpY > 60 && warpY < 330 && warpX < 398;
        const neckDrift = warpY > 380 && warpY < 506 && warpX > 196 && warpX < 352;
        if ((backDrift && rnd > 0.8) || (neckDrift && rnd > 0.86)) {
          dots.push({
            x: warpX + (rnd - 0.5) * 10,
            y: warpY + (rnd2 - 0.5) * 10,
            z: 0.22,
            zoneId: null,
            isTrailing: true,
            isEdge: false,
            baseRadius: 0.72 + rnd2 * 0.9,
            baseAlpha: 0.18 + rnd * 0.24,
            phase: rnd * Math.PI * 2,
            scatterAngle: rnd2 * Math.PI * 2,
          });
        }
        continue;
      }

      if (dissolve > 0) {
        const rightBias = Math.max(0, (warpX - 290) / 100);
        const bottomBias = Math.max(0, (warpY - 390) / 110);
        const dropProb = dissolve * 0.5 + rightBias * 0.34 + bottomBias * 0.38;
        if (rnd < dropProb) continue;
      }

      const isEdge = edgeDist < 3.2;
      const scatter = dissolve > 0.25 ? dissolve * 6.5 : 0;

      dots.push({
        x: warpX + (rnd - 0.5) * scatter,
        y: warpY + (rnd2 - 0.5) * scatter,
        z,
        zoneId,
        isTrailing: false,
        isEdge,
        baseRadius: (isEdge ? 1.28 : 0.92) + z * 0.58,
        baseAlpha: Math.min(0.95, (isEdge ? 0.72 : 0.44) + z * 0.32 - dissolve * 0.2),
        phase: warpX * 0.025 + warpY * 0.022 + rnd * 0.8,
        scatterAngle: rnd2 * Math.PI * 2,
      });
    }
  }

  return dots;
}
