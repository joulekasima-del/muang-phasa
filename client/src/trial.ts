// Buddy Trials (docs/two-gates-scripts.md, Part E): each level ends with a trial that two
// players from different gates pass together, and only then does the next level open.
//
// The trick of every round: the player who knows the answer is never the one who has to say
// it. The Thai speaker holds the Thai, the English speaker holds the English.
//
// - Round 1 · Half a Message: one player reads a scroll in their own language (🔊 or voice
//   chat); the other picks what they heard, in the language they're learning; the reader judges.
// - Round 2 · Thunder Relay: turns, each in the language you're learning; only the player whose
//   turn it is sees the cue, the other is the coach and judges.
// - Round 3 · Two Halves: each builds their half of a sentence from tiles; both must be right.
// - Finale · Say It Together: both press at once, and the bridge span rises.
//
// Both players run the same trial: it is built from the same seed, and every step one of them
// takes is sent to the other ('tr' buddy messages, only relayed by the server). With no buddy,
// Khun Thong plays the other side (no Teach Stars).

import { bus, type App } from './app';
import type { PlayerInfo } from '../../shared/protocol';
import { teachWords, addTeachStar, COUNTRY_TH, MISSIONS, type TeachWord } from './gatesdata';
import { chapterNow, missionDone, missions } from './chapters';
import { GateStage } from './gatescenes';
import { speak } from './speech';
import { gendered, type VoiceG } from './audiokey';
import { earn } from './rewards';
import { esc } from './util';
import { enKaraHtml } from './thai';
import { FINALES, IDIOMS_EN, IDIOMS_TH, NUMBERS, ORDERS_EN, ORDERS_TH, RUSH_EN, RUSH_TH, STORY_EN, STORY_TH, type Word } from './trialwords';

type Bi = { en: string; th: string };
type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
type Toast = (html: string, ms?: number, buttons?: { label: string; onClick: () => void }[]) => void;
type Lang = 'th' | 'en';
/** The missions of a level, as places in the list: its first mission up to the one before its trial. */
function levelSpan(lv: number): [number, number] {
  const ids = MISSIONS.en.map((m) => m.id);
  const first = ids.findIndex((id) => id.startsWith(`E-${lv}.`));
  const boss = ids.findIndex((id) => id === `E-Boss${lv}`);
  return [first, boss - 1];
}

interface Level {
  title: Bi;
  pic: 'bridge' | 'boats' | 'tuktuk' | 'bell' | 'opera';
  /** Missions whose phrases the scrolls use (by index in MISSIONS). */
  from: [number, number];
  relay: (actor: Lang) => Word[];
  halves: (me: Me) => { tiles: { t: string; rom?: string }[]; ask: Bi };
  finale: Record<Lang, Word>;
  /** What comes just before the finale (default: say it together). */
  finaleAsk?: Bi;
  open: Bi;
}
interface Me {
  name: string;
  country: string;
  g?: VoiceG; // unknown for a buddy: both forms are shown
  native: Lang;
}
const polite = (g?: VoiceG) => (g === 'm' ? { t: 'ครับ', rom: 'khráp' } : g === 'f' ? { t: 'ค่ะ', rom: 'khâ' } : { t: 'ครับ / ค่ะ', rom: 'khráp / khâ' });
const pronoun = (g?: VoiceG) => (g === 'm' ? { t: 'ผม', rom: 'phǒm' } : g === 'f' ? { t: 'ฉัน', rom: 'chǎn' } : { t: 'ผม / ฉัน', rom: 'phǒm / chǎn' });

export const LEVELS: Record<number, Level> = {
  0: {
    title: { en: "Buddy Trial · Phaya Naga's Doorbell", th: 'บททดสอบคู่หู · กริ่งประตูพญานาคา' },
    pic: 'bridge',
    from: levelSpan(0),
    relay: () => NUMBERS,
    halves: (me) => {
      const c = COUNTRY_TH[me.country];
      return me.native === 'en'
        ? {
            ask: { en: 'Phaya Naga: “Who are you, and where are you from? In THAI.”', th: 'พญานาคา: “เจ้าเป็นใคร มาจากไหน บอกเป็นภาษาไทย”' },
            tiles: [
              pronoun(me.g),
              { t: 'ชื่อ', rom: 'chûe' },
              { t: me.name },
              { t: 'มาจาก', rom: 'maa jàak' },
              { t: c?.[0] ?? 'ต่างประเทศ', rom: c?.[1] ?? 'dtàang-bprà-thêet' },
            ],
          }
        : {
            ask: { en: 'Phaya Naga: “Who are you, and where are you from? In ENGLISH.”', th: 'พญานาคา: “เจ้าเป็นใคร มาจากไหน บอกเป็นภาษาอังกฤษ”' },
            tiles: [{ t: 'My' }, { t: 'name' }, { t: 'is' }, { t: `${me.name}.` }, { t: "I'm" }, { t: 'from' }, { t: `${me.country && me.country !== 'Other' ? me.country : 'Thailand'}.` }],
          };
    },
    finale: FINALES[0],
    open: { en: 'ONE of you rang. TWO of you came. …Fine. Let’s see if you can actually HELP each other.', th: 'คนเดียวสั่นกริ่ง สองคนมาถึง …ก็ได้ ลองดูซิว่าช่วยกันได้จริงไหม' },
  },
  1: {
    title: { en: 'Buddy Trial · The Great Lunch Rush', th: 'บททดสอบคู่หู · ศึกมื้อเที่ยง' },
    pic: 'boats',
    from: levelSpan(1),
    relay: (actor) => (actor === 'en' ? ORDERS_TH : ORDERS_EN),
    halves: (me) =>
      me.native === 'en'
        ? {
            ask: { en: 'Auntie Ghost Jum: “One pad thai, not spicy. Order it in THAI.”', th: 'ป้าผีจุ๋ม: “ผัดไทยหนึ่งจาน ไม่เผ็ด สั่งเป็นภาษาไทยนะ”' },
            tiles: [
              { t: 'ขอ', rom: 'khǒr' },
              { t: 'ผัดไทย', rom: 'phàt-thai' },
              { t: 'หนึ่ง', rom: 'nùeng' },
              { t: 'จาน', rom: 'jaan' },
              { t: 'ไม่', rom: 'mâi' },
              { t: 'เผ็ด', rom: 'phèt' },
              polite(me.g),
            ],
          }
        : {
            ask: { en: 'Auntie Ghost Taew: “An orange juice, darling. Order it in ENGLISH.”', th: 'ป้าผีแต๋ว: “น้ำส้มหนึ่งแก้วจ้ะ สั่งเป็นภาษาอังกฤษนะ”' },
            tiles: [{ t: "I'd" }, { t: 'like' }, { t: 'an' }, { t: 'orange' }, { t: 'juice,' }, { t: 'please.' }],
          },
    finale: FINALES[1],
    open: { en: 'Twenty ghosts, all hungry, all at once. One of you orders, one of you cooks. GO.', th: 'ผียี่สิบตน หิวพร้อมกัน คนหนึ่งสั่ง อีกคนทำ ลุย!' },
  },
  2: {
    title: { en: 'Buddy Trial · Rush Hour', th: 'บททดสอบคู่หู · ชั่วโมงเร่งด่วน' },
    pic: 'tuktuk',
    from: levelSpan(2),
    relay: (actor) => (actor === 'en' ? RUSH_TH : RUSH_EN),
    halves: (me) =>
      me.native === 'en'
        ? {
            ask: { en: 'Phaya Naga: “What did you do yesterday? In THAI.”', th: 'พญานาคา: “เมื่อวานเจ้าทำอะไร บอกเป็นภาษาไทย”' },
            tiles: [{ t: 'เมื่อวาน', rom: 'mûea-waan' }, { t: 'ไป', rom: 'bpai' }, { t: 'ตลาด', rom: 'dtà-làat' }, { t: 'มา', rom: 'maa' }, polite(me.g)],
          }
        : {
            ask: { en: 'Phaya Naga: “What did you do yesterday? In ENGLISH. Carefully.”', th: 'พญานาคา: “เมื่อวานเจ้าทำอะไร บอกเป็นภาษาอังกฤษ ระวังให้ดี”' },
            tiles: [{ t: 'Yesterday' }, { t: 'I' }, { t: 'went' }, { t: 'to' }, { t: 'the' }, { t: 'market.' }],
          },
    finale: FINALES[2],
    open: { en: 'Rush hour. Twenty tuk-tuks, one Uncle Khiao. One of you reads the tickets, one of you gives the directions. GO.', th: 'ชั่วโมงเร่งด่วน ตุ๊กตุ๊กยี่สิบคัน ลุงเขียวคนเดียว คนหนึ่งอ่านตั๋ว อีกคนบอกทาง ลุย!' },
  },
  3: {
    title: { en: 'Buddy Trial · The Midnight Bell', th: 'บททดสอบคู่หู · ระฆังเที่ยงคืน' },
    pic: 'bell',
    from: levelSpan(3),
    relay: (actor) => (actor === 'en' ? STORY_TH : STORY_EN),
    halves: (me) =>
      me.native === 'en'
        ? {
            ask: { en: 'Khun Thong: “How did the ghosts feel, all those years? Tell Phaya Naga, in THAI.”', th: 'ขุนทอง: “ผีรู้สึกยังไงตลอดหลายปีนั้น บอกพญานาคาเป็นภาษาไทย”' },
            tiles: [pronoun(me.g), { t: 'คิดว่า', rom: 'khít wâa' }, { t: 'ผี', rom: 'phǐi' }, { t: 'รู้สึก', rom: 'rúu-sùek' }, { t: 'เหงา', rom: 'ngǎo' }, polite(me.g)],
          }
        : {
            ask: { en: 'Khun Thong: “How did the ghosts feel, all those years? Tell Phaya Naga, in ENGLISH.”', th: 'ขุนทอง: “ผีรู้สึกยังไงตลอดหลายปีนั้น บอกพญานาคาเป็นภาษาอังกฤษ”' },
            tiles: [{ t: 'I' }, { t: 'think' }, { t: 'the' }, { t: 'ghosts' }, { t: 'felt' }, { t: 'lonely.' }],
          },
    finale: FINALES[3],
    finaleAsk: { en: 'Phaya Naga takes off his glasses: “I’m sorry.” Five hundred years, and he has never said it. Answer him at the same moment as {n}, in {lang}:', th: 'พญานาคาถอดแว่น: “ข้าขอโทษ” ห้าร้อยปี ไม่เคยพูดคำนี้สักครั้ง ตอบเขาพร้อมกับ {n} เป็น{lang}:' },
    open: { en: 'The bell only rings for the true story of this temple. The scroll was torn in half. …I tore it.', th: 'ระฆังนี้จะดังก็ต่อเมื่อมีคนเล่าเรื่องจริงของวัดนี้ ม้วนภาพถูกฉีกเป็นสองท่อน …ข้าเป็นคนฉีกเอง' },
  },
  4: {
    title: { en: 'Buddy Trial · The Grammar Opera', th: 'บททดสอบคู่หู · อุปรากรไวยากรณ์' },
    pic: 'opera',
    from: levelSpan(4),
    relay: (actor) => (actor === 'en' ? IDIOMS_TH : IDIOMS_EN),
    halves: (me) =>
      me.native === 'en'
        ? {
            ask: { en: 'Khun Thong: “The fifth page is blank. Write the opera’s last line together. In THAI.”', th: 'ขุนทอง: “หน้าที่ห้าว่างเปล่า เขียนบรรทัดสุดท้ายของอุปรากรด้วยกัน เป็นภาษาไทย”' },
            tiles: [{ t: 'ผิด', rom: 'phìt' }, { t: 'คือ', rom: 'khue' }, { t: 'จุดเริ่มต้น', rom: 'jùt-rêrm-dtôn' }, { t: 'ของ', rom: 'khǒng' }, { t: 'ถูก', rom: 'thùuk' }],
          }
        : {
            ask: { en: 'Khun Thong: “The fifth page is blank. Write the opera’s last line together. In ENGLISH.”', th: 'ขุนทอง: “หน้าที่ห้าว่างเปล่า เขียนบรรทัดสุดท้ายของอุปรากรด้วยกัน เป็นภาษาอังกฤษ”' },
            tiles: [{ t: 'Wrong' }, { t: 'is' }, { t: 'how' }, { t: 'right' }, { t: 'begins.' }],
          },
    finale: FINALES[4],
    finaleAsk: { en: 'Phaya Naga takes off his glasses, very small for someone so long: “May I come with you?” Answer him at the same moment as {n}, in {lang}:', th: 'พญานาคาถอดแว่น ดูตัวเล็กนิดเดียวทั้งที่ตัวยาวขนาดนั้น: “ข้าไปด้วยได้ไหม” ตอบเขาพร้อมกับ {n} เป็น{lang}:' },
    open: { en: 'Correctness: an opera in five acts. Four are finished. The fifth… I never found an ending that was correct.', th: 'ความถูกต้อง อุปรากรห้าองก์ เสร็จแล้วสี่ องก์ที่ห้า… ข้าหาตอนจบที่ถูกต้องไม่เจอ' },
  },
};
export const hasTrial = (lv: number) => lv in LEVELS;

/** The trial a player is at: the current mission's trial level, or null. */
export function trialNeeded(): number | null {
  return chapterNow()?.chapter.trial ?? null;
}
/** The trial at a player's story stage (as their lantern shows it). */
const trialAtStage = (stage: number) => MISSIONS.en[stage - 1]?.trial ?? null;

/** Has a player at this story stage passed this trial already? */
const passedAt = (stage: number, lv: number) => stage - 1 > MISSIONS.en.findIndex((m) => m.trial === lv);
/** Have I passed this trial (by the missions I've finished)? */
const iPassed = (lv: number) => missions().some((m) => m.trial === lv && missionDone(m.id));

/**
 * Which trial two buddies play: the one they are both at (the lower if they differ), or the one
 * one of them is at when the other has passed it already (they come back to help), or null.
 */
export function trialFor(p: PlayerInfo): number | null {
  const ok = (x: number | null): x is number => x !== null && hasTrial(x);
  const mine = trialNeeded();
  const theirs = p.buddy ? trialAtStage(p.buddy.stage) : null;
  if (ok(mine) && ok(theirs)) return Math.min(mine, theirs);
  if (ok(mine)) return !p.buddy || passedAt(p.buddy.stage, mine) ? mine : null;
  if (ok(theirs)) return iPassed(theirs) ? theirs : null;
  return null;
}

// ---------- the shared game ----------

/** A seeded random number generator, so both players build the same trial. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffleBy = <T,>(a: T[], r: () => number) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** One turn of Round 1 or 2: `actor` picks the answer (in the language they learn), `judge` checks it. */
interface Turn {
  round: 1 | 2;
  w: Word;
  /** The actor's native language (they answer in the other one). */
  actor: Lang;
  options: Word[];
}

const A = { PLAY: 1, PICK: 2, JUDGE: 3, DONE: 4, READY: 5 };

interface Trial {
  lv: number;
  L: Level;
  buddy: PlayerInfo | null; // null = Khun Thong
  partnerName: string;
  turns: Turn[];
  round: number; // 1, 2, 3 (halves), 4 (finale), 5 (passed)
  at: number; // the turn being played
  played: boolean;
  pick: number;
  answer: string[]; // my halves, in order
  tiles: { t: string; rom?: string }[];
  doneMe: boolean;
  doneThem: boolean;
  hint: number; // the tile my buddy pointed at (-1 = none)
  hintsSent: number;
  readyMe: boolean;
  readyThem: boolean;
  stars: number;
  body: HTMLElement | null;
  close: (() => void) | null;
  stage: GateStage | null;
  rang?: boolean;
}

let app: App;
let openModal: Modal;
let toast: Toast;
let trial: Trial | null = null;
export const inTrial = () => !!trial;

const me = (): Me => ({ name: app.profile.name, country: app.profile.country, g: (app.profile.voice ?? 'f') as VoiceG, native: app.profile.native as Lang });
const tr = (b: Bi) => b[app.profile.native as Lang];
const other = (l: Lang): Lang => (l === 'th' ? 'en' : 'th');

/** Builds the trial both players play, from the level and the seed. */
function build(lv: number, seed: number): Turn[] {
  const L = LEVELS[lv];
  const r = rng(seed);
  // Round 1: three scrolls each; the Thai speaker reads first
  // the phrases of this level's missions (and not the levels before, after Level 0)
  const all = teachWords(L.from[1] + 1);
  const thPool: TeachWord[] = all.th;
  const enPool: TeachWord[] = all.en;
  const lo = teachWords(L.from[0]);
  const fresh = (all: TeachWord[], old: TeachWord[]) => {
    const f = all.filter((w) => !old.some((o) => o.id === w.id));
    return f.length >= 3 ? f : all;
  };
  const uniq = (ws: TeachWord[], key: (w: TeachWord) => string) => ws.filter((w, i) => ws.findIndex((x) => key(x) === key(w)) === i);
  const th = shuffleBy(uniq(fresh(thPool, lv ? lo.th : []), (w) => w.th), r);
  const en = shuffleBy(uniq(fresh(enPool, lv ? lo.en : []), (w) => w.en), r);
  const turns: Turn[] = [];
  // three choices that all look different (in both languages)
  const opts = (pool: Word[], w: Word) => {
    const others = shuffleBy(pool.filter((x) => x !== w && x.th !== w.th && x.en !== w.en), r);
    const pick: Word[] = [];
    for (const x of others) if (pick.length < 2 && !pick.some((y) => y.th === x.th || y.en === x.en)) pick.push(x);
    return shuffleBy([w, ...pick], r);
  };
  for (let k = 0; k < 6; k++) {
    const reader: Lang = k % 2 === 0 ? 'th' : 'en'; // reads a scroll in their own language
    const pool = reader === 'th' ? th : en;
    const w = pool[Math.floor(k / 2) % pool.length];
    turns.push({ round: 1, w, actor: other(reader), options: opts(pool, w) });
  }
  // Round 2: the relay, in turns; the English speaker answers first (in Thai)
  const n = lv === 0 ? 10 : 6;
  for (let k = 0; k < n; k++) {
    const actor: Lang = k % 2 === 0 ? 'en' : 'th';
    const pool = L.relay(actor);
    const w = lv === 0 ? pool[k] : pool[Math.floor(k / 2) % pool.length];
    turns.push({ round: 2, w, actor, options: opts(pool, w) });
  }
  return turns;
}

/** A word in a language: Thai with karaoke first (for English speakers), English with its Thai reading. */
function wordHtml(w: Word, lang: Lang, viewer: Lang) {
  const g = (app.profile.voice ?? 'f') as VoiceG;
  if (lang === 'th') {
    const t = esc(gendered(w.th, viewer === 'th' ? undefined : g));
    return viewer === 'en' && w.rom ? `<b class="tr-kara">${esc(gendered(w.rom, g))}</b><span lang="th">${t}</span>` : `<b lang="th">${t}</b>`;
  }
  // English for Thai speakers: karaoke (in Thai letters) under it
  const kar = w.kar ?? (/[\u0E00-\u0E7F]/.test(w.rom) ? w.rom : '');
  return `<b>${esc(w.en)}</b>${viewer === 'th' && kar ? `<span class="tr-kara" lang="th">${enKaraHtml(kar)}</span>` : ''}`;
}
const meaningOf = (w: Word, viewer: Lang) => (viewer === 'th' ? `<span lang="th">${esc(w.th)}</span>` : esc(w.en));
const sayWord = (w: Word, lang: Lang) => speak(lang === 'th' ? w.th : w.en, lang, lang === app.profile.native ? ((app.profile.voice ?? 'f') as VoiceG) : 'f');

// ---------- playing ----------

/** Starts (or joins) a trial. `seed` must be the same on both sides. */
export function startTrial(lv: number, seed: number, buddy: PlayerInfo | null) {
  if (trial || !hasTrial(lv)) return;
  const L = LEVELS[lv];
  const h = L.halves(me());
  trial = {
    lv,
    L,
    buddy,
    partnerName: buddy ? buddy.name : tr({ en: 'Khun Thong', th: 'ขุนทอง' }),
    turns: build(lv, seed),
    round: 1,
    at: 0,
    played: false,
    pick: -1,
    answer: [],
    tiles: shuffleBy(h.tiles, rng(seed + 7)),
    doneMe: false,
    doneThem: false,
    hint: -1,
    hintsSent: 0,
    readyMe: false,
    readyThem: false,
    stars: 0,
    body: null,
    close: null,
    stage: null,
  };
  const t = trial;
  app.sound.fanfare();
  const { body, close } = openModal('<div class="trial"></div>', () => {
    if (trial === t && t.round < 5 && t.buddy) app.net.send({ t: 'bud', to: t.buddy.id, data: { k: 'bye' } });
    t.stage?.stop();
    if (trial === t) trial = null;
  });
  t.body = body;
  t.close = close;
  const m = document.getElementById('modal');
  if (m) m.onclick = null; // only its own buttons close it
  render();
  body.addEventListener('click', onClick);
  think();
}

const turnOf = (t: Trial) => t.turns[t.at];
const HINT = 6;
const iAmActor = (t: Trial) => turnOf(t)?.actor === app.profile.native;
const r1Total = (t: Trial) => t.turns.filter((x) => x.round === 1).length;

/** Applies a step, from me or from my buddy. Both sides apply the same steps in the same order. */
function apply(a: number, i: number, j: number, mine: boolean) {
  const t = trial;
  if (!t) return;
  if (a === A.PLAY && i === t.at) {
    t.played = true;
    const tu = turnOf(t);
    if (tu && iAmActor(t)) sayWord(tu.w, other(tu.actor)); // the actor hears it, in the language they learn
  } else if (a === A.PICK && i === t.at) t.pick = j;
  else if (a === A.JUDGE && i === t.at) {
    if (j === 1) {
      if (!iAmActor(t) && t.buddy) {
        t.stars += 1;
        addTeachStar();
        bus.emit('helped');
      }
      app.sound.chime();
      t.at += 1;
      t.played = false;
      t.pick = -1;
      if (t.at >= t.turns.length) t.round = 3;
      else t.round = turnOf(t).round;
    } else {
      t.pick = -1;
      if (iAmActor(t)) toast(`🔁 ${esc(tr({ en: `${t.partnerName} says: listen again, and try once more.`, th: `${t.partnerName} บอกว่า ฟังอีกที แล้วลองใหม่นะ` }))}`, 3500);
    }
  } else if (a === HINT && !mine) giveHint(t);
  else if (a === A.DONE) {
    if (mine) t.doneMe = true;
    else t.doneThem = true;
    if (t.doneMe && t.doneThem) t.round = 4;
  } else if (a === A.READY) {
    if (mine) t.readyMe = true;
    else t.readyThem = true;
    if (t.readyMe && t.readyThem) pass();
  }
  render();
  think();
}

/** Does a step: applies it here and sends it to my buddy. */
function act(a: number, i = 0, j = 0) {
  const t = trial;
  if (!t) return;
  if (t.buddy) app.net.send({ t: 'bud', to: t.buddy.id, data: { k: 'tr', a, i, j } });
  apply(a, i, j, true);
}

/** A step from my buddy. */
export function onTrialMsg(from: string, d: { a: number; i: number; j: number }) {
  if (trial?.buddy?.id !== from) return;
  apply(d.a, d.i, d.j, false);
}
/** My buddy left. */
export function trialBuddyLeft(id: string) {
  const t = trial;
  if (!t || t.buddy?.id !== id || t.round >= 5) return;
  toast(`👋 ${esc(tr({ en: `${t.partnerName} left. The trial stopped; start it again when you're both back.`, th: `${t.partnerName} ออกไปแล้ว บททดสอบหยุดก่อน เริ่มใหม่ได้เมื่อกลับมาพร้อมกัน` }))}`, 6000);
  trial = null;
  t.close?.();
}

/** Khun Thong, standing in for a buddy: he takes his turns after a short pause. */
function think() {
  const t = trial;
  if (!t || t.buddy) return;
  const later = (ms: number, f: () => void) => setTimeout(() => trial === t && f(), ms);
  if (t.round <= 2) {
    const tu = turnOf(t);
    if (!tu) return;
    const thongActs = tu.actor !== app.profile.native;
    if (thongActs) {
      // Khun Thong answers: after hearing your scroll (round 1), or straight away (round 2)
      if (t.pick < 0 && (tu.round === 2 || t.played)) later(1400, () => apply(A.PICK, t.at, tu.options.indexOf(tu.w), false));
    } else {
      // Khun Thong reads his scroll, then checks your answer
      if (tu.round === 1 && !t.played) later(1200, () => apply(A.PLAY, t.at, 0, false));
      if (t.pick >= 0) later(900, () => apply(A.JUDGE, t.at, tu.options[t.pick] === tu.w ? 1 : 0, false));
    }
  } else if (t.round === 3 && !t.doneThem) later(800, () => apply(A.DONE, 0, 0, false));
  else if (t.round === 4 && !t.readyThem && t.readyMe) later(600, () => apply(A.READY, 0, 0, false));
}

/** My buddy (who speaks the language I'm building) points at my next tile. */
function giveHint(t: Trial) {
  const want = t.L.halves(me()).tiles.map((x) => x.t);
  let ok = 0;
  while (ok < t.answer.length && t.tiles[Number(t.answer[ok])].t === want[ok]) ok++;
  t.answer = t.answer.slice(0, ok); // a wrong tile goes back
  t.hint = t.tiles.findIndex((x, k) => x.t === want[ok] && !t.answer.includes(String(k)));
  toast(`💡 ${esc(tr({ en: `${t.partnerName} points at your next tile.`, th: `${t.partnerName} ชี้ตัวต่อถัดไปให้คุณ` }))}`, 3000);
}

function pass() {
  const t = trial;
  if (!t) return;
  t.round = 5;
  t.stage?.play('span');
  app.sound.fanfare();
  if (t.buddy) earn('buddy');
  bus.emit('trialPassed', t.lv, !t.buddy);
}

// ---------- the screen ----------

function render() {
  const t = trial;
  if (!t?.body?.isConnected) return;
  const n = t.partnerName;
  const native = app.profile.native as Lang;
  const learn = other(native);
  const learnName = tr(learn === 'th' ? { en: 'Thai', th: 'ภาษาไทย' } : { en: 'English', th: 'ภาษาอังกฤษ' });
  const planks = Math.min(t.at, t.turns.length) + (t.round >= 4 ? 1 : 0) + (t.round >= 5 ? 1 : 0);
  const total = t.turns.length + 2;
  const roundName = [
    '',
    tr({ en: 'Round 1 · Half a Message', th: 'รอบ 1 · ข้อความครึ่งเดียว' }),
    tr({ en: 'Round 2 · Thunder Relay', th: 'รอบ 2 · วิ่งผลัดฟ้าร้อง' }),
    tr({ en: 'Round 3 · Two Halves', th: 'รอบ 3 · สองครึ่ง' }),
    tr({ en: 'Finale · Say It Together', th: 'ตอนจบ · พูดพร้อมกัน' }),
    tr({ en: 'Passed!', th: 'ผ่านแล้ว!' }),
  ][t.round];
  let main = '';
  const tu = turnOf(t);
  if (t.round <= 2 && tu) {
    const actor = iAmActor(t);
    const answerLang = other(tu.actor);
    if (actor) {
      const ready = tu.round === 2 || t.played;
      const prompt =
        tu.round === 1
          ? ready
            ? tr({ en: `What did ${n} read to you? Pick it.`, th: `${n} อ่านอะไรให้ฟัง เลือกเลย` })
            : tr({ en: `${n} is reading you their scroll… listen!`, th: `${n} กำลังอ่านม้วนกระดาษให้ฟัง… ตั้งใจฟังนะ!` })
          : tr({ en: `Your turn: say this in ${learnName}.`, th: `ตาคุณ: พูดสิ่งนี้เป็น${learnName}` });
      main = `<p class="tr-role">🎒 ${esc(prompt)}</p>
        ${tu.round === 2 ? `<div class="tr-cue">${esc(tu.w.cue ?? '')}<small>${meaningOf(tu.w, native)}</small></div>` : ''}
        ${tu.round === 1 && ready ? `<button class="ghost small" data-hear>🔊 ${esc(tr({ en: 'Hear it again', th: 'ฟังอีกครั้ง' }))}</button>` : ''}
        <div class="tr-opts">${tu.options
          .map((o, k) => `<button class="tr-opt${t.pick === k ? ' on' : ''}" data-pick="${k}" ${!ready || t.pick >= 0 ? 'disabled' : ''}>${wordHtml(o, answerLang, native)}</button>`)
          .join('')}</div>
        ${t.pick >= 0 ? `<p class="tr-wait">⏳ ${esc(tr({ en: `${n} is checking your answer…`, th: `${n} กำลังตรวจคำตอบ…` }))}</p>` : ''}`;
    } else {
      // I'm the judge: I hold the answer, in my own language
      const right = t.pick >= 0 && tu.options[t.pick] === tu.w;
      const head =
        tu.round === 1
          ? `<p class="tr-role">📜 ${esc(tr({ en: `Your scroll. Read it to ${n}: talk, or press 🔊.`, th: `ม้วนกระดาษของคุณ อ่านให้ ${n} ฟัง: พูดเอง หรือกด 🔊` }))}</p>
             <div class="tr-scroll">${wordHtml(tu.w, native, native)}<small>${meaningOf(tu.w, learn)}</small></div>
             <button class="${t.played ? 'ghost' : 'primary'}" data-play>🔊 ${esc(tr({ en: `Read it to ${n}`, th: `อ่านให้ ${n} ฟัง` }))}</button>`
          : `<p class="tr-role">🎓 ${esc(tr({ en: `You're the coach. ${n} has to say this in ${tr(native === 'th' ? { en: 'Thai', th: 'ภาษาไทย' } : { en: 'English', th: 'ภาษาอังกฤษ' })}:`, th: `คุณเป็นโค้ช ${n} ต้องพูดสิ่งนี้เป็น${native === 'th' ? 'ภาษาไทย' : 'ภาษาอังกฤษ'}:` }))}</p>
             <div class="tr-scroll">${tu.w.cue ? `<span class="tr-cue-small">${esc(tu.w.cue)}</span>` : ''}${wordHtml(tu.w, native, native)}</div>`;
      const verdict =
        t.pick >= 0
          ? `<div class="tr-picked">${esc(tr({ en: `${n} picked:`, th: `${n} เลือก:` }))} ${wordHtml(tu.options[t.pick], native, native)} <span class="${right ? 'ok' : 'no'}">${right ? '✓' : '✗'}</span></div>
             <div class="ob-nav"><button class="primary" data-judge="1">✅ ${esc(tr({ en: "That's it!", th: 'ถูกแล้ว!' }))}</button><button class="ghost" data-judge="0">🔁 ${esc(tr({ en: 'Listen again', th: 'ฟังใหม่อีกที' }))}</button></div>`
          : `<p class="tr-wait">⏳ ${esc(tr({ en: `Waiting for ${n} to answer…`, th: `รอ ${n} ตอบ…` }))}</p>`;
      main = head + verdict;
    }
  } else if (t.round === 3) {
    const h = t.L.halves(me());
    const b = t.buddy;
    const theirs = b ? t.L.halves({ name: b.name, country: b.country, native: b.native as Lang }) : null;
    const coach =
      theirs && !t.doneThem
        ? `<div class="tr-coach"><p class="tr-sub">🎓 ${esc(tr({ en: `${n} is building theirs. The answer, so you can coach:`, th: `${n} กำลังต่อของเขา คำตอบอยู่นี่ ช่วยบอกได้เลย:` }))}</p>
           <div class="tr-scroll">${theirs.tiles.map((x) => `<span${/[\u0E00-\u0E7F]/.test(x.t) ? ' lang="th"' : ''}>${esc(x.t)}</span>`).join(' ')}</div>
           <button class="ghost small" data-hint>💡 ${esc(tr({ en: `Point at ${n}'s next tile`, th: `ชี้ตัวต่อถัดไปให้ ${n}` }))}</button></div>`
        : theirs
          ? `<p class="tr-sub">✅ ${esc(tr({ en: `${n}'s half is right!`, th: `ครึ่งของ ${n} ถูกแล้ว!` }))}</p>`
          : '';
    main = `<p class="tr-role">🧩 ${esc(tr(h.ask))}</p>
      <p class="tr-sub">${esc(tr({ en: `You build your half in ${learnName}; ${n} builds theirs. The bell rings when both are right.`, th: `คุณต่อครึ่งของคุณเป็น${learnName} ${n} ต่อครึ่งของเขา ระฆังจะดังเมื่อถูกทั้งคู่` }))}</p>
      <div class="tr-line">${t.answer.map((x, k) => `<button class="tr-tile on" data-untile="${k}">${tileHtml(t, x)}</button>`).join('') || '<span class="tr-empty">…</span>'}</div>
      <div class="tr-tiles">${t.tiles
        .map((x, k) => (t.answer.includes(String(k)) ? '' : `<button class="tr-tile${t.hint === k ? ' hint' : ''}" data-tile="${k}" ${t.doneMe ? 'disabled' : ''}>${tileHtml(t, String(k))}</button>`))
        .join('')}</div>
      ${t.doneMe ? `<p class="tr-wait">✅ ${esc(tr({ en: `Your half is right! Waiting for ${n}…`, th: `ครึ่งของคุณถูกแล้ว! รอ ${n}…` }))}</p>` : `<div class="ob-nav"><button class="primary" data-check ${t.answer.length === t.tiles.length ? '' : 'disabled'}>🔔 ${esc(tr({ en: 'Ring the bell', th: 'สั่นระฆัง' }))}</button></div>`}${coach}`;
  } else if (t.round === 4) {
    const w = t.L.finale[native];
    const ask = t.L.finaleAsk ? tr(t.L.finaleAsk).replace('{n}', n).replace('{lang}', learnName) : tr({ en: `Last one. Say it at the same moment as ${n}, in ${learnName}:`, th: `อันสุดท้าย พูดพร้อมกับ ${n} เป็น${learnName}:` });
    main = `<p class="tr-role">🙌 ${esc(ask)}</p>
      <div class="tr-scroll">${wordHtml(w, learn, native)}<button class="icon" data-finale-hear>🔊</button></div>
      ${t.readyMe ? `<p class="tr-wait">⏳ ${esc(tr({ en: `Waiting for ${n} to say it too…`, th: `รอ ${n} พูดด้วย…` }))}</p>` : `<div class="ob-nav"><button class="primary" data-ready>🙌 ${esc(tr({ en: 'I said it!', th: 'พูดแล้ว!' }))}</button></div>`}`;
  } else {
    main = `<div class="tr-done"><div class="bd-big">🌉</div><p><b>${esc(tr({ en: 'The bridge span rises!', th: 'สะพานช่วงใหม่ลอยขึ้นมาแล้ว!' }))}</b> ${esc(tr({ en: `You and ${n} passed the trial together.`, th: `คุณกับ ${n} ผ่านบททดสอบด้วยกัน` }))}</p>
      ${t.stars ? `<p class="bd-stars">⭐ +${t.stars} ${esc(tr({ en: 'Teach Stars', th: 'ดาวครู' }))}</p>` : ''}
      ${t.buddy ? '' : `<p class="tr-sub">${esc(tr({ en: 'Khun Thong stood in, so there are no Teach Stars this time. A real buddy earns them.', th: 'ขุนทองเล่นแทน รอบนี้เลยไม่มีดาวครู เล่นกับบัดดี้จริงจะได้ดาว' }))}</p>`}</div>
      <div class="ob-nav"><button class="primary" data-end>${esc(tr({ en: 'Onwards', th: 'ไปต่อ' }))}</button></div>`;
  }
  // the picture stays; only the panel under it changes
  if (!t.stage) {
    t.body.innerHTML = `<div class="trial"><div class="tr-head">🤝 ${esc(tr(t.L.title))} <small>${esc(tr({ en: `with ${n}`, th: `กับ ${n}` }))}</small></div>
      <div class="tr-pic"></div><p class="tr-naga">🐉 ${esc(tr(t.L.open))}</p><div class="tr-panel"></div></div>`;
    t.stage = new GateStage(t.body.querySelector<HTMLElement>('.tr-pic')!);
    GateStage.forget();
    t.stage.show(t.L.pic);
    if (t.L.pic === 'boats') t.stage.play('naga');
    if (t.L.pic === 'tuktuk') t.stage.play('rush');
  }
  // the bell rings when the trial is passed
  if (t.round >= 5 && t.L.pic === 'bell' && t.stage && !t.rang) {
    t.rang = true;
    t.stage.play('ring');
  }
  // the last span lifts out of the opera house stage when the Grammar Opera is passed
  if (t.round >= 5 && t.L.pic === 'opera' && t.stage && !t.rang) {
    t.rang = true;
    t.stage.play('span');
  }
  const panel = t.body.querySelector<HTMLElement>('.tr-panel')!;
  panel.innerHTML = `<div class="tr-round"><b>${esc(roundName)}</b><span class="tr-planks" title="${planks}/${total}"><i style="width:${Math.round((100 * planks) / total)}%"></i></span></div>${main}`;
  void r1Total;
}

function tileHtml(t: Trial, key: string) {
  const x = t.tiles[Number(key)];
  return x.rom ? `<small class="tr-kara">${esc(x.rom)}</small><span lang="th">${esc(x.t)}</span>` : esc(x.t);
}

function onClick(e: Event) {
  const t = trial;
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!t || !b) return;
  const tu = turnOf(t);
  if (b.dataset.play !== undefined && tu) {
    sayWord(tu.w, app.profile.native as Lang); // you hear yourself read it too
    return act(A.PLAY, t.at);
  }
  if (b.dataset.hear !== undefined && tu) return sayWord(tu.w, other(tu.actor));
  if (b.dataset.pick !== undefined) return act(A.PICK, t.at, Number(b.dataset.pick));
  if (b.dataset.judge !== undefined) return act(A.JUDGE, t.at, Number(b.dataset.judge));
  if (b.dataset.hint !== undefined) {
    t.hintsSent += 1;
    return act(HINT);
  }
  if (b.dataset.tile !== undefined) {
    t.hint = -1;
    t.answer.push(b.dataset.tile);
    return render();
  }
  if (b.dataset.untile !== undefined) {
    t.answer.splice(Number(b.dataset.untile), 1);
    return render();
  }
  if (b.dataset.check !== undefined) {
    const right = t.answer.map((k) => t.tiles[Number(k)].t).join(' ') === t.L.halves(me()).tiles.map((x) => x.t).join(' ');
    if (right) return act(A.DONE);
    toast(`🔁 ${esc(tr({ en: `Not quite. Mai pen rai: ask ${t.partnerName} for a hint, or try another order.`, th: `ยังไม่ใช่ ไม่เป็นไร ขอคำใบ้จาก ${t.partnerName} หรือลองเรียงใหม่` }))}`, 3500);
    if (!t.buddy) giveHint(t); // Khun Thong always helps
    else t.answer = [];
    return render();
  }
  if (b.dataset.finaleHear !== undefined) return sayWord(t.L.finale[app.profile.native as Lang], other(app.profile.native as Lang));
  if (b.dataset.ready !== undefined) {
    sayWord(t.L.finale[app.profile.native as Lang], other(app.profile.native as Lang));
    return act(A.READY);
  }
  if (b.dataset.end !== undefined) {
    trial = null;
    t.close?.();
  }
}

export function initTrial(a: App, modal: Modal, t: Toast) {
  app = a;
  openModal = modal;
  toast = t;
}
