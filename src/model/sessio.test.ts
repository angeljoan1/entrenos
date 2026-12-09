import { describe, expect, it } from "vitest";
import { actualitzarSessio, blocTeContingut, canviarPista, llegirMinuts, moure } from "./sessio";
import { dadesBuides, nouBloc, novaSessio } from "./crear";

describe("sessio", () => {
  it("actualitza només la sessió indicada i la marca com a modificada", () => {
    const d = dadesBuides();
    const a = novaSessio(new Date("2026-01-01T00:00:00Z"));
    const b = novaSessio(new Date("2026-01-01T00:00:00Z"));
    d.sessions = [a, b];
    const ara = new Date("2026-02-02T10:00:00Z");
    const r = actualitzarSessio(d, a.id, (s) => ({ ...s, titol: "Nou" }), ara);
    expect(r.sessions[0]).toMatchObject({ titol: "Nou", modificada: ara.toISOString() });
    expect(r.sessions[1]).toBe(b);
  });

  it("mou elements cap amunt i cap avall", () => {
    expect(moure(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moure(["a", "b", "c", "d"], 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(moure(["a", "b", "c"], 1, 1)).toEqual(["a", "b", "c"]);
    expect(moure(["a", "b", "c"], 0, 99)).toEqual(["b", "c", "a"]);
  });

  it("canviar de pista buida el dibuix", () => {
    const b = { ...nouBloc(), diagrama: [{ id: "e", tipus: "con" as const, x: 1, y: 1 }] };
    expect(canviarPista(b, "mitja")).toBe(b);
    expect(canviarPista(b, "sencera")).toMatchObject({ pista: "sencera", diagrama: [] });
  });

  it("detecta si un bloc té contingut", () => {
    expect(blocTeContingut(nouBloc())).toBe(false);
    expect(blocTeContingut({ ...nouBloc(), nom: "Tir" })).toBe(true);
    expect(blocTeContingut({ ...nouBloc(), minuts: 10 })).toBe(true);
  });

  it("llegeix minuts", () => {
    expect(llegirMinuts("")).toBeNull();
    expect(llegirMinuts("15")).toBe(15);
    expect(llegirMinuts("7.6")).toBe(8);
    expect(llegirMinuts("-3")).toBeNull();
    expect(llegirMinuts("abc")).toBeNull();
  });
});
