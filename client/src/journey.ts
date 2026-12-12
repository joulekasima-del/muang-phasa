// The Journey: one map for the whole story. The town on parchment (places ink in as each level
// is finished together, the Merge Map idea), a pin where every mission happens, and the trail of
// missions level by level, with Go on the next one. Replaces the Merge Map and the old town map.

import type { App, MapInfo } from './app';
import { TS } from './art';
import { OUT_W, ZONES, roomAt, type ZoneId } from './map';
import { ZONE_NAMES } from './content';
import { drawStatic } from './worldmap';
import { missions, chapterNow, inked, missionDone, placementOpen } from './chapters';
import type { Mission } from './gatesdata';
import { bi, getUiLang } from './i18n';
import { esc } from './util';
import { HUNTS, ALL_STOPS, huntCount, huntFound, huntTold } from './hunt';

type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
type Bi = { en: string; th: string };

/** The outdoor town is 44 tiles tall (the map below it is the rooms' space). */
const TOWN_H = 44;
const PARCHMENT = '#ecdcb4';

/** The places the story names, labelled on the map (the others belonged to the older games). */
const STORY_PLACES: { id: ZoneId; at: [number, number] }[] = [
  { id: 'gateway', at: [33, 35.6] },
  { id: 'plaza', at: [33, 21.6] },
  { id: 'garden', at: [9.5, 2.6] },
  { id: 'market', at: [56, 11.4] },
  { id: 'boathouse', at: [61, 40] },
  { id: 'canal', at: [12, 41] },
];

/** What a mission is called on the trail: its number, or a sword for a Buddy Trial. */
export function missionCode(m: Mission) {
  const id = m.id.slice(2);
  if (id === 'open') return '✦';
  if (id.startsWith('Boss')) return '🤝'; // a Buddy Trial
  if (id.endsWith('★')) return '★';
  return id;
}
/** The level a mission belongs to (the opening goes with Level 0). */
export function missionLevel(m: Mission) {
  const id = m.id.slice(2);
  if (id === 'open') return 0;
  if (id === 'End') return 4;
  return Number(id.startsWith('Boss') ? id.slice(4) : id.split('.')[0]) || 0;
}
const LEVELS: Bi[] = [
  { en: 'Level 0 · First words', th: 'ด่าน 0 · คำแรก' },
  { en: 'Level 1 · The Floating Market', th: 'ด่าน 1 · ตลาดน้ำ' },
  { en: 'Level 2 · Around town', th: 'ด่าน 2 · เที่ยวรอบเมือง' },
  { en: 'Level 3 · The Old Temple in the Jungle', th: 'ด่าน 3 · วัดเก่ากลางป่า' },
  { en: 'Level 4 · The Island of Idioms', th: 'ด่าน 4 · เกาะสำนวน' },
];

export type Spot = { x: number; y: number; where: 'town' | 'room' | 'village' | 'jungle' | 'island' | 'you' };
/** Where a mission happens: a person or a thing in town, your room, the village, or wherever you are (Khun Thong comes to you). */
export function missionSpot(m: Mission, info: MapInfo): Spot {
  const at = m.steps[0]?.at;
  if (!at || at === 'thong') return { x: 0, y: 0, where: 'you' };
  const w = info.world;
  const p = at.includes('.') ? w.things.find((t) => t.id === at) : w.npcs.find((n) => n.id === at);
  if (!p) return { x: 0, y: 0, where: 'you' };
  const x = 'ix' in p ? p.ix : p.x;
  const y = 'iy' in p ? p.iy : p.y;
  const room = roomAt(x, y);
  return { x, y, where: room ? (room.id === 'inn' ? 'room' : room.id === 'jungle' ? 'jungle' : room.id === 'island' ? 'island' : 'village') : 'town' };
}

/** The town in brown ink (places not yet joined back together are drawn this way, faint). */
function inkVersion(src: HTMLCanvasElement) {
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const c = cv.getContext('2d')!;
  c.drawImage(src, 0, 0);
  c.globalCompositeOperation = 'color';
  c.fillStyle = '#6a3a16';
  c.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = '#dcbc84';
  c.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'source-over';
  return cv;
}

/** Moves pins off the place names and off each other: each one takes the nearest free spot around it.
 *  Works in layout pixels (offsetLeft and co.) so the modal's opening animation doesn't throw it off. */
function declutter(frame: HTMLElement) {
  type R = { l: number; t: number; r: number; b: number };
  const fw = frame.clientWidth;
  const fh = frame.clientHeight;
  const hit = (a: R, b: R) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
  const taken: R[] = [...frame.querySelectorAll<HTMLElement>('.jn-label')].map((el) => {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const l = el.offsetLeft - w / 2;
    const t = el.offsetTop - h / 2;
    return { l: l - 2, t: t - 2, r: l + w + 2, b: t + h + 2 };
  });
  // hunt marks first (they sit on their spot, centred), then the pins (which hang above theirs)
  for (const el of frame.querySelectorAll<HTMLElement>('.jn-x, .jn-pin')) {
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const x0 = el.offsetLeft - w / 2;
    const y0 = el.offsetTop - (el.classList.contains('jn-x') ? h / 2 : h);
    const dy = h + 2;
    const dx = w / 2 + 4;
    // every spot a few steps around it, nearest first
    const tries: [number, number][] = [];
    for (let i = -2; i <= 2; i++) for (let k = -5; k <= 5; k++) tries.push([i * dx, k * dy]);
    tries.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
    let best: R | null = null;
    for (const [ox, oy] of tries) {
      const r = { l: x0 + ox, t: y0 + oy, r: x0 + ox + w, b: y0 + oy + h };
      if (r.l < 0 || r.t < 0 || r.r > fw || r.b > fh) continue;
      if (taken.some((o) => hit(r, o))) continue;
      best = r;
      if (ox || oy) {
        el.style.marginLeft = `${ox}px`;
        el.style.marginTop = `${oy}px`;
        el.classList.add('moved');
      }
      break;
    }
    taken.push(best ?? { l: x0, t: y0, r: x0 + w, b: y0 + h });
  }
}

export interface JourneyActions {
  /** Takes you to the next mission (and starts it). */
  go: () => void;
  /** Plays a finished mission again. */
  replay: (m: Mission) => void;
  /** The placement test (only offered near the start). */
  place?: () => void;
}

/** Opens the Journey. `reveal`: places that just joined back together, inked in with a short animation. */
export function openJourney(app: App, openModal: Modal, act: JourneyActions, reveal: ZoneId[] = []): (() => void) | null {
  const info = app.mapInfo();
  if (!info) return null;
  const other = getUiLang() === 'th' ? 'en' : 'th';
  const list = missions();
  const now = chapterNow();
  const nowId = now?.chapter.id;

  // ---- the map
  const vw = Math.min(window.innerWidth, 720) - 52;
  const s = Math.max(3, Math.min(vw / OUT_W, 10));
  const W = Math.round(OUT_W * s);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const full = drawStatic(info, s, dpr);
  // just the town (the rows below it are where the rooms are kept)
  const town = document.createElement('canvas');
  town.width = full.width;
  town.height = Math.round(TOWN_H * s * dpr);
  town.getContext('2d')!.drawImage(full, 0, 0);
  const ink = inkVersion(town);
  const have = inked();
  const pct = (x: number, y: number) => `left:${((x / (OUT_W * TS)) * 100).toFixed(2)}%;top:${((y / (TOWN_H * TS)) * 100).toFixed(2)}%`;

  // one pin per spot in town; missions at the same person share it
  const pins = new Map<string, { x: number; y: number; ms: Mission[] }>();
  const elsewhere: Record<'room' | 'village' | 'jungle' | 'island', Mission[]> = { room: [], village: [], jungle: [], island: [] };
  for (const m of list) {
    const sp = missionSpot(m, info);
    if (sp.where === 'room' || sp.where === 'village' || sp.where === 'jungle' || sp.where === 'island') elsewhere[sp.where].push(m);
    if (sp.where !== 'town') continue;
    const k = `${Math.round(sp.x / 24)},${Math.round(sp.y / 24)}`;
    const pin = pins.get(k) ?? { x: sp.x, y: sp.y, ms: [] };
    pin.ms.push(m);
    pins.set(k, pin);
  }
  const state = (m: Mission) => (m.id === nowId ? 'now' : missionDone(m.id) ? 'done' : 'locked');
  const pinHtml = [...pins.values()]
    .map((p) => {
      const st = p.ms.some((m) => state(m) === 'now') ? 'now' : p.ms.every((m) => state(m) === 'done') ? 'done' : p.ms.some((m) => state(m) === 'done') ? 'some' : 'locked';
      return `<div class="jn-pin ${st}" style="${pct(p.x, p.y)}" title="${esc(p.ms.map((m) => bi(m.title)).join(' · '))}">${st === 'now' ? '▶ ' : ''}${p.ms.map((m) => esc(missionCode(m))).join(' ')}</div>`;
    })
    .join('');
  // the treasure hunt: an ✕ for each clue you've read, a sparkle where you've dug
  const atNow = now?.step.at;
  // ✕ marks for the stops in town (the map shows the town only, not the Muay Thai Village)
  const huntHtml = ALL_STOPS.filter((h) => h.tile[0] < OUT_W && (huntTold(h.id) || huntFound(h.id)))
    .map((h) => {
      const found = huntFound(h.id);
      return `<div class="jn-x${found ? ' found' : atNow === h.id ? ' now' : ''}" style="${pct(h.tile[0] * TS + 8, h.tile[1] * TS + 8)}" title="${esc(bi(h.piece))}">${found ? h.icon : '✕'}</div>`;
    })
    .join('');
  const labels = STORY_PLACES.map(({ id, at }) => {
    const name = ZONE_NAMES[id];
    return `<div class="jn-label" style="${pct(at[0] * TS, at[1] * TS)}"><b>${esc(bi(name))}</b><small lang="${other}">${esc(name[other])}</small></div>`;
  }).join('');
  const me = info.me.room ? null : `<div class="jn-me" style="${pct(info.me.x, info.me.y)}" title="${esc(bi({ en: 'You', th: 'คุณ' }))}"></div>`;
  const badge = (icon: string, name: Bi, ms: Mission[]) =>
    ms.length
      ? `<div class="jn-badge${ms.some((m) => state(m) === 'now') ? ' now' : ''}"><span>${icon}</span><b>${esc(bi(name))}</b> ${ms.map((m) => `<i class="${state(m)}">${esc(missionCode(m))}</i>`).join('')}</div>`
      : '';

  // ---- the next step
  const go = now ? now.step.go : null;
  const nextCard = now
    ? `<div class="jn-next"><div><small>${esc(bi({ en: 'Next', th: 'ต่อไป' }))} · ${esc(bi(LEVELS[missionLevel(now.chapter)] ?? LEVELS[0]))}</small>
        <b>${esc(bi(now.chapter.title))}</b><span>${esc(bi(go!))}</span></div>
        <button class="primary" data-go>${now.step.at === 'thong' ? '▶ ' + esc(bi({ en: 'Start', th: 'เริ่ม' })) : '🌀 ' + esc(bi({ en: 'Go', th: 'ไปเลย' }))}</button></div>${act.place && placementOpen() ? `<p class="jn-place">${esc(bi({ en: 'Already know some?', th: 'รู้มาบ้างแล้วเหรอ' }))} <button class="ghost small" data-place>🎯 ${esc(bi({ en: 'Placement test', th: 'แบบทดสอบวัดระดับ' }))}</button></p>` : ''}`
    : `<div class="jn-next done"><b>🌉 ${esc(bi({ en: 'You’ve finished the whole story. Sanuk Lands is one town again!', th: 'คุณเล่นจบทั้งเรื่องแล้ว สนุกแลนด์กลับมาเป็นเมืองเดียวกันแล้ว!' }))}</b><span>${esc(bi({ en: 'Every mission stays open to play again, and new buddies need a teacher like you.', th: 'ทุกภารกิจยังเล่นซ้ำได้ และบัดดี้ใหม่ๆ ยังต้องการครูอย่างคุณ' }))}</span></div>`;

  // ---- the trail, level by level
  const levels = [...new Set(list.map(missionLevel))];
  const trail = levels
    .map((lv) => {
      const rows = list
        .filter((m) => missionLevel(m) === lv)
        .map((m) => {
          const st = state(m);
          const i = list.indexOf(m);
          const btn = st === 'now' ? `<button class="primary small" data-go>${esc(bi({ en: 'Go', th: 'ไป' }))}</button>` : st === 'done' ? `<button class="ghost small" data-replay="${i}">↻ ${esc(bi({ en: 'Again', th: 'เล่นอีก' }))}</button>` : '';
          return `<li class="${st}"><span class="jn-ic">${st === 'done' ? '✅' : st === 'now' ? '▶' : '🔒'}</span><div><b>${esc(bi(m.title))}</b>${st === 'now' ? `<small>${esc(bi(now?.step.go ?? m.steps[0].go))}</small>` : ''}</div>${btn}</li>`;
        })
        .join('');
      const all = list.filter((m) => missionLevel(m) === lv);
      const n = all.filter((m) => missionDone(m.id)).length;
      const h = HUNTS.find((x) => x.level === lv);
      const hunt = h ? `<p class="jn-hunt">🗺️ ${esc(bi(h.title))} · ${h.icon} ${huntCount(h, missionDone)}/${h.stops.length} ${esc(bi(h.pieces))}</p>` : '';
      return `<section><h4>${esc(bi(LEVELS[lv] ?? { en: `Level ${lv}`, th: `ด่าน ${lv}` }))} <small>${n}/${all.length}</small></h4>${hunt}<ol class="jn-trail">${rows}</ol></section>`;
    })
    .join('');

  const { body, close } = openModal(`<div class="jn">
      <h3>🗺️ ${esc(bi({ en: 'Your Journey', th: 'เส้นทางของคุณ' }))} <small class="sub" lang="${other}">${other === 'th' ? 'เส้นทางของคุณ' : 'Your Journey'}</small></h3>
      ${nextCard}
      <div class="jn-frame" style="width:${W}px;aspect-ratio:${OUT_W}/${TOWN_H}">
        <canvas class="jn-canvas"></canvas>${labels}${huntHtml}${pinHtml}${me ?? ''}
      </div>
      <div class="jn-badges">${badge('☁️', { en: 'Cloud Room', th: 'ห้องบนเมฆ' }, elsewhere.room)}${badge('🥊', ZONE_NAMES.muaythai, elsewhere.village)}${badge('🌿', ZONE_NAMES.jungle, elsewhere.jungle)}${badge('🏝️', ZONE_NAMES.island, elsewhere.island)}</div>
      <p class="jn-note">${esc(bi({ en: 'Phaya Naga split the land in two. A place joins back together, in full colour, when two people from different gates finish a level together.', th: 'พญานาคาแบ่งแผ่นดินเป็นสองฝั่ง แต่ละที่จะกลับมามีสีสันเมื่อคนสองคนจากคนละประตูผ่านด่านไปด้วยกัน' }))}</p>
      ${trail}
    </div>`);

  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.go !== undefined) {
      close();
      act.go();
    }
    if (b.dataset.place !== undefined) {
      close();
      act.place?.();
    }
    if (b.dataset.replay !== undefined) {
      const m = list[Number(b.dataset.replay)];
      if (!m) return;
      close();
      act.replay(m);
    }
  });

  declutter(body.querySelector<HTMLElement>('.jn-frame')!);

  // ---- draw: faint ink everywhere, full colour where the land has joined back together
  const cv = body.querySelector<HTMLCanvasElement>('.jn-canvas')!;
  cv.width = town.width;
  cv.height = town.height;
  const c = cv.getContext('2d')!;
  const rect = (z: ZoneId) => ZONES.find((x) => x.id === z)?.rect;
  const zonePath = (z: ZoneId, grow: number) => {
    const r = rect(z)!;
    c.beginPath();
    c.ellipse((r[0] + r[2] / 2) * s * dpr, (r[1] + r[3] / 2) * s * dpr, Math.max(0.1, (r[2] / 2) * s * dpr * 1.25 * grow), Math.max(0.1, (r[3] / 2) * s * dpr * 1.25 * grow), 0, 0, Math.PI * 2);
  };
  const draw = (k: number) => {
    c.fillStyle = PARCHMENT;
    c.fillRect(0, 0, cv.width, cv.height);
    c.globalAlpha = 0.55;
    c.drawImage(ink, 0, 0);
    c.globalAlpha = 1;
    for (const z of have) {
      if (!rect(z)) continue;
      c.save();
      zonePath(z, reveal.includes(z) ? k : 1);
      c.clip();
      c.drawImage(town, 0, 0);
      c.restore();
    }
  };
  if (!reveal.length) {
    draw(1);
    return close;
  }
  const t0 = performance.now();
  const tick = (t: number) => {
    if (!cv.isConnected) return;
    const k = Math.min(1, (t - t0) / 1800);
    draw(1 - (1 - k) ** 3);
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return close;
}
