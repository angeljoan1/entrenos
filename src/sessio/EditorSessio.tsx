"use client";

import { use, useState, type DragEvent } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Bloc, Sessio } from "@/model/types";
import { duplicarBloc, minutsTotals, nouBloc } from "@/model/crear";
import { actualitzarSessio, blocTeContingut, llegirMinuts, moure } from "@/model/sessio";
import { actualitzar, useDades } from "@/storage/useDades";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { t } from "@/textos/ca";
import { EditorBloc } from "./EditorBloc";
import estils from "./EditorSessio.module.css";

export function EditorSessio() {
  use(browser("Els entrenaments es desen a localStorage."));
  const id = useSearchParams().get("id");
  const { dades, avis } = useDades();
  const sessio = dades.sessions.find((s) => s.id === id);

  const [blocNou, setBlocNou] = useState<string | null>(null);
  const [perEsborrar, setPerEsborrar] = useState<Bloc | null>(null);
  const [arrossegant, setArrossegant] = useState<string | null>(null);
  const [desti, setDesti] = useState<number | null>(null);

  if (!sessio) {
    return (
      <>
        <Link href="/" className={`text-suau ${estils.tornar}`}>
          {t.sessio.tornar}
        </Link>
        <p>{t.sessio.noTrobada}</p>
      </>
    );
  }

  const s = sessio;

  function canviar(canvi: (s: Sessio) => Sessio) {
    actualitzar((d) => actualitzarSessio(d, s.id, canvi));
  }

  function canviarBlocs(canvi: (blocs: Bloc[]) => Bloc[]) {
    canviar((x) => ({ ...x, blocs: canvi(x.blocs) }));
  }

  function afegir() {
    const b = nouBloc();
    canviarBlocs((bs) => [...bs, b]);
    setBlocNou(b.id);
  }

  function esborrar(b: Bloc) {
    canviarBlocs((bs) => bs.filter((x) => x.id !== b.id));
    setPerEsborrar(null);
  }

  // ---- Arrossegar per reordenar ----

  function iniciArrossegar(e: DragEvent<HTMLElement>, b: Bloc) {
    setArrossegant(b.id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", b.id);
    const targeta = e.currentTarget.closest("article");
    if (targeta) e.dataTransfer.setDragImage(targeta, 24, 24);
  }

  function sobreBloc(e: DragEvent<HTMLLIElement>, index: number) {
    if (!arrossegant) return;
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    setDesti(e.clientY < r.top + r.height / 2 ? index : index + 1);
  }

  function deixar(e: DragEvent) {
    e.preventDefault();
    if (arrossegant !== null && desti !== null) {
      const de = s.blocs.findIndex((b) => b.id === arrossegant);
      const a = desti > de ? desti - 1 : desti;
      canviarBlocs((bs) => moure(bs, de, a));
    }
    acabarArrossegar();
  }

  function acabarArrossegar() {
    setArrossegant(null);
    setDesti(null);
  }

  const total = minutsTotals(s);
  const excés = s.minutsPrevists ? total - s.minutsPrevists : 0;

  return (
    <>
      <div className={estils.barra}>
        <Link href="/" className="text-suau">
          {t.sessio.tornar}
        </Link>
        <span className={estils.dreta}>
          <span className={estils.desat}>{t.sessio.desat}</span>
          <Link href={`/imprimir?id=${s.id}`} className="boto boto-principal">
            {t.impressio.imprimir}
          </Link>
        </span>
      </div>

      {avis && <p className="avis">{t.avisos[avis]}</p>}

      <section className={estils.fitxa}>
        <input
          className={estils.titol}
          value={s.titol}
          placeholder={t.sessio.titol}
          aria-label={t.sessio.titol}
          autoFocus={!s.titol && s.blocs.length === 0}
          onChange={(e) => canviar((x) => ({ ...x, titol: e.target.value }))}
        />
        <div className={estils.fila}>
          <label className={estils.camp}>
            <span>{t.sessio.data}</span>
            <input type="date" value={s.data} onChange={(e) => canviar((x) => ({ ...x, data: e.target.value }))} />
          </label>
          <label className={`${estils.camp} ${estils.ample}`}>
            <span>{t.sessio.equip}</span>
            <input
              value={s.equip}
              placeholder={t.sessio.equipExemple}
              onChange={(e) => canviar((x) => ({ ...x, equip: e.target.value }))}
            />
          </label>
          <label className={estils.camp}>
            <span>{t.sessio.durada}</span>
            <span className={estils.ambUnitat}>
              <input
                type="number"
                min={0}
                max={999}
                inputMode="numeric"
                value={s.minutsPrevists ?? ""}
                onChange={(e) => canviar((x) => ({ ...x, minutsPrevists: llegirMinuts(e.target.value) }))}
              />
              {t.sessio.min}
            </span>
          </label>
        </div>
        <div className={estils.fila}>
          <label className={`${estils.camp} ${estils.ample}`}>
            <span>{t.sessio.objectius}</span>
            <textarea value={s.objectius} onChange={(e) => canviar((x) => ({ ...x, objectius: e.target.value }))} />
          </label>
          <label className={`${estils.camp} ${estils.ample}`}>
            <span>{t.sessio.material}</span>
            <textarea value={s.material} onChange={(e) => canviar((x) => ({ ...x, material: e.target.value }))} />
          </label>
        </div>
      </section>

      <div className={estils.capExercicis}>
        <h2>{t.sessio.exercicis}</h2>
        <span className={excés > 0 ? `${estils.total} ${estils.passat}` : estils.total}>
          {t.sessio.total(total, s.minutsPrevists)}
          {excés > 0 && <strong> · {t.sessio.passat(excés)}</strong>}
        </span>
      </div>

      {s.blocs.length === 0 ? (
        <p className={estils.buit}>{t.sessio.capExercici}</p>
      ) : (
        <ol className={estils.blocs} onDrop={deixar} onDragOver={(e) => arrossegant && e.preventDefault()}>
          {s.blocs.map((b, i) => (
            <li
              key={b.id}
              className={[
                estils.elementBloc,
                arrossegant === b.id ? estils.arrossegat : "",
                desti === i ? estils.destiAbans : "",
                desti === i + 1 && i === s.blocs.length - 1 ? estils.destiDespres : "",
              ].join(" ")}
              onDragOver={(e) => sobreBloc(e, i)}
            >
              <EditorBloc
                bloc={b}
                numero={i + 1}
                esPrimer={i === 0}
                esDarrer={i === s.blocs.length - 1}
                enfocar={b.id === blocNou}
                onCanvi={(nou) => canviarBlocs((bs) => bs.map((x) => (x.id === nou.id ? nou : x)))}
                onPujar={() => canviarBlocs((bs) => moure(bs, i, i - 1))}
                onBaixar={() => canviarBlocs((bs) => moure(bs, i, i + 1))}
                onDuplicar={() => canviarBlocs((bs) => [...bs.slice(0, i + 1), duplicarBloc(b), ...bs.slice(i + 1)])}
                onEsborrar={() => (blocTeContingut(b) ? setPerEsborrar(b) : esborrar(b))}
                onIniciArrossegar={(e) => iniciArrossegar(e, b)}
                onFiArrossegar={acabarArrossegar}
              />
            </li>
          ))}
        </ol>
      )}

      <button className={`boto ${estils.afegir}`} onClick={afegir}>
        {t.sessio.afegir}
      </button>

      {perEsborrar && (
        <DialegConfirmacio
          titol={t.esborrarBloc.titol}
          text={t.esborrarBloc.text(perEsborrar.nom || t.esborrarBloc.senseNom)}
          confirmar={t.esborrarBloc.confirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => esborrar(perEsborrar)}
          onCancelar={() => setPerEsborrar(null)}
        />
      )}
    </>
  );
}
