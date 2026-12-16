// The fresh town's screens: the setup, the journey card with the three lanterns, the lessons
// (told in the town: a slim panel at the bottom, the town still on screen), the phrase wheel,
// the notebook and Khun Thong's tips.
//
// A lesson follows Thai Talk Breaks' order (docs/curriculum.md §2): the scene → the lesson
// card → a quick check → do it in the town → How it works → the fog clears.

import { ev, type FreshScene } from './scene';
import { LESSONS, PHRASES, WORDS, NUMBERS, THINGS, AGAIN, PEOPLE, personById, type Lesson, type Exchange, type Phrase, type Word, type Bi, type G } from './data';
import { S, save, learn, isLearned, reviewed, dueIds, own, show, say, learningThai, type Save, type Look } from './lang';
import { drawChar, birdDataUrl } from '../art';
import type { Sound } from '../sound';
import { esc } from '../util';

const $ = (id: string) => document.getElementById(id)!;
/** A line in the player's own language. */
const T = (en: string, th: string) => (learningThai() ? en : th);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const shuffle = <X>(a: X[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

let scene: FreshScene;
let sound: Sound;
let busy = false;
let chosen: string | null = null; // the lesson you picked from the "or" list

// ---------- Setup ----------

const randLook = (): Look => ({
  skin: Math.floor(Math.random() * 8),
  hair: Math.floor(Math.random() * 8),
  hairColor: Math.floor(Math.random() * 9),
  outfit: Math.floor(Math.random() * 9),
  style: Math.floor(Math.random() * 5),
  eyes: Math.floor(Math.random() * 4),
  brows: Math.floor(Math.random() * 4),
});

function drawLook(cv: HTMLCanvasElement, look: Look) {
  const c = cv.getContext('2d')!;
  c.clearRect(0, 0, cv.width, cv.height);
  drawChar(c, 0, 0, 3, 0, look);
}

/** The first screen: which language you're learning, your name, your voice, what you know. */
export function setup(): Promise<Save> {
  const root = $('setup');
  root.hidden = false;
  let look = randLook();
  root.innerHTML = `
    <div class="setup-card">
      <h1>A new town <small lang="th">เมืองใหม่</small></h1>
      <p class="sub">Every word you learn clears the fog. <span lang="th">ทุกคำที่เรียน หมอกจะจางลง</span></p>
      <div class="pick two" id="trackPick">
        <button data-track="th"><b>I speak English</b><span>I'm learning Thai</span><em>🇹🇭</em></button>
        <button data-track="en"><b lang="th">ฉันพูดภาษาไทย</b><span lang="th">อยากเรียนภาษาอังกฤษ</span><em>🇬🇧</em></button>
      </div>
      <div id="more" hidden>
        <div class="who">
          <canvas id="lookCv" width="16" height="24"></canvas>
          <button id="reroll" title="another look">🎲</button>
          <input id="nameIn" maxlength="14" autocomplete="off" />
        </div>
        <p class="q" id="voiceQ"></p>
        <div class="pick two small" id="voicePick"></div>
        <p class="q" id="knowQ"></p>
        <div class="pick two small" id="knowPick"></div>
        <button class="go" id="goBtn" disabled></button>
      </div>
    </div>`;
  const cv = $('lookCv') as HTMLCanvasElement;
  drawLook(cv, look);
  $('reroll').onclick = () => drawLook(cv, (look = randLook()));
  let track: 'th' | 'en' | null = null;
  let g: G | null = null;
  let know: 'new' | 'some' | null = null;
  const L = (en: string, th: string) => (track === 'th' ? en : th);
  const check = () => (($('goBtn') as HTMLButtonElement).disabled = !(track && g && know && ($('nameIn') as HTMLInputElement).value.trim()));
  const pick = (box: string, btn: HTMLElement) => {
    for (const b of $(box).querySelectorAll('button')) b.classList.toggle('on', b === btn);
  };
  return new Promise((resolve) => {
    $('trackPick').onclick = (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      track = b.dataset.track as 'th' | 'en';
      pick('trackPick', b);
      $('more').hidden = false;
      ($('nameIn') as HTMLInputElement).placeholder = L('Your name', 'ชื่อของคุณ');
      $('voiceQ').textContent = L('Your voice (for the polite ending)', 'เสียงของคุณ (ใช้กับ ครับ / ค่ะ)');
      $('voicePick').innerHTML = `<button data-g="m">${L("Man's voice · khráp", 'เสียงผู้ชาย')}</button><button data-g="f">${L("Woman's voice · khâ", 'เสียงผู้หญิง')}</button>`;
      $('knowQ').textContent = L('How much Thai do you know?', 'รู้ภาษาอังกฤษแค่ไหน');
      $('knowPick').innerHTML = `<button data-k="new">${L("🌱 I'm new", '🌱 เพิ่งเริ่ม')}</button><button data-k="some">${L('🙂 A few words', '🙂 รู้บ้างนิดหน่อย')}</button>`;
      $('goBtn').textContent = L('Step off the ferry ⛴️', 'ลงจากเรือ ⛴️');
      g = null;
      know = null;
      check();
    };
    $('voicePick').onclick = (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      g = b.dataset.g as G;
      pick('voicePick', b);
      check();
    };
    $('knowPick').onclick = (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      know = b.dataset.k as 'new' | 'some';
      pick('knowPick', b);
      check();
    };
    $('nameIn').oninput = check;
    $('goBtn').onclick = () => {
      root.hidden = true;
      resolve({ v: 1, track: track!, g: g!, name: ($('nameIn') as HTMLInputElement).value.trim(), look, know: know!, done: [], learned: {}, noticed: [] });
    };
  });
}

// ---------- The town UI ----------

export function initUI(s: FreshScene, snd: Sound) {
  scene = s;
  sound = snd;
  scene.sound2 = snd;
  $('thongImg').setAttribute('src', birdDataUrl(3));
  $('btnSay').onclick = () => openWheel();
  $('btnBook').onclick = () => openNotebook();
  $('btnHelp').onclick = () => howToPlay();
  $('btnMusic').onclick = () => {
    sound.setMusic(!sound.musicOn, 0.3);
    $('btnMusic').textContent = sound.musicOn ? '🔈' : '🔇';
  };
  sound.setMusic(true, 0.3);
  $('btnSay').title = T('Say something (phrase wheel)', 'พูด (วงล้อประโยค)');
  $('btnBook').title = T('Notebook', 'สมุดบันทึก');
  $('btnHelp').title = T('How to play', 'วิธีเล่น');
  document.addEventListener('click', onSayButton);

  ev.on('talk', (id: string) => void talk(id));
  ev.on('tapWord', (id: string) => tapWord(id));
  let gateAt = 0;
  ev.on('gate', () => {
    if (Date.now() - gateAt < 8000) return;
    gateAt = Date.now();
    const left = LESSONS.length - S!.done.length;
    thong(
      left
        ? T(`The road north is still fog. Ring 2 clears when you finish Ring 1 (${left} lessons left).`, `ทางเหนือยังเป็นหมอก วงที่ 2 จะเปิดเมื่อเรียนวงที่ 1 จบ (เหลืออีก ${left} บท)`)
        : T('The fog up north is thinning… Ring 2 is being built. Come back soon!', 'หมอกทางเหนือเริ่มจางแล้ว… วงที่ 2 กำลังสร้าง แล้วกลับมาใหม่นะ!'),
    );
  });
  setInterval(refresh, 15_000);
  refresh();
  if (!S!.seenHelp) {
    S!.seenHelp = true;
    save();
    void arrival();
  }
}

/** A delegated 🔊: any button with data-say="p:id[:g]" or "w:id" says it. */
function onSayButton(e: MouseEvent) {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-say]');
  if (!b) return;
  const [kind, id, g] = b.dataset.say!.split(':');
  const item = kind === 'p' ? PHRASES[id] : WORDS[id];
  if (item) say(item, (g as G) || S!.g, g ? personName(b.dataset.who) : undefined);
}
const personName = (id?: string) => (id ? PEOPLE.find((p) => p.id === id)?.name : undefined);

// ---------- Khun Thong ----------

let thongT = 0;
export function thong(text: string, ms = 6500) {
  const box = $('thong');
  $('thongText').textContent = text;
  box.hidden = false;
  box.classList.remove('pop');
  void box.offsetWidth;
  box.classList.add('pop');
  clearTimeout(thongT);
  thongT = window.setTimeout(() => (box.hidden = true), ms);
}

// ---------- The bottom panel ----------

function panel(html: string) {
  const p = $('panel');
  p.innerHTML = html;
  p.hidden = false;
  return p;
}
function closePanel() {
  $('panel').hidden = true;
}
/** Waits for a click on any [data-act] in the panel; resolves with its value. */
function act(): Promise<string> {
  return new Promise((resolve) => {
    const p = $('panel');
    const h = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
      if (!b || (b as HTMLButtonElement).disabled) return;
      p.removeEventListener('click', h);
      sound.blip();
      resolve(b.dataset.act!);
    };
    p.addEventListener('click', h);
  });
}
const head = (who: string, extra = '') => {
  const p = personById(who);
  return `<div class="ph"><b>${esc(own(p.name))}</b>${extra}</div>`;
};
const sayBtn = (kind: 'p' | 'w', id: string, g?: G, who?: string) => `<button class="say" data-say="${kind}:${id}${g ? ':' + g : ''}" ${who ? `data-who="${who}"` : ''} title="🔊">🔊</button>`;

/** A person says a phrase: bubble over them, their voice, and the line in the panel. */
function npcSays(who: string, id: string) {
  const p = personById(who);
  const ph = PHRASES[id];
  const s = show(ph, p.g, p.name);
  scene.face(who);
  scene.bubble(who, s.short, 6000);
  say(ph, p.g, p.name);
  return `<div class="line them">${s.html}<div class="mean">${esc(s.mean)}</div>${sayBtn('p', id, p.g, who)}</div>`;
}
function meSays(id: string) {
  const ph = PHRASES[id];
  const s = show(ph);
  scene.bubble('me', s.short, 4500);
  say(ph);
}

// ---------- Lanterns and the journey card ----------

const isDone = (id: string) => S!.done.includes(id);
const openLessons = () => LESSONS.filter((l) => !isDone(l.id) && l.builds.every(isDone));

interface Errand {
  id: string; // the learned item being reviewed
  who: string;
  kind: 'talk' | 'count' | 'name';
  ex?: Exchange;
}
let errand: Errand | null = null;

function makeErrand(busyPeople: Set<string>): Errand | null {
  const due = dueIds().sort((a, b) => S!.learned[a].due - S!.learned[b].due);
  const free = PEOPLE.map((p) => p.id).filter((id) => !busyPeople.has(id));
  if (!free.length) return null;
  for (const id of due) {
    const who = free[[...id].reduce((h, c) => h + c.charCodeAt(0), 0) % free.length];
    const lessonEx = AGAIN.find((x) => x.you === id);
    if (lessonEx) {
      // the lesson's own line ("She asks how you are") was written for that lesson's person
      const p = personById(who);
      const ex: Exchange = { ...lessonEx, cue: { en: `${p.name.en} stops to chat. Answer them.`, th: `${p.name.th}แวะมาคุยด้วย ลองตอบดู` } };
      return { id, who, kind: 'talk', ex };
    }
    if (/^n\d+$/.test(id)) return { id, who, kind: 'count' };
    if (THINGS.some((t) => t.id === id)) return { id, who, kind: 'name' };
  }
  return null;
}

function compass(dx: number, dy: number) {
  const a = (Math.atan2(-dy, dx) * 180) / Math.PI;
  const i = ((Math.round(a / 45) % 8) + 8) % 8;
  const EN = ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'];
  const TH = ['ตะวันออก', 'ตะวันออกเฉียงเหนือ', 'เหนือ', 'ตะวันตกเฉียงเหนือ', 'ตะวันตก', 'ตะวันตกเฉียงใต้', 'ใต้', 'ตะวันออกเฉียงใต้'];
  return T(EN[i], 'ทิศ' + TH[i]);
}
function whereIs(who: string) {
  const a = scene.mePos();
  const b = scene.personPos(who);
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return d < 40 ? T('right here', 'อยู่ตรงนี้') : `${compass(b.x - a.x, b.y - a.y)} · ${Math.round(d / 16)} m`;
}

export function refresh() {
  if (!scene || !S) return;
  const open = openLessons();
  const bright = open.find((l) => l.id === chosen) ?? open[0];
  const shown = bright ? [bright, ...open.filter((l) => l !== bright)].slice(0, 3) : [];
  const busyPeople = new Set(shown.map((l) => l.who));
  errand = errand && dueIds().includes(errand.id) ? errand : makeErrand(busyPeople);
  const list: { who: string; kind: 'new' | 'new2' | 'again' }[] = shown.map((l, i) => ({ who: l.who, kind: i === 0 ? 'new' : 'new2' }));
  if (errand) list.push({ who: errand.who, kind: 'again' });
  scene.setLanterns(list);

  const done = S.done.length;
  const nextDue = Object.values(S.learned).reduce((m, e) => Math.min(m, e.due), Infinity);
  const mins = Math.max(1, Math.ceil((nextDue - Date.now()) / 60000));
  $('hud').innerHTML = `
    <div class="ring">${T('Ring 1 · Newcomer', 'วงที่ 1 · คนมาใหม่')} <span>${done}/${LESSONS.length}</span></div>
    ${
      bright
        ? `<button class="lan new" data-go="${bright.who}"><i>🔴</i><span><b>${bright.emoji} ${esc(own(bright.title))}</b><small>${esc(own(personById(bright.who).name))} · ${whereIs(bright.who)}</small></span></button>`
        : `<div class="lan done"><i>🎉</i><span><b>${T('Ring 1 done!', 'จบวงที่ 1 แล้ว!')}</b><small>${T('Ring 2 opens soon.', 'วงที่ 2 กำลังจะเปิด')}</small></span></div>`
    }
    ${shown.length > 1 ? `<div class="or">${T('or', 'หรือ')} ${shown.slice(1).map((l) => `<button data-pick="${l.id}">${l.emoji} ${esc(own(l.title))}</button>`).join('')}</div>` : ''}
    ${
      errand
        ? `<button class="lan again" data-go="${errand.who}"><i>🟡</i><span><b>${T('Again', 'ทวน')}: ${esc(own(personById(errand.who).name))}</b><small>${T('needs a hand', 'ต้องการความช่วยเหลือ')} · ${whereIs(errand.who)}</small></span></button>`
        : `<div class="lan again off"><i>🟡</i><span><b>${T('Again', 'ทวน')}</b><small>${nextDue < Infinity ? T(`next in ${mins} min`, `อีก ${mins} นาที`) : T('after your first lesson', 'หลังบทเรียนแรก')}</small></span></div>`
    }
    <div class="lan off"><i>🔵</i><span><b>${T('Together', 'ด้วยกัน')}</b><small>${T('when players from the other gate are in town', 'เมื่อผู้เล่นจากอีกประตูมาในเมือง')}</small></span></div>`;
  $('hud').onclick = (e) => {
    const t = e.target as HTMLElement;
    const pickB = t.closest<HTMLElement>('[data-pick]');
    if (pickB) {
      chosen = pickB.dataset.pick!;
      sound.blip();
      return refresh();
    }
    const go = t.closest<HTMLElement>('[data-go]');
    if (go && !busy) {
      const p = scene.personPos(go.dataset.go!);
      scene.walkTo(p.x, p.y + 12, go.dataset.go!);
    }
  };
}

// ---------- Talking to people ----------

async function talk(who: string) {
  if (busy) return;
  const lesson = openLessons().find((l) => l.who === who);
  if (lesson) return runLesson(lesson);
  if (errand && errand.who === who) return runErrand(errand);
  // just saying hi: they greet you, and you can answer with your phrase wheel
  const p = personById(who);
  scene.face(who);
  const ph = PHRASES[p.idle];
  scene.bubble(who, show(ph, p.g, p.name).short);
  say(ph, p.g, p.name);
  const done = LESSONS.find((l) => l.who === who && isDone(l.id));
  if (!done && !lesson) {
    const l = LESSONS.find((x) => x.who === who)!;
    thong(T(`${p.name.en} will teach you “${l.title.en}” later. First: ${l.builds.map((b) => LESSONS.find((x) => x.id === b)!.title.en).join(', ')}.`, `${p.name.th} จะสอน "${l.title.th}" ทีหลัง ต้องเรียน ${l.builds.map((b) => LESSONS.find((x) => x.id === b)!.title.th).join(', ')} ก่อน`));
  } else thong(T('Say something back with 💬.', 'พูดตอบด้วยปุ่ม 💬'), 3500);
}

/** What a townsperson answers when you say something to them outside a lesson. */
const REPLY: Record<string, string> = { hello: 'hello', howru: 'fine', thanks: 'welcome', sorry: 'itsok', yourname: 'myname', nice: 'nice', dontget: 'itsok', fine: 'thanks' };

function tapWord(id: string) {
  const w = WORDS[id];
  scene.peek(id);
  say(w);
  if (isLearned(id)) return;
  if (!S!.noticed.includes(id)) {
    S!.noticed.push(id);
    save();
  }
  const l = LESSONS.find((x) => x.words.includes(id));
  const s = show(w);
  thong(T(`“${s.short}” means ${s.mean}. Learn it with ${l ? personById(l.who).name.en : 'someone'} and the fog clears for good.`, `"${s.short}" แปลว่า ${s.mean} เรียนกับ${l ? personById(l.who).name.th : 'คนในเมือง'} แล้วหมอกจะหายถาวร`));
}

// ---------- A lesson ----------

async function runLesson(l: Lesson) {
  busy = true;
  scene.frozen = true;
  scene.lift(true);
  scene.face(l.who);
  const first = l.phrases[0] ?? (l.task.kind === 'talk' ? l.task.steps[0].they : '');
  panel(`${head(l.who, ` · <span class="tag">${l.emoji} ${esc(own(l.title))}</span>`)}
    <p class="scene">${esc(own(l.scene))}</p>
    ${first && PHRASES[first] ? npcSays(l.who, first) : ''}
    <div class="btns">
      <button data-act="card" class="main">${T('Teach me ▶', 'สอนเลย ▶')}</button>
      <button data-act="test">${T('⚡ I know this: test me', '⚡ รู้แล้ว ทดสอบเลย')}</button>
      <button data-act="later" class="ghost">${T('Not now', 'ไว้ก่อน')}</button>
    </div>`);
  const a = await act();
  if (a === 'later') return endLesson();
  if (a === 'card') {
    panel(card(l));
    const auto = l.phrases[0] ? PHRASES[l.phrases[0]] : WORDS[l.words[0]];
    say(auto);
    await act();
  }
  await quickCheck(l);
  await doIt(l);
  panel(`<div class="ph"><b>📒 ${T('How it works', 'หลักการ')}</b> · <span class="tag">${l.emoji} ${esc(own(l.title))}</span></div>
    <p class="how">${esc(own(l.how[S!.track])).replace(/\n/g, '<br>')}</p>
    <div class="btns"><button data-act="ok" class="main">${T('Got it ✓', 'เข้าใจแล้ว ✓')}</button></div>`);
  await act();
  // done: everything learned, and the fog clears
  for (const id of [...l.phrases, ...l.words]) learn(id);
  S!.done.push(l.id);
  if (chosen === l.id) chosen = null;
  save();
  closePanel();
  scene.follow();
  scene.frozen = false;
  sound.fanfare();
  const cleared = scene.clearFog(l.words);
  const np = new Set(l.phrases.map((id) => show(PHRASES[id]).text)).size;
  thong(
    T(
      `✨ Lesson done: ${l.title.en}! ${np ? `${np} new phrase${np > 1 ? 's' : ''} on your 💬 wheel. ` : ''}${cleared ? `${cleared} sign${cleared > 1 ? 's' : ''} came clear in town.` : ''} Follow the next 🔴 lantern.`,
      `✨ จบบท ${l.title.th}! ${np ? `ได้ ${np} ประโยคใหม่ในวงล้อ 💬 ` : ''}${cleared ? `ป้ายในเมืองชัดขึ้น ${cleared} ป้าย ` : ''}ไปตามโคม 🔴 ต่อเลย`,
    ),
    8000,
  );
  busy = false;
  refresh();
}

function endLesson() {
  closePanel();
  scene.clearProps();
  scene.follow();
  scene.frozen = false;
  busy = false;
}

/** The lesson card: what you'll say, word by word, and a tip. */
function card(l: Lesson) {
  const tr = S!.track;
  const rows = l.phrases
    .filter((id, i, a) => a.findIndex((x) => show(PHRASES[x]).text === show(PHRASES[id]).text) === i || !learningThai())
    .map((id) => {
      const s = show(PHRASES[id]);
      return `<div class="line">${s.html}<div class="mean">${esc(s.mean)}</div>${sayBtn('p', id)}</div>`;
    })
    .join('');
  const words = l.words.filter((id) => !(l.id === 'numbers' && (id === 'coconut' || id === 'tree')));
  const grid = words.length
    ? `<div class="grid ${l.id === 'numbers' ? 'nums' : ''}">${words
        .map((id) => {
          const w = WORDS[id];
          const s = show(w);
          return `<button class="tile" data-say="w:${id}"><em>${w.emoji}</em><b>${esc(s.short)}</b><small lang="th">${esc(learningThai() ? `${w.th} · ${s.mean}` : s.mean)}</small></button>`;
        })
        .join('')}</div>`
    : '';
  const parts = l.parts[tr].length
    ? `<div class="parts"><b>🧩 ${T('Word by word', 'ทีละคำ')}</b>${l.parts[tr].map(([k, v]) => `<div><code>${esc(k)}</code> ${esc(own(v))}</div>`).join('')}</div>`
    : '';
  const extra = l.id === 'numbers' ? `<div class="parts"><b>🥥</b> ${show(WORDS.coconut).html} <span class="mean">${esc(show(WORDS.coconut).mean)}</span></div>` : '';
  return `<div class="ph"><b>${l.emoji} ${esc(own(l.title))}</b><span class="goal">🎯 ${esc(own(l.goal))}</span></div>
    <div class="card">${rows}${grid}${extra}${parts}<div class="tip">💡 ${esc(own(l.tip[tr]))}</div></div>
    <div class="btns"><button data-act="next" class="main">${T('Ready ▶', 'พร้อมแล้ว ▶')}</button></div>`;
}

const RIGHT = () => shuffle([T('✅ Right!', '✅ ถูกต้อง!'), T('✅ gèng mâak! (so clever!)', '✅ Great job!'), T('✅ Nailed it!', '✅ เก่งมาก!')])[0];
const WRONG = () =>
  shuffle([T('Not quite. Close, but no sticky rice 🍚', 'ยังไม่ใช่ เกือบแล้ว 🍚'), T('Almost! Try another one.', 'เกือบแล้ว! ลองอันอื่นดู'), T('Oops, not that one. Mistakes are how you learn 🐉', 'อุ๊ย ไม่ใช่อันนี้ ผิดคือจุดเริ่มต้นของถูก 🐉')])[0];

/** Quick check: what does it mean? (one question, two for numbers) */
async function quickCheck(l: Lesson) {
  const items: (Phrase | Word)[] =
    l.id === 'numbers' ? shuffle(NUMBERS).slice(0, 2) : l.id === 'whatis' ? [PHRASES.whatis] : [PHRASES[shuffle(l.phrases)[0]]];
  for (const it of items) {
    const s = show(it);
    const pool = l.id === 'numbers' ? NUMBERS : [...Object.values(PHRASES).filter((p) => p.id !== 'fast')];
    const others = shuffle(pool.filter((x) => show(x).mean !== s.mean)).slice(0, 2);
    const opts = shuffle([it, ...others]);
    panel(`<div class="ph"><b>🤔 ${T('Quick check', 'เช็กเร็ว')}</b></div>
      <div class="line big">${s.html}${sayBtn(PHRASES[it.id] ? 'p' : 'w', it.id)}</div>
      <p class="q">${T('What does it mean?', 'แปลว่าอะไร')}</p>
      <div class="opts">${opts.map((o) => `<button data-act="${o.id}">${esc(show(o).mean)}</button>`).join('')}</div>
      <p class="fb" id="fb"></p>`);
    say(it);
    const a = await act();
    if (a === it.id) {
      sound.coin();
      $('fb').textContent = RIGHT();
    } else {
      $('fb').innerHTML = `${esc(T('Not quite!', 'ยังไม่ใช่!'))} <b>${esc(s.short)}</b> = ${esc(s.mean.replace(/[.!?]$/, ''))}. ${esc(T("No worries, it'll come back soon 😉", 'ไม่เป็นไร เดี๋ยวจะถามอีกนะ 😉'))}`;
    }
    for (const b of $('panel').querySelectorAll<HTMLButtonElement>('.opts button')) {
      b.disabled = true;
      if (b.dataset.act === it.id) b.classList.add('right');
    }
    await wait(a === it.id ? 1100 : 2600);
  }
}

/** Do it in the town: talk, count, or name things. Returns whether it all went right first time. */
async function doIt(l: Lesson): Promise<boolean> {
  const t = l.task;
  let clean = true;
  if (t.kind === 'talk') {
    const pool = [...new Set([...Object.keys(PHRASES).filter((id) => isLearned(id)), ...l.phrases])].filter((id) => id !== 'fast' && id !== 'drink' && id !== 'hot' && id !== 'howmany' && id !== 'newhere');
    for (const ex of t.steps) clean = (await exchange(l.who, ex, pool)) && clean;
  } else if (t.kind === 'count') {
    for (const n of t.counts) clean = (await count(l.who, n)) && clean;
    scene.clearProps();
  } else {
    for (const id of t.things) clean = (await nameIt(l.who, id)) && clean;
    scene.clearProps();
  }
  return clean;
}

/** One exchange: they say something (or something happens), and you answer from your wheel. */
async function exchange(who: string, ex: Exchange, poolIds: string[]): Promise<boolean> {
  const seen = new Set<string>();
  const pool = poolIds.filter((id) => {
    const k = show(PHRASES[id]).text;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const rightText = show(PHRASES[ex.you]).text;
  panel(`${head(who, ` · <span class="tag">🎬 ${T('Your turn', 'ตาคุณ')}</span>`)}
    <p class="scene">${esc(own(ex.cue))}</p>
    ${ex.they ? npcSays(who, ex.they) : ''}
    <p class="q">💬 ${T('Answer with your phrase wheel:', 'ตอบด้วยวงล้อประโยค:')}</p>
    <div class="wheel">${shuffle(pool)
      .map((id) => `<button data-act="${id}">${esc(show(PHRASES[id]).short)}</button>`)
      .join('')}</div>
    <div class="btns"><button data-act="hint" class="ghost">💡 ${T('Hint', 'ใบ้')}</button></div>
    <p class="fb" id="fb"></p>`);
  let first = true;
  for (;;) {
    const a = await act();
    if (a === 'hint') {
      first = false;
      for (const b of $('panel').querySelectorAll<HTMLElement>('.wheel button')) if (show(PHRASES[b.dataset.act!]).text === rightText) b.classList.add('glow');
      $('fb').textContent = T(`It means: ${PHRASES[ex.you].en}`, `แปลว่า: ${show(PHRASES[ex.you]).mean}`);
      continue;
    }
    if (show(PHRASES[a]).text === rightText) {
      meSays(a);
      sound.coin();
      $('fb').textContent = RIGHT();
      for (const b of $('panel').querySelectorAll<HTMLButtonElement>('.wheel button')) b.disabled = true;
      await wait(1800);
      return first;
    }
    first = false;
    sound.pop();
    meSays(a);
    $('fb').textContent = WRONG();
  }
}

async function count(who: string, n: number): Promise<boolean> {
  if (who === 'mon') scene.dropCoconuts(n);
  else scene.showThing(who, '🍊'.repeat(Math.min(n, 5)) + (n > 5 ? '\n' + '🍊'.repeat(n - 5) : ''));
  await wait(who === 'mon' ? 900 + n * 180 : 300);
  const nums = shuffle(NUMBERS.filter((x) => x.id !== `n${n}`)).slice(0, 2);
  const opts = shuffle([WORDS[`n${n}`], ...nums]);
  panel(`${head(who, ` · <span class="tag">🥥 ${T('Count!', 'นับ!')}</span>`)}
    ${npcSays(who, 'howmany')}
    <div class="opts nums">${opts.map((o) => `<button data-act="${o.id}">${esc(show(o).short)}</button>`).join('')}</div>
    <p class="fb" id="fb"></p>`);
  let first = true;
  for (;;) {
    const a = await act();
    if (a === `n${n}`) {
      say(WORDS[a]);
      scene.bubble('me', show(WORDS[a]).short);
      sound.coin();
      $('fb').textContent = RIGHT();
      await wait(1500);
      return first;
    }
    first = false;
    say(WORDS[a]);
    $('fb').textContent = T(`That’s ${show(WORDS[a]).mean}. Count again!`, `นั่นคือ ${show(WORDS[a]).mean} นับใหม่อีกที!`);
  }
}

async function nameIt(who: string, id: string): Promise<boolean> {
  const w = WORDS[id];
  scene.showThing(who, w.emoji);
  const others = shuffle(THINGS.filter((x) => x.id !== id)).slice(0, 2);
  const opts = shuffle([w, ...others]);
  panel(`${head(who, ` · <span class="tag">❓ ${T('What is this?', 'นี่คืออะไร')}</span>`)}
    ${npcSays(who, 'whatis')}
    <div class="opts">${opts.map((o) => `<button data-act="${o.id}"><em>${o.emoji}</em> ${esc(show(o).short)}</button>`).join('')}</div>
    <p class="fb" id="fb"></p>`);
  let first = true;
  for (;;) {
    const a = await act();
    if (a === id) {
      say(w);
      scene.bubble('me', show(w).short);
      sound.coin();
      $('fb').textContent = RIGHT();
      await wait(1500);
      return first;
    }
    first = false;
    say(WORDS[a]);
    $('fb').textContent = T(`That’s ${show(WORDS[a]).mean}. Look again!`, `นั่นคือ ${show(WORDS[a]).mean} ดูอีกที!`);
  }
}

// ---------- 🟡 Again: an old word, a new place ----------

async function runErrand(e: Errand) {
  busy = true;
  scene.frozen = true;
  scene.lift(true);
  scene.face(e.who);
  let right = true;
  if (e.kind === 'talk') {
    const pool = Object.keys(PHRASES).filter((id) => isLearned(id));
    right = await exchange(e.who, e.ex!, pool);
  } else if (e.kind === 'count') right = await count(e.who, Number(e.id.slice(1)));
  else right = await nameIt(e.who, e.id);
  scene.clearProps();
  reviewed(e.id, right);
  errand = null;
  endLesson();
  thong(
    right
      ? T('🟡 Remembered! It’ll come back in a while, so it sticks for good.', '🟡 จำได้! เดี๋ยวจะกลับมาถามอีกทีให้จำติดแน่น')
      : T('🟡 Good try! It’ll come back soon, so you can get it next time.', '🟡 ลองดีแล้ว! เดี๋ยวจะกลับมาให้ลองอีก'),
  );
  refresh();
}

// ---------- 💬 The phrase wheel ----------

function openWheel() {
  if (busy) return thong(T('Answer in the panel below 👇', 'ตอบในกล่องด้านล่าง 👇'), 2500);
  const ids = Object.keys(PHRASES).filter((id) => isLearned(id));
  const seen = new Set<string>();
  const uniq = ids.filter((id) => {
    const k = show(PHRASES[id]).text;
    return !seen.has(k) && !!seen.add(k);
  });
  const box = $('wheel');
  box.innerHTML = uniq.length
    ? `<div class="wh">${T('Say…', 'พูดว่า…')}</div><div class="wheel">${uniq.map((id) => `<button data-id="${id}">${esc(show(PHRASES[id]).short)}<small>${esc(show(PHRASES[id]).mean)}</small></button>`).join('')}</div>`
    : `<div class="wh">${T('Your wheel is empty. Learn your first phrase with Ploy at the dock!', 'วงล้อยังว่าง ไปเรียนประโยคแรกกับพลอยที่ท่าเรือก่อนนะ!')}</div>`;
  box.hidden = !box.hidden;
  box.onclick = (ev2) => {
    const b = (ev2.target as HTMLElement).closest<HTMLElement>('[data-id]');
    if (!b) return;
    box.hidden = true;
    const id = b.dataset.id!;
    meSays(id);
    // someone near you answers
    const near = scene.nearest(34);
    const r = REPLY[id];
    if (near && r) {
      const p = personById(near);
      setTimeout(() => {
        scene.face(near);
        scene.bubble(near, show(PHRASES[r], p.g, p.name).short);
        say(PHRASES[r], p.g, p.name);
      }, 1500);
    }
  };
}

// ---------- 📒 Notebook ----------

function openNotebook() {
  if (busy) return;
  const learned = Object.keys(S!.learned);
  const seen = new Set<string>();
  const phrases = learned.filter((id) => PHRASES[id] && !seen.has(show(PHRASES[id]).text) && !!seen.add(show(PHRASES[id]).text));
  const words = learned.filter((id) => WORDS[id]);
  const noticed = S!.noticed.filter((id) => !isLearned(id));
  const due = (id: string) => {
    const m = Math.ceil((S!.learned[id].due - Date.now()) / 60000);
    return m <= 0 ? T('🟡 due', '🟡 ถึงเวลาทวน') : m < 60 ? T(`in ${m} min`, `อีก ${m} นาที`) : m < 1440 ? T(`in ${Math.round(m / 60)} h`, `อีก ${Math.round(m / 60)} ชม.`) : T(`in ${Math.round(m / 1440)} d`, `อีก ${Math.round(m / 1440)} วัน`);
  };
  const row = (kind: 'p' | 'w', id: string) => {
    const it = kind === 'p' ? PHRASES[id] : WORDS[id];
    const s = show(it);
    return `<div class="line">${s.html}<div class="mean">${esc(s.mean)}</div><span class="due">${due(id)}</span>${sayBtn(kind, id)}</div>`;
  };
  const hows = LESSONS.filter((l) => isDone(l.id)).map((l) => `<details><summary>${l.emoji} ${esc(own(l.title))}</summary><p class="how">${esc(own(l.how[S!.track])).replace(/\n/g, '<br>')}</p></details>`);
  panel(`<div class="ph"><b>📒 ${T('Your notebook', 'สมุดของคุณ')}</b><button data-act="x" class="x">✕</button></div>
    <div class="book">
      <h4>💬 ${T('Phrases', 'ประโยค')} (${phrases.length})</h4>${phrases.map((id) => row('p', id)).join('') || `<p class="none">${T('None yet.', 'ยังไม่มี')}</p>`}
      <h4>🏷️ ${T('Words', 'คำ')} (${words.length})</h4>${words.map((id) => row('w', id)).join('') || `<p class="none">${T('None yet.', 'ยังไม่มี')}</p>`}
      ${noticed.length ? `<h4>👀 ${T('Noticed (still foggy)', 'เคยเห็น (ยังมีหมอก)')}</h4>${noticed.map((id) => `<div class="line">${show(WORDS[id]).html}<div class="mean">${esc(show(WORDS[id]).mean)}</div>${sayBtn('w', id)}</div>`).join('')}` : ''}
      ${hows.length ? `<h4>📒 ${T('How it works', 'หลักการ')}</h4>${hows.join('')}` : ''}
    </div>`);
  void act().then(closePanel);
}

// ---------- How to play, and the arrival ----------

function howToPlay() {
  if (busy) return;
  panel(`<div class="ph"><b>❓ ${T('How to play', 'วิธีเล่น')}</b></div>
    <ul class="help">
      <li>🚶 ${T('Walk: arrow keys or WASD, or click / tap the ground. Hold Shift to run.', 'เดิน: ปุ่มลูกศรหรือ WASD หรือคลิก/แตะพื้น กด Shift ค้างเพื่อวิ่ง')}</li>
      <li>🗨️ ${T('Talk: walk up to someone and press E (or click them).', 'คุย: เดินไปหาแล้วกด E (หรือคลิกที่ตัวเขา)')}</li>
      <li>🔴 ${T('New: your next lesson. Follow the glowing trail on the ground.', 'ใหม่: บทเรียนถัดไป เดินตามแสงบนพื้น')}</li>
      <li>🟡 ${T('Again: an old word, a new place. It keeps what you learn.', 'ทวน: คำเก่าในที่ใหม่ ช่วยให้จำได้นาน')}</li>
      <li>🌫️ ${T('Foggy signs clear when you learn their word. Tap one to peek.', 'ป้ายที่มีหมอกจะชัดเมื่อคุณเรียนคำนั้น แตะเพื่อแอบดู')}</li>
      <li>💬 ${T('Your phrase wheel: say what you’ve learned to anyone.', 'วงล้อประโยค: พูดสิ่งที่เรียนแล้วกับใครก็ได้')}</li>
      <li>📒 ${T('Notebook: your words, and how the language works.', 'สมุด: คำของคุณ และหลักภาษา')}</li>
    </ul>
    <div class="btns"><button data-act="ok" class="main">${T('Let’s go!', 'ไปกันเลย!')}</button></div>`);
  void act().then(closePanel);
}

async function arrival() {
  busy = true;
  scene.frozen = true;
  panel(`<div class="ph"><img class="thongpic" src="${birdDataUrl(3)}" alt=""><b>${T('Khun Thong', 'คุณทอง')}</b></div>
    <p class="scene">${T(
      `Welcome to town, ${esc(S!.name)}! I’m Khun Thong. Look around: every sign here is foggy, because you can’t read it yet. Each word you learn clears it, everywhere in town.`,
      `ยินดีต้อนรับ ${esc(S!.name)}! ฉันคือคุณทอง ดูสิ ป้ายทุกป้ายยังเป็นหมอก เพราะคุณยังอ่านไม่ออก ทุกคำที่เรียน ป้ายจะชัดขึ้นทั้งเมือง`,
    )}</p>
    <p class="scene">${T('Follow the 🔴 red lantern: someone is waiting to teach you. The choice is always yours.', 'ไปตามโคม 🔴 สีแดง มีคนรอสอนคุณอยู่ จะไปทางไหนก็เลือกเองได้เสมอ')}</p>
    <div class="btns"><button data-act="ok" class="main">${T('How do I move? ▶', 'เดินยังไง ▶')}</button></div>`);
  await act();
  busy = false;
  scene.frozen = false;
  howToPlay();
}
