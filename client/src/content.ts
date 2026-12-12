// Names and labels for the town: places, signs, people, countries, emotes.
// The learning itself is vocabulary only: see worddata.ts (words) and vendors.ts.

import { VENDORS, type VendorId } from './vendors.ts';
import type { ZoneId, SignId, NpcId } from './map';

export interface Bi {
  en: string;
  th: string;
}

export const ZONE_NAMES: Record<ZoneId | 'town', Bi> = {
  town: { en: 'Muang Phasa', th: 'เมืองภาษา' },
  plaza: { en: 'Spirit Tree Plaza', th: 'ลานต้นไม้ศักดิ์สิทธิ์' },
  garden: { en: 'Lotus Temple Garden', th: 'สวนบัววัดเก่า' },
  tea: { en: 'Afternoon Tea Sala', th: 'ศาลาน้ำชายามบ่าย' },
  gateway: { en: 'Sky Ferry Dock', th: 'ท่าเรือเหาะ' },
  chess: { en: 'Board Game Sala', th: 'ศาลาบอร์ดเกม' },
  ramen: { en: 'Canal Ramen Stall', th: 'ร้านราเมนริมคลอง' },
  canal: { en: 'Floating Market Canal', th: 'คลองตลาดน้ำ' },
  houses: { en: 'Fun Lane', th: 'ซอยสนุก' },
  karaoke: { en: 'Karaoke Hall', th: 'ห้องคาราโอเกะ' },
  lounge: { en: 'Cushion Lounge', th: 'ห้องนั่งเล่นหมอนขวาน' },
  arcade: { en: 'Fun Lane Arcade', th: 'ตู้เกมซอยสนุก' },
  cinema: { en: 'Fun Lane Cinema', th: 'โรงหนังซอยสนุก' },
  inn: { en: 'Cloud Room · your room', th: 'ห้องบนเมฆ · ห้องของคุณ' },
  study: { en: 'Study Center', th: 'ศูนย์เรียนภาษา' },
  studylobby: { en: 'Study Center lobby', th: 'ล็อบบี้ศูนย์เรียนภาษา' },
  classA: { en: 'Classroom A', th: 'ห้องเรียน A' },
  classB: { en: 'Classroom B', th: 'ห้องเรียน B' },
  priv1: { en: 'Private room 1', th: 'ห้องเรียนเดี่ยว 1' },
  priv2: { en: 'Private room 2', th: 'ห้องเรียนเดี่ยว 2' },
  priv3: { en: 'Private room 3', th: 'ห้องเรียนเดี่ยว 3' },
  priv4: { en: 'Private room 4', th: 'ห้องเรียนเดี่ยว 4' },
  boardgames: { en: 'Board Game Sala', th: 'ศาลาบอร์ดเกม' },
  market: { en: 'Market Street', th: 'ถนนตลาด' },
  thaigarden: { en: 'Thai Garden', th: 'สวนผักสวนครัว' },
  beach: { en: 'Coconut Beach', th: 'หาดมะพร้าว' },
  mountain: { en: 'Misty Mountain', th: 'ดอยหมอก' },
  muaythai: { en: 'Muay Thai Village', th: 'หมู่บ้านมวยไทย' },
  jungle: { en: 'The Old Temple in the Jungle', th: 'วัดเก่ากลางป่า' },
  island: { en: 'The Island of Idioms', th: 'เกาะสำนวน' },
  maphouse: { en: "Khun Thong's Map House", th: 'บ้านแผนที่ของขุนทอง' },
  festival: { en: 'Festival Field', th: 'ลานเทศกาล' },
  boathouse: { en: 'The Floating Hub', th: 'ท่าน้ำกลาง' },
};

export const SIGNS: Record<SignId, { title: Bi; body: Bi }> = {
  plaza: {
    title: ZONE_NAMES.plaza,
    body: {
      en: 'The Spirit Tree understands every language. Make a wish, in the language you are learning!',
      th: 'ต้นไม้ศักดิ์สิทธิ์ฟังเข้าใจทุกภาษา ลองอธิษฐานด้วยภาษาที่คุณกำลังเรียนดูสิ!',
    },
  },
  garden: {
    title: ZONE_NAMES.garden,
    body: { en: 'A quiet garden beside the old temple. Sit with a friend and practise slowly.', th: 'สวนเงียบสงบข้างวัดเก่า นั่งคุยกับเพื่อนแล้วค่อยๆ ฝึกกันนะ' },
  },
  tea: {
    title: ZONE_NAMES.tea,
    body: { en: "Auntie Noi has poured tea here for a hundred years (she won't tell you her age).", th: 'ป้าน้อยชงชาที่นี่มาร้อยปีแล้ว (แต่ป้าไม่ยอมบอกอายุหรอกนะ)' },
  },
  chess: {
    title: ZONE_NAMES.chess,
    body: {
      en: 'Twelve game tables inside: Word Match, Snakes & Ladders, Checkers, Chess and more. Bring a friend (or make one here)!',
      th: 'ข้างในมีโต๊ะเกม 12 ตัว: จับคู่คำศัพท์ บันไดงู หมากฮอส หมากรุก และอีกเพียบ ชวนเพื่อนมา (หรือมาหาเพื่อนใหม่ที่นี่)!',
    },
  },
  ramen: {
    title: ZONE_NAMES.ramen,
    body: { en: "Chef Ken's stall by the canal. Spicy or not? Your call.", th: 'ร้านของเชฟเคนริมคลอง เผ็ดหรือไม่เผ็ด แล้วแต่คุณเลย' },
  },
  canal: {
    title: ZONE_NAMES.canal,
    body: { en: 'Boats bring fruit from faraway lands. Practise bargaining here!', th: 'เรือนำผลไม้มาจากแดนไกล มาฝึกต่อราคากันที่นี่!' },
  },
  market: {
    title: { en: 'Market Street', th: 'ถนนตลาด' },
    body: {
      en: 'Thai tea, curry, garlands, som tam, fresh fruit and a tailor, all on one street. Every shopkeeper has words to teach you!',
      th: 'ชาเย็น ข้าวแกง พวงมาลัย ส้มตำ ผลไม้สด และร้านตัดเสื้อ รวมอยู่ในถนนเดียว ทุกร้านมีคำศัพท์มาสอนคุณ!',
    },
  },
  rooms: {
    title: { en: 'Fun Lane', th: 'ซอยสนุก' },
    body: {
      en: 'The fun side of town: the Karaoke Hall, the Cushion Lounge, the Cinema (watch videos together) and the Arcade (Word Pop and Tuk-tuk Dash). Everyone inside a room hears each other.',
      th: 'มุมสนุกของเมือง: ห้องคาราโอเกะ ห้องนั่งเล่นหมอนขวาน โรงหนัง (ดูวิดีโอด้วยกัน) และตู้เกม (Word Pop กับ Tuk-tuk Dash) ทุกคนในห้องได้ยินกัน',
    },
  },
};

export const NPC_NAMES: Record<NpcId, Bi> = {
  noi: { en: 'Auntie Noi', th: 'ป้าน้อย' },
  ken: { en: 'Chef Ken', th: 'เชฟเคน' },
  som: { en: 'Uncle Som the gardener', th: 'ลุงส้ม คนสวน' },
  lamai: { en: 'Auntie Lamai', th: 'ป้าละมัย' },
  fah: { en: 'Nong Fah at the market stall', th: 'น้องฟ้า ร้านของฝาก' },
  chai: { en: 'Uncle Chai (moo ping)', th: 'ลุงชัย หมูปิ้ง' },
  jit: { en: 'Pa Jit (roti)', th: 'ป้าจิต โรตี' },
  mon: { en: 'Auntie Mon the gardener', th: 'ป้ามน คนสวน' },
  pong: { en: 'Ranger Pong', th: 'พี่ป้อง ผู้พิทักษ์ป่า' },
  ploy: { en: 'Ploy at reception', th: 'พลอย ประชาสัมพันธ์' },
  kru: { en: 'Kru Chat, the Muay Thai coach', th: 'ครูชาติ ครูมวยไทย' },
  nam: { en: 'Nong Nam, a young fighter', th: 'น้องน้ำ นักมวยรุ่นเยาว์' },
  bua: { en: 'Yai Bua at the grill', th: 'ยายบัว ร้านปิ้งย่าง' },
  mo: { en: 'Postie Mo', th: 'โม พนักงานไปรษณีย์' },
  taew: { en: 'Auntie Ghost Taew', th: 'ป้าผีแต๋ว' },
  khiao: { en: 'Uncle Khiao, the tuk-tuk driver', th: 'ลุงเขียว คนขับตุ๊กตุ๊ก' },
  barry: { en: 'Barry, the traveller', th: 'แบร์รี่ นักเดินทาง' },
  jum: { en: 'Auntie Ghost Jum', th: 'ป้าผีจุ๋ม' },
  mak: { en: 'Grandpa Ghost Mak', th: 'ตาผีหมาก' },
  phlu: { en: 'Granny Ghost Phlu', th: 'ยายผีพลู' },
  tani: { en: 'Nang Tani, the banana-tree spirit', th: 'นางตานี ผีต้นกล้วย' },
  percy: { en: 'Lord Percy, the English ghost', th: 'ลอร์ดเพอร์ซี่ ผีชาวอังกฤษ' },
  ...(Object.fromEntries(Object.values(VENDORS).map((v) => [v.id, v.name])) as Record<VendorId, Bi>),
};

export const COUNTRIES = [
  'Thailand',
  'United States',
  'United Kingdom',
  'Australia',
  'Canada',
  'Ireland',
  'New Zealand',
  'Philippines',
  'India',
  'Singapore',
  'Germany',
  'France',
  'Netherlands',
  'Japan',
  'China',
  'South Korea',
  'Laos',
  'Myanmar',
  'Other',
];

/** Emotes (keys 1-8). `say` ones also show a short label in the viewer's language. */
export const EMOTES: { e: string; en: string; th: string; say?: boolean }[] = [
  { e: '🙏', en: 'Wai (hello / thank you)', th: 'ไหว้' },
  { e: '👋', en: 'Wave', th: 'โบกมือ' },
  { e: '😂', en: 'Haha', th: 'ฮ่าๆ' },
  { e: '❤️', en: 'Love it', th: 'ชอบมาก' },
  { e: '👍', en: 'Nice!', th: 'เยี่ยม!' },
  { e: '🤔', en: 'Thinking…', th: 'กำลังคิด…' },
  { e: '❓', en: 'Say again?', th: 'พูดอีกทีได้ไหม?', say: true },
  { e: '🐢', en: 'Slower, please', th: 'ช้าๆ หน่อยนะ', say: true },
];
