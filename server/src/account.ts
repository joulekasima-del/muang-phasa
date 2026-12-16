// Sign in with Google, and saved games (client/src/account.ts is the other side).
//
// - POST /auth/google {credential}: checks Google's ID token (signature, audience, issuer,
//   expiry), then gives back our own session token. The player's id is a scrambled code of
//   their Google account id: no email, no name and no password is ever kept.
// - GET /save, PUT /save (Authorization: Bearer <session>): the player's saved game, kept in
//   a small Durable Object of its own (Saves), one per player. Free plan: SQLite-backed.
//
// Needs GOOGLE_CLIENT_ID (wrangler.toml [vars]) and SESSION_SECRET
// (`npx wrangler secret put SESSION_SECRET`). Without them sign-in answers 503 and the game
// just plays as a guest.

export interface AccountEnv {
  SAVES: DurableObjectNamespace;
  GOOGLE_CLIENT_ID?: string;
  SESSION_SECRET?: string;
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, PUT, POST, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization',
  'access-control-max-age': '86400',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json' } });
const SESSION_DAYS = 180;
const MAX_SAVE = 900_000; // characters

const enc = new TextEncoder();
const b64url = (b: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

// ---------- Google's ID token ----------

let keys: { at: number; list: (JsonWebKey & { kid: string })[] } | null = null;
async function googleKeys() {
  if (keys && Date.now() - keys.at < 3_600_000) return keys.list;
  const r = await fetch('https://www.googleapis.com/oauth2/v3/certs');
  if (!r.ok) throw new Error('certs');
  keys = { at: Date.now(), list: ((await r.json()) as { keys: (JsonWebKey & { kid: string })[] }).keys };
  return keys.list;
}

interface GooglePayload {
  iss: string;
  aud: string;
  sub: string;
  exp: number;
  given_name?: string;
  name?: string;
}
/** The token's contents if Google signed it for this game and it hasn't expired; else null. */
export async function verifyGoogle(token: string, clientId: string): Promise<GooglePayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const head = JSON.parse(new TextDecoder().decode(unb64url(parts[0]))) as { kid?: string; alg?: string };
    if (head.alg !== 'RS256') return null;
    const jwk = (await googleKeys()).find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64url(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(unb64url(parts[1]))) as GooglePayload;
    if (p.aud !== clientId) return null;
    if (p.iss !== 'accounts.google.com' && p.iss !== 'https://accounts.google.com') return null;
    if (!p.sub || p.exp * 1000 < Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

// ---------- our own session token: <uid>.<expiry>.<signature> ----------

async function sign(secret: string, msg: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}
export async function makeSession(secret: string, uid: string) {
  const exp = Date.now() + SESSION_DAYS * 86_400_000;
  return { token: `${uid}.${exp}.${await sign(secret, `${uid}.${exp}`)}`, exp };
}
/** The player id in a valid session token, or null. */
export async function readSession(secret: string, token: string): Promise<string | null> {
  const [uid, exp, sig] = token.split('.');
  if (!uid || !exp || !sig || Number(exp) < Date.now()) return null;
  const want = await sign(secret, `${uid}.${exp}`);
  if (want.length !== sig.length) return null;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0 ? uid : null;
}
const uidOf = async (sub: string) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(`google:${sub}`))).slice(0, 24);

const store = (env: AccountEnv, uid: string) => env.SAVES.get(env.SAVES.idFromName(uid));

// ---------- the routes ----------

/** /auth/google and /save. */
export async function account(req: Request, env: AccountEnv, path: string): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (!env.GOOGLE_CLIENT_ID || !env.SESSION_SECRET) return json({ error: 'signin-off' }, 503);

  if (path === '/auth/google') {
    if (req.method !== 'POST') return json({ error: 'post' }, 405);
    const { credential } = (await req.json().catch(() => ({}))) as { credential?: string };
    const p = credential ? await verifyGoogle(credential, env.GOOGLE_CLIENT_ID) : null;
    if (!p) return json({ error: 'bad-token' }, 401);
    const uid = await uidOf(p.sub);
    const { token, exp } = await makeSession(env.SESSION_SECRET, uid);
    const save = await (await store(env, uid).fetch('https://save/')).json();
    return json({ token, exp, name: (p.given_name || p.name || '').slice(0, 24), save });
  }

  // /save
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  const uid = token ? await readSession(env.SESSION_SECRET, token) : null;
  if (!uid) return json({ error: 'signed-out' }, 401);
  if (req.method === 'GET') return json(await (await store(env, uid).fetch('https://save/')).json());
  if (req.method === 'PUT') {
    const body = await req.text();
    if (body.length > MAX_SAVE) return json({ error: 'too-big' }, 413);
    try {
      const s = JSON.parse(body) as { data?: unknown; at?: unknown };
      if (!s || typeof s.data !== 'object' || typeof s.at !== 'number') throw 0;
    } catch {
      return json({ error: 'bad-save' }, 400);
    }
    await store(env, uid).fetch('https://save/', { method: 'PUT', body });
    return json({ ok: true });
  }
  return json({ error: 'method' }, 405);
}

/** One player's saved game. Stored in pieces, since one stored value has a size limit. */
export class Saves implements DurableObject {
  constructor(private state: DurableObjectState) {}
  async fetch(req: Request): Promise<Response> {
    const st = this.state.storage;
    if (req.method === 'PUT') {
      const body = await req.text();
      const PIECE = 50_000;
      const n = Math.ceil(body.length / PIECE);
      const old = ((await st.get<number>('n')) ?? 0) as number;
      const put: Record<string, unknown> = { n };
      for (let i = 0; i < n; i++) put[`p${i}`] = body.slice(i * PIECE, (i + 1) * PIECE);
      await st.put(put);
      if (old > n) await st.delete(Array.from({ length: old - n }, (_, i) => `p${n + i}`));
      return new Response('ok');
    }
    const n = ((await st.get<number>('n')) ?? 0) as number;
    if (!n) return new Response('null', { headers: { 'content-type': 'application/json' } });
    const parts = await st.get<string>(Array.from({ length: n }, (_, i) => `p${i}`));
    const body = Array.from({ length: n }, (_, i) => parts.get(`p${i}`) ?? '').join('');
    return new Response(body, { headers: { 'content-type': 'application/json' } });
  }
}
