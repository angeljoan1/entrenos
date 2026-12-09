import { describe, expect, it } from "vitest";
import { avui, duplicarSessio, minutsTotals, nouBloc, novaSessio, ordenarSessions } from "./crear";
import type { Sessio } from "./types";

function sessio(parcial: Partial<Sessio>): Sessio {
  return { ...novaSessio(new Date("2026-01-01T12:00:00Z")), ...parcial };
}

describe("exercici nou", () => {
  it("el dibuix comença petit i amb mitja pista", () => {
    expect(nouBloc()).toMatchObject({ pista: "mitja", midaDiagrama: "petit" });
  });
});

describe("crear", () => {
  it("formata la data d'avui en hora local", () => {
    expect(avui(new Date(2026, 11, 9, 23, 30))).toBe("2026-12-09");
  });

  it("una sessió nova té la data del dia i cap bloc", () => {
    const s = novaSessio(new Date(2026, 4, 3));
    expect(s.data).toBe("2026-05-03");
    expect(s.blocs).toEqual([]);
  });

  it("duplicar dona ids nous a la sessió, als blocs i als elements", () => {
    const b = nouBloc();
    b.diagrama = [{ id: "e1", tipus: "con", x: 1, y: 1 }];
    const s = sessio({ titol: "Tir", blocs: [b] });
    const c = duplicarSessio(s);
    expect(c.id).not.toBe(s.id);
    expect(c.titol).toBe("Tir (còpia)");
    expect(c.blocs[0].id).not.toBe(b.id);
    expect(c.blocs[0].diagrama[0].id).not.toBe("e1");
    // L'original no canvia.
    expect(s.blocs[0].diagrama[0].id).toBe("e1");
  });

  it("ordena per data, les més noves primer i sense data al final", () => {
    const a = sessio({ id: "a", data: "2026-03-01" });
    const b = sessio({ id: "b", data: "" });
    const c = sessio({ id: "c", data: "2026-05-01" });
    expect(ordenarSessions([a, b, c]).map((s) => s.id)).toEqual(["c", "a", "b"]);
  });

  it("suma els minuts dels blocs", () => {
    const s = sessio({ blocs: [{ ...nouBloc(), minuts: 10 }, { ...nouBloc(), minuts: null }, { ...nouBloc(), minuts: 25 }] });
    expect(minutsTotals(s)).toBe(35);
  });
});
