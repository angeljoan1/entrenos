"use client";

import { use, useEffect, useEffectEvent, useRef, useState, type PointerEvent as PE } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Peca, TipusPeca } from "@/model/types";
import { nouId } from "@/model/crear";
import { FULL, PAS, actualitzarPlantilla, esPista, girar, moure, novaPeca, plantillaPerDefecte, redimensionar } from "@/model/plantilla";
import { actualitzar, useDades } from "@/storage/useDades";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { t } from "@/textos/ca";
import { PecaSvg } from "./PecaSvg";
import estils from "./EditorPlantilla.module.css";

const TIPUS: TipusPeca[] = ["capcalera", "mitjaPista", "pistaSencera", "linies", "quadricula"];
/** Quadradet per canviar la mida, en mm del full: més gran amb el dit que amb el ratolí. */
function midaMansa(): number {
  return window.matchMedia("(pointer: coarse)").matches ? 9 : 4;
}

interface Arrossegament {
  mode: "moure" | "mida";
  id: string;
  inici: { x: number; y: number };
  original: Peca;
  abans: Peca[];
}

export function EditorPlantilla() {
  use(browser("Les plantilles es desen a localStorage."));
  const id = useSearchParams().get("id");
  const { dades, avis, nomesLectura } = useDades();
  const plantilla = dades.plantilles.find((p) => p.id === id);

  const svg = useRef<SVGSVGElement>(null);
  const arr = useRef<Arrossegament | null>(null);
  const [provisional, setProvisional] = useState<Peca[] | null>(null);
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const [historial, setHistorial] = useState<Peca[][]>([]);
  const [confirmar, setConfirmar] = useState<"buidar" | "llibreta" | null>(null);
  const confirmarBuidar = confirmar !== null;

  const [MANSA] = useState(midaMansa);
  const desades = plantilla?.peces ?? [];
  const peces = provisional ?? desades;
  const sel = peces.find((p) => p.id === seleccionada) ?? null;

  // El nom de la plantilla és el nom que proposa el navegador en desar el PDF.
  useEffect(() => {
    if (!plantilla) return;
    const anterior = document.title;
    document.title = plantilla.nom || t.plantilles.senseNom;
    return () => {
      document.title = anterior;
    };
  }, [plantilla]);

  function desar(nous: Peca[]) {
    actualitzar((d) => ({
      ...d,
      plantilles: d.plantilles.map((p) => (p.id === id ? actualitzarPlantilla(p, { peces: nous }) : p)),
    }));
  }

  function canviar(nous: Peca[], abans: Peca[] = desades) {
    setHistorial((h) => [...h.slice(-99), abans]);
    desar(nous);
  }

  function desfer() {
    if (historial.length === 0) return;
    desar(historial[historial.length - 1]);
    setHistorial((h) => h.slice(0, -1));
  }

  function afegir(tipus: TipusPeca) {
    const p = novaPeca(tipus);
    canviar([...desades, p]);
    setSeleccionada(p.id);
  }

  function duplicar() {
    if (!sel) return;
    const c = { ...moure(sel, PAS * 2, PAS * 2), id: nouId() };
    canviar([...desades, c]);
    setSeleccionada(c.id);
  }

  function girarSeleccionada() {
    if (!sel || !esPista(sel)) return;
    canviar(desades.map((p) => (p.id === sel.id ? girar(sel) : p)));
  }

  function esborrar() {
    if (!sel) return;
    canviar(desades.filter((p) => p.id !== sel.id));
    setSeleccionada(null);
  }

  // ---- Ratolí i dit ----
  function punt(e: PE) {
    const m = svg.current!.getScreenCTM()!.inverse();
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return { x: q.x, y: q.y };
  }

  function començar(e: PE, p: Peca, mode: Arrossegament["mode"]) {
    if (nomesLectura || e.button !== 0) return;
    e.stopPropagation();
    setSeleccionada(p.id);
    svg.current!.setPointerCapture(e.pointerId);
    arr.current = { mode, id: p.id, inici: punt(e), original: p, abans: desades };
  }

  function onPointerMove(e: PE) {
    const a = arr.current;
    if (!a) return;
    const q = punt(e);
    const dx = q.x - a.inici.x;
    const dy = q.y - a.inici.y;
    const nova = a.mode === "moure" ? moure(a.original, dx, dy) : redimensionar(a.original, dx, dy);
    setProvisional(a.abans.map((p) => (p.id === a.id ? nova : p)));
  }

  function onPointerUp() {
    const a = arr.current;
    arr.current = null;
    if (!a) return;
    if (provisional) {
      const nova = provisional.find((p) => p.id === a.id);
      const o = a.original;
      if (nova && (nova.x !== o.x || nova.y !== o.y || nova.ample !== o.ample || nova.alt !== o.alt)) {
        canviar(provisional, a.abans);
      }
    }
    setProvisional(null);
  }

  // ---- Teclat ----
  const onTecla = useEffectEvent((e: KeyboardEvent) => {
    if (confirmarBuidar || nomesLectura) return;
    if ((e.target as HTMLElement).closest?.("input, textarea, dialog")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      desfer();
    } else if (e.key === "Delete" || e.key === "Backspace") {
      if (!sel) return;
      e.preventDefault();
      esborrar();
    } else if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey) {
      girarSeleccionada();
    } else if (e.key === "Escape") {
      setSeleccionada(null);
    } else if (sel && e.key.startsWith("Arrow")) {
      e.preventDefault();
      const d = { ArrowLeft: [-PAS, 0], ArrowRight: [PAS, 0], ArrowUp: [0, -PAS], ArrowDown: [0, PAS] }[e.key];
      if (!d) return;
      const nova = moure(sel, d[0], d[1]);
      if (nova.x !== sel.x || nova.y !== sel.y) canviar(desades.map((p) => (p.id === sel.id ? nova : p)));
    }
  });
  useEffect(() => {
    const escoltar = (e: KeyboardEvent) => onTecla(e);
    document.addEventListener("keydown", escoltar);
    return () => document.removeEventListener("keydown", escoltar);
  }, []);

  if (!plantilla) {
    return (
      <>
        <Link href="/" className="text-suau">
          {t.sessio.tornar}
        </Link>
        <p style={{ marginTop: 16 }}>{t.editorPlantilla.noTrobada}</p>
      </>
    );
  }

  return (
    <div className={estils.pagina}>
      {avis && <p className="avis no-imprimir">{t.avisos[avis]}</p>}

      <div className={`${estils.barra} no-imprimir`}>
        <Link href="/" className="text-suau">
          {t.sessio.tornar}
        </Link>
        <span className={estils.dreta}>
          <span className="text-suau">{t.sessio.desat}</span>
          <button className="boto boto-principal" onClick={() => window.print()}>
            {t.editorPlantilla.imprimir}
          </button>
        </span>
      </div>

      <div className={estils.cos}>
        <div className={estils.zonaFull}>
          <svg
            ref={svg}
            className={estils.full}
            viewBox={`0 0 ${FULL.ample} ${FULL.alt}`}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerDown={() => setSeleccionada(null)}
          >
            <defs>
              <pattern id="quadricula-guia" width={PAS} height={PAS} patternUnits="userSpaceOnUse">
                <path d={`M ${PAS} 0 L 0 0 0 ${PAS}`} fill="none" stroke="#e6e6e2" strokeWidth={0.2} />
              </pattern>
            </defs>
            <rect width={FULL.ample} height={FULL.alt} fill="#fff" />
            <rect width={FULL.ample} height={FULL.alt} fill="url(#quadricula-guia)" className="no-imprimir" />

            {peces.map((p) => (
              <PecaSvg key={p.id} p={p} />
            ))}

            <g className="no-imprimir">
              {/* La peça seleccionada, al damunt: es pot agafar encara que en tapi una altra. */}
              {[...peces.filter((p) => p.id !== sel?.id), ...(sel ? [sel] : [])].map((p) => (
                <rect
                  key={p.id}
                  x={p.x}
                  y={p.y}
                  width={p.ample}
                  height={p.alt}
                  className={estils.zonaPeca}
                  onPointerDown={(e) => començar(e, p, "moure")}
                />
              ))}
              {sel && (
                <>
                  <rect
                    x={sel.x}
                    y={sel.y}
                    width={sel.ample}
                    height={sel.alt}
                    className={estils.marcSeleccio}
                  />
                  <rect
                    x={sel.x + sel.ample - MANSA / 2}
                    y={sel.y + sel.alt - MANSA / 2}
                    width={MANSA}
                    height={MANSA}
                    className={estils.mansa}
                    onPointerDown={(e) => començar(e, sel, "mida")}
                  />
                </>
              )}
            </g>
          </svg>
        </div>

        <aside className={`${estils.panell} no-imprimir`}>
          <label className={estils.camp}>
            <span>{t.editorPlantilla.nom}</span>
            <input
              value={plantilla.nom}
              disabled={nomesLectura}
              onChange={(e) =>
                actualitzar((d) => ({
                  ...d,
                  plantilles: d.plantilles.map((p) => (p.id === id ? actualitzarPlantilla(p, { nom: e.target.value }) : p)),
                }))
              }
            />
          </label>

          <div className={estils.grup}>
            <h2>{t.editorPlantilla.afegir}</h2>
            {TIPUS.map((tipus) => (
              <button key={tipus} className="boto" onClick={() => afegir(tipus)} disabled={nomesLectura}>
                + {t.editorPlantilla.peces[tipus]}
              </button>
            ))}
          </div>

          <div className={estils.grup}>
            <h2>{sel ? t.editorPlantilla.peces[sel.tipus] : " "}</h2>
            {sel && esPista(sel) && (
              <button className="boto" onClick={girarSeleccionada} disabled={nomesLectura} title="R">
                ↻ {t.editorPlantilla.girar}
              </button>
            )}
            <button className="boto" onClick={duplicar} disabled={!sel || nomesLectura}>
              {t.editorPlantilla.duplicar}
            </button>
            <button className="boto" onClick={esborrar} disabled={!sel || nomesLectura}>
              {t.editorPlantilla.esborrar}
            </button>
            {sel && (
              <p className={estils.mida}>
                {Math.round(sel.ample)} × {Math.round(sel.alt)} mm
              </p>
            )}
          </div>

          <div className={estils.grup}>
            <button className="boto" onClick={desfer} disabled={historial.length === 0 || nomesLectura}>
              ↶ {t.editorPlantilla.desfer}
            </button>
            <button className="boto boto-discret" onClick={() => setConfirmar("llibreta")} disabled={nomesLectura}>
              {t.editorPlantilla.llibreta}
            </button>
            <button
              className="boto boto-discret"
              onClick={() => setConfirmar("buidar")}
              disabled={desades.length === 0 || nomesLectura}
            >
              {t.editorPlantilla.buidar}
            </button>
          </div>

          <p className={estils.ajuda}>{t.editorPlantilla.ajuda}</p>
        </aside>
      </div>

      {confirmar && (
        <DialegConfirmacio
          titol={confirmar === "buidar" ? t.editorPlantilla.buidarTitol : t.editorPlantilla.llibretaTitol}
          text={confirmar === "buidar" ? t.editorPlantilla.buidarText : t.editorPlantilla.llibretaText}
          confirmar={confirmar === "buidar" ? t.editorPlantilla.buidarConfirmar : t.editorPlantilla.llibretaConfirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => {
            canviar(confirmar === "buidar" ? [] : plantillaPerDefecte("").peces);
            setSeleccionada(null);
            setConfirmar(null);
          }}
          onCancelar={() => setConfirmar(null)}
        />
      )}
    </div>
  );
}
