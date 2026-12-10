// Treasure hunts (docs/treasure-hunts.md): one per level. Level 0 is The Naga's Doorbell,
// Level 1 is Auntie Jum's Lost Recipe (the stops and clues are in huntdata.ts).
//
// After each mission of a level with a hunt comes a clue stop. You get your gate's half of a torn map, in
// your own language, and tell its key word in the language you're learning. The other half
// is held by Khun Thong, who checks what you said. (Players under 18 and solo players always
// play with Khun Thong; buddy halves come with the live hunt.) Then the two halves point to a
// spot in town: walk there, say the dig word, and dig up a golden scale.

import { ALL_STOPS, HUNTS, huntOf, DIG_WORD, type Hunt, type HuntPhrase, type HuntStop } from './huntdata';
import { myTrack } from './chapters';
import { MISSIONS } from './gatesdata';
import { esc } from './util';

type Bi = { en: string; th: string };
type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
interface Deps {
  openModal: Modal;
  /** Text in the player's own language. */
  tl: (b: Bi) => string;
  /** Says a phrase in the language you learn. */
  say: (p: HuntPhrase) => void;
  chime: () => void;
  fanfare: () => void;
  earn: () => void;
}
let d: Deps;
export const initHunt = (deps: Deps) => void (d = deps);

// ---------- what you've found (saved on this device) ----------

const KEY = 'mp.hunt';
interface State {
  told: string[];
  found: string[];
}
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && Array.isArray(s.told) && Array.isArray(s.found)) return s;
  } catch {
    /* blocked storage */
  }
  return { told: [], found: [] };
}
let st = load();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};
export const isHuntSpot = (at: string | null | undefined) => !!at?.startsWith('hunt.');
export const huntTold = (id: string) => st.told.includes(id);
export const huntFound = (id: string) => st.found.includes(id);
/** Pieces of a hunt found so far, counting its missions finished before that hunt existed. */
export function huntCount(hunt: Hunt, done: (missionId: string) => boolean) {
  const P = myTrack() === 'en' ? 'E-' : 'T-';
  return hunt.stops.filter((s) => huntFound(s.id) || done(P + s.m)).length;
}
const foundIn = (hunt: Hunt) => hunt.stops.filter((s) => huntFound(s.id)).length;
export { HUNTS, ALL_STOPS };

// ---------- the clue card ----------

const own = () => (myTrack() === 'en' ? 'en' : 'th');
const other = () => (myTrack() === 'en' ? 'th' : 'en');
const thAttr = (lang: 'en' | 'th') => (lang === 'th' ? ' lang="th"' : '');
const T = (b: Bi) => `<span${thAttr(own())}>${esc(d.tl(b))}</span>`;

/** A phrase in the language you learn: karaoke first for Thai, the English first for English. */
function phrase(p: HuntPhrase, withMeaning = false) {
  const mean = withMeaning ? `<small${thAttr(own())}>= ${esc(p.mean)}</small>` : '';
  if (myTrack() === 'en') return `<span class="hunt-ph"><b class="kara">${esc(p.rom)}</b><span lang="th">${esc(p.learn)}</span>${mean}</span>`;
  const rom = esc(p.rom).replace(/\{([฀-๿]+)\}/g, '<b class="end-snd">$1</b>');
  return `<span class="hunt-ph"><b lang="en">${esc(p.learn)}</b><span class="hunt-kth" lang="th">${rom}</span>${mean}</span>`;
}
const shuffle = <X>(a: X[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]);

/** The torn map for one stop: your half, telling it, then the other half. Resolves when closed. */
export function showClue(stop: HuntStop): Promise<void> {
  return new Promise((done) => {
    const hunt = huntOf(stop);
    const n = hunt.stops.indexOf(stop);
    const me = own();
    const them = other();
    const right = stop.tell[myTrack()][0];
    const opts = shuffle(stop.tell[myTrack()]);
    const learnName = me === 'en' ? { en: 'Thai', th: 'ภาษาไทย' } : { en: 'English', th: 'ภาษาอังกฤษ' };
    const gateName = me === 'en' ? { en: 'the Thai Gate', th: 'ประตูไทย' } : { en: 'the English Gate', th: 'ประตูอังกฤษ' };
    const head = `<div class="hunt-head">🗺️ ${T(hunt.title)} <small>${n + 1}/${hunt.stops.length}</small></div>`;
    const { body, close } = d.openModal(
      `<div class="npc story hunt">
        ${head}
        ${n === 0 && !huntTold(stop.id) ? `<p class="hunt-intro">🐦 ${T(hunt.intro)}</p>` : ''}
        <div class="hunt-map">
          <div class="hunt-half mine"><small>${T({ en: 'Your half', th: 'ครึ่งของคุณ' })}</small><p${thAttr(me)}>${esc(stop.half[myTrack()][me])}</p></div>
          <div class="hunt-half theirs locked"><small>${T({ en: `Khun Thong has ${gateName.en}’s half`, th: `ขุนทองถือครึ่งของ${gateName.th}` })}</small><p>❓</p></div>
        </div>
        <div class="hunt-tell">
          <p>${T({ en: `Tell him your key word, “${right.mean}”, in ${learnName.en}:`, th: `บอกคำสำคัญ “${right.mean}” ให้ขุนทองฟังเป็น${learnName.th}:` })}</p>
          <div class="hunt-opts">${opts.map((o, i) => `<div class="hunt-opt"><button class="ghost" data-pick="${i}">${phrase(o)}</button><button class="icon" data-hear="${i}" title="Listen">🔊</button></div>`).join('')}</div>
          <p class="hunt-react" hidden></p>
        </div>
        <div class="ob-nav" hidden><button class="primary" data-go>${T({ en: 'Let’s dig!', th: 'ไปขุดกัน!' })}</button></div>
      </div>`,
      () => done(),
    );
    const react = body.querySelector<HTMLElement>('.hunt-react')!;
    body.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.hear !== undefined) return void d.say(opts[Number(b.dataset.hear)]);
      if (b.dataset.go !== undefined) return void close();
      if (b.dataset.pick === undefined) return;
      const o = opts[Number(b.dataset.pick)];
      d.say(o);
      if (o !== right) {
        b.disabled = true;
        b.closest('.hunt-opt')?.classList.add('wrong');
        react.hidden = false;
        react.innerHTML = `🐦 ${T(o.react ?? { en: 'Close! Try another one.', th: 'เกือบแล้ว! ลองอีกคำนะ' })}`;
        return;
      }
      // right: Khun Thong understood, and shows the other half
      if (!st.told.includes(stop.id)) st.told.push(stop.id), save();
      d.chime();
      body.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((x) => (x.disabled = true));
      b.closest('.hunt-opt')?.classList.add('right');
      react.hidden = false;
      react.innerHTML = `🐦 ${T({ en: 'Got it! Here’s the other half.', th: 'เข้าใจแล้ว! นี่ครึ่งที่เหลือ' })}`;
      const half = body.querySelector<HTMLElement>('.hunt-half.theirs')!;
      half.classList.remove('locked');
      // the other half: in English first (for English speakers it's the meaning, with the Thai under it;
      // for Thai speakers it's the English to learn from, with Khun Thong's Thai under it)
      const h = stop.half[them === 'en' ? 'en' : 'th'];
      half.innerHTML = `<small>${T({ en: `${gateName.en}’s half`, th: `ครึ่งของ${gateName.th}` })}</small>${
        me === 'en' ? `<p>🐦 ${esc(h.en)}</p><p class="hunt-trans" lang="th">${esc(h.th)}</p>` : `<p lang="en">${esc(h.en)}</p><p class="hunt-trans" lang="th">🐦 ${esc(h.th)}</p>`
      }`;
      const nav = body.querySelector<HTMLElement>('.ob-nav')!;
      nav.hidden = false;
      nav.insertAdjacentHTML('beforebegin', `<p class="hunt-x">✕ ${T({ en: `Marked on your map: ${stop.place.en}.`, th: `ทำเครื่องหมายบนแผนที่แล้ว: ${stop.place.th}` })}</p>`);
    });
  });
}

// ---------- digging ----------

/** At the spot: say the dig word and dig up the scale. Resolves true once it's found. */
export function digStop(stop: HuntStop): Promise<boolean> {
  return new Promise((done) => {
    let got = false;
    const word = DIG_WORD[myTrack()];
    const { body, close } = d.openModal(
      `<div class="npc story hunt hunt-dig">
        <div class="hunt-head">⛏️ ${T(stop.place)}</div>
        <p>${T(stop.before ?? { en: 'Say the dig word, and dig:', th: 'พูดคำว่าขุด แล้วขุดเลย:' })}</p>
        <div class="hunt-opt"><button class="primary hunt-digbtn" data-dig>⛏️ ${phrase(word, true)}</button><button class="icon" data-hear title="Listen">🔊</button></div>
        <div class="hunt-find" hidden></div>
        <div class="ob-nav" hidden><button class="primary" data-go>${T({ en: 'Keep going', th: 'ไปต่อ' })}</button></div>
      </div>`,
      () => done(got),
    );
    body.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      if (b.dataset.hear !== undefined) return void d.say(word);
      if (b.dataset.go !== undefined) return void close();
      if (b.dataset.dig === undefined || got) return;
      got = true;
      d.say(word);
      b.disabled = true;
      b.classList.add('digging');
      if (!st.found.includes(stop.id)) st.found.push(stop.id), save(), d.earn();
      const hunt = huntOf(stop);
      const count = foundIn(hunt);
      setTimeout(() => {
        d.fanfare();
        const find = body.querySelector<HTMLElement>('.hunt-find')!;
        find.hidden = false;
        find.innerHTML = `<div class="hunt-scale">✨<span>${stop.icon}</span>✨</div>
          <p><b>${T({ en: `You found the ${stop.piece.en}!`, th: `เจอ${stop.piece.th}แล้ว!` })}</b> ${count}/${hunt.stops.length}</p>
          ${count >= hunt.stops.length ? `<p>${hunt.icon} ${T(hunt.finale)}</p>` : ''}`;
        body.querySelector<HTMLElement>('.ob-nav')!.hidden = false;
      }, 700);
    });
  });
}

// ---------- the hunt for two (a buddy from the other gate holds the other half) ----------
//
// After a high five (buddy.ts), if one of you is on a Level 0 hunt stop, you play it together:
// 1. Each tells their key word in the language they're learning. The other one speaks that
//    language, so they check whether it fits their own half ("hu" messages, relayed by the server).
// 2. Once each has understood the other, both see the whole clue and the ✕.
// 3. Walk there: the scale comes up only when both of you stand at the ✕ and both press dig.

/** Hunt messages: a = action, i = stop, j = choice. */
const START = 0;
const TOLD = 1;
const JUDGE = 2;
const DIG = 3;
const LEFT = 4;

interface Net {
  send: (to: string, a: number, i: number, j?: number) => void;
  player: (id: string) => { x: number; y: number } | undefined;
  teachStar: () => void;
  toast: (html: string, ms?: number) => void;
  /** A scale was found together (finishes your mission if it's your stop). */
  found: (id: string) => void;
}
let net: Net;
export const initHuntNet = (n: Net) => void (net = n);

interface Together {
  stop: HuntStop;
  buddy: { id: string; name: string };
  /** My choice, waiting for their check. */
  asked: number | null;
  /** My choices that didn't fit their half. */
  wrong: number[];
  /** The order my choices are shown in (shuffled once). */
  order: number[];
  /** A line under my choices (their reaction). */
  react: string;
  iToldOk: boolean;
  theyToldOk: boolean;
  /** Their choice, waiting for my check. */
  heard: number | null;
  myDig: boolean;
  theirDig: boolean;
  dug: boolean;
  body: HTMLElement | null;
  digBody: HTMLElement | null;
  digClose: (() => void) | null;
}
let tog: Together | null = null;
export const inHuntTogether = () => !!tog;
/** The ✕ the two of you are walking to, once both halves are told. */
export const huntTogetherSpot = () => (tog && tog.iToldOk && tog.theyToldOk ? tog.stop.id : null);
const stopNo = (t: Together) => ALL_STOPS.indexOf(t.stop);
const otherTrack = () => (myTrack() === 'en' ? 'th' : 'en');

/** Which stop two buddies should play: mine if I'm on one, else theirs (from their story stage). */
export function huntStopFor(myAt: string | null, theirStage: number | undefined): number | null {
  const mine = ALL_STOPS.findIndex((s) => s.id === myAt);
  if (mine >= 0 && !huntFound(ALL_STOPS[mine].id)) return mine;
  // their stage is 1 + missions done, so they're on mission number `stage` (E-open is 1)
  const m = theirStage ? MISSIONS.en[theirStage - 1] : undefined;
  const at = m?.steps.find((x) => isHuntSpot(x.at))?.at;
  const s = ALL_STOPS.findIndex((x) => x.id === at);
  return s >= 0 ? s : null;
}

/** Starts the stop with a buddy. The leader tells the other one which stop. */
export function startHuntTogether(i: number, buddy: { id: string; name: string }, leader: boolean) {
  const stop = ALL_STOPS[i];
  if (!stop || tog) return;
  if (leader) net.send(buddy.id, START, i);
  tog = { stop, buddy, asked: null, wrong: [], order: shuffle(stop.tell[myTrack()].map((_, k) => k)), react: '', iToldOk: false, theyToldOk: false, heard: null, myDig: false, theirDig: false, dug: false, body: null, digBody: null, digClose: null };
  d.chime();
  openTogether();
}

function togetherHtml(t: Together) {
  const me = own();
  const name = esc(t.buddy.name);
  const right = t.stop.tell[myTrack()][0];
  const learnName = me === 'en' ? { en: 'Thai', th: 'ภาษาไทย' } : { en: 'English', th: 'ภาษาอังกฤษ' };
  const theirHalf = t.stop.half[otherTrack()];
  const both = t.iToldOk && t.theyToldOk;
  const said = t.heard !== null ? t.stop.tell[otherTrack()][t.heard] : null; // in my language
  const mine = t.iToldOk
    ? `<p class="hunt-ok">✅ ${T({ en: `${t.buddy.name} understood your half.`, th: `${t.buddy.name} เข้าใจครึ่งของคุณแล้ว` })}</p>`
    : `<p>${T({ en: `Tell ${t.buddy.name} your key word, “${right.mean}”, in ${learnName.en}:`, th: `บอกคำสำคัญ “${right.mean}” ให้ ${t.buddy.name} ฟังเป็น${learnName.th}:` })}</p>
       <div class="hunt-opts">${t.order
         .map((i) => {
           const o = t.stop.tell[myTrack()][i];
           const cls = t.wrong.includes(i) ? ' wrong' : t.asked === i ? ' asked' : '';
           const off = t.asked !== null || t.wrong.includes(i) ? ' disabled' : '';
           return `<div class="hunt-opt${cls}"><button class="ghost" data-tell="${i}"${off}>${phrase(o)}</button><button class="icon" data-hear="${i}" title="Listen">🔊</button></div>`;
         })
         .join('')}</div>
       ${t.asked !== null ? `<p class="hunt-react">⏳ ${T({ en: `${t.buddy.name} is checking it against their half…`, th: `${t.buddy.name} กำลังเทียบกับครึ่งของเขา…` })}</p>` : t.react ? `<p class="hunt-react">${t.react}</p>` : ''}`;
  const theirs = t.theyToldOk
    ? `<p class="hunt-ok">✅ ${T({ en: `You understood ${t.buddy.name}’s half.`, th: `คุณเข้าใจครึ่งของ ${t.buddy.name} แล้ว` })}</p>`
    : said
      ? `<div class="hunt-judge"><p>🗣️ ${T({ en: `${t.buddy.name} says:`, th: `${t.buddy.name} พูดว่า:` })} <b${thAttr(me)}>${esc(said.learn)}</b></p>
         <p><small>${T({ en: 'Does it fit with your half of the map?', th: 'เข้ากับครึ่งแผนที่ของคุณไหม' })}</small></p>
         <div class="ob-nav"><button class="ghost" data-judge="0">🤔 ${T({ en: 'That doesn’t fit', th: 'ไม่เข้ากันนะ' })}</button><button class="primary" data-judge="1">✅ ${T({ en: 'That fits!', th: 'เข้ากัน!' })}</button></div></div>`
      : `<p class="hunt-wait">⏳ ${T({ en: `Waiting for ${t.buddy.name} to tell you their key word…`, th: `รอ ${t.buddy.name} บอกคำสำคัญของเขา…` })}</p>`;
  return `<div class="hunt-head">🗺️ ${T(huntOf(t.stop).title)} <small>${huntOf(t.stop).stops.indexOf(t.stop) + 1}/${huntOf(t.stop).stops.length} · 🤝 ${name}</small></div>
    <div class="hunt-map">
      <div class="hunt-half mine"><small>${T({ en: 'Your half', th: 'ครึ่งของคุณ' })}</small><p${thAttr(me)}>${esc(t.stop.half[myTrack()][me])}</p></div>
      ${
        t.theyToldOk
          ? `<div class="hunt-half theirs"><small>${T({ en: `${t.buddy.name}’s half`, th: `ครึ่งของ ${t.buddy.name}` })}</small><p lang="en">${esc(theirHalf.en)}</p><p class="hunt-trans" lang="th">${esc(theirHalf.th)}</p></div>`
          : `<div class="hunt-half theirs locked"><small>${T({ en: `${t.buddy.name} has the other half`, th: `${t.buddy.name} ถืออีกครึ่ง` })}</small><p>❓</p></div>`
      }
    </div>
    ${
      both
        ? `<p class="hunt-x">✕ ${T({ en: `Walk to the ✕ together: ${t.stop.place.en}. You both have to dig.`, th: `เดินไปที่ ✕ ด้วยกัน: ${t.stop.place.th} ต้องขุดทั้งคู่นะ` })}</p>
           <div class="ob-nav"><button class="primary" data-go>${T({ en: 'Let’s go!', th: 'ไปกันเลย!' })}</button></div>`
        : `<div class="hunt-tell">${mine}${theirs}</div>`
    }`;
}

function renderTogether() {
  if (tog?.body?.isConnected) tog.body.innerHTML = togetherHtml(tog);
}

function openTogether() {
  const t = tog!;
  const { body, close } = d.openModal(`<div class="npc story hunt hunt-two">${togetherHtml(t)}</div>`, () => {
    // closing before the halves are joined ends it; after, you're on your way to dig
    if (tog === t && !(t.iToldOk && t.theyToldOk)) {
      net.send(t.buddy.id, LEFT, stopNo(t));
      tog = null;
    }
  });
  t.body = body.querySelector<HTMLElement>('.hunt-two') ?? body;
  const modal = document.getElementById('modal');
  if (modal) modal.onclick = null; // only its own buttons close it
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || tog !== t) return;
    if (b.dataset.hear !== undefined) return void d.say(t.stop.tell[myTrack()][Number(b.dataset.hear)]);
    if (b.dataset.go !== undefined) return void close();
    if (b.dataset.tell !== undefined && t.asked === null) {
      const j = Number(b.dataset.tell);
      d.say(t.stop.tell[myTrack()][j]);
      t.asked = j;
      net.send(t.buddy.id, TOLD, stopNo(t), j);
      return renderTogether();
    }
    if (b.dataset.judge !== undefined && t.heard !== null) {
      const ok = b.dataset.judge === '1';
      net.send(t.buddy.id, JUDGE, stopNo(t), ok ? 1 : 0);
      if (ok) {
        t.theyToldOk = true;
        if (t.heard === 0) net.teachStar(); // you checked their word, and it was right
        d.chime();
      }
      t.heard = null;
      renderTogether();
    }
  });
}

/** A hunt message from my buddy. */
export function onHuntMsg(from: string, name: string, msg: { a: number; i: number; j: number }) {
  if (msg.a === START) return void (!tog && startHuntTogether(msg.i, { id: from, name }, false));
  const t = tog;
  if (!t || t.buddy.id !== from || stopNo(t) !== msg.i) return;
  if (msg.a === TOLD) {
    t.heard = msg.j;
    const said = t.stop.tell[otherTrack()][msg.j];
    if (said) speakMine(said.learn); // as if I heard them say it (it's in my language)
    return renderTogether();
  }
  if (msg.a === JUDGE) {
    const j = t.asked;
    t.asked = null;
    if (msg.j === 1) {
      t.iToldOk = true;
      t.react = '';
      if (!st.told.includes(t.stop.id)) st.told.push(t.stop.id), save();
      d.chime();
    } else if (j !== null) {
      // it didn't fit their half: their reaction, and try another word
      if (!t.wrong.includes(j)) t.wrong.push(j);
      const react = t.stop.tell[myTrack()][j]?.react;
      t.react = `🤔 ${T({ en: `${t.buddy.name}: “That doesn’t fit my half.”`, th: `${t.buddy.name}: “ไม่เข้ากับครึ่งของฉันเลย”` })}${react ? `<br/>🐦 ${T(react)}` : ''}`;
    }
    return renderTogether();
  }
  if (msg.a === DIG) {
    t.theirDig = true;
    if (t.myDig) return dugTogether(t);
    if (t.digBody?.isConnected) return renderDig(t);
    return net.toast(`⛏️ ${T({ en: `${t.buddy.name} is digging at the ✕! Go and dig too.`, th: `${t.buddy.name} กำลังขุดที่ ✕! ไปขุดด้วยกัน` })}`, 6000);
  }
  if (msg.a === LEFT) huntBuddyLeft(from);
}
let speakMine: (text: string) => void = () => {};
export const setSpeakMine = (f: (text: string) => void) => void (speakMine = f);

/** My buddy left (closed the hunt card, or left town). */
export function huntBuddyLeft(id: string) {
  const t = tog;
  if (!t || t.buddy.id !== id || t.dug) return;
  tog = null;
  if (t.body?.isConnected || t.digBody?.isConnected) document.querySelector<HTMLButtonElement>('#modal .x')?.click();
  net.toast(`👋 ${T({ en: `${t.buddy.name} left the hunt. You can still go on with Khun Thong.`, th: `${t.buddy.name} ออกจากการล่าสมบัติแล้ว ยังเล่นต่อกับขุนทองได้นะ` })}`, 6000);
}

// ---------- digging for two ----------

function digHtml(t: Together) {
  const word = DIG_WORD[myTrack()];
  const status = t.dug
    ? ''
    : t.myDig
      ? `<p class="hunt-wait">⏳ ${T({ en: `Waiting for ${t.buddy.name} to dig too…`, th: `รอ ${t.buddy.name} ขุดด้วยกัน…` })}</p>`
      : t.theirDig
        ? `<p class="hunt-ok">⛏️ ${T({ en: `${t.buddy.name} is digging! Your turn.`, th: `${t.buddy.name} กำลังขุด! ตาคุณแล้ว` })}</p>`
        : '';
  const hunt = huntOf(t.stop);
  const count = foundIn(hunt);
  const found = t.dug
    ? `<div class="hunt-find"><div class="hunt-scale">✨<span>${t.stop.icon}</span>✨</div>
        <p><b>${T({ en: `You and ${t.buddy.name} found the ${t.stop.piece.en}!`, th: `คุณกับ ${t.buddy.name} เจอ${t.stop.piece.th}แล้ว!` })}</b> ${count}/${hunt.stops.length}</p>
        ${count >= hunt.stops.length ? `<p>${hunt.icon} ${T(hunt.finale)}</p>` : ''}</div>
       <div class="ob-nav"><button class="primary" data-go>${T({ en: 'Keep going', th: 'ไปต่อ' })}</button></div>`
    : '';
  return `<div class="hunt-head">⛏️ ${T(t.stop.place)} <small>· 🤝 ${esc(t.buddy.name)}</small></div>
    <p>${T(t.stop.before ?? { en: 'Both of you say the dig word, and dig:', th: 'พูดคำว่าขุดทั้งคู่ แล้วขุดเลย:' })}</p>
    <div class="hunt-opt"><button class="primary hunt-digbtn${t.myDig && !t.dug ? ' digging' : ''}" data-dig${t.myDig ? ' disabled' : ''}>⛏️ ${phrase(word, true)}</button><button class="icon" data-hear title="Listen">🔊</button></div>
    ${status}${t.react ? `<p class="hunt-react">${t.react}</p>` : ''}${found}`;
}
function renderDig(t: Together) {
  if (t.digBody?.isConnected) t.digBody.innerHTML = digHtml(t);
}

/** At the ✕ with your buddy. Resolves true once the scale is found. */
export function digTogether(): Promise<boolean> {
  const t = tog;
  if (!t) return Promise.resolve(false);
  t.react = '';
  return new Promise((done) => {
    const { body, close } = d.openModal(`<div class="npc story hunt hunt-dig hunt-two">${digHtml(t)}</div>`, () => {
      t.digBody = null;
      if (t.dug) tog = null;
      done(t.dug);
    });
    t.digBody = body.querySelector<HTMLElement>('.hunt-two') ?? body;
    t.digClose = close;
    body.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      const word = DIG_WORD[myTrack()];
      if (b.dataset.hear !== undefined) return void d.say(word);
      if (b.dataset.go !== undefined) return void close();
      if (b.dataset.dig === undefined || t.myDig || tog !== t) return;
      // you both have to be at the ✕
      const p = net.player(t.buddy.id);
      const spot = { x: t.stop.tile[0] * 16 + 8, y: t.stop.tile[1] * 16 + 8 };
      if (!p || Math.hypot(p.x - spot.x, p.y - spot.y) > 48) {
        t.react = `🐦 ${T({ en: `${t.buddy.name} isn’t at the ✕ yet. Wait for them, or wave them over.`, th: `${t.buddy.name} ยังไม่มาถึง ✕ เลย รอหน่อย หรือโบกมือเรียกมา` })}`;
        return renderDig(t);
      }
      t.react = '';
      t.myDig = true;
      d.say(word);
      net.send(t.buddy.id, DIG, stopNo(t));
      if (t.theirDig) return dugTogether(t);
      renderDig(t);
    });
  });
}

function dugTogether(t: Together) {
  if (t.dug) return;
  t.dug = true;
  if (!st.told.includes(t.stop.id)) st.told.push(t.stop.id);
  if (!st.found.includes(t.stop.id)) st.found.push(t.stop.id), d.earn();
  save();
  setTimeout(() => {
    d.fanfare();
    renderDig(t);
    if (!t.digBody?.isConnected) tog = null;
    net.found(t.stop.id);
  }, 700);
}
