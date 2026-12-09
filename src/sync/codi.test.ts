import { describe, expect, it } from "vitest";
import { enllaç, llegirCodi, nouCodi } from "./codi";

describe("codi de sincronització", () => {
  it("és llarg, segur per a URL i diferent cada vegada", () => {
    const a = nouCodi();
    expect(a).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(nouCodi()).not.toBe(a);
  });

  it("es llegeix de l'enllaç o tot sol", () => {
    const codi = nouCodi();
    expect(llegirCodi(enllaç(codi, "https://entrenos.angeljoan.com"))).toBe(codi);
    expect(llegirCodi(`  ${codi} `)).toBe(codi);
  });

  it("rebutja el que no és un codi", () => {
    expect(llegirCodi("hola")).toBeNull();
    expect(llegirCodi("https://entrenos.angeljoan.com/#sync=curt")).toBeNull();
  });
});
