import { camiTraç, mides, traçosPista, MARGE, type PistaDibuix } from "./geometria";

export const COLOR_LINIA = "#1d1d1b";
export const GRUIX_PISTA = 0.06;

/** Línies de la pista (grup SVG en metres). Blanc i negre, pensat per imprimir. */
export function Pista({ pista, gruix = GRUIX_PISTA }: { pista: PistaDibuix; gruix?: number }) {
  const { ample, alt } = mides(pista);
  return (
    <g>
      <rect x={-MARGE} y={-MARGE} width={ample + 2 * MARGE} height={alt + 2 * MARGE} fill="#fff" />
      <g fill="none" stroke={COLOR_LINIA} strokeWidth={gruix} strokeLinejoin="round">
        {traçosPista(pista).map((t, i) => (
          <path key={i} d={camiTraç(t)} strokeDasharray={t.discontinu ? "0.3 0.22" : undefined} />
        ))}
      </g>
    </g>
  );
}
