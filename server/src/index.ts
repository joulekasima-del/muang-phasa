// Muang Phasa world server — a Cloudflare Worker + one Durable Object per world.
// Runs on the Cloudflare free plan. It only relays small JSON messages:
// player positions, seats, voice handshakes (voice audio itself goes peer-to-peer).

import { Chess } from 'chess.js';
import type { ChessState, ClientMsg, Look, PlayerInfo, ServerMsg } from '../../shared/protocol';

export interface Env {
  WORLD: DurableObjectNamespace;
}

const MAX_PLAYERS = 60;
const CHESS_TABLES = ['chess-1', 'chess-2', 'chess-3', 'chess-4', 'chess-5'];
const START_FEN = new Chess().fen();
const newGame = (): ChessState => ({ moves: [], fen: START_FEN, last: null, result: null, reason: null });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      const room = (url.searchParams.get('room') || 'main').slice(0, 32);
      return env.WORLD.get(env.WORLD.idFromName(room)).fetch(req);
    }
    return new Response('Muang Phasa server is running 🐦', {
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
};

// A socket that has sent nothing (not even a keep-alive ping) for this long is a "ghost".
// Bump when old game versions must reload (they get removed from town and told to update).
const MIN_CLIENT = 2;
const STALE_MS = 150_000; // generous: background tabs only run timers ~once a minute
const SWEEP_MS = 30_000;

const num = (v: unknown, max = 5000) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
};
const int = (v: unknown, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(v) || 0)));

function cleanLook(l: unknown): Look {
  const o = (l ?? {}) as Record<string, unknown>;
  return { skin: int(o.skin, 0, 9), hair: int(o.hair, 0, 9), hairColor: int(o.hairColor, 0, 9), outfit: int(o.outfit, 0, 9) };
}

/** Public id derived from the private browser key, so the key itself is never shared. */
async function publicId(key: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('muang-phasa:' + key));
  return [...new Uint8Array(digest)]
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export class World implements DurableObject {
  private lastEmote = new Map<string, number>();

  constructor(private ctx: DurableObjectState, _env: Env) {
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
    const { joined: _j, key: _k, lastSeen: _l, v: _v, ...p } = a;
    return p;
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
      if (this.players().length >= MAX_PLAYERS) {
        this.send(ws, { t: 'full' });
        ws.close(1000, 'full');
        return;
      }
      a.name = String(m.name || 'Guest').slice(0, 16);
      a.look = cleanLook(m.look);
      a.native = m.native === 'th' ? 'th' : 'en';
      a.country = String(m.country || '').slice(0, 24);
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
      ws.serializeAttachment(a);
      await this.ensureSweep();
      const others = this.players()
        .filter((p) => p.a.id !== a.id)
        .map((p) => this.pub(p.a));
      this.send(ws, { t: 'welcome', id: a.id, players: others, chess: await this.allChess() });
      this.broadcast({ t: 'add', p: this.pub(a) }, a.id);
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
        a.table = table;
        a.seat = seat;
        a.moving = false;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'sit', id: a.id, table, seat });
        return;
      }
      case 'stand': {
        if (!a.table) return;
        a.table = null;
        ws.serializeAttachment(a);
        this.broadcast({ t: 'stand', id: a.id });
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
        if (target) this.send(target.ws, { t: 'signal', from: a.id, data: m.data });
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
    const stored = await this.ctx.storage.get<ChessState>(CHESS_TABLES.map((t) => `chess:${t}`));
    return Object.fromEntries(CHESS_TABLES.map((t) => [t, stored.get(`chess:${t}`) ?? newGame()]));
  }

  private async onChess(a: Att, m: Extract<ClientMsg, { t: 'chess' }>) {
    const table = m.table;
    if (!CHESS_TABLES.includes(table) || a.table !== table) return;
    const color = a.seat === 0 ? 'w' : 'b'; // left seat plays white
    const opponentSeated = this.players().some((p) => p.a.table === table && p.a.seat !== a.seat);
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

  private leave(ws: WebSocket) {
    const a = ws.deserializeAttachment() as Att | null;
    if (a?.joined) {
      a.joined = false;
      ws.serializeAttachment(a);
      this.broadcast({ t: 'remove', id: a.id }, a.id);
    }
  }
}
