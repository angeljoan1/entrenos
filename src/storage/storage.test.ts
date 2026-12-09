import { beforeEach, describe, expect, it, vi } from "vitest";
import { CLAU, CLAU_ILLEGIBLE, carregar, desar } from "./storage";
import { dadesBuides } from "@/model/crear";

function localStorageFals() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe("storage", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", localStorageFals());
  });

  it("primera vegada: dades buides i es pot desar", () => {
    expect(carregar()).toEqual({ dades: dadesBuides(), nomesLectura: false, avis: null });
  });

  it("desa i torna a carregar", () => {
    const d = dadesBuides();
    d.plantilles.push({ id: "p", nom: "Meva", peces: [] });
    expect(desar(d)).toBe(true);
    expect(carregar().dades).toEqual(d);
  });

  it("si les dades són il·legibles, en guarda una còpia i comença de nou", () => {
    localStorage.setItem(CLAU, "{trencat");
    const e = carregar();
    expect(e.avis).toBe("illegible");
    expect(e.nomesLectura).toBe(false);
    expect(localStorage.getItem(CLAU_ILLEGIBLE)).toBe("{trencat");
  });

  it("no escriu si les dades són d'una versió futura", () => {
    localStorage.setItem(CLAU, JSON.stringify({ version: 999, sessions: [] }));
    expect(carregar()).toMatchObject({ nomesLectura: true, avis: "versio-futura" });
  });

  it("si localStorage falla, avisa i no peta", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("bloquejat");
      },
      setItem: () => {
        throw new Error("ple");
      },
    });
    expect(carregar()).toMatchObject({ nomesLectura: true, avis: "sense-emmagatzematge" });
    expect(desar(dadesBuides())).toBe(false);
  });
});
