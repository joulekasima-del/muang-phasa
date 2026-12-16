// Batch 2: objects redesigned from real photos (Asset Library notes, 2026-12-14). Each one was
// looked up first (Wikimedia Commons photos of the real plant, animal, cart or building), then
// drawn with the same four steps as batch 1 (assetkit.ts).

import { Grid, type Asset, type Mat, type Ramp } from './assetkit';
import { R } from './pixelkit';

const m = (ramp: Ramp, form: Mat['form'] = 'round', tex?: Mat['tex']): Mat => ({ ramp, form, tex });

// ---------- shared colours ----------
const BARK: Ramp = ['#3a2a1e', '#5a4230', '#7a5c42', '#9c7a5a'];
const SOIL = R.dirt;
const STEEL: Ramp = ['#3a3c44', '#5c606a', '#8a8e98', '#c0c4cc'];
const ALU: Ramp = ['#5a6068', '#8a929c', '#b8c0c8', '#e4eaf0'];
const TYRE: Ramp = ['#141218', '#24222a', '#3a3842', '#5a5864'];
const GOLD: Ramp = ['#7a4a10', '#b8801e', '#e8b83a', '#fce482'];
const CREAM: Ramp = ['#9a8a6a', '#cfc0a0', '#efe6d2', '#fffaf0'];
const RED: Ramp = ['#5a0e0e', '#8e1a16', '#c22a22', '#e8564a'];
const GLASS: Ramp = ['#4a7a8a', '#7aaabb', '#a8d4e0', '#dff4fa'];
const DARK: Ramp = ['#141218', '#1e1a24', '#2a2432', '#3e3648'];
const WOOD = R.teak;

// ================= trees =================

const BLEAF: Ramp = ['#2c5a22', '#4a8a2e', '#74b83e', '#a8dc6a'];
const BLEAF_OLD: Ramp = ['#24481e', '#3a6e26', '#5a9a34', '#86c45a'];
const BSTEM: Ramp = ['#3e4a22', '#62742e', '#8a9c44', '#b8c874'];
const DRY: Ramp = ['#5a4020', '#806030', '#a8884a', '#ccb070'];
const BFRUIT: Ramp = ['#2a5014', '#3e7820', '#62a42e', '#9ccc56'];
const BLOSSOM: Ramp = ['#3e1024', '#6e1e3c', '#9a3254', '#c85e7c'];

/** A banana leaf: a long blade arching from the crown, a light midrib, and the splits real
 *  banana leaves get from the wind. */
function bananaLeaf(g: Grid, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number, ch: string, splits: number[] = []) {
  const at = g.curve(x0, y0, cx, cy, x1, y1, ch, (t) => Math.max(1, w * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7));
  // the midrib, a light line
  for (let t = 0.08; t < 0.92; t += 0.02) {
    const [x, y] = at(t);
    g.put(Math.round(x), Math.round(y), ch.toUpperCase());
  }
  // splits: a gap from the edge in toward the rib
  for (const t of splits) {
    const [ax, ay] = at(t);
    const [bx, by] = at(t + 0.02);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
    const half = (w * Math.sin(Math.PI * t) ** 0.7) / 2;
    for (let d = 1; d <= half + 0.5; d += 0.5) g.put(Math.round(ax + nx * d), Math.round(ay + ny * d), '.');
  }
}

/** A banana plant: the stem of rolled leaf sheaths, big split leaves, and a bunch of green
 *  bananas curving up with the purple-red flower hanging below it (as in the photos). With
 *  a ribbon: the three-colour cloth Thais tie round a banana plant where a spirit lives. */
function bananaGrid(ribbon: boolean) {
  const g = new Grid(34, 46);
  // leaves behind the stem: older, darker, the lowest hanging down
  bananaLeaf(g, 16, 16, 10, 2, 3, 2, 5.5, 'k', [0.5, 0.7]);
  bananaLeaf(g, 18, 16, 25, 2, 31, 3, 5.5, 'k', [0.55]);
  bananaLeaf(g, 16, 19, 5, 15, 2, 29, 4.5, 'k', [0.45, 0.75]);
  // a dry leaf hanging down the stem
  g.curve(15, 21, 12, 26, 13, 34, 'd', (t) => 2.6 - t);
  // the stem (pseudostem), wider at the foot
  for (let y = 18; y <= 45; y++) {
    const half = 2.5 + (y > 36 ? 1 : 0) + (y > 42 ? 0.5 : 0);
    g.hline(Math.round(17 - half), Math.round(16 + half), y, 's');
  }
  // old sheath strips peeling on the stem
  g.vline(15, 27, 33, 'd');
  g.vline(19, 36, 41, 'd');
  // the bunch: its stalk arches out to the right and hangs down
  g.curve(18, 18, 25, 15, 27, 21, 's', 1.6);
  const hands = [
    [21, 9],
    [24, 9],
    [27, 7],
    [30, 6],
  ];
  for (const [y, w] of hands) {
    const x0 = 27 - Math.floor(w / 2);
    // a hand of bananas: the fingers side by side, curving up at the tips
    for (let i = 0; i < w; i++) g.put(x0 + i, y, i % 2 ? 'f' : 'F');
    g.hline(x0, x0 + w - 1, y + 1, 'f');
    g.hline(x0 + 1, x0 + w - 2, y + 2, 'f');
    g.put(x0, y + 2, '%');
    g.put(x0 + w - 1, y + 2, '%');
  }
  g.vline(27, 33, 35, 's');
  // the flower (the heart): a long purple-red teardrop, one bract lifting
  g.stamp(24, 35, ['..bbb.', '.bbbbb', 'bBbbbb', 'bBbbbb', 'bbbbbb', '.bbbb.', '.bbbb.', '..bb..', '..b...']);
  g.put(29, 35, 'B');
  g.put(30, 34, 'b');
  // leaves in front: broad paddles, arching and drooping at the tips, torn by the wind
  bananaLeaf(g, 17, 17, 15, 4, 19, 0, 3, 'l'); // the young leaf, still rolled
  bananaLeaf(g, 16, 17, 7, 5, 0, 12, 6.5, 'l', [0.4, 0.6, 0.8]);
  bananaLeaf(g, 18, 17, 26, 4, 33, 12, 6.5, 'l', [0.45, 0.7]);
  bananaLeaf(g, 16, 18, 9, 14, 4, 21, 4.5, 'l', [0.6]);
  if (ribbon) {
    // pink, yellow and green cloth round the stem, the ends hanging from the knot
    g.hline(14, 20, 30, 'p');
    g.hline(14, 20, 31, 'y');
    g.hline(14, 20, 32, 'g');
    g.stamp(19, 31, ['pp', 'py', 'pyg', '.yg', '.y.', '.g.']);
  }
  return g.done();
}
const BANANA_MATS = {
  l: m(BLEAF),
  k: m(BLEAF_OLD),
  s: m(BSTEM, 'cyl'),
  d: m(DRY),
  f: m(BFRUIT),
  b: m(BLOSSOM),
  p: m(R.pink, 'flat'),
  y: m(GOLD, 'flat'),
  g: m(['#1e5a3a', '#2a8a52', '#3cb46a', '#7adc9a'], 'flat'),
};
const tree_banana: Asset = { key: 'tree_banana', name: 'Banana plant', where: 'Town, the garden, the jungle', size: [36, 48], shadow: 8, mats: BANANA_MATS, grid: bananaGrid(false) };
const banana_ribbon: Asset = { key: 'banana_ribbon', name: 'Banana plant with spirit ribbons', where: 'The jungle (Ghost Story Night)', size: [36, 48], shadow: 8, mats: BANANA_MATS, grid: bananaGrid(true) };

/** A lime tree: a bushy small tree of small glossy dark leaves, thin branches, and lots of
 *  round green limes (a few going yellow) and small white flowers. */
function limeGrid() {
  const g = new Grid(44, 54);
  // back of the bush
  g.clumps(
    [
      [12, 14, 6],
      [22, 9, 7],
      [32, 13, 6],
      [8, 24, 6],
      [36, 23, 6],
      [22, 20, 8],
      [14, 32, 6],
      [30, 32, 6],
    ],
    'a',
  );
  // branches seen through the gaps
  g.line(22, 52, 21, 40, 't', 3);
  g.line(21, 42, 12, 31, 't', 2);
  g.line(21, 41, 31, 30, 't', 2);
  g.line(21, 40, 22, 26, 't', 1.6);
  for (let x = 18; x <= 25; x++) g.put(x, 53, 't');
  // the front leaves: smaller clumps, glossy
  g.clumps(
    [
      [6, 18, 4],
      [15, 8, 4.5],
      [27, 5, 4.5],
      [38, 16, 4],
      [11, 25, 4.5],
      [33, 25, 4.5],
      [20, 15, 5],
      [27, 17, 4.5],
      [17, 28, 4],
      [26, 30, 4],
      [8, 33, 3.5],
      [37, 33, 3.5],
    ],
    'b',
  );
  // limes, round and shiny, some hanging below the leaves
  const limes: [number, number, string][] = [
    [9, 13, 'n'],
    [18, 20, 'n'],
    [30, 10, 'n'],
    [36, 20, 'y'],
    [24, 24, 'n'],
    [13, 31, 'n'],
    [31, 29, 'n'],
    [5, 27, 'y'],
    [20, 35, 'n'],
    [39, 29, 'n'],
    [26, 37, 'n'],
    [15, 4, 'n'],
  ];
  for (const [x, y, ch] of limes) {
    g.ellipse(x, y, 1.6, 1.6, ch);
    g.put(x - 1, y - 1, ch.toUpperCase());
  }
  // small white flowers
  for (const [x, y] of [
    [22, 6],
    [8, 20],
    [34, 14],
    [28, 26],
    [12, 36],
  ])
    g.stamp(x - 1, y - 1, ['.w.', 'w*w', '.w.']);
  return g.done();
}
const tree_lime: Asset = {
  key: 'tree_lime',
  name: 'Lime tree',
  where: 'The garden (Level 2)',
  size: [48, 58],
  shadow: 14,
  mats: {
    t: m(BARK, 'cyl'),
    a: m(['#123420', '#1c4a28', '#286034', '#3e7a44']),
    b: m(['#1a4622', '#2a662c', '#3e8a38', '#6cb458'], 'round', 'veins'),
    n: m(['#3a6a14', '#5e9a1e', '#8cc832', '#c8ee70']),
    y: m(['#6a7414', '#a0ac1e', '#d2d83e', '#f4f490']),
    w: m(CREAM),
  },
  grid: limeGrid(),
};

/** A papaya tree: one straight grey-green trunk with leaf scars, a crown of long-stalked big
 *  lobed leaves, and the fruit hugging the trunk under them. */
function papayaGrid() {
  const g = new Grid(30, 42);
  // a papaya leaf: a fan of deep lobes (a spread hand), seen from above its long stalk
  const leaf = (x: number, y: number, ch: string, dir = -Math.PI / 2, r = 4.6) => {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++)
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        const d = Math.hypot(i - x, j - y);
        let da = Math.atan2(j - y, i - x) - dir;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (d <= r && Math.abs(da) <= 1.5) g.put(i, j, ch);
      }
    // the cuts between the lobes
    for (const k of [-1.05, -0.35, 0.35, 1.05])
      for (let d = r - 2.2; d <= r + 0.5; d += 0.5) g.put(Math.round(x + Math.cos(dir + k) * d), Math.round(y + Math.sin(dir + k) * d), '.');
    // the veins, light
    for (const k of [-0.7, 0, 0.7]) for (let d = 1; d <= r - 1.5; d += 1) g.put(Math.round(x + Math.cos(dir + k) * d), Math.round(y + Math.sin(dir + k) * d), ch.toUpperCase());
  };
  // back leaves (older, lower, drooping)
  g.curve(15, 10, 8, 9, 5, 14, 'e');
  leaf(4, 15, 'k', Math.PI * 0.7, 4);
  g.curve(15, 10, 22, 9, 25, 14, 'e');
  leaf(26, 15, 'k', Math.PI * 0.3, 4);
  // the trunk, wider at the foot
  for (let y = 9; y <= 41; y++) {
    const w = y > 36 ? 5 : y > 22 ? 4 : 3;
    g.hline(15 - Math.floor(w / 2), 15 - Math.floor(w / 2) + w - 1, y, 't');
  }
  // the crown: long stalks fanning out like an umbrella, a lobed leaf on each
  for (const [x, y, dir] of [
    [5, 7, -Math.PI * 0.85],
    [25, 7, -Math.PI * 0.15],
    [10, 4, -Math.PI * 0.65],
    [20, 4, -Math.PI * 0.35],
  ] as [number, number, number][]) {
    g.line(15, 9, x, y, 'e');
    leaf(x, y, 'l', dir);
  }
  // the fruit round the top of the trunk: green, two turning orange
  for (const [x, y, ch] of [
    [12, 13, 'g'],
    [18, 13, 'g'],
    [15, 14, 'o'],
    [11, 18, 'g'],
    [19, 18, 'o'],
    [15, 19, 'g'],
    [13, 23, 'g'],
    [17, 23, 'g'],
  ] as [number, number, string][]) {
    g.ellipse(x, y, 2, 2.8, ch);
    g.put(x - 1, y - 1, ch.toUpperCase());
  }
  return g.done();
}
const tree_papaya: Asset = {
  key: 'tree_papaya',
  name: 'Papaya tree',
  where: 'The garden (Level 2)',
  size: [32, 44],
  shadow: 6,
  mats: {
    t: m(['#4a4a3a', '#6e6e54', '#94947a', '#bcbca0'], 'cyl', 'planks'),
    e: m(['#4a6a2a', '#6e9a3a', '#9cc858', '#cce68a']),
    l: m(['#1f4a1e', '#2f6e28', '#4a9a36', '#7ec85a'], 'round', 'veins'),
    k: m(['#1c3e1c', '#2a5a24', '#3e7e30', '#62a44a']),
    g: m(['#2a5a1a', '#45852a', '#6aae3a', '#a2d468']),
    o: m(['#8a4a10', '#c8761e', '#eea23a', '#fcd27a']),
  },
  grid: papayaGrid(),
};

/** A durian tree: a tall straight trunk, a dense dark canopy with the coppery undersides of
 *  durian leaves, and big spiky durians hanging from the branches. */
function durianGrid() {
  const g = new Grid(50, 62);
  g.clumps(
    [
      [14, 12, 8],
      [25, 7, 8],
      [36, 12, 8],
      [9, 22, 7],
      [41, 21, 7],
      [25, 18, 10],
    ],
    'a',
  );
  // the trunk and the branches the fruit hang from
  for (let y = 24; y <= 61; y++) {
    const w = y > 56 ? 8 + (y - 56) : 5;
    g.hline(25 - Math.floor(w / 2), 25 - Math.floor(w / 2) + w - 1, y, 't');
  }
  g.line(24, 32, 9, 28, 't', 2);
  g.line(26, 31, 42, 27, 't', 2);
  g.line(24, 36, 15, 35, 't', 1.5);
  g.line(26, 35, 35, 34, 't', 1.5);
  // the front of the canopy
  g.clumps(
    [
      [8, 14, 5],
      [18, 6, 5.5],
      [32, 5, 5.5],
      [42, 13, 5],
      [14, 19, 5.5],
      [26, 14, 6],
      [37, 20, 5.5],
      [6, 25, 4],
      [44, 25, 4],
      [20, 25, 4.5],
      [31, 25, 4.5],
    ],
    'c',
  );
  // the coppery undersides peeking out along the bottom of the canopy
  for (const [x, y] of [
    [5, 28],
    [12, 24],
    [19, 29],
    [29, 29],
    [37, 25],
    [45, 28],
  ])
    g.ellipse(x, y, 1.6, 1, 'u');
  // durians: big, spiky, on short stalks
  for (const [x, y] of [
    [9, 33],
    [17, 39],
    [33, 38],
    [42, 32],
  ] as [number, number][]) {
    g.vline(x, y - 4, y - 3, 't');
    g.ellipse(x, y, 3, 3.6, 'd');
    for (const [dx, dy] of [
      [-3, -3],
      [3, -3],
      [-4, 0],
      [4, 0],
      [-3, 3],
      [3, 3],
      [0, 4],
    ])
      g.put(x + dx, y + dy, 'd');
    g.put(x - 1, y - 2, 'D');
  }
  return g.done();
}
const durian_tree: Asset = {
  key: 'durian_tree',
  name: 'Durian tree',
  where: 'The jungle (Level 3)',
  size: [52, 64],
  shadow: 14,
  mats: {
    t: m(['#3a2618', '#5a3c26', '#7e5a3c', '#a47e5a'], 'cyl'),
    a: m(['#123018', '#1c4422', '#285a2e', '#3c7642']),
    c: m(['#173a1c', '#24522a', '#346e36', '#55964c'], 'round', 'veins'),
    u: m(['#5a3a14', '#8a5e24', '#b48a3e', '#d8b46a']),
    d: m(['#3e4a16', '#5e6e22', '#86963a', '#b4c06a'], 'round', 'weave'),
  },
  grid: durianGrid(),
};

// ================= crops (16 x 16: a plant on its soil mound) =================

function cropGrid(plant: (g: Grid) => void) {
  const g = new Grid(14, 14);
  g.ellipse(7, 12.2, 6.4, 1.9, 's');
  plant(g);
  return g.done();
}
const crop = (key: string, name: string, mats: Record<string, Mat>, plant: (g: Grid) => void): Asset => ({
  key,
  name,
  where: 'The farm garden (Level 2)',
  size: [16, 16],
  mats: { s: m(SOIL), ...mats },
  grid: cropGrid(plant),
});
const STALK: Ramp = ['#24401c', '#365e26', '#4e8032', '#78aa4e'];

// bird's eye chillies grow pointing up, red and green, over small pointed leaves
const crop_chilli = crop('crop_chilli', 'Chilli plant', { k: m(STALK), l: m(['#1e4a20', '#2e6a2a', '#46923a', '#7cc05a']), r: m(['#6e1010', '#a81e1a', '#e03a2a', '#fa8a6a']), n: m(['#2f5a1a', '#4f8a26', '#7cb83a', '#b4e070']) }, (g) => {
  g.line(7, 11, 7, 6, 'k');
  g.line(7, 8, 4, 6, 'k');
  g.line(7, 7, 10, 5, 'k');
  g.clumps(
    [
      [4, 8, 2],
      [10, 8, 2.2],
      [6, 5, 2],
      [9, 4, 1.8],
      [3, 5, 1.5],
      [12, 6, 1.5],
    ],
    'l',
  );
  for (const [x, y, ch] of [
    [3, 1, 'r'],
    [6, 2, 'r'],
    [9, 0, 'r'],
    [11, 2, 'n'],
    [5, 6, 'r'],
    [10, 6, 'r'],
  ] as [number, number, string][]) {
    g.put(x, y, ch.toUpperCase());
    g.put(x, y + 1, ch);
    g.put(x, y + 2, ch);
    g.put(x, y + 3, 'k');
  }
});

// holy basil: soft oval leaves in pairs on purple stems, thin purple flower spikes on top
const crop_basil = crop('crop_basil', 'Holy basil', { p: m(['#3a1a3a', '#5a2a5a', '#7e3e7a', '#a866a0']), l: m(['#24502a', '#3a7a34', '#5aa848', '#8ed070'], 'round', 'veins'), v: m(['#4a2a5a', '#7a4a8e', '#a878c0', '#d8b0e8']) }, (g) => {
  g.vline(7, 3, 11, 'p');
  g.line(7, 8, 3, 5, 'p');
  g.line(7, 8, 11, 5, 'p');
  g.clumps(
    [
      [3, 10, 1.8],
      [11, 10, 1.8],
      [4, 7, 1.9],
      [10, 7, 1.9],
      [7, 9, 2.1],
      [5, 4.5, 1.5],
      [9, 4.5, 1.5],
      [7, 6, 1.6],
    ],
    'l',
  );
  for (const [x, top] of [
    [7, 0],
    [3, 1],
    [11, 1],
  ])
    for (let y = top; y <= top + 3; y++) g.put(x, y, y % 2 ? 'v' : 'V');
});

// coriander: a low rosette of lacy, round-lobed leaves on thin stalks, a few white flowers
const crop_coriander = crop('crop_coriander', 'Coriander', { k: m(STALK), l: m(['#2a5a20', '#4a8a30', '#6ab848', '#a8e480']), w: m(CREAM) }, (g) => {
  for (const [x, y] of [
    [2, 5],
    [4, 2],
    [7, 1],
    [10, 2],
    [12, 5],
    [7, 4],
  ])
    g.line(7, 11, x, y + 1, 'k');
  g.clumps(
    [
      [2, 5, 1.4],
      [3, 8, 1.3],
      [4, 2, 1.4],
      [10, 2, 1.4],
      [12, 5, 1.4],
      [11, 8, 1.3],
      [5, 6, 1.4],
      [9, 6, 1.4],
      [7, 4, 1.4],
      [7, 9, 1.5],
    ],
    'l',
  );
  g.stamp(6, 0, ['w*w']);
});

// Thai eggplant: a bush of broad leaves with round, green-and-white striped fruit and a
// small purple flower
const crop_eggplant = crop('crop_eggplant', 'Thai eggplant', { k: m(STALK), l: m(['#2a4a26', '#3e6a34', '#5a8e48', '#8cb874'], 'round', 'veins'), e: m(['#3a5a2a', '#6a8e4a', '#b8d49a', '#eef6e2']), v: m(['#4a2a6a', '#7a4a9e', '#a878d0', '#d8b8f0']) }, (g) => {
  g.clumps(
    [
      [3, 6, 2.6],
      [11, 5, 2.6],
      [7, 3, 2.8],
      [7, 7, 2.4],
    ],
    'l',
  );
  for (const [x, y] of [
    [3, 10],
    [11, 10],
    [7, 10],
  ] as [number, number][]) {
    g.ellipse(x, y, 1.7, 1.6, 'e');
    g.put(x, y - 2, 'k');
    g.put(x - 1, y - 1, 'k');
    g.put(x + 1, y - 1, 'k');
    g.put(x - 1, y, 'E');
  }
  g.stamp(9, 0, ['.v.', 'vVv', '.v.']);
});

// galangal: upright stalks with long pointed leaves, the pink-and-cream roots at the foot
const crop_galangal = crop('crop_galangal', 'Galangal', { k: m(STALK, 'cyl'), l: m(['#1e4a22', '#2e6e2e', '#48983e', '#84c868']), z: m(['#8a4a3a', '#c07a5a', '#e8b090', '#f8dcc4']) }, (g) => {
  for (const [x, top] of [
    [4, 4],
    [7, 1],
    [10, 3],
  ]) {
    g.vline(x, top, 10, 'k');
    for (let y = top + 1; y <= 8; y += 3) {
      g.line(x, y, x - 3, y - 2, 'l');
      g.line(x, y + 1, x + 3, y - 1, 'l');
    }
    g.put(x, top - 1, 'l');
  }
  g.stamp(2, 9, ['.zZ..zZ..zZ', 'zzzzzzzzzzz']);
});

// lemongrass: a fountain of long narrow leaves arching out from pale, tight stalks
const crop_lemongrass = crop('crop_lemongrass', 'Lemongrass', { l: m(['#3a6a2a', '#5a9a3a', '#86c45a', '#bce48a']), z: m(['#5a6a3a', '#8aa058', '#c4d48e', '#eef2c4'], 'cyl') }, (g) => {
  for (const [x1, y1, cx, cy] of [
    [0, 7, 2, 2],
    [2, 1, 4, 1],
    [6, 0, 6, 3],
    [9, 0, 8, 3],
    [12, 1, 10, 1],
    [13, 7, 12, 2],
  ])
    g.curve(7, 9, cx, cy, x1, y1, 'l');
  for (const [x1, y1] of [
    [4, 3],
    [10, 3],
  ])
    g.line(7, 9, x1, y1, 'L');
  g.rect(5, 8, 4, 3, 'z');
  g.put(5, 8, 'Z');
});

// morning glory (water spinach): long arrow-shaped leaves on hollow stems, a pale trumpet flower
const crop_morningglory = crop('crop_morningglory', 'Morning glory', { k: m(['#3a6a2a', '#5a9a3a', '#86c45a', '#bce48a']), l: m(['#1e4a20', '#2e6a2a', '#48923a', '#80c05e'], 'round', 'veins'), w: m(['#a8909e', '#d8c4d0', '#f6eef4', '#ffffff']), p: m(R.pink) }, (g) => {
  for (const [x, y] of [
    [3, 4],
    [7, 2],
    [11, 4],
    [5, 7],
    [9, 7],
  ]) {
    g.line(7, 11, x, y + 2, 'k');
    g.stamp(x - 1, y - 2, ['.l.', '.l.', 'lll', 'lll', 'l.l']);
  }
  g.stamp(10, 0, ['www', 'wpw', '.w.']);
});

// pumpkin: a ribbed squat pumpkin under big round lobed leaves, a yellow flower and a curl
const crop_pumpkin = crop('crop_pumpkin', 'Pumpkin', { k: m(STALK), l: m(['#1e4a20', '#2e6a2a', '#4a9a3a', '#7cc05a'], 'round', 'veins'), o: m(['#7a3a10', '#b85e1e', '#e8873a', '#f8b46a']), q: m(['#5a2a0a', '#8a4614', '#b0622a', '#cc7e44']), y: m(GOLD) }, (g) => {
  g.clumps(
    [
      [3, 5, 2.6],
      [10, 4, 2.8],
      [7, 2, 2.2],
    ],
    'l',
  );
  g.ellipse(7, 9.5, 5, 2.8, 'o');
  for (const x of [4, 7, 10]) g.vline(x, 8, 11, 'q');
  g.put(5, 8, 'O');
  g.vline(7, 5, 7, 'k');
  g.put(8, 5, 'k');
  g.stamp(0, 8, ['y.', 'yY', '.y']);
  g.stamp(12, 7, ['.k', 'k.', '.k']);
});

// ================= the island =================

/** A flooded rice paddy tile: still water that shows the sky, rows of young rice tufts with
 *  their dark reflections. It repeats, so it has no outline and no edge shading. */
function paddyGrid() {
  const g = new Grid(16, 16);
  g.rect(0, 0, 16, 16, 'w');
  for (const [x, y] of [
    [3, 3],
    [11, 11],
    [13, 4],
  ])
    g.hline(x, x + 2, y, 'W');
  const put = (x: number, y: number, ch: string) => g.put((x + 16) % 16, y, ch);
  const tuft = (bx: number, by: number) => {
    // its dark reflection in the water
    put(bx, by + 1, 'q');
    put(bx - 1, by + 1, 'q');
    put(bx, by + 2, 'q');
    // a few slender blades fanning up, the tips catching the light
    for (const [dx, dy] of [
      [-1, 0],
      [0, 0],
      [1, 0],
      [0, -1],
      [0, -2],
      [-1, -1],
      [-2, -2],
      [1, -1],
      [2, -2],
      [1, -3],
    ])
      put(bx + dx, by + dy, 'r');
    for (const [dx, dy] of [
      [0, -3],
      [-2, -3],
      [3, -3],
    ])
      put(bx + dx, by + dy, 'R');
  };
  for (const x of [3, 11]) tuft(x, 5);
  for (const x of [7, 15]) tuft(x, 13);
  return g.done();
}
const ricepaddy: Asset = {
  key: 'ricepaddy',
  name: 'Rice paddy',
  where: 'The Island of Idioms (Level 4)',
  size: [16, 16],
  exact: true,
  mats: {
    w: m(['#3a5a5a', '#4f7a72', '#6a948a', '#a4cac4'], 'none'),
    q: m(['#2a4a3e', '#33584a', '#3e6656', '#4e7666'], 'none'),
    r: m(['#2a5a1e', '#3e8a2a', '#62b23a', '#a4dc6a'], 'none'),
  },
  grid: paddyGrid().map((r) => r.slice(0, 16)),
};


// ================= animals and the beach =================

const PLUME: Ramp = ['#141218', '#24202a', '#3a3440', '#5c5664'];
const WHITE: Ramp = ['#9a968e', '#c8c4ba', '#ecebe4', '#ffffff'];

// great hornbill, perched: black body and wings with a white bar, white neck, a huge yellow
// bill with the casque on top, a white tail with a black band
const hornbill: Asset = {
  key: 'hornbill',
  name: 'Great hornbill',
  where: 'The mountain (photo spot)',
  size: [18, 14],
  mats: { k: m(PLUME), w: m(WHITE), y: m(GOLD), c: m(['#8a3a10', '#c8641e', '#f0963a', '#fcc87a']), e: m(RED) },
  grid: [
    '.....cccc.......',
    '....kcyyyc......',
    '...kkkyyyyyy....',
    '...kekyyyyyyyy..',
    '...kkk..YyyyyyY.',
    '..wwww.......yy.',
    '..kkkkk.........',
    '.kkkkkkk........',
    '.kwwwwkk........',
    'kkkkkkkk........',
    'ww.k.k..........',
    'kw..............',
  ],
};

// long-tailed macaque, sitting: grey-brown fur, a swept-back crest, a pale pink face, the
// long tail curling along the ground
const monkey: Asset = {
  key: 'monkey',
  name: 'Long-tailed macaque',
  where: 'The mountain (photo spot)',
  size: [16, 16],
  shadow: 5,
  mats: { f: m(['#4a3a2a', '#6e5a42', '#968060', '#c0aa88']), p: m(['#8a5a4a', '#c08a72', '#e0b49a', '#f6dcc8']) },
  grid: [
    '.....ffff.....',
    '....fFfffff...',
    '...ffppppff...',
    '...fp%pp%pf...',
    '...fppPpppf...',
    '....fp%%pf....',
    '.....ffff.....',
    '....ffffff....',
    '...fFffffff...',
    '...ffppffff...',
    '..ffffffffff..',
    '..fpp.ff.ppf..',
    'ff............',
    '.fffff........',
  ],
};

// a Thai street dog asleep on its side: short tan coat, cream belly, ears up, legs stretched out
const sleepdog: Asset = {
  key: 'sleepdog',
  name: 'Sleeping street dog',
  where: 'Town (the market lane)',
  size: [24, 12],
  shadow: 9,
  mats: { d: m(['#6a3e1a', '#9a5e2a', '#c88a46', '#ecbc7c']), c: m(['#a08a6a', '#d0bc98', '#f0e2c4', '#fff6e4']) },
  grid: [
    '..d...................',
    '.ddd.............dd...',
    '.dDdd.ddddddddd..dd...',
    'dddddddDDDdddddddddd..',
    'dd%%dddddddddddddddd..',
    '%ddddddddddddddddddd..',
    '.dccdcccccccccccdddd..',
    '..ddddd.cccc..ddddddd.',
    '.dddddd.......dddddd..',
  ],
};

// a scallop shell: a fan of ribs, pale coral, the two small "ears" at the hinge
function shellGrid() {
  const g = new Grid(10, 8);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 10; x++) {
      const dx = x + 0.5 - 5;
      const dy = y + 0.5 - 7.2;
      const d = Math.hypot(dx, dy);
      if (d <= 6.6 && dy < 0) {
        const a = Math.atan2(dy, dx);
        g.put(x, y, Math.round((a + Math.PI) * 4.4) % 2 ? 's' : 'q');
      }
    }
  g.hline(2, 7, 6, 'q');
  g.stamp(1, 6, ['qq......qq', '.qqqqqqqq.']);
  g.put(3, 1, 'S');
  g.put(2, 2, 'S');
  return g.done();
}
const shell: Asset = {
  key: 'shell',
  name: 'Scallop shell',
  where: 'The beach',
  size: [12, 10],
  mats: { s: m(['#8a4a3a', '#c8785a', '#f0b090', '#fcdcc4']), q: m(['#6a3428', '#9a5a44', '#c88068', '#e8a890']) },
  grid: shellGrid(),
};

// a starfish: five arms, orange, covered in little bumps
function starGrid() {
  const g = new Grid(10, 10);
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 10; x++) {
      const dx = x + 0.5 - 5;
      const dy = y + 0.5 - 5.3;
      const a = Math.atan2(dy, dx) + Math.PI / 2;
      const rmax = 1.7 + 3.4 * Math.abs(Math.cos((5 * a) / 2)) ** 2.2;
      if (Math.hypot(dx, dy) <= rmax) g.put(x, y, 's');
    }
  g.put(5, 5, 'S');
  g.put(4, 4, 'S');
  return g.done();
}
const starfish: Asset = {
  key: 'starfish',
  name: 'Starfish',
  where: 'The beach',
  size: [12, 12],
  mats: { s: m(['#7a2a10', '#b84a1e', '#e87a3a', '#f8b07a'], 'round', 'dots') },
  grid: starGrid(),
};

// a coin-operated viewer at a lookout, seen from the front left: the head with its two big
// lenses, the coin box on its side, on a post with a wide foot
const binoculars: Asset = {
  key: 'binoculars',
  name: 'Lookout viewer',
  where: 'The mountain lookout',
  size: [16, 24],
  shadow: 5,
  mats: { m: m(['#1a3a3a', '#2a5a58', '#3e8078', '#6cb0a4']), s: m(STEEL, 'cyl'), g: m(['#0e1824', '#1e3a5a', '#3a6a9a', '#a8dcf8']), y: m(GOLD) },
  grid: [
    '....mmmmmmm...',
    '..mmmmmmmmmmm.',
    '.mmmmmmmmmmmmm',
    'gggmgggmmmmmmm',
    'gGggGggmmmymmm',
    'ggggggg%mmymmm',
    'ggggggg%mmmmmm',
    '.ggmggmmmmmmm.',
    '..mmmmmmmmmm..',
    '.....ssss.....',
    '......ss......',
    '......ss......',
    '......ss......',
    '......ss......',
    '......ss......',
    '......ss......',
    '......ss......',
    '......ss......',
    '.....ssss.....',
    '....mmmmmm....',
    '...mMmmmmmm...',
    '..mmmmmmmmmm..',
  ],
};

// ================= stalls, rides and buildings =================

/** Thin lines drawn under the drawing (ropes, rigging): no outline, so they stay 1px. */
function under(w: number, h: number, lines: [number, number, number, number, string][]) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d')!;
  for (const [x0, y0, x1, y1, col] of lines) {
    c.fillStyle = col;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
  }
  return cv;
}
const wheel = (g: Grid, x: number, y: number, r = 3.2) => {
  g.ellipse(x, y, r, r, 'k');
  g.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, 'a');
  g.put(Math.round(x) - 1, Math.round(y) - 1, 'A');
};
const STALL_MATS = { a: m(ALU, 'flat'), k: m(TYRE), g: m(GLASS, 'none'), c: m(CREAM, 'flat') };

// a Thai fruit cart: a glass case of cut fruit on ice (pineapple, watermelon, guava, papaya),
// a big striped umbrella on a pole, a push handle and two wheels
function fruitCartGrid() {
  const g = new Grid(42, 38);
  // the umbrella: orange and white panels, scalloped edge
  for (let y = 0; y <= 9; y++)
    for (let x = 1; x <= 40; x++) {
      if (((x - 20.5) / 20) ** 2 + ((y - 10) / 10) ** 2 > 1) continue;
      // the panels run down from the top of the umbrella
      const a = Math.atan2(y + 3, x - 20.5);
      g.put(x, y, Math.floor(a / (Math.PI / 9)) % 2 ? 'o' : 'c');
    }
  for (let x = 2; x <= 39; x += 4) g.put(x, 9, '.');
  g.put(20, 0, 'a');
  g.vline(20, 10, 16, 'a');
  g.vline(21, 10, 16, 'a');
  // the glass case
  g.rect(3, 16, 36, 11, 'a');
  g.rect(4, 17, 34, 9, 'g');
  for (let i = 0; i < 4; i++) g.put(5 + i, 20 - i, 'G');
  // fruit on ice: pineapple spears, watermelon wedges, guava, papaya, mango
  for (const x of [6, 8, 10]) g.vline(x, 21, 25, 'y');
  for (const x of [13, 17]) g.stamp(x, 21, ['rrr', 'rrr', '.r.', '.n.']);
  g.ellipse(23, 23, 1.6, 1.6, 'n');
  g.ellipse(26, 23, 1.6, 1.6, 'n');
  g.stamp(29, 21, ['ooo', 'ooo', 'ooo']);
  g.stamp(33, 21, ['yy', 'yyy', 'yy.']);
  g.hline(4, 37, 25, 'i');
  // the cart: red with a cream stripe, a handle on the left
  g.rect(2, 27, 38, 6, 'b');
  g.hline(2, 39, 29, 'c');
  g.line(2, 28, 0, 25, 'a');
  wheel(g, 9, 34);
  wheel(g, 32, 34);
  return g.done();
}
const cart_fruit: Asset = {
  key: 'cart_fruit',
  name: 'Fruit cart',
  where: 'Town (night market lane)',
  size: [44, 40],
  shadow: 16,
  mats: {
    ...STALL_MATS,
    o: m(['#7a3a12', '#b85a1e', '#e8834a', '#f8b07a']),
    b: m(RED, 'flat'),
    y: m(['#8a6a10', '#c8a01e', '#f2d23e', '#fcf08a']),
    r: m(['#6e1418', '#b02a2a', '#e8504a', '#f8908a']),
    n: m(['#2f5a1a', '#4f8a26', '#7cb83a', '#b4e070']),
    i: m(['#9ab0c0', '#c4d8e4', '#e6f2f8', '#ffffff'], 'none'),
  },
  grid: fruitCartGrid(),
};

// a som tam cart: the big clay mortar and wooden pestle, green papayas, a glass case of
// shredded papaya, tomatoes and long beans, under a striped awning
function somtamGrid() {
  const g = new Grid(42, 38);
  // the awning
  g.poly(
    [
      [1, 7],
      [41, 7],
      [37, 1],
      [5, 1],
    ],
    'n',
  );
  for (let x = 2; x <= 40; x++) for (let y = 1; y <= 6; y++) if (g.get(x, y) === 'n' && Math.floor(x / 3) % 2) g.put(x, y, 'c');
  for (let x = 2; x <= 40; x += 2) g.put(x, 7, '.');
  g.vline(3, 7, 22, 'a');
  g.vline(38, 7, 22, 'a');
  // the glass case of ingredients
  g.rect(5, 12, 17, 10, 'a');
  g.rect(6, 13, 15, 8, 'g');
  g.ellipse(9, 19, 3, 1.8, 'p');
  g.put(8, 18, 'P');
  g.hline(13, 19, 16, 'l');
  g.hline(13, 18, 17, 'l');
  g.ellipse(15, 19, 1.2, 1.2, 'r');
  g.ellipse(18, 19, 1.2, 1.2, 'r');
  g.put(7, 14, 'G');
  g.put(8, 15, 'G');
  // the clay mortar (krok) and the wooden pestle
  g.line(30, 15, 35, 6, 'w', 1.6);
  g.hline(24, 34, 13, 't');
  g.hline(24, 25, 14, 't');
  g.hline(26, 32, 14, '%');
  g.hline(33, 34, 14, 't');
  g.hline(25, 33, 15, 't');
  g.hline(25, 33, 16, 't');
  g.hline(26, 32, 17, 't');
  g.hline(26, 32, 18, 't');
  g.hline(27, 31, 19, 't');
  g.hline(28, 30, 20, 't');
  g.put(25, 13, 'T');
  // green papayas
  g.ellipse(37, 17, 1.8, 2.8, 'e');
  g.put(36, 15, 'E');
  // the counter and the cart
  g.rect(2, 21, 38, 2, 'w');
  g.rect(2, 23, 38, 9, 'b');
  g.rect(6, 25, 15, 5, 'c');
  g.hline(8, 18, 27, 'r');
  g.line(2, 24, 0, 21, 'a');
  wheel(g, 9, 34);
  wheel(g, 32, 34);
  return g.done();
}
const cart_somtam: Asset = {
  key: 'cart_somtam',
  name: 'Som tam cart',
  where: 'Town (night market lane)',
  size: [44, 40],
  shadow: 16,
  mats: {
    ...STALL_MATS,
    n: m(['#1e5a2a', '#2e7e3a', '#46a44e', '#80cc7a'], 'flat'),
    p: m(['#6a8a3a', '#9ab85a', '#c8e08a', '#eaf6c4']),
    l: m(['#24481c', '#36662a', '#4e8a3a', '#78b05a']),
    r: m(['#6e1418', '#b02a2a', '#e8504a', '#f8908a']),
    t: m(['#5a2a14', '#8a4422', '#b8643a', '#dc9060']),
    w: m(WOOD, 'cyl'),
    e: m(['#2a5014', '#3e7820', '#62a42e', '#9ccc56']),
    b: m(['#142a5a', '#1e3e86', '#2e5cb8', '#5a8ae0'], 'flat'),
  },
  grid: somtamGrid(),
};

// a coconut stand: a palm-thatch roof on two posts, a table piled with green coconuts, and the
// trimmed white ones with pointed tops, one open with a straw
function coconutGrid() {
  const g = new Grid(42, 38);
  g.poly(
    [
      [0, 10],
      [42, 10],
      [36, 1],
      [6, 1],
    ],
    'h',
  );
  for (let x = 1; x <= 40; x += 2) g.put(x, 10, 'h');
  g.vline(4, 11, 31, 'w');
  g.vline(37, 11, 31, 'w');
  g.rect(1, 26, 40, 2, 'w');
  g.rect(2, 28, 38, 4, 'w');
  g.vline(4, 32, 37, 'w');
  g.vline(37, 32, 37, 'w');
  // green coconuts, piled: each its own round shape, the ones behind first
  g.clumps(
    [
      [12, 15, 2.6],
      [17, 15, 2.6],
      [9.5, 19, 2.6],
      [14.5, 19, 2.6],
      [19.5, 19, 2.6],
      [7, 23, 2.6],
      [12, 23, 2.6],
      [17, 23, 2.6],
      [22, 23, 2.6],
    ],
    'g',
  );
  // trimmed coconuts, white with a pointed top
  for (const x of [26, 31]) g.stamp(x, 19, ['..e..', '.eee.', 'eEeee', 'eeeee', 'eeeee', '.eee.', '.eee.']);
  g.stamp(35, 20, ['.e.', 'eee', 'eEe', 'eee', 'eee', 'eee']);
  g.line(37, 20, 39, 15, 'r');
  return g.done();
}
const coconutstand: Asset = {
  key: 'coconutstand',
  name: 'Coconut stand',
  where: 'The beach',
  size: [44, 40],
  shadow: 16,
  mats: {
    h: m(['#6a4a1e', '#9a7434', '#c8a050', '#e8cc84'], 'flat', 'staves'),
    w: m(WOOD, 'flat', 'grain'),
    g: m(['#2a4a14', '#46721e', '#6aa02e', '#a4d062']),
    e: m(CREAM),
    r: m(R.pink),
  },
  grid: coconutGrid(),
};

// a Chiang Mai songthaew: a red pickup with a roofed back, two long benches behind open
// windows, a roof rack, and the step at the back
function songthaewGrid() {
  const g = new Grid(42, 28);
  g.hline(2, 27, 0, 'a');
  for (let x = 3; x <= 27; x += 6) g.put(x, 1, 'a');
  g.rect(1, 2, 28, 3, 'r');
  g.rect(1, 5, 28, 9, 'r');
  for (let x = 2; x <= 26; x += 6) g.rect(x + 1, 6, 5, 6, 'k');
  for (let x = 2; x <= 26; x += 6) g.hline(x + 1, x + 5, 11, 'b');
  // the cab
  g.rect(29, 4, 8, 3, 'r');
  g.poly(
    [
      [29, 6],
      [37, 6],
      [40, 12],
      [29, 12],
    ],
    'r',
  );
  g.poly(
    [
      [30, 7],
      [36, 7],
      [38.5, 11.5],
      [30, 11.5],
    ],
    'q',
  );
  g.put(31, 8, 'Q');
  g.rect(30, 2, 6, 2, 'c');
  g.rect(29, 12, 12, 8, 'r');
  g.rect(0, 13, 41, 7, 'r');
  g.hline(1, 40, 15, 'c');
  g.vline(29, 7, 19, '%');
  g.rect(40, 13, 2, 2, 'y');
  g.rect(38, 19, 4, 2, 'a');
  g.rect(0, 19, 4, 2, 'a');
  g.put(0, 14, 'e');
  wheel(g, 8, 23, 3.6);
  wheel(g, 33, 23, 3.6);
  return g.done();
}
const ride_songthaew: Asset = {
  key: 'ride_songthaew',
  name: 'Songthaew (red truck)',
  where: 'The road trip',
  size: [44, 30],
  shadow: 18,
  mats: {
    ...STALL_MATS,
    r: m(RED, 'flat'),
    k: m(DARK, 'flat'),
    b: m(['#3a2418', '#5a3a26', '#7a5236', '#9a6e4a'], 'flat'),
    q: m(['#1e3a5a', '#2e5a86', '#4a82b4', '#a8d4f0'], 'flat'),
    y: m(['#8a6a10', '#c8a01e', '#f8e06e', '#fffbd0']),
    e: m(['#6a0e0e', '#a01a1a', '#e03030', '#ff7a6a']),
    a: m(ALU, 'flat'),
    c: m(CREAM, 'flat'),
  },
  grid: songthaewGrid(),
};
// the wheels need the tyre colour, which the stall mats call k; the songthaew's k is the dark
// inside, so its wheels use t
ride_songthaew.grid = ride_songthaew.grid.map((row, y) => (y >= 19 ? row.replace(/k/g, 't') : row));
ride_songthaew.mats.t = m(TYRE);

// the Sky Ferry: an airship of red and cream panels with its fins at the back, and under it on
// ropes a Thai boat with a red-roofed cabin, lanterns in the windows and a propeller at the stern
function skyshipGrid() {
  const g = new Grid(94, 66);
  // fins
  g.poly(
    [
      [16, 9],
      [6, 0],
      [1, 0],
      [8, 12],
    ],
    'r',
  );
  g.poly(
    [
      [16, 22],
      [6, 31],
      [1, 31],
      [8, 19],
    ],
    'r',
  );
  g.poly(
    [
      [14, 15],
      [4, 15],
      [4, 18],
      [14, 18],
    ],
    'r',
  );
  // the envelope, in panels
  for (let y = 1; y <= 30; y++)
    for (let x = 10; x <= 91; x++) {
      if (((x - 51) / 41) ** 2 + ((y - 15.5) / 14) ** 2 > 1) continue;
      g.put(x, y, x >= 86 ? 'y' : Math.floor((x - 10) / 7) % 2 ? 'r' : 'c');
    }
  for (const x of [30, 44, 58, 72]) g.put(x, 6, x % 28 ? 'C' : 'R');
  // the cabin roof: two tiers of red with green edges, gold tips
  g.poly(
    [
      [22, 44],
      [74, 44],
      [66, 38],
      [30, 38],
    ],
    'o',
  );
  g.hline(23, 73, 44, 't');
  g.poly(
    [
      [34, 38],
      [62, 38],
      [57, 34],
      [39, 34],
    ],
    'o',
  );
  g.hline(35, 61, 38, 't');
  g.stamp(20, 41, ['y..', '.y.', '..y']);
  g.stamp(74, 41, ['..y', '.y.', 'y..']);
  // the cabin: cream walls, red posts, lantern-lit windows
  g.rect(26, 45, 44, 10, 'w');
  for (let x = 26; x <= 68; x += 7) g.vline(x, 45, 54, 'p');
  for (let x = 29; x <= 64; x += 7) {
    g.rect(x, 47, 4, 5, 'k');
    g.put(x + 1, 49, 'l');
    g.put(x + 2, 49, 'L');
  }
  // the boat: a teak hull with a gold line, its prow sweeping up at the front
  g.poly(
    [
      [10, 55],
      [82, 55],
      [90, 45],
      [93, 44],
      [88, 59],
      [80, 63],
      [18, 63],
      [12, 59],
    ],
    'h',
  );
  g.hline(12, 84, 56, 'y');
  g.line(84, 56, 90, 48, 'y');
  g.stamp(90, 41, ['.y', 'yy', 'y.']);
  // propeller and rudder at the stern
  g.line(11, 58, 6, 58, 'a');
  g.rect(3, 52, 2, 13, 'a');
  g.put(3, 53, 'A');
  return g.done();
}
const skyship: Asset = {
  key: 'skyship',
  name: 'Sky Ferry',
  where: 'Arriving in town, the sky dock',
  size: [96, 68],
  mats: {
    r: m(['#6a1414', '#a02420', '#d03a30', '#f07060']),
    c: m(CREAM),
    y: m(GOLD),
    o: m(['#5a1a0e', '#8e2e16', '#c44a24', '#e8784a'], 'flat', 'planks'),
    t: m(['#0e3a2a', '#1a5a3e', '#2a7a52', '#4aa070'], 'flat'),
    w: m(CREAM, 'flat'),
    p: m(RED, 'cyl'),
    k: m(DARK, 'flat'),
    l: m(['#8a5a10', '#d09a2a', '#f8d060', '#fff4b0']),
    h: m(WOOD, 'flat', 'planks'),
    a: m(STEEL, 'cyl'),
  },
  grid: skyshipGrid(),
  under: under(94, 66, [
    [27, 27, 31, 44, '#4a3a2a'],
    [42, 29, 42, 38, '#4a3a2a'],
    [60, 29, 60, 38, '#4a3a2a'],
    [75, 27, 70, 44, '#4a3a2a'],
  ]),
};

// the Game Hall as a Thai hall (sala): a white plinth with steps and naga rails, red lacquer
// columns with gold lotus tops, a carved door under a gold crown, and a layered roof of red
// tiles with green edges, gold naga bargeboards, chofa finials and a gold gable
function gamehallGrid() {
  const g = new Grid(102, 78);
  const C = 50.5;
  // the lower roof (eaves), all across
  g.poly(
    [
      [0, 37],
      [102, 37],
      [93, 26],
      [9, 26],
    ],
    'r',
  );
  g.hline(1, 100, 36, 't');
  g.line(0, 36, 9, 26, 't');
  g.line(101, 36, 92, 26, 't');
  // the back gable, high
  g.poly(
    [
      [18, 28],
      [84, 28],
      [C + 0.5, 5],
    ],
    'r',
  );
  g.line(18, 28, C, 5, 't', 1.5);
  g.line(83, 28, C + 1, 5, 't', 1.5);
  // the front gable, lower, its gold naga bargeboards and the curls at their ends
  g.poly(
    [
      [26, 32],
      [76, 32],
      [C + 0.5, 12],
    ],
    'r',
  );
  g.line(24, 33, C, 11, 'y', 2);
  g.line(78, 33, C + 1, 11, 'y', 2);
  g.stamp(20, 31, ['.yy', 'y..', 'yy.']);
  g.stamp(79, 31, ['yy.', '..y', '.yy']);
  // the gable face: red lacquer with a gold sun in the middle
  g.poly(
    [
      [32, 31],
      [70, 31],
      [C + 0.5, 17],
    ],
    'c',
  );
  g.ellipse(C, 25, 3.4, 3.4, 'y');
  g.ellipse(C, 25, 1.5, 1.5, 'c');
  for (const x of [38, 44, 57, 63]) g.put(x, 29, 'y');
  // chofa: the gold finials curling up from the tops of the gables
  g.stamp(49, 0, ['..y', '.yy', '.y.', 'yy.', 'yy.']);
  g.stamp(49, 7, ['.y.', 'yyy', 'yyy']);
  // the shadow under the eaves
  g.rect(6, 38, 90, 2, 'd');
  // the walls, columns and windows
  g.rect(8, 40, 86, 27, 'w');
  for (const x of [9, 23, 37, 61, 75, 89]) {
    g.rect(x, 40, 4, 27, 'p');
    g.rect(x - 1, 40, 6, 2, 'y');
    g.rect(x - 1, 64, 6, 3, 'y');
  }
  for (const x of [14, 81]) {
    g.rect(x, 49, 7, 10, 'y');
    g.rect(x + 1, 50, 5, 8, 'h');
    g.vline(x + 3, 50, 57, '%');
    g.poly(
      [
        [x - 1, 49],
        [x + 8, 49],
        [x + 3.5, 45],
      ],
      'y',
    );
  }
  // the sign: game pieces on a navy board, gold frame
  g.rect(36, 41, 30, 6, 'y');
  g.rect(37, 42, 28, 4, 'n');
  for (const [x, ch] of [
    [40, 'k'],
    [46, 'b'],
    [52, 'y'],
    [58, 'g'],
  ] as [number, string][])
    g.rect(x, 43, 3, 2, ch);
  // the door under its gold crown
  g.poly(
    [
      [43, 54],
      [59, 54],
      [C + 0.5, 47],
    ],
    'y',
  );
  g.rect(44, 54, 14, 13, 'y');
  g.rect(45, 55, 12, 12, 'h');
  g.vline(50, 55, 66, '%');
  g.put(48, 60, 'y');
  g.put(53, 60, 'y');
  // the plinth, the steps and their naga rails
  g.rect(2, 67, 98, 11, 's');
  g.rect(41, 67, 20, 11, 'e');
  for (const y of [69, 72, 75]) g.hline(41, 60, y, 'E');
  for (const x of [38, 61]) {
    g.rect(x, 63, 3, 15, 'y');
    g.put(x + 1, 62, 'y');
  }
  return g.done();
}
const gamehall: Asset = {
  key: 'gamehall',
  name: 'Game Hall',
  where: 'Town (Game Hall street)',
  size: [104, 80],
  shadow: 50,
  mats: {
    r: m(['#5a1a0e', '#8e2e16', '#c44a24', '#e8784a'], 'flat', 'planks'),
    t: m(['#0e3a2a', '#1a5a3e', '#2a7a52', '#4aa070'], 'flat'),
    y: m(GOLD),
    c: m(RED, 'flat'),
    d: m(DARK, 'flat'),
    w: m(['#8a6a3a', '#b89458', '#e0c084', '#f6e2b0'], 'flat'),
    p: m(RED, 'cyl'),
    h: m(WOOD, 'flat', 'grain'),
    n: m(['#101a3a', '#1a2a5a', '#2a3e7e', '#4a62a8'], 'flat'),
    k: m(['#6e1418', '#b02a2a', '#e8504a', '#f8908a']),
    b: m(['#142a6a', '#1e48a8', '#3a6ee0', '#7aa4f8']),
    g: m(['#1e5a2a', '#2e8a3a', '#46b44e', '#86dc7a']),
    s: m(['#8a8478', '#b8b2a4', '#e0dacc', '#f8f4ea'], 'flat', 'planks'),
    e: m(['#8a8478', '#b8b2a4', '#e0dacc', '#f8f4ea'], 'flat'),
  },
  grid: gamehallGrid(),
};

// a Muay Thai ring: a raised blue canvas with a gold emblem, a red skirt with a gold band, four
// corner posts (red and blue corners, two white), ropes in red, white and blue, and steps
function ringGrid() {
  const g = new Grid(82, 60);
  // canvas
  g.poly(
    [
      [9, 14],
      [73, 14],
      [78, 45],
      [4, 45],
    ],
    'v',
  );
  g.ellipse(41, 29, 9, 5.5, 'w');
  g.ellipse(41, 29, 6, 3.5, 'y');
  g.ellipse(41, 29, 3, 1.6, 'v');
  // the skirt
  g.rect(3, 45, 77, 11, 'a');
  g.hline(3, 79, 46, 'y');
  g.hline(3, 79, 54, 'y');
  for (let x = 6; x <= 76; x += 6) g.stamp(x, 49, ['.y.', 'yYy', '.y.']);
  // steps on the right
  for (let i = 0; i < 4; i++) g.rect(68 - i * 0, 52 + i * 2, 10, 2, i % 2 ? 'S' : 's');
  // the back posts
  g.rect(8, 2, 3, 13, 'b');
  g.rect(72, 2, 3, 13, 'w');
  // the front ropes: red, white, blue, red, over the canvas
  for (const [y, ch] of [
    [27, 'k'],
    [31, 'w'],
    [35, 'b'],
    [39, 'k'],
  ] as [number, string][])
    g.hline(6, 76, y, ch);
  // the front posts, taller (nearer)
  g.rect(3, 24, 4, 22, 'w');
  g.rect(76, 24, 4, 22, 'k');
  g.put(3, 24, 'W');
  g.put(76, 24, 'K');
  return g.done();
}
const RING_ROPES: [number, number, number, number, string][] = [];
[
  [4, 27, '#c43a30'],
  [7, 31, '#f0eee8'],
  [10, 35, '#3a6ab8'],
  [13, 39, '#c43a30'],
].forEach(([yb, yf, col]) => {
  RING_ROPES.push([11, yb as number, 71, yb as number, col as string]);
  RING_ROPES.push([9, yb as number, 5, yf as number, col as string]);
  RING_ROPES.push([73, yb as number, 77, yf as number, col as string]);
});
const muayring: Asset = {
  key: 'muayring',
  name: 'Muay Thai ring',
  where: 'Regions (the boxing camp)',
  size: [84, 62],
  shadow: 38,
  mats: {
    v: m(['#1a2a5a', '#2a4a8a', '#3a6ab8', '#6a9ade'], 'flat'),
    w: m(WHITE, 'cyl'),
    y: m(GOLD),
    a: m(['#5a0e14', '#8a1a20', '#b82a2e', '#e05a5a'], 'flat'),
    k: m(['#6e1418', '#b02a2a', '#e8504a', '#f8908a'], 'cyl'),
    b: m(['#142a6a', '#1e48a8', '#3a6ee0', '#7aa4f8'], 'cyl'),
    s: m(WOOD, 'flat'),
  },
  grid: ringGrid(),
  under: under(82, 60, RING_ROPES),
};


// The Water Jar of Sanuk Lands (docs/my-journey.md): a Ratchaburi dragon jar (โอ่งมังกร), the
// big glazed brown water jar of Thai homes, with a cream dragon winding round its belly and a
// lip of water shining at the top. The water bearer's jar, Thai style.
function jarGrid() {
  const W = 16;
  const H = 18;
  const g = new Grid(W, H);
  const cx = 8;
  // the body: narrow foot, round belly, short neck, a rolled rim
  for (let y = 2; y < H; y++) {
    const t = (y - 2) / (H - 3);
    const r = y <= 3 ? 4.4 : 4.2 + 3.6 * Math.sin(Math.min(1, (t - 0.04) / 0.92) * Math.PI) ** 0.7;
    for (let x = 0; x < W; x++) if (Math.abs(x + 0.5 - cx) <= Math.max(3.2, r)) g.put(x, y, 'b');
  }
  for (let x = 3; x < 13; x++) g.put(x, 2, 'r'); // the rim
  for (let x = 4; x < 12; x++) g.put(x, 1, 'r');
  for (let x = 5; x < 11; x++) g.put(x, 1, 'w'); // water in the mouth
  g.put(6, 1, 'W');
  // the dragon: a wavy cream body round the belly, its head on the left
  const at = (x: number) => 9.5 + 1.6 * Math.sin((x - 2) / 1.7);
  for (let x = 2; x < 14; x++) {
    const y = Math.round(at(x));
    if (g.get(x, y)) g.put(x, y, 'd');
    if (x % 3 === 0 && g.get(x, y - 1)) g.put(x, y - 1, 'D'); // the spines
  }
  g.put(2, 8, 'd');
  g.put(3, 8, 'd');
  g.put(2, 9, 'y'); // its eye
  // two rings of glaze: under the neck and above the foot
  for (let x = 0; x < W; x++) {
    if (g.get(x, 5) === 'b') g.put(x, 5, 'q');
    if (g.get(x, 15) === 'b') g.put(x, 15, 'q');
  }
  // a shine on the glaze
  g.put(5, 7, 'B');
  g.put(5, 8, 'B');
  g.put(4, 10, 'B');
  return g.done();
}
const waterjar: Asset = {
  key: 'waterjar',
  name: 'The Water Jar (dragon jar)',
  where: 'Spirit Tree Plaza',
  size: [18, 20],
  shadow: 6,
  mats: {
    b: m(['#3a1a0e', '#6a3418', '#9a5426', '#c8823e']),
    q: m(['#2a140a', '#4a2412', '#6a3a1c', '#8a5428']),
    r: m(['#3a1a0e', '#5a2c14', '#7a4220', '#a0622e'], 'cyl'),
    d: m(['#8a6a3a', '#c8a462', '#ecd29a', '#fcf0cc']),
    y: m(GOLD),
    w: m(['#1a4a6a', '#2a7aa0', '#4aaad0', '#a8e4f8'], 'flat'),
  },
  grid: jarGrid(),
};

export const ASSETS2: Asset[] = [waterjar, cart_fruit, cart_somtam, coconutstand, ride_songthaew, skyship, gamehall, muayring, hornbill, monkey, sleepdog, shell, starfish, binoculars, tree_banana, banana_ribbon, tree_lime, tree_papaya, durian_tree, crop_chilli, crop_basil, crop_coriander, crop_eggplant, crop_galangal, crop_lemongrass, crop_morningglory, crop_pumpkin, ricepaddy];
