// El codi de sincronització: 16 bytes aleatoris en base64url (22 caràcters). Sense comptes:
// qui té el codi pot llegir i escriure aquests entrenaments, i no s'endevina.

const FORMAT = /^[A-Za-z0-9_-]{22,64}$/;

export function nouCodi(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const b64 = btoa(String.fromCharCode(...bytes));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function enllaç(codi: string, origen: string): string {
  return `${origen}/sincronitzar#sync=${codi}`;
}

/** Accepta l'enllaç sencer o només el codi. Retorna null si no s'hi troba un codi vàlid. */
export function llegirCodi(text: string): string | null {
  const net = text.trim();
  const m = /sync=([A-Za-z0-9_-]+)/.exec(net);
  const codi = m ? m[1] : net;
  return FORMAT.test(codi) ? codi : null;
}
