// Shared by the game and scripts/: gendered text and the file name of a recorded sentence.

/** Which voice reads a sentence: a man's (says ครับ) or a woman's (says ค่ะ / คะ). */
export type VoiceG = 'm' | 'f';

/**
 * Picks the polite word for a speaker: "สวัสดีครับ / ค่ะ" → "สวัสดีครับ" (m) or "สวัสดีค่ะ" (f),
 * and the same for karaoke ("kráp / kâ"). Without a gender the text is left as it is.
 */
export function gendered(text: string, g?: VoiceG) {
  if (!g) return text;
  return text
    .replace(/ครับ\s*\/\s*(ค่ะ|คะ)/g, (_, f: string) => (g === 'm' ? 'ครับ' : f))
    .replace(/kráp\s*\/\s*(kâ|ká)/g, (_, f: string) => (g === 'm' ? 'kráp' : f))
    .replace(/khráp\s*\/\s*(khâ|khá)/g, (_, f: string) => (g === 'm' ? 'khráp' : f));
}

/** "A / B" style alternatives are spoken as the first option only, and notes in brackets
 *  ("farmer's hat (ngob)") are left unsaid. */
export function speakable(text: string) {
  return text.split(' / ')[0].replace(/\s*\([^)]*\)/g, '').trim();
}

/** What a voice actually says for a sentence. */
export function spoken(text: string, g: VoiceG) {
  return speakable(gendered(text, g));
}

/** FNV-1a hash of language + voice + text → short, stable file name. */
export function audioKey(text: string, lang: 'th' | 'en', g: VoiceG) {
  const s = `${lang}|${g}|${spoken(text, g)}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${lang}-${g}-${h.toString(16).padStart(8, '0')}`;
}
