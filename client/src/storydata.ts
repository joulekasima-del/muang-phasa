// The text of the story quests (plain data, also read by scripts/audio-list.ts).

import type { NpcId } from './map';

export interface Line {
  th: string;
  rom: string; // Thai karaoke
  en: string;
}
export interface Step {
  /** Who you talk to, or 'pier' for the canal pier (the last step). */
  at: NpcId | 'pier';
  nextDay?: boolean;
  night?: boolean; // only at night
  lines: Line[];
  word: Line; // the key word of this step
  /** What to do next (shown in the tracker after this step). */
  next: { en: string; th: string } | null;
}

export const LOY_KRATHONG: { id: string; title: { en: string; th: string }; steps: Step[]; reward: { coins: number; item: { slot: 'acc'; id: number; en: string; th: string; rom: string } } } = {
  id: 'loykrathong',
  title: { en: "Auntie Noi's Loy Krathong", th: 'ลอยกระทงกับป้าน้อย' },
  reward: { coins: 150, item: { slot: 'acc', id: 6, en: 'paper lantern', th: 'โคมกระดาษ', rom: 'kohm grà-dàat' } },
  steps: [
    {
      at: 'noi',
      lines: [
        { th: 'ใกล้วันลอยกระทงแล้วนะจ๊ะ มาช่วยป้าทำกระทงไหม', rom: 'glâi wan loi grà-tong láew ná já, maa chûay bpâa tam grà-tong mǎi', en: 'Loy Krathong is almost here! Will you help me make a krathong?' },
        { th: 'ไปขอใบตองจากลุงส้มที่สวนให้ป้าหน่อยนะ', rom: 'bpai kǒr bai-dtong jàak lung sôm tîi sǔan hâi bpâa nòi ná', en: 'Please ask Uncle Som in the garden for some banana leaves.' },
      ],
      word: { th: 'กระทง', rom: 'grà-tong', en: 'krathong (a little floating basket)' },
      next: { en: 'Ask Uncle Som in the Lotus Temple Garden for banana leaves', th: 'ไปขอใบตองจากลุงส้มที่สวนบัววัดเก่า' },
    },
    {
      at: 'som',
      lines: [
        { th: 'อ๋อ ป้าน้อยจะทำกระทงเหรอ เอาใบตองไปเลย', rom: 'ǒr, bpâa nói jà tam grà-tong rǒr? ao bai-dtong bpai ləəi', en: 'Oh, Auntie Noi is making a krathong? Take these banana leaves.' },
        { th: 'พรุ่งนี้ไปหาดอกไม้กับป้าละมัยที่คลองนะ', rom: 'prûng-níi bpai hǎa dòk-máai gàp bpâa lá-mai tîi klong ná', en: 'Tomorrow, go and get flowers from Auntie Lamai at the canal.' },
      ],
      word: { th: 'ใบตอง', rom: 'bai-dtong', en: 'banana leaf' },
      next: { en: 'Tomorrow: get flowers from Auntie Lamai at the canal', th: 'พรุ่งนี้: ไปเอาดอกไม้จากป้าละมัยที่คลอง' },
    },
    {
      at: 'lamai',
      nextDay: true,
      lines: [
        { th: 'ดอกไม้สวยๆ จ้า ดอกดาวเรืองกับดอกบัว', rom: 'dòk-máai sǔay-sǔay jâa, dòk daao-rʉang gàp dòk bua', en: 'Pretty flowers! Marigolds and lotus.' },
        { th: 'ไม่ต้องจ่ายนะ ป้าให้', rom: 'mâi dtông jàai ná, bpâa hâi', en: "No need to pay, it's a gift." },
      ],
      word: { th: 'ดอกบัว', rom: 'dòk bua', en: 'lotus flower' },
      next: { en: 'Tomorrow: bring everything to Auntie Noi at the tea sala', th: 'พรุ่งนี้: เอาของไปให้ป้าน้อยที่ศาลาน้ำชา' },
    },
    {
      at: 'noi',
      nextDay: true,
      lines: [
        { th: 'เก่งมากจ้า มาพับใบตองด้วยกันนะ', rom: 'gèng mâak jâa, maa páp bai-dtong dûay-gan ná', en: "Well done! Let's fold the banana leaves together." },
        { th: 'เสร็จแล้ว! คืนนี้ไปลอยกระทงที่คลองนะ อย่าลืมขอพรด้วย', rom: 'sèt láew! kʉʉn-níi bpai loi grà-tong tîi klong ná, yàa lʉʉm kǒr pon dûay', en: "Done! Tonight, float it on the canal. Don't forget to make a wish." },
      ],
      word: { th: 'ขอพร', rom: 'kǒr pon', en: 'to make a wish' },
      next: { en: 'At night: float your krathong at the canal pier ✨', th: 'ตอนกลางคืน: ไปลอยกระทงที่ท่าน้ำริมคลอง ✨' },
    },
    {
      at: 'pier',
      night: true,
      lines: [{ th: 'ลอยกระทงแล้ว ขอให้โชคดีนะ', rom: 'loi grà-tong láew, kǒr hâi chôhk dii ná', en: 'Your krathong is floating away. Good luck!' }],
      word: { th: 'โชคดี', rom: 'chôhk dii', en: 'good luck' },
      next: null,
    },
  ],
};

