// Messages exchanged between the game client and the world server.
// Shared by client/ and server/ so both sides agree on the shapes.

import type { TableMeta, CkState, MemView, ChView, SpyView, LadView, BingoView } from './games';

export type Lang = 'th' | 'en';

/** Game version sent when joining. Bump together with MIN_CLIENT on the server. */
export const CLIENT_VERSION = 4; // 4: the house rules, adults only, reports and server-side blocks

export interface Look {
  skin: number;
  hair: number; // hair style index
  hairColor: number;
  outfit: number;
  extra?: 'apron' | 'chef' | 'farmer';
  /** Bought in the market shop (0 or missing = none). See client/src/shop.ts. */
  hat?: number;
  acc?: number;
  pet?: number;
  /** Vehicle you ride outside town (0 = on foot): 1 bicycle, 2 scooter, 3 tuk-tuk, 4 songthaew. */
  ride?: number;
  /** The character creator (all optional; older characters show the defaults). */
  style?: number; // outfit style: 0 tee, 1 dress, 2 chud thai, 3 overalls, 4 hoodie
  eyes?: number;
  eyeColor?: number;
  brows?: number;
  beard?: number;
}

export interface PlayerInfo {
  id: string; // changes every connection
  pid?: string; // stable per browser (used to remember mutes and blocks)
  name: string;
  look: Look;
  native: Lang;
  country: string;
  x: number;
  y: number;
  dir: number; // 0 down, 1 left, 2 right, 3 up
  moving: boolean;
  table: string | null; // table id when seated
  seat: number;
  muted: boolean;
  voice: boolean; // has turned voice on
  lvl?: number; // game level (XP), shown on the name tag
  /** The story mission they're on (gatesdata.ts id, e.g. "T-0.1"): a buddy from the other gate sees it in their own language. */
  ms?: string;
  /** Looking for a language buddy (the Buddy Lantern): their story stage and the topics they like. */
  buddy?: Buddy | null;
}

/** A player's Buddy Lantern: on while they look for someone who speaks the language they learn. */
export interface Buddy {
  stage: number; // 1-8, how far they are (picks the buddy mission)
  topics: number[]; // indexes into BUDDY_TOPICS (client), at most 3
}

/** One chess game, stored per chess table on the server. */
export interface ChessState {
  moves: string[]; // SAN history, e.g. ["e4", "e5", "Nf3"]
  fen: string; // current position
  last: { from: string; to: string } | null;
  result: '1-0' | '0-1' | '1/2-1/2' | null;
  reason: 'checkmate' | 'resign' | 'stalemate' | 'repetition' | 'insufficient' | 'fifty' | null;
}

export type ChessAction =
  | { action: 'move'; from: string; to: string; promotion?: 'q' | 'r' | 'b' | 'n' }
  | { action: 'resign' }
  | { action: 'new' };

export type ClientMsg =
  | { t: 'join'; name: string; look: Look; native: Lang; country: string; x: number; y: number; dir: number; key?: string; v?: number; lvl?: number; adult?: boolean; ms?: string }
  | { t: 'move'; x: number; y: number; dir: number; moving: boolean }
  | { t: 'sit'; table: string; seat: number }
  | { t: 'stand' }
  | { t: 'status'; muted: boolean; voice: boolean }
  | { t: 'signal'; to: string; data: unknown } // WebRTC voice handshake, relayed to one player
  | { t: 'table'; data: unknown } // table event (conversation card, timer), relayed to the same table
  | ({ t: 'chess'; table: string } & ChessAction)
  | { t: 'emote'; e: number }
  | { t: 'buddy'; buddy: Buddy | null } // light or put out my Buddy Lantern
  | { t: 'bud'; to: string; data: BudData } // a buddy message to one player (wave, high five, mission)
  | { t: 'lvl'; lvl: number } // my level went up
  | { t: 'ms'; ms: string } // my story mission changed
  | { t: 'jar'; pour?: boolean } // the Water Jar: how full is it? (pour: I helped someone, add a drop)
  | { t: 'block'; to: string } // block a player (kept on the server, so a new save can't undo it)
  | { t: 'unblock'; pid: string }
  | { t: 'report'; to: string; r: number } // report a player (REPORT_REASONS index); also blocks them
  | { t: 'look'; look: Look } // changed hat, accessory or pet
  | { t: 'thanks'; to: string } // thank someone after a conversation
  | ({ t: 'kara' } & KaraAction) // the Karaoke Hall's mic, queue and song
  | { t: 'cine'; action: 'play' | 'stop'; video?: { id: string; title: string } } // the Fun Lane cinema
  | ({ t: 'study' } & StudyAction) // the Study Center
  | { t: 'meta'; table: string; meta: Partial<Pick<TableMeta, 'title' | 'game' | 'level' | 'lang'>> & { bot?: boolean } } // host settings
  | PlayMsg;

/** A move in a Board Game Sala game. Which fields matter depends on the game and action:
 *  checkers: move(from,to) resign new · memory: new(pairs) flip(i) · charades: new got(arg=guesser) skip next tick
 *  spy: new done more votenow vote(arg=suspect) · ladders: new roll */
export interface PlayMsg {
  t: 'play';
  table: string;
  action: 'new' | 'move' | 'resign' | 'flip' | 'got' | 'skip' | 'next' | 'tick' | 'done' | 'more' | 'votenow' | 'vote' | 'roll' | 'call' | 'mark';
  from?: number;
  to?: number;
  i?: number;
  arg?: number;
  pairs?: { th: string; en: string }[];
}

/** A Board Game Sala table's current game (checkers or Word Match). */
export type PlayState =
  | { game: 'checkers'; s: CkState }
  | { game: 'memory'; s: MemView }
  | { game: 'charades'; s: ChView }
  | { game: 'spy'; s: SpyView }
  | { game: 'ladders'; s: LadView }
  | { game: 'bingo'; s: BingoView };

/** The Fun Lane cinema: one video everyone inside watches together, in sync. */
export interface CineState {
  video: { id: string; title: string } | null;
  startedAt: number;
  by: string; // who put it on
}

/** The Karaoke Hall: one microphone, a queue, and the song everyone watches in sync. */
export interface KaraState {
  singer: string | null; // player id on the mic (everyone else in the hall is muted)
  singerName: string;
  queue: { id: string; name: string }[];
  video: { id: string; title: string } | null;
  startedAt: number; // server time the song started (ms)
}
export type KaraAction = { action: 'mic' | 'drop' | 'unqueue' | 'stop' } | { action: 'play'; video: { id: string; title: string } };

/** The Study Center: teachers (approved by the owner), their classes and who booked them. */
export type StudyRoomId = 'classA' | 'classB' | 'priv1' | 'priv2' | 'priv3' | 'priv4';
export interface Teacher {
  pid: string;
  name: string;
  bio: string;
  /** what they teach: Thai to English speakers, English to Thai speakers, or both */
  teaches: 'th' | 'en' | 'both';
  status: 'pending' | 'approved';
}
export interface StudyClass {
  id: string;
  teacher: string; // teacher pid
  teacherName: string;
  title: string;
  lang: 'th' | 'en'; // the language taught
  kind: 'group' | 'private';
  start: number; // ms (UTC)
  minutes: number;
  seats: number;
  price: number; // THB per student (payments come later)
  room: StudyRoomId;
  booked: { pid: string; name: string }[];
}
export interface StudyState {
  teachers: Teacher[]; // approved ones (owners also see pending applications)
  classes: StudyClass[];
  boards: Partial<Record<StudyRoomId, string>>;
  owner: boolean; // is the receiver the platform owner?
  me?: Teacher | null; // the receiver's own teacher profile
}
export type StudyAction =
  | { action: 'apply'; bio: string; teaches: Teacher['teaches'] }
  | { action: 'approve' | 'reject'; pid: string }
  | { action: 'create'; title: string; lang: 'th' | 'en'; kind: 'group' | 'private'; start: number; minutes: number; seats: number; price: number }
  | { action: 'remove' | 'book' | 'unbook'; id: string }
  | { action: 'board'; room: StudyRoomId; text: string };

/** What buddies send each other. The server only relays it. */
export type BudData =
  | { k: 'wave' } // "let's meet at the Buddy Board"
  | { k: 'hi5' } // a high five (both within 3 seconds starts a mission)
  | { k: 'plan'; w: string[] } // the mission's words (word ids), sent by whoever leads
  | { k: 'play'; i: number } // play word i aloud on the learner's side
  | { k: 'got'; i: number } // the learner got word i (next round)
  | { k: 'bye' } // left the mission
  | { k: 'tr'; a: number; i: number; j: number } // a Buddy Trial step (trial.ts): action, item, choice
  | { k: 'hu'; a: number; i: number; j: number }; // a treasure-hunt step for two (hunt.ts): action, stop, choice

export type ServerMsg =
  | { t: 'welcome'; id: string; pid?: string; players: PlayerInfo[]; chess: Record<string, ChessState>; metas?: Record<string, TableMeta>; plays?: Record<string, PlayState>; kara?: KaraState; cine?: CineState; now?: number }
  | { t: 'add'; p: PlayerInfo }
  | { t: 'remove'; id: string }
  | { t: 'move'; id: string; x: number; y: number; dir: number; moving: boolean }
  | { t: 'sit'; id: string; table: string; seat: number }
  | { t: 'sitDenied'; table: string; seat: number }
  | { t: 'stand'; id: string }
  | { t: 'status'; id: string; muted: boolean; voice: boolean }
  | { t: 'signal'; from: string; data: unknown }
  | { t: 'table'; from: string; data: unknown }
  | { t: 'chess'; table: string; s: ChessState }
  | { t: 'emote'; id: string; e: number }
  | { t: 'buddy'; id: string; buddy: Buddy | null }
  | { t: 'bud'; from: string; name: string; data: BudData }
  | { t: 'lvl'; id: string; lvl: number }
  | { t: 'ms'; id: string; ms: string }
  | { t: 'jar'; n: number }
  | { t: 'look'; id: string; look: Look }
  | { t: 'thanks'; from: string; name: string }
  | { t: 'kara'; s: KaraState; now: number }
  | { t: 'cine'; s: CineState; now: number }
  | { t: 'study'; s: StudyState }
  | { t: 'studyErr'; e: 'full' | 'noroom' | 'time' | 'notteacher' | 'limit' }
  | { t: 'meta'; table: string; meta: TableMeta | null }
  | { t: 'play'; table: string; state: PlayState | null }
  | { t: 'full' }
  | { t: 'hide'; id: string } // keep this player apart from you (one of you blocked the other)
  | { t: 'notice'; k: 'ban' | 'reported'; until?: number };

/** Why a player is reported (index sent to the server). */
export const REPORT_REASONS = [
  { en: 'Rude or bullying', th: 'หยาบคายหรือรังแก' },
  { en: 'Sexual or flirting', th: 'เรื่องทางเพศหรือจีบ' },
  { en: 'Asked for my contact details', th: 'ขอเบอร์ ไลน์ หรือโซเชียล' },
  { en: 'Hate (race, religion, gender…)', th: 'ดูถูกเชื้อชาติ ศาสนา เพศ ฯลฯ' },
  { en: 'Seems to be under 18', th: 'น่าจะอายุไม่ถึง 18' },
  { en: 'Something else', th: 'อย่างอื่น' },
] as const;
