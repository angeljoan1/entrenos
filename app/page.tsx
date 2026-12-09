import { Suspense } from "react";
import { LlistaSessions } from "@/sessio/LlistaSessions";
import { LlistaPlantilles } from "@/plantilla/LlistaPlantilles";
import { t } from "@/textos/ca";

export default function Inici() {
  return (
    <Suspense fallback={<p className="text-suau">{t.carregant}</p>}>
      <LlistaSessions />
      <LlistaPlantilles />
    </Suspense>
  );
}
