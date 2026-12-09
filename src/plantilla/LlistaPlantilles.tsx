"use client";

import { use, useState } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Plantilla } from "@/model/types";
import { duplicarPlantilla, plantillaPerDefecte } from "@/model/plantilla";
import { actualitzar, useDades } from "@/storage/useDades";
import { DialegConfirmacio } from "@/ui/Dialeg";
import { t } from "@/textos/ca";
import { MiniaturaFull } from "./PecaSvg";
import estils from "./LlistaPlantilles.module.css";

export function LlistaPlantilles() {
  use(browser("Les plantilles es desen a localStorage."));
  const { dades, nomesLectura } = useDades();
  const router = useRouter();
  const [perEsborrar, setPerEsborrar] = useState<Plantilla | null>(null);

  function crear() {
    const p = plantillaPerDefecte(t.plantilles.nomPerDefecte);
    actualitzar((d) => ({ ...d, plantilles: [...d.plantilles, p] }));
    router.push(`/plantilla?id=${p.id}`);
  }

  function duplicar(p: Plantilla) {
    const c = duplicarPlantilla(p, t.plantilles.copia);
    actualitzar((d) => ({ ...d, plantilles: [...d.plantilles, c] }));
  }

  function esborrar(id: string) {
    actualitzar((d) => ({ ...d, plantilles: d.plantilles.filter((p) => p.id !== id) }));
    setPerEsborrar(null);
  }

  return (
    <section className={estils.seccio} id="plantilles">
      <div className={estils.capcalera}>
        <div>
          <h2 className={estils.titol}>{t.plantilles.titol}</h2>
          <p className="text-suau">{t.plantilles.descripcio}</p>
        </div>
        <button className="boto" onClick={crear} disabled={nomesLectura}>
          + {t.plantilles.nova}
        </button>
      </div>

      {dades.plantilles.length === 0 ? (
        <p className={estils.buida}>{t.plantilles.buida}</p>
      ) : (
        <ul className={estils.graella}>
          {dades.plantilles.map((p) => (
            <li key={p.id} className={estils.targeta}>
              <Link href={`/plantilla?id=${p.id}`} className={estils.enllac}>
                <MiniaturaFull peces={p.peces} className={estils.miniatura} />
                <span className={estils.nom}>{p.nom || t.plantilles.senseNom}</span>
              </Link>
              <div className={estils.accions}>
                <button className="boto boto-discret" onClick={() => duplicar(p)} disabled={nomesLectura}>
                  {t.plantilles.duplicar}
                </button>
                <button className="boto boto-discret" onClick={() => setPerEsborrar(p)} disabled={nomesLectura}>
                  {t.plantilles.esborrar}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {perEsborrar && (
        <DialegConfirmacio
          titol={t.plantilles.esborrarTitol}
          text={t.plantilles.esborrarText(perEsborrar.nom || t.plantilles.senseNom)}
          confirmar={t.esborrar.confirmar}
          cancelar={t.esborrar.cancelar}
          perillos
          onConfirmar={() => esborrar(perEsborrar.id)}
          onCancelar={() => setPerEsborrar(null)}
        />
      )}
    </section>
  );
}
