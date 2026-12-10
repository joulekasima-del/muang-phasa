// Spaced review of the story phrases (docs/research-build-plan.md, Phase 3).
//
// Every phrase you say in a finished mission gets a card. Its first review is on your next
// play day (at least 20 hours later), then about 3, 8, 19 and 40 days after you learned it.
// A miss puts it back to "tomorrow" but never deletes it. Reviews happen in town: the person
// from that mission waves 💭 and asks you, and once a day Khun Thong offers "market chatter".
//
// Each card also climbs a ladder of how it is asked: easy pick → pick from look-alikes →
// listen and pick the meaning → say it. A first-try right answer climbs one step; a miss
// steps down one. Saved on this device.

import { SCRIPT_DATA, gateLine, MISSIONS, type Mission, type Track } from './gatesdata';
import type { NpcId } from './map';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** Days until the next review after passing with this many reviews done: R1 → day 3, R2 → day 8, R3 → day 19, R4 → day 40, then rarely. */
const NEXT_DAYS = [2, 5, 11, 21, 60];
/** A review counts as "a later day" when it is at least this long after the last one. */
export const NEXT_DAY = 20 * HOUR;
/** Reviews come due a few hours early, so playing at a different time of day still counts. */
const EARLY = 4 * HOUR;
/** At most this many reviews in one session; the story always comes first. */
export const SESSION_MAX = 10;

export type Mode = 'pick' | 'lookalike' | 'listen' | 'say';
export const LADDER: Mode[] = ['pick', 'lookalike', 'listen', 'say'];

export interface Card {
  /** Reviews passed in a row (0 = not reviewed yet, or missed last time). */
  box: number;
  /** The highest box ever reached: progress is never lost. */
  best: number;
  /** When it is due. */
  due: number;
  /** The rung on the ladder (index into LADDER). */
  step: number;
  /** When it was last missed (in the story or a review), for the Mai Pen Rai Badge. */
  miss?: number;
  /** Reviews asked, and right first try. */
  n: number;
  ok: number;
}
interface State {
  cards: Record<string, Card>;
  /** The day the market chatter was last offered (yyyy-mm-dd). */
  chatter?: string;
  /** Recall by review number and mode, e.g. "r3:say" → [asked, right], for measuring. */
  stats: Record<string, [number, number]>;
}

const KEY = 'mp.review';
let st: State = load();
let asked = 0; // reviews this session
let dry = false; // the dev check runs without saving

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && typeof s.cards === 'object') return { stats: {}, ...s };
  } catch {
    /* blocked storage */
  }
  return { cards: {}, stats: {} };
}
function save() {
  if (dry) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
}

/** Which mission each line belongs to (the first one it appears in). */
const lineMission = new Map<string, string>();
for (const [mid, m] of Object.entries(SCRIPT_DATA.missions)) for (const id of m.lines) if (!lineMission.has(id)) lineMission.set(id, mid);
const missionById = (id: string): Mission | undefined => [...MISSIONS.en, ...MISSIONS.th].find((m) => m.id === id);
export const missionOf = (lineId: string) => missionById(lineMission.get(lineId) ?? '');

/** Who asks you this phrase in town: the person from its mission, or Khun Thong (for places
 *  like the mirror or the palms). `npcs` = the people standing in the world. */
export function reviewerOf(lineId: string, npcs: Set<string>): NpcId | 'thong' {
  const m = missionOf(lineId);
  const at = m?.steps.find((s) => !s.at.includes('.') && s.at !== 'thong')?.at;
  return at && npcs.has(at) ? (at as NpcId) : 'thong';
}

/** The phrases you say in a mission (one card per phrase, even if it comes back). */
export function sayLines(m: Mission): string[] {
  const seen = new Set<string>();
  return (SCRIPT_DATA.missions[m.id]?.lines ?? []).filter((id) => {
    const l = gateLine(id);
    if (!l?.learn || l.who !== 'you' || seen.has(l.learn)) return false;
    seen.add(l.learn);
    return true;
  });
}

/** A mission is finished: its phrases start their schedule (first review on the next play day).
 *  `missed` = phrases picked wrong in it (line id → when). */
export function learn(m: Mission, missed: Record<string, number>, now = Date.now()) {
  if (m.trial !== undefined) return;
  for (const id of sayLines(m)) {
    if (st.cards[id]) continue;
    st.cards[id] = { box: 0, best: 0, due: now + NEXT_DAY, step: 0, n: 0, ok: 0, ...(missed[id] ? { miss: missed[id] } : {}) };
  }
  save();
}

/** For players who finished missions before reviews existed: give those phrases cards, due now. */
export function catchUp(done: Mission[], missed: Record<string, number>, now = Date.now()) {
  let added = false;
  for (const m of done) {
    if (m.trial !== undefined) continue;
    for (const id of sayLines(m)) {
      if (st.cards[id]) continue;
      st.cards[id] = { box: 0, best: 0, due: now, step: 0, n: 0, ok: 0, ...(missed[id] ? { miss: missed[id] } : {}) };
      added = true;
    }
  }
  if (added) save();
}

/** A phrase was picked wrong (in the story or a replay): back to tomorrow. */
export function missed(id: string, now = Date.now()) {
  const c = st.cards[id];
  if (!c) return;
  c.miss = now;
  c.box = 0;
  c.due = now + NEXT_DAY;
  save();
}

/** Cards due now, on this track: missed ones first, then the most overdue. */
export function due(track: Track, now = Date.now()): string[] {
  const prefix = track === 'en' ? 'E-' : 'T-';
  return Object.entries(st.cards)
    .filter(([id, c]) => c.due - EARLY <= now && (lineMission.get(id) ?? '').startsWith(prefix))
    .sort(([, a], [, b]) => Number(!!b.miss) - Number(!!a.miss) || a.due - b.due)
    .map(([id]) => id);
}
/** How many more reviews fit in this session. */
export const roomLeft = () => Math.max(0, SESSION_MAX - asked);

export const card = (id: string): Card | undefined => st.cards[id];
export const modeOf = (id: string): Mode => LADDER[Math.min(LADDER.length - 1, st.cards[id]?.step ?? 0)];

export interface Graded {
  /** Earned the Mai Pen Rai Badge: a phrase missed on an earlier day, now right first try. */
  maiPenRai: boolean;
  box: number;
}
/** Records a review. `firstTry` = right without a miss. */
export function grade(id: string, firstTry: boolean, mode: Mode, now = Date.now()): Graded {
  const c = st.cards[id];
  if (!c) return { maiPenRai: false, box: 0 };
  asked += 1;
  const r = `r${Math.min(c.box + 1, 5)}:${mode}`;
  const s = (st.stats[r] ??= [0, 0]);
  s[0] += 1;
  c.n += 1;
  let maiPenRai = false;
  if (firstTry) {
    s[1] += 1;
    c.ok += 1;
    if (c.miss && now - c.miss >= NEXT_DAY) {
      maiPenRai = true;
      delete c.miss;
    }
    c.due = now + NEXT_DAYS[Math.min(c.box, NEXT_DAYS.length - 1)] * DAY;
    c.box += 1;
    c.best = Math.max(c.best, c.box);
    c.step = Math.min(LADDER.length - 1, c.step + 1);
  } else {
    c.miss = now;
    c.box = 0;
    c.due = now + NEXT_DAY;
    c.step = Math.max(0, c.step - 1);
  }
  save();
  return { maiPenRai, box: c.box };
}

/** The daily market chatter: offered once a day when enough is due. */
export function chatterToday(track: Track, now = Date.now()): string[] {
  const day = new Date(now).toISOString().slice(0, 10);
  if (st.chatter === day) return [];
  const list = due(track, now).slice(0, Math.min(8, roomLeft()));
  return list.length >= 2 ? list : [];
}
export function chatterOffered(now = Date.now()) {
  st.chatter = new Date(now).toISOString().slice(0, 10);
  save();
}

/** For measuring (Phase 4) and the dev check: recall by review number and mode. */
export const reviewStats = () => ({ ...st.stats });

/** Dev check: a phrase passed on day 0 and then on every due day is due on days 1, 3, 8, 19, 40. */
export function checkSchedule(): number[] {
  const keep = st;
  const keepAsked = asked;
  dry = true;
  st = { cards: {}, stats: {} };
  const t0 = Date.UTC(2026, 0, 1, 9);
  const id = '__test';
  st.cards[id] = { box: 0, best: 0, due: t0 + NEXT_DAY, step: 0, n: 0, ok: 0 };
  const days: number[] = [];
  for (let i = 0; i < 5; i++) {
    // the first day on which it shows as due (playing at 9:00 each day)
    let d = 0;
    while (st.cards[id].due - EARLY > t0 + d * DAY) d++;
    days.push(d);
    grade(id, true, 'pick', t0 + d * DAY);
  }
  st = keep;
  asked = keepAsked;
  dry = false;
  return days;
}
