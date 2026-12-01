import { CLIENT_VERSION, type ClientMsg, type ServerMsg } from '../../shared/protocol';

type Handler<T extends ServerMsg['t']> = (m: Extract<ServerMsg, { t: T }>) => void;

/** WebSocket connection to the world server, with automatic reconnect. */
export class Net {
  private ws: WebSocket | null = null;
  private handlers = new Map<string, Set<(m: never) => void>>();
  private retry = 0;
  private joinFn: (() => ClientMsg) | null = null;
  online = false;
  myId = '';
  myPid = '';
  stopped = false;

  /** Random id for this browser: one browser = one character in town. */
  readonly key = browserKey();
  /** Set when another tab of this browser took over our character. */
  replaced = false;
  private lastHeard = 0;
  private lastPing = 0;

  constructor(private url: string) {
    // Keep-alive: ping every 25s. If the server goes quiet for 100s, the
    // connection is dead (sleeping phone, lost Wi-Fi), so reconnect.
    setInterval(() => this.keepAlive(), 5000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.keepAlive(true);
    });
    // Closing the tab: tell the server right away instead of leaving a ghost.
    window.addEventListener('pagehide', () => this.ws?.close(1000, 'bye'));
  }

  private keepAlive(force = false) {
    const ws = this.ws;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    const now = Date.now();
    if (now - this.lastHeard > 100000) {
      ws.close(4002, 'silent');
      return;
    }
    if (force || now - this.lastPing > 25000) {
      this.lastPing = now;
      ws.send('ping');
    }
  }

  on<T extends ServerMsg['t']>(t: T, h: Handler<T>) {
    if (!this.handlers.has(t)) this.handlers.set(t, new Set());
    this.handlers.get(t)!.add(h as (m: never) => void);
  }
  onConn(h: (online: boolean) => void) {
    this.connHandlers.push(h);
  }
  private connHandlers: ((online: boolean) => void)[] = [];
  private replacedHandlers: (() => void)[] = [];
  private outdatedHandlers: (() => void)[] = [];
  onOutdated(h: () => void) {
    this.outdatedHandlers.push(h);
  }
  onReplaced(h: () => void) {
    this.replacedHandlers.push(h);
  }
  /** Take the character back after another tab took it over. */
  resume() {
    this.replaced = false;
    this.retry = 0;
    this.open();
  }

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
      this.lastHeard = Date.now();
      if (this.joinFn) ws.send(JSON.stringify({ ...this.joinFn(), key: this.key, v: CLIENT_VERSION }));
    };
    ws.onmessage = (e) => {
      this.lastHeard = Date.now();
      if (e.data === 'pong') return;
      let m: ServerMsg;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m.t === 'welcome') {
        this.myId = m.id;
        this.myPid = m.pid ?? m.id;
        this.online = true;
        this.connHandlers.forEach((h) => h(true));
      }
      if (m.t === 'full') this.stopped = true;
      this.handlers.get(m.t)?.forEach((h) => (h as (x: ServerMsg) => void)(m));
    };
    ws.onclose = (e) => {
      const was = this.online;
      this.online = false;
      if (e.code === 4003) {
        // this copy of the game is out of date
        this.stopped = true;
        this.outdatedHandlers.forEach((h) => h());
      }
      if (e.code === 4000) {
        // another tab (or device session in this browser) took over
        this.replaced = true;
        this.replacedHandlers.forEach((h) => h());
      }
      if (was) this.connHandlers.forEach((h) => h(false));
      if (!this.replaced && !this.stopped) this.scheduleRetry();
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

function browserKey() {
  const fresh = Math.random().toString(36).slice(2) + Date.now().toString(36);
  try {
    const k = localStorage.getItem('mp_browser_key');
    if (k) return k;
    localStorage.setItem('mp_browser_key', fresh);
  } catch {
    /* storage blocked: fall back to one key per tab */
  }
  return fresh;
}
