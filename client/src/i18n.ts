import type { Lang } from '../../shared/protocol';

let uiLang: Lang = 'en';
export const setUiLang = (l: Lang) => {
  uiLang = l;
  document.documentElement.lang = l;
};
export const getUiLang = () => uiLang;

const S = {
  online: { en: 'online', th: 'ออนไลน์' },
  offline: { en: 'Offline (solo mode)', th: 'ออฟไลน์ (เล่นคนเดียว)' },
  connecting: { en: 'Connecting…', th: 'กำลังเชื่อมต่อ…' },
  full: { en: 'The town is full right now. Try again soon!', th: 'ตอนนี้เมืองเต็มแล้ว ลองใหม่อีกครั้งนะ!' },
  voiceOn: { en: 'Turn on voice', th: 'เปิดเสียงคุย' },
  voiceOff: { en: 'Leave voice', th: 'ออกจากเสียงคุย' },
  mute: { en: 'Mic on', th: 'ไมค์เปิด' },
  unmute: { en: 'Muted', th: 'ปิดไมค์' },
  sit: { en: 'Sit', th: 'นั่ง' },
  stand: { en: 'Stand up', th: 'ลุกขึ้น' },
  read: { en: 'Read', th: 'อ่าน' },
  talk: { en: 'Talk', th: 'คุย' },
  privateTable: { en: 'Private table. Only people sitting here can hear you.', th: 'โต๊ะส่วนตัว มีแค่คนที่นั่งโต๊ะนี้ที่ได้ยินคุณ' },
  drawCard: { en: 'Conversation card', th: 'การ์ดชวนคุย' },
  halfHalf: { en: 'Half-half timer', th: 'จับเวลาครึ่งๆ' },
  stopTimer: { en: 'Stop timer', th: 'หยุดจับเวลา' },
  halfHalfHelp: { en: '10 min in Thai, then 10 min in English, so everyone practises.', th: 'คุยภาษาไทย 10 นาที แล้วภาษาอังกฤษ 10 นาที ทุกคนได้ฝึก' },
  nowSpeak: { en: 'Now speak', th: 'ตอนนี้พูด' },
  thai: { en: 'Thai 🇹🇭', th: 'ภาษาไทย 🇹🇭' },
  english: { en: 'English 🇬🇧', th: 'ภาษาอังกฤษ 🇬🇧' },
  switchLang: { en: 'Time to switch languages!', th: 'ได้เวลาสลับภาษาแล้ว!' },
  drewCard: { en: 'drew a card', th: 'จั่วการ์ด' },
  chessSoon: {
    en: '♟️ Real chess games arrive in the next update. For now this is a private 2-seat table.',
    th: '♟️ เกมหมากรุกจริงจะมาในอัปเดตหน้า ตอนนี้ใช้เป็นโต๊ะส่วนตัว 2 ที่นั่งไปก่อน',
  },
  guide: { en: 'Khun Thong', th: 'ขุนทอง' },
  tabPhrases: { en: 'Phrases', th: 'ประโยค' },
  tabNotebook: { en: 'Notebook', th: 'สมุดจด' },
  tabQuests: { en: 'Quests', th: 'ภารกิจ' },
  tabTips: { en: 'Culture', th: 'วัฒนธรรม' },
  tabHelp: { en: 'How to play', th: 'วิธีเล่น' },
  phrasesFor: { en: 'Useful phrases for', th: 'ประโยคที่ใช้ได้ที่' },
  otherPlaces: { en: 'Other places', th: 'ที่อื่นๆ' },
  notebookEmpty: { en: 'Tap ☆ on any phrase to keep it here.', th: 'แตะ ☆ ที่ประโยคไหนก็ได้ เพื่อเก็บไว้ที่นี่' },
  questsTitle: { en: "Today's quests", th: 'ภารกิจวันนี้' },
  stars: { en: 'stars', th: 'ดาว' },
  questDone: { en: 'Quest complete!', th: 'ภารกิจสำเร็จ!' },
  settings: { en: 'Settings', th: 'ตั้งค่า' },
  setUiLang: { en: 'Menu language', th: 'ภาษาเมนู' },
  setPron: { en: 'Show pronunciation help', th: 'แสดงคำอ่าน' },
  setNames: { en: 'Show names above players', th: 'แสดงชื่อเหนือผู้เล่น' },
  setRange: { en: 'Show my hearing circle', th: 'แสดงวงระยะได้ยิน' },
  setVolume: { en: 'Voice volume', th: 'ระดับเสียง' },
  setDeafen: { en: "Silence everyone (I won't hear others)", th: 'ปิดเสียงทุกคน (จะไม่ได้ยินคนอื่น)' },
  setPtt: { en: 'Push-to-talk (hold V / hold mic button)', th: 'กดค้างเพื่อพูด (กด V / กดปุ่มไมค์ค้าง)' },
  setEdit: { en: 'Edit my character', th: 'แก้ไขตัวละคร' },
  micDenied: { en: 'Microphone is blocked. Allow it in your browser settings to talk.', th: 'ไมโครโฟนถูกปิดกั้น อนุญาตในการตั้งค่าเบราว์เซอร์ก่อนนะ' },
  seatTaken: { en: 'Someone just took that seat!', th: 'มีคนนั่งที่นี่แล้ว!' },
  welcomeTo: { en: 'Welcome to', th: 'ยินดีต้อนรับสู่' },
  tryThese: { en: 'Try saying:', th: 'ลองพูดว่า:' },
  seePhrases: { en: 'More phrases', th: 'ดูประโยคเพิ่ม' },
  ok: { en: 'OK', th: 'ตกลง' },
  close: { en: 'Close', th: 'ปิด' },
  notQuite: { en: 'Not quite! That one means:', th: 'ยังไม่ใช่! ประโยคนั้นแปลว่า:' },
  wellDone: { en: 'Well done! ⭐', th: 'เก่งมาก! ⭐' },
  again: { en: 'Practise again', th: 'ฝึกอีกครั้ง' },
  chooseReply: { en: 'Choose your reply:', th: 'เลือกคำตอบ:' },
  someoneNear: { en: 'Someone is nearby! Turn on voice to say hello.', th: 'มีคนอยู่ใกล้ๆ! เปิดเสียงคุยเพื่อทักทายกันเลย' },
  noVoiceYet: { en: 'is nearby but has not turned on voice yet.', th: 'อยู่ใกล้ๆ แต่ยังไม่ได้เปิดเสียงคุย' },
  help1: { en: 'Walk with WASD / arrow keys, or drag on the screen on mobile.', th: 'เดินด้วยปุ่ม WASD / ลูกศร หรือลากนิ้วบนจอในมือถือ' },
  help2: { en: 'Turn on voice 🎙. People inside your circle can hear you, and you hear them.', th: 'เปิดเสียงคุย 🎙 คนที่อยู่ในวงของคุณจะได้ยินคุณ และคุณก็ได้ยินเขา' },
  help3: { en: 'Sit at a table for a private chat. People walking by cannot hear.', th: 'นั่งที่โต๊ะเพื่อคุยแบบส่วนตัว คนที่เดินผ่านจะไม่ได้ยิน' },
  help4: { en: 'Mute your mic any time with the mic button or M.', th: 'ปิดไมค์ได้ตลอดด้วยปุ่มไมค์หรือปุ่ม M' },
  help5: { en: 'Read signs and talk to shopkeepers (E / Space) to practise.', th: 'อ่านป้ายและคุยกับคนขายของ (ปุ่ม E / Space) เพื่อฝึกภาษา' },
  help6: { en: 'Tap me (the bird) for phrases, your notebook and daily quests.', th: 'แตะฉัน (นก) เพื่อดูประโยค สมุดจด และภารกิจประจำวัน' },
} satisfies Record<string, { en: string; th: string }>;

export type StrKey = keyof typeof S;
export function t(k: StrKey): string {
  return S[k][uiLang];
}
export function bi(o: { en: string; th: string }): string {
  return o[uiLang];
}
