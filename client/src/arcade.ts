// The Fun Lane arcade: two quick word games you can play alone.
//  - Word Pop: a picture shows; word bubbles float up. Pop the one that names it.
//  - Tuk-tuk Dash: a road sign shows a picture; steer your tuk-tuk into the lane with its word.
// Words come from your Word Book (or the open places, early on). Karaoke first for Thai learners.

import type { App } from './app';
import { esc } from './util';
import { speak } from './speech';
import { earn } from './rewards';
import { progress } from './quests';
import { allWords, hasWord, isOpen, DISTRICTS, WORDS, type Word } from './words';
import { thaiHtml } from './thai';

type Bi = { en: string; th: string };
type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
let app: App;
let openModal: Modal;
export const initArcade = (a: App, m: Modal) => ((app = a), (openModal = m));

const tr = (o: Bi) => o[app.profile.native];
const learnTh = () => app.learning === 'th';
const wHtml = (w: Word) => (learnTh() ? `<span class="th-line">${thaiHtml(w.th, w.rom)}</span>` : `<span lang="en">${esc(w.en)}</span>`);
const sayW = (w: Word) => speak(learnTh() ? w.th : w.en, learnTh() ? 'th' : 'en');
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

/** Words to play with: the ones you've found (at least 6), else every word in the open places. */
function pool(): Word[] {
  const mine = allWords().filter((w) => hasWord(w.id) && w.icon);
  if (mine.length >= 6) return mine;
  return DISTRICTS.filter((z) => isOpen(z)).flatMap((z) => WORDS[z] ?? []).filter((w) => w.icon);
}
/** A target and `n - 1` others that don't share its picture. */
function round(words: Word[], n: number) {
  const target = pick(words);
  const others = shuffle(words.filter((w) => w.id !== target.id && w.icon !== target.icon)).slice(0, n - 1);
  return { target, opts: shuffle([target, ...others]) };
}
const best = (game: string) => {
  try {
    return Number(localStorage.getItem(`mp.arcade.${game}`) ?? 0);
  } catch {
    return 0;
  }
};
const saveBest = (game: string, n: number) => {
  try {
    if (n > best(game)) localStorage.setItem(`mp.arcade.${game}`, String(n));
  } catch {
    /* blocked storage */
  }
};
function finish(game: string, score: number, again: () => void, stage: HTMLElement, close: () => void) {
  const record = score > best(game);
  saveBest(game, score);
  if (score > 0) {
    earn('solo', 1, { coins: Math.min(30, score * 2), xp: score * 3 });
    progress('review', Math.min(5, score));
    app.sound.coin();
  }
  stage.innerHTML = `<div class="ar-end"><div class="ar-big">${record && score ? '🏆' : '⭐'} ${score}</div>
    <p>${record && score ? tr({ en: 'New best score!', th: 'ทำสถิติใหม่!' }) : `${tr({ en: 'Best', th: 'สถิติ' })}: ${best(game)}`}${score ? ` · 🪙 +${Math.min(30, score * 2)}` : ''}</p>
    <button class="primary" data-again>🔁 ${tr({ en: 'Play again', th: 'เล่นอีกครั้ง' })}</button> <button class="ghost" data-done>${tr({ en: 'Done', th: 'พอแล้ว' })}</button></div>`;
  stage.querySelector('[data-again]')!.addEventListener('click', again);
  stage.querySelector('[data-done]')!.addEventListener('click', close);
}

export function openArcade(game: string) {
  if (pool().length < 4) {
    openModal(`<div class="npc"><h3>🕹️ ${tr({ en: 'Fun Lane Arcade', th: 'ตู้เกมซอยสนุก' })}</h3><p>${tr({ en: 'Find a few words in town first, then come and play!', th: 'ไปหาคำในเมืองสักหน่อยก่อน แล้วค่อยมาเล่นนะ!' })}</p></div>`);
    return;
  }
  return game === 'dash' ? wordDash() : wordPop();
}

// ---------- Word Pop ----------

function wordPop() {
  let stop = () => {};
  const { body, close } = openModal(`<div class="arcade"><h3>🫧 Word Pop</h3><div class="ar-stage"></div></div>`, () => stop());
  const stage = body.querySelector<HTMLElement>('.ar-stage')!;
  const start = () => {
    const words = pool();
    let score = 0;
    let missed = 0;
    let target: Word;
    let raf = 0;
    let spawnAt = 0;
    const end = performance.now() + 60_000;
    stage.innerHTML = `<div class="ar-hud"><span class="ar-target"></span><span class="ar-score">⭐ 0</span><span class="ar-time"></span></div><div class="ar-field"></div>
      <p class="tp-help">${tr({ en: 'Pop the bubble that names the picture. 60 seconds!', th: 'จิ้มฟองที่เป็นชื่อของรูป 60 วินาที!' })}</p>`;
    const field = stage.querySelector<HTMLElement>('.ar-field')!;
    const next = () => {
      target = round(words, 2).target;
      stage.querySelector('.ar-target')!.innerHTML = `<span class="ar-pic">${target.icon}</span>`;
    };
    const bubble = () => {
      // half the bubbles are the answer, so it never takes long
      const w = Math.random() < 0.45 ? target : pick(words.filter((x) => x.icon !== target.icon));
      const b = document.createElement('button');
      b.className = 'ar-bubble';
      b.dataset.w = w.id;
      b.innerHTML = wHtml(w);
      b.style.left = `${5 + Math.random() * 60}%`;
      b.dataset.y = '0';
      b.dataset.v = String(0.05 + Math.random() * 0.04 + score * 0.002);
      field.appendChild(b);
    };
    field.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.ar-bubble');
      if (!b) return;
      const w = words.find((x) => x.id === b.dataset.w)!;
      sayW(w);
      if (w.icon === target.icon) {
        score++;
        app.sound.pop();
        b.classList.add('popped');
        stage.querySelector('.ar-score')!.textContent = `⭐ ${score}`;
        setTimeout(() => b.remove(), 200);
        field.querySelectorAll('.ar-bubble:not(.popped)').forEach((x) => x.remove());
        next();
      } else {
        missed++;
        b.classList.add('wrong');
        setTimeout(() => b.remove(), 300);
      }
    });
    let last = performance.now();
    const tick = (now: number) => {
      if (!stage.isConnected) return stop(); // another window replaced this one
      const dt = now - last;
      last = now;
      if (now > end) {
        stop();
        return finish('pop', score, start, stage, close);
      }
      stage.querySelector('.ar-time')!.textContent = `⏱ ${Math.ceil((end - now) / 1000)}`;
      if (now > spawnAt) {
        bubble();
        spawnAt = now + 900 - Math.min(400, score * 20);
      }
      field.querySelectorAll<HTMLElement>('.ar-bubble').forEach((b) => {
        const y = Number(b.dataset.y) + Number(b.dataset.v) * dt;
        b.dataset.y = String(y);
        b.style.bottom = `${y}px`;
        if (y > field.clientHeight) b.remove();
      });
      raf = requestAnimationFrame(tick);
    };
    stop = () => cancelAnimationFrame(raf);
    void missed;
    next();
    raf = requestAnimationFrame(tick);
  };
  start();
}

// ---------- Tuk-tuk Dash ----------

function wordDash() {
  let stop = () => {};
  const { body, close } = openModal(`<div class="arcade"><h3>🛺 Tuk-tuk Dash</h3><div class="ar-stage"></div></div>`, () => stop());
  const stage = body.querySelector<HTMLElement>('.ar-stage')!;
  const start = () => {
    const words = pool();
    // a run is a fixed number of word gates: a wrong lane costs nothing, it shows the right word
    const GATES = 20;
    let score = 0;
    let gate = 0;
    let lane = 1;
    let raf = 0;
    let r = round(words, 3);
    let t0 = performance.now();
    let dur = 4200;
    let fixTimer = 0;
    stage.innerHTML = `<div class="ar-hud"><span class="ar-sign"></span><span class="ar-score">⭐ 0</span><span class="ar-lives">🚦 1/${GATES}</span></div>
      <p class="ar-fix" hidden></p>
      <div class="ar-road"><div class="ar-lanes"></div><div class="ar-tuk">🛺</div></div>
      <p class="tp-help">${tr({ en: 'Drive into the lane with the word for the sign. ← → or tap a lane.', th: 'ขับเข้าเลนที่มีคำตรงกับป้าย กด ← → หรือแตะเลน' })}</p>`;
    const lanes = stage.querySelector<HTMLElement>('.ar-lanes')!;
    const tuk = stage.querySelector<HTMLElement>('.ar-tuk')!;
    const show = () => {
      stage.querySelector('.ar-sign')!.innerHTML = `🪧 <span class="ar-pic">${r.target.icon}</span>`;
      lanes.innerHTML = r.opts.map((w, i) => `<button class="ar-lane" data-lane="${i}"><span class="ar-gate">${wHtml(w)}</span></button>`).join('');
      t0 = performance.now();
    };
    const place = () => (tuk.style.left = `${lane * 33.33 + 16.66}%`);
    const steer = (to: number) => {
      lane = Math.max(0, Math.min(2, to));
      place();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') steer(lane - 1);
      else if (e.key === 'ArrowRight' || e.key === 'd') steer(lane + 1);
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', key, true);
    lanes.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-lane]');
      if (b) steer(Number(b.dataset.lane));
    });
    const arrive = () => {
      const w = r.opts[lane];
      sayW(r.target);
      if (w.icon === r.target.icon) {
        score++;
        app.sound.coin();
        dur = Math.max(2000, dur - 150);
      } else {
        tuk.classList.add('bump');
        setTimeout(() => tuk.classList.remove('bump'), 400);
        dur = Math.min(4200, dur + 300); // a little slower after a miss
        // the right word, shown while its sound plays
        const fix = stage.querySelector<HTMLElement>('.ar-fix')!;
        fix.innerHTML = `${r.target.icon} = ${wHtml(r.target)}`;
        fix.hidden = false;
        clearTimeout(fixTimer);
        fixTimer = window.setTimeout(() => (fix.hidden = true), 2200);
      }
      gate++;
      stage.querySelector('.ar-score')!.textContent = `⭐ ${score}`;
      stage.querySelector('.ar-lives')!.textContent = `🚦 ${Math.min(gate + 1, GATES)}/${GATES}`;
      if (gate >= GATES) {
        stop();
        return finish('dash', score, start, stage, close);
      }
      r = round(words, 3);
      show();
    };
    const tick = (now: number) => {
      if (!stage.isConnected) return stop(); // another window replaced this one
      const p = (now - t0) / dur;
      lanes.style.top = `${-5 + p * 72}%`; // the word gates come down the road towards you
      if (p >= 1) arrive();
      raf = requestAnimationFrame(tick);
    };
    stop = () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key, true);
    };
    place();
    show();
    raf = requestAnimationFrame(tick);
  };
  start();
}
