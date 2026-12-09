// Progress through the main story, Two Gates (gatesdata.ts): which mission and step you are
// on, and which places have joined back together. Saved on this device.
//
// Every player is on one track: the English Gate (learning Thai) or the Thai Gate (learning
// English). The track is set once the profile is known (setTrack).

import { bus } from './app';
import { MISSIONS, type Mission, type MissionStep, type Track } from './gatesdata';
import type { ZoneId } from './map';

const KEY = 'mp.gates';
interface State {
  track: Track;
  ch: number; // the mission you are on (index in the track's list)
  step: number; // the next step in it
  inked: ZoneId[]; // places joined back together
}
let track: Track = 'en';
let st: State = { track, ch: 0, step: 0, inked: [] };

function load(t: Track): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && s.track === t && typeof s.ch === 'number' && typeof s.step === 'number' && Array.isArray(s.inked)) return s;
  } catch {
    /* blocked storage */
  }
  return { track: t, ch: 0, step: 0, inked: [] };
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};

/** Which gate this player came through: learning Thai → the English Gate. */
export function setTrack(t: Track) {
  track = t;
  st = load(t);
}
export const myTrack = () => track;
/** This player's missions, in order. */
export const missions = (): Mission[] => MISSIONS[track];

/** You have the Merge Map once the opening has played. */
export const hasMap = () => st.ch > 0 || st.step > 0;
export const inked = () => st.inked.slice();
export const chaptersDone = () => st.ch;

export interface Now {
  chapter: Mission;
  step: MissionStep;
  index: number;
  last: boolean;
  ready: boolean;
}
/** The step you can do now, or null when every written mission is done. */
export function chapterNow(): Now | null {
  const chapter = missions()[st.ch];
  if (!chapter) return null;
  const step = chapter.steps[st.step];
  return { chapter, step, index: st.step, last: st.step === chapter.steps.length - 1, ready: true };
}

/** Where the story's next step happens. */
export const chapterAt = () => chapterNow()?.step.at ?? null;

/** What the tracker says to do next. */
export function chapterHint(): { en: string; th: string } | null {
  const now = chapterNow();
  return now && now.step.at !== 'thong' ? now.step.go : null;
}

/** Missions open one after another, so nothing ever waits for a place to open. */
export const chapterWaiting = (): null => null;

/** Finishes the current step. Returns the places that joined back together if a mission ended. */
export function chapterAdvance(): ZoneId[] {
  const now = chapterNow();
  if (!now) return [];
  st.step += 1;
  let newly: ZoneId[] = [];
  if (st.step >= now.chapter.steps.length) {
    newly = (now.chapter.inks ?? []).filter((z) => !st.inked.includes(z));
    st.inked.push(...newly);
    st.ch += 1;
    st.step = 0;
  }
  save();
  bus.emit('chapter', { ch: st.ch, step: st.step });
  return newly;
}
