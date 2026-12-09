// Language buddies: find someone who speaks the language you learn, meet, high five, and
// do a buddy mission together.
//
// - The Buddy Lantern 🏮 floats over your head while you look for a buddy (the scene draws
//   it; it glows for people who speak the language you learn, and shows on the world map).
// - The Buddy Board in Spirit Tree Plaza lists everyone with a lantern lit: light yours,
//   pick topics you like, and wave 👋 to someone ("let's meet at the board").
// - Stand next to each other and both press 🙌 High five within 3 seconds: the mission starts.
// - The mission depends on your stage in the story (the lower of the two of you). Stages
//   1-2 are Word Swap: you take turns teaching each other a word in your own language.
//   More missions come with the later stages (see docs/teaching-research.md).
// - Nobody online who speaks the language you learn? Khun Thong is your buddy instead.
//
// The server only relays messages between the two players; nothing is stored there.

import { bus, type App } from './app';
import type { Buddy, BudData, PlayerInfo } from '../../shared/protocol';
import { chaptersDone } from './chapters';
import { DISTRICTS, WORDS, wordById, collectWord, type Word } from './words';
import { earn } from './rewards';
import { speak } from './speech';
import { thaiHtml } from './thai';
import { esc } from './util';
import { teachWords, teachWordById, addTeachStar, teachStars } from './gatesdata';

type Bi = { en: string; th: string };
type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
type Toast = (html: string, ms?: number, buttons?: { label: string; onClick: () => void }[]) => void;
type SayIt = (btn: HTMLButtonElement, target: string, slot: HTMLElement | null) => Promise<{ stars: number }>;

export const BUDDY_TOPICS: Bi[] = [
  { en: '🍜 Food', th: '🍜 อาหาร' },
  { en: '🎵 Music', th: '🎵 ดนตรี' },
  { en: '✈️ Travel', th: '✈️ เที่ยว' },
  { en: '🎮 Games', th: '🎮 เกม' },
  { en: '⚽ Sport', th: '⚽ กีฬา' },
  { en: '🎬 Movies', th: '🎬 หนัง' },
  { en: '🌿 Nature', th: '🌿 ธรรมชาติ' },
  { en: '🐶 Pets', th: '🐶 สัตว์เลี้ยง' },
];

/** Your stage in the story picks the mission (and its words). */
export const myStage = () => Math.min(8, 1 + chaptersDone());

/** Words for a stage: the places you have reached in the story so far. */
function stageWords(stage: number): Word[] {
  const zones = DISTRICTS.slice(0, Math.min(DISTRICTS.length, 3 + stage));
  return zones.flatMap((z) => WORDS[z] ?? []);
}

const ROUNDS = 6; // three words each

/**
 * The words for a mission. In the story (Two Gates), partners teach each other the phrases of
 * their twin missions: the Thai speaker teaches Thai, the English speaker teaches English.
 * `evenNative` is the language of whoever teaches the even rounds. Before any story phrases,
 * town words as before.
 */
function missionWords(stage: number, evenNative: 'th' | 'en'): { words: Word[]; story: boolean } {
  const pool = teachWords(stage - 1);
  if (pool.th.length >= 2 && pool.en.length >= 2) {
    const th = shuffle(pool.th);
    const en = shuffle(pool.en);
    const words = Array.from({ length: ROUNDS }, (_, r) => {
      const native = r % 2 === 0 ? evenNative : evenNative === 'th' ? 'en' : 'th';
      const list = native === 'th' ? th : en;
      return list[Math.floor(r / 2) % list.length] as Word;
    });
    return { words, story: true };
  }
  return { words: shuffle(stageWords(stage)).slice(0, ROUNDS), story: false };
}
const isStory = (ws: Word[]) => ws.some((w) => w.id.startsWith('gate:'));

let app: App;
let openModal: Modal;
let toast: Toast;
let sayIt: SayIt;
const tr = (b: Bi) => b[app.profile.native];

// ---------- my lantern ----------

let mine: Buddy | null = null;
function setLantern(on: boolean, topics = mine?.topics ?? []) {
  mine = on ? { stage: myStage(), topics: topics.slice(0, 3) } : null;
  if (mine) pendingTopics = mine.topics;
  bus.emit('myBuddy', mine);
  renderChip();
}

/** A small chip on screen while your lantern is lit (tap to put it out). */
function renderChip() {
  let chip = document.getElementById('buddyChip');
  if (!mine) return void chip?.remove();
  if (!chip) {
    chip = document.createElement('button');
    chip.id = 'buddyChip';
    chip.addEventListener('click', () => openBoard());
    document.body.appendChild(chip);
  }
  chip.innerHTML = `🏮 ${esc(tr({ en: 'Looking for a buddy', th: 'กำลังหาบัดดี้' }))}`;
}

// ---------- who is around ----------

const opposite = (p: PlayerInfo) => p.native !== app.profile.native;
const blocked = (p: PlayerInfo) => !!p.pid && p.pid in app.safety.blocked;
const learnLangName = () => (app.learning === 'th' ? tr({ en: 'Thai', th: 'ภาษาไทย' }) : tr({ en: 'English', th: 'ภาษาอังกฤษ' }));

function boardSpot() {
  const t = app.mapInfo()?.world.things.find((x) => x.id === 'plaza.buddy');
  return t ? { x: t.x, y: t.y + 8 } : null;
}
const goToBoard = () => {
  const s = boardSpot();
  if (s) app.travel(s.x, s.y);
};

// ---------- the Buddy Board ----------

const waved = new Map<string, number>(); // player id → when I last waved (no spamming)
let boardBody: HTMLElement | null = null;

function playerCard(p: PlayerInfo) {
  const lang = p.native === 'th' ? '🇹🇭 ไทย' : '🇬🇧 EN';
  const topics = (p.buddy?.topics ?? []).map((i) => BUDDY_TOPICS[i]).filter(Boolean).map((b) => `<span class="bd-topic">${esc(tr(b))}</span>`).join('');
  const recent = Date.now() - (waved.get(p.id) ?? 0) < 30_000;
  return `<li class="${opposite(p) ? 'match' : ''}">
    <div><b>${esc(p.name)}</b> <small>${lang} · ${esc(tr({ en: 'Stage', th: 'ขั้น' }))} ${p.buddy?.stage ?? 1}</small><div class="bd-topics">${topics}</div></div>
    <button class="${opposite(p) ? 'primary' : 'ghost'} small" data-wave="${esc(p.id)}" ${recent ? 'disabled' : ''}>👋 ${esc(tr(recent ? { en: 'Waved', th: 'โบกแล้ว' } : { en: 'Wave', th: 'โบกมือ' }))}</button>
  </li>`;
}

function boardHtml() {
  const people = app.players().filter((p) => p.buddy && !blocked(p));
  people.sort((a, b) => Number(opposite(b)) - Number(opposite(a)));
  const matches = people.filter(opposite).length;
  const topics = BUDDY_TOPICS.map((b, i) => `<button class="bd-chip${(mine?.topics ?? pendingTopics).includes(i) ? ' on' : ''}" data-topic="${i}">${esc(tr(b))}</button>`).join('');
  const met = buddiesMet();
  return `<div class="buddy-board">
    <h3>🏮 ${esc(tr({ en: 'The Buddy Board', th: 'บอร์ดหาบัดดี้' }))}</h3>
    <p class="bd-note">${esc(
      tr({
        en: `Find someone who speaks ${learnLangName()}. Light your lantern, wave to a buddy, then meet and both press 🙌 High five to start a buddy mission.`,
        th: `หาเพื่อนที่พูด${learnLangName()} จุดโคมของคุณ โบกมือเรียกบัดดี้ แล้วมาเจอกันและกด 🙌 ไฮไฟว์พร้อมกันเพื่อเริ่มภารกิจบัดดี้`,
      }),
    )}</p>
    <div class="bd-me">
      <button class="${mine ? 'ghost' : 'primary'}" data-lantern>${mine ? `🏮 ${esc(tr({ en: 'Put out my lantern', th: 'ดับโคมของฉัน' }))}` : `🏮 ${esc(tr({ en: 'Light my lantern', th: 'จุดโคมหาบัดดี้' }))}`}</button>
      <div class="bd-topics-pick"><small>${esc(tr({ en: 'Topics I like (up to 3):', th: 'เรื่องที่ชอบ (ไม่เกิน 3):' }))}</small>${topics}</div>
    </div>
    <h4>${esc(tr({ en: 'Lanterns lit right now', th: 'โคมที่จุดอยู่ตอนนี้' }))} <small>(${people.length})</small></h4>
    ${people.length ? `<ul class="bd-list">${people.map(playerCard).join('')}</ul>` : `<p class="bd-empty">${esc(tr({ en: 'Nobody has a lantern lit yet.', th: 'ยังไม่มีใครจุดโคมเลย' }))}</p>`}
    ${
      matches
        ? ''
        : `<div class="bd-thong"><p>${esc(tr({ en: `Nobody who speaks ${learnLangName()} is looking right now. Khun Thong can be your buddy!`, th: `ตอนนี้ยังไม่มีใครที่พูด${learnLangName()}มาหาบัดดี้ ขุนทองเป็นบัดดี้ให้ได้นะ!` }))}</p>
          <button class="primary" data-thong>🐦 ${esc(tr({ en: 'Practise with Khun Thong', th: 'ฝึกกับขุนทอง' }))}</button></div>`
    }
    ${met ? `<p class="bd-met">🤝 ${esc(tr({ en: `Buddies you've met: ${met}`, th: `บัดดี้ที่เคยเจอ: ${met} คน` }))}</p>` : ''}
  </div>`;
}

function openBoard() {
  const { body, close } = openModal(boardHtml(), () => (boardBody = null));
  boardBody = body;
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.lantern !== undefined) {
      setLantern(!mine, pendingTopics);
      app.sound.chime();
    } else if (b.dataset.topic !== undefined) {
      const i = Number(b.dataset.topic);
      const cur = mine?.topics ?? pendingTopics;
      const next = cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].slice(-3);
      pendingTopics = next;
      if (mine) setLantern(true, next);
    } else if (b.dataset.wave) {
      wave(b.dataset.wave);
    } else if (b.dataset.thong !== undefined) {
      close();
      startThong();
      return;
    }
    refreshBoard();
  });
}
let pendingTopics: number[] = [];
const refreshBoard = () => {
  if (boardBody?.isConnected) boardBody.innerHTML = boardHtml();
};

function wave(id: string) {
  const p = app.player(id);
  if (!p) return;
  waved.set(id, Date.now());
  app.net.send({ t: 'bud', to: id, data: { k: 'wave' } });
  if (!mine) setLantern(true, pendingTopics);
  toast(`👋 ${esc(tr({ en: `You waved to ${p.name}. Wait for them at the Buddy Board!`, th: `คุณโบกมือให้ ${p.name} แล้ว รอเขาที่บอร์ดหาบัดดี้นะ!` }))}`, 6000);
}

// ---------- buddies you have met (saved on this device) ----------

const MET_KEY = 'mp.buddies';
function loadMet(): Record<string, { name: string; times: number; last: string }> {
  try {
    return JSON.parse(localStorage.getItem(MET_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
const buddiesMet = () => Object.keys(loadMet()).length;
function remember(p: { pid?: string; id: string; name: string }) {
  const met = loadMet();
  const k = p.pid ?? p.id;
  met[k] = { name: p.name, times: (met[k]?.times ?? 0) + 1, last: new Date().toISOString().slice(0, 10) };
  try {
    localStorage.setItem(MET_KEY, JSON.stringify(met));
  } catch {
    /* blocked storage */
  }
}

// ---------- the high five ----------

const sentAt = new Map<string, number>();
const gotAt = new Map<string, number>();
const HI5_MS = 5000; // a little longer than the 3 seconds we tell players, for slow connections
/** One of the two leads: picks the words and starts the mission; the other starts when the words arrive. */
const leads = (otherId: string) => app.net.myId < otherId;

function onMyHi5(id: string) {
  const p = app.player(id);
  if (!p || blocked(p) || mission) return;
  sentAt.set(id, Date.now());
  app.net.send({ t: 'bud', to: id, data: { k: 'hi5' } });
  if (Date.now() - (gotAt.get(id) ?? 0) < HI5_MS) return void matched(p);
  toast(`🙌 ${esc(tr({ en: `High five sent! ${p.name} has 3 seconds to high five you back.`, th: `ส่งไฮไฟว์แล้ว! ${p.name} มีเวลา 3 วินาทีที่จะไฮไฟว์กลับ` }))}`, 3500);
}

function onTheirHi5(p: PlayerInfo) {
  gotAt.set(p.id, Date.now());
  if (mission) return;
  if (Date.now() - (sentAt.get(p.id) ?? 0) < HI5_MS) return void matched(p);
  toast(`🙌 <b>${esc(p.name)}</b> ${esc(tr({ en: 'wants a high five! Walk up and press 🙌 High five.', th: 'อยากไฮไฟว์กับคุณ! เดินไปหาแล้วกด 🙌 ไฮไฟว์' }))}`, 5000);
}

// ---------- the buddy mission: Word Swap ----------

interface Mission {
  with: PlayerInfo | null; // null = Khun Thong
  leader: boolean; // I pick the words and teach first
  words: Word[];
  round: number;
  played: Set<number>; // rounds where the word was played to the learner
  stars: number; // ⭐ Teach Stars earned: phrases your buddy learned from you
  body: HTMLElement | null;
  close: (() => void) | null;
}
let mission: Mission | null = null;

/** The learner's word: karaoke first for Thai learners, then the Thai script. */
const wordIn = (w: Word, lang: 'th' | 'en') => (lang === 'th' ? `<span class="th-line">${thaiHtml(w.th, w.rom)}</span>` : `<span lang="en">${esc(w.en)}</span>`);
const meaningIn = (w: Word, lang: 'th' | 'en') => (lang === 'th' ? `<span lang="th">${esc(w.th)}</span>` : esc(w.en));

/** Both high fived in time: the leader starts; the other waits for the leader's words. */
function matched(p: PlayerInfo) {
  if (mission) return;
  if (!opposite(p) || leads(p.id)) return void begin(p);
  toast(`🙌 ${esc(tr({ en: 'High five! Starting the buddy mission…', th: 'ไฮไฟว์! กำลังเริ่มภารกิจบัดดี้…' }))}`, 3000);
}

function begin(p: PlayerInfo, words?: Word[]) {
  if (mission) return;
  if (!opposite(p)) {
    toast(`🙌 ${esc(tr({ en: `Nice high five! ${p.name} learns the same language as you. Find someone who speaks ${learnLangName()} for a buddy mission.`, th: `ไฮไฟว์สวย! ${p.name} เรียนภาษาเดียวกับคุณ หาคนที่พูด${learnLangName()}เพื่อทำภารกิจบัดดี้นะ` }))}`, 6000);
    return;
  }
  app.sound.fanfare();
  const leader = !words;
  mission = { with: p, leader, words: words ?? [], round: 0, played: new Set(), stars: 0, body: null, close: null };
  if (leader) {
    const stage = Math.min(myStage(), p.buddy?.stage ?? myStage());
    mission.words = missionWords(stage, app.profile.native).words; // the leader teaches first
    app.net.send({ t: 'bud', to: p.id, data: { k: 'plan', w: mission.words.map((w) => w.id) } });
  }
  openMission();
}

function shuffle<T>(a: T[]) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Who teaches this round: the leader teaches the even rounds. */
const iTeach = (m: Mission, r = m.round) => (m.with ? (r % 2 === 0) === m.leader : r % 2 === 1);

function missionHtml(m: Mission) {
  const name = m.with ? m.with.name : tr({ en: 'Khun Thong', th: 'ขุนทอง' });
  const title = isStory(m.words) ? { en: 'Teach Each Other', th: 'สอนกันและกัน' } : { en: 'Word Swap', th: 'แลกคำศัพท์' };
  const head = `<div class="bd-head">🤝 ${esc(tr(title))} <small>${esc(tr({ en: `with ${name}`, th: `กับ ${name}` }))}</small> <em>${Math.min(m.round + 1, ROUNDS)}/${ROUNDS}</em></div>`;
  if (!m.words.length) return `<div class="buddy-mission">${head}<p class="bd-wait">⏳ ${esc(tr({ en: `${name} is picking the words…`, th: `${name} กำลังเลือกคำ…` }))}</p></div>`;
  if (m.round >= ROUNDS)
    return `<div class="buddy-mission">${head}<div class="bd-done"><div class="bd-big">🙌</div><p><b>${esc(tr({ en: 'Buddies!', th: 'บัดดี้กันแล้ว!' }))}</b> ${esc(tr({ en: `You and ${name} swapped ${ROUNDS} words.`, th: `คุณกับ ${name} แลกคำกันได้ ${ROUNDS} คำ` }))}</p>
      <p class="bd-words">${m.words.filter((_, r) => !iTeach(m, r)).map((w) => wordIn(w, app.learning)).join(' · ')}</p>
      ${m.stars ? `<p class="bd-stars">⭐ +${m.stars} ${esc(tr({ en: 'Teach Stars', th: 'ดาวครู' }))} <small>(${esc(tr({ en: `${teachStars()} in all`, th: `รวม ${teachStars()} ดวง` }))})</small></p>` : ''}</div>
      <div class="ob-nav"><button class="primary" data-end>${esc(tr({ en: 'Done', th: 'เสร็จแล้ว' }))}</button></div></div>`;
  const w = m.words[m.round];
  const mineToTeach = iTeach(m);
  if (mineToTeach) {
    // you teach the word in your own language
    const native = app.profile.native;
    return `<div class="buddy-mission">${head}
      <p class="bd-role">👩‍🏫 ${esc(tr({ en: `Your turn to teach ${name}:`, th: `ตาคุณสอน ${name}:` }))}</p>
      <div class="bd-word">${w.icon ?? ''} ${wordIn(w, native)}<small>${meaningIn(w, native === 'th' ? 'en' : 'th')}</small></div>
      <p class="bd-tip">${esc(tr({ en: `Say it out loud a few times (turn on voice), or tap 🔊 to play it for ${name}.`, th: `พูดออกเสียงให้ฟังสักสองสามครั้ง (เปิดเสียง) หรือกด 🔊 เพื่อเปิดให้ ${name} ฟัง` }))}</p>
      <div class="ob-nav"><button class="ghost" data-play>🔊 ${esc(tr({ en: `Play it for ${name}`, th: `เปิดให้ ${name} ฟัง` }))}</button></div>
      <p class="bd-wait">⏳ ${esc(tr({ en: `Waiting for ${name} to say it…`, th: `รอ ${name} พูดตาม…` }))}</p></div>`;
  }
  // you learn the word in the language you're learning
  const shown = m.played.has(m.round);
  const target = app.learning === 'th' ? w.th : w.en;
  return `<div class="buddy-mission">${head}
    <p class="bd-role">🎒 ${esc(tr({ en: `${name} is teaching you the word for:`, th: `${name} กำลังสอนคำว่า:` }))}</p>
    <div class="bd-word">${w.icon ?? ''} ${meaningIn(w, app.profile.native)}${shown ? `<div class="bd-answer">${wordIn(w, app.learning)} <button class="icon" data-hear>🔊</button></div>` : ''}</div>
    ${shown ? '' : `<p class="bd-tip">${esc(tr({ en: `Listen to ${name}… or tap “Show me”.`, th: `ฟัง ${name} พูด… หรือกด “ให้ดู”` }))}</p>`}
    <div class="ob-nav">
      ${shown ? '' : `<button class="ghost" data-show>👀 ${esc(tr({ en: 'Show me', th: 'ให้ดู' }))}</button>`}
      <button class="ghost" data-say="${esc(target)}">🎤 ${esc(tr({ en: 'Say it', th: 'พูดเลย' }))}</button>
      <button class="primary" data-got>✅ ${esc(tr({ en: 'I said it!', th: 'พูดได้แล้ว!' }))}</button>
    </div><div class="say-result" hidden></div></div>`;
}

function render() {
  if (mission?.body?.isConnected) mission.body.innerHTML = missionHtml(mission);
}

function openMission() {
  const m = mission!;
  const { body, close } = openModal(missionHtml(m), () => {
    // closed: leaving the mission (tell your buddy)
    if (mission === m) {
      if (m.with && m.round < ROUNDS) app.net.send({ t: 'bud', to: m.with.id, data: { k: 'bye' } });
      mission = null;
    }
  });
  m.body = body;
  m.close = close;
  $modalNoBackdrop();
  if (!m.with) thongTurn();
  body.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || mission !== m) return;
    const w = m.words[m.round];
    if (b.dataset.end !== undefined) return void close();
    if (b.dataset.play !== undefined && w) {
      speak(app.profile.native === 'th' ? w.th : w.en, app.profile.native);
      if (m.with) app.net.send({ t: 'bud', to: m.with.id, data: { k: 'play', i: m.round } });
      return;
    }
    if (b.dataset.hear !== undefined && w) return void speak(app.learning === 'th' ? w.th : w.en, app.learning);
    if (b.dataset.show !== undefined && w) {
      m.played.add(m.round);
      speak(app.learning === 'th' ? w.th : w.en, app.learning);
      return render();
    }
    if (b.dataset.say !== undefined) {
      m.played.add(m.round);
      const slot = b.closest('.buddy-mission')?.querySelector<HTMLElement>('.say-result') ?? null;
      const r = await sayIt(b, b.dataset.say, slot);
      if (r.stars >= 2 && mission === m) setTimeout(() => mission === m && learned(m), 900);
      return;
    }
    if (b.dataset.got !== undefined) learned(m);
  });
}

/** The learner got this round's word: keep it, and on to the next round (both sides). */
function learned(m: Mission) {
  const w = m.words[m.round];
  if (!w || iTeach(m)) return;
  if (!w.id.startsWith('gate:')) collectWord(w.id);
  if (m.with) app.net.send({ t: 'bud', to: m.with.id, data: { k: 'got', i: m.round } });
  next(m, m.round);
}

function next(m: Mission, i: number) {
  if (m.round !== i) return;
  if (iTeach(m, i)) {
    m.stars += 1;
    addTeachStar();
  }
  m.round = i + 1;
  app.sound.chime();
  if (m.round >= ROUNDS) finish(m);
  render();
  if (!m.with) thongTurn();
}

function finish(m: Mission) {
  if (m.with) {
    earn('buddy');
    remember(m.with);
  } else earn('solo');
  app.sound.fanfare();
  bus.emit('buddyDone');
}

/** Khun Thong as your buddy: he plays his words to you, and "learns" yours with a nod. */
function startThong() {
  if (mission) return;
  const words = missionWords(myStage(), app.learning).words;
  mission = { with: null, leader: false, words, round: 0, played: new Set(), stars: 0, body: null, close: null };
  openMission();
}
function thongTurn() {
  const m = mission;
  if (!m || m.with || m.round >= ROUNDS) return;
  const w = m.words[m.round];
  if (iTeach(m)) {
    // your turn to teach him: he says it after you, then moves on
    setTimeout(() => {
      if (mission !== m || !w) return;
      speak(app.profile.native === 'th' ? w.th : w.en, app.profile.native, 'm');
    }, 2500);
    setTimeout(() => mission === m && next(m, m.round), 5200);
  } else {
    // he teaches you: plays the word and shows it
    setTimeout(() => {
      if (mission !== m || !w) return;
      m.played.add(m.round);
      speak(app.learning === 'th' ? w.th : w.en, app.learning, 'm');
      render();
    }, 900);
  }
}

/** The mission card closes only with its own buttons (a stray tap must not end it). */
function $modalNoBackdrop() {
  const el = document.getElementById('modal');
  if (el) el.onclick = null;
}

// ---------- messages from other players ----------

function onBud(from: string, name: string, d: BudData) {
  const p = app.player(from);
  if (p && blocked(p)) return;
  if (d.k === 'wave') {
    if (!p) return;
    toast(`👋 <b>${esc(name)}</b> ${esc(tr({ en: 'waved to you! Meet at the Buddy Board in Spirit Tree Plaza.', th: 'โบกมือให้คุณ! มาเจอกันที่บอร์ดหาบัดดี้ ลานต้นไม้ศักดิ์สิทธิ์' }))}`, 12000, [
      { label: `🏮 ${tr({ en: 'Go to the board', th: 'ไปที่บอร์ด' })}`, onClick: goToBoard },
    ]);
    app.sound.chime();
    return;
  }
  if (d.k === 'hi5') return void (p && onTheirHi5(p));
  const m = mission;
  if (d.k === 'plan') {
    // the leader started the mission: join it with their words (only right after a high five)
    if (m || !p || Date.now() - Math.max(sentAt.get(from) ?? 0, gotAt.get(from) ?? 0) > 15_000) return;
    const words = d.w.map((id) => wordById(id) ?? (teachWordById(id) as Word | null)).filter((w): w is Word => !!w);
    if (words.length) begin(p, words);
    return;
  }
  if (!m || !m.with || m.with.id !== from) return;
  if (d.k === 'play') {
    m.played.add(d.i);
    const w = m.words[d.i];
    if (w && d.i === m.round) speak(app.learning === 'th' ? w.th : w.en, app.learning);
    return render();
  }
  if (d.k === 'got') return void next(m, d.i);
  if (d.k === 'bye') {
    toast(`👋 ${esc(tr({ en: `${name} left the buddy mission.`, th: `${name} ออกจากภารกิจบัดดี้แล้ว` }))}`, 5000);
    mission = null;
    m.close?.();
  }
}

export function initBuddy(a: App, modal: Modal, t: Toast, say: SayIt) {
  app = a;
  openModal = modal;
  toast = t;
  sayIt = say;
  bus.on('buddyBoard', () => openBoard());
  bus.on('hi5', (id: string) => onMyHi5(id));
  bus.on('buddyList', () => refreshBoard());
  bus.on('buddyGone', (id: string) => {
    const m = mission;
    if (m?.with?.id === id && m.round < ROUNDS) {
      toast(`👋 ${esc(tr({ en: `${m.with.name} left town. The buddy mission ended.`, th: `${m.with.name} ออกจากเมืองแล้ว ภารกิจบัดดี้จบลง` }))}`, 5000);
      mission = null;
      m.close?.();
    }
  });
  app.net.on('bud', (m) => onBud(m.from, m.name, m.data));
}
