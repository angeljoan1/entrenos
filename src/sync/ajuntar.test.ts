import { describe, expect, it } from "vitest";
import { dadesBuides, novaSessio } from "@/model/crear";
import { plantillaPerDefecte } from "@/model/plantilla";
import type { DadesApp, Sessio } from "@/model/types";
import { ajuntar } from "./ajuntar";

function sessio(id: string, titol: string, modificada: string): Sessio {
  return { ...novaSessio(), id, titol, modificada };
}

function dades(parcial: Partial<DadesApp>): DadesApp {
  return { ...dadesBuides(), ...parcial };
}

describe("ajuntar dispositius", () => {
  it("es queda la versió més nova de cada entrenament", () => {
    const local = dades({ sessions: [sessio("a", "A local", "2026-12-09T10:00:00Z")] });
    const remot = dades({ sessions: [sessio("a", "A remot", "2026-12-09T11:00:00Z")] });
    expect(ajuntar(local, remot).sessions.map((s) => s.titol)).toEqual(["A remot"]);
    expect(ajuntar(remot, local).sessions.map((s) => s.titol)).toEqual(["A remot"]);
  });

  it("no perd els entrenaments que només són a un dispositiu", () => {
    const local = dades({ sessions: [sessio("a", "A", "2026-12-09T10:00:00Z")] });
    const remot = dades({ sessions: [sessio("b", "B", "2026-12-09T10:00:00Z")] });
    expect(
      ajuntar(local, remot)
        .sessions.map((s) => s.id)
        .sort(),
    ).toEqual(["a", "b"]);
  });

  it("també ajunta les plantilles, encara que n'hi hagi sense data", () => {
    const vella = { ...plantillaPerDefecte("Vella"), id: "p" };
    delete vella.modificada;
    const nova = { ...plantillaPerDefecte("Nova"), id: "p" };
    expect(ajuntar(dades({ plantilles: [vella] }), dades({ plantilles: [nova] })).plantilles[0].nom).toBe("Nova");
  });
});
