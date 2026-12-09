import type { Element, Punt, TipusJugador } from "@/model/types";

// Pista FIBA en metres.
//  - Pista sencera horitzontal: x de 0 a 28 (llarg), y de 0 a 15 (ample).
//  - Mitja pista vertical amb la cistella a dalt: x de 0 a 15 (ample), y de 0 a 14 (fins a la línia central).
// Hi ha un marge d'1 m al voltant per poder col·locar jugadors fora de la pista (serveis de banda/fons).

export const LLARG = 28;
export const AMPLE = 15;
export const MIG_LLARG = 14;
export const MARGE = 1;

const CENTRE_AMPLE = AMPLE / 2;
/** Distància de la línia de fons al centre de l'anella. */
const CISTELLA = 1.575;
/** Distància de la línia de fons a la cara del tauler. */
const TAULER = 1.2;
const AMPLE_TAULER = 1.8;
const RADI_ANELLA = 0.225;
const ZONA_AMPLE = 4.9;
const ZONA_LLARG = 5.8;
const RADI_TIRS_LLIURES = 1.8;
const RADI_TRIPLE = 6.75;
const TRIPLE_BANDA = 0.9;
const RADI_NO_CARREGA = 1.25;
const RADI_CENTRAL = 1.8;

export type PistaDibuix = "mitja" | "sencera";

export interface Mides {
  ample: number;
  alt: number;
  viewBox: string;
}

export function mides(pista: PistaDibuix): Mides {
  const ample = pista === "sencera" ? LLARG : AMPLE;
  const alt = pista === "sencera" ? AMPLE : MIG_LLARG;
  return {
    ample,
    alt,
    viewBox: `${-MARGE} ${-MARGE} ${ample + 2 * MARGE} ${alt + 2 * MARGE}`,
  };
}

/** Línies de la pista com a polilínies (els arcs es mostregen). */
export interface Traç {
  punts: Punt[];
  tancat?: boolean;
  discontinu?: boolean;
}

/**
 * Traços d'una meitat de pista en coordenades locals:
 * `a` = distància des de la línia de fons, `c` = posició al llarg de l'amplada.
 */
function meitatLocal(): Traç[] {
  const t: Traç[] = [];
  const zona0 = CENTRE_AMPLE - ZONA_AMPLE / 2;
  const zona1 = CENTRE_AMPLE + ZONA_AMPLE / 2;

  // Zona
  t.push({ punts: [{ x: 0, y: zona0 }, { x: ZONA_LLARG, y: zona0 }, { x: ZONA_LLARG, y: zona1 }, { x: 0, y: zona1 }] });

  // Cercle de tirs lliures: meitat de fora contínua, meitat de dins discontínua.
  t.push({ punts: arc({ x: ZONA_LLARG, y: CENTRE_AMPLE }, RADI_TIRS_LLIURES, -90, 90) });
  t.push({ punts: arc({ x: ZONA_LLARG, y: CENTRE_AMPLE }, RADI_TIRS_LLIURES, 90, 270), discontinu: true });

  // Línia de triple: rectes a 0,9 m de la banda i arc de 6,75 m.
  const dy = CENTRE_AMPLE - TRIPLE_BANDA;
  // L'arc talla les rectes on |c - centre| = dy; d'allà fins al fons les rectes són paral·leles a la banda.
  const angle = (Math.asin(dy / RADI_TRIPLE) * 180) / Math.PI;
  t.push({
    punts: [
      { x: 0, y: TRIPLE_BANDA },
      ...arc({ x: CISTELLA, y: CENTRE_AMPLE }, RADI_TRIPLE, -angle, angle),
      { x: 0, y: AMPLE - TRIPLE_BANDA },
    ],
  });

  // Tauler, suport i anella
  t.push({ punts: [{ x: TAULER, y: CENTRE_AMPLE - AMPLE_TAULER / 2 }, { x: TAULER, y: CENTRE_AMPLE + AMPLE_TAULER / 2 }] });
  t.push({ punts: [{ x: TAULER, y: CENTRE_AMPLE }, { x: CISTELLA - RADI_ANELLA, y: CENTRE_AMPLE }] });
  t.push({ punts: arc({ x: CISTELLA, y: CENTRE_AMPLE }, RADI_ANELLA, 0, 360), tancat: true });

  // Semicercle de no-càrrega, amb els trams rectes fins al tauler
  t.push({
    punts: [
      { x: TAULER, y: CENTRE_AMPLE - RADI_NO_CARREGA },
      ...arc({ x: CISTELLA, y: CENTRE_AMPLE }, RADI_NO_CARREGA, -90, 90),
      { x: TAULER, y: CENTRE_AMPLE + RADI_NO_CARREGA },
    ],
  });
  return t;
}

/** Arc en coordenades locals (a, c): angle 0 apunta cap al centre de la pista. Graus. */
function arc(centre: Punt, r: number, de: number, a: number, passos = 48): Punt[] {
  const punts: Punt[] = [];
  for (let i = 0; i <= passos; i++) {
    const g = ((de + ((a - de) * i) / passos) * Math.PI) / 180;
    punts.push({ x: centre.x + r * Math.cos(g), y: centre.y + r * Math.sin(g) });
  }
  return punts;
}

function transformar(traços: Traç[], f: (p: Punt) => Punt): Traç[] {
  return traços.map((t) => ({ ...t, punts: t.punts.map(f) }));
}

export function traçosPista(pista: PistaDibuix): Traç[] {
  const local = meitatLocal();
  if (pista === "mitja") {
    // a → y (cap avall), c → x
    return [
      { punts: [{ x: 0, y: 0 }, { x: AMPLE, y: 0 }, { x: AMPLE, y: MIG_LLARG }, { x: 0, y: MIG_LLARG }], tancat: true },
      ...transformar(local, (p) => ({ x: p.y, y: p.x })),
      { punts: arc({ x: MIG_LLARG, y: CENTRE_AMPLE }, RADI_CENTRAL, 90, 270).map((p) => ({ x: p.y, y: p.x })) },
    ];
  }
  return [
    { punts: [{ x: 0, y: 0 }, { x: LLARG, y: 0 }, { x: LLARG, y: AMPLE }, { x: 0, y: AMPLE }], tancat: true },
    { punts: [{ x: LLARG / 2, y: 0 }, { x: LLARG / 2, y: AMPLE }] },
    { punts: arc({ x: LLARG / 2, y: CENTRE_AMPLE }, RADI_CENTRAL, 0, 360), tancat: true },
    ...local,
    ...transformar(local, (p) => ({ x: LLARG - p.x, y: p.y })),
  ];
}

export function camiTraç(t: Traç): string {
  const d = t.punts.map((p, i) => `${i ? "L" : "M"}${arrodonir(p.x)} ${arrodonir(p.y)}`).join("");
  return t.tancat ? d + "Z" : d;
}

function arrodonir(n: number): number {
  return Math.round(n * 1000) / 1000;
}

// ---- Corbes quadràtiques ----

export function puntCorba(p0: Punt, c: Punt, p2: Punt, t: number): Punt {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y,
  };
}

export function tangentCorba(p0: Punt, c: Punt, p2: Punt, t: number): Punt {
  return {
    x: 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p2.x - c.x),
    y: 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p2.y - c.y),
  };
}

/** Punt de la corba a t = 0,5: és on es mostra el tirador per corbar-la. */
export function puntMig(p0: Punt, c: Punt, p2: Punt): Punt {
  return puntCorba(p0, c, p2, 0.5);
}

/** Punt de control perquè la corba passi per `mig` a t = 0,5. */
export function controlDesDeMig(p0: Punt, p2: Punt, mig: Punt): Punt {
  return { x: 2 * mig.x - (p0.x + p2.x) / 2, y: 2 * mig.y - (p0.y + p2.y) / 2 };
}

export function mitjana(a: Punt, b: Punt): Punt {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function distancia(a: Punt, b: Punt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Longitud aproximada de la corba. */
export function longitudCorba(p0: Punt, c: Punt, p2: Punt, passos = 32): number {
  let l = 0;
  let ant = p0;
  for (let i = 1; i <= passos; i++) {
    const p = puntCorba(p0, c, p2, i / passos);
    l += distancia(ant, p);
    ant = p;
  }
  return l;
}

function unitari(v: Punt): Punt {
  const l = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / l, y: v.y / l };
}

/** Busca el t on la corba deixa `marge` metres abans del final. */
function tAbansDelFinal(p0: Punt, c: Punt, p2: Punt, marge: number): number {
  const l = longitudCorba(p0, c, p2);
  if (l <= marge) return 0;
  return 1 - marge / l;
}

export interface FormaLinia {
  /** Camí principal (SVG d). */
  cami: string;
  /** Cap de fletxa (polígon) o barra del bloqueig (segment), si n'hi ha. */
  fletxa?: Punt[];
  barra?: [Punt, Punt];
}

const MIDA_FLETXA = 0.45;
const AMPLE_BARRA = 0.9;
const ONA_AMPLITUD = 0.18;
const ONA_LLARGADA = 0.45;

export function formaLinia(
  tipus: "moviment" | "passada" | "bot" | "bloqueig" | "linia",
  p0: Punt,
  c: Punt,
  p2: Punt,
): FormaLinia {
  const dir = unitari(tangentCorba(p0, c, p2, 1));
  const normal = { x: -dir.y, y: dir.x };

  if (tipus === "bloqueig") {
    const barra: [Punt, Punt] = [
      { x: p2.x + (normal.x * AMPLE_BARRA) / 2, y: p2.y + (normal.y * AMPLE_BARRA) / 2 },
      { x: p2.x - (normal.x * AMPLE_BARRA) / 2, y: p2.y - (normal.y * AMPLE_BARRA) / 2 },
    ];
    return { cami: camiQuadratic(p0, c, p2), barra };
  }

  if (tipus === "linia") return { cami: camiQuadratic(p0, c, p2) };

  const base = { x: p2.x - dir.x * MIDA_FLETXA, y: p2.y - dir.y * MIDA_FLETXA };
  const fletxa = [
    p2,
    { x: base.x + (normal.x * MIDA_FLETXA) / 2, y: base.y + (normal.y * MIDA_FLETXA) / 2 },
    { x: base.x - (normal.x * MIDA_FLETXA) / 2, y: base.y - (normal.y * MIDA_FLETXA) / 2 },
  ];

  if (tipus === "bot") return { cami: camiZigzag(p0, c, p2), fletxa };

  // La línia s'acaba a la base de la fletxa perquè la punta quedi neta.
  const tFi = tAbansDelFinal(p0, c, p2, MIDA_FLETXA * 0.8);
  const [q0, qc, q2] = retallarCorba(p0, c, p2, tFi);
  return { cami: camiQuadratic(q0, qc, q2), fletxa };
}

function camiQuadratic(p0: Punt, c: Punt, p2: Punt): string {
  const r = arrodonir;
  return `M${r(p0.x)} ${r(p0.y)}Q${r(c.x)} ${r(c.y)} ${r(p2.x)} ${r(p2.y)}`;
}

/** Part inicial de la corba fins a t (de Casteljau). */
function retallarCorba(p0: Punt, c: Punt, p2: Punt, t: number): [Punt, Punt, Punt] {
  const c1 = { x: p0.x + (c.x - p0.x) * t, y: p0.y + (c.y - p0.y) * t };
  return [p0, c1, puntCorba(p0, c, p2, t)];
}

/** Zig-zag seguint la corba; deixa un tram recte al final per a la fletxa. */
function camiZigzag(p0: Punt, c: Punt, p2: Punt): string {
  const l = longitudCorba(p0, c, p2);
  const tFi = tAbansDelFinal(p0, c, p2, MIDA_FLETXA * 1.6);
  const semiones = Math.max(2, Math.round((l * tFi) / (ONA_LLARGADA / 2)));
  const punts: Punt[] = [p0];
  for (let i = 1; i < semiones; i++) {
    const t = (tFi * i) / semiones;
    const p = puntCorba(p0, c, p2, t);
    const d = unitari(tangentCorba(p0, c, p2, t));
    const s = i % 2 ? ONA_AMPLITUD : -ONA_AMPLITUD;
    punts.push({ x: p.x - d.y * s, y: p.y + d.x * s });
  }
  punts.push(puntCorba(p0, c, p2, tFi));
  const dir = unitari(tangentCorba(p0, c, p2, 1));
  punts.push({ x: p2.x - dir.x * MIDA_FLETXA * 0.8, y: p2.y - dir.y * MIDA_FLETXA * 0.8 });
  return punts.map((p, i) => `${i ? "L" : "M"}${arrodonir(p.x)} ${arrodonir(p.y)}`).join("");
}

// ---- Numeració automàtica ----

/** El número més petit que encara no fa servir cap jugador d'aquest tipus. */
export function seguentNumero(elements: Element[], tipus: TipusJugador): number {
  const usats = new Set(elements.flatMap((e) => (e.tipus === tipus ? [e.numero] : [])));
  let n = 1;
  while (usats.has(n)) n++;
  return n;
}

/** Limita un punt a la pista més el marge. */
export function dinsLimits(p: Punt, pista: PistaDibuix): Punt {
  const { ample, alt } = mides(pista);
  return {
    x: Math.min(ample + MARGE, Math.max(-MARGE, p.x)),
    y: Math.min(alt + MARGE, Math.max(-MARGE, p.y)),
  };
}
