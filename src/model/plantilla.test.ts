import { describe, expect, it } from "vitest";
import {
  FULL,
  duplicarPlantilla,
  moure,
  novaPeca,
  plantillaPerDefecte,
  proporcio,
  redimensionar,
} from "./plantilla";

describe("plantilles", () => {
  it("la plantilla per defecte cap dins del full", () => {
    const p = plantillaPerDefecte("Llibreta");
    expect(p.peces.filter((q) => q.tipus === "mitjaPista")).toHaveLength(5);
    expect(p.peces.filter((q) => q.tipus === "pistaSencera")).toHaveLength(1);
    for (const q of p.peces) {
      expect(q.x).toBeGreaterThanOrEqual(0);
      expect(q.y).toBeGreaterThanOrEqual(0);
      expect(q.x + q.ample).toBeLessThanOrEqual(FULL.ample);
      expect(q.y + q.alt).toBeLessThanOrEqual(FULL.alt);
    }
  });

  it("moure s'ajusta a 5 mm i no surt del full", () => {
    const q = novaPeca("linies");
    const m = moure(q, 7, 12);
    expect(m.x % 5).toBe(0);
    expect(m.y % 5).toBe(0);
    const fora = moure(q, 1000, 1000);
    expect(fora.x + fora.ample).toBe(FULL.ample);
    expect(fora.y + fora.alt).toBe(FULL.alt);
    expect(moure(q, -1000, -1000)).toMatchObject({ x: 0, y: 0 });
  });

  it("les pistes conserven la proporció en redimensionar", () => {
    const q = { ...novaPeca("mitjaPista"), x: 0, y: 0 };
    const r = redimensionar(q, 23, -40);
    expect(r.ample % 5).toBe(0);
    expect(r.alt / r.ample).toBeCloseTo(proporcio("mitjaPista")!);
  });

  it("una pista no pot créixer per sota del full", () => {
    const q = { ...novaPeca("mitjaPista"), x: 0, y: 200 };
    const r = redimensionar(q, 500, 0);
    expect(r.y + r.alt).toBeCloseTo(FULL.alt);
    expect(r.alt / r.ample).toBeCloseTo(proporcio("mitjaPista")!);
  });

  it("les altres peces tenen una mida mínima", () => {
    const r = redimensionar(novaPeca("quadricula"), -500, -500);
    expect(r.ample).toBe(15);
    expect(r.alt).toBe(10);
  });

  it("duplicar dona ids nous", () => {
    const p = plantillaPerDefecte("A");
    const c = duplicarPlantilla(p, "(còpia)");
    expect(c.nom).toBe("A (còpia)");
    expect(c.id).not.toBe(p.id);
    expect(c.peces.map((q) => q.id)).not.toContain(p.peces[0].id);
  });
});
