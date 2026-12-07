// Vocabulary world: every district has a handful of words, each one a real thing you
// can see there (the lantern, the boat, the auntie at the tea counter). Tap it → hear
// it → it goes into your passport's Word Book. Collect enough to open the next district.
//
// Words are tied to objects by kind ("the 1st lantern in the plaza"), not coordinates,
// so they follow the objects when the town is rebuilt.

import { bus } from './app';
import type { ZoneId } from './map';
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
  st = { got: st.got, open: ['study', 'gateway', 'plaza'], met: [] }; // the Study Center is open from day one
  save();
}
export const touring = () => !!st.open && st.open.length < DISTRICTS.length;
export const districtOf = (z: ZoneId | null) => (z ? (DISTRICT_OF[z] ?? z) : null);
export function isOpen(z: ZoneId | null) {
  const d = districtOf(z);
  return !d || !st.open || !DISTRICTS.includes(d) || st.open.includes(d);
}
export const openDistricts = () => st.open ?? DISTRICTS;
export const newestDistrict = () => (st.open ? st.open[st.open.length - 1] : null);
export const nextDistrict = () => (st.open ? (DISTRICTS.find((d) => !st.open!.includes(d)) ?? null) : null);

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
