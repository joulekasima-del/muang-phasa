// The asset drawing process, in four steps, like a pixel artist works (see the Asset Library,
// client/assets.html):
//
//   1. Rough shape: flat blocks of colour, one per material (wood, iron, leaf…).
//   2. Outline:     a dark 1px line around the silhouette, and the inner lines drawn as `%`.
//   3. Shading:     light from the top left. Each material is shaded by its form:
//                   round (leaves, fruit), cyl (barrels, posts), flat (boards, lids).
//   4. Polish:      deep shadows in the corners, coloured outline on the lit side,
//                   highlights (capital letters), sparkles (`*`) and texture (wood grain…).
//
// An object is a grid of characters: `.` empty, a lower-case letter is a material, the same
// letter in capitals is that material with a highlight added at the polish step, `%` is an
// inner line (outline step on), `*` a sparkle. Every stage is drawn from the same grid, so a
// note on any step ("the barrel shading is too dark") changes exactly one thing.

export type Ramp = readonly [string, string, string, string]; // darkest, shadow, base, light
export type Stage = 'rough' | 'outline' | 'shading' | 'polish';
export const STAGES: Stage[] = ['rough', 'outline', 'shading', 'polish'];

export interface Mat {
  ramp: Ramp;
  /** How light falls on it. round: lit top-left edge, shadow bottom-right. cyl: light on the
   *  left of each row, shadow on the right. flat: lit top edge, shadow bottom edge. */
  form?: 'round' | 'cyl' | 'flat' | 'none'; // none: one tone (water in a repeating tile, so no edge shows)
  /** Polish texture. */
  tex?: 'grain' | 'staves' | 'weave' | 'dots' | 'veins' | 'planks';
  /** Outline colour when this material sits on the lit side (default: its darkest). */
  sel?: string;
}

export interface Asset {
  /** The sprite key used in the game (also the note ID in the library). */
  key: string;
  name: string;
  /** Where it shows up in the game, for the library. */
  where: string;
  mats: Record<string, Mat>;
  grid: string[];
  /** The sprite size in the game; the drawing sits at the bottom middle. */
  size: [number, number];
  /** A soft shadow on the ground under it, in the game. */
  shadow?: number;
  /** Made from an old sprite (autoasset.ts): the old picture's tone of each pixel (0 darkest
   *  to 3 lightest, -1 empty), used for the shading step so its details survive. */
  tones?: number[][];
  /** See-through pixels of the old sprite (soft shadows, glows), drawn under every step. */
  under?: HTMLCanvasElement;
  /** Keep the grid at its own pixel positions in the game sprite (old sprites). */
  exact?: boolean;
}

export const INK = '#1e1822';
const SPARK = '#fffbea';

/** A grid you can draw into with helpers, then hand to `Asset.grid`. */
export class Grid {
  rows: string[][];
  constructor(
    public w: number,
    public h: number,
  ) {
    this.rows = Array.from({ length: h }, () => Array(w).fill('.'));
  }
  put(x: number, y: number, ch: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.rows[y][x] = ch;
  }
  rect(x: number, y: number, w: number, h: number, ch: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, ch);
  }
  hline(x0: number, x1: number, y: number, ch: string) {
    for (let x = x0; x <= x1; x++) this.put(x, y, ch);
  }
  vline(x: number, y0: number, y1: number, ch: string) {
    for (let y = y0; y <= y1; y++) this.put(x, y, ch);
  }
  get(x: number, y: number) {
    return this.rows[y]?.[x] ?? '.';
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, ch: string) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.put(x, y, ch);
  }
  line(x0: number, y0: number, x1: number, y1: number, ch: string, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      if (w <= 1) this.put(Math.round(x), Math.round(y), ch);
      else this.ellipse(x, y, w / 2, w / 2, ch);
    }
  }
  /** A curve from (x0,y0) to (x1,y1) bent toward (cx,cy); width can change along it. */
  curve(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, ch: string, w: number | ((t: number) => number) = 1) {
    const at = (t: number) => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
    const n = Math.ceil((Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) * 2) + 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [x, y] = at(t);
      const r = typeof w === 'number' ? w : w(t);
      if (r <= 1) this.put(Math.round(x), Math.round(y), ch);
      else this.ellipse(x, y, r / 2, r / 2, ch);
    }
    return at;
  }
  /** Fill a polygon (pixel centres inside it). */
  poly(pts: [number, number][], ch: string) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
      for (let x = 0; x < this.w; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i];
          const [xj, yj] = pts[j];
          if (yi > y + 0.5 !== yj > y + 0.5 && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.put(x, y, ch);
      }
  }
  /** Swap one character for another inside a box (for recolouring part of a shape). */
  swap(x: number, y: number, w: number, h: number, from: string, to: string) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.get(i, j) === from) this.put(i, j, to);
  }
  /** Paste ASCII art; `.` leaves what's under it. */
  stamp(x: number, y: number, art: string[]) {
    art.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && this.put(x + i, y + j, ch)));
  }
  /** Round clumps (leaves, bushes, fruit), painted back to front. Where a front clump overlaps
   *  one behind it, a line is drawn on the one behind, so each clump reads as its own leaf
   *  and gets its own shading, like the basil in the tutorial. */
  clumps(list: [number, number, number][], ch: string) {
    const own: number[][] = this.rows.map((r) => r.map(() => -1));
    list.forEach(([cx, cy, r], k) => {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
          if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r && x >= 0 && y >= 0 && x < this.w && y < this.h) {
            own[y][x] = k;
            this.rows[y][x] = ch;
          }
    });
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const k = own[y][x];
        if (k < 0) continue;
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ]) {
          const j = own[y + dy]?.[x + dx];
          if (j !== undefined && j > k) {
            this.rows[y][x] = '%'; // the clump in front casts its edge on this one
            break;
          }
        }
      }
  }
  done() {
    return this.rows.map((r) => r.join(''));
  }
}

// ---------- reading the grid ----------

type Cell = { m: string | null; ink: boolean; hi: boolean; spark: boolean };

function parse(a: Asset): Cell[][] {
  const w = Math.max(...a.grid.map((r) => r.length));
  return a.grid.map((row) =>
    Array.from({ length: w }, (_, x) => {
      const ch = row[x] ?? '.';
      if (ch === '.' || ch === ' ') return { m: null, ink: false, hi: false, spark: false };
      if (ch === '%') return { m: null, ink: true, hi: false, spark: false };
      if (ch === '*') return { m: null, ink: false, hi: false, spark: true };
      if (a.mats[ch]) return { m: ch, ink: false, hi: false, spark: false };
      const low = ch.toLowerCase();
      if (!a.mats[low]) console.warn(`asset ${a.key}: no material "${ch}"`);
      return { m: low, ink: false, hi: ch !== low, spark: false };
    }),
  );
}

/** The material a line or sparkle sits on: the most common material around it. */
function around(cells: Cell[][], x: number, y: number): string | null {
  const count = new Map<string, number>();
  for (const [dx, dy] of [
    [0, -1],
    [-1, 0],
    [1, 0],
    [0, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const m = cells[y + dy]?.[x + dx]?.m;
    if (m) count.set(m, (count.get(m) ?? 0) + (dx && dy ? 1 : 2));
  }
  let best: string | null = null;
  let n = 0;
  for (const [m, c] of count) if (c > n) (best = m), (n = c);
  return best;
}

const h2 = (x: number, y: number) => {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

function mix(a: string, b: string, t: number) {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Draw one stage of an asset. The canvas is the grid plus 1px all round for the outline. */
export function drawStage(a: Asset, stage: Stage): HTMLCanvasElement {
  const cells = parse(a);
  const h = cells.length;
  const w = cells[0]?.length ?? 0;
  const cv = document.createElement('canvas');
  cv.width = w + 2;
  cv.height = h + 2;
  const c = cv.getContext('2d')!;
  const px = (x: number, y: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(x + 1, y + 1, 1, 1);
  };
  if (a.under) c.drawImage(a.under, 1, 1);
  const step = STAGES.indexOf(stage);
  // a line or a sparkle takes the colour of what's around it until its own step
  const matAt = (x: number, y: number) => {
    const k = cells[y][x];
    return k.m ?? (k.ink || k.spark ? around(cells, x, y) : null);
  };
  const solid = (x: number, y: number) => {
    const k = cells[y]?.[x];
    return !!k && (k.m !== null || k.ink || k.spark);
  };
  // the edge of a material region: empty, a line, or another material
  const sameAt = (x: number, y: number, m: string) => {
    const k = cells[y]?.[x];
    return !!k && !k.ink && (k.m === m || (k.spark && around(cells, x, y) === m));
  };

  // spans of each row of a material, for the cylinder form
  const span = (x: number, y: number, m: string) => {
    let l = x;
    let r = x;
    while (sameAt(l - 1, y, m)) l--;
    while (sameAt(r + 1, y, m)) r++;
    return [l, r];
  };

  const tone = (x: number, y: number, m: string): number => {
    const t0 = a.tones?.[y]?.[x] ?? -1;
    if (t0 >= 0) {
      // an old sprite: keep its own light and dark, and light the silhouette from the top left
      if (t0 < 3 && (!solid(x - 1, y) || !solid(x, y - 1))) return t0 + 1;
      if (t0 > 1 && (!solid(x + 1, y) || !solid(x, y + 1))) return t0 - 1;
      return t0;
    }
    const form = a.mats[m].form ?? 'round';
    if (form === 'none') return 2;
    const edge = (dx: number, dy: number) => !sameAt(x + dx, y + dy, m);
    if (form === 'flat') {
      if (edge(0, 1)) return 1;
      if (edge(0, -1)) return 3;
      return 2;
    }
    if (form === 'cyl') {
      const [l, r] = span(x, y, m);
      const wd = r - l + 1;
      const t = wd <= 1 ? 0.5 : (x - l) / (wd - 1);
      if (wd >= 3 && t <= 0.2) return 3;
      if (t >= 0.75) return 1;
      return 2;
    }
    // round
    const dark = edge(1, 0) || edge(0, 1) || edge(1, 1);
    const lit = edge(-1, 0) || edge(0, -1) || edge(-1, -1);
    if (dark && !lit) return 1;
    if (lit && !dark) return 3;
    if (dark && lit) return edge(0, 1) || edge(1, 0) ? 1 : 3;
    // a wider shadow band on big shapes
    if (!sameAt(x + 2, y + 2, m) && sameAt(x - 2, y - 2, m)) return 1;
    return 2;
  };

  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = cells[y][x];
      if (!solid(x, y)) continue;
      if (k.ink && step >= 1) {
        px(x, y, INK);
        continue;
      }
      const m = matAt(x, y);
      if (!m) continue;
      const mat = a.mats[m];
      if (!mat) continue;
      if (k.spark && step >= 3) {
        px(x, y, SPARK);
        continue;
      }
      const t = step >= 2 ? tone(x, y, m) : 2;
      let col: string = mat.ramp[t];
      if (step >= 3) {
        // deep shadow where the shadow side meets the bottom-right edge
        if (a.tones) {
          if (t <= 1 && !solid(x + 1, y + 1) && !solid(x, y + 1)) col = mat.ramp[0];
          // a glint where the old picture was brightest, on the lit edge
          if (t === 3 && (!solid(x - 1, y) || !solid(x, y - 1))) col = mix(mat.ramp[3], '#ffffff', 0.35);
        } else if (t === 1 && !sameAt(x + 1, y + 1, m) && !sameAt(x, y + 1, m) && !sameAt(x + 1, y, m)) col = mat.ramp[0];
        // texture
        const tex = mat.tex;
        if (tex === 'grain' && t >= 2 && ((y * 5 + Math.floor((x + (y % 2)) / 4) * 3) % 7 === 0)) col = mat.ramp[t - 1];
        if (tex === 'staves' && x % 3 === 0 && sameAt(x - 1, y, m)) col = mat.ramp[Math.max(0, t - 1)];
        if (tex === 'planks' && y % 4 === 3 && sameAt(x, y - 1, m)) col = mat.ramp[Math.max(0, t - 1)];
        if (tex === 'weave') col = mat.ramp[(x + Math.floor(y / 2)) % 2 ? Math.max(0, t - 1) : t];
        if (tex === 'dots' && h2(x, y) < 0.12) col = mat.ramp[Math.min(3, t + 1)];
        if (tex === 'veins' && t === 2 && (x + y) % 5 === 0) col = mat.ramp[3];
        if (k.hi) col = t >= 3 ? mix(mat.ramp[3], '#ffffff', 0.45) : mat.ramp[3];
      }
      px(x, y, col);
    }

  // the outline around the silhouette (from step 2); at polish the lit side takes the colour
  // of the material it wraps, so the object looks lit rather than cut out
  if (step >= 1)
    for (let y = -1; y <= h; y++)
      for (let x = -1; x <= w; x++) {
        if (solid(x, y)) continue;
        const below = solid(x, y + 1);
        const right = solid(x + 1, y);
        const above = solid(x, y - 1);
        const left = solid(x - 1, y);
        if (!(below || right || above || left)) continue;
        let col = INK;
        if (step >= 3 && (below || right) && !above && !left) {
          const m = below ? matAt(x, y + 1) : matAt(x + 1, y);
          const mat = m ? a.mats[m] : null;
          if (mat) col = mat.sel ?? mix(mat.ramp[0], INK, 0.35);
        }
        px(x, y, col);
      }
  return cv;
}

/** The finished sprite at its game size: the polished drawing at the bottom middle, with
 *  its ground shadow. */
export function drawSprite(a: Asset): HTMLCanvasElement {
  const art = drawStage(a, 'polish');
  const [w, h] = a.size;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  const x = a.exact ? -1 : Math.round((w - art.width) / 2);
  const y = a.exact ? -1 : h - art.height;
  if (a.shadow) {
    c.fillStyle = 'rgba(40,25,10,0.22)';
    c.beginPath();
    c.ellipse(w / 2, h - 2, a.shadow, 2, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.drawImage(art, x, y);
  return cv;
}
