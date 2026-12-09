import { Suspense } from "react";
import { PantallaSync } from "@/sync/PantallaSync";
import { t } from "@/textos/ca";

export default function PaginaSincronitzar() {
  return (
    <Suspense fallback={<p className="text-suau">{t.carregant}</p>}>
      <PantallaSync />
    </Suspense>
  );
}
