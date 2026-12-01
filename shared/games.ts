// Board Game Sala: table settings and the rules for checkers and Word Match.
// Pure functions, shared by the server (which decides) and the client (which shows hints).

/** Games at Board Game Sala tables (chess lives at the Chess Pavilion). */
export type GameId = 'free' | 'checkers' | 'memory';

export interface TableMeta {
  title: string;
  game: GameId;
  level: 0 | 1 | 2 | 3; // 0 = all levels
  lang: 'both' | 'th' | 'en';
  host: string; // host's public id
  hostName: string;
}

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
