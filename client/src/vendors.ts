// The people of Market Street (and the noodle boat): Thai daily life in a storybook town.
// Talk to one: they greet you (in the language you're learning) and show three things
// they sell. Tap a thing to hear its word and keep it in your Word Book.

import type { Look } from '../../shared/protocol';

export type VendorId = 'pim' | 'daeng' | 'wan' | 'dao' | 'boon' | 'yai' | 'lek' | 'nok' | 'jaeng';

export interface Vendor {
  id: VendorId;
  name: { en: string; th: string };
  shop: { en: string; th: string };
  g: 'm' | 'f';
  look: Look;
  hello: { th: string; rom: string; en: string };
  /** Word ids (in words.ts) for the three things they sell. */
  words: string[];
}

export const VENDORS: Record<VendorId, Vendor> = {
  pim: {
    id: 'pim',
    name: { en: 'Pim', th: 'พิม' },
    shop: { en: 'Cha Yen Tavern', th: 'ร้านชาเย็น' },
    g: 'f',
    look: { skin: 1, hair: 3, hairColor: 0, outfit: 0, extra: 'apron' },
    hello: { th: 'ชาเย็นไหมคะ หวานเย็นชื่นใจ', rom: 'chaa-yen mǎi ká, wǎan yen chûen-jai', en: 'Thai iced tea? Sweet and refreshing!' },
    words: ['market.chayen', 'market.ice', 'market.sweet'],
  },
  daeng: {
    id: 'daeng',
    name: { en: 'Uncle Daeng', th: 'ลุงแดง' },
    shop: { en: 'Khao Gaeng Canteen', th: 'ร้านข้าวแกง' },
    g: 'm',
    look: { skin: 3, hair: 0, hairColor: 0, outfit: 2, extra: 'apron' },
    hello: { th: 'ข้าวแกงร้อนๆ ครับ เผ็ดไหมครับ', rom: 'kâao gaeng rón rón kráp, pèt mǎi kráp', en: 'Hot rice and curry! Do you like it spicy?' },
    words: ['market.rice', 'market.curry', 'market.spicy'],
  },
  wan: {
    id: 'wan',
    name: { en: 'Auntie Wan', th: 'ป้าวรรณ' },
    shop: { en: 'Market Tailor', th: 'ร้านตัดเสื้อ' },
    g: 'f',
    look: { skin: 1, hair: 2, hairColor: 1, outfit: 4, acc: 2 },
    hello: { th: 'ตัดเสื้อไหมคะ เลือกสีได้เลย', rom: 'dtàt sûea mǎi ká, lûeak sǐi dâai loei', en: 'Need a shirt made? Pick a colour!' },
    words: ['market.shirt', 'market.trousers', 'market.colour'],
  },
  dao: {
    id: 'dao',
    name: { en: 'Dao', th: 'ดาว' },
    shop: { en: 'Garland Maker', th: 'ร้านพวงมาลัย' },
    g: 'f',
    look: { skin: 2, hair: 1, hairColor: 0, outfit: 3 },
    hello: { th: 'พวงมาลัยดอกมะลิค่ะ หอมมาก', rom: 'puang-maa-lai dòk má-lí kâ, hǒrm mâak', en: 'Jasmine garlands. They smell lovely!' },
    words: ['market.garland', 'market.jasmine', 'market.fragrant'],
  },
  boon: {
    id: 'boon',
    name: { en: 'Auntie Boon', th: 'ป้าบุญ' },
    shop: { en: 'Som Tam Cart', th: 'รถส้มตำ' },
    g: 'f',
    look: { skin: 3, hair: 2, hairColor: 0, outfit: 5, extra: 'apron' },
    hello: { th: 'ส้มตำไหมจ๊ะ ใส่พริกกี่เม็ด', rom: 'sôm-dtam mǎi já, sài prík gìi mét', en: 'Som tam? How many chillies?' },
    words: ['market.somtam', 'market.papaya', 'market.lime'],
  },
  yai: {
    id: 'yai',
    name: { en: 'Uncle Yai', th: 'ลุงใหญ่' },
    shop: { en: 'Fruit Wagon', th: 'รถผลไม้' },
    g: 'm',
    look: { skin: 2, hair: 0, hairColor: 1, outfit: 1, extra: 'farmer' },
    hello: { th: 'ผลไม้สดๆ ครับ มะม่วงหวานมาก', rom: 'pǒn-lá-máai sòt sòt kráp, má-mûang wǎan mâak', en: 'Fresh fruit! The mangoes are very sweet.' },
    words: ['market.mango', 'market.watermelon', 'market.mangosteen'],
  },
  lek: {
    id: 'lek',
    name: { en: 'Lek', th: 'เล็ก' },
    shop: { en: 'Motorbike Taxi', th: 'วินมอเตอร์ไซค์' },
    g: 'm',
    look: { skin: 2, hair: 0, hairColor: 0, outfit: 0, hat: 3 },
    hello: { th: 'ไปไหนครับ ไปทะเลหรือไปภูเขาครับ', rom: 'bpai nǎi kráp, bpai tá-lee rǔe bpai puu-kǎo kráp', en: 'Where to? The beach or the mountain?' },
    words: ['market.motorbike', 'market.helmet', 'market.go'],
  },
  nok: {
    id: 'nok',
    name: { en: 'Nok', th: 'นก' },
    shop: { en: 'Noodle Boat', th: 'ก๋วยเตี๋ยวเรือ' },
    g: 'm',
    look: { skin: 3, hair: 0, hairColor: 0, outfit: 1, extra: 'farmer' },
    hello: { th: 'ก๋วยเตี๋ยวเรือร้อนๆ ครับ', rom: 'gǔay-dtǐao ruea rón rón kráp', en: 'Hot boat noodles!' },
    words: ['canal.noodles', 'canal.soup', 'canal.hot'],
  },
  jaeng: {
    id: 'jaeng',
    name: { en: 'Jaeng', th: 'แจง' },
    shop: { en: 'Coconut Stand', th: 'ร้านมะพร้าว' },
    g: 'f',
    look: { skin: 3, hair: 1, hairColor: 0, outfit: 1, hat: 1 },
    hello: { th: 'น้ำมะพร้าวเย็นๆ ไหมคะ', rom: 'náam má-práao yen yen mǎi ká', en: 'Cold coconut water?' },
    words: ['beach.coconutwater', 'beach.straw', 'beach.cold'],
  },
};

export const isVendor = (id: string): id is VendorId => id in VENDORS;
