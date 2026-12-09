import type { Bloc, DadesApp, Sessio, TipusPista } from "./types";

/** Aplica un canvi a una sessió i n'actualitza la data de modificació. */
export function actualitzarSessio(
  d: DadesApp,
  id: string,
  canvi: (s: Sessio) => Sessio,
  ara: Date = new Date(),
): DadesApp {
  return {
    ...d,
    sessions: d.sessions.map((s) => (s.id === id ? { ...canvi(s), modificada: ara.toISOString() } : s)),
  };
}

/** Mou l'element de la posició `de` perquè quedi a la posició `a` (índexs de la llista final). */
export function moure<T>(llista: T[], de: number, a: number): T[] {
  if (de === a || de < 0 || de >= llista.length) return llista;
  const nova = [...llista];
  const [e] = nova.splice(de, 1);
  nova.splice(Math.max(0, Math.min(a, nova.length)), 0, e);
  return nova;
}

/** Canviar el tipus de pista buida el dibuix: les coordenades d'una pista no serveixen per a l'altra. */
export function canviarPista(b: Bloc, pista: TipusPista): Bloc {
  if (b.pista === pista) return b;
  return { ...b, pista, diagrama: [] };
}

export function blocTeContingut(b: Bloc): boolean {
  return b.nom.trim() !== "" || b.explicacio.trim() !== "" || b.diagrama.length > 0 || b.minuts !== null;
}

/** Converteix el text d'un camp numèric en minuts (o null si és buit o no vàlid). */
export function llegirMinuts(text: string): number | null {
  if (text.trim() === "") return null;
  const n = Math.round(Number(text));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 999) : null;
}
