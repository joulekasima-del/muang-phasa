// Shared by the game and scripts/: the file name of a recorded sentence.
// "ครับ / ค่ะ" style alternatives are spoken as the first option only.

export function speakable(text: string) {
  return text.split(' / ')[0].trim();
}

/** FNV-1a hash of language + text → short, stable file name. */
export function audioKey(text: string, lang: 'th' | 'en') {
  const s = `${lang}|${speakable(text)}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${lang}-${h.toString(16).padStart(8, '0')}`;
}
