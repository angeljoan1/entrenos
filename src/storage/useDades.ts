"use client";

import { useSyncExternalStore } from "react";
import type { DadesApp } from "@/model/types";
import { dadesBuides } from "@/model/crear";
import { CLAU, carregar, demanarPersistencia, desar, type EstatCarrega } from "./storage";

// Magatzem únic per a tota l'app: es llegeix de localStorage una vegada i
// cada canvi es desa a l'instant (desat automàtic).

let estat: EstatCarrega | null = null;
const oients = new Set<() => void>();
const ESTAT_SERVIDOR: EstatCarrega = { dades: dadesBuides(), nomesLectura: true, avis: null };

function obtenir(): EstatCarrega {
  if (estat === null) {
    estat = carregar();
    demanarPersistencia();
    // Si l'app està oberta en una altra pestanya i hi desa, ens actualitzam.
    window.addEventListener("storage", (e) => {
      if (e.key === CLAU) {
        estat = carregar();
        avisar();
      }
    });
  }
  return estat;
}

function avisar() {
  oients.forEach((o) => o());
}

function subscriure(o: () => void) {
  oients.add(o);
  return () => oients.delete(o);
}

export function actualitzar(canvi: (d: DadesApp) => DadesApp): void {
  const actual = obtenir();
  if (actual.nomesLectura) return;
  const dades = canvi(actual.dades);
  const desat = desar(dades);
  estat = {
    dades,
    nomesLectura: false,
    avis: desat ? (actual.avis === "error-desant" ? null : actual.avis) : "error-desant",
  };
  avisar();
}

/** Només s'ha de fer servir dins un component amb use(browser()). */
export function useDades(): EstatCarrega {
  return useSyncExternalStore(subscriure, obtenir, () => ESTAT_SERVIDOR);
}
