// Muang Phasa world server — a Cloudflare Worker + one Durable Object per world.
// Runs on the Cloudflare free plan. It only relays small JSON messages:
// player positions, seats, voice handshakes (voice audio itself goes peer-to-peer).

import type { ClientMsg, Look, PlayerInfo, ServerMsg } from '../../shared/protocol';

export interface Env {
  WORLD: DurableObjectNamespace;
}

const MAX_PLAYERS = 60;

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
type Att = PlayerInfo & { joined: boolean };

const num = (v: unknown, max = 5000) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
};
const int = (v: unknown, min: number, max: number) => Math.max(min, Math.min(max, Math.round(Number(v) || 0)));

function cleanLook(l: unknown): Look {
  const o = (l ?? {}) as Record<string, unknown>;
  return { skin: int(o.skin, 0, 9), hair: int(o.hair, 0, 9), hairColor: int(o.hairColor, 0, 9), outfit: int(o.outfit, 0, 9) };
}

export class World implements DurableObject {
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
    const { joined: _j, ...p } = a;
    return p;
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

    if (m.t === 'join') {
      if (a.joined) return;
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
      a.joined = true;
      ws.serializeAttachment(a);
      const others = this.players()
        .filter((p) => p.a.id !== a.id)
        .map((p) => this.pub(p.a));
      this.send(ws, { t: 'welcome', id: a.id, players: others });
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
