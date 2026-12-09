"use client";

import { use, useEffect } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Bloc, Sessio } from "@/model/types";
import { minutsTotals } from "@/model/crear";
import { useDades } from "@/storage/useDades";
import { Diagrama } from "@/pista/Diagrama";
import { t } from "@/textos/ca";
import estils from "./Impressio.module.css";

const formatData = new Intl.DateTimeFormat("ca-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function dataLlarga(data: string): string {
  if (!data) return "";
  const [a, m, d] = data.split("-").map(Number);
  return formatData.format(new Date(a, m - 1, d));
}

/** Vista d'impressió: es construeix a partir de les dades, no del DOM de l'editor. */
export function ImpressioSessio() {
  use(browser("Els entrenaments es desen a localStorage."));
  const id = useSearchParams().get("id");
  const { dades } = useDades();
  const sessio = dades.sessions.find((s) => s.id === id);

  // El títol del document és el nom que proposa el navegador en desar el PDF.
  useEffect(() => {
    if (!sessio) return;
    const anterior = document.title;
    document.title = [sessio.titol || t.llista.senseTitol, sessio.data].filter(Boolean).join(" ");
    return () => {
      document.title = anterior;
    };
  }, [sessio]);

  if (!sessio) {
    return (
      <>
        <Link href="/" className="text-suau">
          {t.sessio.tornar}
        </Link>
        <p style={{ marginTop: 16 }}>{t.sessio.noTrobada}</p>
      </>
    );
  }

  return (
    <>
      <div className={`${estils.barra} no-imprimir`}>
        <Link href={`/sessio?id=${sessio.id}`} className="text-suau">
          {t.impressio.tornar}
        </Link>
        <span className={estils.consell}>{t.impressio.consell}</span>
        <button className="boto boto-principal" onClick={() => window.print()}>
          {t.impressio.imprimirAra}
        </button>
      </div>

      {sessio.blocs.length === 0 && <p className="avis no-imprimir">{t.impressio.senseExercicis}</p>}

      <div className={estils.full}>
        <Capcalera s={sessio} />
        {sessio.blocs.map((b, i) => (
          <BlocImpres key={b.id} b={b} numero={i + 1} />
        ))}
      </div>
    </>
  );
}

function Capcalera({ s }: { s: Sessio }) {
  const total = minutsTotals(s);
  const durada = s.minutsPrevists
    ? `${s.minutsPrevists} min${total ? ` (${t.impressio.exercicis(total)})` : ""}`
    : total
      ? `${total} min`
      : "";
  const dades = [
    [t.impressio.data, dataLlarga(s.data)],
    [t.impressio.equip, s.equip],
    [t.impressio.durada, durada],
  ].filter(([, v]) => v);

  return (
    <header className={estils.capcalera}>
      {s.titol && <h1 className={estils.titol}>{s.titol}</h1>}
      {dades.length > 0 && (
        <dl className={estils.dades}>
          {dades.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {(s.objectius || s.material) && (
        <div className={estils.notes}>
          {s.objectius && (
            <div>
              <h2>{t.impressio.objectius}</h2>
              <p>{s.objectius}</p>
            </div>
          )}
          {s.material && (
            <div>
              <h2>{t.impressio.material}</h2>
              <p>{s.material}</p>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

function BlocImpres({ b, numero }: { b: Bloc; numero: number }) {
  const ambPista = b.pista !== "cap";
  const disposicio = !ambPista ? estils.senseDibuix : b.midaDiagrama === "gran" ? estils.gran : estils.costat;

  return (
    <section className={estils.bloc}>
      <div className={estils.capBloc}>
        <span className={estils.numero}>{numero}</span>
        <span className={estils.nom}>{b.nom}</span>
        {b.minuts !== null && <span className={estils.minuts}>{b.minuts} min</span>}
      </div>
      <div className={disposicio}>
        {b.pista !== "cap" && (
          <Diagrama
            pista={b.pista}
            elements={b.diagrama}
            className={`${estils.diagrama} ${estils[`mida_${b.midaDiagrama}`]} ${estils[`pista_${b.pista}`]}`}
          />
        )}
        <div className={estils.text}>
          {b.explicacio && <p className={estils.explicacio}>{b.explicacio}</p>}
          {b.liniesEnBlanc > 0 && (
            <div className={estils.linies}>
              {Array.from({ length: b.liniesEnBlanc }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
