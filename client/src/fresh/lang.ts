// The fresh town's player, save and language helpers: who you are, what you've learned (with
// spaced review), and how a phrase is shown and spoken for your gate.

import { gendered } from '../audiokey';
import { karaoke, enKaraHtml } from '../thai';
import { speak } from '../speech';
import { esc } from '../util';
import type { Bi, G, Phrase, Track } from './data';

export interface Look {
  skin: number;
  hair: number;
  hairColor: number;
  outfit: number;
  style?: number;
  eyes?: number;
  brows?: number;
}

export interface Save {
  v: 1;
  track: Track; // the language you're learning
  g: G; // your voice (for the polite ending)
  name: string;
  look: Look;
  know: 'new' | 'some';
  done: string[]; // lessons
  /** Every learned phrase or word: its review box and when it's due. */
  learned: Record<string, { box: number; due: number }>;
  /** Words you tapped and heard (not learned yet). */
  noticed: string[];
  seenHelp?: boolean;
}

const KEY = 'fresh.v1';
export let S: Save | null = null;

export function load(): Save | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null') as Save | null;
    if (s && s.v === 1) S = s;
  } catch {
    /* no save */
  }
  return S;
}
export function save() {
  try {
    if (S) localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* storage blocked: play on without saving */
  }
}
export function begin(s: Save) {
  S = s;
  save();
}
export function forget() {
  localStorage.removeItem(KEY);
}

// ---------- Spaced review ----------

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
/** Box → how long until it comes back. The first gap is short, so 🟡 Again shows up in your first visit. */
const GAPS = [3 * MIN, 15 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY, 60 * DAY];

export const isLearned = (id: string) => !!S?.learned[id];
export function learn(id: string) {
  if (!S || S.learned[id]) return;
  S.learned[id] = { box: 0, due: Date.now() + GAPS[0] };
}
/** After a review: right moves it to a longer gap, wrong brings it back soon. */
export function reviewed(id: string, right: boolean) {
  if (!S) return;
  const e = S.learned[id] ?? { box: 0, due: 0 };
  e.box = right ? Math.min(e.box + 1, GAPS.length - 1) : 0;
  e.due = Date.now() + GAPS[e.box];
  S.learned[id] = e;
  save();
}
export const dueIds = () => (S ? Object.entries(S.learned).filter(([, e]) => e.due <= Date.now()).map(([id]) => id) : []);

// ---------- Showing a phrase ----------

/** The language you read your own lines in. */
export const own = (b: Bi) => (S?.track === 'en' ? b.th : b.en);
export const ownLang = () => (S?.track === 'en' ? 'th' : 'en');
export const learningThai = () => S?.track === 'th';

/** Fills {I} and {name}: "I" in Thai depends on your voice (ผม for a man's, ฉัน for a woman's). */
function fill(text: string, kind: 'th' | 'rom' | 'en', g: G, name: string | Bi) {
  const I = kind === 'th' ? (g === 'm' ? 'ผม' : 'ฉัน') : g === 'm' ? 'phǒm' : 'chǎn';
  const n = typeof name === 'string' ? name : kind === 'th' ? name.th : name.en;
  return text.replace('{I}', I).replace('{name}', n);
}

export interface Shown {
  /** The line in the language being learned (plain text). */
  text: string;
  /** As HTML: karaoke first, then Thai letters (learning Thai), or English, then its Thai-letter reading. */
  html: string;
  /** Short, for a speech bubble or a sign. */
  short: string;
  /** What it means, in your own language. */
  mean: string;
}

/** A phrase as said by `g` (you, or a townsperson), shown for your gate. */
export function show(p: Phrase, g: G = S?.g ?? 'f', name: string | Bi = S?.name ?? ''): Shown {
  const th = fill(gendered(p.th, g), 'th', g, name);
  const rom = karaoke(fill(gendered(p.rom, g), 'rom', g, name));
  const en = fill(p.en, 'en', g, name);
  const kth = fill(p.kth, 'en', g, name);
  if (learningThai())
    return {
      text: th,
      html: `<span class="kara">${esc(rom)}</span><span class="th-script" lang="th">${esc(th)}</span>`,
      short: rom,
      mean: en,
    };
  return {
    text: en,
    html: `<span class="en-big">${esc(en)}</span><span class="kth" lang="th">${enKaraHtml(kth)}</span>`,
    short: en,
    mean: th,
  };
}

/** Says a phrase out loud, in the language being learned, in `g`'s voice. */
export function say(p: Phrase, g: G = S?.g ?? 'f', name: string | Bi = S?.name ?? '') {
  const s = show(p, g, name);
  speak(s.text, learningThai() ? 'th' : 'en', g);
}
