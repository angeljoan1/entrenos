// Model de dades de l'app. Tot el que es desa a localStorage passa per aquí.
// Si canvia la forma de les dades, s'ha de pujar VERSIO_ACTUAL i afegir una
// migració a migracions.ts perquè els entrenaments desats no es perdin.

export interface DadesApp {
  version: number;
  sessions: Sessio[];
  plantilles: Plantilla[];
}

export interface Sessio {
  id: string;
  titol: string;
  /** AAAA-MM-DD, o buit */
  data: string;
  equip: string;
  minutsPrevists: number | null;
  objectius: string;
  material: string;
  blocs: Bloc[];
  /** ISO 8601 */
  creada: string;
  /** ISO 8601 */
  modificada: string;
}

export type TipusPista = "cap" | "mitja" | "sencera";
export type MidaDiagrama = "petit" | "mitja" | "gran";

export interface Bloc {
  id: string;
  nom: string;
  minuts: number | null;
  explicacio: string;
  pista: TipusPista;
  midaDiagrama: MidaDiagrama;
  /** 0 a 10 */
  liniesEnBlanc: number;
  diagrama: Element[];
}

/** Coordenades en metres sobre la pista del bloc. */
export interface Punt {
  x: number;
  y: number;
}

export type TipusJugador = "atacant" | "defensor";
export type TipusObjecte = "pilota" | "con" | "entrenador";
export type TipusLinia = "moviment" | "passada" | "bot" | "bloqueig" | "linia";
export type TipusFigura = "rectangle" | "cercle" | "triangle";

export interface ElementJugador extends Punt {
  id: string;
  tipus: TipusJugador;
  numero: number;
}

export interface ElementObjecte extends Punt {
  id: string;
  tipus: TipusObjecte;
}

/** Línia de tres punts: inici, control (corba quadràtica) i fi. */
export interface ElementLinia {
  id: string;
  tipus: TipusLinia;
  inici: Punt;
  control: Punt;
  fi: Punt;
}

export interface ElementFigura extends Punt {
  id: string;
  tipus: TipusFigura;
  ample: number;
  alt: number;
}

export type Element = ElementJugador | ElementObjecte | ElementLinia | ElementFigura;

// ---- Plantilles en blanc (fase e) ----

export type TipusPeca = "mitjaPista" | "pistaSencera" | "linies" | "quadricula" | "capcalera";

export interface Peca {
  id: string;
  tipus: TipusPeca;
  /** mil·límetres sobre un A4 vertical */
  x: number;
  y: number;
  ample: number;
  alt: number;
  /** Només pistes: graus en sentit horari respecte de la posició inicial (mitja pista amb la cistella a dalt, pista sencera horitzontal). */
  gir?: Gir;
}

export type Gir = 0 | 90 | 180 | 270;

export interface Plantilla {
  id: string;
  nom: string;
  peces: Peca[];
  /** ISO 8601. Opcional perquè les primeres plantilles no en tenien; serveix per ajuntar dispositius. */
  modificada?: string;
}
