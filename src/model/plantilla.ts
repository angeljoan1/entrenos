import type { Peca, Plantilla, TipusPeca } from "./types";
import { nouId } from "./crear";

/** Zona imprimible d'un A4 vertical amb 10 mm de marge, en mil·límetres. */
export const FULL = { ample: 190, alt: 277 } as const;
/** Quadrícula on s'ajusten posicions i mides. */
export const PAS = 5;
const MIN_AMPLE = 15;
const MIN_ALT: Record<TipusPeca, number> = {
  mitjaPista: 15,
  pistaSencera: 10,
  linies: 10,
  quadricula: 10,
  capcalera: 8,
};

/** Les pistes mantenen la proporció (alt / ample), comptant el metre de marge del dibuix. */
export function proporcio(tipus: TipusPeca): number | null {
  if (tipus === "mitjaPista") return 16 / 17;
  if (tipus === "pistaSencera") return 17 / 30;
  return null;
}

const MIDA_NOVA: Record<TipusPeca, [number, number]> = {
  mitjaPista: [60, 0],
  pistaSencera: [100, 0],
  linies: [90, 40],
  quadricula: [60, 60],
  capcalera: [190, 25],
};

function ajustar(v: number): number {
  return Math.round(v / PAS) * PAS;
}

function limitar(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max);
}

function arrodonir(v: number): number {
  return Math.round(v * 100) / 100;
}

export function crearPeca(tipus: TipusPeca, x: number, y: number, ample: number, alt = 0): Peca {
  const r = proporcio(tipus);
  return { id: nouId(), tipus, x, y, ample, alt: r ? arrodonir(ample * r) : alt };
}

/** Peça nova amb la mida per defecte, centrada al full. */
export function novaPeca(tipus: TipusPeca): Peca {
  const [ample, alt] = MIDA_NOVA[tipus];
  const p = crearPeca(tipus, 0, 0, ample, alt);
  return { ...p, x: ajustar((FULL.ample - p.ample) / 2), y: ajustar((FULL.alt - p.alt) / 2) };
}

/** Desplaça la peça sobre la quadrícula sense que surti del full. */
export function moure(p: Peca, dx: number, dy: number): Peca {
  return {
    ...p,
    x: limitar(ajustar(p.x + dx), 0, FULL.ample - p.ample),
    y: limitar(ajustar(p.y + dy), 0, FULL.alt - p.alt),
  };
}

/** Canvia la mida des de la cantonada inferior dreta. Les pistes conserven la proporció. */
export function redimensionar(p: Peca, dx: number, dy: number): Peca {
  const r = proporcio(p.tipus);
  let ample = limitar(ajustar(p.ample + dx), MIN_AMPLE, FULL.ample - p.x);
  if (r) {
    let alt = ample * r;
    if (alt > FULL.alt - p.y) {
      alt = FULL.alt - p.y;
      ample = alt / r;
    }
    return { ...p, ample: arrodonir(ample), alt: arrodonir(alt) };
  }
  const alt = limitar(ajustar(p.alt + dy), MIN_ALT[p.tipus], FULL.alt - p.y);
  return { ...p, ample, alt };
}

/** Com el full de la llibreta: capçalera, cinc mitges pistes amb línies al costat i una pista sencera a baix. */
export function plantillaPerDefecte(nom: string): Plantilla {
  const peces: Peca[] = [crearPeca("capcalera", 0, 0, 190, 25)];
  for (let i = 0; i < 5; i++) {
    const y = 30 + i * 35;
    peces.push(crearPeca("mitjaPista", 0, y, 35), crearPeca("linies", 40, y, 150, 35));
  }
  peces.push(crearPeca("pistaSencera", 0, 210, 115), crearPeca("linies", 120, 210, 70, 65));
  return { id: nouId(), nom, peces };
}

export function duplicarPlantilla(p: Plantilla, sufix: string): Plantilla {
  return {
    id: nouId(),
    nom: `${p.nom} ${sufix}`.trim(),
    peces: p.peces.map((q) => ({ ...q, id: nouId() })),
  };
}
