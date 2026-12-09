// How Thai is shown to the reader.
// Rule: English speakers learning Thai see Thai karaoke (romanised Thai) FIRST,
// with the Thai alphabet second. Thai speakers just see Thai.
// Polite words follow the reader's own voice: ครับ for a man's voice, ค่ะ / คะ for a woman's.

import { gendered, speakable, type VoiceG } from './audiokey';
import { allWords } from './worddata';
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
for (const w of allWords()) addRom(w.th, w.rom);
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

/**
 * English in Thai letters (คำอ่าน) for Thai speakers. A final sound written {ค} must be said:
 * it is shown highlighted, never with ์ (which tells a Thai reader to drop it, the very
 * ending-sound error Thai learners of English fight). Returns HTML.
 */
export function enKaraHtml(s: string) {
  return esc(s).replace(/\{([\u0E00-\u0E7F]+)\}/g, '<b class="end-snd" title="ออกเสียงท้ายนี้ด้วย อย่ากลืนเสียง · say this ending">$1</b>');
}
/** The same reading as plain text (for places that can't show HTML). */
export const enKaraText = (s: string) => s.replace(/[{}]/g, '');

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

// ---------- Thai spacing rule ----------
// Thai stacks up to three layers on a letter (vowel + tone mark above, vowel below):
// in Chakra Petch, ที่นี่ reaches 1.15 em above the baseline and ปู่ 0.35 em below, while
// the font's normal line box is only 1.3 em tall (Mali, the old font, went higher still). So any element showing Thai gets the
// taller Thai line height (CSS: [data-th] / [lang='th'] → var(--lh-th)), whoever
// rendered it. See docs/thai-text.md.

const THAI = /[฀-๿]/;

function tagThai(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (el && !el.hasAttribute('data-th') && THAI.test(n.nodeValue ?? '')) el.setAttribute('data-th', '');
  }
}

/** Marks every element that shows Thai text (now and later) with data-th. */
export function watchThaiSpacing() {
  tagThai(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') {
        const el = m.target.parentElement;
        if (el && THAI.test(m.target.nodeValue ?? '')) el.setAttribute('data-th', '');
      } else m.addedNodes.forEach((n) => (n.nodeType === 3 ? tagThai(n.parentNode ?? n) : tagThai(n)));
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

/** For Phaser text: fixed Thai-safe metrics (ascent 1.4 em, descent 0.45 em), so the
 *  stacked marks are never clipped, even if the text is made before the font has loaded. */
export function thaiMetrics(px: number) {
  const ascent = Math.ceil(px * 1.4);
  const descent = Math.ceil(px * 0.45);
  return { ascent, descent, fontSize: ascent + descent };
}
