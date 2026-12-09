import { Suspense } from "react";
import { EditorPlantilla } from "@/plantilla/EditorPlantilla";
import { t } from "@/textos/ca";

export default function PaginaPlantilla() {
  return (
    <Suspense fallback={<p className="text-suau">{t.carregant}</p>}>
      <EditorPlantilla />
    </Suspense>
  );
}
