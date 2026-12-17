// The chapter script checker (B-105, B-111). The story checker (check-story.ts) reads the game's
// data; this one reads the NEW story's written scripts (docs/chapter-*-script.md) before they are
// built into the game, with the same rules:
//   npm run check-chapters -w client [-- --strict]
//
// Errors: things that would break the game when built (a line with no meaning, an unknown
// speaker, a lesson with no twin). Warnings: the writing rules (box length, ครับ/ค่ะ, 5 new words).
// With --strict, warnings count as errors.

import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const strict = process.argv.includes('--strict');
const THAI = /[฀-๿]/;
const errors: string[] = [];
const warnings: string[] = [];

// Old story's line ids: the new ones must never clash with them while both exist
const oldIds = new Set([...readFileSync(join(ROOT, 'docs/two-gates-scripts.md'), 'utf8').matchAll(/^\*\*([ET]-[0-9A-Za-z]+) · /gm)].map((m) => m[1]));

interface Mission { id: string; title: string; words: number | null; fullSet: boolean; hearBack: boolean; recap: number; lines: string[] }

for (const file of readdirSync(join(ROOT, 'docs')).filter((f) => /^chapter-\d+-script\.md$/.test(f)).sort()) {
  const text = readFileSync(join(ROOT, 'docs', file), 'utf8');
  const where = (m: string) => `${file}: ${m}`;
  const err = (m: string) => errors.push(where(m));
  const warn = (m: string) => warnings.push(where(m));

  // The cast table: column 2 = English-side speaker labels, column 3 = Thai-side labels
  const cast = { E: new Set<string>(), T: new Set<string>() };
  const castStart = text.indexOf('## Cast');
  if (castStart < 0) err('no "## Cast" table, so speakers can\'t be checked');
  else {
    for (const row of text.slice(castStart).split('\n').slice(1)) {
      if (row.startsWith('## ') || row.startsWith('---')) break;
      if (!row.startsWith('|') || /^\|\s*(Who|-)/.test(row)) continue;
      const c = row.split('|').map((s) => s.trim());
      for (const n of (c[2] ?? '').split(' · ')) if (n) cast.E.add(n.replace(/\*/g, ''));
      for (const n of (c[3] ?? '').split(' · ')) if (n) cast.T.add(n.replace(/\*/g, ''));
    }
  }

  const missions: Mission[] = [];
  const seen = new Set<string>();
  let cur: Mission | null = null;
  let wantWords = false;
  for (const block of text.split(/\n\s*\n/)) {
    const rows = block.trim().split('\n');
    const head = rows[0];
    const m = head.match(/^### ([ET]-C\d+\.\S+) · (.+)$/);
    if (m) {
      cur = { id: m[1], title: m[2], words: null, fullSet: false, hearBack: false, recap: 0, lines: [] };
      if (missions.some((x) => x.id === cur!.id)) err(`mission ${cur.id} appears twice`);
      missions.push(cur);
      wantWords = false;
      continue;
    }
    if (/^#{1,2} /.test(head)) { cur = null; continue; }
    if (!cur) continue;
    if (rows.some((r) => /^\*\*3\. /.test(r))) {
      wantWords = true;
      cur.fullSet = rows.some((r) => /^\*\*3\. /.test(r) && /full set|ครบชุด/.test(r));
    }
    if (wantWords && head.startsWith('|')) {
      cur.words = rows.filter((r) => r.startsWith('|') && !/^\|\s*-/.test(r)).length - 1;
      wantWords = false;
      continue;
    }
    if (/^\*\*6\. /.test(head)) cur.hearBack = true;
    if (/^\*\*9\. /.test(head)) { cur.recap = rows.slice(1).filter((r) => r.startsWith('> ') && r.slice(2).trim()).length; continue; }

    const l = head.match(/^\*\*([ET]-[0-9A-Za-z]+) · (.+?)\*\*\s*(.*)$/);
    if (!l) continue;
    const [, id, who, stage] = l;
    const side = id[0] as 'E' | 'T';
    if (seen.has(id)) err(`line ${id} appears twice`);
    seen.add(id);
    if (oldIds.has(id)) err(`line ${id} has the same id as a line in the old story`);
    if (side !== cur.id[0]) err(`line ${id} sits in mission ${cur.id} on the other side`);
    if (!new RegExp(`^${side}-C\\d+[A-Z]\\d+$`).test(id)) err(`line ${id}: ids look like ${side}-C1A01`);
    if (!cast[side].has(who)) err(`line ${id}: speaker "${who}" isn't in the cast table (${side === 'E' ? 'English' : 'Thai'} side column)`);
    cur.lines.push(id);
    const say = rows.slice(1).filter((r) => r.startsWith('> ')).map((r) => r.slice(2).trim());
    if (rows.length > 1 + say.length) err(`line ${id}: every row after the speaker should start with "> "`);
    if (!say.length) { if (!stage) err(`line ${id} is empty`); continue; }

    if (say.length === 1) {
      const s = say[0];
      if (side === 'E') {
        const words = s.split(/\s+/).filter(Boolean).length;
        const sentences = (s.match(/[.!?]+(?=\s|$)/g) ?? []).length; // "…" inside wobbly speech isn't an end
        if (words > 25 || sentences > 2) warn(`line ${id}: a long box (${words} words, ${sentences} sentences; the rule is 2 sentences, about 25 words)`);
      } else {
        const chars = s.replace(/\s/g, '').length;
        if (chars > 110) warn(`line ${id}: a long box (${chars} Thai characters; the rule is 110)`);
        if (!THAI.test(s)) warn(`line ${id}: no Thai in a Thai-side box (the player's own language). On purpose?`);
      }
      continue;
    }
    // a phrase to learn
    const mean = say[say.length - 1];
    if (!mean.startsWith('= ')) { err(`line ${id}: a phrase to learn ends with "= meaning"`); continue; }
    if (side === 'E') {
      if (say.length !== 3) { err(`line ${id}: an English-side phrase is karaoke, Thai, = meaning (3 rows)`); continue; }
      const [rom, thai] = say;
      if (!/^\*.+\*$/.test(rom) || THAI.test(rom)) err(`line ${id}: the first row should be the karaoke, in *italics* (karaoke first)`);
      if (!THAI.test(thai)) err(`line ${id}: the second row should be the Thai`);
      if (THAI.test(mean)) err(`line ${id}: the meaning should be in English`);
      // politeness (owner, 2026-12-17): the player's Thai to elders and new people ends with ครับ / ค่ะ
      if (who === 'You' && thai.replace(/[\s!?.…·]/g, '').length > 8 && !/ครับ|ค่ะ|คะ/.test(thai))
        warn(`line ${id}: the player's Thai "${thai}" has no ครับ / ค่ะ. Speaking to an elder or someone new? Add it`);
    } else {
      if (say.length !== 2) { err(`line ${id}: a Thai-side phrase is English, = ความหมาย (2 rows)`); continue; }
      if (THAI.test(say[0].replace(/\[[^\]]*\]/g, ''))) err(`line ${id}: the phrase to learn should be English`);
      if (!THAI.test(mean)) err(`line ${id}: the meaning should be in Thai`);
    }
  }

  // Lessons: words, hear back, recap
  for (const ms of missions) {
    const lesson = /\.(\d+|★)$/.test(ms.id);
    if (!ms.lines.length) err(`mission ${ms.id} has no lines`);
    if (!lesson) continue;
    const max = ms.id.endsWith('★') ? 7 : 5;
    if (ms.words === null) err(`lesson ${ms.id} has no words table`);
    else if (ms.words > max && !ms.fullSet) warn(`lesson ${ms.id} teaches ${ms.words} new words or phrases (the rule is at most ${max})`);
    if (!ms.hearBack) warn(`lesson ${ms.id} has no "You might hear back" (B-321)`);
    if (!ms.recap) warn(`lesson ${ms.id} has no recap`);
  }

  // Both sides: every English-side part has its Thai-side twin, in the same order
  const ONE_SIDE = new Set(['M']); // Mo's invitation: for reading Thai script only (§144.3)
  const part = (id: string) => id.replace(/^[ET]-/, '');
  const en = missions.filter((x) => x.id[0] === 'E' && !ONE_SIDE.has(part(x.id).split('.')[1])).map((x) => part(x.id));
  const th = missions.filter((x) => x.id[0] === 'T').map((x) => part(x.id));
  for (const x of en) if (!th.includes(x)) err(`E-${x} has no Thai-side twin T-${x}`);
  for (const x of th) if (!en.includes(x)) err(`T-${x} has no English-side twin E-${x}`);
  if (en.join() !== th.join()) err('the two sides list their parts in a different order');

  console.log(`${file}: ${missions.length} parts, ${seen.size} lines.`);
}

if (warnings.length) {
  console.log(`\n⚠️  ${warnings.length} warnings:`);
  for (const w of warnings) console.log('  - ' + w);
}
if (errors.length) {
  console.log(`\n❌ ${errors.length} errors:`);
  for (const e of errors) console.log('  - ' + e);
}
if (errors.length || (strict && warnings.length)) process.exit(1);
console.log('\n✅ No errors.' + (strict ? ' (strict)' : ''));
