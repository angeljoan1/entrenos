import type { Peca } from "@/model/types";
import { FULL } from "@/model/plantilla";
import { mides, MARGE } from "@/pista/geometria";
import { Pista } from "@/pista/Pista";
import { t } from "@/textos/ca";

/** Gruix de les línies de pista sobre el paper, en mm. */
const GRUIX_MM = 0.25;
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

/** Una peça de plantilla dibuixada en mil·límetres, amb fons blanc: si en tapa una altra, la tapa també en paper. */
export function PecaSvg({ p }: { p: Peca }) {
  if (p.tipus === "mitjaPista" || p.tipus === "pistaSencera") return <Contingut p={p} />;
  return (
    <g>
      <rect x={p.x} y={p.y} width={p.ample} height={p.alt} fill="#fff" />
      <Contingut p={p} />
    </g>
  );
}

function Contingut({ p }: { p: Peca }) {
  switch (p.tipus) {
    case "mitjaPista":
    case "pistaSencera": {
      const pista = p.tipus === "mitjaPista" ? "mitja" : "sencera";
      const { ample, alt } = mides(pista);
      // Caixa de la pista amb el marge, en metres; si està girada de costat, ample i alt s'intercanvien.
      const cw = ample + 2 * MARGE;
      const ch = alt + 2 * MARGE;
      const gir = p.gir ?? 0;
      const deCostat = gir === 90 || gir === 270;
      const [vw, vh] = deCostat ? [ch, cw] : [cw, ch];
      const origen = { 0: "0 0", 90: `${ch} 0`, 180: `${cw} ${ch}`, 270: `0 ${cw}` }[gir];
      const metresPerMm = vw / p.ample;
      return (
        <svg x={p.x} y={p.y} width={p.ample} height={p.alt} viewBox={`0 0 ${vw} ${vh}`} preserveAspectRatio="xMidYMid meet">
          <g transform={`translate(${origen}) rotate(${gir}) translate(${MARGE} ${MARGE})`}>
            <Pista pista={pista} gruix={GRUIX_MM * metresPerMm} />
          </g>
        </svg>
      );
    }
    case "linies": {
      const ys: number[] = [];
      for (let y = p.y + 8; y <= p.y + p.alt + 0.01; y += 8) ys.push(y);
      return (
        <g stroke="#777" strokeWidth={0.2}>
          {ys.map((y) => (
            <line key={y} x1={p.x} x2={p.x + p.ample} y1={y} y2={y} />
          ))}
        </g>
      );
    }
    case "quadricula": {
      const linies: React.ReactNode[] = [];
      for (let x = p.x + 5; x < p.x + p.ample - 0.01; x += 5)
        linies.push(<line key={`x${x}`} x1={x} x2={x} y1={p.y} y2={p.y + p.alt} />);
      for (let y = p.y + 5; y < p.y + p.alt - 0.01; y += 5)
        linies.push(<line key={`y${y}`} x1={p.x} x2={p.x + p.ample} y1={y} y2={y} />);
      return (
        <g fill="none" stroke="#aaa" strokeWidth={0.15}>
          {linies}
          <rect x={p.x} y={p.y} width={p.ample} height={p.alt} stroke="#777" strokeWidth={0.25} />
        </g>
      );
    }
    case "capcalera":
      return <Capcalera p={p} />;
  }
}

const c = t.editorPlantilla.capcalera;
const FILES: [string, number][][] = [
  [
    [c.entrenament, 0.64],
    [c.data, 0.36],
  ],
  [
    [c.equip, 0.64],
    [c.durada, 0.36],
  ],
  [[c.objectius, 1]],
  [[c.material, 1]],
];

/** Camps amb una ratlla per omplir a mà. Surten tantes files com hi caben (fins a quatre). */
function Capcalera({ p }: { p: Peca }) {
  const n = Math.max(1, Math.min(FILES.length, Math.floor(p.alt / 7)));
  const altFila = p.alt / n;
  const mida = Math.min(3.4, altFila * 0.45);
  return (
    <g fontFamily={FONT} fontSize={mida} fill="#111">
      {FILES.slice(0, n).map((fila, i) => {
        const base = p.y + (i + 1) * altFila - 2;
        let acumulat = 0;
        return fila.map(([etiqueta, fraccio], j) => {
          const x0 = p.x + acumulat * p.ample + (j > 0 ? 5 : 0);
          acumulat += fraccio;
          const x1 = p.x + acumulat * p.ample;
          const inici = x0 + (etiqueta.length + 1) * mida * 0.56 + 1.5;
          return (
            <g key={etiqueta}>
              <text x={x0} y={base} fontWeight={600}>
                {etiqueta}:
              </text>
              {inici < x1 && <line x1={inici} x2={x1} y1={base + 0.6} y2={base + 0.6} stroke="#555" strokeWidth={0.2} />}
            </g>
          );
        });
      })}
    </g>
  );
}

/** Miniatura del full per a la llista. */
export function MiniaturaFull({ peces, className }: { peces: Peca[]; className?: string }) {
  return (
    <svg viewBox={`-6 -6 ${FULL.ample + 12} ${FULL.alt + 12}`} className={className} aria-hidden>
      <rect x={-6} y={-6} width={FULL.ample + 12} height={FULL.alt + 12} fill="#fff" />
      {peces.map((p) => (
        <PecaSvg key={p.id} p={p} />
      ))}
    </svg>
  );
}
