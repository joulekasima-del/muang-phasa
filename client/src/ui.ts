// Everything drawn in HTML on top of the game: buttons, Khun Thong's guide,
// signs, shopkeeper practice, table tools, settings, and the mobile joystick.

import { bus, type App } from './app';
import { t, bi, setUiLang, getUiLang, type StrKey } from './i18n';
import { birdDataUrl, drawCharPreview } from './art';
import { SIGNS, NPC_NAMES, ZONE_NAMES, EMOTES, COUNTRIES } from './content';
import type { ZoneId, SignId, NpcId, Table } from './map';
import { saveSettings, saveProfile, loadProfile, saveSafety } from './storage';
import { openQuests, progress, questState } from './quests';
import { stats, talkTick, rankOf, earn, bonus, type RewardEvent } from './rewards';
import { mountShop } from './shop';
import { canListen, hear, hearChoice, type Heard } from './listen';
import { speakable } from './audiokey';
import type { VoiceG } from './audiokey';
import { speak, chime, setMyVoice } from './speech';
import { setReader, thaiHtml, enKaraHtml } from './thai';
import { runOnboarding } from './onboarding';
import { mountBoard } from './chessui';
import { openWorldMap } from './worldmap';
import { openJourney } from './journey';
import { STORY_ONLY, OUTER_PEOPLE } from './map';
import { initWayUI, guideHtml, openHowToPlay, seenHowTo } from './wayui';
import { isHuntSpot, huntTold, huntFound, showClue, digStop, initHunt, huntTogetherSpot, digTogether } from './hunt';
import { huntStop } from './huntdata';
import { chapterNow, chapterAt, chapterHint, chapterAdvance, chaptersDone, doneMissions, hasMap, missionDone, missions, myTrack, setTrack } from './chapters';
import { LOOKS } from './people';
import { openPlacement } from './placement';
import { SCRIPT_DATA, gateLine, FAILS, HINT, SPEAKERS, VOICES, personal, MISSION_PIC, LINE_PIC, LINE_FX, FAIL_FX, TOWN_FX, MISSIONS, type Mission, type GateLine } from './gatesdata';
import { LESSON_NOTES } from './lessonnotes';
import { GateStage, type Pic } from './gatescenes';
import { storyScene, type SceneLine } from './arrival';
import { mountCheckers, mountMemory, mountCharades, mountSpy, mountLadders, mountBingo, pickPairs, GAME_INFO, LEVEL_TAG, LANG_TAG, tableTitle, gameName } from './hallui';
import { REPORT_REASONS, type PlayState } from '../../shared/protocol';
import * as review from './review';

/** Reported by several players today: voice and buddies wait until then (ms). */
let pausedUntil = 0;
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
import { initTrial, startTrial, inTrial } from './trial';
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

/** Under a speaking result: hear yourself next to the model, and, when the machine probably
 *  misheard (it is weak on tones), count it yourself. No percentages, no penalty. */
function sayControls(slot: HTMLElement, r: Heard, target: string) {
  const bits: string[] = [];
  if (r.clip) bits.push(`<button class="ghost small" data-yours>▶ ${t('sayYours')}</button>`);
  bits.push(`<button class="ghost small" data-model>🔊 ${t('sayModel')}</button>`);
  if ((!r.error && r.stars <= 1) || r.error === 'failed') bits.push(`<button class="ghost small" data-claim>✅ ${t('saidRight')}</button>`);
  const row = document.createElement('div');
  row.className = 'say-ctl';
  row.innerHTML = bits.join('');
  slot.append(row);
  row.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.yours !== undefined && r.clip) {
      const a = new Audio(URL.createObjectURL(r.clip));
      a.onended = () => URL.revokeObjectURL(a.src);
      void a.play();
    }
    if (b.dataset.model !== undefined) speak(target, app.learning);
    if (b.dataset.claim !== undefined) {
      b.disabled = true;
      b.textContent = `👍 ${t('saidRightOk')}`;
      progress('speak');
      app.sound.coin();
    }
  });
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
    if (r.error !== 'denied') sayControls(slot, r, target);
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
  const asks = reviewsFor(id);
  if (asks.length) return void openReview(asks.slice(0, 3), id);
  const HI: Partial<Record<NpcId, { en: string; th: string }>> = {
    mo: { en: 'Postie Mo waves: “Post for you! …Oh, not today.”', th: 'โมโบกมือ: “Post for you! …อ้าว วันนี้ไม่มี”' },
    taew: { en: 'Auntie Ghost Taew twirls her parasol: “Lovely evening, darling.” (It’s the afternoon.)', th: 'ป้าผีแต๋วหมุนร่ม: “Lovely evening, darling.” (นี่มันตอนบ่าย)' },
    khiao: { en: 'Uncle Khiao polishes his green tuk-tuk: “Where to? Five minutes!” (It is never five minutes.)', th: 'ลุงเขียวเช็ดตุ๊กตุ๊กสีเขียว: “ไปไหนจ๊ะ ห้านาที!” (ไม่เคยห้านาทีจริง)' },
    mak: { en: 'Grandpa Ghost Mak sniffs the air: “Smell that? Wonderful.” (It’s the durian.)', th: 'ตาผีหมากสูดกลิ่น: “ได้กลิ่นไหม หอมชื่นใจ” (กลิ่นทุเรียน)' },
    phlu: { en: 'Granny Ghost Phlu holds her nose, very politely: “Good evening, dear.”', th: 'ยายผีพลูบีบจมูกอย่างสุภาพ: “สวัสดีจ้ะหลาน”' },
    tani: { en: 'Nang Tani peeks out from behind her banana tree, then hides again. The leaves rustle.', th: 'นางตานีแอบมองจากหลังต้นกล้วย แล้วหลบกลับไป ใบกล้วยไหวกรอบแกรบ' },
    percy: { en: 'Lord Percy sighs at the moon: “Alas.” He doesn’t say what about.', th: 'ลอร์ดเพอร์ซี่ถอนหายใจใส่พระจันทร์: “Alas.” ไม่บอกว่าเรื่องอะไร' },
    barry: { en: 'Barry, in four pairs of elephant pants: “Same same, but different, mate!”', th: 'แบร์รี่ใส่กางเกงช้างสี่ตัว: “Same same, but different, mate!”' },
  };
  const hi = HI[id];
  if (hi) return void toast(esc(tl(hi)), 4000);
  // story only: the shop, word games and the Muay Thai game are put away; people just say hello
  if (STORY_ONLY && !OUTER_PEOPLE.has(id)) return void toast(`👋 ${esc(tl({ en: `${NPC_NAMES[id].en} waves hello.`, th: `${NPC_NAMES[id].th}โบกมือทักทาย` }))}`, 3000);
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
  let reporting = false;
  const { body, close } = openModal('');
  const render = () => {
    if (reporting) {
      body.innerHTML = `<div class="pcard-report">
        <h3>🚩 ${esc(tl({ en: `Report ${p.name}`, th: `รายงาน ${p.name}` }))}</h3>
        <p class="tp-help">${esc(tl({ en: 'What happened? Reporting also blocks them.', th: 'เกิดอะไรขึ้น? การรายงานจะบล็อกเขาด้วย' }))}</p>
        <div class="ob-choices">${REPORT_REASONS.map((r, i) => `<button data-reason="${i}">${esc(tl(r))}</button>`).join('')}</div>
        <div class="ob-nav"><button class="ghost" data-unreport>${esc(tl({ en: 'Back', th: 'ย้อนกลับ' }))}</button></div>
      </div>`;
      return;
    }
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
      <button class="ghost danger" data-report>🚩 ${esc(tl({ en: 'Report', th: 'รายงาน' }))}</button>
    </div>
    <p class="tp-help">${t('muteHelp')}<br/>${t('blockHelp')}</p>`;
    drawCharPreview(body.querySelector('canvas')!, p.look, 0, 0);
  };
  render();
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.report !== undefined || b.dataset.unreport !== undefined) {
      reporting = b.dataset.report !== undefined;
      return render();
    }
    if (b.dataset.reason !== undefined) {
      s.blocked[pid] = p.name;
      delete s.pals[pid];
      saveSafety(s);
      app.net.send({ t: 'report', to: p.id, r: Number(b.dataset.reason) });
      close();
      return;
    }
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
      delete s.pals[pid];
      saveSafety(s);
      app.net.send({ t: 'block', to: p.id });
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
      if (b.dataset.un === 'blocked') app.net.send({ t: 'unblock', pid: b.dataset.pid });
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
  if (!app.profile.adult) chip.innerHTML = `🧭<span class="lbl"> ${esc(tl({ en: 'Solo', th: 'เล่นเดี่ยว' }))}</span>`;
  else if (app.net.stopped) chip.textContent = `⛔ ${t('full')}`;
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

// ---------- The main story: Two Gates (chapters.ts, gatesdata.ts) ----------
//
// Each player sees only their own gate's script: English speakers learning Thai get English
// with the Thai they're learning (karaoke first); Thai speakers learning English get Thai
// with the English they're learning. The lines come from the reviewed script.

const gateLang = (): 'en' | 'th' => (myTrack() === 'en' ? 'en' : 'th');
/** The language being learned on this track. */
const learnLang = (): 'en' | 'th' => (myTrack() === 'en' ? 'th' : 'en');
const tl = (b: { en: string; th: string }) => b[gateLang()];
const me = () => ({ name: app.profile.name, country: app.profile.country, g: (app.profile.voice ?? 'f') as VoiceG });
const voiceOf = (who: string): VoiceG => (who === 'you' ? me().g : (VOICES[who] ?? 'f'));
const nameTag = (who: string) => (who === 'stage' ? '' : SPEAKERS[who] ? tl(SPEAKERS[who]) : who);
const fill = (text: string, kind: 'th' | 'rom' | 'en') => personal(text, kind, me());

/** A phrase being learned: karaoke first, then Thai, then the meaning (English Gate);
 *  the English, then the Thai meaning (Thai Gate). */
function phraseHtml(l: { learn?: string; rom?: string; mean?: string }) {
  if (myTrack() === 'en')
    return `<span class="gt-phrase"><b class="kara">${esc(fill(l.rom ?? '', 'rom'))}</b><span class="gt-learn" lang="th">${esc(fill(l.learn ?? '', 'th'))}</span><small>= ${esc(fill(l.mean ?? '', 'en'))}</small></span>`;
  // the English, then how it sounds in Thai letters (คำอ่าน), then what it means
  return `<span class="gt-phrase"><b class="gt-learn" lang="en">${esc(fill(l.learn ?? '', 'en'))}</b>${l.rom ? `<span class="gt-kara-th" lang="th">${enKaraHtml(fill(l.rom, 'th'))}</span>` : ''}<small lang="th">= ${esc(fill(l.mean ?? '', 'th'))}</small></span>`;
}
const sayPhrase = (l: { learn?: string }, who: string) => speak(fill(l.learn ?? '', learnLang() === 'th' ? 'th' : 'en'), learnLang(), voiceOf(who));

/** How long a stretch of text reads: English words, plus Thai letters at about five to a word. */
const wordsIn = (t: string) => (t.match(/[A-Za-z0-9'’]+/g)?.length ?? 0) + (t.match(/[\u0E00-\u0E7F]/g)?.length ?? 0) / 5;

/**
 * Phaya Naga's recap, cut into boxes of at most about 25 words so no box is a wall of text.
 * Cut after a sentence or before a "…" punchline; long Thai recaps (no full stops) are already
 * written as two paragraphs in docs/two-gates-scripts.md.
 */
export function splitRecap(text: string, limit = 25): string[] {
  // a new thought starts at "…" right before a word ("…I was ngǎo"), not at a gap ("gam-lang … yùu")
  const pieces = text.split(/\n|(?<=[.!?])\s+|\s+(?=…[\p{Lu}\u0E00-\u0E7F])/u).filter(Boolean);
  const boxes: string[] = [];
  let cur = '';
  for (const p of pieces) {
    if (cur && wordsIn(cur) + wordsIn(p) > limit) {
      boxes.push(cur);
      cur = p;
    } else cur = cur ? `${cur} ${p}` : p;
  }
  if (cur) boxes.push(cur);
  // never leave a tiny last box: give it back to the one before
  if (boxes.length > 1 && wordsIn(boxes[boxes.length - 1]) < 6) {
    const last = boxes.pop()!;
    boxes.push(`${boxes.pop()!} ${last}`);
  }
  return boxes;
}

const recapLines = (recap: string[], m: Mission): SceneLine[] =>
  recap.flatMap((r) => splitRecap(fill(r, gateLang()))).map((t) => ({ who: nameTag('naga'), html: `<span${gateLang() === 'th' ? ' lang="th"' : ''}>${esc(t)}</span>`, pic: MISSION_PIC[m.id] as Pic }));

/** The picture a line shows: its own, or its mission's. */
const picOf = (id: string, m: Mission) => (LINE_PIC[id] ?? MISSION_PIC[m.id]) as Pic | undefined;
/** Plays story lines over the picture box (with your own look, for the mirror). */
/** The story is told in town (docs/my-journey.md): the camera turns to whoever speaks, and a
 *  picture shows only for magic moments and memories, in a small window. */
const tell = async (lines: SceneLine[]) => {
  try {
    return await storyScene(app.sound, lines, undefined, app.profile.look, { town: true, onLine: (l) => (bus.emit('storyFocus', l.speaker ?? null, !!(l.vision && l.pic)), l.townFx && bus.emit('storyFx', l.townFx)) });
  } finally {
    bus.emit('storyFocus', null);
  }
};

/** One script line for the story box. */
/** A story line as one or more boxes: a long speech is cut at sentence ends (about 25 words a box). */
function gateScene(id: string, pic?: Pic): SceneLine[] {
  const l = gateLine(id);
  if (!l) return [];
  const lang = gateLang();
  const th = lang === 'th' ? ' lang="th"' : '';
  // a long stage direction gets boxes of its own; its last piece shares a box with the first words said
  const stages = l.stage ? splitRecap(fill(l.stage, lang)) : [];
  const said = l.say ? splitRecap(fill(l.say, lang)) : [''];
  const boxes = [...stages.slice(0, -1).map((stage) => ({ stage, say: '' })), ...said.map((say, i) => ({ stage: i === 0 ? stages.at(-1) : undefined, say }))];
  return boxes.map(({ stage, say: chunk }, i) => {
    const first = i === 0;
    const last = i === boxes.length - 1;
    const parts = [
      stage ? `<i class="gt-stage"${th}>(${esc(stage)})</i>` : '',
      chunk ? `<span${th}>${esc(chunk)}</span>` : '',
      last && l.learn ? phraseHtml(l) : '',
    ].filter(Boolean);
    return {
      who: nameTag(l.who),
      face: l.who in LOOKS ? l.who : undefined,
      html: parts.join('<br/>'),
      listen: last && l.learn ? () => sayPhrase(l, l.who) : undefined,
      pic,
      fx: first ? LINE_FX[id] : undefined,
      vision: !!(LINE_FX[id] || LINE_PIC[id]),
      speaker: l.who,
      townFx: first ? TOWN_FX[id] : undefined,
    };
  });
}
const thongLine = (b: { en: string; th: string }): SceneLine => ({ who: nameTag('thong'), html: `<span${gateLang() === 'th' ? ' lang="th"' : ''}>${esc(tl(b))}</span>` });
const reactLine = (r: { who: string; say: string; mean?: string }): SceneLine => {
  const th = gateLang() === 'th' ? ' lang="th"' : '';
  const mean = r.mean ? `<small class="gt-mean" lang="th">= ${esc(r.mean)}</small>` : '';
  return r.who === 'stage' ? { who: '', speaker: undefined, html: `<i class="gt-stage"${th}>(${esc(fill(r.say, gateLang()))})</i>` } : { who: nameTag(r.who), speaker: r.who, face: r.who in LOOKS ? r.who : undefined, html: `<span${r.mean ? ' lang="en"' : th}>${esc(fill(r.say, gateLang()))}</span>${mean}` };
};

/** The phrases you say in a mission (for wrong choices and the word card). */
function missionPhrases(m: Mission) {
  const seen = new Set<string>();
  return (SCRIPT_DATA.missions[m.id]?.lines ?? [])
    .map((id) => gateLine(id)!)
    .filter((l) => l?.learn && (l.who === 'you' || l.who === 'thong') && !seen.has(l.learn) && seen.add(l.learn));
}

// ---------- Teach before test: the lesson card and "How it works" (lessonnotes.ts) ----------

/** What people say to you in a mission (💬 you might hear), up to four. */
function heardPhrases(m: Mission) {
  const seen = new Set<string>();
  return (SCRIPT_DATA.missions[m.id]?.lines ?? [])
    .map((id) => gateLine(id)!)
    .filter((l) => l?.learn && l.who !== 'you' && l.who !== 'thong' && !seen.has(l.learn) && seen.add(l.learn))
    .slice(0, 4);
}

/** A phrase without its meaning, for the quick check. */
const phraseOnlyHtml = (l: GateLine) =>
  myTrack() === 'en'
    ? `<span class="gt-phrase"><b class="kara">${esc(fill(l.rom ?? '', 'rom'))}</b><span class="gt-learn" lang="th">${esc(fill(l.learn ?? '', 'th'))}</span></span>`
    : `<span class="gt-phrase"><b class="gt-learn" lang="en">${esc(fill(l.learn ?? '', 'en'))}</b>${l.rom ? `<span class="gt-kara-th" lang="th">${enKaraHtml(fill(l.rom, 'th'))}</span>` : ''}</span>`;
const meanOf = (l: GateLine) => fill(l.mean ?? '', gateLang()).replace(/[.!?]+$/, '');

/** Missions whose "How it works" you've read (for the notebook). */
const HOW_KEY = 'mp.howSeen';
export function howSeen(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HOW_KEY) ?? '[]') ?? [];
  } catch {
    return [];
  }
}

/** Before the story: the phrases you're about to use, taught first (Thai Talk Breaks' lesson
 *  card), then a quick check of two of them. Closing it early just starts the story. */
function lessonCard(m: Mission): Promise<void> {
  const say = missionPhrases(m);
  if (!say.length) return Promise.resolve();
  const note = LESSON_NOTES[m.id];
  const hear = heardPhrases(m).filter((h) => !say.some((s) => s.learn === h.learn)).slice(0, 3);
  const all = [...say, ...hear];
  const th = gateLang() === 'th' ? ' lang="th"' : '';
  const row = (p: GateLine, i: number) => `<div class="story-word">${phraseHtml(p)}<div class="gt-word-btns"><button class="ghost small" data-hear="${i}" aria-label="${esc(tl({ en: 'Listen', th: 'ฟัง' }))}">🔊</button></div></div>`;
  const pieceAttr = learnLang() === 'th' ? ' class="kara"' : ' lang="en"';
  const legend = all.some((p) => p.rom?.includes('{')) && myTrack() === 'th' ? `<p class="end-legend" lang="th">${enKaraHtml('{ค}')} = ${esc(tl({ en: 'say this ending sound, don’t swallow it', th: 'ออกเสียงท้ายนี้ด้วย อย่ากลืนเสียง' }))}</p>` : '';
  const html = `<div class="npc story gt-words lesson-card">
      <div class="story-head">📖 ${esc(tl(m.title))}</div>
      ${note ? `<p class="lc-goal"${th}>🎯 ${esc(note.goal)}</p>` : ''}
      <h3${th}>🗣️ ${esc(tl({ en: 'What you’ll say', th: 'สิ่งที่คุณจะพูด' }))}</h3>
      ${legend}
      ${say.map((p, i) => row(p, i)).join('')}
      ${hear.length ? `<h3${th}>💬 ${esc(tl({ en: 'What you might hear', th: 'สิ่งที่อาจได้ยิน' }))}</h3>${hear.map((p, i) => row(p, say.length + i)).join('')}` : ''}
      ${note?.words.length ? `<h3${th}>🧩 ${esc(tl({ en: 'Word by word', th: 'ทีละคำ' }))}</h3><ul class="lc-words">${note.words.map(([a, b]) => `<li><b${pieceAttr}>${esc(a)}</b> <span${th}>${esc(b)}</span></li>`).join('')}</ul>` : ''}
      ${note?.tip ? `<p class="lc-tip"${th}>💡 ${esc(note.tip)}</p>` : ''}
      <div class="ob-nav"><button class="primary" data-go>${esc(tl({ en: 'Ready ▶', th: 'พร้อมแล้ว ▶' }))}</button></div>
    </div>`;
  return new Promise((resolve) => {
    const { body, close } = openModal(html, () => resolve());
    $('#modal').onclick = null;
    // the quick check: two of the phrases you'll say, "what does it mean?"
    // wrong answers: this mission's own phrases first, then only ones from missions before it (never later levels)
    const list = MISSIONS[myTrack()];
    const pool = [...new Set(list.slice(0, list.indexOf(m) + 1).flatMap((x) => missionPhrases(x)).map(meanOf))];
    const plain = say.filter((p) => !p.learn!.includes(' · ') && p.mean);
    const qs = [...(plain.length ? plain : say)].sort(() => Math.random() - 0.5).slice(0, 2);
    let qi = -1;
    const next = () => {
      qi += 1;
      if (qi >= qs.length) return close();
      const q = qs[qi];
      const right = meanOf(q);
      const near = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase());
      const shuffled = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
      const others = [...new Set([...shuffled(all.map(meanOf)), ...shuffled(pool)])].filter((x) => x && !near(x, right));
      const opts = shuffled([right, ...others.slice(0, 2)]);
      body.innerHTML = `<div class="npc story gt-words lesson-card">
          <div class="story-head">🤔 ${esc(tl({ en: 'Quick check', th: 'เช็กความเข้าใจ' }))} <em>${qi + 1}/${qs.length}</em></div>
          <div class="story-word">${phraseOnlyHtml(q)}<div class="gt-word-btns"><button class="ghost small" data-hear="q" aria-label="${esc(tl({ en: 'Listen', th: 'ฟัง' }))}">🔊</button></div></div>
          <p${th}>${esc(tl({ en: 'What does it mean?', th: 'แปลว่าอะไร' }))}</p>
          <div class="lc-opts">${opts.map((o, i) => `<button class="ghost" data-opt="${i}"${th}>${esc(o)}</button>`).join('')}</div>
          <p class="lc-fb" aria-live="polite"${th}></p>
        </div>`;
      sayPhrase(q, 'you');
      let done = false;
      body.onclick = (e) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
        if (!b) return;
        if (b.dataset.hear === 'q') return void sayPhrase(q, 'you');
        if (b.dataset.next !== undefined) return next();
        if (b.dataset.opt === undefined || done) return;
        done = true;
        const fb = body.querySelector<HTMLElement>('.lc-fb')!;
        for (const o of body.querySelectorAll<HTMLButtonElement>('[data-opt]')) if (opts[Number(o.dataset.opt)] === right) o.classList.add('lc-right');
        if (opts[Number(b.dataset.opt)] === right) {
          app.sound.chime();
          fb.textContent = tl({ en: '✅ Right!', th: '✅ ถูกต้อง!' });
          setTimeout(next, 900);
        } else {
          b.classList.add('lc-wrong');
          fb.innerHTML = `${esc(tl({ en: `Not quite: it means “${right}”. You’ll use it in the story, so it will stick.`, th: `ยังไม่ใช่ แปลว่า “${right}” เดี๋ยวได้ใช้ในเรื่อง แล้วจะจำได้เอง` }))}<br/><button class="primary small" data-next>${esc(tl({ en: 'Next ▶', th: 'ต่อไป ▶' }))}</button>`;
        }
      };
    };
    body.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b || qi >= 0) return;
      if (b.dataset.hear !== undefined) {
        const i = Number(b.dataset.hear);
        return void sayPhrase(all[i], i < say.length ? 'you' : all[i].who);
      }
      if (b.dataset.go !== undefined) next();
    });
  });
}

/** After the story: one pattern of the language, with the words you just used. */
function howItWorks(m: Mission): Promise<void> {
  const note = LESSON_NOTES[m.id];
  if (!note) return Promise.resolve();
  const th = gateLang() === 'th' ? ' lang="th"' : '';
  try {
    localStorage.setItem(HOW_KEY, JSON.stringify([...new Set([...howSeen(), m.id])]));
  } catch {
    /* blocked storage */
  }
  return new Promise((resolve) => {
    const { body, close } = openModal(
      `<div class="npc story gt-words lesson-card">
        <div class="story-head">📒 ${esc(tl({ en: 'How it works', th: 'ภาษานี้ทำงานยังไง' }))} <em>${esc(tl(m.title))}</em></div>
        <p class="lc-how"${th}>${esc(note.how)}</p>
        <div class="ob-nav"><button class="primary" data-go>${esc(tl({ en: 'Got it ✓', th: 'เข้าใจแล้ว ✓' }))}</button></div>
      </div>`,
      () => resolve(),
    );
    $('#modal').onclick = null;
    body.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('[data-go]')) close();
    });
  });
}

/** Phrases you picked wrong in a story (line id → when), for spaced review to bring back first. */
const MISSED_KEY = 'mp.missed';
export function missedPhrases(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MISSED_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
function noteMissed(id: string) {
  const m = missedPhrases();
  m[id] = Date.now();
  localStorage.setItem(MISSED_KEY, JSON.stringify(m));
  review.missed(id);
}

// no end punctuation on the choices, so "!" never gives the answer away
const bare = (x: string) => x.replace(/[!?.]+$/, '').replace(/[’‘]/g, "'");
/** A phrase as a button to pick: karaoke and Thai (English Gate), or the English (Thai Gate). */
const choiceHtml = (o: { learn: string; rom?: string }) =>
  myTrack() === 'en' ? `<b class="kara">${esc(bare(fill(o.rom ?? o.learn, 'rom')))}</b><small lang="th">${esc(bare(fill(o.learn, 'th')))}</small>` : `<b lang="en">${esc(bare(fill(o.learn, 'en')))}</b>`;
/** Two phrases that would both be right (e.g. "hello" inside "hello, Phlai Toon"). */
const phraseCore = (x: string) => fill(x, 'en').replace(/[!?.,·]/g, ' ').replace(/\s+/g, ' ').trim();
const overlap = (a: string, b: string) => !!a && !!b && (phraseCore(a).includes(phraseCore(b)) || phraseCore(b).includes(phraseCore(a)));

/** You say a phrase: pick it from three. A wrong pick plays its funny reaction, shows the
 *  right way, and asks again. Returns how many tries went wrong. */
/** Praise words for a right answer: shown in the language you learn (karaoke first for Thai), the meaning small. */
const CHEERS = [
  { th: 'เก่งมาก!', rom: 'gèng mâak!', en: 'Great job!' },
  { th: 'ถูกต้อง!', rom: 'thùuk-dtông!', en: 'Correct!' },
  { th: 'เยี่ยมเลย!', rom: 'yîam loei!', en: 'Excellent!' },
];
/** A short praise pop with a burst of sparkles over the story scene. */
function cheer() {
  const c = CHEERS[Math.floor(Math.random() * CHEERS.length)];
  const el = document.createElement('div');
  el.className = 'cheer';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    myTrack() === 'en'
      ? `<b>${esc(c.rom)}</b><small><span lang="th">${esc(c.th)}</span> · ${esc(c.en)}</small>`
      : `<b>${esc(c.en)}</b><small lang="th">${esc(c.th)}</small>`;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r = 70 + Math.random() * 50;
    const s = document.createElement('i');
    s.style.setProperty('--dx', `${Math.cos(a) * r}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * r * 0.7}px`);
    el.appendChild(s);
  }
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

async function askPhrase(id: string, m: Mission, before: SceneLine[]): Promise<number> {
  const l = gateLine(id)!;
  const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
  const pic = picOf(id, m);
  const fails = (FAILS[id] ?? []).map((f, i) => ({ ...f, fx: FAIL_FX[id]?.[i] || undefined }));
  // other phrases from the mission, but never one that is also right (e.g. "hello" inside "hello, Phlai Toon")
  const core = (x: string) => fill(x, 'en').replace(/[’‘]/g, "'").replace(/[!?.,·]/g, ' ').replace(/\s+/g, ' ').trim();
  const overlaps = (a: string, b: string) => core(a).includes(core(b)) || core(b).includes(core(a));
  // …and never the same words as a funny wrong answer (Big Yak's wrong answer is Little Yak's right one)
  const others = shuffle(missionPhrases(m).filter((o) => !o.learn!.includes(' · ') && !overlaps(o.learn!, l.learn!) && !overlaps(o.mean ?? '', l.mean ?? '') && !fails.some((f) => core(f.learn) === core(o.learn!)))).map((o) => ({
    learn: o.learn!,
    rom: o.rom,
    fx: undefined as string | undefined,
    react: [{ who: 'thong', say: HINT[myTrack()]((o.mean ?? '').replace(/[.!?]+$/, '')) }],
  }));
  let wrongs = [...fails, ...others].slice(0, 2);
  const lang = gateLang();
  const th = lang === 'th' ? ' lang="th"' : '';
  const optHtml = choiceHtml;
  const ask = tl({ en: 'Say', th: 'พูดว่า' });
  let mistakes = 0;
  let queue = before;
  for (;;) {
    const opts = shuffle([{ right: true, learn: l.learn!, rom: l.rom, fx: undefined as string | undefined, react: [] as { who: string; say: string; mean?: string }[] }, ...wrongs.map((w) => ({ right: false, ...w }))]);
    const prompt: SceneLine = {
      who: nameTag('you'),
      html: `${l.stage ? `<i class="gt-stage"${th}>(${esc(fill(l.stage, lang))})</i><br/>` : ''}<span${th}>🗣️ ${ask}: <b>${esc(fill(l.mean ?? '', lang))}</b></span>`,
      options: opts.map(optHtml),
      // hear each answer in your own voice before you choose
      hear: opts.map((o) => () => speak(fill(o.learn, learnLang()), learnLang(), me().g)),
      pic,
      speaker: 'you',
    };
    const [pick] = await tell([...queue, prompt]);
    const chosen = opts[pick ?? 0];
    if (chosen.right) {
      sayPhrase(l, 'you');
      app.sound.chime();
      cheer();
      return mistakes;
    }
    mistakes += 1;
    wrongs = wrongs.filter((w) => w.learn !== chosen.learn);
    if (!wrongs.length) wrongs = others.filter((o) => o.learn !== chosen.learn).slice(0, 1);
    noteMissed(id);
    // the gag, then your pick and the right one side by side, so the joke ends on the right answer
    const yours = `<span class="gt-yours"><span${th}>❌ ${esc(tl({ en: 'You said:', th: 'คุณพูดว่า:' }))}</span> ${optHtml(chosen)}</span>`;
    queue = [...chosen.react.map((r, i) => ({ ...reactLine(r), pic, fx: i === 0 ? chosen.fx : undefined, vision: i === 0 && !!chosen.fx })), { ...thongLine({ en: '✅ The right way:', th: '✅ ที่ถูกคือ:' }), html: `${yours}<span${th}>${esc(tl({ en: '✅ The right way:', th: '✅ ที่ถูกคือ:' }))}</span><br/>${phraseHtml(l)}`, listen: () => sayPhrase(l, 'you'), pic }];
  }
}

let chapterBusy = false;
/** Plays a mission step. `replay` plays a finished mission again, with no rewards. */
async function playMission(m: Mission, stepIndex: number, replay = false): Promise<number> {
  const step = m.steps[stepIndex];
  const ids = step.lines ?? SCRIPT_DATA.missions[m.id]?.lines ?? [];
  let queue: SceneLine[] = [];
  const first = ids[0] ? picOf(ids[0], m) : (MISSION_PIC[m.id] as Pic);
  if (stepIndex === 0) {
    // teach before test: the lesson card comes before the story
    await lessonCard(m);
    app.modalOpen = true;
    GateStage.forget(); // a new mission: every picture starts as the story begins
    queue.push({ who: '', html: `<b class="gt-title">📖 ${esc(tl(m.title))}</b>`, pic: m.intro ? picOf(m.intro, m) : first });
    if (m.intro) queue.push(...gateScene(m.intro, picOf(m.intro, m)));
  }
  let mistakes = 0;
  for (const id of ids) {
    if (id === m.intro) continue;
    const l = gateLine(id);
    if (!l) continue;
    if (l.who === 'you' && l.learn) {
      mistakes += await askPhrase(id, m, queue);
      queue = [];
      continue;
    }
    queue.push(...gateScene(id, picOf(id, m)));
  }
  // the recap from Phaya Naga, after the last part of the story (a treasure-hunt dig may come after it)
  const lastStory = m.steps.slice(stepIndex + 1).every((s) => isHuntSpot(s.at));
  if (lastStory) {
    const recap = SCRIPT_DATA.missions[m.id]?.recap ?? [];
    queue.push(...recapLines(recap, m));
  }
  if (queue.length) await tell(queue);
  if (lastStory) {
    await howItWorks(m);
    app.modalOpen = true;
  }
  if (mistakes && !replay)
    toast(`🙏 <b>${esc(tl({ en: 'Mai pen rai!', th: 'ไม่เป็นไร!' }))}</b><br/><small>${esc(tl({ en: 'The ones you missed will come back on another day. Get them right then for the Mai Pen Rai Badge.', th: 'ประโยคที่พลาดจะกลับมาถามอีกในวันอื่น ตอบถูกตอนนั้นจะได้เหรียญไม่เป็นไร' }))}</small>`, 6000);
  return mistakes;
}

async function playChapterStep() {
  const now = chapterNow();
  if (!now || chapterBusy || inTrial()) return;
  chapterBusy = true;
  app.modalOpen = true;
  app.joy.x = app.joy.y = 0;
  if (now.chapter.trial !== undefined && trialPassedBefore(now.chapter)) {
    // passed already (the game closed before the ending): straight to the ending
    app.modalOpen = false;
    chapterBusy = false;
    return void finishTrial(now.chapter);
  }
  if (now.chapter.trial !== undefined) {
    await playTrialScene(now.chapter, 'before');
    app.modalOpen = false;
    chapterBusy = false;
    return openTrialGate(now.chapter);
  }
  const spot = isHuntSpot(now.step.at) ? huntStop(now.step.at) : null;
  if (spot) {
    // a treasure-hunt stop: with a buddy, you dig together; alone, the torn map first (if you
    // haven't seen it), then dig. Found already (with a buddy, on their stop): straight on.
    let got = huntFound(spot.id);
    if (!got && huntTogetherSpot() === spot.id) got = await digTogether();
    else if (!got) {
      if (!huntTold(spot.id)) await showClue(spot);
      got = await digStop(spot);
    }
    app.modalOpen = false;
    if (!got) {
      chapterBusy = false;
      return void refreshStats();
    }
  } else {
    await playMission(now.chapter, now.index);
    app.modalOpen = false;
  }
  if (!now.last) {
    chapterAdvance();
    const next = chapterNow();
    // the mission's story is done: the torn map shows where the golden scale is
    const clue = next && isHuntSpot(next.step.at) ? huntStop(next.step.at) : null;
    if (clue) {
      app.modalOpen = true;
      await showClue(clue);
      app.modalOpen = false;
    }
    chapterBusy = false;
    if (next) toast(`${clue ? '✕' : '📖'} <b>${esc(tl({ en: 'Next', th: 'ต่อไป' }))}</b> ${esc(tl(next.step.go))}`, 7000);
    return void refreshStats();
  }
  openMissionWords(now.chapter);
}

// ---------- Buddy Trials (trial.ts) ----------

const TRIAL_WAIT = 10 * 60_000; // Khun Thong stands in after this long with no buddy
const waitKey = (m: Mission) => `mp_trial_wait_${m.id}`;
/** Saved the moment a trial is passed, so closing the game before the ending loses nothing. */
const passKey = (m: Mission) => `mp_trial_passed_${m.id}`;
const trialPassedBefore = (m: Mission) => {
  try {
    return localStorage.getItem(passKey(m)) === '1';
  } catch {
    return false;
  }
};
function waitedSince(m: Mission) {
  try {
    const v = Number(localStorage.getItem(waitKey(m)));
    if (v) return v;
    localStorage.setItem(waitKey(m), String(Date.now()));
  } catch {
    /* blocked storage */
  }
  return Date.now();
}

/** The story around a trial: the lines before the first thing you say, or after the last. */
async function playTrialScene(m: Mission, part: 'before' | 'after') {
  const ids = SCRIPT_DATA.missions[m.id]?.lines ?? [];
  const yous = ids.map((id, i) => (gateLine(id)?.who === 'you' ? i : -1)).filter((i) => i >= 0);
  // before: only the stage directions up to the first word (the bell rings); Phaya Naga speaks once a buddy has come
  const firstWord = ids.findIndex((id) => gateLine(id)?.who !== 'stage');
  const pick = part === 'before' ? ids.slice(0, firstWord < 0 ? ids.length : firstWord) : yous.length ? ids.slice(yous[yous.length - 1] + 1) : [];
  const queue: SceneLine[] = [];
  if (part === 'before') queue.push({ who: '', html: `<b class="gt-title">🤝 ${esc(tl(m.title))}</b>`, pic: MISSION_PIC[m.id] as Pic });
  for (const id of pick) {
    queue.push(...gateScene(id, picOf(id, m)));
  }
  if (part === 'after') {
    const recap = SCRIPT_DATA.missions[m.id]?.recap ?? [];
    queue.push(...recapLines(recap, m));
  }
  if (queue.length) await tell(queue);
}

/** Phaya Naga won't open the next level for one person: find a buddy from the other gate. */
function openTrialGate(m: Mission) {
  const other = gateLang() === 'en' ? tl({ en: 'the Thai Gate', th: 'ประตูไทย' }) : tl({ en: 'the English Gate', th: 'ประตูอังกฤษ' });
  const solo = !app.profile.adult; // under 18: Khun Thong stands in from the start
  const left = solo ? 0 : Math.max(0, TRIAL_WAIT - (Date.now() - waitedSince(m)));
  const th = app.profile.native === 'th' ? ' lang="th"' : '';
  const { body, close } = openModal(
    `<div class="npc story tr-gate">
      <div class="story-head">🤝 ${esc(tl(m.title))}</div>
      <p class="tr-naga"${th}>🐉 ${esc(tl({ en: '“One gate can’t fix a bridge. Bring me someone from the OTHER side.”', th: '“ประตูเดียวซ่อมสะพานไม่ได้ พาคนจากอีกฝั่งมาหาข้า”' }))}</p>
      ${solo ? `<p class="tr-sub"${th}>${esc(tl({ en: 'For now, meeting other players is for adults (18+). Khun Thong is your buddy, and the whole story is yours to play.', th: 'ตอนนี้การเล่นกับผู้เล่นคนอื่นสำหรับผู้ใหญ่ (18 ปีขึ้นไป) ขุนทองเป็นบัดดี้ให้คุณ และเล่นเนื้อเรื่องได้ครบทั้งหมด' }))}</p>` : `<ol class="bd-steps"${th}>
        <li>${esc(tl({ en: `Light your lantern 🏮 at the Buddy Board. Look for ⭐: a player from ${other} on your level.`, th: `จุดโคม 🏮 ที่บอร์ดหาบัดดี้ มองหา ⭐: ผู้เล่นจาก${other}ที่อยู่เลเวลเดียวกับคุณ` }))}</li>
        <li>${esc(tl({ en: 'Wave 👋, meet, stand side by side and both press 🙌 High five.', th: 'โบกมือ 👋 นัดเจอ ยืนข้างกัน แล้วกด 🙌 ไฮไฟว์พร้อมกัน' }))}</li>
        <li>${esc(tl({ en: 'The trial starts by itself. Teach each other; you pass together, and the next level opens for you both.', th: 'บททดสอบจะเริ่มเอง สอนกันและกัน ผ่านไปด้วยกัน แล้วเลเวลต่อไปจะเปิดให้ทั้งคู่' }))}</li>
      </ol>`}
      ${solo ? '' : `<p class="tr-sub"${th}>${esc(
        left
          ? tl({ en: `Nobody from ${other} online? In ${Math.ceil(left / 60_000)} min Khun Thong can stand in (no Teach Stars).`, th: `ไม่มีใครจาก${other}ออนไลน์เลยเหรอ อีก ${Math.ceil(left / 60_000)} นาที ขุนทองเล่นแทนได้ (ไม่ได้ดาวครู)` })
          : tl({ en: `Nobody from ${other} online? Khun Thong can stand in (no Teach Stars).`, th: `ไม่มีใครจาก${other}ออนไลน์เลยเหรอ ขุนทองเล่นแทนได้ (ไม่ได้ดาวครู)` }),
      )}</p>`}
      <div class="ob-nav">${left ? '' : `<button class="${solo ? 'primary' : 'ghost'}" data-thong>🦜 ${esc(tl({ en: 'Play with Khun Thong', th: 'เล่นกับขุนทอง' }))}</button>`}${solo ? '' : `<button class="primary" data-board>🏮 ${esc(tl({ en: 'Find a buddy', th: 'หาบัดดี้' }))}</button>`}</div>
    </div>`,
  );
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.board !== undefined) {
      close();
      bus.emit('buddyBoard');
    }
    if (b.dataset.thong !== undefined) {
      close();
      startTrial(m.trial!, Math.floor(Math.random() * 1e9), null);
    }
  });
}

/** A trial passed: the story goes on (or, if you came back to help, a thank you). */
async function onTrialPassed(lv: number) {
  const now = chapterNow();
  if (now?.chapter.trial !== lv) {
    return toast(`🌉 <b>${esc(tl({ en: 'You helped a new arrival open their next level!', th: 'คุณช่วยเพื่อนใหม่เปิดเลเวลถัดไปแล้ว!' }))}</b>`, 7000);
  }
  try {
    localStorage.setItem(passKey(now.chapter), '1');
  } catch {
    /* blocked storage */
  }
  // wait for the trial screen to close
  while (inTrial() || app.modalOpen) await new Promise((r) => setTimeout(r, 300));
  await finishTrial(now.chapter);
}

/** Phaya Naga's ending, then the level is done. */
async function finishTrial(m: Mission) {
  chapterBusy = true;
  app.modalOpen = true;
  await playTrialScene(m, 'after');
  app.modalOpen = false;
  try {
    localStorage.removeItem(waitKey(m));
    localStorage.removeItem(passKey(m));
  } catch {
    /* blocked storage */
  }
  openMissionWords(m);
}

/** At the end of a mission: the phrases you learned, to hear and say once more. */
function openMissionWords(m: Mission) {
  const phrases = missionPhrases(m);
  const lang = gateLang();
  const finish = () => {
    const first = !hasMap();
    const newly = chapterAdvance();
    review.learn(m, missedPhrases());
    earn('story', 1, { coins: m.coins, xp: m.coins ? 40 : 10 });
    chapterBusy = false;
    app.sound.fanfare();
    if (first) toast(`🗺️ <b>${esc(tl({ en: 'Your Journey map is ready!', th: 'แผนที่เส้นทางของคุณพร้อมแล้ว!' }))}</b> ${esc(tl({ en: 'Tap 🗺️ to see every mission. Tap ☁️ for your room.', th: 'แตะ 🗺️ ดูทุกภารกิจ แตะ ☁️ ไปห้องของคุณ' }))}`, 8000);
    else toast(`✅ <b>${esc(tl(m.title))}</b>${m.coins ? ` · 🪙 ${m.coins}` : ''}`, 6000);
    refreshStats();
    return newly;
  };
  // after the card: places that joined back together are inked onto the map, then what's next
  const after = (newly: ZoneId[]) => {
    if (/-End$/.test(m.id)) return void setTimeout(() => showCredits(() => newly.length && openJourneyMap(newly)), 800);
    if (newly.length) openJourneyMap(newly);
    setTimeout(announceChapter, newly.length ? 9000 : 3000);
  };
  // progress is saved now, so closing the game on this card loses nothing
  const newly = finish();
  if (!phrases.length) return after(newly);
  const th = lang === 'th' ? ' lang="th"' : '';
  const { body, close } = openModal(
    `<div class="npc story gt-words">
      <div class="story-head">📖 ${esc(tl(m.title))} ✅</div>
      <h3${th}>${esc(tl({ en: 'What you learned', th: 'สิ่งที่ได้เรียน' }))}</h3>
      ${phrases.some((p) => p.rom?.includes('{')) && myTrack() === 'th' ? `<p class="end-legend" lang="th">${enKaraHtml('{ค}')} = ${esc(tl({ en: 'say this ending sound, don’t swallow it', th: 'ออกเสียงท้ายนี้ด้วย อย่ากลืนเสียง' }))}</p>` : ''}
      ${phrases
        .map(
          (p, i) => `<div class="story-word">${phraseHtml(p)}
            <div class="gt-word-btns"><button class="ghost small" data-hear="${i}">🔊</button>${canListen() ? `<button class="ghost small" data-mic-text="${esc(fill(p.learn ?? '', learnLang() === 'th' ? 'th' : 'en'))}">🎤 ${t('sayIt')}</button>` : ''}</div>
            <div class="say-result" hidden></div></div>`,
        )
        .join('')}
      <p class="gt-partner"${th}>🤝 ${esc(tl({ en: 'Teach these to a partner from the Thai Gate, and learn theirs: light your lantern at the Buddy Board and high five.', th: 'สอนประโยคพวกนี้ให้เพื่อนจากประตูอังกฤษ แล้วเรียนของเขา: จุดโคมที่บอร์ดหาบัดดี้แล้วไฮไฟว์กัน' }))}</p>
      <div class="ob-nav"><button class="ghost" data-partner>🤝 ${esc(tl({ en: 'Teach a partner', th: 'สอนเพื่อน' }))}</button><button class="primary" data-go>${esc(tl({ en: 'Keep going', th: 'ไปต่อ' }))}</button></div>
    </div>`,
    () => after(newly),
  );
  $('#modal').onclick = null;
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.hear !== undefined) return void sayPhrase(phrases[Number(b.dataset.hear)], 'thong');
    if (b.dataset.micText) return void sayIt(b, b.dataset.micText, b.closest('.story-word')?.querySelector<HTMLElement>('.say-result') ?? null);
    if (b.dataset.go !== undefined) close();
    if (b.dataset.partner !== undefined) {
      close();
      bus.emit('buddyBoard');
    }
  });
}

/** The end of the story: the cast, in both languages, and the line the whole story was about. */
function showCredits(then: () => void) {
  const other = gateLang() === 'en' ? 'th' : 'en';
  const cast = ['thong', 'naga', 'jit', 'som', 'mo', 'taew', 'jum', 'krajok', 'fah', 'barry', 'bua', 'lamai', 'kru', 'khiao', 'mak', 'phlu', 'tani', 'percy', 'bigyak', 'smallyak', 'chalawan', 'puffin', 'headman', 'yim', 'punch', 'jo'];
  const th = app.profile.native === 'th' ? ' lang="th"' : '';
  const { body, close } = openModal(
    `<div class="npc story credits">
      <div class="story-head">🌉 ${esc(tl({ en: 'Sanuk Lands is one town again', th: 'สนุกแลนด์กลับมาเป็นเมืองเดียวกันแล้ว' }))}</div>
      <p class="cr-line"><b>Wrong is how right begins.</b><br/><i>phìt khue jùt-rêrm-dtôn khǒng thùuk</i><br/><b lang="th">ผิดคือจุดเริ่มต้นของถูก</b></p>
      <h3${th}>${esc(tl({ en: 'Starring', th: 'นักแสดง' }))}</h3>
      <ul class="cr-cast">${cast.map((k) => `<li><b${th}>${esc(tl(SPEAKERS[k]))}</b> <small lang="${other}">${esc(SPEAKERS[k][other])}</small></li>`).join('')}<li><b${th}>${esc(tl({ en: 'Khao Tom, asleep', th: 'ข้าวต้ม (หลับอยู่)' }))}</b></li></ul>
      <h3${th}>${esc(tl({ en: 'And', th: 'และ' }))}</h3>
      <p class="cr-you"${th}>${esc(tl({ en: 'You, and every buddy who taught you and learned from you.', th: 'คุณ และบัดดี้ทุกคนที่สอนคุณและเรียนจากคุณ' }))}</p>
      <p class="tr-sub"${th}>${esc(tl({ en: 'Voices made with ElevenLabs.', th: 'เสียงพากย์สร้างด้วย ElevenLabs' }))}</p>
      <p class="tr-sub"${th}>${esc(tl({ en: 'Every mission stays open to play again. New players at the Buddy Board need a teacher like you.', th: 'ทุกภารกิจยังเล่นซ้ำได้ ผู้เล่นใหม่ที่บอร์ดหาบัดดี้ยังต้องการครูอย่างคุณ' }))}</p>
      <div class="ob-nav"><button class="ghost" data-partner>🤝 ${esc(tl({ en: 'Buddy Board', th: 'บอร์ดหาบัดดี้' }))}</button><button class="primary" data-go>${esc(tl({ en: 'Back to town', th: 'กลับเข้าเมือง' }))}</button></div>
    </div>`,
    then,
  );
  app.sound.fanfare();
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    close();
    if (b.dataset.partner !== undefined) bus.emit('buddyBoard');
  });
}

/** Tells you the next mission is waiting. */
function announceChapter() {
  const now = chapterNow();
  if (!now || now.index !== 0) return;
  if (now.step.at === 'thong') return void startChapterWhenFree();
  setTimeout(() => toast(`📖 <b>${esc(tl(now.chapter.title))}</b><br/>${esc(tl(now.step.go))}`, 9000), 1500);
}

/** Khun Thong starts a story step by himself, once you're in town with nothing open. */
function startChapterWhenFree() {
  const tick = () => {
    const now = chapterNow();
    if (!now || now.step.at !== 'thong') return;
    if (app.modalOpen || chapterBusy || !app.mapInfo()) return void setTimeout(tick, 1500);
    void playChapterStep();
  };
  setTimeout(tick, 2500);
}

/** Where the story goes next, and a way to step straight there (the Story Portal). */
function storyDestination(): { name: { en: string; th: string }; go: () => void } | null {
  const info = app.mapInfo();
  const now = chapterNow();
  if (!info || !now || now.step.at === 'thong') return null;
  const at = now.step.at;
  const w = info.world;
  const to = (x: number, y: number) => () => bus.emit('walkTo', { x, y, act: true, run: true });
  if (at.includes('.')) {
    const th = w.things.find((x) => x.id === at);
    return th ? { name: now.step.go, go: to(th.x, th.y) } : null;
  }
  const npc = w.npcs.find((n) => n.id === at);
  return npc ? { name: NPC_NAMES[at as NpcId], go: to(npc.ix, npc.iy) } : null;
}

/** Back in town: Khun Thong says hello and tells you where the story is. */
function welcomeBack() {
  if (!hasMap()) return; // the opening starts by itself
  let tries = 0;
  const tick = async () => {
    const now = chapterNow();
    if (now?.step.at === 'thong') return; // Khun Thong is coming with the next part anyway
    if ((app.modalOpen || chapterBusy || !app.mapInfo()) && ++tries < 20) return void setTimeout(tick, 1500);
    if (app.modalOpen || chapterBusy) return;
    chapterBusy = true;
    app.modalOpen = true;
    app.joy.x = app.joy.y = 0;
    const name = app.profile.name;
    const hello = thongLine({ en: `Welcome back, ${name}!`, th: `ยินดีต้อนรับกลับมา ${name}!` });
    // once a day, when enough is due: a short "market chatter" review first (never in the story's way)
    const chat = review.chatterToday(myTrack());
    if (chat.length) {
      review.chatterOffered();
      const [c] = await storyScene(app.sound, [
        hello,
        {
          ...thongLine({ en: `💭 Market chatter! ${chat.length} things you said on your travels are on the tip of my tongue. Two minutes?`, th: `💭 คุยเล่นกลางตลาด! มี ${chat.length} ประโยคที่คุณเคยพูดระหว่างทาง มาทวนกันสักสองนาทีไหม` }),
          options: [esc(tl({ en: '💬 Let’s chat', th: '💬 คุยกันเลย' })), esc(tl({ en: 'Later', th: 'ไว้ทีหลัง' }))],
        },
      ]);
      if (c === 0) {
        app.modalOpen = false;
        chapterBusy = false;
        await openReview(chat, 'thong');
        if (now) toast(`📖 <b>${esc(tl(now.chapter.title))}</b><br/>${esc(tl(now.step.go))}`, 8000);
        return;
      }
    }
    const lines = chat.length ? [] : [hello];
    if (now) lines.push(thongLine({ en: `We’re on “${now.chapter.title.en}”. ${now.step.go.en}.`, th: `ตอนนี้เราอยู่ที่ “${now.chapter.title.th}” ${now.step.go.th}` }));
    else lines.push(thongLine({ en: 'You’ve finished every mission so far! More is on its way.', th: 'คุณเล่นจบทุกภารกิจที่มีแล้ว! เรื่องต่อไปกำลังมานะ' }));
    const dest = storyDestination();
    if (dest) lines[lines.length - 1].options = [esc(tl({ en: '🌀 Take me there', th: '🌀 พาไปเลย' })), esc(tl({ en: 'I’ll walk, thanks', th: 'เดินไปเองดีกว่า' }))];
    const [pick] = await storyScene(app.sound, lines);
    app.modalOpen = false;
    chapterBusy = false;
    if (dest && pick === 0) goNext();
  };
  setTimeout(tick, 3000);
}

/** The Story Portal in your room: replay a finished mission, or step through to the next one. */
function openPortal() {
  if (STORY_ONLY) return void openJourneyMap();
  const done = chaptersDone();
  const now = chapterNow();
  const dest = storyDestination();
  const list = missions();
  const rows = list
    .map((m, i) => {
      if (missionDone(m.id)) return `<li class="done"><span class="pt-ic">✅</span><div><b>${esc(tl(m.title))}</b></div><button class="ghost small" data-replay="${i}">▶ ${esc(tl({ en: 'Replay', th: 'เล่นอีกครั้ง' }))}</button></li>`;
      if (i === done && now)
        return `<li class="now"><span class="pt-ic">📍</span><div><b>${esc(tl(m.title))}</b><small>${esc(tl(now.step.go))}</small></div>${dest ? `<button class="primary small" data-go>🌀 ${esc(tl({ en: 'Go', th: 'ไปเลย' }))}</button>` : ''}</li>`;
      return `<li class="locked"><span class="pt-ic">🔒</span><div><b>${esc(tl(m.title))}</b></div></li>`;
    })
    .join('');
  const { body, close } = openModal(`<div class="portal">
      <h3>🌀 ${esc(tl({ en: 'The Story Portal', th: 'ประตูเรื่องเล่า' }))}</h3>
      <p class="pt-note">${esc(tl({ en: 'Play a mission you’ve finished again, or step through to where the story goes next.', th: 'เล่นภารกิจที่จบแล้วอีกครั้ง หรือก้าวผ่านประตูไปยังตอนต่อไปของเรื่อง' }))}</p>
      <ul class="pt-list">${rows}</ul>
      <div class="ob-nav"><button class="ghost" data-map>📜 ${esc(tl({ en: 'The Merge Map', th: 'แผนที่สองฝั่ง' }))}</button></div>
    </div>`);
  body.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.map !== undefined) {
      close();
      return void openJourneyMap();
    }
    if (b.dataset.go !== undefined && dest) {
      close();
      app.sound.door();
      return void dest.go();
    }
    if (b.dataset.replay !== undefined) {
      const m = list[Number(b.dataset.replay)];
      if (!m || chapterBusy) return;
      close();
      chapterBusy = true;
      app.modalOpen = true;
      app.joy.x = app.joy.y = 0;
      for (let s = 0; s < m.steps.length; s++) if (!isHuntSpot(m.steps[s].at)) await playMission(m, s, true);
      app.modalOpen = false;
      chapterBusy = false;
      openPortal();
    }
  });
}

// ---------- Spaced review (review.ts) ----------
//
// Phrases from finished missions come back on later days. The person from that mission asks
// (💭 over their head), or Khun Thong in the daily market chatter. You answer first, by
// picking, listening or saying it (by how well you know it), and then hear the model.

/** Phrases due now that this person asks (the ones from their mission). */
function reviewsFor(id: NpcId): string[] {
  if (!review.roomLeft()) return [];
  const npcs = new Set((app.mapInfo()?.world.npcs ?? []).map((n) => n.id as string));
  return review.due(myTrack()).filter((l) => review.reviewerOf(l, npcs) === id);
}

/** Every phrase you've learned on this track (the wrong choices come from these). */
const learnedLines = () =>
  doneMissions()
    .flatMap((m) => review.sayLines(m))
    .map((id) => ({ id, l: gateLine(id)! }))
    .filter((x) => x.l?.learn && !x.l.learn.includes(' · '));

async function openReview(ids: string[], who: NpcId | 'thong') {
  if (chapterBusy || app.modalOpen) return;
  ids = ids.slice(0, review.roomLeft());
  if (!ids.length) return;
  chapterBusy = true;
  app.modalOpen = true;
  app.joy.x = app.joy.y = 0;
  const lang = gateLang();
  const th = lang === 'th' ? ' lang="th"' : '';
  const span = (b: { en: string; th: string }) => `<span${th}>${esc(tl(b))}</span>`;
  const asker = (html: string, pic?: Pic, listen?: () => void): SceneLine => ({ who: nameTag(who), face: who in LOOKS ? who : undefined, html, pic, listen });
  const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
  const pool = learnedLines();
  let queue: SceneLine[] = [
    asker(span(who === 'thong' ? { en: 'Quick, a stall owner is coming over! What would you say?', th: 'เร็วเข้า แม่ค้าเดินมาแล้ว! จะพูดว่าอะไรดี' } : { en: 'Oh, it’s you again! Do you remember what you said to me?', th: 'อ้าว มาอีกแล้ว! จำได้ไหมว่าเคยพูดกับฉันว่าอะไร' })),
  ];
  let asked = 0;
  let right = 0;
  let badges = 0;
  for (const id of ids) {
    const l = gateLine(id);
    if (!l?.learn) continue;
    const m = review.missionOf(id);
    const pic = m ? picOf(id, m) : undefined;
    const mode = review.modeOf(id);
    const stage = l.stage ? `<i class="gt-stage"${th}>(${esc(fill(l.stage, lang))})</i><br/>` : '';
    const sayMean = `${stage}<span${th}>🗣️ ${esc(tl({ en: 'Say', th: 'พูดว่า' }))}: <b>${esc(fill(l.mean ?? '', lang))}</b></span>`;
    const others = shuffle(pool.filter((o) => o.id !== id && !overlap(o.l.learn!, l.learn!) && !overlap(o.l.mean ?? '', l.mean ?? ''))).map((o) => ({ learn: o.l.learn!, rom: o.l.rom, mean: o.l.mean ?? '' }));
    const lookalikes = (FAILS[id] ?? []).map((f) => ({ learn: f.learn, rom: f.rom, mean: '' }));
    const model = () => sayPhrase(l, 'you');
    let ok = false;
    let yours = '';
    asked += 1;
    if (mode === 'say') {
      const [p] = await tell([
        ...queue,
        { who: nameTag('you'), html: sayMean, pic, options: [esc(canListen() ? tl({ en: '🎤 Say it', th: '🎤 พูดเลย' }) : tl({ en: '🗣️ I said it out loud', th: '🗣️ พูดออกเสียงแล้ว' })), esc(tl({ en: '🙈 I forgot', th: '🙈 ลืมแล้ว' }))] },
      ]);
      queue = [];
      if (p === 0) {
        let heard = '';
        if (canListen()) {
          const r = await hear(fill(l.learn, learnLang() === 'th' ? 'th' : 'en'), app.learning);
          ok = r.stars >= 2;
          heard = r.error ? `🎤 ${t('sayNothing')}` : `<b>${'⭐'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</b> <small>${t('heard')}: “${esc(r.heard)}”</small>`;
        }
        if (!ok) {
          // the machine is weak on tones, and some players have no mic: check it against the model yourself
          model();
          const [c] = await tell([
            { who: nameTag('you'), html: `${heard ? `<span>${heard}</span><br/>` : ''}${phraseHtml(l)}`, listen: model, pic, options: [esc(tl({ en: '✅ I said it right', th: '✅ ฉันพูดถูกแล้ว' })), esc(tl({ en: '🔁 Not yet', th: '🔁 ยังไม่ได้' }))] },
          ]);
          ok = c === 0;
        } else model();
      }
    } else if (mode === 'listen') {
      // audio only: someone says it, you pick what it means
      if (queue.length) await tell(queue);
      queue = [];
      const opts = shuffle([{ right: true, mean: l.mean ?? '' }, ...others.slice(0, 2).map((o) => ({ right: false, mean: o.mean }))]);
      const hearIt = () => sayPhrase(l, who);
      hearIt();
      const [p] = await tell([{ ...asker(span({ en: '🎧 Listen. What does it mean?', th: '🎧 ฟังแล้วเลือก หมายความว่าอะไร' }), pic, hearIt), options: opts.map((o) => `<span${th}>${esc(bare(fill(o.mean, lang)))}</span>`) }]);
      ok = !!opts[p ?? 0]?.right;
      if (!ok) yours = `<span class="gt-yours"><span${th}>❌ ${esc(bare(fill(opts[p ?? 0].mean, lang)))}</span></span>`;
      model();
    } else {
      // pick it from three: easy ones first, then the funny look-alikes from the story
      const wrong = (mode === 'lookalike' ? [...lookalikes, ...others] : [...others, ...lookalikes]).slice(0, 2);
      const opts = shuffle([{ right: true, learn: l.learn, rom: l.rom }, ...wrong.map((w) => ({ right: false, learn: w.learn, rom: w.rom }))]);
      const [p] = await tell([...queue, { who: nameTag('you'), html: sayMean, pic, options: opts.map(choiceHtml) }]);
      queue = [];
      ok = !!opts[p ?? 0]?.right;
      if (!ok) yours = `<span class="gt-yours"><span${th}>❌ ${esc(tl({ en: 'You said:', th: 'คุณพูดว่า:' }))}</span> ${choiceHtml(opts[p ?? 0])}</span>`;
      model();
    }
    const g = review.grade(id, ok, mode);
    if (ok) {
      right += 1;
      earn('review');
      app.sound.chime();
    }
    if (g.maiPenRai) badges += 1;
    queue = [
      ok
        ? asker(`${span({ en: '✅ That’s it!', th: '✅ ใช่เลย!' })}<br/>${phraseHtml(l)}`, pic, model)
        : asker(`${yours}${span({ en: 'Mai pen rai! Here’s how it goes. I’ll ask you again tomorrow.', th: 'ไม่เป็นไร! ต้องพูดแบบนี้ พรุ่งนี้จะถามอีกนะ' })}<br/>${phraseHtml(l)}`, pic, model),
    ];
  }
  queue.push(asker(span({ en: `${right} of ${asked} right first time. See you again in a few days!`, th: `ถูกตั้งแต่ครั้งแรก ${right} จาก ${asked} แล้วเจอกันใหม่อีกไม่กี่วันนะ` })));
  await tell(queue);
  app.modalOpen = false;
  chapterBusy = false;
  if (badges) {
    let n = 0;
    try {
      n = Number(localStorage.getItem('mp.maipenrai') ?? '0') + badges;
      localStorage.setItem('mp.maipenrai', String(n));
    } catch {
      /* blocked storage */
    }
    app.sound.fanfare();
    toast(`🙏 <b>${esc(tl({ en: 'Mai Pen Rai Badge', th: 'เหรียญไม่เป็นไร' }))}</b> +${badges}<br/><small>${esc(tl({ en: 'You missed it once, and on another day you remembered it. That’s how learning works.', th: 'เคยพลาดไปครั้งหนึ่ง แล้ววันอื่นก็จำได้ นี่แหละคือการเรียนรู้' }))}</small>`, 7000);
  }
  refreshStats();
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
  refreshNext();
}

/** The Next chip under the stats: the next mission, where it is, and Go (one tap takes you there). */
function refreshNext() {
  const chip = $('#nextChip');
  const now = chapterNow();
  chip.hidden = !now || chapterBusy;
  if (!now) return;
  const here = now.step.at === 'thong';
  const cloud = now.step.at === 'inn.mirror';
  chip.innerHTML = `<span class="nx-txt"><i class="nx-kind">🧭 ${esc(tl({ en: 'Your mission', th: 'ภารกิจของคุณ' }))}</i><b>${esc(tl(now.chapter.title))}</b><small>${esc(tl(now.step.go))}</small>${here || cloud ? '' : `<small class="nx-way">${guideHtml()}</small>`}</span><span class="nx-go">${here ? '▶' : cloud ? '☁️' : '🚶'} ${esc(tl(here ? { en: 'Start', th: 'เริ่ม' } : cloud ? { en: 'Go', th: 'ไป' } : { en: 'Walk there', th: 'เดินไป' }))}</span>`;
}

/** Takes you to the next mission and starts it. */
function goNext() {
  const now = chapterNow();
  if (!now || chapterBusy || app.modalOpen) return;
  const start = () => setTimeout(() => chapterAt() === now.step.at && void playChapterStep(), 700);
  if (now.step.at === 'thong') return void playChapterStep();
  if (now.step.at === 'inn.mirror') {
    if (app.mapInfo()?.me.room !== 'inn') bus.emit('cloudRoom');
    return start();
  }
  const dest = storyDestination();
  if (!dest) return;
  dest.go(); // you walk there (and the story starts when you arrive)
}

/** Plays a finished mission again (from the Journey). */
async function replayMission(m: Mission) {
  if (chapterBusy) return;
  chapterBusy = true;
  app.modalOpen = true;
  app.joy.x = app.joy.y = 0;
  for (let s = 0; s < m.steps.length; s++) if (!isHuntSpot(m.steps[s].at)) await playMission(m, s, true);
  app.modalOpen = false;
  chapterBusy = false;
  refreshStats();
}

function openJourneyMap(reveal: ZoneId[] = []) {
  const place = () =>
    openPlacement(openModal, myTrack(), (lv) => {
      refreshStats();
      if (lv) toast(`🎯 <b>${esc(tl({ en: 'Placed!', th: 'วัดระดับแล้ว!' }))}</b> ${esc(tl({ en: `You start at Level ${lv}.`, th: `คุณเริ่มที่ด่าน ${lv}` }))}`, 6000);
      setTimeout(announceChapter, 1200);
    });
  return openJourney(app, openModal, { go: goNext, replay: (m) => void replayMission(m), place }, reveal);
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
  setTrack(a.learning === 'th' ? 'en' : 'th'); // learning Thai → the English Gate
  review.catchUp(doneMissions(), missedPhrases()); // missions finished before reviews existed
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
        <button id="nextChip" hidden></button>
      </div>
      <div class="grow"></div>
      <div class="top-btns">
        <button class="round" id="btnRoom" title="Cloud Room (R)">☁️</button>
        <button class="round" id="btnMap" title="Journey (Tab)">🗺️</button>
        <button class="round guide" id="btnGuide" title="Khun Thong (G)"><img src="${bird}" alt="Khun Thong" /></button>
        <button class="round" id="btnHelp" title="How to play (H)">❓</button>
        <button class="round" id="btnSettings" title="Settings">⚙️</button>
      </div>
    </div>
    <div id="tablePanel" class="panel" hidden></div>
    <div id="celebrate" hidden></div>
    <div id="toast" hidden></div>
    <div id="emoteTray" class="panel" hidden></div>
    <div class="bottom">
      <button id="btnVoice" class="pill"></button>
      <button id="btnSafe" class="round" title="Safety: voice off, go home" ${app.profile.adult ? '' : 'hidden'}>🛟</button>
      <button id="btnMic" class="round big" hidden></button>
      <button id="btnEmote" class="round" title="Emotes (1-8)">😊</button>
      <div class="grow"></div>
      <button id="btnAction" class="action" hidden></button>
    </div>`;

  $('#btnGuide').addEventListener('click', () => openPassport());
  $('#btnHelp').addEventListener('click', () => !app.modalOpen && openHowToPlay());
  initWayUI({
    app,
    openModal,
    toast: (h, ms, b, k) => toast(h, ms, b, k),
    onGuide: () => {
      const el = document.querySelector('#nextChip .nx-way');
      if (el) el.innerHTML = guideHtml();
    },
  });
  // How to play, the first time you're free in town
  const howTo = () => (seenHowTo() ? undefined : app.modalOpen || chapterBusy || !app.mapInfo() ? void setTimeout(howTo, 2000) : openHowToPlay());
  setTimeout(howTo, 2500);
  let closeMap: (() => void) | null = null;
  const toggleMap = () => {
    if (closeMap && !$('#modal').hidden) {
      closeMap();
      closeMap = null;
      return;
    }
    if (app.modalOpen) return;
    closeMap = (STORY_ONLY ? openJourneyMap() : openWorldMap(app, openModal)) ?? null;
  };
  $('#btnMap').addEventListener('click', toggleMap);
  const cloud = () => {
    if (app.modalOpen || chapterBusy || !app.mapInfo()) return;
    bus.emit('cloudRoom');
  };
  $('#btnRoom').addEventListener('click', cloud);
  bus.on('toggleRoom', cloud);
  $('#nextChip').addEventListener('click', goNext);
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
  bus.on('chapter', () => refreshStats());
  startChapterWhenFree();
  welcomeBack();
  bus.on('districtOpen', () => refreshStats());
  bus.on('visitor', (e: { g: VoiceG }) => {
    if (!app.modalOpen && !STORY_ONLY) openVisitor(e.g);
  });
  bus.on('visitorAppeared', (z: ZoneId | null) => {
    if (z && !STORY_ONLY) toast(`👀 ${t('visitorSeen').replace('{place}', esc(bi(ZONE_NAMES[z])))}`, 7000);
  });
  app.net.on('thanks', (m) => {
    toast(`🙏 <b>${t('thanksGot').replace('{name}', esc(m.name))}</b> +10 🪙`, 6000);
    earn('thanks');
    app.sound.chime();
  });
  setInterval(thanksTick, 1000);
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
  // 🛟 one tap: voice off, out of any window (a buddy is told you left), lantern out, home to the dock
  $('#btnSafe').addEventListener('click', () => {
    app.voice.disable();
    bus.emit('myStatus');
    const m = $('#modal');
    if (!m.hidden) (m.querySelector('.x') as HTMLButtonElement).click();
    bus.emit('safeExit');
    refreshHud();
    toast(`🛟 ${esc(tl({ en: 'You’re home at the Sky Ferry dock, and your voice is off. Tap anyone’s name to mute, block or report them.', th: 'กลับถึงท่าเรือเหาะแล้ว และปิดเสียงคุยแล้ว แตะชื่อใครก็ได้เพื่อปิดเสียง บล็อก หรือรายงาน' }))}`, 8000);
  });
  $('#btnVoice').addEventListener('click', async () => {
    if (!app.profile.adult) return void toast(`🧭 ${esc(tl({ en: 'Voice with other players is for adults (18+) for now.', th: 'ตอนนี้การคุยด้วยเสียงกับผู้เล่นคนอื่นสำหรับผู้ใหญ่ (18 ปีขึ้นไป)' }))}`, 5000);
    if (pausedUntil > Date.now()) return void toast(`⏸️ ${esc(tl({ en: 'Voice is paused for now.', th: 'เสียงคุยหยุดไว้ก่อนตอนนี้' }))}`, 4000);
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
  // the server keeps blocked pairs apart, even under a new save
  app.net.on('hide', (m) => {
    app.hiddenIds.add(m.id);
    app.voice.close(m.id, false);
  });
  app.net.on('notice', (m) => {
    if (m.k === 'reported')
      toast(`🚩 ${esc(tl({ en: 'Thank you for telling us. You won’t see or hear them again. When several people report the same player in a day, their voice and buddy features pause for 24 hours.', th: 'ขอบคุณที่บอกเรา คุณจะไม่เห็นและไม่ได้ยินเขาอีก ถ้ามีหลายคนรายงานผู้เล่นคนเดียวกันในวันเดียว เสียงคุยและบัดดี้ของเขาจะหยุดไว้ 24 ชั่วโมง' }))}`, 9000);
    if (m.k === 'ban') {
      pausedUntil = m.until ?? 0;
      app.voice.disable();
      bus.emit('myStatus');
      refreshHud();
      const hrs = Math.max(1, Math.ceil(((m.until ?? 0) - Date.now()) / 3_600_000));
      openModal(`<h3>⏸️ ${esc(tl({ en: 'Voice and buddies are paused', th: 'เสียงคุยและบัดดี้หยุดไว้ก่อน' }))}</h3>
        <p>${esc(tl({ en: `Several players reported you today, so voice chat, high fives and Buddy Trials with other players are paused for about ${hrs} hours. The story and Khun Thong are still yours. Please read the house rules again: be kind, and no contact details.`, th: `วันนี้มีผู้เล่นหลายคนรายงานคุณ เสียงคุย ไฮไฟว์ และบททดสอบคู่หูกับผู้เล่นคนอื่นจึงหยุดไว้ประมาณ ${hrs} ชั่วโมง เนื้อเรื่องและขุนทองยังเล่นได้ตามปกติ อ่านกฎของบ้านอีกครั้งนะ: ใจดีต่อกัน และไม่ขอข้อมูลติดต่อ` }))}</p>`);
    }
  });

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
  initTrial(app, openModal, (h, ms, b) => toast(h, ms, b));
  initHunt({ openModal, tl, say: (p) => sayPhrase(p, 'thong'), chime: () => app.sound.chime(), fanfare: () => app.sound.fanfare(), earn: () => earn('story', 1, { coins: 10, xp: 10 }) });
  bus.on('trialPassed', (lv: number) => void onTrialPassed(lv));
  bus.on('thing', (t: Thing) =>
    chapterAt() === t.id
      ? void playChapterStep()
      : huntTogetherSpot() === t.id
        ? void digTogether().then(() => refreshStats()) // helping your buddy with their stop
      : t.act === 'story'
        ? toast(`📖 ${esc(tl({ en: 'Nothing happening here right now.', th: 'ตอนนี้ยังไม่มีอะไรที่นี่' }))}`, 3000)
        : t.act === 'classes'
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
                : t.act === 'jar'
                  ? bus.emit('openJar')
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
  bus.on('jungleLocked', () =>
    toast(
      `🌿 ${trn({ en: 'The jungle path opens at Level 3.', th: 'ทางเข้าป่าจะเปิดตอนเลเวล 3' })}<br/><small>${trn({ en: 'Phaya Naga says it’s closed because of the rain. It isn’t raining.', th: 'พญานาคาบอกว่าปิดเพราะฝนตก ทั้งที่ฝนไม่ได้ตกเลย' })}</small>`,
      4500,
      [],
      'zone',
    ),
  );
  bus.on('islandLocked', () =>
    toast(
      `🏝️ ${trn({ en: 'Grandpa Chalawan’s ferry sails to the Island of Idioms at Level 4.', th: 'เรือข้ามฟากของตาชาละวันจะไปเกาะสำนวนตอนเลเวล 4' })}<br/><small>${trn({ en: 'He’s asleep in the boat, with one eye open.', th: 'ตานอนหลับอยู่ในเรือ ลืมตาข้างเดียว' })}</small>`,
      4500,
      [],
      'zone',
    ),
  );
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
  bus.on('hintHi5', (name: string) => toast(`🙌 ${esc(tl({ en: `To talk with ${name}, stand close and both press High five.`, th: `อยากคุยกับ ${name} ให้ยืนใกล้กันแล้วกดไฮไฟว์พร้อมกัน` }))}`, 6000));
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
    if (STORY_ONLY) return; // no word tour: no "words found" messages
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
  if (!STORY_ONLY) setTimeout(() => {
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
