// The world map: the whole town drawn small from the real tile map, with
// bilingual place names, "you are here", other players, and "Go there".

import type { App, MapInfo } from './app';
import { TILE, TS } from './art';
import { OUT_W, TOWN_H as MAP_H, ZONES, ROOMS, STUDY_DOOR, isStudyRoom, zoneAt, roomShown, type ZoneId, type RoomId } from './map';
import { ZONE_NAMES } from './content';
import { districtWords, isOpen, LATER, districtOf } from './words';
import { t, bi, getUiLang } from './i18n';
import { esc } from './util';

const TILE_COLORS: Record<number, string> = {
  [TILE.GRASS]: '#7cb35b',
  [TILE.GRASS2]: '#76ad55',
  [TILE.FLOWERS]: '#86bd63',
  [TILE.PATH]: '#d6c39c',
  [TILE.WATER]: '#4fa3c7',
  [TILE.WATER_EDGE]: '#4596bb',
  [TILE.WOOD]: '#b7794a',
  [TILE.SAND]: '#e3cf98',
  [TILE.STONE]: '#ece5d4',
  [TILE.DIRT]: '#b08a62',
};
const ROOF = ['#c9483b', '#2f8f83', '#8e6cc0', '#e8834a'];
const NPC_ICON: Record<string, string> = { noi: '🍵', ken: '🍜', som: '🌱', lamai: '🥭', fah: '🛍️', chai: '🍢', jit: '🥞', pim: '🧋', daeng: '🍛', wan: '🧵', dao: '💮', boon: '🥗', yai: '🍉', lek: '🛵', nok: '🛶', kru: '🥊', nam: '🥋', bua: '🍢', khiao: '🛺', barry: '🐘', mak: '👻', phlu: '👻', tani: '🍌', percy: '📜' };
const PLACE_ICON: Partial<Record<ZoneId, string>> = {
  gateway: '🎈',
  plaza: '🌳',
  garden: '🪷',
  tea: '🍵',
  chess: '🎲',
  ramen: '🍜',
  canal: '🛶',
  houses: '🎤',
  market: '🛍️',
  study: '🏗️',
  maphouse: '🗺️',
  festival: '🎪',
  boathouse: '⛵',
};

type Place = { id: ZoneId; cx: number; cy: number; go: { x: number; y: number } };

// Where "Go there" lands you (in tiles): an open spot inside each place.
const GO_AT: Partial<Record<ZoneId, [number, number]>> = {
  gateway: [33, 32.5],
  plaza: [33, 21],
  garden: [9.5, 12.5],
  tea: [51, 10.6],
  chess: [10, 30.5],
  ramen: [51, 28.4],
  canal: [24, 37.5],
  houses: [33, 8.5],
  market: [47, 19],
  maphouse: [33, 10],
  festival: [11, 27.5],
  boathouse: [51, 30.5],
};

// Where each label sits (in tiles): at the edge of the place, so it doesn't hide it.
const LABEL_AT: Partial<Record<ZoneId, [number, number]>> = {
  gateway: [33, 35.6],
  garden: [9.5, 2.6],
  tea: [50.5, 2.4],
  houses: [28, 2.4],
  plaza: [33, 21.6],
  chess: [10, 22.2],
  ramen: [50.5, 36],
  canal: [12, 41],
  market: [56, 11.4],
  study: [64, 35.4],
  maphouse: [33, 2.4],
  festival: [7.5, 20.6],
  boathouse: [57, 27.6],
};

function places(info: MapInfo): Place[] {
  const out: Place[] = [];
  for (const z of ZONES) {
    if (z.id === 'chess' || z.id === 'study') continue; // these places are labelled at their door
    if (LATER.includes(z.id) && !isOpen(z.id)) continue; // not part of the story yet: no label
    const [x, y, w, h] = z.rect;
    const go = GO_AT[z.id];
    const at = LABEL_AT[z.id];
    out.push({
      id: z.id,
      cx: (at ? at[0] : x + w / 2) * TS,
      cy: (at ? at[1] : y + h / 2) * TS,
      go: go ? { x: go[0] * TS, y: go[1] * TS } : { x: (x + w / 2) * TS, y: (y + h / 2) * TS },
    });
  }
  return out;
}

/** Draws the town (ground + buildings + trees) once; `s` = pixels per tile. */
export function drawStatic(info: MapInfo, s: number, dpr: number) {
  const cv = document.createElement('canvas');
  cv.width = OUT_W * s * dpr;
  cv.height = MAP_H * s * dpr;
  const c = cv.getContext('2d')!;
  c.scale(dpr, dpr);
  const { ground } = info.world;
  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < OUT_W; x++) {
      c.fillStyle = TILE_COLORS[ground[y][x]] ?? '#7cb35b';
      c.fillRect(x * s, y * s, s + 0.5, s + 0.5);
    }
  const P = (px: number) => (px / TS) * s; // world px → map px
  const dot = (x: number, y: number, r: number, col: string) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  for (const d of info.world.decos) {
    const x = P(d.x),
      y = P(d.y);
    if (x > OUT_W * s) continue;
    switch (d.key) {
      case 'tree':
        dot(x, y - s * 0.9, s * 0.95, '#4b873c');
        break;
      case 'tree2':
        dot(x, y - s * 0.9, s * 0.9, '#5c9e46');
        dot(x - s * 0.3, y - s * 1.1, s * 0.18, '#fff7ea');
        break;
      case 'spirit':
        dot(x, y - s * 1.8, s * 2, '#3f7a39');
        dot(x - s * 0.5, y - s * 2.2, s * 0.9, '#66ad55');
        break;
      case 'chedi':
        c.fillStyle = '#fffaf0';
        c.fillRect(x - s, y - s * 2, s * 2, s * 2);
        dot(x, y - s * 2.4, s * 0.6, '#f2c14e');
        break;
      case 'teacounter':
      case 'ramencart':
        c.fillStyle = d.key === 'ramencart' ? '#d9443a' : '#8a5a35';
        c.fillRect(x - s * 2, y - s * 1.4, s * 4, s * 1.2);
        break;
      case 'lantern':
      case 'lampstand':
        dot(x, y - s * 0.6, Math.max(1, s * 0.22), '#ffb35c');
        break;
      case 'boat':
        c.fillStyle = '#7a4e2d';
        c.fillRect(x - s * 1.3, y - s * 0.6, s * 2.6, s * 0.5);
        break;
      case 'gamehall':
        c.fillStyle = '#c68956';
        c.fillRect(x - s * 3, y - s * 2.2, s * 6, s * 2.2);
        c.fillStyle = '#d9443a';
        c.beginPath();
        c.moveTo(x - s * 3.3, y - s * 2);
        c.lineTo(x, y - s * 4.8);
        c.lineTo(x + s * 3.3, y - s * 2);
        c.fill();
        break;
      case 'pillar':
        c.fillStyle = '#a8322d';
        c.fillRect(x - s * 0.3, y - s * 0.6, s * 0.6, s * 0.6);
        break;
      case 'skyship':
        dot(x, y - s * 3.4, s * 2, '#d9443a');
        c.fillStyle = '#f2c14e';
        c.fillRect(x - s * 2, y - s * 3.6, s * 4, s * 0.4);
        break;
      case 'nightstall_moo':
      case 'nightstall_roti':
      case 'cart_somtam':
      case 'cart_fruit':
      case 'winstand':
        c.fillStyle = { nightstall_moo: '#c9483b', nightstall_roti: '#2f8f83', cart_somtam: '#6aa84f', cart_fruit: '#f2c14e', winstand: '#e8834a' }[d.key]!;
        c.fillRect(x - s * 1.3, y - s * 2, s * 2.6, s * 1.4);
        break;
      case 'studycenter':
        c.fillStyle = '#f4ead2';
        c.fillRect(x - s * 3, y - s * 3.2, s * 6, s * 3);
        c.fillStyle = '#2f6fb0';
        c.beginPath();
        c.moveTo(x - s * 3.5, y - s * 3);
        c.lineTo(x, y - s * 5.2);
        c.lineTo(x + s * 3.5, y - s * 3);
        c.fill();
        break;
      case 'buildsite':
        c.fillStyle = '#c08552';
        c.fillRect(x - s * 2, y - s * 1.5, s * 4, s * 1.2);
        break;
      default:
        if (d.key.startsWith('shop_')) {
          const roof = { shop_chayen: '#c9483b', shop_khaogaeng: '#2f8f83', shop_tailor: '#8e6cc0', shop_garland: '#d65d8b' }[d.key] ?? '#c9483b';
          c.fillStyle = '#f1e2c4';
          c.fillRect(x - s * 1.8, y - s * 2.4, s * 3.6, s * 2.4);
          c.fillStyle = roof;
          c.beginPath();
          c.moveTo(x - s * 2, y - s * 2.3);
          c.lineTo(x, y - s * 4);
          c.lineTo(x + s * 2, y - s * 2.3);
          c.fill();
        } else if (d.key.startsWith('house')) {
          const i = Number(d.key.slice(5));
          c.fillStyle = '#b7794a';
          c.fillRect(x - s * 1.5, y - s * 2, s * 3, s * 2);
          c.fillStyle = ROOF[i] ?? '#c9483b';
          c.beginPath();
          c.moveTo(x - s * 1.8, y - s * 1.8);
          c.lineTo(x, y - s * 3.6);
          c.lineTo(x + s * 1.8, y - s * 1.8);
          c.fill();
        }
    }
  }
  for (const tb of info.world.tables) {
    if (P(tb.x) >= OUT_W * s) continue;
    dot(P(tb.x), P(tb.y), s * 0.45, tb.kind === 'chess' ? '#3a2618' : '#8a5634');
  }
  return cv;
}

export function openWorldMap(app: App, openModal: (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void }) {
  const info = app.mapInfo();
  if (!info) return;
  const vw = Math.min(window.innerWidth, 720) - 52;
  const vh = window.innerHeight - 250;
  // pixels per tile (can be fractional so the map fills small phone screens)
  const s = Math.max(3, Math.min(vw / OUT_W, vh / MAP_H, 11));
  const W = Math.round(OUT_W * s),
    H = Math.round(MAP_H * s);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const learning = app.learning;
  const other = getUiLang() === 'th' ? 'en' : 'th';
  const P = (px: number) => (px / TS) * s;
  const list = places(info);

  const label = (p: Place) => {
    const name = ZONE_NAMES[p.id];
    return `<button class="wm-place" data-place="${p.id}" style="left:${P(p.cx)}px;top:${P(p.cy)}px">
      <span>${PLACE_ICON[p.id] ?? '📍'} ${esc(bi(name))}${districtWords(p.id as ZoneId).done ? ' 🏅' : ''}</span><small lang="${other}">${esc(name[other])}</small></button>`;
  };
  const REGION_ICON: Record<string, string> = { thaigarden: '🥬', beach: '🏖️', mountain: '⛰️', muaythai: '🥊', jungle: '🌿', island: '🏝️' };
  const hiddenRoom = (id: RoomId) => { const d = districtOf(id); return !!d && LATER.includes(d) && !isOpen(d); };
  const rooms = ROOMS.filter((r) => (r.house !== '' || r.mode === 'region') && roomShown(r) && !hiddenRoom(r.id)).map(
    (r) =>
      r.id === 'studylobby'
        ? `<button class="wm-place" data-room="${r.id}" style="left:${P(r.door.x)}px;top:${P(r.door.y) - s * 6.4}px"><span>🎓 ${esc(bi(ZONE_NAMES.study))}</span><small lang="${other}">${esc(ZONE_NAMES.study[other])}</small></button>`
        : r.mode === 'region'
        ? `<button class="wm-place" data-room="${r.id}" style="left:${P(r.door.x) - (r.id === 'beach' ? s * 4 : 0)}px;top:${P(r.door.y) + s * (r.id === 'thaigarden' ? 1.6 : r.id === 'beach' ? 3 : r.id === 'muaythai' ? 6 : r.id === 'jungle' ? 1.6 : r.id === 'island' ? 2 : -3)}px"><span>${REGION_ICON[r.id]} ${esc(bi(ZONE_NAMES[r.id]))}</span><small lang="${other}">${esc(ZONE_NAMES[r.id][other])}</small></button>`
        : r.mode === 'hall'
        ? `<button class="wm-place" data-room="${r.id}" style="left:${P(r.door.x)}px;top:${P(r.door.y) - s * 5.6}px"><span>🎲 ${esc(bi(ZONE_NAMES[r.id]))}</span><small lang="${other}">${esc(ZONE_NAMES[r.id][other])}</small></button>`
        : `<button class="wm-room" data-room="${r.id}" title="${esc(bi(ZONE_NAMES[r.id]))}" style="left:${P(r.door.x)}px;top:${P(r.door.y) - s * 3.2}px">🏮</button>`,
  ).join('');
  // people (night market vendors only at night), plus a lost traveller ❓ and the story spot ✨
  const npcs =
    info.world.npcs
      .filter((n) => (!n.night || app.isNight()) && isOpen(zoneAt(n.x, n.y)))
      .map((n) => `<span class="wm-npc" style="left:${P(n.x)}px;top:${P(n.y) - s}px">${NPC_ICON[n.id] ?? '🙂'}</span>`)
      .join('') + (info.marks ?? []).map((m) => `<span class="wm-npc wm-mark" title="${esc(m.label)}" style="left:${P(m.x)}px;top:${P(m.y) - s}px">${m.icon}</span>`).join('');

  const { body, close } = openModal(
    `<div class="wm">
      <h3>🗺️ ${t('mapTitle')} <small class="sub">${esc(bi(ZONE_NAMES.town))} · ${esc(ZONE_NAMES.town[other])}</small></h3>
      <div class="wm-frame" style="width:${W}px;height:${H}px">
        <canvas class="wm-static" style="width:${W}px;height:${H}px"></canvas>
        <canvas class="wm-live" style="width:${W}px;height:${H}px"></canvas>
        ${npcs}${rooms}${list.map(label).join('')}
        <div class="wm-you"></div>
      </div>
      <div class="wm-info"></div>
      <div class="wm-legend"><span><i class="me"></i> ${t('youAreHere')}</span><span><i class="pl"></i> ${t('otherPlayers')}</span><span>🍵 🍜 🥭 🌱 ${t('shopkeepers')}</span></div>
    </div>`,
    () => clearInterval(timer),
  );
  void learning;

  // keep every label fully inside the map
  body.querySelectorAll<HTMLElement>('.wm-place').forEach((el) => {
    const half = el.offsetWidth / 2 + 3;
    const left = parseFloat(el.style.left);
    el.style.left = `${Math.max(half, Math.min(W - half, left))}px`;
    const halfH = el.offsetHeight / 2 + 2;
    el.style.top = `${Math.max(halfH, Math.min(H - halfH, parseFloat(el.style.top)))}px`;
  });

  const stat = body.querySelector<HTMLCanvasElement>('.wm-static')!;
  stat.width = W * dpr;
  stat.height = H * dpr;
  stat.getContext('2d')!.drawImage(drawStatic(info, s, dpr), 0, 0);

  const live = body.querySelector<HTMLCanvasElement>('.wm-live')!;
  live.width = W * dpr;
  live.height = H * dpr;
  const lc = live.getContext('2d')!;
  lc.scale(dpr, dpr);
  const you = body.querySelector<HTMLElement>('.wm-you')!;
  const infoBox = body.querySelector<HTMLElement>('.wm-info')!;

  // Someone inside a Lantern House is shown at that house's door.
  const doorOf = (room: RoomId | null) => (room === 'studylobby' || isStudyRoom(room) ? STUDY_DOOR : ROOMS.find((r) => r.id === room)?.door);
  const where = (p: { x: number; y: number; room: RoomId | null }) => {
    const d = doorOf(p.room);
    return d ? { x: d.x, y: d.y - 20 } : p;
  };

  const drawLive = () => {
    const now = app.mapInfo();
    if (!now) return;
    lc.clearRect(0, 0, W, H);
    for (const o of now.others) {
      const p = where(o);
      lc.fillStyle = '#ffffff';
      lc.strokeStyle = '#3a2618';
      lc.lineWidth = 1.5;
      lc.beginPath();
      lc.arc(P(p.x), P(p.y), Math.max(2.5, s * 0.45), 0, Math.PI * 2);
      lc.fill();
      lc.stroke();
    }
    const me = where(now.me);
    you.style.left = `${P(me.x)}px`;
    you.style.top = `${P(me.y)}px`;
    if (now.me.room && !infoBox.dataset.sel) {
      infoBox.innerHTML = `🏮 ${t('youAreInside')} <b>${esc(bi(ZONE_NAMES[now.me.room]))}</b>`;
    }
  };
  drawLive();
  const timer = window.setInterval(drawLive, 250);

  const select = (title: string, sub: string, go: { x: number; y: number }, count: number) => {
    infoBox.dataset.sel = '1';
    infoBox.innerHTML = `<div class="wm-sel"><div><b>${esc(title)}</b> <small class="sub">${esc(sub)}</small>
      ${count ? `<div class="tp-help">👥 ${count} ${t('peopleHere')}</div>` : ''}</div>
      <button class="primary small" data-go>🚶 ${t('goThere')}</button></div>`;
    infoBox.querySelector('[data-go]')!.addEventListener('click', () => {
      app.travel(go.x, go.y);
      close();
    });
  };

  body.querySelector('.wm-frame')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const now = app.mapInfo()!;
    if (b.dataset.place) {
      const p = list.find((x) => x.id === b.dataset.place)!;
      const z = ZONES.find((x) => x.id === p.id)!;
      const [zx, zy, zw, zh] = z.rect;
      const count = now.others.filter((o) => !o.room && o.x >= zx * TS && o.x < (zx + zw) * TS && o.y >= zy * TS && o.y < (zy + zh) * TS).length;
      select(bi(ZONE_NAMES[p.id]), ZONE_NAMES[p.id][other], p.go, count);
    } else if (b.dataset.room) {
      const r = ROOMS.find((x) => x.id === b.dataset.room)!;
      const count = now.others.filter((o) => o.room === r.id).length;
      select(bi(ZONE_NAMES[r.id]), ZONE_NAMES[r.id][other], { x: r.door.x, y: r.door.y + 6 }, count);
    }
  });
  return close;
}
