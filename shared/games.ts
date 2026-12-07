import { WORDS, SPY_PAIRS, type Word } from './words.ts';

// Board Game Sala: table settings and the rules for every game at the sala.
// Pure functions, shared by the server (which decides) and the client (which shows hints).

/** Games at Board Game Sala tables (chess lives at the Chess Pavilion). */
export type GameId = 'free' | 'checkers' | 'memory' | 'charades' | 'spy' | 'ladders' | 'chess' | 'bingo';

export interface TableMeta {
  title: string;
  game: GameId;
  level: 0 | 1 | 2 | 3; // 0 = all levels
  lang: 'both' | 'th' | 'en';
  host: string; // host's public id
  hostName: string;
  /** The seat Khun Thong plays in (practice when nobody else is around), or null. */
  bot?: number | null;
}

/** Games Khun Thong can play. */
export const BOT_GAMES: GameId[] = ['checkers', 'chess', 'memory', 'ladders', 'bingo'];

// ---------------- Checkers (American rules: 8x8, men move forward, kings both ways,
// captures are compulsory and continue as multi-jumps; reaching the far row crowns and ends the move)

export type CkPiece = '.' | 'r' | 'R' | 'b' | 'B'; // r = red (seat 0, moves up), b = black (seat 1, moves down)
export interface CkState {
  board: string; // 64 chars, index = row * 8 + col, row 0 at the top
  turn: 'r' | 'b';
  mustFrom: number | null; // in the middle of a multi-jump
  last: [number, number] | null;
  result: 'r' | 'b' | null;
  reason: 'nomoves' | 'resign' | null;
  moves: number;
}
export interface CkMove {
  from: number;
  to: number;
  cap: number | null;
}

export function ckNew(): CkState {
  let b = '';
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 1;
      b += !dark ? '.' : r < 3 ? 'b' : r > 4 ? 'r' : '.';
    }
  return { board: b, turn: 'r', mustFrom: null, last: null, result: null, reason: null, moves: 0 };
}

const owner = (p: string) => (p === 'r' || p === 'R' ? 'r' : p === 'b' || p === 'B' ? 'b' : null);
const isKing = (p: string) => p === 'R' || p === 'B';

function pieceMoves(board: string, i: number): CkMove[] {
  const p = board[i];
  const me = owner(p);
  if (!me) return [];
  const r = Math.floor(i / 8),
    c = i % 8;
  const dirs = isKing(p) ? [-1, 1] : me === 'r' ? [-1] : [1];
  const out: CkMove[] = [];
  for (const dr of dirs)
    for (const dc of [-1, 1]) {
      const r1 = r + dr,
        c1 = c + dc;
      if (r1 < 0 || r1 > 7 || c1 < 0 || c1 > 7) continue;
      const j = r1 * 8 + c1;
      if (board[j] === '.') out.push({ from: i, to: j, cap: null });
      else if (owner(board[j]) && owner(board[j]) !== me) {
        const r2 = r + 2 * dr,
          c2 = c + 2 * dc;
        if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue;
        const k = r2 * 8 + c2;
        if (board[k] === '.') out.push({ from: i, to: k, cap: j });
      }
    }
  return out;
}

/** Legal moves for the player whose turn it is (captures are compulsory). */
export function ckMoves(st: CkState): CkMove[] {
  if (st.result) return [];
  let all: CkMove[] = [];
  if (st.mustFrom !== null) return pieceMoves(st.board, st.mustFrom).filter((m) => m.cap !== null);
  for (let i = 0; i < 64; i++) if (owner(st.board[i]) === st.turn) all = all.concat(pieceMoves(st.board, i));
  const caps = all.filter((m) => m.cap !== null);
  return caps.length ? caps : all;
}

/** Returns the new state, or null if the move isn't legal. */
export function ckApply(st: CkState, from: number, to: number): CkState | null {
  const mv = ckMoves(st).find((m) => m.from === from && m.to === to);
  if (!mv) return null;
  const b = st.board.split('');
  let piece = b[from];
  b[from] = '.';
  if (mv.cap !== null) b[mv.cap] = '.';
  const row = Math.floor(to / 8);
  let crowned = false;
  if (piece === 'r' && row === 0) (piece = 'R'), (crowned = true);
  if (piece === 'b' && row === 7) (piece = 'B'), (crowned = true);
  b[to] = piece;
  const board = b.join('');
  let next: CkState = { ...st, board, last: [from, to], moves: st.moves + 1, mustFrom: null };
  // keep jumping with the same piece if possible (unless it was just crowned)
  if (mv.cap !== null && !crowned && pieceMoves(board, to).some((m) => m.cap !== null)) {
    next.mustFrom = to;
    return next;
  }
  next.turn = st.turn === 'r' ? 'b' : 'r';
  if (ckMoves(next).length === 0) next = { ...next, result: st.turn, reason: 'nomoves' };
  return next;
}

// ---------------- Word Match (memory): find the Thai card and its English partner.

export interface MemCard {
  pair: number;
  lang: 'th' | 'en';
  text: string;
}
/** What everyone is allowed to see (face-down cards are null). */
export interface MemView {
  cards: (MemCard | null)[];
  matched: number[]; // seat that matched each card, or -1
  flipped: number[];
  scores: number[]; // per seat 0..3
  turn: number; // seat whose turn it is
  done: boolean;
}
export interface MemState extends Omit<MemView, 'cards'> {
  deck: MemCard[];
  clearNext: boolean; // the two mismatched cards stay up until the next flip
}

export function memNew(pairs: { th: string; en: string }[], firstSeat: number): MemState {
  const deck: MemCard[] = [];
  pairs.forEach((p, i) => {
    deck.push({ pair: i, lang: 'th', text: p.th });
    deck.push({ pair: i, lang: 'en', text: p.en });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return { deck, matched: deck.map(() => -1), flipped: [], scores: [0, 0, 0, 0], turn: firstSeat, done: false, clearNext: false };
}

export function memView(s: MemState): MemView {
  return {
    cards: s.deck.map((c, i) => (s.matched[i] >= 0 || s.flipped.includes(i) ? c : null)),
    matched: s.matched,
    flipped: s.flipped,
    scores: s.scores,
    turn: s.turn,
    done: s.done,
  };
}

/** seats = occupied seats at the table (ascending). Returns new state or null if not allowed. */
export function memFlip(s: MemState, seat: number, i: number, seats: number[]): MemState | null {
  if (s.done || !seats.length) return null;
  if (!seats.includes(s.turn)) s = { ...s, turn: seats[0], flipped: [], clearNext: false };
  if (seat !== s.turn || i < 0 || i >= s.deck.length || s.matched[i] >= 0) return null;
  let flipped = s.clearNext ? [] : [...s.flipped];
  if (flipped.includes(i)) return null;
  flipped.push(i);
  const next: MemState = { ...s, flipped, clearNext: false, matched: [...s.matched], scores: [...s.scores] };
  if (flipped.length === 2) {
    const [a, b] = flipped.map((k) => s.deck[k]);
    if (a.pair === b.pair) {
      next.matched[flipped[0]] = seat;
      next.matched[flipped[1]] = seat;
      next.scores[seat]++;
      next.flipped = [];
      next.done = next.matched.every((m) => m >= 0);
    } else {
      next.clearNext = true; // show the mistake, then pass the turn
      const pos = seats.indexOf(seat);
      next.turn = seats[(pos + 1) % seats.length];
    }
  }
  return next;
}

// ---------------- Helpers

const rnd = (n: number) => Math.floor(Math.random() * n);
/** The next seat after `seat` among `seats` (seats sorted ascending). */
function nextSeat(seats: number[], seat: number) {
  const after = seats.filter((s) => s > seat);
  return after.length ? after[0] : seats[0];
}

// ---------------- Charades (ใบ้คำ): describe the secret word without saying it

export const CHARADES_MS = 60_000;
export interface ChState {
  phase: 'round' | 'between';
  describer: number;
  word: number; // index into WORDS (secret, describer only)
  endAt: number;
  scores: number[];
  round: number;
  got: number; // words guessed this round
  lastWord: number | null; // revealed when the round ends
  used: number[];
}
export interface ChView {
  phase: 'round' | 'between';
  describer: number;
  left: number; // ms left in the round
  scores: number[];
  round: number;
  got: number;
  lastWord: Word | null;
  word?: Word; // only for the describer
}

function chPick(used: number[]) {
  const free = WORDS.map((_, i) => i).filter((i) => !used.includes(i));
  const pool = free.length ? free : WORDS.map((_, i) => i);
  return pool[rnd(pool.length)];
}

export function chNew(seats: number[], now: number): ChState {
  const word = chPick([]);
  return { phase: 'round', describer: seats[0] ?? 0, word, endAt: now + CHARADES_MS, scores: [0, 0, 0, 0], round: 1, got: 0, lastWord: null, used: [word] };
}

/** Round over? (time runs out on its own; the server notices on the next action or view) */
function chTick(s: ChState, now: number): ChState {
  return s.phase === 'round' && now > s.endAt ? { ...s, phase: 'between', lastWord: s.word } : s;
}

export function chAction(s0: ChState, action: string, seat: number, seats: number[], now: number, arg?: number): ChState | null {
  const s = chTick(s0, now);
  if (action === 'got' || action === 'skip') {
    if (s.phase !== 'round' || seat !== s.describer) return null;
    const next = { ...s, scores: [...s.scores] };
    if (action === 'got') {
      if (arg === undefined || arg === seat || !seats.includes(arg)) return null;
      next.scores[seat]++;
      next.scores[arg]++;
      next.got++;
    }
    next.lastWord = s.word;
    next.word = chPick(s.used);
    next.used = [...s.used, next.word];
    return next;
  }
  if (action === 'next') {
    if (s.phase !== 'between' || !seats.length) return null;
    const word = chPick(s.used);
    return { ...s, phase: 'round', describer: nextSeat(seats, s.describer), word, used: [...s.used, word], endAt: now + CHARADES_MS, round: s.round + 1, got: 0, lastWord: null };
  }
  return null;
}

export function chView(s0: ChState, seat: number, now: number): ChView {
  const s = chTick(s0, now);
  return {
    phase: s.phase,
    describer: s.describer,
    left: Math.max(0, s.endAt - now),
    scores: s.scores,
    round: s.round,
    got: s.got,
    lastWord: s.lastWord !== null ? WORDS[s.lastWord] : null,
    word: seat === s.describer && s.phase === 'round' ? WORDS[s.word] : undefined,
  };
}

// ---------------- Spot the Spy (ใครคือสายลับ): everyone has the same word except the spy

export interface SpyState {
  phase: 'describe' | 'decide' | 'vote' | 'reveal';
  pair: number;
  spy: number; // seat
  players: number[]; // seats in this game
  speaker: number; // seat whose turn it is to describe
  round: number;
  votes: Record<number, number>; // voter seat -> suspect seat
  votedOut: number | null;
  scores: number[];
}
export interface SpyView {
  phase: SpyState['phase'];
  players: number[];
  speaker: number;
  round: number;
  voted: number[]; // who has voted (not who they chose, until the reveal)
  scores: number[];
  myWord?: Word; // your secret word
  reveal?: { spy: number; common: Word; spyWord: Word; votedOut: number | null; caught: boolean; votes: Record<number, number> };
}

export const SPY_MIN_PLAYERS = 3;

export function spyNew(seats: number[], scores?: number[]): SpyState | null {
  if (seats.length < SPY_MIN_PLAYERS) return null;
  return { phase: 'describe', pair: rnd(SPY_PAIRS.length), spy: seats[rnd(seats.length)], players: [...seats], speaker: seats[0], round: 1, votes: {}, votedOut: null, scores: scores ?? [0, 0, 0, 0] };
}

export function spyAction(s: SpyState, action: string, seat: number, seats: number[], arg?: number): SpyState | null {
  const here = s.players.filter((p) => seats.includes(p)); // players still at the table
  if (!here.includes(seat)) return null;
  if (action === 'done') {
    if (s.phase !== 'describe' || seat !== s.speaker) return null;
    const later = here.filter((p) => p > seat);
    return later.length ? { ...s, speaker: later[0] } : { ...s, phase: 'decide' };
  }
  if (action === 'more') {
    if (s.phase !== 'decide') return null;
    return { ...s, phase: 'describe', speaker: here[0], round: s.round + 1 };
  }
  if (action === 'votenow') {
    if (s.phase !== 'decide') return null;
    return { ...s, phase: 'vote', votes: {} };
  }
  if (action === 'vote') {
    if (s.phase !== 'vote' || arg === undefined || arg === seat || !here.includes(arg)) return null;
    const votes = { ...s.votes, [seat]: arg };
    if (!here.every((p) => votes[p] !== undefined)) return { ...s, votes };
    // everyone voted: whoever has the most votes is out (a tie lets the spy escape)
    const count = new Map<number, number>();
    for (const p of here) count.set(votes[p], (count.get(votes[p]) ?? 0) + 1);
    const best = Math.max(...count.values());
    const top = [...count.entries()].filter(([, c]) => c === best).map(([p]) => p);
    const votedOut = top.length === 1 ? top[0] : null;
    const caught = votedOut === s.spy;
    const scores = [...s.scores];
    if (caught) for (const p of here) if (p !== s.spy) scores[p]++;
    if (!caught) scores[s.spy] += 2;
    return { ...s, phase: 'reveal', votes, votedOut, scores };
  }
  return null;
}

export function spyView(s: SpyState, seat: number): SpyView {
  const pair = SPY_PAIRS[s.pair];
  const inGame = s.players.includes(seat);
  return {
    phase: s.phase,
    players: s.players,
    speaker: s.speaker,
    round: s.round,
    voted: Object.keys(s.votes).map(Number),
    scores: s.scores,
    myWord: inGame && s.phase !== 'reveal' ? (seat === s.spy ? pair.b : pair.a) : undefined,
    reveal: s.phase === 'reveal' ? { spy: s.spy, common: pair.a, spyWord: pair.b, votedOut: s.votedOut, caught: s.votedOut === s.spy, votes: s.votes } : undefined,
  };
}

// ---------------- Snakes & Ladders (บันไดงู)

export const LADDERS: Record<number, number> = { 1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100 };
export const SNAKES: Record<number, number> = { 16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78 };
export const STARS = [7, 18, 33, 45, 58, 69, 77, 89]; // say-it-aloud challenge squares

export interface LadView {
  players: number[];
  pos: number[]; // per seat, 0 = not started
  turn: number;
  last: { seat: number; roll: number; from: number; to: number; event: 'ladder' | 'snake' | 'star' | null } | null;
  challenge: Word | null;
  winner: number; // seat or -1
}

export function ladNew(seats: number[]): LadView | null {
  if (!seats.length) return null;
  return { players: [...seats], pos: [0, 0, 0, 0], turn: seats[0], last: null, challenge: null, winner: -1 };
}

export function ladRoll(s: LadView, seat: number, seats: number[], roll = 1 + rnd(6)): LadView | null {
  const here = s.players.filter((p) => seats.includes(p));
  if (s.winner >= 0 || !here.length) return null;
  const turn = here.includes(s.turn) ? s.turn : here[0];
  if (seat !== turn) return null;
  const from = s.pos[seat];
  let to = from + roll;
  if (to > 100) to = 100 - (to - 100); // bounce back from the end
  let event: 'ladder' | 'snake' | 'star' | null = null;
  let challenge: Word | null = null;
  if (LADDERS[to]) (to = LADDERS[to]), (event = 'ladder');
  else if (SNAKES[to]) (to = SNAKES[to]), (event = 'snake');
  else if (STARS.includes(to)) (event = 'star'), (challenge = WORDS[rnd(WORDS.length)]);
  const pos = [...s.pos];
  pos[seat] = to;
  return { ...s, pos, last: { seat, roll, from, to, event }, challenge, winner: to === 100 ? seat : -1, turn: nextSeat(here, seat) };
}

// ---------------- Word Bingo: a 4x4 card of words each; a word is called, mark it; a full line wins

export const BINGO_SIZE = 4;
export interface BingoView {
  players: number[];
  cards: number[][]; // per seat 0..3: 16 indexes into WORDS ([] = not playing)
  marks: boolean[][];
  called: number[]; // indexes into WORDS, in the order they were called
  pool: number[]; // the words that can be called
  winner: number; // seat or -1
}

export function bgNew(seats: number[]): BingoView | null {
  if (!seats.length) return null;
  const n = BINGO_SIZE * BINGO_SIZE;
  const pool = shuffle(WORDS.map((_, i) => i)).slice(0, n + 8);
  const cards = [0, 1, 2, 3].map((seat) => (seats.includes(seat) ? shuffle(pool).slice(0, n) : []));
  return { players: [...seats], cards, marks: cards.map((c) => c.map(() => false)), called: [], pool, winner: -1 };
}

/** Calls the next word. */
export function bgCall(s: BingoView): BingoView | null {
  if (s.winner >= 0) return null;
  const left = s.pool.filter((w) => !s.called.includes(w));
  if (!left.length) return null;
  return { ...s, called: [...s.called, left[rnd(left.length)]] };
}

/** Marks a called word on a player's card; a full row, column or diagonal wins. */
export function bgMark(s: BingoView, seat: number, i: number): BingoView | null {
  const card = s.cards[seat];
  if (s.winner >= 0 || !card?.length || i < 0 || i >= card.length || s.marks[seat][i] || !s.called.includes(card[i])) return null;
  const marks = s.marks.map((m) => [...m]);
  marks[seat][i] = true;
  return { ...s, marks, winner: bgLine(marks[seat]) ? seat : -1 };
}

export function bgLine(m: boolean[]) {
  const N = BINGO_SIZE;
  const at = (r: number, c: number) => m[r * N + c];
  for (let k = 0; k < N; k++) {
    if ([...Array(N).keys()].every((c) => at(k, c))) return true;
    if ([...Array(N).keys()].every((r) => at(r, k))) return true;
  }
  return [...Array(N).keys()].every((k) => at(k, k)) || [...Array(N).keys()].every((k) => at(k, N - 1 - k));
}

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
