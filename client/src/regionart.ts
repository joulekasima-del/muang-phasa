// Pixel art for the regions outside town (Phase 3): the Thai Garden (vegetables, herbs and
// fruit trees found in Thailand), the Beach, the Mountain, and the vehicles you ride there.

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
const shadow = (c: C, cx: number, cy: number, rx: number) => oval(c, cx, cy, rx, Math.max(1, Math.round(rx / 4)), 'rgba(40,25,10,0.22)');

// ---------- crops (16 x 16, a little plant on a soil mound) ----------

function crop(paint: Painter): Painter {
  return (c) => {
    oval(c, 8, 14, 6, 2, '#6b4a2f');
    paint(c);
  };
}
const leaf = (c: C, x: number, y: number, col = '#4f9a3a') => rect(c, x, y, 2, 3, col);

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

function fruitTree(leafCol: string, fruit: (c: C) => void): Painter {
  return (c) => {
    shadow(c, 16, 38, 12);
    rect(c, 14, 22, 4, 16, '#7a5232');
    oval(c, 16, 14, 14, 11, leafCol);
    oval(c, 11, 10, 6, 4, 'rgba(255,255,255,0.12)');
    fruit(c);
  };
}

export const REGION_SPRITES: Record<string, [number, number, Painter]> = {
  ...Object.fromEntries(Object.entries(CROPS).map(([k, p]) => [k, [16, 16, p]])),
  tree_mango: [32, 40, fruitTree('#3f8a3a', (c) => [[8, 16], [20, 12], [24, 19], [13, 21]].forEach(([x, y]) => oval(c, x, y, 2, 3, '#f2b233')))],
  tree_lime: [32, 40, fruitTree('#4f9a3a', (c) => [[9, 12], [19, 9], [23, 17], [14, 19], [6, 18]].forEach(([x, y]) => disc(c, x, y, 1, '#b6e05a')))],
  tree_banana: [
    32,
    40,
    (c) => {
      shadow(c, 16, 38, 10);
      rect(c, 14, 14, 4, 24, '#8fae5a');
      for (const [dx, dy, w] of [[-12, 6, 12], [2, 4, 13], [-10, 12, 10], [3, 11, 11]]) rect(c, 16 + dx, dy, w, 4, '#5aaa48');
      for (let i = 0; i < 4; i++) rect(c, 18, 15 + i * 3, 5, 2, '#e9d24a');
    },
  ],
  tree_papaya: [
    32,
    40,
    (c) => {
      shadow(c, 16, 38, 8);
      rect(c, 15, 12, 3, 26, '#9aa66a');
      for (const [dx, dy] of [[-12, 4], [2, 2], [-8, 9], [4, 8]]) rect(c, 16 + dx, dy, 10, 3, '#4f9a3a');
      for (const x of [12, 18]) oval(c, x, 15, 2, 3, '#7ab648');
      oval(c, 15, 17, 2, 3, '#f2b233');
    },
  ],
  palm: [
    32,
    44,
    (c) => {
      shadow(c, 16, 42, 9);
      for (let y = 10; y < 42; y++) rect(c, 15 + Math.round(Math.sin(y / 9) * 2), y, 3, 1, y % 4 ? '#a8865a' : '#8a6a42');
      for (const [dx, dy, w, h] of [[-14, 6, 14, 3], [1, 4, 14, 3], [-10, 1, 10, 3], [2, -1, 10, 3], [-12, 10, 8, 3], [6, 9, 8, 3]]) rect(c, 16 + dx, 6 + dy, w, h, '#3f9a3a');
      for (const x of [13, 17, 20]) disc(c, x, 13, 2, '#7a5232');
    },
  ],
  well: [
    24,
    28,
    (c) => {
      shadow(c, 12, 26, 11);
      rect(c, 2, 14, 20, 12, '#a8a29a');
      for (let x = 3; x < 21; x += 5) rect(c, x, 16, 4, 3, '#bdb7ad');
      oval(c, 12, 14, 9, 3, '#3a5a7a');
      rect(c, 3, 2, 2, 12, '#7a5232');
      rect(c, 19, 2, 2, 12, '#7a5232');
      rect(c, 1, 0, 22, 3, '#c9483b');
      rect(c, 11, 3, 1, 7, '#5b3a29');
      rect(c, 9, 9, 5, 3, '#8a5a35');
    },
  ],
  shed: [
    48,
    40,
    (c) => {
      shadow(c, 24, 38, 22);
      rect(c, 4, 16, 40, 22, '#b7794a');
      for (let y = 19; y < 38; y += 4) rect(c, 4, y, 40, 1, '#97633b');
      rect(c, 18, 22, 12, 16, '#5b3a29');
      for (let y = 0; y < 16; y++) rect(c, 24 - (10 + y * 1.6), y + 1, 20 + y * 3.2, 1, y % 3 === 2 ? '#7a6a3a' : '#9a8a4a'); // thatched roof
      rect(c, 6, 22, 8, 6, '#9fd0e8');
      rect(c, 34, 24, 2, 12, '#c08552'); // a hoe
      rect(c, 32, 24, 6, 2, '#8a8a8a');
    },
  ],
  gardengate: [
    32,
    36,
    (c) => {
      rect(c, 2, 8, 4, 28, '#7a5232');
      rect(c, 26, 8, 4, 28, '#7a5232');
      for (let x = 0; x < 32; x += 2) rect(c, x, 4 + Math.round(Math.abs(x - 16) / 4), 2, 4, '#4f9a3a');
      for (let x = 2; x < 30; x += 5) disc(c, x, 6 + Math.round(Math.abs(x - 16) / 4), 1, x % 2 ? '#f48fb1' : '#f2c14e');
      rect(c, 9, 14, 14, 8, '#fdf6e3');
      rect(c, 11, 16, 3, 4, '#d6402a');
      rect(c, 16, 16, 5, 4, '#4f9a3a');
    },
  ],
  scarecrow: [
    20,
    30,
    (c) => {
      shadow(c, 10, 28, 6);
      rect(c, 9, 8, 2, 20, '#7a5232');
      rect(c, 2, 12, 16, 2, '#7a5232');
      disc(c, 10, 6, 4, '#e3c27a');
      rect(c, 4, 1, 12, 3, '#c9a66b'); // ngob hat
      rect(c, 6, 13, 8, 8, '#4f86c6');
      rect(c, 8, 6, 1, 1, '#3a2618');
      rect(c, 11, 6, 1, 1, '#3a2618');
    },
  ],
  // ---------- beach ----------
  beachhut: [
    48,
    44,
    (c) => {
      shadow(c, 24, 42, 22);
      for (const x of [6, 40]) rect(c, x, 20, 3, 22, '#8a6a42');
      rect(c, 6, 28, 37, 4, '#c08552');
      for (let y = 0; y < 20; y++) rect(c, 24 - (8 + y * 1.4), y + 2, 16 + y * 2.8, 1, y % 3 === 2 ? '#b8a05a' : '#d8c27a');
      rect(c, 12, 30, 24, 10, '#2f8f83');
      rect(c, 14, 32, 20, 6, '#3fb0a0');
    },
  ],
  umbrella: [
    32,
    32,
    (c) => {
      shadow(c, 16, 30, 12);
      rect(c, 15, 8, 2, 22, '#fdf6e3');
      for (let y = 0; y < 9; y++) {
        const w = 6 + y * 3;
        for (let x = 0; x < w; x++) rect(c, 16 - w / 2 + x, y + 2, 1, 1, Math.floor((x / w) * 6) % 2 ? '#fdf6e3' : '#e8553e');
      }
      rect(c, 2, 26, 12, 3, '#4f86c6'); // a towel
    },
  ],
  coconutstand: [
    44,
    40,
    (c) => {
      shadow(c, 22, 37, 20);
      rect(c, 4, 10, 2, 26, '#8a6a42');
      rect(c, 38, 10, 2, 26, '#8a6a42');
      for (let i = 0; i < 11; i++) rect(c, 1 + i * 4, 4, 4, 7, i % 2 ? '#fdf6e3' : '#3fa0c0');
      rect(c, 2, 24, 40, 12, '#c08552');
      rect(c, 2, 24, 40, 3, '#d8a06a');
      for (let i = 0; i < 5; i++) disc(c, 9 + i * 6, 20, 3, '#5aaa48');
      rect(c, 21, 15, 1, 4, '#f48fb1'); // straw
    },
  ],
  shell: [12, 10, (c) => {
    oval(c, 6, 6, 5, 3, '#f7d9c4');
    for (let x = 2; x < 11; x += 2) rect(c, x, 4, 1, 4, '#e0a98c');
  }],
  crab: [14, 10, (c) => {
    oval(c, 7, 6, 4, 3, '#e8553e');
    rect(c, 1, 3, 2, 2, '#e8553e');
    rect(c, 11, 3, 2, 2, '#e8553e');
    rect(c, 5, 3, 1, 1, '#1d1d1d');
    rect(c, 8, 3, 1, 1, '#1d1d1d');
    for (const x of [3, 5, 9, 11]) rect(c, x, 8, 1, 2, '#c9483b');
  }],
  starfish: [12, 12, (c) => {
    disc(c, 6, 6, 2, '#f2b233');
    for (const [x, y] of [[6, 1], [1, 5], [11, 5], [3, 10], [9, 10]]) rect(c, x - 1, y - 1, 2, 2, '#f2b233');
  }],
  rock: [24, 18, (c) => {
    shadow(c, 12, 16, 11);
    oval(c, 12, 10, 11, 7, '#8a8a84');
    oval(c, 9, 7, 6, 3, '#a8a8a0');
  }],
  pierpost: [6, 16, (c) => rect(c, 1, 0, 4, 16, '#6b4a2b')],
  fishsign: [20, 24, (c) => {
    rect(c, 9, 10, 2, 14, '#6b4a2b');
    rect(c, 0, 0, 20, 12, '#fdf6e3');
    rect(c, 0, 0, 20, 1, '#5b3a29');
    oval(c, 9, 6, 5, 3, '#4f86c6');
    rect(c, 14, 4, 3, 5, '#4f86c6');
  }],
  // ---------- mountain ----------
  wat: [
    64,
    64,
    (c) => {
      shadow(c, 32, 62, 30);
      rect(c, 6, 36, 52, 24, '#fdf6e3');
      rect(c, 6, 56, 52, 4, '#d9cbb0');
      for (const x of [10, 22, 40, 52]) rect(c, x, 38, 3, 18, '#e8d4a8');
      rect(c, 27, 42, 10, 18, '#c9483b');
      for (let y = 0; y < 14; y++) rect(c, 32 - (12 + y * 2), 22 + y, 24 + y * 4, 1, y % 4 === 3 ? '#a8322d' : '#c9483b');
      for (let y = 0; y < 12; y++) rect(c, 32 - (6 + y * 1.4), 10 + y, 12 + y * 2.8, 1, y % 4 === 3 ? '#2f6f63' : '#2f8f83');
      rect(c, 30, 0, 4, 10, '#f2c14e');
      rect(c, 0, 33, 4, 5, '#f2c14e');
      rect(c, 60, 33, 4, 5, '#f2c14e');
      rect(c, 8, 20, 3, 4, '#f2c14e');
      rect(c, 53, 20, 3, 4, '#f2c14e');
    },
  ],
  waterfall: [
    40,
    56,
    (c) => {
      oval(c, 20, 6, 20, 8, '#8a8a84');
      rect(c, 0, 6, 8, 44, '#7a7a74');
      rect(c, 32, 6, 8, 44, '#7a7a74');
      for (let x = 8; x < 32; x++) rect(c, x, 4, 1, 48, x % 3 ? '#8fd0f0' : '#d8f0ff');
      oval(c, 20, 50, 18, 5, '#ffffff');
    },
  ],
  elephant: [
    40,
    32,
    (c) => {
      shadow(c, 20, 30, 16);
      oval(c, 20, 16, 14, 10, '#9a9a94');
      for (const x of [9, 15, 25, 31]) rect(c, x - 2, 22, 5, 8, '#8a8a84');
      oval(c, 33, 12, 6, 6, '#9a9a94');
      rect(c, 37, 14, 3, 12, '#8a8a84'); // trunk
      oval(c, 29, 11, 4, 5, '#b0aaa4'); // ear
      rect(c, 35, 10, 1, 1, '#1d1d1d');
      rect(c, 36, 17, 3, 1, '#fdf6e3'); // tusk
    },
  ],
  monkey: [
    16,
    16,
    (c) => {
      oval(c, 8, 10, 4, 4, '#8a5a35');
      disc(c, 8, 5, 3, '#8a5a35');
      oval(c, 8, 6, 2, 1, '#e3c27a');
      rect(c, 7, 4, 1, 1, '#1d1d1d');
      rect(c, 9, 4, 1, 1, '#1d1d1d');
      for (let i = 0; i < 4; i++) rect(c, 12 + (i % 2), 12 - i * 2, 1, 2, '#8a5a35');
    },
  ],
  hornbill: [
    18,
    14,
    (c) => {
      oval(c, 8, 8, 5, 4, '#1d1d1d');
      rect(c, 4, 10, 8, 2, '#fdf6e3');
      disc(c, 12, 4, 2, '#1d1d1d');
      rect(c, 14, 3, 4, 2, '#f2c14e');
      rect(c, 14, 1, 3, 2, '#e8833a');
    },
  ],
  boulder: [32, 26, (c) => {
    shadow(c, 16, 24, 15);
    oval(c, 16, 14, 15, 11, '#7a7a74');
    oval(c, 12, 9, 8, 5, '#9a9a94');
  }],
  binoculars: [16, 24, (c) => {
    rect(c, 7, 10, 2, 14, '#5b5b5b');
    rect(c, 2, 4, 12, 6, '#3a3a3a');
    disc(c, 4, 7, 2, '#7ac8ff');
    disc(c, 11, 7, 2, '#7ac8ff');
  }],
  rangerhut: [
    48,
    40,
    (c) => {
      shadow(c, 24, 38, 22);
      rect(c, 4, 16, 40, 22, '#6b8a4a');
      for (let y = 19; y < 38; y += 4) rect(c, 4, y, 40, 1, '#5a7a3a');
      rect(c, 19, 24, 10, 14, '#4a3a2a');
      for (let y = 0; y < 16; y++) rect(c, 24 - (10 + y * 1.6), y + 1, 20 + y * 3.2, 1, y % 3 === 2 ? '#5b3a29' : '#7a5232');
      rect(c, 8, 22, 8, 6, '#9fd0e8');
      rect(c, 32, 22, 8, 6, '#9fd0e8');
    },
  ],
  roadsign: [20, 28, (c) => {
    rect(c, 9, 8, 2, 20, '#6b4a2b');
    rect(c, 0, 0, 20, 9, '#2f8f83');
    rect(c, 1, 1, 18, 7, '#3fb0a0');
    rect(c, 3, 3, 10, 1, '#fdf6e3');
    rect(c, 14, 2, 3, 5, '#fdf6e3');
  }],
  // ---------- vehicles (side view, facing right) ----------
  ride_bike: [24, 16, (c) => {
    for (const x of [5, 19]) {
      disc(c, x, 11, 4, '#3a2618');
      disc(c, x, 11, 2, 'rgba(0,0,0,0)');
      rect(c, x - 1, 10, 2, 2, '#8a8a8a');
    }
    rect(c, 5, 7, 14, 2, '#4f86c6');
    rect(c, 11, 4, 2, 6, '#4f86c6');
    rect(c, 18, 2, 2, 6, '#5b5b5b');
    rect(c, 9, 3, 5, 1, '#3a2618');
  }],
  ride_scooter: [26, 16, (c) => {
    disc(c, 5, 12, 3, '#3a2618');
    disc(c, 21, 12, 3, '#3a2618');
    oval(c, 11, 9, 8, 3, '#c9483b');
    rect(c, 18, 2, 3, 9, '#c9483b');
    rect(c, 17, 1, 6, 2, '#3a2618');
    rect(c, 5, 6, 8, 2, '#3a2618');
    rect(c, 22, 5, 2, 2, '#fff1b0');
  }],
  ride_tuktuk: [36, 28, (c) => {
    disc(c, 6, 24, 4, '#3a2618');
    disc(c, 28, 24, 4, '#3a2618');
    rect(c, 2, 12, 30, 10, '#2f6fb0');
    rect(c, 2, 12, 30, 2, '#4f86c6');
    rect(c, 0, 2, 34, 4, '#f2c14e');
    rect(c, 2, 6, 2, 8, '#3a2618');
    rect(c, 30, 6, 2, 8, '#3a2618');
    rect(c, 32, 14, 4, 4, '#2f6fb0');
    rect(c, 34, 15, 2, 2, '#fff1b0');
    for (let x = 4; x < 32; x += 6) rect(c, x, 2, 3, 1, '#c9483b');
  }],
  ride_songthaew: [44, 30, (c) => {
    disc(c, 8, 26, 4, '#3a2618');
    disc(c, 36, 26, 4, '#3a2618');
    rect(c, 2, 8, 30, 16, '#c9483b');
    rect(c, 2, 4, 30, 4, '#a8322d');
    for (let x = 5; x < 30; x += 7) rect(c, x, 10, 5, 6, '#9fd0e8');
    rect(c, 32, 12, 10, 12, '#c9483b');
    rect(c, 33, 13, 6, 5, '#9fd0e8');
    rect(c, 41, 20, 3, 2, '#fff1b0');
    rect(c, 2, 20, 40, 2, '#a8322d');
  }],
};

/** Vehicle ids → sprite and how much faster than walking. 0 = on foot. */
export const RIDES = [
  null,
  { key: 'ride_bike', speed: 1.5, en: 'Bicycle', th: 'จักรยาน', rom: 'jàk-grà-yaan', icon: '🚲', price: 0 },
  { key: 'ride_scooter', speed: 2, en: 'Scooter', th: 'มอเตอร์ไซค์', rom: 'mor-dter-sai', icon: '🛵', price: 60 },
  { key: 'ride_tuktuk', speed: 1.9, en: 'Tuk-tuk', th: 'ตุ๊กตุ๊ก', rom: 'dtúk-dtúk', icon: '🛺', price: 150 },
  { key: 'ride_songthaew', speed: 1.8, en: 'Songthaew', th: 'สองแถว', rom: 'sǒrng-tǎew', icon: '🚐', price: 250 },
] as const;
