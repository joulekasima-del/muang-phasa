// Pixel art for Level 4's Island of Idioms: the Headman's sala, the comedy boat, the little
// opera house and its stage door, and the island's own small rain cloud. Drawn in code like
// the rest (docs/art-style.md).

import { Pix, R, type Ramp } from './pixelkit';

type C = CanvasRenderingContext2D;
type Painter = (c: C) => void;

const TEAK: Ramp = ['#3e2414', '#5e3820', '#80502e', '#a86e42'];
const ROOF: Ramp = ['#5a1f1a', '#8a2f24', '#b2473a', '#d26a54'];
const CREAM: Ramp = ['#a68f6e', '#cdb894', '#e8d8b4', '#fbf0d6'];
const VELVET: Ramp = ['#4a0f1c', '#7a1a2c', '#a8283e', '#d24a5a'];
const HULL: Ramp = ['#24364e', '#35507a', '#4f74a8', '#7fa2cf'];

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

/** A Thai roof: two tiers, red tiles, gold ends curling up (chofa). */
function thaiRoof(s: Pix, x: number, y: number, w: number, h: number) {
  for (let j = 0; j < h; j++) {
    const k = j / h;
    const inset = Math.round((1 - k) * w * 0.28);
    s.r(x + inset, y + j, w - inset * 2, 1, j % 3 === 0 ? ROOF[1] : ROOF[2]);
  }
  s.r(x, y + h - 1, w, 1, ROOF[0]);
  s.r(x + Math.round(w * 0.28), y, w - Math.round(w * 0.56), 1, R.gold[2]);
  // the gold curls at the ends
  s.r(x - 1, y + h - 3, 2, 2, R.gold[2]);
  s.p(x - 2, y + h - 5, R.gold[3]);
  s.r(x + w - 1, y + h - 3, 2, 2, R.gold[2]);
  s.p(x + w + 1, y + h - 5, R.gold[3]);
}

export const ISLAND_SPRITES: Record<string, [number, number, Painter]> = {
  // The Headman's sala: an open teak hall on stilts, a long feast table inside, a small gong
  sala: [
    80,
    62,
    kit(
      80,
      62,
      (s) => {
        thaiRoof(s, 4, 2, 72, 16);
        // the floor on stilts, and the steps
        s.r(6, 40, 68, 5, TEAK[2]);
        s.r(6, 40, 68, 1, TEAK[3]);
        for (const x of [8, 26, 52, 70]) s.r(x, 45, 3, 15, TEAK[1]);
        for (let i = 0; i < 4; i++) s.r(34 + i * 2, 45 + i * 4, 12 - i * 4 + 4, 2, TEAK[2]);
        // posts up to the roof
        for (const x of [8, 30, 48, 70]) s.r(x, 18, 3, 22, TEAK[1]);
        // the long table, set for a hundred: white cloth, little bowls
        s.r(14, 32, 52, 3, '#f2ece0');
        s.r(14, 35, 52, 5, TEAK[0]);
        for (let x = 16; x < 64; x += 6) {
          s.r(x, 30, 3, 2, x % 12 ? '#e7a43a' : '#c8e0d0');
          s.p(x + 1, 29, '#fbf3e0');
        }
        // the gong on its stand, by the head of the table
        s.r(60, 22, 1, 10, TEAK[0]);
        s.r(66, 22, 1, 10, TEAK[0]);
        s.r(60, 22, 7, 1, TEAK[0]);
        s.r(61, 24, 5, 5, R.gold[1]);
        s.r(62, 25, 3, 3, R.gold[2]);
        s.p(63, 26, R.gold[3]);
      },
      [40, 60, 34],
    ),
  ],
  // Mae Yim's comedy boat: a wide boat with a little stage, a red curtain and fairy lights
  comedyboat: [
    84,
    50,
    kit(
      84,
      50,
      (s) => {
        // the hull
        for (let j = 0; j < 10; j++) {
          const inset = Math.round((j / 10) ** 2 * 8);
          s.r(2 + inset, 38 + j, 80 - inset * 2, 1, j < 2 ? HULL[3] : j < 6 ? HULL[2] : HULL[1]);
        }
        s.r(2, 38, 80, 1, '#f2ece0');
        // the deck and the stage
        s.r(8, 32, 68, 6, TEAK[2]);
        s.r(8, 32, 68, 1, TEAK[3]);
        s.r(20, 10, 44, 22, '#2a1a2a');
        // the red curtain, open in the middle
        for (const [x, w] of [[20, 14], [50, 14]] as const) {
          s.r(x, 10, w, 22, VELVET[1]);
          for (let i = x + 2; i < x + w; i += 3) s.r(i, 10, 1, 22, VELVET[2]);
        }
        s.r(18, 6, 48, 5, VELVET[0]);
        s.r(18, 6, 48, 1, R.gold[2]);
        // a microphone on its stand
        s.r(41, 20, 1, 12, '#9aa0a6');
        s.r(40, 18, 3, 3, '#4a4a52');
        // fairy lights along a line from the stage to the ends
        for (let x = 2; x < 82; x += 4) {
          const y = 8 + Math.round(Math.abs(x - 42) / 6);
          s.p(x, y, ['#ffd85a', '#ff8a7a', '#8ad8ff', '#b8ff8a'][(x / 4) % 4 | 0]);
        }
        // a sign: a big smile
        s.r(66, 18, 12, 10, CREAM[2]);
        s.r(69, 22, 1, 1, '#2b1d14');
        s.r(74, 22, 1, 1, '#2b1d14');
        s.r(69, 25, 6, 1, '#c42a2a');
        s.p(68, 24, '#c42a2a');
        s.p(75, 24, '#c42a2a');
        s.r(71, 28, 2, 4, TEAK[1]);
      },
    ),
  ],
  // The little opera house at the top of the island: cream walls, a red dome, columns, steps
  operahouse: [
    112,
    92,
    kit(
      112,
      92,
      (s) => {
        // the dome and its gold tip
        for (let j = 0; j < 18; j++) {
          const half = Math.round(Math.sqrt(1 - ((18 - j) / 18) ** 2) * 26);
          s.r(56 - half, 6 + j, half * 2, 1, j % 4 === 1 ? VELVET[2] : VELVET[1]);
        }
        s.r(55, 1, 2, 5, R.gold[2]);
        s.p(55, 0, R.gold[3]);
        // the main block
        s.r(8, 24, 96, 52, CREAM[1]);
        s.r(8, 24, 96, 2, CREAM[3]);
        s.r(4, 22, 104, 3, CREAM[2]);
        // the pediment over the door
        for (let j = 0; j < 10; j++) s.r(36 + j * 2, 28 - j, 40 - j * 4, 1, CREAM[2]);
        s.r(48, 22, 16, 2, R.gold[2]);
        // columns
        for (const x of [14, 26, 38, 70, 82, 94]) {
          s.r(x, 30, 5, 44, CREAM[2]);
          s.r(x, 30, 1, 44, CREAM[3]);
          s.r(x - 1, 30, 7, 2, CREAM[3]);
          s.r(x - 1, 72, 7, 2, CREAM[0]);
        }
        // tall windows between them, lit warm
        for (const x of [20, 32, 76, 88]) {
          s.r(x, 38, 5, 16, '#f6c96a');
          s.r(x, 38, 5, 2, '#fbe3a0');
          s.r(x + 2, 38, 1, 16, CREAM[0]);
        }
        // the big red doors
        s.r(48, 40, 16, 34, VELVET[1]);
        s.r(48, 40, 16, 2, VELVET[2]);
        s.r(55, 42, 2, 32, VELVET[0]);
        s.p(53, 58, R.gold[3]);
        s.p(58, 58, R.gold[3]);
        // a banner: masks
        s.r(44, 30, 24, 7, '#2a1a2a');
        s.r(48, 31, 6, 5, '#fbf0d6');
        s.r(58, 31, 6, 5, R.gold[2]);
        s.p(50, 33, '#2a1a2a');
        s.p(52, 33, '#2a1a2a');
        s.p(60, 33, '#2a1a2a');
        s.p(62, 33, '#2a1a2a');
        // the steps
        for (let i = 0; i < 4; i++) s.r(36 - i * 4, 76 + i * 4, 40 + i * 8, 4, i % 2 ? CREAM[1] : CREAM[2]);
        // the stage door on the east side, with its lamp
        s.r(100, 54, 10, 22, TEAK[1]);
        s.r(100, 54, 10, 1, TEAK[3]);
        s.p(102, 65, R.gold[3]);
        s.r(104, 50, 3, 3, '#ffd85a');
      },
      [56, 90, 50],
    ),
  ],
  // A barrel by the stage door (Mr Jo's seat)
  ibarrel: [
    14,
    16,
    kit(14, 16, (s) => {
      s.r(2, 1, 10, 14, TEAK[2]);
      s.r(1, 3, 12, 10, TEAK[2]);
      for (const y of [3, 12]) s.r(1, y, 12, 1, '#5a5a62');
      s.r(3, 1, 8, 1, TEAK[3]);
    }),
  ],
  // A patch of flooded rice paddy: muddy water with rows of young rice, the tips going gold
  ricepaddy: [
    16,
    16,
    kit(16, 16, (s) => {
      s.r(0, 9, 16, 7, '#5f7f6a');
      s.r(0, 9, 16, 1, '#7fa08a');
      for (const x of [2, 7, 12]) s.r(x - 1, 13, 4, 1, '#a9c8d8');
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 4; i++) {
          const x = 1 + i * 4 + row * 2, y = 4 + row * 5;
          s.r(x, y + 1, 1, 6, '#5aa040');
          s.r(x + 1, y, 1, 7, '#7ac050');
          s.r(x + 2, y + 2, 1, 5, '#5aa040');
          s.r(x + 1, y, 1, 1, '#e0c860');
        }
    }),
  ],
  // The island's own small storm cloud, raining a little (it hangs over the pier)
  raincloud: [
    40,
    30,
    kit(40, 30, (s) => {
      s.blob([[10, 10, 7], [20, 7, 9], [30, 10, 7]], ['#5c6470', '#7a8490', '#9aa4b0', '#c0c8d0'], 7);
      for (let i = 0; i < 7; i++) s.r(6 + i * 5, 18 + (i % 3) * 3, 1, 3, '#9fc8ea');
    }),
  ],
};
