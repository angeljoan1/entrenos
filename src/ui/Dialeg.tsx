"use client";

import { useEffect, useRef } from "react";
import estils from "./Dialeg.module.css";

interface Props {
  titol: string;
  text: string;
  confirmar: string;
  cancelar: string;
  perillos?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/** Diàleg de confirmació modal (Esc o clicar fora el tanquen). */
export function DialegConfirmacio(p: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={estils.dialeg}
      onCancel={(e) => {
        e.preventDefault();
        p.onCancelar();
      }}
      onClick={(e) => {
        if (e.target === ref.current) p.onCancelar();
      }}
    >
      <h2 className={estils.titol}>{p.titol}</h2>
      <p className={estils.text}>{p.text}</p>
      <div className={estils.botons}>
        <button className="boto" onClick={p.onCancelar} autoFocus>
          {p.cancelar}
        </button>
        <button className={p.perillos ? "boto boto-perill" : "boto boto-principal"} onClick={p.onConfirmar}>
          {p.confirmar}
        </button>
      </div>
    </dialog>
  );
}
