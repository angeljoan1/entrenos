import { Suspense } from "react";
import { EditorSessio } from "@/sessio/EditorSessio";
import { t } from "@/textos/ca";

export default function PaginaSessio() {
  return (
    <Suspense fallback={<p className="text-suau">{t.carregant}</p>}>
      <EditorSessio />
    </Suspense>
  );
}
