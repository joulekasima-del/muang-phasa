// Daily quests from Khun Thong. They reset every day and give coins and XP (rewards.ts).

import { bus } from './app';
import { loadQuests, saveQuests, type QuestState } from './storage';
import { earn, type Reason } from './rewards';
import { isOpen } from './words';
import type { ZoneId } from './map';

/** Actions that also earn a small reward each time (not only when the quest is done). */
const EACH: Partial<Record<string, Reason>> = { speak: 'speak', listen: 'listen', save: 'save', review: 'review', sign: 'sign', npc: 'npc', boardgame: 'game', chess: 'game' };

export const QUESTS = [
  { id: 'visit_tea', need: 1, en: 'Visit the Afternoon Tea Sala', th: 'แวะไปศาลาน้ำชายามบ่าย' },
  { id: 'nightmarket', need: 1, en: 'Talk to a shopkeeper on Market Street', th: 'คุยกับแม่ค้าพ่อค้าที่ถนนตลาด' },
  { id: 'shop', need: 1, en: "Visit Nong Fah's market stall in the plaza", th: 'แวะร้านของฝากน้องฟ้าที่ลานกลางเมือง' },
  { id: 'npc', need: 1, en: 'Play a word round with Auntie Noi or Chef Ken', th: 'เล่นทายคำกับป้าน้อยหรือเชฟเคน' },
  { id: 'room', need: 1, en: 'Visit a room on Fun Lane', th: 'แวะเข้าห้องในซอยสนุก' },
  { id: 'sit', need: 1, en: 'Sit at a table', th: 'นั่งที่โต๊ะ' },
  { id: 'words', need: 5, en: 'Find 5 words around town', th: 'หาคำในเมือง 5 คำ' },
  { id: 'speak', need: 3, en: 'Say 3 words out loud 🎤 (⭐⭐ or better)', th: 'พูดออกเสียง 3 คำ 🎤 (⭐⭐ ขึ้นไป)' },
  { id: 'review', need: 5, en: 'Practise 5 words in your passport 🎯', th: 'ฝึกคำศัพท์ 5 คำในพาสปอร์ต 🎯' },
  { id: 'chess', need: 1, en: 'Play a game of chess at the Board Game Sala', th: 'เล่นหมากรุกที่ศาลาบอร์ดเกม' },
  { id: 'boardgame', need: 3, en: 'Play 3 moves at the Board Game Sala', th: 'เล่น 3 ตาที่ศาลาบอร์ดเกม' },
  { id: 'sign', need: 2, en: 'Read 2 signs around town', th: 'อ่านป้าย 2 ป้ายในเมือง' },
] as const;
export type QuestId = (typeof QUESTS)[number]['id'];

/** Where each quest happens (null = anywhere). */
export const QUEST_PLACE: Record<string, ZoneId | null> = {
  words: null,
  speak: null,
  sit: null,
  review: null,
  sign: null,
  shop: 'plaza',
  nightmarket: 'market',
  visit_tea: 'tea',
  npc: 'tea',
  chess: 'chess',
  boardgame: 'chess',
  room: 'houses',
};
/** Today's quests you can do now: only in places that are open. */
export const openQuests = () => QUESTS.filter((q) => isOpen(QUEST_PLACE[q.id] ?? null));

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

export function progress(id: QuestId | 'card' | 'listen' | 'save', n = 1) {
  const each = EACH[id];
  if (each) earn(each, n);
  const s = state();
  const q = QUESTS.find((x) => x.id === id);
  if (!q) return;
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
