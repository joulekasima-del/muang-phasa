// Lists everything the game can read aloud (words, plus a few short greetings), as JSON:
//   cd client && npx tsx ../scripts/audio-list.ts > list.json
import { SIGNS } from '../client/src/content.ts';
import { audioKey, spoken, type VoiceG } from '../client/src/audiokey.ts';
import { WORDS, SPY_PAIRS } from '../shared/words.ts';
import { CATALOG } from '../client/src/catalog.ts';
import { allWords, ROAD_PLACES, SOLO_LINES } from '../client/src/worddata.ts';
import { VENDORS } from '../client/src/vendors.ts';
import { OFFICER } from '../client/src/arrivaldata.ts';
import { RIDES } from '../client/src/regionart.ts';
import SCRIPT from '../client/src/gatescript.json' with { type: 'json' };
import { VOICES, FAILS, personal } from '../client/src/gatesdata.ts';
import { FINALES, NUMBERS, ORDERS_EN, ORDERS_TH, RUSH_EN, RUSH_TH } from '../client/src/trialwords.ts';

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
// the arrival desk: Khun Malee speaks the language each traveller practises
for (const o of Object.values(OFFICER)) {
  const pick = (x: { th: string; en: string }) => (o.lang === 'th' ? x.th : x.en);
  for (const k of ['hello', 'passport', 'name_', 'sex', 'photo', 'from', 'why', 'done'] as const) addAs(pick(o[k]), o.lang, o.g);
  addAs(pick(o.word), o.lang, 'f');
  for (const y of o.whys) add(pick(y), o.lang);
}
// the Two Gates story: every phrase a player learns, in the voice of whoever says it. Lines
// with the player's name or country are left to the browser voice (names can't be recorded).
for (const [id, l] of Object.entries(SCRIPT.lines as Record<string, { who: string; learn?: string }>)) {
  if (!l.learn || /\[/.test(l.learn)) continue;
  const lang: Lang = id.startsWith('E-') ? 'th' : 'en';
  for (const g of ['m', 'f'] as VoiceG[]) {
    const text = personal(l.learn, lang, { name: '', country: '', g });
    addAs(text, lang, l.who === 'you' ? g : (VOICES[l.who] ?? 'f'));
  }
}
// the answers to choose from in a story (🔊 on each): the funny wrong ones and the mission's other
// phrases, in the player's own voice, both a man's and a woman's
const youSay = (learn: string, lang: Lang) => {
  if (/\[/.test(learn)) return;
  for (const g of ['m', 'f'] as VoiceG[]) addAs(personal(learn, lang, { name: '', country: '', g }), lang, g);
};
for (const [id, fails] of Object.entries(FAILS)) for (const f of fails) youSay(f.learn, id.startsWith('E-') ? 'th' : 'en');
for (const [id, l] of Object.entries(SCRIPT.lines as Record<string, { who: string; learn?: string }>))
  if (l.learn && (l.who === 'you' || l.who === 'thong')) youSay(l.learn, id.startsWith('E-') ? 'th' : 'en');
// the Buddy Trials: numbers, orders, directions and each level's last word, in both languages
for (const w of [...NUMBERS, ...ORDERS_TH, ...ORDERS_EN, ...RUSH_TH, ...RUSH_EN, ...FINALES.flatMap((f) => [f.en, f.th])]) both(w);
console.log(JSON.stringify([...out.values()], null, 1));
