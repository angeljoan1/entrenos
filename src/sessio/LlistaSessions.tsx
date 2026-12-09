"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Sessio } from "@/model/types";
import { duplicarSessio, minutsTotals, novaSessio, ordenarSessions } from "@/model/crear";
import { actualitzar, useDades } from "@/storage/useDades";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { t } from "@/textos/ca";
import estils from "./LlistaSessions.module.css";

const formatData = new Intl.DateTimeFormat("ca-ES", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function dataLlegible(data: string): string {
  if (!data) return t.llista.senseData;
  const [a, m, d] = data.split("-").map(Number);
  return formatData.format(new Date(a, m - 1, d));
}

export function LlistaSessions() {
  use(browser("Els entrenaments es desen a localStorage."));
  const { dades, avis, nomesLectura } = useDades();
  const router = useRouter();
  const [perEsborrar, setPerEsborrar] = useState<Sessio | null>(null);

  const sessions = ordenarSessions(dades.sessions);

  function crear() {
    const s = novaSessio();
    actualitzar((d) => ({ ...d, sessions: [...d.sessions, s] }));
    router.push(`/sessio?id=${s.id}`);
  }

  function duplicar(s: Sessio) {
    const c = duplicarSessio(s);
    actualitzar((d) => ({ ...d, sessions: [...d.sessions, c] }));
  }

  function esborrar(id: string) {
    actualitzar((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }));
    setPerEsborrar(null);
  }

  return (
    <>
      {avis && <p className="avis">{t.avisos[avis]}</p>}

      <div className={estils.capcalera}>
        <h1 className={estils.titol}>{t.llista.titol}</h1>
        <button className="boto boto-principal" onClick={crear} disabled={nomesLectura}>
          + {t.llista.nou}
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className={estils.buida}>
          <p>{t.llista.buida}</p>
          <p className="text-suau">{t.llista.buidaAjuda}</p>
        </div>
      ) : (
        <ul className={estils.llista}>
          {sessions.map((s) => {
            const minuts = minutsTotals(s);
            const detalls = [
              s.equip,
              t.llista.exercicis(s.blocs.length),
              minuts > 0 ? t.llista.minuts(minuts) : "",
            ].filter(Boolean);
            return (
              <li key={s.id} className={estils.fila}>
                <Link href={`/sessio?id=${s.id}`} className={estils.enllac}>
                  <span className={estils.data}>{dataLlegible(s.data)}</span>
                  <span className={estils.nom}>{s.titol || t.llista.senseTitol}</span>
                  <span className={estils.detalls}>{detalls.join(" · ")}</span>
                </Link>
                <div className={estils.accions}>
                  <button className="boto boto-discret" onClick={() => duplicar(s)} disabled={nomesLectura}>
                    {t.llista.duplicar}
                  </button>
                  <button className="boto boto-discret" onClick={() => setPerEsborrar(s)} disabled={nomesLectura}>
                    {t.llista.esborrar}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {perEsborrar && (
        <DialegConfirmacio
          titol={t.esborrar.titol}
          text={t.esborrar.text(perEsborrar.titol || t.llista.senseTitol)}
          confirmar={t.esborrar.confirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => esborrar(perEsborrar.id)}
          onCancelar={() => setPerEsborrar(null)}
        />
      )}
    </>
  );
}
