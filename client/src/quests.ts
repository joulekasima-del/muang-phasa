// Daily quests from Khun Thong. They reset every day and give coins and XP (rewards.ts).

import { bus } from './app';
import { loadQuests, saveQuests, type QuestState } from './storage';
import { earn, type Reason } from './rewards';

/** Actions that also earn a small reward each time (not only when the quest is done). */
const EACH: Partial<Record<string, Reason>> = { speak: 'speak', listen: 'listen', save: 'save', review: 'review', sign: 'sign', npc: 'npc', boardgame: 'game', chess: 'game' };

export const QUESTS = [
  { id: 'visit_tea', need: 1, en: 'Visit the Afternoon Tea Sala', th: 'แวะไปศาลาน้ำชายามบ่าย' },
  { id: 'nightmarket', need: 1, en: 'Order food at the Night Market (opens at night)', th: 'สั่งอาหารที่ตลาดกลางคืน (เปิดตอนค่ำ)' },
  { id: 'shop', need: 1, en: "Visit Nong Fah's market stall in the plaza", th: 'แวะร้านของฝากน้องฟ้าที่ลานกลางเมือง' },
  { id: 'npc', need: 1, en: 'Order from Auntie Noi or Chef Ken', th: 'สั่งของจากป้าน้อยหรือเชฟเคน' },
  { id: 'room', need: 1, en: 'Visit a Lantern House', th: 'แวะเข้าบ้านโคมไฟ' },
  { id: 'sit', need: 1, en: 'Sit at a table', th: 'นั่งที่โต๊ะ' },
  { id: 'card', need: 1, en: 'Draw a conversation card', th: 'จั่วการ์ดชวนคุย' },
  { id: 'speak', need: 3, en: 'Say 3 phrases out loud 🎤 (⭐⭐ or better)', th: 'พูดออกเสียง 3 ประโยค 🎤 (⭐⭐ ขึ้นไป)' },
  { id: 'listen', need: 3, en: 'Listen to 3 phrases 🔊', th: 'กดฟังประโยค 3 ครั้ง 🔊' },
  { id: 'review', need: 5, en: 'Review 5 flashcards', th: 'ทบทวนแฟลชการ์ด 5 ใบ' },
  { id: 'save', need: 3, en: 'Save 3 phrases to your notebook', th: 'เก็บ 3 ประโยคลงสมุดจด' },
  { id: 'chess', need: 1, en: 'Play a move at the Chess Pavilion', th: 'เดินหมากรุกที่ศาลาหมากรุก' },
  { id: 'boardgame', need: 3, en: 'Play 3 moves at the Board Game Sala', th: 'เล่น 3 ตาที่ศาลาบอร์ดเกม' },
  { id: 'sign', need: 2, en: 'Read 2 signs around town', th: 'อ่านป้าย 2 ป้ายในเมือง' },
] as const;
export type QuestId = (typeof QUESTS)[number]['id'];

const today = () => new Date().toISOString().slice(0, 10);

function state(): QuestState {
  const s = loadQuests() ?? { date: today(), prog: {}, stars: 0 };
  if (s.date !== today()) {
    s.date = today();
    s.prog = {};
  }
  return s;
}

export function questState() {
  return state();
}

export function progress(id: QuestId, n = 1) {
  const each = EACH[id];
  if (each) earn(each, n);
  const s = state();
  const q = QUESTS.find((x) => x.id === id)!;
  const before = s.prog[id] ?? 0;
  if (before >= q.need) return;
  s.prog[id] = Math.min(q.need, before + n);
  if (s.prog[id] >= q.need) {
    s.stars += 1;
    saveQuests(s);
    bus.emit('questDone', q);
    earn('quest');
    return;
  }
  saveQuests(s);
  bus.emit('questProgress');
}
