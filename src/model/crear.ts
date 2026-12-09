import type { Bloc, DadesApp, Element, Sessio } from "./types";
import { VERSIO_ACTUAL } from "./versio";

export function nouId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

/** Data d'avui en format AAAA-MM-DD (hora local). */
export function avui(ara: Date = new Date()): string {
  const m = String(ara.getMonth() + 1).padStart(2, "0");
  const d = String(ara.getDate()).padStart(2, "0");
  return `${ara.getFullYear()}-${m}-${d}`;
}

export function dadesBuides(): DadesApp {
  return { version: VERSIO_ACTUAL, sessions: [], plantilles: [] };
}

export function novaSessio(ara: Date = new Date()): Sessio {
  const iso = ara.toISOString();
  return {
    id: nouId(),
    titol: "",
    data: avui(ara),
    equip: "",
    minutsPrevists: null,
    objectius: "",
    material: "",
    blocs: [],
    creada: iso,
    modificada: iso,
  };
}

export function nouBloc(): Bloc {
  return {
    id: nouId(),
    nom: "",
    minuts: null,
    explicacio: "",
    pista: "mitja",
    midaDiagrama: "mitja",
    liniesEnBlanc: 0,
    diagrama: [],
  };
}

function copiarElement(e: Element): Element {
  return { ...structuredClone(e), id: nouId() };
}

export function duplicarBloc(b: Bloc): Bloc {
  return { ...structuredClone(b), id: nouId(), diagrama: b.diagrama.map(copiarElement) };
}

/** Còpia amb ids nous; el títol porta "(còpia)" perquè es distingeixi a la llista. */
export function duplicarSessio(s: Sessio, ara: Date = new Date()): Sessio {
  const iso = ara.toISOString();
  return {
    ...structuredClone(s),
    id: nouId(),
    titol: s.titol ? `${s.titol} (còpia)` : "(còpia)",
    blocs: s.blocs.map(duplicarBloc),
    creada: iso,
    modificada: iso,
  };
}

/** Més recents primer; les que no tenen data, al final. */
export function ordenarSessions(sessions: Sessio[]): Sessio[] {
  return [...sessions].sort((a, b) => {
    if (a.data !== b.data) {
      if (!a.data) return 1;
      if (!b.data) return -1;
      return a.data < b.data ? 1 : -1;
    }
    return a.modificada < b.modificada ? 1 : a.modificada > b.modificada ? -1 : 0;
  });
}

export function minutsTotals(s: Sessio): number {
  return s.blocs.reduce((t, b) => t + (b.minuts ?? 0), 0);
}
