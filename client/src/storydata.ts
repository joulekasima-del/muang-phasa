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
  word: Line; // the step's word: you hear it, say it, keep it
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
      word: { th: 'กระทง', rom: 'grà-tong', en: 'krathong (a little floating basket)' },
      next: { en: 'Ask Uncle Som in the Lotus Temple Garden for banana leaves', th: 'ไปขอใบตองจากลุงส้มที่สวนบัววัดเก่า' },
    },
    {
      at: 'som',
      word: { th: 'ใบตอง', rom: 'bai-dtong', en: 'banana leaf' },
      next: { en: 'Tomorrow: get flowers from Auntie Lamai at the canal', th: 'พรุ่งนี้: ไปเอาดอกไม้จากป้าละมัยที่คลอง' },
    },
    {
      at: 'lamai',
      nextDay: true,
      word: { th: 'ดอกบัว', rom: 'dòk bua', en: 'lotus flower' },
      next: { en: 'Tomorrow: bring everything to Auntie Noi at the tea sala', th: 'พรุ่งนี้: เอาของไปให้ป้าน้อยที่ศาลาน้ำชา' },
    },
    {
      at: 'noi',
      nextDay: true,
      word: { th: 'ขอพร', rom: 'kǒr pon', en: 'to make a wish' },
      next: { en: 'Float your krathong at the canal pier ✨', th: 'ไปลอยกระทงที่ท่าน้ำริมคลอง ✨' },
    },
    {
      at: 'pier',
      word: { th: 'โชคดี', rom: 'chôhk dii', en: 'good luck' },
      next: null,
    },
  ],
};

