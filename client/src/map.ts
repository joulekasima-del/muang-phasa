// Muang Phasa, the first town of Sanuk Lands, laid out in tile coordinates (1 tile = 16px).
// Later this can move to the Tiled map editor; for now it's plain code so it's easy to tweak.

import { TILE, TS } from './art';
import type { Look } from '../../shared/protocol';
import { VENDORS, type VendorId } from './vendors';
import { ALL_STOPS } from './huntdata';

export const OUT_W = 72; // the outdoor town
export const MAP_W = 320; // + the Fun Lane and Board Game Sala interiors, far off to the east (never on screen together)
export const MAP_H = 106; // the town is 44 tall; the regions sit below the rooms, and the jungle below them
/** How much of the map the town views show (the town, its river and the empty edge below). */
export const TOWN_H = 64;

export type RegionId = 'thaigarden' | 'beach' | 'mountain' | 'muaythai' | 'jungle' | 'island';
export type StudyRoom = 'studylobby' | 'classA' | 'classB' | 'priv1' | 'priv2' | 'priv3' | 'priv4';
export type RoomId = 'karaoke' | 'lounge' | 'arcade' | 'cinema' | 'boardgames' | 'inn' | StudyRoom | RegionId;
/** 'chess' is the Board Game Sala's courtyard, 'houses' is Fun Lane, 'study' the Study Center site. */
export type ZoneId = 'gateway' | 'garden' | 'tea' | 'chess' | 'ramen' | 'plaza' | 'canal' | 'houses' | 'market' | 'study' | 'maphouse' | 'festival' | 'boathouse' | RoomId;

/** The hangout places (Fun Lane, the Board Game Sala, the ramen corner, the Study Center)
 *  are out of the world for now: the town is built around the story first. Their code is
 *  all still here; set this to true to bring them back (docs/world-reset.md). */
export const SHOW_HANGOUTS = false;
const HANGOUT_ROOMS = new Set<string>(['karaoke', 'lounge', 'arcade', 'cinema', 'boardgames', 'studylobby', 'classA', 'classB', 'priv1', 'priv2', 'priv3', 'priv4']);
/** Is this room in the world right now? (The hangout rooms aren't, unless SHOW_HANGOUTS.) */
/** Story only: the town holds the Two Gates story and nothing from the older games (the word
 *  tour, shopkeepers, solo games, the beach, the mountain and the Thai garden). Their code is
 *  all still here; set this to false to bring them back. */
export const STORY_ONLY = true;
/** The people in the story (gatesdata.ts), the ones who stay in town when STORY_ONLY. */
export const STORY_NPCS = new Set<string>(['jit', 'som', 'mo', 'fah', 'barry', 'khiao', 'lamai', 'jum', 'taew', 'kru', 'bua', 'mak', 'phlu', 'tani', 'percy']);
/** The ghosts and spirits: drawn a little see-through. */
export const GHOSTS = new Set<string>(['jum', 'taew', 'mak', 'phlu', 'tani', 'percy']);
/** The things in town the story uses (and your room's mirror and chest). */
const STORY_THINGS = new Set<Thing['act']>(['story', 'mirror', 'chest', 'buddy', 'jar']);
/** Out of town: the people with a game to play (the garden, the beach, the mountain, the ring). */
export const OUTER_PEOPLE = new Set<string>(['mon', 'pong', 'jaeng', 'kru', 'nam']);
const OUTER_THINGS = new Set<Thing['act']>(['pick', 'photo', 'fish', 'muay']);
export const roomShown = (r: { id: string }) => SHOW_HANGOUTS || !HANGOUT_ROOMS.has(r.id);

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
  /** 'room': everyone inside hears everyone. 'hall': big space, private voice per table.
   *  'region': a big outdoor area outside town (voice by distance, like the town). */
  mode: 'room' | 'hall' | 'region';
  /** Regions: 'walk' = through a gate; 'drive' = by road from the east gate (you ride your vehicle there). */
  travel?: 'walk' | 'drive';
  capacity: number;
  /** Your own room: only you are in it. Nobody sees or hears you there, and you don't see or hear them. */
  private?: boolean;
}
export const ROOM_CAPACITY = 8;
const ROOM_W = 14;
const ROOM_H = 11;
/** Fun Lane: each room's door (tile x on the lane), where its interior sits (far east), and its house. */
const FUN_LANE = { karaoke: [22, 80, 'house0'], lounge: [28, 128, 'house1'], arcade: [37, 96, 'house2'], cinema: [33, 112, 'house3'] } as const;
const DOORS: Record<keyof typeof FUN_LANE, number> = { karaoke: 22, lounge: 28, arcade: 37, cinema: 33 };
export const ROOMS: Room[] = (Object.keys(FUN_LANE) as (keyof typeof FUN_LANE)[]).map((id) => {
  const [dx, rx, house] = FUN_LANE[id];
  const ry = 3;
  return {
    id,
    rx,
    ry,
    w: ROOM_W,
    h: ROOM_H,
    door: { x: dx * 16 + 8, y: 8 * 16 + 10 }, // on Fun Lane, just below the house,
    inside: { x: (rx + 7) * 16, y: (ry + ROOM_H - 2) * 16 + 10 },
    exit: { x: (rx + 7) * 16, y: (ry + ROOM_H - 2) * 16 + 10 },
    house,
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

// Regions outside town: big outdoor areas below the room interiors.
const REGION_RECTS: Record<RegionId, { rx: number; ry: number; w: number; h: number }> = {
  thaigarden: { rx: 82, ry: 26, w: 40, h: 28 },
  beach: { rx: 128, ry: 26, w: 60, h: 34 },
  mountain: { rx: 194, ry: 26, w: 56, h: 36 },
  muaythai: { rx: 256, ry: 26, w: 44, h: 32 },
  // Level 3: the Old Temple in the Jungle. Below the other regions, because the game server
  // keeps positions within 5000 px across.
  jungle: { rx: 80, ry: 64, w: 60, h: 40 },
  // Level 4: the Island of Idioms, out in the river (a ferry from the canal pier). Next to the
  // jungle, for the same reason.
  island: { rx: 146, ry: 64, w: 56, h: 40 },
};
/** Grandpa Chalawan's ferry pier on the canal bank, west of the dock: the way to the island. */
export const ISLAND_PIER = { x: 17 * 16 + 8, y: 37 * 16 + 8 };
/** Where the ferry lands on the island, and the way back. */
const ISLAND_LANDING = { x: (146 + 28) * 16 + 8, y: (64 + 35) * 16 + 8 };
/** The path into the jungle: a vine gate at the town's north edge, at the top of the jungle path. */
export const JUNGLE_GATE = { x: 25 * 16, y: 2 * 16 + 6 };
/** The east gate at the end of Market Street: the road to the Muay Thai Village. */
export const EAST_GATE = { x: 71 * 16 + 4, y: 19 * 16 };

/** The ways out of town, one for each point of the compass. You walk into a gate and you're
 *  there; walk back out of the place and you're home. (The island is a ferry: press to go.) */
export interface Gate {
  to: RegionId;
  /** Where you walk in (town side). */
  x: number;
  y: number;
  /** Where you stand when you come back. */
  back: { x: number; y: number };
  /** Which way it is from the middle of town. */
  dir: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  /** Walk in (true) or press (the ferry). */
  walk: boolean;
}
export const GATES: Gate[] = [
  { to: 'thaigarden', x: 16 * 16, y: 2 * 16 + 6, back: { x: 16 * 16, y: 4 * 16 + 8 }, dir: 'NW', walk: true },
  { to: 'jungle', x: JUNGLE_GATE.x, y: JUNGLE_GATE.y, back: { x: JUNGLE_GATE.x, y: 4 * 16 + 8 }, dir: 'N', walk: true },
  { to: 'mountain', x: 65 * 16, y: 2 * 16 + 6, back: { x: 65 * 16, y: 4 * 16 + 8 }, dir: 'NE', walk: true },
  { to: 'muaythai', x: EAST_GATE.x, y: EAST_GATE.y, back: { x: 68 * 16, y: 19 * 16 }, dir: 'E', walk: true },
  { to: 'beach', x: 71 * 16 + 4, y: 34 * 16, back: { x: 68 * 16, y: 34 * 16 }, dir: 'SE', walk: true },
  { to: 'island', x: ISLAND_PIER.x, y: ISLAND_PIER.y, back: { x: ISLAND_PIER.x, y: ISLAND_PIER.y - 6 }, dir: 'SW', walk: false },
];
export const gateTo = (id: RegionId) => GATES.find((g) => g.to === id)!;
for (const [id, r] of Object.entries(REGION_RECTS) as [RegionId, (typeof REGION_RECTS)[RegionId]][]) {
  const arrive = id === 'island' ? ISLAND_LANDING : id === 'beach' ? { x: (r.rx + 6) * 16, y: (r.ry + 4) * 16 + 8 } : { x: (r.rx + r.w / 2) * 16, y: (r.ry + r.h - 3) * 16 + 8 };
  ROOMS.push({
    id,
    ...r,
    door: gateTo(id),
    inside: arrive,
    exit: { x: arrive.x, y: arrive.y + (id === 'beach' ? -18 : 18) },
    house: '',
    mode: 'region',
    travel: 'walk',
    capacity: 60,
  });
}
export const isRegion = (r: Room | null | undefined) => r?.mode === 'region';

// The Study Center: a lobby (door by the Sky Ferry dock) with doors to two group
// classrooms and four private rooms. Teachers rent them for classes.
export const STUDY_DOOR = { x: 64 * 16 + 8, y: 34 * 16 + 10 };
{
  const L = { rx: 176, ry: 2, w: 30, h: 16 };
  ROOMS.push({
    id: 'studylobby',
    ...L,
    door: STUDY_DOOR,
    inside: { x: (L.rx + L.w / 2) * 16, y: (L.ry + L.h - 2) * 16 + 10 },
    exit: { x: (L.rx + L.w / 2) * 16, y: (L.ry + L.h - 2) * 16 + 10 },
    house: 'studycenter',
    mode: 'hall',
    capacity: 40,
  });
  const rooms: [StudyRoom, number, number, number, number, number][] = [
    // id, rx, ry, w, h, door tile in the lobby's back wall
    ['classA', 210, 2, 14, 10, 5],
    ['classB', 226, 2, 14, 10, 10],
    ['priv1', 242, 2, 9, 8, 16],
    ['priv2', 252, 2, 9, 8, 19],
    ['priv3', 242, 12, 9, 8, 22],
    ['priv4', 252, 12, 9, 8, 25],
  ];
  for (const [id, rx, ry, w, h, dt] of rooms) {
    const inside = { x: (rx + Math.floor(w / 2)) * 16 + 8, y: (ry + h - 2) * 16 + 10 };
    ROOMS.push({ id, rx, ry, w, h, door: { x: (L.rx + dt) * 16 + 8, y: (L.ry + 2) * 16 + 10 }, inside, exit: inside, house: '', mode: 'room', capacity: id.startsWith('class') ? 13 : 2 });
  }
}
export const isStudyRoom = (id: string | null | undefined): id is Exclude<StudyRoom, 'studylobby'> => !!id && /^(class[AB]|priv[1-4])$/.test(id);
// The Lantern Inn, across from the Sky Ferry dock: everyone's own room. Every guest walks
// into the same room, but each only ever sees themselves there (see Room.private).
export const INN_DOOR = { x: 22 * 16 + 8, y: 28 * 16 + 10 };
{
  const I = { rx: 304, ry: 2, w: 14, h: 11 };
  const inside = { x: (I.rx + 7) * 16, y: (I.ry + I.h - 2) * 16 + 10 };
  ROOMS.push({ id: 'inn', ...I, door: INN_DOOR, inside, exit: inside, house: 'inn', mode: 'room', capacity: 9999, private: true });
}
ROOMS.find((r) => r.id === 'karaoke')!.capacity = 16; // the Karaoke Hall: room for an audience
ROOMS.find((r) => r.id === 'cinema')!.capacity = 16;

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
export type SignId = Exclude<ZoneId, RoomId | 'houses' | 'gateway' | 'study' | 'maphouse' | 'festival' | 'boathouse'> | 'rooms';
export interface Sign {
  id: SignId;
  x: number;
  y: number;
}
export type NpcId = 'noi' | 'ken' | 'som' | 'lamai' | 'fah' | 'chai' | 'jit' | 'mon' | 'pong' | 'ploy' | 'kru' | 'nam' | 'bua' | 'mo' | 'taew' | 'jum' | 'khiao' | 'barry' | 'mak' | 'phlu' | 'tani' | 'percy' | VendorId;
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
  /** Signposts: stand by one to see the way to every place (wayfinding.ts). */
  posts: { x: number; y: number }[];
  /** Warm pools of light that switch on at night (outdoor tables and stalls). */
  lights: { x: number; y: number; scale: number }[];
  spawn: { x: number; y: number };
  /** Things in the regions you can play with: pick a vegetable, take a photo, go fishing. */
  things: Thing[];
}
export interface Thing {
  id: string;
  x: number;
  y: number;
  act: 'pick' | 'photo' | 'fish' | 'classes' | 'arcade' | 'cinema' | 'mirror' | 'chest' | 'portal' | 'buddy' | 'muay' | 'story' | 'jar';
  /** The word this thing is (words.ts id), e.g. "thaigarden.chilli". */
  word: string;
}

export const ZONES: { id: ZoneId; rect: [number, number, number, number] }[] = [
  { id: 'gateway', rect: [24, 27, 18, 10] },
  { id: 'plaza', rect: [26, 12, 14, 12] },
  { id: 'market', rect: [41, 11, 30, 15] },
  { id: 'tea', rect: [44, 2, 15, 9] },
  { id: 'garden', rect: [2, 2, 15, 10] },
  ...(SHOW_HANGOUTS
    ? ([
        { id: 'houses', rect: [18, 2, 22, 9] },
        { id: 'chess', rect: [2, 21, 17, 12] },
        { id: 'ramen', rect: [44, 28, 13, 9] },
        { id: 'study', rect: [58, 28, 13, 9] },
      ] as { id: ZoneId; rect: [number, number, number, number] }[])
    : [
        { id: 'maphouse' as ZoneId, rect: [24, 2, 18, 8] as [number, number, number, number] },
        { id: 'festival' as ZoneId, rect: [2, 20, 13, 15] as [number, number, number, number] },
        { id: 'boathouse' as ZoneId, rect: [44, 27, 27, 10] as [number, number, number, number] },
      ]),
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
  const things: Thing[] = [];
  const tables: Table[] = [];
  const signs: Sign[] = [];
  const npcs: Npc[] = [];
  const boards: { x: number; y: number }[] = [];
  const posts: { x: number; y: number }[] = [];

  const tree = (tx: number, ty: number, kind: 'tree' | 'tree2' = 'tree') => {
    decos.push({ key: kind, x: cx(tx), y: bottom(ty) - 2 });
    block(tx, ty);
  };
  /** A street torch (or, with `hanging`, a Lanna lantern hanging from a teak stand). */
  const lantern = (tx: number, ty: number, hanging = false) => {
    decos.push({ key: hanging ? 'lampstand' : 'lantern', x: cx(tx), y: bottom(ty) - 1, glow: true });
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

    if (r.id === 'studylobby') {
      // classroom doors along the back wall, the reception desk, the class board, plants
      for (const other of ROOMS) if (isStudyRoom(other.id)) decos.push({ key: 'classdoor', x: other.door.x, y: Y(2) - 2, depth: -2 });
      decos.push({ key: 'reception', x: X(8), y: Y(11) - 1 });
      block(rx + 6, ry + 10, 4, 1);
      npcs.push({ id: 'ploy', x: X(8), y: Y(10) - 2, ix: X(8), iy: Y(12) + 4, dir: 0, look: { skin: 1, hair: 3, hairColor: 0, outfit: 1, acc: 3 } });
      decos.push({ key: 'lobbyboard', x: X(21) + 8, y: Y(11) });
      block(rx + 21, ry + 10);
      things.push({ id: 'classes.board', x: X(21) + 8, y: Y(11) + 10, act: 'classes', word: 'study.learn' });
      thing('pot', 1, 3);
      thing('pot', 28, 3);
      thing('pot', 1, 13);
      thing('pot', 28, 13);
      lowTable(14, 12);
    } else if (r.id === 'classA' || r.id === 'classB') {
      wall('whiteboard', 7);
      desk(7, 3, true);
      for (const ty of [5, 7]) for (const tx of [2, 5, 8, 11]) desk(tx, ty);
      thing('pot', 1, 3);
      thing('pot', 12, 3);
    } else if (r.id.startsWith('priv')) {
      wall('whiteboard', 4.5);
      roundTable(4, 4, 'chair');
      thing('pot', 1, 3);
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
    } else if (r.id === 'inn') {
      // your room: a bed, the Story Portal, a wardrobe with a mirror, a storage chest, a rug, a plant and a lamp
      fill(rx + 5, ry + 5, 4, 3, TILE.CARPET);
      thing('innbed', 3, 3);
      block(rx + 2, ry + 2, 3, 2);
      thing('wardrobe', 9, 2);
      block(rx + 9, ry + 1, 1, 2);
      things.push({ id: 'inn.mirror', x: X(9) + 8, y: Y(3) + 10, act: 'mirror', word: '' });
      thing('innchest', 11, 2);
      things.push({ id: 'inn.chest', x: X(11) + 8, y: Y(3) + 10, act: 'chest', word: '' });
      // the Story Portal: replay the chapters, or step through to where the story goes next
      decos.push({ key: 'storyportal', x: X(7), y: Y(3) - 1 });
      block(rx + 6, ry + 2, 2, 1);
      things.push({ id: 'inn.portal', x: X(7), y: Y(3) + 10, act: 'portal', word: '' });
      thing('innplant', 1, 9, false);
      block(rx + 1, ry + 9);
      thing('innlamp', 12, 9, false);
      block(rx + 12, ry + 9);
    } else if (r.id === 'arcade') {
      // three game cabinets along the back wall, neon and a bench
      fill(rx + 1, ry + 2, w - 2, h - 3, TILE.CARPET);
      wall('hanglantern', 7.5);
      for (const [tx, game] of [[3, 'pop'], [7, 'dash'], [11, 'pop']] as const) {
        thing('arcadecab', tx, 2);
        things.push({ id: `arcade.${game}`, x: X(tx) + 8, y: Y(4) + 4, act: 'arcade', word: 'chess.game' });
      }
      thing('floorlamp', 1, 3);
      thing('floorlamp', 12, 3);
      lowTable(7, 7);
    } else if (r.id === 'cinema') {
      // a big screen, rows of red seats facing it
      fill(rx + 1, ry + 2, w - 2, h - 3, TILE.CARPET);
      wall('cinescreen', 7, -2);
      block(rx + 4, ry + 2, 6, 1);
      things.push({ id: 'cinema.screen', x: X(7), y: Y(4) + 4, act: 'cinema', word: 'houses.song' });
      for (const ty of [5, 7]) for (const tx of [3, 5, 9, 11]) thing('redchair', tx, ty, false);
      thing('floorlamp', 1, 3);
      thing('floorlamp', 12, 3);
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

  // --- The river along the south edge (the old canal): its bank wanders a little, but it
  // runs straight past the dock and the boathouse so the landings meet the water
  const bank: number[] = [];
  for (let x = 0; x < OUT_W; x++) {
    const wave = Math.round(1.2 * Math.sin(x / 6.5) + 0.7 * Math.sin(x / 2.9 + 1));
    bank[x] = (x >= 24 && x <= 41) || (x >= 49 && x <= 64) ? 37 : Math.max(36, Math.min(39, 37 + wave));
    fill(x, bank[x] - 1, 1, 1, TILE.SAND);
    fill(x, bank[x], 1, MAP_H - bank[x], TILE.WATER);
    block(x, bank[x], 1, 44 - bank[x]);
  }
  fill(0, 44, OUT_W, MAP_H - 44, TILE.VOID);
  decos.push({ key: 'boat', x: 12 * TS, y: 40 * TS, bob: true });
  decos.push({ key: 'boat', x: 62 * TS, y: 41 * TS, bob: true, flip: true });
  decos.push({ key: 'lotus', x: 6 * TS, y: 40 * TS + 4 });
  decos.push({ key: 'lotus', x: 21 * TS, y: 41 * TS });
  decos.push({ key: 'lotus', x: 67 * TS, y: 40 * TS });
  // Auntie Lamai sells mangoes on the canal bank
  npcs.push({ id: 'lamai', x: cx(43), y: bottom(bank[43] - 1) - 2, ix: cx(43), iy: bottom(bank[43] - 2) - 6, dir: 0, look: { skin: 2, hair: 2, hairColor: 0, outfit: 5, extra: 'farmer' } });
  decos.push({ key: 'fruitbasket', x: cx(44) + 2, y: bottom(bank[43] - 1) - 1 });
  block(43, bank[43] - 1, 2, 1);
  sign('canal', 22, bank[22] - 2);
  // Grandpa Chalawan's ferry pier (Level 4): a short jetty, two posts and his little boat
  fill(16, 37, 3, 1, TILE.WOOD);
  fill(17, 38, 1, 2, TILE.WOOD);
  decos.push({ key: 'pierpost', x: cx(16), y: bottom(39) });
  decos.push({ key: 'pierpost', x: cx(18), y: bottom(39) });
  decos.push({ key: 'boat', x: 19 * TS + 4, y: 40 * TS + 6, bob: true, flip: true });
  // Nok's noodle boat, tied up by the boathouse
  decos.push({ key: 'noodleboat', x: cx(50), y: 40 * TS, bob: true });
  npcs.push({ id: 'nok', x: cx(48), y: bottom(bank[48] - 1) - 2, ix: cx(48), iy: bottom(bank[48] - 2) - 4, dir: 0, look: VENDORS.nok.look });

  // --- Streets
  fill(9, 18, 61, 2, TILE.PATH); // Market Street / main street (west–east)
  fill(32, 9, 2, 28, TILE.PATH); // north–south street: Fun Lane → plaza → the Sky Ferry dock
  fill(9, 12, 2, 6, TILE.PATH); // up to the garden
  if (SHOW_HANGOUTS) fill(9, 20, 2, 9, TILE.PATH); // down to the Board Game Sala
  else fill(11, 20, 2, 7, TILE.PATH); // over the bridge and down to Festival Field
  fill(50, 10, 2, 8, TILE.PATH); // up to the tea sala
  fill(34, 24, 36, 2, TILE.PATH); // Market Lane, behind the carts
  fill(50, 26, 2, SHOW_HANGOUTS ? 3 : 5, TILE.PATH); // down to the ramen corner / the boathouse
  if (SHOW_HANGOUTS) fill(57, 26, 2, 4, TILE.PATH); // down to the Study Center site
  // The ways out of town (docs/my-journey.md): a path you can see to every gate
  fill(11, 11, 6, 2, TILE.PATH); // north-west: from the Lotus Garden…
  fill(15, 2, 2, 10, TILE.PATH); // …up to the flower gate (the Thai Garden)
  fill(24, 2, 2, 16, TILE.PATH); // north: the jungle path, up to the vine gate
  fill(52, 10, 14, 2, TILE.PATH); // north-east: the mountain trail, past the tea sala…
  fill(64, 2, 2, 9, TILE.PATH); // …and up into the hills (Misty Mountain)
  fill(70, 18, 2, 2, TILE.PATH); // east: through the town gate (the Muay Thai Village)
  fill(62, 33, 10, 2, TILE.DIRT); // south-east: the riverside path (Coconut Beach)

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
  // Two Gates, Count the Coconuts: the palms by the dock
  things.push({ id: 'gates.palms', x: cx(29), y: bottom(31), act: 'story', word: '' });
  decos.push({ key: 'pot', x: cx(37), y: bottom(30) });
  block(28, 30);
  block(37, 30);
  // the Naga's Doorbell hunt (huntdata.ts): three coconut palms walking away from the dock,
  // and a dig spot at each hunt stop
  for (const [tx, ty] of [[24, 29], [22, 31], [20, 33]] as const) {
    decos.push({ key: 'palm', x: cx(tx), y: bottom(ty) - 1 });
    block(tx, ty);
  }
  // (every level's dig spots: Level 1's spoon is out in the Muay Thai Village, in the same world)
  // Barry's Lost Day: the bench he sat on, across the stream from the temple (Level 2's camera)
  decos.push({ key: 'bench', x: cx(23), y: bottom(9) - 1 });
  block(23, 9);
  for (const h of ALL_STOPS) things.push({ id: h.id, x: cx(h.tile[0]), y: bottom(h.tile[1]) - 4, act: 'story', word: '' });
  // dock life: cargo from the ferry, barrels and rope by the mooring posts
  const prop = (key: string, tx: number, ty: number, dx = 0) => (decos.push({ key, x: cx(tx) + dx, y: bottom(ty) - 1 }), block(tx, ty));
  prop('crates', 38, 33, -8);
  block(37, 33);
  prop('barrel', 27, 33);
  prop('barrel', 28, 34, -4);
  prop('ropecoil', 38, 35);
  prop('ropecoil', 27, 35);

  // --- Spirit Tree Plaza (the heart of town)
  fill(26, 12, 14, 12, TILE.STONE);
  decos.push({ key: 'spirit', x: 33 * TS, y: 17 * TS - 2 });
  block(31, 15, 4, 2);
  [
    [26, 12],
    [39, 12],
    [26, 23],
    [39, 23],
  ].forEach(([x, y]) => lantern(x, y, true)); // the plaza keeps hanging Lanna lanterns
  sign('plaza', 37, 22);
  // benches to sit and watch the Spirit Tree, and flower boxes along the sides
  prop('bench', 30, 19, -8);
  block(29, 19);
  prop('bench', 36, 19, 8);
  block(37, 19);
  prop('planter', 27, 21, 8);
  block(28, 21);
  prop('planter', 38, 16, -8);
  block(37, 16);
  // the Buddy Board: find someone who speaks the language you learn
  decos.push({ key: 'buddyboard', x: 38 * TS, y: bottom(13) });
  block(37, 13, 2, 1);
  things.push({ id: 'plaza.buddy', x: 38 * TS, y: bottom(13) + 10, act: 'buddy', word: '' });
  // Nong Fah's stall (the shop): hats, accessories and pets for coins
  decos.push({ key: 'shopstall', x: 29 * TS, y: bottom(14) });
  block(27, 13, 4, 2);
  npcs.push({ id: 'fah', x: 29 * TS, y: bottom(14) - 22, ix: 29 * TS, iy: bottom(14) + 10, dir: 0, look: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 } });
  // Two Gates, Level 0 on the Thai Gate: Postie Mo by the plaza
  npcs.push({ id: 'mo', x: cx(40), y: bottom(18) - 2, ix: cx(40), iy: bottom(19) + 4, dir: 0, look: { skin: 5, hair: 3, hairColor: 3, outfit: 6, hat: 1 } });
  // Two Gates, Level 2: Uncle Khiao's tuk-tuk stand and Barry's elephant-pants stall, south of the plaza
  decos.push({ key: 'tuktuk_green', x: cx(37), y: bottom(26) });
  block(36, 25, 3, 2);
  npcs.push({ id: 'khiao', x: cx(39) + 4, y: bottom(26) - 2, ix: cx(39) + 4, iy: bottom(27) + 4, dir: 0, look: { skin: 3, hair: 0, hairColor: 7, outfit: 1, style: 0, brows: 1 } });
  decos.push({ key: 'shopstall', x: 44 * TS, y: bottom(26) });
  block(42, 25, 4, 2);
  npcs.push({ id: 'barry', x: 44 * TS, y: bottom(26) - 22, ix: 44 * TS, iy: bottom(26) + 10, dir: 0, look: { skin: 5, hair: 1, hairColor: 4, outfit: 2, style: 0 } });

  // --- Market Street (east): shops on the north side, carts along Market Lane
  shop('shop_chayen', 42, 'pim');
  shop('shop_khaogaeng', 53, 'daeng');
  shop('shop_tailor', 58, 'wan');
  shop('shop_garland', 63, 'dao');
  // The Seven (ELEVEN-SEVEN), between the tavern and the canteen: Khao Tom sleeps across
  // its door, right where the cold air comes out (Two Gates: The Dog at the Door)
  decos.push({ key: 'shop_seven', x: 49 * TS, y: bottom(16) });
  block(47, 13, 4, 4);
  decos.push({ key: 'sleepdog', x: 49 * TS, y: bottom(17) + 2 });
  things.push({ id: 'gates.seven', x: 49 * TS, y: bottom(17) + 6, act: 'story', word: '' });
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
    [11, 10],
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
  decos.push({ key: 'roof', x: 50.5 * TS, y: 3 * TS + 2, depth: 3 * TS + 30 }); // a striped awning over the counter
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

  // --- Fun Lane (north): the Karaoke Hall, the Cushion Lounge, the cinema and the arcade
  if (SHOW_HANGOUTS) {
    fill(18, 8, 22, 1, TILE.PATH);
    for (const r of ROOMS) {
      if (r.mode !== 'room' || !(r.id in DOORS)) continue; // only the Fun Lane houses
      const dx = DOORS[r.id as keyof typeof DOORS];
      decos.push({ key: r.house, x: cx(dx), y: bottom(7) });
      block(dx - 1, 5, 3, 3);
      buildRoom(r);
    }
    sign('rooms', 30, 10);
  } else {
    // --- Ada's Map House (north): the mapmaker's old home, at the top of the north street.
    // Inside are the memories of every chapter (the Story Portal) and the Traveller's Map.
    decos.push({ key: 'maphouse', x: 33 * TS, y: bottom(8) });
    block(30, 4, 6, 5);
    things.push({ id: 'maphouse.door', x: 33 * TS, y: bottom(8) + 10, act: 'portal', word: '' });
    fill(31, 9, 4, 1, TILE.STONE);
    for (const [x, y] of [
      [27, 8],
      [39, 8],
      [26, 5],
    ])
      decos.push({ key: 'bush', x: cx(x), y: bottom(y) - 2 });
    for (const x of [28, 37]) {
      decos.push({ key: 'fence', x: cx(x), y: bottom(9) - 2 });
      decos.push({ key: 'fence', x: cx(x + 1), y: bottom(9) - 2 });
    }
  }

  // --- Board Game Sala (south-west): the hall and a courtyard with tables
  if (!SHOW_HANGOUTS) {
    // --- Festival Field (west, over the bridge): the stage where the Festival of Two
    // Languages is held at the end of the story, and a place to meet any day
    for (let y = 21; y < 34; y++) for (let x = 2; x < 14; x++) if (hash(x * 5, y * 3) < 18) ground[y][x] = TILE.FLOWERS;
    decos.push({ key: 'festivalstage', x: cx(6), y: bottom(24) });
    block(3, 22, 6, 3);
    roundTable('festival', 1, 5, 29);
    roundTable('festival', 2, 10, 30);
    for (const [x, y] of [
      [2, 26],
      [12, 25],
      [2, 33],
      [12, 33],
    ])
      lantern(x, y);
  } else {
    const hall = ROOMS.find((r) => r.id === 'boardgames')!;
    fill(3, 30, 15, 2, TILE.STONE);
    decos.push({ key: 'gamehall', x: cx(10), y: bottom(28) });
    block(8, 26, 6, 3);
    buildRoom(hall);
    roundTable('chess', 1, 5, 31);
    roundTable('chess', 2, 15, 31);
    sign('chess', 12, 20);
  }

  // --- The Captain's Boathouse (south-east, on the river): where the old Sky Ferry crew
  // kept their boats; in Chapter 6 you make your krathong here
  if (!SHOW_HANGOUTS) {
    fill(46, 31, 18, 5, TILE.DIRT);
    decos.push({ key: 'boathouse', x: cx(56), y: bottom(35) });
    block(53, 31, 7, 4);
    fill(55, 35, 3, 1, TILE.WOOD);
    // a little pier into the river
    fill(60, 36, 2, 4, TILE.WOOD);
    for (let y = 37; y < 40; y++) for (let x = 60; x < 62; x++) blocked[y][x] = false;
    decos.push({ key: 'pierpost', x: cx(60) - 6, y: bottom(39) });
    decos.push({ key: 'pierpost', x: cx(61) + 6, y: bottom(39) });
    decos.push({ key: 'boat', x: cx(63), y: 39 * TS, bob: true, flip: true });
    roundTable('boathouse', 1, 48, 33);
    // Two Gates: the ghost aunties' boats, side by side on the river at the Floating Hub.
    // Auntie Ghost Jum's boat kitchen (Thai) and Auntie Ghost Taew's tea boat (English).
    decos.push({ key: 'boat', x: cx(53), y: 38 * TS, bob: true });
    npcs.push({ id: 'jum', x: cx(53), y: bottom(36) - 2, ix: cx(53), iy: bottom(34) - 4, dir: 0, look: { skin: 0, hair: 2, hairColor: 0, outfit: 5, extra: 'apron', style: 2 } });
    decos.push({ key: 'boat', x: cx(57), y: 38 * TS, bob: true, flip: true });
    npcs.push({ id: 'taew', x: cx(57), y: bottom(36) - 2, ix: cx(57), iy: bottom(34) - 4, dir: 0, look: { skin: 0, hair: 2, hairColor: 7, outfit: 3, style: 2, acc: 1 } });
    lantern(46, 30);
    lantern(64, 30);
  }
  // --- Canal Ramen (south-east, by the water)
  if (SHOW_HANGOUTS) {
  fill(45, 29, 11, 7, TILE.DIRT);
  decos.push({ key: 'ramencart', x: cx(50), y: 31 * TS });
  block(48, 29, 5, 2);
  npcs.push({ id: 'ken', x: cx(50), y: 29 * TS + 10, ix: cx(50), iy: 31 * TS + 10, dir: 0, look: { skin: 3, hair: 0, hairColor: 0, outfit: 1, extra: 'chef' } });
  roundTable('ramen', 1, 47, 34);
  roundTable('ramen', 2, 53, 34);
  sign('ramen', 45, 27);
  }

  // --- Your room, the Cloud Room: it floats above the clouds (☁️), not in town. Its inside is
  // still built here, far off the map, like the other rooms.
  buildRoom(ROOMS.find((r) => r.id === 'inn')!);

  // --- The Study Center (south-east, by the dock): teachers rent its classrooms
  if (SHOW_HANGOUTS) {
    decos.push({ key: 'studycenter', x: cx(64), y: bottom(33) + 4 });
    block(61, 29, 7, 5);
    fill(62, 34, 5, 2, TILE.STONE);
    for (const r of ROOMS) if (r.id === 'studylobby' || isStudyRoom(r.id)) buildRoom(r);
  }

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
  for (let x = 0; x < OUT_W; x += 2) if (![14, 16, 24, 26, 64, 66].includes(x)) tree(x, 1, x % 6 === 0 ? 'tree2' : 'tree');
  decos.push({ key: 'gardengate', x: 16 * TS, y: bottom(1) + 2, depth: bottom(2) });
  decos.push({ key: 'junglegate', x: JUNGLE_GATE.x, y: bottom(1) + 2, depth: bottom(2) });
  for (let y = 3; y < 37; y += 2) {
    tree(0, y);
    if ((y < 16 || y > 21) && y !== 33 && y !== 35) tree(OUT_W - 1, y, y % 4 === 1 ? 'tree2' : 'tree');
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
    [21, 22],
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

  // --- The stream: it comes out of the forest in the north-west, winds south between the
  // garden and the plaza and runs into the river. Market Street crosses it on a bridge.
  if (!SHOW_HANGOUTS) {
    const mid = (y: number) => Math.round(y < 18 ? 19 + 1.5 * Math.sin(y / 4) : 19 - (y - 18) * 0.25 + 1.2 * Math.sin(y / 4));
    const bridge: number[] = [];
    for (let y = 2; y < 40; y++) {
      const c = mid(y);
      if (y >= bank[c] + 1) break;
      for (let x = c - 1; x <= c + 1; x++) {
        if (y === 18 || y === 19) {
          ground[y][x] = TILE.WOOD; // the bridge
          blocked[y][x] = false;
          bridge.push(x);
        } else {
          ground[y][x] = TILE.WATER;
          blocked[y][x] = true;
        }
      }
      // a sandy bank on both sides where the grass meets the water
      for (const x of [c - 2, c + 2]) if (ground[y][x] === TILE.GRASS || ground[y][x] === TILE.GRASS2 || ground[y][x] === TILE.FLOWERS) ground[y][x] = y > 20 ? TILE.SAND : ground[y][x];
    }
    // Two Gates: Phaya Naga's doorbell, on the bridge between the two worlds
    things.push({ id: 'gates.bridge', x: cx(mid(18)), y: bottom(18), act: 'story', word: '' });
    // the bridge's fences, along both sides
    for (const x of new Set(bridge)) {
      decos.push({ key: 'fence', x: cx(x), y: bottom(17) - 1 });
      decos.push({ key: 'fence', x: cx(x), y: bottom(20) - 3, depth: bottom(20) + 4 });
    }
  }

  // --- Signposts at the crossroads: each points the way to every place (wayfinding.ts)
  for (const [tx, ty] of [
    [30, 27], // the Sky Ferry dock, at the foot of the main street
    [34, 21], // Spirit Tree Plaza
    [11, 16], // the west crossroads: the garden path, the bridge, Festival Field
    [23, 16], // the foot of the jungle path
    [52, 17], // Market Street, at the tea sala path
    [63, 9], // the mountain trail
    [69, 17], // the east gate
    [63, 32], // the riverside path
    [20, 36], // Grandpa Chalawan's ferry pier
  ] as const) {
    posts.push({ x: cx(tx), y: bottom(ty) - 1 });
    decos.push({ key: 'roadsign', x: cx(tx), y: bottom(ty) - 1 });
    block(tx, ty);
  }
  // --- The Water Jar of Sanuk Lands (docs/my-journey.md, the water bearer): everyone pours in
  decos.push({ key: 'waterjar', x: cx(29), y: bottom(22) - 1 });
  block(29, 22);
  things.push({ id: 'plaza.jar', x: cx(29), y: bottom(22) + 8, act: 'jar', word: '' });

  // --- A natural edge: the forest grows a few trees deep in places, so the town's edge is
  // no straight line. Trees only grow on open grass and never near a seat, a door, a sign
  // or someone you talk to.
  {
    const keep: [number, number][] = [];
    for (const t of tables) for (const st of t.seats) keep.push([st.x, st.y]);
    for (const n of npcs) keep.push([n.ix, n.iy], [n.x, n.y]);
    for (const t of things) keep.push([t.x, t.y]);
    for (const sg of signs) keep.push([sg.x, sg.y]);
    for (const r of ROOMS) if (roomShown(r)) keep.push([r.door.x, r.door.y]);
    keep.push([PIER.x, PIER.y], [DOCK.x, DOCK.y]);
    for (const p of posts) keep.push([p.x, p.y]);
    for (const g of GATES) keep.push([g.x, g.y], [g.back.x, g.back.y]);
    const clear = (tx: number, ty: number) => keep.every(([x, y]) => Math.hypot(x - cx(tx), y - cx(ty)) > 40);
    const open = (tx: number, ty: number) => {
      const g = ground[ty]?.[tx];
      return (g === TILE.GRASS || g === TILE.GRASS2 || g === TILE.FLOWERS) && !blocked[ty][tx];
    };
    const deep = (t: number, seed: number) => 2 + Math.floor(((Math.sin(t * 0.55 + seed) + Math.sin(t * 0.23 + seed * 2)) * 0.5 + 0.5) * 3);
    let k = 0;
    for (let x = 1; x < OUT_W - 1; x++)
      for (let y = 2; y < 2 + deep(x, 1); y++)
        if ((x + y) % 2 === 0 && open(x, y) && open(x, y + 1) && clear(x, y)) tree(x, y, ++k % 3 ? 'tree' : 'tree2');
    for (let y = 3; y < 34; y++) {
      for (let x = 1; x < deep(y, 4); x++) if ((x + y) % 2 === 0 && open(x, y) && open(x, y + 1) && clear(x, y)) tree(x, y, ++k % 3 ? 'tree2' : 'tree');
      if (y < 15 || y > 22)
        for (let x = OUT_W - deep(y, 7); x < OUT_W - 1; x++) if ((x + y) % 2 === 0 && open(x, y) && open(x, y + 1) && clear(x, y)) tree(x, y, ++k % 3 ? 'tree' : 'tree2');
    }
  }

  // the gates themselves stay open (the town gate and the edge trees would close them)
  for (const [x, y] of [[70, 18], [70, 19], [71, 18], [71, 19], [71, 33], [71, 34]]) blocked[y][x] = false;

  // ---------- Regions outside town ----------
  const R = (id: RegionId) => ROOMS.find((r) => r.id === id)!;
  /** Opens a region: ground everywhere, a ring of trees (or rocks) to close it in. */
  const openRegion = (r: Room, base: number, edge: 'tree' | 'boulder') => {
    fill(r.rx, r.ry, r.w, r.h, base);
    for (let y = r.ry; y < r.ry + r.h; y++) for (let x = r.rx; x < r.rx + r.w; x++) blocked[y][x] = false;
    for (let x = r.rx; x < r.rx + r.w; x += 2) {
      decos.push({ key: edge === 'tree' ? (x % 4 ? 'tree' : 'tree2') : 'boulder', x: cx(x), y: bottom(r.ry) - 2 });
    }
    for (let y = r.ry + 2; y < r.ry + r.h; y += 2) {
      decos.push({ key: edge === 'tree' ? 'tree' : 'boulder', x: cx(r.rx), y: bottom(y) - 2 });
      decos.push({ key: edge === 'tree' ? 'tree2' : 'boulder', x: cx(r.rx + r.w - 1), y: bottom(y) - 2 });
    }
    block(r.rx, r.ry, r.w, 1);
    block(r.rx, r.ry, 1, r.h);
    block(r.rx + r.w - 1, r.ry, 1, r.h);
    block(r.rx, r.ry + r.h - 1, r.w, 1);
  };
  const put = (key: string, tx: number, ty: number, bw = 1, bh = 1, blockIt = true) => {
    decos.push({ key, x: cx(tx), y: bottom(ty) - 1 });
    if (blockIt) block(tx - Math.floor(bw / 2), ty - bh + 1, bw, bh);
  };

  // --- The Thai Garden (through the flower gate in the Lotus Garden)
  {
    const r = R('thaigarden');
    const X = (t: number) => r.rx + t;
    const Y = (t: number) => r.ry + t;
    openRegion(r, TILE.GRASS, 'tree');
    for (let y = Y(1); y < Y(r.h - 1); y++) for (let x = X(1); x < X(r.w - 1); x++) if (hash(x, y) < 10) ground[y][x] = TILE.FLOWERS;
    fill(X(19), Y(3), 2, r.h - 4, TILE.PATH); // the middle path, from the gate up to the shed
    fill(X(3), Y(13), r.w - 6, 2, TILE.PATH); // the cross path
    // the gate home (bottom) and the gardener's shed and well (top)
    put('gardengate', X(20), Y(r.h - 1), 1, 1, false);
    put('roadsign', X(23), Y(r.h - 3));
    put('shed', X(20), Y(5), 3, 2);
    put('well', X(24), Y(6));
    npcs.push({ id: 'mon', x: cx(X(17)), y: bottom(Y(6)) - 2, ix: cx(X(17)), iy: bottom(Y(7)) + 2, dir: 0, look: { skin: 2, hair: 2, hairColor: 0, outfit: 2, extra: 'farmer', hat: 4 } });
    // vegetable and herb beds: 4 plants each, on soil
    const beds: [string, string, number, number][] = [
      ['crop_chilli', 'chilli', 4, 4],
      ['crop_basil', 'basil', 11, 4],
      ['crop_lemongrass', 'lemongrass', 26, 4],
      ['crop_eggplant', 'eggplant', 32, 4],
      ['crop_coriander', 'coriander', 4, 9],
      ['crop_galangal', 'galangal', 11, 9],
      ['crop_pumpkin', 'pumpkin', 26, 9],
      ['crop_morningglory', 'morningglory', 32, 20],
    ];
    for (const [key, word, bx, by] of beds) {
      fill(X(bx), Y(by), 5, 2, TILE.DIRT);
      for (let i = 0; i < 4; i++) {
        const tx = X(bx) + (i % 2) * 3 + 1;
        const ty = Y(by) + Math.floor(i / 2);
        decos.push({ key, x: cx(tx), y: bottom(ty) });
        block(tx, ty);
      }
      things.push({ id: `pick.${word}`, x: cx(X(bx) + 2), y: bottom(Y(by) + 1) + 6, act: 'pick', word: `thaigarden.${word}` });
    }
    // a pond for the morning glory
    fill(X(31), Y(16), 7, 3, TILE.WATER);
    fill(X(31), Y(16), 7, 1, TILE.WATER_EDGE);
    block(X(31), Y(16), 7, 3);
    // fruit trees
    const trees: [string, string, number, number][] = [
      ['tree_mango', 'mangotree', 5, 19],
      ['tree_banana', 'banana', 10, 19],
      ['tree_papaya', 'papayatree', 5, 24],
      ['tree_lime', 'limetree', 12, 24],
      ['palm', 'coconut', 27, 22],
    ];
    for (const [key, word, tx, ty] of trees) {
      put(key, X(tx), Y(ty), 2, 1);
      things.push({ id: `pick.${word}`, x: cx(X(tx)), y: bottom(Y(ty)) + 8, act: 'pick', word: `thaigarden.${word}` });
    }
    put('scarecrow', X(16), Y(10));
    roundTable('thaigarden', 1, X(25), Y(25));
  }

  // --- Coconut Beach (by road from the east gate)
  {
    const r = R('beach');
    const X = (t: number) => r.rx + t;
    const Y = (t: number) => r.ry + t;
    openRegion(r, TILE.SAND, 'tree');
    fill(X(1), Y(1), r.w - 2, 6, TILE.GRASS);
    fill(X(2), Y(3), 10, 3, TILE.PATH); // where you park
    put('roadsign', X(4), Y(2));
    // the sea along the bottom
    fill(X(1), Y(22), r.w - 2, r.h - 23, TILE.WATER);
    fill(X(1), Y(22), r.w - 2, 1, TILE.WATER_EDGE);
    block(X(1), Y(22), r.w - 2, r.h - 23);
    // the fishing pier
    fill(X(30), Y(18), 3, 12, TILE.WOOD);
    for (let y = Y(22); y < Y(30); y++) for (let x = X(30); x < X(33); x++) blocked[y][x] = false;
    for (const ty of [23, 26, 29]) {
      decos.push({ key: 'pierpost', x: cx(X(29)) + 6, y: bottom(Y(ty)) });
      decos.push({ key: 'pierpost', x: cx(X(33)) - 6, y: bottom(Y(ty)) });
    }
    put('fishsign', X(34), Y(18), 1, 1);
    things.push({ id: 'fish.pier', x: cx(X(31)), y: bottom(Y(28)), act: 'fish', word: 'beach.fish' });
    for (let x = 4; x < 58; x += 7) put('palm', X(x), Y(7 + (x % 3)), 1, 1);
    put('beachhut', X(12), Y(13), 3, 1);
    put('beachhut', X(46), Y(13), 3, 1);
    put('umbrella', X(20), Y(18), 1, 1);
    put('umbrella', X(40), Y(17), 1, 1);
    put('coconutstand', X(25), Y(12), 3, 2);
    npcs.push({ id: 'jaeng', x: cx(X(25)), y: bottom(Y(12)) - 22, ix: cx(X(25)), iy: bottom(Y(12)) + 10, dir: 0, look: { skin: 3, hair: 1, hairColor: 0, outfit: 1, hat: 1 } });
    for (const [key, tx, ty] of [
      ['shell', 8, 19],
      ['crab', 16, 20],
      ['starfish', 37, 20],
      ['shell', 50, 19],
      ['crab', 55, 18],
      ['rock', 5, 21],
      ['rock', 53, 21],
    ] as [string, number, number][])
      put(key, X(tx), Y(ty), 1, 1, key === 'rock');
    roundTable('beach', 1, X(52), Y(9));
  }

  // --- Misty Mountain (by road from the east gate)
  {
    const r = R('mountain');
    const X = (t: number) => r.rx + t;
    const Y = (t: number) => r.ry + t;
    openRegion(r, TILE.GRASS2, 'boulder');
    // the trail zig-zags from the car park (bottom) to the temple (top)
    fill(X(22), Y(r.h - 6), 12, 4, TILE.PATH);
    put('roadsign', X(20), Y(r.h - 5));
    fill(X(27), Y(24), 2, 8, TILE.DIRT);
    fill(X(10), Y(24), 19, 2, TILE.DIRT);
    fill(X(10), Y(14), 2, 11, TILE.DIRT);
    fill(X(10), Y(14), 32, 2, TILE.DIRT);
    fill(X(40), Y(6), 2, 10, TILE.DIRT);
    fill(X(22), Y(6), 20, 2, TILE.DIRT);
    fill(X(20), Y(3), 16, 5, TILE.STONE); // the temple courtyard
    put('wat', X(28), Y(5), 4, 2);
    put('binoculars', X(34), Y(7));
    // forest
    for (let i = 0; i < 70; i++) {
      const tx = X(2 + (hash(i, 7) % (r.w - 4)));
      const ty = Y(2 + (hash(i, 13) % (r.h - 4)));
      if (ground[ty][tx] !== TILE.GRASS2 || blocked[ty][tx] || ground[ty + 1]?.[tx] !== TILE.GRASS2) continue;
      put(i % 3 ? 'tree' : 'tree2', tx, ty);
    }
    // the waterfall and its pool
    put('waterfall', X(48), Y(13), 3, 3);
    fill(X(45), Y(14), 7, 3, TILE.WATER);
    fill(X(45), Y(14), 7, 1, TILE.WATER_EDGE);
    block(X(45), Y(14), 7, 3);
    // animals to photograph
    const animals: [string, string, number, number][] = [
      ['elephant', 'elephant', 16, 28],
      ['monkey', 'monkey', 7, 12],
      ['hornbill', 'hornbill', 38, 21],
      ['monkey', 'monkey2', 44, 9],
    ];
    for (const [key, word, tx, ty] of animals) {
      put(key, X(tx), Y(ty), key === 'elephant' ? 2 : 1, 1);
      things.push({ id: `photo.${word}`, x: cx(X(tx)), y: bottom(Y(ty)) + 8, act: 'photo', word: `mountain.${word === 'monkey2' ? 'monkey' : word}` });
    }
    things.push({ id: 'photo.wat', x: cx(X(28)), y: bottom(Y(7)) + 4, act: 'photo', word: 'mountain.temple' });
    things.push({ id: 'photo.waterfall', x: cx(X(46)), y: bottom(Y(17)) + 6, act: 'photo', word: 'mountain.waterfall' });
    put('rangerhut', X(36), Y(r.h - 4), 3, 2);
    npcs.push({ id: 'pong', x: cx(X(33)), y: bottom(Y(r.h - 4)) - 2, ix: cx(X(33)), iy: bottom(Y(r.h - 3)), dir: 0, look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, hat: 1 } });
  }

  // --- The Muay Thai Village (a drive from the east gate): the ring and the gym yard at the
  // top, the village street, houses on stilts, Yai Bua's grill and tables for everyone
  {
    const r = R('muaythai');
    const X = (t: number) => r.rx + t;
    const Y = (t: number) => r.ry + t;
    openRegion(r, TILE.GRASS, 'tree');
    fill(X(19), Y(r.h - 6), 7, 4, TILE.PATH); // where you park
    put('roadsign', X(17), Y(r.h - 5));
    fill(X(21), Y(13), 3, r.h - 15, TILE.DIRT); // the village street, up to the gym
    fill(X(3), Y(17), r.w - 6, 2, TILE.DIRT); // the cross street
    fill(X(10), Y(3), 24, 11, TILE.SAND); // the gym yard
    put('muayring', X(22), Y(10), 5, 3);
    things.push({ id: 'muay.ring', x: cx(X(22)), y: bottom(Y(10)) + 10, act: 'muay', word: '' });
    put('bagframe', X(14), Y(12), 3, 1);
    put('gloverack', X(29), Y(11));
    put('klong', X(31), Y(12));
    npcs.push({ id: 'kru', x: cx(X(26)), y: bottom(Y(12)) - 2, ix: cx(X(26)), iy: bottom(Y(13)), dir: 0, look: { skin: 3, hair: 0, hairColor: 0, outfit: 7, style: 0, brows: 2, beard: 1 } });
    npcs.push({ id: 'nam', x: cx(X(12)), y: bottom(Y(13)) - 2, ix: cx(X(12)), iy: bottom(Y(14)), dir: 0, look: { skin: 2, hair: 3, hairColor: 0, outfit: 4, style: 4 } });
    // the village: houses on stilts, a spirit house, fruit trees
    put('stilthouse', X(7), Y(25), 3, 2);
    put('stilthouse', X(36), Y(25), 3, 2);
    put('stilthouse', X(36), Y(14), 3, 2);
    put('sanphra', X(30), Y(22));
    for (const [tx, ty] of [
      [4, 12],
      [40, 7],
      [14, 22],
      [28, 28],
      [5, 20],
    ])
      put(ty % 2 ? 'tree_banana' : 'tree_mango', X(tx), Y(ty));
    // Yai Bua's grill, and tables where everyone sits and talks
    put('nightstall_moo', X(10), Y(16), 3, 1);
    npcs.push({ id: 'bua', x: cx(X(13)), y: bottom(Y(16)) - 2, ix: cx(X(13)), iy: bottom(Y(16)) + 6, dir: 0, look: { skin: 4, hair: 2, hairColor: 7, outfit: 5, style: 2, extra: 'apron', brows: 1 } });
    roundTable('muaythai', 1, X(27), Y(20));
    roundTable('muaythai', 2, X(15), Y(27));
  }

  // --- Level 3: the Old Temple in the Jungle (a walk up the stream, through the vine gate).
  // The ruined temple and its pond at the top, the stream running down from the pond, the
  // durian tree and the Ghost Story Night clearing on the right, Nang Tani's banana grove on
  // the left, and the path from the gate home at the bottom. Always dusk (atmosphere.ts).
  {
    const r = R('jungle');
    const X = (t: number) => r.rx + t;
    const Y = (t: number) => r.ry + t;
    openRegion(r, TILE.GRASS2, 'tree');
    for (let y = Y(1); y < Y(r.h - 1); y++) for (let x = X(1); x < X(r.w - 1); x++) if (hash(x, y) < 7) ground[y][x] = TILE.GRASS;
    // the main path, from the gate home up to the temple's front gate, and side paths
    fill(X(29), Y(17), 3, r.h - 18, TILE.DIRT);
    put('roadsign', X(33), Y(r.h - 4));
    fill(X(12), Y(27), 17, 2, TILE.DIRT); // west, to the banana grove
    fill(X(32), Y(26), 14, 2, TILE.DIRT); // east, to the durian tree
    fill(X(44), Y(28), 2, 4, TILE.DIRT); // and down to the clearing
    // the temple courtyard: old stone, a broken wall around it with a gap at the front
    // the temple grounds: grass has grown over the old stone. Loose flagstones, the walkways
    // and the platforms are what's left.
    for (let y = Y(3); y < Y(16); y++) for (let x = X(10); x < X(50); x++) if (hash(x, y) < 22) ground[y][x] = TILE.STONE;
    fill(X(25), Y(4), 10, 8, TILE.STONE); // the chedi's platform
    fill(X(12), Y(4), 7, 5, TILE.STONE); // the bell tower's
    fill(X(29), Y(11), 3, 6, TILE.PATH); // the walkway from the front gate
    fill(X(14), Y(12), 26, 2, TILE.PATH); // and across, from the bell tower to the pond
    // the stream: out of the pond's east end, through the old wall, and down the east side
    // to the bottom edge (it runs on to town)
    for (let x = 45; x <= 55; x++) fill(X(x), Y(9), 1, 2, TILE.WATER);
    for (let y = 9; y < r.h - 1; y++) {
      const c = Math.round(54 + 1.2 * Math.sin(y / 3.5));
      fill(X(c), Y(y), 2, 1, TILE.WATER);
    }
    for (let y = Y(1); y < Y(r.h - 1); y++) for (let x = X(1); x < X(r.w - 1); x++) if (ground[y][x] === TILE.WATER) blocked[y][x] = true;
    const dry = (tx: number, ty: number) => ground[Y(ty)][X(tx)] !== TILE.WATER && ground[Y(ty)][X(tx) + 1] !== TILE.WATER;
    for (let x = 9; x <= 50; x += 2) {
      if (x >= 27 && x <= 33) continue; // the front gate
      if (hash(x, 5) < 25) continue; // fallen bits
      if (dry(x, 16)) put('ruinwall', X(x), Y(16), 2, 1);
    }
    for (let y = 4; y <= 14; y += 2) {
      if (hash(9, y) >= 25) put('ruinwall', X(9), Y(y), 1, 1);
      if (hash(50, y) >= 25 && dry(49, y) && dry(49, y - 1)) put('ruinwall', X(50), Y(y), 1, 1);
    }
    put('chedi', X(30), Y(10), 5, 4); // the old brick chedi, straight up the walkway from the gate
    for (const [tx, ty] of [[27, 14], [33, 14], [12, 11], [18, 11]] as [number, number][]) put('ruinpillar', X(tx), Y(ty)); // the old gallery
    put('belltower', X(15), Y(8), 2, 2); // the Midnight Bell (Boss 3)
    // the temple pond: the stream starts here
    fill(X(35), Y(7), 11, 5, TILE.WATER);
    fill(X(35), Y(7), 11, 1, TILE.WATER_EDGE);
    block(X(35), Y(7), 11, 5);
    for (const [tx, ty] of [[37, 9], [41, 10], [43, 8]] as [number, number][]) decos.push({ key: 'lotus', x: cx(X(tx)), y: bottom(Y(ty)) - 2 });
    // the two stone giants either side of the front gate (3.★)
    put('giant_big', X(27), Y(17), 2, 1);
    put('giant_small', X(33), Y(17), 1, 1);
    // the banyan tree, older than the temple
    put('banyan', X(5), Y(12), 3, 2);
    // Nang Tani's banana grove, and the one tree tied with three-coloured cloth
    for (const [tx, ty] of [[4, 22], [8, 21], [13, 22], [5, 31], [10, 32], [15, 31], [3, 26]] as [number, number][]) put('tree_banana', X(tx), Y(ty), 2, 1);
    put('banana_ribbon', X(9), Y(26), 2, 1);
    // the durian tree, where two ghosts have argued for 200 years (3.2)
    put('durian_tree', X(48), Y(24), 2, 1);
    put('stoneseat', X(45), Y(25), 1, 1);
    put('stoneseat', X(51), Y(25), 1, 1);
    // the Ghost Story Night clearing: a ring of candles and two logs (3.3)
    fill(X(42), Y(32), 9, 5, TILE.DIRT);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      decos.push({ key: 'candle', x: cx(X(46)) + Math.round(Math.cos(a) * 52), y: bottom(Y(34)) + Math.round(Math.sin(a) * 26), glow: true });
    }
    put('logseat', X(44), Y(34), 2, 1);
    put('logseat', X(49), Y(34), 2, 1);
    // lanterns along the main path, so nobody gets lost (Phaya Naga especially)
    for (const ty of [21, 29, 35]) {
      decos.push({ key: 'jlantern', x: cx(X(28)), y: bottom(Y(ty)) - 1, glow: true });
      block(X(28), Y(ty));
    }
    // the gate home
    put('junglegate', X(30), Y(r.h - 1), 1, 1, false);
    // Level 3's people (gatesdata.ts) and the places its story happens
    npcs.push({ id: 'mak', x: cx(X(45)), y: bottom(Y(25)) - 6, ix: cx(X(46)), iy: bottom(Y(26)) + 2, dir: 0, look: { skin: 2, hair: 0, hairColor: 7, outfit: 6, style: 2, brows: 1, beard: 1 } });
    npcs.push({ id: 'phlu', x: cx(X(51)), y: bottom(Y(25)) - 6, ix: cx(X(50)), iy: bottom(Y(26)) + 2, dir: 0, look: { skin: 1, hair: 2, hairColor: 7, outfit: 8, style: 2, brows: 1 } });
    npcs.push({ id: 'tani', x: cx(X(11)), y: bottom(Y(26)) - 2, ix: cx(X(11)), iy: bottom(Y(27)) + 2, dir: 0, look: { skin: 1, hair: 2, hairColor: 0, outfit: 2, style: 1 } });
    npcs.push({ id: 'percy', x: cx(X(8)), y: bottom(Y(13)) - 2, ix: cx(X(8)), iy: bottom(Y(14)) + 2, dir: 0, look: { skin: 0, hair: 1, hairColor: 7, outfit: 7, style: 0, brows: 1 } });
    things.push({ id: 'jungle.gate', x: cx(X(31)), y: bottom(Y(36)), act: 'story', word: '' }); // 3.1, just inside the vine gate
    things.push({ id: 'jungle.candles', x: cx(X(46)) + 8, y: bottom(Y(34)), act: 'story', word: '' }); // 3.3
    things.push({ id: 'jungle.giants', x: cx(X(30)), y: bottom(Y(18)), act: 'story', word: '' }); // 3.★
    things.push({ id: 'jungle.bell', x: cx(X(16)), y: bottom(Y(10)), act: 'story', word: '' }); // Boss 3
    // the jungle itself: big trees, ferns and roots wherever there's room
    for (let i = 0; i < 150; i++) {
      const tx = X(2 + (hash(i, 17) % (r.w - 4)));
      const ty = Y(2 + (hash(i, 29) % (r.h - 4)));
      const g = ground[ty][tx];
      if ((g !== TILE.GRASS2 && g !== TILE.GRASS) || blocked[ty][tx] || blocked[ty + 1]?.[tx] || ground[ty + 1]?.[tx] === TILE.DIRT) continue;
      if (Math.abs(tx - X(30)) < 4 && ty > Y(r.h - 6)) continue; // keep the gate clear
      if (ALL_STOPS.some((h) => Math.abs(h.tile[0] - tx) <= 1 && Math.abs(h.tile[1] - ty) <= 1)) continue; // and the Lost Glasses dig spots
      // keep the special places open: the banyan, the banana grove, the durian tree and the clearing
      const inside = (x0: number, y0: number, x1: number, y1: number) => tx >= X(x0) && tx <= X(x1) && ty >= Y(y0) && ty <= Y(y1);
      if (inside(1, 8, 10, 15) || inside(1, 19, 18, 34) || inside(42, 20, 54, 27) || inside(40, 29, 53, 37)) {
        if (i % 3 === 0) decos.push({ key: 'fern', x: cx(tx), y: bottom(ty) - 1 });
        continue;
      }
      if (tx > X(9) && tx < X(51) && ty < Y(17)) {
        if (i % 2) decos.push({ key: 'fern', x: cx(tx), y: bottom(ty) - 1 }); // only ferns grow in the temple grounds
        continue;
      }
      if (i % 4 === 3) decos.push({ key: 'fern', x: cx(tx), y: bottom(ty) - 1 });
      else put(i % 3 ? 'jungletree' : 'tree2', tx, ty);
    }
  }

  // --- Level 4: the Island of Idioms (Grandpa Chalawan's ferry from the canal pier). A round
  // island in the river: the landing pier at the bottom, the Headman's sala and its rice field
  // on the west, the comedy boat in a cove on the east, the opera house at the top with its
  // stage door, palms all round. Its own little rain cloud hangs over the pier.
  {
    const r = R('island');
    const X = (t: number) => r.rx + t;
    const Y = (t: number) => r.ry + t;
    fill(r.rx, r.ry, r.w, r.h, TILE.WATER);
    for (let y = r.ry; y < r.ry + r.h; y++) for (let x = r.rx; x < r.rx + r.w; x++) blocked[y][x] = true;
    const inIsland = (tx: number, ty: number, pad = 0) => ((tx - 28) / (24 + pad)) ** 2 + ((ty - 18) / (15 + pad)) ** 2 <= 1;
    for (let ty = 1; ty < r.h - 1; ty++)
      for (let tx = 1; tx < r.w - 1; tx++) {
        if (inIsland(tx, ty, 1) && !inIsland(tx, ty)) ground[Y(ty)][X(tx)] = TILE.SAND;
        if (inIsland(tx, ty)) {
          ground[Y(ty)][X(tx)] = inIsland(tx, ty, -2) ? (hash(X(tx), Y(ty)) < 8 ? TILE.GRASS2 : TILE.GRASS) : TILE.SAND;
          blocked[Y(ty)][X(tx)] = false;
        }
      }
    // the cove on the east side, where the comedy boat is moored
    fill(X(46), Y(22), 8, 9, TILE.WATER);
    block(X(46), Y(22), 8, 9);
    // the landing pier, from the beach down into the river (the ferry ties up at its end)
    fill(X(27), Y(32), 3, 6, TILE.WOOD);
    for (let y = Y(32); y < Y(38); y++) for (let x = X(27); x < X(30); x++) blocked[y][x] = false;
    put('pierpost', X(26), Y(37), 1, 1);
    put('pierpost', X(30), Y(37), 1, 1);
    decos.push({ key: 'boat', x: cx(X(31)) + 4, y: bottom(Y(37)) + 4, bob: true });
    decos.push({ key: 'raincloud', x: cx(X(24)), y: bottom(Y(30)) - 40, depth: bottom(Y(40)) });
    // paths: up from the pier to the opera house, and across to the sala and the cove
    fill(X(27), Y(12), 3, 20, TILE.PATH);
    fill(X(14), Y(24), 13, 2, TILE.PATH);
    fill(X(30), Y(24), 14, 2, TILE.PATH);
    // the opera house at the top, its steps down to the path, the stage door on its east side
    put('operahouse', X(28), Y(10), 7, 5);
    put('ibarrel', X(35), Y(9), 1, 1);
    // the Headman's sala and the island's one rice field
    put('sala', X(13), Y(21), 5, 3);
    for (let y = 13; y <= 16; y++) for (let x = 6; x <= 14; x++) if (inIsland(x, y)) ground[Y(y)][X(x)] = TILE.DIRT;
    for (let y = 13; y <= 16; y++) for (let x = 6; x <= 14; x++) if (inIsland(x, y)) decos.push({ key: 'ricepaddy', x: cx(X(x)), y: bottom(Y(y)) });
    // the comedy boat in the cove
    decos.push({ key: 'comedyboat', x: cx(X(50)), y: bottom(Y(29)), bob: true });
    // palms and rocks round the shore
    for (const [tx, ty] of [[8, 22], [6, 18], [12, 28], [19, 31], [37, 31], [44, 18], [42, 12], [14, 8], [40, 7], [21, 5], [7, 24]] as [number, number][]) put('palm', X(tx), Y(ty));
    for (const [tx, ty] of [[23, 32], [33, 32], [49, 15], [7, 12]] as [number, number][]) put('rock', X(tx), Y(ty));
    // where Level 4's story happens
    things.push({ id: 'island.pier', x: cx(X(28)), y: bottom(Y(31)), act: 'story', word: '' }); // 4.1
    things.push({ id: 'island.feast', x: cx(X(13)), y: bottom(Y(23)), act: 'story', word: '' }); // 4.2
    things.push({ id: 'island.comedy', x: cx(X(44)), y: bottom(Y(26)), act: 'story', word: '' }); // 4.3
    things.push({ id: 'island.opera', x: cx(X(28)) - 10, y: bottom(Y(13)), act: 'story', word: '' }); // 4.4
    things.push({ id: 'island.door', x: cx(X(35)), y: bottom(Y(11)), act: 'story', word: '' }); // 4.★
    things.push({ id: 'island.stage', x: cx(X(28)) + 10, y: bottom(Y(13)), act: 'story', word: '' }); // Boss 4
  }

  // every signpost out of town too (the car parks, the garden gate, the jungle path)
  for (const d of decos) if (d.key === 'roadsign' && !posts.some((p) => p.x === d.x && p.y === d.y)) posts.push({ x: d.x, y: d.y });
  const lights: World['lights'] = [];
  const keepNpcs = STORY_ONLY ? npcs.filter((n) => STORY_NPCS.has(n.id) || OUTER_PEOPLE.has(n.id)) : npcs;
  const keepThings = STORY_ONLY ? things.filter((t) => STORY_THINGS.has(t.act) || OUTER_THINGS.has(t.act) || t.id === 'inn.portal') : things;

  return {
    lights,
    ground,
    blocked,
    decos,
    tables,
    tableById: new Map(tables.map((t) => [t.id, t])),
    signs,
    npcs: keepNpcs,
    boards,
    posts,
    spawn: { ...DOCK },
    things: keepThings,
  };
}
