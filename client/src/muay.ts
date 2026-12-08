// The Muay Thai Village: Kru Chat's lesson (and Nong Nam's quick sparring drill).
//
// Built like a good language class (docs/teaching-research.md): hear it, recognise it, do
// it, say it. Kru Chat calls the moves in the language you are learning; you hit the bag
// with the right move. The calls get harder: first with the word shown, then by ear only,
// then two-move combos. Last, you say the move names yourself (🎤).
//
// Keyboard: number keys 1-6 hit with a move; the arrow keys and Enter work too (keys.ts).

import type { App } from './app';
import { wordById, collectWord, type Word } from './words';
import { earn } from './rewards';
import { speak } from './speech';
import { thaiHtml } from './thai';
import { esc } from './util';
import { chaptersDone } from './chapters';

type Bi = { en: string; th: string };
type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
type SayIt = (btn: HTMLButtonElement, target: string, slot: HTMLElement | null) => Promise<{ stars: number }>;

/** The six moves, in the order Kru teaches them (word ids in worddata.ts). */
const MOVE_IDS = ['punch', 'kick', 'knee', 'elbow', 'teep', 'guard'] as const;
const moves = () => MOVE_IDS.map((id) => wordById(`muaythai.${id}`)).filter((w): w is Word => !!w);

type Phase = 'wai' | 'learn' | 'drill' | 'say' | 'done';
interface Lesson {
  spar: boolean; // Nong Nam's quick drill: no teaching, straight to the calls
  set: Word[]; // the moves in this lesson
  phase: Phase;
  i: number; // step within the phase
  calls: Word[][]; // the drill: each call is one move or a combo
  hit: number; // moves hit so far in the current call
  misses: number;
  combo: number;
  best: number;
  said: number;
  asks: Word[]; // the two moves you name yourself at the end
  note: string; // Kru's last remark (right / wrong)
}

let app: App;
let openModal: Modal;
let sayIt: SayIt;
const tr = (b: Bi) => b[app.profile.native];
const learnTh = () => app.learning === 'th';
/** A move in the language you learn (karaoke first for Thai learners). */
const moveWord = (w: Word) => (learnTh() ? `<span class="th-line">${thaiHtml(w.th, w.rom)}</span>` : `<span lang="en">${esc(w.en)}</span>`);
const meaning = (w: Word) => (learnTh() ? esc(w.en) : `<span lang="th">${esc(w.th)}</span>`);
const said = (w: Word) => (learnTh() ? w.th : w.en);
const call = (ws: Word[]) => speak(ws.map(said).join(learnTh() ? ' ' : ', '), app.learning, 'm');

function shuffle<T>(a: T[]) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Eight calls: three with the word shown, three by ear, then two combos. */
function makeCalls(set: Word[], spar: boolean): Word[][] {
  const one = () => [set[Math.floor(Math.random() * set.length)]];
  const two = () => {
    const [a, b] = shuffle(set);
    return [a, b];
  };
  return spar ? [one(), one(), one(), two(), two(), two()] : [one(), one(), one(), one(), one(), one(), two(), two()];
}
/** Calls before this index show the word; after it you only hear Kru. */
const SHOW_WORD = 3;

function kruSays(l: Lesson): Bi {
  switch (l.phase) {
    case 'wai':
      return { en: 'Sawasdee! Before we train, we always wai the teacher. It shows respect.', th: 'สวัสดี! ก่อนซ้อมเราต้องไหว้ครูก่อนเสมอ เป็นการแสดงความเคารพ' };
    case 'learn':
      return { en: 'Watch, listen, then hit the bag with this move.', th: 'ดู ฟัง แล้วใช้ท่านี้ต่อยกระสอบเลย' };
    case 'drill':
      return l.i < SHOW_WORD && !l.spar
        ? { en: 'I call a move, you hit it!', th: 'ครูเรียกท่า แล้วออกท่านั้นเลย!' }
        : l.calls[l.i]?.length > 1
          ? { en: 'A combo! Both moves, in order.', th: 'คอมโบ! ออกสองท่า ตามลำดับ' }
          : { en: 'Now just listen…', th: 'คราวนี้ฟังอย่างเดียว…' };
    case 'say':
      return { en: 'Now you call it. What is this move called?', th: 'ตาคุณเรียกบ้าง ท่านี้เรียกว่าอะไร' };
    default:
      return l.misses <= 1 ? { en: 'Excellent! You fight like a champion. Chok dee!', th: 'เยี่ยมมาก! ชกเหมือนแชมป์เลย โชคดีนะ!' } : { en: 'Good work! Come back and train again. Chok dee!', th: 'เก่งมาก! มาซ้อมอีกนะ โชคดี!' };
  }
}

function padHtml(l: Lesson) {
  return `<div class="mt-pad">${l.set
    .map((w, i) => `<button class="mt-move" data-move="${i}"><span class="mt-ic">${w.icon}</span><span class="mt-name">${moveWord(w)}</span><kbd>${i + 1}</kbd></button>`)
    .join('')}</div>`;
}

function html(l: Lesson) {
  const who = l.spar ? tr({ en: 'Nong Nam', th: 'น้องน้ำ' }) : tr({ en: 'Kru Chat', th: 'ครูชาติ' });
  const head = `<div class="mt-head">🥊 ${esc(l.spar ? tr({ en: 'Sparring with Nong Nam', th: 'ซ้อมกับน้องน้ำ' }) : tr({ en: "Kru Chat's Muay Thai class", th: 'คลาสมวยไทยของครูชาติ' }))}</div>`;
  const kru = `<p class="mt-kru"><b>${esc(who)}:</b> ${esc(tr(kruSays(l)))}${l.note ? `<br/><span class="mt-note">${l.note}</span>` : ''}</p>`;
  const bag = `<div class="mt-ring"><div class="mt-bag"></div><div class="mt-pow" hidden>POW!</div>${l.combo > 1 ? `<div class="mt-combo">🔥 ${l.combo}</div>` : ''}</div>`;
  if (l.phase === 'wai')
    return `<div class="muay">${head}${kru}${bag}<div class="ob-nav"><button class="primary" data-wai>🙏 ${learnTh() ? `<span class="th-line">${thaiHtml('ไหว้ครู', 'wâi kruu')}</span>` : 'Wai kru'}</button></div></div>`;
  if (l.phase === 'learn') {
    const w = l.set[l.i];
    return `<div class="muay">${head}${kru}<div class="mt-teach"><span class="mt-big">${w.icon}</span><div class="mt-word">${moveWord(w)} <button class="icon" data-hear>🔊</button></div><small>${meaning(w)}</small></div>
      ${bag}<div class="ob-nav"><button class="primary" data-do>🥊 ${esc(tr({ en: 'Hit the bag!', th: 'ต่อยกระสอบ!' }))} <kbd>1</kbd></button></div>
      <p class="mt-step">${l.i + 1}/${l.set.length}</p></div>`;
  }
  if (l.phase === 'drill') {
    const c = l.calls[l.i];
    const showWord = !l.spar && l.i < SHOW_WORD;
    return `<div class="muay">${head}${kru}<div class="mt-call">${showWord ? c.map((w) => `<span>${moveWord(w)}</span>`).join(' + ') : `🎧 ${c.length > 1 ? '? + ?' : '?'}`} <button class="icon" data-again>🔊</button>${
      c.length > 1 ? `<small>${l.hit}/${c.length}</small>` : ''
    }</div>${bag}${padHtml(l)}<p class="mt-step">${l.i + 1}/${l.calls.length}</p></div>`;
  }
  if (l.phase === 'say') {
    const w = l.asks[l.i];
    return `<div class="muay">${head}${kru}<div class="mt-teach"><span class="mt-big">${w.icon}</span><small>${meaning(w)}</small><div class="mt-word mt-answer" hidden>${moveWord(w)}</div></div>
      <div class="ob-nav"><button class="ghost" data-say="${esc(said(w))}">🎤 ${esc(tr({ en: 'Say it', th: 'พูดเลย' }))}</button><button class="ghost" data-show>👀 ${esc(tr({ en: 'Show me', th: 'ให้ดู' }))}</button><button class="primary" data-next>${esc(tr({ en: 'Next', th: 'ต่อไป' }))}</button></div>
      <div class="say-result" hidden></div><p class="mt-step">${l.i + 1}/2</p></div>`;
  }
  const stars = l.misses <= 1 ? '⭐⭐⭐' : l.misses <= 4 ? '⭐⭐' : '⭐';
  return `<div class="muay">${head}${kru}<div class="mt-done"><div class="mt-stars">${stars}</div>
    <p>${esc(tr({ en: `Best combo: ${l.best}`, th: `คอมโบสูงสุด: ${l.best}` }))}</p>
    <p class="mt-learned">${l.set.map((w) => `<span>${w.icon} ${moveWord(w)}</span>`).join(' ')}</p></div>
    <div class="ob-nav"><button class="ghost" data-again-lesson>🔁 ${esc(tr({ en: 'Train again', th: 'ซ้อมอีกรอบ' }))}</button><button class="primary" data-end>${esc(tr({ en: 'Done', th: 'เสร็จแล้ว' }))}</button></div></div>`;
}

export function openMuay(a: App, modal: Modal, say: SayIt, spar = false) {
  app = a;
  openModal = modal;
  sayIt = say;
  // the first lessons teach four moves; once you know the story well (or when sparring) all six
  const all = moves();
  const set = spar || chaptersDone() >= 3 ? all : all.slice(0, 4);
  const l: Lesson = { spar, set, phase: spar ? 'drill' : 'wai', i: 0, calls: makeCalls(set, spar), hit: 0, misses: 0, combo: 0, best: 0, said: 0, asks: [], note: '' };
  const onKey = (e: KeyboardEvent) => {
    const n = Number(e.key);
    if (!(n >= 1 && n <= 6)) return;
    if (l.phase === 'drill') {
      e.preventDefault();
      e.stopPropagation();
      body.querySelector<HTMLButtonElement>(`[data-move="${n - 1}"]`)?.click();
    } else if (l.phase === 'learn' && n === 1) {
      e.preventDefault();
      e.stopPropagation();
      body.querySelector<HTMLButtonElement>('[data-do]')?.click();
    }
  };
  const { body, close } = openModal(html(l), () => window.removeEventListener('keydown', onKey, true));
  window.addEventListener('keydown', onKey, true);
  const render = () => {
    body.innerHTML = html(l);
    if (l.phase === 'learn') speak(said(l.set[l.i]), app.learning, 'm');
    if (l.phase === 'drill') setTimeout(() => call(l.calls[l.i]), 350);
  };
  const thump = () => {
    const bag = body.querySelector<HTMLElement>('.mt-bag');
    const pow = body.querySelector<HTMLElement>('.mt-pow');
    bag?.classList.remove('hit');
    void bag?.offsetWidth;
    bag?.classList.add('hit');
    if (pow) {
      pow.hidden = false;
      setTimeout(() => (pow.hidden = true), 380);
    }
    app.sound.pop();
  };
  const finish = () => {
    l.phase = 'done';
    for (const w of l.set) collectWord(w.id);
    earn('solo', 1, { coins: l.misses <= 1 ? 20 : 12, xp: 25 });
    app.sound.fanfare();
    render();
  };
  if (spar) render();

  body.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.end !== undefined) return close();
    if (b.dataset.againLesson !== undefined) {
      Object.assign(l, { phase: spar ? 'drill' : 'learn', i: 0, calls: makeCalls(set, spar), hit: 0, misses: 0, combo: 0, best: 0, said: 0, asks: [], note: '' });
      return render();
    }
    if (b.dataset.wai !== undefined) {
      speak(learnTh() ? 'ไหว้ครู' : 'Wai kru', app.learning, 'm');
      app.sound.chime();
      l.phase = 'learn';
      l.i = 0;
      return render();
    }
    if (b.dataset.hear !== undefined) return void speak(said(l.set[l.i]), app.learning, 'm');
    if (b.dataset.do !== undefined) {
      thump();
      setTimeout(() => {
        l.i += 1;
        if (l.i >= l.set.length) {
          l.phase = 'drill';
          l.i = 0;
        }
        render();
      }, 450);
      return;
    }
    if (b.dataset.again !== undefined) return void call(l.calls[l.i]);
    if (b.dataset.move !== undefined && l.phase === 'drill') {
      const c = l.calls[l.i];
      const w = l.set[Number(b.dataset.move)];
      const want = c[l.hit];
      if (w.id === want.id) {
        thump();
        l.hit += 1;
        if (l.hit < c.length) {
          body.querySelector('.mt-call small')?.replaceChildren(`${l.hit}/${c.length}`);
          return;
        }
        l.combo += 1;
        l.best = Math.max(l.best, l.combo);
        l.note = `✅ ${c.map(moveWord).join(' + ')}`;
        l.hit = 0;
        l.i += 1;
        if (l.i >= l.calls.length) {
          if (spar) return setTimeout(finish, 500);
          l.phase = 'say';
          l.i = 0;
          l.asks = shuffle(set).slice(0, 2);
          l.note = '';
        }
        return void setTimeout(render, 500);
      }
      // a miss: Kru shows the right one and calls it again
      l.misses += 1;
      l.combo = 0;
      l.hit = 0;
      l.note = `❌ ${esc(tr({ en: 'That was', th: 'นั่นคือ' }))} ${moveWord(w)} · ${esc(tr({ en: 'Listen again:', th: 'ฟังอีกครั้ง:' }))} ${c.map(moveWord).join(' + ')}`;
      return render();
    }
    if (l.phase === 'say') {
      const w = l.asks[l.i];
      const answer = body.querySelector<HTMLElement>('.mt-answer');
      if (b.dataset.show !== undefined) {
        if (answer) answer.hidden = false;
        return void speak(said(w), app.learning, 'm');
      }
      if (b.dataset.say !== undefined) {
        const r = await sayIt(b, b.dataset.say, body.querySelector<HTMLElement>('.say-result'));
        if (answer) answer.hidden = false;
        if (r.stars >= 2) l.said += 1;
        return;
      }
      if (b.dataset.next !== undefined) {
        l.i += 1;
        if (l.i >= 2) return finish();
        return render();
      }
    }
  });
}
