// Games you can play alone, outside town (all vocab based):
//  - Harvest (Thai Garden): Auntie Mon asks for a few vegetables; pick them and bring them back.
//  - Fishing (Coconut Beach): cast from the pier, pull at the right moment, then name your catch.
//  - Photo spots (Misty Mountain): Ranger Pong asks for photos of three things; find and snap them.
//  - Errands (Market Street): a shopkeeper needs three things from the other stalls. Buy them, bring them back.

import type { App } from './app';
import type { Thing } from './map';
import { esc } from './util';
import { chapterAt } from './chapters';
import { speak } from './speech';
import { earn, spend, stats } from './rewards';
import { VENDORS, type VendorId } from './vendors';
import { progress } from './quests';
import { collectWord, hasWord, wordById, SOLO_LINES as L, type Word } from './words';
import { thaiHtml as thaiPair } from './thai';

type Bi = { en: string; th: string };
interface Deps {
  app: App;
  openModal: (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
  toast: (html: string, ms?: number) => void;
  /** Shows the word card for a thing (when there's no game going on). */
  wordCard: (w: Word) => void;
}
let d: Deps;
export const initSolo = (deps: Deps) => (d = deps);

const learnTh = () => d.app.learning === 'th';
const tr = (o: Bi) => o[d.app.profile.native];
const thaiHtml = (t: string, r?: string) => `<span class="th-line">${thaiPair(t, r)}</span>`;
const wHtml = (w: Word) => (learnTh() ? thaiHtml(w.th, w.rom) : `<span lang="en">${esc(w.en)}</span>`);
const wMean = (w: Word) => (learnTh() ? esc(w.en) : `<span lang="th">${esc(w.th)}</span>`);
const sayW = (w: Word) => speak(learnTh() ? w.th : w.en, learnTh() ? 'th' : 'en');
const pickN = <T,>(list: T[], n: number) => [...list].sort(() => Math.random() - 0.5).slice(0, n);
/** Finding something counts as learning its word, too. */
function learned(w: Word) {
  if (hasWord(w.id)) return;
  collectWord(w.id);
  progress('words');
  earn('word');
}
const reward = (coins: number) => {
  earn('solo', 1, { coins, xp: Math.round(coins * 1.5) });
  d.app.sound.coin();
};

// ---------- Harvest ----------

const CROPS = ['chilli', 'basil', 'lemongrass', 'eggplant', 'coriander', 'galangal', 'pumpkin', 'morningglory', 'banana', 'coconut'];
let order: { word: Word; need: number; got: number }[] | null = null;

export function openHarvest() {
  const done = order && order.every((o) => o.got >= o.need);
  if (done) {
    order = null;
    reward(20);
    const { body } = d.openModal(`<div class="npc solo">
      <h3>🧺 ${tr({ en: 'Auntie Mon the gardener', th: 'ป้ามน คนสวน' })}</h3>
      <p class="npc-say">${learnTh() ? thaiHtml(L.monThanks.th, L.monThanks.rom) : esc(L.monThanks.en)}<br/><small>${learnTh() ? L.monThanks.en : L.monThanks.th}</small></p>
      <p class="solo-win">🪙 +20 · ⭐ ${tr({ en: 'Harvest done!', th: 'เก็บผักครบแล้ว!' })}</p>
      <button class="primary" data-again>🧺 ${tr({ en: 'Another order', th: 'รับออร์เดอร์ใหม่' })}</button>
    </div>`);
    speak(learnTh() ? L.monThanks.th : L.monThanks.en, learnTh() ? 'th' : 'en', 'f');
    body.querySelector('[data-again]')!.addEventListener('click', () => openHarvest());
    return;
  }
  if (!order) order = pickN(CROPS, 2 + (Math.random() < 0.5 ? 1 : 0)).map((k) => ({ word: wordById(`thaigarden.${k}`)!, need: 1 + Math.floor(Math.random() * 2), got: 0 }));
  const list = order
    .map((o) => `<li class="${o.got >= o.need ? 'done' : ''}"><span>${o.word.icon}</span> ${wHtml(o.word)} <small>${wMean(o.word)}</small><em>${o.got}/${o.need}</em></li>`)
    .join('');
  const ask = learnTh() ? L.monAsk.th : L.monAsk.en;
  d.openModal(`<div class="npc solo">
      <h3>🧺 ${tr({ en: 'Auntie Mon the gardener', th: 'ป้ามน คนสวน' })}</h3>
      <p class="npc-say">${learnTh() ? thaiHtml(ask, L.monAsk.rom) : esc(ask)}<br/><small>${learnTh() ? L.monAsk.en : L.monAsk.th}</small></p>
      <ul class="solo-list">${list}</ul>
      <p class="tp-help">${tr({ en: 'Walk to the plants and press Pick (E). Then come back to me!', th: 'เดินไปที่ต้นผักแล้วกด เก็บ (E) แล้วกลับมาหาป้านะ!' })}</p>
    </div>`);
  speak(ask, learnTh() ? 'th' : 'en', 'f');
}

// ---------- Photo spots ----------

const SUBJECTS = ['elephant', 'monkey', 'hornbill', 'temple', 'waterfall'];
let shots: { word: Word; done: boolean }[] | null = null;

export function openPhotos() {
  if (shots && shots.every((s) => s.done)) {
    shots = null;
    reward(25);
    d.openModal(`<div class="npc solo">
      <h3>📸 ${tr({ en: 'Ranger Pong', th: 'พี่ป้อง ผู้พิทักษ์ป่า' })}</h3>
      <p class="npc-say">${learnTh() ? thaiHtml(L.pongThanks.th, L.pongThanks.rom) : esc(L.pongThanks.en)}<br/><small>${learnTh() ? L.pongThanks.en : L.pongThanks.th}</small></p>
      <p class="solo-win">🪙 +25 · 📸 ${tr({ en: 'Photo walk done!', th: 'ถ่ายรูปครบแล้ว!' })}</p>
    </div>`);
    speak(learnTh() ? L.pongThanks.th : L.pongThanks.en, learnTh() ? 'th' : 'en', 'm');
    return;
  }
  if (!shots) shots = pickN(SUBJECTS, 3).map((k) => ({ word: wordById(`mountain.${k}`)!, done: false }));
  const ask = learnTh() ? L.pongAsk.th : L.pongAsk.en;
  d.openModal(`<div class="npc solo">
      <h3>📸 ${tr({ en: 'Ranger Pong', th: 'พี่ป้อง ผู้พิทักษ์ป่า' })}</h3>
      <p class="npc-say">${learnTh() ? thaiHtml(ask, L.pongAsk.rom) : esc(ask)}<br/><small>${learnTh() ? L.pongAsk.en : L.pongAsk.th}</small></p>
      <ul class="solo-list">${shots.map((s) => `<li class="${s.done ? 'done' : ''}"><span>${s.done ? s.word.icon : '❔'}</span> ${wHtml(s.word)}<em>${s.done ? '📸' : ''}</em></li>`).join('')}</ul>
      <p class="tp-help">${tr({ en: 'Only the word is on the list, no picture: find it on the mountain and press Photo (E).', th: 'ในรายการมีแค่คำ ไม่มีรูป: หาให้เจอบนภูเขาแล้วกด ถ่ายรูป (E)' })}</p>
    </div>`);
  speak(ask, learnTh() ? 'th' : 'en', 'm');
}

// ---------- Fishing ----------

const CATCH = ['fish', 'fish', 'crab', 'shrimp', 'squid', 'shell', 'starfish'];

export function openFishing() {
  const { body, close } = d.openModal(`<div class="fishing"><h3>🎣 ${tr({ en: 'Fishing', th: 'ตกปลา' })}</h3><div class="fs-stage"></div></div>`);
  const stage = body.querySelector<HTMLElement>('.fs-stage')!;
  let timer = 0;
  const cast = () => {
    stage.innerHTML = `<div class="fs-water"><span class="fs-bob">🎈</span></div><p class="tp-help">${tr({ en: 'Wait for it…', th: 'รอก่อนนะ…' })}</p>`;
    timer = window.setTimeout(bite, 1500 + Math.random() * 2500);
  };
  const bite = () => {
    stage.innerHTML = `<div class="fs-water bite"><span class="fs-bob">💥</span></div><button class="primary fs-pull">❗ ${tr({ en: 'Pull now!', th: 'ดึงเลย!' })}</button>`;
    const pulled = new Promise<boolean>((res) => {
      stage.querySelector('.fs-pull')!.addEventListener('click', () => res(true));
      timer = window.setTimeout(() => res(false), 1400);
    });
    void pulled.then((ok) => {
      clearTimeout(timer);
      if (!ok) {
        stage.innerHTML = `<p class="solo-win">💨 ${tr({ en: 'It got away!', th: 'หลุดไปแล้ว!' })}</p><button class="primary" data-cast>🎣 ${tr({ en: 'Cast again', th: 'เหวี่ยงเบ็ดอีกครั้ง' })}</button>`;
        stage.querySelector('[data-cast]')!.addEventListener('click', cast);
        return;
      }
      name(wordById(`beach.${CATCH[Math.floor(Math.random() * CATCH.length)]}`)!);
    });
  };
  // you caught something: what is it called?
  const name = (w: Word) => {
    const others = pickN(
      CATCH.filter((k) => `beach.${k}` !== w.id).filter((k, i, a) => a.indexOf(k) === i),
      2,
    ).map((k) => wordById(`beach.${k}`)!);
    const opts = pickN([w, ...others], 3);
    stage.innerHTML = `<div class="fs-catch">${w.icon}</div><p><b>${tr({ en: 'You caught something! What is it?', th: 'ได้อะไรมาสักอย่าง! มันคืออะไร' })}</b></p>
      <div class="solo-opts">${opts.map((o) => `<button data-w="${o.id}">${wHtml(o)}</button>`).join('')}</div>`;
    stage.querySelectorAll<HTMLButtonElement>('[data-w]').forEach((b) =>
      b.addEventListener('click', () => {
        const right = b.dataset.w === w.id;
        sayW(w);
        if (right) {
          learned(w);
          reward(8);
          progress('review');
        }
        stage.innerHTML = `<div class="fs-catch">${w.icon}</div><p class="solo-win">${right ? '✅' : '❌'} ${wHtml(w)} · ${wMean(w)} ${right ? '· 🪙 +8' : ''}</p>
          <button class="primary" data-cast>🎣 ${tr({ en: 'Cast again', th: 'เหวี่ยงเบ็ดอีกครั้ง' })}</button> <button class="ghost" data-stop>${tr({ en: 'Done', th: 'พอแล้ว' })}</button>`;
        stage.querySelector('[data-cast]')!.addEventListener('click', cast);
        stage.querySelector('[data-stop]')!.addEventListener('click', close);
      }),
    );
  };
  cast();
}

// ---------- Errands ----------

/** Market Street stalls that send you shopping, and the things they sell that you can buy. */
const ERRAND_STALLS: VendorId[] = ['pim', 'daeng', 'wan', 'dao', 'boon', 'yai'];
const BUYABLE = ['chayen', 'ice', 'rice', 'curry', 'shirt', 'trousers', 'garland', 'jasmine', 'somtam', 'papaya', 'lime', 'mango', 'watermelon', 'mangosteen'];
export const ERRAND_PRICE = 5;
const ERRAND_PAY = 30;
let errand: { giver: VendorId; items: { word: Word; from: VendorId; got: boolean }[] } | null = null;

const stallName = (v: VendorId) => tr(VENDORS[v].shop);
const isStall = (v: VendorId) => ERRAND_STALLS.includes(v);

function newErrand(giver: VendorId) {
  const from = pickN(ERRAND_STALLS.filter((x) => x !== giver), 3);
  errand = {
    giver,
    items: from.map((v) => {
      const ids = VENDORS[v].words.map((id) => id.split('.')[1]).filter((k) => BUYABLE.includes(k));
      return { word: wordById(`market.${pickN(ids, 1)[0]}`)!, from: v, got: false };
    }),
  };
}

/** The errand part of a shopkeeper's window (empty for stalls that don't do errands). */
export function errandHtml(v: VendorId): string {
  if (!isStall(v)) return '';
  const list = (mark: (i: { word: Word; from: VendorId; got: boolean }) => string) =>
    `<ul class="solo-list">${errand!.items.map((i) => `<li class="${i.got ? 'done' : ''}"><span>${i.word.icon}</span> ${wHtml(i.word)} <small>${wMean(i.word)} · ${esc(stallName(i.from))}</small><em>${mark(i)}</em></li>`).join('')}</ul>`;
  if (!errand)
    return `<div class="errand"><h4>📝 ${tr({ en: 'Errand', th: 'ช่วยซื้อของ' })}</h4>
      <p class="tp-help">${tr({ en: 'I need three things from the other stalls. Can you buy them for me?', th: 'อยากได้ของสามอย่างจากร้านอื่น ช่วยไปซื้อให้หน่อยได้ไหม' })}</p>
      <button class="primary" data-errand="take">📝 ${tr({ en: 'Take the errand', th: 'รับงาน' })}</button></div>`;
  if (errand.giver === v) {
    const done = errand.items.every((i) => i.got);
    return `<div class="errand"><h4>📝 ${tr({ en: 'My errand', th: 'ของที่ฝากซื้อ' })}</h4>${list((i) => (i.got ? '✅' : ''))}
      ${done ? `<button class="primary" data-errand="give">🎁 ${tr({ en: 'Hand them over', th: 'ส่งของให้' })} · 🪙 +${ERRAND_PAY}</button>` : `<p class="tp-help">${tr({ en: 'Buy them at the stalls on the list, then come back.', th: 'ไปซื้อที่ร้านตามรายการ แล้วกลับมานะ' })}</p>`}</div>`;
  }
  const mine = errand.items.filter((i) => i.from === v && !i.got);
  return `<div class="errand"><h4>📝 ${tr({ en: 'Errand for', th: 'ฝากซื้อให้' })} ${esc(tr(VENDORS[errand.giver].name))}</h4>${list((i) => (i.got ? '✅' : ''))}
    ${mine.map((i) => `<button class="primary" data-errand="buy" data-ew="${i.word.id}">🛒 ${i.word.icon} ${wHtml(i.word)} · 🪙 ${ERRAND_PRICE}</button>`).join(' ')}</div>`;
}

/** A click in a shopkeeper's window: true if it was an errand button (then redraw). */
export function errandClick(v: VendorId, b: HTMLElement): boolean {
  const act = b.dataset.errand;
  if (!act) return false;
  if (act === 'take') newErrand(v);
  else if (act === 'buy' && errand) {
    const it = errand.items.find((i) => i.word.id === b.dataset.ew && i.from === v && !i.got);
    if (!it) return true;
    if (!spend(ERRAND_PRICE)) {
      d.toast(`🪙 ${tr({ en: `You need ${ERRAND_PRICE} coins. You have`, th: `ต้องใช้ ${ERRAND_PRICE} เหรียญ ตอนนี้มี` })} ${stats().coins}`, 3500);
      return true;
    }
    it.got = true;
    sayW(it.word);
    learned(it.word);
    d.app.sound.pop();
    if (errand.items.every((i) => i.got)) d.toast(`📝 ${tr({ en: 'Got everything! Bring it to', th: 'ซื้อครบแล้ว! เอาไปให้' })} ${esc(tr(VENDORS[errand.giver].name))}`, 4000);
  } else if (act === 'give' && errand && errand.items.every((i) => i.got)) {
    errand = null;
    reward(ERRAND_PAY);
    d.toast(`🎁 ${tr({ en: 'Errand done!', th: 'ส่งของเรียบร้อย!' })} 🪙 +${ERRAND_PAY}`, 3500);
  }
  return true;
}

// ---------- pressing E at a thing ----------

export function onThing(t: Thing) {
  const w = wordById(t.word);
  if (!w) return;
  if (t.act === 'fish') return openFishing();
  if (t.act === 'pick' && order) {
    const o = order.find((x) => x.word.id === w.id);
    if (o && o.got < o.need) {
      o.got++;
      sayW(w);
      learned(w);
      d.app.sound.pop();
      const left = order.filter((x) => x.got < x.need).length;
      d.toast(`🧺 +1 ${w.icon} ${wHtml(w)} (${o.got}/${o.need})${left ? '' : `<br/><b>${tr({ en: 'All picked! Bring them to Auntie Mon.', th: 'เก็บครบแล้ว! เอาไปให้ป้ามนเลย' })}</b>`}`, 3500);
      return;
    }
  }
  if (t.act === 'photo' && shots) {
    const s = shots.find((x) => x.word.id === w.id && !x.done);
    if (s) {
      s.done = true;
      sayW(w);
      learned(w);
      d.app.sound.coin();
      document.body.classList.add('camera-flash');
      setTimeout(() => document.body.classList.remove('camera-flash'), 250);
      const left = shots.filter((x) => !x.done).length;
      d.toast(`📸 ${w.icon} ${wHtml(w)}!${left ? ` · ${left} ${tr({ en: 'to go', th: 'รูปที่เหลือ' })}` : `<br/><b>${tr({ en: 'All done! Show Ranger Pong.', th: 'ครบแล้ว! ไปให้พี่ป้องดูเลย' })}</b>`}`, 3500);
      return;
    }
  }
  d.wordCard(w);
}

/** What the action button says at a thing. */
export const thingLabel = (t: Thing) =>
  chapterAt() === t.id || t.act === 'story' ? 'actStory' : t.act === 'classes' ? 'actClasses' : t.act === 'fish' ? 'actFish' : t.act === 'photo' ? 'actPhoto' : t.act === 'arcade' ? (t.id === 'arcade.dash' ? 'actDash' : 'actPop') : t.act === 'cinema' ? 'actWatch' : t.act === 'mirror' ? 'actMirror' : t.act === 'chest' ? 'actChest' : t.act === 'portal' ? (t.id === 'maphouse.door' ? 'actMapHouse' : 'actPortal') : t.act === 'buddy' ? 'actBuddy' : t.act === 'muay' ? 'actTrain' : t.act === 'jar' ? 'actJar' : 'actPick';
