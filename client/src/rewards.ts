// Coins, XP levels and the daily streak ("make effort count").
//
//  - Coins 🪙: earned by quests, games, conversations and learning. Spent later (shop, classes).
//  - XP and levels: every bit of practice moves the bar; your level shows on your name tag.
//  - Streak 🔥: practise on consecutive days. One missed day a week is forgiven (a "freeze").
//
// Saved in this browser for now (cosmetic only). When coins can pay for classes they
// must move to the server with Google login (see docs/IDEAS.md).

import { bus } from './app';

export type Reason =
  | 'quest' // a daily quest finished
  | 'talk' // a minute of real conversation (voice)
  | 'npc' // finished a talk with Auntie Noi, Chef Ken or Auntie Lamai
  | 'game' // a move or turn in a board game or chess
  | 'listen' // 🔊 a phrase
  | 'speak' // said a phrase out loud and the game heard it (🎤)
  | 'review' // a flashcard
  | 'word' // found a ✨ word in town
  | 'solo' // finished a solo game (harvest, fishing, photos, road trip)
  | 'save' // a phrase saved to the notebook
  | 'sign' // read a sign
  | 'story' // a step of a story quest
  | 'visitor' // helped a lost traveller
  | 'thanks' // a thank-you after a conversation (both people)
  | 'buddy' // finished a buddy mission with another player
  | 'streak' // first practice of the day
  | 'level'; // level-up bonus

/** What each action gives, and how much of it counts per day (so it rewards effort, not grinding). */
const TABLE: Record<Reason, { coins: number; xp: number; dailyCoins: number; dailyXp: number }> = {
  quest: { coins: 20, xp: 30, dailyCoins: 999, dailyXp: 999 },
  talk: { coins: 3, xp: 8, dailyCoins: 180, dailyXp: 480 }, // up to 60 minutes a day
  npc: { coins: 10, xp: 20, dailyCoins: 60, dailyXp: 120 },
  game: { coins: 1, xp: 3, dailyCoins: 40, dailyXp: 120 },
  listen: { coins: 0, xp: 2, dailyCoins: 0, dailyXp: 40 },
  speak: { coins: 2, xp: 6, dailyCoins: 40, dailyXp: 150 },
  review: { coins: 1, xp: 4, dailyCoins: 30, dailyXp: 120 },
  word: { coins: 3, xp: 8, dailyCoins: 90, dailyXp: 240 },
  solo: { coins: 10, xp: 15, dailyCoins: 200, dailyXp: 300 },
  save: { coins: 0, xp: 3, dailyCoins: 0, dailyXp: 30 },
  sign: { coins: 1, xp: 3, dailyCoins: 10, dailyXp: 30 },
  story: { coins: 15, xp: 25, dailyCoins: 999, dailyXp: 999 },
  visitor: { coins: 15, xp: 20, dailyCoins: 60, dailyXp: 80 },
  thanks: { coins: 10, xp: 10, dailyCoins: 50, dailyXp: 50 },
  buddy: { coins: 30, xp: 40, dailyCoins: 150, dailyXp: 200 },
  streak: { coins: 0, xp: 0, dailyCoins: 999, dailyXp: 999 },
  level: { coins: 0, xp: 0, dailyCoins: 999, dailyXp: 999 },
};

interface State {
  coins: number;
  xp: number;
  streak: number;
  last: string; // last day you practised (YYYY-MM-DD, local time)
  best: number;
  freezeWeek: string; // the week a freeze was last used
  day: string; // today's caps are counted for this day
  today: Partial<Record<Reason, { coins: number; xp: number }>>;
  talkSec: number; // talking seconds not yet turned into a reward minute
  talkToday: number; // minutes rewarded today
  owned?: string[]; // shop items, e.g. "hat:1", "pet:3"
}

const KEY = 'mp.rewards';
const pad = (n: number) => String(n).padStart(2, '0');
const dayStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
/** Monday of the week, as a day string. */
function weekOf(day: string) {
  const d = new Date(day + 'T12:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayStr(d);
}

function load(): State {
  let s: State | null = null;
  try {
    s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    /* blocked storage: start fresh */
  }
  if (!s) {
    // Stars from the old quests become coins (10 each), so nobody loses progress.
    let stars = 0;
    try {
      stars = JSON.parse(localStorage.getItem('mp.quests') ?? '{}')?.stars ?? 0;
    } catch {
      /* ignore */
    }
    s = { coins: stars * 10, xp: stars * 15, streak: 0, last: '', best: 0, freezeWeek: '', day: '', today: {}, talkSec: 0, talkToday: 0 };
  }
  if (s.day !== dayStr()) {
    s.day = dayStr();
    s.today = {};
    s.talkToday = 0;
  }
  return s;
}
let st = load();
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
}

// ---------- levels ----------

/** XP needed to go from `level` to the next: 60, 90, 120, … (a little more each time). */
export const xpForNext = (level: number) => 60 + (level - 1) * 30;

export function levelOf(xp: number) {
  let level = 1;
  let left = xp;
  while (left >= xpForNext(level) && level < 99) {
    left -= xpForNext(level);
    level++;
  }
  return { level, into: left, need: xpForNext(level) };
}

/** A name for each stretch of levels, used on the level-up screen. */
export function rankOf(level: number) {
  if (level >= 20) return { icon: '🏮', en: 'Lantern Keeper', th: 'ผู้ดูแลโคมไฟ' };
  if (level >= 12) return { icon: '🌳', en: 'Town Regular', th: 'ขาประจำของเมือง' };
  if (level >= 6) return { icon: '🌿', en: 'Friendly Neighbour', th: 'เพื่อนบ้านใจดี' };
  if (level >= 3) return { icon: '🌱', en: 'New Neighbour', th: 'เพื่อนบ้านใหม่' };
  return { icon: '🧳', en: 'Visitor', th: 'ผู้มาเยือน' };
}

// ---------- reading ----------

export function stats() {
  const lv = levelOf(st.xp);
  // A streak only counts if you practised today or yesterday (or the gap can still be forgiven).
  const gap = st.last ? daysBetween(st.last, dayStr()) : 99;
  const alive = gap <= 1 || (gap === 2 && st.freezeWeek !== weekOf(dayStr()));
  return {
    coins: st.coins,
    xp: st.xp,
    ...lv,
    streak: alive ? st.streak : 0,
    best: st.best,
    practisedToday: st.last === dayStr(),
    freezeUsedThisWeek: st.freezeWeek === weekOf(dayStr()),
    talkToday: st.talkToday,
  };
}

// ---------- earning ----------

export interface RewardEvent {
  reason: Reason;
  coins: number;
  xp: number;
}

/** Gives the reward for an action (within today's limit for it) and celebrates. */
export function earn(reason: Reason, times = 1, extra?: { coins?: number; xp?: number }) {
  if (st.day !== dayStr()) st = load();
  touchStreak();
  const rule = TABLE[reason];
  const used = (st.today[reason] ??= { coins: 0, xp: 0 });
  const coins = Math.max(0, Math.min((extra?.coins ?? rule.coins) * times, rule.dailyCoins - used.coins));
  const xp = Math.max(0, Math.min((extra?.xp ?? rule.xp) * times, rule.dailyXp - used.xp));
  if (!coins && !xp) return;
  used.coins += coins;
  used.xp += xp;
  const before = levelOf(st.xp).level;
  st.coins += coins;
  st.xp += xp;
  save();
  bus.emit('reward', { reason, coins, xp } satisfies RewardEvent);
  const after = levelOf(st.xp).level;
  if (after > before) {
    const bonus = 25 * after;
    st.coins += bonus;
    save();
    bus.emit('levelUp', { level: after, bonus, rank: rankOf(after), newRank: rankOf(after).en !== rankOf(before).en });
  }
}

/** The first practice of each day keeps the streak going (and pays a small bonus). */
function touchStreak() {
  const today = dayStr();
  if (st.last === today) return;
  const gap = st.last ? daysBetween(st.last, today) : 99;
  let froze = false;
  if (gap === 1) st.streak += 1;
  else if (gap === 2 && st.freezeWeek !== weekOf(today)) {
    st.streak += 1; // one missed day a week is forgiven
    st.freezeWeek = weekOf(today);
    froze = true;
  } else st.streak = 1;
  st.last = today;
  st.best = Math.max(st.best, st.streak);
  const bonus = 5 * Math.min(st.streak, 7);
  st.coins += bonus;
  save();
  bus.emit('streak', { streak: st.streak, bonus, froze });
}

// ---------- shop ----------

export const owns = (item: string) => (st.owned ?? []).includes(item);

/** Buys an item if there are enough coins. */
export function buy(item: string, price: number): boolean {
  if (owns(item)) return true;
  if (st.coins < price) return false;
  st.coins -= price;
  (st.owned ??= []).push(item);
  save();
  bus.emit('spent', { item, price });
  return true;
}

/** Pays coins for something used up (an errand's shopping). */
export function spend(price: number): boolean {
  if (st.coins < price) return false;
  st.coins -= price;
  save();
  bus.emit('spent', { item: '', price });
  return true;
}

/** Gives an item for free (story rewards). */
export function grant(item: string) {
  if (owns(item)) return;
  (st.owned ??= []).push(item);
  save();
}

/** Bonus coins outside the daily table (e.g. a finished phrase collection). */
export function bonus(coins: number) {
  st.coins += coins;
  save();
  bus.emit('reward', { reason: 'level', coins, xp: 0 } satisfies RewardEvent);
}

// ---------- conversation time ----------

/**
 * Call once a second with whether a real conversation is happening right now
 * (voice on, connected to someone, and somebody speaking). Every full minute pays.
 */
export function talkTick(talking: boolean) {
  if (!talking) return;
  if (st.day !== dayStr()) st = load();
  st.talkSec += 1;
  if (st.talkSec >= 60) {
    st.talkSec = 0;
    st.talkToday += 1;
    earn('talk');
  } else if (st.talkSec % 10 === 0) save();
}
