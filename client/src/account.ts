// Signing in with Google (optional: guests play without it), and keeping your game saved on
// the game server so it follows you to any device.
//
// - The save is everything the game keeps in this browser: the localStorage keys starting
//   with "mp" (profile, story, coins, words…), except the ones about this browser itself.
// - The server (server/src/index.ts: /auth/google, /save) checks Google's sign-in token and
//   gives back its own session token; it never sees or keeps a password or an email.
// - The Google sign-in ID is public and comes from VITE_GOOGLE_CLIENT_ID. Without it the
//   sign-in button simply doesn't show.

import { SERVER_URL } from './app';
import type { Profile } from './storage';

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? '';
const API = SERVER_URL.replace(/^ws/, 'http').replace(/\/ws$/, '');
const SESSION = 'mp.session';
const SYNC_AT = 'mp.syncAt';
/** Keys that belong to this browser, not to the player. */
const LOCAL_ONLY = new Set([SESSION, SYNC_AT, 'mp.reset', 'mp_browser_key', 'mp_toInn']);

interface Session {
  token: string;
  name: string;
  exp: number;
}
type Data = Record<string, string>;

export const canSignIn = () => !!CLIENT_ID;

/** Who is signed in on this browser, or null. */
export function account(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION) ?? 'null') as Session | null;
    return s && s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION);
    localStorage.removeItem(SYNC_AT);
  } catch {
    /* blocked storage */
  }
  (window as unknown as { google?: Gsi }).google?.accounts.id.disableAutoSelect();
}

function collect(): Data {
  const out: Data = {};
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith('mp') && !LOCAL_ONLY.has(k)) out[k] = localStorage.getItem(k) ?? '';
  } catch {
    /* blocked storage */
  }
  return out;
}
function apply(data: Data, at: number) {
  for (const k of Object.keys(localStorage)) if (k.startsWith('mp') && !LOCAL_ONLY.has(k)) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(data)) if (k.startsWith('mp') && !LOCAL_ONLY.has(k)) localStorage.setItem(k, v);
  localStorage.setItem(SYNC_AT, String(at));
}
const profileOf = (d: Data | null | undefined): Profile | null => {
  try {
    return d?.mp_profile ? (JSON.parse(d.mp_profile) as Profile) : null;
  } catch {
    return null;
  }
};

async function api(path: string, init: RequestInit = {}, ms = 8000): Promise<Response> {
  const s = account();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(`${API}${path}`, {
      ...init,
      signal: ctl.signal,
      headers: { 'content-type': 'application/json', ...(s ? { authorization: `Bearer ${s.token}` } : {}), ...(init.headers ?? {}) },
    });
  } finally {
    clearTimeout(timer);
  }
}

// ---------- sending and fetching the save ----------

let lastSent = '';
/** Sends the save if it changed. `leaving`: the page is closing (keepalive, small saves only). */
export async function push(force = false, leaving = false) {
  if (!account()) return;
  const data = collect();
  const key = JSON.stringify(data);
  if (!force && key === lastSent) return;
  const at = Date.now();
  const body = JSON.stringify({ data, at });
  try {
    const r = await api('/save', { method: 'PUT', body, keepalive: leaving && body.length < 60_000 });
    if (r.ok) {
      lastSent = key;
      localStorage.setItem(SYNC_AT, String(at));
    }
  } catch {
    /* offline: the next try sends it */
  }
}

/** At start-up: if the account's save is newer than this browser's, use it. True if it changed. */
export async function syncDown(): Promise<boolean> {
  if (!account()) return false;
  try {
    const r = await api('/save', {}, 3000);
    if (r.status === 401) {
      signOut();
      return false;
    }
    if (!r.ok) return false;
    const save = (await r.json()) as { data: Data; at: number } | null;
    const mine = Number(localStorage.getItem(SYNC_AT) ?? 0);
    if (save?.data && save.at > mine) {
      apply(save.data, save.at);
      lastSent = JSON.stringify(collect());
      return true;
    }
  } catch {
    /* offline: play on with this browser's copy */
  }
  return false;
}

/** Keeps the account's save up to date while you play. */
export function startAutoSave() {
  if (!account()) return;
  lastSent = JSON.stringify(collect());
  setInterval(() => void push(), 30_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void push(false, true);
  });
}

// ---------- the Google button ----------

interface Gsi {
  accounts: {
    id: {
      initialize(o: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: string }): void;
      renderButton(el: HTMLElement, o: Record<string, string | number>): void;
      disableAutoSelect(): void;
    };
  };
}
let gsi: Promise<Gsi> | null = null;
function loadGsi(): Promise<Gsi> {
  return (gsi ??= new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = () => res((window as unknown as { google: Gsi }).google);
    s.onerror = () => {
      gsi = null;
      rej(new Error('gsi'));
    };
    document.head.appendChild(s);
  }));
}

export type SignInResult =
  | { kind: 'restored'; name: string }
  | { kind: 'saved'; name: string }
  | { kind: 'choose'; name: string; saved: Profile; here: Profile; useSaved: () => void; keepHere: () => Promise<void> }
  | { kind: 'error' };

/** Puts the "Sign in with Google" button in `el`; `done` gets what happened. */
export async function mountSignIn(el: HTMLElement, lang: 'en' | 'th', done: (r: SignInResult) => void) {
  if (!CLIENT_ID) return;
  try {
    const g = await loadGsi();
    g.accounts.id.initialize({ client_id: CLIENT_ID, ux_mode: 'popup', callback: (r) => void finish(r.credential).then(done) });
    g.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: lang, width: 260 });
  } catch {
    el.textContent = lang === 'th' ? 'เชื่อมต่อ Google ไม่ได้ตอนนี้' : 'Google sign-in is not reachable right now';
  }
}

async function finish(credential: string): Promise<SignInResult> {
  try {
    const r = await fetch(`${API}/auth/google`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential }) });
    if (!r.ok) return { kind: 'error' };
    const { token, name, exp, save } = (await r.json()) as { token: string; name: string; exp: number; save: { data: Data; at: number } | null };
    localStorage.setItem(SESSION, JSON.stringify({ token, name, exp }));
    const here = collect();
    const hereP = profileOf(here);
    const savedP = profileOf(save?.data);
    if (save && savedP && hereP && JSON.stringify(save.data) !== JSON.stringify(here))
      return {
        kind: 'choose',
        name,
        saved: savedP,
        here: hereP,
        useSaved: () => apply(save.data, save.at),
        keepHere: () => push(true),
      };
    if (save && savedP) {
      apply(save.data, save.at);
      return { kind: 'restored', name };
    }
    await push(true);
    return { kind: 'saved', name };
  } catch {
    return { kind: 'error' };
  }
}
