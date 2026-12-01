// Muang Phasa, the first town of Sanuk Lands, laid out in tile coordinates (1 tile = 16px).
// Later this can move to the Tiled map editor; for now it's plain code so it's easy to tweak.

import { TILE, TS } from './art';
import type { Look } from '../../shared/protocol';

export const OUT_W = 52; // the outdoor town (compact: every place a short walk from the plaza)
export const MAP_W = 320; // + the Lantern House and Board Game Sala interiors, far off to the east (never on screen together)
export const MAP_H = 38;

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
const DOORS: Record<Exclude<RoomId, 'boardgames'>, number> = { reading: 19, karaoke: 23, lounge: 29, study: 33 };
export const ROOMS: Room[] = (['reading', 'karaoke', 'lounge', 'study'] as const).map((id, i) => {
  const rx = 80 + i * 48;
  const ry = 3;
  return {
    id,
    rx,
    ry,
    w: ROOM_W,
    h: ROOM_H,
    door: { x: DOORS[id] * 16 + 8, y: 7 * 16 + 10 },
    inside: { x: (rx + 7) * 16, y: (ry + ROOM_H - 2) * 16 + 10 },
    exit: { x: (rx + 7) * 16, y: (ry + ROOM_H - 2) * 16 + 10 },
    house: `house${i}`,
    mode: 'room' as const,
    capacity: ROOM_CAPACITY,
  };
});

// The Board Game Sala: a big hall right next to the Chess Pavilion, door at tile (20, 28).
export const HALL_TABLE_COUNT = 12;
const HALL = { rx: 272, ry: 2, w: 30, h: 20 };
ROOMS.push({
  id: 'boardgames',
  ...HALL,
  door: { x: 20 * 16 + 8, y: 28 * 16 + 10 },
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
  { id: 'garden', rect: [2, 2, 15, 9] },
  { id: 'tea', rect: [35, 2, 15, 9] },
  { id: 'chess', rect: [2, 18, 15, 11] },
  { id: 'ramen', rect: [35, 23, 14, 9] },
  { id: 'plaza', rect: [19, 11, 14, 11] },
  { id: 'canal', rect: [0, 32, 52, 6] },
  { id: 'houses', rect: [17, 2, 18, 9] },
  { id: 'market', rect: [34, 11, 15, 12] },
]

/** The canal pier where the Loy Krathong story ends (a krathong is floated here at night). */
export const PIER = { x: 26 * TS, y: 32 * TS + 8 };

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

  // The town is a compact cross around the Spirit Tree Plaza: the main street runs west–east
  // (garden/chess crossroads → plaza → night market), the north–south street runs from the
  // Lantern Houses to the canal pier. Every road ends at a place.

  // --- Canal along the south edge
  fill(0, 32, OUT_W, 1, TILE.SAND);
  fill(0, 33, OUT_W, 5, TILE.WATER);
  fill(0, 33, OUT_W, 1, TILE.WATER_EDGE);
  block(0, 33, OUT_W, 5);
  decos.push({ key: 'boat', x: 12 * TS, y: 35 * TS, bob: true });
  decos.push({ key: 'boat', x: 40 * TS, y: 34 * TS + 10, bob: true, flip: true });
  decos.push({ key: 'lotus', x: 6 * TS, y: 35 * TS + 4 });
  decos.push({ key: 'lotus', x: 31 * TS, y: 36 * TS });
  decos.push({ key: 'lotus', x: 47 * TS, y: 35 * TS });
  // Auntie Lamai sells mangoes on the canal bank (bargaining practice)
  npcs.push({ id: 'lamai', x: cx(14), y: bottom(32) - 2, ix: cx(14), iy: bottom(31) - 6, dir: 0, look: { skin: 2, hair: 2, hairColor: 0, outfit: 5, extra: 'farmer' } });
  decos.push({ key: 'fruitbasket', x: cx(15) + 2, y: bottom(32) - 1 });
  block(14, 32, 2, 1);
  sign('canal', 28, 31);

  // --- Streets
  fill(9, 16, 40, 2, TILE.PATH); // main street (west–east)
  fill(25, 3, 2, 29, TILE.PATH); // north–south street, houses to the pier
  fill(9, 10, 2, 6, TILE.PATH); // up to the garden
  fill(9, 18, 2, 2, TILE.PATH); // down to the chess pavilion
  fill(42, 10, 2, 6, TILE.PATH); // up to the tea sala
  fill(42, 18, 2, 5, TILE.PATH); // down to the ramen stall

  // --- Spirit Tree Plaza (the heart of town)
  fill(19, 11, 14, 11, TILE.STONE);
  decos.push({ key: 'spirit', x: 26 * TS, y: 16 * TS - 2 });
  block(24, 14, 4, 2);
  [
    [19, 11],
    [32, 11],
    [19, 21],
    [32, 21],
  ].forEach(([x, y]) => lantern(x, y));
  sign('plaza', 30, 20);
  // Nong Fah's market stall (the shop): hats, accessories and pets for coins
  decos.push({ key: 'shopstall', x: 22 * TS, y: bottom(13) });
  block(20, 12, 4, 2);
  npcs.push({ id: 'fah', x: 22 * TS, y: bottom(13) - 22, ix: 22 * TS, iy: bottom(13) + 10, dir: 0, look: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 } });

  // --- Lotus Temple Garden (north-west)
  for (let y = 2; y < 11; y++) for (let x = 2; x < 17; x++) if (hash(x * 3, y * 7) < 24 && ground[y][x] === TILE.GRASS) ground[y][x] = TILE.FLOWERS;
  fill(4, 3, 6, 3, TILE.WATER);
  fill(4, 3, 6, 1, TILE.WATER_EDGE);
  block(4, 3, 6, 3);
  decos.push({ key: 'lotus', x: 5 * TS + 8, y: 5 * TS });
  decos.push({ key: 'lotus', x: 8 * TS, y: 5 * TS + 6 });
  decos.push({ key: 'chedi', x: 13 * TS, y: 6 * TS - 1 });
  block(12, 4, 2, 2);
  roundTable('garden', 1, 4, 8);
  roundTable('garden', 2, 14, 8);
  [
    [3, 6],
    [16, 3],
    [11, 9],
    [16, 10],
    [7, 10],
  ].forEach(([x, y]) => decos.push({ key: 'bush', x: cx(x), y: bottom(y) - 2 }));
  sign('garden', 11, 13);
  npcs.push({ id: 'som', x: cx(8), y: bottom(8) - 2, ix: cx(8), iy: bottom(8) - 2, dir: 0, look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'farmer' } });

  // --- Afternoon Tea Sala (north-east): a cosy covered pavilion
  fill(36, 3, 13, 7, TILE.WOOD);
  [
    [36, 3],
    [48, 3],
    [36, 9],
    [48, 9],
  ].forEach(([x, y]) => pillar(x, y));
  decos.push({ key: 'roof', x: 42.5 * TS, y: 3 * TS + 6, depth: 3 * TS + 30 });
  decos.push({ key: 'teacounter', x: 42 * TS, y: 5 * TS });
  block(40, 3, 4, 2);
  decos.push({ key: 'pot', x: cx(37), y: bottom(4) });
  decos.push({ key: 'pot', x: cx(47), y: bottom(4) });
  block(37, 4);
  block(47, 4);
  npcs.push({ id: 'noi', x: 42 * TS, y: 4 * TS - 1, ix: 42 * TS, iy: 5 * TS + 10, dir: 0, look: { skin: 1, hair: 2, hairColor: 1, outfit: 3, extra: 'apron' } });
  roundTable('tea', 1, 39, 7);
  roundTable('tea', 2, 42, 7);
  roundTable('tea', 3, 45, 7);
  sign('tea', 41, 12);

  // --- Chess Pavilion (south-west)
  fill(3, 20, 13, 8, TILE.WOOD);
  [
    [3, 20],
    [15, 20],
    [3, 27],
    [15, 27],
  ].forEach(([x, y]) => pillar(x, y));
  decos.push({ key: 'roof', x: 9.5 * TS, y: 20 * TS + 6, depth: 20 * TS + 30 });
  chessTable(1, 6, 22);
  chessTable(2, 9, 22);
  chessTable(3, 12, 22);
  chessTable(4, 7, 25);
  chessTable(5, 11, 25);
  sign('chess', 11, 19);

  // --- Night Ramen Stall (south-east): a lantern-lit corner by the canal
  fill(37, 24, 11, 8, TILE.DIRT);
  decos.push({ key: 'ramencart', x: cx(42), y: 26 * TS });
  block(40, 24, 5, 2);
  npcs.push({ id: 'ken', x: cx(42), y: 24 * TS + 10, ix: cx(42), iy: 26 * TS + 10, dir: 0, look: { skin: 3, hair: 0, hairColor: 0, outfit: 1, extra: 'chef' } });
  roundTable('ramen', 1, 39, 29);
  roundTable('ramen', 2, 45, 29);
  sign('ramen', 44, 21);

  // --- Lantern Houses lane (north) and the rooms inside
  fill(17, 7, 19, 1, TILE.PATH);
  for (const r of ROOMS) {
    if (r.mode !== 'room') continue;
    const dx = DOORS[r.id as keyof typeof DOORS];
    decos.push({ key: r.house, x: cx(dx), y: bottom(6) });
    block(dx - 1, 4, 3, 3);
    buildRoom(r);
  }
  sign('rooms', 27, 9);

  // --- Board Game Sala (outside: right next to the Chess Pavilion; inside: 12 game tables)
  {
    const hall = ROOMS.find((r) => r.id === 'boardgames')!;
    decos.push({ key: 'gamehall', x: cx(20), y: bottom(27) });
    block(18, 25, 6, 3);
    fill(18, 28, 8, 1, TILE.PATH); // from the door to the north–south street
    buildRoom(hall);
  }

  // --- Night Market (east end of the main street): stalls open at dusk
  for (const [tx, food] of [
    [37, 'moo'],
    [47, 'roti'],
  ] as const) {
    decos.push({ key: 'nightstall', x: cx(tx), y: bottom(14), when: 'day' });
    decos.push({ key: `nightstall_${food}`, x: cx(tx), y: bottom(14), when: 'night' });
    block(tx - 1, 13, 3, 2);
  }
  npcs.push({ id: 'chai', x: cx(37), y: bottom(14) - 22, ix: cx(37), iy: bottom(14) + 10, dir: 0, night: true, look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'apron' } });
  npcs.push({ id: 'jit', x: cx(47), y: bottom(14) - 22, ix: cx(47), iy: bottom(14) + 10, dir: 0, night: true, look: { skin: 1, hair: 2, hairColor: 1, outfit: 0, extra: 'apron', acc: 2 } });
  decos.push({ key: 'stringlights', x: cx(42), y: bottom(12) + 4, when: 'night', depth: bottom(14) + 40 });
  roundTable('market', 1, 37, 20);
  roundTable('market', 2, 47, 20);
  sign('market', 34, 13);
  // the street ends here, at the market: two big pots close it off
  decos.push({ key: 'pot', x: cx(49), y: bottom(16) });
  decos.push({ key: 'pot', x: cx(49), y: bottom(17) });
  block(49, 16, 1, 2);

  // --- Street lanterns: at corners and crossings, not in long rows
  [
    [8, 18],
    [13, 15],
    [17, 18],
    [24, 9],
    [24, 26],
    [27, 30],
    [35, 15],
    [40, 18],
  ].forEach(([x, y]) => lantern(x, y));

  // --- Trees: a border, plus small groups that frame each place
  for (let x = 0; x < OUT_W; x += 2) tree(x, 1, x % 6 === 0 ? 'tree2' : 'tree');
  for (let y = 3; y < 32; y += 2) {
    tree(0, y);
    tree(OUT_W - 1, y, y % 4 === 1 ? 'tree2' : 'tree');
  }
  block(0, 0, OUT_W, 2);
  block(0, 0, 1, 33);
  block(OUT_W - 1, 0, 1, 33);
  [
    [2, 13, 'tree2'],
    [16, 13, 'tree'],
    [34, 9, 'tree2'],
    [49, 11, 'tree'],
    [49, 22, 'tree2'],
    [30, 25, 'tree'],
    [33, 29, 'tree2'],
    [21, 30, 'tree'],
    [5, 30, 'tree2'],
    [16, 23, 'tree'],
  ].forEach(([x, y, k]) => tree(x as number, y as number, k as 'tree' | 'tree2'));
  // little clusters of green so open grass isn't empty
  [
    [17, 20],
    [33, 20],
    [34, 26],
    [29, 30],
    [3, 16],
    [22, 23],
    [36, 31],
  ].forEach(([x, y]) => decos.push({ key: 'bush', x: cx(x), y: bottom(y) - 2 }));
  for (const [x, y, w, h] of [
    [17, 21, 2, 2],
    [33, 22, 2, 2],
    [13, 29, 4, 2],
    [27, 23, 3, 2],
    [1, 18, 1, 6],
  ])
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (ground[j]?.[i] === TILE.GRASS || ground[j]?.[i] === TILE.GRASS2) ground[j][i] = TILE.FLOWERS;

  // --- Night lights: a warm pool over every outdoor table and chess table, and at each stall
  const lights: World['lights'] = [];
  for (const t of tables) if (t.kind === 'round' || t.kind === 'chess') lights.push({ x: t.x, y: t.y + 2, scale: t.kind === 'chess' ? 1.7 : 2 });
  lights.push({ x: 42 * TS, y: 5 * TS - 6, scale: 2.4 }); // Auntie Noi's tea counter
  lights.push({ x: 42.5 * TS, y: 3 * TS + 20, scale: 3 }); // under the tea sala roof
  lights.push({ x: cx(42), y: 26 * TS - 8, scale: 2.4 }); // Chef Ken's ramen cart
  lights.push({ x: cx(14) + 8, y: bottom(32) - 8, scale: 2.2 }); // Auntie Lamai's fruit stall
  lights.push({ x: 9.5 * TS, y: 20 * TS + 20, scale: 3 }); // under the chess pavilion roof
  lights.push({ x: cx(37), y: bottom(14) - 4, scale: 2.4 }); // night market stalls
  lights.push({ x: cx(47), y: bottom(14) - 4, scale: 2.4 });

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
    spawn: { x: 26 * TS, y: 19 * TS + 8 },
  };
}
