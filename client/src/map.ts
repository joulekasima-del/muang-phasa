// The town of Muang Phasa, laid out in tile coordinates (1 tile = 16px).
// Later this can move to the Tiled map editor; for now it's plain code so it's easy to tweak.

import { TILE, TS } from './art';
import type { Look } from '../../shared/protocol';

export const MAP_W = 64;
export const MAP_H = 44;

export type ZoneId = 'garden' | 'tea' | 'chess' | 'ramen' | 'plaza' | 'canal';

export interface Seat {
  x: number;
  y: number;
  face: number; // direction the sitter faces
}
export interface Table {
  id: string;
  zone: ZoneId;
  kind: 'round' | 'chess';
  x: number;
  y: number;
  seats: Seat[];
}
export interface Deco {
  key: string;
  x: number; // bottom-centre in px
  y: number;
  depth?: number;
  flip?: boolean;
  bob?: boolean;
  glow?: boolean;
}
export type SignId = ZoneId | 'rooms';
export interface Sign {
  id: SignId;
  x: number;
  y: number;
}
export type NpcId = 'noi' | 'ken' | 'som';
export interface Npc {
  id: NpcId;
  x: number;
  y: number;
  ix: number; // where the player stands to talk
  iy: number;
  dir: number;
  look: Look;
}
export interface World {
  ground: number[][];
  blocked: boolean[][];
  decos: Deco[];
  tables: Table[];
  tableById: Map<string, Table>;
  signs: Sign[];
  npcs: Npc[];
  spawn: { x: number; y: number };
}

export const ZONES: { id: ZoneId; rect: [number, number, number, number] }[] = [
  { id: 'garden', rect: [2, 2, 21, 13] },
  { id: 'tea', rect: [41, 2, 18, 13] },
  { id: 'chess', rect: [3, 24, 21, 13] },
  { id: 'ramen', rect: [42, 25, 17, 12] },
  { id: 'plaza', rect: [23, 14, 18, 14] },
  { id: 'canal', rect: [0, 36, 64, 8] },
];

export function zoneAt(px: number, py: number): ZoneId | null {
  const tx = Math.floor(px / TS),
    ty = Math.floor(py / TS);
  for (const z of ZONES) {
    const [x, y, w, h] = z.rect;
    if (tx >= x && tx < x + w && ty >= y && ty < y + h) return z.id;
  }
  return null;
}

const cx = (t: number) => t * TS + TS / 2; // tile centre
const bottom = (t: number) => t * TS + TS; // bottom edge of tile

export function buildWorld(): World {
  const ground: number[][] = [];
  const blocked: boolean[][] = [];
  const hash = (x: number, y: number) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;
  for (let y = 0; y < MAP_H; y++) {
    ground.push([]);
    blocked.push([]);
    for (let x = 0; x < MAP_W; x++) {
      const h = hash(x, y);
      ground[y].push(h < 9 ? TILE.GRASS2 : h < 12 ? TILE.FLOWERS : TILE.GRASS);
      blocked[y].push(false);
    }
  }
  const fill = (x: number, y: number, w: number, h: number, t: number) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (ground[j]?.[i] !== undefined) ground[j][i] = t;
  };
  const block = (x: number, y: number, w = 1, h = 1) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (blocked[j]?.[i] !== undefined) blocked[j][i] = true;
  };

  const decos: Deco[] = [];
  const tables: Table[] = [];
  const signs: Sign[] = [];
  const npcs: Npc[] = [];

  const tree = (tx: number, ty: number, kind: 'tree' | 'tree2' = 'tree') => {
    decos.push({ key: kind, x: cx(tx), y: bottom(ty) - 2 });
    block(tx, ty);
  };
  const lantern = (tx: number, ty: number) => {
    decos.push({ key: 'lantern', x: cx(tx), y: bottom(ty) - 1, glow: true });
    block(tx, ty);
  };
  const pillar = (tx: number, ty: number) => {
    decos.push({ key: 'pillar', x: cx(tx), y: bottom(ty) - 1 });
    block(tx, ty);
  };
  const sign = (id: SignId, tx: number, ty: number) => {
    signs.push({ id, x: cx(tx), y: bottom(ty) - 2 });
    decos.push({ key: 'sign', x: cx(tx), y: bottom(ty) - 2 });
    block(tx, ty);
  };
  const roundTable = (zone: ZoneId, n: number, tx: number, ty: number) => {
    tables.push({
      id: `${zone}-${n}`,
      zone,
      kind: 'round',
      x: cx(tx),
      y: cx(ty),
      seats: [
        { x: cx(tx), y: cx(ty - 1), face: 0 },
        { x: cx(tx + 1), y: cx(ty), face: 1 },
        { x: cx(tx), y: cx(ty + 1), face: 3 },
        { x: cx(tx - 1), y: cx(ty), face: 2 },
      ],
    });
    block(tx, ty);
  };
  const chessTable = (n: number, tx: number, ty: number) => {
    tables.push({
      id: `chess-${n}`,
      zone: 'chess',
      kind: 'chess',
      x: cx(tx),
      y: cx(ty),
      seats: [
        { x: cx(tx - 1), y: cx(ty), face: 2 },
        { x: cx(tx + 1), y: cx(ty), face: 1 },
      ],
    });
    block(tx, ty);
  };

  // --- Canal along the south edge
  fill(0, 38, MAP_W, 1, TILE.SAND);
  fill(0, 39, MAP_W, 5, TILE.WATER);
  fill(0, 39, MAP_W, 1, TILE.WATER_EDGE);
  block(0, 39, MAP_W, 5);
  decos.push({ key: 'boat', x: 20 * TS, y: 41 * TS, bob: true });
  decos.push({ key: 'boat', x: 46 * TS, y: 40 * TS + 10, bob: true, flip: true });
  decos.push({ key: 'lotus', x: 8 * TS, y: 41 * TS + 4 });
  decos.push({ key: 'lotus', x: 34 * TS, y: 42 * TS });
  decos.push({ key: 'lotus', x: 57 * TS, y: 41 * TS });

  // --- Paths
  fill(4, 20, 56, 2, TILE.PATH); // main east-west street
  fill(31, 4, 2, 34, TILE.PATH); // north-south street
  fill(12, 14, 2, 6, TILE.PATH); // to garden
  fill(48, 14, 2, 6, TILE.PATH); // to tea sala
  fill(13, 22, 2, 4, TILE.PATH); // to chess pavilion
  fill(49, 22, 2, 5, TILE.PATH); // to ramen stall

  // --- Spirit Tree Plaza
  fill(24, 15, 16, 12, TILE.STONE);
  decos.push({ key: 'spirit', x: 32 * TS, y: 20 * TS - 2 });
  block(30, 18, 4, 2);
  [
    [24, 15],
    [39, 15],
    [24, 26],
    [39, 26],
  ].forEach(([x, y]) => lantern(x, y));
  sign('plaza', 35, 25);

  // --- Lotus Temple Garden (north-west)
  for (let y = 3; y < 15; y++) for (let x = 3; x < 23; x++) if (hash(x * 3, y * 7) < 22 && ground[y][x] === TILE.GRASS) ground[y][x] = TILE.FLOWERS;
  fill(8, 6, 7, 4, TILE.WATER);
  fill(8, 6, 7, 1, TILE.WATER_EDGE);
  block(8, 6, 7, 4);
  decos.push({ key: 'lotus', x: 9 * TS + 8, y: 8 * TS });
  decos.push({ key: 'lotus', x: 12 * TS, y: 9 * TS + 4 });
  decos.push({ key: 'lotus', x: 13 * TS + 10, y: 7 * TS + 8 });
  decos.push({ key: 'chedi', x: 18 * TS, y: 8 * TS - 1 });
  block(17, 6, 2, 2);
  roundTable('garden', 1, 6, 12);
  roundTable('garden', 2, 18, 12);
  [
    [5, 4],
    [15, 4],
    [21, 14],
    [3, 11],
    [10, 13],
  ].forEach(([x, y]) => decos.push({ key: 'bush', x: cx(x), y: bottom(y) - 2 }));
  sign('garden', 14, 15);
  npcs.push({
    id: 'som',
    x: cx(11),
    y: bottom(11) - 2,
    ix: cx(11),
    iy: bottom(11) - 2,
    dir: 0,
    look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'farmer' },
  });

  // --- Afternoon Tea Sala (north-east)
  fill(42, 4, 15, 10, TILE.WOOD);
  [
    [42, 4],
    [56, 4],
    [42, 13],
    [56, 13],
  ].forEach(([x, y]) => pillar(x, y));
  decos.push({ key: 'roof', x: 49.5 * TS, y: 4 * TS + 6, depth: 4 * TS + 30 });
  decos.push({ key: 'teacounter', x: 48 * TS, y: 6 * TS });
  block(46, 4, 4, 2);
  decos.push({ key: 'pot', x: cx(43), y: bottom(5) });
  decos.push({ key: 'pot', x: cx(55), y: bottom(5) });
  block(43, 5);
  block(55, 5);
  npcs.push({ id: 'noi', x: 48 * TS, y: 5 * TS - 1, ix: 48 * TS, iy: 6 * TS + 10, dir: 0, look: { skin: 1, hair: 2, hairColor: 1, outfit: 3, extra: 'apron' } });
  roundTable('tea', 1, 45, 10);
  roundTable('tea', 2, 49, 10);
  roundTable('tea', 3, 53, 10);
  sign('tea', 47, 15);

  // --- Chess Pavilion (south-west)
  fill(5, 26, 18, 10, TILE.WOOD);
  [
    [5, 26],
    [22, 26],
    [5, 35],
    [22, 35],
  ].forEach(([x, y]) => pillar(x, y));
  decos.push({ key: 'roof', x: 14 * TS, y: 26 * TS + 6, depth: 26 * TS + 30 });
  chessTable(1, 8, 29);
  chessTable(2, 13, 29);
  chessTable(3, 18, 29);
  chessTable(4, 10, 33);
  chessTable(5, 16, 33);
  sign('chess', 12, 24);

  // --- Night Ramen Stall (south-east)
  fill(43, 27, 15, 9, TILE.DIRT);
  decos.push({ key: 'ramencart', x: cx(50), y: 30 * TS });
  block(48, 28, 5, 2);
  npcs.push({ id: 'ken', x: cx(50), y: 28 * TS + 10, ix: cx(50), iy: 30 * TS + 10, dir: 0, look: { skin: 3, hair: 0, hairColor: 0, outfit: 1, extra: 'chef' } });
  roundTable('ramen', 1, 46, 33);
  roundTable('ramen', 2, 54, 33);
  sign('ramen', 48, 24);

  // --- Canal sign + coming-soon sign at the north gate
  sign('canal', 34, 37);
  sign('rooms', 30, 5);

  // --- Street lanterns
  [6, 10, 16, 20, 44, 53, 57].forEach((x) => lantern(x, 19));
  [8, 18, 44, 54, 58].forEach((x) => lantern(x, 22));
  lantern(30, 9);
  lantern(33, 12);
  lantern(30, 30);
  lantern(33, 34);

  // --- Trees: border + scattered (frangipani mixed in)
  for (let x = 0; x < MAP_W; x += 2) tree(x, 1, x % 6 === 0 ? 'tree2' : 'tree');
  for (let y = 3; y < 38; y += 2) {
    tree(0, y);
    tree(63, y, y % 4 === 1 ? 'tree2' : 'tree');
  }
  block(0, 0, MAP_W, 2);
  block(0, 0, 1, 39);
  block(63, 0, 1, 39);
  [
    [3, 6, 'tree2'],
    [22, 8, 'tree'],
    [24, 12, 'tree'],
    [39, 12, 'tree2'],
    [26, 8, 'tree'],
    [37, 7, 'tree2'],
    [26, 31, 'tree2'],
    [37, 30, 'tree'],
    [60, 16, 'tree'],
    [60, 24, 'tree2'],
    [60, 31, 'tree'],
    [3, 23, 'tree'],
    [40, 33, 'tree2'],
    [24, 35, 'tree'],
    [38, 36, 'tree'],
  ].forEach(([x, y, k]) => tree(x as number, y as number, k as 'tree' | 'tree2'));

  return {
    ground,
    blocked,
    decos,
    tables,
    tableById: new Map(tables.map((t) => [t.id, t])),
    signs,
    npcs,
    spawn: { x: 32 * TS, y: 24 * TS + 8 },
  };
}
