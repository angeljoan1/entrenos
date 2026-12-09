"use client";

// Sincronització entre dispositius amb un codi secret. Cada dispositiu guarda a localStorage
// el codi, l'última revisió que coneix del servidor i si té canvis pendents de pujar.
// - Quan l'usuari canvia alguna cosa: es puja uns segons després.
// - En obrir l'app, en tornar-hi i cada minut: es mira si hi ha res nou al servidor.
// - Si tots dos costats han canviat: s'ajunten (vegeu ajuntar.ts) i es torna a pujar.

import type { DadesApp } from "@/model/types";
import { migrar } from "@/model/migracions";
import { dadesActuals, enCanviLocal, substituirDades } from "@/storage/useDades";
import { ajuntar, iguals } from "./ajuntar";
import { nouCodi } from "./codi";

const CLAU = "entrenos.sync";
const ESPERA_PUJADA = 2500;
const CADA = 60_000;

interface Config {
  codi: string;
  revisio: number;
  pendent: boolean;
  /** ISO 8601 de l'última sincronització bona. */
  darrera: string | null;
}

export type Situacio = "al-dia" | "sincronitzant" | "pendent" | "sense-connexio" | "error";
export type AvisSync = "ajuntat" | "versio-futura" | "nomes-lectura";

export type EstatSync =
  | { actiu: false }
  | { actiu: true; codi: string; situacio: Situacio; darrera: string | null; avis: AvisSync | null };

interface Registre {
  revisio: number;
  modificat: string;
  dades: unknown;
}

// ---- Estat observable ----

const INACTIU: EstatSync = { actiu: false };
let instantania: EstatSync = INACTIU;
let situacio: Situacio = "al-dia";
let avis: AvisSync | null = null;
const oients = new Set<() => void>();

function llegirConfig(): Config | null {
  try {
    const cru = localStorage.getItem(CLAU);
    if (!cru) return null;
    const c = JSON.parse(cru) as Config;
    return typeof c.codi === "string" && typeof c.revisio === "number" ? c : null;
  } catch {
    return null;
  }
}

/** Cert si aquest dispositiu encara sincronitza amb el mateix codi (no s'ha desconnectat a mitges). */
function vigent(c: Config): boolean {
  return llegirConfig()?.codi === c.codi;
}

function escriureConfig(c: Config | null) {
  try {
    if (c) localStorage.setItem(CLAU, JSON.stringify(c));
    else localStorage.removeItem(CLAU);
  } catch {
    // Sense emmagatzematge no hi ha res a sincronitzar.
  }
  refrescar();
}

function refrescar() {
  const c = llegirConfig();
  const s: Situacio = c && c.pendent && situacio === "al-dia" ? "pendent" : situacio;
  instantania = c ? { actiu: true, codi: c.codi, situacio: s, darrera: c.darrera, avis } : INACTIU;
  oients.forEach((o) => o());
}

function posar(s: Situacio, a: AvisSync | null = avis) {
  situacio = s;
  avis = a;
  refrescar();
}

export function subscriure(o: () => void) {
  oients.add(o);
  return () => oients.delete(o);
}

export function estatSync(): EstatSync {
  return instantania;
}

export function estatServidor(): EstatSync {
  return INACTIU;
}

export function tancarAvis() {
  posar(situacio, null);
}

// ---- Comunicació amb el servidor ----

const url = (codi: string) => `/api/sync/${codi}`;

/** Les operacions van d'una en una; si se'n demana una altra mentre n'hi ha una en marxa, es repeteix al final. */
let enMarxa: Promise<void> | null = null;
let repetir = false;
let canvisLocals = 0;
let temporitzador: ReturnType<typeof setTimeout> | undefined;

function executar(): Promise<void> {
  if (enMarxa) {
    repetir = true;
    return enMarxa;
  }
  enMarxa = (async () => {
    do {
      repetir = false;
      await sincronitzar();
    } while (repetir);
  })().finally(() => {
    enMarxa = null;
  });
  return enMarxa;
}

async function sincronitzar(): Promise<void> {
  const c = llegirConfig();
  if (!c) return;
  if (dadesActuals().nomesLectura) return posar("error", "nomes-lectura");
  posar("sincronitzant");
  try {
    const r = await fetch(url(c.codi), { cache: "no-store" });
    if (r.status === 404) {
      // Encara no hi ha res al servidor amb aquest codi: hi pujam el que tenim.
      return await pujar(c);
    }
    if (!r.ok) return posar("error");
    await rebre(c, (await r.json()) as Registre);
  } catch {
    posar("sense-connexio");
  }
}

/** Aplica el que hi ha al servidor. Si aquí també hi ha canvis, s'ajunten i es tornen a pujar. */
async function rebre(c: Config, reg: Registre): Promise<void> {
  if (!vigent(c)) return;
  // Pot ser que l'usuari hagi canviat alguna cosa mentre esperàvem el servidor.
  c = { ...c, pendent: c.pendent || llegirConfig()!.pendent };
  if (reg.revisio <= c.revisio) {
    // Res de nou (o una lectura endarrerida de la memòria cau del servidor).
    if (c.pendent) return pujar(c);
    escriureConfig({ ...c, darrera: new Date().toISOString() });
    return posar("al-dia");
  }
  const m = migrar(reg.dades);
  if (!m.ok) return posar("error", m.motiu === "versio-futura" ? "versio-futura" : null);

  const local = dadesActuals().dades;
  if (!c.pendent) {
    substituirDades(m.dades);
    escriureConfig({ ...c, revisio: reg.revisio, darrera: new Date().toISOString() });
    return posar("al-dia");
  }
  const junt = ajuntar(local, m.dades);
  const calAvisar = !iguals(junt, m.dades) && !iguals(junt, local) && c.revisio > 0;
  substituirDades(junt);
  const nova = { ...c, revisio: reg.revisio };
  escriureConfig(nova);
  if (calAvisar) avis = "ajuntat";
  return pujar(nova);
}

async function pujar(c: Config): Promise<void> {
  const comptador = canvisLocals;
  const dades: DadesApp = dadesActuals().dades;
  const r = await fetch(url(c.codi), {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ base: c.revisio, dades }),
  });
  if (r.status === 409) {
    const cos = (await r.json()) as { actual: Registre | null };
    if (!cos.actual) {
      escriureConfig({ ...c, revisio: 0 });
      return pujar({ ...c, revisio: 0 });
    }
    return rebre({ ...c, pendent: true }, cos.actual);
  }
  if (!r.ok) return posar("error");
  const res = (await r.json()) as { revisio: number };
  if (!vigent(c)) return;
  // Si l'usuari ha canviat res mentre pujàvem, encara queda feina pendent.
  const pendent = canvisLocals !== comptador;
  escriureConfig({ ...c, revisio: res.revisio, pendent, darrera: new Date().toISOString() });
  posar("al-dia");
  if (pendent) programar();
}

function programar() {
  clearTimeout(temporitzador);
  temporitzador = setTimeout(() => void executar(), ESPERA_PUJADA);
}

// ---- Accions de la interfície ----

/** Primer dispositiu: crea el codi i hi puja les dades d'aquest. */
export function activar(): Promise<void> {
  escriureConfig({ codi: nouCodi(), revisio: 0, pendent: true, darrera: null });
  return executar();
}

export type ResultatConnexio = "ok" | "no-trobat" | "sense-connexio";

/**
 * Un altre dispositiu: s'hi connecta. Primer comprova que el codi existeix (per no crear un
 * espai nou per un error en copiar-lo). Si aquí ja hi havia entrenaments, s'ajunten amb els del servidor.
 */
export async function connectar(codi: string): Promise<ResultatConnexio> {
  try {
    const r = await fetch(url(codi), { cache: "no-store" });
    if (r.status === 404) return "no-trobat";
    if (!r.ok) return "sense-connexio";
  } catch {
    return "sense-connexio";
  }
  clearTimeout(temporitzador);
  const d = dadesActuals().dades;
  const teDades = d.sessions.length > 0 || d.plantilles.length > 0;
  avis = null;
  situacio = "al-dia";
  escriureConfig({ codi, revisio: 0, pendent: teDades, darrera: null });
  await executar();
  return "ok";
}

/** Deixa de sincronitzar aquest dispositiu. Les dades d'aquí no s'esborren. */
export function desconnectar() {
  clearTimeout(temporitzador);
  avis = null;
  situacio = "al-dia";
  escriureConfig(null);
}

export function sincronitzarAra(): Promise<void> {
  return executar();
}

let iniciat = false;

/** S'engega una sola vegada, en carregar l'app. */
export function iniciar() {
  if (iniciat) return;
  iniciat = true;
  refrescar();

  enCanviLocal(() => {
    const c = llegirConfig();
    if (!c) return;
    canvisLocals++;
    if (!c.pendent) escriureConfig({ ...c, pendent: true });
    programar();
  });

  const mirar = () => {
    if (document.visibilityState === "visible") void executar();
  };
  document.addEventListener("visibilitychange", mirar);
  window.addEventListener("online", mirar);
  // Una altra pestanya ha connectat o desconnectat la sincronització.
  window.addEventListener("storage", (e) => {
    if (e.key === CLAU) refrescar();
  });
  setInterval(mirar, CADA);
  void executar();
}
