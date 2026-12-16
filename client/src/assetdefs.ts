// Every object redrawn with the four-step process (assetkit.ts). The Asset Library
// (client/assets.html) shows each one step by step, with notes. Batch 1: the Sky Ferry dock
// and the Spirit Tree Plaza, the first things a new player sees in town.

import { Grid, type Asset, type Ramp } from './assetkit';
import { R } from './pixelkit';
import { ASSETS2 } from './assetdefs2';

// ---------- palette (ramps: darkest, shadow, base, light) ----------
const WOOD = R.teak;
const WOOD_L: Ramp = ['#6e4024', '#955b33', '#bd8150', '#dcaa74'];
const IRON: Ramp = ['#2e2c33', '#504c56', '#7a7580', '#a9a4ae'];
const LEAF: Ramp = ['#24502b', '#3f7a36', '#62a443', '#97cf62'];
const TERRA: Ramp = ['#6b2e1c', '#9a4a2c', '#c46a3e', '#e4925e'];
const ROPE: Ramp = ['#6e5530', '#9a7c48', '#c4a46a', '#e2c995'];
const SOIL = R.dirt;
const PINK = R.pink;
const MANGO: Ramp = ['#8a5a10', '#d29a1e', '#f2c33e', '#fbe07c'];
const RAMBUTAN: Ramp = ['#6e1418', '#a82424', '#d8443a', '#f28a6a'];
const LIME: Ramp = ['#2f5a1a', '#4f8a26', '#7cb83a', '#b4e070'];
const POND: Ramp = ['#1f4f3a', '#2f7a4a', '#4fa05a', '#86c77a'];
const BASKET: Ramp = ['#6a4a1e', '#94702e', '#c09a4a', '#e2c47a'];

// ---------- the dock ----------

const barrel: Asset = {
  key: 'barrel',
  name: 'Barrel',
  where: 'Sky Ferry dock',
  size: [16, 20],
  shadow: 7,
  mats: { t: { ramp: WOOD_L, form: 'flat', tex: 'grain' }, w: { ramp: WOOD, form: 'cyl', tex: 'staves' }, i: { ramp: IRON, form: 'cyl' } },
  grid: [
    '...tttttttt...',
    '..tTtttttttt..',
    '..%%%%%%%%%%..',
    '.iIiiiiiiiiii.',
    '.wwwwwwwwwwww.',
    'wwwwwwwwwwwwww',
    'wWwwwwwwwwwwww',
    'wwwwwwwwwwwwww',
    'iIiiiiiiiiiiii',
    'wwwwwwwwwwwwww',
    'wwwwwwwwwwwwww',
    'wwwwwwwwwwwwww',
    '.wwwwwwwwwwww.',
    '.iiiiiiiiiiii.',
    '..wwwwwwwwww..',
  ],
};

function crateGrid() {
  const g = new Grid(30, 23);
  const crate = (x: number, y: number, w: number, h: number) => {
    g.rect(x, y, w, h, 'b');
    g.rect(x + 1, y + 1, w - 2, h - 2, 'c');
    // the diagonal brace
    for (let i = 0; i <= w - 3; i++) g.put(x + 1 + i, y + h - 2 - Math.round((i * (h - 3)) / (w - 3)), 'b');
    g.put(x, y, 'B');
  };
  crate(0, 9, 16, 14);
  crate(17, 11, 13, 12);
  g.vline(16, 11, 22, '%');
  crate(3, 0, 11, 8);
  g.hline(3, 13, 8, '%');
  return g.done();
}
const crates: Asset = {
  key: 'crates',
  name: 'Crates',
  where: 'Sky Ferry dock',
  size: [32, 26],
  shadow: 14,
  mats: { b: { ramp: WOOD, form: 'flat' }, c: { ramp: WOOD_L, form: 'flat', tex: 'planks' } },
  grid: crateGrid(),
};

const ROPE_D: Ramp = ['#4e3a1e', '#6e5530', '#8a6c3c', '#a8885a'];
const ropecoil: Asset = {
  key: 'ropecoil',
  name: 'Coil of rope',
  where: 'Sky Ferry dock',
  size: [16, 10],
  shadow: 7,
  // rings of rope (r) with the grooves between them a shade darker (q), the end tucked in
  mats: { r: { ramp: ROPE, form: 'round', tex: 'weave' }, q: { ramp: ROPE_D, form: 'flat' } },
  grid: [
    '...rrrrrrrr...',
    '.rRrqqqqqqrrr.',
    'rrrqrrRrrrqrrr',
    'rRqrrqqqqrrqrr',
    'rrqrrq%%qrrqrr',
    'rrrqrrqqrrqrrr',
    '.rrrqqqqqqrrr.',
    '...rrrrrrrr...',
  ],
};

// ---------- the plaza ----------

function potGrid() {
  const g = new Grid(12, 15);
  g.clumps(
    [
      [4, 3, 2.6],
      [8, 2.5, 2.6],
      [2.5, 5, 2.3],
      [9.5, 5, 2.3],
      [6, 4.5, 2.8],
    ],
    'l',
  );
  g.put(3, 1, 'L');
  g.put(7, 1, 'L');
  g.put(5, 3, 'L');
  g.hline(2, 9, 6, '%');
  g.rect(1, 7, 10, 2, 'p'); // the rim
  g.put(2, 7, 'P');
  g.hline(2, 9, 9, '%');
  g.rect(2, 10, 8, 2, 'p');
  g.rect(3, 12, 6, 2, 'p');
  g.rect(4, 14, 4, 1, 'p');
  g.put(3, 10, 'P');
  return g.done();
}
const pot: Asset = {
  key: 'pot',
  name: 'Potted plant',
  where: 'Spirit Tree Plaza, houses',
  size: [14, 18],
  shadow: 5,
  mats: { l: { ramp: LEAF, form: 'round' }, p: { ramp: TERRA, form: 'cyl' } },
  grid: potGrid(),
};

function signGrid() {
  const g = new Grid(14, 18);
  g.rect(0, 0, 14, 9, 'b');
  g.put(1, 1, 'B');
  g.put(2, 1, 'B');
  // a little writing burnt into the board
  g.hline(3, 10, 3, '%');
  g.hline(3, 7, 5, '%');
  g.hline(9, 10, 5, '%');
  g.rect(6, 9, 2, 9, 'w');
  return g.done();
}
const sign: Asset = {
  key: 'sign',
  name: 'Wooden sign',
  where: 'Every place name in town',
  size: [16, 20],
  shadow: 5,
  mats: { b: { ramp: WOOD_L, form: 'flat', tex: 'planks' }, w: { ramp: WOOD, form: 'cyl' } },
  grid: signGrid(),
};

function fenceGrid() {
  const g = new Grid(14, 12);
  for (const x of [0, 11]) {
    g.rect(x, 1, 3, 11, 'w');
    g.put(x + 1, 0, 'w'); // a pointed top
  }
  g.rect(0, 2, 14, 2, 'r');
  g.rect(0, 7, 14, 2, 'r');
  g.put(0, 2, 'R');
  g.put(0, 7, 'R');
  return g.done();
}
const fence: Asset = {
  key: 'fence',
  name: 'Wooden fence',
  where: 'Bridges and paths',
  size: [16, 14],
  mats: { w: { ramp: WOOD, form: 'cyl' }, r: { ramp: WOOD_L, form: 'flat', tex: 'grain' } },
  grid: fenceGrid(),
};

function bushGrid() {
  const g = new Grid(22, 15);
  g.clumps(
    [
      [6, 5, 4.5],
      [15, 4.5, 4.5],
      [3, 9, 3.6],
      [18.5, 9, 3.6],
      [11, 7.5, 4.8],
      [7, 10.5, 4],
      [15, 10.5, 4],
    ],
    'l',
  );
  // a few highlights on the lit side of the front leaves, and pink flowers
  for (const [x, y] of [
    [4, 2],
    [13, 2],
    [9, 4],
    [5, 8],
    [13, 8],
  ])
    g.put(x, y, 'L');
  g.stamp(9, 9, ['ff', 'fF']);
  g.stamp(17, 6, ['fF', 'ff']);
  g.stamp(3, 6, ['Ff']);
  return g.done();
}
const bush: Asset = {
  key: 'bush',
  name: 'Flowering bush',
  where: 'All over town',
  size: [24, 18],
  shadow: 10,
  mats: { l: { ramp: LEAF, form: 'round' }, f: { ramp: PINK, form: 'round' } },
  grid: bushGrid(),
};

const stool: Asset = {
  key: 'stool',
  name: 'Wooden stool',
  where: 'Tea stall, night market tables',
  size: [12, 10],
  mats: { s: { ramp: WOOD_L, form: 'flat', tex: 'grain' }, l: { ramp: WOOD, form: 'cyl' } },
  grid: ['.ssssssss.', 'sSssssssss', '.%%%%%%%%.', '.ll....ll.', '.ll....ll.', '.l......l.', '.l......l.'],
};

const lotus: Asset = {
  key: 'lotus',
  name: 'Lotus on a lily pad',
  where: 'Canals and ponds',
  size: [12, 7],
  mats: { g: { ramp: POND, form: 'flat' }, p: { ramp: PINK, form: 'round' } },
  grid: ['....pP....', '...pPpp...', '.gggpppggg', 'gGggggg%gg', '.gggggg%g.'],
};

const fruitbasket: Asset = {
  key: 'fruitbasket',
  name: 'Fruit basket',
  where: 'Market stalls',
  size: [18, 14],
  shadow: 8,
  mats: {
    m: { ramp: MANGO, form: 'round' },
    r: { ramp: RAMBUTAN, form: 'round', tex: 'dots' },
    g: { ramp: LIME, form: 'round' },
    b: { ramp: BASKET, form: 'cyl', tex: 'weave' },
  },
  grid: [
    '...mMm.rRr......',
    '..mmmmmrrrr.gGg.',
    '.mMmmm%rrrr%gggg',
    '.mmmm%rrRrr%gggg',
    '%%%%%%%%%%%%%%%%',
    'bBbbbbbbbbbbbbbb',
    'bbbbbbbbbbbbbbbb',
    '.bbbbbbbbbbbbbb.',
    '.bbbbbbbbbbbbbb.',
    '..bbbbbbbbbbbb..',
    '...bbbbbbbbbb...',
  ],
};

function planterGrid() {
  const g = new Grid(30, 17);
  // the box
  g.rect(0, 8, 30, 9, 'w');
  g.hline(0, 29, 8, 'W');
  g.hline(1, 28, 7, 'd');
  // plants: leafy clumps with marigolds and pink flowers
  const leaves: [number, number, number][] = [];
  for (const x of [3, 10, 17, 24]) leaves.push([x - 1.5, 5, 2.4], [x + 2, 5, 2.4], [x + 0.3, 4.6, 2.6]);
  g.clumps(leaves, 'l');
  g.hline(1, 28, 7, 'd');
  for (const [x, f] of [
    [3, 'y'],
    [10, 'f'],
    [17, 'y'],
    [24, 'f'],
  ] as [number, string][]) {
    g.stamp(x - 1, 0, [`.${f}${f}.`, `${f}${f.toUpperCase()}c${f}`, `${f}cc${f}`, `.${f}${f}.`]);
  }
  return g.done();
}
const planter: Asset = {
  key: 'planter',
  name: 'Flower planter',
  where: 'Sky Ferry dock, plaza',
  size: [32, 20],
  shadow: 15,
  mats: {
    w: { ramp: WOOD_L, form: 'flat', tex: 'planks' },
    d: { ramp: SOIL, form: 'flat' },
    l: { ramp: LEAF, form: 'round' },
    y: { ramp: MANGO, form: 'round' },
    f: { ramp: PINK, form: 'round' },
    c: { ramp: RAMBUTAN, form: 'flat' },
  },
  grid: planterGrid(),
};

function benchGrid() {
  const g = new Grid(28, 16);
  // backrest: two slats on two posts
  g.rect(1, 0, 26, 2, 's');
  g.rect(1, 3, 26, 2, 's');
  g.put(1, 0, 'S');
  for (const x of [3, 23]) g.rect(x, 0, 2, 8, 'w');
  // the seat
  g.rect(0, 8, 28, 3, 's');
  g.hline(0, 27, 8, 'S');
  g.hline(0, 27, 11, '%');
  // legs
  for (const x of [2, 24]) g.rect(x, 12, 2, 4, 'w');
  return g.done();
}
const bench: Asset = {
  key: 'bench',
  name: 'Bench',
  where: 'Spirit Tree Plaza',
  size: [30, 18],
  shadow: 13,
  mats: { s: { ramp: WOOD_L, form: 'flat', tex: 'grain' }, w: { ramp: WOOD, form: 'cyl' } },
  grid: benchGrid(),
};

/** The redrawn objects, in the order of the library. */
export const ASSETS: Asset[] = [barrel, crates, ropecoil, planter, bench, pot, sign, fence, bush, stool, lotus, fruitbasket, ...ASSETS2];
