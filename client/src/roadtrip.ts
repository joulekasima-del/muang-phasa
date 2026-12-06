// The road trip: you drive your vehicle out of the east gate to the beach or the mountain.
// At each fork the road splits; the signs show words in the language you're learning.
// Pick the road that matches where you're going. A wrong turn is a little silly, and
// you try again. A solo game in itself (and the way to get there).

import { REGION_SPRITES, RIDES } from './regionart';
import { thaiHtml as thaiPair } from './thai';
import { speak } from './speech';
import { esc } from './util';

type Place = { th: string; rom: string; en: string; icon: string };
const P: Record<string, Place> = {
  sea: { th: 'ทะเล', rom: 'tá-lee', en: 'sea', icon: '🌊' },
  mountain: { th: 'ภูเขา', rom: 'puu-kǎo', en: 'mountain', icon: '⛰️' },
  beach: { th: 'หาดทราย', rom: 'hàat saai', en: 'sandy beach', icon: '🏖️' },
  rice: { th: 'นาข้าว', rom: 'naa kâao', en: 'rice field', icon: '🌾' },
  coconut: { th: 'สวนมะพร้าว', rom: 'sǔan má-práao', en: 'coconut grove', icon: '🌴' },
  forest: { th: 'ป่า', rom: 'bpàa', en: 'forest', icon: '🌲' },
  market: { th: 'ตลาด', rom: 'dtà-làat', en: 'market', icon: '🛍️' },
  waterfall: { th: 'น้ำตก', rom: 'náam-dtòk', en: 'waterfall', icon: '💦' },
  temple: { th: 'วัด', rom: 'wát', en: 'temple', icon: '🛕' },
};
/** [the right way, the wrong way] at each fork. */
const FORKS: Record<'beach' | 'mountain', [string, string][]> = {
  beach: [
    ['sea', 'mountain'],
    ['beach', 'rice'],
    ['coconut', 'forest'],
  ],
  mountain: [
    ['mountain', 'sea'],
    ['forest', 'market'],
    ['waterfall', 'rice'],
  ],
};

const W = 320;
const H = 180;
type C = CanvasRenderingContext2D;
const rect = (c: C, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const wrap = (v: number, m: number) => ((v % m) + m) % m;

export function runRoadTrip(dest: 'beach' | 'mountain', ride: number, learnTh: boolean, native: 'th' | 'en'): Promise<number> {
  return new Promise((resolve) => {
    const root = document.createElement('div');
    root.id = 'roadtrip';
    root.innerHTML = `<canvas width="${W}" height="${H}"></canvas><div class="rt-prompt"></div><div class="rt-signs"></div>`;
    document.body.appendChild(root);
    const cv = root.querySelector('canvas')!;
    const c = cv.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    const prompt = root.querySelector<HTMLElement>('.rt-prompt')!;
    const signs = root.querySelector<HTMLElement>('.rt-signs')!;
    // the vehicle, drawn once
    const def = RIDES[ride] ?? RIDES[1]!;
    const [vw, vh, paint] = REGION_SPRITES[def.key];
    const car = document.createElement('canvas');
    car.width = vw;
    car.height = vh;
    paint(car.getContext('2d')!);

    let speed = 1;
    let dist = 0;
    let lane = 0; // -1 upper road, 0 middle, 1 lower road (after a fork)
    let laneY = 0;
    let shake = 0;
    let raf = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      dist += speed * dt * 0.06;
      laneY += (lane * 18 - laneY) * 0.08;
      // sky, hills, fields
      rect(c, 0, 0, W, 70, '#9dd6f1');
      rect(c, 0, 50, W, 20, '#c4e8f7');
      for (let i = 0; i < 6; i++) {
        const x = wrap(i * 80 - dist * 0.2, 480) - 80;
        c.fillStyle = '#7aa85a';
        c.beginPath();
        c.ellipse(x, 72, 60, 22, 0, Math.PI, 0);
        c.fill();
      }
      rect(c, 0, 70, W, H - 70, '#7cb35b');
      // the road
      rect(c, 0, 108, W, 40, '#8a8a84');
      rect(c, 0, 108, W, 2, '#6b6b66');
      rect(c, 0, 146, W, 2, '#6b6b66');
      for (let x = -wrap(dist, 24); x < W; x += 24) rect(c, x, 127, 12, 2, '#fdf6e3');
      // roadside trees and posts
      for (let i = 0; i < 8; i++) {
        const x = wrap(i * 47 - dist, 380) - 30;
        rect(c, x + 6, 92, 3, 14, '#7a5232');
        c.fillStyle = i % 2 ? '#4b873c' : '#5c9e46';
        c.beginPath();
        c.arc(x + 7, 88, 9, 0, Math.PI * 2);
        c.fill();
        const y2 = wrap(i * 61 - dist * 1.2, 380) - 30;
        rect(c, y2, 158, 2, 10, '#fdf6e3');
      }
      // the car
      const bob = Math.round(Math.sin(now / 90) * (speed > 0 ? 1 : 0));
      const sx = shake > 0 ? Math.round(Math.sin(now / 20) * 3) : 0;
      shake = Math.max(0, shake - dt);
      c.drawImage(car, Math.round(70 - vw / 2 + sx), Math.round(140 - vh + laneY + bob), vw, vh);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const target = dest === 'beach' ? { en: 'the beach', th: 'ทะเล' } : { en: 'the mountain', th: 'ภูเขา' };
    const word = (p: Place) => (learnTh ? `<span class="th-line">${thaiPair(p.th, p.rom)}</span>` : `<span lang="en">${esc(p.en)}</span>`);
    const sayP = (p: Place) => speak(learnTh ? p.th : p.en, learnTh ? 'th' : 'en');
    let wrongs = 0;
    const forks = FORKS[dest];
    const fork = (k: number) => {
      if (k >= forks.length) return arrive();
      const [right, wrong] = forks[k];
      const goal = P[right];
      const top = Math.random() < 0.5;
      const opts = top ? [right, wrong] : [wrong, right];
      setTimeout(() => {
        speed = 0.15;
        prompt.innerHTML = `${k === 0 ? `🚗 ${native === 'th' ? `ขับไป${target.th}!` : `Off to ${target.en}!`}<br/>` : ''}${native === 'th' ? 'ไปทาง' : 'Take the road to the'} <b>${goal.icon} ${native === 'th' ? esc(goal.th) : esc(goal.en)}</b>`;
        signs.innerHTML = opts.map((o, i) => `<button class="rt-sign ${i ? 'low' : 'up'}" data-o="${o}">${i ? '⬇' : '⬆'} ${word(P[o])}</button>`).join('');
        signs.querySelectorAll<HTMLButtonElement>('[data-o]').forEach((b) =>
          b.addEventListener('click', () => {
            const o = b.dataset.o!;
            sayP(P[o]);
            if (o !== right) {
              wrongs++;
              shake = 500;
              prompt.innerHTML = `🙈 ${native === 'th' ? `อุ๊ย นั่นทางไป${esc(P[o].th)} ${P[o].icon}! ลองอีกที` : `Oops, that's the way to the ${esc(P[o].en)} ${P[o].icon}! Try again.`}`;
              return;
            }
            lane = opts.indexOf(o) ? 1 : -1;
            signs.innerHTML = '';
            prompt.innerHTML = `✅ ${word(P[o])}`;
            speed = 1;
            setTimeout(() => {
              lane = 0;
              fork(k + 1);
            }, 1600);
          }),
        );
      }, k === 0 ? 900 : 700);
    };
    const arrive = () => {
      speed = 1.6;
      prompt.innerHTML = `🎉 ${native === 'th' ? `ถึง${target.th}แล้ว!` : `You made it to ${target.en}!`}`;
      setTimeout(() => {
        cancelAnimationFrame(raf);
        root.remove();
        resolve(wrongs);
      }, 1500);
    };
    fork(0);
  });
}
