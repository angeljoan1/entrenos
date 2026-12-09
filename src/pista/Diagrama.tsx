import type { Element } from "@/model/types";
import { mides, type PistaDibuix } from "./geometria";
import { Pista } from "./Pista";
import { ElementSvg } from "./Elements";

interface Props {
  pista: PistaDibuix;
  elements: Element[];
  className?: string;
}

/** Diagrama només de lectura: el fan servir la vista prèvia de l'exercici i la impressió. */
export function Diagrama({ pista, elements, className }: Props) {
  const { viewBox } = mides(pista);
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label="Diagrama" preserveAspectRatio="xMidYMid meet">
      <Pista pista={pista} />
      {elements.map((e) => (
        <ElementSvg key={e.id} e={e} />
      ))}
    </svg>
  );
}
