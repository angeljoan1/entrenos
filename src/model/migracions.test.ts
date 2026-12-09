import { describe, expect, it } from "vitest";
import { migrar } from "./migracions";
import { VERSIO_ACTUAL } from "./versio";

describe("migrar", () => {
  it("rebutja el que no té format de dades", () => {
    expect(migrar(undefined)).toEqual({ ok: false, motiu: "format" });
    expect(migrar("hola")).toEqual({ ok: false, motiu: "format" });
    expect(migrar([])).toEqual({ ok: false, motiu: "format" });
    expect(migrar({ sessions: [] })).toEqual({ ok: false, motiu: "format" });
  });

  it("no toca dades d'una versió més nova", () => {
    expect(migrar({ version: VERSIO_ACTUAL + 1, sessions: [] })).toEqual({
      ok: false,
      motiu: "versio-futura",
    });
  });

  it("conserva una sessió completa tal qual", () => {
    const sessio = {
      id: "s1",
      titol: "Defensa",
      data: "2026-12-10",
      equip: "Cadet",
      minutsPrevists: 90,
      objectius: "Ajudes",
      material: "Cons",
      creada: "2026-12-01T10:00:00.000Z",
      modificada: "2026-12-02T10:00:00.000Z",
      blocs: [
        {
          id: "b1",
          nom: "Escalfament",
          minuts: 15,
          explicacio: "Roda",
          pista: "sencera",
          midaDiagrama: "gran",
          liniesEnBlanc: 3,
          diagrama: [
            { id: "e1", tipus: "atacant", x: 1, y: 2, numero: 1 },
            { id: "e2", tipus: "con", x: 3, y: 4 },
            {
              id: "e3",
              tipus: "passada",
              inici: { x: 0, y: 0 },
              control: { x: 1, y: 1 },
              fi: { x: 2, y: 0 },
            },
            { id: "e4", tipus: "cercle", x: 5, y: 5, ample: 2, alt: 2 },
          ],
        },
      ],
    };
    const plantilla = {
      id: "p1",
      nom: "Quadern",
      peces: [{ id: "q1", tipus: "pistaSencera", x: 10, y: 20, ample: 100, alt: 50, orientacio: "horitzontal" }],
    };
    const r = migrar({ version: 1, sessions: [sessio], plantilles: [plantilla] });
    expect(r).toEqual({ ok: true, dades: { version: VERSIO_ACTUAL, sessions: [sessio], plantilles: [plantilla] } });
  });

  it("omple camps que falten i descarta elements trencats", () => {
    const r = migrar({
      version: 1,
      sessions: [
        { id: "s1", data: "ahir", blocs: [{ liniesEnBlanc: 42, pista: "rara", diagrama: [{ tipus: "x" }, { tipus: "con" }] }] },
        "no és una sessió",
      ],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.dades.plantilles).toEqual([]);
    expect(r.dades.sessions).toHaveLength(1);
    const s = r.dades.sessions[0];
    expect(s.titol).toBe("");
    expect(s.data).toBe("");
    expect(s.minutsPrevists).toBeNull();
    const b = s.blocs[0];
    expect(b.id).toBeTruthy();
    expect(b.liniesEnBlanc).toBe(10);
    expect(b.pista).toBe("mitja");
    expect(b.diagrama).toEqual([]);
  });

  it("posa el punt de control al mig si una línia no en té", () => {
    const r = migrar({
      version: 1,
      sessions: [{ blocs: [{ diagrama: [{ tipus: "bot", inici: { x: 0, y: 0 }, fi: { x: 4, y: 2 } }] }] }],
    });
    expect(r.ok && r.dades.sessions[0].blocs[0].diagrama[0]).toMatchObject({ control: { x: 2, y: 1 } });
  });
});
