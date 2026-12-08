// The character creator (like the wardrobe mirror in a game): a turning preview on a
// coloured card, a big face portrait, and ◀ ▶ rows for every part. Used at the arrival
// photo and at the wardrobe mirror in your room at the inn.

import type { Look } from '../../shared/protocol';
import { drawChar, SKINS, HAIR_COLORS, OUTFITS, EYE_COLORS, HAIR_STYLES, EYE_STYLES, BROW_STYLES, BEARD_STYLES, OUTFIT_STYLES } from './art';

type Bi = { en: string; th: string };
type Key = 'skin' | 'eyes' | 'eyeColor' | 'brows' | 'hair' | 'hairColor' | 'beard' | 'style' | 'outfit';

const NAMES: Partial<Record<Key, Bi[]>> = {
  eyes: [
    { en: 'Dots', th: 'จุด' },
    { en: 'Big', th: 'ตาโต' },
    { en: 'Smiling', th: 'ยิ้มตา' },
    { en: 'Lashes', th: 'ขนตา' },
  ],
  eyeColor: [
    { en: 'Dark brown', th: 'น้ำตาลเข้ม' },
    { en: 'Brown', th: 'น้ำตาล' },
    { en: 'Blue', th: 'ฟ้า' },
    { en: 'Green', th: 'เขียว' },
    { en: 'Hazel', th: 'น้ำตาลอ่อน' },
    { en: 'Violet', th: 'ม่วง' },
  ],
  brows: [
    { en: 'None', th: 'ไม่มี' },
    { en: 'Thin', th: 'บาง' },
    { en: 'Thick', th: 'หนา' },
    { en: 'Arched', th: 'โก่ง' },
  ],
  hair: [
    { en: 'Short', th: 'สั้น' },
    { en: 'Long', th: 'ยาว' },
    { en: 'Bun', th: 'มวย' },
    { en: 'Bob', th: 'บ็อบ' },
    { en: 'Spiky', th: 'ตั้ง' },
    { en: 'Twin buns', th: 'มวยคู่' },
    { en: 'Ponytail', th: 'หางม้า' },
    { en: 'Crew cut', th: 'เกรียน' },
  ],
  beard: [
    { en: 'None', th: 'ไม่มี' },
    { en: 'Stubble', th: 'หนวดเครา' },
    { en: 'Moustache', th: 'หนวด' },
    { en: 'Full beard', th: 'เคราเต็ม' },
  ],
  style: [
    { en: 'Tee', th: 'เสื้อยืด' },
    { en: 'Dress', th: 'ชุดเดรส' },
    { en: 'Chud thai', th: 'ชุดไทย' },
    { en: 'Overalls', th: 'เอี๊ยม' },
    { en: 'Hoodie', th: 'ฮู้ดดี้' },
  ],
};
const ROWS: { k: Key; label: Bi; n: number; colors?: string[] }[] = [
  { k: 'skin', label: { en: 'Skin', th: 'สีผิว' }, n: SKINS.length, colors: SKINS },
  { k: 'eyes', label: { en: 'Eyes', th: 'ดวงตา' }, n: EYE_STYLES },
  { k: 'eyeColor', label: { en: 'Eye colour', th: 'สีตา' }, n: EYE_COLORS.length, colors: EYE_COLORS },
  { k: 'brows', label: { en: 'Eyebrows', th: 'คิ้ว' }, n: BROW_STYLES },
  { k: 'hair', label: { en: 'Hair style', th: 'ทรงผม' }, n: HAIR_STYLES },
  { k: 'hairColor', label: { en: 'Hair colour', th: 'สีผม' }, n: HAIR_COLORS.length, colors: HAIR_COLORS },
  { k: 'beard', label: { en: 'Beard', th: 'หนวดเครา' }, n: BEARD_STYLES },
  { k: 'style', label: { en: 'Outfit', th: 'ชุด' }, n: OUTFIT_STYLES },
  { k: 'outfit', label: { en: 'Outfit colour', th: 'สีชุด' }, n: OUTFITS.length, colors: OUTFITS },
];
const BACKDROPS = ['#f2c14e', '#9fd0f0', '#a6d66a', '#f6a8c0', '#cdb6e8', '#e8d9b5'];

/** Fills `el` with the creator. Returns a getter for the look. */
export function mountCreator(el: HTMLElement, start: Look, lang: 'en' | 'th', onChange?: (l: Look) => void) {
  const tr = (b: Bi) => b[lang];
  const look: Look = { style: 0, eyes: 0, eyeColor: 0, brows: 1, beard: 0, ...start };
  let dir = 0;
  let bg = 0;
  el.innerHTML = `<div class="cc">
    <div class="cc-left">
      <div class="cc-card"><canvas class="cc-preview" width="16" height="24"></canvas>
        <div class="cc-rot"><button data-rot="-1" aria-label="${tr({ en: 'Turn left', th: 'หมุนซ้าย' })}">⟲</button><span>${tr({ en: 'Turn', th: 'หมุน' })}</span><button data-rot="1" aria-label="${tr({ en: 'Turn right', th: 'หมุนขวา' })}">⟳</button></div></div>
      <canvas class="cc-face" width="16" height="14"></canvas>
      <button class="cc-bg">🎨 ${tr({ en: 'Card colour', th: 'สีพื้นหลัง' })}</button>
    </div>
    <div class="cc-rows">${ROWS.map(
      (r) => `<div class="cc-row" data-k="${r.k}"><span class="cc-label">${tr(r.label)}</span>
        <button data-d="-1" aria-label="◀">◀</button><b class="cc-val"></b><button data-d="1" aria-label="▶">▶</button></div>`,
    ).join('')}
      <button class="cc-random">🎲 ${tr({ en: 'Random', th: 'สุ่ม' })}</button>
    </div>
  </div>`;
  const preview = el.querySelector<HTMLCanvasElement>('.cc-preview')!;
  const face = el.querySelector<HTMLCanvasElement>('.cc-face')!;
  const card = el.querySelector<HTMLElement>('.cc-card')!;
  const draw = () => {
    const pc = preview.getContext('2d')!;
    pc.clearRect(0, 0, 16, 24);
    drawChar(pc, 0, 0, dir, 0, look);
    const fc = face.getContext('2d')!;
    fc.clearRect(0, 0, 16, 14);
    drawChar(fc, 0, 0, 0, 0, look); // the top of a front view: the face portrait
    card.style.background = BACKDROPS[bg];
    face.style.background = BACKDROPS[bg];
    for (const r of ROWS) {
      const v = (look[r.k] ?? 0) % r.n;
      const name = NAMES[r.k]?.[v];
      el.querySelector(`[data-k="${r.k}"] .cc-val`)!.innerHTML = r.colors
        ? `<i class="cc-sw" style="background:${r.colors[v]}"></i>${v + 1}`
        : name
          ? tr(name)
          : String(v + 1);
    }
    onChange?.({ ...look });
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.rot) dir = [0, 1, 3, 2][(([0, 1, 3, 2].indexOf(dir) + Number(b.dataset.rot)) % 4 + 4) % 4];
    else if (b.dataset.d) {
      const r = ROWS.find((x) => x.k === b.closest<HTMLElement>('[data-k]')!.dataset.k)!;
      look[r.k] = (((look[r.k] ?? 0) + Number(b.dataset.d)) % r.n + r.n) % r.n;
    } else if (b.classList.contains('cc-bg')) bg = (bg + 1) % BACKDROPS.length;
    else if (b.classList.contains('cc-random')) for (const r of ROWS) look[r.k] = Math.floor(Math.random() * r.n);
    else return;
    draw();
  });
  draw();
  return { look: () => ({ ...look }) };
}
