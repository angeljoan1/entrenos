"use client";

import estils from "./Segmentat.module.css";

interface Props<T extends string> {
  etiqueta: string;
  valor: T;
  opcions: { valor: T; text: string }[];
  onCanvi: (v: T) => void;
}

/** Grup de botons per triar una sola opció. */
export function Segmentat<T extends string>({ etiqueta, valor, opcions, onCanvi }: Props<T>) {
  return (
    <div className={estils.grup} role="radiogroup" aria-label={etiqueta}>
      {opcions.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={o.valor === valor}
          className={o.valor === valor ? `${estils.opcio} ${estils.activa}` : estils.opcio}
          onClick={() => onCanvi(o.valor)}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}
