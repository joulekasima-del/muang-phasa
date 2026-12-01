// Story quests that unfold over several days. The first one: Auntie Noi's Loy Krathong.
// Each step is a short scene with a town character (or a place), teaching one key word.
// Steps marked `nextDay` open the day after the previous step, so the story is a
// reason to come back.

import { bus } from './app';

import { LOY_KRATHONG, type Step } from './storydata';
export { LOY_KRATHONG, type Step };

// ---------- progress ----------

const KEY = 'mp.story';
interface State {
  step: number; // next step to do
  day: string; // day the last step was done
}
const pad = (n: number) => String(n).padStart(2, '0');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && typeof s.step === 'number') return s;
  } catch {
    /* blocked storage */
  }
  return { step: 0, day: '' };
}
let st = load();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};

export const storyDone = () => st.step >= LOY_KRATHONG.steps.length;

/** The step you can do now (or why not yet). */
export function storyNow(isNight: boolean): { step: Step; index: number; ready: boolean; wait: 'tomorrow' | 'night' | null } | null {
  if (storyDone()) return null;
  const step = LOY_KRATHONG.steps[st.step];
  if (step.nextDay && st.day === today()) return { step, index: st.step, ready: false, wait: 'tomorrow' };
  if (step.night && !isNight) return { step, index: st.step, ready: false, wait: 'night' };
  return { step, index: st.step, ready: true, wait: null };
}

/** What the tracker should say about the story (the next thing to do). */
export function storyHint(): { en: string; th: string } | null {
  if (storyDone()) return null;
  if (st.step === 0) return { en: 'Talk to Auntie Noi at the tea sala', th: 'คุยกับป้าน้อยที่ศาลาน้ำชา' };
  return LOY_KRATHONG.steps[st.step - 1].next;
}

export function storyAdvance() {
  st.step += 1;
  st.day = today();
  save();
  bus.emit('story', { step: st.step, done: storyDone() });
}
