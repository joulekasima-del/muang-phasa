// The chess board shown at the Chess Pavilion: playable when you're seated,
// read-only when you're watching. The server checks every move.

import { Chess, type Square } from 'chess.js';
import type { ChessState } from '../../shared/protocol';
import { pieceUrl } from './art';
import { t } from './i18n';
import { esc } from './util';

export interface BoardOpts {
  table: string;
  getState: () => ChessState | undefined;
  /** 'w' or 'b' when I'm seated at this table, null when watching. */
  myColor: () => 'w' | 'b' | null;
  /** Name of whoever sits in seat 0 (white) / seat 1 (black). */
  seatName: (seat: number) => string | null;
  send: (msg: { action: 'move'; from: string; to: string; promotion?: 'q' | 'r' | 'b' | 'n' } | { action: 'resign' } | { action: 'new' }) => void;
}

const FILES = 'abcdefgh';
const REASON_KEY = {
  checkmate: 'chessCheckmate',
  resign: 'chessResigned',
  stalemate: 'chessStalemate',
  repetition: 'chessRepetition',
  insufficient: 'chessInsufficient',
  fifty: 'chessFifty',
} as const;

export function mountBoard(el: HTMLElement, o: BoardOpts) {
  let selected: Square | null = null;
  let promo: { from: Square; to: Square } | null = null;
  let resignArmed = false;

  const render = () => {
    const st = o.getState();
    el.className = 'chess';
    if (!st) {
      el.innerHTML = `<p class="chess-status">${t('chessOffline')}</p>`;
      return;
    }
    const game = new Chess(st.fen);
    const me = o.myColor();
    const flip = me === 'b';
    const whiteName = o.seatName(0);
    const blackName = o.seatName(1);
    const bothSeated = !!whiteName && !!blackName;
    const myTurn = !!me && !st.result && game.turn() === me && bothSeated;

    // legal targets for the selected piece
    const targets = new Map<string, boolean>();
    if (selected && myTurn) for (const m of game.moves({ square: selected, verbose: true })) targets.set(m.to, !!m.promotion);

    // king in check
    let checkSq = '';
    if (game.isCheck()) {
      const b = game.board();
      b.forEach((row, r) => row.forEach((p, f) => p?.type === 'k' && p.color === game.turn() && (checkSq = FILES[f] + (8 - r))));
    }

    let cells = '';
    for (let i = 0; i < 64; i++) {
      const r = flip ? 7 - Math.floor(i / 8) : Math.floor(i / 8);
      const f = flip ? 7 - (i % 8) : i % 8;
      const sq = (FILES[f] + (8 - r)) as Square;
      const p = game.get(sq);
      const dark = (r + f) % 2 === 1;
      const cls = [
        'sq',
        dark ? 'dark' : 'light',
        st.last && (st.last.from === sq || st.last.to === sq) ? 'last' : '',
        selected === sq ? 'sel' : '',
        targets.has(sq) ? (p ? 'cap' : 'dot') : '',
        checkSq === sq ? 'check' : '',
      ].join(' ');
      const coordFile = (flip ? r === 0 : r === 7) ? `<i class="cf">${FILES[f]}</i>` : '';
      const coordRank = (flip ? f === 7 : f === 0) ? `<i class="cr">${8 - r}</i>` : '';
      cells += `<button class="${cls}" data-sq="${sq}">${p ? `<img src="${pieceUrl(p.type, p.color)}" alt="${p.color}${p.type}" draggable="false"/>` : ''}${coordFile}${coordRank}</button>`;
    }

    // status line
    let status: string;
    if (st.result) {
      const who = st.result === '1-0' ? t('chessWhiteWins') : st.result === '0-1' ? t('chessBlackWins') : t('chessDraw');
      status = `🏁 ${who} · ${t(REASON_KEY[st.reason ?? 'checkmate'])}`;
    } else if (!bothSeated) status = me ? `⏳ ${t('chessWaiting')}` : `⏳ ${t('chessWaitingWatch')}`;
    else if (myTurn) status = `👉 ${t('chessYourMove')}${game.isCheck() ? ` · ${t('chessCheck')}` : ''}`;
    else {
      const turnName = game.turn() === 'w' ? whiteName : blackName;
      status = `${game.turn() === 'w' ? '⚪' : '⚫'} ${t('chessToMove').replace('{name}', esc(turnName ?? ''))}${game.isCheck() ? ` · ${t('chessCheck')}` : ''}`;
    }

    const player = (color: 'w' | 'b', name: string | null) =>
      `<div class="cp ${game.turn() === color && !st.result ? 'turn' : ''}"><img src="${pieceUrl('k', color)}" alt=""/><span>${name ? esc(name) : `<em>${t('chessEmptySeat')}</em>`}</span></div>`;
    const top = flip ? player('w', whiteName) : player('b', blackName);
    const bottom = flip ? player('b', blackName) : player('w', whiteName);

    const buttons: string[] = [];
    if (me && !st.result && st.moves.length > 0) buttons.push(`<button class="ghost small" data-act="resign">${resignArmed ? t('chessResignConfirm') : `🏳️ ${t('chessResign')}`}</button>`);
    if (me && (st.result || st.moves.length === 0) && st.moves.length > 0) buttons.push(`<button class="primary small" data-act="new">♟️ ${t('chessNew')}</button>`);

    el.innerHTML = `${top}
      <div class="board">${cells}</div>
      ${bottom}
      <div class="chess-status">${status}</div>
      ${promo ? `<div class="promo"><span>${t('chessPromote')}</span>${['q', 'r', 'b', 'n'].map((p) => `<button data-promo="${p}"><img src="${pieceUrl(p, me ?? 'w')}" alt="${p}"/></button>`).join('')}</div>` : ''}
      ${buttons.length ? `<div class="chess-btns">${buttons.join('')}</div>` : ''}
      <div class="chess-moves">${st.moves.map((m, i) => (i % 2 === 0 ? `<b>${i / 2 + 1}.</b>` : '') + `<span>${esc(m)}</span>`).join(' ')}</div>`;
  };

  el.onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const st = o.getState();
    if (!st) return;
    if (b.dataset.act === 'resign') {
      if (resignArmed) {
        o.send({ action: 'resign' });
        resignArmed = false;
      } else {
        resignArmed = true;
        setTimeout(() => {
          resignArmed = false;
          render();
        }, 3000);
      }
      render();
      return;
    }
    if (b.dataset.act === 'new') {
      o.send({ action: 'new' });
      return;
    }
    if (b.dataset.promo && promo) {
      o.send({ action: 'move', from: promo.from, to: promo.to, promotion: b.dataset.promo as 'q' | 'r' | 'b' | 'n' });
      promo = null;
      selected = null;
      render();
      return;
    }
    const sq = b.dataset.sq as Square | undefined;
    if (!sq) return;
    const me = o.myColor();
    if (!me || st.result) return;
    const game = new Chess(st.fen);
    if (game.turn() !== me) return;
    const p = game.get(sq);
    if (selected) {
      const mv = game.moves({ square: selected, verbose: true }).find((m) => m.to === sq);
      if (mv) {
        if (mv.promotion) promo = { from: selected, to: sq };
        else {
          o.send({ action: 'move', from: selected, to: sq });
          selected = null;
        }
        render();
        return;
      }
    }
    selected = p && p.color === me && selected !== sq ? sq : null;
    promo = null;
    render();
  };

  render();
  return { render };
}
