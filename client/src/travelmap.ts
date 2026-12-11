// The Merge Map (the main story, docs/two-gates-scripts.md): the town on parchment. Places
// that have joined back together are inked in, with their two names; the rest is faded. A newly finished place is inked in with a short animation.

import type { App } from './app';
import { OUT_W, TOWN_H as MAP_H, ZONES, type ZoneId } from './map';
import { TS } from './art';
import { ZONE_NAMES } from './content';
import { drawStatic } from './worldmap';
import { missions, chaptersDone, chapterNow, inked, missionDone } from './chapters';
import { bi, getUiLang } from './i18n';
import { esc } from './util';

type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };

const PARCHMENT = '#ecdcb4';

/** The town in brown ink on parchment. */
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

/** Plain parchment with a few stains, and the faintest ghost of the town. */
function parchment(w: number, h: number, ink: HTMLCanvasElement) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  c.fillStyle = PARCHMENT;
  c.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) {
    c.fillStyle = `rgba(150,110,60,${0.03 + rnd() * 0.05})`;
    c.beginPath();
    c.arc(rnd() * w, rnd() * h, 6 + rnd() * 30, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 0.07;
  c.drawImage(ink, 0, 0);
  c.globalAlpha = 1;
  return cv;
}

export function openTravelMap(app: App, openModal: Modal, reveal: ZoneId[] = []) {
  const info = app.mapInfo();
  if (!info) return;
  const vw = Math.min(window.innerWidth, 720) - 52;
  const vh = window.innerHeight - 300;
  const s = Math.max(3, Math.min(vw / OUT_W, vh / MAP_H, 10));
  const W = Math.round(OUT_W * s);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const ink = inkVersion(drawStatic(info, s, dpr));
  const paper = parchment(ink.width, ink.height, ink);
  const have = inked();
  const rect = (z: ZoneId) => ZONES.find((x) => x.id === z)?.rect;
  const other = getUiLang() === 'th' ? 'en' : 'th';

  const labels = have
    .map((z) => {
      const r = rect(z);
      if (!r) return '';
      const name = ZONE_NAMES[z];
      const hidden = reveal.includes(z) ? ' style-hidden' : '';
      return `<div class="tm-label${hidden}" data-z="${z}" style="left:${Math.min(84, Math.max(16, ((r[0] + r[2] / 2) / OUT_W) * 100)).toFixed(2)}%;top:${Math.min(92, Math.max(8, ((r[1] + r[3] / 2) / MAP_H) * 100)).toFixed(2)}%">
        <b>${esc(bi(name))}</b><small lang="${other}">${esc(name[other])}</small></div>`;
    })
    .join('');
  // the places outside town: a row of badges under the map
  const REGIONS: { id: ZoneId; icon: string }[] = [
    { id: 'thaigarden', icon: '🥬' },
    { id: 'beach', icon: '🏖️' },
    { id: 'mountain', icon: '⛰️' },
  ];
  const regions = REGIONS.map(({ id, icon }) => {
    const on = have.includes(id);
    const name = ZONE_NAMES[id];
    return `<div class="tm-region${on ? ' on' : ''}${reveal.includes(id) ? ' new' : ''}"><span>${on ? icon : '❔'}</span>
      <b>${on ? esc(bi(name)) : esc(bi({ en: 'Faded', th: 'ยังจางอยู่' }))}</b>${on ? `<small lang="${other}">${esc(name[other])}</small>` : ''}</div>`;
  }).join('');
  const done = chaptersDone();
  const now = chapterNow();
  const chapters = missions().map((ch, i) => {
    const ok = missionDone(ch.id);
    const state = ok ? '✅' : now && i === done ? '📍' : '🔒';
    return `<li class="${ok ? 'done' : ''}">${state} ${esc(bi(ch.title))}</li>`;
  }).join('');

  const { body } = openModal(`<div class="tm">
      <h3>📜 ${esc(bi({ en: 'The Merge Map', th: 'แผนที่สองฝั่ง' }))} <small class="sub" lang="${other}">${other === 'th' ? 'แผนที่สองฝั่ง' : 'The Merge Map'}</small></h3>
      <div class="tm-frame" style="width:${W}px;aspect-ratio:${OUT_W}/${MAP_H}">
        <canvas class="tm-canvas"></canvas>
        ${labels}
        <div class="tm-compass">N</div>
      </div>
      <div class="tm-regions">${regions}</div>
      <p class="tm-note">${esc(bi({ en: 'Phaya Naga split the land in two. Each place joins back together when two people, one from each gate, help each other.', th: 'พญานาคาแบ่งแผ่นดินออกเป็นสองฝั่ง แต่ละที่จะกลับมาต่อกันเมื่อคนสองคน คนละประตู ช่วยกัน' }))}</p>
      <ul class="tm-chapters">${chapters}</ul>
    </div>`);

  const cv = body.querySelector<HTMLCanvasElement>('.tm-canvas')!;
  cv.width = ink.width;
  cv.height = ink.height;
  const c = cv.getContext('2d')!;
  const zonePath = (z: ZoneId, grow = 1) => {
    const r = rect(z)!;
    const cx = (r[0] + r[2] / 2) * s * dpr;
    const cy = (r[1] + r[3] / 2) * s * dpr;
    const rx = (r[2] / 2) * s * dpr * grow;
    const ry = (r[3] / 2) * s * dpr * grow;
    c.beginPath();
    c.ellipse(cx, cy, Math.max(0.1, rx * 1.25), Math.max(0.1, ry * 1.25), 0, 0, Math.PI * 2);
  };
  const draw = (k: number) => {
    c.drawImage(paper, 0, 0);
    for (const z of have) {
      if (!rect(z)) continue;
      c.save();
      zonePath(z, reveal.includes(z) ? k : 1);
      c.clip();
      c.drawImage(ink, 0, 0);
      c.restore();
    }
  };
  if (!reveal.length) return draw(1);
  const t0 = performance.now();
  const tick = (now: number) => {
    if (!cv.isConnected) return;
    const k = Math.min(1, (now - t0) / 1800);
    draw(1 - (1 - k) ** 3);
    if (k < 1) requestAnimationFrame(tick);
    else body.querySelectorAll<HTMLElement>('.style-hidden').forEach((el) => el.classList.remove('style-hidden'));
  };
  requestAnimationFrame(tick);
}
