// The cinema on Fun Lane: anyone inside puts on a YouTube video (cartoons, stories, travel
// in Thai or English) and everyone in the room watches it together, in sync. Talk about it
// with voice while it plays: that's the practice.

import type { App } from './app';
import { bus } from './app';
import type { CineState } from '../../shared/protocol';
import { loadYT, openVideoPicker, type YTPlayer } from './karaoke';
import { esc } from './util';

type Bi = { en: string; th: string };
let app: App;
let cine: CineState = { video: null, startedAt: 0, by: '' };
let skew = 0;
let inside = false;
let player: YTPlayer | null = null;
let playing: string | null = null;
let syncTimer = 0;
let openModal: (html: string) => { body: HTMLElement; close: () => void };

const tr = (o: Bi) => o[app.profile.native];
const elapsed = () => Math.max(0, (Date.now() + skew - cine.startedAt) / 1000);

export function setCine(s: CineState, serverNow: number) {
  cine = s;
  skew = serverNow - Date.now();
  render();
  void sync();
}

async function sync() {
  const box = document.querySelector<HTMLElement>('#cineVideo');
  if (!inside || !cine.video || !box) {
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
      events: { onReady: () => ((playing = null), void sync()) },
    });
    return;
  }
  if (playing !== cine.video.id) {
    playing = cine.video.id;
    player.loadVideoById({ videoId: cine.video.id, startSeconds: elapsed() });
  }
  clearInterval(syncTimer);
  syncTimer = window.setInterval(() => {
    try {
      if (player && cine.video && Math.abs(player.getCurrentTime() - elapsed()) > 2.5) player.seekTo(elapsed(), true);
    } catch {
      /* player not ready */
    }
  }, 4000);
}

function render() {
  const el = document.querySelector<HTMLElement>('#cinePanel');
  if (!el) return;
  el.hidden = !inside;
  if (!inside) return;
  const keep = el.querySelector('#cineVideo');
  el.innerHTML = `<div class="kp-head">🎬 ${tr({ en: 'Fun Lane Cinema', th: 'โรงหนังซอยสนุก' })}</div>
    <div id="cineVideo" ${cine.video ? '' : 'hidden'}></div>
    <div class="kp-now">${
      cine.video
        ? `🎞️ <b>${esc(cine.video.title)}</b><br/><small>${tr({ en: 'Put on by', th: 'เปิดโดย' })} ${esc(cine.by)}</small>`
        : tr({ en: 'The screen is free. Put on something to watch together!', th: 'จอว่างอยู่ เปิดอะไรดูด้วยกันเลย!' })
    }</div>
    <div class="kp-btns"><button class="primary small" data-c="pick">🔍 ${tr({ en: 'Pick a video', th: 'เลือกวิดีโอ' })}</button>${
      cine.video ? `<button class="ghost small" data-c="stop">⏹ ${tr({ en: 'Stop', th: 'หยุด' })}</button>` : ''
    }</div>
    <div class="tp-help">🎙️ ${tr({ en: 'Turn on voice and chat about it as you watch.', th: 'เปิดเสียงแล้วคุยกันระหว่างดูได้เลย' })}</div>`;
  if (keep && cine.video) {
    el.querySelector('#cineVideo')!.replaceWith(keep);
    (keep as HTMLElement).hidden = false;
  } else if (!cine.video && player) {
    player.destroy();
    player = null;
    playing = null;
  }
}

/** Opens the video picker (also from the screen inside the cinema). */
export function pickCinemaVideo() {
  openVideoPicker(
    openModal,
    {
      title: tr({ en: 'Pick something to watch', th: 'เลือกเรื่องที่จะดู' }),
      placeholder: tr({ en: 'Cartoons, stories, travel… (Thai or English)', th: 'การ์ตูน นิทาน ท่องเที่ยว… (ไทยหรืออังกฤษ)' }),
      chips: ['การ์ตูนไทย', 'นิทานก่อนนอน', 'English cartoon for kids', 'Thailand travel', 'Peppa Pig', 'Doraemon ภาษาไทย'],
      kind: 'cinema',
    },
    (video) => app.net.send({ t: 'cine', action: 'play', video }),
    app,
  );
}

export function initCinema(a: App, modal: (html: string) => { body: HTMLElement; close: () => void }) {
  app = a;
  openModal = modal;
  const el = document.createElement('div');
  el.id = 'cinePanel';
  el.className = 'karaPanel';
  el.hidden = true;
  document.querySelector('#ui')!.appendChild(el);
  el.addEventListener('click', (e) => {
    const c = (e.target as HTMLElement).closest<HTMLButtonElement>('button')?.dataset.c;
    if (c === 'pick') pickCinemaVideo();
    else if (c === 'stop') app.net.send({ t: 'cine', action: 'stop' });
  });
  bus.on('zone', (z: string | null) => {
    const now = z === 'cinema';
    if (now === inside) return;
    inside = now;
    render();
    void sync();
  });
}
