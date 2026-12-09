import { describe, expect, it } from "vitest";
import {
  controlDesDeMig,
  dinsLimits,
  formaLinia,
  mides,
  puntMig,
  seguentNumero,
  traçosPista,
} from "./geometria";
import type { Element } from "@/model/types";

const a = { x: 0, y: 0 };
const b = { x: 4, y: 0 };

describe("geometria", () => {
  it("mides de les pistes amb marge", () => {
    expect(mides("mitja")).toMatchObject({ ample: 15, alt: 14, viewBox: "-1 -1 17 16" });
    expect(mides("sencera")).toMatchObject({ ample: 28, alt: 15, viewBox: "-1 -1 30 17" });
  });

  it("la línia de triple comença a 0,9 m de la banda i arriba a 6,75 m de la cistella", () => {
    const traços = traçosPista("mitja");
    const triple = traços.find((t) => t.punts[0].x === 0.9 && t.punts[0].y === 0);
    expect(triple).toBeDefined();
    const punts = triple!.punts;
    expect(punts.at(-1)).toEqual({ x: 14.1, y: 0 });
    // Punt més llunyà de l'arc: 1,575 + 6,75 des de la línia de fons, al centre.
    const maxY = Math.max(...punts.map((p) => p.y));
    expect(maxY).toBeCloseTo(8.325, 2);
  });

  it("la pista sencera és simètrica", () => {
    const traços = traçosPista("sencera");
    const xs = traços.flatMap((t) => t.punts.map((p) => p.x));
    expect(Math.min(...xs)).toBeCloseTo(0);
    expect(Math.max(...xs)).toBeCloseTo(28);
  });

  it("el tirador del mig i el punt de control són inversos", () => {
    const mig = { x: 2, y: 1.5 };
    const c = controlDesDeMig(a, b, mig);
    const tornat = puntMig(a, c, b);
    expect(tornat.x).toBeCloseTo(mig.x);
    expect(tornat.y).toBeCloseTo(mig.y);
  });

  it("una línia recta té el tirador al mig", () => {
    expect(puntMig(a, { x: 2, y: 0 }, b)).toEqual({ x: 2, y: 0 });
  });

  it("formes de línia: fletxa, barra i línia simple", () => {
    const c = { x: 2, y: 0 };
    expect(formaLinia("moviment", a, c, b).fletxa?.[0]).toEqual(b);
    expect(formaLinia("passada", a, c, b).fletxa).toHaveLength(3);
    expect(formaLinia("bot", a, c, b).cami.split("L").length).toBeGreaterThan(5);
    const bloqueig = formaLinia("bloqueig", a, c, b);
    expect(bloqueig.fletxa).toBeUndefined();
    expect(bloqueig.barra?.[0].x).toBeCloseTo(4);
    expect(Math.abs(bloqueig.barra![0].y - bloqueig.barra![1].y)).toBeCloseTo(0.9);
    expect(formaLinia("linia", a, c, b)).toEqual({ cami: "M0 0Q2 0 4 0" });
  });

  it("numera els jugadors amb el primer número lliure", () => {
    const e: Element[] = [
      { id: "1", tipus: "atacant", x: 0, y: 0, numero: 1 },
      { id: "2", tipus: "atacant", x: 0, y: 0, numero: 3 },
      { id: "3", tipus: "defensor", x: 0, y: 0, numero: 1 },
    ];
    expect(seguentNumero(e, "atacant")).toBe(2);
    expect(seguentNumero(e, "defensor")).toBe(2);
    expect(seguentNumero([], "atacant")).toBe(1);
  });

  it("no deixa sortir els punts més enllà del marge", () => {
    expect(dinsLimits({ x: -5, y: 20 }, "mitja")).toEqual({ x: -1, y: 15 });
  });
});
