// Vocabulary world: every district has a handful of words, each one a real thing you
// can see there (the lantern, the boat, the auntie at the tea counter). Tap it → hear
// it → it goes into your passport's Word Book. Collect enough to open the next district.
//
// Words are tied to objects by kind ("the 1st lantern in the plaza"), not coordinates,
// so they follow the objects when the town is rebuilt.

import { bus } from './app';
import { STORY_ONLY, type ZoneId } from './map';
import { DISTRICTS, DISTRICT_OF, TO_OPEN, WORDS } from './worddata';

export * from './worddata';

// ---------- progress ----------

const KEY = 'mp.words';
interface State {
  got: string[];
  /** Districts open so far. Missing = an older player: the whole town is open. */
  open?: ZoneId[];
  /** Districts whose arrival scene was shown. */
  met?: ZoneId[];
  /** The places outside the story (LATER) are open: you finished the story. */
  later?: boolean;
}
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && Array.isArray(s.got)) return s;
  } catch {
    /* blocked storage */
  }
  return { got: [] };
}
let st = load();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};

/** A brand-new player starts the tour: only the Sky Ferry dock and the plaza are open. */
export function startTour() {
  if (STORY_ONLY) return; // the story leads the way now: every place it uses is open
  st = { got: st.got, open: ['study', 'gateway', 'plaza'], met: [] }; // the Study Center is open from day one
  save();
}
/** Places that aren't part of the story: hidden in mist until you finish the story, then they
 *  open as a reward (Fun Lane, the Board Game Sala, the ramen corner and the Study Center). */
export const LATER_PLACES: ZoneId[] = ['houses', 'chess', 'ramen', 'study'];
/** The hangout places are out of the world for now (map.ts SHOW_HANGOUTS), so the word
 *  tour skips them and their daily quests are hidden. */
export const LATER: ZoneId[] = LATER_PLACES;
/** The places the story and the word tour open, in order. */
const TOUR = DISTRICTS.filter((d) => !LATER.includes(d));
// A place added to the tour later (the Muay Thai village) opens straight away for players
// who already opened a place after it, so nobody is stuck behind it.
if (st.open) {
  const open = st.open;
  const last = Math.max(...open.map((d) => TOUR.indexOf(d)));
  const missed = TOUR.slice(0, last).filter((d) => !open.includes(d));
  if (missed.length) {
    open.push(...missed);
    save();
  }
}
export const laterOpen = () => !!st.later;
/** Opens the LATER places (once the story is finished). Returns true the first time. */
export function unlockLater() {
  if (st.later) return false;
  st.later = true;
  save();
  bus.emit('laterOpen');
  return true;
}
export const touring = () => !!st.open && TOUR.some((d) => !st.open!.includes(d));
export const districtOf = (z: ZoneId | null) => (z ? (DISTRICT_OF[z] ?? z) : null);
export function isOpen(z: ZoneId | null) {
  if (STORY_ONLY) return true; // places aren't opened by words any more (map.ts hides the old ones)
  const d = districtOf(z);
  if (d && LATER.includes(d)) return !!st.later;
  return !d || !st.open || !DISTRICTS.includes(d) || st.open.includes(d);
}
export const openDistricts = () => (st.open ?? DISTRICTS).filter((d) => isOpen(d));
export const newestDistrict = () => (st.open ? ([...st.open].reverse().find((d) => !LATER.includes(d)) ?? null) : null);
export const nextDistrict = () => (st.open ? (TOUR.find((d) => !st.open!.includes(d)) ?? null) : null);

export const hasWord = (id: string) => st.got.includes(id);
export const wordCount = () => st.got.length;
export function districtWords(z: ZoneId) {
  const list = WORDS[z] ?? [];
  const got = list.filter((x) => st.got.includes(x.id)).length;
  return { list, got, total: list.length, done: list.length > 0 && got >= list.length };
}

/** First time in a district? (for its little arrival scene) */
export function firstVisit(z: ZoneId) {
  if (!st.open || st.met?.includes(z)) return false;
  st.met = [...(st.met ?? []), z];
  save();
  return true;
}

/** Collects a word. May open the next district and finish a district's stamp. */
export function collectWord(id: string) {
  if (st.got.includes(id)) return;
  st.got.push(id);
  const z = id.split('.')[0] as ZoneId;
  save();
  const p = districtWords(z);
  bus.emit('word', { id, zone: z, ...p });
  if (p.done) bus.emit('districtDone', z);
  const newest = newestDistrict();
  const next = nextDistrict();
  if (newest && next && z === newest && p.got >= Math.min(TO_OPEN, p.total)) {
    st.open!.push(next);
    save();
    bus.emit('districtOpen', next);
  }
}
