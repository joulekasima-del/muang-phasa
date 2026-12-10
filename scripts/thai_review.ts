// Writes docs/thai-review.md: every piece of Thai the story shows, mission by mission, for a
// native speaker to read and tick. Re-run after changing the script:
//   cd client && npx tsx ../scripts/thai_review.ts
import { writeFileSync } from 'node:fs';
import SCRIPT from '../client/src/gatescript.json' with { type: 'json' };
import { FAILS, SPEAKERS } from '../client/src/gatesdata.ts';

type Line = { who: string; say?: string; stage?: string; learn?: string; rom?: string; mean?: string };
const lines = SCRIPT.lines as Record<string, Line>;
const missions = SCRIPT.missions as Record<string, { title: string; lines: string[]; recap: string[] }>;
const thai = (s?: string) => !!s && /[฀-๿]/.test(s);
const cell = (s = '') => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');
const name = (who: string) => (who === 'you' ? 'You' : who === 'stage' ? 'Scene' : (SPEAKERS[who]?.th ?? who));

const out: string[] = [
  '# Thai review sheet',
  '',
  'Every piece of Thai in the Two Gates story (Levels 0 to 2), in the order players meet it. Made by `scripts/thai_review.ts` from `docs/two-gates-scripts.md`; fix lines there, not here.',
  '',
  '**How to use it:** read each row. If it is natural and correct, leave it. If not, write the better Thai in the last column (or tell me the line id, such as `T-K14`).',
  '',
  '- **English Gate** (English speakers learning Thai): only the Thai phrases players learn, with the karaoke. Lines marked *wrong on purpose* are the funny wrong answers; check that they are wrong in the intended way.',
  '- **Thai Gate** (Thai speakers learning English): all the Thai a Thai player reads: dialogue, scene notes, meanings, the Thai-letter karaoke of English, the wrong-answer jokes and Phaya Naga\'s recaps.',
  "- In the Thai-letter karaoke, a letter in braces, such as วอน{ท}, is a final sound English speakers say out loud. The game shows it as a small red letter instead of ์, so Thai readers don't drop it.",
  '',
];

for (const id of SCRIPT.order as string[]) {
  const m = missions[id];
  const rows: string[] = [];
  const en = id.startsWith('E-');
  for (const lid of m.lines) {
    const l = lines[lid];
    if (!l) continue;
    if (en) {
      if (thai(l.learn)) rows.push(`| ${lid} | ${name(l.who)} | ${cell(l.learn)} | ${cell(l.rom)} | ${cell(l.mean)} | |`);
      for (const f of FAILS[lid] ?? []) rows.push(`| ${lid} ✗ | ${name(l.who)} | ${cell(f.learn)} | ${cell(f.rom)} | *wrong on purpose* | |`);
      if (thai(l.say)) rows.push(`| ${lid} | ${name(l.who)} | ${cell(l.say)} | | | |`);
    } else {
      if (thai(l.stage)) rows.push(`| ${lid} | (${name(l.who)}) | ${cell(l.stage)} | | | |`);
      if (thai(l.say)) rows.push(`| ${lid} | ${name(l.who)} | ${cell(l.say)} | | | |`);
      if (l.learn) rows.push(`| ${lid} | ${name(l.who)} | ${cell(l.mean)} | ${cell(l.rom)} | ${cell(l.learn)} | |`);
      for (const f of FAILS[lid] ?? []) {
        rows.push(`| ${lid} ✗ | ${name(l.who)} | | ${cell(f.rom)} | ${cell(f.learn)} *(wrong on purpose)* | |`);
        for (const r of f.react) if (thai(r.say)) rows.push(`| ${lid} ✗ | ${name(r.who)} | ${cell(r.say)} | | | |`);
      }
    }
  }
  for (const r of m.recap) if (thai(r)) rows.push(`| recap | ${name('naga')} | ${cell(r)} | | | |`);
  if (!rows.length) continue;
  out.push(`## ${id} · ${m.title}`, '');
  out.push(en ? '| Line | Who | Thai | Karaoke | Meaning | Your fix |' : '| Line | Who | Thai | Thai-letter karaoke | English | Your fix |');
  out.push('|---|---|---|---|---|---|', ...rows, '');
}
writeFileSync(new URL('../docs/thai-review.md', import.meta.url), out.join('\n'));
console.log(`docs/thai-review.md: ${out.filter((l) => l.startsWith('| ') && !l.startsWith('| Line')).length} rows`);
