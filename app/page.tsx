import { Suspense } from "react";
import { LlistaSessions } from "@/sessio/LlistaSessions";
import { t } from "@/textos/ca";

export default function Inici() {
  return (
    <Suspense fallback={<p className="text-suau">{t.carregant}</p>}>
      <LlistaSessions />
    </Suspense>
  );
}
