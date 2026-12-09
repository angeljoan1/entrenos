"use client";

import { use } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDades } from "@/storage/useDades";
import { t } from "@/textos/ca";

// Fase (a): només comprova que l'entrenament existeix. L'editor arriba a la fase (b).
export function EditorSessio() {
  use(browser("Els entrenaments es desen a localStorage."));
  const id = useSearchParams().get("id");
  const { dades } = useDades();
  const sessio = dades.sessions.find((s) => s.id === id);

  return (
    <>
      <p style={{ marginBottom: 16 }}>
        <Link href="/" className="text-suau">
          {t.sessio.tornar}
        </Link>
      </p>
      {sessio ? (
        <>
          <h1 style={{ fontSize: 24, marginBottom: 8 }}>{sessio.titol || t.llista.senseTitol}</h1>
          <p className="text-suau">{t.sessio.enConstruccio}</p>
        </>
      ) : (
        <p>{t.sessio.noTrobada}</p>
      )}
    </>
  );
}
