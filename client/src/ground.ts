// The natural ground: instead of drawing the outdoor ground as square tiles, it is painted
// pixel by pixel into a few big pictures, so paths wind, corners are round, water has
// banks and grass has gentle patches. The tile grid underneath is unchanged (walking and
// collisions still use it). Indoor floors, walls and the wooden dock stay crisp squares.
//
// How each pixel is chosen:
// 1. Its spot is nudged by a soft noise (edges wander instead of running dead straight).
// 2. The nine tiles around that spot vote, each by how close it is (corners round off,
//    straight runs stay straight, a one-tile path survives).
// 3. A second pass adds rims: darker grass along paths, banks and foam along the water.
//
// Add ?ground=tiles to the address to see the old square tiles (for comparing).

import Phaser from 'phaser';
import { TS, TILE, TILE_MARGIN, TILE_SPACING } from './art';
import { hash as hashN, noise, R, THAI_GREEN } from './pixelkit';

/** Outdoor ground kinds that blend (0 = a hard tile drawn as it is). */
const KIND: Partial<Record<number, number>> = {
  [TILE.GRASS]: 1,
  [TILE.GRASS2]: 1,
  [TILE.FLOWERS]: 1,
  [TILE.PATH]: 2,
  [TILE.DIRT]: 3,
  [TILE.SAND]: 4,
  [TILE.STONE]: 5,
  [TILE.WATER]: 6,
  [TILE.WATER_EDGE]: 6,
};
const GRASS = 1;
const WATER = 6;
const ROAD = new Set([2, 3, 5]); // paths, dirt and the plaza get a darker grass rim
/** The tile to paint a kind with when no nearby tile of that kind is at hand. */
const PLAIN: Record<number, number> = { 1: TILE.GRASS, 2: TILE.PATH, 3: TILE.DIRT, 4: TILE.SAND, 5: TILE.STONE, 6: TILE.WATER };

const WOBBLE = 9; // how far edges wander (px)
const SIGMA2 = 2 * 7 * 7; // how round the corners are
const CHUNK = 1024;

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RIM = hex(THAI_GREEN.edge);
const DEEP = hex(R.water[0]);
const FOAM = hex(R.water[3]);
const SHORE = hex('#c9b07a');


// ---------- the cozy materials (docs/art-style.md, "Cozy town" pass) ----------
// Each takes a world pixel and gives its colour. Light comes from the top left.

type RGB = number[];
const P = (h: string) => hex(h);
/** A 4x4 ordered dither, so colour bands blend with a pixel pattern instead of a hard line. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
const H2 = (x: number, y: number, s: number) => hashN(x, y, s);

const GR = { dark: P('#3d7431'), shade: P('#4c8636'), base: P('#5b983c'), light: P('#6dab45'), tip: P('#8cc556') };
const BLOOM = [P('#fbf3e0'), P('#f6dd7a'), P('#f6a8c0'), P('#c9b6f0')];
const PEB = { d: P('#6f6a60'), b: P('#9a948a'), l: P('#c6c0b4') };

/** A small picture dropped into some cells: [dx, dy, colour]. It is kept inside its cell. */
function decal(X: number, Y: number, cell: number, seed: number, chance: number, w: number, h: number, pat: (v: number) => [number, number, RGB][]): RGB | null {
  const cx = Math.floor(X / cell);
  const cy = Math.floor(Y / cell);
  if (H2(cx, cy, seed) >= chance) return null;
  const ax = cx * cell + 1 + Math.floor(H2(cx, cy, seed + 1) * (cell - w - 1));
  const ay = cy * cell + 1 + Math.floor(H2(cx, cy, seed + 2) * (cell - h - 1));
  for (const [dx, dy, c] of pat(H2(cx, cy, seed + 3))) if (X === ax + dx && Y === ay + dy) return c;
  return null;
}

function grassAt(X: number, Y: number): RGB {
  // little things in the grass: a pebble, a clover, a flower
  const d =
    decal(X, Y, 23, 41, 0.12, 3, 2, () => [[0, 0, PEB.l], [1, 0, PEB.b], [0, 1, PEB.b], [1, 1, PEB.d], [2, 1, GR.dark]]) ??
    decal(X, Y, 19, 43, 0.14, 3, 3, () => [[1, 0, GR.tip], [0, 1, GR.tip], [2, 1, GR.light], [1, 1, GR.light], [1, 2, GR.dark]]) ??
    decal(X, Y, 29, 47, 0.1, 3, 3, (v) => {
      const c = BLOOM[Math.floor(v * BLOOM.length)];
      return [[1, 0, c], [0, 1, c], [2, 1, c], [1, 1, GR.tip], [1, 2, GR.dark]];
    });
  if (d) return d;
  // tufts: a lit tip, then darker below (two per 6x6 cell at most)
  const tuft = decal(X, Y, 6, 51, 0.55, 3, 3, (v) =>
    v < 0.5
      ? [[1, 0, GR.tip], [0, 1, GR.light], [1, 1, GR.light], [2, 1, GR.base], [1, 2, GR.dark]]
      : [[0, 0, GR.light], [2, 0, GR.light], [0, 1, GR.shade], [1, 1, GR.light], [2, 1, GR.shade]],
  );
  if (tuft) return tuft;
  // big soft patches in three greens, blended with a dither
  const n = noise(X, Y, 52, 5) * 0.7 + noise(X, Y, 15, 9) * 0.3 + dith(X, Y) * 0.09;
  return n < 0.36 ? GR.shade : n > 0.63 ? GR.light : GR.base;
}

const ST = { grout: P('#6e5c48'), moss: P('#5f8a3c'), shade: P('#a8957a'), light: P('#e2d6bb'), tones: [P('#c5b495'), P('#bcaa8b'), P('#cebfa1'), P('#b7a688')] };
/** Where each plaza row starts: rows of 9 to 13 px, so the stones don't look like a brick wall. */
const FLAG_ROWS: number[] = [];
for (let y = 0; y < 4096; ) FLAG_ROWS.push(y), (y += 9 + Math.floor(hashN(FLAG_ROWS.length, 3, 60) * 5));
/** The plaza: big flagstones of mixed sizes, with moss in some of the joints. */
function flagAt(X: number, Y: number): RGB {
  let row = Math.min(FLAG_ROWS.length - 2, Math.floor(Y / 11));
  while (row > 0 && FLAG_ROWS[row] > Y) row--;
  while (FLAG_ROWS[row + 1] <= Y) row++;
  const RH = FLAG_ROWS[row + 1] - FLAG_ROWS[row];
  const ly = Y - FLAG_ROWS[row];
  const u = X + Math.floor(H2(row, 0, 61) * 30);
  const edge = (j: number) => j * 20 + Math.floor(H2(j, row, 62) * 10);
  let j = Math.floor(u / 20);
  if (u < edge(j)) j--;
  const lx = u - edge(j);
  const w = edge(j + 1) - edge(j);
  // a few stones have a chipped corner filled with earth
  const chip = H2(j, row, 67) < 0.18 && lx + ly < 3;
  if (lx === 0 || ly === 0 || chip) return noise(X, Y, 18, 63) > 0.6 && H2(X, Y, 64) < 0.65 ? ST.moss : ST.grout;
  if (ly === 1 || lx === 1) return ST.light;
  if (ly === RH - 1 || lx === w - 1) return ST.shade;
  if (H2(X, Y, 65) < 0.035) return ST.shade;
  // a hairline crack across some stones
  if (H2(j, row, 68) < 0.12 && Math.abs(lx - Math.floor(w / 2) - Math.round((ly - RH / 2) * 0.6)) === 0) return ST.shade;
  return ST.tones[Math.floor(H2(j, row, 66) * ST.tones.length)];
}

const CB = { grout: P('#7a5b3e'), shade: P('#857b6e'), light: P('#cfc7b8'), tones: [P('#a69d8f'), P('#9b9284'), P('#b1a999')] };
/** Paths: small round cobbles set in earth. */
function cobbleAt(X: number, Y: number): RGB {
  const RH = 6;
  const row = Math.floor(Y / RH);
  const u = X + (row % 2) * 4 + Math.floor(H2(row, 1, 71) * 3);
  const j = Math.floor(u / 8);
  const lx = u - j * 8;
  const ly = Y - row * RH;
  const corner = (lx === 1 || lx === 7) && (ly === 1 || ly === RH - 1);
  if (lx === 0 || ly === 0 || corner) return CB.grout;
  if (ly === 1 || lx === 1) return CB.light;
  if (ly === RH - 1 || lx === 7) return CB.shade;
  return CB.tones[Math.floor(H2(j, row, 72) * CB.tones.length)];
}

const DT = { d: P('#6e4a2e'), b: P('#8c6140'), l: P('#a87a52'), h: P('#c4976a') };
function dirtAt(X: number, Y: number): RGB {
  const p = decal(X, Y, 11, 81, 0.25, 2, 2, () => [[0, 0, PEB.l], [1, 0, PEB.b], [0, 1, PEB.d], [1, 1, DT.d]]);
  if (p) return p;
  const n = noise(X, Y, 20, 82) + dith(X, Y) * 0.12;
  if (H2(X, Y, 83) < 0.05) return DT.d;
  if (H2(X, Y, 84) < 0.03) return DT.h;
  return n < 0.4 ? DT.b : n > 0.68 ? DT.l : P('#9a6d47');
}

const PL = { gap: P('#4a2e1b'), nail: P('#3a2416'), shade: P('#86552f'), light: P('#c48a55'), tones: [P('#a76d3f'), P('#9e663a'), P('#ad7445')] };
/** The dock: long planks with grain, seams and nails. */
function plankAt(X: number, Y: number): RGB {
  const RH = 5;
  const row = Math.floor(Y / RH);
  const ly = Y - row * RH;
  const off = Math.floor(H2(row, 2, 91) * 40);
  const u = X + off;
  const len = 34;
  const j = Math.floor(u / len);
  const lx = u - j * len;
  if (ly === RH - 1) return PL.gap;
  if (lx === 0) return PL.gap;
  if ((lx === 2 || lx === len - 2) && ly === 1) return PL.nail;
  if (ly === 0) return PL.light;
  // grain: short darker streaks along the board
  if (ly > 0 && noise(u * 0.25, row * 7 + ly * 3, 3, 92) > 0.72) return PL.shade;
  return PL.tones[Math.floor(H2(j, row, 93) * PL.tones.length)];
}

export const naturalGround = () => new URLSearchParams(location.search).get('ground') !== 'tiles';

export function paintGround(scene: Phaser.Scene, ground: number[][]) {
  const H = ground.length;
  const W = ground[0].length;
  const kindAt = (tx: number, ty: number) => (tx < 0 || ty < 0 || tx >= W || ty >= H ? 0 : (KIND[ground[ty][tx]] ?? 0));

  // every tile's pixels, read once from the tile sheet
  const sheet = scene.textures.get('tiles').getSourceImage() as HTMLCanvasElement;
  const sc = sheet.getContext('2d')!;
  const tilePx: Uint8ClampedArray[] = [];
  for (let i = 0; i < 18; i++) tilePx[i] = sc.getImageData(TILE_MARGIN + i * (TS + TILE_SPACING), TILE_MARGIN, TS, TS).data;

  /** The kind and the tile to paint at world pixel (x, y). */
  const pick = (x: number, y: number): [number, number] => {
    const tx = Math.floor(x / TS);
    const ty = Math.floor(y / TS);
    const own = ty >= 0 && ty < H && tx >= 0 && tx < W ? ground[ty][tx] : TILE.VOID;
    const k = KIND[own] ?? 0;
    if (!k) return [0, own];
    // a tile surrounded by its own kind needs no blending
    let same = true;
    for (let dy = -1; dy <= 1 && same; dy++) for (let dx = -1; dx <= 1; dx++) if (kindAt(tx + dx, ty + dy) !== k && kindAt(tx + dx, ty + dy) !== 0) same = false;
    if (same) return [k, own === TILE.WATER_EDGE ? TILE.WATER : own];
    const wx = x + (noise(x, y, 23, 7) - 0.5) * 2 * WOBBLE;
    const wy = y + (noise(x, y, 23, 8) - 0.5) * 2 * WOBBLE;
    const cx = Math.floor(wx / TS);
    const cy = Math.floor(wy / TS);
    const score = [0, 0, 0, 0, 0, 0, 0];
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const kk = kindAt(cx + dx, cy + dy);
        if (!kk) continue;
        const ox = (cx + dx) * TS + TS / 2 - wx;
        const oy = (cy + dy) * TS + TS / 2 - wy;
        score[kk] += Math.exp(-(ox * ox + oy * oy) / SIGMA2);
      }
    let best = k;
    for (let i = 1; i < score.length; i++) if (score[i] > score[best]) best = i;
    // paint with a real tile of that kind nearby (keeps flowers and grass variety)
    let tile = PLAIN[best];
    const at = cy >= 0 && cy < H && cx >= 0 && cx < W ? ground[cy][cx] : -1;
    if (KIND[at] === best) tile = at;
    else if (k === best) tile = own;
    return [best, tile === TILE.WATER_EDGE ? TILE.WATER : tile];
  };

  const t0 = performance.now();
  const textures: string[] = [];
  for (let cy0 = 0; cy0 < H * TS; cy0 += CHUNK)
    for (let cx0 = 0; cx0 < W * TS; cx0 += CHUNK) {
      const cw = Math.min(CHUNK, W * TS - cx0);
      const ch = Math.min(CHUNK, H * TS - cy0);
      // kinds with a 3 px border, for the rims
      const P = 3;
      const bw = cw + 2 * P;
      const bh = ch + 2 * P;
      const kinds = new Uint8Array(bw * bh);
      const tiles = new Uint8Array(bw * bh);
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++) {
          const [k, t] = pick(cx0 + x - P, cy0 + y - P);
          kinds[y * bw + x] = k;
          tiles[y * bw + x] = t;
        }
      const cv = document.createElement('canvas');
      cv.width = cw;
      cv.height = ch;
      const c = cv.getContext('2d')!;
      const img = c.createImageData(cw, ch);
      const out = img.data;
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const b = (y + P) * bw + (x + P);
          const X = cx0 + x;
          const Y = cy0 + y;
          const src = tilePx[tiles[b]];
          const si = ((Y % TS) * TS + (X % TS)) * 4;
          let r = src[si];
          let g = src[si + 1];
          let bl = src[si + 2];
          const k = kinds[b];
          const up = kinds[b - bw];
          const up2 = kinds[b - 2 * bw];
          const up3 = kinds[b - 3 * bw];
          const dn = kinds[b + bw];
          const lf = kinds[b - 1];
          const rt = kinds[b + 1];
          const land = (q: number) => q !== WATER;
          let col: number[] | null = null;
          if (k === WATER) {
            // the bank: deep water under the edge, then a thin line of foam
            if (land(up) || land(up2)) col = DEEP;
            else if (land(up3)) col = FOAM;
            else if (land(lf) || land(rt)) col = DEEP;
          } else if (k !== 0 && dn === WATER) col = SHORE;
          else if (k === GRASS && (ROAD.has(up) || ROAD.has(dn) || ROAD.has(lf) || ROAD.has(rt))) col = RIM;
          if (col) [r, g, bl] = col;
          else {
            // the cozy materials, painted in world space so nothing repeats every tile
            const t = tiles[b];
            const keepFlower = t === TILE.FLOWERS && !(g > r && g > bl); // the blossoms on flower tiles
            const m = k === GRASS ? (keepFlower ? null : grassAt(X, Y)) : k === 5 ? flagAt(X, Y) : k === 2 ? cobbleAt(X, Y) : k === 3 ? dirtAt(X, Y) : k === 0 && t === TILE.WOOD ? plankAt(X, Y) : null;
            if (m) [r, g, bl] = m;
          }
          const o = (y * cw + x) * 4;
          out[o] = r;
          out[o + 1] = g;
          out[o + 2] = bl;
          out[o + 3] = 255;
        }
      c.putImageData(img, 0, 0);
      const key = `ground-${cx0}-${cy0}`;
      if (scene.textures.exists(key)) scene.textures.remove(key);
      scene.textures.addCanvas(key, cv);
      scene.add.image(cx0, cy0, key).setOrigin(0, 0).setDepth(-10);
      textures.push(key);
    }
  if (import.meta.env.DEV) console.info(`ground painted in ${Math.round(performance.now() - t0)} ms`);
  return textures;
}
