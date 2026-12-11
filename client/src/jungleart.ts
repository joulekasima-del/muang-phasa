// Pixel art for Level 3's Old Temple in the Jungle: an old, empty temple, kind ghosts,
// spooky-cute and never scary. Drawn in code like the rest (docs/art-style.md).
// No Buddha images here, on purpose: the temple is empty and everything stays respectful.

import { Pix, R, bananaPlant, hash, type Ramp } from './pixelkit';

type C = CanvasRenderingContext2D;
type Painter = (c: C) => void;

const MOSS: Ramp = ['#24401f', '#36592a', '#4f7a36', '#79a352'];
const JLEAF: Ramp = ['#142a1a', '#1f3f26', '#2f5a33', '#4f8044'];
const BRICK: Ramp = ['#4f2a20', '#74402d', '#9a5a3e', '#bf7c58'];
const STONE: Ramp = ['#4d5157', '#6d7279', '#90959b', '#b5babf'];
const BARK: Ramp = ['#2e1e14', '#4a3020', '#694530', '#8a5f42'];
const BRONZE: Ramp = ['#4a3010', '#7a5220', '#a8782e', '#d8aa58'];

/** A soft oval shadow under a thing. */
function shadow(c: C, x: number, y: number, rx: number) {
  c.fillStyle = 'rgba(10,20,12,0.28)';
  c.beginPath();
  c.ellipse(x, y, rx, Math.max(2, rx * 0.28), 0, 0, Math.PI * 2);
  c.fill();
}
const kit =
  (w: number, h: number, draw: (s: Pix) => void, sh?: [number, number, number]): Painter =>
  (c) => {
    if (sh) shadow(c, sh[0], sh[1], sh[2]);
    const s = new Pix(w, h);
    draw(s);
    c.drawImage(s.cv, 0, 0);
  };
/** Moss spots on whatever is already drawn, within a box. */
function moss(s: Pix, x0: number, y0: number, w: number, h: number, seed: number, k = 0.12) {
  const d = s.c.getImageData(0, 0, s.w, s.h).data;
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      if (d[(y * s.w + x) * 4 + 3] && hash(x, y, seed) < k) s.p(x, y, hash(x, y, seed + 1) < 0.5 ? MOSS[2] : MOSS[3]);
}
/** A rough row of bricks. */
function bricks(s: Pix, x: number, y: number, w: number, h: number) {
  s.r(x, y, w, h, BRICK[2]);
  for (let j = y; j < y + h; j += 3) {
    s.r(x, j, w, 1, BRICK[1]);
    for (let i = x + ((j / 3) % 2 ? 2 : 5); i < x + w; i += 6) s.r(i, j, 1, 3, BRICK[1]);
  }
  s.r(x, y, w, 1, BRICK[3]);
}
/** A hanging vine from (x, y), length len. */
function vine(s: Pix, x: number, y: number, len: number, seed: number) {
  for (let k = 0; k < len; k++) {
    const vx = x + Math.round(Math.sin((k + seed) / 3) * 1.2);
    s.p(vx, y + k, k % 4 === 3 ? MOSS[3] : MOSS[1]);
    if (k % 5 === 2) s.p(vx + 1, y + k, MOSS[2]);
  }
}
/** A big leafy crown from blobs. */
function crown(s: Pix, blobs: [number, number, number][], seed: number, ramp: Ramp = JLEAF) {
  s.blob(blobs, ramp, seed);
}

export const JUNGLE_SPRITES: Record<string, [number, number, Painter]> = {
  // The vine gate: in town at the north edge, and at the bottom of the jungle, the way home
  junglegate: [
    44,
    46,
    kit(44, 46, (s) => {
      for (const x of [4, 36]) {
        s.r(x, 10, 5, 36, BARK[1]);
        s.r(x, 10, 2, 36, BARK[2]);
        s.r(x - 1, 44, 7, 2, BARK[0]);
      }
      // the arch of vines and leaves
      for (let x = 2; x < 42; x++) {
        const y = 10 - Math.round(Math.sin(((x - 2) / 40) * Math.PI) * 8);
        s.r(x, y, 1, 4, MOSS[1]);
      }
      crown(s, [[6, 9, 6], [15, 4, 6], [24, 3, 6], [33, 5, 6], [39, 10, 5]], 61, MOSS);
      for (const [x, l] of [[10, 10], [18, 6], [27, 9], [34, 7]]) vine(s, x, 8, l, x);
      // a little paper lantern hanging from the middle
      s.r(21, 6, 1, 6, BARK[0]);
      s.r(19, 12, 5, 6, '#e2643a');
      s.r(19, 12, 5, 1, '#f6a05a');
      s.r(20, 13, 1, 4, '#ffd08a');
      s.r(20, 18, 3, 1, R.gold[1]);
      // white flowers in the leaves
      for (const [x, y] of [[8, 6], [26, 1], [36, 8], [14, 2]]) s.p(x, y, '#fbf3e0');
    }),
  ],
  // The old brick chedi, crumbling, with moss and a little tree growing out of the top
  chedi: [
    76,
    100,
    kit(
      76,
      100,
      (s) => {
        const cx = 38;
        // the base: three wide steps
        bricks(s, 4, 84, 68, 15);
        bricks(s, 10, 73, 56, 12);
        bricks(s, 16, 64, 44, 10);
        // the bell
        for (let y = 32; y < 65; y++) {
          const k = (y - 32) / 33;
          const hw = 8 + 16 * Math.sin(k * Math.PI * 0.55);
          for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) s.p(x, y, x < cx - 8 ? BRICK[3] : x > cx + 7 ? BRICK[1] : BRICK[2]);
        }
        for (let y = 36; y < 65; y += 5) s.r(cx - 14, y, 28, 1, BRICK[1]);
        // the ringed neck and the spire, broken off near the top
        for (let y = 26; y < 32; y++) s.r(cx - 6, y, 13, 1, y % 2 ? BRICK[1] : BRICK[2]);
        for (let y = 10; y < 26; y++) {
          const hw = 1.5 + (y - 10) * 0.3;
          s.r(cx - hw, y, hw * 2 + 1, 1, y % 3 ? BRICK[2] : BRICK[1]);
        }
        s.r(cx - 2, 9, 2, 2, BRICK[1]);
        s.r(cx + 1, 11, 2, 1, BRICK[0]);
        // an empty niche, and a gap where bricks fell
        s.r(cx - 4, 70, 9, 3, BRICK[0]);
        s.r(cx - 3, 66, 7, 6, '#2a1610');
        s.r(cx + 8, 44, 5, 6, BRICK[0]);
        s.r(cx + 9, 45, 3, 3, '#2a1610');
        for (const [x, y] of [[2, 97], [68, 96], [72, 98], [8, 99]]) s.r(x, y, 3, 2, BRICK[2]);
        // a small fig tree growing from the spire, and moss everywhere
        crown(s, [[cx - 6, 8, 5], [cx, 4, 4.5], [cx + 5, 8, 4]], 62, MOSS);
        s.r(cx - 1, 8, 1, 5, BARK[2]);
        moss(s, 4, 28, 68, 72, 63, 0.11);
        vine(s, cx - 13, 40, 14, 3);
        vine(s, cx + 12, 38, 20, 7);
        vine(s, cx - 20, 66, 8, 5);
      },
      [38, 97, 36],
    ),
  ],
  // A broken brick column from the old gallery
  ruinpillar: [
    16,
    32,
    kit(
      16,
      32,
      (s) => {
        bricks(s, 3, 6, 10, 26);
        s.c.clearRect(3, 6, 4, 3);
        s.c.clearRect(10, 6, 3, 5);
        moss(s, 3, 6, 10, 26, 79, 0.16);
      },
      [8, 30, 7],
    ),
  ],
  // The bell tower: an open little pavilion with an old bronze bell (the Midnight Bell)
  belltower: [
    40,
    62,
    kit(
      40,
      62,
      (s) => {
        // the base
        bricks(s, 3, 52, 34, 9);
        // four posts
        for (const x of [6, 32]) {
          s.r(x, 20, 3, 33, R.teak[1]);
          s.r(x, 20, 1, 33, R.teak[2]);
        }
        // the roof: two tiers, faded red, with gold tips
        for (let y = 2; y < 14; y++) {
          const hw = 4 + (y - 2) * 1.35;
          s.r(20 - hw, y, hw * 2, 1, y % 3 === 2 ? R.roof[0] : y < 8 ? R.roof[2] : R.roof[1]);
        }
        s.r(3, 14, 34, 2, R.roof[0]);
        s.r(4, 16, 32, 4, R.teak[1]);
        s.r(4, 16, 32, 1, R.teak[2]);
        s.r(19, 0, 2, 3, R.gold[2]);
        s.r(2, 13, 2, 2, R.gold[2]);
        s.r(36, 13, 2, 2, R.gold[2]);
        // the bell
        s.r(19, 20, 2, 4, BRONZE[0]);
        for (let y = 24; y < 40; y++) {
          const hw = 3 + (y - 24) * 0.42 + (y > 37 ? 1 : 0);
          for (let x = Math.round(20 - hw); x < Math.round(20 + hw); x++) s.p(x, y, x < 18 ? BRONZE[3] : x > 22 ? BRONZE[1] : BRONZE[2]);
        }
        s.r(14, 39, 12, 1, BRONZE[0]);
        s.r(17, 28, 6, 1, BRONZE[1]);
        s.r(17, 33, 6, 1, BRONZE[1]);
        // a striker log on ropes
        s.r(26, 30, 9, 3, BARK[2]);
        s.r(30, 20, 1, 10, '#c9b89a');
        moss(s, 3, 40, 34, 21, 64, 0.1);
        moss(s, 3, 2, 34, 14, 65, 0.06);
      },
      [20, 60, 18],
    ),
  ],
  // The two stone giants at the front gate (3.★): Big Yak (formal) and Little Yak (casual)
  giant_big: [44, 64, kit(44, 64, (s) => giant(s, 22, 1, GREEN_YAK, R.roof), [22, 62, 17])],
  giant_small: [30, 44, kit(30, 44, (s) => giant(s, 15, 0.68, RED_YAK, R.blue), [15, 42, 11])],
  // The banyan tree, older than the temple, with roots hanging down from its branches
  banyan: [
    80,
    76,
    kit(
      80,
      76,
      (s) => {
        // the trunk: many roots twisted together
        for (let i = 0; i < 7; i++) {
          const x = 30 + i * 3;
          s.r(x, 34, 3, 40, BARK[i % 2 ? 1 : 2]);
          s.r(x, 34, 1, 40, BARK[3]);
        }
        s.r(26, 70, 30, 4, BARK[1]);
        s.r(22, 72, 6, 2, BARK[2]);
        s.r(54, 72, 6, 2, BARK[2]);
        crown(s, [[40, 22, 20], [20, 26, 15], [60, 26, 15], [30, 12, 12], [52, 12, 12], [10, 32, 9], [70, 32, 9]], 66);
        // aerial roots
        for (const [x, l] of [[12, 22], [18, 30], [24, 26], [58, 28], [64, 24], [70, 18], [46, 14]]) {
          for (let k = 0; k < l; k++) s.p(x + Math.round(Math.sin(k / 4) * 0.8), 34 + k, k % 3 ? BARK[2] : BARK[1]);
        }
        // a few cloths tied round the trunk, as people do for old trees
        s.r(30, 46, 21, 2, '#e07196');
        s.r(30, 48, 21, 1, '#dcae3a');
      },
      [40, 74, 30],
    ),
  ],
  // The durian tree (3.2), with spiky green durians hanging down
  durian_tree: [
    52,
    64,
    kit(
      52,
      64,
      (s) => {
        s.r(23, 28, 6, 34, BARK[1]);
        s.r(23, 28, 2, 34, BARK[2]);
        s.r(16, 36, 8, 2, BARK[1]);
        s.r(28, 32, 9, 2, BARK[1]);
        crown(s, [[26, 18, 16], [12, 24, 10], [40, 24, 10], [26, 6, 9]], 67);
        for (const [x, y] of [[12, 34], [38, 33], [22, 38], [31, 39]]) {
          s.r(x + 2, y - 3, 1, 3, BARK[0]);
          s.blob([[x + 2.5, y + 3, 3.5]], ['#4f5a1c', '#6f7d26', '#94a238', '#bcc75a'], x + y);
          for (const [dx, dy] of [[0, 1], [5, 2], [2, 6], [1, 4], [4, 5]]) s.p(x + dx, y + dy, '#e4e690');
        }
      },
      [26, 62, 18],
    ),
  ],
  // Nang Tani's banana tree, tied with three-coloured cloth, as Thai people tie old trees
  banana_ribbon: [
    36,
    48,
    (c) => {
      shadow(c, 18, 45, 8);
      c.drawImage(bananaPlant(), 0, 0);
      const s = new Pix(36, 48);
      s.r(15, 33, 7, 2, '#e07196');
      s.r(15, 35, 7, 2, '#dcae3a');
      s.r(15, 37, 7, 2, '#74b34a');
      s.r(21, 35, 3, 7, '#e07196');
      s.r(22, 36, 2, 7, '#dcae3a');
      c.drawImage(s.cv, 0, 0);
    },
  ],
  candle: [
    8,
    14,
    kit(8, 14, (s) => {
      s.r(2, 6, 4, 8, '#fbf3e0');
      s.r(2, 6, 1, 8, '#ffffff');
      s.r(5, 6, 1, 8, '#c9b89a');
      s.r(3, 5, 1, 1, '#3a2618');
      s.r(3, 1, 2, 4, '#f6b54a');
      s.r(3, 2, 1, 2, '#fff1b0');
      s.p(4, 0, '#e8833a');
    }),
  ],
  logseat: [
    32,
    14,
    kit(
      32,
      14,
      (s) => {
        s.r(2, 3, 28, 9, BARK[2]);
        s.r(2, 3, 28, 2, BARK[3]);
        s.r(2, 10, 28, 2, BARK[1]);
        s.blob([[3, 7, 4.5]], ['#7a5233', '#a2714a', '#c49468', '#e0b88a'], 68);
        s.p(3, 7, BARK[1]);
        moss(s, 6, 3, 24, 3, 69, 0.3);
      },
      [16, 12, 15],
    ),
  ],
  stoneseat: [16, 14, kit(16, 14, (s) => (s.blob([[8, 7, 6]], STONE, 70), moss(s, 2, 1, 12, 5, 71, 0.25)), [8, 12, 7])],
  // A broken bit of the old wall round the temple
  ruinwall: [
    32,
    28,
    kit(32, 28, (s) => {
      bricks(s, 1, 6, 30, 22);
      // broken top edge
      for (let x = 1; x < 31; x++) {
        const cut = Math.round(2 + 4 * hash(x >> 2, 3, 72));
        s.c.clearRect(x, 6, 1, cut);
      }
      moss(s, 1, 6, 30, 22, 73, 0.12);
      vine(s, 8, 8, 10, 2);
    }),
  ],
  // A tall jungle tree with vines
  jungletree: [
    56,
    68,
    kit(
      56,
      68,
      (s) => {
        s.r(25, 30, 6, 36, BARK[1]);
        s.r(25, 30, 2, 36, BARK[2]);
        s.r(21, 63, 14, 3, BARK[1]);
        crown(s, [[28, 20, 15], [14, 26, 10], [42, 26, 10], [22, 9, 9], [36, 10, 9]], 74);
        vine(s, 12, 30, 14, 1);
        vine(s, 40, 30, 18, 5);
        vine(s, 33, 32, 10, 9);
      },
      [28, 66, 14],
    ),
  ],
  fern: [
    22,
    14,
    kit(22, 14, (s) => {
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI + (i + 0.5) * (Math.PI / 6);
        for (let k = 0; k < 9; k++) s.p(11 + Math.cos(a) * k, 13 + Math.sin(a) * k * 0.9 + (k * k) / 14, k > 6 ? MOSS[3] : MOSS[2]);
      }
    }),
  ],
  // A paper lantern on a bamboo pole, along the jungle path
  jlantern: [
    14,
    32,
    kit(14, 32, (s) => {
      s.r(6, 6, 2, 26, R.bamboo[1]);
      s.r(6, 6, 1, 26, R.bamboo[2]);
      for (let y = 12; y < 30; y += 6) s.r(6, y, 2, 1, R.bamboo[0]);
      s.r(7, 3, 6, 1, R.bamboo[1]);
      s.r(9, 4, 4, 6, '#e2643a');
      s.r(9, 4, 4, 1, '#f6a05a');
      s.r(10, 5, 1, 4, '#ffd08a');
    }),
  ],
};

// Faded temple paint: the big giant is green, the little one red (like the guardians at
// Thai temple gates), with gold crowns and patterned clothes.
const GREEN_YAK: Ramp = ['#2c5a4a', '#3f7a62', '#5a9a7c', '#86bea0'];
const RED_YAK: Ramp = ['#7a2a22', '#a43e30', '#c75a44', '#e08868'];
const GOLD: Ramp = ['#7a5a1c', '#a8802c', '#d2a844', '#ecd27a'];

/** A temple giant (yak), painted and faded, kind-looking: a tall gold crown with flared
 *  sides, a wide face with big round eyes and a grin with two small fangs, standing with
 *  his feet apart and both hands on a club. k = size. */
function giant(s: Pix, cx: number, k: number, skin: Ramp, cloth: Ramp) {
  const S = (v: number) => Math.max(1, Math.round(v * k));
  const B = s.h - 1; // the bottom
  // the plinth
  s.r(cx - S(19), B - S(5), S(38), S(6), STONE[1]);
  s.r(cx - S(19), B - S(5), S(38), 1, STONE[3]);
  s.r(cx - S(19), B, S(38), 1, STONE[0]);
  // legs apart, in patterned trousers, with skin-coloured feet
  for (const side of [-1, 1]) {
    const lx = cx + side * S(8) - S(4);
    s.r(lx, B - S(19), S(8), S(13), cloth[2]);
    s.r(lx, B - S(19), S(2), S(13), cloth[3]);
    for (let y = B - S(17); y < B - S(7); y += S(4)) s.r(lx + S(2), y, S(4), 1, GOLD[2]);
    s.r(lx - S(1), B - S(7), S(10), S(2), skin[1]);
  }
  // the body: a gold-patterned breastplate over a broad chest, and a belt
  s.blob([[cx, B - S(30), S(12)]], skin, 75);
  s.r(cx - S(9), B - S(34), S(18), S(12), GOLD[2]);
  s.r(cx - S(9), B - S(34), S(18), 1, GOLD[3]);
  for (let x = cx - S(7); x < cx + S(8); x += S(4)) s.r(x, B - S(31), S(2), S(2), cloth[1]);
  s.r(cx - S(11), B - S(22), S(22), S(3), GOLD[1]);
  s.r(cx - S(2), B - S(22), S(4), S(3), cloth[3]);
  // arms down to the club, held upright between the feet
  s.r(cx - S(1), B - S(30), S(3), S(25), BARK[1]);
  s.r(cx - S(1), B - S(30), 1, S(25), BARK[3]);
  s.blob([[cx - S(10), B - S(30), S(4)], [cx + S(10), B - S(30), S(4)]], skin, 76);
  s.r(cx - S(9), B - S(28), S(7), S(4), skin[2]);
  s.r(cx + S(2), B - S(28), S(7), S(4), skin[1]);
  s.r(cx - S(3), B - S(27), S(7), S(3), skin[3]);
  // the head: wide, with big round eyes, curly brows and a grin with two fangs
  s.blob([[cx, B - S(42), S(8)]], skin, 77);
  for (const side of [-1, 1]) {
    const ex = cx + side * S(4);
    s.r(ex - S(2), B - S(45), S(4), S(4), '#fbf3e0');
    s.r(ex - (side < 0 ? 0 : S(1)), B - S(44), S(2), S(2), '#1d1410');
    s.r(ex - S(3), B - S(47), S(6), 1, '#1d1410');
    s.p(ex + side * S(3), B - S(48), '#1d1410');
  }
  s.r(cx - S(4), B - S(38), S(8), S(2), '#5a1a14');
  s.r(cx - S(4), B - S(38), S(1), S(1), '#fbf3e0');
  s.r(cx + S(3), B - S(38), S(1), S(1), '#fbf3e0');
  s.p(cx - S(4), B - S(39), '#fbf3e0');
  s.p(cx + S(3), B - S(39), '#fbf3e0');
  // the crown: a gold band, flared side pieces, then tiers up to a slim point
  s.r(cx - S(9), B - S(50), S(18), S(3), GOLD[2]);
  s.r(cx - S(9), B - S(50), S(18), 1, GOLD[3]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < S(6); i++) s.r(cx + side * (S(8) + (i >> 1)) - (side < 0 ? 1 : 0), B - S(49) - i, 1, S(2), GOLD[i % 2 ? 1 : 2]);
  }
  for (let y = 0; y < S(13); y++) {
    const hw = Math.max(0.5, S(6) - y * 0.42);
    s.r(cx - hw, B - S(51) - y, hw * 2, 1, y % 3 === 2 ? GOLD[0] : y % 3 ? GOLD[2] : GOLD[3]);
  }
  s.r(cx - S(1), B - S(66) + 1, S(2), S(2), '#e8735c');
  // age: worn paint and moss
  moss(s, 0, 0, s.w, s.h, 78 + Math.round(k * 10), 0.05);
}
