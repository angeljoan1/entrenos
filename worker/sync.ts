// API de sincronització: guarda les dades de l'app sota un codi secret, sense comptes.
// Qui té el codi les pot llegir i escriure; el codi és aleatori i llarg (128 bits), no s'endevina.

/** El que fem servir de Workers KV (així no cal dependre dels tipus de Cloudflare). */
export interface Magatzem {
  get(clau: string): Promise<string | null>;
  put(clau: string, valor: string): Promise<void>;
}

export interface Registre {
  /** Comptador que puja a cada escriptura; serveix per detectar canvis creuats. */
  revisio: number;
  /** ISO 8601 */
  modificat: string;
  dades: unknown;
}

const CODI = /^[A-Za-z0-9_-]{22,64}$/;
const MIDA_MAXIMA = 2_000_000;
const RUTA = /^\/api\/sync\/([^/]+)$/;

function json(cos: unknown, estat = 200): Response {
  return new Response(JSON.stringify(cos), {
    status: estat,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function esObjecte(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

async function llegir(kv: Magatzem, codi: string): Promise<Registre | null> {
  const cru = await kv.get(`sync:${codi}`);
  if (cru === null) return null;
  try {
    return JSON.parse(cru) as Registre;
  } catch {
    return null;
  }
}

export async function gestionar(req: Request, kv: Magatzem, ara: () => Date = () => new Date()): Promise<Response> {
  const m = RUTA.exec(new URL(req.url).pathname);
  if (!m) return json({ error: "no-trobat" }, 404);
  const codi = m[1];
  if (!CODI.test(codi)) return json({ error: "codi-invalid" }, 400);

  if (req.method === "GET") {
    const r = await llegir(kv, codi);
    return r ? json(r) : json({ error: "no-trobat" }, 404);
  }

  if (req.method === "PUT") {
    const text = await req.text();
    if (text.length > MIDA_MAXIMA) return json({ error: "massa-gran" }, 413);
    let cos: unknown;
    try {
      cos = JSON.parse(text);
    } catch {
      return json({ error: "format" }, 400);
    }
    if (!esObjecte(cos) || typeof cos.base !== "number" || !esObjecte(cos.dades)) {
      return json({ error: "format" }, 400);
    }
    const actual = await llegir(kv, codi);
    const revisioActual = actual?.revisio ?? 0;
    // Algú altre ha escrit des de l'última vegada que aquest dispositiu va llegir: que ajunti primer.
    if (cos.base !== revisioActual) return json({ error: "conflicte", actual }, 409);
    const nou: Registre = { revisio: revisioActual + 1, modificat: ara().toISOString(), dades: cos.dades };
    await kv.put(`sync:${codi}`, JSON.stringify(nou));
    return json({ revisio: nou.revisio, modificat: nou.modificat });
  }

  return json({ error: "metode" }, 405);
}
