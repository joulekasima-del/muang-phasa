// The Story Board and Gamify Board (dev only: open /storyboard.html on the dev server).
//
// Every section of the game, laid out as numbered panels, drawn by the game's own picture
// code (gatescenes.ts, arrival.ts) from the game's own script (gatescript.json, gatesdata.ts),
// so the board always shows what the game really does. Each panel and card has an ID
// (E0.1-03, G-COIN…) and a note box; "Copy notes for Claude" turns the notes into one message.
// How to use it: docs/storyboard/README.md.

import { MISSIONS, SCRIPT_DATA, gateLine, FAILS, SPEAKERS, MISSION_PIC, LINE_PIC, LINE_FX, type Mission, type Track, type GateLine } from './gatesdata';
import { GateStage, type Pic } from './gatescenes';
import { ALL_STOPS, HUNTS } from './huntdata';
import { FERRY, WAKE, TICKET, HOST, INN, fillIn, type Scene } from './arrivaldata';
import { Stage as ArrivalStage } from './arrival';
import { LEVELS } from './trial';
import { esc } from './util';

type Kind = 'story' | 'choice' | 'intro' | 'dig' | 'recap' | 'buddy' | 'trial' | 'unplayed' | 'arrival';
interface PLine {
  id?: string;
  who: string;
  html: string;
  you?: boolean;
}
interface Panel {
  id: string;
  kind: Kind;
  pic?: Pic;
  scene?: Scene;
  done: string[];
  fx: string | null;
  card?: { icon: string; title: string; sub?: string; trial?: boolean };
  lines: PLine[];
  extra?: string;
  closed?: boolean;
}
interface Section {
  id: string;
  title: string;
  sub: string;
  missions?: string[];
}

const SECTIONS: Section[] = [
  { id: 'A', title: '1 · Arrival', sub: 'Title screen and sign-in, the Sky Ferry cabin and your ticket, the river, the arrival hall, check-in with Khun Malee, and the Lantern Inn. Shared by both gates until the ticket, where you pick your gate; after that, everything is in your own language.' },
  { id: 'OP', title: '2 · The Opening', sub: 'Morning in the Lantern Inn: Khun Thong taps on the window and tells how the land split.', missions: ['open'] },
  { id: 'L0', title: '3 · Level 0 · First words', sub: 'Four missions in town, each ending in a treasure dig for a golden scale, then the first Buddy Trial at Phaya Naga’s door.', missions: ['0.1', '0.2', '0.3', '0.4', 'Boss0'] },
  { id: 'L1', title: '4 · Level 1 · The Floating Market', sub: 'Food, bargaining, family and fruit, a ★ side mission, then the Great Lunch Rush.', missions: ['1.1', '1.2', '1.3', '1.4', '1.★', 'Boss1'] },
  { id: 'L2', title: '5 · Level 2 · Around town', sub: 'Tuk-tuks, time, yesterday and directions, then Rush Hour. Passing it opens the jungle.', missions: ['2.1', '2.2', '2.3', '2.4', 'Boss2'] },
  { id: 'L3', title: '6 · Level 3 · The Old Temple in the Jungle', sub: 'Ghosts, durian, a scaredy naga and the temple giants, then the Midnight Bell.', missions: ['3.1', '3.2', '3.3', '3.4', '3.★', 'Boss3'] },
  { id: 'L4', title: '7 · Level 4 · The Island of Idioms', sub: 'Idioms, a feast, a comedy boat and saying no nicely, then the Grammar Opera.', missions: ['4.1', '4.2', '4.3', '4.4', '4.★', 'Boss4'] },
  { id: 'END', title: '8 · The Ending', sub: 'One town again: the mended bridge.', missions: ['End'] },
];

// ---------- saved state: which gate, which section, which board, the notes ----------

const NOTES_KEY = 'sb.notes.v1';
const VIEW_KEY = 'sb.view.v1';
type View = { gate: Track; sec: string; board: 'story' | 'gamify' | 'systems'; onlyNotes: boolean };
let view: View = { gate: 'en', sec: 'A', board: 'story', onlyNotes: false };
let notes: Record<string, { text: string; label: string }> = {};
try {
  view = { ...view, ...JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}') };
  notes = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}');
} catch {
  /* blocked storage */
}
const saveView = () => localStorage.setItem(VIEW_KEY, JSON.stringify(view));
const saveNotes = () => localStorage.setItem(NOTES_KEY, JSON.stringify(notes));

// ---------- small helpers ----------

const G = () => (view.gate === 'en' ? 'E' : 'T');
const mid = (code: string) => `${G()}-${code}`;
const mission = (code: string): Mission | undefined => MISSIONS[view.gate].find((m) => m.id === mid(code));
/** The short code used in IDs: 0.1, 1★, B0, OP, END. */
const short = (code: string) => (code === 'open' ? 'OP' : code === 'End' ? 'END' : code.startsWith('Boss') ? `B${code.slice(4)}` : code.replace('.★', '★'));
const pad = (n: number) => String(n).padStart(2, '0');
const name = (who: string) => SPEAKERS[who]?.en ?? (who === 'stage' ? '' : who);
const thAttr = (s: string) => (/[฀-๿]/.test(s) ? ' lang="th"' : '');
const txt = (s: string) => `<span${thAttr(s)}>${esc(s)}</span>`;

/** A phrase being learned: karaoke first for the English Gate (CLAUDE.md rule 2). */
function phrase(l: { learn?: string; rom?: string; mean?: string }) {
  if (!l.learn) return '';
  if (view.gate === 'en')
    return `<span class="phrase"><b class="kara">${esc(l.rom ?? '')}</b> · <span lang="th">${esc(l.learn)}</span>${l.mean ? ` = ${esc(l.mean)}` : ''}</span>`;
  return `<span class="phrase"><b>${esc(l.learn)}</b>${l.rom ? ` · <span lang="th" class="kara">${esc(l.rom)}</span>` : ''}${l.mean ? ` = <span lang="th">${esc(l.mean)}</span>` : ''}</span>`;
}
function lineOf(id: string, l: GateLine): PLine {
  const st = l.stage ? `<span class="st">(${txt(l.stage)})</span> ` : '';
  const body = l.who === 'stage' ? `<span class="st">${txt(l.say ?? l.stage ?? '')}</span>` : `${st}${l.say ? txt(l.say) : ''}${l.learn ? ` ${phrase(l)}` : ''}`;
  return { id, who: name(l.who), html: body, you: l.who === 'you' && !!l.learn };
}

// ---------- building the panels ----------

function missionPanels(code: string): Panel[] {
  const m = mission(code);
  if (!m) return [];
  const P = `${G()}${short(code)}-`;
  const out: Panel[] = [];
  const seen: string[] = [];
  const add = (p: Omit<Panel, 'id' | 'done'>) => {
    const panel = { ...p, id: P + pad(out.length + 1), done: seen.slice() };
    out.push(panel);
    return panel;
  };
  const basePic = (MISSION_PIC[m.id] ?? 'window') as Pic;
  let cur: Panel | null = null;
  const story = (ids: string[], kind: Kind = 'story') => {
    cur = null;
    for (const id of ids) {
      const l = gateLine(id);
      if (!l) continue;
      const pic = (LINE_PIC[id] ?? basePic) as Pic;
      const fx = LINE_FX[id] ?? null;
      if (!cur || cur.closed || cur.pic !== pic || fx || cur.lines.length >= 5) cur = add({ kind, pic, fx, lines: [] });
      if (fx) seen.push(fx);
      const pl = lineOf(id, l);
      cur.lines.push(pl);
      if (pl.you && kind !== 'unplayed') {
        cur.kind = 'choice';
        cur.closed = true;
        const fails = FAILS[id] ?? [];
        cur.extra =
          (cur.extra ?? '') +
          `<details><summary>🎯 Pick from three · ${fails.length ? `${fails.length} funny wrong answer${fails.length > 1 ? 's' : ''}` : 'wrong answers come from other phrases'}</summary><ul>${fails
            .map((f) => `<li>${phrase({ learn: f.learn, rom: f.rom })} → ${f.react.map((r) => (r.who === 'stage' ? `<i>${txt(r.say)}</i>` : `<b>${esc(name(r.who))}:</b> ${txt(r.say)}`)).join(' ')}</li>`)
            .join('')}</ul></details>`;
      }
    }
  };

  if (m.intro) {
    const l = gateLine(m.intro);
    if (l) add({ kind: 'intro', pic: (LINE_PIC[m.intro] ?? 'naga') as Pic, fx: LINE_FX[m.intro] ?? null, lines: [lineOf(m.intro, l)] });
  }
  const ids = SCRIPT_DATA.missions[m.id]?.lines ?? [];
  if (m.trial !== undefined) {
    // what ui.ts plays around a trial: the stage lines before the first word, then the trial, then the lines after the last thing you say
    const firstWord = ids.findIndex((id) => gateLine(id)?.who !== 'stage');
    const yous = ids.map((id, i) => (gateLine(id)?.who === 'you' ? i : -1)).filter((i) => i >= 0);
    const before = ids.slice(0, firstWord < 0 ? ids.length : firstWord);
    const lastYou = yous.length ? yous[yous.length - 1] : -1;
    const middle = ids.slice(before.length, lastYou + 1);
    const after = lastYou >= 0 ? ids.slice(lastYou + 1) : [];
    story(before);
    trialPanels(m, add);
    if (middle.length) {
      const start = out.length;
      story(middle, 'unplayed');
      out.slice(start).forEach((p) => (p.kind = 'unplayed'));
    }
    story(after);
  } else {
    story(ids);
  }
  m.steps.forEach((s) => {
    const stop = ALL_STOPS.find((x) => x.id === s.at);
    if (!stop) return;
    const mine = stop.half[view.gate];
    const theirs = stop.half[view.gate === 'en' ? 'th' : 'en'];
    const tell = stop.tell[view.gate][0];
    add({
      kind: 'dig',
      fx: null,
      card: { icon: stop.icon, title: `Dig for the ${stop.piece.en}`, sub: stop.place.en },
      lines: [
        { who: 'Your half of the map', html: txt(view.gate === 'en' ? mine.en : mine.th) },
        { who: 'The other gate’s half', html: txt(view.gate === 'en' ? theirs.en : theirs.th) },
        ...(stop.before ? [{ who: 'First', html: txt(view.gate === 'en' ? stop.before.en : stop.before.th) }] : []),
        { who: 'Say your key word', html: phrase(tell) },
      ],
    });
  });
  const recap = SCRIPT_DATA.missions[m.id]?.recap ?? [];
  if (recap.length) add({ kind: 'recap', pic: basePic, fx: null, lines: recap.map((r) => ({ who: 'Phaya Naga', html: txt(r) })) });
  return out;
}

function trialPanels(m: Mission, add: (p: Omit<Panel, 'id' | 'done'>) => Panel) {
  const lv = m.trial!;
  const L = LEVELS[lv];
  if (!L) return;
  const me = { name: 'Sam', country: view.gate === 'en' ? 'United Kingdom' : 'Thailand', g: 'f' as const, native: view.gate === 'en' ? ('en' as const) : ('th' as const) };
  const other = view.gate === 'en' ? 'the Thai Gate' : 'the English Gate';
  add({
    kind: 'buddy',
    pic: L.pic,
    fx: null,
    lines: [
      { who: 'Phaya Naga', html: txt('“One gate can’t fix a bridge. Bring me someone from the OTHER side.”') },
      { who: 'You', html: `Light your lantern 🏮 at the Buddy Board, find a ⭐ player from ${other}, meet and both press 🙌 High five. No one online? Khun Thong stands in after 10 minutes (no Teach Stars). Under 18: Khun Thong from the start.` },
      { who: 'Phaya Naga', html: txt(L.open[view.gate === 'en' ? 'en' : 'th']) },
    ],
  });
  const relay = L.relay(me.native).slice(0, 6);
  const halves = L.halves(me);
  const fin = L.finale[me.native];
  const cards: [string, string, string, string][] = [
    ['📜', 'Round 1 · Half a Message', 'One reads a scroll in their own language; the other picks what they heard in the language they learn; the reader judges.', `Scrolls use the phrases of this level’s missions.`],
    ['⚡', 'Round 2 · Thunder Relay', 'Turns: only the player whose turn it is sees the cue; the other coaches and judges.', relay.map((w) => (view.gate === 'en' ? `<b class="kara">${esc(w.rom)}</b> <span lang="th">${esc(w.th)}</span>` : `<b>${esc(w.en)}</b>`)).join(' · ')],
    ['🧩', 'Round 3 · Two Halves', txt(halves.ask[view.gate === 'en' ? 'en' : 'th']), halves.tiles.map((t) => `<span class="phrase">${t.rom ? `<b class="kara">${esc(t.rom)}</b> ` : ''}${txt(t.t)}</span>`).join(' ')],
    ['🙌', 'Finale · Say It Together', L.finaleAsk ? txt(L.finaleAsk[view.gate === 'en' ? 'en' : 'th']) : 'Both press at once, and the bridge span rises.', view.gate === 'en' ? phrase({ learn: fin.th, rom: fin.rom, mean: fin.en }) : phrase({ learn: fin.en, rom: fin.rom, mean: fin.th })],
  ];
  for (const [icon, title, how, what] of cards) add({ kind: 'trial', fx: null, card: { icon, title, trial: true }, lines: [{ who: 'How', html: how }, { who: 'What', html: what }] });
}

function arrivalPanels(): Panel[] {
  const g = view.gate; // the English Gate: English speakers
  const mine = (b: { en: string; th: string }, v: Record<string, string> = {}) => txt(fillIn(b[g], { name: 'Sam', seat: '7A', ...v }));
  const two = (b: { en: string; th: string }) => `${txt(b.en)}<br>${txt(b.th)}`;
  const thong = (b: { en: string; th: string }) => ({ who: 'Khun Thong', html: mine(b) });
  const malee = (b: { en: string; th: string }, v: Record<string, string> = {}) => ({ who: 'Khun Malee', html: mine(b, v) });
  const f = FERRY;
  const P: Omit<Panel, 'id' | 'done'>[] = [
    { kind: 'arrival', scene: 'title', fx: null, lines: [{ who: 'Title screen', html: 'Tap to begin (starts the music) → Start, or Continue as …. Below it: <b>Sign in with Google</b> (“Save your game and play on any device”), or play as a guest. Signed in: ☁️ name · Sign out.' }] },
    { kind: 'arrival', scene: 'cabin', fx: null, lines: WAKE.map((l) => ({ who: 'Khun Thong', html: two(l) })) },
    {
      kind: 'choice',
      scene: 'cabin',
      fx: null,
      lines: [{ who: 'Your ticket', html: `🎫 SKY FERRY ticket, labels in both languages: <b>Passenger</b> (you write your name), <b>Seat</b> (a window seat, e.g. 7A), From above the clouds → Sanuk Lands, and <b>Gate</b>: 🇬🇧 ${esc(TICKET.gates.en.name)} or 🇹🇭 <span lang="th">${esc(TICKET.gates.th.name)}</span>. ✂ Punch my ticket. From here on, everything is in your own language.` }],
    },
    { kind: 'arrival', scene: 'cabin', fx: null, lines: [thong(f[0].line), thong(f[1].line)] },
    { kind: 'arrival', scene: 'world', fx: null, lines: [thong(f[2].line), thong(f[3].line)] },
    { kind: 'arrival', scene: 'river', fx: null, lines: [{ who: 'Phaya Naga', html: mine(f[4].line) }] },
    { kind: 'arrival', scene: 'cabin', fx: null, lines: [thong(f[5].line)] },
    { kind: 'arrival', scene: 'arrive', fx: null, lines: [thong(f[6].line)] },
    { kind: 'arrival', scene: 'hall', fx: null, lines: [thong(f[7].line)] },
    { kind: 'choice', scene: 'desk', fx: null, lines: [malee(HOST.hello), { who: 'You pick', html: HOST.journey.map((x) => `“${mine(x.pick)}” → ${mine(x.reply)}`).join('<br>') }] },
    { kind: 'arrival', scene: 'desk', fx: null, lines: [malee(HOST.garland), malee(HOST.ticket, { gate: HOST.gateName[g][g] })] },
    { kind: 'choice', scene: 'desk', fx: null, lines: [malee(HOST.sex), { who: 'You pick', html: HOST.sexes[g].join(' · ') }] },
    { kind: 'arrival', scene: 'desk', fx: null, lines: [malee(HOST.photo), { who: 'You', html: 'Passport photo = make your character (skin, hair, outfit, hat).' }] },
    { kind: 'choice', scene: 'desk', fx: null, lines: [malee(HOST.from), { who: 'You', html: 'pick your country' }, malee(HOST.why), { who: 'You pick', html: HOST.whys.map((w) => `“${mine(w.pick)}” → ${mine(w.reply)}`).join('<br>') }] },
    { kind: 'arrival', scene: 'desk', fx: null, lines: [{ who: '', html: '🛂 The entry stamp lands on your passport; your ticket is tucked inside.' }, malee(HOST.done)] },
    { kind: 'arrival', scene: 'inn', fx: null, lines: INN.map(thong) },
  ];
  return P.map((p, i) => ({ ...p, id: `A-${pad(i + 1)}`, done: [] }));
}

// ---------- drawing the pictures ----------

const hidden = document.createElement('div');
hidden.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;overflow:hidden';
document.body.appendChild(hidden);
let gateStage: GateStage | null = null;
let arrStage: ArrivalStage | null = null;
const meLook = { skin: 1, hair: 2, hairColor: 1, outfit: 2, hat: 0 };

const gateHost = document.createElement('div');
const arrHost = document.createElement('div');
hidden.append(gateHost, arrHost);

function paint(target: HTMLCanvasElement, p: Panel) {
  let canvases: HTMLCanvasElement[];
  if (p.scene) {
    arrStage ??= new ArrivalStage(arrHost);
    arrStage.still(p.scene, 3000);
    canvases = Array.from(arrHost.querySelectorAll('canvas'));
  } else if (p.pic) {
    if (!gateStage) {
      gateStage = new GateStage(gateHost);
      gateStage.me = meLook as never;
    }
    gateStage.still(p.pic, p.done, p.fx);
    canvases = Array.from(gateHost.querySelectorAll('canvas'));
  } else return;
  const c = target.getContext('2d')!;
  c.clearRect(0, 0, target.width, target.height);
  canvases.forEach((cv, i) => {
    c.imageSmoothingEnabled = i > 0; // the sign layer is sharp text
    // cover the 16:9 frame
    const k = Math.max(target.width / cv.width, target.height / cv.height);
    const w = cv.width * k;
    const h = cv.height * k;
    c.drawImage(cv, (target.width - w) / 2, (target.height - h) / 2, w, h);
  });
  if (p.fx === 'flash') {
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.fillRect(0, 0, target.width, target.height);
  }
}

// ---------- the page ----------

const root = document.getElementById('root')!;
const KIND: Record<Kind, string> = {
  story: '💬 Story',
  choice: '🎯 You choose',
  intro: '🐉 Level opens',
  dig: '⛏ Treasure dig',
  recap: '📜 Recap',
  buddy: '🤝 Find a buddy',
  trial: '🤝 Buddy Trial',
  unplayed: '⚠️ Not played',
  arrival: '✈️ Arrival',
};

function noteUi(id: string, label: string) {
  const n = notes[id]?.text ?? '';
  return `<div class="note-row"><button class="note-btn${n ? ' has' : ''}" data-note="${esc(id)}" data-label="${esc(label)}">✏️ ${n ? 'Your note' : 'Add a note'}</button>${n ? `<textarea class="note" data-for="${esc(id)}" data-label="${esc(label)}">${esc(n)}</textarea>` : ''}</div>`;
}

function panelHtml(p: Panel, where: string) {
  const speakers = [...new Set(p.lines.map((l) => l.who).filter(Boolean))].join(', ');
  const label = `${where}${speakers ? ` · ${speakers}` : ''}`;
  const pic = p.card
    ? `<div class="pic"><div class="card-pic${p.card.trial ? ' trial' : ''}"><div><big>${p.card.icon}</big><b>${esc(p.card.title)}</b>${p.card.sub ? `<small>${esc(p.card.sub)}</small>` : ''}</div></div><span class="tag id">${p.id}</span><span class="kind">${KIND[p.kind]}</span></div>`
    : `<div class="pic"><canvas width="640" height="360" data-paint="${p.id}"></canvas><span class="tag id">${p.id}</span><span class="kind">${KIND[p.kind]}</span>${p.fx && p.fx !== 'flash' ? `<span class="fx">✨ ${esc(p.fx)}</span>` : ''}</div>`;
  const lines = p.lines
    .map((l) => `<li class="${l.you ? 'you' : ''}"><span class="lid">${l.id ? esc(l.id.slice(2)) : ''}</span><span>${l.who ? `<span class="sp">${esc(l.who)}:</span> ` : ''}${l.html}</span></li>`)
    .join('');
  return `<article class="panel${notes[p.id]?.text ? ' noted' : ''}${p.kind === 'unplayed' ? ' unplayed' : ''}" id="p-${p.id}">
    ${pic}
    <div class="body">
      ${p.kind === 'unplayed' ? '<div class="warn">In the script, but the game skips these lines (the Buddy Trial plays instead).</div>' : ''}
      <ul class="lines">${lines}</ul>
      ${p.extra ?? ''}
      ${noteUi(p.id, label)}
    </div>
  </article>`;
}

const painters = new Map<string, Panel>();

function storyBoard(sec: Section) {
  painters.clear();
  if (sec.id === 'A') {
    const ps = arrivalPanels();
    ps.forEach((p) => painters.set(p.id, p));
    return `<section class="mission"><div class="m-head"><span class="id">A</span><h3>Arrival</h3><span class="where">Khun Thong speaks both languages until you pick your gate on the ticket; then everyone speaks yours</span></div>${noteUi('A', 'Arrival, the whole section')}<div class="panels">${ps.map((p) => panelHtml(p, 'Arrival')).join('')}</div></section>`;
  }
  return (sec.missions ?? [])
    .map((code) => {
      const m = mission(code);
      if (!m) return '';
      const ps = missionPanels(code);
      ps.forEach((p) => painters.set(p.id, p));
      const id = `${G()}${short(code)}`;
      const where = m.steps.map((s) => s.go.en).filter((g, i) => i === 0)[0];
      return `<section class="mission" id="m-${id}">
        <div class="m-head"><span class="id">${id}</span><h3>${esc(m.title.en)}</h3><span class="where">📍 ${esc(where)}</span></div>
        <div class="m-note">${noteUi(id, `${m.title.en}, the whole mission`)}</div>
        <div class="panels">${ps.map((p) => panelHtml(p, m.title.en)).join('') || '<p>No script lines yet.</p>'}</div>
      </section>`;
    })
    .join('');
}

// ---------- the gamify board ----------

function missionStats(m: Mission) {
  const ids = SCRIPT_DATA.missions[m.id]?.lines ?? [];
  const ls = ids.map((id) => [id, gateLine(id)] as const).filter(([, l]) => l);
  const says = ls.filter(([, l]) => l!.who === 'you' && l!.learn);
  const taught = ls.filter(([, l]) => l!.who === 'thong' && l!.learn);
  const heard = ls.filter(([, l]) => l!.learn && l!.who !== 'you' && l!.who !== 'thong');
  const fails = says.reduce((n, [id]) => n + (FAILS[id]?.length ?? 0), 0);
  const stop = m.steps.map((s) => ALL_STOPS.find((x) => x.id === s.at)).find(Boolean);
  return { lines: ls.length, says, taught, heard, fails, stop };
}

function gamifyCard(code: string) {
  const m = mission(code);
  if (!m) return '';
  const s = missionStats(m);
  const id = `G-${G()}${short(code)}`;
  const uniq = (xs: (readonly [string, GateLine | undefined])[]) => [...new Map(xs.map(([, l]) => [l!.learn, l!])).values()];
  const flow = [
    `📍 ${esc(m.steps[0].go.en.split(/[,:]/)[0])}`,
    s.taught.length ? `👂 Khun Thong teaches ${uniq(s.taught).length}` : '',
    s.says.length ? `🎯 You pick ×${s.says.length}` : '',
    s.stop ? `⛏ Dig: ${s.stop.icon} ${esc(s.stop.piece.en)}` : '',
    m.trial !== undefined ? '🤝 Buddy Trial (4 rounds)' : '',
    (SCRIPT_DATA.missions[m.id]?.recap ?? []).length ? '📜 Recap' : '',
    `📖 “What you learned” + 🎤 say it`,
  ].filter(Boolean);
  const rows: [string, string][] = [
    ['You learn to say', uniq(s.says).map((l) => phrase(l)).join(' ') || '—'],
    ['Taught / heard', [...uniq(s.taught), ...uniq(s.heard)].slice(0, 8).map((l) => phrase(l)).join(' ') || '—'],
    ['Challenge', s.says.length ? `Pick the right phrase from three, ${s.says.length} time${s.says.length > 1 ? 's' : ''}. Wrong pick → a funny reaction, the right way, try again.` : m.trial !== undefined ? 'The Buddy Trial: teach and be taught, judged by your buddy.' : 'Story only, nothing to answer.'],
    ['Funny wrong answers', s.fails ? `${s.fails} written jokes` : '—'],
    ['Reward', `🪙 ${m.coins} coins${s.stop ? ` · ${s.stop.icon} ${esc(s.stop.piece.en)}` : ''}${m.inks?.length ? ` · 🗺 places join back: ${esc(m.inks.join(', '))}` : ''}${m.trial !== undefined ? ' · 🌉 opens the next level' : ''}`],
    ['Social', m.trial !== undefined ? '🤝 Needs a buddy from the other gate (or Khun Thong after 10 min, no Teach Stars)' : s.stop ? 'Solo, or dig together with a buddy (each holds half the map)' : 'Solo'],
    ['Afterwards', s.says.length ? 'Every phrase you said becomes a review card: next play day, then ~3, 8, 19, 40 days' : '—'],
    ['Size', `${s.lines} script lines`],
  ];
  return `<article class="g-card${notes[id]?.text ? ' noted' : ''}" id="c-${id}">
    <h4><span class="id">${id}</span>${esc(m.title.en)}</h4>
    <div class="flow">${flow.map((f, i) => `${i ? '<i>→</i>' : ''}<span>${f}</span>`).join('')}</div>
    <table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>
    ${noteUi(id, `Gamify · ${m.title.en}`)}
  </article>`;
}

function gamifyBoard(sec: Section) {
  if (sec.id === 'A') {
    const cards: [string, string, [string, string][]][] = [
      ['G-A0', 'Sign in with Google (optional)', [['What', 'On the title screen. Your game is saved on the server and follows you to any device; guests play the same game, saved in the browser only.'], ['Keeps', 'No email or password: only a scrambled code of the Google account.']]],
      ['G-A1', 'Your Sky Ferry ticket', [['What', 'The first thing you own: you write your name, get a window seat, and tick your gate (Thai or English). It decides the language you learn, the interface language and your missions.'], ['Reward', '🎫 The ticket, kept in your passport for good']]],
      ['G-A2', 'Passport = profile', [['What', 'Name (from your ticket), Mr/Ms (sets your voice and ครับ/ค่ะ), photo (character creator), country, why you came.'], ['Host', 'Khun Malee asks in your own language and answers what you tell her.'], ['Reward', '🌼 Jasmine garland in your chest, 🛂 entry stamp in your passport']]],
      ['G-A3', 'How was your journey? · Why are you visiting?', [['What', 'Two small talks with Khun Malee: she replies to what you pick.'], ['Effect', 'The second sets your first goal.'], ['Note', 'The arrival teaches no Thai or English phrase now; the first phrase is in mission 0.1.']]],
      ['G-A4', 'Placement test', [['What', 'For players who already know some: 12 questions (three from each of Levels 0–3). The first level you don’t pass is where you start.'], ['When', 'Offered until the first Buddy Trial is done.']]],
    ];
    return `<div class="g-grid">${cards.map(([id, t, rows]) => `<article class="g-card${notes[id]?.text ? ' noted' : ''}"><h4><span class="id">${id}</span>${esc(t)}</h4><table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>${noteUi(id, `Gamify · ${t}`)}</article>`).join('')}</div>`;
  }
  const ms = (sec.missions ?? []).map((c) => mission(c)).filter(Boolean) as Mission[];
  const st = ms.map(missionStats);
  const phrases = new Set(st.flatMap((s) => s.says.map(([, l]) => l!.learn)));
  const lv = Number(sec.id.slice(1));
  const hunt = HUNTS.find((h) => h.level === lv);
  const totals = [
    ['Missions', ms.length],
    ['Phrases you say', phrases.size],
    ['Choices', st.reduce((n, s) => n + s.says.length, 0)],
    ['Funny wrong answers', st.reduce((n, s) => n + s.fails, 0)],
    ['Coins', ms.reduce((n, m) => n + m.coins, 0)],
    ['Script lines', st.reduce((n, s) => n + s.lines, 0)],
  ];
  const id = `G-${sec.id}`;
  return `<div class="sec-head" id="c-${id}"><h3 style="margin:0"><span class="id">${id}</span> The level at a glance</h3>
      <div class="totals">${totals.map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('')}</div>
      ${hunt ? `<p>🗺 <b>Treasure hunt:</b> ${esc(hunt.title.en)}: ${esc(hunt.intro.en)} (${hunt.stops.length} ${esc(hunt.pieces.en)})</p>` : ''}
      ${noteUi(id, `Gamify · ${sec.title}, the whole level`)}
    </div>
    <div class="g-grid">${(sec.missions ?? []).map(gamifyCard).join('')}</div>`;
}

/** The game's systems around the story (read from the code: rewards.ts, quests.ts, review.ts…). */
const SYSTEMS: { id: string; icon: string; title: string; what: string; rewards: string; story: 'yes' | 'part' | 'no'; where: string; question: string }[] = [
  { id: 'G-STORY', icon: '📖', title: 'Story missions', what: 'Talk → pick the right phrase from three → funny reaction if wrong → “What you learned” with 🔊 and 🎤.', rewards: '30–60 🪙 per mission; story reward 15 🪙 + 25 XP', story: 'yes', where: 'gatesdata.ts, ui.ts', question: 'Picking from three is recognition only. Should more steps make you say or type the phrase?' },
  { id: 'G-HUNT', icon: '🗺', title: 'Treasure hunts', what: 'Each level: a torn map, one half per gate. Say your half’s key word in the language you learn, then dig.', rewards: 'A piece per mission (golden scales…); all pieces finish the level’s hunt', story: 'yes', where: 'hunt.ts, huntdata.ts', question: 'Is digging after every mission fun, or a chore?' },
  { id: 'G-TRIAL', icon: '🤝', title: 'Buddy Trials', what: 'Four rounds with a player from the other gate: Half a Message, Thunder Relay, Two Halves, Say It Together. The one who knows never says it.', rewards: '🌉 opens the next level · ⭐ Teach Stars · buddy 30 🪙 + 40 XP', story: 'yes', where: 'trial.ts', question: 'Uneven player numbers: who waits? Khun Thong stands in after 10 minutes.' },
  { id: 'G-TEACH', icon: '⭐', title: 'Teach Stars', what: 'Earned for teaching your own language to a buddy.', rewards: 'Stars on your profile; 10 🪙 + 15 XP each at the start', story: 'part', where: 'gatesdata.ts', question: 'What can Teach Stars do? Right now they mostly count.' },
  { id: 'G-REVIEW', icon: '🔁', title: 'Spaced review', what: 'Every phrase you said becomes a card: next play day, then ~3, 8, 19, 40 days. The person from that mission waves 💭; Khun Thong offers “market chatter” once a day.', rewards: 'review 1 🪙 + 4 XP; 🙏 Mai Pen Rai Badge when a missed phrase comes back right', story: 'yes', where: 'review.ts', question: 'Do players notice the 💭 people?' },
  { id: 'G-COIN', icon: '🪙', title: 'Coins and XP', what: 'Earned by almost everything, with daily caps per kind (talk up to 60 min/day, games 40 🪙/day…).', rewards: 'XP raises your level (shown on your name tag); coins buy looks', story: 'no', where: 'rewards.ts', question: 'Do points pull attention away from the story?' },
  { id: 'G-STREAK', icon: '🔥', title: 'Daily streak', what: 'Practise on days in a row; one missed day a week is forgiven.', rewards: 'The streak number', story: 'no', where: 'rewards.ts', question: 'Broken streaks make people quit. Keep it gentle or drop it?' },
  { id: 'G-QUEST', icon: '📋', title: 'Daily quests', what: '12 quests from Khun Thong, reset every day.', rewards: '20 🪙 + 30 XP each', story: 'part', where: 'quests.ts', question: 'Could quests point at the next story step instead of side games?' },
  { id: 'G-JOURNEY', icon: '🧭', title: 'Journey map', what: 'The town on parchment: places ink in as levels are finished, pins for missions, “Go” on the next one.', rewards: 'Seeing the town come back together', story: 'yes', where: 'journey.ts', question: '' },
  { id: 'G-PASS', icon: '🛂', title: 'Passport and Word Book', what: 'Your photo, level, stamps of opened places, every word found in town, a quick practice round. Districts open one at a time.', rewards: 'word 3 🪙 + 8 XP', story: 'part', where: 'passport.ts, words.ts', question: '' },
  { id: 'G-SHOP', icon: '👒', title: 'Shop, wardrobe, pets', what: 'Hats, accessories and pets at Nong Fah’s stall. Looks only; every item name is a word.', rewards: 'Spends coins', story: 'no', where: 'shop.ts', question: '' },
  { id: 'G-BUDDY', icon: '🏮', title: 'Buddy Lantern, Board, high five, voice', what: 'Find a player who speaks the language you learn (⭐ = other gate, same level), meet, both press 🙌. Voice chat with people near you.', rewards: 'talk 3 🪙 + 8 XP per minute-ish', story: 'part', where: 'buddy.ts, voice.ts', question: 'Fear of speaking: what comes first, 🔊, text or voice?' },
  { id: 'G-SOLO', icon: '🎮', title: 'Solo games', what: 'Arcade (Word Pop, Tuk-tuk Dash), Road Trip, Harvest, Fishing, Photo spots, Errands, Muay Thai drills.', rewards: 'solo 10 🪙 + 15 XP; game 1 🪙 + 3 XP', story: 'no', where: 'arcade.ts, solo.ts, roadtrip.ts, muay.ts', question: 'Single words, not story phrases. Tie them to the levels, or keep them as free play?' },
  { id: 'G-VISIT', icon: '❓', title: 'Lost travellers', what: 'A surprise visitor in town holds up a picture; name it to help them.', rewards: '15 🪙 + 20 XP', story: 'no', where: 'visitors.ts', question: '' },
  { id: 'G-SOCIAL', icon: '🎬', title: 'Shared places', what: 'Cinema, Karaoke Hall, Board Game Sala, Chess Pavilion, the Study Center (real teachers).', rewards: '—', story: 'no', where: 'cinema.ts, karaoke.ts, hallui.ts, study.ts', question: 'A new player may not know what the game is for. Hide these until later?' },
];

function systemsBoard() {
  const pill = { yes: '<span class="pill yes">part of the story</span>', part: '<span class="pill part">loosely tied</span>', no: '<span class="pill no">not tied to the story</span>' };
  return `<div class="sec-head"><h2>Gamify · the whole game</h2><p>The systems around the story: what each one does, what it gives, and whether it serves the story. Each card has an ID for your notes.</p></div>
  <div class="g-grid">${SYSTEMS.map(
    (s) => `<article class="g-card${notes[s.id]?.text ? ' noted' : ''}" id="c-${s.id}"><h4><span class="id">${s.id}</span>${s.icon} ${esc(s.title)} ${pill[s.story]}</h4>
      <table><tr><td>What</td><td>${esc(s.what)}</td></tr><tr><td>Gives</td><td>${esc(s.rewards)}</td></tr>${s.question ? `<tr><td>Open question</td><td>${esc(s.question)}</td></tr>` : ''}<tr><td>Code</td><td><code>${esc(s.where)}</code></td></tr></table>
      ${noteUi(s.id, `Gamify · ${s.title}`)}</article>`,
  ).join('')}</div>`;
}

// ---------- help ----------

const HELP = `<div class="help" id="help"><h3>How to work with the boards</h3>
<ol>
<li>Pick a <b>gate</b> (top left) and a <b>section</b> (the tabs). Work from the first tab to the last.</li>
<li><b>Story board</b> = what the player sees and hears, panel by panel. <b>Gamify board</b> = what the player does, learns and wins. <b>Gamify · whole game</b> = coins, streaks, hunts, trials and the other systems.</li>
<li>Everything has an ID: panels <span class="id">E0.1-03</span> (E = English Gate, T = Thai Gate, then mission and panel), missions <span class="id">E0.1</span>, gamify cards <span class="id">G-E0.1</span>, systems <span class="id">G-COIN</span>, script lines <span class="id">W09</span> (small grey numbers).</li>
<li>Press <b>✏️ Add a note</b> on anything and write what you want changed, added or removed. Notes are saved in this browser.</li>
<li>When you’re done with a section, press <b>📋 Copy notes for Claude</b> and paste into the chat. Or just type in the chat using the IDs:</li>
</ol>
<pre>E0.1-03 change: Pa Jit should laugh, not sigh
E0.1 add after E0.1-05: Khao Tom the dog steals the roti
E0.2-04 remove
E0.1-02 line W05 say: "…new wording…"
G-E0.1: make the player say the phrase with 🎤, not only pick it
G-STREAK: remove the streak</pre>
<p>I make the change in the game, the board updates by itself, and I log it in <code>docs/storyboard/changes.md</code>. Striped panels marked ⚠️ are in the script but skipped by the game.</p></div>`;

// ---------- render ----------

function noteCount(prefixes?: string[]) {
  return Object.entries(notes).filter(([id, n]) => n.text.trim() && (!prefixes || prefixes.some((p) => id.startsWith(p)))).length;
}

function render() {
  const sec = SECTIONS.find((s) => s.id === view.sec) ?? SECTIONS[0];
  const tabs = [...SECTIONS.map((s) => [s.id, s.title] as const), ['SYS', '★ Gamify · whole game'] as const];
  root.innerHTML = `<header class="top">
    <div class="top-row"><h1>Sanuk Lands · Story &amp; Gamify Boards</h1><a href="assets.html" style="color:var(--gold);font-weight:600">🎨 Asset Library →</a>
      <div class="gate"><button data-gate="en" class="${view.gate === 'en' ? 'on' : ''}">🇬🇧 English Gate</button><button data-gate="th" class="${view.gate === 'th' ? 'on' : ''}">🇹🇭 Thai Gate</button></div>
      <button class="help-btn" data-help>❓ How this works</button></div>
    <nav class="tabs">${tabs.map(([id, t]) => `<button data-sec="${id}" class="${view.sec === id ? 'on' : ''}">${esc(t)}</button>`).join('')}</nav>
  </header>
  <main class="${view.onlyNotes ? 'only-notes' : ''}">
    ${localStorage.getItem('sb.helpSeen') ? '' : HELP}
    ${
      view.sec === 'SYS'
        ? systemsBoard()
        : `<div class="sec-head"><h2>${esc(sec.title)}</h2><p>${esc(sec.sub)}</p>
        ${sec.missions ? `<div class="strip">${sec.missions.map((c) => (mission(c) ? `<a href="#m-${G()}${short(c)}">${esc(mission(c)!.title.en)}</a>` : '')).join('')}</div>` : ''}</div>
        <div class="boards"><button data-board="story" class="${view.board !== 'gamify' ? 'on' : ''}">🎬 Story board</button><button data-board="gamify" class="${view.board === 'gamify' ? 'on' : ''}">🎮 Gamify board</button></div>
        ${view.board === 'gamify' ? gamifyBoard(sec) : storyBoard(sec)}`
    }
  </main>
  <div class="bar"><span>✏️ <b>${noteCount()}</b> note${noteCount() === 1 ? '' : 's'}</span>
    <button class="copy" data-copy>📋 Copy notes for Claude</button>
    <button class="ghost" data-only>${view.onlyNotes ? 'Show everything' : 'Show only what I noted'}</button>
    <button class="ghost" data-clear>Clear notes…</button>
    <span class="msg" id="msg"></span></div>`;
  paintVisible();
}

let io: IntersectionObserver | null = null;
function paintVisible() {
  io?.disconnect();
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const cv = e.target as HTMLCanvasElement;
        const p = painters.get(cv.dataset.paint!);
        try {
          if (p) paint(cv, p);
        } catch (err) {
          console.error('storyboard: picture failed', cv.dataset.paint, p?.pic ?? p?.scene, p?.fx, err);
        }
        io!.unobserve(cv);
      }
    },
    { rootMargin: '400px' },
  );
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-paint]').forEach((cv) => io!.observe(cv));
}

function copyText() {
  const gateName = view.gate === 'en' ? 'English Gate' : 'Thai Gate';
  const list = Object.entries(notes).filter(([, n]) => n.text.trim());
  if (!list.length) return '';
  const order = (id: string) => [id.startsWith('G-') ? 1 : 0, id];
  list.sort((a, b) => (String(order(a[0])) < String(order(b[0])) ? -1 : 1));
  return [`Board notes (${gateName} view)`, ...list.map(([id, n]) => `${id} (${n.label}): ${n.text.trim()}`)].join('\n');
}

root.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button');
  if (!b) return;
  if (b.dataset.gate) {
    view.gate = b.dataset.gate as Track;
    saveView();
    render();
  } else if (b.dataset.sec) {
    view.sec = b.dataset.sec;
    saveView();
    render();
    scrollTo(0, 0);
  } else if (b.dataset.board) {
    view.board = b.dataset.board as View['board'];
    saveView();
    render();
  } else if (b.dataset.help !== undefined) {
    if (localStorage.getItem('sb.helpSeen')) localStorage.removeItem('sb.helpSeen');
    else localStorage.setItem('sb.helpSeen', '1');
    render();
  } else if (b.dataset.note) {
    const row = b.parentElement!;
    let ta = row.querySelector('textarea');
    if (!ta) {
      ta = document.createElement('textarea');
      ta.className = 'note';
      ta.dataset.for = b.dataset.note;
      ta.dataset.label = b.dataset.label;
      ta.placeholder = `What should change in ${b.dataset.note}?`;
      row.appendChild(ta);
    }
    ta.focus();
  } else if (b.dataset.copy !== undefined) {
    const text = copyText();
    const msg = document.getElementById('msg')!;
    if (!text) {
      msg.textContent = 'No notes yet: press ✏️ on a panel first.';
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      msg.textContent = 'Copied! Paste it into the chat with Claude.';
    } catch {
      prompt('Copy this and paste it into the chat:', text);
    }
  } else if (b.dataset.only !== undefined) {
    view.onlyNotes = !view.onlyNotes;
    saveView();
    render();
  } else if (b.dataset.clear !== undefined) {
    if (confirm('Clear all your notes? (Do this after Claude has made the changes.)')) {
      notes = {};
      saveNotes();
      render();
    }
  }
});
root.addEventListener('input', (e) => {
  const ta = e.target as HTMLTextAreaElement;
  if (!ta.dataset.for) return;
  const id = ta.dataset.for;
  if (ta.value.trim()) notes[id] = { text: ta.value, label: ta.dataset.label ?? '' };
  else delete notes[id];
  saveNotes();
  ta.closest('.panel, .g-card')?.classList.toggle('noted', !!ta.value.trim());
  const btn = ta.parentElement!.querySelector('.note-btn');
  btn?.classList.toggle('has', !!ta.value.trim());
  const count = root.querySelector('.bar b');
  if (count) count.textContent = String(noteCount());
});

render();
