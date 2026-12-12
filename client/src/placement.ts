// The placement test: for players who already know some of the language. Twelve questions
// that get harder, three from each of Levels 0–3 (Pre-A1 up to B1–B2): what does this mean?
// Two right out of a level's three passes it; the first level you don't pass is where you
// start (pass them all and you start at Level 4, the Island of Idioms). Every mission before
// that counts as done. The questions are the story's own phrases (gatescript.json), so the
// test always matches what the levels teach.

import { MISSIONS, SCRIPT_DATA, gateLine, type Track } from './gatesdata';
import { placeAt } from './chapters';
import { thaiHtml, enKaraHtml } from './thai';
import { esc } from './util';

type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
type Bi = { en: string; th: string };
interface Q {
  learn: string;
  rom?: string;
  mean: string;
  options: string[];
}
const LEVEL_NAME: Bi[] = [
  { en: 'Level 0 · First words', th: 'ด่าน 0 · คำแรก' },
  { en: 'Level 1 · The Floating Market', th: 'ด่าน 1 · ตลาดน้ำ' },
  { en: 'Level 2 · Around town', th: 'ด่าน 2 · เที่ยวรอบเมือง' },
  { en: 'Level 3 · The Old Temple in the Jungle', th: 'ด่าน 3 · วัดเก่ากลางป่า' },
  { en: 'Level 4 · The Island of Idioms', th: 'ด่าน 4 · เกาะสำนวน' },
];
const shuffle = <T,>(a: T[]) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Three questions from a level: the things you say in its missions, with two other meanings from the same level. */
function questions(track: Track, level: number): Q[] {
  const P = track === 'en' ? 'E' : 'T';
  const ids = MISSIONS[track].filter((m) => m.id.startsWith(`${P}-${level}.`)).flatMap((m) => SCRIPT_DATA.missions[m.id]?.lines ?? []);
  const said = ids
    .map((id) => gateLine(id))
    .filter((l): l is NonNullable<typeof l> => !!l && l.who === 'you' && !!l.learn && !!l.mean && !l.learn.includes('[') && !/[([]/.test(l.mean));
  const pool = said.filter((l, i) => said.findIndex((x) => x.mean === l.mean) === i);
  return shuffle(pool)
    .slice(0, 3)
    .map((l) => {
      const others = shuffle(pool.filter((x) => x.mean !== l.mean)).slice(0, 2).map((x) => x.mean!);
      return { learn: l.learn!, rom: l.rom, mean: l.mean!, options: shuffle([l.mean!, ...others]) };
    });
}

export function openPlacement(openModal: Modal, track: Track, onPlaced: (level: number) => void) {
  const tl = (b: Bi) => b[track === 'en' ? 'en' : 'th'];
  const th = track === 'th' ? ' lang="th"' : '';
  let level = 0;
  let qs = questions(track, 0);
  let k = 0;
  let right = 0;
  const { body, close } = openModal(`<div class="npc story placement"><div class="story-head">🎯 ${esc(tl({ en: 'Placement test', th: 'แบบทดสอบวัดระดับ' }))}</div><div class="pl-body"></div></div>`);
  const box = body.querySelector<HTMLElement>('.pl-body')!;
  const phrase = (q: Q) => (track === 'en' ? `<div class="pl-q">${thaiHtml(q.learn, q.rom)}</div>` : `<div class="pl-q"><b>${esc(q.learn)}</b>${q.rom ? `<span class="tr-kara" lang="th">${enKaraHtml(q.rom)}</span>` : ''}</div>`);
  const finish = (start: number) => {
    box.innerHTML = `<p${th}>${esc(tl({ en: 'You start at:', th: 'คุณเริ่มที่:' }))}</p><p class="pl-result"${th}><b>${esc(tl(LEVEL_NAME[start]))}</b></p>
      <p class="tr-sub"${th}>${esc(
        start
          ? tl({ en: 'Every mission before it counts as done, and you can still play any of them from your Journey map.', th: 'ภารกิจก่อนหน้านั้นนับว่าผ่านแล้ว และยังเล่นได้ทุกภารกิจจากแผนที่เส้นทาง' })
          : tl({ en: 'The story starts at the very beginning. Have fun!', th: 'เริ่มเรื่องจากตอนแรกสุดเลย สนุกนะ!' }),
      )}</p><div class="ob-nav"><button class="primary" data-ok>${esc(tl({ en: 'Let’s go', th: 'ไปกันเลย' }))}</button></div>`;
    box.querySelector('[data-ok]')!.addEventListener('click', () => {
      if (start) placeAt(start);
      close();
      onPlaced(start);
    });
  };
  const next = () => {
    if (k === qs.length) {
      // a level is passed with two out of three
      if (right < 2 || !qs.length) return finish(level);
      if (level === 3) return finish(4);
      level += 1;
      qs = questions(track, level);
      k = 0;
      right = 0;
    }
    const q = qs[k];
    box.innerHTML = `<p class="pl-step"${th}>${esc(tl({ en: `Question ${level * 3 + k + 1} of 12`, th: `ข้อ ${level * 3 + k + 1} จาก 12` }))} · ${esc(tl(LEVEL_NAME[level]))}</p>
      <p${th}>${esc(tl({ en: 'What does this mean?', th: 'ประโยคนี้แปลว่าอะไร' }))}</p>${phrase(q)}
      <div class="pl-opts">${q.options.map((o, i) => `<button class="ghost" data-i="${i}"${th}>${esc(o)}</button>`).join('')}</div>
      <p class="tr-sub"${th}>${esc(tl({ en: 'Not sure? It’s fine to guess, or to stop here.', th: 'ไม่แน่ใจเหรอ เดาได้ หรือหยุดตรงนี้ก็ได้' }))} <button class="ghost small" data-stop>${esc(tl({ en: 'Start here', th: 'เริ่มตรงนี้' }))}</button></p>`;
  };
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.stop !== undefined) return finish(level);
    if (b.dataset.i === undefined) return;
    const q = qs[k];
    if (q.options[Number(b.dataset.i)] === q.mean) right += 1;
    k += 1;
    next();
  });
  next();
}
