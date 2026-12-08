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
import { noise, R, THAI_GREEN } from './pixelkit';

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
          else if (k === GRASS) {
            // large soft patches, so the grass doesn't repeat like wallpaper
            const n = noise(X, Y, 56, 5);
            const f = n > 0.66 ? 1.035 : n < 0.32 ? 0.965 : 1;
            r *= f;
            g *= f;
            bl *= f;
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
