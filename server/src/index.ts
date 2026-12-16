// Sanuk Lands world server — a Cloudflare Worker + one Durable Object per world.
// Runs on the Cloudflare free plan. It only relays small JSON messages:
// player positions, seats, voice handshakes (voice audio itself goes peer-to-peer).

import { Chess } from 'chess.js';
import { account, Saves, type AccountEnv } from './account';

export { Saves };
import type { BudData, ChessState, CineState, ClientMsg, KaraState, Look, PlayerInfo, PlayState, ServerMsg, StudyClass, StudyRoomId, StudyState, Teacher } from '../../shared/protocol';
import { ckNew, ckApply, ckMoves, bgNew, bgCall, bgMark, BOT_GAMES, type BingoView, memNew, memFlip, memView, chNew, chAction, chView, spyNew, spyAction, spyView, ladNew, ladRoll, type TableMeta, type CkState, type MemState, type GameId, type ChState, type SpyState, type LadView } from '../../shared/games';

export interface Env extends AccountEnv {
  WORLD: DurableObjectNamespace;
  AI: Ai;
  /** YouTube Data API key (free), set with `npx wrangler secret put YT_KEY`. Optional. */
  YT_KEY?: string;
  /** Player ids (pid) of the platform owner(s), comma separated (wrangler.toml [vars]). */
  ADMINS?: string;
}

/** Karaoke song search: YouTube videos for "<q> karaoke", cached for a day (the free quota is small). */
async function yt(req: Request, env: Env, url: URL): Promise<Response> {
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'public, max-age=86400' } });
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 80);
  const cinema = url.searchParams.get('k') === 'cinema'; // the cinema searches any (safe) video
  if (!q) return json({ items: [] });
  if (!env.YT_KEY) return json({ error: 'nokey', items: [] }, 503);
  const cache = caches.default;
  const key = new Request(`https://cache.sanuklands/yt?${cinema ? 'k=cinema&' : ''}q=${encodeURIComponent(q.toLowerCase())}`);
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, { headers: { ...CORS, 'content-type': 'application/json' } });
  const api = new URL('https://www.googleapis.com/youtube/v3/search');
  api.search = new URLSearchParams({ part: 'snippet', type: 'video', videoEmbeddable: 'true', maxResults: '12', safeSearch: 'strict', q: cinema || /karaoke|คาราโอเกะ/i.test(q) ? q : `${q} karaoke`, key: env.YT_KEY }).toString();
  const r = await fetch(api);
  if (!r.ok) return json({ error: r.status === 403 ? 'quota' : 'failed', items: [] }, 503);
  const data = (await r.json()) as { items?: { id: { videoId: string }; snippet: { title: string; channelTitle: string; thumbnails: { medium?: { url: string } } } }[] };
  const items = (data.items ?? []).map((v) => ({ id: v.id.videoId, title: v.snippet.title, channel: v.snippet.channelTitle, thumb: v.snippet.thumbnails.medium?.url ?? '' }));
  const res = json({ items });
  await cache.put(key, res.clone());
  return res;
}

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' };

/** Speech-to-text for the 🎤 challenges: a short WAV clip in, the words out (Whisper on Workers AI). */
async function stt(req: Request, env: Env, url: URL): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json' } });
  if (req.method !== 'POST') return json({ error: 'post' }, 405);
  const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'th';
  const buf = await req.arrayBuffer();
  if (buf.byteLength < 2000 || buf.byteLength > 400_000) return json({ error: 'size' }, 413); // ≤ ~12 s of 16 kHz audio
  let bin = '';
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
  try {
    const r = (await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: btoa(bin), language: lang, task: 'transcribe' })) as { text?: string };
    return json({ text: (r.text ?? '').trim() });
  } catch {
    return json({ error: 'busy' }, 503); // e.g. the free daily allowance is used up
  }
}

const MAX_PLAYERS = 60;
const CHESS_TABLES = ['chess-1', 'chess-2', 'chess-3', 'chess-4', 'chess-5'];
const HALL_TABLES = Array.from({ length: 12 }, (_, i) => `hall-${i + 1}`);
const GAMES: GameId[] = ['free', 'checkers', 'memory', 'charades', 'spy', 'ladders', 'chess', 'bingo'];
const START_FEN = new Chess().fen();
const newGame = (): ChessState => ({ moves: [], fen: START_FEN, last: null, result: null, reason: null });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      const room = (url.searchParams.get('room') || 'main').slice(0, 32);
      return env.WORLD.get(env.WORLD.idFromName(room)).fetch(req);
    }
    if (url.pathname === '/stt') return stt(req, env, url);
    if (url.pathname === '/yt') return yt(req, env, url);
    if (url.pathname === '/auth/google' || url.pathname === '/save') return account(req, env, url.pathname);
    return new Response('Sanuk Lands server is running 🐦', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  },
} satisfies ExportedHandler<Env>;

// Each socket carries its player's state as an "attachment", so the state
// survives the Durable Object hibernating between messages.
type Att = PlayerInfo & {
  joined: boolean;
  key: string; // random per browser; a newer tab/reconnect replaces the older socket
  lastSeen: number; // last message time (ms)
  v?: number; // game (client) version
  iph?: string; // a scrambled code of the connection (never the address): keeps blocks working across new saves
  ban?: number; // reported by several people: no voice or buddy features until then (ms)
};

/** A block: the blocked player's pid, and their connection code at the time. */
type Blk = { p: string; i?: string };
const DAY_MS = 86_400_000;
/** Different people (connections) reporting one player in a day before their voice and buddy features pause. */
const REPORTS_TO_PAUSE = 3;
const PAUSE_MS = DAY_MS;
const KEEP_REPORTS_DAYS = 30;

/** A story mission id (gatesdata.ts), or '' (nothing else gets through). */
const cleanMs = (v: unknown) => (typeof v === 'string' && /^[ET]-[0-9A-Za-z.★]{1,8}$/.test(v) ? v : '');

/** Not a dating app: phone numbers, LINE / social ids, @handles and links are taken out of names. */
function scrub(s: string) {
  return s
    .replace(/(?:https?:\/\/|www\.)\S+/gi, '•••')
    .replace(/\b[\w-]+\.(?:com|net|org|me|ly|gg|co|io|th|app|link)\b\S*/gi, '•••')
    .replace(/@[\w.]{2,}/g, '•••')
    .replace(/(?:\+?\d[\s.-]?){6,}/g, '•••')
    .replace(/\b(?:line|ig|insta(?:gram)?|fb|facebook|tiktok|whatsapp|wechat|telegram|snap(?:chat)?|discord|kakao)\b\s*(?:id)?\s*[:=]?\s*[\w.-]{3,}/gi, '•••')
    .replace(/ไลน์\s*[:=]?\s*[\w.-]{3,}/g, '•••');
}

// A socket that has sent nothing (not even a keep-alive ping) for this long is a "ghost".
// Bump when old game versions must reload (they get removed from town and told to update).
const MIN_CLIENT = 4;
const STALE_MS = 150_000; // generous: background tabs only run timers ~once a minute
const SWEEP_MS = 30_000;

const num = (v: unknown, max = 5000) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
};
const int = (v: unknown, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(v) || 0)));

function cleanLook(l: unknown): Look {
  const o = (l ?? {}) as Record<string, unknown>;
  return {
    skin: int(o.skin, 0, 9),
    hair: int(o.hair, 0, 9),
    hairColor: int(o.hairColor, 0, 9),
    outfit: int(o.outfit, 0, 9),
    // market shop items (0 = none)
    hat: int(o.hat ?? 0, 0, 20),
    acc: int(o.acc ?? 0, 0, 20),
    pet: int(o.pet ?? 0, 0, 20),
    ride: int(o.ride ?? 0, 0, 4),
    // the character creator
    style: int(o.style ?? 0, 0, 9),
    eyes: int(o.eyes ?? 0, 0, 9),
    eyeColor: int(o.eyeColor ?? 0, 0, 9),
    brows: int(o.brows ?? 0, 0, 9),
    beard: int(o.beard ?? 0, 0, 9),
  };
}

/** Public id derived from the private browser key, so the key itself is never shared. */
async function publicId(key: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('muang-phasa:' + key));
  return [...new Uint8Array(digest)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

type StoredPlay =
  | { game: 'checkers'; s: CkState }
  | { game: 'memory'; s: MemState }
  | { game: 'charades'; s: ChState }
  | { game: 'spy'; s: SpyState }
  | { game: 'ladders'; s: LadView }
  | { game: 'bingo'; s: BingoView };
/** What one player may see: secret words only go to the player they belong to (seat -1 = not at the table). */
function viewOf(p: StoredPlay, seat = -1): PlayState {
  switch (p.game) {
    case 'memory':
      return { game: 'memory', s: memView(p.s) };
    case 'charades':
      return { game: 'charades', s: chView(p.s, seat, Date.now()) };
    case 'spy':
      return { game: 'spy', s: spyView(p.s, seat) };
    default:
      return p;
  }
}

export class World implements DurableObject {
  private lastEmote = new Map<string, number>();

  constructor(
    private ctx: DurableObjectState,
    private env: Env,
  ) {
    // Keep-alive pings are answered without waking the object (saves free quota).
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req: Request): Promise<Response> {
    if (req.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected a WebSocket', { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    const att: Att = {
      id: crypto.randomUUID().replace(/-/g, '').slice(0, 10),
      joined: false,
      key: '',
      lastSeen: Date.now(),
      name: '',
      look: { skin: 0, hair: 0, hairColor: 0, outfit: 0 },
      native: 'en',
      country: '',
      x: 0,
      y: 0,
      dir: 0,
      moving: false,
      table: null,
      seat: 0,
      muted: false,
      voice: false,
    };
    const ip = req.headers.get('CF-Connecting-IP');
    if (ip) att.iph = await publicId('ip:' + ip);
    server.serializeAttachment(att);
    await this.ensureSweep();
    return new Response(null, { status: 101, webSocket: client });
  }

  private players(): { ws: WebSocket; a: Att }[] {
    const out: { ws: WebSocket; a: Att }[] = [];
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment() as Att | null;
      if (a?.joined) out.push({ ws, a });
    }
    return out;
  }

  private send(ws: WebSocket, msg: ServerMsg) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      /* socket already closed */
    }
  }

  private broadcast(msg: ServerMsg, exceptId?: string) {
    const s = JSON.stringify(msg);
    for (const { ws, a } of this.players()) {
      if (a.id === exceptId) continue;
      try {
        ws.send(s);
      } catch {
        /* ignore */
      }
    }
  }

  private pub(a: Att): PlayerInfo {
    const { joined: _j, key: _k, lastSeen: _l, v: _v, iph: _i, ban: _b, ...p } = a;
    return p;
  }

  // ---------- Safety: blocks, reports, pauses ----------
  // Blocks live on the server (by pid and by connection code), so making a new save doesn't undo
  // them. Blocked pairs can't see each other, hear each other or send each other anything.

  private blocks = new Map<string, Blk[]>();

  private async blocksOf(pid: string): Promise<Blk[]> {
    let b = this.blocks.get(pid);
    if (!b) {
      b = (await this.ctx.storage.get<Blk[]>(`blk:${pid}`)) ?? [];
      this.blocks.set(pid, b);
    }
    return b;
  }

  /** Did either of these two block the other (under any save)? */
  private async apart(x: Att, y: Att) {
    const hit = (list: Blk[], o: Att) => list.some((b) => b.p === (o.pid ?? o.id) || (!!b.i && b.i === o.iph));
    return hit(await this.blocksOf(x.pid ?? x.id), y) || hit(await this.blocksOf(y.pid ?? y.id), x);
  }

  /** Tells a newcomer and everyone they are kept apart from to hide each other. */
  private async keepApart(ws: WebSocket, a: Att) {
    for (const p of this.players()) {
      if (p.a.id === a.id || !(await this.apart(a, p.a))) continue;
      this.send(ws, { t: 'hide', id: p.a.id });
      this.send(p.ws, { t: 'hide', id: a.id });
    }
  }

  private async block(ws: WebSocket, a: Att, t: { ws: WebSocket; a: Att }) {
    const me = a.pid ?? a.id;
    const list = await this.blocksOf(me);
    if (!list.some((b) => b.p === (t.a.pid ?? t.a.id))) {
      list.push({ p: t.a.pid ?? t.a.id, i: t.a.iph });
      while (list.length > 300) list.shift();
      await this.ctx.storage.put(`blk:${me}`, list);
    }
    this.send(ws, { t: 'hide', id: t.a.id });
    this.send(t.ws, { t: 'hide', id: a.id });
  }

  private paused(a: Att) {
    return (a.ban ?? 0) > Date.now();
  }
  private async pausedUntil(a: Att) {
    return (await this.ctx.storage.get<number>(`ban:${a.pid ?? a.id}`)) ?? 0;
  }

  /** Counts a report. Several different people in one day pause the player's voice and buddy features. */
  private async report(a: Att, t: { ws: WebSocket; a: Att }, reason: number) {
    const day = new Date().toISOString().slice(0, 10);
    const key = `rep:${day}:${t.a.pid ?? t.a.id}`;
    const rec = (await this.ctx.storage.get<{ by: string[]; r: number[] }>(key)) ?? { by: [], r: [] };
    const who = a.iph ?? a.pid ?? a.id; // one person with several saves counts once
    if (rec.by.includes(who)) return;
    rec.by.push(who);
    rec.r.push(reason);
    await this.ctx.storage.put(key, rec);
    if (rec.by.length < REPORTS_TO_PAUSE) return;
    const until = Date.now() + PAUSE_MS;
    await this.ctx.storage.put(`ban:${t.a.pid ?? t.a.id}`, until);
    t.a.ban = until;
    if (t.a.buddy) {
      t.a.buddy = null;
      this.broadcast({ t: 'buddy', id: t.a.id, buddy: null }, t.a.id);
    }
    t.ws.serializeAttachment(t.a);
    this.send(t.ws, { t: 'notice', k: 'ban', until });
  }

  /** Once a day: forget reports older than KEEP_REPORTS_DAYS and pauses that have ended. */
  private async forgetOld() {
    const today = new Date().toISOString().slice(0, 10);
    if ((await this.ctx.storage.get<string>('cleaned')) === today) return;
    await this.ctx.storage.put('cleaned', today);
    const cut = new Date(Date.now() - KEEP_REPORTS_DAYS * DAY_MS).toISOString().slice(0, 10);
    const reps = await this.ctx.storage.list({ prefix: 'rep:' });
    const old = [...reps.keys()].filter((k) => k.slice(4, 14) < cut);
    const bans = await this.ctx.storage.list<number>({ prefix: 'ban:' });
    for (const [k, v] of bans) if (v < Date.now()) old.push(k);
    for (let i = 0; i < old.length; i += 128) await this.ctx.storage.delete(old.slice(i, i + 128));
  }

  // ---------- Ghost cleanup ----------
  // Phones sleeping, tabs killed or Wi-Fi switching can leave a socket that never
  // closes properly. A timer checks every 30s and removes sockets that went silent.

  private async ensureSweep() {
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
  }

  async alarm() {
    const now = Date.now();
    const sockets = this.ctx.getWebSockets();
    for (const ws of sockets) {
      const a = ws.deserializeAttachment() as Att | null;
      const pinged = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0;
      const last = Math.max(a?.lastSeen ?? 0, pinged);
      if (now - last > STALE_MS) this.drop(ws, 4001, 'timeout');
      else if (a?.joined && (a.v ?? 0) < MIN_CLIENT) this.drop(ws, 4003, 'update'); // outdated game version
    }
    await this.forgetOld();
    if (this.ctx.getWebSockets().length > 0) await this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
  }

  private drop(ws: WebSocket, code: number, reason: string) {
    this.leave(ws);
    try {
      ws.close(code, reason);
    } catch {
      /* already closed */
    }
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    if (typeof raw !== 'string' || raw.length > 20000) return;
    let m: ClientMsg;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    const a = ws.deserializeAttachment() as Att;
    if (!a) return;
    a.lastSeen = Date.now();
    if (m.t !== 'move') ws.serializeAttachment(a); // 'move' saves it below anyway

    if (m.t === 'join') {
      if (a.joined) return;
      if ((Number(m.v) || 0) < MIN_CLIENT) {
        ws.close(4003, 'update'); // outdated game: ask it to reload
        return;
      }
      a.v = Number(m.v);
      if (m.adult !== true) {
        ws.close(4005, 'adults'); // meeting other players is for adults (18+) for now
        return;
      }
      if (this.players().length >= MAX_PLAYERS) {
        this.send(ws, { t: 'full' });
        ws.close(1000, 'full');
        return;
      }
      a.name = scrub(String(m.name || 'Guest').slice(0, 16)).trim() || 'Guest';
      a.look = cleanLook(m.look);
      a.native = m.native === 'th' ? 'th' : 'en';
      a.country = String(m.country || '').slice(0, 24);
      a.lvl = int(m.lvl ?? 1, 1, 99);
      a.ms = cleanMs(m.ms);
      a.x = num(m.x);
      a.y = num(m.y);
      a.dir = int(m.dir, 0, 3);
      a.key = String(m.key ?? '').slice(0, 64);
      a.pid = a.key ? await publicId(a.key) : a.id;
      // Same browser (reconnect or a second tab): one character only, the newest wins.
      if (a.key) {
        for (const p of this.players()) if (p.a.key === a.key && p.a.id !== a.id) this.drop(p.ws, 4000, 'replaced');
      }
      a.joined = true;
      a.ban = await this.pausedUntil(a);
      ws.serializeAttachment(a);
      await this.ensureSweep();
      const others = this.players()
        .filter((p) => p.a.id !== a.id)
        .map((p) => this.pub(p.a));
      this.send(ws, { t: 'welcome', id: a.id, pid: a.pid, players: others, chess: await this.allChess(), metas: await this.allMetas(), plays: await this.allPlays(), kara: await this.getKara(), cine: await this.getCine(), now: Date.now() });
      this.send(ws, { t: 'study', s: await this.studyView(a) });
      this.broadcast({ t: 'add', p: this.pub(a) }, a.id);
      await this.keepApart(ws, a);
      if ((a.ban ?? 0) > Date.now()) this.send(ws, { t: 'notice', k: 'ban', until: a.ban });
      return;
    }
    if (!a.joined) return;

    switch (m.t) {
      case 'move': {
        a.x = num(m.x);
        a.y = num(m.y);
        a.dir = int(m.dir, 0, 3);
        a.moving = !!m.moving;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'move', id: a.id, x: a.x, y: a.y, dir: a.dir, moving: a.moving }, a.id);
        return;
      }
      case 'sit': {
        const table = String(m.table).slice(0, 24);
        const seat = int(m.seat, 0, 7);
        const taken = this.players().some((p) => p.a.id !== a.id && p.a.table === table && p.a.seat === seat);
        if (taken) {
          this.send(ws, { t: 'sitDenied', table, seat });
          return;
        }
        const prev = a.table;
        a.table = table;
        a.seat = seat;
        a.moving = false;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'sit', id: a.id, table, seat });
        if (prev && prev !== table) await this.tableChanged(prev);
        await this.tableChanged(table, a);
        // joining a game in progress: send this player their own view
        const cur = HALL_TABLES.includes(table) ? await this.ctx.storage.get<StoredPlay>(`play:${table}`) : undefined;
        if (cur) this.send(ws, { t: 'play', table, state: viewOf(cur, seat) });
        return;
      }
      case 'stand': {
        if (!a.table) return;
        const prev = a.table;
        a.table = null;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'stand', id: a.id });
        await this.tableChanged(prev);
        return;
      }
      case 'status': {
        a.muted = !!m.muted;
        a.voice = !!m.voice;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'status', id: a.id, muted: a.muted, voice: a.voice }, a.id);
        return;
      }
      case 'signal': {
        const target = this.players().find((p) => p.a.id === m.to);
        if (!target || this.paused(a) || this.paused(target.a) || (await this.apart(a, target.a))) return;
        this.send(target.ws, { t: 'signal', from: a.id, data: m.data });
        return;
      }
      case 'block': {
        const target = this.players().find((p) => p.a.id === m.to);
        if (target && target.a.id !== a.id) await this.block(ws, a, target);
        return;
      }
      case 'unblock': {
        const me = a.pid ?? a.id;
        const list = (await this.blocksOf(me)).filter((b) => b.p !== String(m.pid));
        this.blocks.set(me, list);
        await this.ctx.storage.put(`blk:${me}`, list);
        return;
      }
      case 'report': {
        const target = this.players().find((p) => p.a.id === m.to);
        if (!target || target.a.id === a.id) return;
        const now = Date.now();
        if (now - (this.lastEmote.get('report:' + a.id) ?? 0) < 15_000) return;
        this.lastEmote.set('report:' + a.id, now);
        await this.block(ws, a, target);
        await this.report(a, target, int(m.r, 0, 9));
        this.send(ws, { t: 'notice', k: 'reported' });
        return;
      }
      case 'look': {
        // new hat, accessory or pet from the market shop
        const now = Date.now();
        if (now - (this.lastEmote.get('look:' + a.id) ?? 0) < 500) return;
        this.lastEmote.set('look:' + a.id, now);
        a.look = cleanLook(m.look);
        ws.serializeAttachment(a);
        this.broadcast({ t: 'look', id: a.id, look: a.look }, a.id);
        return;
      }
      case 'kara': {
        await this.onKara(a, m);
        return;
      }
      case 'cine': {
        await this.onCine(a, m);
        return;
      }
      case 'study': {
        await this.onStudy(ws, a, m);
        return;
      }
      case 'thanks': {
        // a thank-you after a conversation: relayed to that one player (both earn coins on their side)
        const now = Date.now();
        if (now - (this.lastEmote.get('thanks:' + a.id) ?? 0) < 10_000) return;
        this.lastEmote.set('thanks:' + a.id, now);
        const target = this.players().find((p) => p.a.id === m.to);
        if (target && target.a.id !== a.id && !(await this.apart(a, target.a))) this.send(target.ws, { t: 'thanks', from: a.id, name: a.name });
        return;
      }
      case 'lvl': {
        const lvl = int(m.lvl, 1, 99);
        if (lvl === a.lvl) return;
        a.lvl = lvl;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'lvl', id: a.id, lvl }, a.id);
        return;
      }
      case 'ms': {
        // the story mission I'm on: others from the other gate read it in their own language
        const ms = cleanMs(m.ms);
        if (ms === a.ms) return;
        a.ms = ms;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'ms', id: a.id, ms }, a.id);
        return;
      }
      case 'jar': {
        // the Water Jar of Sanuk Lands: one drop each time someone helps someone (at most one a minute each)
        let n = (await this.ctx.storage.get<number>('jar')) ?? 0;
        if (m.pour) {
          const now = Date.now();
          if (now - (this.lastEmote.get('jar:' + a.id) ?? 0) < 60_000) return void this.send(ws, { t: 'jar', n });
          this.lastEmote.set('jar:' + a.id, now);
          n += 1;
          await this.ctx.storage.put('jar', n);
          this.broadcast({ t: 'jar', n });
        } else this.send(ws, { t: 'jar', n });
        return;
      }
      case 'buddy': {
        // the Buddy Lantern: on (with a stage and up to 3 topics) or off
        const now = Date.now();
        if (now - (this.lastEmote.get('buddy:' + a.id) ?? 0) < 800) return;
        this.lastEmote.set('buddy:' + a.id, now);
        const b = this.paused(a) ? null : m.buddy;
        a.buddy = b && typeof b === 'object' ? { stage: int(b.stage, 1, 8), topics: (Array.isArray(b.topics) ? b.topics : []).slice(0, 3).map((x) => int(x, 0, 15)) } : null;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'buddy', id: a.id, buddy: a.buddy }, a.id);
        return;
      }
      case 'bud': {
        // a buddy message (wave, high five, mission step) relayed to one player
        const d = m.data as BudData;
        if (!d || !['wave', 'hi5', 'plan', 'play', 'got', 'bye', 'tr', 'hu'].includes(d.k)) return;
        // waves and high fives are rate limited each on their own; mission steps get a looser limit
        const now = Date.now();
        const key = `bud:${d.k === 'wave' || d.k === 'hi5' ? d.k : 'step'}:${a.id}`;
        if (now - (this.lastEmote.get(key) ?? 0) < (d.k === 'wave' ? 2000 : d.k === 'hi5' ? 400 : 100)) return;
        this.lastEmote.set(key, now);
        const data: BudData =
          d.k === 'tr' || d.k === 'hu'
            ? { k: d.k, a: int(d.a, 0, 20), i: int(d.i, 0, 60), j: int(d.j, 0, 60) }
            : d.k === 'play' || d.k === 'got'
            ? { k: d.k, i: int(d.i, 0, 20) }
            : d.k === 'plan'
              ? { k: 'plan', w: (Array.isArray(d.w) ? d.w : []).slice(0, 8).map((x) => String(x).slice(0, 40)) }
              : { k: d.k };
        const target = this.players().find((p) => p.a.id === m.to);
        if (!target || target.a.id === a.id || this.paused(a) || this.paused(target.a) || (await this.apart(a, target.a))) return;
        this.send(target.ws, { t: 'bud', from: a.id, name: a.name, data });
        return;
      }
      case 'emote': {
        const e = int(m.e, 0, 15);
        const now = Date.now();
        if (now - (this.lastEmote.get(a.id) ?? 0) < 900) return; // gentle rate limit
        this.lastEmote.set(a.id, now);
        this.broadcast({ t: 'emote', id: a.id, e });
        return;
      }
      case 'meta': {
        await this.onMeta(a, m);
        return;
      }
      case 'play': {
        await this.onPlay(a, m);
        return;
      }
      case 'chess': {
        await this.onChess(a, m);
        return;
      }
      case 'table': {
        if (!a.table) return;
        const msg = JSON.stringify({ t: 'table', from: a.id, data: m.data } satisfies ServerMsg);
        for (const p of this.players()) {
          if (p.a.table === a.table) {
            try {
              p.ws.send(msg);
            } catch {
              /* ignore */
            }
          }
        }
        return;
      }
    }
  }

  // ---------- Chess ----------
  // Games are saved in Durable Object storage, so they survive the server sleeping.

  private async getChess(table: string): Promise<ChessState> {
    return (await this.ctx.storage.get<ChessState>(`chess:${table}`)) ?? newGame();
  }

  private async allChess(): Promise<Record<string, ChessState>> {
    const out: Record<string, ChessState> = Object.fromEntries(CHESS_TABLES.map((t) => [t, newGame()]));
    for (const [k, v] of await this.ctx.storage.list<ChessState>({ prefix: 'chess:' })) if (CHESS_TABLES.includes(k.slice(6)) || HALL_TABLES.includes(k.slice(6))) out[k.slice(6)] = v;
    return out;
  }

  // ---------- Board Game Sala ----------
  // The first person to sit at an empty hall table becomes its host and picks the
  // game, title, level and language. When the table empties, it resets.

  private async allMetas() {
    const out: Record<string, TableMeta> = {};
    for (const [k, v] of await this.ctx.storage.list<TableMeta>({ prefix: 'meta:' })) out[k.slice(5)] = GAMES.includes(v.game) ? v : { ...v, game: 'free' };
    return out;
  }
  private async allPlays() {
    const out: Record<string, PlayState> = {};
    for (const [k, v] of await this.ctx.storage.list<StoredPlay>({ prefix: 'play:' })) out[k.slice(5)] = viewOf(v);
    return out;
  }
  /** Occupied seats (ascending), counting Khun Thong's seat when he plays. */
  private seatsAt(table: string, meta?: TableMeta | null) {
    const seats = this.players()
      .filter((p) => p.a.table === table)
      .map((p) => p.a.seat);
    if (meta?.bot != null && !seats.includes(meta.bot)) seats.push(meta.bot);
    return seats.sort((x, y) => x - y);
  }

  /** A free seat for Khun Thong: two-player games need seat 0 or 1. */
  private botSeat(table: string, game: GameId) {
    const taken = this.seatsAt(table);
    const want = game === 'checkers' || game === 'chess' ? [1, 0] : [1, 2, 3, 0];
    return want.find((x) => !taken.includes(x)) ?? null;
  }

  /** Khun Thong takes his turns (a short pause each, so people can follow). */
  private async botTurn(table: string) {
    for (let n = 0; n < 40; n++) {
      const meta = await this.ctx.storage.get<TableMeta>(`meta:${table}`);
      if (meta?.bot == null) return;
      const bot = meta.bot;
      const seats = this.seatsAt(table, meta);
      if (meta.game === 'chess') return this.botChess(table, bot);
      const cur = await this.ctx.storage.get<StoredPlay>(`play:${table}`);
      if (!cur) return;
      let next: StoredPlay | null = null;
      if (cur.game === 'checkers' && !cur.s.result && cur.s.turn === (bot === 0 ? 'r' : 'b')) {
        const moves = ckMoves(cur.s);
        if (!moves.length) return;
        const caps = moves.filter((m) => m.cap !== null);
        const m = (caps.length ? caps : moves)[Math.floor(Math.random() * (caps.length || moves.length))];
        const s = ckApply(cur.s, m.from, m.to);
        if (s) next = { game: 'checkers', s };
      } else if (cur.game === 'memory' && !cur.s.done && cur.s.turn === bot) {
        const closed = cur.s.matched.map((x, i) => (x < 0 && (cur.s.clearNext || !cur.s.flipped.includes(i)) ? i : -1)).filter((i) => i >= 0);
        const s = memFlip(cur.s, bot, closed[Math.floor(Math.random() * closed.length)], seats);
        if (s) next = { game: 'memory', s };
      } else if (cur.game === 'ladders' && cur.s.winner < 0 && cur.s.turn === bot && cur.s.players.includes(bot)) {
        const s = ladRoll(cur.s, bot, seats);
        if (s) next = { game: 'ladders', s };
      } else if (cur.game === 'bingo' && cur.s.cards[bot]?.length) {
        const i = cur.s.cards[bot].findIndex((w, k) => !cur.s.marks[bot][k] && cur.s.called.includes(w));
        const s = i >= 0 ? bgMark(cur.s, bot, i) : null;
        if (s) next = { game: 'bingo', s };
      }
      if (!next) return;
      await new Promise((r) => setTimeout(r, next.game === 'bingo' ? 1500 : 900));
      await this.savePlay(table, next);
    }
  }

  private async botChess(table: string, bot: number) {
    const st = await this.getChess(table);
    if (st.result) return;
    const game = new Chess();
    for (const mv of st.moves) game.move(mv);
    if (game.turn() !== (bot === 0 ? 'w' : 'b')) return;
    const moves = game.moves({ verbose: true });
    if (!moves.length) return;
    const good = moves.filter((m) => m.captured || m.san.includes('+'));
    const list = good.length && Math.random() < 0.7 ? good : moves;
    const pick = list[Math.floor(Math.random() * list.length)];
    await new Promise((r) => setTimeout(r, 900));
    const played = game.move(pick.san);
    const next: ChessState = { moves: [...st.moves, played.san], fen: game.fen(), last: { from: played.from, to: played.to }, result: null, reason: null };
    if (game.isCheckmate()) (next.result = bot === 0 ? '1-0' : '0-1'), (next.reason = 'checkmate');
    else if (game.isStalemate()) (next.result = '1/2-1/2'), (next.reason = 'stalemate');
    else if (game.isThreefoldRepetition()) (next.result = '1/2-1/2'), (next.reason = 'repetition');
    else if (game.isInsufficientMaterial()) (next.result = '1/2-1/2'), (next.reason = 'insufficient');
    else if (game.isDrawByFiftyMoves()) (next.result = '1/2-1/2'), (next.reason = 'fifty');
    await this.ctx.storage.put(`chess:${table}`, next);
    this.broadcast({ t: 'chess', table, s: next });
  }

  /** Someone sat down or left a table: hand out hosting, or reset an empty table. */
  private async tableChanged(table: string, sitter?: Att) {
    if (!HALL_TABLES.includes(table)) return;
    const seated = this.players().filter((p) => p.a.table === table);
    const meta = await this.ctx.storage.get<TableMeta>(`meta:${table}`);
    if (!seated.length) {
      if (meta || (await this.ctx.storage.get(`play:${table}`))) {
        await this.ctx.storage.delete([`meta:${table}`, `play:${table}`]);
        this.broadcast({ t: 'meta', table, meta: null });
        this.broadcast({ t: 'play', table, state: null });
      }
      return;
    }
    if (meta?.bot != null && seated.some((p) => p.a.seat === meta.bot)) {
      meta.bot = null; // someone sat in Khun Thong's seat: he steps aside
      await this.ctx.storage.put(`meta:${table}`, meta);
      this.broadcast({ t: 'meta', table, meta });
    }
    const hostHere = meta && seated.some((p) => p.a.pid === meta.host);
    if (!meta || !hostHere) {
      const h = (sitter && seated.find((p) => p.a.id === sitter.id)?.a) ?? seated[0].a;
      const next: TableMeta = meta ? { ...meta, host: h.pid ?? h.id, hostName: h.name } : { title: '', game: 'free', level: 0, lang: 'both', host: h.pid ?? h.id, hostName: h.name };
      await this.ctx.storage.put(`meta:${table}`, next);
      this.broadcast({ t: 'meta', table, meta: next });
    }
  }

  private async onMeta(a: Att, m: Extract<ClientMsg, { t: 'meta' }>) {
    const table = m.table;
    if (!HALL_TABLES.includes(table) || a.table !== table) return;
    const meta = await this.ctx.storage.get<TableMeta>(`meta:${table}`);
    if (!meta || meta.host !== (a.pid ?? a.id)) return; // only the host
    const n = m.meta ?? {};
    const next: TableMeta = { ...meta };
    if (typeof n.title === 'string') next.title = n.title.slice(0, 40);
    if (n.level !== undefined) next.level = int(n.level, 0, 3) as TableMeta['level'];
    if (n.lang === 'th' || n.lang === 'en' || n.lang === 'both') next.lang = n.lang;
    const game = n.game && GAMES.includes(n.game) ? n.game : meta.game;
    if (n.bot === false || !BOT_GAMES.includes(game)) next.bot = null;
    else if (n.bot === true || (next.bot != null && game !== meta.game)) next.bot = this.botSeat(table, game);
    if (n.game && GAMES.includes(n.game) && n.game !== meta.game) {
      next.game = n.game;
      await this.ctx.storage.delete(`play:${table}`);
      this.broadcast({ t: 'play', table, state: null });
      if (n.game === 'checkers') await this.savePlay(table, { game: 'checkers', s: ckNew() });
      if (n.game === 'chess') {
        const fresh = newGame();
        await this.ctx.storage.put(`chess:${table}`, fresh);
        this.broadcast({ t: 'chess', table, s: fresh });
      }
    }
    await this.ctx.storage.put(`meta:${table}`, next);
    this.broadcast({ t: 'meta', table, meta: next });
    if (next.bot != null) await this.botTurn(table);
  }

  private async savePlay(table: string, p: StoredPlay) {
    await this.ctx.storage.put(`play:${table}`, p);
    // each player gets their own view (with their secret word, if any)
    for (const { ws, a } of this.players()) this.send(ws, { t: 'play', table, state: viewOf(p, a.table === table ? a.seat : -1) });
  }

  private async onPlay(a: Att, m: Extract<ClientMsg, { t: 'play' }>) {
    await this.playMove(a, m);
    await this.botTurn(m.table);
  }

  private async playMove(a: Att, m: Extract<ClientMsg, { t: 'play' }>) {
    const table = m.table;
    if (!HALL_TABLES.includes(table) || a.table !== table) return;
    const meta = await this.ctx.storage.get<TableMeta>(`meta:${table}`);
    if (!meta) return;
    const seats = this.seatsAt(table, meta);
    const cur = await this.ctx.storage.get<StoredPlay>(`play:${table}`);

    if (meta.game === 'bingo') {
      if (m.action === 'new') {
        const s = bgNew(seats);
        return s ? this.savePlay(table, { game: 'bingo', s }) : undefined;
      }
      if (cur?.game !== 'bingo') return;
      const next = m.action === 'call' ? bgCall(cur.s) : m.action === 'mark' ? bgMark(cur.s, a.seat, int(m.i, 0, 15)) : null;
      if (next) return this.savePlay(table, { game: 'bingo', s: next });
      return;
    }

    if (meta.game === 'checkers') {
      const color = a.seat === 0 ? 'r' : a.seat === 1 ? 'b' : null; // seats 2-3 watch
      let s: CkState = cur?.game === 'checkers' ? cur.s : ckNew();
      if (m.action === 'move') {
        if (!color || s.turn !== color || !seats.includes(0) || !seats.includes(1)) return;
        const next = ckApply(s, int(m.from, 0, 63), int(m.to, 0, 63));
        if (!next) return this.savePlay(table, { game: 'checkers', s }); // resync
        s = next;
      } else if (m.action === 'resign') {
        if (!color || s.result || s.moves === 0) return;
        s = { ...s, result: color === 'r' ? 'b' : 'r', reason: 'resign' };
      } else if (m.action === 'new') {
        if (!color || (!s.result && s.moves > 0)) return;
        s = ckNew();
      } else return;
      return this.savePlay(table, { game: 'checkers', s });
    }

    if (meta.game === 'memory') {
      if (m.action === 'new') {
        const pairs = (m.pairs ?? [])
          .slice(0, 10)
          .map((p) => ({ th: String(p.th ?? '').slice(0, 40), en: String(p.en ?? '').slice(0, 40) }))
          .filter((p) => p.th && p.en);
        if (pairs.length < 4) return;
        return this.savePlay(table, { game: 'memory', s: memNew(pairs, seats[0] ?? 0) });
      }
      if (m.action === 'flip' && cur?.game === 'memory') {
        const next = memFlip(cur.s, a.seat, int(m.i, 0, 63), seats);
        if (next) return this.savePlay(table, { game: 'memory', s: next });
      }
      return;
    }

    const arg = m.arg === undefined ? undefined : int(m.arg, 0, 3);
    if (meta.game === 'charades') {
      const now = Date.now();
      if (m.action === 'new') return seats.length ? this.savePlay(table, { game: 'charades', s: chNew(seats, now) }) : undefined;
      if (cur?.game !== 'charades') return;
      if (m.action === 'tick') {
        // a player's timer ran out: if the round really is over, tell everyone (reveals the word)
        if (cur.s.phase === 'round' && now > cur.s.endAt) return this.savePlay(table, { game: 'charades', s: { ...cur.s, phase: 'between', lastWord: cur.s.word } });
        return;
      }
      const next = chAction(cur.s, m.action, a.seat, seats, now, arg);
      if (next) return this.savePlay(table, { game: 'charades', s: next });
      return;
    }

    if (meta.game === 'spy') {
      if (m.action === 'new') {
        const s = spyNew(seats, cur?.game === 'spy' ? cur.s.scores : undefined);
        return s ? this.savePlay(table, { game: 'spy', s }) : undefined;
      }
      if (cur?.game !== 'spy') return;
      const next = spyAction(cur.s, m.action, a.seat, seats, arg);
      if (next) return this.savePlay(table, { game: 'spy', s: next });
      return;
    }

    if (meta.game === 'ladders') {
      if (m.action === 'new') {
        const s = ladNew(seats);
        return s ? this.savePlay(table, { game: 'ladders', s }) : undefined;
      }
      if (m.action === 'roll' && cur?.game === 'ladders') {
        const next = ladRoll(cur.s, a.seat, seats);
        if (next) return this.savePlay(table, { game: 'ladders', s: next });
      }
    }
  }

  private async onChess(a: Att, m: Extract<ClientMsg, { t: 'chess' }>) {
    const table = m.table;
    if (a.table !== table) return;
    // chess is played at the old pavilion tables, or at a Board Game Sala table set to chess
    if (!CHESS_TABLES.includes(table)) {
      if (!HALL_TABLES.includes(table)) return;
      const meta = await this.ctx.storage.get<TableMeta>(`meta:${table}`);
      if (meta?.game !== 'chess') return;
    }
    if (a.seat > 1) return; // at 4-seat hall tables, seats 2-3 watch
    const color = a.seat === 0 ? 'w' : 'b'; // left seat plays white
    const botMeta = HALL_TABLES.includes(table) ? await this.ctx.storage.get<TableMeta>(`meta:${table}`) : null;
    const opponentSeated = botMeta?.bot === 1 - a.seat || this.players().some((p) => p.a.table === table && p.a.seat === 1 - a.seat);
    let st = await this.getChess(table);

    if (m.action === 'move') {
      if (st.result || !opponentSeated) return;
      const game = new Chess();
      for (const mv of st.moves) game.move(mv);
      if (game.turn() !== color) return;
      let played;
      try {
        played = game.move({ from: String(m.from), to: String(m.to), promotion: m.promotion ?? 'q' });
      } catch {
        // illegal move: resend the real position so the player's board resets
        this.broadcast({ t: 'chess', table, s: st });
        return;
      }
      st = { moves: [...st.moves, played.san], fen: game.fen(), last: { from: played.from, to: played.to }, result: null, reason: null };
      if (game.isCheckmate()) {
        st.result = color === 'w' ? '1-0' : '0-1';
        st.reason = 'checkmate';
      } else if (game.isStalemate()) {
        st.result = '1/2-1/2';
        st.reason = 'stalemate';
      } else if (game.isThreefoldRepetition()) {
        st.result = '1/2-1/2';
        st.reason = 'repetition';
      } else if (game.isInsufficientMaterial()) {
        st.result = '1/2-1/2';
        st.reason = 'insufficient';
      } else if (game.isDrawByFiftyMoves()) {
        st.result = '1/2-1/2';
        st.reason = 'fifty';
      }
    } else if (m.action === 'resign') {
      if (st.result || st.moves.length === 0) return;
      st = { ...st, result: color === 'w' ? '0-1' : '1-0', reason: 'resign' };
    } else if (m.action === 'new') {
      if (!st.result && st.moves.length > 0) return; // finish or resign first
      st = newGame();
    } else return;

    await this.ctx.storage.put(`chess:${table}`, st);
    this.broadcast({ t: 'chess', table, s: st });
    if (botMeta?.bot != null) await this.botChess(table, botMeta.bot);
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string) {
    this.leave(ws);
    try {
      ws.close(code, reason);
    } catch {
      /* already closed */
    }
  }

  async webSocketError(ws: WebSocket) {
    this.leave(ws);
  }

  // ---------- Study Center ----------
  // Teachers apply, the owner approves them, they post classes; students book seats.
  // Payments come later: prices are shown, booking is free for now.

  private isOwner(a: Att) {
    return (this.env.ADMINS ?? '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .includes(a.pid ?? '');
  }
  private async studyData() {
    const teachers = (await this.ctx.storage.get<Teacher[]>('teachers')) ?? [];
    // classes that ended more than a day ago are cleared away
    const classes = ((await this.ctx.storage.get<StudyClass[]>('classes')) ?? []).filter((c) => c.start + c.minutes * 60000 > Date.now() - 86400000);
    const boards = (await this.ctx.storage.get<StudyState['boards']>('boards')) ?? {};
    return { teachers, classes, boards };
  }
  private async studyView(a: Att): Promise<StudyState> {
    const d = await this.studyData();
    const owner = this.isOwner(a);
    return {
      teachers: d.teachers.filter((t) => t.status === 'approved' || owner),
      classes: d.classes,
      boards: d.boards,
      owner,
      me: d.teachers.find((t) => t.pid === a.pid) ?? null,
    };
  }
  /** Everyone gets their own view (owners see applications; each sees their own profile). */
  private async studySendAll() {
    for (const { ws, a } of this.players()) if (a.joined) this.send(ws, { t: 'study', s: await this.studyView(a) });
  }
  private async onStudy(ws: WebSocket, a: Att, m: Extract<ClientMsg, { t: 'study' }>) {
    const d = await this.studyData();
    const pid = a.pid ?? a.id;
    const err = (e: 'full' | 'noroom' | 'time' | 'notteacher' | 'limit') => this.send(ws, { t: 'studyErr', e });
    const me = d.teachers.find((t) => t.pid === pid);
    switch (m.action) {
      case 'apply': {
        const t: Teacher = { pid, name: a.name, bio: String(m.bio ?? '').slice(0, 300), teaches: m.teaches === 'th' || m.teaches === 'en' ? m.teaches : 'both', status: me?.status === 'approved' ? 'approved' : 'pending' };
        d.teachers = [...d.teachers.filter((x) => x.pid !== pid), t].slice(-200);
        await this.ctx.storage.put('teachers', d.teachers);
        break;
      }
      case 'approve':
      case 'reject': {
        if (!this.isOwner(a)) return;
        if (m.action === 'approve') d.teachers = d.teachers.map((t) => (t.pid === m.pid ? { ...t, status: 'approved' } : t));
        else {
          d.teachers = d.teachers.filter((t) => t.pid !== m.pid);
          d.classes = d.classes.filter((c) => c.teacher !== m.pid);
          await this.ctx.storage.put('classes', d.classes);
        }
        await this.ctx.storage.put('teachers', d.teachers);
        break;
      }
      case 'create': {
        if (me?.status !== 'approved') return err('notteacher');
        const start = Number(m.start);
        const minutes = [30, 45, 60, 90].includes(Number(m.minutes)) ? Number(m.minutes) : 60;
        if (!(start > Date.now() - 60000 && start < Date.now() + 60 * 86400000)) return err('time');
        if (d.classes.filter((c) => c.teacher === pid && c.start + c.minutes * 60000 > Date.now()).length >= 20) return err('limit');
        const kind = m.kind === 'private' ? 'private' : 'group';
        const rooms: StudyRoomId[] = kind === 'group' ? ['classA', 'classB'] : ['priv1', 'priv2', 'priv3', 'priv4'];
        const end = start + minutes * 60000;
        const room = rooms.find((r) => !d.classes.some((c) => c.room === r && c.start < end + 10 * 60000 && start < c.start + c.minutes * 60000 + 10 * 60000));
        if (!room) return err('noroom');
        const c: StudyClass = {
          id: crypto.randomUUID().slice(0, 8),
          teacher: pid,
          teacherName: a.name,
          title: String(m.title ?? '').slice(0, 60) || 'Class',
          lang: m.lang === 'en' ? 'en' : 'th',
          kind,
          start,
          minutes,
          seats: kind === 'private' ? 1 : int(m.seats, 2, 12),
          price: int(m.price, 0, 5000),
          room,
          booked: [],
        };
        d.classes = [...d.classes, c].sort((x, y) => x.start - y.start);
        await this.ctx.storage.put('classes', d.classes);
        break;
      }
      case 'remove': {
        const c = d.classes.find((x) => x.id === m.id);
        if (!c || (c.teacher !== pid && !this.isOwner(a))) return;
        d.classes = d.classes.filter((x) => x.id !== m.id);
        await this.ctx.storage.put('classes', d.classes);
        break;
      }
      case 'book':
      case 'unbook': {
        const c = d.classes.find((x) => x.id === m.id);
        if (!c || c.teacher === pid) return;
        if (m.action === 'book') {
          if (c.booked.some((b) => b.pid === pid)) return;
          if (c.booked.length >= c.seats) return err('full');
          if (c.start + c.minutes * 60000 < Date.now()) return err('time');
          c.booked.push({ pid, name: a.name });
        } else c.booked = c.booked.filter((b) => b.pid !== pid);
        await this.ctx.storage.put('classes', d.classes);
        break;
      }
      case 'board': {
        // the teacher of the class in that room right now (or the owner) writes on its whiteboard
        const now = Date.now();
        const live = d.classes.find((c) => c.room === m.room && c.start - 15 * 60000 < now && now < c.start + c.minutes * 60000);
        if (!live || (live.teacher !== pid && !this.isOwner(a))) return;
        d.boards[m.room] = String(m.text ?? '').slice(0, 600);
        await this.ctx.storage.put('boards', d.boards);
        break;
      }
      default:
        return;
    }
    await this.studySendAll();
  }

  // ---------- The cinema on Fun Lane: anyone inside puts on a video; everyone watches it together ----------

  private async getCine(): Promise<CineState> {
    return (await this.ctx.storage.get<CineState>('cine')) ?? { video: null, startedAt: 0, by: '' };
  }
  private async onCine(a: Att, m: Extract<ClientMsg, { t: 'cine' }>) {
    const c = await this.getCine();
    if (m.action === 'stop') c.video = null;
    else {
      const id = String(m.video?.id ?? '');
      if (!/^[\w-]{11}$/.test(id)) return;
      c.video = { id, title: String(m.video?.title ?? '').slice(0, 120) };
      c.startedAt = Date.now();
      c.by = a.name;
    }
    await this.ctx.storage.put('cine', c);
    this.broadcast({ t: 'cine', s: c, now: Date.now() });
  }

  // ---------- Karaoke Hall ----------
  // One microphone: the singer picks the song, everyone in the hall watches it in sync
  // (the clients mute everyone but the singer). Others queue for the mic.

  private async getKara(): Promise<KaraState> {
    return (await this.ctx.storage.get<KaraState>('kara')) ?? { singer: null, singerName: '', queue: [], video: null, startedAt: 0 };
  }
  private async putKara(k: KaraState) {
    await this.ctx.storage.put('kara', k);
    this.broadcast({ t: 'kara', s: k, now: Date.now() });
  }
  private async onKara(a: Att, m: Extract<ClientMsg, { t: 'kara' }>) {
    const k = await this.getKara();
    const nextSinger = () => {
      const n = k.queue.shift();
      k.singer = n?.id ?? null;
      k.singerName = n?.name ?? '';
      k.video = null;
    };
    switch (m.action) {
      case 'mic':
        if (!k.singer) {
          k.singer = a.id;
          k.singerName = a.name;
          k.video = null;
        } else if (k.singer !== a.id && !k.queue.some((q) => q.id === a.id) && k.queue.length < 20) k.queue.push({ id: a.id, name: a.name });
        else return;
        break;
      case 'drop':
        if (k.singer === a.id) nextSinger();
        else return;
        break;
      case 'unqueue':
        k.queue = k.queue.filter((q) => q.id !== a.id);
        break;
      case 'stop':
        if (k.singer !== a.id) return;
        k.video = null;
        break;
      case 'play': {
        const id = String(m.video?.id ?? '');
        if (k.singer !== a.id || !/^[\w-]{11}$/.test(id)) return;
        k.video = { id, title: String(m.video.title ?? '').slice(0, 120) };
        k.startedAt = Date.now();
        break;
      }
      default:
        return;
    }
    await this.putKara(k);
  }
  /** Someone left the game: off the mic and out of the queue. */
  private async karaLeft(id: string) {
    const k = await this.getKara();
    if (k.singer !== id && !k.queue.some((q) => q.id === id)) return;
    k.queue = k.queue.filter((q) => q.id !== id);
    if (k.singer === id) {
      const n = k.queue.shift();
      k.singer = n?.id ?? null;
      k.singerName = n?.name ?? '';
      k.video = null;
    }
    await this.putKara(k);
  }

  private leave(ws: WebSocket) {
    const a = ws.deserializeAttachment() as Att | null;
    if (a?.joined) {
      const prev = a.table;
      a.joined = false;
      a.table = null;
      ws.serializeAttachment(a);
      this.lastEmote.delete(a.id); // rate-limit timers
      this.lastEmote.delete('look:' + a.id);
      this.lastEmote.delete('thanks:' + a.id);
      this.broadcast({ t: 'remove', id: a.id }, a.id);
      if (prev) this.ctx.waitUntil?.(this.tableChanged(prev));
      this.ctx.waitUntil?.(this.karaLeft(a.id));
    }
  }
}
