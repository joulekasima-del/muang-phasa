// Nong Fah's market stall in the Spirit Tree Plaza: hats, accessories and pets for coins.
// Everything is for looks only, and other players see it. Every item's name is a
// Thai / English word, so shopping is vocabulary practice too.

import type { Look } from '../../shared/protocol';
import type { App } from './app';
import { bus } from './app';
import { drawCharPreview, drawPetPreview } from './art';
import { buy, owns, stats } from './rewards';
import { saveProfile } from './storage';
import { thaiHtml } from './thai';
import { t, getUiLang } from './i18n';
import { esc } from './util';

import { CATALOG, type Item, type Slot } from './catalog';
export { CATALOG };

const itemKey = (i: Item) => `${i.slot}:${i.id}`;

interface Deps {
  app: App;
  body: HTMLElement;
  speak: (text: string, lang: 'th' | 'en') => void;
  toast: (html: string, ms?: number) => void;
}

/** Fills the shop window. */
export function mountShop({ app, body, speak, toast }: Deps) {
  let slot: Slot = 'hat';
  const th = getUiLang() === 'th';
  const wearing = (i: Item) => (app.profile.look[i.slot] ?? 0) === i.id;

  const wear = (i: Item | null, s: Slot) => {
    const look: Look = { ...app.profile.look, [s]: i ? i.id : 0 };
    app.profile.look = look;
    saveProfile(app.profile);
    bus.emit('myLook', look);
  };

  const render = () => {
    const coins = stats().coins;
    const cards = CATALOG.filter((i) => i.slot === slot)
      .map((i) => {
        const own = owns(itemKey(i));
        const on = wearing(i);
        const afford = coins >= i.price;
        const btn = on
          ? `<button class="ghost small" data-off="${i.slot}">${t('takeOff')}</button>`
          : own
            ? `<button class="primary small" data-wear="${itemKey(i)}">${t('wearIt')}</button>`
            : i.story
              ? `<div class="si-story">🔒 ${t('storyOnly')}</div>`
              : `<button class="primary small" data-buy="${itemKey(i)}" ${afford ? '' : 'disabled'}>🪙 ${i.price}</button>`;
        return `<div class="shop-item ${on ? 'on' : ''}">
          <canvas width="64" height="${i.slot === 'pet' ? 56 : 96}" data-prev="${itemKey(i)}"></canvas>
          <div class="si-name"><span class="th-line">${thaiHtml(i.th, i.rom)}</span>
            <button class="icon" data-say-item="${esc(i.th)}" title="Listen">🔊</button></div>
          <div class="si-en">${esc(i.en)}</div>
          ${own && !on ? `<div class="si-owned">✓ ${t('owned')}</div>` : ''}
          ${btn}
        </div>`;
      })
      .join('');
    body.innerHTML = `<div class="shop">
      <div class="shop-head">
        <div><h3>🛍️ ${th ? 'ร้านของฝากน้องฟ้า' : "Nong Fah's Market Stall"}</h3>
          <p class="npc-say">${
            th
              ? 'สวัสดีจ้า! เลือกดูได้ตามสบายเลยนะ ทุกชิ้นมีชื่อภาษาอังกฤษให้ฝึกด้วย'
              : `<span class="th-line">${thaiHtml('ยินดีต้อนรับจ้า เลือกดูตามสบายนะ', 'yin-dee dtôn-ráp jâa, lʉ̂ak duu taam sà-baai ná')}</span><br/><small>Welcome! Have a look around. Every item's name is a Thai word to learn.</small>`
          }</p></div>
        <div class="shop-coins">🪙 <b>${coins}</b></div>
      </div>
      <div class="tabs">${(['hat', 'acc', 'pet'] as Slot[]).map((s) => `<button class="${s === slot ? 'on' : ''}" data-slot="${s}">${t(s === 'hat' ? 'shopHats' : s === 'acc' ? 'shopAcc' : 'shopPets')}</button>`).join('')}</div>
      <div class="shop-grid">${cards}</div>
      <p class="tp-help">${t('shopHelp')}</p>
    </div>`;
    // previews: you wearing the item (pets on their own)
    body.querySelectorAll<HTMLCanvasElement>('canvas[data-prev]').forEach((cv) => {
      const [s, id] = cv.dataset.prev!.split(':');
      if (s === 'pet') drawPetPreview(cv, Number(id));
      else drawCharPreview(cv, { ...app.profile.look, [s]: Number(id) }, 0, 0);
    });
  };

  body.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.slot) {
      slot = b.dataset.slot as Slot;
      return render();
    }
    if (b.dataset.sayItem) return speak(b.dataset.sayItem, 'th');
    const find = (k: string) => CATALOG.find((i) => itemKey(i) === k)!;
    if (b.dataset.buy) {
      const i = find(b.dataset.buy);
      if (!buy(itemKey(i), i.price)) return;
      wear(i, i.slot);
      app.sound.coin();
      speak(i.th, 'th');
      toast(`🛍️ <b>${t('bought')}</b> ${esc(i.en)} · ${thaiHtml(i.th, i.rom)}`, 5000);
      return render();
    }
    if (b.dataset.wear) {
      const i = find(b.dataset.wear);
      wear(i, i.slot);
      app.sound.pop();
      return render();
    }
    if (b.dataset.off) {
      wear(null, b.dataset.off as Slot);
      return render();
    }
  };
  render();
}
