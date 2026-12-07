// Lists everything the game can read aloud (words, plus a few short greetings), as JSON:
//   node --experimental-strip-types scripts/audio-list.ts > list.json
import { SIGNS } from '../client/src/content.ts';
import { audioKey, spoken, type VoiceG } from '../client/src/audiokey.ts';
import { WORDS, SPY_PAIRS } from '../shared/words.ts';
import { CATALOG } from '../client/src/catalog.ts';
import { LOY_KRATHONG } from '../client/src/storydata.ts';
import { allWords, ROAD_PLACES, SOLO_LINES } from '../client/src/worddata.ts';
import { VENDORS } from '../client/src/vendors.ts';
import { OFFICER } from '../client/src/arrivaldata.ts';
import { RIDES } from '../client/src/regionart.ts';

type Lang = 'th' | 'en';
type Who = 'me';
const out = new Map<string, { key: string; lang: Lang; g: VoiceG; who: Who; text: string }>();
/** Records a word in both a man's and a woman's voice (anyone in town may say it). */
const add = (text: string, lang: Lang) => {
  for (const g of ['m', 'f'] as VoiceG[]) {
    const key = audioKey(text, lang, g);
    if (!out.has(key)) out.set(key, { key, lang, g, who: 'me', text: spoken(text, g) });
  }
};
/** A line always said in one voice (a shopkeeper, an officer, a solo-game host). */
const addAs = (text: string, lang: Lang, g: VoiceG) => {
  const key = audioKey(text, lang, g);
  if (!out.has(key)) out.set(key, { key, lang, g, who: 'me', text: spoken(text, g) });
};
const both = (x: { th: string; en: string }) => {
  add(x.th, 'th');
  add(x.en, 'en');
};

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
// the story's words and its reward
for (const st of LOY_KRATHONG.steps) both(st.word);
add(LOY_KRATHONG.reward.item.th, 'th');
for (const i of CATALOG) {
  add(i.en, 'en');
  add(i.th, 'th');
}
// the town's words, road-trip signs and vehicles (said in the player's own voice)
for (const w of allWords()) both(w);
for (const p of Object.values(ROAD_PLACES)) both(p);
for (const r of RIDES) if (r) both(r);
// shopkeepers and solo-game hosts, in their own voice
for (const v of Object.values(VENDORS)) {
  addAs(v.hello.th, 'th', v.g);
  addAs(v.hello.en, 'en', v.g);
}
for (const l of Object.values(SOLO_LINES)) {
  addAs(l.th, 'th', l.g);
  addAs(l.en, 'en', l.g);
}
// the arrival desk: each officer speaks the language their visitors are learning
for (const o of Object.values(OFFICER)) {
  const pick = (x: { th: string; en: string }) => (o.lang === 'th' ? x.th : x.en);
  for (const k of ['hello', 'passport', 'name_', 'sex', 'photo', 'from', 'why', 'done'] as const) addAs(pick(o[k]), o.lang, o.g);
  addAs(pick(o.word), o.lang, 'f');
  for (const y of o.whys) add(pick(y), o.lang);
}
console.log(JSON.stringify([...out.values()], null, 1));
