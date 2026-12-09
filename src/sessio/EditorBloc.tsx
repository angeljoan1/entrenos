"use client";

import { useState, type DragEvent } from "react";
import type { Bloc, MidaDiagrama, TipusPista } from "@/model/types";
import { canviarPista, llegirMinuts } from "@/model/sessio";
import { Segmentat } from "@/ui/Segmentat";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { Diagrama } from "@/pista/Diagrama";
import { EditorDiagrama } from "@/pista/EditorDiagrama";
import { t } from "@/textos/ca";
import estils from "./EditorBloc.module.css";

interface Props {
  bloc: Bloc;
  numero: number;
  esPrimer: boolean;
  esDarrer: boolean;
  enfocar: boolean;
  onCanvi: (b: Bloc) => void;
  onPujar: () => void;
  onBaixar: () => void;
  onDuplicar: () => void;
  onEsborrar: () => void;
  onIniciArrossegar: (e: DragEvent<HTMLElement>) => void;
  onFiArrossegar: () => void;
}

const PISTES: TipusPista[] = ["mitja", "sencera", "cap"];
const MIDES: MidaDiagrama[] = ["petit", "mitja", "gran"];

export function EditorBloc(p: Props) {
  const { bloc } = p;
  const [pistaPendent, setPistaPendent] = useState<TipusPista | null>(null);
  const [editant, setEditant] = useState(false);

  function triarPista(pista: TipusPista) {
    if (pista === bloc.pista) return;
    if (bloc.diagrama.length > 0) setPistaPendent(pista);
    else p.onCanvi(canviarPista(bloc, pista));
  }

  const ambPista = bloc.pista !== "cap";
  const classeCos = !ambPista ? estils.cosSenseDibuix : bloc.midaDiagrama === "gran" ? estils.cosGran : estils.cos;

  return (
    <article className={estils.bloc}>
      <header className={estils.capcalera}>
        <span
          className={estils.agafador}
          draggable
          title={t.bloc.arrossegar}
          aria-label={t.bloc.arrossegar}
          onDragStart={p.onIniciArrossegar}
          onDragEnd={p.onFiArrossegar}
        >
          ⋮⋮
        </span>
        <span className={estils.numero}>{p.numero}</span>
        <input
          className={estils.nom}
          value={bloc.nom}
          placeholder={t.bloc.nom}
          aria-label={t.bloc.nom}
          autoFocus={p.enfocar}
          onChange={(e) => p.onCanvi({ ...bloc, nom: e.target.value })}
        />
        <label className={estils.minuts}>
          <input
            type="number"
            min={0}
            max={999}
            inputMode="numeric"
            value={bloc.minuts ?? ""}
            aria-label={t.bloc.minuts}
            onChange={(e) => p.onCanvi({ ...bloc, minuts: llegirMinuts(e.target.value) })}
          />
          <span>{t.sessio.min}</span>
        </label>
        <div className={estils.accions}>
          <button className="boto boto-discret" onClick={p.onPujar} disabled={p.esPrimer} title={t.bloc.pujar} aria-label={t.bloc.pujar}>
            ↑
          </button>
          <button className="boto boto-discret" onClick={p.onBaixar} disabled={p.esDarrer} title={t.bloc.baixar} aria-label={t.bloc.baixar}>
            ↓
          </button>
          <button className="boto boto-discret" onClick={p.onDuplicar}>
            {t.bloc.duplicar}
          </button>
          <button className="boto boto-discret" onClick={p.onEsborrar}>
            {t.bloc.esborrar}
          </button>
        </div>
      </header>

      <div className={estils.opcions}>
        <span className={estils.opcio}>
          <span className={estils.etiqueta}>{t.bloc.pista}</span>
          <Segmentat
            etiqueta={t.bloc.pista}
            valor={bloc.pista}
            opcions={PISTES.map((v) => ({ valor: v, text: t.bloc.pistes[v] }))}
            onCanvi={triarPista}
          />
        </span>
        {ambPista && (
          <span className={estils.opcio}>
            <span className={estils.etiqueta}>{t.bloc.mida}</span>
            <Segmentat
              etiqueta={t.bloc.mida}
              valor={bloc.midaDiagrama}
              opcions={MIDES.map((v) => ({ valor: v, text: t.bloc.mides[v] }))}
              onCanvi={(midaDiagrama) => p.onCanvi({ ...bloc, midaDiagrama })}
            />
          </span>
        )}
        <span className={estils.opcio}>
          <span className={estils.etiqueta}>{t.bloc.linies}</span>
          <span className={estils.comptador}>
            <button
              className="boto boto-discret"
              aria-label="−"
              disabled={bloc.liniesEnBlanc <= 0}
              onClick={() => p.onCanvi({ ...bloc, liniesEnBlanc: bloc.liniesEnBlanc - 1 })}
            >
              −
            </button>
            <span className={estils.valor}>{bloc.liniesEnBlanc}</span>
            <button
              className="boto boto-discret"
              aria-label="+"
              disabled={bloc.liniesEnBlanc >= 10}
              onClick={() => p.onCanvi({ ...bloc, liniesEnBlanc: bloc.liniesEnBlanc + 1 })}
            >
              +
            </button>
          </span>
        </span>
      </div>

      <div className={classeCos}>
        {bloc.pista !== "cap" && (
          <button
            type="button"
            className={`${estils.dibuix} ${estils[`mida_${bloc.midaDiagrama}`]} ${estils[`pista_${bloc.pista}`]}`}
            onClick={() => setEditant(true)}
            aria-label={t.bloc.editarDibuix}
            title={t.bloc.editarDibuix}
          >
            <Diagrama pista={bloc.pista} elements={bloc.diagrama} className={estils.svgDibuix} />
            <span className={estils.pista}>{bloc.diagrama.length === 0 ? t.bloc.dibuixar : t.bloc.editarDibuix}</span>
          </button>
        )}
        <div className={estils.text}>
          <textarea
            className={estils.explicacio}
            value={bloc.explicacio}
            placeholder={t.bloc.explicacioAjuda}
            aria-label={t.bloc.explicacio}
            onChange={(e) => p.onCanvi({ ...bloc, explicacio: e.target.value })}
          />
          {bloc.liniesEnBlanc > 0 && (
            <div className={estils.linies} aria-hidden>
              {Array.from({ length: bloc.liniesEnBlanc }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          )}
        </div>
      </div>

      {editant && bloc.pista !== "cap" && (
        <EditorDiagrama
          pista={bloc.pista}
          elements={bloc.diagrama}
          titol={bloc.nom}
          onDesar={(diagrama) => p.onCanvi({ ...bloc, diagrama })}
          onTancar={() => setEditant(false)}
        />
      )}

      {pistaPendent && (
        <DialegConfirmacio
          titol={t.canviarPista.titol}
          text={t.canviarPista.text}
          confirmar={t.canviarPista.confirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => {
            p.onCanvi(canviarPista(bloc, pistaPendent));
            setPistaPendent(null);
          }}
          onCancelar={() => setPistaPendent(null)}
        />
      )}
    </article>
  );
}
