import { Suspense } from "react";
import { ImpressioSessio } from "@/impressio/ImpressioSessio";
import { t } from "@/textos/ca";

export default function PaginaImprimir() {
  return (
    <Suspense fallback={<p className="text-suau">{t.carregant}</p>}>
      <ImpressioSessio />
    </Suspense>
  );
}
