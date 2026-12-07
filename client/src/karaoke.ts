// The Karaoke Hall on Fun Lane: one microphone on the stage. Whoever holds it picks a song
// (YouTube karaoke videos) and sings; everyone in the hall watches the same video in sync,
// and only the singer's voice is heard (the others are muted while a singer is on).
// Everyone else can queue for the mic.

import type { App } from './app';
import { bus } from './app';
import type { KaraState } from '../../shared/protocol';
import { SERVER_URL } from './app';
import { esc } from './util';

type Bi = { en: string; th: string };
export type YTPlayer = {
  loadVideoById: (o: { videoId: string; startSeconds: number }) => void;
  getCurrentTime: () => number;
  seekTo: (s: number, allow: boolean) => void;
  stopVideo: () => void;
  destroy: () => void;
};
export type YTNs = { Player: new (el: HTMLElement, o: unknown) => YTPlayer };

const YT_URL = SERVER_URL.replace(/^ws/, 'http').replace(/\/ws$/, '/yt');
let kara: KaraState = { singer: null, singerName: '', queue: [], video: null, startedAt: 0 };
let skew = 0; // server clock - my clock
let app: App;
let inHall = false;

/** Is someone singing right now? (the scene mutes everyone else in the hall) */
export const karaSinger = () => kara.singer;

export function setKara(s: KaraState, serverNow: number) {
  const wasMe = kara.singer === app?.net.myId;
  kara = s;
  skew = serverNow - Date.now();
  if (app && s.singer === app.net.myId && !wasMe) bus.emit('toStage');
  render();
  syncVideo();
}

// ---------- the YouTube player ----------

let ytReady: Promise<YTNs> | null = null;
export function loadYT(): Promise<YTNs> {
  if (ytReady) return ytReady;
  ytReady = new Promise((res) => {
    const w = window as unknown as { YT?: YTNs; onYouTubeIframeAPIReady?: () => void };
    if (w.YT?.Player) return res(w.YT);
    w.onYouTubeIframeAPIReady = () => res(w.YT!);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  });
  return ytReady;
}
let player: YTPlayer | null = null;
let playing: string | null = null;
let syncTimer = 0;
const elapsed = () => Math.max(0, (Date.now() + skew - kara.startedAt) / 1000);

async function syncVideo() {
  const box = document.querySelector<HTMLElement>('#karaVideo');
  if (!inHall || !kara.video || !box) {
    if (player && playing) player.stopVideo();
    playing = null;
    clearInterval(syncTimer);
    return;
  }
  const YT = await loadYT();
  if (!player) {
    const host = document.createElement('div');
    box.innerHTML = '';
    box.appendChild(host);
    player = new YT.Player(host, {
      width: '100%',
      height: '100%',
      playerVars: { autoplay: 1, controls: 0, modestbranding: 1, playsinline: 1, rel: 0, disablekb: 1 },
      events: { onReady: () => ((playing = null), syncVideo()) },
    });
    return;
  }
  if (playing !== kara.video.id) {
    playing = kara.video.id;
    player.loadVideoById({ videoId: kara.video.id, startSeconds: elapsed() });
  }
  clearInterval(syncTimer);
  // keep everyone on the same line of the song
  syncTimer = window.setInterval(() => {
    try {
      if (player && kara.video && Math.abs(player.getCurrentTime() - elapsed()) > 2.5) player.seekTo(elapsed(), true);
    } catch {
      /* player not ready */
    }
  }, 4000);
}

// ---------- the panel ----------

const tr = (o: Bi) => o[app.profile.native];

function render() {
  const el = document.querySelector<HTMLElement>('#karaPanel');
  if (!el) return;
  el.hidden = !inHall;
  if (!inHall) return;
  const me = app.net.myId;
  const singing = kara.singer === me;
  const queued = kara.queue.some((q) => q.id === me);
  const keepVideo = el.querySelector('#karaVideo');
  el.innerHTML = `<div class="kp-head">🎤 ${tr({ en: 'Karaoke Hall', th: 'ห้องคาราโอเกะ' })}</div>
    <div id="karaVideo" ${kara.video ? '' : 'hidden'}></div>
    <div class="kp-now">${
      kara.video
        ? `🎵 <b>${esc(kara.video.title)}</b>`
        : kara.singer
          ? `⏳ ${esc(kara.singerName)} ${tr({ en: 'is picking a song…', th: 'กำลังเลือกเพลง…' })}`
          : tr({ en: 'The stage is free. Take the mic!', th: 'เวทีว่างอยู่ หยิบไมค์เลย!' })
    }</div>
    ${kara.singer ? `<div class="kp-singer">🎙️ ${esc(kara.singerName)}${singing ? ` (${tr({ en: 'you', th: 'คุณ' })})` : ''} · 🔇 ${tr({ en: 'everyone else is muted', th: 'คนอื่นปิดเสียงอยู่' })}</div>` : ''}
    <div class="kp-btns">${
      singing
        ? `<button class="primary small" data-k="pick">🔍 ${tr({ en: 'Pick a song', th: 'เลือกเพลง' })}</button>
           ${kara.video ? `<button class="ghost small" data-k="stop">⏹ ${tr({ en: 'Stop', th: 'หยุด' })}</button>` : ''}
           <button class="ghost small" data-k="drop">👋 ${tr({ en: 'Pass the mic', th: 'ส่งไมค์ต่อ' })}</button>`
        : queued
          ? `<button class="ghost small" data-k="unqueue">✋ ${tr({ en: 'Leave the queue', th: 'ออกจากคิว' })}</button>`
          : `<button class="primary small" data-k="mic">🎤 ${kara.singer ? tr({ en: 'Queue for the mic', th: 'ต่อคิวร้องเพลง' }) : tr({ en: 'Take the mic', th: 'หยิบไมค์' })}</button>`
    }</div>
    ${kara.queue.length ? `<div class="kp-queue">${tr({ en: 'Next up', th: 'คิวถัดไป' })}: ${kara.queue.map((q, i) => `${i + 1}. ${esc(q.name)}`).join(' · ')}</div>` : ''}
    ${singing ? `<div class="tp-help">🎧 ${tr({ en: 'Tip: wear headphones so only your voice goes to the hall.', th: 'เคล็ดลับ: ใส่หูฟังนะ เสียงเพลงจะได้ไม่ซ้อนกับเสียงร้อง' })}</div>` : ''}`;
  // keep the running video (re-creating it would restart the song)
  if (keepVideo && kara.video) {
    el.querySelector('#karaVideo')!.replaceWith(keepVideo);
    (keepVideo as HTMLElement).hidden = false;
  }
  else if (!kara.video && player) {
    player.destroy();
    player = null;
    playing = null;
  }
}

function send(m: { action: 'mic' | 'drop' | 'unqueue' | 'stop' } | { action: 'play'; video: { id: string; title: string } }) {
  app.net.send({ t: 'kara', ...m });
}

/** Song search (or paste a YouTube link). */
function openPicker(openModal: (html: string) => { body: HTMLElement; close: () => void }) {
  openVideoPicker(
    openModal,
    {
      title: tr({ en: 'Pick a karaoke song', th: 'เลือกเพลงคาราโอเกะ' }),
      placeholder: tr({ en: 'Song or artist (Thai or English)', th: 'ชื่อเพลงหรือศิลปิน (ไทยหรืออังกฤษ)' }),
      chips: ['เพลงไทยฮิต', 'ลูกทุ่ง', 'Taylor Swift', 'Ed Sheeran', 'Bodyslam', 'ABBA', 'Disney'],
    },
    (video) => send({ action: 'play', video }),
  );
}

/** YouTube search (or paste a link). kind 'cinema' searches any video, not just karaoke. */
export function openVideoPicker(
  openModal: (html: string) => { body: HTMLElement; close: () => void },
  o: { title: string; placeholder: string; chips: string[]; kind?: 'cinema' },
  onChoose: (video: { id: string; title: string }) => void,
  a?: App,
) {
  if (a) app = a;
  const { body, close } = openModal(`<div class="kara-pick">
      <h3>🔍 ${esc(o.title)}</h3>
      <div class="kp-search"><input id="kpQ" maxlength="80" placeholder="${esc(o.placeholder)}" /><button class="primary" id="kpGo">${tr({ en: 'Search', th: 'ค้นหา' })}</button></div>
      <div class="kp-chips">${o.chips.map((q) => `<button class="chipbtn" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <div class="kp-results"></div>
      <p class="tp-help">${tr({ en: 'Or paste a YouTube link:', th: 'หรือวางลิงก์ YouTube:' })}</p>
      <div class="kp-search"><input id="kpLink" placeholder="https://www.youtube.com/watch?v=…" /><button class="ghost" id="kpLinkGo">▶</button></div>
    </div>`);
  const results = body.querySelector<HTMLElement>('.kp-results')!;
  const choose = (id: string, title: string) => {
    onChoose({ id, title });
    close();
  };
  const search = async (q: string) => {
    if (!q.trim()) return;
    results.innerHTML = `<p class="tp-help">⏳ …</p>`;
    try {
      const r = await fetch(`${YT_URL}?${o.kind ? `k=${o.kind}&` : ''}q=${encodeURIComponent(q)}`);
      const j = (await r.json()) as { items: { id: string; title: string; channel: string; thumb: string }[]; error?: string };
      if (j.error) {
        results.innerHTML = `<p class="tp-help">${
          j.error === 'nokey'
            ? tr({ en: 'Video search is not switched on yet. Paste a YouTube link below instead!', th: 'ยังเปิดใช้การค้นหาเพลงไม่ได้ วางลิงก์ YouTube ด้านล่างแทนได้เลย!' })
            : tr({ en: 'Search is resting for today (free limit). Paste a YouTube link below instead!', th: 'วันนี้ค้นหาครบโควตาฟรีแล้ว วางลิงก์ YouTube ด้านล่างแทนได้เลย!' })
        }</p>`;
        return;
      }
      const tmp = document.createElement('textarea');
      const decode = (s: string) => ((tmp.innerHTML = s), tmp.value);
      results.innerHTML = j.items.length
        ? j.items.map((v) => `<button class="kp-song" data-id="${esc(v.id)}" data-title="${esc(decode(v.title))}"><img src="${esc(v.thumb)}" alt="" loading="lazy" /><span><b>${esc(decode(v.title))}</b><small>${esc(decode(v.channel))}</small></span></button>`).join('')
        : `<p class="tp-help">${tr({ en: 'Nothing found. Try other words.', th: 'ไม่พบผลลัพธ์ ลองคำอื่นดูนะ' })}</p>`;
    } catch {
      results.innerHTML = `<p class="tp-help">${tr({ en: "Couldn't search right now.", th: 'ค้นหาไม่ได้ตอนนี้' })}</p>`;
    }
  };
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.id === 'kpGo') void search(body.querySelector<HTMLInputElement>('#kpQ')!.value);
    else if (b.dataset.q) {
      body.querySelector<HTMLInputElement>('#kpQ')!.value = b.dataset.q;
      void search(b.dataset.q);
    } else if (b.dataset.id) choose(b.dataset.id, b.dataset.title ?? '');
    else if (b.id === 'kpLinkGo') {
      const v = body.querySelector<HTMLInputElement>('#kpLink')!.value;
      const id = v.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1] ?? (/^[\w-]{11}$/.test(v.trim()) ? v.trim() : null);
      if (id) choose(id, 'YouTube');
    }
  });
  body.querySelector<HTMLInputElement>('#kpQ')!.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') void search((e.target as HTMLInputElement).value);
  });
  body.querySelector<HTMLInputElement>('#kpLink')!.addEventListener('keydown', (e) => e.stopPropagation());
}

export function initKaraoke(a: App, openModal: (html: string) => { body: HTMLElement; close: () => void }) {
  app = a;
  const el = document.createElement('div');
  el.id = 'karaPanel';
  el.hidden = true;
  document.querySelector('#ui')!.appendChild(el);
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    const k = b?.dataset.k;
    if (!k) return;
    if (k === 'pick') return openPicker(openModal);
    send({ action: k as 'mic' | 'drop' | 'unqueue' | 'stop' });
  });
  bus.on('zone', (z: string | null) => {
    const now = z === 'karaoke';
    if (now === inHall) return;
    inHall = now;
    // leaving the hall: off the mic and out of the queue
    if (!now && (kara.singer === app.net.myId || kara.queue.some((q) => q.id === app.net.myId))) send({ action: kara.singer === app.net.myId ? 'drop' : 'unqueue' });
    render();
    void syncVideo();
  });
}
