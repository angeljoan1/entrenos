import { describe, expect, it } from "vitest";
import { gestionar, type Magatzem } from "./sync";

function magatzem(): Magatzem & { mapa: Map<string, string> } {
  const mapa = new Map<string, string>();
  return {
    mapa,
    get: async (k) => mapa.get(k) ?? null,
    put: async (k, v) => {
      mapa.set(k, v);
    },
  };
}

const CODI = "abcdefghijklmnopqrstuv";
const url = (codi = CODI) => `https://entrenos.test/api/sync/${codi}`;
const posar = (base: number, dades: unknown = { sessions: [] }) =>
  new Request(url(), { method: "PUT", body: JSON.stringify({ base, dades }) });

describe("API de sincronització", () => {
  it("un codi nou no té dades", async () => {
    const r = await gestionar(new Request(url()), magatzem());
    expect(r.status).toBe(404);
  });

  it("rebutja codis curts o amb caràcters estranys", async () => {
    expect((await gestionar(new Request(url("curt")), magatzem())).status).toBe(400);
    expect((await gestionar(new Request(url("a".repeat(21) + "!")), magatzem())).status).toBe(400);
  });

  it("guarda i torna a llegir, pujant la revisió", async () => {
    const kv = magatzem();
    const r1 = await gestionar(posar(0, { sessions: [1] }), kv);
    expect(await r1.json()).toMatchObject({ revisio: 1 });
    const r2 = await gestionar(posar(1, { sessions: [2] }), kv);
    expect(await r2.json()).toMatchObject({ revisio: 2 });
    const llegit = await (await gestionar(new Request(url()), kv)).json();
    expect(llegit).toMatchObject({ revisio: 2, dades: { sessions: [2] } });
  });

  it("si un altre dispositiu ha escrit abans, retorna conflicte amb el que hi ha", async () => {
    const kv = magatzem();
    await gestionar(posar(0, { sessions: ["A"] }), kv);
    const r = await gestionar(posar(0, { sessions: ["B"] }), kv);
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ error: "conflicte", actual: { revisio: 1, dades: { sessions: ["A"] } } });
  });

  it("rebutja cossos mal formats i mètodes desconeguts", async () => {
    const kv = magatzem();
    expect((await gestionar(new Request(url(), { method: "PUT", body: "{" }), kv)).status).toBe(400);
    expect((await gestionar(new Request(url(), { method: "PUT", body: '{"base":0}' }), kv)).status).toBe(400);
    expect((await gestionar(new Request(url(), { method: "DELETE" }), kv)).status).toBe(405);
  });

  it("rebutja dades massa grans", async () => {
    const r = await gestionar(posar(0, { x: "a".repeat(2_000_001) }), magatzem());
    expect(r.status).toBe(413);
  });
});
