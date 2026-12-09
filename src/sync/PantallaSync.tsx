"use client";

import { use, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { browser } from "react-dom";
import qrcode from "qrcode-generator";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { t } from "@/textos/ca";
import { enllaç, llegirCodi } from "./codi";
import {
  activar,
  connectar,
  desconnectar,
  estatServidor,
  estatSync,
  sincronitzarAra,
  subscriure,
  type ResultatConnexio,
} from "./motor";
import estils from "./PantallaSync.module.css";

const formatHora = new Intl.DateTimeFormat("ca-ES", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function codiDeLAdreca(): string | null {
  return llegirCodi(window.location.hash);
}

function Qr({ text }: { text: string }) {
  const svg = useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(text);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }, [text]);
  return <div className={estils.qr} dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function PantallaSync() {
  use(browser("La sincronització fa servir localStorage i l'adreça de la pàgina."));
  const estat = useSyncExternalStore(subscriure, estatSync, estatServidor);
  const [rebut] = useState(codiDeLAdreca);
  const [text, setText] = useState(rebut ?? "");
  const [error, setError] = useState<string | null>(null);
  const [ocupat, setOcupat] = useState(false);
  const [copiat, setCopiat] = useState(false);
  const [perDesconnectar, setPerDesconnectar] = useState(false);

  // L'enllaç ja s'ha llegit: es lleva de la barra d'adreces perquè no quedi a la vista.
  useEffect(() => {
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
  }, []);

  const missatges: Record<Exclude<ResultatConnexio, "ok">, string> = {
    "no-trobat": t.sync.noTrobat,
    "sense-connexio": t.sync.senseConnexio,
  };

  async function ferConnexio() {
    const codi = llegirCodi(text);
    if (!codi) return setError(t.sync.codiInvalid);
    setError(null);
    setOcupat(true);
    const r = await connectar(codi);
    setOcupat(false);
    if (r !== "ok") setError(missatges[r]);
    else setText("");
  }

  async function ferActivacio() {
    setOcupat(true);
    await activar();
    setOcupat(false);
  }

  const formulariConnexio = (
    <form
      className={estils.formulari}
      onSubmit={(e) => {
        e.preventDefault();
        void ferConnexio();
      }}
    >
      <label className={estils.etiqueta}>
        {t.sync.connectarCamp}
        <input className={estils.camp} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </label>
      <p className="text-suau">{t.sync.connectarJunts}</p>
      {error && <p className="avis">{error}</p>}
      <div>
        <button className="boto boto-principal" disabled={ocupat || !text.trim()}>
          {t.sync.connectar}
        </button>
      </div>
    </form>
  );

  if (!estat.actiu) {
    return (
      <div className={estils.pagina}>
        <h1 className={estils.titol}>{t.sync.titol}</h1>
        <p className={estils.intro}>{t.sync.intro}</p>

        {rebut ? (
          <section className={estils.targeta}>
            <h2>{t.sync.enllacRebut}</h2>
            {formulariConnexio}
          </section>
        ) : (
          <>
            <section className={estils.targeta}>
              <h2>{t.sync.activarTitol}</h2>
              <p className="text-suau">{t.sync.activarText}</p>
              <div>
                <button className="boto boto-principal" onClick={() => void ferActivacio()} disabled={ocupat}>
                  {t.sync.activar}
                </button>
              </div>
            </section>
            <section className={estils.targeta}>
              <h2>{t.sync.connectarTitol}</h2>
              <p className="text-suau">{t.sync.connectarText}</p>
              {formulariConnexio}
            </section>
          </>
        )}
      </div>
    );
  }

  const adreca = enllaç(estat.codi, window.location.origin);
  const altre = rebut !== null && rebut !== estat.codi;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(adreca);
      setCopiat(true);
      setTimeout(() => setCopiat(false), 2000);
    } catch {
      // Sense porta-retalls: l'enllaç es pot seleccionar a mà.
    }
  }

  return (
    <div className={estils.pagina}>
      <h1 className={estils.titol}>{t.sync.titol}</h1>

      {altre && (
        <section className={estils.targeta}>
          <h2>{t.sync.enllacRebut}</h2>
          <p className="avis">{t.sync.enllacAltre}</p>
          {formulariConnexio}
        </section>
      )}

      <section className={estils.targeta}>
        <p>
          <strong>{t.sync.actiu}</strong>
        </p>
        <p className="text-suau">
          {t.sync.estat[estat.situacio]} ·{" "}
          {estat.darrera ? t.sync.darrera(formatHora.format(new Date(estat.darrera))) : t.sync.mai}
        </p>
        <div>
          <button
            className="boto"
            onClick={() => void sincronitzarAra()}
            disabled={estat.situacio === "sincronitzant"}
          >
            {t.sync.ara}
          </button>
        </div>
      </section>

      <section className={estils.targeta}>
        <h2>{t.sync.enllac}</h2>
        <p className="text-suau">{t.sync.enllacAjuda}</p>
        <div className={estils.enllac}>
          <Qr text={adreca} />
          <div className={estils.enllacText}>
            <input className={estils.camp} value={adreca} readOnly onFocus={(e) => e.target.select()} />
            <div className={estils.botons}>
              <button className="boto" onClick={() => void copiar()}>
                {copiat ? t.sync.copiat : t.sync.copiar}
              </button>
              {"share" in navigator && (
                <button className="boto" onClick={() => void navigator.share({ url: adreca }).catch(() => {})}>
                  {t.sync.compartir}
                </button>
              )}
            </div>
            <p className="avis">{t.sync.secret}</p>
          </div>
        </div>
      </section>

      <div>
        <button className="boto boto-discret" onClick={() => setPerDesconnectar(true)}>
          {t.sync.desconnectar}
        </button>
      </div>

      {perDesconnectar && (
        <DialegConfirmacio
          titol={t.sync.desconnectarTitol}
          text={t.sync.desconnectarText}
          confirmar={t.sync.desconnectarConfirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => {
            desconnectar();
            setPerDesconnectar(false);
          }}
          onCancelar={() => setPerDesconnectar(false)}
        />
      )}
    </div>
  );
}
