// Progress through the main story (The Traveller's Map): which chapter and step you are
// on, and which places are drawn back onto the map. Saved on this device.

import { bus } from './app';
import { CHAPTERS, type Chapter, type ChapterStep } from './chapterdata';
import type { ZoneId } from './map';
import { isOpen } from './words';

export { CHAPTERS };

const KEY = 'mp.chapters';
interface State {
  ch: number; // the chapter you are on (CHAPTERS index)
  step: number; // the next step in it
  inked: ZoneId[]; // places drawn on your map
  day?: string; // the day the last step was done
}
const pad = (n: number) => String(n).padStart(2, '0');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && typeof s.ch === 'number' && typeof s.step === 'number' && Array.isArray(s.inked)) return s;
  } catch {
    /* blocked storage */
  }
  return { ch: 0, step: 0, inked: [] };
}
let st = load();
if (st.ch >= 3 && !st.inked.includes('thaigarden')) st.inked.push('thaigarden');
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};

/** You have the Traveller's Map once Khun Thong has given it to you. */
export const hasMap = () => st.ch > 0 || st.step > 0;
export const inked = () => st.inked.slice();
export const chaptersDone = () => st.ch;

/** The step you can do now, or null when every written chapter is done. */
export function chapterNow(): { chapter: Chapter; step: ChapterStep; index: number; last: boolean; ready: boolean } | null {
  const chapter = CHAPTERS[st.ch];
  if (!chapter || (chapter.opens && !isOpen(chapter.opens))) return null;
  const step = chapter.steps[st.step];
  // a nextDay step happens on the next Sanuk Lands morning: the story jumps there, no real waiting
  const ready = true;
  return { chapter, step, index: st.step, last: st.step === chapter.steps.length - 1, ready };
}

/** Where the story's next step happens, if you can do it now (not waiting for tomorrow). */
export const chapterAt = () => {
  const now = chapterNow();
  return now?.ready ? now.step.at : null;
};

/** What the tracker says to do next. */
export function chapterHint(): { en: string; th: string } | null {
  const now = chapterNow();
  if (!now || now.step.at === 'thong') return null;
  return now.index === 0 ? (now.chapter.start ?? null) : (now.chapter.steps[now.index - 1]?.next ?? null);
}

/** The next chapter, waiting for its place to open (or null). */
export function chapterWaiting(): Chapter | null {
  const chapter = CHAPTERS[st.ch];
  return chapter && chapter.opens && !isOpen(chapter.opens) ? chapter : null;
}

/** Finishes the current step. Returns the places to ink if the chapter is now finished. */
export function chapterAdvance(): ZoneId[] {
  const now = chapterNow();
  if (!now) return [];
  if (st.ch === 0 && st.step === 0 && !st.inked.includes('gateway')) st.inked.push('gateway');
  st.step += 1;
  st.day = today();
  let newly: ZoneId[] = [];
  if (st.step >= now.chapter.steps.length) {
    newly = now.chapter.inks.filter((z) => !st.inked.includes(z));
    st.inked.push(...newly);
    st.ch += 1;
    st.step = 0;
  }
  save();
  bus.emit('chapter', { ch: st.ch, step: st.step });
  return newly;
}
