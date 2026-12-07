// Art test patch: one screen of Sanuk Lands in the new style (docs/art-style.md).
// Dev only: open /arttest.html on the dev server. The drawers live in pixelkit.ts.

import { H, Pix, R, W, WATER, bridge, drawGround, ensurePatch, glows, hash, t, things, waterBot, waterTop } from './pixelkit';

const SCALE = 3;

// ---------- weather and light ----------

type Bit = { x: number; y: number; vx: number; vy: number; ph: number; c: string };
let mode: 'petals' | 'rain' | 'clear' = 'petals';
const petals: Bit[] = Array.from({ length: 26 }, (_, i) => ({
  x: hash(i, 1, 40) * W,
  y: hash(i, 2, 40) * H,
  vx: 6 + hash(i, 3, 40) * 6,
  vy: 7 + hash(i, 4, 40) * 5,
  ph: hash(i, 5, 40) * 6,
  c: hash(i, 6, 40) < 0.5 ? '#fbf3e0' : R.pink[3],
}));
const drops: Bit[] = Array.from({ length: 140 }, (_, i) => ({ x: hash(i, 1, 41) * W * SCALE, y: hash(i, 2, 41) * H * SCALE, vx: -90, vy: 620 + hash(i, 3, 41) * 200, ph: 0, c: '' }));
const stripes = Array.from({ length: 46 }, (_, i) => {
  const x = Math.floor(hash(i, 1, 50) * W);
  const top = waterTop(x) + 7;
  const bot = waterBot(x) - 3;
  return { x, y: top + Math.floor(hash(i, 2, 50) * Math.max(1, bot - top)), len: 3 + Math.floor(hash(i, 3, 50) * 5), ph: hash(i, 4, 50) * 6 };
});

// ---------- dialogue (types itself, with a soft blip) ----------

type Line = { en?: string; rom?: string; th?: string };
const LINES: Line[] = [
  { en: 'You made it! Welcome to Sanuk Lands. The ferry is just behind you.' },
  { rom: 'sà-wàt-dee kâ · têe-nêe sà-nùk mâak!', th: 'สวัสดีค่ะ ที่นี่สนุกมาก!', en: 'Hello! It is really fun here!' },
  { en: 'Boats bring fruit down the canal every morning. Listen for these words:', rom: 'ruea · má-mûang · náam', th: 'เรือ · มะม่วง · น้ำ' },
  { en: 'Font and spacing test:', rom: 'têe-nêe · yêe-bpùn · bpùu · náam', th: 'ที่นี่ ญี่ปุ่น ปู่ น้ำ' },
];

let ac: AudioContext | null = null;
let sound = true;
function blip() {
  if (!sound) return;
  try {
    ac ??= new AudioContext();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.value = 560 + Math.random() * 90;
    g.gain.setValueAtTime(0.05, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.06);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.07);
  } catch {
    /* no audio */
  }
}

function mountDialogue(box: HTMLElement, portrait: HTMLCanvasElement) {
  const pc = box.querySelector<HTMLCanvasElement>('.dl-face')!;
  const px = pc.getContext('2d')!;
  px.imageSmoothingEnabled = false;
  px.drawImage(portrait, 0, 0, 18, 16, 0, 0, 72, 64);
  const text = box.querySelector<HTMLElement>('.dl-text')!;
  const seg = new Intl.Segmenter('th', { granularity: 'grapheme' });
  let n = 0;
  let timer = 0;
  let typing = false;
  const show = () => {
    clearTimeout(timer);
    const l = LINES[n % LINES.length];
    text.innerHTML = '';
    box.classList.remove('done');
    // karaoke first for Thai learners, then the Thai letters, then English
    const parts = [
      ...(l.en && !l.rom ? [['en', l.en]] : []),
      ...(l.rom ? [['rom', l.rom]] : []),
      ...(l.th ? [['th', l.th]] : []),
      ...(l.en && l.rom ? [['en small', l.en]] : []),
    ];
    const els = parts.map(([cls, s]) => {
      const p = document.createElement('p');
      p.className = cls;
      if (cls === 'th') p.lang = 'th';
      text.appendChild(p);
      return { p, g: [...seg.segment(s)].map((x) => x.segment) };
    });
    let li = 0;
    let ci = 0;
    typing = true;
    const step = () => {
      if (li >= els.length) {
        typing = false;
        box.classList.add('done');
        return;
      }
      const e = els[li];
      e.p.textContent += e.g[ci++];
      if (ci % 2 === 0 && e.g[ci - 1].trim()) blip();
      if (ci >= e.g.length) {
        li++;
        ci = 0;
        timer = window.setTimeout(step, 260);
      } else timer = window.setTimeout(step, 38);
    };
    step();
  };
  box.addEventListener('click', () => {
    if (typing) {
      // a click while typing shows the whole line at once
      clearTimeout(timer);
      const l = LINES[n % LINES.length];
      const ps = text.querySelectorAll('p');
      const full = [...(l.en && !l.rom ? [l.en] : []), ...(l.rom ? [l.rom] : []), ...(l.th ? [l.th] : []), ...(l.en && l.rom ? [l.en] : [])];
      ps.forEach((p, i) => (p.textContent = full[i]));
      for (let i = ps.length; i < full.length; i++) {
        const p = document.createElement('p');
        p.textContent = full[i];
        text.appendChild(p);
      }
      typing = false;
      box.classList.add('done');
      return;
    }
    n++;
    show();
  });
  show();
}

// ---------- page ----------

const PAGE_CSS = `
:root { --lh-th: 1.8; }
* { box-sizing: border-box; }
body { margin: 0; background: #14100c; color: #f6ecd9; font-family: 'Chakra Petch', system-ui, sans-serif; }
.wrap { max-width: 960px; margin: 0 auto; padding: 16px; }
.top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
.top h1 { font-size: 20px; margin: 0; font-weight: 600; color: #f6dd7a; }
.top .btns { display: flex; gap: 6px; flex-wrap: wrap; }
.top button { font: inherit; font-size: 14px; padding: 5px 12px; border-radius: 4px; border: 2px solid #6e4a24; background: #2b1f15; color: #f6ecd9; cursor: pointer; }
.top button.on { background: #6e4a24; border-color: #f6dd7a; }
.stage { position: relative; width: 100%; aspect-ratio: ${W} / ${H}; border-radius: 6px; overflow: hidden; outline: 3px solid #2b1d14; }
.stage > canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; }
.dl { position: absolute; left: 3%; right: 3%; bottom: 3%; min-height: 27%; display: flex; gap: 14px; align-items: flex-start;
  background: rgba(24, 18, 12, 0.92); border: 3px solid #6e4a24; outline: 2px solid #2b1d14; border-radius: 6px;
  box-shadow: inset 0 0 0 2px #3a2a1a; padding: 14px 18px 18px; cursor: pointer; }
.dl-face { width: 72px; height: 64px; image-rendering: pixelated; background: #3a2a1a; border: 2px solid #6e4a24; border-radius: 4px; flex: none; }
.dl-name { position: absolute; top: -22px; left: 104px; background: #2b1f15; border: 2px solid #6e4a24; border-radius: 4px; padding: 0 12px;
  color: #f6dd7a; font-weight: 600; font-size: 16px; line-height: 1.6; }
.dl-text p { margin: 0; font-size: clamp(14px, 2.1vw, 19px); line-height: 1.5; }
.dl-text p.rom { color: #9fd0f0; }
.dl-text p.th { line-height: var(--lh-th); font-size: clamp(15px, 2.3vw, 21px); }
.dl-text p.small { color: #cdbfa6; font-size: clamp(12px, 1.7vw, 15px); }
.dl-arrow { position: absolute; right: 14px; bottom: 6px; color: #f6dd7a; visibility: hidden; animation: bob 0.8s infinite; }
.dl.done .dl-arrow { visibility: visible; }
.dl.off { display: none; }
@keyframes bob { 50% { transform: translateY(3px); } }
.note { color: #b8a98e; font-size: 13px; margin-top: 10px; line-height: 1.6; }
@media (max-width: 560px) { .dl-face { width: 48px; height: 43px; } .dl-name { left: 74px; } .dl { padding: 10px 12px 14px; gap: 10px; } }
`;

function main() {
  const style = document.createElement('style');
  style.textContent = PAGE_CSS;
  document.head.appendChild(style);
  const root = document.querySelector('#root')!;
  root.innerHTML = `<div class="wrap">
    <div class="top"><h1>Sanuk Lands · art test patch</h1><div class="btns">
      <button data-m="petals" class="on">🌸 Petals</button><button data-m="rain">🌧 Rain</button><button data-m="clear">☀️ Clear</button>
      <button data-g class="on">🌿 Calm grass</button>
      <button data-dl class="on">💬 Dialogue</button><button data-snd class="on">🔊 Sound</button></div></div>
    <div class="stage"><canvas id="cv"></canvas>
      <div class="dl"><div class="dl-name">Auntie Malee</div><canvas class="dl-face" width="72" height="64"></canvas><div class="dl-text"></div><div class="dl-arrow">▼</div></div>
    </div>
    <p class="note">Everything here is drawn in code at 16 px per tile and shown 3× bigger. Click the dialogue box to go to the next line.</p></div>`;
  root.querySelectorAll<HTMLButtonElement>('[data-m]').forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.m as typeof mode;
      root.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x === b));
    }),
  );
  const db = root.querySelector<HTMLButtonElement>('[data-dl]')!;
  db.addEventListener('click', () => db.classList.toggle('on', !root.querySelector('.dl')!.classList.toggle('off')));
  const sb = root.querySelector<HTMLButtonElement>('[data-snd]')!;
  sb.addEventListener('click', () => {
    sound = !sound;
    sb.classList.toggle('on', sound);
    sb.textContent = sound ? '🔊 Sound' : '🔈 Muted';
  });

  ensurePatch();
  const grounds = { calm: drawGround(true), old: drawGround(false) };
  let ground = grounds.calm;
  const gb = root.querySelector<HTMLButtonElement>('[data-g]')!;
  gb.addEventListener('click', () => {
    ground = ground === grounds.calm ? grounds.old : grounds.calm;
    gb.classList.toggle('on', ground === grounds.calm);
    gb.textContent = ground === grounds.calm ? '🌿 Calm grass' : '🌿 Old grass';
  });
  const br = bridge();
  const auntie = things.find((x) => x.bob === 1)!.img;
  mountDialogue(root.querySelector('.dl')!, auntie);

  const low = new Pix(W, H); // the game-resolution frame
  const cv = root.querySelector<HTMLCanvasElement>('#cv')!;
  cv.width = W * SCALE;
  cv.height = H * SCALE;
  const c = cv.getContext('2d')!;
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const s = now / 1000;
    const g = low.c;
    g.drawImage(ground, 0, 0);
    for (const st of stripes) {
      const x0 = st.x + Math.round(Math.sin(s * 0.9 + st.ph) * 3);
      for (let i = 0; i < st.len; i++) {
        const x = x0 + i;
        if (t(x, st.y) !== WATER) continue;
        low.p(x, st.y, i === Math.floor(st.len / 2) ? R.water[3] : R.water[2]);
      }
    }
    g.drawImage(br, 145, 112);
    const sorted = [...things].sort((a, b) => a.foot - b.foot);
    for (const th of sorted) {
      if (!th.shadow) continue;
      g.fillStyle = 'rgba(30,20,10,0.28)';
      const [rx, ry] = th.shadow;
      for (let y = -ry; y <= ry; y++) {
        const w = Math.round(rx * Math.sqrt(1 - (y * y) / ((ry + 0.5) * (ry + 0.5))));
        g.fillRect(th.x + Math.round(th.img.width / 2) - w, th.foot + y - 1, w * 2, 1);
      }
    }
    for (const th of sorted) {
      const dy = th.bob ? Math.round(Math.sin(s * 2.2 * th.bob) * 0.6) : 0;
      g.drawImage(th.img, th.x, th.y + dy);
    }
    if (mode === 'petals')
      for (const p of petals) {
        p.x += (p.vx + Math.sin(s * 2 + p.ph) * 8) * dt;
        p.y += p.vy * dt;
        if (p.x > W + 4) p.x = -4;
        if (p.y > H + 4) p.y = -4;
        low.p(p.x, p.y, p.c);
        if (Math.sin(s * 3 + p.ph) > 0) low.p(p.x + 1, p.y, p.c);
      }

    c.imageSmoothingEnabled = false;
    c.drawImage(low.cv, 0, 0, W * SCALE, H * SCALE);
    const CW = W * SCALE;
    const CH = H * SCALE;
    // drifting cloud shadows
    for (let i = 0; i < 3; i++) {
      const x = ((s * 14 + i * 420) % (CW + 600)) - 300;
      const y = 120 + i * 170;
      const gr = c.createRadialGradient(x, y, 20, x, y, 260);
      gr.addColorStop(0, 'rgba(20,30,40,0.13)');
      gr.addColorStop(1, 'rgba(20,30,40,0)');
      c.fillStyle = gr;
      c.fillRect(0, 0, CW, CH);
    }
    // warm sun from the top left
    const sun = c.createLinearGradient(0, 0, CW, CH);
    sun.addColorStop(0, mode === 'rain' ? 'rgba(80,100,130,0.18)' : 'rgba(255,214,140,0.16)');
    sun.addColorStop(1, mode === 'rain' ? 'rgba(20,30,50,0.28)' : 'rgba(255,214,140,0)');
    c.fillStyle = sun;
    c.fillRect(0, 0, CW, CH);
    for (const [gx, gy] of glows) {
      const gr = c.createRadialGradient(gx * SCALE, gy * SCALE, 2, gx * SCALE, gy * SCALE, 40);
      gr.addColorStop(0, mode === 'rain' ? 'rgba(255,170,90,0.35)' : 'rgba(255,170,90,0.16)');
      gr.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = gr;
      c.fillRect(gx * SCALE - 40, gy * SCALE - 40, 80, 80);
    }
    if (mode === 'rain') {
      c.strokeStyle = 'rgba(200,220,255,0.35)';
      c.lineWidth = 1.5;
      c.beginPath();
      for (const d of drops) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y > CH) ((d.y = -20), (d.x = Math.random() * (CW + 100)));
        c.moveTo(d.x, d.y);
        c.lineTo(d.x - 4, d.y + 18);
      }
      c.stroke();
    }
    // soft vignette
    const v = c.createRadialGradient(CW / 2, CH / 2, CH * 0.45, CW / 2, CH / 2, CW * 0.62);
    v.addColorStop(0, 'rgba(20,10,0,0)');
    v.addColorStop(1, 'rgba(20,10,0,0.5)');
    c.fillStyle = v;
    c.fillRect(0, 0, CW, CH);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void document.fonts.ready.then(main);
