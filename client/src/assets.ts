// The Asset Library (client/assets.html, dev only): every object the game draws.
// Redrawn objects show the four steps of the drawing process (assetkit.ts) side by side,
// like a pixel-art tutorial, plus how they look in the game. The rest show as they are now,
// waiting for their turn. Notes work like the Story Board: write one on an object or on one
// step (barrel/shading), then "Copy notes for Claude" and paste it into the chat.

import { STAGES, drawStage, drawSprite, type Stage } from './assetkit';
import { ASSETS } from './assetdefs';
import { spriteCatalog } from './art';

const NOTES_KEY = 'al.notes.v1';
const VIEW_KEY = 'al.view.v1';
type Tab = 'hand' | 'auto' | 'kept';
let view: { tab: Tab; zoom: number } = { tab: 'hand', zoom: 6 };
let notes: Record<string, { text: string; label: string }> = {};
try {
  view = { ...view, ...JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}') };
  notes = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}');
} catch {
  /* fresh start */
}
const saveView = () => localStorage.setItem(VIEW_KEY, JSON.stringify(view));
const saveNotes = () => localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const STEP_NAME: Record<Stage, string> = { rough: '1 · Rough shape', outline: '2 · Outline', shading: '3 · Shading', polish: '4 · Polish!' };
const catalog = spriteCatalog();
const autos = catalog.filter((s) => s.kind === 'auto');
const kept = catalog.filter((s) => s.kind === 'kept');
if (!['hand', 'auto', 'kept'].includes(view.tab)) view.tab = 'hand';

const root = document.getElementById('root')!;

function noteUi(id: string, label: string) {
  const n = notes[id]?.text ?? '';
  return `<div class="note-row"><button class="note-btn${n ? ' has' : ''}" data-note="${esc(id)}" data-label="${esc(label)}">✏️ ${n ? 'Your note' : 'Note'}</button>${n ? `<textarea class="note" data-for="${esc(id)}" data-label="${esc(label)}">${esc(n)}</textarea>` : ''}</div>`;
}
const noted = (id: string) => Object.keys(notes).some((k) => (k === id || k.startsWith(id + '/')) && notes[k].text.trim());

function render() {
  const n = Object.values(notes).filter((x) => x.text.trim()).length;
  const z = view.zoom;
  const help = `<div class="help"><h2>How the Asset Library works</h2><ol>
    <li>Every object is drawn the way a pixel artist draws, in four steps:</li>
    </ol><div class="steps"><span>1 · Rough shape: flat colour blocks</span><span>2 · Outline: a dark line round it, and the inner lines</span><span>3 · Shading: light from the top left</span><span>4 · Polish: deep shadows, lit edges, highlights, texture</span><span>🌿 In the game: real size ×2 on grass</span></div>
    <ol start="2"><li><b>✋ Hand-drawn</b>: drawn from scratch, letter by letter. <b>⚙️ Four steps from the old picture</b>: the old shape, put through the same four steps with the game's one palette; the old picture is shown first so you can compare. <b>📌 Kept</b>: left as they are (light, the lanterns from your photos, and the ones where you chose the Before picture). Everything else uses the <b>4 · Polish</b> step in the game, story pictures included.</li>
    <li>Every object has an ID: its name in the game, like <code>barrel</code>. A note on one step gets <code>barrel/shading</code>. Write <i>hand-draw</i> on any ⚙️ object you want drawn from scratch.</li>
    <li>Press ✏️ Note, write what to change, then 📋 Copy notes for Claude and paste it into the chat.</li></ol></div>`;
  const tabs = `<nav class="tabs"><button data-tab="hand" class="${view.tab === 'hand' ? 'on' : ''}">✋ Hand-drawn <span class="n">${ASSETS.length}</span></button><button data-tab="auto" class="${view.tab === 'auto' ? 'on' : ''}">⚙️ Four steps from the old picture <span class="n">${autos.length}</span></button><button data-tab="kept" class="${view.tab === 'kept' ? 'on' : ''}">📌 Kept <span class="n">${kept.length}</span></button></nav>`;
  const row = (key: string, name: string, sub: string, withOld: boolean) => {
    const before = withOld ? `<div class="stage before"><span class="lbl">🕰️ Before</span><canvas data-old="${key}"></canvas></div>` : '';
    const stages = STAGES.map((s) => `<div class="stage"><span class="lbl">${STEP_NAME[s]}</span><canvas data-a="${key}" data-s="${s}"></canvas>${noteUi(`${key}/${s}`, `${name} · ${s}`)}</div>`).join('');
    return `<section class="asset${noted(key) ? ' noted' : ''}" data-key="${key}"><div class="a-head"><span class="id">${key}</span><b>${esc(name)}</b><small>${esc(sub)}</small></div>
      <div class="stages">${before}${stages}<div class="stage game"><span class="lbl">🌿 In the game</span><canvas data-a="${key}" data-s="game"></canvas>${noteUi(key, name)}</div></div></section>`;
  };
  let body = '';
  if (view.tab === 'hand') body = ASSETS.map((a) => row(a.key, a.name, `${a.where} · ${a.size[0]}×${a.size[1]} px`, false)).join('');
  else {
    const list = view.tab === 'auto' ? autos : kept;
    const groups = [...new Set(list.map((o) => o.group))];
    body = groups
      .map((g) => `<h3 class="group">${esc(g)}</h3>${list.filter((o) => o.group === g).map((o) => (view.tab === 'auto' ? row(o.key, o.key, `${o.group} · ${o.w}×${o.h} px`, true) : `<section class="asset${noted(o.key) ? ' noted' : ''}" data-key="${o.key}"><div class="a-head"><span class="id">${o.key}</span><small>${o.w}×${o.h} px · ${o.before ? 'the Before picture, as you chose' : 'kept as it is'}</small></div><div class="stages"><div class="stage game"><span class="lbl">🌿 In the game</span><canvas data-old="${o.key}"></canvas>${noteUi(o.key, o.key)}</div></div></section>`)).join('')}`)
      .join('');
  }
  root.innerHTML = `<header class="top"><div class="top-row"><h1>Sanuk Lands · Asset Library</h1>
      <span class="zoom">${[4, 6, 8].map((k) => `<button data-zoom="${k}" class="${z === k ? 'on' : ''}">×${k}</button>`).join('')}</span>
      <a href="storyboard.html">← Story &amp; Gamify Boards</a></div>${tabs}</header>
    <main>${help}${body}</main>
    <div class="bar"><span>✏️ <b>${n}</b> notes</span><button class="copy" data-copy>📋 Copy notes for Claude</button><button class="ghost" data-only>Show only what I noted</button><button class="ghost" data-clear>Clear notes…</button><span class="msg" id="msg"></span></div>`;
  paint();
}

function show(cv: HTMLCanvasElement, src: HTMLCanvasElement, k: number) {
  cv.width = src.width;
  cv.height = src.height;
  cv.getContext('2d')!.drawImage(src, 0, 0);
  cv.style.width = `${src.width * k}px`;
  cv.style.height = `${src.height * k}px`;
}

const byKey = new Map(catalog.map((c) => [c.key, c]));
const handByKey = new Map(ASSETS.map((a) => [a.key, a]));
let io: IntersectionObserver | null = null;

/** Draw one object's row when it scrolls into view (there are a lot of them). */
function paintRow(sec: HTMLElement) {
  const key = sec.dataset.key!;
  const entry = byKey.get(key);
  const a = handByKey.get(key) ?? entry?.asset() ?? null;
  // big buildings are shown smaller, so a row fits on screen
  const big = a ? Math.max(a.size[0], a.size[1]) : Math.max(entry?.w ?? 16, entry?.h ?? 16);
  const k = Math.max(1, Math.min(view.zoom, Math.floor(200 / big)));
  sec.querySelectorAll<HTMLCanvasElement>('canvas').forEach((cv) => {
    try {
      if (cv.dataset.old) return show(cv, entry!.old(), k);
      if (!a) return;
      const s = cv.dataset.s!;
      show(cv, s === 'game' ? drawSprite(a) : drawStage(a, s as Stage), s === 'game' ? Math.max(1, Math.min(2, Math.floor(160 / big))) : k);
    } catch (e) {
      cv.replaceWith(Object.assign(document.createElement('small'), { textContent: `can't draw: ${String(e)}` }));
    }
  });
}

function paint() {
  io?.disconnect();
  io = new IntersectionObserver(
    (list) =>
      list.forEach((en) => {
        if (!en.isIntersecting) return;
        io!.unobserve(en.target);
        paintRow(en.target as HTMLElement);
      }),
    { rootMargin: '600px' },
  );
  root.querySelectorAll<HTMLElement>('section.asset').forEach((sec) => io!.observe(sec));
}

function copyText() {
  const list = Object.entries(notes).filter(([, n]) => n.text.trim());
  if (!list.length) return '';
  list.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return ['Asset Library notes', ...list.map(([id, n]) => `${id} (${n.label}): ${n.text.trim()}`)].join('\n');
}

const flash = (t: string) => {
  const m = document.getElementById('msg');
  if (m) m.textContent = t;
  setTimeout(() => m && (m.textContent = ''), 2500);
};

root.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b) return;
  if (b.dataset.tab) {
    view.tab = b.dataset.tab as Tab;
    saveView();
    render();
    scrollTo(0, 0);
  } else if (b.dataset.zoom) {
    view.zoom = Number(b.dataset.zoom);
    saveView();
    render();
  } else if (b.dataset.note) {
    const id = b.dataset.note;
    if (!notes[id]) notes[id] = { text: '', label: b.dataset.label ?? id };
    const row = b.parentElement!;
    if (!row.querySelector('textarea')) {
      row.insertAdjacentHTML('beforeend', `<textarea class="note" data-for="${esc(id)}" data-label="${esc(b.dataset.label ?? id)}"></textarea>`);
    }
    row.querySelector('textarea')!.focus();
  } else if (b.dataset.copy !== undefined) {
    const text = copyText();
    if (!text) return flash('No notes yet');
    try {
      await navigator.clipboard.writeText(text);
      flash('Copied! Paste it into the chat.');
    } catch {
      prompt('Copy this:', text);
    }
  } else if (b.dataset.only !== undefined) {
    root.querySelector('main')!.classList.toggle('only-notes');
    paint();
    b.textContent = root.querySelector('main')!.classList.contains('only-notes') ? 'Show everything' : 'Show only what I noted';
  } else if (b.dataset.clear !== undefined) {
    if (!confirm('Clear all asset notes?')) return;
    notes = {};
    saveNotes();
    render();
  }
});

root.addEventListener('input', (e) => {
  const ta = e.target as HTMLTextAreaElement;
  if (!ta.matches('textarea.note')) return;
  const id = ta.dataset.for!;
  notes[id] = { text: ta.value, label: ta.dataset.label ?? id };
  if (!ta.value.trim()) delete notes[id];
  saveNotes();
  ta.parentElement!.querySelector('.note-btn')?.classList.toggle('has', !!ta.value.trim());
  const card = ta.closest('.asset');
  const key = (card?.querySelector('.id')?.textContent ?? '').trim();
  card?.classList.toggle('noted', noted(key));
  const count = document.querySelector('.bar b');
  if (count) count.textContent = String(Object.values(notes).filter((x) => x.text.trim()).length);
});

render();
