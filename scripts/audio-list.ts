// Lists every sentence the game can read aloud, as JSON:
//   node --experimental-strip-types scripts/audio-list.ts > list.json
import { PHRASES, DIALOGS, CARDS, SIGNS, NPC_VOICE } from '../client/src/content.ts';
import { audioKey, spoken, type VoiceG } from '../client/src/audiokey.ts';
import { WORDS, SPY_PAIRS } from '../shared/words.ts';
import { CATALOG } from '../client/src/catalog.ts';
import { LOY_KRATHONG } from '../client/src/storydata.ts';
import { VISITORS, VISITOR_THANKS } from '../client/src/visitors.ts';

type Lang = 'th' | 'en';
type Who = 'me' | 'noi' | 'ken' | 'lamai';
const out = new Map<string, { key: string; lang: Lang; g: VoiceG; who: Who; text: string }>();
/**
 * Records a sentence in both a man's and a woman's voice (the player's own lines),
 * or, for an NPC's line, in that NPC's voice only.
 */
const add = (text: string, lang: Lang, npc?: Exclude<Who, 'me'>) => {
  for (const g of npc ? [NPC_VOICE[npc]] : (['m', 'f'] as VoiceG[])) {
    const key = audioKey(text, lang, g);
    if (!out.has(key) || npc) out.set(key, { key, lang, g, who: npc ?? 'me', text: spoken(text, g) });
  }
};

for (const list of Object.values(PHRASES))
  for (const p of list) {
    add(p.th, 'th');
    add(p.en, 'en');
  }
for (const [id, byLang] of Object.entries(DIALOGS))
  for (const lang of ['th', 'en'] as Lang[]) {
    const d = byLang[lang];
    const npc = id as keyof typeof NPC_VOICE; // NPC lines: the NPC's own voice
    for (const s of d.steps) {
      add(s.npc.text, lang, npc);
      for (const o of s.options) add(o.text, lang);
    }
    add(d.end.text, lang, npc);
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
// story quest lines, words and reward; lost travellers' questions and answers
for (const st of LOY_KRATHONG.steps)
  for (const l of [...st.lines, st.word]) {
    add(l.th, 'th');
    add(l.en, 'en');
  }
add(LOY_KRATHONG.reward.item.th, 'th');
for (const v of [...VISITORS, VISITOR_THANKS]) {
  add(v.th, 'th');
  add(v.en, 'en');
}
for (const v of VISITORS)
  for (const c of v.choices) {
    add(c.th, 'th');
    add(c.en, 'en');
  }
for (const i of CATALOG) {
  add(i.en, 'en');
  add(i.th, 'th');
}
console.log(JSON.stringify([...out.values()], null, 1));
