// The story checker (tracker B-111). Runs before every build and on its own:
//   cd client && npx tsx ../scripts/check-story.ts [--strict]
//
// Errors stop the build. They're things that break the game: a line that doesn't exist, a
// speaker the game doesn't know, a mission nobody can reach, a learned phrase with no meaning.
// Warnings are things to fix when the story is rewritten (B-105): boxes over the length rule
// (docs/release-plan.md: one box is at most 2 sentences, about 25 English words). With --strict,
// warnings count as errors too (for the new chapters, once the old story is gone).

import { MISSIONS, SCRIPT_DATA, SPEAKERS, VOICES, FAILS, MISSION_PIC, LINE_PIC, LINE_FX, FAIL_FX, TOWN_FX } from '../client/src/gatesdata.ts';
import { VENDORS } from '../client/src/vendors.ts';

const strict = process.argv.includes('--strict');
const errors: string[] = [];
const warnings: string[] = [];
const err = (m: string) => errors.push(m);
const warn = (m: string) => warnings.push(m);

const THAI = /[฀-๿]/;
const { missions: scriptMissions, lines } = SCRIPT_DATA;
const gateOf = (id: string) => (id.startsWith('E-') ? 'en' : id.startsWith('T-') ? 'th' : null);

// ---------- 1. Missions: each one in the game has its lines, and each script mission is used ----------
const used = new Set<string>(); // line ids some mission plays
const gameMissionIds = new Set<string>();
for (const track of ['en', 'th'] as const) {
  for (const m of MISSIONS[track]) {
    if (gameMissionIds.has(m.id)) err(`Mission ${m.id} is listed twice`);
    gameMissionIds.add(m.id);
    if (gateOf(m.id) !== track) err(`Mission ${m.id} is on the ${track} track but its id says otherwise`);
    if (!m.steps.length) err(`Mission ${m.id} has no steps, so it can never be finished`);
    if (!(m.coins >= 0)) err(`Mission ${m.id} has no coin reward`);
    if (!m.title.en || !m.title.th) err(`Mission ${m.id} needs a title in both languages`);
    const sm = scriptMissions[m.id];
    if (m.trial === undefined && !sm) err(`Mission ${m.id} has no lines in the script (gatescript.json)`);
    if (m.intro) {
      if (!lines[m.intro]) err(`Mission ${m.id}: its intro line ${m.intro} doesn't exist`);
      used.add(m.intro);
    }
    for (const st of m.steps) {
      if (!st.go.en || !st.go.th) err(`Mission ${m.id}: a step needs its "where to go" in both languages`);
      for (const id of st.lines ?? []) {
        if (!lines[id]) err(`Mission ${m.id}: step line ${id} doesn't exist`);
        used.add(id);
      }
    }
  }
}
for (const [id, sm] of Object.entries(scriptMissions)) {
  if (!gameMissionIds.has(id) && !/-L\d/.test(id)) err(`Script mission ${id} isn't in the game (gatesdata.ts MISSIONS), so nobody can reach it`);
  if (!sm.lines.length && !sm.recap.length) err(`Script mission ${id} has no lines`);
  for (const lid of sm.lines) {
    if (!lines[lid]) err(`Script mission ${id}: line ${lid} doesn't exist`);
    used.add(lid);
  }
  // the recap is text, said at the end of the mission
  for (const r of sm.recap) if (!r.trim()) err(`Script mission ${id}: an empty recap line`);
}

// ---------- 2. Both sides: every English-side mission has its Thai-side twin, in the same place ----------
const ids = (t: 'en' | 'th') => MISSIONS[t].map((m) => m.id.slice(2));
const en = ids('en'), th = ids('th');
for (const x of en) if (!th.includes(x)) err(`Mission E-${x} has no Thai-side twin T-${x}`);
for (const x of th) if (!en.includes(x)) err(`Mission T-${x} has no English-side twin E-${x}`);
if (en.join() !== th.filter((x) => en.includes(x)).join()) err('The two sides list their missions in a different order');

// ---------- 3. Lines: a speaker the game knows, something to show, and the right language ----------
for (const [id, l] of Object.entries(lines)) {
  const gate = gateOf(id);
  if (!gate) err(`Line ${id}: its id should start with E- or T-`);
  if (!used.has(id)) err(`Line ${id} is never played (no mission uses it)`);
  if (!l.who) err(`Line ${id} has no speaker`);
  else if (!(l.who in SPEAKERS)) err(`Line ${id}: speaker "${l.who}" isn't in SPEAKERS (gatesdata.ts)`);
  if (!l.say && !l.learn && !l.stage) err(`Line ${id} is empty`);
  if (l.learn) {
    if (!l.mean) err(`Line ${id}: the phrase "${l.learn}" has no meaning (mean)`);
    if (gate === 'en' && !l.rom) err(`Line ${id}: the Thai phrase has no karaoke (rom)`);
    if (gate === 'en' && !THAI.test(l.learn)) err(`Line ${id}: an English-side phrase to learn should be Thai`);
    if (gate === 'th' && THAI.test(l.learn.replace(/\[[^\]]*\]/g, ''))) err(`Line ${id}: a Thai-side phrase to learn should be English`);
    if (l.who !== 'you' && l.who !== 'stage' && !(l.who in VOICES)) err(`Line ${id}: "${l.who}" says a phrase but has no voice (VOICES)`);
  }
  // politeness (owner, 2026-12-17): the player's Thai to elders and new people ends with ครับ / ค่ะ.
  // One-word answers (a number, a name) are fine; casual lines to friends get a `casual` mark later.
  if (gate === 'en' && l.who === 'you' && l.learn && l.learn.replace(/[\s!?.…]/g, '').length > 8 &&
      !/ครับ|ค่ะ|คะ|นะคะ|khráp|khâ|khá/.test(l.learn + ' ' + (l.rom ?? ''))) {
    warn(`Line ${id}: the player's Thai "${l.learn}" has no ครับ / ค่ะ. Speaking to an elder or someone new? Add it`);
  }
  // the player's own language: English on the English side, Thai on the Thai side
  for (const [k, text] of [['say', l.say], ['mean', l.mean], ['stage', l.stage]] as const) {
    if (!text) continue;
    // a warning, not an error: a townsperson may try out English on purpose (Uncle Khiao, T-K06)
    if (gate === 'th' && !THAI.test(text)) warn(`Line ${id}: its ${k} has no Thai (the player's own language). On purpose?`);
  }
  // the box length rule
  if (l.say) {
    if (gate === 'en') {
      const words = l.say.split(/\s+/).filter(Boolean).length;
      const sentences = (l.say.match(/[.!?…]+(\s|$)/g) ?? []).length;
      if (words > 25 || sentences > 2) warn(`Line ${id}: a long box (${words} words, ${sentences} sentences; the rule is 2 sentences, about 25 words)`);
    } else if (gate === 'th') {
      const chars = l.say.replace(/\s/g, '').length;
      if (chars > 110) warn(`Line ${id}: a long box (${chars} Thai characters; the rule is 2 short phrases)`);
    }
  }
}

// ---------- 4. Everything that points at a line or mission points at a real one ----------
const known = (what: string, keys: string[], exists: (k: string) => boolean) => {
  for (const k of keys) if (!exists(k)) err(`${what}: ${k} doesn't exist`);
};
known('A wrong answer (FAILS)', Object.keys(FAILS), (k) => !!lines[k]);
known('A mission picture (MISSION_PIC)', Object.keys(MISSION_PIC), (k) => gameMissionIds.has(k));
known('A line picture (LINE_PIC)', Object.keys(LINE_PIC), (k) => !!lines[k]);
known('A line moment (LINE_FX)', Object.keys(LINE_FX), (k) => !!lines[k]);
known('A wrong-answer moment (FAIL_FX)', Object.keys(FAIL_FX), (k) => !!lines[k]);
known('A town moment (TOWN_FX)', Object.keys(TOWN_FX), (k) => !!lines[k]);
for (const [id, fs] of Object.entries(FAILS))
  for (const f of fs) for (const r of f.react) if (!(r.who in SPEAKERS)) err(`Wrong answer for ${id}: speaker "${r.who}" isn't in SPEAKERS`);

// ---------- 5. One name, one character (vision §155.1) ----------
// Titles don't make a name different: Auntie Mon and Grandpa Mon clash.
const TITLES = /^(auntie|uncle|khun|nong|pa|mae|yai|ta|grandma|grandpa|granny|kru|mr|mrs|lord|captain|maestro|postie|ghost|the|old|little|big|nang|phi|other|your|ป้า|ลุง|คุณ|น้อง|แม่|ยาย|ตา|ครู|เจ้า|ผี|นาง|พี่)\s*/i;
const core = (name: string) => {
  let n = name.trim();
  for (let i = 0; i < 4; i++) n = n.replace(TITLES, '');
  return n.toLowerCase();
};
const NOT_PEOPLE = new Set(['you', 'partner', 'stage', 'result', 'ticket', 'card', 'list']);
const people: [string, string][] = []; // [who, name]
for (const [id, n] of Object.entries(SPEAKERS)) if (!NOT_PEOPLE.has(id) && n.en) people.push([`speaker ${id}`, n.en]);
for (const [id, v] of Object.entries(VENDORS)) people.push([`vendor ${id}`, v.name.en]);
const byCore = new Map<string, string[]>();
for (const [who, name] of people) {
  const c = core(name);
  if (!c) continue;
  byCore.set(c, [...(byCore.get(c) ?? []), `${name} (${who})`]);
}
// Pairs named for what they are, not a shared name (owner can rename them later)
const PAIRS = new Set(['yak']);
/** One person who is both a story speaker and a stall keeper. */
const SAME_PERSON: Record<string, string> = { 'speaker lek': 'Lek', 'vendor lek': 'Lek' };
for (const [c, list] of byCore) {
  if (PAIRS.has(c)) continue;
  // the same person in two places counts once (Lek drives the motorbike taxi in the story and at his stand)
  const persons = new Set(list.map((x) => SAME_PERSON[x.replace(/^.*\((.*)\)$/, '$1')] ?? x));
  if (persons.size > 1) err(`Two characters share the name "${c}": ${list.join(', ')}`);
}

// ---------- report ----------
const lineCount = Object.keys(lines).length;
console.log(`Story check: ${gameMissionIds.size} missions, ${lineCount} lines, ${people.length} named characters.`);
if (warnings.length) {
  console.log(`\n⚠️  ${warnings.length} warnings (fix when the story is rewritten):`);
  for (const w of warnings.slice(0, strict ? warnings.length : 8)) console.log('  - ' + w);
  if (!strict && warnings.length > 8) console.log(`  … and ${warnings.length - 8} more (run with --strict to see all)`);
}
const fail = strict ? [...errors, ...warnings] : errors;
if (errors.length) {
  console.log(`\n❌ ${errors.length} errors:`);
  for (const e of errors) console.log('  - ' + e);
}
if (fail.length) process.exit(1);
console.log('\n✅ No errors.');
