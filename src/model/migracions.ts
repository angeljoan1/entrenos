import type {
  Bloc,
  DadesApp,
  Element,
  MidaDiagrama,
  Peca,
  Plantilla,
  Punt,
  Sessio,
  TipusPeca,
  TipusPista,
} from "./types";
import { nouId } from "./crear";
import { VERSIO_ACTUAL } from "./versio";

export type ResultatMigracio =
  | { ok: true; dades: DadesApp }
  | { ok: false; motiu: "format" | "versio-futura" };

type Crua = Record<string, unknown>;

/**
 * Migracions de la versió N a la N+1. Quan es canviï el model:
 *   1. pujar VERSIO_ACTUAL a versio.ts,
 *   2. afegir aquí MIGRACIONS[N] = (d) => { ...convertir... },
 *   3. adaptar normalitzar() a la forma nova,
 *   4. afegir un test amb dades reals de la versió N.
 */
const MIGRACIONS: Record<number, (d: Crua) => Crua> = {};

export function migrar(crua: unknown): ResultatMigracio {
  if (!esObjecte(crua) || typeof crua.version !== "number" || !Number.isInteger(crua.version)) {
    return { ok: false, motiu: "format" };
  }
  if (crua.version > VERSIO_ACTUAL) return { ok: false, motiu: "versio-futura" };

  let d: Crua = crua;
  for (let v = crua.version; v < VERSIO_ACTUAL; v++) {
    const pas = MIGRACIONS[v];
    if (!pas) return { ok: false, motiu: "format" };
    d = { ...pas(d), version: v + 1 };
  }
  return { ok: true, dades: normalitzar(d) };
}

/** Garanteix que totes les dades tenen la forma del model actual, sense llançar errors. */
function normalitzar(d: Crua): DadesApp {
  return {
    version: VERSIO_ACTUAL,
    sessions: llista(d.sessions).map(sessio).filter((s): s is Sessio => s !== null),
    plantilles: llista(d.plantilles).map(plantilla).filter((p): p is Plantilla => p !== null),
  };
}

function sessio(x: unknown): Sessio | null {
  if (!esObjecte(x)) return null;
  const ara = new Date().toISOString();
  return {
    id: text(x.id) || nouId(),
    titol: text(x.titol),
    data: /^\d{4}-\d{2}-\d{2}$/.test(text(x.data)) ? text(x.data) : "",
    equip: text(x.equip),
    minutsPrevists: numeroONull(x.minutsPrevists),
    objectius: text(x.objectius),
    material: text(x.material),
    blocs: llista(x.blocs).map(bloc).filter((b): b is Bloc => b !== null),
    creada: text(x.creada) || ara,
    modificada: text(x.modificada) || ara,
  };
}

const PISTES: TipusPista[] = ["cap", "mitja", "sencera"];
const MIDES: MidaDiagrama[] = ["petit", "mitja", "gran"];

function bloc(x: unknown): Bloc | null {
  if (!esObjecte(x)) return null;
  const linies = numeroONull(x.liniesEnBlanc) ?? 0;
  return {
    id: text(x.id) || nouId(),
    nom: text(x.nom),
    minuts: numeroONull(x.minuts),
    explicacio: text(x.explicacio),
    pista: unDe(x.pista, PISTES, "mitja"),
    midaDiagrama: unDe(x.midaDiagrama, MIDES, "mitja"),
    liniesEnBlanc: Math.min(10, Math.max(0, Math.round(linies))),
    diagrama: llista(x.diagrama).map(element).filter((e): e is Element => e !== null),
  };
}

function element(x: unknown): Element | null {
  if (!esObjecte(x)) return null;
  const id = text(x.id) || nouId();
  switch (x.tipus) {
    case "atacant":
    case "defensor": {
      const p = punt(x);
      const numero = numeroONull(x.numero);
      return p && numero !== null ? { id, tipus: x.tipus, ...p, numero } : null;
    }
    case "pilota":
    case "con":
    case "entrenador": {
      const p = punt(x);
      return p ? { id, tipus: x.tipus, ...p } : null;
    }
    case "moviment":
    case "passada":
    case "bot":
    case "bloqueig":
    case "linia": {
      const inici = punt(x.inici);
      const fi = punt(x.fi);
      if (!inici || !fi) return null;
      const control = punt(x.control) ?? { x: (inici.x + fi.x) / 2, y: (inici.y + fi.y) / 2 };
      return { id, tipus: x.tipus, inici, control, fi };
    }
    case "rectangle":
    case "cercle":
    case "triangle": {
      const p = punt(x);
      const ample = numeroONull(x.ample);
      const alt = numeroONull(x.alt);
      return p && ample !== null && alt !== null ? { id, tipus: x.tipus, ...p, ample, alt } : null;
    }
    default:
      return null;
  }
}

const PECES: TipusPeca[] = ["mitjaPista", "pistaSencera", "linies", "quadricula", "capcalera"];

function plantilla(x: unknown): Plantilla | null {
  if (!esObjecte(x)) return null;
  const p: Plantilla = {
    id: text(x.id) || nouId(),
    nom: text(x.nom),
    peces: llista(x.peces).map(peca).filter((q): q is Peca => q !== null),
  };
  if (text(x.modificada)) p.modificada = text(x.modificada);
  return p;
}

function peca(x: unknown): Peca | null {
  if (!esObjecte(x) || !PECES.includes(x.tipus as TipusPeca)) return null;
  const [px, py, ample, alt] = [x.x, x.y, x.ample, x.alt].map(numeroONull);
  if (px === null || py === null || ample === null || alt === null) return null;
  const p: Peca = { id: text(x.id) || nouId(), tipus: x.tipus as TipusPeca, x: px, y: py, ample, alt };
  if (x.gir === 90 || x.gir === 180 || x.gir === 270) p.gir = x.gir;
  return p;
}

// ---- utilitats ----

function esObjecte(x: unknown): x is Crua {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function llista(x: unknown): unknown[] {
  return Array.isArray(x) ? x : [];
}

function text(x: unknown): string {
  return typeof x === "string" ? x : "";
}

function numeroONull(x: unknown): number | null {
  return typeof x === "number" && Number.isFinite(x) ? x : null;
}

function unDe<T extends string>(x: unknown, valors: T[], perDefecte: T): T {
  return valors.includes(x as T) ? (x as T) : perDefecte;
}

function punt(x: unknown): Punt | null {
  if (!esObjecte(x)) return null;
  const px = numeroONull(x.x);
  const py = numeroONull(x.y);
  return px !== null && py !== null ? { x: px, y: py } : null;
}
