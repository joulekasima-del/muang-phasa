// Placeholder pixel art, drawn in code so the prototype needs no image files.
// Everything here can later be swapped for real art (asset packs or commissioned).

import { ASSETS } from './assetdefs';
import { drawSprite, type Asset } from './assetkit';
import { autoAsset } from './autoasset';
import Phaser from 'phaser';
import type { Look } from '../../shared/protocol';

export const TS = 16;
export const TILE = {
  GRASS: 0,
  GRASS2: 1,
  FLOWERS: 2,
  PATH: 3,
  WATER: 4,
  WATER_EDGE: 5,
  WOOD: 6,
  SAND: 7,
  STONE: 8,
  DIRT: 9,
  WALL_TOP: 10, // dark wooden beam at the top of an inside wall
  WALL: 11, // plaster wall with wood panelling
  WALL_SIDE: 12, // side / bottom walls seen from above
  CARPET: 13, // red karaoke carpet
  MAT: 14, // woven Thai mat
  DOORMAT: 15,
  VOID: 16, // nothing (outside the rooms)
  FLOORBOARD: 17, // lighter wooden floor for rooms
} as const;
const TILE_COUNT = 18;

import { TOWN_SPRITES } from './townart';
import { innBed, wardrobe, storageChest, storyPortal, buddyBoard, mapHouse, boathouse, festivalStage, woodFence, pottedPlant, lantern, lanternStand, lannaLanternSmall, R, THAI_GREEN, OUT, hash, mangoTree, bananaPlant, bush as kitBush, boat as kitBoat, skyFerry, frangipani } from './pixelkit';
import { REGION_SPRITES } from './regionart';
import { JUNGLE_SPRITES } from './jungleart';
import { ISLAND_SPRITES } from './islandart';

type C = CanvasRenderingContext2D;

const rect = (c: C, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const oval = (c: C, cx: number, cy: number, rx: number, ry: number, col: string) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++)
      if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) <= 1) c.fillRect(Math.floor(cx + x), Math.floor(cy + y), 1, 1);
};
const disc = (c: C, cx: number, cy: number, r: number, col: string) => oval(c, cx, cy, r, r, col);

function rand(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  return { cv, c };
}

export function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
  return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
}

// ---------- Tiles ----------

function speckle(c: C, base: string, cols: string[], n: number, seed: number) {
  rect(c, 0, 0, 16, 16, base);
  const r = rand(seed);
  for (let k = 0; k < n; k++) rect(c, Math.floor(r() * 16), Math.floor(r() * 16), 1, 1, cols[Math.floor(r() * cols.length)]);
}

/** A pixel from a fixed per-tile hash: the same tile always looks the same, so tiles join. */
const tp = (x: number, y: number, s: number) => hash(x, y, s);

/** Grass in the calm Thai greens (docs/art-style.md): pandan base, a few rice blades. */
function grass(c: C, seed: number, tufts: number) {
  const G = THAI_GREEN;
  rect(c, 0, 0, 16, 16, G.base);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (tp(x, y, seed) < 0.05) rect(c, x, y, 1, 1, G.soft);
  for (let k = 0; k < tufts; k++) {
    const x = Math.floor(tp(k, 1, seed) * 14) + 1;
    const y = Math.floor(tp(k, 2, seed) * 13) + 2;
    rect(c, x, y, 1, 2, G.blade);
    rect(c, x - 1, y + 1, 1, 1, G.edge);
    if (k % 2) rect(c, x, y, 1, 1, G.tip);
  }
}

function drawTile(c: C, i: number) {
  const G = THAI_GREEN;
  switch (i) {
    case TILE.GRASS:
      grass(c, 11, 3);
      break;
    case TILE.GRASS2:
      grass(c, 22, 6);
      break;
    case TILE.FLOWERS: {
      grass(c, 33, 2);
      // little flower clumps (not crosses, which look like twinkles): two-pixel blossoms
      // with a shaded lower half, a stem and a pair of leaves
      const fl: [number, number, string, string][] = [
        [3, 4, '#fbf3e0', R.cream[2]], // jasmine
        [11, 7, R.pink[3], R.pink[2]],
        [6, 12, R.gold[3], R.gold[2]],
      ];
      for (const [x, y, col, low] of fl) {
        rect(c, x, y + 2, 1, 2, G.edge);
        rect(c, x - 1, y + 3, 1, 1, G.blade);
        rect(c, x + 1, y + 3, 1, 1, G.blade);
        rect(c, x - 1, y, 2, 1, col);
        rect(c, x - 1, y + 1, 2, 1, low);
        rect(c, x + 1, y + 1, 1, 1, col);
      }
      break;
    }
    case TILE.PATH: {
      // warm cobbles with dark joints, lit from the top left
      const [d, b, l, h] = R.cream;
      rect(c, 0, 0, 16, 16, d);
      [0, 5, 10].forEach((y, ri) => {
        for (let x = ri % 2 ? -4 : 0; x < 16; x += 8) {
          rect(c, x + 1, y + 1, 6, 4, b);
          rect(c, x + 1, y + 1, 6, 1, l);
          rect(c, x + 1, y + 1, 1, 3, l);
          rect(c, x + 2, y + 1, 2, 1, h);
        }
      });
      break;
    }
    case TILE.WATER:
    case TILE.WATER_EDGE: {
      const W = R.water;
      rect(c, 0, 0, 16, 16, W[1]);
      rect(c, 3, 5, 4, 1, W[2]);
      rect(c, 10, 12, 3, 1, W[2]);
      if (i === TILE.WATER_EDGE) {
        rect(c, 0, 0, 16, 1, G.edge);
        rect(c, 0, 1, 16, 2, W[0]);
        rect(c, 0, 3, 16, 1, W[2]);
      }
      break;
    }
    case TILE.WOOD: {
      // teak deck boards with dark gaps and little nails
      const T = R.teak;
      rect(c, 0, 0, 16, 16, T[2]);
      for (let y = 0; y < 16; y += 8) {
        rect(c, 0, y, 16, 1, T[3]);
        rect(c, 0, y + 7, 16, 1, T[1]);
        const jx = (y * 5 + 3) % 16;
        rect(c, jx, y + 1, 1, 6, T[1]);
        rect(c, (jx + 6) % 16, y + 3, 1, 1, T[0]);
      }
      break;
    }
    case TILE.SAND:
      rect(c, 0, 0, 16, 16, '#e6d3a0');
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const v = tp(x, y, 55);
          if (v < 0.07) rect(c, x, y, 1, 1, '#d2bb84');
          else if (v > 0.95) rect(c, x, y, 1, 1, '#f4e6c0');
        }
      break;
    case TILE.STONE: {
      // the plaza: big cream slabs
      const [d, b, l, h] = R.cream;
      rect(c, 0, 0, 16, 16, l);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (tp(x, y, 66) < 0.06) rect(c, x, y, 1, 1, b);
      rect(c, 0, 7, 16, 1, b);
      rect(c, 0, 15, 16, 1, b);
      rect(c, 7, 0, 1, 7, b);
      rect(c, 15, 8, 1, 7, b);
      rect(c, 0, 0, 7, 1, h);
      rect(c, 8, 8, 7, 1, h);
      rect(c, 6, 6, 1, 1, d);
      break;
    }
    case TILE.DIRT: {
      const D = R.dirt;
      rect(c, 0, 0, 16, 16, D[2]);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const v = tp(x, y, 77);
          if (v < 0.1) rect(c, x, y, 1, 1, D[1]);
          else if (v > 0.94) rect(c, x, y, 1, 1, D[3]);
        }
      break;
    }
    case TILE.WALL_TOP:
      rect(c, 0, 0, 16, 16, '#5b3a29');
      rect(c, 0, 12, 16, 4, '#7a4e2d');
      rect(c, 0, 12, 16, 1, '#8e5e37');
      break;
    case TILE.WALL:
      rect(c, 0, 0, 16, 16, '#f3e6c8');
      rect(c, 0, 0, 16, 2, '#e3d2ae');
      rect(c, 0, 9, 16, 7, '#a0653b');
      rect(c, 0, 9, 16, 1, '#c68956');
      rect(c, 7, 10, 1, 6, '#8a5634');
      rect(c, 0, 15, 16, 1, '#6e4528');
      break;
    case TILE.WALL_SIDE:
      rect(c, 0, 0, 16, 16, '#5b3a29');
      rect(c, 3, 0, 10, 16, '#6e4528');
      rect(c, 3, 0, 1, 16, '#7f5532');
      break;
    case TILE.CARPET:
      rect(c, 0, 0, 16, 16, '#a8322d');
      for (let i = 0; i < 16; i += 4) {
        rect(c, i, i, 2, 2, '#c9483b');
        rect(c, (i + 8) % 16, i, 2, 2, '#8e2622');
      }
      rect(c, 7, 7, 2, 2, '#f2c14e');
      break;
    case TILE.MAT:
      rect(c, 0, 0, 16, 16, '#d8bd85');
      for (let y = 0; y < 16; y += 2) rect(c, (y % 4) * 2, y, 16, 1, '#c9aa6e');
      for (let x = 0; x < 16; x += 4) rect(c, x, 0, 1, 16, '#e6d0a0');
      break;
    case TILE.DOORMAT:
      rect(c, 0, 0, 16, 16, '#c98b5a');
      rect(c, 2, 3, 12, 10, '#6aa84f');
      rect(c, 3, 4, 10, 8, '#7cb35b');
      rect(c, 4, 7, 8, 1, '#f2c14e');
      break;
    case TILE.VOID:
      rect(c, 0, 0, 16, 16, '#2b1d16');
      break;
    case TILE.FLOORBOARD:
      rect(c, 0, 0, 16, 16, '#d39563');
      for (let y = 0; y < 16; y += 4) {
        rect(c, 0, y, 16, 1, '#dea877');
        rect(c, 0, y + 3, 16, 1, '#b7794a');
        rect(c, (y * 7 + 5) % 16, y, 1, 3, '#b7794a');
      }
      break;
  }
}

/** Ground tiles get a 1px border copied from their own edges ("extruded"),
 *  so a camera stopping between pixels never shows a hairline gap. */
export const TILE_MARGIN = 1;
export const TILE_SPACING = 2;

function tilesCanvas() {
  const step = TS + TILE_SPACING;
  const { cv, c } = makeCanvas(step * TILE_COUNT, TS + TILE_SPACING);
  const one = makeCanvas(TS, TS);
  for (let i = 0; i < TILE_COUNT; i++) {
    one.c.clearRect(0, 0, TS, TS);
    drawTile(one.c, i);
    const x = TILE_MARGIN + i * step;
    const y = TILE_MARGIN;
    c.drawImage(one.cv, x, y);
    // copy edges outward
    c.drawImage(one.cv, 0, 0, 1, TS, x - 1, y, 1, TS);
    c.drawImage(one.cv, TS - 1, 0, 1, TS, x + TS, y, 1, TS);
    c.drawImage(one.cv, 0, 0, TS, 1, x, y - 1, TS, 1);
    c.drawImage(one.cv, 0, TS - 1, TS, 1, x, y + TS, TS, 1);
    // corners
    c.drawImage(one.cv, 0, 0, 1, 1, x - 1, y - 1, 1, 1);
    c.drawImage(one.cv, TS - 1, 0, 1, 1, x + TS, y - 1, 1, 1);
    c.drawImage(one.cv, 0, TS - 1, 1, 1, x - 1, y + TS, 1, 1);
    c.drawImage(one.cv, TS - 1, TS - 1, 1, 1, x + TS, y + TS, 1, 1);
  }
  return cv;
}

// ---------- Sprites ----------

type Painter = (c: C) => void;
const SPRITES: Record<string, [number, number, Painter]> = {
  tree: [
    32,
    40,
    (c) => {
      oval(c, 16, 37, 10, 3, 'rgba(40,25,10,0.22)');
      rect(c, 13, 26, 6, 12, '#7a4e2d');
      rect(c, 13, 26, 2, 12, '#8e5e37');
      disc(c, 16, 16, 13, '#4b873c');
      disc(c, 14, 14, 11, '#5c9e46');
      disc(c, 11, 10, 6, '#76b957');
      disc(c, 21, 20, 4, '#4b873c');
      rect(c, 9, 8, 2, 1, '#9bd77a');
    },
  ],
  tree2: [
    32,
    40,
    (c) => {
      // frangipani (ลีลาวดี) tree
      oval(c, 16, 37, 10, 3, 'rgba(40,25,10,0.22)');
      rect(c, 14, 24, 4, 14, '#8a6a52');
      rect(c, 10, 22, 4, 2, '#8a6a52');
      rect(c, 18, 21, 5, 2, '#8a6a52');
      disc(c, 16, 15, 12, '#4f8f44');
      disc(c, 15, 13, 10, '#63a64d');
      const r = rand(5);
      for (let k = 0; k < 14; k++) {
        const x = 6 + Math.floor(r() * 20),
          y = 5 + Math.floor(r() * 18);
        rect(c, x, y, 2, 2, '#fff7ea');
        rect(c, x, y, 1, 1, '#ffd36b');
      }
    },
  ],
  spirit: [
    72,
    80,
    (c) => {
      // The Spirit Tree: a big sacred tree wrapped in colourful cloth, with floating lights
      oval(c, 36, 76, 22, 4, 'rgba(40,25,10,0.25)');
      rect(c, 28, 48, 16, 28, '#6b4428');
      rect(c, 28, 48, 4, 28, '#7f5532');
      rect(c, 24, 70, 6, 6, '#6b4428');
      rect(c, 42, 70, 6, 6, '#6b4428');
      const bands = ['#d9443a', '#f2c14e', '#3f9b57', '#d9443a'];
      bands.forEach((col, i) => {
        rect(c, 28, 54 + i * 4, 16, 2, col);
        rect(c, 28, 54 + i * 4, 16, 1, shade(col, 0.25));
      });
      rect(c, 40, 58, 2, 8, '#f2c14e');
      disc(c, 36, 28, 28, '#3f7a39');
      disc(c, 33, 25, 24, '#4f9145');
      disc(c, 26, 18, 12, '#66ad55');
      disc(c, 48, 32, 10, '#3f7a39');
      disc(c, 22, 34, 8, '#4f9145');
      const r = rand(9);
      for (let k = 0; k < 18; k++) {
        const x = 10 + Math.floor(r() * 52),
          y = 6 + Math.floor(r() * 40);
        rect(c, x, y, 2, 2, '#fff3a6');
        rect(c, x, y, 1, 1, '#ffffff');
      }
    },
  ],
  lantern: [14, 40, (c) => c.drawImage(lantern(), 0, 0)],
  glow: [
    32,
    32,
    (c) => {
      for (let r = 15; r > 0; r--) {
        c.fillStyle = `rgba(255,200,110,${0.012 * (16 - r)})`;
        c.beginPath();
        c.arc(16, 16, r, 0, Math.PI * 2);
        c.fill();
      }
    },
  ],
  table: [
    26,
    20,
    (c) => {
      oval(c, 13, 17, 11, 3, 'rgba(40,25,10,0.25)');
      rect(c, 11, 10, 4, 7, '#6e4528');
      oval(c, 13, 8, 12, 6, '#8a5634');
      oval(c, 13, 7, 11, 5, '#c08552');
      rect(c, 7, 5, 6, 1, '#d79c68');
      // teacups
      rect(c, 8, 6, 3, 2, '#fdf6e3');
      rect(c, 16, 8, 3, 2, '#fdf6e3');
    },
  ],
  chesstable: [
    22,
    20,
    (c) => {
      oval(c, 11, 17, 9, 3, 'rgba(40,25,10,0.25)');
      rect(c, 4, 12, 2, 5, '#6e4528');
      rect(c, 16, 12, 2, 5, '#6e4528');
      rect(c, 1, 1, 20, 12, '#7a4e2d');
      rect(c, 2, 2, 18, 10, '#5b3a29');
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 8; x++) rect(c, 3 + x * 2, 2 + y * 2, 2, 2, (x + y) % 2 ? '#6b4a2f' : '#f0e0c0');
    },
  ],
  stool: [
    12,
    10,
    (c) => {
      oval(c, 6, 8, 5, 2, 'rgba(40,25,10,0.2)');
      rect(c, 3, 4, 6, 4, '#7a4e2d');
      oval(c, 6, 3, 5, 3, '#e8834a');
      rect(c, 3, 2, 4, 1, '#f4a46f');
    },
  ],
  teacounter: [
    64,
    26,
    (c) => {
      rect(c, 0, 10, 64, 16, '#8a5a35');
      rect(c, 0, 10, 64, 2, '#6e4528');
      for (let x = 4; x < 64; x += 10) rect(c, x, 13, 1, 12, '#7a4e2d');
      rect(c, 0, 6, 64, 5, '#c98b5a');
      rect(c, 0, 6, 64, 1, '#ddaa7a');
      // teapots and jars
      disc(c, 10, 3, 3, '#3f9b8f');
      rect(c, 13, 2, 3, 1, '#3f9b8f');
      rect(c, 9, -1, 3, 2, '#2f7a70');
      rect(c, 22, 1, 5, 5, '#f2c14e');
      rect(c, 30, 2, 3, 4, '#fdf6e3');
      rect(c, 35, 2, 3, 4, '#fdf6e3');
      disc(c, 50, 3, 3, '#d65d4a');
      rect(c, 53, 2, 3, 1, '#d65d4a');
      rect(c, 58, 1, 4, 5, '#9ccf6a');
    },
  ],
  // Night market cart: by day covered with a cloth and a sign; at night open with its food
  nightstall: [44, 40, (c) => marketCart(c, null)],
  nightstall_moo: [44, 40, (c) => marketCart(c, 'moo')],
  nightstall_roti: [44, 40, (c) => marketCart(c, 'roti')],
  stringlights: [
    112,
    14,
    (c) => {
      // a sagging wire of coloured bulbs across the market
      const cols = ['#ffd45c', '#ff8a5c', '#9be37a', '#7ac8ff', '#ff7ab8'];
      for (let x = 0; x < 112; x++) {
        const y = 3 + Math.round(6 * Math.sin((Math.PI * (x % 56)) / 56));
        rect(c, x, y, 1, 1, '#3a2618');
        if (x % 7 === 3) {
          rect(c, x - 1, y + 1, 3, 3, cols[(x / 7) % cols.length | 0]);
          rect(c, x, y + 1, 1, 1, '#ffffff');
        }
      }
    },
  ],
  krathong: [
    16,
    12,
    (c) => {
      // banana-leaf krathong with a lotus, marigolds and a candle
      oval(c, 8, 9, 7, 2.5, '#3f7d2f');
      oval(c, 8, 8, 6, 2, '#5aa03f');
      for (let i = 0; i < 6; i++) rect(c, 3 + i * 2, 5 + (i % 2), 2, 2, i % 2 ? '#f2c14e' : '#f48fb1');
      rect(c, 7, 2, 2, 4, '#fdf6e3');
      rect(c, 7, 0, 2, 2, '#ffb35c');
      rect(c, 8, 0, 1, 1, '#fff1b0');
    },
  ],
  shopstall: [
    52,
    46,
    (c) => {
      // Nong Fah's market stall: striped awning, hats and scarves on display
      oval(c, 26, 43, 24, 3, 'rgba(40,25,10,0.25)');
      rect(c, 4, 12, 2, 31, '#6e4528'); // posts
      rect(c, 46, 12, 2, 31, '#6e4528');
      for (let i = 0; i < 12; i++) rect(c, 1 + i * 4, 4, 4, 9, i % 2 ? '#fdf6e3' : '#e86a8a'); // awning
      for (let i = 0; i < 12; i++) oval(c, 3 + i * 4, 13, 2, 1.5, i % 2 ? '#fdf6e3' : '#e86a8a');
      rect(c, 0, 3, 52, 2, '#c9483b');
      rect(c, 20, 0, 12, 4, '#f2c14e'); // sign
      rect(c, 22, 1, 8, 2, '#c9483b');
      // hanging scarves (pha khao ma) and a garland
      rect(c, 9, 15, 4, 9, '#4f86c6');
      rect(c, 10, 16, 1, 1, '#c9483b');
      rect(c, 11, 19, 1, 1, '#c9483b');
      rect(c, 10, 22, 1, 1, '#c9483b');
      rect(c, 39, 15, 4, 8, '#6aa84f');
      rect(c, 40, 17, 2, 1, '#f2c14e');
      for (let i = 0; i < 6; i++) rect(c, 16 + i * 3, 15 + (i % 2), 2, 2, '#ffffff');
      // counter
      rect(c, 2, 30, 48, 13, '#a86a3d');
      rect(c, 2, 30, 48, 3, '#c08552');
      for (let x = 6; x < 48; x += 8) rect(c, x, 34, 1, 9, '#8a5634');
      // hats on the counter: straw hat, red cap, ngob
      oval(c, 12, 29, 6, 1.5, '#e3c27a');
      rect(c, 9, 25, 6, 4, '#d9b45f');
      rect(c, 9, 27, 6, 1, '#c9483b');
      rect(c, 21, 25, 8, 4, '#c9483b');
      rect(c, 19, 28, 5, 1, '#9e2f27');
      rect(c, 32, 28, 12, 1, '#b8913f');
      rect(c, 34, 27, 8, 1, '#d4b062');
      rect(c, 36, 26, 4, 1, '#d4b062');
      rect(c, 37, 25, 2, 1, '#e3c27a');
    },
  ],
  ramencart: [
    58,
    46,
    (c) => {
      oval(c, 29, 43, 26, 3, 'rgba(40,25,10,0.25)');
      rect(c, 6, 8, 2, 18, '#5b3a29');
      rect(c, 50, 8, 2, 18, '#5b3a29');
      for (let x = 0; x < 58; x += 6) rect(c, x, 0, 3, 10, '#d9443a');
      for (let x = 3; x < 58; x += 6) rect(c, x, 0, 3, 10, '#fdf6e3');
      rect(c, 0, 9, 58, 2, '#a8322d');
      rect(c, 2, 24, 54, 16, '#b7794a');
      rect(c, 2, 24, 54, 2, '#d39563');
      rect(c, 2, 38, 54, 2, '#8a5634');
      rect(c, 18, 28, 22, 8, '#d9443a');
      oval(c, 29, 32, 5, 2, '#fdf6e3');
      rect(c, 26, 31, 6, 1, '#f2c14e');
      // pot with steam
      rect(c, 40, 18, 10, 6, '#8d8d94');
      rect(c, 40, 18, 10, 1, '#b4b4bc');
      rect(c, 42, 12, 1, 3, 'rgba(255,255,255,0.7)');
      rect(c, 45, 10, 1, 4, 'rgba(255,255,255,0.7)');
      rect(c, 48, 13, 1, 2, 'rgba(255,255,255,0.7)');
      disc(c, 10, 41, 4, '#4a2f20');
      disc(c, 48, 41, 4, '#4a2f20');
      disc(c, 10, 41, 1, '#a07050');
      disc(c, 48, 41, 1, '#a07050');
    },
  ],
  pillar: [
    10,
    34,
    (c) => {
      oval(c, 5, 32, 4, 1, 'rgba(40,25,10,0.25)');
      rect(c, 2, 2, 6, 31, '#a8322d');
      rect(c, 2, 2, 2, 31, '#c0463e');
      rect(c, 1, 0, 8, 3, '#f2c14e');
      rect(c, 1, 30, 8, 3, '#f2c14e');
    },
  ],
  // the Afternoon Tea Sala's cover: a striped market awning with a scalloped edge
  roof: [
    72,
    22,
    (c) => {
      for (let y = 3; y < 15; y++) {
        const hw = 30 + (y - 3) * 0.4;
        for (let x = Math.ceil(36 - hw); x <= Math.floor(36 + hw); x++) {
          const red = Math.floor((x + 3) / 6) % 2 === 0;
          const ramp = red ? R.roof : R.cream;
          rect(c, x, y, 1, 1, ramp[y < 5 ? 3 : y > 12 ? 1 : 2]);
        }
      }
      for (let x = 2; x < 70; x++) {
        const k = (x + 3) % 6;
        if (k > 0 && k < 5 && Math.floor((x + 3) / 6) % 2 === 0) rect(c, x, 15, 1, k === 1 || k === 4 ? 1 : 2, R.roof[1]);
        else if (k > 0 && k < 5) rect(c, x, 15, 1, k === 1 || k === 4 ? 1 : 2, R.cream[1]);
      }
      rect(c, 5, 1, 62, 2, R.gold[2]);
      rect(c, 5, 1, 62, 1, R.gold[3]);
    },
  ],
  chedi: [
    34,
    60,
    (c) => {
      oval(c, 17, 57, 15, 3, 'rgba(40,25,10,0.22)');
      rect(c, 2, 48, 30, 10, '#e8e2d6');
      rect(c, 2, 48, 30, 2, '#fffaf0');
      rect(c, 6, 40, 22, 8, '#efe9dd');
      rect(c, 6, 40, 22, 1, '#fffaf0');
      oval(c, 17, 32, 10, 9, '#f4efe4');
      oval(c, 15, 30, 6, 6, '#fffaf2');
      rect(c, 14, 14, 6, 10, '#efe9dd');
      for (let y = 0; y < 14; y++) rect(c, 17 - (14 - y) / 5, y, ((14 - y) / 5) * 2 + 1, 1, '#f2c14e');
      rect(c, 2, 56, 30, 2, '#cfc6b4');
    },
  ],
  lotus: [
    12,
    7,
    (c) => {
      oval(c, 6, 4, 5, 2, '#4f9145');
      rect(c, 6, 3, 1, 2, '#3f7a39');
      rect(c, 4, 1, 3, 2, '#f28fb0');
      rect(c, 5, 0, 1, 1, '#fbc2d6');
    },
  ],
  bush: [
    18,
    14,
    (c) => {
      oval(c, 9, 12, 8, 2, 'rgba(40,25,10,0.2)');
      disc(c, 6, 7, 5, '#4b873c');
      disc(c, 12, 7, 5, '#4b873c');
      disc(c, 9, 5, 5, '#5c9e46');
      rect(c, 7, 3, 2, 1, '#86c766');
      rect(c, 4, 6, 2, 2, '#f28fb0');
      rect(c, 12, 4, 2, 2, '#f28fb0');
    },
  ],
  pot: [
    14,
    18,
    (c) => {
      rect(c, 3, 10, 8, 7, '#c0663e');
      rect(c, 2, 9, 10, 2, '#d4794e');
      disc(c, 7, 5, 5, '#4f9145');
      disc(c, 5, 4, 2, '#66ad55');
    },
  ],
  sign: [
    16,
    20,
    (c) => {
      oval(c, 8, 18, 4, 1, 'rgba(40,25,10,0.25)');
      rect(c, 7, 9, 2, 9, '#5b3a29');
      rect(c, 1, 1, 14, 9, '#7a4e2d');
      rect(c, 2, 2, 12, 7, '#d8a66c');
      rect(c, 4, 4, 8, 1, '#7a4e2d');
      rect(c, 4, 6, 6, 1, '#7a4e2d');
    },
  ],
  boat: [
    44,
    16,
    (c) => {
      rect(c, 4, 8, 36, 5, '#7a4e2d');
      rect(c, 2, 6, 4, 4, '#7a4e2d');
      rect(c, 38, 6, 4, 4, '#7a4e2d');
      rect(c, 4, 8, 36, 1, '#a0653b');
      const fruit = ['#f2c14e', '#d9443a', '#9ccf6a', '#e8834a', '#8e6cc0'];
      for (let i = 0; i < 9; i++) disc(c, 9 + i * 3, 6, 1, fruit[i % fruit.length]);
      // seller with straw hat
      rect(c, 30, 2, 5, 5, '#4f86c6');
      rect(c, 28, 1, 9, 1, '#e3c27a');
      rect(c, 30, -1, 5, 2, '#d4b062');
    },
  ],
  bird: [16, 16, (c) => drawBird(c)],
};

export function drawBird(c: C) {
  // Khun Thong, the hill myna (นกขุนทอง)
  rect(c, 2, 9, 4, 2, '#1d1d24');
  disc(c, 8, 9, 4, '#1d1d24');
  disc(c, 10, 5, 3, '#23232c');
  rect(c, 5, 8, 3, 2, '#ffffff');
  rect(c, 13, 5, 2, 2, '#f7a531');
  rect(c, 9, 7, 3, 1, '#ffd24a');
  rect(c, 11, 4, 1, 1, '#ffffff');
  rect(c, 7, 13, 1, 2, '#f7a531');
  rect(c, 9, 13, 1, 2, '#f7a531');
  rect(c, 9, 3, 1, 1, '#4a4a5a');
}

export function birdDataUrl(scale = 4) {
  const { cv, c } = makeCanvas(16, 16);
  drawBird(c);
  const big = makeCanvas(16 * scale, 16 * scale);
  big.c.drawImage(cv, 0, 0, 16 * scale, 16 * scale);
  return big.cv.toDataURL();
}

// ---------- Characters ----------

export const SKINS = ['#ffe3c8', '#f6c9a0', '#e2a878', '#c08458', '#8a5a3b', '#f9ead8', '#a8704a', '#6e4630'];
export const HAIR_COLORS = ['#2b1d16', '#5b3a29', '#a0653b', '#e6c270', '#b8423a', '#7a62c9', '#1c1c2c', '#c8c8c8', '#2f7f6f'];
export const OUTFITS = ['#e8834a', '#4f86c6', '#6aa84f', '#d65d8b', '#8e6cc0', '#e9b949', '#f4efe2', '#2e3446', '#c9483b'];
export const EYE_COLORS = ['#2b1d16', '#5b3a29', '#3d6fa0', '#4f8a3c', '#8a6a2b', '#6a4a8a'];
/** short, long, bun, bob, spiky, twin buns, ponytail, crew cut */
export const HAIR_STYLES = 8;
export const EYE_STYLES = 4; // dots, big and shiny, smiling, with lashes
export const BROW_STYLES = 4; // none, thin, thick, arched
export const BEARD_STYLES = 4; // none, stubble, moustache, full beard
export const OUTFIT_STYLES = 5; // tee, dress, chud thai, overalls, hoodie
const LINE = '#2b1d14'; // the new style's warm dark outline

/** dir: 0 down, 1 left, 2 right, 3 up. frame: 0 idle, 1 step A, 2 step B, 3 sitting. Frame is 16x24.
 *  Drawn in the new style (docs/art-style.md): shaded, with a dark outline around the figure. */
export function drawChar(c: C, ox: number, oy: number, dir: number, frame: number, look: Look) {
  // the figure is drawn on its own small canvas, outlined, then put down over a soft shadow
  const fig = document.createElement('canvas');
  fig.width = 16;
  fig.height = 24;
  const f = fig.getContext('2d')!;
  drawFigure(f, dir, frame, look);
  const d = f.getImageData(0, 0, 16, 24).data;
  const a = (x: number, y: number) => (x < 0 || y < 0 || x >= 16 || y >= 24 ? 0 : d[(y * 16 + x) * 4 + 3]);
  f.fillStyle = LINE;
  for (let y = 0; y < 24; y++) for (let x = 0; x < 16; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) f.fillRect(x, y, 1, 1);
  c.fillStyle = 'rgba(40,25,10,0.25)';
  c.fillRect(ox + 4, oy + 21, 8, 2);
  c.drawImage(fig, ox, oy);
}

function drawFigure(c: C, dir: number, frame: number, look: Look) {
  const flip = dir === 2;
  const side = dir === 1 || dir === 2;
  const front = dir === 0;
  const back = dir === 3;
  const P = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col;
    c.fillRect(flip ? 16 - x - w : x, y, w, h);
  };
  const skin = SKINS[look.skin % SKINS.length];
  const skinD = shade(skin, -0.15);
  const skinL = shade(skin, 0.08);
  const hc = HAIR_COLORS[look.hairColor % HAIR_COLORS.length];
  const hd = shade(hc, -0.3);
  const hl = shade(hc, 0.35);
  const oc = OUTFITS[look.outfit % OUTFITS.length];
  const od = shade(oc, -0.25);
  const ol = shade(oc, 0.18);
  const style = (look.style ?? 0) % OUTFIT_STYLES;
  const skirt = style === 1 || style === 2; // dress or pha sin
  const pants = style === 3 ? od : '#4a3a33';
  const shoe = '#2c211c';
  const sit = frame === 3;
  const s = sit ? 2 : 0;

  // legs (a long skirt covers them)
  if (!sit) {
    if (skirt) {
      P(5, 20, 2, 1, shoe);
      P(9, 20, 2, 1, shoe);
    } else if (side) {
      if (frame === 1) {
        P(4, 18, 2, 3, pants);
        P(10, 18, 2, 3, pants);
        P(4, 20, 2, 1, shoe);
        P(10, 20, 2, 1, shoe);
      } else if (frame === 2) {
        P(5, 18, 2, 3, pants);
        P(9, 18, 2, 3, pants);
        P(5, 20, 2, 1, shoe);
        P(9, 20, 2, 1, shoe);
      } else {
        P(6, 18, 4, 3, pants);
        P(6, 20, 4, 1, shoe);
      }
    } else {
      const lh = frame === 1 ? 2 : 3;
      const rh = frame === 2 ? 2 : 3;
      P(5, 18, 2, lh, pants);
      P(9, 18, 2, rh, pants);
      P(5, 17 + lh, 2, 1, shoe);
      P(9, 17 + rh, 2, 1, shoe);
    }
  } else if (front) {
    P(5, 20, 2, 1, shoe);
    P(9, 20, 2, 1, shoe);
  }

  // body: lit from the left
  const bodyH = skirt && !sit ? 8 : 6;
  P(4, 12 + s, 8, bodyH, oc);
  P(4, 12 + s, 2, bodyH, ol);
  P(11, 12 + s, 1, bodyH, od);
  P(4, 11 + s + bodyH, 8, 1, od);
  if (style === 1 && !sit) P(4, 16 + s, 8, 1, ol); // the dress's waist
  if (style === 2) {
    // chud thai: a gold sabai sash over one shoulder and a gold hem on the pha sin
    if (!back) for (let k = 0; k < 6; k++) P(4 + k, 12 + s + k, 1, 1, k % 2 ? '#dcae3a' : '#f6dd7a');
    else for (let k = 0; k < 6; k++) P(11 - k, 12 + s + k, 1, 1, '#dcae3a');
    if (!sit) P(4, 18 + s, 8, 1, '#dcae3a');
  }
  if (style === 3 && !back) {
    P(5, 12 + s, 1, 3, od); // overall straps and bib
    P(10, 12 + s, 1, 3, od);
    P(5, 14 + s, 6, 3, od);
    P(7, 15 + s, 2, 1, '#f6dd7a');
  }
  if (style === 4) {
    P(4, 12 + s, 8, 1, od); // the hoodie's hood edge and pocket
    if (front) P(6, 15 + s, 4, 2, od);
    if (back) P(5, 11 + s, 6, 2, od);
  }
  if (style === 0 && front) P(6, 12 + s, 4, 1, skinD); // tee neckline
  if (look.extra === 'apron' && !back) {
    P(5, 13 + s, 6, 5, '#fdf6e3');
    P(5, 13 + s, 6, 1, '#e8d9b5');
  }
  if (look.extra === 'chef' && !back) P(6, 12 + s, 4, 6, '#ffffff');
  if (front) P(7, 12 + s, 2, 1, skin);

  // arms
  const sleeve = style === 2 ? skin : od;
  if (side) {
    const sw = frame === 1 ? -1 : frame === 2 ? 1 : 0;
    P(7 + sw, 13 + s, 2, 4, sleeve);
    P(7 + sw, 17 + s, 2, 1, skin);
  } else {
    const a = frame === 1 ? 1 : 0;
    const b = frame === 2 ? 1 : 0;
    P(3, 13 + s - a, 1, 4, style === 2 ? skin : ol);
    P(12, 13 + s - b, 1, 4, sleeve);
    P(3, 17 + s - a, 1, 1, skin);
    P(12, 17 + s - b, 1, 1, skinD);
  }

  // head: round, lit from the top left
  P(4, 2 + s, 8, 1, skin);
  P(3, 3 + s, 10, 8, skin);
  P(4, 3 + s, 3, 2, skinL);
  P(12, 4 + s, 1, 6, skinD);
  P(4, 11 + s, 8, 1, skinD);

  // face
  const eyes = (look.eyes ?? 0) % EYE_STYLES;
  const iris = EYE_COLORS[(look.eyeColor ?? 0) % EYE_COLORS.length];
  const brows = (look.brows ?? 0) % BROW_STYLES;
  const beard = (look.beard ?? 0) % BEARD_STYLES;
  const eye = (x: number) => {
    if (eyes === 0) P(x, 7 + s, 1, 2, iris);
    else if (eyes === 1) {
      P(x, 6 + s, 1, 3, iris);
      P(x, 6 + s, 1, 1, '#ffffff');
    } else if (eyes === 2) {
      P(x - 1, 8 + s, 1, 1, iris); // a smiling ^ shape
      P(x, 7 + s, 1, 1, iris);
      P(x + 1, 8 + s, 1, 1, iris);
    } else {
      P(x, 7 + s, 1, 2, iris);
      P(x + (x < 8 ? -1 : 1), 6 + s, 1, 1, LINE); // lashes
    }
  };
  const brow = (x: number, w: number) => {
    if (brows === 1) P(x, 5 + s, w, 1, hd);
    else if (brows === 2) P(x - (x < 8 ? 1 : 0), 5 + s, w + 1, 1, hd);
    else if (brows === 3) {
      P(x, 5 + s, w, 1, hd);
      P(x + (x < 8 ? -1 : w), 6 + s, 1, 1, hd);
    }
  };
  if (front) {
    eye(5);
    eye(10);
    brow(4, 2);
    brow(10, 2);
    P(4, 9 + s, 1, 1, '#f2a0a0');
    P(11, 9 + s, 1, 1, '#f2a0a0');
    P(7, 10 + s, 2, 1, shade(skin, -0.3)); // mouth
    if (beard === 1) for (const x of [5, 7, 9, 10]) P(x, 10 + s, 1, 1, skinD);
    if (beard === 2) P(6, 9 + s, 4, 1, hc);
    if (beard === 3) {
      P(3, 8 + s, 1, 3, hc);
      P(12, 8 + s, 1, 3, hc);
      P(4, 10 + s, 8, 2, hc);
      P(6, 9 + s, 4, 1, hc);
      P(7, 10 + s, 2, 1, shade(skin, -0.3));
    }
  } else if (side) {
    eye(4);
    brow(3, 2);
    P(3, 9 + s, 1, 1, '#f2a0a0');
    if (beard === 2) P(3, 9 + s, 2, 1, hc);
    if (beard === 3) P(3, 9 + s, 5, 3, hc);
    if (beard === 1) P(4, 10 + s, 3, 1, skinD);
  } else if (beard === 3) P(3, 9 + s, 10, 2, hc);

  // hair
  const st = look.hair % HAIR_STYLES; // 0 short, 1 long, 2 bun, 3 bob, 4 spiky, 5 twin buns, 6 ponytail, 7 crew cut
  if (st === 7) {
    // crew cut: a thin cap of hair
    if (back) P(3, 2 + s, 10, 6, hc);
    else {
      P(4, 2 + s, 8, 1, hc);
      P(3, 3 + s, 10, 1, hc);
      if (side) P(9, 3 + s, 4, 3, hc);
    }
  } else if (back) {
    P(4, 1 + s, 8, 1, hc);
    P(3, 2 + s, 10, 9, hc);
    P(4, 2 + s, 3, 1, hl);
    P(4, 10 + s, 8, 1, hd);
    if (st === 1) {
      P(3, 11 + s, 10, 3, hc);
      P(3, 13 + s, 10, 1, hd);
    }
    if (st === 3) P(3, 10 + s, 10, 2, hc);
    if (st === 6) {
      P(7, 11 + s, 2, 4, hc); // ponytail
      P(7, 14 + s, 2, 1, hd);
    }
  } else if (side) {
    P(4, 1 + s, 8, 1, hc);
    P(3, 2 + s, 10, 3, hc);
    P(8, 5 + s, 5, 4, hc);
    P(3, 5 + s, 2, 1, hc);
    P(5, 2 + s, 3, 1, hl);
    if (st === 1) P(9, 9 + s, 4, 5, hc);
    if (st === 3) P(9, 9 + s, 4, 2, hc);
    if (st === 6) P(13, 4 + s, 2, 6, hc);
  } else {
    P(4, 1 + s, 8, 1, hc);
    P(3, 2 + s, 10, 3, hc);
    P(3, 5 + s, 1, 2, hc);
    P(12, 5 + s, 1, 2, hc);
    P(4, 5 + s, 3, 1, hc);
    P(9, 5 + s, 2, 1, hc);
    P(5, 2 + s, 3, 1, hl);
    if (st === 1) {
      P(2, 5 + s, 2, 9, hc);
      P(12, 5 + s, 2, 9, hc);
      P(2, 13 + s, 2, 1, hd);
      P(12, 13 + s, 2, 1, hd);
    }
    if (st === 3) {
      P(2, 4 + s, 2, 6, hc);
      P(12, 4 + s, 2, 6, hc);
    }
    if (st === 6) P(13, 5 + s, 1, 4, hc);
  }
  if (st === 2) {
    if (side) P(10, s, 3, 2, hc);
    else P(6, s, 4, 2, hc);
  }
  if (st === 4) {
    // spikes along the top
    for (const x of side ? [4, 7, 10] : [3, 6, 9, 12]) P(x, s, 1, 2, hc);
  }
  if (st === 5 && !side) {
    // twin buns
    P(1, 1 + s, 3, 3, hc);
    P(12, 1 + s, 3, 3, hc);
    P(1, 1 + s, 1, 1, hl);
    P(12, 1 + s, 1, 1, hl);
  } else if (st === 5) P(10, s, 3, 3, hc);
  if (look.extra === 'chef') {
    P(4, s, 8, 3, '#ffffff');
    P(3, 1 + s, 10, 2, '#ffffff');
    P(4, 3 + s, 8, 1, '#e5e5e5');
  }
  if (look.extra === 'farmer') {
    P(1, 3 + s, 14, 1, '#e3c27a');
    P(4, s, 8, 3, '#d4b062');
  }
  drawWear(P, look, dir, s);
}

type Px = (x: number, y: number, w: number, h: number, col: string) => void;

/** A small night market cart (44x40). `food` null = closed for the day. */
function marketCart(c: C, food: 'moo' | 'roti' | null) {
  oval(c, 22, 37, 20, 3, 'rgba(40,25,10,0.25)');
  rect(c, 4, 10, 2, 26, '#6e4528');
  rect(c, 38, 10, 2, 26, '#6e4528');
  const roof = food === 'moo' ? '#c9483b' : '#2f8f83';
  if (food) {
    for (let i = 0; i < 11; i++) rect(c, 1 + i * 4, 4, 4, 7, i % 2 ? '#fdf6e3' : roof);
    rect(c, 0, 3, 44, 2, shade(roof, -0.25));
    // a glowing bulb
    rect(c, 21, 11, 2, 3, '#3a2618');
    rect(c, 20, 14, 4, 3, '#fff1b0');
  } else {
    rect(c, 0, 4, 44, 7, '#8a7a66'); // rolled-up canvas
    rect(c, 0, 4, 44, 2, '#a89880');
  }
  rect(c, 2, 24, 40, 12, '#a86a3d'); // counter
  rect(c, 2, 24, 40, 3, '#c08552');
  for (let x = 6; x < 40; x += 8) rect(c, x, 28, 1, 8, '#8a5634');
  if (!food) {
    rect(c, 3, 17, 38, 9, '#d9cbb0'); // cloth over the counter
    for (let x = 4; x < 40; x += 5) rect(c, x, 17, 1, 9, '#c9b896');
    rect(c, 14, 19, 16, 5, '#fdf6e3'); // "closed" card
    rect(c, 16, 21, 12, 1, '#5b3a29');
    return;
  }
  if (food === 'moo') {
    rect(c, 8, 20, 28, 4, '#3a2618'); // grill
    for (let x = 9; x < 35; x += 3) {
      rect(c, x, 15, 1, 6, '#e3c27a'); // skewers
      rect(c, x - 1, 16, 3, 3, '#a8452c');
    }
    rect(c, 10, 22, 24, 1, '#ff8a3c'); // embers
  } else {
    oval(c, 22, 22, 11, 2.5, '#5b5b5b'); // hot plate
    oval(c, 22, 21, 7, 1.8, '#f2d28e'); // roti
    rect(c, 19, 20, 6, 1, '#e8b85c');
    rect(c, 8, 17, 4, 6, '#f2c14e'); // bananas
    rect(c, 32, 16, 3, 7, '#fdf6e3'); // condensed milk
    rect(c, 32, 16, 3, 2, '#c9483b');
  }
}

/** Hats and accessories from the market shop, drawn over the character. */
function drawWear(P: Px, look: Look, dir: number, s: number) {
  const side = dir === 1 || dir === 2;
  const front = dir === 0;
  const back = dir === 3;
  switch (look.acc ?? 0) {
    case 1: // sunglasses
      if (front) {
        P(4, 7 + s, 3, 2, '#1d1d1d');
        P(9, 7 + s, 3, 2, '#1d1d1d');
        P(7, 7 + s, 2, 1, '#1d1d1d');
        P(4, 7 + s, 1, 1, '#5a5a5a');
        P(9, 7 + s, 1, 1, '#5a5a5a');
      } else if (side) {
        P(3, 7 + s, 3, 2, '#1d1d1d');
        P(6, 7 + s, 4, 1, '#1d1d1d');
      }
      break;
    case 2: // pha khao ma, the checked Thai cloth, as a scarf
      P(4, 11 + s, 8, 2, '#4f86c6');
      for (const [x, y] of [[4, 11], [6, 12], [8, 11], [10, 12]]) P(x, y + s, 1, 1, '#c9483b');
      if (front) {
        P(9, 13 + s, 2, 3, '#4f86c6');
        P(9, 14 + s, 1, 1, '#c9483b');
      }
      break;
    case 3: // flower behind the ear
      if (front) {
        P(12, 4 + s, 2, 2, '#f48fb1');
        P(12, 4 + s, 1, 1, '#fff1b0');
      } else if (side) {
        P(10, 4 + s, 2, 2, '#f48fb1');
        P(10, 4 + s, 1, 1, '#fff1b0');
      } else P(11, 4 + s, 2, 2, '#f48fb1');
      break;
    case 4: // phuang malai, a jasmine garland
      P(4, 12 + s, 8, 1, '#ffffff');
      if (!side) P(5, 13 + s, 6, 1, '#f4f4f4');
      if (front) {
        P(7, 14 + s, 2, 1, '#c9483b');
        P(7, 15 + s, 2, 2, '#f2c14e');
      }
      break;
    case 6: // a little Lanna paper lantern held in the hand (Loy Krathong story reward)
      if (back) break;
      if (side) {
        P(6, 15 + s, 1, 2, '#3a2618');
        P(5, 17 + s, 3, 1, '#dcae3a');
        P(5, 18 + s, 3, 2, '#e06a4c');
        P(6, 18 + s, 1, 1, '#fffaf0');
        P(5, 20 + s, 1, 1, '#e06a4c');
        P(7, 20 + s, 1, 1, '#e06a4c');
      } else {
        P(13, 13 + s, 1, 3, '#3a2618');
        P(12, 16 + s, 3, 1, '#dcae3a');
        P(12, 17 + s, 3, 2, '#e06a4c');
        P(13, 17 + s, 1, 1, '#fffaf0');
        P(12, 19 + s, 1, 1, '#e06a4c');
        P(14, 19 + s, 1, 1, '#e06a4c');
      }
      break;
    case 5: // backpack
      if (back) {
        P(4, 12 + s, 8, 6, '#8a5634');
        P(5, 14 + s, 6, 3, '#a86a3d');
        P(7, 14 + s, 2, 1, '#f2c14e');
      } else if (side) P(10, 12 + s, 3, 5, '#8a5634');
      else {
        P(4, 12 + s, 1, 5, '#5b3a29');
        P(11, 12 + s, 1, 5, '#5b3a29');
      }
      break;
  }
  switch (look.hat ?? 0) {
    case 1: // straw hat
      P(1, 3 + s, 14, 1, '#e3c27a');
      P(4, s, 8, 3, '#d9b45f');
      P(4, 2 + s, 8, 1, '#c9483b');
      break;
    case 2: // flower crown
      P(3, 2 + s, 10, 1, '#6aa84f');
      P(3, 1 + s, 2, 2, '#f48fb1');
      P(6, 1 + s, 2, 2, '#fff1b0');
      P(9, 1 + s, 2, 2, '#f48fb1');
      P(11, 1 + s, 2, 2, '#ffffff');
      break;
    case 3: // red cap
      P(4, s, 8, 1, '#c9483b');
      P(3, 1 + s, 10, 3, '#c9483b');
      P(7, s, 2, 1, '#f2c14e');
      if (front) P(3, 4 + s, 10, 1, '#9e2f27');
      else if (side) P(0, 3 + s, 5, 1, '#9e2f27');
      break;
    case 4: // ngob, the Thai farmer's hat
      P(0, 4 + s, 16, 1, '#b8913f');
      P(2, 3 + s, 12, 1, '#d4b062');
      P(4, 2 + s, 8, 1, '#d9b96b');
      P(6, 1 + s, 4, 1, '#d4b062');
      P(7, s, 2, 1, '#e3c27a');
      break;
    case 5: // cat ears
      P(3, s, 3, 2, '#5b3a29');
      P(10, s, 3, 2, '#5b3a29');
      if (!back) {
        P(4, 1 + s, 1, 1, '#f2a0a0');
        P(11, 1 + s, 1, 1, '#f2a0a0');
      }
      break;
    case 6: // golden crown
      P(3, 1 + s, 10, 2, '#f2c14e');
      P(4, s, 1, 1, '#f2c14e');
      P(7, s, 2, 1, '#f2c14e');
      P(11, s, 1, 1, '#f2c14e');
      P(3, 2 + s, 10, 1, '#d9a21b');
      if (!back) P(7, 1 + s, 2, 1, '#c9483b');
      break;
  }
}

/** Pets that follow their owner: 14x12, two frames side by side (facing left). */
const PETS: Record<number, (c: C, f: number) => void> = {
  1: (c, f) => {
    // ginger cat
    const y = f;
    oval(c, 7, 11, 5, 1, 'rgba(40,25,10,0.25)');
    rect(c, 4, 6 + y, 8, 4, '#e8853e');
    rect(c, 4, 9 + y, 1, 2 - y, '#c96a2a');
    rect(c, 10, 9 + y, 1, 2 - y, '#c96a2a');
    rect(c, 11, 3 + y, 2, 4, '#e8853e'); // tail up
    rect(c, 1, 3 + y, 5, 4, '#e8853e'); // head
    rect(c, 1, 2 + y, 1, 1, '#e8853e');
    rect(c, 5, 2 + y, 1, 1, '#e8853e');
    rect(c, 2, 4 + y, 1, 1, '#2b1d16');
    rect(c, 4, 4 + y, 1, 1, '#2b1d16');
    rect(c, 6, 7 + y, 3, 1, '#f3b27a');
  },
  2: (c, f) => {
    // brown and white dog
    const y = f;
    oval(c, 7, 11, 6, 1, 'rgba(40,25,10,0.25)');
    rect(c, 4, 5 + y, 8, 5, '#a86a3d');
    rect(c, 5, 8 + y, 5, 2, '#f4ead8');
    rect(c, 4, 10, 1, 1, '#7a4a28');
    rect(c, 11, 10, 1, 1, '#7a4a28');
    rect(c, 12, 4 + y - f, 1, 3, '#a86a3d'); // wagging tail
    rect(c, 0, 3 + y, 5, 5, '#a86a3d');
    rect(c, 0, 6 + y, 2, 2, '#f4ead8');
    rect(c, 4, 3 + y, 2, 4, '#7a4a28'); // ear
    rect(c, 1, 4 + y, 1, 1, '#2b1d16');
    rect(c, 0, 6 + y, 1, 1, '#2b1d16');
  },
  3: (c, f) => {
    // duck
    const y = f;
    oval(c, 7, 11, 5, 1, 'rgba(40,25,10,0.25)');
    rect(c, 4, 6 + y, 8, 4, '#f2d24e');
    rect(c, 10, 5 + y, 2, 2, '#f2d24e');
    rect(c, 6, 7 + y, 4, 2, '#e6bf34');
    rect(c, 3, 2 + y, 4, 4, '#f2d24e');
    rect(c, 1, 4 + y, 2, 1, '#e8853e');
    rect(c, 4, 3 + y, 1, 1, '#2b1d16');
    rect(c, 6, 10, 1, 1, '#e8853e');
    rect(c, 9, 10, 1, 1, '#e8853e');
  },
  4: (c, f) => {
    // turtle
    const y = f ? 0 : 0;
    oval(c, 7, 11, 6, 1, 'rgba(40,25,10,0.25)');
    oval(c, 7, 7 + y, 5, 3, '#4f8a3a');
    rect(c, 5, 6, 1, 1, '#7bb35b');
    rect(c, 8, 5, 1, 1, '#7bb35b');
    rect(c, 7, 8, 1, 1, '#7bb35b');
    rect(c, 0 + f, 7, 3, 2, '#9cc47a'); // head pokes out
    rect(c, 1 + f, 7, 1, 1, '#2b1d16');
    rect(c, 3, 10, 2, 1, '#9cc47a');
    rect(c, 9, 10, 2, 1, '#9cc47a');
  },
  5: (c, f) => {
    // baby elephant
    const y = f;
    oval(c, 7, 11, 6, 1, 'rgba(40,25,10,0.25)');
    rect(c, 4, 4 + y, 9, 6, '#9aa3ad');
    rect(c, 5, 10, 2, 1, '#7d8690');
    rect(c, 10, 10, 2, 1, '#7d8690');
    rect(c, 1, 3 + y, 5, 5, '#9aa3ad'); // head
    rect(c, 0, 7 + y, 2, 3 - y, '#9aa3ad'); // trunk
    rect(c, 4, 3 + y, 3, 5, '#c2c9d0'); // ear
    rect(c, 2, 5 + y, 1, 1, '#2b1d16');
    rect(c, 12, 5 + y, 1, 2, '#7d8690');
  },
};

/** Builds (once) a pet's two-frame texture. */
export function ensurePet(scene: Phaser.Scene, id: number): string | null {
  const draw = PETS[id];
  if (!draw) return null;
  const key = `pet_${id}`;
  if (scene.textures.exists(key)) return key;
  const { cv, c } = makeCanvas(28, 12);
  draw(c, 0);
  c.save();
  c.translate(14, 0);
  draw(c, 1);
  c.restore();
  const tex = scene.textures.addCanvas(key, cv)!;
  tex.add('0', 0, 0, 0, 14, 12);
  tex.add('1', 0, 14, 0, 14, 12);
  return key;
}

/** Draws a pet big on a normal canvas (shop previews). */
export function drawPetPreview(cv: HTMLCanvasElement, id: number) {
  const draw = PETS[id];
  const c = cv.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, cv.width, cv.height);
  if (!draw) return;
  const small = makeCanvas(14, 12);
  draw(small.c, 0);
  const scale = Math.floor(Math.min(cv.width / 14, cv.height / 12));
  c.drawImage(small.cv, (cv.width - 14 * scale) / 2, (cv.height - 12 * scale) / 2, 14 * scale, 12 * scale);
}

export function lookKey(l: Look) {
  return `char_${l.skin}_${l.hair}_${l.hairColor}_${l.outfit}_${l.extra ?? ''}_${l.hat ?? 0}_${l.acc ?? 0}_${l.style ?? 0}_${l.eyes ?? 0}_${l.eyeColor ?? 0}_${l.brows ?? 0}_${l.beard ?? 0}`;
}

/** Builds (once) a 4x4 sheet for a look: rows = directions, columns = frames. */
export function ensureChar(scene: Phaser.Scene, look: Look): string {
  const key = lookKey(look);
  if (scene.textures.exists(key)) return key;
  const { cv, c } = makeCanvas(16 * 4, 24 * 4);
  for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) drawChar(c, f * 16, d * 24, d, f, look);
  const tex = scene.textures.addCanvas(key, cv)!;
  for (let d = 0; d < 4; d++) for (let f = 0; f < 4; f++) tex.add(`${d}_${f}`, 0, f * 16, d * 24, 16, 24);
  for (let d = 0; d < 4; d++) {
    scene.anims.create({
      key: `${key}_w${d}`,
      frames: [1, 0, 2, 0].map((f) => ({ key, frame: `${d}_${f}` })),
      frameRate: 8,
      repeat: -1,
    });
  }
  return key;
}

/** Draws a character big on a normal canvas (used by the character creator). */
export function drawCharPreview(cv: HTMLCanvasElement, look: Look, dir = 0, frame = 0) {
  const scale = Math.floor(cv.width / 16);
  const small = makeCanvas(16, 24);
  drawChar(small.c, 0, 0, dir, frame, look);
  const c = cv.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, cv.width, cv.height);
  c.drawImage(small.cv, 0, 0, 16 * scale, 24 * scale);
}

// ---------- Lantern Houses: outside and furniture ----------

function house(roof: string): Painter {
  // 56x64 Thai teak house in the new style: a steep tiled gable in the house colour with a
  // teak sunburst panel and gold chofa, plank walls on a raised floor, open shutters, a
  // panelled door and a paper lantern. The outline is added when the sprite is generated.
  return (c) => {
    const T = R.teak;
    const G = R.gold;
    const rr = [shade(roof, -0.45), shade(roof, -0.2), roof, shade(roof, 0.25)];
    oval(c, 28, 61, 26, 3, 'rgba(40,25,10,0.25)');
    // raised floor on short posts, and steps up to the door
    rect(c, 4, 55, 48, 3, T[1]);
    rect(c, 4, 55, 48, 1, T[3]);
    for (const px of [6, 18, 36, 48]) rect(c, px, 58, 2, 3, T[0]);
    rect(c, 22, 58, 12, 3, T[2]);
    rect(c, 22, 58, 12, 1, T[3]);
    // plank walls between corner posts
    rect(c, 6, 31, 44, 24, T[2]);
    for (let y = 34; y < 55; y += 3) rect(c, 8, y, 40, 1, T[1]);
    rect(c, 6, 31, 2, 24, T[0]);
    rect(c, 48, 31, 2, 24, T[0]);
    // windows with open shutters and a warm glow inside
    for (const wx of [11, 39]) {
      rect(c, wx, 36, 7, 8, T[0]);
      rect(c, wx + 1, 37, 5, 6, '#ffd98a');
      rect(c, wx + 1, 37, 5, 2, '#ffeab8');
      rect(c, wx + 3, 37, 1, 6, T[0]);
      rect(c, wx - 2, 36, 2, 8, T[3]);
      rect(c, wx + 7, 36, 2, 8, T[3]);
    }
    // a panelled teak door
    rect(c, 21, 39, 14, 16, T[0]);
    rect(c, 22, 40, 12, 15, T[1]);
    rect(c, 23, 41, 4, 6, T[2]);
    rect(c, 29, 41, 4, 6, T[2]);
    rect(c, 23, 48, 4, 6, T[2]);
    rect(c, 29, 48, 4, 6, T[2]);
    rect(c, 27, 40, 2, 15, T[0]);
    rect(c, 30, 47, 1, 2, G[3]);
    // the roof
    for (let y = 3; y < 31; y++) {
      const hw = Math.min(28, 3 + (y - 3) * 1.0);
      for (let x = Math.ceil(28 - hw); x <= Math.floor(28 + hw); x++) {
        const edge = Math.abs(x - 28) > hw - 1.5;
        rect(c, x, y, 1, 1, edge ? G[2] : (y - 3) % 4 === 3 ? rr[0] : x < 28 ? rr[3] : rr[2]);
      }
    }
    for (let y = 12; y < 29; y++) {
      const hw = (y - 12) * 0.6;
      for (let x = Math.ceil(28 - hw); x <= Math.floor(28 + hw); x++) rect(c, x, y, 1, 1, Math.abs(x - 28) % 3 === 0 ? T[1] : T[3]);
    }
    rect(c, 0, 29, 56, 2, rr[1]);
    rect(c, 0, 29, 56, 1, G[2]);
    rect(c, 27, 0, 2, 4, G[2]);
    rect(c, 25, 0, 3, 1, G[3]);
    rect(c, 0, 24, 2, 6, G[2]);
    rect(c, 1, 23, 2, 1, G[3]);
    rect(c, 54, 24, 2, 6, G[2]);
    rect(c, 53, 23, 2, 1, G[3]);
    // a Lanna paper lantern by the door
    rect(c, 41, 31, 1, 11, T[0]);
    c.drawImage(lannaLanternSmall(2), 37, 41);
  };
}

const ROOM_SPRITES: Record<string, [number, number, Painter]> = {
  house0: [56, 64, house('#c9483b')],
  house1: [56, 64, house('#2f8f83')],
  house2: [56, 64, house('#8e6cc0')],
  house3: [56, 64, house('#e8834a')],
  bookshelf: [
    32,
    34,
    (c) => {
      rect(c, 0, 0, 32, 34, '#6e4528');
      rect(c, 2, 2, 28, 30, '#5b3a29');
      const cols = ['#c9483b', '#4f86c6', '#6aa84f', '#e9b949', '#8e6cc0', '#e8834a', '#fdf6e3'];
      const r = rand(17);
      for (const sy of [2, 12, 22]) {
        rect(c, 2, sy + 8, 28, 2, '#8a5634');
        for (let x = 3; x < 29; ) {
          const w = 2 + Math.floor(r() * 2);
          const h = 6 + Math.floor(r() * 3);
          rect(c, x, sy + 8 - h, w, h, cols[Math.floor(r() * cols.length)]);
          x += w + (r() < 0.2 ? 2 : 0);
        }
      }
    },
  ],
  armchair: [
    16,
    18,
    (c) => {
      oval(c, 8, 16, 7, 2, 'rgba(40,25,10,0.2)');
      rect(c, 2, 2, 12, 12, '#4f86c6');
      rect(c, 0, 6, 3, 10, '#3d6ea8');
      rect(c, 13, 6, 3, 10, '#3d6ea8');
      rect(c, 3, 9, 10, 6, '#6a9fd8');
      rect(c, 2, 2, 12, 2, '#6a9fd8');
    },
  ],
  redchair: [
    16,
    18,
    (c) => {
      oval(c, 8, 16, 7, 2, 'rgba(40,25,10,0.2)');
      rect(c, 2, 2, 12, 12, '#a8322d');
      rect(c, 0, 6, 3, 10, '#8e2622');
      rect(c, 13, 6, 3, 10, '#8e2622');
      rect(c, 3, 9, 10, 6, '#c9483b');
      rect(c, 2, 2, 12, 2, '#d65d4a');
    },
  ],
  cushion: [
    16,
    14,
    (c) => {
      // Thai triangle cushion (หมอนขวาน) with a seat pad
      oval(c, 8, 12, 7, 2, 'rgba(40,25,10,0.2)');
      rect(c, 1, 8, 14, 5, '#d9443a');
      rect(c, 1, 8, 14, 1, '#f2c14e');
      for (let y = 0; y < 8; y++) rect(c, 8 - y, y + 1, y * 2, 1, y % 3 === 0 ? '#f2c14e' : '#c9483b');
    },
  ],
  chair: [
    14,
    16,
    (c) => {
      oval(c, 7, 14, 6, 2, 'rgba(40,25,10,0.2)');
      rect(c, 2, 0, 10, 7, '#8a5634');
      rect(c, 3, 1, 8, 5, '#a0653b');
      rect(c, 1, 7, 12, 4, '#b7794a');
      rect(c, 2, 11, 2, 4, '#6e4528');
      rect(c, 10, 11, 2, 4, '#6e4528');
    },
  ],
  lowtable: [
    28,
    16,
    (c) => {
      oval(c, 14, 13, 13, 3, 'rgba(40,25,10,0.22)');
      rect(c, 2, 3, 24, 8, '#7a4e2d');
      rect(c, 2, 3, 24, 2, '#a0653b');
      rect(c, 4, 11, 2, 3, '#5b3a29');
      rect(c, 22, 11, 2, 3, '#5b3a29');
      rect(c, 8, 5, 3, 2, '#fdf6e3');
      rect(c, 16, 6, 4, 2, '#6aa84f');
    },
  ],
  desk: [
    22,
    16,
    (c) => {
      oval(c, 11, 14, 10, 2, 'rgba(40,25,10,0.2)');
      rect(c, 1, 2, 20, 8, '#c68956');
      rect(c, 1, 2, 20, 2, '#dea877');
      rect(c, 2, 10, 2, 5, '#8a5634');
      rect(c, 18, 10, 2, 5, '#8a5634');
      rect(c, 5, 4, 6, 4, '#fdf6e3');
      rect(c, 6, 5, 4, 1, '#4f86c6');
      rect(c, 13, 5, 1, 4, '#c9483b');
    },
  ],
  whiteboard: [
    64,
    24,
    (c) => {
      rect(c, 0, 0, 64, 22, '#8d8d94');
      rect(c, 2, 2, 60, 18, '#fbfbf7');
      rect(c, 6, 5, 22, 2, '#4f86c6');
      rect(c, 6, 9, 30, 1, '#4f86c6');
      rect(c, 6, 12, 18, 1, '#c9483b');
      rect(c, 40, 5, 16, 1, '#3a2618');
      rect(c, 40, 8, 12, 1, '#3a2618');
      rect(c, 2, 20, 60, 2, '#b4b4bc');
    },
  ],
  tvscreen: [
    64,
    30,
    (c) => {
      rect(c, 0, 0, 64, 30, '#1d1d24');
      const bands = ['#c9483b', '#e8834a', '#f2c14e', '#6aa84f', '#4f86c6', '#8e6cc0'];
      bands.forEach((b, i) => rect(c, 3, 3 + i * 4, 58, 4, b));
      rect(c, 10, 20, 44, 3, '#ffffff');
      rect(c, 10, 20, 20, 3, '#f2c14e');
    },
  ],
  // the Lantern Inn (new style, drawn by pixelkit)
  innbed: [34, 28, (c) => c.drawImage(innBed(), 0, 0)],
  wardrobe: [26, 36, (c) => c.drawImage(wardrobe(), 0, 0)],
  innchest: [22, 18, (c) => c.drawImage(storageChest(), 0, 0)],
  storyportal: [32, 46, (c) => c.drawImage(storyPortal(), 0, 0)],
  buddyboard: [34, 34, (c) => c.drawImage(buddyBoard(), 0, 0)],
  maphouse: [96, 92, (c) => c.drawImage(mapHouse(), 0, 0)],
  boathouse: [104, 76, (c) => c.drawImage(boathouse(), 0, 0)],
  festivalstage: [88, 58, (c) => c.drawImage(festivalStage(), 0, 0)],
  fence: [16, 14, (c) => c.drawImage(woodFence(), 0, 0)],
  innplant: [24, 32, (c) => c.drawImage(pottedPlant(), 0, 0)],
  innlamp: [22, 40, (c) => c.drawImage(lanternStand(1), 0, 0)],
  arcadecab: [
    18,
    32,
    (c) => {
      // an arcade game cabinet: screen, buttons and a joystick
      oval(c, 9, 30, 8, 2, 'rgba(40,25,10,0.25)');
      rect(c, 1, 2, 16, 28, '#5b3fa0');
      rect(c, 1, 2, 16, 3, '#8e6cc0');
      rect(c, 3, 7, 12, 9, '#1d1d24');
      rect(c, 4, 8, 10, 7, '#3fb5a8');
      rect(c, 6, 10, 2, 2, '#f2c14e');
      rect(c, 10, 12, 2, 2, '#c9483b');
      rect(c, 2, 18, 14, 4, '#3a2a6e');
      rect(c, 5, 17, 1, 2, '#3a3a44');
      oval(c, 5, 17, 1, 1, '#c9483b');
      rect(c, 10, 19, 2, 1, '#f2c14e');
      rect(c, 13, 19, 2, 1, '#6aa84f');
      rect(c, 1, 3, 1, 27, '#ff7ad9');
      rect(c, 16, 3, 1, 27, '#ff7ad9');
    },
  ],
  cinescreen: [
    96,
    34,
    (c) => {
      // the cinema screen between red curtains
      rect(c, 0, 0, 96, 34, '#2a1a12');
      rect(c, 10, 3, 76, 28, '#f4efe2');
      rect(c, 10, 3, 76, 3, '#dcd4c0');
      for (let x = 0; x < 10; x += 2) {
        rect(c, x, 0, 2, 34, x % 4 === 0 ? '#a8322d' : '#c9483b');
        rect(c, 86 + x, 0, 2, 34, x % 4 === 0 ? '#c9483b' : '#a8322d');
      }
      rect(c, 0, 0, 96, 3, '#8e2622');
    },
  ],
  micstand: [
    10,
    26,
    (c) => {
      oval(c, 5, 24, 4, 1, 'rgba(40,25,10,0.25)');
      rect(c, 4, 6, 2, 18, '#5a5a64');
      rect(c, 1, 23, 8, 2, '#3a3a44');
      oval(c, 5, 3, 3, 3, '#3a3a44');
      rect(c, 3, 2, 4, 1, '#8d8d94');
    },
  ],
  floorlamp: [
    14,
    32,
    (c) => {
      oval(c, 7, 30, 5, 1, 'rgba(40,25,10,0.25)');
      rect(c, 6, 9, 2, 21, '#5b3a29');
      rect(c, 3, 29, 8, 2, '#5b3a29');
      for (let y = 0; y < 9; y++) rect(c, 7 - 2 - y / 2, y, 5 + y, 1, y < 2 ? '#f2c14e' : '#ffd98a');
    },
  ],
  hanglantern: [12, 16, (c) => c.drawImage(lannaLanternSmall(1), 1, 0)],
  window: [
    24,
    22,
    (c) => {
      rect(c, 0, 0, 24, 22, '#6e4528');
      rect(c, 2, 2, 20, 18, '#9fd3ec');
      rect(c, 2, 12, 20, 8, '#7cb35b');
      disc(c, 16, 7, 3, '#fff3b0');
      rect(c, 11, 2, 2, 18, '#6e4528');
      rect(c, 2, 10, 20, 2, '#6e4528');
    },
  ],
  gamehall: [
    104,
    80,
    (c) => {
      // a wide open-sided sala with a three-tier Thai roof
      oval(c, 52, 77, 50, 4, 'rgba(40,25,10,0.25)');
      rect(c, 6, 44, 92, 34, '#c68956'); // floor platform
      rect(c, 6, 44, 92, 2, '#dea877');
      rect(c, 6, 74, 92, 4, '#8a5634');
      // inside glimpses: little tables with boards
      for (const tx of [18, 40, 62, 82]) {
        rect(c, tx - 6, 56, 12, 8, '#3f7a52');
        rect(c, tx - 5, 57, 10, 6, '#4f9466');
        rect(c, tx - 2, 58, 4, 4, tx % 2 ? '#fdf6e3' : '#3a2618');
      }
      for (const px of [8, 34, 66, 92]) {
        rect(c, px, 36, 5, 42, '#a8322d');
        rect(c, px, 36, 2, 42, '#c0463e');
        rect(c, px - 1, 74, 7, 3, '#f2c14e');
      }
      const tiers = ['#d9443a', '#a8322d', '#2f6f6a'];
      tiers.forEach((col, i) => {
        for (let y = 0; y < 12; y++) {
          const w = 30 + y * 6 - i * 10 + i * 8;
          rect(c, 52 - w / 2, 4 + y + i * 10, w, 1, y % 4 === 3 ? shade(col, -0.2) : col);
        }
      });
      rect(c, 0, 34, 104, 4, '#2f6f6a');
      rect(c, 0, 37, 104, 2, '#f2c14e');
      rect(c, 51, 0, 2, 6, '#f2c14e');
      rect(c, 0, 28, 3, 8, '#f2c14e');
      rect(c, 101, 28, 3, 8, '#f2c14e');
      // sign board
      rect(c, 38, 40, 28, 9, '#5b3a29');
      rect(c, 39, 41, 26, 7, '#f2c14e');
      rect(c, 42, 43, 4, 3, '#3a2618');
      rect(c, 48, 43, 3, 3, '#c9483b');
      rect(c, 53, 43, 4, 3, '#3a2618');
      rect(c, 59, 43, 3, 3, '#4f86c6');
    },
  ],
  gametable: [
    24,
    20,
    (c) => {
      oval(c, 12, 17, 11, 3, 'rgba(40,25,10,0.25)');
      rect(c, 3, 12, 2, 5, '#6e4528');
      rect(c, 19, 12, 2, 5, '#6e4528');
      rect(c, 1, 2, 22, 11, '#7a4e2d');
      rect(c, 2, 3, 20, 9, '#3f7a52');
      rect(c, 2, 3, 20, 1, '#5aa070');
      rect(c, 7, 5, 4, 5, '#fdf6e3');
      rect(c, 13, 6, 3, 3, '#c9483b');
      rect(c, 17, 5, 2, 2, '#f2c14e');
    },
  ],
  gameshelf: [
    32,
    34,
    (c) => {
      rect(c, 0, 0, 32, 34, '#6e4528');
      rect(c, 2, 2, 28, 30, '#5b3a29');
      const cols = ['#c9483b', '#4f86c6', '#6aa84f', '#e9b949', '#8e6cc0', '#e8834a'];
      const r = rand(23);
      for (const sy of [2, 12, 22]) {
        rect(c, 2, sy + 8, 28, 2, '#8a5634');
        // games and boxes stand on the shelf and stay inside the frame (x 3 to 28)
        for (let x = 3; x <= 25; ) {
          const w = Math.min(5 + Math.floor(r() * 4), 29 - x);
          const h = 3 + Math.floor(r() * 3);
          const col = cols[Math.floor(r() * cols.length)];
          rect(c, x, sy + 8 - h, w, h, col);
          rect(c, x, sy + 8 - h, w, 1, shade(col, 0.3));
          x += w + 1;
        }
      }
    },
  ],
  gameposter: [
    48,
    22,
    (c) => {
      rect(c, 0, 0, 48, 22, '#5b3a29');
      rect(c, 2, 2, 44, 18, '#fdf6e3');
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) rect(c, 4 + x * 3, 5 + y * 3, 3, 3, (x + y) % 2 ? '#3a2618' : '#f0dcb4');
      disc(c, 24, 11, 4, '#c9483b');
      disc(c, 24, 11, 2, '#e8834a');
      rect(c, 32, 5, 10, 6, '#4f86c6');
      rect(c, 32, 12, 10, 6, '#f2c14e');
    },
  ],
  lobbyboard: [
    30,
    30,
    (c) => {
      oval(c, 15, 28, 10, 2, 'rgba(40,25,10,0.25)');
      rect(c, 6, 20, 2, 9, '#5b3a29');
      rect(c, 22, 20, 2, 9, '#5b3a29');
      rect(c, 0, 0, 30, 22, '#7a4e2d');
      rect(c, 2, 2, 26, 18, '#d8a66c');
      const notes = ['#fdf6e3', '#f2c14e', '#9fd3ec', '#f28fb0', '#9ccf6a', '#fdf6e3'];
      notes.forEach((n, i) => {
        const x = 4 + (i % 3) * 8,
          y = 4 + Math.floor(i / 3) * 8;
        rect(c, x, y, 6, 6, n);
        rect(c, x + 1, y + 2, 4, 1, '#7a4e2d');
        rect(c, x + 2, y, 2, 1, '#c9483b');
      });
    },
  ],
  fruitbasket: [
    18,
    14,
    (c) => {
      oval(c, 9, 12, 8, 2, 'rgba(40,25,10,0.2)');
      rect(c, 2, 6, 14, 7, '#b7794a');
      rect(c, 2, 6, 14, 1, '#d39563');
      for (let x = 3; x < 16; x += 3) rect(c, x, 7, 1, 6, '#97633b');
      disc(c, 6, 5, 2, '#f2c14e');
      disc(c, 10, 4, 2, '#e9b949');
      disc(c, 13, 5, 2, '#9ccf6a');
      rect(c, 9, 2, 2, 1, '#6aa84f');
    },
  ],
  rug: [
    64,
    40,
    (c) => {
      rect(c, 0, 0, 64, 40, '#8e2622');
      rect(c, 3, 3, 58, 34, '#c0663e');
      rect(c, 6, 6, 52, 28, '#e3c27a');
      rect(c, 10, 10, 44, 20, '#c0663e');
      for (let x = 14; x < 52; x += 8) rect(c, x, 18, 4, 4, '#e3c27a');
    },
  ],
};

/** New-style pictures from the pixel kit that replace the old ones (same keys, drawn
 *  from the feet up, so they can be a little bigger). */
const soft = (c: C, cx: number, cy: number, rx: number) => oval(c, cx, cy, rx, 2, 'rgba(40,25,10,0.22)');
const NEW_STYLE: Record<string, [number, number, Painter]> = {
  tree: [48, 58, (c) => (soft(c, 24, 55, 12), c.drawImage(mangoTree(false, 12), 0, 0))],
  tree2: [48, 58, (c) => (soft(c, 24, 55, 12), c.drawImage(frangipani(), 0, 0))],
  tree_mango: [48, 58, (c) => (soft(c, 24, 55, 12), c.drawImage(mangoTree(), 0, 0))],
  tree_banana: [36, 48, (c) => (soft(c, 18, 45, 8), c.drawImage(bananaPlant(), 0, 0))],
  bush: [24, 18, (c) => (soft(c, 12, 15, 9), c.drawImage(kitBush(7), 0, 0))],
  lantern: [14, 40, (c) => c.drawImage(lantern(), 0, 0)],
  lampstand: [22, 40, (c) => c.drawImage(lanternStand(0), 0, 0)],
  khom: [9, 16, (c) => c.drawImage(lannaLanternSmall(0), 0, 0)],
  boat: [46, 20, (c) => c.drawImage(kitBoat(), 0, 0)],
  skyship: [96, 68, (c) => c.drawImage(skyFerry(0), 0, 4)],
  // the cozy-town props that fill the dock and the plaza (drawn here, outlined automatically)
  barrel: [16, 20, (c) => (soft(c, 8, 18, 7), barrel(c, 1, 2))],
  crates: [32, 26, (c) => (soft(c, 16, 24, 14), crateBox(c, 1, 9, 15), crateBox(c, 16, 11, 13), crateBox(c, 4, 0, 11))],
  ropecoil: [16, 10, (c) => (soft(c, 8, 8, 7), ropeCoil(c))],
  planter: [32, 20, (c) => (soft(c, 16, 18, 15), planterBox(c))],
  bench: [30, 18, (c) => (soft(c, 15, 16, 13), bench(c))],
};

/** A wooden barrel with two iron hoops, lit from the left. */
function barrel(c: C, x: number, y: number) {
  const T = R.teak;
  oval(c, x + 7, y + 2, 6, 2, T[1]);
  oval(c, x + 7, y + 2, 5, 1, T[0]);
  rect(c, x + 1, y + 3, 13, 13, T[2]);
  rect(c, x, y + 5, 15, 9, T[2]);
  rect(c, x + 1, y + 3, 3, 13, T[3]);
  rect(c, x + 11, y + 3, 3, 13, T[1]);
  for (const sx of [5, 8, 11]) rect(c, x + sx, y + 4, 1, 11, T[1]);
  for (const hy of [5, 12]) {
    rect(c, x, y + hy, 15, 2, '#5b5f66');
    rect(c, x, y + hy, 15, 1, '#a4aab0');
  }
  rect(c, x + 2, y + 15, 11, 1, T[0]);
}
/** A slatted crate. */
function crateBox(c: C, x: number, y: number, s: number) {
  const W2 = R.khaki;
  rect(c, x, y, s, s, W2[2]);
  rect(c, x, y, s, 2, W2[3]);
  rect(c, x, y + s - 2, s, 2, W2[0]);
  rect(c, x, y, 2, s, W2[1]);
  rect(c, x + s - 2, y, 2, s, W2[1]);
  for (let k = 3; k < s - 2; k += 3) rect(c, x + 2, y + k, s - 4, 1, W2[1]);
  for (let k = 0; k < s - 4; k++) rect(c, x + 2 + k, y + 2 + k, 1, 1, W2[0]);
}
function ropeCoil(c: C) {
  oval(c, 8, 5, 7, 4, '#a27a46');
  oval(c, 8, 5, 5, 3, '#c49a5e');
  oval(c, 8, 5, 3, 2, '#a27a46');
  oval(c, 8, 5, 1, 1, '#5a3a24');
  for (let x = 2; x < 14; x += 2) rect(c, x, 3 + ((x / 2) % 2), 1, 1, '#e0bf86');
  rect(c, 13, 7, 3, 1, '#a27a46');
}
/** A long teak flower box: marigolds and jasmine on a bed of leaves. */
function planterBox(c: C) {
  const T = R.teak;
  const L = R.leaf;
  for (let x = 2; x < 30; x++) {
    const h = 4 + Math.round(hash(x, 1, 5) * 3);
    rect(c, x, 9 - h, 1, h, L[(x % 3) + 1]);
  }
  for (const [x, y, col] of [[4, 3, R.gold[3]], [9, 2, '#fbf3e0'], [14, 4, R.gold[2]], [19, 2, R.pink[3]], [24, 3, R.gold[3]], [27, 5, '#fbf3e0'], [7, 6, R.pink[2]], [17, 6, '#fbf3e0'], [22, 6, R.gold[2]]] as [number, number, string][]) {
    rect(c, x, y, 2, 2, col);
    rect(c, x, y + 1, 1, 1, shade(col, -0.2));
  }
  rect(c, 1, 9, 30, 9, T[1]);
  rect(c, 1, 9, 30, 2, T[3]);
  rect(c, 1, 13, 30, 1, T[0]);
  rect(c, 1, 17, 30, 1, T[0]);
  rect(c, 1, 9, 2, 9, T[2]);
  rect(c, 29, 9, 2, 9, T[0]);
}
/** A park bench seen from the front: a slatted back, a seat and two legs. */
function bench(c: C) {
  const T = R.teak;
  rect(c, 2, 1, 26, 3, T[2]);
  rect(c, 2, 1, 26, 1, T[3]);
  rect(c, 2, 5, 26, 3, T[2]);
  rect(c, 2, 5, 26, 1, T[3]);
  rect(c, 4, 0, 2, 10, T[1]);
  rect(c, 24, 0, 2, 10, T[1]);
  rect(c, 1, 9, 28, 3, T[3]);
  rect(c, 1, 11, 28, 1, T[1]);
  rect(c, 3, 12, 2, 4, T[0]);
  rect(c, 25, 12, 2, 4, T[0]);
}

/** Sprites that stay without the dark outline: lights, floor pieces, overlays, and the
 *  new-style pictures that are already outlined. */
const NO_OUTLINE = new Set(['khom', 'lampstand', 'glow', 'stringlights', 'rug', 'window', 'hanglantern', 'bird', 'innbed', 'wardrobe', 'innchest', 'storyportal', 'buddyboard', 'maphouse', 'boathouse', 'festivalstage', 'fence', 'innplant', 'innlamp', 'inn', 'tree', 'tree2', 'tree_mango', 'tree_banana', 'bush', 'lantern', 'boat', 'skyship', 'awning', 'cinescreen', 'whiteboard', 'tvscreen', 'gameposter', 'lobbyboard']);

/** The new style's 1 px warm dark outline around the solid parts of a sprite. Soft
 *  shadows (see-through pixels) are left alone, except right next to the sprite. */
function outlineCanvas(cv: HTMLCanvasElement, c: C) {
  const { width: w, height: h } = cv;
  const d = c.getImageData(0, 0, w, h).data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
  c.fillStyle = OUT;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) {
        c.clearRect(x, y, 1, 1);
        c.fillRect(x, y, 1, 1);
      }
}

/** Sprites kept exactly as they are: see-through light, fine strings of lights, and the Lanna
 *  lanterns and torch, which were just redrawn from photos. */
const KEEP_AS_IS = new Set(['glow', 'stringlights', 'khom', 'lantern', 'lampstand', 'innlamp', 'hanglantern']);
/** Objects where the user chose the Before picture over the four-step one (Asset Library notes). */
const KEEP_BEFORE = new Set(['bird', 'ride_bike']);

type Entry = { key: string; group: string; w: number; h: number; paint: Painter };
/** Every sprite, the one the game uses for each key (rooms win; among the rest the later). */
function entries(): Entry[] {
  const groups: [string, Record<string, [number, number, Painter]>][] = [
    ['Rooms and furniture', ROOM_SPRITES],
    ['Town', SPRITES],
    ['Town buildings', TOWN_SPRITES],
    ['Regions', REGION_SPRITES],
    ['The jungle', JUNGLE_SPRITES],
    ['The island', ISLAND_SPRITES],
    ['Town', NEW_STYLE],
  ];
  const win = new Map<string, Entry>();
  for (const [group, reg] of groups)
    for (const [key, [w, h, paint]] of Object.entries(reg)) if (win.get(key)?.group !== 'Rooms and furniture') win.set(key, { key, group, w, h, paint });
  // new objects drawn only with the four steps (no old picture): their Before is blank
  for (const as of ASSETS) if (!win.has(as.key)) win.set(as.key, { key: as.key, group: 'New', w: as.size[0], h: as.size[1], paint: () => {} });
  return [...win.values()];
}
const HAND = new Map(ASSETS.map((a) => [a.key, a]));
const rawOf = (e: Entry) => {
  const { cv, c } = makeCanvas(e.w, e.h);
  e.paint(c);
  return cv;
};
/** The old picture as the game used to show it. */
const oldOf = (e: Entry) => {
  const cv = rawOf(e);
  if (!NO_OUTLINE.has(e.key)) outlineCanvas(cv, cv.getContext('2d')!);
  return cv;
};
const autoCache = new Map<string, Asset>();
const assetOf = (e: Entry): Asset | null => {
  if (HAND.has(e.key)) return HAND.get(e.key)!;
  if (KEEP_AS_IS.has(e.key) || KEEP_BEFORE.has(e.key)) return null;
  if (!autoCache.has(e.key)) autoCache.set(e.key, autoAsset(e.key, e.key, e.group, rawOf(e)));
  return autoCache.get(e.key)!;
};

/** Every sprite the game draws, for the Asset Library: hand-drawn with the four steps
 *  (assetdefs.ts), put through the four steps from its old picture (autoasset.ts), or kept. */
export function spriteCatalog(): { key: string; group: string; w: number; h: number; kind: 'hand' | 'auto' | 'kept'; before: boolean; asset: () => Asset | null; old: () => HTMLCanvasElement; draw: () => HTMLCanvasElement }[] {
  return entries().map((e) => {
    const kind = HAND.has(e.key) ? 'hand' : KEEP_AS_IS.has(e.key) || KEEP_BEFORE.has(e.key) ? 'kept' : 'auto';
    const hand = HAND.get(e.key);
    return {
      key: e.key,
      group: e.group,
      w: hand ? hand.size[0] : e.w,
      h: hand ? hand.size[1] : e.h,
      kind,
      before: KEEP_BEFORE.has(e.key),
      asset: () => assetOf(e),
      old: () => oldOf(e),
      draw: () => {
        const a = assetOf(e);
        return a ? drawSprite(a) : oldOf(e);
      },
    };
  });
}

let byKey: Map<string, Entry> | null = null;
const finished = new Map<string, HTMLCanvasElement>();
/** The finished picture of an object, exactly as the game shows it (the polish step, or the
 *  Before picture where the user chose that). Story pictures and the road trip use this too, so
 *  an object looks the same everywhere. */
export function gameSprite(key: string): HTMLCanvasElement {
  let cv = finished.get(key);
  if (cv) return cv;
  byKey ??= new Map(entries().map((e) => [e.key, e]));
  const e = byKey.get(key);
  if (!e) throw new Error(`no sprite "${key}"`);
  const a = assetOf(e);
  cv = a ? drawSprite(a) : oldOf(e);
  finished.set(key, cv);
  return cv;
}

export function generateArt(scene: Phaser.Scene) {
  for (const e of entries()) if (!scene.textures.exists(e.key)) scene.textures.addCanvas(e.key, gameSprite(e.key));
  if (!scene.textures.exists('tiles')) scene.textures.addCanvas('tiles', tilesCanvas());
}

// ---------- Chess pieces (pixel art, outlined automatically) ----------

const PIECES: Record<string, string[]> = {
  p: [
    '..............',
    '..............',
    '..............',
    '......xx......',
    '.....xxxx.....',
    '.....xxxx.....',
    '......xx......',
    '.....xxxx.....',
    '......xx......',
    '.....xxxx.....',
    '....xxxxxx....',
    '...xxxxxxxx...',
    '..............',
    '..............',
  ],
  r: [
    '..............',
    '..............',
    '...xx.xx.xx...',
    '...xxxxxxxx...',
    '....xxxxxx....',
    '....xxxxxx....',
    '....xxxxxx....',
    '....xxxxxx....',
    '....xxxxxx....',
    '...xxxxxxxx...',
    '..xxxxxxxxxx..',
    '..xxxxxxxxxx..',
    '..............',
    '..............',
  ],
  n: [
    '..............',
    '......xx......',
    '.....xxxxx....',
    '....xxxxxxx...',
    '...xxxxxxxxx..',
    '..xxxxxxxxxx..',
    '..xxx..xxxxx..',
    '.......xxxxx..',
    '......xxxxx...',
    '.....xxxxxx...',
    '....xxxxxxxx..',
    '...xxxxxxxxxx.',
    '..............',
    '..............',
  ],
  b: [
    '..............',
    '......xx......',
    '.....xxxx.....',
    '....xxx.xx....',
    '....xx.xxx....',
    '....xxxxxx....',
    '.....xxxx.....',
    '......xx......',
    '.....xxxx.....',
    '......xx......',
    '....xxxxxx....',
    '...xxxxxxxx...',
    '..............',
    '..............',
  ],
  q: [
    '......xx......',
    '..x...xx...x..',
    '..xx.xxxx.xx..',
    '...xxxxxxxx...',
    '...xxxxxxxx...',
    '....xxxxxx....',
    '.....xxxx.....',
    '.....xxxx.....',
    '.....xxxx.....',
    '....xxxxxx....',
    '...xxxxxxxx...',
    '..xxxxxxxxxx..',
    '..............',
    '..............',
  ],
  k: [
    '......xx......',
    '.....xxxx.....',
    '......xx......',
    '...xx.xx.xx...',
    '..xxxxxxxxxx..',
    '..xxxxxxxxxx..',
    '...xxxxxxxx...',
    '....xxxxxx....',
    '.....xxxx.....',
    '....xxxxxx....',
    '...xxxxxxxx...',
    '..xxxxxxxxxx..',
    '..............',
    '..............',
  ],
};

const pieceCache = new Map<string, string>();

/** type: p r n b q k, color: w or b. Returns a crisp PNG data URL. */
export function pieceUrl(type: string, color: 'w' | 'b') {
  const key = type + color;
  const hit = pieceCache.get(key);
  if (hit) return hit;
  const rows = PIECES[type];
  const N = 14;
  const { cv, c } = makeCanvas(N, N);
  const fill = color === 'w' ? '#fdf6e3' : '#3d3446';
  const shadeCol = color === 'w' ? '#dcc79c' : '#2a2331';
  const hi = color === 'w' ? '#ffffff' : '#6b5d78';
  const outline = color === 'w' ? '#5b3a29' : '#120c10';
  const isX = (x: number, y: number) => rows[y]?.[x] === 'x';
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (isX(x, y)) {
        const bottom = y >= 10;
        rect(c, x, y, 1, 1, bottom ? shadeCol : fill);
        if (!isX(x - 1, y) || !isX(x, y - 1)) rect(c, x, y, 1, 1, hi);
      } else {
        let near = false;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isX(x + dx, y + dy)) near = true;
        if (near) rect(c, x, y, 1, 1, outline);
      }
    }
  if (type === 'n') rect(c, 7, 4, 1, 1, color === 'w' ? '#3a2618' : '#f2c14e'); // knight's eye
  const scale = 4;
  const big = makeCanvas(N * scale, N * scale);
  big.c.drawImage(cv, 0, 0, N * scale, N * scale);
  const url = big.cv.toDataURL();
  pieceCache.set(key, url);
  return url;
}

/** One frame of a pet (14x12, facing left) on its own canvas, for pictures outside Phaser. */
export function petCanvas(id: number, f: number): HTMLCanvasElement | null {
  const draw = PETS[id];
  if (!draw) return null;
  const { cv, c } = makeCanvas(14, 12);
  draw(c, f);
  return cv;
}
