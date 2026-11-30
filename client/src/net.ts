import type { ClientMsg, ServerMsg } from '../../shared/protocol';

type Handler<T extends ServerMsg['t']> = (m: Extract<ServerMsg, { t: T }>) => void;

/** WebSocket connection to the world server, with automatic reconnect. */
export class Net {
  private ws: WebSocket | null = null;
  private handlers = new Map<string, Set<(m: never) => void>>();
  private retry = 0;
  private joinFn: (() => ClientMsg) | null = null;
  online = false;
  myId = '';
  stopped = false;

  constructor(private url: string) {
    setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send('ping');
    }, 25000);
  }

  on<T extends ServerMsg['t']>(t: T, h: Handler<T>) {
    if (!this.handlers.has(t)) this.handlers.set(t, new Set());
    this.handlers.get(t)!.add(h as (m: never) => void);
  }
  onConn(h: (online: boolean) => void) {
    this.connHandlers.push(h);
  }
  private connHandlers: ((online: boolean) => void)[] = [];

  connect(joinFn: () => ClientMsg) {
    this.joinFn = joinFn;
    this.open();
  }

  private open() {
    if (this.stopped) return;
    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
    } catch {
      this.scheduleRetry();
      return;
    }
    this.ws = ws;
    ws.onopen = () => {
      this.retry = 0;
      if (this.joinFn) ws.send(JSON.stringify(this.joinFn()));
    };
    ws.onmessage = (e) => {
      if (e.data === 'pong') return;
      let m: ServerMsg;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m.t === 'welcome') {
        this.myId = m.id;
        this.online = true;
        this.connHandlers.forEach((h) => h(true));
      }
      if (m.t === 'full') this.stopped = true;
      this.handlers.get(m.t)?.forEach((h) => (h as (x: ServerMsg) => void)(m));
    };
    ws.onclose = () => {
      const was = this.online;
      this.online = false;
      if (was) this.connHandlers.forEach((h) => h(false));
      this.scheduleRetry();
    };
    ws.onerror = () => {
      /* onclose follows */
    };
  }

  private scheduleRetry() {
    if (this.stopped) return;
    const delay = Math.min(15000, 1000 * 2 ** this.retry++);
    setTimeout(() => this.open(), delay);
  }

  send(m: ClientMsg) {
    if (this.online && this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m));
  }
}
