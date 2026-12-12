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
  done: string[]; // ids of the missions finished
  step: number; // the next step in the mission you are on
  inked: ZoneId[]; // places joined back together
}
let track: Track = 'en';
let st: State = { track, done: [], step: 0, inked: [] };

/** The missions as they were before Level 1 grew (saves then kept only a count). */
const OLD_ORDER = ['open', '0.1', '0.2', '0.3', '0.4', 'Boss0', '1.1', '1.★', 'Boss1'];

function load(t: Track): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && s.track === t && typeof s.step === 'number' && Array.isArray(s.inked)) {
      if (Array.isArray(s.done)) return { track: t, done: s.done.filter((x: unknown) => typeof x === 'string'), step: s.step, inked: s.inked };
      if (typeof s.ch === 'number') {
        // an older save: the first `ch` missions of the old list are done
        const P = t === 'en' ? 'E-' : 'T-';
        const done = OLD_ORDER.slice(0, s.ch).map((x) => P + x);
        const next = MISSIONS[t].find((m) => !done.includes(m.id));
        const step = next && next.id === P + OLD_ORDER[s.ch] ? s.step : 0;
        return { track: t, done, step, inked: s.inked };
      }
    }
  } catch {
    /* blocked storage */
  }
  return { track: t, done: [], step: 0, inked: [] };
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};
/** Where you are in the list: the first mission not finished yet. */
const at = () => {
  const i = MISSIONS[track].findIndex((m) => !st.done.includes(m.id));
  return i < 0 ? MISSIONS[track].length : i;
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
export const hasMap = () => st.done.length > 0 || st.step > 0;
export const inked = () => st.inked.slice();
/** How far along the story you are: the place of the mission you're on (the missions before it are done, or new). */
export const chaptersDone = () => at();
/** Have you finished this mission? */
export const missionDone = (id: string) => st.done.includes(id);
/** Level 3's jungle opens once Level 2's Buddy Trial (Rush Hour) is done. */
export const jungleOpen = () => st.done.some((id) => /^[ET]-Boss2$/.test(id));
/** Level 4's Island of Idioms opens once Level 3's Buddy Trial (the Midnight Bell) is done. */
export const islandOpen = () => st.done.some((id) => /^[ET]-Boss3$/.test(id));
/** The placement test is offered until the first Buddy Trial is done. */
export const placementOpen = () => !st.done.some((id) => /^[ET]-Boss0$/.test(id));
/** The placement test put you at a level: every mission before it counts as done. */
export function placeAt(level: number) {
  const list = MISSIONS[track];
  const first = list.findIndex((m) => m.id === `${track === 'en' ? 'E' : 'T'}-${level}.1`);
  if (first <= 0) return;
  for (const m of list.slice(0, first)) {
    if (!st.done.includes(m.id)) st.done.push(m.id);
    for (const z of m.inks ?? []) if (!st.inked.includes(z)) st.inked.push(z);
  }
  st.step = 0;
  save();
  bus.emit('chapter', { ch: at(), step: st.step });
}
/** The missions you've finished, in story order. */
export const doneMissions = (): Mission[] => MISSIONS[track].filter((m) => st.done.includes(m.id));

export interface Now {
  chapter: Mission;
  step: MissionStep;
  index: number;
  last: boolean;
  ready: boolean;
}
/** The step you can do now, or null when every written mission is done. */
export function chapterNow(): Now | null {
  const chapter = missions()[at()];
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
    st.done.push(now.chapter.id);
    st.step = 0;
  }
  save();
  bus.emit('chapter', { ch: at(), step: st.step });
  return newly;
}
