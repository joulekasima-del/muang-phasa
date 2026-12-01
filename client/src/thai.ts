// How Thai is shown to the reader.
// Rule: English speakers learning Thai see Thai karaoke (romanised Thai) FIRST,
// with the Thai alphabet second. Thai speakers just see Thai.
// Polite words follow the reader's own voice: ครับ for a man's voice, ค่ะ / คะ for a woman's.

import { gendered, speakable, type VoiceG } from './audiokey';
import { PHRASES, DIALOGS, CARDS } from './content';
import { WORDS, SPY_PAIRS } from '../../shared/words';
import { esc } from './util';

let learnTh = false;
let voice: VoiceG | undefined;
let showScript = true;

export function setReader(o: { learnTh: boolean; voice?: VoiceG; script: boolean }) {
  learnTh = o.learnTh;
  voice = o.voice;
  showScript = o.script;
}
export const readsKaraoke = () => learnTh;
export const scriptShown = () => showScript;

// Karaoke for every Thai text in the game, found by the Thai text (in any of its forms).
const ROM = new Map<string, string>();
function addRom(th: string, rom: string) {
  if (!rom) return;
  const put = (k: string, v: string) => !ROM.has(k.trim()) && ROM.set(k.trim(), v.trim());
  put(th, rom);
  put(speakable(th), speakable(rom));
  for (const g of ['m', 'f'] as const) put(speakable(gendered(th, g)), speakable(gendered(rom, g)));
}
for (const list of Object.values(PHRASES)) for (const p of list) addRom(p.th, p.rom);
for (const d of Object.values(DIALOGS)) {
  for (const s of d.th.steps) {
    addRom(s.npc.text, s.npc.pron);
    for (const o of s.options) addRom(o.text, o.pron);
  }
  addRom(d.th.end.text, d.th.end.pron);
}
for (const c of CARDS) addRom(c.th, c.rom);
for (const w of WORDS) addRom(w.th, w.rom);
for (const p of SPY_PAIRS) for (const w of [p.a, p.b]) addRom(w.th, w.rom);

/** The reader's version of a Thai text (their own ครับ / ค่ะ). */
export const th = (text: string) => gendered(text, voice);

/**
 * Friendly karaoke spelling: linguists' ʉ and ə become the "ue" and "oe" English speakers
 * know from Thai signs (rʉ̌ʉ → rǔe, ləəi → loei, mʉang → mueang). Tone marks stay.
 */
export function karaoke(r: string) {
  return r
    .normalize('NFD')
    .replace(/ʉ([\u0300-\u036f]*)ʉ?/g, 'u$1e')
    .replace(/ə([\u0300-\u036f]*)ə?/g, 'o$1e')
    .normalize('NFC');
}

/** Karaoke for a Thai text, in the reader's polite form, if we have it. */
export function romOf(text: string, rom?: string) {
  const r = rom || ROM.get(text.trim()) || ROM.get(speakable(text));
  return r ? karaoke(gendered(r, voice)) : undefined;
}

/**
 * Thai text as HTML: karaoke on top and the Thai alphabet below it, for English speakers;
 * just the Thai for everyone else. `rom` overrides the lookup.
 */
export function thaiHtml(text: string, rom?: string) {
  const r = learnTh ? romOf(text, rom) : undefined;
  if (!r) return `<span lang="th">${esc(th(text))}</span>`;
  return `<span class="kara">${esc(r)}</span>${showScript ? `<span class="th-script" lang="th">${esc(th(text))}</span>` : ''}`;
}
