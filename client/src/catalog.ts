// The market shop's items: plain data, shared by the shop and scripts/audio-list.ts.

export type Slot = 'hat' | 'acc' | 'pet';
export interface Item {
  slot: Slot;
  id: number; // matches the drawing in art.ts
  en: string;
  th: string;
  rom: string; // Thai karaoke
  price: number;
  /** Not for sale: a story quest reward (shown locked until you earn it). */
  story?: boolean;
}

export const CATALOG: Item[] = [
  { slot: 'hat', id: 1, en: 'straw hat', th: 'หมวกสาน', rom: 'mùak sǎan', price: 40 },
  { slot: 'hat', id: 3, en: 'red cap', th: 'หมวกแก๊ป', rom: 'mùak gáep', price: 50 },
  { slot: 'hat', id: 2, en: 'flower crown', th: 'มงกุฎดอกไม้', rom: 'mong-gùt dòk-máai', price: 60 },
  { slot: 'hat', id: 4, en: "farmer's hat (ngob)", th: 'งอบ', rom: 'ngôp', price: 80 },
  { slot: 'hat', id: 5, en: 'cat ears', th: 'หูแมว', rom: 'hǔu maew', price: 100 },
  { slot: 'hat', id: 6, en: 'golden crown', th: 'มงกุฎทอง', rom: 'mong-gùt tong', price: 500 },
  { slot: 'acc', id: 3, en: 'flower behind the ear', th: 'ดอกไม้ทัดหู', rom: 'dòk-máai tát hǔu', price: 30 },
  { slot: 'acc', id: 2, en: 'checked cloth scarf', th: 'ผ้าขาวม้า', rom: 'pâa kǎao-máa', price: 40 },
  { slot: 'acc', id: 1, en: 'sunglasses', th: 'แว่นกันแดด', rom: 'wâen gan-dàet', price: 60 },
  { slot: 'acc', id: 5, en: 'backpack', th: 'กระเป๋าเป้', rom: 'grà-bpǎo bpêe', price: 60 },
  { slot: 'acc', id: 4, en: 'jasmine garland', th: 'พวงมาลัย', rom: 'puang-maa-lai', price: 70 },
  { slot: 'acc', id: 6, en: 'paper lantern', th: 'โคมกระดาษ', rom: 'kohm grà-dàat', price: 0, story: true },
  { slot: 'pet', id: 3, en: 'duck', th: 'เป็ด', rom: 'bpèt', price: 120 },
  { slot: 'pet', id: 1, en: 'cat', th: 'แมว', rom: 'maew', price: 150 },
  { slot: 'pet', id: 2, en: 'dog', th: 'หมา', rom: 'mǎa', price: 150 },
  { slot: 'pet', id: 4, en: 'turtle', th: 'เต่า', rom: 'dtào', price: 200 },
  { slot: 'pet', id: 5, en: 'baby elephant', th: 'ลูกช้าง', rom: 'lûuk cháang', price: 400 },
];

