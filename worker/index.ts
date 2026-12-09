// Worker de Cloudflare: serveix els fitxers estàtics de `out` i, només per a /api/*, l'API de sincronització.
import { gestionar, type Magatzem } from "./sync";

interface Entorn {
  SYNC: Magatzem;
  ASSETS: { fetch(req: Request): Promise<Response> };
}

const worker = {
  async fetch(req: Request, env: Entorn): Promise<Response> {
    if (new URL(req.url).pathname.startsWith("/api/")) return gestionar(req, env.SYNC);
    return env.ASSETS.fetch(req);
  },
};

export default worker;
