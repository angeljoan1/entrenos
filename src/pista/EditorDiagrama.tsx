"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent as PE,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import type {
  Element,
  ElementFigura,
  ElementLinia,
  Punt,
  TipusFigura,
  TipusJugador,
  TipusLinia,
  TipusObjecte,
} from "@/model/types";
import { nouId } from "@/model/crear";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { t } from "@/textos/ca";
import {
  controlDesDeMig,
  dinsLimits,
  distancia,
  mides,
  mitjana,
  puntMig,
  seguentNumero,
  type PistaDibuix,
} from "./geometria";
import { Pista } from "./Pista";
import { ElementSvg, RADI_JUGADOR } from "./Elements";
import estils from "./EditorDiagrama.module.css";

type Eina = "seleccionar" | TipusJugador | TipusObjecte | TipusLinia | TipusFigura;

const JUGADORS: TipusJugador[] = ["atacant", "defensor"];
const OBJECTES: TipusObjecte[] = ["pilota", "con", "entrenador"];
const LINIES: TipusLinia[] = ["moviment", "passada", "bot", "bloqueig", "linia"];
const FIGURES: TipusFigura[] = ["rectangle", "cercle", "triangle"];

const esPunt = (e: Eina): e is TipusJugador | TipusObjecte =>
  (JUGADORS as string[]).includes(e) || (OBJECTES as string[]).includes(e);
const esLinia = (e: Eina): e is TipusLinia => (LINIES as string[]).includes(e);
const esFigura = (e: Eina): e is TipusFigura => (FIGURES as string[]).includes(e);
const elementEsLinia = (e: Element): e is ElementLinia => "inici" in e;
const elementEsFigura = (e: Element): e is ElementFigura => "ample" in e;

type Mode = "moure" | "inici" | "fi" | "mig" | "mida" | "crearLinia" | "crearFigura";

interface Arrossegament {
  mode: Mode;
  id: string;
  origen: Punt;
  original: Element;
  abans: Element[];
  /** La línia era recta: en moure un extrem, el control segueix al mig. */
  recta: boolean;
}

interface Props {
  pista: PistaDibuix;
  elements: Element[];
  titol: string;
  onDesar: (elements: Element[]) => void;
  onTancar: () => void;
}

export function EditorDiagrama({ pista, elements: inicials, titol, onDesar, onTancar }: Props) {
  const dialeg = useRef<HTMLDialogElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [elements, setElements] = useState<Element[]>(inicials);
  const [historial, setHistorial] = useState<Element[][]>([]);
  const [eina, setEina] = useState<Eina>("seleccionar");
  const [seleccionat, setSeleccionat] = useState<string | null>(null);
  const [confirmarNetejar, setConfirmarNetejar] = useState(false);
  const arr = useRef<Arrossegament | null>(null);
  const { viewBox } = mides(pista);

  useEffect(() => {
    const d = dialeg.current;
    if (d && !d.open) d.showModal();
  }, []);

  function confirmar(nous: Element[], abans: Element[] = elements) {
    setHistorial((h) => [...h.slice(-99), abans]);
    setElements(nous);
    onDesar(nous);
  }

  function desfer() {
    if (historial.length === 0) return;
    const anterior = historial[historial.length - 1];
    setHistorial((h) => h.slice(0, -1));
    setElements(anterior);
    onDesar(anterior);
    if (seleccionat && !anterior.some((e) => e.id === seleccionat)) setSeleccionat(null);
  }

  function esborrarSeleccionat() {
    if (!seleccionat) return;
    confirmar(elements.filter((e) => e.id !== seleccionat));
    setSeleccionat(null);
  }

  // ---- Teclat ----
  // S'escolta a tot el document: després d'un diàleg de confirmació el focus pot quedar fora de l'editor.
  const onTecla = useEffectEvent((e: KeyboardEvent) => {
    if (confirmarNetejar) return;
    if ((e.target as HTMLElement).closest?.("input, textarea")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      desfer();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      esborrarSeleccionat();
    }
  });
  useEffect(() => {
    const escoltar = (e: KeyboardEvent) => onTecla(e);
    document.addEventListener("keydown", escoltar);
    return () => document.removeEventListener("keydown", escoltar);
  }, []);

  function onCancel(e: SyntheticEvent) {
    // Esc: primer torna a l'eina de moure, després deselecciona, i al final tanca.
    e.preventDefault();
    if (eina !== "seleccionar") setEina("seleccionar");
    else if (seleccionat) setSeleccionat(null);
    else onTancar();
  }

  // ---- Punter ----

  function puntSvg(e: PE): Punt {
    const s = svg.current!;
    const m = s.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return dinsLimits({ x: p.x, y: p.y }, pista);
  }

  function iniciar(mode: Mode, el: Element, origen: Punt, abans: Element[]) {
    const recta = elementEsLinia(el) && distancia(el.control, mitjana(el.inici, el.fi)) < 0.05;
    arr.current = { mode, id: el.id, origen, original: el, abans, recta };
  }

  function onPointerDown(e: PE<SVGSVGElement>) {
    if (e.button !== 0) return;
    const p = puntSvg(e);
    const objectiu = (e.target as globalThis.Element).closest("[data-id]");
    const id = objectiu?.getAttribute("data-id") ?? null;
    const mansa = (objectiu?.getAttribute("data-mansa") ?? undefined) as Mode | undefined;
    svg.current?.setPointerCapture(e.pointerId);

    if (eina === "seleccionar") {
      const el = id ? elements.find((x) => x.id === id) : undefined;
      if (!el) {
        setSeleccionat(null);
        return;
      }
      setSeleccionat(el.id);
      iniciar(mansa ?? "moure", el, p, elements);
      return;
    }

    if (esPunt(eina)) {
      const el: Element =
        eina === "atacant" || eina === "defensor"
          ? { id: nouId(), tipus: eina, x: p.x, y: p.y, numero: seguentNumero(elements, eina) }
          : { id: nouId(), tipus: eina, x: p.x, y: p.y };
      const abans = elements;
      setElements([...elements, el]);
      setSeleccionat(el.id);
      iniciar("moure", el, p, abans);
      return;
    }

    if (esLinia(eina)) {
      const el: ElementLinia = { id: nouId(), tipus: eina, inici: p, control: p, fi: p };
      const abans = elements;
      setElements([...elements, el]);
      setSeleccionat(el.id);
      iniciar("crearLinia", el, p, abans);
      arr.current!.recta = true;
      return;
    }

    if (esFigura(eina)) {
      const el: ElementFigura = { id: nouId(), tipus: eina, x: p.x, y: p.y, ample: 0, alt: 0 };
      const abans = elements;
      setElements([...elements, el]);
      setSeleccionat(el.id);
      iniciar("crearFigura", el, p, abans);
    }
  }

  function onPointerMove(e: PE<SVGSVGElement>) {
    const a = arr.current;
    if (!a) return;
    const p = puntSvg(e);
    const nou = moureElement(a, p);
    setElements((els) => els.map((x) => (x.id === a.id ? nou : x)));
  }

  function onPointerUp(e: PE<SVGSVGElement>) {
    const a = arr.current;
    if (!a) return;
    arr.current = null;
    svg.current?.releasePointerCapture(e.pointerId);
    const p = puntSvg(e);
    let final: Element | null = moureElement(a, p);

    if (a.mode === "crearLinia" && elementEsLinia(final)) {
      final = distancia(final.inici, final.fi) < 0.4 ? null : ajustarAJugadors(final, elements);
    }
    if (a.mode === "crearFigura" && final && elementEsFigura(final) && (final.ample < 0.3 || final.alt < 0.3)) {
      final = { ...final, ample: 2, alt: final.tipus === "rectangle" ? 1.4 : 2 };
    }

    const resultat = final;
    const nous = resultat
      ? elements.map((x) => (x.id === a.id ? resultat : x))
      : elements.filter((x) => x.id !== a.id);
    if (!final) setSeleccionat(null);
    if (JSON.stringify(nous) !== JSON.stringify(a.abans)) confirmar(nous, a.abans);
    else setElements(nous);
  }

  // ---- Ajuda segons l'eina ----
  const ajuda =
    eina === "seleccionar"
      ? t.editor.ajuda.seleccionar
      : esPunt(eina)
        ? t.editor.ajuda.punt
        : esLinia(eina)
          ? t.editor.ajuda.linia
          : t.editor.ajuda.figura;

  const elSeleccionat = elements.find((e) => e.id === seleccionat);

  return (
    <dialog ref={dialeg} className={estils.dialeg} onCancel={onCancel}>
      <header className={estils.capcalera}>
        <h2 className={estils.titol}>{titol || t.bloc.editarDibuix}</h2>
        <div className={estils.accions}>
          <button className="boto" onClick={desfer} disabled={historial.length === 0} title="Ctrl+Z">
            ↶ {t.editor.desfer}
          </button>
          <button className="boto" onClick={esborrarSeleccionat} disabled={!seleccionat} title="Supr">
            {t.editor.esborrar}
          </button>
          <button className="boto" onClick={() => setConfirmarNetejar(true)} disabled={elements.length === 0}>
            {t.editor.netejar}
          </button>
          <button className="boto boto-principal" onClick={onTancar}>
            {t.editor.fet}
          </button>
        </div>
      </header>

      <div className={estils.cos}>
        <div className={estils.llenç}>
          <svg
            ref={svg}
            viewBox={viewBox}
            className={estils.svg}
            style={{ cursor: eina === "seleccionar" ? "default" : "crosshair" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <Pista pista={pista} />
            {elements.map((el) => (
              <g key={el.id} data-id={el.id} className={eina === "seleccionar" ? estils.mobil : undefined}>
                <ElementSvg e={el} />
                <ZonaClic e={el} />
              </g>
            ))}
            {elSeleccionat && <Seleccio e={elSeleccionat} />}
          </svg>
        </div>

        <aside className={estils.paleta}>
          <Grup titol="">
            <BotoEina eina="seleccionar" actual={eina} onTriar={setEina} text={t.editor.eines.seleccionar} />
          </Grup>
          <Grup titol={t.editor.jugadors}>
            {JUGADORS.map((x) => (
              <BotoEina key={x} eina={x} actual={eina} onTriar={setEina} text={t.editor.eines[x]} />
            ))}
          </Grup>
          <Grup titol={t.editor.objectes}>
            {OBJECTES.map((x) => (
              <BotoEina key={x} eina={x} actual={eina} onTriar={setEina} text={t.editor.eines[x]} />
            ))}
          </Grup>
          <Grup titol={t.editor.linies}>
            {LINIES.map((x) => (
              <BotoEina key={x} eina={x} actual={eina} onTriar={setEina} text={t.editor.eines[x]} />
            ))}
          </Grup>
          <Grup titol={t.editor.figures}>
            {FIGURES.map((x) => (
              <BotoEina key={x} eina={x} actual={eina} onTriar={setEina} text={t.editor.eines[x]} />
            ))}
          </Grup>
        </aside>
      </div>

      <p className={estils.ajuda}>{ajuda}</p>

      {confirmarNetejar && (
        <DialegConfirmacio
          titol={t.editor.netejarTitol}
          text={t.editor.netejarText}
          confirmar={t.editor.netejarConfirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => {
            confirmar([]);
            setSeleccionat(null);
            setConfirmarNetejar(false);
          }}
          onCancelar={() => setConfirmarNetejar(false)}
        />
      )}
    </dialog>
  );
}

// ---- Lògica de moviment ----

function moureElement(a: Arrossegament, p: Punt): Element {
  const o = a.original;
  const dx = p.x - a.origen.x;
  const dy = p.y - a.origen.y;
  const mou = (q: Punt) => ({ x: q.x + dx, y: q.y + dy });

  if (elementEsLinia(o)) {
    switch (a.mode) {
      case "moure":
        return { ...o, inici: mou(o.inici), control: mou(o.control), fi: mou(o.fi) };
      case "inici":
        return { ...o, inici: p, control: a.recta ? mitjana(p, o.fi) : o.control };
      case "fi":
      case "crearLinia":
        return { ...o, fi: p, control: a.recta ? mitjana(o.inici, p) : o.control };
      case "mig":
        return { ...o, control: controlDesDeMig(o.inici, o.fi, p) };
      default:
        return o;
    }
  }

  if (elementEsFigura(o)) {
    if (a.mode === "crearFigura") {
      return {
        ...o,
        x: (a.origen.x + p.x) / 2,
        y: (a.origen.y + p.y) / 2,
        ample: Math.abs(p.x - a.origen.x),
        alt: Math.abs(p.y - a.origen.y),
      };
    }
    if (a.mode === "mida") {
      const x0 = o.x - o.ample / 2;
      const y0 = o.y - o.alt / 2;
      const ample = Math.max(0.3, p.x - x0);
      const alt = Math.max(0.3, p.y - y0);
      return { ...o, x: x0 + ample / 2, y: y0 + alt / 2, ample, alt };
    }
    return { ...o, x: o.x + dx, y: o.y + dy };
  }

  return { ...o, x: o.x + dx, y: o.y + dy };
}

/** Si una línia comença o acaba sobre un jugador, la porta a la vora del cercle. */
function ajustarAJugadors(l: ElementLinia, elements: Element[]): ElementLinia {
  const jugadors = elements.filter(
    (e): e is Extract<Element, { numero: number }> => e.tipus === "atacant" || e.tipus === "defensor",
  );
  const sobre = (q: Punt) => jugadors.find((j) => distancia(j, q) <= RADI_JUGADOR * 1.1);
  const vora = (centre: Punt, cap: Punt, marge: number) => {
    const d = distancia(centre, cap) || 1;
    const r = RADI_JUGADOR + marge;
    return { x: centre.x + ((cap.x - centre.x) / d) * r, y: centre.y + ((cap.y - centre.y) / d) * r };
  };
  let { inici, fi } = l;
  const ji = sobre(inici);
  const jf = sobre(fi);
  if (ji) inici = vora(ji, fi, 0.08);
  if (jf) fi = vora(jf, inici, 0.12);
  if (!ji && !jf) return l;
  return { ...l, inici, fi, control: mitjana(inici, fi) };
}

// ---- Peces visuals de l'editor ----

const COLOR_SELECCIO = "#2f6fdb";

/** Zona invisible i més gran per poder clicar fàcilment cada element. */
function ZonaClic({ e }: { e: Element }) {
  if (elementEsLinia(e)) {
    return (
      <path
        d={`M${e.inici.x} ${e.inici.y}Q${e.control.x} ${e.control.y} ${e.fi.x} ${e.fi.y}`}
        stroke="transparent"
        strokeWidth={0.7}
        fill="none"
      />
    );
  }
  if (elementEsFigura(e)) {
    const x0 = e.x - e.ample / 2;
    const y0 = e.y - e.alt / 2;
    const d =
      e.tipus === "rectangle"
        ? `M${x0} ${y0}h${e.ample}v${e.alt}h${-e.ample}Z`
        : e.tipus === "triangle"
          ? `M${e.x} ${y0}L${x0 + e.ample} ${y0 + e.alt}H${x0}Z`
          : "";
    if (e.tipus === "cercle") {
      return <ellipse cx={e.x} cy={e.y} rx={e.ample / 2} ry={e.alt / 2} stroke="transparent" strokeWidth={0.6} fill="none" />;
    }
    return <path d={d} stroke="transparent" strokeWidth={0.6} fill="none" />;
  }
  return <circle cx={e.x} cy={e.y} r={0.65} fill="transparent" />;
}

function Seleccio({ e }: { e: Element }) {
  const mansa = (mode: Mode, p: Punt, buit = false) => (
    <circle
      data-id={e.id}
      data-mansa={mode}
      cx={p.x}
      cy={p.y}
      r={0.24}
      fill={buit ? "#fff" : COLOR_SELECCIO}
      stroke={COLOR_SELECCIO}
      strokeWidth={0.07}
      className={estils.mansa}
    />
  );

  if (elementEsLinia(e)) {
    const mig = puntMig(e.inici, e.control, e.fi);
    return (
      <g>
        {mansa("inici", e.inici)}
        {mansa("fi", e.fi)}
        {mansa("mig", mig, true)}
      </g>
    );
  }
  if (elementEsFigura(e)) {
    const x0 = e.x - e.ample / 2;
    const y0 = e.y - e.alt / 2;
    return (
      <g>
        <rect
          x={x0 - 0.15}
          y={y0 - 0.15}
          width={e.ample + 0.3}
          height={e.alt + 0.3}
          fill="none"
          stroke={COLOR_SELECCIO}
          strokeWidth={0.05}
          strokeDasharray="0.2 0.15"
          pointerEvents="none"
        />
        {mansa("mida", { x: x0 + e.ample, y: y0 + e.alt })}
      </g>
    );
  }
  return (
    <circle
      cx={e.x}
      cy={e.y}
      r={0.72}
      fill="none"
      stroke={COLOR_SELECCIO}
      strokeWidth={0.06}
      strokeDasharray="0.2 0.15"
      pointerEvents="none"
    />
  );
}

function Grup({ titol, children }: { titol: string; children: ReactNode }) {
  return (
    <div className={estils.grup}>
      {titol && <span className={estils.titolGrup}>{titol}</span>}
      {children}
    </div>
  );
}

function BotoEina({ eina, actual, onTriar, text }: { eina: Eina; actual: Eina; onTriar: (e: Eina) => void; text: string }) {
  return (
    <button
      type="button"
      className={eina === actual ? `${estils.eina} ${estils.einaActiva}` : estils.eina}
      onClick={() => onTriar(eina)}
      aria-pressed={eina === actual}
    >
      <svg viewBox="0 0 32 20" className={estils.icona} aria-hidden>
        <Icona eina={eina} />
      </svg>
      {text}
    </button>
  );
}

function Icona({ eina }: { eina: Eina }) {
  const s = { stroke: "currentColor", strokeWidth: 1.8, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (eina) {
    case "seleccionar":
      return <path d="M12 3l9 9-4 1 3 5-2 1-3-5-3 3z" fill="currentColor" />;
    case "atacant":
      return (
        <g>
          <circle cx={16} cy={10} r={7.5} {...s} />
          <text x={16} y={14} textAnchor="middle" fontSize={10} fontWeight={700} fill="currentColor">
            1
          </text>
        </g>
      );
    case "defensor":
      return <path d="M11 4l10 12M21 4L11 16" {...s} strokeWidth={2.4} />;
    case "pilota":
      return (
        <g {...s} strokeWidth={1.4}>
          <circle cx={16} cy={10} r={7} />
          <path d="M9 10h14M16 3v14M11 5q3 5 0 10M21 5q-3 5 0 10" />
        </g>
      );
    case "con":
      return <path d="M16 3l6 13H10z" fill="currentColor" />;
    case "entrenador":
      return (
        <g>
          <rect x={9} y={3} width={14} height={14} rx={1.5} {...s} />
          <text x={16} y={14} textAnchor="middle" fontSize={10} fontWeight={700} fill="currentColor">
            E
          </text>
        </g>
      );
    case "moviment":
      return (
        <g {...s}>
          <path d="M3 10h22" />
          <path d="M23 6l6 4-6 4z" fill="currentColor" />
        </g>
      );
    case "passada":
      return (
        <g {...s}>
          <path d="M3 10h22" strokeDasharray="3.5 2.5" />
          <path d="M23 6l6 4-6 4z" fill="currentColor" />
        </g>
      );
    case "bot":
      return (
        <g {...s}>
          <path d="M3 10l2.5-3 3 6 3-6 3 6 3-6 3 6 2.5-3h2" />
          <path d="M23 6l6 4-6 4z" fill="currentColor" />
        </g>
      );
    case "bloqueig":
      return <path d="M3 10h24M27 4v12" {...s} strokeWidth={2.2} />;
    case "linia":
      return <path d="M3 10h26" {...s} />;
    case "rectangle":
      return <rect x={6} y={4} width={20} height={12} {...s} />;
    case "cercle":
      return <circle cx={16} cy={10} r={7} {...s} />;
    case "triangle":
      return <path d="M16 3l8 14H8z" {...s} />;
  }
}
