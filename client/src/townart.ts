// Pixel art for the bigger town (Phase 2): Market Street shopfronts, street carts,
// the Sky Ferry dock and the town gates. The style: a storybook western-fantasy town
// (timber frames, shingle roofs, hanging blade signs) full of Thai daily life
// (Thai tea, curry pots, garlands, som tam, the motorbike-taxi stand).
import { innFront, R } from './pixelkit';

type C = CanvasRenderingContext2D;
type Painter = (c: C) => void;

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
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
}

// ---------- shopfronts (64 x 64) ----------

interface Shop {
  roof: string;
  awning: [string, string];
  /** goods on the counter / in the window (drawn in the 40x14 area at x 12, y 40) */
  goods: Painter;
  /** the icon on the hanging blade sign (drawn in a 12x10 box at x 50, y 22) */
  sign: Painter;
}

/** A Thai teak shophouse in the new style: a steep tiled gable in the shop's colour with
 *  a teak sunburst panel and gold chofa, teak plank walls with open shutters and flower
 *  boxes, the shop's striped awning over an open counter, folding teak doors, and a
 *  hanging sign. The outline is added when the sprite is generated. */
function shopfront(s: Shop): Painter {
  return (c) => {
    const T = R.teak;
    const G = R.gold;
    const rr = [shade(s.roof, -0.45), shade(s.roof, -0.2), s.roof, shade(s.roof, 0.25)];
    oval(c, 32, 61, 30, 3, 'rgba(40,25,10,0.25)');
    // raised teak floor and two steps
    rect(c, 3, 54, 58, 6, T[1]);
    rect(c, 3, 54, 58, 1, T[3]);
    rect(c, 3, 59, 58, 1, T[0]);
    rect(c, 24, 57, 16, 3, T[2]);
    rect(c, 24, 57, 16, 1, T[3]);
    // walls: teak planks between dark corner posts
    rect(c, 4, 22, 56, 32, T[2]);
    for (let y = 25; y < 54; y += 3) rect(c, 6, y, 52, 1, T[1]);
    rect(c, 4, 22, 2, 32, T[0]);
    rect(c, 58, 22, 2, 32, T[0]);
    // upstairs windows: open shutters, a light pane, a flower box
    for (const wx of [10, 34]) {
      rect(c, wx, 25, 10, 8, T[0]);
      rect(c, wx + 1, 26, 8, 6, '#9fd0e8');
      rect(c, wx + 1, 26, 8, 2, '#d4ecf6');
      rect(c, wx + 4, 26, 1, 6, T[0]);
      rect(c, wx - 3, 25, 3, 8, T[3]);
      rect(c, wx + 10, 25, 3, 8, T[3]);
      rect(c, wx - 1, 33, 12, 2, T[0]);
      for (let k = 0; k < 6; k++) rect(c, wx + k * 2 - 1, 32, 2, 1, k % 2 ? R.pink[2] : G[3]);
    }
    // the open shop: dark inside, the goods, folding doors at the sides, a counter
    rect(c, 8, 40, 48, 14, '#3a2618');
    rect(c, 9, 40, 46, 9, '#4a3020');
    s.goods(c);
    for (const dx of [6, 54]) {
      rect(c, dx, 40, 4, 14, T[2]);
      rect(c, dx + 2, 40, 1, 14, T[1]);
      rect(c, dx, 40, 1, 14, T[3]);
    }
    rect(c, 8, 49, 48, 5, T[1]);
    rect(c, 8, 49, 48, 1, T[3]);
    rect(c, 8, 53, 48, 1, T[0]);
    // the striped awning with a scalloped edge
    for (let x = 5; x < 59; x++) {
      const col = Math.floor((x - 5) / 5) % 2 ? s.awning[1] : s.awning[0];
      rect(c, x, 36, 1, 4, col);
      if ((x - 5) % 5 !== 4) rect(c, x, 40, 1, (x - 5) % 5 === 0 || (x - 5) % 5 === 3 ? 1 : 2, col);
    }
    rect(c, 5, 36, 54, 1, shade(s.awning[0], 0.3));
    // the roof: a steep Thai gable in the shop's colour, rows of tiles, gold trim
    for (let y = 3; y < 23; y++) {
      const hw = Math.min(32, 5 + (y - 3) * 1.45);
      for (let x = Math.ceil(32 - hw); x <= Math.floor(32 + hw); x++) {
        const edge = Math.abs(x - 32) > hw - 1.5;
        rect(c, x, y, 1, 1, edge ? G[2] : (y - 3) % 3 === 2 ? rr[0] : x < 32 ? rr[3] : rr[2]);
      }
    }
    // the gable's teak sunburst panel
    for (let y = 9; y < 21; y++) {
      const hw = (y - 9) * 0.9;
      for (let x = Math.ceil(32 - hw); x <= Math.floor(32 + hw); x++) rect(c, x, y, 1, 1, Math.abs(x - 32) % 3 === 0 ? T[1] : T[3]);
    }
    rect(c, 0, 21, 64, 2, rr[1]);
    rect(c, 0, 21, 64, 1, G[2]);
    // chofa: the gold hook at the top and at both eaves
    rect(c, 31, 0, 2, 4, G[2]);
    rect(c, 29, 0, 3, 1, G[3]);
    rect(c, 0, 16, 2, 6, G[2]);
    rect(c, 1, 15, 2, 1, G[3]);
    rect(c, 62, 16, 2, 6, G[2]);
    rect(c, 61, 15, 2, 1, G[3]);
    // the hanging sign on a teak bracket
    rect(c, 47, 23, 15, 1, T[0]);
    rect(c, 50, 23, 1, 2, T[0]);
    rect(c, 59, 23, 1, 2, T[0]);
    rect(c, 48, 22 + 2, 14, 11, T[1]);
    rect(c, 49, 23 + 2, 12, 9, '#fbf3e0');
    c.save();
    c.translate(0, 1);
    s.sign(c);
    c.restore();
  };
}

const SHOPS: Record<string, Shop> = {
  // Cha Yen Tavern: Thai iced tea
  shop_chayen: {
    roof: '#c9483b',
    awning: ['#e8834a', '#fdf6e3'],
    goods: (c) => {
      for (let i = 0; i < 6; i++) {
        const x = 14 + i * 7;
        rect(c, x, 42, 4, 7, '#fdf6e3');
        rect(c, x, 44, 4, 5, '#e8834a');
        rect(c, x, 43, 4, 1, '#ffffff');
        rect(c, x + 2, 40, 1, 3, '#c9483b'); // straw
      }
    },
    sign: (c) => {
      rect(c, 52, 25, 6, 7, '#e8834a');
      rect(c, 52, 25, 6, 2, '#fdf6e3');
      rect(c, 58, 27, 2, 3, '#8a5a35');
    },
  },
  // Khao Gaeng: rice and curry, a row of pots
  shop_khaogaeng: {
    roof: '#2f8f83',
    awning: ['#f2c14e', '#fdf6e3'],
    goods: (c) => {
      const cols = ['#e8a33a', '#7aa63a', '#c9483b', '#8a5a35', '#e3c27a'];
      cols.forEach((col, i) => {
        const x = 16 + i * 8;
        rect(c, x - 3, 43, 7, 6, '#9a9a9a');
        rect(c, x - 3, 43, 7, 1, '#c9c9c9');
        rect(c, x - 2, 42, 5, 2, col);
      });
    },
    sign: (c) => {
      oval(c, 55, 29, 4, 2, '#9fd0e8');
      rect(c, 51, 27, 8, 1, '#fdf6e3');
      rect(c, 52, 25, 6, 2, '#ffffff');
    },
  },
  // Tailor: bolts of cloth and a dress form
  shop_tailor: {
    roof: '#8e6cc0',
    awning: ['#4f86c6', '#fdf6e3'],
    goods: (c) => {
      ['#c9483b', '#4f86c6', '#6aa84f', '#f2c14e', '#d65d8b'].forEach((col, i) => {
        rect(c, 13 + i * 5, 41, 4, 8, col);
        rect(c, 13 + i * 5, 41, 4, 1, shade(col, 0.3));
      });
      rect(c, 44, 40, 6, 6, '#d65d8b'); // dress form
      rect(c, 43, 46, 8, 3, '#d65d8b');
      rect(c, 46, 39, 2, 1, '#3a2618');
    },
    sign: (c) => {
      // scissors
      disc(c, 52, 30, 1, '#3a2618');
      disc(c, 56, 30, 1, '#3a2618');
      rect(c, 53, 25, 1, 4, '#9a9a9a');
      rect(c, 55, 25, 1, 4, '#9a9a9a');
    },
  },
  // Garland maker: phuang malai hanging in the window
  shop_garland: {
    roof: '#d65d8b',
    awning: ['#6aa84f', '#fdf6e3'],
    goods: (c) => {
      for (let i = 0; i < 5; i++) {
        const x = 15 + i * 8;
        for (let y = 0; y < 7; y++) rect(c, x + (y % 2), 40 + y, 2, 1, y % 3 === 0 ? '#f2c14e' : '#ffffff');
        rect(c, x - 1, 47, 4, 2, '#8e6cc0');
        rect(c, x, 49, 2, 1, '#c9483b');
      }
    },
    sign: (c) => {
      disc(c, 55, 28, 3, '#ffffff');
      disc(c, 55, 28, 1, '#f2c14e');
      rect(c, 55, 31, 1, 2, '#6aa84f');
    },
  },
  // The Seven (ELEVEN-SEVEN): a drinks fridge, a bun steamer, and a steamed bun on the sign.
  // Its own colours, so it's a wink at a Thai corner shop, not anyone's brand.
  shop_seven: {
    roof: '#1f8a8a',
    awning: ['#f2c14e', '#fdf6e3'],
    goods: (c) => {
      // the glass-door drinks fridge
      rect(c, 12, 38, 16, 12, '#cfe8ef');
      rect(c, 12, 38, 16, 1, '#ffffff');
      rect(c, 19, 38, 1, 12, '#8fb7c2');
      ['#c9483b', '#f2c14e', '#6aa84f', '#4f86c6', '#e8834a', '#ffffff'].forEach((col, i) => {
        rect(c, 13 + (i % 3) * 2, 40 + Math.floor(i / 3) * 5, 1, 3, col);
        rect(c, 21 + (i % 3) * 2, 40 + Math.floor(i / 3) * 5, 1, 3, col);
      });
      // the bun steamer, with a puff of steam
      rect(c, 34, 42, 12, 7, '#b9c2c9');
      rect(c, 34, 42, 12, 1, '#e3e8ec');
      disc(c, 37, 45, 1, '#fdf6e3');
      disc(c, 40, 45, 1, '#fdf6e3');
      disc(c, 43, 45, 1, '#fdf6e3');
      rect(c, 38, 39, 1, 2, 'rgba(255,255,255,0.7)');
      rect(c, 42, 38, 1, 2, 'rgba(255,255,255,0.7)');
    },
    sign: (c) => {
      // a steamed bun (salapao) with its little twist on top
      oval(c, 55, 29, 4, 3, '#fdf6e3');
      oval(c, 55, 30, 4, 1, '#e3d3b0');
      rect(c, 54, 26, 2, 1, '#c9483b');
    },
  },
};

/** Khao Tom, the Seven dog: round, brown, asleep belly-up on the doormat (24 x 12). */
const sleepingDog: Painter = (c) => {
  oval(c, 12, 10, 10, 2, 'rgba(40,25,10,0.25)');
  oval(c, 11, 7, 8, 4, '#a8693a'); // the round body
  oval(c, 11, 6, 6, 2, '#e9c99a'); // pale belly, up
  disc(c, 19, 6, 3, '#a8693a'); // head
  rect(c, 20, 3, 2, 2, '#7a4524'); // ear
  rect(c, 21, 6, 1, 1, '#3a2618'); // closed eye
  rect(c, 22, 7, 1, 1, '#3a2618'); // nose
  for (const x of [8, 14]) {
    rect(c, x, 2, 2, 2, '#a8693a'); // two round paws in the air
    rect(c, x, 2, 2, 1, '#e9c99a');
  }
  rect(c, 2, 6, 2, 1, '#a8693a'); // tail
  rect(c, 1, 5, 1, 1, '#a8693a');
  // "z"
  rect(c, 21, 0, 2, 1, '#ffffff');
  rect(c, 22, 1, 1, 1, '#ffffff');
  rect(c, 21, 2, 2, 1, '#ffffff');
};

// ---------- street carts (44 x 40) ----------

function cart(roof: string, goods: Painter, wheels = false): Painter {
  return (c) => {
    oval(c, 22, 37, 20, 3, 'rgba(40,25,10,0.25)');
    rect(c, 4, 10, 2, 26, '#6e4528');
    rect(c, 38, 10, 2, 26, '#6e4528');
    for (let i = 0; i < 11; i++) rect(c, 1 + i * 4, 4, 4, 7, i % 2 ? '#fdf6e3' : roof);
    rect(c, 0, 3, 44, 2, shade(roof, -0.25));
    rect(c, 2, 24, 40, 12, '#a86a3d');
    rect(c, 2, 24, 40, 3, '#c08552');
    for (let x = 6; x < 40; x += 8) rect(c, x, 28, 1, 8, '#8a5634');
    goods(c);
    if (wheels) {
      disc(c, 10, 35, 4, '#5b3a29');
      disc(c, 10, 35, 2, '#a86a3d');
      disc(c, 34, 35, 4, '#5b3a29');
      disc(c, 34, 35, 2, '#a86a3d');
    }
  };
}

// ---------- everything else ----------

export const TOWN_SPRITES: Record<string, [number, number, Painter]> = {
  ...Object.fromEntries(Object.entries(SHOPS).map(([k, s]) => [k, [64, 64, shopfront(s)]])),
  sleepdog: [24, 12, sleepingDog],
  // Som tam: a clay mortar, green papayas, chillies, lime
  cart_somtam: [
    44,
    40,
    cart('#6aa84f', (c) => {
      oval(c, 15, 21, 6, 3, '#8a5a35'); // mortar
      oval(c, 15, 20, 4, 1, '#c9a66b');
      rect(c, 17, 13, 2, 8, '#c08552'); // pestle
      for (const [x, y] of [
        [26, 19],
        [32, 20],
        [29, 16],
      ])
        oval(c, x, y, 3, 2, '#7ab648'); // papayas
      rect(c, 35, 17, 3, 1, '#d6402a');
      rect(c, 36, 19, 3, 1, '#d6402a');
      disc(c, 7, 21, 1, '#9be37a');
    }),
  ],
  // Fruit wagon: mango, mangosteen, rambutan, watermelon
  cart_fruit: [
    44,
    40,
    cart(
      '#f2c14e',
      (c) => {
        for (let i = 0; i < 5; i++) oval(c, 8 + i * 3, 20, 2, 1, '#f2b233'); // mangoes
        for (let i = 0; i < 4; i++) disc(c, 22 + i * 3, 20, 1, '#5a2a4a'); // mangosteen
        for (let i = 0; i < 3; i++) disc(c, 22 + i * 4, 17, 1, '#d6402a'); // rambutan
        oval(c, 37, 19, 3, 2, '#3f8a3a'); // watermelon
        rect(c, 35, 18, 4, 1, '#6aba5a');
      },
      true,
    ),
  ],
  // Noodle boat on the canal: a pot with steam
  noodleboat: [
    48,
    22,
    (c) => {
      oval(c, 24, 19, 22, 3, 'rgba(20,40,60,0.25)');
      rect(c, 4, 12, 40, 6, '#8a5a35');
      rect(c, 0, 10, 6, 4, '#8a5a35');
      rect(c, 42, 10, 6, 4, '#8a5a35');
      rect(c, 4, 12, 40, 1, '#a8744c');
      rect(c, 14, 6, 10, 7, '#9a9a9a'); // pot
      rect(c, 14, 6, 10, 1, '#c9c9c9');
      rect(c, 16, 2, 1, 3, 'rgba(255,255,255,0.7)');
      rect(c, 20, 0, 1, 4, 'rgba(255,255,255,0.7)');
      for (let i = 0; i < 4; i++) disc(c, 30 + i * 3, 10, 1, '#fdf6e3'); // bowls
    },
  ],
  // The motorbike-taxi stand: orange vests, a bench and a scooter
  winstand: [
    48,
    44,
    (c) => {
      oval(c, 24, 41, 22, 3, 'rgba(40,25,10,0.25)');
      rect(c, 4, 8, 2, 32, '#6e4528');
      rect(c, 42, 8, 2, 32, '#6e4528');
      rect(c, 0, 4, 48, 6, '#e8834a');
      rect(c, 0, 4, 48, 1, '#f4a46f');
      rect(c, 14, 0, 20, 5, '#fdf6e3');
      rect(c, 16, 1, 16, 3, '#e8834a');
      rect(c, 8, 26, 16, 3, '#8a5a35'); // bench
      rect(c, 9, 29, 2, 6, '#6e4528');
      rect(c, 21, 29, 2, 6, '#6e4528');
      for (let i = 0; i < 3; i++) {
        rect(c, 9 + i * 5, 14, 4, 6, '#e8834a'); // vests on hooks
        rect(c, 10 + i * 5, 13, 2, 1, '#3a2618');
      }
      // scooter
      disc(c, 29, 37, 3, '#3a2618');
      disc(c, 40, 37, 3, '#3a2618');
      rect(c, 29, 31, 12, 4, '#c9483b');
      rect(c, 38, 26, 2, 6, '#5b5b5b');
      rect(c, 36, 26, 6, 1, '#3a2618');
      rect(c, 30, 30, 6, 2, '#3a2618');
    },
  ],
  // The Sky Ferry, moored over the dock
  skyship: [
    96,
    68,
    (c) => {
      const env = (dy: number) => (Math.abs(dy) % 6 < 3 ? '#c9483b' : '#f2c14e');
      for (let dy = -13; dy <= 13; dy++) {
        const w = Math.round(34 * Math.sqrt(Math.max(0, 1 - (dy * dy) / 169)));
        rect(c, 50 - w, 16 + dy, w * 2, 1, env(dy));
      }
      oval(c, 42, 10, 14, 3, 'rgba(255,255,255,0.35)');
      rect(c, 8, 8, 8, 16, '#a8322d');
      rect(c, 3, 12, 5, 8, '#a8322d');
      rect(c, 1, 11, 2, 10, '#3a2618');
      for (const dx of [-16, -5, 6, 17]) rect(c, 50 + dx, 26, 1, 12, '#6b4a2b');
      rect(c, 30, 38, 40, 8, '#8a5a3b');
      rect(c, 26, 36, 5, 5, '#8a5a3b');
      rect(c, 69, 36, 5, 5, '#8a5a3b');
      rect(c, 30, 44, 40, 2, '#6b4a2b');
      rect(c, 38, 31, 24, 7, '#fff4dc');
      for (let i = 0; i < 4; i++) rect(c, 40 + i * 6, 33, 3, 3, '#7cc4ea');
      rect(c, 35, 29, 30, 2, '#c9483b');
      rect(c, 39, 27, 22, 2, '#c9483b');
      rect(c, 34, 27, 2, 2, '#f2c14e');
      rect(c, 64, 27, 2, 2, '#f2c14e');
      // mooring ropes down to the dock
      for (let y = 46; y < 68; y += 2) {
        rect(c, 31 - (y - 46) / 3, y, 1, 1, '#6b4a2b');
        rect(c, 69 + (y - 46) / 3, y, 1, 1, '#6b4a2b');
      }
    },
  ],
  // Welcome arch at the Sky Ferry dock
  welcomearch: [
    64,
    56,
    (c) => {
      rect(c, 4, 14, 6, 42, '#8a5a35');
      rect(c, 54, 14, 6, 42, '#8a5a35');
      rect(c, 4, 14, 2, 42, '#a8744c');
      rect(c, 54, 14, 2, 42, '#a8744c');
      for (let y = 0; y < 12; y++) {
        const w = Math.min(64, 30 + y * 3);
        rect(c, 32 - w / 2, y + 2, w, 1, y % 3 === 2 ? '#a8322d' : '#c9483b');
      }
      rect(c, 0, 13, 64, 3, '#a8322d');
      rect(c, 30, 0, 4, 3, '#f2c14e');
      rect(c, 0, 9, 3, 5, '#f2c14e');
      rect(c, 61, 9, 3, 5, '#f2c14e');
      rect(c, 12, 17, 40, 9, '#fdf6e3'); // the welcome board
      rect(c, 12, 17, 40, 1, '#5b3a29');
      rect(c, 12, 25, 40, 1, '#5b3a29');
      for (let i = 0; i < 6; i++) rect(c, 16 + i * 6, 20, 4, 3, i % 2 ? '#c9483b' : '#2f8f83');
      // garlands
      for (let x = 10; x < 54; x += 3) rect(c, x, 27 + Math.round(2 * Math.sin(x / 4)), 2, 2, x % 2 ? '#f2c14e' : '#ffffff');
    },
  ],
  // East gate: the road out of town (to the mountain and the beach)
  towngate: [
    48,
    48,
    (c) => {
      rect(c, 2, 10, 6, 38, '#8a7a6a');
      rect(c, 40, 10, 6, 38, '#8a7a6a');
      for (let y = 12; y < 48; y += 6) {
        rect(c, 2, y, 6, 1, '#6b5d50');
        rect(c, 40, y, 6, 1, '#6b5d50');
      }
      rect(c, 0, 4, 48, 7, '#5b3a29');
      rect(c, 0, 4, 48, 2, '#8a5a35');
      rect(c, 21, 0, 6, 5, '#f2c14e');
      // a barrier: closed for now
      rect(c, 8, 30, 32, 3, '#fdf6e3');
      for (let x = 8; x < 40; x += 8) rect(c, x, 30, 4, 3, '#c9483b');
    },
  ],
  // The Lantern Inn by the dock (new style, drawn by pixelkit): everyone's own room is inside
  inn: [96, 92, (c) => c.drawImage(innFront(), 0, 0)],
  // The Study Center: a two-storey schoolhouse with a Thai roof, big windows and a clock
  studycenter: [
    112,
    88,
    (c) => {
      oval(c, 56, 85, 54, 3, 'rgba(40,25,10,0.25)');
      rect(c, 6, 34, 100, 50, '#f4ead2');
      rect(c, 6, 34, 100, 2, '#5b3a29');
      rect(c, 6, 58, 100, 2, '#c9b896');
      for (const x of [6, 104]) rect(c, x, 34, 2, 50, '#5b3a29');
      // windows, two rows
      for (const y of [40, 63])
        for (const x of [12, 28, 72, 88]) {
          rect(c, x, y, 12, 12, '#5b3a29');
          rect(c, x + 1, y + 1, 10, 10, '#9fd0e8');
          rect(c, x + 1, y + 1, 10, 3, '#c9e6f4');
          rect(c, x + 6, y + 1, 1, 10, '#5b3a29');
        }
      // the big door and steps
      rect(c, 44, 60, 24, 24, '#5b3a29');
      rect(c, 46, 62, 9, 22, '#8a5a35');
      rect(c, 57, 62, 9, 22, '#8a5a35');
      rect(c, 54, 72, 1, 3, '#f2c14e');
      rect(c, 57, 72, 1, 3, '#f2c14e');
      rect(c, 40, 84, 32, 3, '#bdb7ad');
      // sign board over the door
      rect(c, 36, 44, 40, 12, '#2f6fb0');
      rect(c, 37, 45, 38, 10, '#4f86c6');
      for (let i = 0; i < 5; i++) rect(c, 40 + i * 7, 48, 5, 4, '#fdf6e3');
      // Thai roof in two tiers, gold finials, and a clock in the gable
      for (let y = 0; y < 18; y++) rect(c, 56 - (20 + y * 2.6), y + 16, 40 + y * 5.2, 1, y % 3 === 2 ? '#1f5f8f' : '#2f6fb0');
      for (let y = 0; y < 12; y++) rect(c, 56 - (10 + y * 1.6), y + 4, 20 + y * 3.2, 1, y % 3 === 2 ? '#1f5f8f' : '#2f6fb0');
      rect(c, 0, 33, 112, 3, '#1f5f8f');
      rect(c, 54, 0, 4, 5, '#f2c14e');
      rect(c, 2, 28, 3, 6, '#f2c14e');
      rect(c, 107, 28, 3, 6, '#f2c14e');
      disc(c, 56, 24, 5, '#fdf6e3');
      rect(c, 56, 21, 1, 4, '#3a2618');
      rect(c, 56, 24, 3, 1, '#3a2618');
      // flower pots by the door
      for (const x of [36, 72]) {
        rect(c, x, 78, 6, 6, '#c0663e');
        disc(c, x + 3, 76, 3, '#6aa84f');
        rect(c, x + 2, 74, 2, 2, '#f48fb1');
      }
    },
  ],
  // A classroom door on the lobby's back wall, with a little name plate
  classdoor: [
    24,
    30,
    (c) => {
      rect(c, 2, 4, 20, 26, '#5b3a29');
      rect(c, 4, 6, 16, 24, '#a8744c');
      rect(c, 6, 9, 12, 7, '#9fd0e8');
      rect(c, 17, 20, 2, 2, '#f2c14e');
      rect(c, 0, 0, 24, 5, '#2f6fb0');
    },
  ],
  // The reception counter
  reception: [
    64,
    26,
    (c) => {
      rect(c, 0, 8, 64, 18, '#2f6fb0');
      rect(c, 0, 8, 64, 3, '#4f86c6');
      for (let x = 6; x < 64; x += 12) rect(c, x, 13, 1, 12, '#1f5f8f');
      rect(c, 6, 2, 10, 7, '#fdf6e3'); // papers
      rect(c, 7, 4, 8, 1, '#5b3a29');
      disc(c, 50, 5, 3, '#6aa84f'); // a plant
      rect(c, 48, 6, 5, 3, '#c0663e');
      rect(c, 26, 4, 8, 5, '#3a3a3a'); // a little bell
      rect(c, 29, 2, 2, 2, '#f2c14e');
    },
  ],
  // A building site for the Study Center: fence, crates and a board
  buildsite: [
    64,
    40,
    (c) => {
      for (let x = 0; x < 64; x += 6) rect(c, x, 22, 3, 16, '#c08552');
      rect(c, 0, 25, 64, 2, '#a86a3d');
      rect(c, 0, 33, 64, 2, '#a86a3d');
      rect(c, 8, 12, 14, 12, '#a86a3d');
      rect(c, 8, 12, 14, 1, '#c98b5a');
      rect(c, 14, 12, 1, 12, '#8a5634');
      rect(c, 38, 2, 22, 16, '#fdf6e3');
      rect(c, 38, 2, 22, 1, '#5b3a29');
      rect(c, 40, 5, 8, 6, '#4f86c6'); // a little drawing of the center
      rect(c, 41, 3, 6, 2, '#c9483b');
      rect(c, 50, 6, 8, 1, '#5b3a29');
      rect(c, 50, 9, 6, 1, '#5b3a29');
      rect(c, 48, 18, 2, 18, '#6e4528');
    },
  ],
};
