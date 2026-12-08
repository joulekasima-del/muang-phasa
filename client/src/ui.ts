// Everything drawn in HTML on top of the game: buttons, Khun Thong's guide,
// signs, shopkeeper practice, table tools, settings, and the mobile joystick.

import { bus, type App } from './app';
import { t, bi, setUiLang, getUiLang, type StrKey } from './i18n';
import { birdDataUrl, drawCharPreview } from './art';
import { SIGNS, NPC_NAMES, ZONE_NAMES, EMOTES, COUNTRIES } from './content';
import type { ZoneId, SignId, NpcId, Table } from './map';
import { saveSettings, saveProfile, loadProfile, saveSafety } from './storage';
import { openQuests, progress, questState } from './quests';
import { stats, talkTick, rankOf, earn, grant, bonus, type RewardEvent } from './rewards';
import { mountShop } from './shop';
import { canListen, hear, hearChoice, type Heard } from './listen';
import { speakable } from './audiokey';
import { LOY_KRATHONG, storyNow, storyHint, storyAdvance, storyDone, type Step } from './story';
import type { VoiceG } from './audiokey';
import { speak, chime, setMyVoice } from './speech';
import { setReader, thaiHtml, romOf } from './thai';
import { runOnboarding } from './onboarding';
import { mountBoard } from './chessui';
import { openWorldMap } from './worldmap';
import { openTravelMap } from './travelmap';
import { chapterNow, chapterAt, chapterHint, chapterAdvance, chapterWaiting, chaptersDone, hasMap } from './chapters';
import { CHAPTERS } from './chapterdata';
import { WHO, type Said } from './chapterdata';
import { storyScene, type SceneLine } from './arrival';
import { mountCheckers, mountMemory, mountCharades, mountSpy, mountLadders, mountBingo, pickPairs, GAME_INFO, LEVEL_TAG, LANG_TAG, tableTitle, gameName } from './hallui';
import type { PlayState } from '../../shared/protocol';
import { HALL_TABLE_COUNT, ZONES, ROOMS, SHOW_HANGOUTS } from './map';
import { TS } from './art';
import { BOT_GAMES, type GameId, type TableMeta, type CkState } from '../../shared/games';

import { esc } from './util';
import { VENDORS, isVendor, type VendorId } from './vendors';
import { initSolo, openHarvest, openPhotos, onThing, errandHtml, errandClick } from './solo';
import { runRoadTrip, type TripDest } from './roadtrip';
import { initKaraoke } from './karaoke';
import { initCinema, pickCinemaVideo } from './cinema';
import { openMirror, openChest } from './room';
import { initBuddy } from './buddy';
import { openMuay } from './muay';
import { initArcade, openArcade } from './arcade';
import { initStudy, openStudy } from './study';
import { RIDES } from './regionart';
import { buy, owns } from './rewards';
import type { Thing } from './map';
import { mountPassport, wordCardHtml, wordHtml, wordMeaning, sayWord, type PassportTab } from './passport';
import { collectWord, hasWord, districtWords, districtOf, firstVisit, isOpen, touring, newestDistrict, nextDistrict, TO_OPEN, WORDS, DISTRICTS, LATER, unlockLater, allWords, wordById, type Word } from './words';

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

let app: App;
let bird = '';
let currentZone: ZoneId | null = null;
let seatedTable: Table | null = null;
let interactKind: string | null = null;
const zoneGreeted = new Map<string, number>();
let skyIcon = '';

/** Handles 🔊 buttons (data-speak) anywhere inside `el`. */
function wireSpeak(el: HTMLElement) {
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b?.dataset.speak) speak(b.dataset.speak, (b.dataset.lang as 'th' | 'en') ?? app.learning);
  });
}

// ---------- Speaking challenges (listen.ts): say it, the game listens ----------

/** The result line that belongs to a 🎤 button. */
const resultSlot = (b: Element) => b.closest('.story-word, .npc')?.querySelector<HTMLElement>('.say-result') ?? null;

function sayResultHtml(r: Heard) {
  if (r.error === 'denied') return `🎤 ${t('micBlocked')}`;
  if (r.error === 'failed') return `🎤 ${t('sayFailed')}`;
  if (r.error) return `🎤 ${t('sayNothing')}`;
  const msg = t(r.stars === 3 ? 'say3' : r.stars === 2 ? 'say2' : r.stars === 1 ? 'say1' : 'say0');
  return `<b>${'⭐'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</b> ${msg} <small>${t('heard')}: “${esc(r.heard)}”</small>`;
}

/** Listens to the player say `target` (in the language they are learning), shows stars and rewards it. */
async function sayIt(btn: HTMLButtonElement, target: string, slot: HTMLElement | null): Promise<Heard> {
  const label = btn.innerHTML;
  btn.classList.add('listening');
  btn.innerHTML = '⏺';
  if (slot) {
    slot.hidden = false;
    slot.className = 'say-result';
    slot.innerHTML = `🎤 ${t('sayNow')}`;
  }
  const r = await hear(target, app.learning);
  btn.classList.remove('listening');
  btn.innerHTML = label;
  if (slot) {
    slot.className = `say-result s${r.stars}`;
    slot.innerHTML = sayResultHtml(r);
  }
  if (r.stars >= 2) {
    progress('speak'); // coins + XP, and the daily quest
    app.sound.coin();
  } else if (r.stars === 1) earn('speak', 1, { coins: 0, xp: 2 });
  return r;
}

/** Answer an NPC or a traveller by voice: picks the option you said. */
async function sayAnswer(btn: HTMLButtonElement, options: string[], pick: (index: number) => void) {
  const slot = resultSlot(btn);
  const label = btn.innerHTML;
  btn.classList.add('listening');
  btn.innerHTML = `⏺ ${t('sayNow')}`;
  const r = await hearChoice(options, app.learning);
  btn.classList.remove('listening');
  btn.innerHTML = label;
  if (r.index < 0) {
    if (slot) {
      slot.hidden = false;
      slot.className = 'say-result s0';
      slot.innerHTML = r.error === 'denied' ? `🎤 ${t('micBlocked')}` : r.heard ? `🤔 ${t('sayNoMatch')} <small>${t('heard')}: “${esc(r.heard)}”</small>` : `🎤 ${t('sayNothing')}`;
    }
    return;
  }
  progress('speak');
  app.sound.coin();
  pick(r.index);
}

// ---------- Toast from Khun Thong ----------

let toastTimer = 0;
type ToastItem = { html: string; ms: number; buttons: { label: string; onClick: () => void }[]; kind?: string };
const toastQueue: ToastItem[] = [];
let toastKind: string | undefined;

/**
 * A message from Khun Thong. One at a time: new ones wait their turn, except that a
 * message of the same `kind` (e.g. 'zone' greetings) replaces the waiting one.
 */
function toast(html: string, ms = 7000, buttons: { label: string; onClick: () => void }[] = [], kind?: string) {
  const item = { html, ms, buttons, kind };
  const el = $('#toast');
  if (el.hidden || (kind && kind === toastKind)) return showToast(item);
  if (kind) {
    const i = toastQueue.findIndex((x) => x.kind === kind);
    if (i >= 0) toastQueue.splice(i, 1);
  }
  toastQueue.push(item);
}
function hideToast() {
  $('#toast').hidden = true;
  toastKind = undefined;
  clearTimeout(toastTimer);
  const next = toastQueue.shift();
  if (next) window.setTimeout(() => showToast(next), 250);
}
function showToast({ html, ms, buttons, kind }: ToastItem) {
  toastKind = kind;
  const el = $('#toast');
  el.innerHTML = `<img src="${bird}" alt="" class="t-bird" /><div class="t-body">${html}${
    buttons.length ? `<div class="t-btns">${buttons.map((b, i) => `<button data-tb="${i}">${b.label}</button>`).join('')}</div>` : ''
  }</div><button class="t-x" aria-label="close">✕</button>`;
  el.hidden = false;
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  el.querySelector('.t-x')!.addEventListener('click', hideToast);
  buttons.forEach((b, i) =>
    el.querySelector(`[data-tb="${i}"]`)!.addEventListener('click', () => {
      hideToast();
      b.onClick();
    }),
  );
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(hideToast, ms);
}

// ---------- Modal ----------

function openModal(html: string, onClose?: () => void) {
  const m = $('#modal');
  // A fresh body each time, so click handlers from the previous window don't pile up
  // (otherwise one click could count twice, e.g. a story step advancing two steps).
  const old = m.querySelector<HTMLElement>('.modal-body')!;
  const fresh = old.cloneNode(false) as HTMLElement;
  old.replaceWith(fresh);
  fresh.innerHTML = html;
  m.hidden = false;
  app.modalOpen = true;
  app.joy.x = app.joy.y = 0;
  const close = () => {
    m.hidden = true;
    app.modalOpen = false;
    onClose?.();
  };
  (m.querySelector('.x') as HTMLButtonElement).onclick = close;
  m.onclick = (e) => {
    if (e.target === m) close();
  };
  return { body: fresh, close };
}

// ---------- Passport and words ----------

function openPassport(tab: PassportTab = 'passport') {
  const { body } = openModal('');
  body.classList.add('pp-modal');
  mountPassport({ app, body, bird, sayIt: (b, tgt, slot) => void sayIt(b, tgt, slot), canMic: canListen() }, tab);
}

/** You found a word in town: show its word, say it, collect it. */
function openWordCard(w: Word) {
  const learnTh = app.learning === 'th';
  const isNew = !hasWord(w.id);
  const { body, close } = openModal(wordCardHtml(w, learnTh, isNew, canListen()));
  sayWord(w, learnTh);
  if (isNew) {
    collectWord(w.id);
    progress('words');
    earn('word');
    app.sound.coin();
  }
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.wsay !== undefined) sayWord(w, learnTh);
    if (b.dataset.wmic !== undefined) void sayIt(b, learnTh ? w.th : w.en, body.querySelector<HTMLElement>('.say-result'));
  });
  void close;
}

/** A Market Street shopkeeper: a greeting in the language you're learning, and three things to learn. */
function openVendor(id: VendorId) {
  const v = VENDORS[id];
  const learnTh = app.learning === 'th';
  const words = v.words.map((wid) => WORDS[wid.split('.')[0] as ZoneId]!.find((x) => x.id === wid)!).filter(Boolean);
  const say = () => speak(learnTh ? v.hello.th : v.hello.en, learnTh ? 'th' : 'en', v.g);
  const tiles = () =>
    words
      .map(
        (w) => `<button class="vd-item ${hasWord(w.id) ? 'got' : 'new'}" data-vw="${w.id}">
          <span class="wb-icon">${w.icon}</span>${wordHtml(w, learnTh)}<small>${wordMeaning(w, learnTh)}</small>${hasWord(w.id) ? '' : '<em>✨</em>'}</button>`,
      )
      .join('');
  const { body } = openModal(`<div class="npc vendor">
      <h3>${esc(bi(v.shop))} · ${esc(bi(v.name))}</h3>
      <p class="npc-say">${learnTh ? `<span class="th-line">${thaiHtml(v.hello.th, v.hello.rom)}</span>` : esc(v.hello.en)} <button class="icon" data-vsay>🔊</button><br/><small>${learnTh ? esc(v.hello.en) : `<span lang="th">${esc(v.hello.th)}</span>`}</small></p>
      <p class="tp-help">${trn({ en: 'Tap a thing to hear its name and keep it.', th: 'แตะของเพื่อฟังชื่อและเก็บไว้' })}</p>
      <div class="vd-items">${tiles()}</div>
      ${id === 'lek' ? `<div class="trip"></div>` : ''}
      <div class="errand-slot">${errandHtml(id)}</div>
    </div>`);
  if (id === 'lek') renderTrip(body.querySelector<HTMLElement>('.trip')!);
  say();
  progress('nightmarket');
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.vsay !== undefined) return say();
    if (errandClick(id, b)) {
      body.querySelector('.errand-slot')!.innerHTML = errandHtml(id);
      refreshStats();
      return;
    }
    const w = words.find((x) => x.id === b.dataset.vw);
    if (!w) return;
    sayWord(w, learnTh);
    if (!hasWord(w.id)) {
      collectWord(w.id);
      progress('words');
      earn('word');
      app.sound.coin();
      body.querySelector('.vd-items')!.innerHTML = tiles();
    }
  });
}

/** Lek's stand: pick a vehicle (the bicycle is free) and drive to the beach, the mountain or the Muay Thai village. */
function renderTrip(el: HTMLElement) {
  const cur = app.profile.look.ride || 1;
  const coins = stats().coins;
  const have = (n: number) => n === 1 || owns(`ride:${n}`);
  el.innerHTML = `<h4>🚗 ${trn({ en: 'Take a trip', th: 'ออกไปเที่ยว' })}</h4>
    <div class="trip-rides">${[1, 2, 3, 4]
      .map((n) => {
        const r = RIDES[n]!;
        const mine = have(n);
        return `<button class="trip-ride ${cur === n ? 'on' : ''}" data-ride="${n}" ${!mine && coins < r.price ? 'disabled' : ''}>
          <span>${r.icon}</span>${app.learning === 'th' ? `<span class="th-line">${thaiHtml(r.th, r.rom)}</span>` : esc(r.en)}<small>${mine ? (cur === n ? '✓' : trn({ en: 'ride', th: 'ขี่' })) : `🪙 ${r.price}`}</small></button>`;
      })
      .join('')}</div>
    <div class="trip-go">${(['beach', 'mountain', 'muaythai'] as const)
      .map((d) => `<button class="primary" data-trip="${d}" ${isOpen(d) ? '' : 'disabled'}>${d === 'beach' ? '🏖️' : d === 'muaythai' ? '🥊' : '⛰️'} ${esc(zn(d))}${isOpen(d) ? '' : ' 🔒'}</button>`)
      .join('')}</div>`;
  el.onclick = async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.ride) {
      const n = Number(b.dataset.ride);
      if (!have(n)) {
        if (!buy(`ride:${n}`, RIDES[n]!.price)) return;
        app.sound.coin();
      }
      app.profile.look = { ...app.profile.look, ride: n };
      saveProfile(app.profile);
      bus.emit('myLook', app.profile.look);
      speak(app.learning === 'th' ? RIDES[n]!.th : RIDES[n]!.en, app.learning);
      return renderTrip(el);
    }
    if (b.dataset.trip) {
      const dest = b.dataset.trip as TripDest;
      if (!app.profile.look.ride) {
        app.profile.look = { ...app.profile.look, ride: 1 };
        saveProfile(app.profile);
        bus.emit('myLook', app.profile.look);
      }
      ($('#modal .x') as HTMLButtonElement).click();
      const wrongs = await runRoadTrip(dest, app.profile.look.ride ?? 1, app.learning === 'th', app.profile.native);
      earn('solo', 1, { coins: wrongs ? 5 : 10, xp: 12 });
      bus.emit('travel', dest);
    }
  };
}

const zn = (z: ZoneId) => bi(ZONE_NAMES[z]);
const native = () => app.profile.native;
const trn = (o: { en: string; th: string }) => o[native()];

/** How far along a district is, for the toast. */
function districtLine(z: ZoneId) {
  const p = districtWords(z);
  return `📖 ${p.got}/${p.total} ${trn({ en: 'words found', th: 'คำที่หาเจอ' })}`;
}

// ---------- Signs ----------

function openSign(id: SignId) {
  if (id === 'plaza' && chapterAt() === 'tree') return void playChapterStep();
  const s = SIGNS[id];
  const other = getUiLang() === 'th' ? 'en' : 'th';
  progress('sign');
  const pz = id === 'rooms' ? 'houses' : id;
  const dz = districtOf(pz as ZoneId);
  const learnTh = app.learning === 'th';
  const words = dz ? districtWords(dz).list : [];
  const got = words.filter((w) => hasWord(w.id));
  const { body } = openModal(`<div class="sign">
      <div class="sign-board"><h2>${esc(bi(s.title))}</h2><div class="sub">${esc(s.title[other])}</div></div>
      <p>${esc(bi(s.body))}</p><p class="sub">${esc(s.body[other])}</p>
      <div class="sign-say">
        <button class="ghost small" data-speak="${esc(s.title[app.learning])}" data-lang="${app.learning}">🔊 ${esc(s.title[app.learning])}</button>
      </div>
      ${words.length ? `<h4>📖 ${trn({ en: 'Words here', th: 'คำศัพท์ที่นี่' })} ${got.length}/${words.length}</h4><div class="vd-items">${got
        .map((w) => `<button class="vd-item got" data-sw="${w.id}"><span class="wb-icon">${w.icon}</span>${wordHtml(w, learnTh)}<small>${wordMeaning(w, learnTh)}</small></button>`)
        .join('')}</div>${got.length < words.length ? `<p class="tp-help">${trn({ en: `${words.length - got.length} more to find: walk up to things and tap them`, th: `ยังเหลืออีก ${words.length - got.length} คำ เดินไปแตะสิ่งของดูนะ` })}</p>` : ''}` : ''}
    </div>`);
  wireSpeak(body);
  body.addEventListener('click', (e) => {
    const w = words.find((x) => x.id === (e.target as HTMLElement).closest<HTMLButtonElement>('[data-sw]')?.dataset.sw);
    if (w) sayWord(w, learnTh);
  });
}

// ---------- Shopkeepers ----------

function openNpc(id: NpcId) {
  if (chapterAt() === id) return void playChapterStep();
  const story = storyNow(app.isNight());
  if (story?.ready && story.step.at === id) return openStory(story.step, story.index);
  if (id === 'fah') {
    progress('shop'); // first, so the coins shown include the quest reward
    const { body } = openModal('');
    mountShop({ app, body, speak: (text, lang) => speak(text, lang, 'f'), toast });
    return;
  }
  if (isVendor(id)) return openVendor(id);
  if (id === 'mon') return openHarvest();
  if (id === 'pong') return openPhotos();
  if (id === 'ploy') return openStudy('classes');
  if (id === 'kru') return openMuay(app, openModal, sayIt);
  if (id === 'nam') return openMuay(app, openModal, sayIt, true);
  if (id in PEOPLE) return openWordRound(id as keyof typeof PEOPLE);
}

/** Townsfolk with a word game: they show a picture from their place, you pick its word. */
const PEOPLE = {
  noi: { zone: 'tea', g: 'f' },
  ken: { zone: 'ramen', g: 'm' },
  lamai: { zone: 'canal', g: 'f' },
  chai: { zone: 'market', g: 'm' },
  jit: { zone: 'market', g: 'f' },
  som: { zone: 'garden', g: 'm' },
  bua: { zone: 'muaythai', g: 'f' },
} satisfies Partial<Record<NpcId, { zone: ZoneId; g: VoiceG }>>;
const ROUND = 5;

/** Three choices: the right word and two others (from the same place first). */
function wordChoices(w: Word, pool: Word[]) {
  const others = [...pool.filter((x) => x.id !== w.id && x.icon !== w.icon)].sort(() => Math.random() - 0.5);
  const more = allWords().filter((x) => x.id !== w.id && x.icon !== w.icon && !others.includes(x)).sort(() => Math.random() - 0.5);
  return [w, ...[...others, ...more].slice(0, 2)].sort(() => Math.random() - 0.5);
}

/**
 * A picture, three words: tap (or say 🎤) the one that names it. Right answers collect the
 * word. `one` = a single picture (a lost traveller), otherwise a round of five.
 */
function openWordRound(id: keyof typeof PEOPLE | null, one?: { pool: Word[]; g: VoiceG; title: string; onDone: () => void }) {
  const learnTh = app.learning === 'th';
  const person = id ? PEOPLE[id] : null;
  const pool = one?.pool ?? (WORDS[person!.zone] ?? []).filter((w) => w.icon);
  const g: VoiceG = one?.g ?? person!.g;
  const title = one?.title ?? `${esc(bi(NPC_NAMES[id!]))} · ${esc(zn(person!.zone))}`;
  const total = one ? 1 : Math.min(ROUND, pool.length);
  const order = [...pool].sort(() => Math.random() - 0.5).slice(0, total);
  let n = 0;
  let right = 0;
  let wrong = false;
  const { body, close } = openModal('');
  const sayW = (w: Word) => speak(learnTh ? w.th : w.en, app.learning, g);
  const render = () => {
    if (n >= total) {
      body.innerHTML = `<div class="npc wr"><h3>${title}</h3>
        <p class="good">🎉 ${right}/${total} ${trn({ en: 'right first time', th: 'ตอบถูกในครั้งแรก' })}</p>
        <div class="ob-nav"><button class="ghost" data-again>${t('again')}</button></div></div>`;
      progress('npc');
      if (id === 'chai' || id === 'jit') progress('nightmarket');
      return;
    }
    const w = order[n];
    const opts = wordChoices(w, pool);
    body.innerHTML = `<div class="npc wr"><h3>${title}</h3>
      <p class="tp-help">${one ? '' : `${n + 1}/${total} · `}${trn({ en: 'What is this? Tap its word.', th: 'นี่คืออะไร แตะคำที่ถูกต้อง' })}</p>
      <div class="wr-pic">${w.icon}</div>
      <div class="options">${opts
        .map((o) => `<button class="opt" data-wo="${o.id}">${wordHtml(o, learnTh)}</button>`)
        .join('')}</div>
      ${canListen() ? `<button class="ghost small say-answer" data-say-answer>🎤 ${t('sayAnswer')}</button><div class="say-result" hidden></div>` : ''}
      ${wrong ? `<p class="bad">${t('notQuite')} 🐦</p>` : ''}</div>`;
    body.dataset.opts = opts.map((o) => o.id).join(',');
  };
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.again !== undefined) {
      if (one) return close();
      n = right = 0;
      wrong = false;
      order.sort(() => Math.random() - 0.5);
      return render();
    }
    if (b.dataset.sayAnswer !== undefined) {
      const ids = (body.dataset.opts ?? '').split(',');
      const opts = ids.map((x) => wordById(x)!).map((o) => (learnTh ? speakable(o.th) : o.en));
      return void sayAnswer(b, opts, (i) => body.querySelector<HTMLButtonElement>(`[data-wo="${ids[i]}"]`)?.click());
    }
    if (!b.dataset.wo) return;
    const w = order[n];
    const pick = wordById(b.dataset.wo)!;
    sayW(pick);
    if (pick.id !== w.id) {
      wrong = true;
      b.classList.add('wrong');
      b.disabled = true;
      body.querySelector('.bad')?.remove();
      body.querySelector('.npc')!.insertAdjacentHTML('beforeend', `<p class="bad">${t('notQuite')} ${pick.icon} 🐦</p>`);
      return;
    }
    b.classList.add('right');
    body.querySelectorAll<HTMLButtonElement>('[data-wo]').forEach((x) => (x.disabled = true));
    if (!wrong) right++;
    if (person && !hasWord(w.id)) {
      collectWord(w.id);
      progress('words');
      earn('word');
    }
    app.sound.coin();
    wrong = false;
    n++;
    if (one && n >= total) {
      one.onDone();
      setTimeout(close, 1400);
      return;
    }
    setTimeout(render, 1100);
  });
  render();
}

// ---------- Table tools (conversation cards + half-half timer) ----------

let timer: { start: number; first: 'th' | 'en' } | null = null;
let timerInt = 0;
let lastSeg = -1;
const SEG = 10 * 60 * 1000;

function sendTable(data: unknown) {
  if (app.net.online) app.net.send({ t: 'table', data });
  else onTableEvent(app.net.myId || 'me', data); // solo mode
}

function onTableEvent(from: string, data: unknown) {
  if (!seatedTable) return;
  void from;
  const d = data as { k: string; first?: 'th' | 'en' };
  if (d.k === 'timer') {
    timer = { start: Date.now(), first: d.first === 'en' ? 'en' : 'th' };
    lastSeg = -1;
    renderTimer();
  } else if (d.k === 'timerStop') {
    timer = null;
    renderTimer();
  }
}

function renderTimer() {
  const el = $('#tp-timer');
  const btn = document.querySelector<HTMLButtonElement>('[data-tp="timer"]');
  clearInterval(timerInt);
  if (!timer) {
    el.hidden = true;
    if (btn) btn.textContent = `⏱ ${t('halfHalf')}`;
    return;
  }
  if (btn) btn.textContent = `⏹ ${t('stopTimer')}`;
  el.hidden = false;
  const tick = () => {
    if (!timer) return;
    const el2 = Date.now() - timer.start;
    const seg = Math.floor(el2 / SEG);
    const lang = seg % 2 === 0 ? timer.first : timer.first === 'th' ? 'en' : 'th';
    if (lastSeg !== -1 && seg !== lastSeg) {
      chime();
      toast(`<b>${t('switchLang')}</b> ${lang === 'th' ? t('thai') : t('english')}`, 5000);
    }
    lastSeg = seg;
    const left = SEG - (el2 % SEG);
    const mm = String(Math.floor(left / 60000)).padStart(2, '0');
    const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
    el.innerHTML = `<div class="timer ${lang}"><span>${t('nowSpeak')}</span><b>${lang === 'th' ? t('thai') : t('english')}</b><em>${mm}:${ss}</em></div>`;
  };
  tick();
  timerInt = window.setInterval(tick, 1000);
}

let activeBoard: { render: () => void } | null = null;
let watchBoard: { render: () => void } | null = null;
let mySeatIdx = -1;

function openWatch(tb: Table) {
  const { body } = openModal(`<h3>♟️ ${t('watch')}</h3><div id="watch-board"></div>`, () => (watchBoard = null));
  watchBoard = mountBoard(body.querySelector<HTMLElement>('#watch-board')!, {
    table: tb.id,
    getState: () => app.chess.get(tb.id),
    myColor: () => null,
    seatName: (seat) => app.seatName(tb.id, seat),
    send: () => {},
  });
}

// ---------- Board Game Sala ----------

const levelLabel = (l: number) => (l === 0 ? `${LEVEL_TAG[0]} ${t('allLevels')}` : t(`lvl${l}` as StrKey));
const langLabel = (l: TableMeta['lang']) => `${LANG_TAG[l]} ${l === 'both' ? t('bothLangs') : l === 'th' ? t('thai') : t('english')}`;

function renderHall(el: HTMLElement, tb: Table) {
  el.classList.add('chess-panel');
  const meta = app.metas.get(tb.id);
  const amHost = !!meta && meta.host === myPid();
  const game: GameId = meta?.game ?? 'free';
  const settings = amHost
    ? `<div class="host-form">
        <div class="tp-help">👑 ${t('youHost')}</div>
        <input class="host-title" maxlength="40" placeholder="${esc(t('titlePlaceholder'))}" value="${esc(meta?.title ?? '')}" />
        <div class="host-row">
          <select data-meta="game">${(Object.keys(GAME_INFO) as GameId[]).map((g) => `<option value="${g}" ${g === game ? 'selected' : ''}>${gameName(g)}</option>`).join('')}</select>
          <select data-meta="level">${[0, 1, 2, 3].map((l) => `<option value="${l}" ${l === (meta?.level ?? 0) ? 'selected' : ''}>${levelLabel(l)}</option>`).join('')}</select>
          <select data-meta="lang">${(['both', 'th', 'en'] as const).map((l) => `<option value="${l}" ${l === (meta?.lang ?? 'both') ? 'selected' : ''}>${langLabel(l)}</option>`).join('')}</select>
        </div>
        ${BOT_GAMES.includes(game) ? `<button class="ghost small" data-bot="${meta?.bot != null ? 'off' : 'on'}">🐦 ${meta?.bot != null ? trn({ en: 'Khun Thong, thanks, you can go', th: 'ขอบคุณขุนทอง ไปได้แล้ว' }) : trn({ en: 'Play with Khun Thong', th: 'เล่นกับขุนทอง' })}</button>` : ''}
      </div>`
    : `<div class="host-info"><b>${esc(tableTitle(tb.id, meta?.title))}</b> · ${gameName(game)} · ${levelLabel(meta?.level ?? 0)} · ${LANG_TAG[meta?.lang ?? 'both']}
        ${meta ? `<div class="tp-help">👑 ${t('hostIs')} ${esc(meta.hostName)}</div>` : ''}</div>`;
  el.innerHTML = `<div class="tp-head">🔒 ${t('privateTable')}</div>${settings}<div id="hall-game"></div>`;
  const area = $('#hall-game');
  hallBoard = null;
  activeBoard = null;
  if (game === 'free') {
    // No game yet: the sala is for games, so just point the way (cards and the timer live at the outdoor tables).
    area.innerHTML = `<div class="tp-help">${amHost ? `👆 ${t('pickGame')}` : `⏳ ${t('hostPicking')}`}</div>`;
  } else if (game === 'chess') {
    // chess at a 4-seat table: the left seat plays white, the right black, the others watch
    activeBoard = mountBoard(area, {
      table: tb.id,
      getState: () => app.chess.get(tb.id),
      myColor: () => (mySeatIdx === 0 ? 'w' : mySeatIdx === 1 ? 'b' : null),
      seatName: (seat) => app.seatName(tb.id, seat),
      send: (msg) => {
        app.net.send({ t: 'chess', table: tb.id, ...msg });
        if (msg.action === 'move') {
          progress('boardgame');
          progress('chess');
        }
      },
    });
  } else if (game === 'checkers') {
    hallBoard = mountCheckers(area, {
      getState: () => {
        const p = app.plays.get(tb.id);
        return p?.game === 'checkers' ? (p.s as CkState) : undefined;
      },
      myColor: () => (mySeatIdx === 0 ? 'r' : mySeatIdx === 1 ? 'b' : null),
      seatName: (seat) => app.seatName(tb.id, seat),
      send: (msg) => {
        app.net.send({ t: 'play', table: tb.id, ...msg });
        if (msg.action === 'move') progress('boardgame');
      },
    });
  } else if (game === 'charades' || game === 'spy' || game === 'ladders' || game === 'bingo') {
    const opts = {
      getView: () => {
        const p = app.plays.get(tb.id) as PlayState | undefined;
        return p?.game === game ? (p.s as never) : undefined;
      },
      mySeat: () => mySeatIdx,
      seatName: (seat: number) => app.seatName(tb.id, seat),
      seated: () => [0, 1, 2, 3].filter((s) => app.seatName(tb.id, s)),
      lang: () => app.metas.get(tb.id)?.lang ?? 'both',
      send: (action: string, extra?: { arg?: number; i?: number }) => {
        app.net.send({ t: 'play', table: tb.id, action: action as never, ...extra });
        if (['got', 'done', 'vote', 'roll', 'mark'].includes(action)) progress('boardgame');
      },
      speak: (text: string, lang: 'th' | 'en') => speak(text, lang),
    };
    hallBoard = game === 'charades' ? mountCharades(area, opts) : game === 'spy' ? mountSpy(area, opts) : game === 'bingo' ? mountBingo(area, opts as never) : mountLadders(area, opts);
  } else {
    hallBoard = mountMemory(area, {
      getView: () => {
        const p = app.plays.get(tb.id);
        return p?.game === 'memory' ? p.s : undefined;
      },
      mySeat: () => mySeatIdx,
      seatName: (seat) => app.seatName(tb.id, seat),
      start: () => app.net.send({ t: 'play', table: tb.id, action: 'new', pairs: pickPairs(app.metas.get(tb.id)?.level ?? 0) }),
      flip: (i) => {
        app.net.send({ t: 'play', table: tb.id, action: 'flip', i });
        progress('boardgame');
      },
      speak: (text, lang) => speak(text, lang),
    });
  }
}
let hallBoard: { render: () => void } | null = null;
const myPid = () => app.net.myPid;

function openLobby() {
  const { body, close } = openModal('');
  const render = () => {
    const rows = Array.from({ length: HALL_TABLE_COUNT }, (_, i) => `hall-${i + 1}`)
      .map((id) => {
        const meta = app.metas.get(id);
        const names = [0, 1, 2, 3].map((s) => app.seatName(id, s)).filter(Boolean) as string[];
        return { id, meta, names };
      })
      .sort((a, b) => b.names.length - a.names.length);
    body.innerHTML = `<h3>🎲 ${t('lobbyTitle')}</h3><p class="tp-help">${t('lobbyHelp')}</p>
      <div class="lobby">${rows
        .map(
          ({ id, meta, names }) => `<div class="lobby-row ${names.length ? '' : 'empty'}">
          <div class="lr-main"><b>${esc(tableTitle(id, meta?.title))}</b>
            ${meta ? `<span class="tag">${gameName(meta.game)}</span><span class="tag">${levelLabel(meta.level)}</span><span class="tag">${LANG_TAG[meta.lang]}</span>` : ''}
            <div class="lr-players">${names.length ? `👥 ${names.map(esc).join(', ')}` : t('emptyTable')}</div></div>
          <div class="lr-side"><span>${names.length}/4</span><button class="primary small" data-go="${id}">${t('goThere')}</button></div>
        </div>`,
        )
        .join('')}</div>`;
  };
  render();
  const onChange = () => render();
  bus.on('meta', onChange);
  bus.on('seats', onChange);
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b?.dataset.go) return;
    const info = app.mapInfo();
    const tbl = info?.world.tableById.get(b.dataset.go);
    if (!tbl) return;
    const free = tbl.seats.find((_, i) => !app.seatName(tbl.id, i)) ?? tbl.seats[0];
    bus.off('meta', onChange);
    bus.off('seats', onChange);
    close();
    app.travel(free.x, free.y);
  });
  const modal = $('#modal');
  const obs = new MutationObserver(() => {
    if (modal.hidden) {
      bus.off('meta', onChange);
      bus.off('seats', onChange);
      obs.disconnect();
    }
  });
  obs.observe(modal, { attributes: true, attributeFilter: ['hidden'] });
}

function renderTablePanel() {
  const el = $('#tablePanel');
  if (!seatedTable) {
    activeBoard = null;
    el.classList.remove('chess-panel');
    el.hidden = true;
    timer = null;
    clearInterval(timerInt);
    return;
  }
  el.hidden = false;
  if (seatedTable.kind === 'game') {
    renderHall(el, seatedTable);
    return;
  }
  hallBoard = null;
  if (seatedTable.kind === 'chess') {
    const tb = seatedTable;
    el.classList.add('chess-panel');
    const mySeat = () => (seatedTable?.id === tb.id ? mySeatIdx : -1);
    el.innerHTML = `<div class="tp-head">🔒 ${t('privateTable')} · ${t('chessYouAre')} ${mySeatIdx === 0 ? t('chessWhite') : t('chessBlack')}</div>
      <div class="tp-help">${t('chessTip')}</div><div id="tp-chess"></div>`;
    activeBoard = mountBoard($('#tp-chess'), {
      table: tb.id,
      getState: () => app.chess.get(tb.id),
      myColor: () => (mySeat() === 0 ? 'w' : mySeat() === 1 ? 'b' : null),
      seatName: (seat) => app.seatName(tb.id, seat),
      send: (msg) => {
        app.net.send({ t: 'chess', table: tb.id, ...msg });
        if (msg.action === 'move') progress('chess');
      },
    });
    return;
  }
  el.classList.remove('chess-panel');
  activeBoard = null;
  el.innerHTML = `<div class="tp-head">${seatedTable.private ? `🔒 ${t('privateTable')}` : `🏮 ${t('roomTable')}`}</div>
    <div class="tp-btns">
      <button data-tp="timer">⏱ ${t('halfHalf')}</button>
    </div>
    <div class="tp-help">${t('halfHalfHelp')}</div>
    <div id="tp-timer" hidden></div>`;
}

// ---------- Emotes ----------

function toggleEmotes(show = $('#emoteTray').hidden) {
  const tray = $('#emoteTray');
  tray.hidden = !show;
  if (!show) return;
  tray.innerHTML = EMOTES.map(
    (em, i) => `<button data-emote="${i}" title="${esc(bi(em))} (${i + 1})"><span>${em.e}</span><small>${esc(bi(em))}</small></button>`,
  ).join('');
}

// ---------- Player card: who is this? mute / block ----------

function openPlayerCard(id: string) {
  const p = app.player(id);
  if (!p) return;
  const pid = p.pid ?? p.id;
  const s = app.safety;
  let armed = false;
  const { body, close } = openModal('');
  const render = () => {
    const isMuted = pid in s.muted;
    const learning = p.native === 'th' ? t('english') : t('thai');
    body.innerHTML = `<div class="pcard">
      <canvas width="64" height="96"></canvas>
      <div>
        <h3>${esc(p.name)}</h3>
        <p>🗣 ${t('speaks')} ${p.native === 'th' ? t('thai') : t('english')} · ${t('learns')} ${learning}</p>
        ${p.country && COUNTRIES.includes(p.country) ? `<p>📍 ${t('from')} ${esc(p.country)}</p>` : ''}
      </div>
    </div>
    <div class="pcard-btns">
      <button class="ghost" data-mute>${isMuted ? `🔊 ${t('unmutePerson')}` : `🔇 ${t('mutePerson')}`}</button>
      <button class="ghost danger" data-block>${armed ? `⛔ ${t('blockConfirm')}` : `⛔ ${t('blockPerson')}`}</button>
    </div>
    <p class="tp-help">${t('muteHelp')}<br/>${t('blockHelp')}</p>`;
    drawCharPreview(body.querySelector('canvas')!, p.look, 0, 0);
  };
  render();
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.mute !== undefined) {
      if (pid in s.muted) delete s.muted[pid];
      else s.muted[pid] = p.name;
      saveSafety(s);
      render();
    } else if (b.dataset.block !== undefined) {
      if (!armed) {
        armed = true;
        render();
        return;
      }
      s.blocked[pid] = p.name;
      saveSafety(s);
      close();
      toast(`⛔ ${esc(p.name)} ${t('blockedToast')}`, 6000);
    }
  });
}

// ---------- Settings ----------

function openSettings() {
  const s = app.settings;
  const tog = (k: 'pron' | 'names' | 'range' | 'deafen' | 'ptt' | 'music' | 'sfx' | 'dayCycle', label: StrKey) =>
    `<label class="toggle"><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}/><span>${t(label)}</span></label>`;
  const { body } = openModal(`<h3>⚙️ ${t('settings')}</h3>
    <label class="row">${t('setUiLang')}
      <select data-set="uiLang"><option value="th" ${s.uiLang === 'th' ? 'selected' : ''}>ไทย</option><option value="en" ${s.uiLang === 'en' ? 'selected' : ''}>English</option></select>
    </label>
    ${tog('pron', app.learning === 'th' ? 'setScript' : 'setPron')}
    ${tog('names', 'setNames')}
    ${tog('range', 'setRange')}
    ${tog('ptt', 'setPtt')}
    ${tog('deafen', 'setDeafen')}
    <label class="row">${t('myVoice')}
      <select data-set="voice"><option value="m" ${app.profile.voice === 'm' ? 'selected' : ''}>${t('voiceM')}</option><option value="f" ${app.profile.voice !== 'm' ? 'selected' : ''}>${t('voiceF')}</option></select>
    </label>
    <label class="row">${t('myLevel')}
      <select data-set="level">${(['beginner', 'some', 'chat'] as const).map((l, i) => `<option value="${l}" ${app.profile.level === l ? 'selected' : ''}>${t(`lvl${i + 1}` as StrKey)}</option>`).join('')}</select>
    </label>
    <label class="row">${t('setVolume')}<input type="range" min="0" max="1" step="0.05" value="${s.volume}" data-set="volume"/></label>
    <h4>🎵 ${t('setAtmo')}</h4>
    ${tog('music', 'setMusic')}
    <label class="row">${t('setMusicVol')}<input type="range" min="0" max="1" step="0.05" value="${s.musicVol}" data-set="musicVol"/></label>
    ${tog('sfx', 'setSfx')}
    ${(['blocked', 'muted'] as const)
      .map(
        (kind) => `<h4>${t(kind === 'blocked' ? 'blockedList' : 'mutedList')}</h4>
      <div class="safety-list">${
        Object.entries(app.safety[kind])
          .map(([pid, name]) => `<div class="row"><span>${esc(name)}</span><button class="ghost small" data-un="${kind}" data-pid="${esc(pid)}">${t(kind === 'blocked' ? 'unblock' : 'unmutePerson')}</button></div>`)
          .join('') || `<p class="tp-help">${t('noneYet')}</p>`
      }</div>`,
      )
      .join('')}
    <div class="ob-nav">
      ${app.voice.enabled ? `<button class="ghost" data-leave>${t('voiceOff')}</button>` : ''}
      <button class="ghost" data-edit>✏️ ${t('setEdit')}</button>
    </div>`);
  body.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    const k = el.dataset.set;
    if (!k) return;
    if (k === 'level') {
      app.profile.level = el.value as 'beginner' | 'some' | 'chat';
      saveProfile(app.profile);
      return;
    }
    if (k === 'voice') {
      app.profile.voice = el.value === 'm' ? 'm' : 'f';
      saveProfile(app.profile);
      setMyVoice(app.profile.voice);
      syncReader();
      return;
    }
    if (k === 'uiLang') {
      s.uiLang = el.value as 'th' | 'en';
      setUiLang(s.uiLang);
      saveSettings(s);
      refreshHud();
      openSettings();
      return;
    }
    if (k === 'volume') s.volume = Number(el.value);
    else if (k === 'musicVol') s.musicVol = Number(el.value);
    else (s as unknown as Record<string, boolean>)[k] = el.checked;
    saveSettings(s);
    syncReader();
    app.sound.setMusic(s.music, s.musicVol);
    app.sound.setSfx(s.sfx);
    app.voice.setDeafened(s.deafen);
    app.voice.setVolume(s.volume);
    app.voice.setPtt(s.ptt);
    refreshHud();
  });
  body.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b?.dataset.un && b.dataset.pid) {
      delete app.safety[b.dataset.un as 'blocked' | 'muted'][b.dataset.pid];
      saveSafety(app.safety);
      openSettings();
      return;
    }
    if (b?.dataset.leave !== undefined) {
      app.voice.disable();
      bus.emit('myStatus');
      refreshHud();
      openSettings();
    }
    if (b?.dataset.edit !== undefined) {
      $('#modal').hidden = true;
      const p = await runOnboarding(loadProfile());
      saveProfile(p);
      location.reload();
    }
  });
}

// ---------- HUD ----------

function refreshHud() {
  $('#zoneChip').textContent = `📍 ${bi(ZONE_NAMES[currentZone ?? 'town'])}${skyIcon ? ` · ${skyIcon}` : ''}`;
  const v = app.voice;
  const vb = $('#btnVoice');
  const mic = $('#btnMic');
  vb.hidden = v.enabled;
  vb.textContent = `🎙 ${t('voiceOn')}`;
  mic.hidden = !v.enabled;
  mic.classList.toggle('muted', v.muted);
  mic.classList.toggle('ptt', v.ptt && !v.muted);
  mic.classList.toggle('live', v.transmitting);
  mic.innerHTML = `<span>${v.muted ? '🔇' : '🎙'}</span><small>${v.muted ? t('unmute') : v.ptt ? 'Hold / V' : t('mute')}</small>`;
  const a = $('#btnAction');
  a.hidden = !interactKind;
  if (interactKind) a.textContent = `${t(interactKind as StrKey)} (E)`;
  setCount();
}

let lastCount = 1;
function setCount(n = lastCount) {
  lastCount = n;
  const chip = $('#netChip');
  if (app.net.stopped) chip.textContent = `⛔ ${t('full')}`;
  else if (app.net.online) chip.innerHTML = `🟢 ${n}<span class="lbl"> ${t('online')}</span>`;
  else chip.innerHTML = `⚪<span class="lbl"> ${t('offline')}</span>`;
}

// ---------- Mobile joystick ----------

function setupJoystick() {
  const game = $('#game');
  const base = $('#joy');
  const knob = $('#joyKnob');
  let pid: number | null = null;
  let ox = 0,
    oy = 0;
  const R = 44;
  game.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || pid !== null || app.modalOpen) return;
    pid = e.pointerId;
    ox = e.clientX;
    oy = e.clientY;
    base.style.left = `${ox}px`;
    base.style.top = `${oy}px`;
    knob.style.transform = 'translate(-50%,-50%)';
    base.hidden = false;
    app.voice.resumeAudio();
  });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid) return;
    let dx = e.clientX - ox,
      dy = e.clientY - oy;
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    app.joy.x = dx / R;
    app.joy.y = dy / R;
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== pid) return;
    pid = null;
    base.hidden = true;
    app.joy.x = app.joy.y = 0;
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}

// ---------- Init ----------

// ---------- Story quests (story.ts) ----------

const STORY_VOICE: Record<string, VoiceG> = { noi: 'f', som: 'm', lamai: 'f', pier: 'f' };

/** One line in the language being learned (karaoke first for English speakers), with its meaning. */
function storyLineHtml(l: { th: string; rom: string; en: string }) {
  const learnTh = app.learning === 'th';
  return learnTh
    ? `<div class="line"><div class="p-main kara">${esc(romOf(l.th, l.rom)!)} <button class="icon" data-speak="${esc(l.th)}" data-lang="th">🔊</button></div>
        ${app.settings.pron ? `<div class="p-script" lang="th">${esc(l.th)}</div>` : ''}<div class="p-mean">${esc(l.en)}</div></div>`
    : `<div class="line"><div class="p-main" lang="en">${esc(l.en)} <button class="icon" data-speak="${esc(l.en)}" data-lang="en">🔊</button></div>
        <div class="p-mean">${esc(l.th)}</div></div>`;
}

function openStory(step: Step, index: number) {
  const total = LOY_KRATHONG.steps.length;
  const last = index === total - 1;
  const voice = STORY_VOICE[step.at] ?? 'f';
  const who = step.at === 'pier' ? (getUiLang() === 'th' ? 'ท่าน้ำริมคลอง' : 'The canal pier') : bi(NPC_NAMES[step.at]);
  const w = step.word;
  const { body, close: closeModal } = openModal(`<div class="npc story">
      <div class="story-head">📜 ${esc(bi(LOY_KRATHONG.title))} <em>${index + 1}/${total}</em></div>
      <h3>${esc(who)}</h3>
      <div class="story-word"><small>${t('storyWord')}</small>${storyLineHtml(w)}${
        canListen() ? `<button class="ghost small" data-mic-text="${esc(app.learning === 'th' ? w.th : w.en)}">🎤 ${t('sayIt')}</button><div class="say-result" hidden></div>` : ''
      }</div>
      ${last ? `<div class="story-reward">🎁 ${t('storyReward')}: <b class="th-line">${thaiHtml(LOY_KRATHONG.reward.item.th, LOY_KRATHONG.reward.item.rom)}</b> ${esc(LOY_KRATHONG.reward.item.en)} + ${LOY_KRATHONG.reward.coins} 🪙</div>` : ''}
      <div class="ob-nav"><button class="primary" data-go>${last ? t('floatIt') + ' 🏮' : t('storyOk')}</button></div>
    </div>`);
  speak(app.learning === 'th' ? w.th : w.en, app.learning, voice);
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.speak) speak(b.dataset.speak, (b.dataset.lang as 'th' | 'en') ?? app.learning, voice);
    if (b.dataset.micText) return void sayIt(b, b.dataset.micText, resultSlot(b));
    if (b.dataset.go === undefined) return;
    storyAdvance();
    earn('story');
    closeModal();
    if (last) {
      bus.emit('floatKrathong');
      const it = LOY_KRATHONG.reward.item;
      grant(`${it.slot}:${it.id}`);
      earn('level', 1, { coins: LOY_KRATHONG.reward.coins, xp: 50 });
      toast(`🏮 <b>${t('storyDone')}</b><br/>${t('storyGot')}: <span class="th-line">${thaiHtml(it.th, it.rom)}</span> (${esc(it.en)}). ${t('storyWearIt')}`, 9000);
      app.sound.fanfare();
    } else {
      const next = step.next;
      if (next) toast(`📜 <b>${t('storyNext')}</b> ${esc(bi(next))}`, 7000);
      app.sound.chime();
    }
    refreshStats();
  });
}

// ---------- The main story: The Traveller's Map (chapters.ts) ----------

const SPEAKER_VOICE: Record<string, VoiceG> = { thong: 'm', fah: 'f', captain: 'm', ada: 'f', memory: 'f', daeng: 'm', pim: 'f', boon: 'f', yai: 'm', grandma: 'f', som: 'm', mon: 'f', jaeng: 'f', pong: 'm', you: 'f' };

/** A line of a chapter for the story box: the player's own language first. */
function sceneLine(l: Said): SceneLine {
  const name = WHO[l.who];
  const thFirst = app.profile.native === 'th';
  const main = thFirst ? `<span lang="th">${esc(l.th)}</span>` : esc(l.en);
  const other = thFirst ? esc(l.en) : `<span class="arr-th" lang="th">${esc(l.th)}</span>`;
  return {
    who: l.who === 'thong' ? 'Khun Thong · ขุนทอง' : `${name.en} · ${name.th}`,
    face: l.who === 'thong' || l.who === 'memory' || l.who === 'sanuk' ? undefined : l.who,
    html: `${main}<br/>${other}`,
    listen: () => speak(app.learning === 'th' ? l.th : l.en, app.learning, SPEAKER_VOICE[l.who] ?? 'f'),
  };
}

let chapterBusy = false;
async function playChapterStep() {
  const now = chapterNow();
  if (!now?.ready || chapterBusy) return;
  chapterBusy = true;
  app.modalOpen = true;
  app.joy.x = app.joy.y = 0;
  const lines = now.step.lines.map(sceneLine);
  // the next morning in Sanuk Lands: the story jumps there, so you can carry on now
  if (now.step.nextDay) lines.unshift(sceneLine({ who: 'sanuk', en: '☀️ The next morning in Sanuk Lands…', th: '☀️ เช้าวันรุ่งขึ้นที่สนุกแลนด์…' }));
  const choices = now.step.choices;
  if (choices) {
    // the last line asks; you answer with one of the choices (both languages on each)
    const thFirst = app.profile.native === 'th';
    lines[lines.length - 1].options = choices.map((c) => (thFirst ? `<b lang="th">${esc(c.th)}</b><small>${esc(c.en)}</small>` : `<b>${esc(c.en)}</b><small lang="th">${esc(c.th)}</small>`));
  }
  const [pick] = await storyScene(app.sound, lines);
  if (choices && pick !== undefined) {
    const after = [sceneLine({ who: 'you', ...choices[pick] })];
    if (now.step.after) after.push(sceneLine(now.step.after));
    await storyScene(app.sound, after);
  }
  app.modalOpen = false;
  openChapterWord(now);
}

/** The step's key word: hear it, say it, keep it. */
function openChapterWord(now: NonNullable<ReturnType<typeof chapterNow>>) {
  const { chapter, step, index } = now;
  const total = chapter.steps.length;
  const voice = SPEAKER_VOICE[step.at] ?? 'f';
  const who =
    step.at === 'tree' ? bi({ en: 'The Spirit Tree', th: 'ต้นไม้ศักดิ์สิทธิ์' }) : step.at === 'bell' ? bi({ en: 'The old bell', th: 'ระฆังเก่า' }) : step.at === 'thong' ? 'Khun Thong · ขุนทอง' : bi(NPC_NAMES[step.at]);
  const w = step.word;
  const { body, close } = openModal(
    `<div class="npc story">
      <div class="story-head">📖 ${esc(bi(chapter.title))} <em>${index + 1}/${total}</em></div>
      <h3>${esc(who)}</h3>
      <div class="story-word"><small>${t('storyWord')}</small>${storyLineHtml(w)}${
        canListen() ? `<button class="ghost small" data-mic-text="${esc(app.learning === 'th' ? w.th : w.en)}">🎤 ${t('sayIt')}</button><div class="say-result" hidden></div>` : ''
      }</div>
      <div class="ob-nav"><button class="primary" data-go>${t('storyOk')}</button></div>
    </div>`,
    () => {
      chapterBusy = false;
      startChapterWhenFree(); // closed without keeping the word: Khun Thong comes back later
    },
  );
  // a stray tap left over from the story box must not close the card: only its buttons do
  $('#modal').onclick = null;
  speak(app.learning === 'th' ? w.th : w.en, app.learning, voice);
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.speak) speak(b.dataset.speak, (b.dataset.lang as 'th' | 'en') ?? app.learning, voice);
    if (b.dataset.micText) return void sayIt(b, b.dataset.micText, resultSlot(b));
    if (b.dataset.go === undefined) return;
    const first = chapter.id === 'ch1' && index === 0;
    const newly = chapterAdvance();
    earn('story');
    close();
    if (now.last) return void finishChapter(chapter, newly);
    chapterBusy = false;
    if (first) {
      toast(`📜 <b>${esc(bi({ en: "You got the Traveller's Map!", th: 'คุณได้รับแผนที่นักเดินทาง!' }))}</b> ${esc(bi({ en: 'Open it with the 📜 button.', th: 'เปิดดูได้ที่ปุ่ม 📜' }))}`, 7000);
      openTravelMap(app, openModal);
    } else if (step.next) toast(`📖 <b>${t('storyNext')}</b> ${esc(bi(step.next))}`, 7000);
    app.sound.chime();
    refreshStats();
  });
}
async function finishChapter(chapter: NonNullable<ReturnType<typeof chapterNow>>['chapter'], newly: ZoneId[]) {
  app.modalOpen = true;
  app.joy.x = app.joy.y = 0;
  await storyScene(app.sound, chapter.memory.lines.map(sceneLine), chapter.memory.scene);
  await storyScene(app.sound, [sceneLine(chapter.outro)]);
  app.modalOpen = false;
  chapterBusy = false;
  openTravelMap(app, openModal, newly);
  earn('level', 1, { coins: chapter.coins, xp: 40 });
  app.sound.fanfare();
  toast(`📜 <b>${esc(bi(chapter.title))}</b> ✅ ${esc(bi({ en: 'A place is back on your map!', th: 'มีที่หนึ่งกลับมาบนแผนที่แล้ว!' }))}`, 8000);
  refreshStats();
  setTimeout(announceChapter, 8000);
  setTimeout(checkStoryDone, 9000);
}

/** The whole story is finished: the places outside the story open as a reward. */
function checkStoryDone() {
  // the hangout places come back with the hangout street (map.ts SHOW_HANGOUTS), not here yet
  if (!SHOW_HANGOUTS || !LATER.length || chaptersDone() < CHAPTERS.length || !unlockLater()) return;
  app.sound.fanfare();
  toast(
    `🎉 <b>${trn({ en: 'You finished the story so far!', th: 'คุณเล่นเรื่องราวจบแล้ว!' })}</b><br/>${trn({ en: 'New places are open: Fun Lane, the Board Game Sala, the ramen corner and the Study Center.', th: 'เปิดที่ใหม่แล้ว: ซอยสนุก ศาลาบอร์ดเกม มุมราเมง และศูนย์การเรียน' })}`,
    12000,
    [{ label: `🗺️ ${trn({ en: 'Map', th: 'แผนที่' })}`, onClick: () => openWorldMap(app, openModal) }],
  );
  refreshStats();
}

/** Tells you a new chapter is waiting (after the last one, or when its place opens). */
function announceChapter() {
  const now = chapterNow();
  if (!now || now.index !== 0 || now.step.at === 'thong') return;
  const hint = now.chapter.start;
  setTimeout(() => toast(`📖 <b>${esc(bi(now.chapter.title))}</b>${hint ? `<br/>${esc(bi(hint))}` : ''}`, 9000), 1500);
}


/** Khun Thong starts the story by himself, once you're in town with nothing open. */
function startChapterWhenFree() {
  const tick = () => {
    const now = chapterNow();
    if (!now || now.step.at !== 'thong') return;
    if (app.modalOpen || chapterBusy) return void setTimeout(tick, 1500);
    void playChapterStep();
  };
  setTimeout(tick, 2500);
}

/** While the next chapter waits for its place to open: how to open it. */
function chapterWaitHint(short = false): { en: string; th: string } | null {
  const ch = chapterWaiting();
  if (!ch?.opens) return null;
  const n = CHAPTERS.indexOf(ch) + 1;
  const place = ZONE_NAMES[ch.opens];
  const newest = newestDistrict();
  const next = nextDistrict();
  if (!newest || !next) return { en: `Chapter ${n} starts when ${place.en} opens`, th: `บทที่ ${n} จะเริ่มเมื่อ${place.th}เปิด` };
  const p = districtWords(newest);
  const need = Math.max(1, Math.min(TO_OPEN, p.total) - p.got);
  const from = ZONE_NAMES[newest];
  const to = ZONE_NAMES[next];
  if (short)
    return next === ch.opens
      ? { en: `Find ${need} more word${need === 1 ? '' : 's'} in ${from.en} and it opens`, th: `หาคำอีก ${need} คำใน${from.th} แล้วที่นั่นจะเปิด` }
      : { en: `First find ${need} more word${need === 1 ? '' : 's'} in ${from.en} to open ${to.en}, then keep going`, th: `ก่อนอื่นหาคำอีก ${need} คำใน${from.th} เพื่อเปิด${to.th} แล้วไปต่อกัน` };
  const then = next === ch.opens ? '' : ` (Chapter ${n} starts at ${place.en})`;
  const thenTh = next === ch.opens ? '' : ` (บทที่ ${n} จะเริ่มที่${place.th})`;
  return {
    en: `Find ${need} more word${need === 1 ? '' : 's'} in ${from.en} to open ${to.en}${then}`,
    th: `หาคำอีก ${need} คำใน${from.th} เพื่อเปิด${to.th}${thenTh}`,
  };
}

/** Where to stand for a place: a town district's middle, or the way into a region. */
function placeSpot(z: ZoneId): { x: number; y: number } | null {
  const room = ROOMS.find((r) => r.id === z);
  if (room) return { x: room.inside.x, y: room.inside.y };
  const r = ZONES.find((x) => x.id === z)?.rect;
  return r ? { x: (r[0] + r[2] / 2) * TS, y: (r[1] + r[3] / 2) * TS } : null;
}

/** Where the story goes next, and a way to step straight there (the Story Portal). */
function storyDestination(): { name: { en: string; th: string }; go: () => void } | null {
  const info = app.mapInfo();
  if (!info) return null;
  const w = info.world;
  const now = chapterNow();
  const to = (x: number, y: number) => () => app.travel(x, y);
  if (now?.ready) {
    const at = now.step.at;
    if (at === 'thong') return null;
    if (at === 'tree') {
      const tree = w.decos.find((d) => d.key === 'spirit');
      return tree ? { name: { en: 'The Spirit Tree', th: 'ต้นไม้ศักดิ์สิทธิ์' }, go: to(tree.x, tree.y + 14) } : null;
    }
    if (at === 'bell') {
      const wat = w.things.find((t) => t.id === 'photo.wat');
      return wat ? { name: { en: 'The old wat on Misty Mountain', th: 'วัดเก่าบนดอยหมอก' }, go: to(wat.x + 36, wat.y + 2) } : null;
    }
    const npc = w.npcs.find((n) => n.id === at);
    return npc ? { name: NPC_NAMES[at], go: to(npc.ix, npc.iy + 10) } : null;
  }
  if (now) return null; // the next part opens tomorrow
  const newest = chapterWaiting() ? newestDistrict() : null;
  const spot = newest && placeSpot(newest);
  return spot ? { name: ZONE_NAMES[newest!], go: to(spot.x, spot.y) } : null;
}

/** One line about where you are in the story, from Khun Thong. */
function storySoFar(): Said {
  const now = chapterNow();
  if (now) {
    const title = now.chapter.title;
    if (!now.ready) return { who: 'thong', en: `The next part of “${title.en}” opens tomorrow. Today, go and explore and find new words!`, th: `ตอนต่อไปของ “${title.th}” จะเปิดพรุ่งนี้ วันนี้ไปเที่ยวหาคำใหม่ๆ กันก่อนนะ!` };
    const hint = chapterHint();
    if (now.index === 0) return { who: 'thong', en: `“${title.en}” is waiting for you.${hint ? ` ${hint.en}.` : ''}`, th: `“${title.th}” รอคุณอยู่${hint ? ` ${hint.th}` : ''}` };
    return { who: 'thong', en: `We’re in the middle of “${title.en}”.${hint ? ` Next: ${hint.en}.` : ''}`, th: `เรากำลังอยู่ใน “${title.th}”${hint ? ` ต่อไป: ${hint.th}` : ''}` };
  }
  const waiting = chapterWaiting();
  const hint = chapterWaitHint(true);
  if (waiting && hint) return { who: 'thong', en: `“${waiting.title.en}” starts in ${ZONE_NAMES[waiting.opens!].en}. ${hint.en}!`, th: `“${waiting.title.th}” จะเริ่มที่${ZONE_NAMES[waiting.opens!].th} ${hint.th}!` };
  return { who: 'thong', en: 'You’ve finished every chapter so far! More of the story is on its way.', th: 'คุณเล่นจบทุกบทที่มีแล้ว! เรื่องราวต่อไปกำลังจะมานะ' };
}

/** Back in town: Khun Thong says hello and tells you where the story is. */
function welcomeBack() {
  if (!hasMap()) return; // a new player: Chapter 1 starts by itself
  let tries = 0;
  const tick = async () => {
    const now = chapterNow();
    if (now?.ready && now.step.at === 'thong') return; // Khun Thong is coming with the next part anyway
    if ((app.modalOpen || chapterBusy || !app.mapInfo()) && ++tries < 20) return void setTimeout(tick, 1500);
    if (app.modalOpen || chapterBusy) return;
    chapterBusy = true;
    app.modalOpen = true;
    app.joy.x = app.joy.y = 0;
    const name = app.profile.name;
    const lines = [
      sceneLine({ who: 'thong', en: `Welcome back, ${name}! I saved your place on the map.`, th: `ยินดีต้อนรับกลับมา ${name}! ฉันจำไว้แล้วว่าเราถึงตรงไหนบนแผนที่` }),
      sceneLine(storySoFar()),
    ];
    const dest = storyDestination();
    if (dest) {
      lines.push(sceneLine({ who: 'thong', en: 'The Story Portal in your room at the inn can take you there any time. Or shall I fly you there now?', th: 'ประตูเรื่องเล่าในห้องของคุณที่โรงเตี๊ยมพาไปได้ทุกเมื่อ หรือจะให้ฉันพาบินไปเลยตอนนี้?' }));
      const thFirst = app.profile.native === 'th';
      const opt = (b: { en: string; th: string }) => (thFirst ? `<b lang="th">${esc(b.th)}</b><small>${esc(b.en)}</small>` : `<b>${esc(b.en)}</b><small lang="th">${esc(b.th)}</small>`);
      lines[lines.length - 1].options = [opt({ en: `🌀 Take me there: ${dest.name.en}`, th: `🌀 พาไปเลย: ${dest.name.th}` }), opt({ en: 'I’ll walk, thanks', th: 'เดินไปเองดีกว่า ขอบคุณนะ' })];
    }
    const [pick] = await storyScene(app.sound, lines);
    app.modalOpen = false;
    chapterBusy = false;
    if (dest && pick === 0) {
      dest.go();
      app.sound.door();
    }
  };
  setTimeout(tick, 3000);
}

/** The Story Portal in your room: relive the memories, or step through to the next part. */
function openPortal() {
  const done = chaptersDone();
  const now = chapterNow();
  const waiting = chapterWaiting();
  const dest = storyDestination();
  const rows = CHAPTERS.map((ch, i) => {
    if (i < done)
      return `<li class="done"><span class="pt-ic">✅</span><div><b>${esc(bi(ch.title))}</b></div><button class="ghost small" data-relive="${i}">▶ ${esc(bi({ en: 'Relive', th: 'ย้อนดู' }))}</button></li>`;
    if (i === done && (now || waiting)) {
      const hint = now ? (now.ready ? (chapterHint() ?? { en: 'Khun Thong will find you soon', th: 'อีกเดี๋ยวขุนทองจะบินมาหาคุณ' }) : { en: 'The next part opens tomorrow', th: 'ตอนต่อไปจะเปิดพรุ่งนี้' }) : chapterWaitHint();
      const step = now ? ` <em>${now.index + 1}/${now.chapter.steps.length}</em>` : '';
      return `<li class="now"><span class="pt-ic">📍</span><div><b>${esc(bi(ch.title))}${step}</b>${hint ? `<small>${esc(bi(hint))}</small>` : ''}</div>${
        dest ? `<button class="primary small" data-go>🌀 ${esc(bi({ en: 'Go', th: 'ไปเลย' }))}</button>` : ''
      }</li>`;
    }
    return `<li class="locked"><span class="pt-ic">🔒</span><div><b>${esc(bi(ch.title))}</b></div></li>`;
  }).join('');
  const { body, close } = openModal(`<div class="portal">
      <h3>🌀 ${esc(bi({ en: 'The Story Portal', th: 'ประตูเรื่องเล่า' }))}</h3>
      <p class="pt-note">${esc(bi({ en: 'Relive the memories of the chapters you have finished, or step through to where the story goes next.', th: 'ย้อนดูความทรงจำของบทที่เล่นจบแล้ว หรือก้าวผ่านประตูไปยังตอนต่อไปของเรื่อง' }))}</p>
      ${dest ? `<p class="pt-dest">🌀 ${esc(bi({ en: 'Next stop', th: 'จุดต่อไป' }))}: <b>${esc(bi(dest.name))}</b></p>` : ''}
      <ul class="pt-list">${rows}</ul>
      <div class="ob-nav"><button class="ghost" data-map>📜 ${esc(bi({ en: "The Traveller's Map", th: 'แผนที่นักเดินทาง' }))}</button></div>
    </div>`);
  body.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.map !== undefined) {
      close();
      return void openTravelMap(app, openModal);
    }
    if (b.dataset.go !== undefined && dest) {
      close();
      app.sound.door();
      return void dest.go();
    }
    if (b.dataset.relive !== undefined) {
      const ch = CHAPTERS[Number(b.dataset.relive)];
      if (!ch || chapterBusy) return;
      close();
      chapterBusy = true;
      app.modalOpen = true;
      app.joy.x = app.joy.y = 0;
      await storyScene(app.sound, ch.memory.lines.map(sceneLine), ch.memory.scene);
      app.modalOpen = false;
      chapterBusy = false;
      openPortal();
    }
  });
}

// ---------- Lost travellers (visitors.ts) ----------

function openVisitor(g: VoiceG) {
  const mine = allWords().filter((w) => hasWord(w.id));
  const pool = mine.length >= 3 ? mine : DISTRICTS.filter((z) => isOpen(z)).flatMap((z) => WORDS[z] ?? []);
  openWordRound(null, {
    pool,
    g,
    title: `🧳 ${t('lostTraveller')}`,
    onDone: () => {
      earn('visitor');
      bus.emit('visitorDone');
    },
  });
}

// ---------- Thank you 🙏 after a conversation ----------

const talkWith = new Map<string, number>(); // seconds of conversation per player today
const thanked = new Set<string>(); // pids thanked this session

function thanksTick() {
  const v = app.voice;
  if (!v.enabled || !v.connectedIds().length) return;
  const lv = v.levels();
  const someone = [...lv.values()].some((l) => l > 0.035);
  if (!someone) return;
  for (const id of v.connectedIds()) {
    const n = (talkWith.get(id) ?? 0) + 1;
    talkWith.set(id, n);
    const p = app.player(id);
    const key = p?.pid ?? id;
    if (n === 120 && p && !thanked.has(key)) {
      toast(`💬 ${t('thanksAsk').replace('{name}', esc(p.name))}`, 15000, [
        {
          label: `🙏 ${t('thanksBtn')}`,
          onClick: () => {
            thanked.add(key);
            app.net.send({ t: 'thanks', to: id });
            earn('thanks');
            toast(`🙏 ${t('thanksSent').replace('{name}', esc(p.name))} +10 🪙`, 4000);
          },
        },
      ]);
    }
  }
}

// ---------- Progress HUD: streak, coins, level, next quest ----------

let questOpen = false;
let questTimer = 0;

function refreshStats() {
  const st = stats();
  $('#stStreak').textContent = String(st.streak);
  $('#statsBar').classList.toggle('cold', !st.practisedToday);
  $('#stCoins').textContent = String(st.coins);
  $('#stLevel').textContent = `Lv ${st.level}`;
  ($('#stXp') as HTMLElement).style.width = `${Math.round((100 * st.into) / st.need)}%`;
  // The next unfinished quest, as a small reminder under the bar
  const q = questState();
  const quests = openQuests();
  const next = quests.find((x) => (q.prog[x.id] ?? 0) < x.need);
  const track = $('#questTrack');
  const story = chapterHint() ?? chapterWaitHint() ?? storyHint();
  const done = quests.filter((x) => (q.prog[x.id] ?? 0) >= x.need).length;
  track.hidden = !next && !story;
  // Small by default ("🎯 3/13 · 📜"); tap to see what to do next
  track.classList.toggle('open', questOpen);
  track.innerHTML = questOpen
    ? [story ? `<div>📜 ${esc(bi(story))}</div>` : '', next ? `<div>🎯 ${esc(bi(next))} <em>${q.prog[next.id] ?? 0}/${next.need}</em></div>` : '', `<small>${t('allQuests')} ›</small>`].join('')
    : `🎯 ${done}/${quests.length}${story ? ' · 📜' : ''} <span class="qc-more">▾</span>`;
}

/** "+5 🪙" floating up from the stats bar. */
function rewardPop(text: string, small = false) {
  const el = document.createElement('div');
  el.className = `reward-pop${small ? ' small' : ''}`;
  el.textContent = text;
  $('#hudCard').appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

/** Level-up screen with confetti and Khun Thong. */
function celebrate(e: { level: number; bonus: number; rank: { icon: string; en: string; th: string }; newRank: boolean }) {
  const el = $('#celebrate');
  const colors = ['#e8553e', '#f2c14e', '#6aa84f', '#4f86c6', '#c9483b', '#ffb35c'];
  const confetti = Array.from({ length: 60 }, (_, i) => {
    const left = Math.random() * 100;
    const delay = Math.random() * 0.6;
    const dur = 1.8 + Math.random() * 1.4;
    return `<i style="left:${left}%;background:${colors[i % colors.length]};animation-delay:${delay}s;animation-duration:${dur}s;transform:rotate(${Math.random() * 360}deg)"></i>`;
  }).join('');
  el.innerHTML = `<div class="confetti">${confetti}</div>
    <div class="cel-card">
      <img src="${bird}" alt="" />
      <div class="cel-up">${t('levelUp')}</div>
      <div class="cel-level">${t('levelWord')} ${e.level}</div>
      ${e.newRank ? `<div class="cel-rank">${e.rank.icon} ${t('newTitle')}: <b>${esc(bi(e.rank))}</b></div>` : ''}
      <div class="cel-bonus">+${e.bonus} 🪙</div>
      <button class="primary" data-close>${t('yay')}</button>
    </div>`;
  el.hidden = false;
  app.sound.fanfare();
  const close = () => {
    el.hidden = true;
    el.innerHTML = '';
  };
  el.querySelector('[data-close]')!.addEventListener('click', close);
  setTimeout(close, 9000);
}

/** Tells thai.ts how this player reads Thai (karaoke first for English speakers). */
function syncReader() {
  setReader({ learnTh: app.learning === 'th', voice: app.profile.voice, script: app.settings.pron });
}

export function initUI(a: App) {
  app = a;
  syncReader();
  bird = birdDataUrl(4);
  const ui = $('#ui');
  ui.innerHTML = `
    <div class="top">
      <div id="hudCard">
        <div class="hc-line"><span id="zoneChip"></span><span id="netChip"></span></div>
        <button id="statsBar" title="Progress">
          <span class="st-streak" title="Daily streak">🔥<b id="stStreak">0</b></span>
          <span class="st-coins" title="Coins">🪙<b id="stCoins">0</b></span>
          <span class="st-level"><b id="stLevel">Lv 1</b><i class="xpbar"><i id="stXp"></i></i></span>
        </button>
        <button id="questTrack" hidden></button>
      </div>
      <div class="grow"></div>
      <button class="round" id="btnStory" title="The Traveller's Map" hidden>📜</button>
      <button class="round" id="btnMap" title="Map (Tab)">🗺️</button>
      <button class="round guide" id="btnGuide" title="Khun Thong (G)"><img src="${bird}" alt="Khun Thong" /></button>
      <button class="round" id="btnSettings" title="Settings">⚙️</button>
    </div>
    <div id="tablePanel" class="panel" hidden></div>
    <div id="celebrate" hidden></div>
    <div id="toast" hidden></div>
    <div id="emoteTray" class="panel" hidden></div>
    <div class="bottom">
      <button id="btnVoice" class="pill"></button>
      <button id="btnMic" class="round big" hidden></button>
      <button id="btnEmote" class="round" title="Emotes (1-8)">😊</button>
      <div class="grow"></div>
      <button id="btnAction" class="action" hidden></button>
    </div>`;

  $('#btnGuide').addEventListener('click', () => openPassport());
  let closeMap: (() => void) | null = null;
  const toggleMap = () => {
    if (closeMap && !$('#modal').hidden) {
      closeMap();
      closeMap = null;
      return;
    }
    if (app.modalOpen) return;
    closeMap = openWorldMap(app, openModal) ?? null;
  };
  $('#btnMap').addEventListener('click', toggleMap);
  bus.on('toggleMap', toggleMap);
  $('#btnSettings').addEventListener('click', openSettings);
  document.body.appendChild($('#celebrate')); // above every window, including the guide
  // Messages sit just below the HUD card on narrow screens, however tall it is right now
  const card = $('#hudCard');
  const measure = () => document.documentElement.style.setProperty('--hud-bottom', `${Math.round(card.getBoundingClientRect().bottom)}px`);
  new ResizeObserver(measure).observe(card);
  window.addEventListener('resize', measure);
  $('#statsBar').addEventListener('click', () => openPassport());
  bus.on('questProgress', () => refreshStats());
  bus.on('story', () => refreshStats());
  const storyBtn = $('#btnStory');
  storyBtn.hidden = !hasMap();
  storyBtn.addEventListener('click', () => openTravelMap(app, openModal));
  bus.on('chapter', () => {
    storyBtn.hidden = !hasMap();
    refreshStats();
  });
  startChapterWhenFree();
  welcomeBack();
  checkStoryDone();
  bus.on('districtOpen', () => {
    announceChapter();
    startChapterWhenFree();
    refreshStats();
  });
  bus.on('pier', () => {
    const s = storyNow(app.isNight());
    if (s?.ready && s.step.at === 'pier') openStory(s.step, s.index);
  });
  bus.on('visitor', (e: { g: VoiceG }) => {
    if (!app.modalOpen) openVisitor(e.g);
  });
  bus.on('visitorAppeared', (z: ZoneId | null) => {
    if (z) toast(`👀 ${t('visitorSeen').replace('{place}', esc(bi(ZONE_NAMES[z])))}`, 7000);
  });
  app.net.on('thanks', (m) => {
    toast(`🙏 <b>${t('thanksGot').replace('{name}', esc(m.name))}</b> +10 🪙`, 6000);
    earn('thanks');
    app.sound.chime();
  });
  setInterval(thanksTick, 1000);
  $('#questTrack').addEventListener('click', (e) => {
    // first tap opens the chip, a tap on "all quests" (or a second tap) opens the Progress page
    if (questOpen && (e.target as HTMLElement).closest('small')) return openPassport();
    questOpen = !questOpen;
    clearTimeout(questTimer);
    if (questOpen) questTimer = window.setTimeout(() => ((questOpen = false), refreshStats()), 8000);
    refreshStats();
  });
  refreshStats();
  bus.on('spent', () => refreshStats());
  bus.on('reward', (e: RewardEvent) => {
    refreshStats();
    if (e.coins) rewardPop(`+${e.coins} 🪙`);
    else if (e.xp >= 3) rewardPop(`+${e.xp} XP`, true);
    if (e.coins) app.sound.coin();
  });
  bus.on('streak', (e: { streak: number; bonus: number; froze: boolean }) => {
    refreshStats();
    if (e.streak > 1 || e.froze) {
      toast(`🔥 <b>${t('streakToast').replace('{n}', String(e.streak))}</b> +${e.bonus} 🪙<br/>${e.froze ? t('streakFroze') : t('streakKeep')}`, 6000);
      app.sound.chime();
    }
  });
  bus.on('levelUp', (e: { level: number; bonus: number; rank: { icon: string; en: string; th: string }; newRank: boolean }) => {
    refreshStats();
    celebrate(e);
  });
  // A minute of real conversation (voice on, someone connected, somebody speaking) earns coins.
  setInterval(() => {
    const v = app.voice;
    if (!v.enabled || v.deafened || !v.connectedIds().length) return talkTick(false);
    talkTick([...v.levels().values()].some((l) => l > 0.035));
  }, 1000);
  $('#btnAction').addEventListener('click', () => bus.emit('action'));
  $('#btnVoice').addEventListener('click', async () => {
    const err = await app.voice.enable();
    if (err) {
      const key = ({ denied: 'micDenied', nomic: 'micNoMic', busy: 'micBusy', unsupported: 'micUnsupported', insecure: 'micInsecure', embedded: 'micEmbedded' } as const)[err];
      openModal(`<h3>🎙 ${t('micTitle')}</h3><div class="mic-help">${t(key)}</div>`);
      return;
    }
    app.voice.setDeafened(app.settings.deafen);
    app.voice.setVolume(app.settings.volume);
    app.voice.setPtt(app.settings.ptt);
    bus.emit('myStatus');
    refreshHud();
  });
  const mic = $('#btnMic');
  mic.addEventListener('click', () => {
    if (app.voice.ptt) return;
    app.voice.setMuted(!app.voice.muted);
    bus.emit('myStatus');
    refreshHud();
  });
  mic.addEventListener('pointerdown', () => {
    if (!app.voice.ptt) return;
    app.voice.setPttHeld(true);
    refreshHud();
  });
  const release = () => {
    if (!app.voice.ptt || !app.voice.pttHeld) return;
    app.voice.setPttHeld(false);
    refreshHud();
  };
  mic.addEventListener('pointerup', release);
  mic.addEventListener('pointerleave', release);
  wireSpeak($('#toast'));
  wireSpeak($('#tablePanel'));
  $('#tablePanel').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b?.dataset.bot && seatedTable) {
      app.net.send({ t: 'meta', table: seatedTable.id, meta: { bot: b.dataset.bot === 'on' } });
      return;
    }
    if (b?.dataset.tp === 'timer') {
      sendTable(timer ? { k: 'timerStop' } : { k: 'timer', first: 'th' });
    }
  });

  app.net.on('table', (m) => onTableEvent(m.from, m.data));
  app.net.onConn(() => setCount());
  app.net.onOutdated(() => {
    app.voice.disable();
    const { body } = openModal(`<div class="replaced"><h3>🐦 ${t('outdated')}</h3><button class="primary" data-reload>🔄 ${t('reload')}</button></div>`);
    body.querySelector('[data-reload]')!.addEventListener('click', () => location.reload());
  });
  app.net.onReplaced(() => {
    app.voice.disable();
    refreshHud();
    const { body, close } = openModal(`<div class="replaced"><h3>🐦 ${t('otherTab')}</h3><button class="primary" data-resume>${t('playHere')}</button></div>`);
    body.querySelector('[data-resume]')!.addEventListener('click', () => {
      close();
      app.net.resume();
    });
  });
  app.net.on('full', () => setCount());

  bus.on('toggleMute', () => {
    if (!app.voice.enabled) return;
    app.voice.setMuted(!app.voice.muted);
    bus.emit('myStatus');
    refreshHud();
  });
  bus.on('openGuide', () => openPassport());
  bus.on('wordTap', (w: Word) => openWordCard(w));
  initSolo({ app, openModal, toast: (h, ms) => toast(h, ms), wordCard: (w) => openWordCard(w) });
  initKaraoke(app, openModal);
  initCinema(app, openModal);
  initArcade(app, openModal);
  initBuddy(app, openModal, (h, ms, b) => toast(h, ms, b), sayIt);
  bus.on('thing', (t: Thing) =>
    t.act === 'classes'
      ? openStudy('classes')
      : t.act === 'arcade'
        ? openArcade(t.id.split('.')[1])
        : t.act === 'cinema'
          ? pickCinemaVideo()
          : t.act === 'mirror'
            ? openMirror(app, openModal)
            : t.act === 'chest'
              ? openChest(app, openModal)
              : t.act === 'muay'
                ? openMuay(app, openModal, sayIt)
                : t.act === 'portal'
                ? openPortal()
                : t.act === 'buddy'
                  ? bus.emit('buddyBoard')
                : t.id === 'photo.wat' && chapterAt() === 'bell'
                  ? void playChapterStep()
                  : onThing(t),
  );
  initStudy(app, openModal, (h, ms, b) => toast(h, ms, b));
  bus.on('classLocked', (c: { title: string; teacherName: string } | undefined) =>
    toast(`🚪 ${trn({ en: 'A class is on in this room right now', th: 'ห้องนี้มีคลาสเรียนอยู่ตอนนี้' })}${c ? `: <b>${esc(c.title)}</b> (${esc(c.teacherName)})` : ''}.<br/><small>${trn({ en: 'Only booked students can go in. Book a class at reception!', th: 'เฉพาะนักเรียนที่จองไว้เข้าได้ จองคลาสได้ที่ประชาสัมพันธ์!' })}</small>`, 5000),
  );
  bus.on('districtOpen', (z: ZoneId) => {
    app.sound.chime();
    toast(
      `🔓 <b>${trn({ en: 'A new place is open!', th: 'เปิดที่ใหม่แล้ว!' })}</b><br/>📍 ${esc(zn(z))}<br/><small>${trn({ en: 'Go and find its words.', th: 'ไปหาคำที่นั่นกัน' })}</small>`,
      8000,
      [{ label: `🗺️ ${trn({ en: 'Map', th: 'แผนที่' })}`, onClick: () => openWorldMap(app, openModal) }],
    );
  });
  bus.on('districtLocked', (z: ZoneId | null) => {
    const d = districtOf(z);
    const nw = newestDistrict();
    if (!d) return;
    if (LATER.includes(d))
      return void toast(
        `📜 ${trn({ en: 'This place opens after you finish the story.', th: 'ที่นี่จะเปิดหลังคุณเล่นเรื่องราวจบ' })}<br/><small>${trn({ en: 'Follow the ❗ and the 📜 map to keep going.', th: 'ตามเครื่องหมาย ❗ และแผนที่ 📜 ไปต่อเลย' })}</small>`,
        4500,
        [],
        'zone',
      );
    const p = nw ? districtWords(nw) : null;
    const left = p ? Math.max(0, Math.min(TO_OPEN, p.total) - p.got) : 0;
    toast(
      `🔒 <b>${esc(zn(d))}</b> ${trn({ en: 'opens soon.', th: 'ยังไม่เปิดนะ' })}<br/><small>${
        nw && d === nextDistrict()
          ? trn({ en: `Find ${left} more words in ${ZONE_NAMES[nw].en} first.`, th: `หาคำใน${ZONE_NAMES[nw].th}อีก ${left} คำก่อนนะ` })
          : trn({ en: 'Places open one at a time. Keep exploring!', th: 'ที่ต่างๆ จะเปิดทีละที่ ออกไปสำรวจกันเลย!' })
      }</small>`,
      4500,
      [],
      'zone',
    );
  });
  bus.on('districtDone', (z: ZoneId) => {
    bonus(50);
    toast(`🏅 <b>${trn({ en: 'Stamp!', th: 'ได้ตราประทับ!' })}</b> ${esc(zn(z))}<br/><small>${trn({ en: 'You found every word here.', th: 'คุณหาคำที่นี่ครบทุกคำแล้ว' })}</small>`, 6000, [
      { label: `🛂 ${trn({ en: 'Passport', th: 'พาสปอร์ต' })}`, onClick: () => openPassport() },
    ]);
  });
  bus.on('count', (n: number) => setCount(n));
  bus.on('interact', (k: string | null) => {
    interactKind = k;
    refreshHud();
  });
  bus.on('sign', (id: SignId) => openSign(id));
  bus.on('npc', (id: NpcId) => openNpc(id));
  bus.on('watch', (tb: Table) => openWatch(tb));
  bus.on('playerTap', (id: string) => {
    if (!app.modalOpen) openPlayerCard(id);
  });
  $('#btnEmote').addEventListener('click', () => toggleEmotes());
  $('#emoteTray').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b?.dataset.emote) return;
    bus.emit('emote', Number(b.dataset.emote));
    toggleEmotes(false);
  });
  bus.on('chess', (table: string | null) => {
    activeBoard?.render();
    watchBoard?.render();
    if (table && (activeBoard || watchBoard)) app.sound.chessMove();
  });
  bus.on('sky', (icon: string) => {
    skyIcon = icon;
    refreshHud();
  });
  bus.on('seats', () => {
    activeBoard?.render();
    watchBoard?.render();
    hallBoard?.render();
  });
  bus.on('lobby', () => openLobby());
  bus.on('meta', (table: string) => {
    if (seatedTable?.id !== table) return;
    // don't wipe the title box while the host is typing in it
    if (document.activeElement?.classList.contains('host-title')) return;
    renderTablePanel();
  });
  bus.on('play', (table: string) => {
    if (seatedTable?.id === table) {
      hallBoard?.render();
      app.sound.chessMove();
    }
  });
  // host settings changes
  $('#tablePanel').addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (!seatedTable || seatedTable.kind !== 'game') return;
    if (el.classList.contains('host-title')) app.net.send({ t: 'meta', table: seatedTable.id, meta: { title: el.value } });
    const k = el.dataset.meta;
    if (k === 'game') app.net.send({ t: 'meta', table: seatedTable.id, meta: { game: el.value as GameId } });
    if (k === 'level') app.net.send({ t: 'meta', table: seatedTable.id, meta: { level: Number(el.value) as TableMeta['level'] } });
    if (k === 'lang') app.net.send({ t: 'meta', table: seatedTable.id, meta: { lang: el.value as TableMeta['lang'] } });
  });
  $('#tablePanel').addEventListener('keydown', (e) => {
    if ((e as KeyboardEvent).key === 'Enter') (e.target as HTMLElement).blur?.();
    e.stopPropagation(); // typing a title shouldn't walk the character
  });
  bus.on('seated', (tb: Table | null, seat?: number) => {
    seatedTable = tb;
    mySeatIdx = tb ? (seat ?? -1) : -1;
    renderTablePanel();
    if (tb) progress('sit');
  });
  bus.on('toast', (k: StrKey) => toast(t(k)));
  bus.on('hintNoVoice', (name: string) => toast(`${esc(name)} ${t('noVoiceYet')}`));
  bus.on('questDone', (q: { en: string; th: string }) => {
    toast(`🎯 <b>${t('questDone')}</b> +20 🪙<br/>${esc(bi(q))}`, 5000);
    app.sound.chime();
    refreshStats();
  });
  bus.on('zone', (z: ZoneId | null) => {
    currentZone = z;
    refreshHud();
    if (!z) return;
    if (z === 'tea') progress('visit_tea');
    if (z === 'karaoke' || z === 'lounge' || z === 'arcade' || z === 'cinema') progress('room');
    const d = districtOf(z);
    if (!d || !WORDS[d] || !isOpen(d)) return;
    // The first time in a district: Khun Thong introduces it (one short line)
    if (firstVisit(d)) {
      const first = WORDS[d]![0];
      toast(
        `🐦 <b>${esc(zn(d))}</b><br/>${trn({ en: 'Welcome! Things here have names to learn. Walk up and tap them.', th: 'ยินดีต้อนรับ! ของที่นี่มีชื่อให้เรียน เดินไปแล้วแตะเลย' })}<br/><small>${districtLine(d)} · ${trn({ en: 'e.g.', th: 'เช่น' })} ${first.icon}</small>`,
        9000,
        [],
        'zone',
      );
      zoneGreeted.set(d, Date.now());
      return;
    }
    const last = zoneGreeted.get(d) ?? 0;
    if (Date.now() - last < 3 * 60 * 1000) return;
    zoneGreeted.set(d, Date.now());
    toast(`<b>📍 ${esc(zn(d))}</b> · ${districtLine(d)}`, 4000, [], 'zone');
  });

  setupJoystick();
  refreshHud();

  // Welcome back message (with the word of the day). The plaza greeting waits,
  // so it doesn't cover this one when you first arrive.
  zoneGreeted.set('plaza', Date.now());
  setTimeout(() => {
    const learnTh = app.learning === 'th';
    toast(
      touring()
        ? learnTh
          ? `🐦 Welcome to town, <b>${esc(app.profile.name)}</b>! Walk up to things around town and tap them to learn their names. Find ${TO_OPEN} here and the next place opens!`
          : `🐦 ยินดีต้อนรับเข้าเมือง <b>${esc(app.profile.name)}</b>! เดินไปแตะสิ่งของรอบเมืองเพื่อเรียนชื่อของมัน หาให้ได้ ${TO_OPEN} คำ ที่ใหม่จะเปิด!`
        : learnTh
          ? `Welcome back, <b>${esc(app.profile.name)}</b>! Turn on voice 🎙 and say <b>sà-wàt-dee</b> to someone. Things around town have words to collect.`
          : `ยินดีต้อนรับกลับ คุณ<b>${esc(app.profile.name)}</b>! เปิดเสียงคุย 🎙 แล้วทักทายคนอื่นด้วย <b>Hello!</b> ของในเมืองมีคำให้เก็บนะ`,
      touring() ? 14000 : 9000,
    );
  }, 800);
}
