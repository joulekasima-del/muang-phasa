// Ring 1 of the fresh town: the ferry dock, Spirit Tree Square, the market lane, the coconut
// grove and the houses. Laid out in tiles (16 px). Every object comes from the game's own art
// (art.ts → generateArt), so nothing new has to be drawn.

import { TILE, TS } from '../art';

export const W = 48;
export const H = 34;

/** An object in town. `word` gives it a fogged sign that clears when the word is learned. */
export interface Obj {
  key: string;
  x: number; // tile x of its centre
  y: number; // tile y of its bottom
  word?: string;
  /** How wide its solid base is, in px (0 = you can walk through it). Default: most of its width. */
  solid?: number;
  flip?: boolean;
  /** How high its sign floats above its bottom, in px. */
  sign?: number;
}

export const OBJECTS: Obj[] = [
  // the north gate, the way to Ring 2
  { key: 'towngate', x: 24, y: 4, word: 'gate', sign: 52, solid: 0 },
  { key: 'ride_tuktuk', x: 29.5, y: 6.6 },
  { key: 'roadsign', x: 21, y: 6.5, solid: 6 },
  // Spirit Tree Square
  { key: 'spirit', x: 24, y: 16.2, word: 'tree', sign: 86, solid: 40 },
  { key: 'lampstand', x: 18.5, y: 12.6, solid: 6 },
  { key: 'lampstand', x: 29.5, y: 12.6, solid: 6 },
  { key: 'lampstand', x: 18.5, y: 19.6, solid: 6 },
  { key: 'lampstand', x: 29.5, y: 19.6, solid: 6 },
  { key: 'bench', x: 20, y: 19, solid: 24 },
  { key: 'bench', x: 28, y: 19, solid: 24 },
  { key: 'buddyboard', x: 21, y: 13, solid: 22 },
  { key: 'waterjar', x: 27.2, y: 13.2, solid: 12 },
  // the market lane (east)
  { key: 'shop_chayen', x: 35, y: 16, word: 'tea', sign: 70 },
  { key: 'cart_fruit', x: 40, y: 16.2, word: 'fruit', sign: 44 },
  { key: 'fruitbasket', x: 42.2, y: 16.6, word: 'orange', sign: 18, solid: 14 },
  { key: 'shop_seven', x: 45, y: 16, word: 'shop', sign: 70 },
  { key: 'sleepdog', x: 37.6, y: 18.4, word: 'dog', sign: 16, solid: 18 },
  { key: 'barrel', x: 32.2, y: 16.2, solid: 12 },
  { key: 'crates', x: 38, y: 21.5, solid: 28 },
  // the houses (west)
  { key: 'house0', x: 6, y: 14, word: 'house', sign: 70 },
  { key: 'house2', x: 12, y: 14 },
  { key: 'house1', x: 6, y: 9 },
  { key: 'well', x: 15, y: 10.5, word: 'water', sign: 34, solid: 18 },
  { key: 'tree_mango', x: 2.5, y: 17 },
  { key: 'tree_banana', x: 15.5, y: 15.6 },
  // the coconut grove (south-west)
  { key: 'palm', x: 5, y: 23, word: 'coconut', sign: 52, solid: 8 },
  { key: 'palm', x: 9, y: 21.5, solid: 8 },
  { key: 'palm', x: 13, y: 23.5, solid: 8, flip: true },
  { key: 'palm', x: 7, y: 27, solid: 8, flip: true },
  { key: 'coconutstand', x: 12.5, y: 27, solid: 34 },
  // the dock (south)
  { key: 'boat', x: 28.4, y: 31.2, word: 'boat', sign: 26, solid: 0 },
  { key: 'pierpost', x: 22.2, y: 31.8, solid: 0 },
  { key: 'pierpost', x: 25.8, y: 31.8, solid: 0 },
  { key: 'ropecoil', x: 23, y: 28.6, solid: 0 },
  { key: 'crates', x: 20, y: 27.4, solid: 28 },
  // trees round the edge
  { key: 'tree', x: 2, y: 5 },
  { key: 'tree2', x: 9, y: 4 },
  { key: 'tree', x: 16, y: 4.5 },
  { key: 'tree2', x: 33, y: 4.5 },
  { key: 'tree', x: 40, y: 5 },
  { key: 'tree2', x: 46, y: 6 },
  { key: 'tree_mango', x: 44, y: 24 },
  { key: 'tree', x: 34, y: 26 },
  { key: 'tree2', x: 46, y: 28 },
  { key: 'tree', x: 1.5, y: 28 },
  { key: 'bush', x: 17, y: 9 },
  { key: 'bush', x: 31, y: 9.5 },
  { key: 'bush', x: 19, y: 24 },
  { key: 'bush', x: 30, y: 24.5 },
  { key: 'bush', x: 41, y: 23 },
  { key: 'bush', x: 3, y: 20 },
];

/** The ground, as the game's tile numbers. */
export function buildGround(): number[][] {
  const g: number[][] = [];
  for (let y = 0; y < H; y++) {
    const row: number[] = [];
    for (let x = 0; x < W; x++) {
      let t: number = (x * 7 + y * 13) % 11 === 0 ? TILE.GRASS2 : (x * 5 + y * 3) % 23 === 0 ? TILE.FLOWERS : TILE.GRASS;
      // the sea along the south, with a beach
      const shore = 28 + (x % 9 < 4 ? 0 : 1);
      if (y >= shore + 1) t = TILE.WATER;
      else if (y >= shore - 1) t = TILE.SAND;
      // the square
      if (x >= 17 && x <= 31 && y >= 12 && y <= 20) t = TILE.STONE;
      // paths: north to the gate, south to the dock, east to the market, west to the houses
      if (x >= 23 && x <= 25 && y >= 3 && y < 12) t = TILE.PATH;
      if (x >= 23 && x <= 25 && y > 20 && y <= 28) t = TILE.PATH;
      if (y >= 17 && y <= 18 && x > 31 && x < W) t = TILE.PATH;
      if (y >= 15 && y <= 16 && x >= 3 && x < 17) t = TILE.PATH;
      if (x >= 8 && x <= 9 && y > 16 && y <= 27) t = TILE.PATH;
      // the market lane's front
      if (y >= 16 && y <= 19 && x >= 32 && x < W) t = y === 16 || y === 19 ? TILE.STONE : t;
      // the wooden dock
      if (x >= 22 && x <= 26 && y >= 28 && y <= 32) t = TILE.WOOD;
      row.push(t);
    }
    g.push(row);
  }
  return g;
}

/** Where you step off the ferry. */
export const START = { x: 24 * TS, y: 30 * TS };

/** The north gate: Ring 2 is still fog. */
export const GATE = { x: 24 * TS, y: 3 * TS };
