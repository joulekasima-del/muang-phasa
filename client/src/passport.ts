// The passport: the one window you need. Your photo and level, the stamps of the places
// you've opened, your Word Book (every word you've found in town), and a quick practice
// round. It replaces Khun Thong's old guide (phrases, notebook, tips) — vocab only now.

import type { App } from './app';
import type { ZoneId } from './map';
import { drawCharPreview } from './art';
import { ZONE_NAMES } from './content';
import { QUESTS, questState } from './quests';

import { stats, rankOf } from './rewards';
import { progress } from './quests';
import { speak } from './speech';
import { thaiHtml as thaiPair } from './thai';
import { esc } from './util';
import { DISTRICTS, WORDS, districtWords, hasWord, isOpen, wordCount, allWords, nextDistrict, newestDistrict, TO_OPEN, type Word } from './words';

export type PassportTab = 'passport' | 'words' | 'practice' | 'help';
type Bi = { en: string; th: string };

/** Goals that happen in one place show only once that place is open; phrase-era goals are gone. */
const GOAL_PLACE: Record<string, ZoneId | null> = {
  words: null,
  speak: null,
  sit: null,
  review: null,
  sign: null,
  shop: 'plaza',
  nightmarket: 'market',
  visit_tea: 'tea',
  npc: 'tea',
  chess: 'chess',
  boardgame: 'chess',
  room: 'houses',
};

const thaiHtml = (text: string, rom?: string) => `<span class="th-line">${thaiPair(text, rom)}</span>`;

/** A word as the learner sees it: karaoke + Thai (learning Thai) or English (learning English). */
export function wordHtml(w: Word, learnTh: boolean) {
  return learnTh ? thaiHtml(w.th, w.rom) : `<span lang="en">${esc(w.en)}</span>`;
}
export const wordMeaning = (w: Word, learnTh: boolean) => (learnTh ? esc(w.en) : `<span lang="th">${esc(w.th)}</span>`);
export const sayWord = (w: Word, learnTh: boolean) => speak(learnTh ? w.th : w.en, learnTh ? 'th' : 'en');

/** The little card that pops up when you tap a ✨ thing. */
export function wordCardHtml(w: Word, learnTh: boolean, isNew: boolean, canMic: boolean) {
  return `<div class="word-card">
    ${isNew ? `<div class="wc-new">✨ ${learnTh ? 'New word!' : 'คำใหม่!'}</div>` : ''}
    <div class="wc-icon">${w.icon}</div>
    <div class="wc-word">${wordHtml(w, learnTh)}</div>
    <div class="wc-mean">${wordMeaning(w, learnTh)}</div>
    <div class="wc-btns"><button class="icon" data-wsay>🔊</button>${canMic ? `<button class="icon" data-wmic>🎤</button>` : ''}</div>
    <div class="say-result" hidden></div>
  </div>`;
}

interface Deps {
  app: App;
  body: HTMLElement;
  bird: string;
  /** Listens to the player say a word, shows stars in `slot`. */
  sayIt: (btn: HTMLButtonElement, target: string, slot: HTMLElement | null) => void;
  canMic: boolean;
}

export function mountPassport({ app, body, bird, sayIt, canMic }: Deps, start: PassportTab = 'passport') {
  let tab = start;
  const native = app.profile.native;
  const learnTh = app.learning === 'th';
  const tr = (o: Bi) => o[native];
  const zname = (z: keyof typeof ZONE_NAMES) => tr(ZONE_NAMES[z]);
  // practice round
  let quiz: { w: Word; opts: Word[] } | null = null;
  let streak = 0;

  const newQuiz = () => {
    const got = allWords().filter((w) => hasWord(w.id));
    if (got.length < 3) return (quiz = null);
    const w = got[Math.floor(Math.random() * got.length)];
    const pool = allWords().filter((x) => x.id !== w.id && x.en !== w.en);
    const others = pool.sort(() => Math.random() - 0.5).slice(0, 2);
    quiz = { w, opts: [w, ...others].sort(() => Math.random() - 0.5) };
    sayWord(w, learnTh);
  };

  const content = () => {
    switch (tab) {
      case 'passport': {
        const st = stats();
        const rank = rankOf(st.level);
        const qs = questState();
        const nd = nextDistrict();
        const newest = newestDistrict();
        const nw = newest ? districtWords(newest) : null;
        const stamps = DISTRICTS.map((z) => {
          const p = districtWords(z);
          const open = isOpen(z);
          return `<div class="pp-st ${p.done ? 'done' : open ? 'open' : ''}" title="${esc(zname(z))}">
            <span>${p.done ? '🏅' : open ? '📍' : '🔒'}</span><small>${esc(zname(z))}</small><em>${open ? `${p.got}/${p.total}` : ''}</em></div>`;
        }).join('');
        return `<div class="passport mine">
            <div class="pp-head">🛂 ${tr({ en: 'PASSPORT', th: 'หนังสือเดินทาง' })} · SANUK LANDS</div>
            <div class="pp-page">
              <canvas class="pp-photo" width="64" height="96"></canvas>
              <div class="pp-lines">
                <div><small>${tr({ en: 'Name', th: 'ชื่อ' })}</small><b>${esc(app.profile.name)}</b></div>
                <div><small>${tr({ en: 'Level', th: 'เลเวล' })}</small><b>${rank.icon} ${st.level} · ${esc(tr(rank))}</b></div>
                <div class="xpbar"><i style="width:${Math.round((100 * st.into) / st.need)}%"></i></div>
                <div class="pp-mini">🪙 <b>${st.coins}</b> · 🔥 <b>${st.streak}</b> · 📖 <b>${wordCount()}</b> ${tr({ en: 'words', th: 'คำ' })}</div>
              </div>
            </div>
          </div>
          ${
            nd && nw
              ? `<div class="pp-next">🧭 ${tr({ en: `Find ${Math.max(0, Math.min(TO_OPEN, nw.total) - nw.got)} more ✨ words in ${zname(newest!)} to open ${zname(nd)}`, th: `หาคำ ✨ ใน${zname(newest!)}อีก ${Math.max(0, Math.min(TO_OPEN, nw.total) - nw.got)} คำ เพื่อเปิด${zname(nd)}` })}</div>`
              : ''
          }
          <h3>🏅 ${tr({ en: 'Stamps', th: 'ตราประทับ' })}</h3>
          <div class="pp-stamps">${stamps}</div>
          <h3>🎯 ${tr({ en: "Today's goals", th: 'เป้าหมายวันนี้' })}</h3>
          <ul class="quests">${QUESTS.filter((q) => q.id in GOAL_PLACE && isOpen(GOAL_PLACE[q.id]))
            .slice(0, 5)
            .map((q) => {
              const p = qs.prog[q.id] ?? 0;
              const done = p >= q.need;
              return `<li class="${done ? 'done' : ''}"><span>${done ? '✅' : '⬜'}</span>${esc(tr(q))}<em>${p}/${q.need}</em></li>`;
            })
            .join('')}</ul>`;
      }
      case 'words': {
        return `<p class="tp-help">${tr({ en: 'Every ✨ thing you tap in town lands here. Tap a word to hear it.', th: 'ทุกอย่างที่มี ✨ ที่คุณแตะในเมืองจะมาอยู่ที่นี่ แตะคำเพื่อฟังเสียง' })}</p>
          ${DISTRICTS.filter((z) => WORDS[z])
            .map((z) => {
              const p = districtWords(z);
              const open = isOpen(z);
              const tiles = p.list
                .map((w) =>
                  hasWord(w.id)
                    ? `<button class="wb-tile got" data-word="${w.id}"><span class="wb-icon">${w.icon}</span>${wordHtml(w, learnTh)}<small>${wordMeaning(w, learnTh)}</small></button>`
                    : `<div class="wb-tile"><span class="wb-icon">？</span><small>${open ? tr({ en: 'find the ✨', th: 'หา ✨' }) : '🔒'}</small></div>`,
                )
                .join('');
              return `<div class="bk-zone ${p.done ? 'done' : ''}">
                <div class="bk-head"><span class="bk-stamp">${p.done ? '🏅' : open ? '📍' : '🔒'}</span><b>${esc(zname(z))}</b><em>${p.got}/${p.total}</em></div>
                <div class="wb-tiles">${tiles}</div></div>`;
            })
            .join('')}`;
      }
      case 'practice': {
        if (!quiz) newQuiz();
        if (!quiz) return `<p class="empty">${tr({ en: 'Find at least 3 ✨ words in town, then practise them here!', th: 'หาคำ ✨ ในเมืองให้ได้อย่างน้อย 3 คำ แล้วมาฝึกที่นี่นะ!' })}</p>`;
        return `<div class="practice">
            <p class="tp-help">${tr({ en: 'Listen, then tap the right picture.', th: 'ฟังแล้วแตะรูปที่ถูกต้อง' })} ${streak ? `· 🔥 ${streak}` : ''}</p>
            <button class="primary pr-listen" data-replay>🔊 ${tr({ en: 'Listen again', th: 'ฟังอีกครั้ง' })}</button>
            <div class="pr-opts">${quiz.opts.map((o) => `<button class="pr-opt" data-ans="${o.id}"><span>${o.icon}</span><small>${learnTh ? esc(o.en) : `<span lang="th">${esc(o.th)}</span>`}</small></button>`).join('')}</div>
            <div class="pr-result"></div>
          </div>`;
      }
      case 'help':
        return `<ul class="tips help">${[
          { en: '🚶 Walk with the arrow keys / WASD, or drag on the screen.', th: '🚶 เดินด้วยปุ่มลูกศร / WASD หรือลากนิ้วบนจอ' },
          { en: '✨ Tap things with a sparkle to learn their names.', th: '✨ แตะสิ่งที่มีประกายเพื่อเรียนชื่อของมัน' },
          { en: '🔓 Find enough words in a place and the next place opens.', th: '🔓 หาคำในที่หนึ่งให้ครบ ที่ใหม่จะเปิดให้ไป' },
          { en: '🎙️ Turn on voice to talk with people nearby: that’s the real practice!', th: '🎙️ เปิดเสียงเพื่อคุยกับคนที่อยู่ใกล้ๆ นี่แหละการฝึกจริง!' },
          { en: '🪑 Sit at a table for a private chat.', th: '🪑 นั่งที่โต๊ะเพื่อคุยแบบส่วนตัว' },
          { en: '🐦 Tap me (top right) any time to open your passport.', th: '🐦 แตะฉัน (มุมขวาบน) เพื่อเปิดหนังสือเดินทางได้ทุกเมื่อ' },
        ]
          .map((x) => `<li>${esc(tr(x))}</li>`)
          .join('')}</ul>`;
    }
  };

  const tabs: [PassportTab, Bi][] = [
    ['passport', { en: '🛂 Passport', th: '🛂 พาสปอร์ต' }],
    ['words', { en: '📖 Words', th: '📖 คำศัพท์' }],
    ['practice', { en: '🎯 Practice', th: '🎯 ฝึก' }],
    ['help', { en: '❓ Help', th: '❓ วิธีเล่น' }],
  ];
  const render = () => {
    body.innerHTML = `<div class="g-head"><img src="${bird}" alt="" /><div><b>${tr({ en: 'Khun Thong', th: 'ขุนทอง' })}</b><small>${learnTh ? 'Learning Thai 🇹🇭' : 'กำลังเรียนภาษาอังกฤษ 🇬🇧'}</small></div></div>
      <div class="tabs">${tabs.map(([id, l]) => `<button class="${id === tab ? 'on' : ''}" data-ptab="${id}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="g-content">${content()}</div>`;
    const cv = body.querySelector<HTMLCanvasElement>('.pp-photo');
    if (cv) drawCharPreview(cv, app.profile.look, 0, 0);
  };
  body.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.ptab) {
      tab = b.dataset.ptab as PassportTab;
      if (tab === 'practice') quiz = null;
      return render();
    }
    if (b.dataset.word) {
      const w = allWords().find((x) => x.id === b.dataset.word);
      if (w) sayWord(w, learnTh);
      return;
    }
    if (b.dataset.replay !== undefined && quiz) return sayWord(quiz.w, learnTh);
    if (b.dataset.ans && quiz) {
      const ok = b.dataset.ans === quiz.w.id;
      const res = body.querySelector('.pr-result')!;
      body.querySelectorAll<HTMLButtonElement>('.pr-opt').forEach((x) => {
        x.disabled = true;
        x.classList.toggle('right', x.dataset.ans === quiz!.w.id);
      });
      if (ok) {
        streak++;
        progress('review');
        app.sound.coin();
      } else {
        streak = 0;
        b.classList.add('wrong');
      }
      res.innerHTML = `${ok ? '✅' : '❌'} ${quiz.w.icon} ${wordHtml(quiz.w, learnTh)} · ${wordMeaning(quiz.w, learnTh)}`;
      setTimeout(() => {
        newQuiz();
        render();
      }, 1600);
    }
  });
  void canMic;
  void sayIt;
  render();
}
