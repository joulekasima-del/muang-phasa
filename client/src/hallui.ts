// Board Game Sala: game names, the checkers board and the Word Match board.

import { ckMoves, type CkState, type GameId, type MemView } from '../../shared/games';
import { t, bi } from './i18n';
import { esc } from './util';
import { PHRASES, phraseLevel } from './content';

export const GAME_INFO: Record<GameId, { icon: string; en: string; th: string; players: string }> = {
  free: { icon: '💬', en: 'Chat & cards', th: 'คุยเล่น & การ์ด', players: '1–4' },
  memory: { icon: '🃏', en: 'Word Match', th: 'จับคู่คำศัพท์', players: '1–4' },
  checkers: { icon: '⚫', en: 'Checkers', th: 'หมากฮอส', players: '2' },
  chess: { icon: '♟️', en: 'Chess', th: 'หมากรุก', players: '2' },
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

/** Picks word pairs (short phrases) for a new Word Match game at a level (0 = any). */
export function pickPairs(level: number, n = 8) {
  const pool = Object.values(PHRASES)
    .flat()
    .filter((p) => (level === 0 || phraseLevel(p) === level) && p.th.length <= 18 && p.en.length <= 26)
    .map((p) => ({ th: p.th.split(' / ')[0], en: p.en }));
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
          up ? `<small>${c!.lang === 'th' ? '🇹🇭' : '🇬🇧'}</small><span lang="${c!.lang}">${esc(c!.text)}</span>` : '<span class="back">🏮</span>'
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
