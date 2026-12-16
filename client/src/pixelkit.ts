// The new art style (docs/art-style.md) as a small drawing kit: palette, a pixel canvas
// with auto-outline, and drawers for props, people and a patch of town. Everything is
// drawn in code at 16 px per tile. Used by the arrival story and the art test page.

export type Ramp = readonly [string, string, string, string]; // shadow, base, light, highlight
export const OUT = '#2b1d14'; // the warm dark outline around every object and person

export const R = {
  grass: ['#2f5a2a', '#4c8a35', '#74b34a', '#a6d66a'],
  leaf: ['#1f3f24', '#2f6135', '#4a8a3f', '#7cb85a'],
  dirt: ['#5a3a24', '#7d5233', '#a2714a', '#c49468'],
  cobble: ['#5b5f66', '#7e848b', '#a4aab0', '#c9ced2'],
  water: ['#1d4f8a', '#2f74b8', '#4f9ad6', '#9fd0f0'],
  teak: ['#4a2a17', '#6e4024', '#955b33', '#bd8150'],
  roof: ['#6b1c1c', '#9c2b25', '#c9463a', '#e8735c'],
  gold: ['#7a5313', '#b07d1e', '#dcae3a', '#f6dd7a'],
  cream: ['#8f7f68', '#c9b89a', '#e6d8bc', '#fbf3e0'],
  skin: ['#8a5a3c', '#c98a62', '#e8b48a', '#f6d2b0'],
  hair: ['#1e1414', '#3a2620', '#5a3a2c', '#7a5040'],
  blue: ['#1f3d6b', '#2f5c9c', '#4f84c4', '#8ab6e6'],
  pink: ['#7a2a4a', '#b8466e', '#e07196', '#f6a8c0'],
  khaki: ['#5a4a2a', '#8a7444', '#b39a62', '#d8c08a'],
  plum: ['#3a1a46', '#5a2a6a', '#7f4592', '#a86cbc'],
  bamboo: ['#5f6a22', '#8f9a32', '#bfc458', '#e4e690'],
} as const satisfies Record<string, Ramp>;

/** Calm ground greens taken from Thai landscapes, kept close together so the grass
 *  reads as a quiet background and the people and buildings stand out. */
export const THAI_GREEN = {
  edge: '#3f6a2f', // banana leaf in shade: rims along paths and water
  base: '#5b8a3c', // pandan leaf (bai toei): the ground itself
  soft: '#61903f', // a breath lighter, for very gentle patches
  blade: '#6e9c45', // young rice in a paddy: single grass blades
  tip: '#86b052', // sunlit rice tips: a few highlights
} as const;

export const W = 320;
export const H = 192;

// ---------- noise ----------

export function hash(x: number, y: number, s = 0) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise(x: number, y: number, sc: number, s = 0) {
  const fx = x / sc;
  const fy = y / sc;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const sm = (t: number) => t * t * (3 - 2 * t);
  const u = sm(fx - x0);
  const v = sm(fy - y0);
  const a = hash(x0, y0, s);
  const b = hash(x0 + 1, y0, s);
  const c = hash(x0, y0 + 1, s);
  const d = hash(x0 + 1, y0 + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// ---------- a small pixel canvas ----------

export class Pix {
  readonly cv: HTMLCanvasElement;
  readonly c: CanvasRenderingContext2D;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.cv = document.createElement('canvas');
    this.cv.width = w;
    this.cv.height = h;
    this.c = this.cv.getContext('2d')!;
    this.c.imageSmoothingEnabled = false;
  }
  p(x: number, y: number, col: string) {
    this.c.fillStyle = col;
    this.c.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  r(x: number, y: number, w: number, h: number, col: string) {
    this.c.fillStyle = col;
    this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  /** Shaded blob made of circles: lit from the top left, dark along the bottom. */
  blob(circles: [number, number, number][], ramp: Ramp, seed: number) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const at = (px: number, py: number) => circles.some(([cx, cy, r]) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r);
        if (!at(x, y)) continue;
        let best = circles[0];
        let bestK = -9;
        for (const c of circles) {
          const k = 1 - Math.hypot(x - c[0], y - c[1]) / c[2];
          if (k > bestK) ((bestK = k), (best = c));
        }
        const lx = (x - best[0]) / best[2];
        const ly = (y - best[1]) / best[2];
        const light = -(lx * 0.65 + ly * 0.75) + (noise(x, y, 2.5, seed) - 0.5) * 0.9;
        let i = light > 0.6 ? 3 : light > 0.0 ? 2 : light > -0.55 ? 1 : 0;
        if (!at(x, y + 1) || !at(x, y + 2)) i = Math.min(i, 0);
        this.p(x, y, ramp[i]);
      }
  }
  /** A 1 px dark outline around everything drawn so far (the key to the look). */
  outline(col = OUT) {
    const d = this.c.getImageData(0, 0, this.w, this.h).data;
    const a = (x: number, y: number) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : d[(y * this.w + x) * 4 + 3]);
    const pts: [number, number][] = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) pts.push([x, y]);
    for (const [x, y] of pts) this.p(x, y, col);
    return this.cv;
  }
}

// ---------- ground ----------

export const GRASS = 0;
export const DIRT = 1;
export const COBBLE = 2;
export const WATER = 3;
export const BANK = 4;
export const waterTop = (x: number) => Math.round(118 + 2 * Math.sin(x * 0.07) + (noise(x, 0, 10, 3) - 0.5) * 4);
export const waterBot = (x: number) => Math.round(150 + 1.5 * Math.sin(x * 0.05 + 1) + (noise(x, 5, 10, 4) - 0.5) * 3);
export const T = new Uint8Array(W * H);
export const t = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? GRASS : T[y * W + x]);

export function buildTerrain() {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = (noise(x & ~1, y & ~1, 6, 1) - 0.5) * 7; // pixel-stepped, ragged edges
      let k = GRASS;
      if ((Math.abs(x - 160) < 11 + e && y > 68) || (Math.abs(y - 92) < 6.5 + e * 0.7 && x > 40)) k = DIRT;
      if (((x - 160) / 84) ** 2 + ((y - 198) / 36) ** 2 < 1 + e * 0.05) k = COBBLE;
      const wt = waterTop(x);
      if (y >= wt && y < waterBot(x)) k = y < wt + 3 ? BANK : WATER;
      T[y * W + x] = k;
    }
}

export function drawGround(calm: boolean): HTMLCanvasElement {
  const g = new Pix(W, H);
  const img = g.c.createImageData(W, H);
  const put = (x: number, y: number, hex: string) => {
    const i = (y * W + x) * 4;
    img.data[i] = parseInt(hex.slice(1, 3), 16);
    img.data[i + 1] = parseInt(hex.slice(3, 5), 16);
    img.data[i + 2] = parseInt(hex.slice(5, 7), 16);
    img.data[i + 3] = 255;
  };
  const near = (x: number, y: number, k: number, r: number) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (t(x + dx, y + dy) === k) return true;
    return false;
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = t(x, y);
      const wt = waterTop(x);
      let col: string;
      if (k === GRASS && calm) {
        // one base colour, very gentle large patches (dithered), no blotches
        const n = noise(x, y, 24, 2);
        col = n > 0.62 && (x + y) % 2 === 0 ? THAI_GREEN.soft : THAI_GREEN.base;
        if (near(x, y, DIRT, 1) || near(x, y, COBBLE, 1) || t(x, y - 1) === WATER) col = THAI_GREEN.edge;
      } else if (k === GRASS) {
        const n = noise(x, y, 16, 2);
        let i = n > 0.66 || (Math.abs(n - 0.66) < 0.02 && (x + y) % 2 === 0) ? 2 : 1;
        if (n < 0.2 && (x + y) % 2 === 0 && hash(x, y, 8) < 0.3) i = 0;
        if (hash(x, y, 9) < 0.02) i = 2;
        if (near(x, y, DIRT, 1) || near(x, y, COBBLE, 1) || t(x, y - 1) === WATER) i = 0;
        col = R.grass[i];
      } else if (k === DIRT) {
        let i = noise(x, y, 9, 5) > 0.6 ? 2 : 1;
        if (t(x, y - 1) === GRASS || t(x, y - 2) === GRASS) i = 0; // grass lip shades the path
        col = R.dirt[i];
      } else if (k === COBBLE) {
        const row = Math.floor(y / 5);
        const off = row % 2 ? 3 : 0;
        const col7 = Math.floor((x + off) / 7);
        const lx = (x + off) % 7;
        const ly = y % 5;
        const tone = hash(col7, row, 6) < 0.35 ? 2 : 1;
        col = lx === 0 || ly === 0 ? R.cobble[0] : ly === 1 && lx < 5 ? R.cobble[tone + 1] : lx === 6 || ly === 4 ? R.cobble[0] : R.cobble[tone];
        if (t(x, y - 1) === GRASS || t(x, y - 2) === GRASS) col = R.cobble[0];
      } else if (k === BANK) {
        const d = y - wt;
        col = d === 0 ? R.dirt[1] : d === 1 ? R.dirt[0] : '#3b2618';
      } else {
        const d = y - wt;
        const wb = waterBot(x);
        col = d < 5 || (d === 5 && (x % 2 === 0)) ? R.water[0] : R.water[1];
        if (wb - y === 1 && hash(x, y, 4) < 0.7) col = R.water[2];
      }
      put(x, y, col);
    }
  // grass tufts and little flowers
  for (let y = 2; y < H - 3; y++)
    for (let x = 2; x < W - 2; x++) {
      if (t(x, y) !== GRASS || t(x, y + 2) !== GRASS || near(x, y, DIRT, 2) || near(x, y, COBBLE, 2) || near(x, y, BANK, 3)) continue;
      const h = hash(x, y, 13);
      if (calm) {
        // short single blades and a rare tuft or flower, all low contrast
        if (h < 0.018) {
          put(x, y, h < 0.006 ? THAI_GREEN.tip : THAI_GREEN.blade);
          put(x, y + 1, THAI_GREEN.blade);
        } else if (h < 0.0205) {
          put(x - 1, y, THAI_GREEN.blade);
          put(x + 1, y, THAI_GREEN.blade);
          put(x, y - 1, THAI_GREEN.tip);
          put(x, y, THAI_GREEN.blade);
        } else if (h < 0.0212) {
          put(x, y, ['#fbf3e0', '#f6dd7a', '#f6a8c0'][Math.floor(hash(x, y, 14) * 3)]);
        }
        continue;
      }
      if (h < 0.008) {
        put(x, y, R.grass[3]);
        put(x - 1, y + 1, R.grass[2]);
        put(x + 1, y + 1, R.grass[2]);
        put(x, y + 1, R.grass[3]);
        put(x - 1, y + 2, R.grass[0]);
        put(x, y + 2, R.grass[0]);
        put(x + 1, y + 2, R.grass[0]);
      } else if (h < 0.0102) {
        const f = ['#fbf3e0', '#f6dd7a', '#f6a8c0', '#a86cbc'][Math.floor(hash(x, y, 14) * 4)];
        put(x, y, f);
        put(x, y + 1, R.grass[0]);
      }
    }
  // pebbles on the path
  for (let y = 0; y < H - 1; y++)
    for (let x = 0; x < W; x++)
      if (t(x, y) === DIRT && t(x, y + 1) === DIRT && t(x, y - 2) === DIRT && hash(x, y, 21) < 0.012) {
        put(x, y, R.dirt[3]);
        put(x, y + 1, R.dirt[0]);
      }
  g.c.putImageData(img, 0, 0);
  return g.cv;
}

// ---------- props ----------

export function house() {
  const s = new Pix(86, 80);
  const o = 2;
  const { teak, roof, gold, cream } = R;
  s.r(o + 8, o + 62, 64, 10, '#3a2a1c'); // the dark space under a raised house
  for (const px of [11, 25, 53, 67]) {
    s.r(o + px, o + 62, 3, 10, teak[1]);
    s.r(o + px, o + 62, 1, 10, teak[2]);
    s.r(o + px + 2, o + 62, 1, 10, teak[0]);
  }
  for (let i = 0; i < 3; i++) {
    s.r(o + 33, o + 62 + i * 3, 14, 3, teak[2]);
    s.r(o + 33, o + 62 + i * 3, 14, 1, teak[3]);
    s.r(o + 33, o + 64 + i * 3, 14, 1, teak[0]);
  }
  s.r(o + 6, o + 58, 68, 4, teak[1]);
  s.r(o + 6, o + 58, 68, 1, teak[3]);
  s.r(o + 6, o + 61, 68, 1, teak[0]);
  for (let y = 40; y < 58; y++)
    for (let x = 8; x < 72; x++) {
      const k = (x - 8) % 5;
      s.p(o + x, o + y, k === 0 ? teak[0] : k === 1 ? teak[2] : teak[1]);
    }
  s.r(o + 8, o + 40, 64, 2, teak[0]);
  for (const wx of [14, 54]) {
    s.r(o + wx, o + 44, 12, 10, cream[2]);
    s.r(o + wx, o + 44, 12, 1, cream[3]);
    s.r(o + wx + 1, o + 45, 10, 8, '#22303c');
    s.r(o + wx + 5, o + 45, 1, 8, cream[1]);
    s.p(o + wx + 2, o + 46, '#6d8fa8');
    s.p(o + wx + 3, o + 46, '#6d8fa8');
    s.p(o + wx + 2, o + 47, '#6d8fa8');
    s.r(o + wx - 3, o + 44, 3, 10, teak[2]);
    s.r(o + wx - 3, o + 44, 1, 10, teak[3]);
    s.r(o + wx + 12, o + 44, 3, 10, teak[2]);
    s.r(o + wx + 14, o + 44, 1, 10, teak[0]);
    s.r(o + wx - 1, o + 54, 14, 2, teak[0]);
    for (let i = 0; i < 6; i++) s.p(o + wx + i * 2, o + 53, i % 2 ? R.pink[2] : gold[3]);
  }
  s.r(o + 33, o + 43, 14, 15, gold[1]);
  s.r(o + 33, o + 43, 14, 1, gold[3]);
  s.r(o + 34, o + 45, 12, 13, teak[2]);
  s.r(o + 34, o + 45, 1, 13, teak[3]);
  s.r(o + 40, o + 45, 1, 13, teak[0]);
  s.p(o + 38, o + 51, gold[3]);
  s.p(o + 42, o + 51, gold[3]);
  // roof: a tiered Thai gable, lit from the left
  const cx = 40;
  const half = (y: number) => 3 + (y - 2) * 0.9 + (y > 24 ? 4 : 0);
  for (let y = 2; y <= 40; y++) {
    const hw = half(y);
    const inner = hw * 0.5 - 2;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      if (x < 0 || x > 80) continue;
      const dx = x - cx;
      const ad = Math.abs(dx);
      let col: string;
      if (y >= 37) col = y === 37 ? gold[2] : y === 40 ? roof[0] : roof[1];
      else if (ad < inner && y > 9) {
        if (ad > inner - 1.5) col = gold[2];
        else {
          const ang = Math.atan2(37 - y, dx);
          col = Math.floor((ang * 9) / Math.PI) % 2 ? teak[2] : teak[1];
          if (37 - y < 4 && ad < 4) col = gold[2];
        }
      } else {
        const rr = dx < 0 ? [roof[1], roof[2], roof[3]] : [roof[0], roof[1], roof[2]];
        if (ad > hw - 1.2) col = gold[1];
        else if (ad < inner + 1.3 && y > 9) col = gold[3];
        else if (y === 25) col = gold[2];
        else if (y === 26) col = rr[0];
        else col = y % 4 === 0 || (x + (y >> 2) * 2) % 4 === 0 ? rr[0] : y % 4 === 1 ? rr[2] : rr[1];
      }
      s.p(o + x, o + y, col);
    }
  }
  // gold finials (ngao) at the peak and the eave ends
  s.r(o + cx, o, 1, 3, gold[2]);
  s.p(o + cx, o, gold[3]);
  s.p(o + cx + 1, o, gold[2]);
  for (const [x, y] of [[0, 34], [80, 34], [Math.round(cx - half(24)) - 1, 21], [Math.round(cx + half(24)) + 1, 21]]) {
    s.r(o + x, o + y, 1, 4, gold[2]);
    s.p(o + x, o + y, gold[3]);
  }
  return s.outline();
}

export function spiritHouse() {
  const s = new Pix(24, 38);
  const o = 1;
  const { teak, roof, gold, cream } = R;
  s.r(o + 8, o + 20, 5, 14, cream[2]);
  s.r(o + 8, o + 20, 1, 14, cream[3]);
  s.r(o + 12, o + 20, 1, 14, cream[0]);
  s.r(o + 6, o + 33, 9, 2, cream[1]);
  s.r(o + 2, o + 17, 17, 3, teak[2]);
  s.r(o + 2, o + 17, 17, 1, teak[3]);
  s.r(o + 2, o + 19, 17, 1, teak[0]);
  s.r(o + 5, o + 9, 11, 8, cream[2]);
  s.r(o + 5, o + 9, 1, 8, cream[3]);
  s.r(o + 15, o + 9, 1, 8, cream[0]);
  s.r(o + 5, o + 9, 11, 1, gold[2]);
  s.r(o + 9, o + 12, 3, 5, '#3a2020');
  s.p(o + 10, o + 11, gold[3]);
  for (let y = 3; y <= 9; y++) {
    const hw = (y - 2) * 1.1 + 1;
    for (let x = Math.ceil(10.5 - hw); x <= Math.floor(10.5 + hw); x++) {
      const left = x < 10.5;
      const edge = Math.abs(x - 10.5) > hw - 1;
      s.p(o + x, o + y, edge ? gold[2] : y % 3 === 0 ? roof[0] : left ? roof[2] : roof[1]);
    }
  }
  s.r(o + 10, o, 1, 3, gold[2]);
  s.p(o + 10, o, gold[3]);
  // offerings: garlands and the famous red drinks with straws
  s.p(o + 4, o + 16, R.pink[3]);
  s.p(o + 6, o + 16, gold[3]);
  s.p(o + 15, o + 16, R.pink[2]);
  s.r(o + 3, o + 15, 1, 2, '#d23c3c');
  s.p(o + 3, o + 14, '#fbf3e0');
  s.r(o + 17, o + 15, 1, 2, '#d23c3c');
  s.p(o + 17, o + 14, '#fbf3e0');
  return s.outline();
}

export function mangoTree(fruit = true, seed = 11) {
  const s = new Pix(48, 56);
  const { teak } = R;
  for (let y = 30; y < 53; y++) {
    const flare = y > 49 ? 2 : 0;
    for (let x = 20 - flare; x <= 25 + flare; x++) s.p(x, y, x < 22 ? teak[2] : x > 24 ? teak[0] : teak[1]);
  }
  s.blob(
    [
      [24, 19, 14],
      [13, 26, 10],
      [35, 26, 10],
      [24, 10, 10],
      [16, 13, 8],
      [32, 13, 8],
    ],
    R.leaf,
    seed,
  );
  if (fruit) for (const [x, y] of [
    [14, 29],
    [31, 31],
    [25, 27],
    [36, 22],
  ]) {
    s.r(x, y, 2, 3, '#e8a63a');
    s.p(x, y, R.gold[3]);
    s.p(x + 1, y + 2, '#a8581e');
  }
  return s.outline();
}

export function bananaPlant() {
  const s = new Pix(36, 46);
  const L = R.leaf;
  for (let y = 20; y < 44; y++) for (let x = 16; x <= 18; x++) s.p(x, y, x === 16 ? L[3] : x === 18 ? L[1] : L[2]);
  const leaf = (a: number, len: number, droop: number, ramp: readonly string[]) => {
    const pts: [number, number, number][] = [];
    for (let k = 0; k <= 1; k += 0.02) {
      const x = 17 + Math.cos(a) * k * len;
      const y = 20 + Math.sin(a) * k * len + droop * k * k * 9;
      pts.push([x, y, 2.6 * Math.sin(Math.PI * Math.min(1, k * 1.15)) + 0.4]);
    }
    const disc = (cx: number, cy: number, r: number, col: string) => {
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) s.p(x, y, col);
    };
    for (const [x, y, w] of pts) disc(x, y - 1, w, ramp[3]);
    for (const [x, y, w] of pts) disc(x, y, w, ramp[2]);
    for (const [x, y] of pts) s.p(x, y, ramp[1]);
  };
  const back = [L[0], L[0], L[1], L[2]];
  leaf(-2.15, 16, 1.6, back);
  leaf(-0.95, 16, 1.6, back);
  leaf(-2.6, 17, 2.4, L);
  leaf(-0.55, 17, 2.4, L);
  leaf(-1.65, 17, 0.6, L);
  s.r(18, 23, 3, 4, R.bamboo[2]);
  s.r(18, 23, 1, 4, R.bamboo[3]);
  s.r(19, 27, 2, 3, R.plum[1]);
  return s.outline();
}

export function bush(seed: number) {
  const s = new Pix(24, 16);
  s.blob(
    [
      [8, 9, 6],
      [15, 9, 6],
      [12, 6, 5],
    ],
    R.leaf,
    seed,
  );
  for (const [x, y] of [
    [6, 6],
    [14, 5],
    [17, 10],
    [10, 10],
  ]) {
    s.r(x, y, 2, 2, '#fbf3e0');
    s.p(x + 1, y + 1, R.gold[3]);
  }
  return s.outline();
}

/** The colours of Lanna paper lanterns (khom), as sold in Chiang Mai: red-orange, leaf green,
 *  pink, yellow, orange and white. */
export const LANNA: Ramp[] = [
  ['#7e2a1a', '#b9472f', '#e06a4c', '#f59a7c'],
  ['#4b7424', '#78a83a', '#a3d264', '#cdeb98'],
  ['#9a3f63', '#cf6b8c', '#ee9cb4', '#f9cbd8'],
  ['#9a6a10', '#d29a1e', '#f2c33e', '#fbe07c'],
  ['#8a3f12', '#c8641e', '#f0923a', '#ffc27a'],
  R.cream,
];
const SILVER = ['#8d877a', '#b7b0a1', '#dcd6c8', '#f4f1ea'];
const lannaCache = new Map<string, HTMLCanvasElement>();

/** A Chiang Mai (Lanna) hanging lantern, drawn from real ones: a pointed crown with a tall
 *  centre spire, a silvery faceted shoulder, an eight-sided paper body edged in gold with a
 *  white flower diamond, a gold collar, and long cut-paper tails in strips with little V
 *  notches. 14 x 34 with its outline; `short` gives stubby tails (14 x 26) for posts.
 *  `k` picks the colour from LANNA. */
export function lannaLantern(k = 0, short = false) {
  const key = `${k}:${short}`;
  const hit = lannaCache.get(key);
  if (hit) return hit;
  const s = new Pix(14, short ? 26 : 34);
  const col = LANNA[k % LANNA.length];
  const tr = k % LANNA.length === 3 ? SILVER : R.gold; // gold edging (silver on yellow paper)
  const W = '#fffaf0';
  const P = (x: number, y: number, c: string) => s.p(1 + x, 1 + y, c);
  const row = (y: number, x0: number, x1: number, f: (x: number) => string) => {
    for (let x = x0; x <= x1; x++) P(x, y, f(x));
  };
  const shade = (x: number, mid = col[2]) => (x <= 2 ? col[3] : x >= 9 ? col[1] : mid);
  // the crown: a tall spire in the middle, a smaller point each side
  row(0, 5, 6, (x) => (x === 5 ? tr[3] : tr[2]));
  row(1, 5, 6, (x) => (x === 5 ? col[3] : col[2]));
  row(2, 4, 7, (x) => (x < 6 ? col[3] : col[2]));
  P(1, 2, tr[3]);
  P(10, 2, tr[2]);
  row(3, 4, 7, (x) => (x < 6 ? col[3] : col[2]));
  row(3, 1, 2, (x) => (x === 1 ? col[3] : col[2]));
  row(3, 9, 10, (x) => (x === 9 ? col[2] : col[1]));
  row(4, 1, 10, (x) => shade(x));
  // gold rim, the silvery shoulder, gold rim
  row(5, 0, 11, (x) => (x % 2 ? tr[2] : tr[3]));
  row(6, 0, 11, (x) => (x === 3 || x === 8 ? tr[2] : x < 3 ? SILVER[3] : x > 8 ? SILVER[1] : SILVER[2]));
  row(7, 0, 11, (x) => (x === 3 || x === 8 ? tr[2] : x < 3 ? SILVER[2] : x > 8 ? SILVER[0] : SILVER[1]));
  row(8, 0, 11, (x) => (x % 2 ? tr[3] : tr[2]));
  // the body: flat paper facets with gold edges between them
  for (let y = 9; y <= 14; y++) row(y, 0, 11, (x) => (x === 3 || x === 8 ? tr[2] : shade(x)));
  // a white flower diamond on the front facet, a little one on each side facet
  P(5, 10, W);
  P(6, 10, W);
  P(4, 11, W);
  P(7, 11, W);
  P(5, 11, tr[3]);
  P(6, 11, tr[3]);
  P(4, 12, W);
  P(7, 12, W);
  P(5, 12, tr[3]);
  P(6, 12, tr[3]);
  P(5, 13, W);
  P(6, 13, W);
  P(1, 11, W);
  P(1, 12, W);
  P(10, 11, col[3]);
  P(10, 12, col[3]);
  row(15, 0, 11, (x) => (x % 2 ? tr[3] : tr[2]));
  // the lower facets narrowing to the gold collar
  row(16, 1, 10, (x) => (x === 3 || x === 8 ? tr[2] : x < 3 ? col[2] : x > 8 ? col[0] : col[1]));
  row(17, 3, 8, (x) => (x === 3 ? col[2] : col[1]));
  row(18, 4, 7, () => tr[2]);
  // the cut-paper tails: strips with a little V cut every few rows, pointed at the end
  const top = 19;
  const strips: [number, number][] = short
    ? [
        [1, 4],
        [4, 6],
        [6, 6],
        [9, 4],
      ]
    : [
        [1, 11],
        [4, 14],
        [6, 13],
        [9, 10],
      ];
  for (const [x0, len] of strips)
    for (let i = 0; i < len; i++) {
      const y = top + i;
      // the outer strips tuck in under the collar, then fan out
      const x = i < 2 && (x0 === 1 || x0 === 9) ? x0 + (x0 === 1 ? 1 : -1) : x0;
      if (i === len - 1) {
        P(x + (x < 6 ? 1 : 0), y, col[2]); // the pointed tip
        continue;
      }
      P(x, y, x < 6 ? col[3] : col[2]);
      P(x + 1, y, x < 6 ? col[2] : col[1]);
      if (i % 3 === 2) P(x + ((i / 3) % 2 ? 1 : 0), y, col[0]); // a V cut in the paper
    }
  const cv = s.outline();
  lannaCache.set(key, cv);
  return cv;
}

/** A little Lanna lantern for pictures and walls, where the big one won't fit (9 x 16). */
export function lannaLanternSmall(k = 0) {
  const key = `s${k}`;
  const hit = lannaCache.get(key);
  if (hit) return hit;
  const s = new Pix(9, 16);
  const col = LANNA[k % LANNA.length];
  const tr = k % LANNA.length === 3 ? SILVER : R.gold;
  const P = (x: number, y: number, c: string) => s.p(1 + x, 1 + y, c);
  P(3, 0, tr[3]); // the crown: a spire and two points
  P(1, 1, tr[2]);
  P(3, 1, col[3]);
  P(5, 1, tr[2]);
  for (let x = 1; x <= 5; x++) P(x, 2, SILVER[x < 3 ? 3 : 2]);
  for (let x = 0; x <= 6; x++) P(x, 3, tr[2]);
  for (let y = 4; y <= 6; y++) for (let x = 0; x <= 6; x++) P(x, y, x === 0 ? col[3] : x === 6 ? col[1] : col[2]);
  P(3, 5, '#fffaf0'); // the flower on the front
  P(2, 5, col[1]);
  P(4, 5, col[1]);
  for (let x = 0; x <= 6; x++) P(x, 7, tr[3]);
  for (let x = 1; x <= 5; x++) P(x, 8, col[1]);
  for (let x = 2; x <= 4; x++) P(x, 9, tr[2]);
  for (const [x, len] of [
    [1, 3],
    [3, 4],
    [5, 3],
  ])
    for (let i = 0; i < len; i++) P(x, 10 + i, i % 2 ? col[1] : col[3]);
  const cv = s.outline();
  lannaCache.set(key, cv);
  return cv;
}

/** A street torch: a bamboo pole bound with rope, a teak cup on top and a live flame
 *  (14 x 40). Lights the streets, the dock and the festival field at dusk. */
export function lantern() {
  const s = new Pix(14, 40);
  const { teak, bamboo } = R;
  // the bamboo pole, with a node every few rows
  for (let y = 15; y <= 36; y++) {
    const node = (y - 15) % 7 === 6;
    s.p(6, y, node ? bamboo[1] : bamboo[3]);
    s.p(7, y, node ? bamboo[0] : bamboo[2]);
  }
  s.r(4, 36, 6, 2, '#8a8478'); // a stone at its foot
  s.r(4, 36, 6, 1, '#b5ae9e');
  // rope bindings
  for (const y of [15, 17, 24]) s.r(5, y, 4, 1, y === 24 ? '#c9a46a' : '#a7803e');
  // the teak cup that holds the fire
  s.r(3, 11, 8, 1, R.gold[2]);
  s.r(3, 12, 8, 1, teak[2]);
  s.r(4, 13, 6, 1, teak[1]);
  s.r(5, 14, 4, 1, teak[0]);
  s.p(3, 12, teak[3]);
  // the flame: dark red outside, orange, yellow, a white-hot heart
  const flame: [number, number, number][] = [
    // [row, from, to]
    [0, 7, 7],
    [1, 6, 7],
    [2, 6, 8],
    [3, 5, 8],
    [4, 5, 9],
    [5, 4, 9],
    [6, 4, 9],
    [7, 3, 10],
    [8, 3, 10],
    [9, 3, 10],
    [10, 4, 9],
  ];
  for (const [y, x0, x1] of flame)
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === 0;
      const ring2 = x === x0 + 1 || x === x1 - 1 || y <= 2;
      const heart = y >= 6 && y <= 9 && x >= 6 && x <= 7;
      s.p(x, y, heart ? '#fff6c8' : edge ? '#d8432a' : ring2 ? '#f5862c' : '#ffd24a');
    }
  s.p(4, 2, '#f5862c'); // a lick of flame breaking away
  s.p(10, 4, '#ffd24a');
  return s.outline();
}

/** A Lanna lantern hanging from a little teak stand: in the Spirit Tree Plaza and indoors
 *  (22 x 40). */
export function lanternStand(k = 0) {
  const post = new Pix(22, 40);
  const { teak } = R;
  post.r(3, 2, 2, 35, teak[1]); // the post
  post.r(3, 2, 1, 35, teak[2]);
  post.r(3, 2, 14, 2, teak[1]); // the arm
  post.r(3, 2, 14, 1, teak[3]);
  post.r(16, 1, 2, 2, R.gold[2]); // a carved tip
  post.r(5, 4, 3, 1, teak[1]); // the brace
  post.r(4, 5, 2, 1, teak[1]);
  post.r(1, 36, 6, 2, teak[0]); // the foot
  post.r(14, 4, 1, 2, '#3a2618'); // the string
  const out = new Pix(22, 40);
  out.c.drawImage(post.outline(), 0, 0);
  out.c.drawImage(lannaLantern(k, true), 7, 5);
  return out.cv;
}

export function fence() {
  const s = new Pix(18, 14);
  const B = R.bamboo;
  for (const px of [1, 15]) for (let y = 1; y < 13; y++) {
    s.p(px, y, y % 4 === 0 ? B[0] : B[2]);
    s.p(px + 1, y, y % 4 === 0 ? B[0] : B[1]);
  }
  s.r(1, 1, 2, 1, B[3]);
  s.r(15, 1, 2, 1, B[3]);
  for (const ry of [4, 8]) {
    s.r(1, ry, 16, 1, B[3]);
    s.r(1, ry + 1, 16, 1, B[1]);
  }
  return s.outline();
}

export function boat() {
  const s = new Pix(46, 20);
  const { teak } = R;
  const fruit = ['#e8a63a', '#d23c3c', R.plum[1], '#7cb85a', R.gold[3]];
  for (let x = 9; x < 34; x += 3) {
    const f = fruit[Math.floor(hash(x, 1, 30) * fruit.length)];
    const y = 8 + Math.floor(hash(x, 2, 30) * 2);
    s.r(x, y, 3, 2, f);
    s.p(x, y, '#fff3d0');
  }
  // the vendor in a ngob hat
  s.r(35, 7, 5, 4, R.blue[2]);
  s.r(35, 7, 1, 4, R.blue[3]);
  for (let y = 2; y < 7; y++) {
    const hw = (y - 1) * 0.9;
    for (let x = Math.ceil(37.5 - hw); x <= Math.floor(37.5 + hw); x++) s.p(x, y, x < 37.5 ? R.gold[3] : R.gold[2]);
  }
  for (let x = 1; x < 45; x++) {
    const lift = x < 7 ? (7 - x) * 0.7 : x > 38 ? (x - 38) * 0.7 : 0;
    const top = Math.round(11 - lift);
    const bot = Math.round(17 - lift * 0.9);
    for (let y = top; y <= bot; y++) s.p(x, y, y === top ? teak[3] : y === top + 1 ? teak[2] : y > bot - 2 ? teak[0] : teak[1]);
  }
  return s.outline();
}

export function lily(flower: boolean) {
  const s = new Pix(10, 7);
  for (let y = 1; y < 6; y++)
    for (let x = 1; x < 9; x++) {
      if (((x - 4.5) / 4) ** 2 + ((y - 3) / 2.3) ** 2 > 1) continue;
      if (x >= 5 && x <= 6 && y <= 2) continue; // the notch
      s.p(x, y, y < 3 ? R.grass[3] : y > 4 ? R.grass[0] : R.grass[2]);
    }
  if (flower) {
    s.r(3, 1, 2, 2, R.pink[3]);
    s.p(4, 2, R.pink[1]);
  }
  return s.outline('#163a2a');
}

export function sign() {
  const s = new Pix(20, 22);
  const { teak } = R;
  s.r(4, 10, 2, 11, teak[1]);
  s.r(14, 10, 2, 11, teak[1]);
  s.r(1, 1, 18, 11, teak[2]);
  s.r(1, 1, 18, 1, teak[3]);
  s.r(1, 11, 18, 1, teak[0]);
  s.r(3, 3, 14, 7, teak[3]);
  s.r(5, 5, 4, 3, R.roof[2]); // a little lantern painted on the board
  s.r(10, 5, 5, 1, teak[1]);
  s.r(10, 7, 4, 1, teak[1]);
  return s.outline();
}

export function crate() {
  const s = new Pix(18, 14);
  const { teak } = R;
  for (let x = 1; x < 17; x += 3) {
    s.r(x, 2, 2, 2, '#e8a63a');
    s.p(x, 2, R.gold[3]);
  }
  s.r(1, 4, 16, 9, teak[2]);
  s.r(1, 4, 16, 1, teak[3]);
  s.r(1, 8, 16, 1, teak[0]);
  s.r(1, 12, 16, 1, teak[0]);
  return s.outline();
}

// ---------- people (chibi, about 2.5 heads tall) ----------

export type PersonKind = 'traveller' | 'auntie' | 'malee' | 'sam' | 'backpacker' | 'greeter';
const UNIFORM: Ramp = ['#16404a', '#1f5c66', '#2f7f86', '#5fb0b0']; // the check-in officers' teal uniform
const NAVY = '#1e2a44';
const LIGHT_HAIR: Ramp = ['#4a2e1a', '#7a4e2c', '#a0703e', '#c8955a'];

export function person(kind: PersonKind) {
  const s = new Pix(18, 29);
  const o = 1;
  const { skin, gold } = R;
  const officer = kind === 'malee' || kind === 'sam';
  const hair = kind === 'sam' || kind === 'backpacker' ? LIGHT_HAIR : R.hair;
  const greeter = kind === 'greeter'; // in chud thai: silk top, gold sabai sash, long pha sin
  const top = officer ? UNIFORM : kind === 'traveller' ? R.blue : kind === 'backpacker' ? R.roof : greeter ? R.plum : R.pink;
  // legs / skirt
  if (kind === 'traveller' || kind === 'backpacker') {
    s.r(o + 5, o + 20, 7, 3, R.khaki[1]);
    s.r(o + 5, o + 20, 2, 3, R.khaki[2]);
    s.r(o + 5, o + 23, 2, 2, skin[2]);
    s.r(o + 10, o + 23, 2, 2, skin[1]);
  } else if (kind === 'auntie') {
    for (let y = 20; y < 25; y++) s.r(o + 5, o + y, 7, 1, y === 22 ? gold[2] : y % 2 ? R.plum[1] : R.plum[2]);
    s.r(o + 11, o + 20, 1, 5, R.plum[0]);
  } else if (greeter) {
    for (let y = 20; y < 26; y++) s.r(o + 4, o + y, 9, 1, y >= 24 ? gold[2] : y % 2 ? R.gold[1] : '#a0581e'); // a long silk pha sin with a gold hem
    s.r(o + 4, o + 20, 1, 6, '#7a3e14');
    s.p(o + 8, o + 21, gold[3]);
  } else {
    s.r(o + 5, o + 20, 7, 5, NAVY);
    s.r(o + 5, o + 20, 1, 5, '#2c3c5c');
    if (kind === 'sam') s.r(o + 8, o + 21, 1, 4, '#141c30');
  }
  s.r(o + 5, o + 25, 2, 1, '#3a2620');
  s.r(o + 10, o + 25, 2, 1, '#3a2620');
  // body and arms
  s.r(o + 4, o + 14, 9, 6, top[1]);
  s.r(o + 4, o + 14, 2, 6, top[2]);
  s.r(o + 12, o + 14, 1, 6, top[0]);
  s.r(o + 7, o + 14, 3, 1, officer ? '#f5f0e0' : skin[2]);
  s.r(o + 3, o + 15, 1, 4, top[1]);
  s.r(o + 13, o + 15, 1, 4, top[0]);
  s.p(o + 3, o + 19, skin[2]);
  s.p(o + 13, o + 19, skin[1]);
  if (kind === 'traveller' || kind === 'backpacker') {
    s.r(o + 5, o + 14, 1, 6, R.teak[1]);
    s.r(o + 11, o + 14, 1, 6, R.teak[1]);
  }
  if (greeter) {
    for (let k = 0; k < 7; k++) s.p(o + 4 + k, o + 14 + k, k % 2 ? gold[2] : gold[3]); // the sabai sash over one shoulder
    for (let k = 0; k < 6; k++) s.p(o + 5 + k, o + 14 + k, gold[1]);
    s.r(o + 3, o + 15, 1, 4, skin[2]); // a bare shoulder and arm, as with a sabai
  }
  if (officer) {
    s.r(o + 3, o + 14, 2, 1, gold[2]); // shoulder boards
    s.r(o + 12, o + 14, 2, 1, gold[2]);
    for (const by of [15, 17, 19]) s.p(o + 8, o + by, gold[3]); // buttons
    s.p(o + 5, o + 16, gold[2]); // name badge
    s.p(o + 6, o + 16, '#f5f0e0');
  }
  // head
  const longHair = kind === 'malee';
  for (let y = 3; y <= 13; y++)
    for (let x = 2; x <= 14; x++) {
      if ((x === 2 || x === 14) && (y === 3 || y === 13)) continue;
      const isHair = y <= 6 || ((x <= 3 || x >= 13) && y <= (longHair ? 13 : 10));
      const c = isHair ? (x < 7 && y < 6 ? hair[2] : hair[1]) : x === 13 || y === 13 ? skin[1] : skin[2];
      s.p(o + x, o + y, c);
    }
  if (longHair) {
    s.r(o + 2, o + 14, 2, 4, hair[1]); // hair falls over the shoulders
    s.r(o + 13, o + 14, 2, 4, hair[0]);
  }
  s.r(o + 6, o + 7, 4, 1, skin[3]);
  for (const ex of [5, 10]) {
    s.r(o + ex, o + 9, 1, 2, '#20151a');
    s.p(o + ex, o + 9, '#5a4a6a');
  }
  s.p(o + 4, o + 11, '#e98a8a');
  s.p(o + 11, o + 11, '#e98a8a');
  s.p(o + 7, o + 12, skin[0]);
  s.p(o + 8, o + 12, skin[0]);
  // hats and hair pieces
  if (kind === 'traveller') {
    for (let x = 0; x <= 16; x++) s.p(o + x, o + 5, x < 8 ? gold[3] : gold[2]);
    for (let x = 1; x <= 15; x++) s.p(o + x, o + 6, gold[1]);
    s.r(o + 4, o + 1, 9, 4, gold[2]);
    s.r(o + 4, o + 1, 4, 1, gold[3]);
    s.r(o + 4, o + 4, 9, 1, R.roof[1]);
  } else if (kind === 'auntie') {
    s.r(o + 6, o, 5, 3, hair[1]);
    s.r(o + 6, o, 2, 1, hair[3]);
    s.p(o + 11, o + 2, R.pink[3]); // a flower in her bun
  } else if (kind === 'sam') {
    s.r(o + 2, o + 1, 13, 4, NAVY); // peaked cap
    s.r(o + 2, o + 1, 5, 1, '#3a4c70');
    s.r(o + 2, o + 5, 13, 1, '#10172a');
    s.r(o + 7, o + 2, 3, 2, gold[2]);
    s.p(o + 7, o + 2, gold[3]);
  } else if (kind === 'malee') {
    s.r(o + 9, o + 3, 3, 1, gold[2]); // a gold hairpin
    s.p(o + 11, o + 3, gold[3]);
  } else if (greeter) {
    s.r(o + 5, o, 7, 3, hair[1]); // a neat bun with a gold pin and jasmine
    s.r(o + 5, o, 3, 1, hair[3]);
    s.r(o + 4, o + 2, 9, 1, gold[2]);
    s.p(o + 12, o + 1, '#fbf3e0');
    s.p(o + 12, o + 2, '#fbf3e0');
    s.p(o + 13, o + 2, '#fbf3e0');
  } else {
    s.r(o + 4, o + 1, 9, 3, R.blue[1]); // backpacker's cap
    s.r(o + 4, o + 1, 3, 1, R.blue[2]);
    s.r(o + 9, o + 4, 6, 1, R.blue[0]);
  }
  return s.outline();
}

/** The head of a person sprite, scaled up for the dialogue box portrait. */
export function portrait(img: HTMLCanvasElement, size = 64) {
  const s = new Pix(size, size);
  s.c.drawImage(img, 0, 0, 18, 18, 0, 0, size, size);
  return s.cv;
}

// ---------- the scene ----------

export type Thing = { img: HTMLCanvasElement; x: number; y: number; foot: number; shadow?: [number, number]; bob?: number };

export const things: Thing[] = [];
/** Place a sprite by the middle of its feet (x) and the ground line (foot). */
export function put(img: HTMLCanvasElement, x: number, foot: number, opts: Partial<Thing> = {}) {
  things.push({ img, x: Math.round(x - img.width / 2), y: foot - img.height, foot, ...opts });
}

export const glows: [number, number][] = [];

export function layout() {
  const f = fence();
  for (const x of [26, 44, 62, 80, 98, 116]) put(f, x, 114);
  for (const x of [204, 222, 240, 258, 276, 294]) put(f, x, 114);
  put(house(), 160, 80, { shadow: [36, 3] });
  put(spiritHouse(), 102, 84, { shadow: [7, 2] });
  put(mangoTree(), 54, 80, { shadow: [16, 4] });
  put(bananaPlant(), 236, 86, { shadow: [9, 3] });
  put(bush(3), 20, 104, { shadow: [9, 2] });
  put(bush(7), 216, 108, { shadow: [9, 2] });
  put(bush(9), 292, 64, { shadow: [9, 2] });
  put(bush(5), 270, 182, { shadow: [9, 2] });
  const lamp = lantern();
  for (const [x, y] of [
    [143, 117],
    [177, 117],
    [143, 160],
    [177, 160],
  ]) {
    put(lamp, x, y, { shadow: [4, 1] });
    glows.push([x, y - 26]);
  }
  put(sign(), 112, 176, { shadow: [7, 2] });
  put(crate(), 214, 182, { shadow: [8, 2] });
  put(crate(), 226, 186, { shadow: [8, 2] });
  put(lily(true), 60, 138);
  put(lily(false), 72, 145);
  put(lily(false), 112, 140);
  put(lily(true), 290, 146);
  put(boat(), 252, 146, { bob: 0.6 });
  put(person('auntie'), 151, 110, { shadow: [6, 2], bob: 1 });
  put(person('traveller'), 169, 110, { shadow: [6, 2], bob: 1.3 });
}

export function bridge() {
  const s = new Pix(30, 48);
  const { teak } = R;
  for (let y = 0; y < 48; y++) {
    const k = y % 4;
    for (let x = 3; x < 27; x++) s.p(x, y, k === 0 ? teak[0] : k === 1 ? teak[3] : (x + y * 3) % 11 === 0 ? teak[1] : teak[2]);
  }
  for (const x of [1, 27]) {
    s.r(x, 0, 2, 48, teak[1]);
    s.r(x, 0, 1, 48, teak[2]);
  }
  return s.outline();
}


let laidOut = false;
/** Builds the patch of town once (terrain, ground, props). */
export function ensurePatch() {
  if (laidOut) return;
  laidOut = true;
  buildTerrain();
  layout();
}

/** A still picture of the patch of town (no people), for story scenes. */
export function townPicture(): HTMLCanvasElement {
  ensurePatch();
  const p = new Pix(W, H);
  p.c.drawImage(drawGround(true), 0, 0);
  p.c.drawImage(bridge(), 145, 112);
  for (const th of [...things].sort((a, b) => a.foot - b.foot)) {
    if (th.bob === 1 || th.bob === 1.3) continue; // leave the people out
    p.c.drawImage(th.img, th.x, th.y);
  }
  return p.cv;
}

// ---------- the sky: the Sky Ferry, clouds and a floating island ----------

const CLOUD: Ramp = ['#c4d6e6', '#e2ecf4', '#f5f9fc', '#ffffff'];

/** The Sky Ferry: a striped balloon over a Thai boat with a little sala on deck. */
export function skyFerry(frame: number) {
  const s = new Pix(96, 64);
  const { teak, roof, gold, cream } = R;
  // balloon: lengthwise red and cream bands, lit from the top left
  const cx = 50;
  const cy = 17;
  const rx = 34;
  const ry = 14;
  for (let y = cy - ry; y <= cy + ry; y++)
    for (let x = cx - rx; x <= cx + rx; x++) {
      const lx = (x - cx) / rx;
      const ly = (y - cy) / ry;
      if (lx * lx + ly * ly > 1) continue;
      const band = Math.floor((y - cy + ry) / 5) % 2 === 0 ? roof : cream;
      const light = -(lx * 0.45 + ly * 0.9);
      const i = light > 0.55 ? 3 : light > -0.05 ? 2 : light > -0.6 ? 1 : 0;
      s.p(x, y, band[i]);
    }
  s.r(cx + rx - 2, cy - 4, 3, 9, gold[2]); // gold nose cap
  s.p(cx + rx - 2, cy - 4, gold[3]);
  // tail fins and the propeller
  for (const [fy, h] of [
    [cy - 12, 8],
    [cy + 5, 8],
  ])
    for (let i = 0; i < 7; i++) s.r(cx - rx - 6 + i, fy + (fy < cy ? 7 - i : 0), 1, h - (fy < cy ? 7 - i : 0) + (fy < cy ? 0 : -i), i < 2 ? gold[2] : roof[1]);
  const spin = frame % 2;
  s.r(cx - rx - 9, spin ? cy - 6 : cy - 1, 2, spin ? 13 : 3, teak[0]);
  s.r(cx - rx - 7, cy - 1, 3, 3, gold[1]);
  // ropes
  for (const dx of [-20, -8, 8, 20]) for (let y = cy + ry - 2; y < 44; y++) s.p(cx + dx + Math.round(((y - cy - ry) / 14) * Math.sign(dx) * -2), y, teak[0]);
  // the sala on deck: red roof with gold tips, cream posts
  for (let y = 34; y < 41; y++) {
    const hw = 6 + (y - 34) * 1.6;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) s.p(x, y, Math.abs(x - cx) > hw - 1 ? gold[2] : x < cx ? roof[2] : roof[1]);
  }
  s.r(cx, 31, 1, 3, gold[2]);
  s.p(cx, 31, gold[3]);
  for (const px of [cx - 14, cx - 5, cx + 4, cx + 13]) s.r(px, 41, 2, 6, cream[2]);
  s.r(cx - 15, 41, 31, 1, teak[0]);
  // the boat
  for (let x = 12; x < 90; x++) {
    const lift = x < 22 ? (22 - x) * 0.5 : x > 80 ? (x - 80) * 0.5 : 0;
    const top = Math.round(47 - lift);
    const bot = Math.round(56 - lift * 0.7);
    for (let y = top; y <= bot; y++) s.p(x, y, y === top ? teak[3] : y === top + 1 ? teak[2] : y === top + 4 ? gold[2] : y > bot - 2 ? teak[0] : teak[1]);
  }
  // little round windows
  for (const wx of [30, 42, 58, 70]) {
    s.r(wx, 50, 3, 2, '#22303c');
    s.p(wx, 50, '#9fd0f0');
  }
  return s.outline();
}

/** A soft cloud. */
export function cloud(seed: number, big = false) {
  const k = big ? 1.5 : 1;
  const s = new Pix(Math.round(52 * k), Math.round(22 * k));
  const r = (n: number) => Math.round(n * k);
  s.blob(
    [
      [r(14), r(14), r(7)],
      [r(26), r(10), r(9)],
      [r(38), r(13), r(7)],
      [r(20), r(15), r(6)],
      [r(32), r(15), r(6)],
    ],
    CLOUD,
    seed,
  );
  return s.outline('#9fbad0');
}

/** A small island floating in the sky, with a spirit house and trees on top. */
export function floatingIsland() {
  const s = new Pix(120, 96);
  const cx = 60;
  // the rock underneath, narrowing to a point
  for (let y = 34; y < 92; y++) {
    const hw = 54 * (1 - ((y - 34) / 58) ** 0.8);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
      const dx = (x - cx) / Math.max(1, hw);
      const band = Math.floor((y + Math.round(noise(x, y, 5, 31) * 4)) / 6) % 2;
      const i = dx < -0.5 ? 2 : dx > 0.45 ? 0 : band ? 1 : 2;
      s.p(x, y, R.dirt[i]);
    }
  }
  // the grassy top
  for (let y = 22; y < 40; y++)
    for (let x = 4; x < 116; x++) {
      if (((x - cx) / 56) ** 2 + ((y - 31) / 9) ** 2 > 1) continue;
      s.p(x, y, y > 37 ? THAI_GREEN.edge : hash(x, y, 33) < 0.05 ? THAI_GREEN.blade : THAI_GREEN.base);
    }
  // a little waterfall off the edge
  for (let y = 36; y < 92; y++) s.r(96, y, 3, 1, y % 3 === 0 ? R.water[3] : R.water[2]);
  s.c.drawImage(mangoTree(), 8, -18);
  s.c.drawImage(spiritHouse(), 64, 2);
  s.c.drawImage(bananaPlant(), 80, -10);
  return s.outline();
}

/** A warm, calm sky with a soft sun. */
export function drawSky(c: CanvasRenderingContext2D, w: number, h: number, sun: [number, number] = [262, 34]) {
  const bands = ['#5fa8dc', '#6fb2e0', '#82bde5', '#97c9ea', '#afd6ee', '#c8e2f0', '#e2ecec', '#f1ead6'];
  bands.forEach((b, i) => {
    c.fillStyle = b;
    c.fillRect(0, Math.floor((i * h) / bands.length), w, Math.ceil(h / bands.length) + 1);
  });
  for (const [r, col] of [
    [22, 'rgba(255,240,190,0.35)'],
    [15, 'rgba(255,244,205,0.6)'],
    [10, '#fff6d8'],
  ] as [number, string][]) {
    c.fillStyle = col;
    for (let y = -r; y <= r; y++) {
      const ww = Math.round(Math.sqrt(r * r - y * y));
      c.fillRect(sun[0] - ww, sun[1] + y, ww * 2, 1);
    }
  }
}

// ---------- the arrival hall (check-in) ----------

const PLASTER: Ramp = ['#c8b48e', '#e2d2ae', '#eee2c4', '#f8f0dc'];
const TILE: Ramp = ['#a8724c', '#c98f62', '#e6c8a0', '#f2dcbc']; // terracotta and cream floor

/** Sky bands and a cloud, for windows. */
function windowSky(s: Pix, x: number, y: number, w: number, h: number) {
  const bands = ['#6fb2e0', '#82bde5', '#97c9ea', '#afd6ee', '#c8e2f0'];
  for (let i = 0; i < h; i++) s.r(x, y + i, w, 1, bands[Math.min(bands.length - 1, Math.floor((i / h) * bands.length))]);
}

function hangingLantern(s: Pix, x: number, y: number, k = 0) {
  s.r(x, 0, 1, y, R.teak[0]);
  s.c.drawImage(lannaLanternSmall(k), x - 4, y - 1);
}

function counter(s: Pix, x: number, y: number, w: number, h: number) {
  const { teak, gold } = R;
  s.r(x, y, w, 3, teak[3]);
  s.r(x, y, w, 1, '#d8a070');
  s.r(x, y + 3, w, 1, gold[2]);
  for (let yy = y + 4; yy < y + h; yy++)
    for (let xx = x; xx < x + w; xx++) {
      const k = (xx - x) % 8;
      s.p(xx, yy, k === 0 ? teak[0] : k === 1 ? teak[2] : teak[1]);
    }
  s.r(x, y + h - 1, w, 1, teak[0]);
}

function plant(s: Pix, x: number, foot: number) {
  const pot = new Pix(14, 10);
  pot.r(1, 1, 12, 8, R.roof[1]);
  pot.r(1, 1, 12, 2, R.roof[2]);
  pot.r(1, 1, 3, 8, R.roof[2]);
  pot.r(1, 8, 12, 1, R.roof[0]);
  s.c.drawImage(bush(17), x - 12, foot - 22);
  s.c.drawImage(pot.outline(), x - 7, foot - 10);
}

/** A string of jasmine flowers with red rose beads (phuang malai), hanging in a swag. */
function garlandSwag(s: Pix, x0: number, x1: number, y: number) {
  for (let x = x0; x <= x1; x++) {
    const k = (x - x0) / (x1 - x0);
    const yy = Math.round(y + Math.sin(k * Math.PI * 3) ** 2 * 5);
    s.p(x, yy, x % 6 === 0 ? '#d23c3c' : x % 6 === 3 ? R.gold[3] : '#fbf3e0');
    s.p(x, yy + 1, '#cfc6b0');
  }
}
/** A round jasmine garland lying on the counter, with a red and green tassel. */
function garlandRing(s: Pix, cx: number, cy: number) {
  for (let a = 0; a < 24; a++) {
    const x = Math.round(cx + Math.cos((a / 24) * Math.PI * 2) * 4);
    const y = Math.round(cy + Math.sin((a / 24) * Math.PI * 2) * 2);
    s.p(x, y, a % 6 === 0 ? '#d23c3c' : '#fbf3e0');
  }
  s.r(cx, cy + 2, 1, 4, '#4c8a35');
  s.p(cx, cy + 6, '#d23c3c');
}
/** A red and gold welcome banner. */
function welcomeBanner(s: Pix, cx: number, y: number) {
  s.r(cx - 30, y, 60, 9, R.roof[1]);
  s.r(cx - 30, y, 60, 1, R.roof[3]);
  s.r(cx - 30, y + 8, 60, 1, R.roof[0]);
  s.r(cx - 28, y + 2, 56, 5, R.gold[2]);
  for (let x = cx - 26; x < cx + 26; x += 4) s.r(x, y + 3, 2, 3, x % 8 === 0 ? '#fbf3e0' : R.roof[1]);
  s.r(cx - 31, y - 2, 1, 12, R.teak[1]);
  s.r(cx + 30, y - 2, 1, 12, R.teak[1]);
}

/** The check-in hall: big windows onto the sky (the ferry is docked outside) and one welcome desk. */
export function hallPicture(ferry: HTMLCanvasElement) {
  const s = new Pix(320, 180);
  const { teak, gold } = R;
  // back wall
  for (let y = 0; y < 100; y++) for (let x = 0; x < 320; x++) s.p(x, y, (x % 24 === 0 && y > 8) ? PLASTER[1] : y > 90 ? teak[1] : PLASTER[2]);
  s.r(0, 0, 320, 7, teak[1]);
  s.r(0, 0, 320, 1, teak[2]);
  s.r(0, 7, 320, 1, gold[2]);
  s.r(0, 8, 320, 1, PLASTER[0]);
  s.r(0, 89, 320, 1, gold[2]);
  s.r(0, 99, 320, 1, teak[0]);
  // three big windows
  for (const [wx, ww] of [
    [18, 76],
    [118, 84],
    [226, 76],
  ]) {
    s.r(wx - 3, 14, ww + 6, 66, teak[1]);
    s.r(wx - 3, 14, ww + 6, 1, teak[3]);
    windowSky(s, wx, 17, ww, 60);
    s.r(wx - 4, 79, ww + 8, 3, teak[2]); // sill
    s.r(wx - 4, 79, ww + 8, 1, teak[3]);
  }
  s.c.drawImage(cloud(7), 24, 24);
  s.c.drawImage(cloud(8), 236, 30);
  s.c.save();
  s.c.beginPath();
  s.c.rect(118, 17, 84, 60);
  s.c.clip();
  s.c.drawImage(ferry, 112, 12);
  s.c.restore();
  for (const [wx, ww] of [
    [18, 76],
    [118, 84],
    [226, 76],
  ]) {
    s.r(wx + Math.floor(ww / 2) - 1, 17, 2, 60, teak[1]); // mullions
    s.r(wx, 46, ww, 2, teak[1]);
  }
  // pillars
  for (const px of [0, 104, 210, 312]) {
    s.r(px, 8, 8, 92, teak[1]);
    s.r(px, 8, 2, 92, teak[2]);
    s.r(px + 7, 8, 1, 92, teak[0]);
    s.r(px - 1, 8, 10, 3, gold[2]);
  }
  [56, 160, 264].forEach((lx, i) => hangingLantern(s, lx, 9, [1, 0, 2][i]));
  // floor: terracotta and cream tiles
  for (let y = 100; y < 180; y++)
    for (let x = 0; x < 320; x++) {
      const cx = Math.floor(x / 16);
      const cy = Math.floor((y - 100) / 10);
      const light = (cx + cy) % 2 === 0;
      const edge = x % 16 === 0 || (y - 100) % 10 === 0;
      s.p(x, y, edge ? TILE[0] : light ? TILE[3] : TILE[1]);
    }
  s.r(0, 100, 320, 2, 'rgba(40,24,12,0.25)');
  // one welcome desk in the middle, for everyone
  s.c.drawImage(person('greeter'), 151, 94);
  counter(s, 108, 114, 104, 20);
  garlandSwag(s, 112, 208, 120);
  for (const gx of [118, 196]) garlandRing(s, gx, 108);
  welcomeBanner(s, 160, 84);
  plant(s, 14, 112);
  plant(s, 306, 112);
  // other travellers arriving
  s.c.drawImage(person('backpacker'), 62, 138);
  s.c.drawImage(person('auntie'), 240, 144);
  s.c.drawImage(person('traveller'), 92, 150);
  return s.cv;
}

/** A closer view of one check-in desk (160 x 90; shown at 2x so the pixels match). */
export function deskPicture(kind: PersonKind, island: HTMLCanvasElement) {
  const s = new Pix(160, 90);
  const { teak, gold } = R;
  for (let y = 0; y < 62; y++) for (let x = 0; x < 160; x++) s.p(x, y, x % 24 === 0 && y > 6 ? PLASTER[1] : PLASTER[2]);
  s.r(0, 0, 160, 5, teak[1]);
  s.r(0, 5, 160, 1, gold[2]);
  // a window on the left
  s.r(10, 12, 42, 36, teak[1]);
  windowSky(s, 13, 15, 36, 30);
  s.c.save();
  s.c.beginPath();
  s.c.rect(13, 15, 36, 30);
  s.c.clip();
  s.c.drawImage(cloud(9), 6, 18);
  s.c.restore();
  s.r(30, 15, 2, 30, teak[1]);
  s.r(9, 47, 44, 3, teak[2]);
  // a framed picture of a floating island on the right
  s.r(112, 14, 36, 28, gold[1]);
  s.r(113, 15, 34, 26, gold[2]);
  windowSky(s, 115, 17, 30, 22);
  s.c.save();
  s.c.beginPath();
  s.c.rect(115, 17, 30, 22);
  s.c.clip();
  s.c.drawImage(island, 0, 0, 120, 96, 113, 17, 34, 27);
  s.c.restore();
  hangingLantern(s, 80, 6, 0);
  // the officer and the counter
  s.c.drawImage(person(kind), 71, 38); // behind the counter: head and uniform show
  counter(s, 0, 60, 160, 30);
  // on the counter: passports, the stamp and its ink pad, a name plate
  s.r(8, 55, 14, 5, '#2d3f8f');
  s.r(8, 55, 14, 1, '#4a5fb0');
  s.r(9, 53, 12, 2, '#3a4ea0');
  s.r(116, 55, 12, 5, '#3a2618');
  s.r(117, 56, 10, 3, '#c9483b');
  s.r(132, 50, 4, 7, teak[1]);
  s.r(130, 56, 8, 4, '#3a2618');
  s.r(131, 49, 6, 2, teak[2]);
  garlandRing(s, 104, 56);
  garlandRing(s, 96, 57);
  s.r(28, 56, 30, 4, teak[0]); // the name plate, beside the greeter
  s.r(29, 56, 28, 3, gold[2]);
  s.r(31, 57, 24, 1, gold[1]);
  return s.cv;
}

// ---------- the title page: a lantern street in Sanuk Lands ----------

/** The still part of the title picture (320 x 180): sky, hills, a street with a Thai house. */
export function titlePicture() {
  const s = new Pix(320, 180);
  drawSky(s.c, 320, 180);
  // two layers of soft hills
  for (const [base, amp, col, seed] of [
    [92, 10, '#9cc4b4', 41],
    [104, 8, '#7aac7e', 42],
  ] as [number, number, string, number][])
    for (let x = 0; x < 320; x++) {
      const top = Math.round(base - noise(x, 0, 40, seed) * amp * 2 - Math.sin(x / 50) * 3);
      s.r(x, top, 1, 180 - top, col);
    }
  // the ground and a dirt street leading to the house
  for (let y = 116; y < 180; y++)
    for (let x = 0; x < 320; x++) {
      const k = (y - 116) / 64;
      const half = 10 + k * 46 + (noise(x & ~1, y & ~1, 6, 43) - 0.5) * 6;
      const onPath = Math.abs(x - 160) < half;
      const edge = Math.abs(Math.abs(x - 160) - half) < 1.2;
      s.p(x, y, onPath ? (edge ? R.dirt[0] : noise(x, y, 8, 44) > 0.62 ? R.dirt[2] : R.dirt[1]) : edge ? THAI_GREEN.edge : hash(x, y, 45) < 0.03 ? THAI_GREEN.blade : THAI_GREEN.base);
    }
  s.c.drawImage(mangoTree(), 4, 66);
  s.c.drawImage(mangoTree(), 270, 70);
  s.c.drawImage(house(), 117, 44);
  s.c.drawImage(spiritHouse(), 84, 92);
  s.c.drawImage(bananaPlant(), 222, 80);
  s.c.drawImage(bananaPlant(), 50, 84);
  const lamp = lantern();
  for (const [x, y] of [
    [124, 132],
    [184, 132],
    [104, 152],
    [204, 152],
  ])
    s.c.drawImage(lamp, x - 7, y - 32);
  s.c.drawImage(bush(21), 230, 128);
  s.c.drawImage(bush(22), 62, 132);
  s.c.drawImage(bush(23), 268, 150);
  s.c.drawImage(bush(24), 22, 156);
  return s.cv;
}

// ---------- the Lantern Inn: the building and your room's furniture ----------

/** The inn from outside: a Thai house with an inn sign and lanterns (96 x 92). */
export function innFront() {
  const s = new Pix(96, 92);
  s.c.drawImage(house(), 6, 6);
  const sign = new Pix(26, 40);
  const { teak, gold, cream, roof } = R;
  sign.r(11, 14, 3, 25, teak[1]);
  sign.r(11, 14, 1, 25, teak[2]);
  sign.r(1, 1, 24, 15, teak[2]);
  sign.r(1, 1, 24, 1, teak[3]);
  sign.r(1, 15, 24, 1, teak[0]);
  sign.r(3, 3, 20, 11, cream[2]);
  // a little bed on the sign: pillow and a red blanket
  sign.r(6, 6, 4, 3, '#fbf3e0');
  sign.r(10, 6, 9, 5, roof[1]);
  sign.r(10, 6, 9, 1, roof[3]);
  sign.r(6, 9, 4, 2, roof[1]);
  sign.r(5, 11, 15, 1, teak[1]);
  sign.r(3, 3, 20, 1, gold[2]);
  s.c.drawImage(sign.outline(), 0, 50);
  s.c.drawImage(lantern(), 82, 52);
  return s.cv;
}

/** A teak bed with a red and gold Thai-pattern blanket (34 x 28). */
export function innBed() {
  const s = new Pix(34, 28);
  const { teak, roof, gold } = R;
  s.r(1, 1, 32, 6, teak[1]); // headboard
  s.r(1, 1, 32, 1, teak[3]);
  s.r(3, 3, 28, 2, teak[2]);
  s.r(1, 7, 32, 19, teak[0]); // frame
  s.r(2, 7, 30, 17, '#f4efe2'); // sheet
  s.r(4, 8, 11, 5, '#fbf9f2'); // pillows
  s.r(19, 8, 11, 5, '#fbf9f2');
  s.r(4, 12, 11, 1, '#d8d0bc');
  s.r(19, 12, 11, 1, '#d8d0bc');
  for (let y = 14; y < 24; y++) s.r(2, y, 30, 1, y === 14 ? roof[3] : y % 4 === 0 ? gold[2] : roof[1]); // the blanket
  for (let x = 4; x < 32; x += 6) s.r(x, 17, 2, 2, gold[3]);
  s.r(2, 24, 30, 2, teak[1]);
  return s.outline();
}

/** A tall teak wardrobe with a mirror in the middle (26 x 36). */
export function wardrobe() {
  const s = new Pix(26, 36);
  const { teak, gold } = R;
  s.r(1, 3, 24, 32, teak[1]);
  s.r(1, 3, 24, 1, teak[3]);
  s.r(1, 1, 24, 3, teak[2]); // crown
  s.r(1, 1, 24, 1, gold[2]);
  s.r(2, 5, 6, 28, teak[2]);
  s.r(18, 5, 6, 28, teak[2]);
  s.r(2, 5, 1, 28, teak[3]);
  // the mirror
  s.r(9, 6, 8, 25, gold[1]);
  for (let y = 7; y < 30; y++) s.r(10, y, 6, 1, y < 12 ? '#cfe8f5' : y < 22 ? '#a8d0e6' : '#8ab8d4');
  for (let k = 0; k < 5; k++) s.p(11 + k, 9 + k * 2, '#ffffff');
  s.p(7, 19, gold[3]);
  s.p(18, 19, gold[3]);
  s.r(1, 33, 24, 2, teak[0]);
  return s.outline();
}

/** A storage chest with gold bands and a lock (22 x 18). */
export function storageChest() {
  const s = new Pix(22, 18);
  const { teak, gold } = R;
  s.r(1, 1, 20, 6, teak[2]); // lid
  s.r(1, 1, 20, 1, teak[3]);
  s.r(1, 7, 20, 10, teak[1]);
  s.r(1, 7, 20, 1, teak[0]);
  for (const x of [4, 16]) s.r(x, 1, 2, 16, gold[1]);
  s.r(9, 6, 4, 4, gold[2]);
  s.p(10, 7, '#2b1d14');
  s.p(11, 8, '#2b1d14');
  s.r(1, 16, 20, 1, teak[0]);
  return s.outline();
}

/** A plant in a red pot, for rooms (24 x 32). */
export function pottedPlant() {
  const s = new Pix(24, 32);
  plant(s, 12, 31);
  return s.cv;
}

// ---------- the world from the Sky Ferry: a lively panorama of Sanuk Lands ----------

/** Limestone karst peaks in the haze, like the hills of Krabi (drawn straight on s). */
function karst(s: Pix, base: number, col: string, seed: number, peaks: [number, number, number][]) {
  for (let x = 0; x < s.w; x++) {
    let top = base - noise(x, 0, 14, seed) * 5;
    for (const [px, h, w] of peaks) {
      const d = Math.abs(x - px) / w;
      if (d < 1) top = Math.min(top, base - h * (1 - d ** 4) - noise(x, 3, 4, seed) * 3);
    }
    s.r(x, Math.round(top), 1, s.h - Math.round(top), col);
  }
}

/** A temple hall (wat): white walls, two tiers of red roof with green trim, gold chofa (72 x 58). */
export function temple() {
  const s = new Pix(72, 58);
  const { roof, gold, cream } = R;
  const GREEN = ['#1f5a3a', '#2f7a4a'];
  // the platform and steps
  s.r(2, 50, 68, 6, cream[2]);
  s.r(2, 50, 68, 1, cream[3]);
  s.r(2, 55, 68, 1, cream[0]);
  s.r(30, 50, 12, 6, cream[1]);
  for (let i = 0; i < 3; i++) s.r(30, 51 + i * 2, 12, 1, cream[3]);
  // the walls, with gold doors and windows
  s.r(10, 31, 52, 19, '#f4efe2');
  s.r(54, 31, 8, 19, '#d8d0bc');
  s.r(10, 31, 52, 2, '#bfb6a0');
  s.r(31, 37, 10, 13, gold[1]);
  s.r(32, 38, 8, 12, '#7a2a1c');
  s.r(35, 38, 1, 12, gold[2]);
  s.r(31, 36, 10, 1, gold[3]);
  for (const wx of [16, 50]) {
    s.r(wx, 38, 5, 7, gold[1]);
    s.r(wx + 1, 39, 3, 5, '#7a2a1c');
    s.r(wx, 37, 5, 1, gold[3]);
  }
  // the lower roof tier
  for (let y = 22; y < 31; y++) {
    const hw = 24 + (y - 22) * 1.2;
    for (let x = Math.ceil(36 - hw); x <= Math.floor(36 + hw); x++) {
      const e = Math.abs(x - 36) > hw - 2;
      s.p(x, y, e ? GREEN[1] : y === 30 ? GREEN[0] : (x + y) % 4 === 0 ? roof[1] : x < 36 ? roof[2] : roof[1]);
    }
  }
  // the upper tier, steep, with a gold gable
  for (let y = 8; y < 23; y++) {
    const hw = 4 + (y - 8) * 1.25;
    for (let x = Math.ceil(36 - hw); x <= Math.floor(36 + hw); x++) {
      const e = Math.abs(x - 36) > hw - 2;
      s.p(x, y, e ? GREEN[1] : x < 36 ? roof[2] : roof[1]);
    }
  }
  for (let y = 12; y < 22; y++) {
    const hw = (y - 12) * 0.7;
    for (let x = Math.ceil(36 - hw); x <= Math.floor(36 + hw); x++) s.p(x, y, (x + y) % 3 ? gold[2] : gold[3]);
  }
  // chofa: the gold hooks at the top and the ends of the eaves
  s.r(35, 3, 2, 6, gold[2]);
  s.r(33, 2, 3, 2, gold[3]);
  for (const [x, y, d] of [
    [8, 28, -1],
    [63, 28, 1],
    [14, 20, -1],
    [57, 20, 1],
  ] as const) {
    s.r(x, y - 3, 1, 4, gold[2]);
    s.p(x + d, y - 4, gold[3]);
  }
  return s.outline();
}

/** A golden chedi (stupa) with rings up its spire (26 x 48). */
export function chedi() {
  const s = new Pix(26, 48);
  const { gold } = R;
  const cx = 13;
  const shade = (x: number, hw: number) => {
    const k = (x - cx) / Math.max(1, hw);
    return k < -0.45 ? gold[3] : k < 0.25 ? gold[2] : k < 0.7 ? gold[1] : gold[0];
  };
  const row = (y: number, hw: number) => {
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) s.p(x, y, shade(x, hw));
  };
  for (let y = 42; y < 47; y++) row(y, 11);
  for (let y = 38; y < 42; y++) row(y, 9);
  for (let y = 24; y < 38; y++) row(y, 7 * Math.sin(Math.PI * ((y - 22) / 17)) + 1.5); // the bell
  for (let y = 4; y < 24; y++) row(y, ((y - 3) / 20) * 3.6); // the spire
  for (const y of [14, 17, 20]) s.r(cx - 3, y, 7, 1, gold[0]);
  s.r(cx - 11, 42, 22, 1, gold[3]);
  return s.outline();
}

/** A market stall's back: a striped awning on teak posts (50 x 38). */
export function stallBack() {
  const s = new Pix(50, 38);
  const { teak, roof, cream } = R;
  for (const px of [4, 43]) {
    s.r(px, 10, 3, 27, teak[1]);
    s.r(px, 10, 1, 27, teak[2]);
  }
  for (let y = 2; y < 12; y++) {
    const hw = 18 + (y - 2) * 0.7;
    for (let x = Math.ceil(25 - hw); x <= Math.floor(25 + hw); x++) {
      const band = Math.floor((x + 40) / 5) % 2 ? roof : cream;
      s.p(x, y, band[y < 4 ? 3 : y > 9 ? 1 : 2]);
    }
  }
  // the scalloped edge
  for (let x = 1; x < 50; x++) if (Math.floor((x + 40) / 5) % 2 && x % 5 !== 0) s.p(x, 12, roof[0]);
  return s.outline();
}

/** The stall's front counter with fruit, and a little charcoal grill (50 x 16). */
export function stallCounter() {
  const s = new Pix(50, 16);
  const { teak, gold } = R;
  s.r(3, 5, 44, 10, teak[1]);
  s.r(3, 5, 44, 2, teak[3]);
  s.r(3, 14, 44, 1, teak[0]);
  for (let x = 6; x < 34; x += 3) {
    const f = ['#e8a63a', '#d23c3c', R.plum[2], '#7cb85a', gold[3]][Math.floor(hash(x, 4, 51) * 5)];
    s.r(x, 2 + (x % 2), 3, 3, f);
    s.p(x, 2 + (x % 2), '#fff3d0');
  }
  s.r(36, 1, 10, 4, '#3a3a3a'); // the grill
  s.r(37, 2, 8, 1, '#e8603a');
  s.r(38, 1, 2, 1, gold[3]);
  s.r(42, 1, 2, 1, gold[3]);
  return s.outline();
}

/** A bamboo ladder (10 x 44). */
export function ladder() {
  const s = new Pix(10, 44);
  const B = R.bamboo;
  for (let y = 0; y < 44; y++) {
    s.p(1, y, B[2]);
    s.p(8, y, B[1]);
  }
  for (let y = 3; y < 44; y += 6) s.r(1, y, 8, 1, B[3]);
  return s.outline();
}

/** A paper kite with a ribbon tail (10 x 18). */
export function kite() {
  const s = new Pix(10, 18);
  for (let y = 0; y < 11; y++) {
    const hw = y < 4 ? y * 1.1 : (10 - y) * 0.7;
    for (let x = Math.ceil(5 - hw); x <= Math.floor(5 + hw); x++) s.p(x, y, x < 5 ? R.roof[2] : R.gold[2]);
  }
  for (let y = 11; y < 18; y++) s.p(5 + Math.round(Math.sin(y * 0.9)), y, y % 3 ? R.pink[2] : R.blue[2]);
  return s.outline();
}

/** The still parts of the world below the Sky Ferry, seen wide from high up (480 x 270, a
 *  wider view than the other scenes): karst hills, a temple and a golden chedi, rice
 *  terraces, a canal with a pier, and the near bank with a path and a market stall.
 *  The house, people, boats and lanterns are drawn on top by the arrival stage so they can move. */
export const WORLD_W = 480;
export const WORLD_H = 270;
export function worldPicture() {
  const s = new Pix(WORLD_W, WORLD_H);
  drawSky(s.c, WORLD_W, WORLD_H, [392, 40]);
  karst(s, 124, '#a9cbc4', 61, [
    [36, 40, 18],
    [84, 26, 12],
    [176, 46, 15],
    [212, 30, 12],
    [300, 38, 18],
    [352, 28, 12],
    [446, 44, 18],
  ]);
  karst(s, 132, '#8db8a6', 62, [
    [12, 24, 12],
    [128, 28, 14],
    [262, 22, 12],
    [398, 30, 14],
    [478, 26, 12],
  ]);
  // a band of trees along the far fields
  for (let x = 0; x < WORLD_W; x++) {
    const top = Math.round(132 - noise(x, 0, 6, 63) * 7 - Math.sin(x / 9) * 1.5);
    for (let y = top; y < 140; y++) s.p(x, y, y === top ? R.leaf[3] : noise(x, y, 3, 64) > 0.55 ? R.leaf[2] : R.leaf[1]);
  }
  // the far bank: fields on the left, rice terraces on the right
  for (let y = 136; y < 147; y++)
    for (let x = 0; x < WORLD_W; x++) {
      if (x > 286) {
        const row = (y - 136) % 4;
        s.p(x, y, row === 0 ? '#bfe0d8' : row === 1 ? THAI_GREEN.edge : hash(x, y, 65) < 0.4 ? THAI_GREEN.tip : '#7fae4a');
      } else s.p(x, y, hash(x, y, 66) < 0.05 ? THAI_GREEN.blade : THAI_GREEN.base);
    }
  s.c.drawImage(mangoTree(), 6, 88);
  s.c.drawImage(mangoTree(), 56, 92);
  s.c.drawImage(temple(), 108, 87);
  s.c.drawImage(chedi(), 186, 97);
  s.c.drawImage(bananaPlant(), 214, 99);
  s.c.drawImage(spiritHouse(), 252, 107);
  // the canal
  const top = (x: number) => Math.round(146 + Math.sin(x / 23) * 1);
  const bot = (x: number) => Math.round(166 + Math.sin(x / 31 + 2) * 1.5);
  for (let x = 0; x < WORLD_W; x++)
    for (let y = top(x); y < bot(x); y++) {
      const k = (y - top(x)) / (bot(x) - top(x));
      s.p(x, y, y === top(x) ? THAI_GREEN.edge : k < 0.25 ? R.water[3] : k < 0.6 ? R.water[2] : R.water[1]);
    }
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(hash(i, 1, 67) * (WORLD_W - 4));
    const y = 150 + Math.floor(hash(i, 2, 67) * 13);
    s.r(x, y, 3 + Math.floor(hash(i, 3, 67) * 4), 1, R.water[3]);
  }
  s.c.drawImage(lily(true), 230, 158);
  s.c.drawImage(lily(false), 242, 160);
  s.c.drawImage(lily(false), 24, 156);
  s.c.drawImage(lily(true), 330, 157);
  // the near bank with a dirt path
  for (let x = 0; x < WORLD_W; x++)
    for (let y = bot(x); y < WORLD_H; y++) {
      const p0 = 184 + Math.sin(x / 50) * 3;
      const onPath = y > p0 && y < p0 + 12;
      const edge = y === bot(x) || Math.abs(y - p0) < 1 || Math.abs(y - p0 - 12) < 1;
      s.p(x, y, edge ? (onPath ? R.dirt[0] : THAI_GREEN.edge) : onPath ? (noise(x, y, 6, 68) > 0.62 ? R.dirt[2] : R.dirt[1]) : hash(x, y, 69) < 0.03 ? THAI_GREEN.blade : THAI_GREEN.base);
    }
  // the pier, out into the canal
  const { teak } = R;
  for (const px of [154, 176]) s.r(px, 152, 2, 12, teak[0]);
  s.r(150, 150, 30, 4, teak[2]);
  s.r(150, 150, 30, 1, teak[3]);
  for (let x = 152; x < 180; x += 5) s.r(x, 151, 1, 3, teak[1]);
  // a market stall's awning, and life along the lower bank
  s.c.drawImage(stallBack(), 14, 146);
  s.c.drawImage(spiritHouse(), 440, 202);
  s.c.drawImage(mangoTree(), 64, 196);
  s.c.drawImage(bananaPlant(), 400, 206);
  for (let x = 96; x < 380; x += 18) s.c.drawImage(fence(), x, 214);
  return s.cv;
}

/** A frangipani tree (ลีลาวดี): a grey-brown trunk and cream flowers with gold centres (48 x 56). */
export function frangipani() {
  const s = new Pix(48, 56);
  const bark = ['#5a4a40', '#7a6658', '#9a8474'];
  for (let y = 28; y < 53; y++) for (let x = 21; x <= 25; x++) s.p(x, y, x < 22 ? bark[2] : x > 24 ? bark[0] : bark[1]);
  for (let k = 0; k < 7; k++) {
    s.p(20 - k, 30 - k, bark[1]);
    s.p(26 + k, 29 - k, bark[1]);
  }
  s.blob(
    [
      [12, 20, 9],
      [24, 14, 11],
      [36, 20, 9],
      [24, 24, 8],
    ],
    R.leaf,
    15,
  );
  for (let k = 0; k < 12; k++) {
    const x = 6 + Math.floor(hash(k, 1, 16) * 36);
    const y = 6 + Math.floor(hash(k, 2, 16) * 20);
    s.r(x, y, 2, 2, '#fbf3e0');
    s.p(x, y, R.gold[3]);
  }
  return s.outline();
}

/** The Story Portal in your room at the inn: a teak arch with gold trim, and a swirl of
 *  twilight sky inside with a little rolled map floating in it (32 x 46). */
export function storyPortal() {
  const s = new Pix(32, 46);
  const { teak, gold, cream } = R;
  const SKY = ['#2a1f5a', '#3a3388', '#4a5cb4', '#6f94d6', '#a8cdf0'];
  const cx = 16;
  for (let y = 1; y < 41; y++)
    for (let x = 1; x < 31; x++) {
      const dx = x + 0.5 - cx;
      const dy = y < 15 ? 15 - (y + 0.5) : 0;
      const d = Math.hypot(dx, dy);
      if (d > 14.6) continue;
      if (d > 12.6) s.p(x, y, d > 13.8 ? teak[0] : dx < -2 && y > 4 ? teak[3] : teak[2]);
      else if (d > 11.4) s.p(x, y, y < 9 || dx < 0 ? gold[3] : gold[2]);
      else {
        // the swirl: a spiral of lighter sky turning around the middle
        const k = Math.min(SKY.length - 1, Math.max(0, Math.floor(((y - 3) / 38) * SKY.length)));
        const ang = Math.atan2(y - 22, x + 0.5 - cx);
        const r = Math.hypot(y - 22, x + 0.5 - cx);
        const arm = (((ang * 2 + r * 0.55) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        let col = SKY[k];
        if (arm < 0.7) col = SKY[Math.min(SKY.length - 1, k + 1)];
        if (hash(x, y, 311) < 0.035) col = '#fbf3e0';
        s.p(x, y, col);
      }
    }
  // the little rolled map floating in the middle
  s.r(11, 21, 10, 6, cream[3]);
  s.r(11, 21, 10, 1, cream[2]);
  s.r(10, 20, 2, 8, cream[1]);
  s.r(20, 20, 2, 8, cream[1]);
  s.r(13, 23, 3, 2, '#7cb85a');
  s.r(16, 24, 3, 1, '#4f9ad6');
  // the gold finial on top, and the stone step
  s.r(15, 0, 2, 2, gold[2]);
  s.r(2, 41, 28, 4, cream[2]);
  s.r(2, 41, 28, 1, cream[3]);
  s.r(2, 44, 28, 1, cream[0]);
  return s.outline();
}

/** The Buddy Board in Spirit Tree Plaza: a teak notice board with cards pinned in two
 *  colours (Thai learners and English learners), a little lantern on top (34 x 34). */
export function buddyBoard() {
  const s = new Pix(34, 34);
  const { teak, gold, roof, blue, cream } = R;
  // two posts and a small roof
  s.r(4, 10, 3, 24, teak[1]);
  s.r(27, 10, 3, 24, teak[1]);
  s.r(4, 10, 1, 24, teak[2]);
  s.r(27, 10, 1, 24, teak[2]);
  for (let y = 0; y < 4; y++) s.r(2 + (3 - y), 5 + y, 30 - (3 - y) * 2, 1, y === 3 ? roof[0] : roof[2]);
  s.r(1, 9, 32, 1, roof[0]);
  // the cork board
  s.r(6, 11, 22, 15, '#b88a55');
  s.r(6, 11, 22, 1, '#d2a874');
  s.r(6, 25, 22, 1, '#8a6238');
  // pinned cards: red-white for Thai, blue-white for English
  const card = (x: number, y: number, col: string) => {
    s.r(x, y, 6, 5, cream[3]);
    s.r(x, y, 6, 1, col);
    s.r(x + 1, y + 2, 4, 1, '#8f7f68');
    s.p(x + 3, y, gold[3]);
  };
  card(8, 13, roof[2]);
  card(15, 12, blue[2]);
  card(21, 14, roof[2]);
  card(11, 19, blue[2]);
  card(19, 20, blue[2]);
  // the little lantern hanging on top
  s.c.drawImage(lannaLanternSmall(0), 12, -2);
  return s.outline();
}

/** Ada's Map House: the mapmaker's old home on the north side of town. The teak house with
 *  a map hanging on its sign post, a little telescope on the porch (96 x 92). */
export function mapHouse() {
  const s = new Pix(96, 92);
  s.c.drawImage(house(), 6, 6);
  const { teak, gold, cream, water, leaf } = R;
  const sign = new Pix(30, 42);
  sign.r(13, 16, 3, 25, teak[1]);
  sign.r(13, 16, 1, 25, teak[2]);
  // a rolled-out map on the sign: parchment, a coast, a dotted route and an X
  sign.r(1, 1, 28, 17, '#e9d6a6');
  sign.r(1, 1, 28, 1, '#f6e8c4');
  sign.r(0, 0, 2, 19, teak[2]);
  sign.r(28, 0, 2, 19, teak[2]);
  sign.r(4, 9, 9, 6, water[2]);
  sign.r(12, 5, 10, 6, leaf[2]);
  for (const [x, y] of [
    [6, 5],
    [9, 4],
    [13, 12],
    [17, 13],
    [21, 12],
  ])
    sign.p(x, y, '#7a2a1a');
  sign.r(22, 6, 3, 1, '#c9463a');
  sign.r(23, 5, 1, 3, '#c9463a');
  s.c.drawImage(sign.outline(), 0, 48);
  // the telescope on its tripod by the door
  const t = new Pix(18, 24);
  t.r(3, 3, 12, 4, gold[1]);
  t.r(3, 3, 12, 1, gold[3]);
  t.r(14, 2, 3, 6, gold[2]);
  for (let k = 0; k < 14; k++) {
    t.p(9 - k * 0.4, 7 + k, teak[1]);
    t.p(9 + k * 0.4, 7 + k, teak[1]);
    t.p(9, 7 + k, teak[0]);
  }
  void cream;
  s.c.drawImage(t.outline(), 76, 66);
  return s.cv;
}

/** The Captain's Boathouse on the river: a long teak shed with an open front, the old
 *  ferry boat inside, a thatch roof and a slipway down to the water (104 x 76). */
export function boathouse() {
  const s = new Pix(104, 76);
  const { teak, gold, roof } = R;
  const THATCH = ['#7a6232', '#a88a48', '#c9ab62', '#e6cf8a'];
  // posts and plank walls
  s.r(8, 30, 88, 36, teak[1]);
  for (let x = 10; x < 96; x += 4) s.r(x, 30, 1, 36, teak[0]);
  // the open front, dark inside, with the boat resting on its cradle
  s.r(22, 38, 60, 28, '#2b1d14');
  s.r(28, 52, 48, 7, roof[1]);
  s.r(28, 52, 48, 1, roof[3]);
  s.r(32, 59, 40, 3, teak[2]);
  for (let x = 32; x < 72; x += 8) s.r(x, 54, 2, 2, gold[3]);
  s.r(26, 62, 52, 4, teak[2]);
  // thatch roof: two slopes meeting at a ridge
  for (let y = 0; y < 30; y++) {
    const hw = 16 + y * 1.25;
    for (let x = Math.round(52 - hw); x <= Math.round(52 + hw); x++) s.p(x, 2 + y, (y % 5 === 4 ? THATCH[0] : x < 52 ? THATCH[3] : THATCH[2]));
  }
  s.r(34, 1, 36, 3, THATCH[1]);
  // a lifebuoy and a coil of rope on the wall
  for (let a = 0; a < Math.PI * 2; a += 0.2) s.p(14 + Math.cos(a) * 4, 44 + Math.sin(a) * 4, a % 1.6 < 0.8 ? '#c9463a' : '#fbf3e0');
  for (let a = 0; a < Math.PI * 2; a += 0.25) s.p(89 + Math.cos(a) * 3, 46 + Math.sin(a) * 3, R.khaki[2]);
  // the slipway in front
  s.r(30, 66, 44, 10, teak[2]);
  for (let x = 30; x < 74; x += 5) s.r(x, 66, 1, 10, teak[0]);
  return s.outline();
}

/** The festival stage on Festival Field: a low teak stage under strings of flags and
 *  paper lanterns (88 x 58). */
export function festivalStage() {
  const s = new Pix(88, 58);
  const { teak, gold, roof, blue, pink } = R;
  for (const x of [4, 81]) {
    s.r(x, 6, 3, 40, teak[1]);
    s.r(x, 6, 1, 40, teak[3]);
    s.r(x - 1, 4, 5, 3, gold[2]);
  }
  // bunting: little triangles along a sagging string
  const flags = [roof[2], gold[3], blue[2], pink[2]];
  for (let x = 7; x < 81; x++) {
    const y = 8 + Math.round(Math.sin(((x - 7) / 74) * Math.PI) * 6);
    s.p(x, y, '#3a2618');
    if ((x - 7) % 7 === 0) for (let k = 0; k < 4; k++) s.r(x + k - 1.5 + k * 0.0, y + 1 + k, 4 - k, 1, flags[((x - 7) / 7) % 4]);
  }
  // paper lanterns hanging from the string
  for (const x of [20, 44, 68]) {
    const y = 8 + Math.round(Math.sin(((x - 7) / 74) * Math.PI) * 6) + 1;
    s.c.drawImage(lannaLanternSmall([0, 1, 2][(x - 20) / 24]), x - 4, y + 2);
  }
  // the stage
  s.r(2, 40, 84, 12, teak[2]);
  s.r(2, 40, 84, 2, teak[3]);
  for (let x = 2; x < 86; x += 6) s.r(x, 42, 1, 10, teak[1]);
  s.r(2, 52, 84, 4, teak[0]);
  s.r(36, 52, 16, 6, teak[1]);
  s.r(36, 52, 16, 1, teak[3]);
  return s.outline();
}

/** A short wooden fence (rail and posts), for bridges and paths (16 x 14). */
export function woodFence() {
  const s = new Pix(16, 14);
  const { teak } = R;
  s.r(0, 3, 16, 2, teak[2]);
  s.r(0, 8, 16, 2, teak[2]);
  s.r(0, 3, 16, 1, teak[3]);
  for (const x of [1, 12]) {
    s.r(x, 1, 3, 13, teak[1]);
    s.r(x, 1, 1, 13, teak[3]);
  }
  return s.outline();
}
