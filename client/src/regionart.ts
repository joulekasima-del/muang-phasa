// Pixel art for the regions outside town (Phase 3): the Thai Garden (vegetables, herbs and
// fruit trees found in Thailand), the Beach, the Mountain, and the vehicles you ride there.

import { Pix, R, mangoTree, temple, hash, type Ramp } from './pixelkit';

type C = CanvasRenderingContext2D;
type Painter = (c: C) => void;

/** Draws a new-style picture (a Pix canvas) over a soft shadow. The dark outline is added
 *  for every sprite when it is generated (art.ts). */
const kit =
  (w: number, h: number, draw: (s: Pix) => void, sh?: [number, number, number]): Painter =>
  (c) => {
    if (sh) shadow(c, sh[0], sh[1], sh[2]);
    const s = new Pix(w, h);
    draw(s);
    c.drawImage(s.cv, 0, 0);
  };
const STONE: Ramp = ['#5e6168', '#80858c', '#a3a8ad', '#c8ccd0'];
const ELE: Ramp = ['#5f5a58', '#827c78', '#a29b96', '#c2bbb5'];
const THATCH: Ramp = ['#7a6232', '#a88a48', '#c9ab62', '#e6cf8a'];
const BAMBOO = R.bamboo;
const OUT_EYE = '#1d1410';
/** A frond (palm, papaya, banana) from (x0, y0), angle a, length len, drooping. */
function frond(s: Pix, x0: number, y0: number, a: number, len: number, droop: number, ramp: Ramp) {
  for (let k = 0; k <= 1; k += 0.03) {
    const x = x0 + Math.cos(a) * k * len;
    const y = y0 + Math.sin(a) * k * len + droop * k * k * 6;
    const w = 0.6 + 2.4 * Math.sin(Math.PI * Math.min(1, k * 1.1));
    for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++)
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++)
        if (dx * dx + dy * dy <= w * w) s.p(x + dx, y + dy, dy < -w / 3 ? ramp[3] : dy > w / 3 ? ramp[1] : ramp[2]);
  }
}
/** A thatched or tiled gable roof from y0 to y1, half width hw0 at the top to hw1 at the eaves. */
function gable(s: Pix, cx: number, y0: number, y1: number, hw0: number, hw1: number, ramp: Ramp, rows = 3) {
  for (let y = y0; y < y1; y++) {
    const hw = hw0 + ((hw1 - hw0) * (y - y0)) / Math.max(1, y1 - y0 - 1);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++)
      s.p(x, y, (y - y0) % rows === rows - 1 ? ramp[0] : x < cx ? ramp[3] : ramp[2]);
  }
  s.r(cx - hw1, y1 - 1, hw1 * 2 + 1, 1, ramp[1]);
}
/** A wheel: a dark tyre, a grey rim and a hub (with spokes for a bicycle). */
function wheel(s: Pix, cx: number, cy: number, r: number, spokes = false) {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 0.3) continue;
      if (d > r - 1.2) s.p(cx + x, cy + y, y < 0 ? '#3a3a3a' : '#1e1e1e');
      else if (!spokes && d > r - 2.2) s.p(cx + x, cy + y, STONE[2]);
      else if (!spokes) s.p(cx + x, cy + y, STONE[1]);
      else if (x === 0 || y === 0) s.p(cx + x, cy + y, STONE[2]);
    }
  s.p(cx, cy, STONE[3]);
}
/** Teak or bamboo planks. */
function planks(s: Pix, x: number, y: number, w: number, h: number, ramp: Ramp, vertical = false) {
  s.r(x, y, w, h, ramp[2]);
  if (vertical) for (let i = x + 2; i < x + w; i += 3) s.r(i, y, 1, h, ramp[1]);
  else for (let j = y + 2; j < y + h; j += 3) s.r(x, j, w, 1, ramp[1]);
  s.r(x, y, w, 1, ramp[3]);
}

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
const shadow = (c: C, cx: number, cy: number, rx: number) => oval(c, cx, cy, rx, Math.max(1, Math.round(rx / 4)), 'rgba(40,25,10,0.22)');

// ---------- crops (16 x 16, a little plant on a soil mound) ----------

function crop(paint: Painter): Painter {
  return (c) => {
    oval(c, 8, 14, 6, 2, R.dirt[1]);
    oval(c, 7, 13, 4, 1, R.dirt[2]);
    rect(c, 3, 15, 10, 1, R.dirt[0]);
    paint(c);
  };
}
const leaf = (c: C, x: number, y: number, col = R.leaf[2]) => (rect(c, x, y, 2, 3, col), rect(c, x, y, 1, 1, R.leaf[3]), rect(c, x + 1, y + 2, 1, 1, R.leaf[1]));

const CROPS: Record<string, Painter> = {
  crop_chilli: crop((c) => {
    for (const [x, y] of [[5, 7], [9, 5], [11, 8], [7, 4]]) leaf(c, x, y);
    rect(c, 7, 8, 1, 6, '#3f7a2f');
    for (const [x, y] of [[5, 10], [10, 11], [8, 6]]) rect(c, x, y, 1, 3, '#d6402a');
  }),
  crop_basil: crop((c) => {
    for (let i = 0; i < 6; i++) oval(c, 4 + (i % 3) * 4, 6 + Math.floor(i / 3) * 4, 2, 2, i % 2 ? '#3f8f3a' : '#5aaa48');
    rect(c, 7, 4, 1, 2, '#8e6cc0');
  }),
  crop_lemongrass: crop((c) => {
    for (let i = 0; i < 5; i++) rect(c, 4 + i * 2, 2 + (i % 2) * 2, 1, 12, i % 2 ? '#9ccf6a' : '#7ab648');
  }),
  crop_eggplant: crop((c) => {
    for (const [x, y] of [[4, 5], [10, 4], [7, 3]]) oval(c, x, y, 2, 2, '#4f9a3a');
    oval(c, 6, 10, 2, 3, '#6a3a8e');
    oval(c, 11, 9, 2, 3, '#6a3a8e');
    rect(c, 6, 7, 1, 1, '#3f7a2f');
  }),
  crop_morningglory: crop((c) => {
    for (let i = 0; i < 4; i++) {
      rect(c, 3 + i * 3, 4 + (i % 2), 1, 9, '#7ab648');
      rect(c, 2 + i * 3, 4 + (i % 2), 3, 2, '#4f9a3a');
    }
  }),
  crop_coriander: crop((c) => {
    for (let i = 0; i < 7; i++) disc(c, 3 + i * 1.6, 6 + (i % 3) * 2, 1, i % 2 ? '#6aba5a' : '#8fd07a');
  }),
  crop_pumpkin: crop((c) => {
    oval(c, 8, 10, 5, 3, '#e8833a');
    rect(c, 6, 8, 1, 5, '#c96a2a');
    rect(c, 10, 8, 1, 5, '#c96a2a');
    rect(c, 8, 5, 1, 3, '#3f7a2f');
    oval(c, 11, 5, 2, 1, '#4f9a3a');
  }),
  crop_galangal: crop((c) => {
    for (let i = 0; i < 4; i++) rect(c, 4 + i * 3, 3, 2, 9, '#5aaa48');
    oval(c, 8, 13, 4, 1, '#e3c27a');
  }),
};

// ---------- trees and garden things ----------

/** A tuk-tuk, in a body colour (blue for hire, green for Uncle Khiao's). */
const tuktuk = (B: Ramp) => kit(36, 28, (s) => {
    for (const x of [6, 28]) wheel(s, x, 24, 4);
    // the canopy: gold with a red fringe
    s.r(0, 2, 34, 4, R.gold[2]);
    s.r(0, 2, 34, 1, R.gold[3]);
    s.r(0, 5, 34, 1, R.gold[1]);
    for (let x = 1; x < 34; x += 3) s.r(x, 6, 2, 2, R.roof[2]);
    for (const px of [2, 30]) {
      s.r(px, 6, 2, 8, STONE[2]);
      s.p(px, 6, STONE[3]);
    }
    // the body, a bench seat and the driver's nose
    s.r(2, 13, 30, 9, B[2]);
    s.r(2, 13, 30, 2, B[3]);
    s.r(2, 20, 30, 2, B[1]);
    s.r(6, 11, 16, 3, R.roof[1]);
    s.r(6, 11, 16, 1, R.roof[3]);
    s.r(32, 14, 4, 5, B[2]);
    s.r(32, 14, 4, 1, B[3]);
    s.r(34, 15, 2, 2, '#fff1b0');
    s.r(4, 16, 26, 1, R.gold[2]); // a gold trim line
  });

export const REGION_SPRITES: Record<string, [number, number, Painter]> = {
  ...Object.fromEntries(Object.entries(CROPS).map(([k, p]) => [k, [16, 16, p]])),
  // (tree_mango and tree_banana come from the pixel kit: see NEW_STYLE in art.ts)
  tree_lime: [
    48,
    58,
    kit(
      48,
      58,
      (s) => {
        s.c.drawImage(mangoTree(false, 23), 0, 0);
        for (let k = 0; k < 9; k++) {
          const x = 8 + Math.floor(hash(k, 1, 24) * 30);
          const y = 10 + Math.floor(hash(k, 2, 24) * 20);
          s.r(x, y, 2, 2, '#a6d65a');
          s.p(x, y, '#e4f4a0');
        }
      },
      [24, 55, 12],
    ),
  ],
  tree_papaya: [
    32,
    44,
    kit(
      32,
      44,
      (s) => {
        for (let y = 14; y < 43; y++) {
          s.p(15, y, BAMBOO[2]);
          s.p(16, y, y % 5 ? BAMBOO[1] : BAMBOO[0]);
          s.p(17, y, BAMBOO[0]);
        }
        for (const [a, l, d] of [
          [-2.6, 14, 2],
          [-0.5, 14, 2],
          [-2.0, 12, 0.5],
          [-1.1, 12, 0.5],
          [-3.0, 11, 3],
          [-0.1, 11, 3],
        ])
          frond(s, 16, 13, a, l, d, R.leaf);
        for (const [x, y, ripe] of [
          [13, 15, 1],
          [18, 15, 0],
          [15, 18, 1],
          [19, 19, 0],
        ]) {
          s.r(x, y, 3, 4, ripe ? '#e8a63a' : R.grass[2]);
          s.p(x, y, ripe ? R.gold[3] : R.grass[3]);
        }
      },
      [16, 42, 8],
    ),
  ],
  palm: [
    40,
    48,
    kit(
      40,
      48,
      (s) => {
        for (let y = 12; y < 47; y++) {
          const x = 19 + Math.round(Math.sin(y / 9) * 2);
          s.r(x, y, 3, 1, y % 4 ? R.khaki[2] : R.khaki[1]);
          s.p(x, y, R.khaki[3]);
          s.p(x + 2, y, R.khaki[0]);
        }
        for (const [a, l, d] of [
          [-2.8, 17, 4],
          [-0.3, 17, 4],
          [-2.2, 15, 2],
          [-0.9, 15, 2],
          [-1.55, 11, 0],
          [-3.2, 13, 5],
          [0.1, 13, 5],
        ])
          frond(s, 20, 12, a, l, d, R.leaf);
        for (const x of [17, 21, 24]) {
          s.r(x, 13, 3, 3, R.teak[1]);
          s.p(x, 13, R.teak[3]);
        }
      },
      [20, 46, 9],
    ),
  ],
  well: [
    24,
    30,
    kit(
      24,
      30,
      (s) => {
        // a stone well under a little red Thai roof
        s.r(3, 17, 18, 11, STONE[2]);
        for (let y = 18; y < 28; y += 3) for (let x = 3 + ((y / 3) % 2) * 2; x < 21; x += 5) s.r(x, y, 4, 2, STONE[3]);
        s.r(3, 26, 18, 2, STONE[1]);
        for (let x = 4; x < 20; x++) s.p(x, 16, x < 12 ? STONE[3] : STONE[2]);
        s.r(6, 15, 12, 2, R.water[1]);
        s.r(6, 15, 5, 1, R.water[3]);
        for (const px of [3, 19]) {
          s.r(px, 5, 2, 12, R.teak[1]);
          s.p(px, 5, R.teak[3]);
        }
        gable(s, 12, 0, 6, 2, 11, R.roof, 2);
        s.r(11, 6, 1, 6, R.teak[0]);
        s.r(9, 11, 5, 3, R.teak[2]);
        s.r(9, 11, 5, 1, R.teak[3]);
      },
      [12, 28, 11],
    ),
  ],
  shed: [
    48,
    42,
    kit(
      48,
      42,
      (s) => {
        planks(s, 5, 17, 38, 22, R.teak);
        s.r(5, 17, 2, 22, R.teak[0]);
        s.r(41, 17, 2, 22, R.teak[0]);
        s.r(18, 24, 12, 15, R.teak[0]);
        s.r(19, 25, 10, 14, R.teak[1]);
        s.r(23, 25, 2, 14, R.teak[0]);
        s.r(9, 23, 7, 6, '#9fd0e8');
        s.r(9, 23, 7, 2, '#d4ecf6');
        s.r(34, 24, 2, 14, R.teak[3]); // a hoe
        s.r(32, 24, 6, 2, STONE[2]);
        gable(s, 24, 1, 19, 6, 23, THATCH);
      },
      [24, 40, 22],
    ),
  ],
  gardengate: [
    32,
    38,
    kit(32, 38, (s) => {
      for (const px of [3, 26]) {
        s.r(px, 10, 3, 28, R.teak[1]);
        s.r(px, 10, 1, 28, R.teak[3]);
      }
      // a bougainvillea arch
      s.blob(
        [
          [6, 10, 5],
          [12, 6, 5],
          [20, 6, 5],
          [26, 10, 5],
          [16, 5, 4],
        ],
        R.leaf,
        31,
      );
      for (let k = 0; k < 14; k++) {
        const x = 2 + Math.floor(hash(k, 1, 32) * 28);
        const y = 2 + Math.floor(hash(k, 2, 32) * 12);
        s.r(x, y, 2, 2, k % 3 ? R.pink[2] : R.pink[3]);
      }
      // the garden sign
      s.r(9, 16, 14, 9, R.cream[3]);
      s.r(9, 24, 14, 1, R.cream[1]);
      s.r(11, 18, 3, 5, '#d6402a');
      s.r(16, 18, 5, 5, R.grass[2]);
      s.p(16, 18, R.grass[3]);
    }),
  ],
  scarecrow: [
    20,
    30,
    kit(
      20,
      30,
      (s) => {
        s.r(9, 8, 2, 20, R.teak[1]);
        s.r(2, 12, 16, 2, R.teak[1]);
        s.r(2, 12, 16, 1, R.teak[3]);
        s.r(6, 13, 8, 8, R.blue[2]);
        s.r(6, 13, 3, 8, R.blue[3]);
        s.r(6, 19, 8, 2, R.blue[1]);
        s.blob([[10, 6, 4]], THATCH, 33);
        s.p(8, 6, R.teak[0]);
        s.p(11, 6, R.teak[0]);
        for (let y = 0; y < 4; y++) s.r(10 - (2 + y * 1.6), y, 4 + y * 3.2, 1, y < 2 ? R.gold[3] : R.gold[2]); // ngob hat
      },
      [10, 28, 6],
    ),
  ],
  // ---------- beach ----------
  beachhut: [
    48,
    46,
    kit(
      48,
      46,
      (s) => {
        for (const x of [7, 39]) {
          s.r(x, 26, 3, 19, BAMBOO[1]);
          s.p(x, 26, BAMBOO[3]);
        }
        planks(s, 9, 22, 30, 14, BAMBOO, true);
        s.r(6, 35, 36, 3, R.teak[1]);
        s.r(6, 35, 36, 1, R.teak[3]);
        s.r(18, 25, 12, 10, R.teak[0]);
        s.r(19, 26, 10, 9, '#2f8f83');
        s.r(19, 26, 10, 2, '#5fc0b0');
        gable(s, 24, 2, 24, 6, 23, THATCH);
      },
      [24, 44, 22],
    ),
  ],
  umbrella: [
    32,
    32,
    kit(
      32,
      32,
      (s) => {
        s.r(15, 9, 2, 21, R.cream[3]);
        s.r(16, 9, 1, 21, R.cream[1]);
        for (let y = 0; y < 9; y++) {
          const hw = 3 + y * 1.5;
          for (let x = Math.ceil(16 - hw); x <= Math.floor(16 + hw); x++) {
            const red = Math.floor(((x - 16 + hw) / (hw * 2 + 1)) * 6) % 2 === 0;
            const ramp = red ? R.roof : R.cream;
            s.p(x, y + 2, ramp[y < 2 ? 3 : y > 6 ? 1 : 2]);
          }
        }
        s.r(2, 26, 12, 3, R.blue[2]); // a towel
        s.r(2, 26, 12, 1, R.blue[3]);
        s.r(4, 27, 1, 2, R.cream[3]);
      },
      [16, 30, 12],
    ),
  ],
  coconutstand: [
    44,
    40,
    kit(
      44,
      40,
      (s) => {
        for (const px of [4, 38]) {
          s.r(px, 10, 2, 26, R.teak[1]);
          s.p(px, 10, R.teak[3]);
        }
        for (let x = 1; x < 43; x++) {
          const blue = Math.floor((x - 1) / 4) % 2 === 0;
          s.r(x, 4, 1, 7, blue ? '#3fa0c0' : R.cream[3]);
          s.p(x, 4, blue ? '#8fd0e6' : '#ffffff');
        }
        planks(s, 2, 24, 40, 12, R.teak, true);
        for (let i = 0; i < 5; i++) s.blob([[9 + i * 6, 20, 3]], R.grass, 40 + i);
        s.r(21, 14, 1, 5, R.pink[3]); // a straw
      },
      [22, 37, 20],
    ),
  ],
  shell: [12, 10, kit(12, 10, (s) => {
    for (let y = 3; y < 9; y++) for (let x = 1; x < 11; x++) if (((x - 6) / 5) ** 2 + ((y - 6) / 3) ** 2 <= 1) s.p(x, y, x % 2 ? '#e0a98c' : y < 5 ? '#fbe8da' : '#f7d9c4');
  })],
  crab: [14, 10, kit(14, 10, (s) => {
    s.blob([[7, 6, 3.5]], R.roof, 41);
    s.r(1, 3, 2, 2, R.roof[2]);
    s.r(11, 3, 2, 2, R.roof[2]);
    s.p(5, 3, OUT_EYE);
    s.p(8, 3, OUT_EYE);
    for (const x of [3, 5, 9, 11]) s.r(x, 8, 1, 2, R.roof[1]);
  })],
  starfish: [12, 12, kit(12, 12, (s) => {
    s.r(4, 4, 4, 4, R.gold[2]);
    for (const [x, y] of [[6, 1], [1, 5], [11, 5], [3, 10], [9, 10]]) s.r(x - 1, y - 1, 2, 2, R.gold[2]);
    s.p(4, 4, R.gold[3]);
    s.p(5, 0, R.gold[3]);
  })],
  rock: [24, 18, kit(24, 18, (s) => s.blob([[12, 10, 7], [7, 11, 5], [17, 11, 5]], STONE, 42), [12, 16, 11])],
  pierpost: [6, 16, kit(6, 16, (s) => {
    s.r(1, 0, 4, 16, R.teak[1]);
    s.r(1, 0, 1, 16, R.teak[3]);
    s.r(1, 0, 4, 1, R.teak[3]);
  })],
  fishsign: [20, 24, kit(20, 24, (s) => {
    s.r(9, 10, 2, 14, R.teak[1]);
    s.r(0, 0, 20, 12, R.teak[2]);
    s.r(1, 1, 18, 10, R.cream[3]);
    s.blob([[9, 6, 3.5]], R.blue, 43);
    s.r(13, 4, 3, 5, R.blue[2]);
    s.p(7, 5, '#ffffff');
  })],
  // ---------- mountain ----------
  wat: [72, 60, kit(72, 60, (s) => s.c.drawImage(temple(), 0, 2), [36, 58, 32])],
  waterfall: [
    40,
    56,
    kit(40, 56, (s) => {
      s.blob(
        [
          [20, 7, 12],
          [5, 20, 7],
          [35, 20, 7],
          [4, 38, 6],
          [36, 38, 6],
        ],
        STONE,
        44,
      );
      for (let x = 9; x < 31; x++)
        for (let y = 4; y < 52; y++) {
          const k = (x + Math.floor(y / 3)) % 4;
          s.p(x, y, k === 0 ? '#ffffff' : k === 1 ? R.water[3] : x < 14 ? R.water[3] : R.water[2]);
        }
      for (let y = 46; y < 55; y++) for (let x = 3; x < 37; x++) if (((x - 20) / 17) ** 2 + ((y - 50) / 4.5) ** 2 <= 1) s.p(x, y, (x + y) % 3 ? '#ffffff' : '#d8f0ff');
    }),
  ],
  elephant: [
    40,
    32,
    kit(
      40,
      32,
      (s) => {
        for (const x of [9, 15, 24, 30]) {
          s.r(x - 2, 21, 5, 9, ELE[1]);
          s.r(x - 2, 21, 1, 9, ELE[2]);
          s.r(x - 2, 29, 5, 1, ELE[3]);
        }
        s.blob(
          [
            [19, 16, 10],
            [12, 17, 7],
            [26, 16, 7],
            [32, 11, 6],
          ],
          ELE,
          45,
        );
        for (let y = 13; y < 27; y++) s.r(36 + Math.round(Math.sin((y - 13) / 5)), y, 3, 1, y % 3 ? ELE[1] : ELE[0]); // trunk
        s.blob([[28, 12, 4.5]], ELE, 46); // ear
        s.r(27, 11, 2, 4, '#c79b94');
        s.p(34, 9, OUT_EYE);
        s.r(35, 16, 3, 1, R.cream[3]); // tusk
      },
      [20, 30, 16],
    ),
  ],
  monkey: [16, 16, kit(16, 16, (s) => {
    for (let i = 0; i < 5; i++) s.r(12 + (i % 2), 12 - i * 2, 1, 2, R.teak[1]);
    s.blob([[8, 11, 4]], R.teak, 47);
    s.blob([[8, 5, 3.2]], R.teak, 48);
    s.r(7, 5, 3, 2, R.skin[2]);
    s.p(7, 4, OUT_EYE);
    s.p(9, 4, OUT_EYE);
  })],
  hornbill: [18, 14, kit(18, 14, (s) => {
    s.blob([[8, 8, 4.5]], ['#151515', '#232323', '#383838', '#505050'], 49);
    s.r(4, 10, 8, 2, R.cream[3]);
    s.blob([[12, 4, 2.2]], ['#151515', '#232323', '#383838', '#505050'], 50);
    s.r(14, 3, 4, 2, R.gold[2]);
    s.r(14, 1, 3, 2, '#e8833a');
    s.p(12, 3, '#ffffff');
  })],
  boulder: [32, 26, kit(32, 26, (s) => s.blob([[16, 14, 10], [9, 16, 7], [23, 16, 7], [14, 8, 6]], STONE, 51), [16, 24, 15])],
  binoculars: [16, 24, kit(16, 24, (s) => {
    s.r(7, 10, 2, 14, STONE[1]);
    s.r(7, 10, 1, 14, STONE[2]);
    s.r(2, 4, 12, 6, '#3a3a3a');
    s.r(2, 4, 12, 1, '#5a5a5a');
    s.r(3, 6, 3, 3, '#7ac8ff');
    s.r(10, 6, 3, 3, '#7ac8ff');
    s.p(3, 6, '#d8f0ff');
    s.p(10, 6, '#d8f0ff');
  })],
  rangerhut: [
    48,
    42,
    kit(
      48,
      42,
      (s) => {
        planks(s, 5, 17, 38, 22, R.teak);
        s.r(5, 17, 2, 22, R.teak[0]);
        s.r(41, 17, 2, 22, R.teak[0]);
        s.r(19, 25, 10, 14, R.teak[0]);
        s.r(20, 26, 8, 13, R.teak[1]);
        for (const wx of [9, 32]) {
          s.r(wx, 23, 7, 6, '#9fd0e8');
          s.r(wx, 23, 7, 2, '#d4ecf6');
        }
        gable(s, 24, 1, 19, 6, 23, R.grass);
      },
      [24, 40, 22],
    ),
  ],
  roadsign: [20, 28, kit(20, 28, (s) => {
    s.r(9, 8, 2, 20, R.teak[1]);
    s.r(9, 8, 1, 20, R.teak[3]);
    s.r(0, 0, 20, 9, '#1f5c66');
    s.r(1, 1, 18, 7, '#2f7f86');
    s.r(1, 1, 18, 1, '#5fb0b0');
    s.r(3, 4, 10, 1, R.cream[3]);
    s.r(13, 3, 3, 3, R.cream[3]);
  })],
  // ---------- the Muay Thai village ----------
  muayring: [
    84,
    62,
    kit(
      84,
      62,
      (s) => {
        // the raised platform (canvas floor, blue apron) seen from the front
        s.r(4, 26, 76, 20, '#e9e2cf');
        for (let y = 28; y < 46; y += 3) s.r(4, y, 76, 1, '#d8cfb8');
        s.r(4, 46, 76, 12, '#2f5c9c');
        s.r(4, 46, 76, 2, '#4f84c4');
        s.r(4, 56, 76, 2, '#1f3d6b');
        // the banner on the apron: มวยไทย in white letters (a few strokes)
        s.r(28, 49, 28, 6, '#c9463a');
        for (const x of [31, 36, 41, 46, 51]) s.r(x, 50, 2, 4, '#fbf3e0');
        // four corner posts: red and blue corners, white neutral ones
        const post = (x: number, col: string) => {
          s.r(x, 8, 4, 40, '#c8ccd0');
          s.r(x - 1, 10, 6, 7, col);
          s.r(x - 1, 10, 6, 1, '#ffffff');
        };
        post(4, '#c9463a');
        post(76, '#2f74b8');
        // three ropes, sagging a little
        for (const [y, col] of [
          [14, '#c9463a'],
          [21, '#fbf3e0'],
          [28, '#2f74b8'],
        ] as const)
          for (let x = 8; x < 76; x++) s.p(x, y + Math.round(Math.sin(((x - 8) / 68) * Math.PI) * 1.5), col);
        // the little steps up to the ring
        s.r(36, 58, 12, 4, R.teak[2]);
        s.r(36, 58, 12, 1, R.teak[3]);
      },
      [42, 60, 40],
    ),
  ],
  bagframe: [
    58,
    46,
    kit(
      58,
      46,
      (s) => {
        // a bamboo frame with three heavy bags
        s.r(3, 2, 52, 3, BAMBOO[2]);
        s.r(3, 2, 52, 1, BAMBOO[3]);
        for (const x of [3, 52]) {
          s.r(x, 2, 3, 44, BAMBOO[1]);
          s.r(x, 2, 1, 44, BAMBOO[3]);
        }
        for (const [x, col, hi] of [
          [12, '#c9463a', '#e8735c'],
          [26, '#2a2a2e', '#55555c'],
          [40, '#2f5c9c', '#4f84c4'],
        ] as const) {
          s.r(x + 3, 5, 1, 6, '#8a8f96');
          s.r(x, 11, 8, 26, col);
          s.r(x, 11, 2, 26, hi);
          s.r(x, 11, 8, 2, '#1d1410');
          s.r(x, 35, 8, 2, '#1d1410');
          s.r(x + 1, 22, 6, 1, '#00000033');
        }
      },
      [29, 44, 26],
    ),
  ],
  gloverack: [
    26,
    30,
    kit(
      26,
      30,
      (s) => {
        s.r(2, 4, 22, 3, R.teak[2]);
        s.r(2, 4, 22, 1, R.teak[3]);
        s.r(3, 4, 2, 26, R.teak[1]);
        s.r(21, 4, 2, 26, R.teak[1]);
        // gloves hanging by their laces, red and blue
        for (const [x, col, hi] of [
          [6, '#c9463a', '#e8735c'],
          [13, '#2f74b8', '#7ab0e6'],
        ] as const) {
          s.r(x + 3, 7, 1, 3, '#fbf3e0');
          s.r(x, 10, 7, 9, col);
          s.r(x + 1, 10, 3, 3, hi);
          s.r(x, 19, 7, 3, '#fbf3e0');
        }
        // a mongkhon (the fighter's headband) over the top bar
        for (let a = 0; a < Math.PI; a += 0.12) s.p(13 + Math.cos(a) * 9, 4 - Math.sin(a) * 3, a % 0.48 < 0.24 ? '#c9463a' : '#fbf3e0');
      },
      [13, 28, 11],
    ),
  ],
  klong: [
    22,
    20,
    kit(
      22,
      20,
      (s) => {
        // a long Thai drum (klong) on its stand
        s.r(3, 4, 16, 10, '#9c2b25');
        s.r(3, 4, 16, 2, '#c9463a');
        s.r(2, 4, 2, 10, '#e6d8bc');
        s.r(18, 4, 2, 10, '#e6d8bc');
        for (let x = 5; x < 18; x += 3) s.r(x, 6, 1, 8, R.gold[2]);
        s.r(5, 14, 2, 6, R.teak[1]);
        s.r(15, 14, 2, 6, R.teak[1]);
      },
      [11, 19, 9],
    ),
  ],
  sanphra: [
    22,
    34,
    kit(
      22,
      34,
      (s) => {
        // a spirit house on its post, with garlands
        s.r(9, 18, 4, 16, '#e6d8bc');
        s.r(3, 16, 16, 3, '#e6d8bc');
        s.r(5, 7, 12, 9, R.gold[2]);
        s.r(9, 10, 4, 6, '#7a2a1a');
        gable(s, 11, 0, 8, 1, 8, R.roof);
        s.r(10, 0, 2, 2, R.gold[3]);
        s.r(4, 15, 3, 2, '#f6a8c0');
        s.r(15, 15, 3, 2, '#fbf3e0');
      },
      [11, 33, 8],
    ),
  ],
  stilthouse: [
    52,
    50,
    kit(
      52,
      50,
      (s) => {
        // a wooden village house up on stilts, a ladder to the porch
        for (const x of [7, 19, 32, 44]) s.r(x, 32, 3, 18, R.teak[0]);
        planks(s, 4, 18, 44, 15, R.teak, true);
        s.r(4, 32, 44, 2, R.teak[0]);
        s.r(20, 21, 9, 11, R.teak[0]);
        for (const wx of [8, 35]) {
          s.r(wx, 22, 7, 6, '#2b1d14');
          s.r(wx, 22, 7, 1, R.teak[3]);
        }
        gable(s, 26, 0, 20, 4, 27, THATCH);
        // the ladder
        for (let y = 34; y < 50; y += 3) s.r(23, y, 7, 1, R.teak[2]);
        s.r(23, 33, 1, 17, R.teak[1]);
        s.r(29, 33, 1, 17, R.teak[1]);
      },
      [26, 48, 24],
    ),
  ],
  // ---------- vehicles (side view, facing right) ----------
  ride_bike: [24, 16, kit(24, 16, (s) => {
    for (const x of [5, 19]) wheel(s, x, 11, 4, true);
    const B = R.blue;
    // the frame
    for (let k = 0; k <= 8; k++) s.p(5 + k * 0.75, 11 - k * 0.5, B[2]);
    s.r(8, 6, 10, 2, B[2]);
    s.r(8, 6, 10, 1, B[3]);
    s.r(11, 6, 2, 5, B[1]);
    s.r(17, 3, 2, 8, B[1]);
    s.r(17, 3, 1, 8, B[2]);
    s.r(15, 2, 5, 1, STONE[1]); // handlebar
    s.r(8, 4, 5, 2, R.teak[1]); // seat
    s.r(8, 4, 5, 1, R.teak[3]);
    // a basket of flowers on the front
    s.r(19, 4, 5, 3, THATCH[2]);
    s.r(19, 6, 5, 1, THATCH[0]);
    s.p(20, 3, R.pink[3]);
    s.p(22, 3, R.gold[3]);
  })],
  ride_scooter: [26, 16, kit(26, 16, (s) => {
    for (const x of [5, 21]) wheel(s, x, 12, 3);
    const P = R.roof;
    // the body: a rounded shell with a footboard
    for (let y = 6; y < 12; y++)
      for (let x = 3; x < 20; x++) {
        if (((x - 11) / 8.5) ** 2 + ((y - 9) / 3.4) ** 2 > 1) continue;
        s.p(x, y, y < 8 ? P[3] : y > 10 ? P[1] : P[2]);
      }
    s.r(9, 10, 8, 2, STONE[2]);
    s.r(18, 2, 3, 9, P[2]);
    s.r(18, 2, 1, 9, P[3]);
    s.r(20, 2, 1, 9, P[1]);
    s.r(17, 1, 6, 2, '#2a2a2a');
    s.r(4, 5, 9, 2, '#2a2a2a'); // seat
    s.r(4, 5, 9, 1, '#4a4a4a');
    s.r(22, 5, 2, 2, '#fff1b0'); // headlight
  })],
  ride_tuktuk: [36, 28, tuktuk(R.blue)],
  tuktuk_green: [36, 28, tuktuk(R.grass)],
  ride_songthaew: [44, 30, kit(44, 30, (s) => {
    for (const x of [8, 36]) wheel(s, x, 26, 4);
    const P = R.roof;
    // the covered back with open sides and a bench
    s.r(2, 4, 30, 3, P[1]);
    s.r(2, 4, 30, 1, P[3]);
    s.r(2, 7, 30, 15, P[2]);
    s.r(2, 7, 30, 1, P[3]);
    for (let x = 5; x < 30; x += 7) {
      s.r(x, 9, 5, 6, '#3a2618');
      s.r(x, 13, 5, 2, R.teak[2]);
    }
    s.r(2, 20, 30, 2, P[0]);
    // the cab with a windscreen
    s.r(32, 11, 10, 11, P[2]);
    s.r(32, 11, 10, 1, P[3]);
    s.r(33, 12, 6, 5, '#9fd0e8');
    s.r(33, 12, 6, 2, '#d4ecf6');
    s.r(41, 18, 3, 2, '#fff1b0');
    s.r(2, 22, 41, 1, STONE[1]); // the bumper line
  })],
};

/** Vehicle ids → sprite and how much faster than walking. 0 = on foot. */
export const RIDES = [
  null,
  { key: 'ride_bike', speed: 1.5, en: 'Bicycle', th: 'จักรยาน', rom: 'jàk-grà-yaan', icon: '🚲', price: 0 },
  { key: 'ride_scooter', speed: 2, en: 'Scooter', th: 'มอเตอร์ไซค์', rom: 'mor-dter-sai', icon: '🛵', price: 60 },
  { key: 'ride_tuktuk', speed: 1.9, en: 'Tuk-tuk', th: 'ตุ๊กตุ๊ก', rom: 'dtúk-dtúk', icon: '🛺', price: 150 },
  { key: 'ride_songthaew', speed: 1.8, en: 'Songthaew', th: 'สองแถว', rom: 'sǒrng-tǎew', icon: '🚐', price: 250 },
] as const;
