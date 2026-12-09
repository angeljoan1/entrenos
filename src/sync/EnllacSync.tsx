"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { t } from "@/textos/ca";
import { estatServidor, estatSync, iniciar, subscriure, tancarAvis } from "./motor";

/** Enllaç de la barra a la sincronització, amb l'estat. També engega la sincronització en obrir l'app. */
export function EnllacSync() {
  const estat = useSyncExternalStore(subscriure, estatSync, estatServidor);

  useEffect(() => {
    iniciar();
  }, []);

  const problema = estat.actiu && (estat.situacio === "sense-connexio" || estat.situacio === "error");
  return (
    <>
      <Link href="/sincronitzar" title={estat.actiu ? t.sync.estat[estat.situacio] : undefined}>
        {t.sync.nav}
        {estat.actiu && <span aria-hidden="true">{problema ? " !" : estat.situacio === "al-dia" ? " ✓" : " …"}</span>}
      </Link>
      {estat.actiu && estat.avis && (
        <div className="avis avis-flotant" role="status">
          <p>{t.sync.avisos[estat.avis]}</p>
          <button className="boto" onClick={tancarAvis}>
            {t.sync.tancar}
          </button>
        </div>
      )}
    </>
  );
}
