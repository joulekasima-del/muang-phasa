// Your own room at the Lantern Inn: the wardrobe mirror (the character creator) and the
// storage chest (the hats, accessories and pets you own, to put on or take off).

import type { App } from './app';
import { bus } from './app';
import type { Look } from '../../shared/protocol';
import { mountCreator } from './creator';
import { CATALOG, type Item, type Slot } from './catalog';
import { owns } from './rewards';
import { saveProfile } from './storage';
import { thaiHtml } from './thai';
import { esc } from './util';

type Bi = { en: string; th: string };
type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };

function setLook(app: App, look: Look) {
  app.profile.look = look;
  saveProfile(app.profile);
  bus.emit('myLook', look);
}

/** The wardrobe mirror: change your look. */
export function openMirror(app: App, openModal: Modal) {
  const tr = (b: Bi) => b[app.profile.native];
  const { body, close } = openModal(`<div class="room-win"><h3>🪞 ${tr({ en: 'The wardrobe mirror', th: 'กระจกตู้เสื้อผ้า' })}</h3>
    <div class="room-creator"></div>
    <div class="room-btns"><button class="ghost" data-cancel>${tr({ en: 'Cancel', th: 'ยกเลิก' })}</button><button class="primary" data-save>✨ ${tr({ en: 'Save my look', th: 'บันทึกลุคนี้' })}</button></div></div>`);
  const c = mountCreator(body.querySelector('.room-creator')!, app.profile.look, app.profile.native);
  body.querySelector('[data-cancel]')!.addEventListener('click', close);
  body.querySelector('[data-save]')!.addEventListener('click', () => {
    // keep what you're wearing from the chest (hats, accessories, pets)
    const { hat, acc, pet, ride } = app.profile.look;
    setLook(app, { ...c.look(), hat, acc, pet, ride });
    app.sound.chime();
    close();
  });
}

const SLOTS: { slot: Slot; label: Bi; icon: string }[] = [
  { slot: 'hat', label: { en: 'Hats', th: 'หมวก' }, icon: '🎩' },
  { slot: 'acc', label: { en: 'Accessories', th: 'เครื่องประดับ' }, icon: '🌼' },
  { slot: 'pet', label: { en: 'Pets', th: 'สัตว์เลี้ยง' }, icon: '🐾' },
];
const itemKey = (i: Item) => `${i.slot}:${i.id}`;

/** The storage chest: everything you own, to wear or put away. */
export function openChest(app: App, openModal: Modal) {
  const tr = (b: Bi) => b[app.profile.native];
  const learnTh = app.learning === 'th';
  const name = (i: Item) => (learnTh ? `<span class="th-line">${thaiHtml(i.th, i.rom)}</span><small>${esc(i.en)}</small>` : `${esc(i.en)}<small lang="th">${esc(i.th)}</small>`);
  const { body } = openModal(`<div class="room-win"><h3>🧰 ${tr({ en: 'Your storage chest', th: 'หีบเก็บของของคุณ' })}</h3><div class="chest"></div></div>`);
  const box = body.querySelector<HTMLElement>('.chest')!;
  const render = () => {
    const mine = CATALOG.filter((i) => owns(itemKey(i)));
    if (!mine.length) {
      box.innerHTML = `<p class="tp-help">${tr({ en: "It's empty for now. Things you buy at Nong Fah's stall in the plaza are kept here.", th: 'ตอนนี้ยังว่างอยู่ ของที่ซื้อจากร้านน้องฟ้าที่ลานกลางเมืองจะเก็บไว้ที่นี่' })}</p>`;
      return;
    }
    box.innerHTML = SLOTS.map(({ slot, label, icon }) => {
      const list = mine.filter((i) => i.slot === slot);
      if (!list.length) return '';
      return `<h4>${icon} ${tr(label)}</h4><div class="chest-list">${list
        .map((i) => {
          const on = (app.profile.look[slot] ?? 0) === i.id;
          return `<div class="chest-item${on ? ' on' : ''}"><div class="chest-name">${name(i)}</div>
            <button class="${on ? 'ghost' : 'primary'} small" data-k="${itemKey(i)}">${on ? tr({ en: 'Put away', th: 'เก็บ' }) : tr({ en: 'Wear', th: 'ใส่' })}</button></div>`;
        })
        .join('')}</div>`;
    }).join('');
  };
  box.addEventListener('click', (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>('[data-k]')?.dataset.k;
    if (!k) return;
    const [slot, id] = k.split(':') as [Slot, string];
    const on = (app.profile.look[slot] ?? 0) === Number(id);
    setLook(app, { ...app.profile.look, [slot]: on ? 0 : Number(id) });
    app.sound.pop();
    render();
  });
  render();
}
