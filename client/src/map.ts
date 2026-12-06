// Muang Phasa, the first town of Sanuk Lands, laid out in tile coordinates (1 tile = 16px).
// Later this can move to the Tiled map editor; for now it's plain code so it's easy to tweak.

import { TILE, TS } from './art';
import type { Look } from '../../shared/protocol';
import { VENDORS, type VendorId } from './vendors';

export const OUT_W = 72; // the outdoor town
export const MAP_W = 320; // + the Fun Lane and Board Game Sala interiors, far off to the east (never on screen together)
export const MAP_H = 44;

export type RoomId = 'karaoke' | 'lounge' | 'boardgames';
/** 'chess' is the Board Game Sala's courtyard, 'houses' is Fun Lane, 'study' the Study Center site. */
export type ZoneId = 'gateway' | 'garden' | 'tea' | 'chess' | 'ramen' | 'plaza' | 'canal' | 'houses' | 'market' | 'study' | RoomId;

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
const DOORS: Record<Exclude<RoomId, 'boardgames'>, number> = { karaoke: 22, lounge: 28 };
export const ROOMS: Room[] = (['karaoke', 'lounge'] as const).map((id, i) => {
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

// The Board Game Sala: a big hall in the south-west courtyard, door at tile (10, 29).
export const HALL_TABLE_COUNT = 12;
const HALL = { rx: 272, ry: 2, w: 30, h: 20 };
ROOMS.push({
  id: 'boardgames',
  ...HALL,
  door: { x: 10 * 16 + 8, y: 29 * 16 + 10 },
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
export type SignId = Exclude<ZoneId, RoomId | 'houses' | 'gateway' | 'study'> | 'rooms';
export interface Sign {
  id: SignId;
  x: number;
  y: number;
}
export type NpcId = 'noi' | 'ken' | 'som' | 'lamai' | 'fah' | 'chai' | 'jit' | VendorId;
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
  { id: 'gateway', rect: [24, 27, 18, 10] },
  { id: 'plaza', rect: [26, 12, 14, 12] },
  { id: 'market', rect: [41, 11, 30, 15] },
  { id: 'tea', rect: [44, 2, 15, 9] },
  { id: 'garden', rect: [2, 2, 15, 10] },
  { id: 'houses', rect: [18, 2, 22, 9] },
  { id: 'chess', rect: [2, 21, 17, 12] },
  { id: 'ramen', rect: [44, 28, 13, 9] },
  { id: 'study', rect: [58, 28, 13, 9] },
  { id: 'canal', rect: [0, 37, 72, 7] },
];

/** The dock's edge, where the Loy Krathong story ends (a krathong is floated here). */
export const PIER = { x: 37 * TS, y: 37 * TS + 8 };
/** Where everyone arrives: the Sky Ferry dock. */
export const DOCK = { x: 33 * TS, y: 32 * TS + 8 };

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

    if (r.id === 'karaoke') {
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
    }
    void desk;
  }

  // The town: the Sky Ferry dock in the south, the Spirit Tree Plaza in the middle, the long
  // Market Street to the east (shops on the north side, carts along Market Lane), Fun Lane
  // in the north, the garden in the north-west, the Board Game Sala in the south-west, and
  // the canal along the whole south edge. Every road ends at a place.
  const shop = (key: string, left: number, vendor: VendorId) => {
    // a 4-tile timber-frame shop on the north side of Market Street; its keeper stands out front
    decos.push({ key, x: (left + 2) * TS, y: bottom(16) });
    block(left, 13, 4, 4);
    const v = VENDORS[vendor];
    npcs.push({ id: vendor, x: (left + 2) * TS, y: bottom(17) - 2, ix: (left + 2) * TS, iy: bottom(18) + 4, dir: 0, look: v.look });
    block(left + 1, 17, 2, 1);
  };
  const stall = (key: string, tx: number, vendor: NpcId, look?: Look) => {
    // a cart between Market Street and Market Lane; its keeper stands behind it, you order from the lane
    decos.push({ key, x: cx(tx), y: bottom(23) });
    block(tx - 1, 21, 3, 3);
    npcs.push({ id: vendor, x: cx(tx), y: bottom(23) - 22, ix: cx(tx), iy: bottom(23) + 10, dir: 0, look: look ?? VENDORS[vendor as VendorId].look });
  };

  // --- Canal along the south edge
  fill(0, 37, OUT_W, 1, TILE.SAND);
  fill(0, 38, OUT_W, 6, TILE.WATER);
  fill(0, 38, OUT_W, 1, TILE.WATER_EDGE);
  block(0, 38, OUT_W, 6);
  decos.push({ key: 'boat', x: 12 * TS, y: 40 * TS, bob: true });
  decos.push({ key: 'boat', x: 62 * TS, y: 41 * TS, bob: true, flip: true });
  decos.push({ key: 'lotus', x: 6 * TS, y: 40 * TS + 4 });
  decos.push({ key: 'lotus', x: 21 * TS, y: 41 * TS });
  decos.push({ key: 'lotus', x: 67 * TS, y: 40 * TS });
  // Auntie Lamai sells mangoes on the canal bank
  npcs.push({ id: 'lamai', x: cx(15), y: bottom(37) - 2, ix: cx(15), iy: bottom(36) - 6, dir: 0, look: { skin: 2, hair: 2, hairColor: 0, outfit: 5, extra: 'farmer' } });
  decos.push({ key: 'fruitbasket', x: cx(16) + 2, y: bottom(37) - 1 });
  block(15, 37, 2, 1);
  sign('canal', 19, 36);
  // Nok's noodle boat, tied up by the ramen corner
  decos.push({ key: 'noodleboat', x: cx(50), y: 40 * TS, bob: true });
  npcs.push({ id: 'nok', x: cx(48), y: bottom(37) - 2, ix: cx(48), iy: bottom(36) - 4, dir: 0, look: VENDORS.nok.look });

  // --- Streets
  fill(9, 18, 61, 2, TILE.PATH); // Market Street / main street (west–east)
  fill(32, 9, 2, 28, TILE.PATH); // north–south street: Fun Lane → plaza → the Sky Ferry dock
  fill(9, 12, 2, 6, TILE.PATH); // up to the garden
  fill(9, 20, 2, 9, TILE.PATH); // down to the Board Game Sala
  fill(50, 10, 2, 8, TILE.PATH); // up to the tea sala
  fill(34, 24, 36, 2, TILE.PATH); // Market Lane, behind the carts
  fill(50, 26, 2, 3, TILE.PATH); // down to the ramen corner
  fill(57, 26, 2, 4, TILE.PATH); // down to the Study Center site

  // --- The Sky Ferry dock (where everyone arrives)
  fill(26, 29, 14, 8, TILE.WOOD);
  decos.push({ key: 'skyship', x: 33 * TS, y: 43 * TS, bob: true, depth: 44 * TS });
  decos.push({ key: 'welcomearch', x: 33 * TS, y: bottom(28) });
  block(31, 28);
  block(34, 28);
  [
    [26, 29],
    [39, 29],
    [26, 36],
    [39, 36],
  ].forEach(([x, y]) => lantern(x, y));
  decos.push({ key: 'pot', x: cx(28), y: bottom(30) });
  decos.push({ key: 'pot', x: cx(37), y: bottom(30) });
  block(28, 30);
  block(37, 30);

  // --- Spirit Tree Plaza (the heart of town)
  fill(26, 12, 14, 12, TILE.STONE);
  decos.push({ key: 'spirit', x: 33 * TS, y: 17 * TS - 2 });
  block(31, 15, 4, 2);
  [
    [26, 12],
    [39, 12],
    [26, 23],
    [39, 23],
  ].forEach(([x, y]) => lantern(x, y));
  sign('plaza', 37, 22);
  // Nong Fah's stall (the shop): hats, accessories and pets for coins
  decos.push({ key: 'shopstall', x: 29 * TS, y: bottom(14) });
  block(27, 13, 4, 2);
  npcs.push({ id: 'fah', x: 29 * TS, y: bottom(14) - 22, ix: 29 * TS, iy: bottom(14) + 10, dir: 0, look: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 } });

  // --- Market Street (east): shops on the north side, carts along Market Lane
  shop('shop_chayen', 42, 'pim');
  shop('shop_khaogaeng', 53, 'daeng');
  shop('shop_tailor', 58, 'wan');
  shop('shop_garland', 63, 'dao');
  stall('nightstall_moo', 45, 'chai', { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'apron' });
  stall('nightstall_roti', 51, 'jit', { skin: 1, hair: 2, hairColor: 1, outfit: 0, extra: 'apron', acc: 2 });
  stall('cart_somtam', 57, 'boon');
  stall('cart_fruit', 63, 'yai');
  decos.push({ key: 'stringlights', x: 50 * TS, y: bottom(11) + 4, depth: bottom(16) + 40 });
  roundTable('market', 1, 48, 15);
  roundTable('market', 2, 68, 23);
  // the motorbike-taxi stand and the east gate (the road out opens in a later update)
  decos.push({ key: 'winstand', x: cx(67), y: bottom(16) });
  block(66, 14, 3, 3);
  npcs.push({ id: 'lek', x: cx(65), y: bottom(17) - 2, ix: cx(65), iy: bottom(18) + 4, dir: 0, look: VENDORS.lek.look });
  block(65, 17);
  decos.push({ key: 'towngate', x: 70 * TS + 8, y: bottom(19) + 4 });
  block(70, 16, 1, 5);
  sign('market', 41, 21);

  // --- Garden (north-west)
  for (let y = 2; y < 12; y++) for (let x = 2; x < 17; x++) if (hash(x * 3, y * 7) < 24 && ground[y][x] === TILE.GRASS) ground[y][x] = TILE.FLOWERS;
  fill(4, 3, 6, 3, TILE.WATER);
  fill(4, 3, 6, 1, TILE.WATER_EDGE);
  block(4, 3, 6, 3);
  decos.push({ key: 'lotus', x: 5 * TS + 8, y: 5 * TS });
  decos.push({ key: 'lotus', x: 8 * TS, y: 5 * TS + 6 });
  decos.push({ key: 'chedi', x: 13 * TS, y: 6 * TS - 1 });
  block(12, 4, 2, 2);
  roundTable('garden', 1, 4, 9);
  roundTable('garden', 2, 14, 9);
  [
    [3, 7],
    [16, 3],
    [11, 10],
    [16, 11],
    [7, 11],
  ].forEach(([x, y]) => decos.push({ key: 'bush', x: cx(x), y: bottom(y) - 2 }));
  sign('garden', 11, 14);
  npcs.push({ id: 'som', x: cx(8), y: bottom(8) - 2, ix: cx(8), iy: bottom(8) - 2, dir: 0, look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'farmer' } });

  // --- Afternoon Tea Sala (north-east): a cosy covered pavilion
  fill(44, 3, 13, 7, TILE.WOOD);
  [
    [44, 3],
    [56, 3],
    [44, 9],
    [56, 9],
  ].forEach(([x, y]) => pillar(x, y));
  decos.push({ key: 'roof', x: 50.5 * TS, y: 3 * TS + 6, depth: 3 * TS + 30 });
  decos.push({ key: 'teacounter', x: 50 * TS, y: 5 * TS });
  block(48, 3, 4, 2);
  decos.push({ key: 'pot', x: cx(45), y: bottom(4) });
  decos.push({ key: 'pot', x: cx(55), y: bottom(4) });
  block(45, 4);
  block(55, 4);
  npcs.push({ id: 'noi', x: 50 * TS, y: 4 * TS - 1, ix: 50 * TS, iy: 5 * TS + 10, dir: 0, look: { skin: 1, hair: 2, hairColor: 1, outfit: 3, extra: 'apron' } });
  roundTable('tea', 1, 47, 7);
  roundTable('tea', 2, 50, 7);
  roundTable('tea', 3, 53, 7);
  sign('tea', 49, 11);

  // --- Fun Lane (north): the Karaoke Hall and the Cushion Lounge (more to come)
  fill(18, 8, 22, 1, TILE.PATH);
  for (const r of ROOMS) {
    if (r.mode !== 'room') continue;
    const dx = DOORS[r.id as keyof typeof DOORS];
    decos.push({ key: r.house, x: cx(dx), y: bottom(7) });
    block(dx - 1, 5, 3, 3);
    buildRoom(r);
  }
  decos.push({ key: 'house2', x: cx(37), y: bottom(7) }); // the next place on Fun Lane, opening later
  block(36, 5, 3, 3);
  sign('rooms', 30, 10);

  // --- Board Game Sala (south-west): the hall and a courtyard with tables
  {
    const hall = ROOMS.find((r) => r.id === 'boardgames')!;
    fill(3, 30, 15, 2, TILE.STONE);
    decos.push({ key: 'gamehall', x: cx(10), y: bottom(28) });
    block(8, 26, 6, 3);
    buildRoom(hall);
    roundTable('chess', 1, 5, 31);
    roundTable('chess', 2, 15, 31);
    sign('chess', 12, 20);
  }

  // --- Canal Ramen (south-east, by the water)
  fill(45, 29, 11, 7, TILE.DIRT);
  decos.push({ key: 'ramencart', x: cx(50), y: 31 * TS });
  block(48, 29, 5, 2);
  npcs.push({ id: 'ken', x: cx(50), y: 29 * TS + 10, ix: cx(50), iy: 31 * TS + 10, dir: 0, look: { skin: 3, hair: 0, hairColor: 0, outfit: 1, extra: 'chef' } });
  roundTable('ramen', 1, 47, 34);
  roundTable('ramen', 2, 53, 34);
  sign('ramen', 45, 27);

  // --- The Study Center site (south-east): teachers will rent rooms here (later update)
  decos.push({ key: 'buildsite', x: cx(64), y: bottom(33) });
  block(60, 31, 8, 3);

  // --- Street lanterns at corners and crossings
  [
    [8, 20],
    [12, 17],
    [24, 17],
    [31, 10],
    [31, 26],
    [41, 17],
    [52, 20],
    [56, 26],
  ].forEach(([x, y]) => lantern(x, y));

  // --- Trees: a border, plus small groups that frame each place
  for (let x = 0; x < OUT_W; x += 2) tree(x, 1, x % 6 === 0 ? 'tree2' : 'tree');
  for (let y = 3; y < 37; y += 2) {
    tree(0, y);
    if (y < 16 || y > 21) tree(OUT_W - 1, y, y % 4 === 1 ? 'tree2' : 'tree');
  }
  block(0, 0, OUT_W, 2);
  block(0, 0, 1, 38);
  block(OUT_W - 1, 0, 1, 38);
  [
    [2, 14, 'tree2'],
    [16, 14, 'tree'],
    [42, 9, 'tree2'],
    [59, 9, 'tree'],
    [69, 10, 'tree2'],
    [22, 24, 'tree'],
    [20, 30, 'tree2'],
    [43, 33, 'tree'],
    [5, 34, 'tree2'],
    [23, 14, 'tree'],
    [69, 27, 'tree2'],
  ].forEach(([x, y, k]) => tree(x as number, y as number, k as 'tree' | 'tree2'));
  [
    [17, 22],
    [24, 21],
    [40, 21],
    [21, 33],
    [3, 18],
    [42, 28],
    [64, 11],
  ].forEach(([x, y]) => decos.push({ key: 'bush', x: cx(x), y: bottom(y) - 2 }));
  for (const [x, y, w, h] of [
    [17, 23, 3, 2],
    [20, 12, 3, 3],
    [13, 33, 4, 2],
    [40, 26, 2, 2],
    [1, 20, 1, 6],
    [60, 11, 3, 1],
  ])
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (ground[j]?.[i] === TILE.GRASS || ground[j]?.[i] === TILE.GRASS2) ground[j][i] = TILE.FLOWERS;

  const lights: World['lights'] = [];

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
    spawn: { ...DOCK },
  };
}
