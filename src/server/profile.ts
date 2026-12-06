// Network and model timing profiles. `3g` approximates the rural connections in the brief: a slow first byte
// (round trip plus connection setup) and a model that writes about 16 words a second. `instant` is for tests.
export interface Profile {
  name: string;
  firstByteMs: number; // network: from request to the first byte of the response
  firstTokenMs: number; // model: from start to the first word
  msPerToken: number; // model: each further word
}

export const PROFILES: Record<string, Profile> = {
  instant: { name: 'instant', firstByteMs: 0, firstTokenMs: 0, msPerToken: 0 },
  fast: { name: 'fast', firstByteMs: 40, firstTokenMs: 300, msPerToken: 15 },
  '3g': { name: '3g', firstByteMs: 500, firstTokenMs: 900, msPerToken: 60 },
};

export function profileFrom(name: string | undefined): Profile {
  const p = PROFILES[name ?? 'fast'];
  if (!p) throw new Error(`Unknown profile "${name}". Use one of: ${Object.keys(PROFILES).join(', ')}`);
  return p;
}

export const sleep = (ms: number) => new Promise<void>((r) => (ms > 0 ? setTimeout(r, ms) : r()));
