// The town of Muang Phasa, laid out in tile coordinates (1 tile = 16px).
// Later this can move to the Tiled map editor; for now it's plain code so it's easy to tweak.

import { TILE, TS } from './art';
import type { Look } from '../../shared/protocol';

export const OUT_W = 64; // the outdoor town
export const MAP_W = 320; // + the Lantern House and Board Game Sala interiors, far off to the east (never on screen together)
export const MAP_H = 44;

export type RoomId = 'reading' | 'karaoke' | 'lounge' | 'study' | 'boardgames';
export type ZoneId = 'garden' | 'tea' | 'chess' | 'ramen' | 'plaza' | 'canal' | 'houses' | 'market' | RoomId;

/** A Lantern House interior: a walled room. Everyone inside hears everyone inside. */
export interface Room {
  id: RoomId;
  rx: number; // tile rect including walls
  ry: number;
  w: number;
  h: number;
  door: { x: number; y: number }; // outside, where you press Enter
  inside: { x: number; y: number }; // where you appear inside
  exit: { x: number; y: number }; // inside, where you press Leave
  house: string; // building sprite outside
  /** 'room': everyone inside hears everyone. 'hall': big space, private voice per table. */
  mode: 'room' | 'hall';
  capacity: number;
}
export const ROOM_CAPACITY = 8;
const ROOM_W = 14;
const ROOM_H = 11;
const DOORS: Record<Exclude<RoomId, 'boardgames'>, number> = { reading: 24, karaoke: 28, lounge: 35, study: 39 };
export const ROOMS: Room[] = (['reading', 'karaoke', 'lounge', 'study'] as const).map((id, i) => {
  const rx = 80 + i * 48;
  const ry = 3;
  return {
    id,
    rx,
    ry,
    w: ROOM_W,
    h: ROOM_H,
    door: { x: DOORS[id] * 16 + 8, y: 8 * 16 + 10 },
    inside: { x: (rx + 7) * 16, y: (ry + ROOM_H - 2) * 16 + 10 },
    exit: { x: (rx + 7) * 16, y: (ry + ROOM_H - 2) * 16 + 10 },
    house: `house${i}`,
    mode: 'room' as const,
    capacity: ROOM_CAPACITY,
  };
});

// The Board Game Sala: a big hall right next to the Chess Pavilion, door at tile (27, 34).
export const HALL_TABLE_COUNT = 12;
const HALL = { rx: 272, ry: 2, w: 30, h: 20 };
ROOMS.push({
  id: 'boardgames',
  ...HALL,
  door: { x: 27 * 16 + 8, y: 35 * 16 + 10 },
  inside: { x: (HALL.rx + HALL.w / 2) * 16, y: (HALL.ry + HALL.h - 2) * 16 + 10 },
  exit: { x: (HALL.rx + HALL.w / 2) * 16, y: (HALL.ry + HALL.h - 2) * 16 + 10 },
  house: 'gamehall',
  mode: 'hall',
  capacity: 48,
});

export function roomAt(px: number, py: number): Room | null {
  const tx = Math.floor(px / 16),
    ty = Math.floor(py / 16);
  for (const r of ROOMS) if (tx >= r.rx && tx < r.rx + r.w && ty >= r.ry && ty < r.ry + r.h) return r;
  return null;
}

export interface Seat {
  x: number;
  y: number;
  face: number; // direction the sitter faces
}
export interface Table {
  id: string;
  zone: ZoneId;
  kind: 'round' | 'chess' | 'room' | 'game';
  x: number;
  y: number;
  seats: Seat[];
  private: boolean; // outdoor tables are private voice bubbles; room furniture isn't
  sprite: string | null;
  seatSprite: string;
}
export interface Deco {
  key: string;
  x: number; // bottom-centre in px
  y: number;
  depth?: number;
  flip?: boolean;
  bob?: boolean;
  glow?: boolean;
  /** Shown only by day ('day') or only at night ('night'), e.g. the night market stalls. */
  when?: 'day' | 'night';
}
export type SignId = Exclude<ZoneId, RoomId | 'houses'> | 'rooms';
export interface Sign {
  id: SignId;
  x: number;
  y: number;
}
export type NpcId = 'noi' | 'ken' | 'som' | 'lamai' | 'fah' | 'chai' | 'jit';
export interface Npc {
  id: NpcId;
  x: number;
  y: number;
  ix: number; // where the player stands to talk
  iy: number;
  dir: number;
  look: Look;
  /** Only there at night (night market vendors). */
  night?: boolean;
}
export interface World {
  ground: number[][];
  blocked: boolean[][];
  decos: Deco[];
  tables: Table[];
  tableById: Map<string, Table>;
  signs: Sign[];
  npcs: Npc[];
  boards: { x: number; y: number }[]; // Board Game Sala lobby boards
  /** Warm pools of light that switch on at night (outdoor tables and stalls). */
  lights: { x: number; y: number; scale: number }[];
  spawn: { x: number; y: number };
}

export const ZONES: { id: ZoneId; rect: [number, number, number, number] }[] = [
  { id: 'garden', rect: [2, 2, 21, 13] },
  { id: 'tea', rect: [41, 2, 18, 13] },
  { id: 'chess', rect: [3, 24, 21, 13] },
  { id: 'ramen', rect: [42, 25, 17, 12] },
  { id: 'plaza', rect: [23, 14, 18, 14] },
  { id: 'canal', rect: [0, 36, 64, 8] },
  { id: 'houses', rect: [23, 2, 18, 12] },
  { id: 'market', rect: [41, 15, 20, 10] },
];

/** The canal pier where the Loy Krathong story ends (a krathong is floated here at night). */
export const PIER = { x: 30 * TS, y: 38 * TS + 8 };

export function zoneAt(px: number, py: number): ZoneId | null {
  const room = roomAt(px, py);
  if (room) return room.id;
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
      const outside = x >= OUT_W;
      ground[y].push(outside ? TILE.VOID : h < 9 ? TILE.GRASS2 : h < 12 ? TILE.FLOWERS : TILE.GRASS);
      blocked[y].push(outside);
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
  const boards: { x: number; y: number }[] = [];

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
      private: true,
      sprite: 'table',
      seatSprite: 'stool',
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
      private: true,
      sprite: 'chesstable',
      seatSprite: 'stool',
      x: cx(tx),
      y: cx(ty),
      seats: [
        { x: cx(tx - 1), y: cx(ty), face: 2 },
        { x: cx(tx + 1), y: cx(ty), face: 1 },
      ],
    });
    block(tx, ty);
  };

  function buildRoom(r: Room) {
    const { rx, ry, w, h } = r;
    const floor = r.id === 'lounge' ? TILE.MAT : TILE.FLOORBOARD;
    fill(rx, ry, w, h, TILE.WALL_SIDE);
    block(rx, ry, w, h);
    fill(rx + 1, ry, w - 2, 1, TILE.WALL_TOP);
    fill(rx + 1, ry + 1, w - 2, 1, TILE.WALL);
    fill(rx + 1, ry + 2, w - 2, h - 3, floor);
    for (let y = ry + 2; y < ry + h - 1; y++) for (let x = rx + 1; x < rx + w - 1; x++) blocked[y][x] = false;
    fill(rx + w / 2 - 1, ry + h - 1, 2, 1, TILE.DOORMAT);
    const X = (t: number) => (rx + t) * 16; // tile edge inside the room
    const Y = (t: number) => (ry + t) * 16;
    const wall = (key: string, t: number, depth = -3) => decos.push({ key, x: X(t), y: Y(2) - 2, depth });
    const thing = (key: string, tx: number, ty: number, blockIt = true) => {
      decos.push({ key, x: X(tx) + 8, y: Y(ty + 1) - 1 });
      if (blockIt) block(rx + tx, ry + ty);
    };
    let n = 0;
    const roundTable = (tx: number, ty: number, seatSprite: string) => {
      const x = X(tx) + 8,
        y = Y(ty) + 8;
      tables.push({
        id: `${r.id}-${++n}`,
        zone: r.id,
        kind: 'room',
        private: false,
        sprite: 'table',
        seatSprite,
        x,
        y,
        seats: [
          { x, y: y - 16, face: 0 },
          { x: x + 16, y, face: 1 },
          { x, y: y + 16, face: 3 },
          { x: x - 16, y, face: 2 },
        ],
      });
      block(rx + tx, ry + ty);
    };
    const lowTable = (tx: number, ty: number) => {
      roundTable(tx, ty, 'cushion');
      tables[tables.length - 1].sprite = 'lowtable';
    };
    const desk = (tx: number, ty: number, teacher = false) => {
      const x = X(tx) + 8,
        y = Y(ty) + 8;
      tables.push({
        id: `${r.id}-${++n}`,
        zone: r.id,
        kind: 'room',
        private: false,
        sprite: 'desk',
        seatSprite: 'chair',
        x,
        y,
        seats: [teacher ? { x, y: y - 16, face: 0 } : { x, y: y + 16, face: 3 }],
      });
      block(rx + tx, ry + ty);
    };

    if (r.id === 'reading') {
      for (const t of [2, 5, 9]) {
        decos.push({ key: 'bookshelf', x: X(t) + 16, y: Y(3) - 2 });
        block(rx + t, ry + 2, 2, 1);
      }
      wall('window', 7.5);
      decos.push({ key: 'rug', x: X(7), y: Y(8) + 4, depth: -6 });
      roundTable(4, 6, 'armchair');
      roundTable(10, 6, 'armchair');
      thing('floorlamp', 1, 3);
      thing('pot', 12, 3);
      thing('pot', 1, 8);
      thing('pot', 12, 8);
    } else if (r.id === 'karaoke') {
      fill(rx + 4, ry + 2, 7, 3, TILE.CARPET);
      wall('tvscreen', 7, -2);
      wall('hanglantern', 2.5);
      wall('hanglantern', 11.5);
      thing('micstand', 7, 3);
      roundTable(4, 7, 'redchair');
      roundTable(10, 7, 'redchair');
      thing('floorlamp', 1, 3);
      thing('floorlamp', 12, 3);
    } else if (r.id === 'lounge') {
      wall('window', 4);
      wall('window', 11);
      wall('hanglantern', 7.5);
      lowTable(4, 5);
      lowTable(10, 5);
      thing('pot', 1, 3);
      thing('pot', 12, 3);
      thing('pot', 1, 8);
      thing('pot', 12, 8);
    } else if (r.id === 'boardgames') {
      // shelves of games and posters along the back wall
      for (const t of [3, 7, 21, 25]) {
        decos.push({ key: 'gameshelf', x: X(t) + 16, y: Y(3) - 2 });
        block(rx + t, ry + 2, 2, 1);
      }
      wall('gameposter', 15, -2);
      wall('hanglantern', 11.5);
      wall('hanglantern', 18.5);
      let k = 0;
      for (const ty of [6, 11, 16])
        for (const tx of [4, 10, 20, 26]) {
          const x = X(tx) + 8,
            y = Y(ty) + 8;
          tables.push({
            id: `hall-${++k}`,
            zone: 'boardgames',
            kind: 'game',
            private: true,
            sprite: 'gametable',
            seatSprite: 'chair',
            x,
            y,
            seats: [
              { x: x - 16, y, face: 2 },
              { x: x + 16, y, face: 1 },
              { x, y: y - 16, face: 0 },
              { x, y: y + 16, face: 3 },
            ],
          });
          block(rx + tx, ry + ty);
        }
      // the lobby board by the door lists every table
      decos.push({ key: 'lobbyboard', x: X(12) + 8, y: Y(18) });
      block(rx + 12, ry + 17);
      boards.push({ x: X(12) + 8, y: Y(18) + 10 });
      thing('pot', 1, 3);
      thing('pot', 28, 3);
      thing('pot', 1, 17);
      thing('pot', 28, 17);
    } else {
      wall('whiteboard', 7);
      desk(7, 3, true);
      for (const ty of [5, 7]) for (const tx of [3, 7, 11]) desk(tx, ty);
      thing('pot', 1, 3);
      thing('pot', 12, 3);
    }
  }

  // --- Canal along the south edge
  fill(0, 38, OUT_W, 1, TILE.SAND);
  fill(0, 39, OUT_W, 5, TILE.WATER);
  fill(0, 39, OUT_W, 1, TILE.WATER_EDGE);
  block(0, 39, OUT_W, 5);
  decos.push({ key: 'boat', x: 20 * TS, y: 41 * TS, bob: true });
  decos.push({ key: 'boat', x: 46 * TS, y: 40 * TS + 10, bob: true, flip: true });
  decos.push({ key: 'lotus', x: 8 * TS, y: 41 * TS + 4 });
  // Auntie Lamai sells mangoes on the canal bank (bargaining practice)
  npcs.push({ id: 'lamai', x: cx(22), y: bottom(38) - 2, ix: cx(22), iy: bottom(37), dir: 0, look: { skin: 2, hair: 2, hairColor: 0, outfit: 5, extra: 'farmer' } });
  decos.push({ key: 'fruitbasket', x: cx(23) + 2, y: bottom(38) - 1 });
  block(22, 38, 2, 1);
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
  // Nong Fah's market stall (the shop): hats, accessories and pets for coins
  decos.push({ key: 'shopstall', x: 27 * TS, y: bottom(17) });
  block(25, 16, 4, 2);
  npcs.push({ id: 'fah', x: 27 * TS, y: bottom(17) - 22, ix: 27 * TS, iy: bottom(17) + 10, dir: 0, look: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 } });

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
  sign('rooms', 34, 10);

  // --- Lantern Houses street (north) and the rooms inside
  fill(23, 8, 18, 1, TILE.PATH);
  for (const r of ROOMS) {
    if (r.mode !== 'room') continue;
    const dx = DOORS[r.id as keyof typeof DOORS];
    decos.push({ key: r.house, x: cx(dx), y: bottom(7) });
    block(dx - 1, 5, 3, 3);
    buildRoom(r);
  }

  // --- Board Game Sala (outside: next to the Chess Pavilion; inside: 12 game tables)
  {
    const hall = ROOMS.find((r) => r.id === 'boardgames')!;
    decos.push({ key: 'gamehall', x: cx(27), y: bottom(34) });
    block(25, 32, 6, 3);
    fill(26, 35, 5, 1, TILE.PATH); // little path from the door to the main north-south path
    buildRoom(hall);
  }

  // --- Street lanterns
  [6, 10, 16, 20, 44, 53, 57].forEach((x) => lantern(x, 19));
  [8, 18, 44, 54, 58].forEach((x) => lantern(x, 22));
  lantern(30, 9);
  lantern(33, 12);
  lantern(33, 34);

  // --- Trees: border + scattered (frangipani mixed in)
  for (let x = 0; x < OUT_W; x += 2) tree(x, 1, x % 6 === 0 ? 'tree2' : 'tree');
  for (let y = 3; y < 38; y += 2) {
    tree(0, y);
    tree(63, y, y % 4 === 1 ? 'tree2' : 'tree');
  }
  block(0, 0, OUT_W, 2);
  block(0, 0, 1, 39);
  block(63, 0, 1, 39);
  [
    [3, 6, 'tree2'],
    [22, 8, 'tree'],
    [24, 12, 'tree'],
    [39, 12, 'tree2'],
    [37, 30, 'tree'],
    [60, 16, 'tree'],
    [60, 24, 'tree2'],
    [60, 31, 'tree'],
    [3, 23, 'tree'],
    [40, 33, 'tree2'],
    [38, 36, 'tree'],
  ].forEach(([x, y, k]) => tree(x as number, y as number, k as 'tree' | 'tree2'));

  // --- Night Market (east of the plaza, along the main street): stalls open at dusk
  for (const [tx, food] of [
    [52, 'moo'],
    [56, 'roti'],
  ] as const) {
    decos.push({ key: 'nightstall', x: cx(tx), y: bottom(17), when: 'day' });
    decos.push({ key: `nightstall_${food}`, x: cx(tx), y: bottom(17), when: 'night' });
    block(tx - 1, 16, 3, 2);
  }
  npcs.push({ id: 'chai', x: cx(52), y: bottom(17) - 22, ix: cx(52), iy: bottom(17) + 10, dir: 0, night: true, look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'apron' } });
  npcs.push({ id: 'jit', x: cx(56), y: bottom(17) - 22, ix: cx(56), iy: bottom(17) + 10, dir: 0, night: true, look: { skin: 1, hair: 2, hairColor: 1, outfit: 0, extra: 'apron', acc: 2 } });
  decos.push({ key: 'stringlights', x: cx(54), y: bottom(15) + 4, when: 'night', depth: bottom(17) + 40 });
  roundTable('market', 1, 52, 23);
  roundTable('market', 2, 56, 23);
  sign('market', 50, 17);

  // --- Night lights: a warm pool over every outdoor table and chess table, and at each stall
  const lights: World['lights'] = [];
  for (const t of tables) if (t.kind === 'round' || t.kind === 'chess') lights.push({ x: t.x, y: t.y + 2, scale: t.kind === 'chess' ? 1.7 : 2 });
  lights.push({ x: 48 * TS, y: 6 * TS - 6, scale: 2.4 }); // Auntie Noi's tea counter
  lights.push({ x: 49.5 * TS, y: 4 * TS + 20, scale: 3 }); // under the tea sala roof
  lights.push({ x: cx(50), y: 30 * TS - 8, scale: 2.4 }); // Chef Ken's ramen cart
  lights.push({ x: cx(22) + 8, y: bottom(38) - 8, scale: 2.2 }); // Auntie Lamai's fruit stall
  lights.push({ x: 14 * TS, y: 26 * TS + 20, scale: 3 }); // under the chess pavilion roof
  lights.push({ x: cx(52), y: bottom(17) - 4, scale: 2.4 }); // night market stalls
  lights.push({ x: cx(56), y: bottom(17) - 4, scale: 2.4 });

  return {
    lights,
    ground,
    blocked,
    decos,
    tables,
    tableById: new Map(tables.map((t) => [t.id, t])),
    signs,
    npcs,
    boards,
    spawn: { x: 32 * TS, y: 24 * TS + 8 },
  };
}
