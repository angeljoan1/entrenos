import type { DadesApp } from "@/model/types";
import { dadesBuides } from "@/model/crear";
import { migrar } from "@/model/migracions";

export const CLAU = "entrenos.dades";
/** On es guarda una còpia del que no s'ha pogut llegir, per no perdre-ho mai. */
export const CLAU_ILLEGIBLE = "entrenos.dades.illegible";

export type Avis =
  /** El navegador no deixa desar (mode privat estricte, permisos...). */
  | "sense-emmagatzematge"
  /** Les dades desades no es podien llegir; se n'ha guardat una còpia a part. */
  | "illegible"
  /** Dades d'una versió més nova de l'app: es mostren buides i no es toca res. */
  | "versio-futura"
  /** L'últim desat ha fallat (normalment, espai ple). */
  | "error-desant";

export interface EstatCarrega {
  dades: DadesApp;
  /** Si és cert, no s'ha d'escriure mai a localStorage. */
  nomesLectura: boolean;
  avis: Avis | null;
}

export function carregar(): EstatCarrega {
  let cru: string | null;
  try {
    cru = localStorage.getItem(CLAU);
  } catch {
    return { dades: dadesBuides(), nomesLectura: true, avis: "sense-emmagatzematge" };
  }
  if (cru === null) return { dades: dadesBuides(), nomesLectura: false, avis: null };

  let json: unknown;
  try {
    json = JSON.parse(cru);
  } catch {
    json = undefined;
  }
  const r = migrar(json);
  if (r.ok) return { dades: r.dades, nomesLectura: false, avis: null };
  if (r.motiu === "versio-futura") {
    return { dades: dadesBuides(), nomesLectura: true, avis: "versio-futura" };
  }
  // Format il·legible: es conserva el text original a part i es comença de nou.
  try {
    localStorage.setItem(CLAU_ILLEGIBLE, cru);
  } catch {
    return { dades: dadesBuides(), nomesLectura: true, avis: "illegible" };
  }
  return { dades: dadesBuides(), nomesLectura: false, avis: "illegible" };
}

/** Retorna false si no s'ha pogut desar. */
export function desar(dades: DadesApp): boolean {
  try {
    localStorage.setItem(CLAU, JSON.stringify(dades));
    return true;
  } catch {
    return false;
  }
}

/** Demana al navegador que no esborri aquestes dades quan li falti espai. */
export function demanarPersistencia(): void {
  try {
    void navigator.storage?.persist?.().catch(() => {});
  } catch {
    // Navegador sense l'API: no passa res.
  }
}
