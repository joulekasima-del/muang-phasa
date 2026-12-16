// The build tracker board (dev only: http://127.0.0.1:5173/tracker.html).
// It reads docs/build-tracker.md, the one source of truth, and shows each step as a card.
// Notes typed on a card stay in this browser; "Copy notes for Claude" copies them with their IDs.

import md from '../../docs/build-tracker.md?raw';
import { watchThaiSpacing } from './thai';

interface Step { id: string; step: string; status: string; you: boolean; dep: string; notes: string }
interface Phase { title: string; note: string; steps: Step[] }

const NOTES_KEY = 'mp.trackerNotes';
const notes: Record<string, string> = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}');
const saveNotes = () => localStorage.setItem(NOTES_KEY, JSON.stringify(notes));

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'you', label: '👤 Needs you' },
  { key: 'wait', label: '🔒 Waiting' },
  { key: 'todo', label: '⬜ To do' },
  { key: 'done', label: '✅ Done' },
] as const;
type FilterKey = (typeof FILTERS)[number]['key'];
let filter: FilterKey = 'all';

const STATUS_NAME: Record<string, string> = { '✅': 'done', '🟡': 'in progress', '⬜': 'to do', '🔒': 'waiting', '💤': 'later' };

/** Splits the markdown into phases and their table rows. */
function parse(text: string): Phase[] {
  const phases: Phase[] = [];
  let cur: Phase | null = null;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('## ')) {
      cur = { title: line.slice(3), note: '', steps: [] };
      phases.push(cur);
    } else if (cur && /^\| B-\d+/.test(line)) {
      const c = line.split('|').slice(1, -1).map((s) => s.trim());
      cur.steps.push({ id: c[0], step: c[1], status: c[2], you: c[3].includes('👤'), dep: c[4], notes: c[5] ?? '' });
    } else if (cur && line && !line.startsWith('|') && !line.startsWith('---') && !cur.steps.length) {
      cur.note += (cur.note ? ' ' : '') + line;
    }
  }
  return phases;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
/** A little markdown: `code`, **bold**, *italic*. */
const inline = (s: string) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');

const isDone = (s: Step) => s.status.includes('✅');
const shows = (s: Step) =>
  filter === 'all' ||
  (filter === 'you' && s.you && !isDone(s)) ||
  (filter === 'wait' && s.status.includes('🔒')) ||
  (filter === 'todo' && (s.status.includes('⬜') || s.status.includes('🟡'))) ||
  (filter === 'done' && isDone(s));

const phases = parse(md);
const app = document.getElementById('app')!;

function render() {
  const all = phases.flatMap((p) => p.steps);
  const done = all.filter(isDone).length;
  const you = all.filter((s) => s.you && !isDone(s)).length;
  document.getElementById('overall')!.textContent = `${done} of ${all.length} steps done · ${you} need you`;
  document.getElementById('filters')!.innerHTML = FILTERS.map(
    (f) => `<button data-f="${f.key}" class="${f.key === filter ? 'on' : ''}">${f.label}</button>`,
  ).join('');

  app.innerHTML =
    `<div class="intro">The plan from <code>docs/build-tracker.md</code>. Click a card's <b>Note</b> to write a request, then <b>Copy notes for Claude</b> and paste it in the chat. Orange edge = needs you.</div>` +
    phases
      .map((p) => {
        const steps = p.steps.filter(shows);
        if (!steps.length) return '';
        const d = p.steps.filter(isDone).length;
        const pct = Math.round((d / Math.max(1, p.steps.length)) * 100);
        return `<section><h2>${inline(p.title)} <span class="count">${d} / ${p.steps.length}</span></h2>
          <div class="bar"><i style="width:${pct}%"></i></div>
          ${p.note ? `<p class="phase-note">${inline(p.note)}</p>` : ''}
          <div class="cards">${steps.map(card).join('')}</div></section>`;
      })
      .join('');
}

function card(s: Step) {
  const icon = [...s.status][0] ?? '';
  const cls = [isDone(s) ? 'done' : '', s.status.includes('🔒') ? 'wait' : '', s.you && !isDone(s) ? 'you' : '', notes[s.id] ? 'has-note' : '']
    .filter(Boolean)
    .join(' ');
  return `<div class="card ${cls}" data-id="${s.id}">
    <div class="top2"><span class="id">${s.id}</span><span class="st">${icon} ${STATUS_NAME[icon] ?? ''}</span>${s.you ? '<span class="needs">👤 you</span>' : ''}</div>
    <div class="step">${inline(s.step)}</div>
    ${s.dep && s.dep !== '—' ? `<div class="meta">After: ${inline(s.dep)}</div>` : ''}
    ${s.notes ? `<div class="meta">${inline(s.notes)}</div>` : ''}
    <button class="note-btn" data-note="${s.id}">${notes[s.id] ? '✎ Your note' : '✎ Note'}</button>
    ${notes[s.id] !== undefined && open.has(s.id) ? `<textarea data-ta="${s.id}" placeholder="What should change?">${esc(notes[s.id])}</textarea>` : ''}
  </div>`;
}

const open = new Set<string>();

document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const f = t.closest<HTMLElement>('[data-f]');
  if (f) {
    filter = f.dataset.f as FilterKey;
    render();
    return;
  }
  const n = t.closest<HTMLElement>('[data-note]');
  if (n) {
    const id = n.dataset.note!;
    if (open.has(id)) open.delete(id);
    else {
      open.add(id);
      notes[id] ??= '';
    }
    render();
    (document.querySelector(`[data-ta="${id}"]`) as HTMLTextAreaElement | null)?.focus();
  }
});

document.addEventListener('input', (e) => {
  const ta = e.target as HTMLTextAreaElement;
  if (!ta.dataset.ta) return;
  notes[ta.dataset.ta] = ta.value;
  saveNotes();
});

document.getElementById('copy')!.addEventListener('click', async () => {
  const text = Object.entries(notes)
    .filter(([, v]) => v.trim())
    .map(([id, v]) => `${id}: ${v.trim()}`)
    .join('\n');
  const msg = text ? 'Notes copied. Paste them in the chat.' : 'No notes yet.';
  if (text) await navigator.clipboard.writeText(text).catch(() => {});
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.append(el);
  setTimeout(() => el.remove(), 2200);
});

render();
watchThaiSpacing();
