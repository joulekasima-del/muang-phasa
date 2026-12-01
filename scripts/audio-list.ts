// Lists every sentence the game can read aloud, as JSON:
//   node --experimental-strip-types scripts/audio-list.ts > list.json
import { PHRASES, DIALOGS, CARDS, SIGNS } from '../client/src/content.ts';
import { audioKey, speakable } from '../client/src/audiokey.ts';
import { WORDS, SPY_PAIRS } from '../shared/words.ts';

type Lang = 'th' | 'en';
const out = new Map<string, { key: string; lang: Lang; text: string }>();
const add = (text: string, lang: Lang) => {
  const key = audioKey(text, lang);
  out.set(key, { key, lang, text: speakable(text) });
};

for (const list of Object.values(PHRASES))
  for (const p of list) {
    add(p.th, 'th');
    add(p.en, 'en');
  }
for (const byLang of Object.values(DIALOGS))
  for (const lang of ['th', 'en'] as Lang[]) {
    const d = byLang[lang];
    for (const s of d.steps) {
      add(s.npc.text, lang);
      for (const o of s.options) add(o.text, lang);
    }
    add(d.end.text, lang);
  }
for (const c of CARDS) {
  add(c.en, 'en');
  add(c.th, 'th');
}
for (const s of Object.values(SIGNS)) {
  add(s.title.en, 'en');
  add(s.title.th, 'th');
}
for (const w of WORDS) {
  add(w.en, 'en');
  add(w.th, 'th');
}
for (const p of SPY_PAIRS)
  for (const w of [p.a, p.b]) {
    add(w.en, 'en');
    add(w.th, 'th');
  }
console.log(JSON.stringify([...out.values()], null, 1));
