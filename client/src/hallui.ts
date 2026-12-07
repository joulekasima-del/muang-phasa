// Board Game Sala: game names, the checkers board and the Word Match board.

import { ckMoves, LADDERS, SNAKES, STARS, SPY_MIN_PLAYERS, BINGO_SIZE, type CkState, type GameId, type MemView, type ChView, type SpyView, type LadView, type BingoView } from '../../shared/games';
import { WORDS as PARTY_WORDS, type Word } from '../../shared/words';
import { getUiLang } from './i18n';
import { t, bi } from './i18n';
import { esc } from './util';
import { thaiHtml } from './thai';
import { allWords } from './worddata';

export const GAME_INFO: Record<GameId, { icon: string; en: string; th: string; players: string }> = {
  // beginner-friendly first: word games, then the classic board games, then talking games
  free: { icon: '🎲', en: 'Choose a game', th: 'เลือกเกม', players: '1–4' }, // no game picked yet
  memory: { icon: '🃏', en: 'Word Match', th: 'จับคู่คำศัพท์', players: '1–4' },
  bingo: { icon: '🔢', en: 'Word Bingo', th: 'บิงโกคำศัพท์', players: '1–4' },
  ladders: { icon: '🐍', en: 'Snakes & Ladders', th: 'บันไดงู', players: '1–4' },
  checkers: { icon: '⚫', en: 'Checkers', th: 'หมากฮอส', players: '2' },
  chess: { icon: '♟️', en: 'Chess', th: 'หมากรุก', players: '2' },
  charades: { icon: '🎭', en: 'Charades', th: 'ใบ้คำ', players: '2–4' },
  spy: { icon: '🕵️', en: 'Spot the Spy', th: 'ใครคือสายลับ', players: '3–4' },
};
export const LEVEL_TAG = ['🌈', '🌱', '🌿', '🌳'];
export const LANG_TAG = { both: '🇹🇭 + 🇬🇧', th: '🇹🇭', en: '🇬🇧' };
export const SEAT_COLORS = ['#c9483b', '#3a2618', '#4f86c6', '#6aa84f'];

// ---------- Checkers ----------

export interface CkOpts {
  getState: () => CkState | undefined;
  myColor: () => 'r' | 'b' | null;
  seatName: (seat: number) => string | null;
  send: (m: { action: 'move'; from: number; to: number } | { action: 'resign' } | { action: 'new' }) => void;
}

export function mountCheckers(el: HTMLElement, o: CkOpts) {
  let selected: number | null = null;
  let armed = false;
  const render = () => {
    const st = o.getState();
    el.className = 'chess';
    if (!st) {
      el.innerHTML = `<p class="chess-status">${t('chessOffline')}</p>`;
      return;
    }
    const me = o.myColor();
    const flip = me === 'b';
    const red = o.seatName(0),
      black = o.seatName(1);
    const both = !!red && !!black;
    const myTurn = !!me && !st.result && st.turn === me && both;
    const legal = myTurn ? ckMoves(st) : [];
    if (st.mustFrom !== null && myTurn) selected = st.mustFrom;
    const targets = new Set(legal.filter((m) => m.from === selected).map((m) => m.to));
    const movable = new Set(legal.map((m) => m.from));
    let cells = '';
    for (let k = 0; k < 64; k++) {
      const i = flip ? 63 - k : k;
      const r = Math.floor(i / 8),
        c = i % 8;
      const p = st.board[i];
      const cls = ['sq', (r + c) % 2 ? 'dark' : 'light', st.last?.includes(i) ? 'last' : '', selected === i ? 'sel' : '', targets.has(i) ? 'dot' : '', movable.has(i) && selected === null ? 'can' : ''].join(' ');
      const piece = p === '.' ? '' : `<span class="ck ${p.toLowerCase() === 'r' ? 'r' : 'b'}">${p === 'R' || p === 'B' ? '👑' : ''}</span>`;
      cells += `<button class="${cls}" data-i="${i}">${piece}</button>`;
    }
    const nameOf = (col: 'r' | 'b') => (col === 'r' ? red : black);
    let status: string;
    if (st.result) status = `🏁 ${esc(nameOf(st.result) ?? (st.result === 'r' ? t('ckRed') : t('ckBlack')))} ${t('ckWins')}${st.reason === 'resign' ? ` · ${t('chessResigned')}` : ''}`;
    else if (!both) status = me ? `⏳ ${t('chessWaiting')}` : `⏳ ${t('chessWaitingWatch')}`;
    else if (myTurn) status = `👉 ${t('chessYourMove')}${st.mustFrom !== null ? ` · ${t('ckJumpAgain')}` : ''}`;
    else status = t('chessToMove').replace('{name}', esc(nameOf(st.turn) ?? ''));
    const player = (col: 'r' | 'b') =>
      `<div class="cp ${st.turn === col && !st.result ? 'turn' : ''}"><span class="ck ${col} mini"></span><span>${nameOf(col) ? esc(nameOf(col)!) : `<em>${t('chessEmptySeat')}</em>`}</span></div>`;
    const btns: string[] = [];
    if (me && !st.result && st.moves > 0) btns.push(`<button class="ghost small" data-act="resign">${armed ? t('chessResignConfirm') : `🏳️ ${t('chessResign')}`}</button>`);
    if (me && st.result) btns.push(`<button class="primary small" data-act="new">⚫ ${t('chessNew')}</button>`);
    el.innerHTML = `${flip ? player('r') : player('b')}<div class="board">${cells}</div>${flip ? player('b') : player('r')}
      <div class="chess-status">${status}</div>${btns.length ? `<div class="chess-btns">${btns.join('')}</div>` : ''}
      <div class="tp-help">${t('ckRules')}</div>`;
  };
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.act === 'resign') {
      if (armed) o.send({ action: 'resign' });
      armed = !armed;
      if (armed)
        setTimeout(() => {
          armed = false;
          render();
        }, 3000);
      render();
      return;
    }
    if (b.dataset.act === 'new') return o.send({ action: 'new' });
    const i = Number(b.dataset.i);
    if (Number.isNaN(i)) return;
    const st = o.getState();
    const me = o.myColor();
    if (!st || !me || st.turn !== me || st.result) return;
    const legal = ckMoves(st);
    if (selected !== null && legal.some((m) => m.from === selected && m.to === i)) {
      o.send({ action: 'move', from: selected, to: i });
      selected = null;
      return;
    }
    selected = legal.some((m) => m.from === i) ? i : null;
    render();
  };
  render();
  return { render };
}

// ---------- Word Match ----------

/** Picks word pairs (town words) for a new Word Match game at a level (0 = any; 1 = short words). */
export function pickPairs(level: number, n = 8) {
  const pool = allWords()
    .filter((w) => level === 0 || (level === 1 ? w.th.length <= 5 : level === 2 ? w.th.length <= 8 : w.th.length > 5))
    .map((w) => ({ th: w.th, en: w.en }));
  const seen = new Set<string>();
  const uniq = pool.filter((p) => !seen.has(p.th) && seen.add(p.th));
  for (let i = uniq.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [uniq[i], uniq[j]] = [uniq[j], uniq[i]];
  }
  return uniq.slice(0, n);
}

export interface MemOpts {
  getView: () => MemView | undefined;
  mySeat: () => number;
  seatName: (seat: number) => string | null;
  start: () => void;
  flip: (i: number) => void;
  speak: (text: string, lang: 'th' | 'en') => void;
}

export function mountMemory(el: HTMLElement, o: MemOpts) {
  const render = () => {
    const v = o.getView();
    el.className = 'mem';
    if (!v) {
      el.innerHTML = `<p class="tp-help">${t('memIntro')}</p><button class="primary small" data-start>🃏 ${t('memStart')}</button>`;
      return;
    }
    const me = o.mySeat();
    const turnName = o.seatName(v.turn);
    const cards = v.cards
      .map((c, i) => {
        const owner = v.matched[i];
        const up = !!c;
        const style = owner >= 0 ? `style="border-color:${SEAT_COLORS[owner]};background:${SEAT_COLORS[owner]}22"` : '';
        return `<button class="mcard ${up ? 'up' : ''} ${owner >= 0 ? 'got' : ''}" data-i="${i}" ${style}>${
          up ? `<small>${c!.lang === 'th' ? '🇹🇭' : '🇬🇧'}</small>${c!.lang === 'th' ? `<span class="th-line">${thaiHtml(c!.text)}</span>` : `<span lang="en">${esc(c!.text)}</span>`}` : '<span class="back">🏮</span>'
        }</button>`;
      })
      .join('');
    const scores = [0, 1, 2, 3]
      .filter((s) => o.seatName(s) || v.scores[s] > 0)
      .map((s) => `<span class="mscore ${v.turn === s && !v.done ? 'turn' : ''}" style="border-color:${SEAT_COLORS[s]}">${esc(o.seatName(s) ?? '—')}: <b>${v.scores[s]}</b></span>`)
      .join('');
    let status: string;
    if (v.done) {
      const best = Math.max(...v.scores);
      const winners = [0, 1, 2, 3].filter((s) => v.scores[s] === best && best > 0).map((s) => o.seatName(s) ?? '?');
      status = `🏁 ${t('memDone')} ${esc(winners.join(' & '))} 🎉`;
    } else status = v.turn === me ? `👉 ${t('memYourTurn')}` : `⏳ ${t('chessToMove').replace('{name}', esc(turnName ?? ''))}`;
    el.innerHTML = `<div class="mscores">${scores}</div><div class="mgrid">${cards}</div>
      <div class="chess-status">${status}</div>
      <div class="chess-btns"><button class="ghost small" data-start>🔄 ${t('memStart')}</button></div>
      <div class="tp-help">${t('memHelp')}</div>`;
  };
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.start !== undefined) return o.start();
    const i = Number(b.dataset.i);
    const v = o.getView();
    if (!v || Number.isNaN(i)) return;
    const c = v.cards[i];
    if (c) o.speak(c.text, c.lang); // tap a face-up card to hear it
    else o.flip(i);
  };
  render();
  return { render };
}

export function tableTitle(id: string, title?: string) {
  return title?.trim() || `${t('tableWord')} ${id.split('-')[1]}`;
}
export const gameName = (g: GameId) => `${GAME_INFO[g].icon} ${bi(GAME_INFO[g])}`;

// ---------- shared bits for the party games ----------

/** A word card in both languages (the table's language first), with 🔊 buttons. */
function wordCard(w: Word, lang: 'both' | 'th' | 'en', big = true) {
  const first: 'th' | 'en' = lang === 'th' ? 'th' : lang === 'en' ? 'en' : getUiLang() === 'th' ? 'en' : 'th';
  const second = first === 'th' ? 'en' : 'th';
  // Thai is shown as karaoke first (Thai alphabet second) to English speakers
  const line = (l: 'th' | 'en') => (l === 'th' ? `<span class="th-line">${thaiHtml(w.th, w.rom)}</span>` : `<span lang="en">${esc(w.en)}</span>`);
  return `<div class="wcard ${big ? 'big' : ''}">
    <div class="w1">${line(first)} <button class="icon" data-say-w="${esc(w[first])}" data-lang="${first}">🔊</button></div>
    <div class="w2">${line(second)} <button class="icon" data-say-w="${esc(w[second])}" data-lang="${second}">🔊</button></div>
  </div>`;
}
function scoreChips(scores: number[], seatName: (s: number) => string | null, highlight = -1) {
  return [0, 1, 2, 3]
    .filter((s) => seatName(s) || scores[s] > 0)
    .map((s) => `<span class="mscore ${s === highlight ? 'turn' : ''}" style="border-color:${SEAT_COLORS[s]}">${esc(seatName(s) ?? '—')}: <b>${scores[s]}</b></span>`)
    .join('');
}
function wireSay(el: HTMLElement, speak: (t: string, l: 'th' | 'en') => void) {
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-say-w]');
    if (b) speak(b.dataset.sayW!, b.dataset.lang as 'th' | 'en');
  });
}

interface PartyOpts<V> {
  getView: () => V | undefined;
  mySeat: () => number;
  seatName: (seat: number) => string | null;
  seated: () => number[]; // occupied seats
  lang: () => 'both' | 'th' | 'en';
  send: (action: string, extra?: { arg?: number; i?: number }) => void;
  speak: (text: string, lang: 'th' | 'en') => void;
}

// ---------- Charades ----------

let chInterval = 0;
const seenAt = new WeakMap<object, number>();

export function mountCharades(el: HTMLElement, o: PartyOpts<ChView>) {
  clearInterval(chInterval);
  let tickSent: object | null = null;
  const render = () => {
    const v = o.getView();
    el.className = 'party';
    if (!v) {
      el.innerHTML = `<p class="tp-help">${t('chIntro')}</p><button class="primary small" data-act="new">🎭 ${t('memStart')}</button>`;
      return;
    }
    if (!seenAt.has(v)) seenAt.set(v, Date.now());
    const left = Math.max(0, v.left - (Date.now() - seenAt.get(v)!));
    const timeUp = v.phase === 'between' || left <= 0;
    if (v.phase === 'round' && left <= 0 && tickSent !== v) {
      tickSent = v;
      o.send('tick');
    }
    const me = o.mySeat();
    const desc = o.seatName(v.describer) ?? '?';
    const secs = Math.ceil(left / 1000);
    let body: string;
    if (!timeUp && v.word) {
      const others = o.seated().filter((s) => s !== me);
      body = `<div class="tp-help">${t('chYouDescribe')}</div>${wordCard(v.word, o.lang())}
        <div class="tp-help">${t('chWhoGuessed')}</div>
        <div class="chip-btns">${others.map((s) => `<button class="primary small" data-got="${s}">✓ ${esc(o.seatName(s) ?? '')}</button>`).join('')}
        <button class="ghost small" data-act="skip">⏭ ${t('chSkip')}</button></div>`;
    } else if (!timeUp) {
      body = `<div class="big-msg">🎭 ${t('chGuess').replace('{name}', esc(desc))}</div>`;
    } else {
      const nextName = o.seatName(o.seated().filter((s) => s > v.describer)[0] ?? o.seated()[0]) ?? '';
      body = `<div class="big-msg">⏰ ${t('chTimeUp')}</div>${v.lastWord ? `<div class="tp-help">${t('chLastWord')}</div>${wordCard(v.lastWord, o.lang(), false)}` : ''}
        <button class="primary small" data-act="next">▶ ${t('chNext').replace('{name}', esc(nextName))}</button>`;
    }
    el.innerHTML = `<div class="mscores">${scoreChips(v.scores, o.seatName, v.describer)}</div>
      <div class="party-top"><span>${t('chRound')} ${v.round} · 🎭 ${esc(desc)}</span>${timeUp ? '' : `<span class="countdown ${secs <= 10 ? 'hurry' : ''}">⏱ ${secs}s</span>`}</div>
      ${body}<div class="tp-help">${t('chHelp')} ${v.got ? `· ✓ ${v.got}` : ''}</div>
      <div class="chess-btns"><button class="ghost small" data-act="new">🔄 ${t('memStart')}</button></div>`;
  };
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.got) o.send('got', { arg: Number(b.dataset.got) });
    else if (b.dataset.act) o.send(b.dataset.act);
  };
  wireSay(el, o.speak);
  render();
  chInterval = window.setInterval(() => {
    if (!el.isConnected) return clearInterval(chInterval);
    const v = o.getView();
    if (v && v.phase === 'round') render();
  }, 1000);
  return { render };
}

// ---------- Spot the Spy ----------

export function mountSpy(el: HTMLElement, o: PartyOpts<SpyView>) {
  const render = () => {
    const v = o.getView();
    el.className = 'party';
    const enough = o.seated().length >= SPY_MIN_PLAYERS;
    if (!v) {
      el.innerHTML = `<p class="tp-help">${t('spyIntro')}</p>${
        enough ? `<button class="primary small" data-act="new">🕵️ ${t('memStart')}</button>` : `<p class="tp-help">⏳ ${t('spyNeed')}</p>`
      }`;
      return;
    }
    const me = o.mySeat();
    const name = (s: number) => esc(o.seatName(s) ?? '?');
    const order = v.players.map((p) => `<span class="mscore ${v.phase === 'describe' && p === v.speaker ? 'turn' : ''}" style="border-color:${SEAT_COLORS[p]}">${name(p)}${v.voted.includes(p) && v.phase === 'vote' ? ' ✓' : ''}</span>`).join('');
    let body = '';
    if (v.myWord) body += `<div class="tp-help">🤫 ${t('spyYourWord')}</div>${wordCard(v.myWord, o.lang())}`;
    if (v.phase === 'describe') {
      body += v.speaker === me
        ? `<div class="big-msg">🗣 ${t('spyYourTurn')}</div><button class="primary small" data-act="done">✓ ${t('spyDone')}</button>`
        : `<div class="big-msg">🗣 ${t('spyListening').replace('{name}', name(v.speaker))}</div>`;
    } else if (v.phase === 'decide') {
      body += `<div class="big-msg">${t('spyDecide')}</div><div class="chip-btns"><button class="primary small" data-act="votenow">🗳 ${t('spyVoteNow')}</button><button class="ghost small" data-act="more">🔁 ${t('spyMore')}</button></div>`;
    } else if (v.phase === 'vote') {
      const iVoted = v.voted.includes(me);
      body += iVoted
        ? `<div class="big-msg">⏳ ${t('spyWaitVotes')}</div>`
        : `<div class="big-msg">🗳 ${t('spyWho')}</div><div class="chip-btns">${v.players
            .filter((p) => p !== me && o.seated().includes(p))
            .map((p) => `<button class="primary small" data-vote="${p}">${name(p)}</button>`)
            .join('')}</div>`;
    } else if (v.reveal) {
      const r = v.reveal;
      body += `<div class="big-msg">${r.caught ? `🎉 ${t('spyCaught').replace('{name}', name(r.spy))}` : `🕵️ ${t('spyEscaped').replace('{name}', name(r.spy))}`}</div>
        <div class="spy-words"><div><small>${t('spyCommon')}</small>${wordCard(r.common, o.lang(), false)}</div><div><small>${t('spySpyWord')}</small>${wordCard(r.spyWord, o.lang(), false)}</div></div>
        ${enough ? `<button class="primary small" data-act="new">🔄 ${t('spyAgain')}</button>` : ''}`;
    }
    el.innerHTML = `<div class="party-top"><span>${t('chRound')} ${v.round}</span></div><div class="mscores">${order}</div>${body}
      <div class="mscores">${scoreChips(v.scores, o.seatName)}</div><div class="tp-help">${t('spyHelp')}</div>`;
  };
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.vote) o.send('vote', { arg: Number(b.dataset.vote) });
    else if (b.dataset.act) o.send(b.dataset.act);
  };
  wireSay(el, o.speak);
  render();
  return { render };
}

// ---------- Snakes & Ladders ----------

function squareXY(n: number, cell: number) {
  const row = Math.floor((n - 1) / 10);
  const col = row % 2 === 0 ? (n - 1) % 10 : 9 - ((n - 1) % 10);
  return { x: col * cell + cell / 2, y: (9 - row) * cell + cell / 2 };
}

function drawLadderBoard(cv: HTMLCanvasElement, v: LadView | undefined, size: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = size * dpr;
  cv.height = size * dpr;
  cv.style.width = `${size}px`;
  cv.style.height = `${size}px`;
  const c = cv.getContext('2d')!;
  c.scale(dpr, dpr);
  const cell = size / 10;
  for (let n = 1; n <= 100; n++) {
    const { x, y } = squareXY(n, cell);
    c.fillStyle = n % 2 ? '#f6e7c4' : '#cfe3b0';
    if (STARS.includes(n)) c.fillStyle = '#fff3a6';
    c.fillRect(x - cell / 2, y - cell / 2, cell, cell);
    c.fillStyle = 'rgba(58,38,24,0.55)';
    c.font = `${Math.max(7, cell * 0.24)}px 'Chakra Petch', sans-serif`;
    c.fillText(String(n), x - cell / 2 + 2, y - cell / 2 + cell * 0.28);
    if (STARS.includes(n)) {
      c.font = `${cell * 0.42}px sans-serif`;
      c.fillText('⭐', x - cell * 0.2, y + cell * 0.3);
    }
  }
  // ladders: two rails and rungs
  for (const [a, b] of Object.entries(LADDERS)) {
    const p = squareXY(Number(a), cell),
      q = squareXY(b, cell);
    const dx = q.x - p.x,
      dy = q.y - p.y,
      len = Math.hypot(dx, dy);
    const nx = (-dy / len) * cell * 0.14,
      ny = (dx / len) * cell * 0.14;
    c.strokeStyle = '#8a5634';
    c.lineWidth = Math.max(2, cell * 0.07);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(p.x + nx * s, p.y + ny * s);
      c.lineTo(q.x + nx * s, q.y + ny * s);
      c.stroke();
    }
    const rungs = Math.max(2, Math.floor(len / (cell * 0.45)));
    for (let i = 1; i < rungs; i++) {
      const f = i / rungs;
      c.beginPath();
      c.moveTo(p.x + dx * f - nx, p.y + dy * f - ny);
      c.lineTo(p.x + dx * f + nx, p.y + dy * f + ny);
      c.stroke();
    }
  }
  // snakes: wavy green bodies with a head at the top
  for (const [a, b] of Object.entries(SNAKES)) {
    const h = squareXY(Number(a), cell),
      tl = squareXY(b, cell);
    const dx = tl.x - h.x,
      dy = tl.y - h.y,
      len = Math.hypot(dx, dy);
    const nx = -dy / len,
      ny = dx / len;
    c.strokeStyle = '#4f9145';
    c.lineWidth = Math.max(3, cell * 0.16);
    c.lineCap = 'round';
    c.beginPath();
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const wave = Math.sin(f * Math.PI * 3) * cell * 0.22 * (1 - f * 0.5);
      const x = h.x + dx * f + nx * wave,
        y = h.y + dy * f + ny * wave;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    c.fillStyle = '#3f7a39';
    c.beginPath();
    c.arc(h.x, h.y, cell * 0.17, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(h.x - cell * 0.08, h.y - cell * 0.06, 2, 2);
    c.fillRect(h.x + cell * 0.05, h.y - cell * 0.06, 2, 2);
  }
  // players
  if (v)
    v.players.forEach((seat, k) => {
      const n = v.pos[seat];
      const base = n > 0 ? squareXY(n, cell) : { x: cell * (0.3 + k * 0.35), y: size - cell * 0.25 };
      const off = [
        [-0.2, -0.15],
        [0.2, -0.15],
        [-0.2, 0.2],
        [0.2, 0.2],
      ][k % 4];
      const x = n > 0 ? base.x + off[0] * cell : base.x,
        y = n > 0 ? base.y + off[1] * cell : base.y;
      c.fillStyle = SEAT_COLORS[seat];
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, cell * 0.19, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    });
}

export function mountLadders(el: HTMLElement, o: PartyOpts<LadView>) {
  let reveal = false;
  let lastChallenge: Word | null = null;
  const render = () => {
    const v = o.getView();
    el.className = 'party';
    const size = Math.min(340, Math.max(220, window.innerWidth - 70));
    if (!v) {
      el.innerHTML = `<p class="tp-help">${t('ladIntro')}</p><canvas class="lad"></canvas><button class="primary small" data-act="new">🐍 ${t('memStart')}</button>`;
      drawLadderBoard(el.querySelector('canvas')!, undefined, size);
      return;
    }
    if (v.challenge !== lastChallenge) (reveal = false), (lastChallenge = v.challenge);
    const me = o.mySeat();
    const name = (s: number) => esc(o.seatName(s) ?? '?');
    const here = v.players.filter((p) => o.seated().includes(p));
    const turn = here.includes(v.turn) ? v.turn : here[0];
    let msg = '';
    if (v.last) {
      const ev = v.last.event === 'ladder' ? `🪜 ${t('ladLadder')}` : v.last.event === 'snake' ? `🐍 ${t('ladSnake')}` : v.last.event === 'star' ? '⭐' : '';
      msg = `🎲 ${name(v.last.seat)} ${t('ladRolled')} <b>${v.last.roll}</b> → ${v.last.to} ${ev}`;
    }
    const challenge = v.challenge
      ? `<div class="challenge"><b>⭐ ${t('ladChallenge').replace('{name}', name(v.last!.seat))}</b>
          <div class="w1">${esc(getUiLang() === 'th' ? v.challenge.th : v.challenge.en)}</div>
          ${reveal ? wordCard(v.challenge, o.lang(), false) : `<button class="ghost small" data-reveal>👀 ${t('showAnswer')}</button>`}</div>`
      : '';
    const status = v.winner >= 0 ? `🏆 ${name(v.winner)} ${t('ckWins')}` : turn === me ? `👉 ${t('ladYourTurn')}` : `⏳ ${t('chessToMove').replace('{name}', name(turn))}`;
    el.innerHTML = `<div class="mscores">${v.players
      .map((p) => `<span class="mscore ${p === turn && v.winner < 0 ? 'turn' : ''}" style="border-color:${SEAT_COLORS[p]}"><i class="dotc" style="background:${SEAT_COLORS[p]}"></i>${name(p)}: ${v.pos[p] || '–'}</span>`)
      .join('')}</div>
      <canvas class="lad"></canvas>
      <div class="chess-status">${status}</div>${msg ? `<div class="tp-help">${msg}</div>` : ''}${challenge}
      <div class="chess-btns">${turn === me && v.winner < 0 ? `<button class="primary small" data-act="roll">🎲 ${t('ladRoll')}</button>` : ''}<button class="ghost small" data-act="new">🔄 ${t('memStart')}</button></div>
      <div class="tp-help">${t('ladHelp')}</div>`;
    drawLadderBoard(el.querySelector('canvas')!, v, size);
  };
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.reveal !== undefined) {
      reveal = true;
      render();
    } else if (b.dataset.act) o.send(b.dataset.act);
  };
  wireSay(el, o.speak);
  render();
  return { render };
}

// ---------- Word Bingo ----------

/**
 * Your card has words in the language you learn; the caller shows the word in your own
 * language (🔊 says it in the one you learn). Tap the match. A full line wins.
 */
export function mountBingo(el: HTMLElement, o: PartyOpts<BingoView>) {
  let heard = 0;
  const tr = (x: { en: string; th: string }) => x[getUiLang()];
  const render = () => {
    const v = o.getView();
    el.className = 'party';
    const learn: 'th' | 'en' = o.lang() === 'th' ? 'th' : o.lang() === 'en' ? 'en' : getUiLang() === 'th' ? 'en' : 'th';
    const own: 'th' | 'en' = learn === 'th' ? 'en' : 'th';
    if (!v) {
      el.innerHTML = `<p class="tp-help">${esc(tr({ en: 'Everyone gets a card of words. A word is called in your own language: find it on your card in the language you learn. A full row, column or diagonal wins!', th: 'ทุกคนได้การ์ดคำศัพท์ ระบบจะเรียกคำเป็นภาษาของคุณ ให้หาคำนั้นบนการ์ดในภาษาที่กำลังเรียน ครบแถว คอลัมน์ หรือแนวทแยงก่อน ชนะ!' }))}</p>
        <button class="primary small" data-act="new">🔢 ${t('memStart')}</button>`;
      return;
    }
    const me = o.mySeat();
    const card = v.cards[me] ?? [];
    const last = v.called[v.called.length - 1];
    if (v.called.length > heard && last !== undefined) {
      heard = v.called.length;
      o.speak(PARTY_WORDS[last][learn], learn);
    }
    const cell = (w: number, i: number) => {
      const word = PARTY_WORDS[w];
      const marked = v.marks[me][i];
      const txt = learn === 'th' ? `<span class="th-line">${thaiHtml(word.th, word.rom)}</span>` : `<span lang="en">${esc(word.en)}</span>`;
      return `<button class="bg-cell ${marked ? 'on' : ''}" data-mark="${i}" ${marked || v.winner >= 0 ? 'disabled' : ''}>${txt}</button>`;
    };
    const lastW = last !== undefined ? PARTY_WORDS[last] : null;
    const left = v.marks.map((m, s) => ({ s, n: m.filter(Boolean).length })).filter((x) => v.cards[x.s]?.length);
    el.innerHTML = `<div class="mscores">${left.map((x) => `<span class="mscore" style="border-color:${SEAT_COLORS[x.s]}">${esc(o.seatName(x.s) ?? '?')}: <b>${x.n}</b></span>`).join('')}</div>
      <div class="bg-call">${lastW ? `<small>${esc(tr({ en: 'Find:', th: 'หาคำว่า:' }))}</small> <b ${own === 'th' ? 'lang="th"' : ''}>${esc(lastW[own])}</b> <button class="icon" data-say-w="${esc(lastW[learn])}" data-lang="${learn}">🔊</button>` : esc(tr({ en: 'Press Next word to start', th: 'กด คำต่อไป เพื่อเริ่ม' }))}</div>
      ${card.length ? `<div class="bg-card" style="grid-template-columns:repeat(${BINGO_SIZE},1fr)">${card.map(cell).join('')}</div>` : `<p class="tp-help">${esc(tr({ en: 'You joined after the deal: watch this one, then start a new game.', th: 'คุณมาหลังแจกการ์ด ดูรอบนี้ก่อน แล้วเริ่มเกมใหม่นะ' }))}</p>`}
      <div class="chess-status">${v.winner >= 0 ? `🏆 ${esc(o.seatName(v.winner) ?? '?')} BINGO!` : ''}</div>
      <div class="chess-btns">${v.winner < 0 ? `<button class="primary small" data-act="call">🔔 ${esc(tr({ en: 'Next word', th: 'คำต่อไป' }))}</button>` : ''}<button class="ghost small" data-act="new">🔄 ${t('memStart')}</button></div>`;
  };
  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.mark !== undefined) {
      const v = o.getView();
      const i = Number(b.dataset.mark);
      if (v && !v.called.includes(v.cards[o.mySeat()][i])) {
        b.classList.add('nope');
        setTimeout(() => b.classList.remove('nope'), 500);
        return;
      }
      o.send('mark', { i });
    } else if (b.dataset.act) o.send(b.dataset.act);
  };
  wireSay(el, o.speak);
  render();
  return { render };
}
