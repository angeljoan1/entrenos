import type { Element, ElementFigura, ElementLinia } from "@/model/types";
import { formaLinia } from "./geometria";
import { COLOR_LINIA } from "./Pista";

export const RADI_JUGADOR = 0.5;
const GRUIX = 0.09;
const LLETRA = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** Dibuix d'un element del diagrama (en metres). */
export function ElementSvg({ e }: { e: Element }) {
  switch (e.tipus) {
    case "atacant":
      return (
        <g>
          <circle cx={e.x} cy={e.y} r={RADI_JUGADOR} fill="#fff" stroke={COLOR_LINIA} strokeWidth={GRUIX} />
          <text
            x={e.x}
            y={e.y}
            dy="0.36em"
            textAnchor="middle"
            fontSize={0.62}
            fontWeight={700}
            fontFamily={LLETRA}
            fill={COLOR_LINIA}
          >
            {e.numero}
          </text>
        </g>
      );
    case "defensor": {
      const m = 0.36;
      return (
        <g>
          <circle cx={e.x} cy={e.y} r={RADI_JUGADOR} fill="transparent" />
          <path
            d={`M${e.x - m} ${e.y - m}L${e.x + m} ${e.y + m}M${e.x + m} ${e.y - m}L${e.x - m} ${e.y + m}`}
            stroke={COLOR_LINIA}
            strokeWidth={0.13}
            strokeLinecap="round"
          />
          <text
            x={e.x + m + 0.05}
            y={e.y + m + 0.1}
            fontSize={0.45}
            fontWeight={700}
            fontFamily={LLETRA}
            fill={COLOR_LINIA}
          >
            {e.numero}
          </text>
        </g>
      );
    }
    case "pilota": {
      const r = 0.28;
      return (
        <g fill="none" stroke={COLOR_LINIA} strokeWidth={0.06}>
          <circle cx={e.x} cy={e.y} r={r} fill="#fff" />
          <path d={`M${e.x - r} ${e.y}H${e.x + r}M${e.x} ${e.y - r}V${e.y + r}`} />
          <path
            d={`M${e.x - r * 0.7} ${e.y - r * 0.7}Q${e.x - r * 0.15} ${e.y} ${e.x - r * 0.7} ${e.y + r * 0.7}M${e.x + r * 0.7} ${e.y - r * 0.7}Q${e.x + r * 0.15} ${e.y} ${e.x + r * 0.7} ${e.y + r * 0.7}`}
          />
        </g>
      );
    }
    case "con": {
      const m = 0.32;
      return (
        <path
          d={`M${e.x} ${e.y - m}L${e.x + m * 0.85} ${e.y + m * 0.7}H${e.x - m * 0.85}Z`}
          fill={COLOR_LINIA}
          stroke={COLOR_LINIA}
          strokeWidth={0.04}
          strokeLinejoin="round"
        />
      );
    }
    case "entrenador": {
      const m = 0.45;
      return (
        <g>
          <rect x={e.x - m} y={e.y - m} width={2 * m} height={2 * m} rx={0.08} fill="#fff" stroke={COLOR_LINIA} strokeWidth={GRUIX} />
          <text x={e.x} y={e.y} dy="0.36em" textAnchor="middle" fontSize={0.6} fontWeight={700} fontFamily={LLETRA} fill={COLOR_LINIA}>
            E
          </text>
        </g>
      );
    }
    case "moviment":
    case "passada":
    case "bot":
    case "bloqueig":
    case "linia":
      return <LiniaSvg e={e} />;
    case "rectangle":
    case "cercle":
    case "triangle":
      return <FiguraSvg e={e} />;
  }
}

function LiniaSvg({ e }: { e: ElementLinia }) {
  const f = formaLinia(e.tipus, e.inici, e.control, e.fi);
  return (
    <g stroke={COLOR_LINIA} strokeWidth={GRUIX} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={f.cami} strokeDasharray={e.tipus === "passada" ? "0.32 0.22" : undefined} />
      {f.fletxa && <polygon points={f.fletxa.map((p) => `${p.x},${p.y}`).join(" ")} fill={COLOR_LINIA} strokeWidth={0.03} />}
      {f.barra && (
        <line x1={f.barra[0].x} y1={f.barra[0].y} x2={f.barra[1].x} y2={f.barra[1].y} strokeWidth={0.14} />
      )}
    </g>
  );
}

function FiguraSvg({ e }: { e: ElementFigura }) {
  const comu = { fill: "none", stroke: COLOR_LINIA, strokeWidth: GRUIX, strokeLinejoin: "round" as const };
  const x0 = e.x - e.ample / 2;
  const y0 = e.y - e.alt / 2;
  if (e.tipus === "rectangle") return <rect x={x0} y={y0} width={e.ample} height={e.alt} {...comu} />;
  if (e.tipus === "cercle") return <ellipse cx={e.x} cy={e.y} rx={e.ample / 2} ry={e.alt / 2} {...comu} />;
  return <path d={`M${e.x} ${y0}L${x0 + e.ample} ${y0 + e.alt}H${x0}Z`} {...comu} />;
}
