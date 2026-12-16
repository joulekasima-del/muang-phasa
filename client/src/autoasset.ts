// Every object not yet hand-drawn in assetdefs.ts goes through the same four steps, starting
// from its old picture:
//   - each colour is matched to the nearest colour ramp of the game's palette, so the whole
//     game shares one set of colours; that ramp becomes the pixel's material;
//   - very dark pixels become drawn lines, the old outline is peeled off and drawn again;
//   - see-through pixels (soft shadows, glows) are kept underneath as they were.
// assetkit.ts then draws the rough shape, outline, shading (the old picture's own light and
// dark, plus light on the silhouette from the top left) and polish.

import type { Asset, Mat, Ramp } from './assetkit';
import { R, LANNA } from './pixelkit';

const EXTRA: Ramp[] = [
  ['#6e4024', '#955b33', '#bd8150', '#dcaa74'], // light wood
  ['#2e2c33', '#504c56', '#7a7580', '#a9a4ae'], // iron
  ['#24502b', '#3f7a36', '#62a443', '#97cf62'], // leaf
  ['#6b2e1c', '#9a4a2c', '#c46a3e', '#e4925e'], // terracotta
  ['#6e5530', '#9a7c48', '#c4a46a', '#e2c995'], // rope, straw
  ['#8a5a10', '#d29a1e', '#f2c33e', '#fbe07c'], // mango
  ['#6e1418', '#a82424', '#d8443a', '#f28a6a'], // red
  ['#2f5a1a', '#4f8a26', '#7cb83a', '#b4e070'], // lime
  ['#1f4f3a', '#2f7a4a', '#4fa05a', '#86c77a'], // pond green
  ['#1d5a5a', '#2f8f83', '#4fb3a4', '#8ad6c8'], // teal
  ['#4a3a6e', '#6e5aa0', '#8e7cc4', '#bcaee6'], // lavender
  ['#7a3a12', '#b85a1e', '#e8834a', '#f6b07a'], // orange
  ['#9a9a9a', '#c4c4c4', '#e6e6e6', '#ffffff'], // white
  ['#3a3e48', '#565c68', '#7a8290', '#a8b0bc'], // slate
  ['#6a5a3a', '#8e7c58', '#b4a27c', '#d8c8a4'], // stone
];
const RAMPS: Ramp[] = [...(Object.values(R) as Ramp[]), ...(LANNA as Ramp[]), ...EXTRA];

// any character but `.`, `%`, `*`, space or a capital letter (capitals are highlights)
const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789!#$&+=~?<>:;^@_|/\\(){}[],\'"`-';

const rgb = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const RAMP_RGB = RAMPS.map((r) => r.map(rgb));
const dist = (a: number[], b: number[]) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
const hex = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shade = (c: number[], k: number) => (k < 0 ? c.map((v) => v * (1 + k)) : c.map((v) => v + (255 - v) * k));

const near = new Map<number, { ramp: number; tone: number } | { own: Ramp; tone: number }>();
function match(r: number, g: number, b: number) {
  const id = (r << 16) | (g << 8) | b;
  const hit = near.get(id);
  if (hit) return hit;
  let best = Infinity;
  let ramp = 0;
  let tone = 2;
  RAMP_RGB.forEach((rp, i) =>
    rp.forEach((c, t) => {
      const d = dist([r, g, b], c);
      if (d < best) (best = d), (ramp = i), (tone = t);
    }),
  );
  // a colour far from every ramp keeps its own little ramp, so nothing changes hue
  const res = best > 2600 ? { own: [hex(shade([r, g, b], -0.45)), hex(shade([r, g, b], -0.22)), hex([r, g, b]), hex(shade([r, g, b], 0.28))] as Ramp, tone: 2 } : { ramp, tone };
  near.set(id, res);
  return res;
}

/** Turn an old sprite (its picture before any automatic outline) into an Asset. */
export function autoAsset(key: string, name: string, where: string, old: HTMLCanvasElement): Asset {
  const w = old.width;
  const h = old.height;
  const d = old.getContext('2d')!.getImageData(0, 0, w, h).data;
  const under = document.createElement('canvas');
  under.width = w;
  under.height = h;
  const uc = under.getContext('2d')!;
  const ui = uc.createImageData(w, h);
  let anyUnder = false;

  const mats: Record<string, Mat> = {};
  const charOf = new Map<string, string>();
  const grid: string[][] = [];
  const tones: number[][] = [];
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] >= 200;

  for (let y = 0; y < h; y++) {
    grid.push([]);
    tones.push([]);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [r, g, b, al] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
      if (al < 200) {
        if (al > 0) {
          ui.data.set([r, g, b, al], i);
          anyUnder = true;
        }
        grid[y].push('.');
        tones[y].push(-1);
        continue;
      }
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (lum < 40) {
        // a dark line; on the silhouette it is the old outline, which is drawn again
        const edge = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
        grid[y].push(edge ? '.' : '%');
        tones[y].push(-1);
        continue;
      }
      const m = match(r, g, b);
      const rampKey = 'own' in m ? m.own.join() : String(m.ramp);
      let ch = charOf.get(rampKey);
      if (!ch) {
        ch = CHARS[charOf.size] ?? CHARS[CHARS.length - 1];
        charOf.set(rampKey, ch);
        mats[ch] = { ramp: 'own' in m ? m.own : RAMPS[m.ramp] };
      }
      grid[y].push(ch);
      tones[y].push(m.tone);
    }
  }
  if (anyUnder) uc.putImageData(ui, 0, 0);
  return { key, name, where, size: [w, h], mats, grid: grid.map((r) => r.join('')), tones, under: anyUnder ? under : undefined, exact: true };
}
