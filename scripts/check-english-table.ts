// The English table check (skill: .claude/skills/english-for-thai).
// The owner's table is the main source; the reference only flags. Writes
// docs/english-table/check-report.md and prints a short summary.
//   npm run check-english -w client

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

interface OwnerVerb { no: number; th: string; v1: string; v2: string; v3: string }
interface RefVerb { v1: string; v2: string; v3: string; rank: number; everyday: boolean }
const owner = JSON.parse(read('docs/english-table/owner-table.json')) as {
  who_table: { rows: string[][] };
  tenses: { name: string; formula: string; use: string }[];
  verbs: OwnerVerb[];
};
const ref = JSON.parse(read('.claude/skills/english-for-thai/references/reference.json')) as {
  verbs: RefVerb[];
  who_rows: string[];
  formulas: Record<string, string>;
  meaning_notes: Record<string, { suggest: string; why: string }>;
  set_phrases_outside_table: Record<string, string>;
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const forms = (s: string) => norm(s).split(/\s*\/\s*/).sort().join(' / ');
const ownerSet = new Set(owner.verbs.map((v) => v.v1));
const refBy = new Map(ref.verbs.map((v) => [v.v1, v]));
const out: string[] = [];
let flags = 0;
const flag = (line: string) => { flags++; out.push(`- ${line}`); };

out.push('# English table check', '', `Run: ${new Date().toISOString().slice(0, 10)}. The owner's table is the main source; every line below is a flag for the owner to decide, not a change.`, '');

// 1. Forms
out.push('## 1. Verb forms (V2 / V3)', '');
let n = flags;
for (const v of owner.verbs) {
  const r = refBy.get(v.v1);
  if (!r) continue;
  if (forms(v.v2) !== forms(r.v2)) flag(`**${v.v1}** V2: table *${v.v2}*, reference *${r.v2}*`);
  if (forms(v.v3) !== forms(r.v3)) flag(`**${v.v1}** V3: table *${v.v3}*, reference *${r.v3}*`);
}
if (flags === n) out.push(`All ${owner.verbs.length} match. ✓`);

// 2. Formulas, and the Thai "use" lines' typos
out.push('', '## 2. Tense formulas', '');
n = flags;
for (const t of owner.tenses) {
  const want = ref.formulas[t.name];
  if (!want) continue;
  // Spaces and + are layout only: "will + have + been" = "will have been"
  const a = norm(t.formula).replace(/[\s+]/g, '');
  const b = norm(want.replace(/\s*\(.*\)$/, '')).replace(/[\s+]/g, '');
  if (a !== b) flag(`**${t.name}**: table *${t.formula}*, reference *${want}*`);
  if (t.use.includes('ทีกำลัง')) flag(`**${t.name}** (Thai): *ทีกำลัง* looks like a typo for *ที่กำลัง*`);
}
if (flags === n) out.push('All 12 match. ✓');

// 3. Who-table rows
out.push('', '## 3. Who-table rows', '');
n = flags;
const have = owner.who_table.rows.map((r) => norm(r[0]));
for (const row of ref.who_rows) if (!have.includes(norm(row))) flag(`Row **${row}** is missing`);
if (flags === n) out.push('All rows there. ✓');

// 4. Meanings
out.push('', '## 4. Thai meanings that may mislead', '');
n = flags;
for (const v of owner.verbs) {
  const m = ref.meaning_notes[v.v1];
  // Fine once the owner's meaning has the suggestion's first (main) meaning
  const main = m?.suggest.split(' / ')[0].trim();
  if (m && !v.th.split(' / ').map((x) => x.trim()).includes(main!)) flag(`**${v.v1}** = *${v.th}* → maybe *${m.suggest}*. ${m.why}`);
}
if (flags === n) out.push('None. ✓');

// 5. Coverage
out.push('', `## 5. Everyday verbs not in the ${owner.verbs.length}`, '', 'Common verbs a beginner meets that the table leaves out. Teach them as set phrases, or add a bonus page if the owner agrees.', '');
const missing = ref.verbs.filter((v) => v.everyday && !ownerSet.has(v.v1)).sort((a, b) => a.rank - b.rank);
for (const v of missing) {
  const p = ref.set_phrases_outside_table[v.v1];
  flag(`**${v.v1}** (about #${v.rank} in common English)${p ? `: *${p}*` : ''}`);
}
const top30 = ref.verbs.filter((v) => v.rank <= 30).map((v) => v.v1);
const inTop = top30.filter((v) => ownerSet.has(v)).length;
out.push('', `Note: ${inTop} of the 30 most common English verbs are in the table. ✓`);

// 6. Chapters: verbs the Thai-side lessons use
const PAGES_OPEN: Record<number, number> = { 1: 10, 2: 25, 3: 40, 4: 50, 5: 60 }; // 51-60 = the bonus page
const allVerbs = new Map<string, string>(); // any form -> v1
const addForms = (v1: string, v2: string, v3: string) => {
  const ing = v1.endsWith('e') && v1 !== 'be' && v1 !== 'see' ? v1.slice(0, -1) + 'ing' : /^(sit|win|swim|run|stop|get|put|let)$/.test(v1) ? v1 + v1.slice(-1) + 'ing' : v1 + 'ing';
  for (const f of [v1, v1 + 's', v1 + 'es', ing, ...v2.split(' / '), ...v3.split(' / ')]) if (!allVerbs.has(f)) allVerbs.set(f, v1);
};
for (const v of owner.verbs) addForms(v.v1, v.v2, v.v3);
for (const v of ref.verbs) addForms(v.v1, v.v2, v.v3);
for (const v of Object.keys(ref.set_phrases_outside_table)) if (!allVerbs.has(v)) allVerbs.set(v, v);
for (const f of ['am', 'is', 'are', "i'm", "you're", "it's", "he's", "she's", "we're", "they're"]) allVerbs.set(f, 'be');
const SKIP = new Set(['can', 'will', 'do', 'does']); // helpers, taught with their tense

out.push('', '## 6. Chapters (Thai-side lessons)', '');
for (const file of readdirSync(join(ROOT, 'docs')).filter((f) => /^chapter-\d+.*\.md$/.test(f)).sort()) {
  const ch = Number(file.match(/^chapter-(\d+)/)![1]);
  const text = read('docs/' + file);
  const start = text.indexOf('## Chapter ' + ch + ' · Thai side');
  if (start < 0) continue;
  const end = text.indexOf('\n## ', start + 5);
  const rows = text.slice(start, end < 0 ? undefined : end).split('\n').filter((l) => /^\| \*\*(\d|★)/.test(l));
  out.push(`### ${file} (Chapter ${ch}: verb pages open up to verb ${PAGES_OPEN[ch] ?? 50})`, '');
  const picked: string[] = [];
  const outside = new Map<string, string[]>();
  for (const row of rows) {
    const cells = row.split('|').map((c) => c.trim());
    const lesson = cells[1].replace(/\*/g, '');
    const learn = (cells[3] ?? '') + ' ' + (cells[4] ?? '');
    for (const m of learn.matchAll(/Verb book[^:]*:\s*\*\*([^*]+)\*\*/gi)) for (const v of m[1].split(',').map((s) => s.trim())) picked.push(v + ' (' + lesson.split(' ')[0] + ')');
    for (const w of learn.toLowerCase().replace(/[*_`]/g, '').match(/[a-z']+/g) ?? []) {
      const v1 = allVerbs.get(w);
      if (!v1 || SKIP.has(w) || v1 === 'be') continue;
      if (!ownerSet.has(v1)) outside.set(v1, [...(outside.get(v1) ?? []), lesson.split(' ')[0]]);
    }
  }
  const pickedV1 = picked.map((p) => p.split(' ')[0]);
  out.push(`Verb book picks (${pickedV1.length}): ${picked.join(', ') || 'none yet'}`, '');
  for (const v of pickedV1) {
    const o = owner.verbs.find((x) => x.v1 === v);
    if (!o) flag(`**${v}** is picked for the verb book but isn't in the owner's table`);
    else if (o.no > (PAGES_OPEN[ch] ?? 50) && pickedV1.length > (PAGES_OPEN[ch] ?? 50)) flag(`**${v}** (#${o.no}) is beyond this chapter's pages`);
  }
  if (pickedV1.length > 10 * Math.ceil((PAGES_OPEN[ch] ?? 50) / 10)) flag(`More verb-book picks than this chapter's pages hold`);
  for (const [v, where] of outside) flag(`**${v}** is used in ${[...new Set(where)].join(', ')} but isn't in the table: teach as a set phrase${ref.set_phrases_outside_table[v] ? ` (*${ref.set_phrases_outside_table[v]}*)` : ''}`);
  out.push('');
}

out.push('', `**${flags} flags.** The owner decides each one; fix the Google Sheet, then re-copy it to docs/english-table/owner-table.json.`);
writeFileSync(join(ROOT, 'docs/english-table/check-report.md'), out.join('\n') + '\n');
console.log(`English table check: ${flags} flags → docs/english-table/check-report.md`);
