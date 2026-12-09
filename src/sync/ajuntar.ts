import type { DadesApp } from "@/model/types";

/**
 * Ajunta les dades de dos dispositius quan tots dos han canviat coses sense sincronitzar.
 * De cada entrenament o plantilla que hi ha als dos llocs, es queda la versió modificada més tard;
 * el que només és a un lloc, es manté. No es perd res, però una cosa esborrada en un dispositiu
 * pot tornar a aparèixer si l'altre encara la tenia.
 */
export function ajuntar(local: DadesApp, remot: DadesApp): DadesApp {
  return {
    ...local,
    sessions: unir(local.sessions, remot.sessions, (s) => s.modificada),
    plantilles: unir(local.plantilles, remot.plantilles, (p) => p.modificada ?? ""),
  };
}

function unir<T extends { id: string }>(local: T[], remot: T[], quan: (x: T) => string): T[] {
  const resultat = new Map<string, T>();
  for (const r of remot) resultat.set(r.id, r);
  for (const l of local) {
    const r = resultat.get(l.id);
    if (!r || quan(l) >= quan(r)) resultat.set(l.id, l);
  }
  return [...resultat.values()];
}

/** Cert si les dues versions tenen exactament el mateix contingut. */
export function iguals(a: DadesApp, b: DadesApp): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
