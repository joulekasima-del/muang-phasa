// The main story, Two Gates (docs/two-gates-scripts.md): what each mission is, where it
// happens, and what happens when you pick a wrong answer. The lines themselves come from the
// reviewed script (gatescript.json, made by scripts/gates_script.py), so the game always says
// exactly what the script says.
//
// There are two tracks, never mixed:
// - 'en', the English Gate: English speakers learning Thai. Everything is in English except
//   the Thai being learned (karaoke first, then Thai).
// - 'th', the Thai Gate: Thai speakers learning English. Everything is in Thai except the
//   English being learned.

import SCRIPT from './gatescript.json';
import type { NpcId, ZoneId } from './map';
import type { VoiceG } from './audiokey';
import { ALL_STOPS } from './huntdata';

export type Track = 'en' | 'th';
export type Bi = { en: string; th: string };

/** One line of the script. */
export interface GateLine {
  who: string;
  stage?: string;
  /** Said in the player's own language. */
  say?: string;
  /** A phrase being learned: Thai (English Gate) or English (Thai Gate). */
  learn?: string;
  /** Its karaoke (English Gate only). */
  rom?: string;
  /** What it means, in the player's own language. */
  mean?: string;
}
interface ScriptFile {
  missions: Record<string, { title: string; lines: string[]; recap: string[] }>;
  lines: Record<string, GateLine>;
}
export const SCRIPT_DATA = SCRIPT as ScriptFile;
export const gateLine = (id: string): GateLine | undefined => SCRIPT_DATA.lines[id];

/** Where a mission step happens: Khun Thong finds you, a person, or a thing (an id with a dot). */
export type StoryAt = 'thong' | NpcId | 'inn.mirror' | 'gates.palms' | 'gates.bridge' | 'gates.seven' | 'jungle.gate' | 'jungle.candles' | 'jungle.giants' | 'jungle.bell' | 'island.pier' | 'island.feast' | 'island.comedy' | 'island.opera' | 'island.door' | 'island.stage' | `hunt.${number}`;

export interface MissionStep {
  at: StoryAt;
  /** The lines played here, in order (ids from the script). Default: the whole mission. */
  lines?: string[];
  /** What the tracker says before this step. */
  go: Bi;
}
export interface Mission {
  id: string;
  title: Bi;
  /** A line played before the first step (e.g. Phaya Naga opening the level). */
  intro?: string;
  steps: MissionStep[];
  coins: number;
  /** Places that join back together when it's done (a boss). */
  inks?: ZoneId[];
  /** A Buddy Trial (trial.ts): played with a buddy from the other gate; passing it opens the next level. */
  trial?: number;
}

/** A wrong answer you can pick, and what happens. */
export interface Fail {
  learn: string;
  rom?: string;
  react: { who: string; say: string; mean?: string }[];
}

const step = (at: StoryAt, en: string, th: string): MissionStep => ({ at, go: { en, th } });
/** A treasure-hunt stop (huntdata.ts): dig for the piece the torn map points to (n counts every level's stops). */
const dig = (n: number): MissionStep => {
  const st = ALL_STOPS[n];
  return { at: st.id as StoryAt, go: { en: `Dig for the ${st.piece.en} ${st.place.en}`, th: `ขุดหา${st.piece.th} ${st.place.th}` } };
};

export const MISSIONS: Record<Track, Mission[]> = {
  en: [
    { id: 'E-open', title: { en: 'How the land split', th: 'วันที่โลกแยกเป็นสอง' }, steps: [step('thong', 'Khun Thong is on his way', 'ขุนทองกำลังบินมา')], coins: 0 },
    { id: 'E-0.1', title: { en: '0.1 · Wave and Say Hi', th: '0.1 · โบกมือทักทาย' }, intro: 'E-L0', steps: [step('jit', 'Say hello to Pa Jit at her roti stall on Market Street', 'ไปทักทายป้าจิตที่ร้านโรตีบนถนนตลาด'), dig(0)], coins: 30 },
    { id: 'E-0.2', title: { en: '0.2 · Sound Garden', th: '0.2 · สวนเสียง' }, steps: [step('som', "Visit Uncle Som's flower beds in the temple garden", 'ไปหาลุงส้มที่แปลงดอกไม้ในสวนวัด'), dig(1)], coins: 30 },
    { id: 'E-0.3', title: { en: '0.3 · Count the Coconuts', th: '0.3 · นับมะพร้าว' }, steps: [step('gates.palms', 'Go to the coconut palms by the Sky Ferry Dock', 'ไปที่ต้นมะพร้าวริมท่าเรือฟ้า'), dig(2)], coins: 30 },
    { id: 'E-0.4', title: { en: '0.4 · Who Am I?', th: '0.4 · ฉันคือใคร' }, steps: [step('inn.mirror', 'Tap ☁️ to go to your Cloud Room, and look in the mirror', 'แตะ ☁️ ไปห้องบนเมฆของคุณ แล้วส่องกระจก'), dig(3)], coins: 30 },
    { id: 'E-Boss0', title: { en: "Buddy Trial · Phaya Naga's Doorbell", th: 'บททดสอบคู่หู · กริ่งประตูพญานาคา' }, steps: [step('gates.bridge', 'Bring a buddy from the Thai Gate to Phaya Naga’s doorbell: high five at the bridge or the Buddy Board', 'พาบัดดี้จากประตูไทยไปที่กริ่งของพญานาคา: ไฮไฟว์กันที่สะพานหรือที่บอร์ดหาบัดดี้')], coins: 100, inks: ['plaza', 'gateway'], trial: 0 },
    // Level 1 · The Floating Market
    { id: 'E-1.1', title: { en: '1.1 · The Spicy Order', th: '1.1 · เผ็ดนิดเดียว' }, steps: [step('jum', "Order dinner at Auntie Ghost Jum's boat kitchen, at the Floating Hub on the river", 'ไปสั่งอาหารที่เรือครัวป้าผีจุ๋ม ท่าน้ำกลางริมแม่น้ำ'), dig(4)], coins: 60 },
    { id: 'E-1.2', title: { en: '1.2 · The Bargain Duel', th: '1.2 · ดวลต่อราคา' }, steps: [step('fah', "Haggle for elephant pants at Nong Fah's stall in Spirit Tree Plaza", 'ไปต่อราคากางเกงช้างที่ร้านน้องฟ้า ลานต้นไม้ศักดิ์สิทธิ์'), dig(5)], coins: 60 },
    { id: 'E-1.3', title: { en: '1.3 · Family Tree', th: '1.3 · ครอบครัวของเรา' }, steps: [step('bua', "Visit Yai Bua's grill at the Muay Thai Village", 'ไปหายายบัวที่ร้านปิ้งย่าง หมู่บ้านมวยไทย'), dig(6)], coins: 60 },
    { id: 'E-1.4', title: { en: '1.4 · The Fruit Boat', th: '1.4 · เรือผลไม้' }, steps: [step('lamai', "Buy fruit from Auntie Lamai's boat on the canal", 'ไปซื้อผลไม้ที่เรือป้าละมัยในคลอง'), dig(7)], coins: 60 },
    { id: 'E-1.★', title: { en: '★ The Dog at the Door', th: '★ ข้าวต้มนอนขวางประตู' }, steps: [step('gates.seven', 'Kru Chat needs ice from the Seven on Market Street', 'ครูชาติอยากได้น้ำแข็งจากเซเว่นบนถนนตลาด'), dig(8)], coins: 40 },
    { id: 'E-Boss1', title: { en: 'Buddy Trial · The Great Lunch Rush', th: 'บททดสอบคู่หู · ศึกมื้อเที่ยง' }, steps: [step('jum', 'Bring a buddy from the Thai Gate to the Floating Hub for the Great Lunch Rush: high five there or at the Buddy Board', 'พาบัดดี้จากประตูไทยไปท่าน้ำกลางเพื่อศึกมื้อเที่ยง: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 120, inks: ['market', 'boathouse'], trial: 1 },
    // Level 2 · Tuk-Tuk Town
    { id: 'E-2.1', title: { en: '2.1 · The Tuk-Tuk Tour', th: '2.1 · ทัวร์ตุ๊กตุ๊ก' }, intro: 'E-L2', steps: [step('khiao', "Meet Uncle Khiao at his tuk-tuk stand, south of Spirit Tree Plaza", 'ไปหาลุงเขียวที่ท่าตุ๊กตุ๊ก ทางใต้ของลานต้นไม้ศักดิ์สิทธิ์'), dig(9)], coins: 70 },
    { id: 'E-2.2', title: { en: '2.2 · Late for Everything', th: '2.2 · สายทุกนัด' }, steps: [step('kru', "You're late for training! Run to Kru Chat's ring at the Muay Thai Village", 'สายแล้ว! รีบไปเวทีมวยของครูชาติ หมู่บ้านมวยไทย'), dig(10)], coins: 70 },
    { id: 'E-2.3', title: { en: '2.3 · What Did You Do Yesterday?', th: '2.3 · เมื่อวานทำอะไร' }, steps: [step('bua', "Have breakfast at Yai Bua's grill", 'ไปกินข้าวเช้าที่ร้านปิ้งย่างยายบัว'), dig(11)], coins: 70 },
    { id: 'E-2.4', title: { en: '2.4 · The Lost Tourist', th: '2.4 · นักท่องเที่ยวหลงทาง' }, steps: [step('thong', 'Khun Thong is flying over with an emergency', 'ขุนทองกำลังบินมาพร้อมเรื่องด่วน'), dig(12)], coins: 70 },
    { id: 'E-Boss2', title: { en: 'Buddy Trial · Rush Hour', th: 'บททดสอบคู่หู · ชั่วโมงเร่งด่วน' }, steps: [step('khiao', 'Bring a buddy from the Thai Gate to Uncle Khiao’s tuk-tuk stand for Rush Hour: high five there or at the Buddy Board', 'พาบัดดี้จากประตูไทยไปท่าตุ๊กตุ๊กของลุงเขียวเพื่อชั่วโมงเร่งด่วน: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 140, inks: ['garden', 'canal'], trial: 2 },
    // Level 3 · The Old Temple in the Jungle (opens after Boss 2; docs/level-3-plan.md)
    { id: 'E-3.1', title: { en: '3.1 · The Scaredy Naga', th: '3.1 · นาคขี้กลัว' }, intro: 'E-L3', steps: [step('jungle.gate', 'The jungle is open! Walk up through the vine gate at the top of town', 'ป่าเปิดแล้ว! เดินผ่านประตูเถาวัลย์ทางเหนือของเมือง'), dig(13)], coins: 80 },
    { id: 'E-3.2', title: { en: '3.2 · The Great Durian Debate', th: '3.2 · ศึกทุเรียน' }, steps: [step('mak', 'Two old ghosts are arguing under the durian tree, east of the jungle path', 'ผีแก่สองตนกำลังเถียงกันใต้ต้นทุเรียน ทางตะวันออกของทางเดินในป่า'), dig(14)], coins: 80 },
    { id: 'E-3.3', title: { en: '3.3 · Ghost Story Night', th: '3.3 · คืนเล่าเรื่องผี' }, steps: [step('jungle.candles', 'Ghost Story Night: find the ring of candles in the clearing, south-east in the jungle', 'คืนเล่าเรื่องผี: ไปที่วงเทียนในลานโล่ง ทางตะวันออกเฉียงใต้ของป่า'), dig(15)], coins: 80 },
    { id: 'E-3.4', title: { en: '3.4 · If I Were a Ghost', th: '3.4 · ถ้าฉันเป็นผี' }, steps: [step('tani', 'Someone shy is hiding in the banana grove, west of the jungle path', 'มีใครขี้อายแอบอยู่ในสวนกล้วย ทางตะวันตกของทางเดินในป่า'), dig(16)], coins: 80 },
    { id: 'E-3.★', title: { en: '★ The Temple Giants', th: '★ ยักษ์เฝ้าวัด' }, steps: [step('jungle.giants', 'Ask the two stone giants to open the old temple’s front gate', 'ขอให้ยักษ์หินสองตนเปิดประตูหน้าวัดเก่า')], coins: 100 },
    { id: 'E-Boss3', title: { en: 'Buddy Trial · The Midnight Bell', th: 'บททดสอบคู่หู · ระฆังเที่ยงคืน' }, steps: [step('jungle.bell', 'Bring a buddy from the Thai Gate to the bell tower in the Old Temple at midnight: high five there or at the Buddy Board', 'พาบัดดี้จากประตูไทยไปหอระฆังในวัดเก่าตอนเที่ยงคืน: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 160, trial: 3 },
    // Level 4 · The Island of Idioms (opens after Boss 3; docs/level-4-plan.md)
    { id: 'E-4.1', title: { en: '4.1 · Keep a Cool Heart', th: '4.1 · ใจเย็นๆ' }, intro: 'E-L4', steps: [step('island.pier', 'The Island of Idioms is open! Take Grandpa Chalawan’s ferry from the little pier on the canal, west of the Sky Ferry Dock', 'เกาะสำนวนเปิดแล้ว! นั่งเรือข้ามฟากของตาชาละวันจากท่าเรือเล็กริมคลอง ทางตะวันตกของท่าเรือฟ้า'), dig(17)], coins: 100 },
    { id: 'E-4.2', title: { en: '4.2 · The Headman’s Feast', th: '4.2 · งานเลี้ยงผู้ใหญ่บ้าน' }, steps: [step('island.feast', 'The Headman Ghost is giving a feast in the sala, on the west side of the island', 'ผีผู้ใหญ่บ้านจัดงานเลี้ยงที่ศาลา ทางตะวันตกของเกาะ'), dig(18)], coins: 100 },
    { id: 'E-4.3', title: { en: '4.3 · The Comedy Boat', th: '4.3 · เรือตลก' }, steps: [step('island.comedy', 'Mae Yim’s comedy boat is moored in the cove, on the east side of the island', 'เรือตลกของแม่ยิ้มจอดอยู่ในอ่าว ทางตะวันออกของเกาะ'), dig(19)], coins: 100 },
    { id: 'E-4.4', title: { en: '4.4 · Saying No Nicely', th: '4.4 · ปฏิเสธอย่างนุ่มนวล' }, steps: [step('island.opera', 'Phaya Naga is rehearsing his opera in the opera house at the top of the island', 'พญานาคากำลังซ้อมอุปรากรที่โรงอุปรากรบนยอดเกาะ'), dig(20)], coins: 100 },
    { id: 'E-4.★', title: { en: '★ The Riddle Door', th: '★ ประตูปริศนา' }, steps: [step('island.door', 'Someone small is waiting at the stage door, on the east side of the opera house', 'มีใครตัวเล็กๆ รออยู่ที่ประตูหลังเวที ด้านตะวันออกของโรงอุปรากร')], coins: 120 },
    { id: 'E-Boss4', title: { en: 'Buddy Trial · The Grammar Opera', th: 'บททดสอบคู่หู · อุปรากรไวยากรณ์' }, steps: [step('island.stage', 'Bring a buddy from the Thai Gate to the opera house for the Grammar Opera: high five there or at the Buddy Board', 'พาบัดดี้จากประตูไทยไปโรงอุปรากรเพื่ออุปรากรไวยากรณ์: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 300, trial: 4 },
    { id: 'E-End', title: { en: 'One Town', th: 'เมืองเดียวกัน' }, steps: [step('gates.bridge', 'Walk onto the mended bridge in the middle of town', 'เดินขึ้นสะพานที่ซ่อมเสร็จแล้วกลางเมือง')], coins: 200, inks: ['tea', 'chess', 'ramen', 'houses', 'study', 'maphouse', 'festival'] },
  ],
  th: [
    { id: 'T-open', title: { en: 'How the land split', th: 'วันที่โลกแยกเป็นสอง' }, steps: [step('thong', 'Khun Thong is on his way', 'ขุนทองกำลังบินมา')], coins: 0 },
    { id: 'T-0.1', title: { en: '0.1 · Good Morning!', th: '0.1 · Good Morning!' }, intro: 'T-L0', steps: [step('mo', 'Say good morning to Postie Mo in Spirit Tree Plaza', 'ไปทักทายโมพนักงานไปรษณีย์ที่ลานต้นไม้ศักดิ์สิทธิ์'), dig(0)], coins: 30 },
    { id: 'T-0.2', title: { en: '0.2 · The Rose Garden of Sounds', th: '0.2 · สวนกุหลาบของเสียง' }, steps: [step('taew', "Visit Auntie Ghost Taew's rose garden, by her tea boat at the Floating Hub", 'ไปหาป้าผีแต๋วที่สวนกุหลาบ ข้างเรือน้ำชาของป้าที่ท่าน้ำกลาง'), dig(1)], coins: 30 },
    { id: 'T-0.3', title: { en: '0.3 · Count the Coconuts', th: '0.3 · นับมะพร้าว' }, steps: [step('gates.palms', 'Go to the coconut palms by the Sky Ferry Dock', 'ไปที่ต้นมะพร้าวริมท่าเรือฟ้า'), dig(2)], coins: 30 },
    { id: 'T-0.4', title: { en: '0.4 · Who Am I?', th: '0.4 · ฉันคือใคร' }, steps: [step('inn.mirror', 'Tap ☁️ to go to your Cloud Room, and look in the mirror', 'แตะ ☁️ ไปห้องบนเมฆของคุณ แล้วส่องกระจก'), dig(3)], coins: 30 },
    { id: 'T-Boss0', title: { en: "Buddy Trial · Phaya Naga's Doorbell", th: 'บททดสอบคู่หู · กริ่งประตูพญานาคา' }, steps: [step('gates.bridge', 'Bring a buddy from the English Gate to Phaya Naga’s doorbell: high five at the bridge or the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปที่กริ่งของพญานาคา: ไฮไฟว์กันที่สะพานหรือที่บอร์ดหาบัดดี้')], coins: 100, inks: ['plaza', 'gateway'], trial: 0 },
    // Level 1 · The Floating Market
    { id: 'T-1.1', title: { en: '1.1 · Tea for Two', th: '1.1 · น้ำชาสำหรับสอง' }, steps: [step('taew', "Order dinner at Auntie Ghost Taew's tea boat, at the Floating Hub on the river", 'ไปสั่งอาหารที่เรือน้ำชาป้าผีแต๋ว ท่าน้ำกลางริมแม่น้ำ'), dig(4)], coins: 60 },
    { id: 'T-1.2', title: { en: '1.2 · The Bargain Duel', th: '1.2 · ดวลต่อราคา' }, steps: [step('barry', "Haggle at Barry's elephant-pants stall, south of Spirit Tree Plaza", 'ไปต่อราคาที่แผงกางเกงช้างของแบร์รี่ ทางใต้ของลานต้นไม้ศักดิ์สิทธิ์'), dig(5)], coins: 60 },
    { id: 'T-1.3', title: { en: '1.3 · Family Portrait', th: '1.3 · ภาพครอบครัว' }, steps: [step('taew', "See the family portraits on Auntie Ghost Taew's tea boat, at the Floating Hub", 'ไปดูภาพครอบครัวที่เรือน้ำชาป้าผีแต๋ว ท่าน้ำกลาง'), dig(6)], coins: 60 },
    { id: 'T-1.4', title: { en: '1.4 · The Fruit Shop', th: '1.4 · ร้านผลไม้' }, steps: [step('gates.seven', 'Buy fruit at the Seven on Market Street', 'ไปซื้อผลไม้ที่เซเว่นบนถนนตลาด'), dig(7)], coins: 60 },
    { id: 'T-1.★', title: { en: '★ The Dog at the Door', th: '★ ข้าวต้มนอนขวางประตู' }, steps: [step('gates.seven', 'Kru Chat needs ice from the Seven on Market Street', 'ครูชาติอยากได้น้ำแข็งจากเซเว่นบนถนนตลาด'), dig(8)], coins: 40 },
    { id: 'T-Boss1', title: { en: 'Buddy Trial · The Great Lunch Rush', th: 'บททดสอบคู่หู · ศึกมื้อเที่ยง' }, steps: [step('taew', 'Bring a buddy from the English Gate to the Floating Hub for the Great Lunch Rush: high five there or at the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปท่าน้ำกลางเพื่อศึกมื้อเที่ยง: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 120, inks: ['market', 'boathouse'], trial: 1 },
    // Level 2 · Tuk-Tuk Town
    { id: 'T-2.1', title: { en: '2.1 · The Tuk-Tuk Tour', th: '2.1 · ทัวร์ตุ๊กตุ๊ก' }, intro: 'T-L2', steps: [step('khiao', "Meet Uncle Khiao at his tuk-tuk stand, south of Spirit Tree Plaza", 'ไปหาลุงเขียวที่ท่าตุ๊กตุ๊ก ทางใต้ของลานต้นไม้ศักดิ์สิทธิ์'), dig(9)], coins: 70 },
    { id: 'T-2.2', title: { en: '2.2 · Late for Everything', th: '2.2 · สายทุกนัด' }, steps: [step('mo', "You're late! Postie Mo is waiting in Spirit Tree Plaza", 'สายแล้ว! โมรออยู่ที่ลานต้นไม้ศักดิ์สิทธิ์'), dig(10)], coins: 70 },
    { id: 'T-2.3', title: { en: '2.3 · What Did You Do Yesterday?', th: '2.3 · เมื่อวานทำอะไร' }, steps: [step('barry', 'Barry is writing postcards at his stall, south of Spirit Tree Plaza', 'แบร์รี่กำลังเขียนโปสการ์ดอยู่ที่แผงของเขา ทางใต้ของลานต้นไม้ศักดิ์สิทธิ์'), dig(11)], coins: 70 },
    { id: 'T-2.4', title: { en: '2.4 · The Lost Tourist', th: '2.4 · นักท่องเที่ยวหลงทาง' }, steps: [step('thong', 'Khun Thong is flying over with an emergency', 'ขุนทองกำลังบินมาพร้อมเรื่องด่วน'), dig(12)], coins: 70 },
    { id: 'T-Boss2', title: { en: 'Buddy Trial · Rush Hour', th: 'บททดสอบคู่หู · ชั่วโมงเร่งด่วน' }, steps: [step('khiao', 'Bring a buddy from the English Gate to Uncle Khiao’s tuk-tuk stand for Rush Hour: high five there or at the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปท่าตุ๊กตุ๊กของลุงเขียวเพื่อชั่วโมงเร่งด่วน: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 140, inks: ['garden', 'canal'], trial: 2 },
    // Level 3 · The Old Temple in the Jungle (opens after Boss 2; docs/level-3-plan.md)
    { id: 'T-3.1', title: { en: '3.1 · The Scaredy Naga', th: '3.1 · นาคขี้กลัว' }, intro: 'T-L3', steps: [step('jungle.gate', 'The jungle is open! Walk up through the vine gate at the top of town', 'ป่าเปิดแล้ว! เดินผ่านประตูเถาวัลย์ทางเหนือของเมือง'), dig(13)], coins: 80 },
    { id: 'T-3.2', title: { en: '3.2 · The Great Durian Debate', th: '3.2 · ศึกทุเรียน' }, steps: [step('mak', 'Two old ghosts are arguing under the durian tree, east of the jungle path', 'ผีแก่สองตนกำลังเถียงกันใต้ต้นทุเรียน ทางตะวันออกของทางเดินในป่า'), dig(14)], coins: 80 },
    { id: 'T-3.3', title: { en: '3.3 · Ghost Story Night', th: '3.3 · คืนเล่าเรื่องผี' }, steps: [step('jungle.candles', 'Ghost Story Night: find the ring of candles in the clearing, south-east in the jungle', 'คืนเล่าเรื่องผี: ไปที่วงเทียนในลานโล่ง ทางตะวันออกเฉียงใต้ของป่า'), dig(15)], coins: 80 },
    { id: 'T-3.4', title: { en: '3.4 · If I Were a Ghost', th: '3.4 · ถ้าฉันเป็นผี' }, steps: [step('percy', 'An English ghost is sighing under the big banyan tree, west of the old temple', 'ผีชาวอังกฤษนั่งถอนหายใจอยู่ใต้ต้นไทรใหญ่ ทางตะวันตกของวัดเก่า'), dig(16)], coins: 80 },
    { id: 'T-3.★', title: { en: '★ The Temple Giants', th: '★ ยักษ์เฝ้าวัด' }, steps: [step('jungle.giants', 'Ask the two stone giants to open the old temple’s front gate', 'ขอให้ยักษ์หินสองตนเปิดประตูหน้าวัดเก่า')], coins: 100 },
    { id: 'T-Boss3', title: { en: 'Buddy Trial · The Midnight Bell', th: 'บททดสอบคู่หู · ระฆังเที่ยงคืน' }, steps: [step('jungle.bell', 'Bring a buddy from the English Gate to the bell tower in the Old Temple at midnight: high five there or at the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปหอระฆังในวัดเก่าตอนเที่ยงคืน: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 160, trial: 3 },
    // Level 4 · The Island of Idioms (opens after Boss 3; docs/level-4-plan.md)
    { id: 'T-4.1', title: { en: '4.1 · Raining Cats and Dogs', th: '4.1 · ฝนตกหนักเหมือนฟ้ารั่ว' }, intro: 'T-L4', steps: [step('island.pier', 'The Island of Idioms is open! Take Grandpa Chalawan’s ferry from the little pier on the canal, west of the Sky Ferry Dock', 'เกาะสำนวนเปิดแล้ว! นั่งเรือข้ามฟากของตาชาละวันจากท่าเรือเล็กริมคลอง ทางตะวันตกของท่าเรือฟ้า'), dig(17)], coins: 100 },
    { id: 'T-4.2', title: { en: '4.2 · The Headman’s Feast', th: '4.2 · งานเลี้ยงผู้ใหญ่บ้าน' }, steps: [step('island.feast', 'The Headman Ghost is giving a feast in the sala, on the west side of the island', 'ผีผู้ใหญ่บ้านจัดงานเลี้ยงที่ศาลา ทางตะวันตกของเกาะ'), dig(18)], coins: 100 },
    { id: 'T-4.3', title: { en: '4.3 · The Comedy Boat', th: '4.3 · เรือตลก' }, steps: [step('island.comedy', 'Mr Punchline’s comedy boat is moored in the cove, on the east side of the island', 'เรือตลกของมิสเตอร์พันช์ไลน์จอดอยู่ในอ่าว ทางตะวันออกของเกาะ'), dig(19)], coins: 100 },
    { id: 'T-4.4', title: { en: '4.4 · Saying No Nicely', th: '4.4 · ปฏิเสธอย่างนุ่มนวล' }, steps: [step('island.opera', 'Phaya Naga is rehearsing his opera in the opera house at the top of the island', 'พญานาคากำลังซ้อมอุปรากรที่โรงอุปรากรบนยอดเกาะ'), dig(20)], coins: 100 },
    { id: 'T-4.★', title: { en: '★ The Riddle Door', th: '★ ประตูปริศนา' }, steps: [step('island.door', 'Someone small is waiting at the stage door, on the east side of the opera house', 'มีใครตัวเล็กๆ รออยู่ที่ประตูหลังเวที ด้านตะวันออกของโรงอุปรากร')], coins: 120 },
    { id: 'T-Boss4', title: { en: 'Buddy Trial · The Grammar Opera', th: 'บททดสอบคู่หู · อุปรากรไวยากรณ์' }, steps: [step('island.stage', 'Bring a buddy from the English Gate to the opera house for the Grammar Opera: high five there or at the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปโรงอุปรากรเพื่ออุปรากรไวยากรณ์: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 300, trial: 4 },
    { id: 'T-End', title: { en: 'One Town', th: 'เมืองเดียวกัน' }, steps: [step('gates.bridge', 'Walk onto the mended bridge in the middle of town', 'เดินขึ้นสะพานที่ซ่อมเสร็จแล้วกลางเมือง')], coins: 200, inks: ['tea', 'chess', 'ramen', 'houses', 'study', 'maphouse', 'festival'] },
  ],
};

/** Who's talking: the name tag, in each language. */
export const SPEAKERS: Record<string, Bi> = {
  thong: { en: 'Khun Thong', th: 'ขุนทอง' },
  naga: { en: 'Phaya Naga', th: 'พญานาคา' },
  you: { en: 'You', th: 'คุณ' },
  partner: { en: 'Your partner', th: 'เพื่อน' },
  stage: { en: '', th: '' },
  result: { en: '✨', th: '✨' },
  ticket: { en: 'Order ticket', th: 'ใบสั่ง' },
  jit: { en: 'Pa Jit', th: 'ป้าจิต' },
  chai: { en: 'Uncle Chai', th: 'ลุงชัย' },
  som: { en: 'Uncle Som', th: 'ลุงส้ม' },
  jo: { en: 'Mr Jo', th: 'เจ้าโจ' },
  krajok: { en: 'Khun Krajok', th: 'คุณกระจก' },
  mo: { en: 'Postie Mo', th: 'โม' },
  barry: { en: 'Barry', th: 'แบร์รี่' },
  taew: { en: 'Auntie Ghost Taew', th: 'ป้าผีแต๋ว' },
  jum: { en: 'Auntie Ghost Jum', th: 'ป้าผีจุ๋ม' },
  mint: { en: 'Nong Mint', th: 'น้องมิ้นท์' },
  mint2: { en: 'Fern', th: 'เฟิร์น' },
  kru: { en: 'Kru Chat', th: 'ครูชาติ' },
  lek: { en: 'Lek', th: 'เล็ก' },
  khiao: { en: 'Uncle Khiao', th: 'ลุงเขียว' },
  fah: { en: 'Nong Fah', th: 'น้องฟ้า' },
  bua: { en: 'Yai Bua', th: 'ยายบัว' },
  lamai: { en: 'Auntie Lamai', th: 'ป้าละมัย' },
  pui: { en: 'Khun Pui', th: 'คุณปุ้ย' },
  nam: { en: 'Nong Nam', th: 'น้องน้ำ' },
  card: { en: 'Family card', th: 'การ์ดครอบครัว' },
  list: { en: 'Shopping list', th: 'รายการซื้อของ' },
  mak: { en: 'Grandpa Ghost Mak', th: 'ตาผีหมาก' },
  phlu: { en: 'Granny Ghost Phlu', th: 'ยายผีพลู' },
  tani: { en: 'Nang Tani', th: 'นางตานี' },
  percy: { en: 'Lord Percy', th: 'ลอร์ดเพอร์ซี่' },
  bigyak: { en: 'Big Yak', th: 'ยักษ์ใหญ่' },
  smallyak: { en: 'Little Yak', th: 'ยักษ์เล็ก' },
  chalawan: { en: 'Grandpa Chalawan', th: 'ตาชาละวัน' },
  puffin: { en: 'Captain Puffin', th: 'กัปตันพัฟฟิน' },
  headman: { en: 'The Headman Ghost', th: 'ผีผู้ใหญ่บ้าน' },
  yim: { en: 'Mae Yim', th: 'แม่ยิ้ม' },
  punch: { en: 'Mr Punchline', th: 'มิสเตอร์พันช์ไลน์' },
};
export const VOICES: Record<string, VoiceG> = { thong: 'm', naga: 'm', partner: 'f', jit: 'f', chai: 'm', som: 'm', jo: 'm', krajok: 'f', mo: 'f', barry: 'm', taew: 'f', jum: 'f', mint: 'f', mint2: 'f', kru: 'm', lek: 'm', khiao: 'm', fah: 'f', bua: 'f', lamai: 'f', pui: 'f', nam: 'f', mak: 'm', phlu: 'f', tani: 'f', percy: 'm', bigyak: 'm', smallyak: 'm', chalawan: 'm', puffin: 'm', headman: 'm', yim: 'f', punch: 'm' };

/** A reaction line. `mean`: what an English line means, in Thai, for Thai Gate beginners. */
const r = (who: string, say: string, mean?: string) => (mean ? { who, say, mean } : { who, say });

/** The funny wrong answers (from each mission's "If it goes wrong"). Other wrong choices are
 *  the mission's other phrases, with a gentle hint. */
export const FAILS: Record<string, Fail[]> = {
  // ---------- English Gate ----------
  'E-W09': [{ learn: 'ขอโทษครับ/ค่ะ', rom: 'khǒr-thôot khráp/khâ', react: [r('stage', 'Pa Jit checks the roti all over, looking for what you did to it.'), r('thong', 'That was sorry! When someone gives you something, say thank you.')] }],
  'E-W13': [{ learn: 'ขอบคุณครับ/ค่ะ', rom: 'khòop-khun khráp/khâ', react: [r('chai', 'You’re… thanking me? For the bump? You’re welcome… I think?'), r('stage', 'He bumps the cart into you, to be fair.')] }],
  'E-W17': [{ learn: 'สวัสดี พลายตูน', rom: 'sà-wàt-dii, phlaai-dtuun', react: [r('stage', 'Phlai Toon turns his back with a long, sulky trunk sigh. A little rain cloud appears over his head.'), r('thong', 'Elephants are very traditional. Add khráp or khâ.')] }],
  'E-G04': [
    { learn: 'ม้า', rom: 'máa', react: [r('stage', 'A wooden carousel horse rolls in from nowhere and waits, hopefully.'), r('thong', 'You called a horse. It came. Dog dips, then goes up: mǎa.')] },
    { learn: 'มา', rom: 'maa', react: [r('stage', 'Every flower turns to see who’s coming. Nobody is.'), r('thong', 'That’s “come”. Dog dips, then goes up: mǎa.')] },
  ],
  'E-G08': [{ learn: 'ป่า', rom: 'bpàa', react: [r('stage', 'A small tree pops up where Pa Jit was standing. She’s behind it, unimpressed.'), r('thong', 'That’s “forest”. Auntie rises, then falls: bpâa.')] }],
  'E-C05': [
    { learn: 'สี', rom: 'sǐi', react: [r('stage', 'For a second, the three coconuts look rainbow coloured. Then green again.'), r('thong', 'Pretty. Wrong. But pretty. sǐi means colour.')] },
    { learn: 'สิบ', rom: 'sìp', react: [r('stage', 'Khun Thong looks at the coconuts, then at you.'), r('thong', 'Ten? I see three. Point at each one and count.')] },
  ],
  'E-C08': [
    { learn: 'หก', rom: 'hòk', react: [r('thong', 'hòk is six. Point and count them again.')] },
    { learn: 'สิบ', rom: 'sìp', react: [r('stage', 'Khun Thong counts on his feathers. He runs out at five.'), r('thong', 'Ten again! There are five. Five is hâa, like laughing.')] },
  ],
  'E-M03': [
    { learn: 'ผม/ฉันชื่อ [ชื่อ]', rom: 'phǒm/chǎn chûe [your name]', react: [r('krajok', 'Polite mirrors only answer polite people.'), r('stage', 'It fogs up and draws a sad face in the mist.'), r('thong', 'Add khráp or khâ at the end.')] },
    { learn: 'ผม/ฉันเชื่อ [ชื่อ] ครับ/ค่ะ', rom: 'phǒm/chǎn chûea [your name] khráp/khâ', react: [r('krajok', 'You BELIEVE [your name]? How trusting. Say chûe, not chûea: “my name is”.')] },
  ],
  'E-B04': [{ learn: 'สวัสดี', rom: 'sà-wàt-dii', react: [r('stage', 'The bell won’t ring. It just goes thunk.'), r('naga', 'Even my BELL has manners.')] }],
  'E-B11': [{ learn: 'ขอโทษครับ/ค่ะ', rom: 'khǒr-thôot khráp/khâ', react: [r('naga', 'SORRY? For what? …Actually, don’t answer that.'), r('thong', 'Thank him instead. Trust me.')] }],

  'E-S08': [{ learn: 'ขอผัดไทยหนึ่งจาน ไม่เป็ดครับ/ค่ะ', rom: 'khǒr phàt-thai nùeng jaan, mâi bpèt khráp/khâ', react: [r('jum', 'No DUCK? There’s no duck in pad thai, dear…'), r('stage', 'A duck pops out of the wok, quacks, offended, and waddles off down the pier.'), r('thong', 'phèt, spicy, has a puff of air. bpèt is a duck.')] }],
  'E-S12': [
    { learn: 'ขอเข่าเหนียวสองห่อ กับน้ำหนึ่งขวดครับ/ค่ะ', rom: 'khǒr khào-nǐao sǒong hòr gàp náam nùeng khùat khráp/khâ', react: [r('jum', 'Two sticky KNEES? Darling, I’m a ghost. I haven’t got any knees to give you!'), r('thong', 'khâao, rice, falls like “Oh!”. khào is a knee.')] },
    { learn: 'ขอข้าวเหนียวสอง กับน้ำหนึ่งครับ/ค่ะ', rom: 'khǒr khâao-nǐao sǒong gàp náam nùeng khráp/khâ', react: [r('stage', 'Two sticky rice arrive glued together as one giant ball.'), r('thong', 'Add the counting words: sǒong hòr, nùeng khùat.')] },
  ],
  'E-D08': [
    { learn: 'ข้าวต้ม ม้านี่!', rom: 'khâao-dtôm, máa nîi!', react: [r('stage', 'Khao Tom looks left, looks right, finds no horse, and goes back to sleep.'), r('thong', 'You called a horse. He checked. maa is flat.')] },
    { learn: 'หมา มานี่!', rom: 'mǎa, maa nîi!', react: [r('stage', 'Khao Tom turns his back, deeply offended. He knows he’s a dog. He has a NAME.'), r('naga', 'Calling him DOG. Unforgivable.')] },
  ],
  'E-D16': [{ learn: 'รับครับ/ค่ะ', rom: 'ráp khráp/khâ', react: [r('stage', 'Nong Mint packs your one toastie into three bags.'), r('thong', 'You already have a bag! mâi ráp: no thanks.')] }],
  'E-D18': [{ learn: 'เอาครับ/ค่ะ', rom: 'ao khráp/khâ', react: [r('stage', 'Twelve steamed buns, a member card, a phone top-up and a calendar land on the counter. Khao Tom is suddenly wide awake.'), r('thong', 'Saying no politely is a skill. mâi bpen rai is a kind “no”.')] }],

  // ---------- Thai Gate ----------
  'T-W05': [{ learn: 'Good night!', react: [r('stage', 'โมหาวยาวๆ แล้วนอนหลับไปบนทางเท้า'), r('thong', 'Good night ใช้ตอนลากันกลางคืนหรือก่อนเข้านอน ไม่ใช่คำทักทาย ตอนเช้าใช้ Good morning')] }],
  'T-W08': [
    { learn: 'I’m fine, thank you, and you?', react: [r('mo', 'I. Am. Fine. Too.'), r('stage', 'ทั้งคู่แข็งค้างเป็นหุ่นยนต์'), r('thong', 'ถูก แต่เหมือนอ่านจากตำรา ลองตอบแบบสบายๆ')] },
    { learn: 'Yes!', react: [r('mo', 'Yes… what?'), r('thong', 'How are you? ถามว่าสบายดีไหม ไม่ได้ถามว่าใช่ไหม')] },
  ],
  'T-W15': [{ learn: 'Good evening!', react: [r('taew', 'Evening? Splendid! I knew it.', 'ตอนเย็นเหรอ เยี่ยมเลย! ป้ารู้อยู่แล้ว'), r('thong', 'ป้าผีหลงเวลาอีกแล้ว ตอนนี้ยังเช้าอยู่นะ')] }],
  'T-W18': [{ learn: 'Good night!', react: [r('stage', 'โมหาวแล้วเดินกลับบ้านไปนอน'), r('thong', 'ตอนบอกลากลางวัน ใช้ Bye! See you!')] }],
  'T-G04': [{ learn: 'ship', react: [r('stage', 'แกะตัวหนึ่งนั่งเรือลำเล็กแล่นผ่านไป ร้องแบ๊ะ'), r('thong', 'อ้าว ได้เรือมาแทนแกะซะงั้น sheep ต้องลากยาว ปากยิ้ม')] }],
  'T-G07': [{ learn: 'buy', react: [r('stage', 'ป้าผีแต๋วยื่นใบไม้ให้หนึ่งใบ'), r('taew', 'Bai? Here’s a bai, darling. A leaf.', 'ใบเหรอ นี่ไงจ๊ะ ใบไม้หนึ่งใบ'), r('thong', 'bike ต้องปิดท้ายด้วยเสียง k')] }],
  'T-G08': [{ learn: 'rye', react: [r('stage', 'ขนมปังไรย์ก้อนใหญ่ลอยมาวางตรงหน้า'), r('taew', 'Rye? How continental.', 'ขนมปังไรย์เหรอ หรูแบบฝรั่งเลยนะ'), r('thong', 'rice ลากเสียง s ท้ายยาวๆ')] }],
  'T-C05': [
    { learn: 'tree', react: [r('stage', 'ขุนทองชี้ที่ต้นมะพร้าว'), r('thong', 'นั่น tree ต้นไม้ ฉันถามว่ากี่ลูก three ต้องเอาลิ้นแตะฟันหน้า')] },
    { learn: 'ten', react: [r('stage', 'ขุนทองมองมะพร้าวสามลูก แล้วหันมามองคุณ'), r('thong', 'สิบเหรอ ฉันเห็นแค่สามลูกนะ ชี้ทีละลูกแล้วนับ')] },
  ],
  'T-C09': [
    { learn: 'six', react: [r('thong', 'six คือหก ชี้แล้วนับใหม่อีกทีนะ')] },
    { learn: 'ten', react: [r('stage', 'ขุนทองนับนิ้วปีก นับได้แค่เจ็ด'), r('thong', 'สิบอีกแล้ว! มีเจ็ดลูก: seven')] },
  ],
  'T-M03': [{ learn: 'My name [ชื่อ].', react: [r('krajok', 'My name… IS… [ชื่อ] คำว่า is ตัวจิ๋วนั่นแหละที่ค้ำประโยคไว้ทั้งประโยค'), r('stage', 'ประโยคบนจอล้มลงไปกองกับพื้น')] }],
  'T-M07': [{ learn: 'I’m come from Thailand.', react: [r('naga', 'I’M COME งั้นรึ! จะ I’m from หรือ I come from ก็เลือกมาอย่างเดียว! ไม่ใช่ทั้งสองอย่าง!'), r('stage', 'เสียงตะโกนดังมาจากท่อในห้องน้ำ')] }],
  'T-B04': [{ learn: 'Good night!', react: [r('stage', 'พญานาคาหาว แล้วเกือบหลับไปจริงๆ'), r('thong', 'ตอนนี้พลบค่ำ ใช้ Good evening')] }],
  'T-S06': [
    { learn: 'I’d like fish fried rye, please. Not spicy.', react: [r('taew', 'Fried… RYE? A whole loaf of rye bread, fried? How continental!', 'ทอด… ไรย์เหรอ ขนมปังไรย์ทั้งก้อนเอามาทอดเนี่ยนะ หรูแบบฝรั่งจัง!'), r('stage', 'ขนมปังไรย์ร้อนๆ ทั้งก้อนลอยมาวางบนโต๊ะ'), r('thong', 'rice ลากเสียง s ท้ายยาวๆ')] },
    { learn: 'I’d like fish fried rice, please. No spicy.', react: [r('naga', 'No spicy ฟังเหมือนป้ายห้าม แบบ No smoking! สั่งอาหารต้อง Not spicy, please!')] },
  ],
  'T-S09': [{ learn: 'I’d like a orange juice, please.', react: [r('stage', 'น้ำส้มมาแบบไม่มีแก้ว ลอยเป็นก้อนกลมๆ กลางอากาศ'), r('taew', 'No “an”, no glass, darling.', 'ไม่มี “an” ก็ไม่มีแก้วจ้ะ'), r('thong', 'orange ขึ้นต้นด้วยเสียงสระ เลยใช้ an')] }],
  'T-D08': [{ learn: 'You move!', react: [r('stage', 'ข้าวต้มพลิกตัว แล้วนอนทับเท้าคุณ'), r('thong', 'หมาก็ชอบคำว่า please นะ')] }],
  'T-D11': [{ learn: 'Let’s go outside!', react: [r('stage', 'ข้าวต้มคิดว่าโดนไล่ งอน หันก้นให้'), r('thong', 'Let’s go outside แค่แปลว่าออกไปข้างนอกเฉยๆ แต่ Let’s go out! แปลว่าไปเที่ยวกัน ข้าวต้มรอคำนี้อยู่')] }],
  'T-D16': [{ learn: 'Yes, please.', react: [r('stage', 'เฟิร์นใส่โทสต์ชิ้นเดียวลงถุงสามใบ'), r('thong', 'คุณมีถุงแล้ว! No, thank you. I have one.')] }],
  'T-D18': [{ learn: 'Yes, please!', react: [r('stage', 'ซาลาเปาสิบสองลูก บัตรสมาชิก เติมเงินมือถือ แล้วก็ปฏิทินหนึ่งเล่มกองอยู่บนเคาน์เตอร์ ข้าวต้มตื่นเต็มตาทันที'), r('thong', 'ปฏิเสธอย่างสุภาพก็เป็นทักษะนะ No, thank you.')] }],
  'T-B11': [{ learn: 'You’re welcome!', react: [r('naga', 'You’re welcome? ข้ายังไม่ได้ขอบคุณเจ้าเลยนะ …กลับหัวกลับหาง'), r('thong', 'เราเป็นคนขอบคุณเขา ใช้ Thank you')] }],

  // ---------- English Gate · Level 1 ----------
  'E-A08': [{ learn: 'ถูกจังครับ/ค่ะ', rom: 'thùuk jang khráp/khâ', react: [r('fah', 'Cheap? Wonderful! Then it’s four hundred.'), r('thong', 'thùuk means cheap! Expensive is phaeng.')] }],
  'E-A10': [{ learn: 'ลด!', rom: 'lót!', react: [r('stage', 'Nong Fah folds her arms. The price goes back up to three hundred.'), r('thong', 'Ask, don’t order: lót dâi mǎi?')] }],
  'E-A13': [{ learn: 'สองพันได้ไหมครับ/คะ', rom: 'sǒong phan dâi mǎi khráp/khá?', react: [r('fah', 'Two THOUSAND? Sold! …I’m joking. Put your money away.'), r('thong', 'phan is a thousand. A hundred is róoi.')] }],
  'E-A16': [{ learn: 'ไม่เอาครับ/ค่ะ', rom: 'mâi ao khráp/khâ', react: [r('stage', 'Nong Fah folds the pants very slowly, looking very sad.'), r('thong', 'You wanted them! ao an-níi: I’ll take this one.')] }],
  'E-F11': [{ learn: 'มีพี่หนึ่งตัว น้องหนึ่งตัวครับ/ค่ะ', rom: 'mii phîi nùeng dtua, nóong nùeng dtua khráp/khâ', react: [r('bua', 'One older brother… dtua? Is your brother a dog, dear?'), r('thong', 'People are counted with khon. dtua is for animals.')] }],
  'E-F13': [{ learn: 'นี่แมวครับ/ค่ะ', rom: 'nîi maew khráp/khâ', react: [r('bua', 'Your mother… oh, the cat in the photo. Lovely cat. Where’s Mum?'), r('thong', 'Mum is mâe.')] }],
  'E-F15': [{ learn: 'นี่พี่ครับ/ค่ะ', rom: 'nîi phîi khráp/khâ', react: [r('bua', 'That’s a very old brother!'), r('thong', 'Dad is phôr.')] }],
  'E-F17': [{ learn: 'ป้าบัวครับ/ค่ะ', rom: 'bpâa bua khráp/khâ', react: [r('bua', 'Auntie? AUNTIE? Oh, you sweet child. I’m seventy-eight. Say it again.'), r('thong', 'She’s your yaai now.')] }],
  'E-U05': [{ learn: 'ขอมะม่วงสองหวีครับ/ค่ะ', rom: 'khǒr má-mûang sǒong wǐi khráp/khâ', react: [r('lamai', 'Two HANDS of mangoes? Mangoes don’t hold hands, dear.'), r('thong', 'Mangoes are counted with lûuk.')] }],
  'E-U07': [{ learn: 'ขอกล้วยหนึ่งลูกครับ/ค่ะ', rom: 'khǒr glûai nùeng lûuk khráp/khâ', react: [r('stage', 'Auntie Lamai hands you one single banana, very carefully, in its own little bag. Mr Jo laughs.'), r('thong', 'A whole hand of bananas is nùeng wǐi.')] }],
  'E-U09': [{ learn: 'มังคุดกี่กิโลครับ/คะ', rom: 'mang-khút gìi gì-loh khráp/khá?', react: [r('lamai', 'How many kilos? The whole boat! Two million.'), r('thong', 'Ask the price per kilo: gì-loh lá thâo-rài?')] }],
  'E-U12': [{ learn: 'ขอสิบกิโลครับ/ค่ะ', rom: 'khǒr sìp gì-loh khráp/khâ', react: [r('stage', 'The boat tips. Phlai Toon’s trunk appears over the wall, hopefully.'), r('lamai', 'Ten KILOS? Are you feeding an elephant?')] }],

  // ---------- English Gate · Level 2 ----------
  'E-K08': [{ learn: 'เลี้ยวสายที่เซเว่นครับ/ค่ะ', rom: 'líao sǎai thîi seh-wên khráp/khâ', react: [r('khiao', 'Turn LATE? OK!'), r('stage', 'He drives past the turn on purpose, waits, then turns. The clock jumps another hour.'), r('thong', 'sǎai, rising, is late. Left is sáai, high.')] }],
  'E-K11': [{ learn: 'เลี้ยวซ้ายที่สะพานครับ/ค่ะ', rom: 'líao sáai thîi sà-phaan khráp/khâ', react: [r('stage', 'The tuk-tuk stops at the Muay Thai ring.'), r('kru', 'New fighters! Training starts now!'), r('thong', 'sáai is left. khwǎa is right.')] }],
  'E-K13': [{ learn: 'ใกล้ไหมครับ/คะ', rom: 'glâi mǎi khráp/khá?', react: [r('khiao', 'Near? Very near!'), r('stage', 'It takes an hour.'), r('thong', 'glai, flat, is far. glâi, falling, is near.')] }],
  'E-T02': [{ learn: 'กี่หมูแล้วครับ/คะ', rom: 'gìi mǔu láew khráp/khá?', react: [r('kru', 'Pigs? …Two. Nong Nam, put the pigs back.'), r('thong', 'moong is the hour. mǔu is a pig.')] }],
  'E-T06': [{ learn: 'ขอบคุณที่มาสายครับ/ค่ะ', rom: 'khòop-khun thîi maa sǎai khráp/khâ', react: [r('kru', 'You’re THANKING me? Twenty push-ups.'), r('thong', 'Sorry is khǒr-thôot.')] }],
  'E-T10': [{ learn: 'เจ็ดทุ่มครับ/ค่ะ', rom: 'jèt thûm khráp/khâ', react: [r('kru', 'Seven thûm? Thûm stops at six! After that, only the ghosts are up.'), r('jum', 'Excuse me.'), r('thong', 'Morning hours are … moong cháao.')] }],
  'E-T12': [{ learn: 'สองทุ่มครับ/ค่ะ', rom: 'sǒong thûm khráp/khâ', react: [r('kru', 'Eight? You’ll miss the first round. And the second. And the snacks.'), r('thong', 'Seven in the evening is one thûm: nùeng thûm.')] }],
  'E-T15': [{ learn: 'อีกห้าชั่วโมงครับ/ค่ะ', rom: 'èek hâa chûa-moong khráp/khâ', react: [r('kru', 'Five HOURS? …With Uncle Khiao, that’s more honest.'), r('thong', 'naa-thii are minutes. chûa-moong are hours.')] }],
  'E-Y03': [{ learn: 'พรุ่งนี้ไปตลาดมาครับ/ค่ะ', rom: 'phrûng-níi bpai dtà-làat maa khráp/khâ', react: [r('bua', 'Tomorrow? You’ve BEEN to tomorrow? What’s it like? Is it raining?'), r('thong', 'phrûng-níi is tomorrow. Yesterday is mûea-waan.')] }],
  'E-Y08': [{ learn: 'กินเป็ดครับ/ค่ะ', rom: 'gin bpèt khráp/khâ', react: [r('bua', 'A whole duck? You poor hungry child. Sit. Eat.'), r('thong', 'bpèt is a duck. You had phàt-thai.')] }],
  'E-Y10': [{ learn: 'ยังครับ/ค่ะ', rom: 'yang khráp/khâ', react: [r('stage', 'Yai Bua puts five skewers in front of you at once.'), r('bua', 'Not yet? EAT.')] }],
  'E-Y15': [{ learn: 'ยายซวยมากครับ/ค่ะ', rom: 'yaai suai mâak khráp/khâ', react: [r('stage', 'Thunder. The ground shakes. Phaya Naga’s newspaper catches fire.'), r('thong', 'NOT AGAIN! sǔai: dip, then up!')] }],
  'E-H04': [{ learn: 'อยู่ข้างหลังเซเว่นครับ/ค่ะ', rom: 'yùu khâang-lǎng seh-wên khráp/khâ', react: [r('pui', 'Behind? There’s only Khao Tom’s secret snack pile back there.'), r('thong', 'Next to is khâang-khâang.')] }],
  'E-H06': [{ learn: 'อยู่ตรงข้ามหวัดครับ/ค่ะ', rom: 'yùu dtrong-khâam wàt khráp/khâ', react: [r('pui', 'Opposite a… cold? Do I need a mask?'), r('thong', 'wát, high and short, is a temple. wàt, low, is a cold.')] }],
  'E-H08': [{ learn: 'ไม่ได้ ไกลมากครับ/ค่ะ', rom: 'mâi dâi, glai mâak khráp/khâ', react: [r('stage', 'She calls Uncle Khiao.'), r('khiao', 'Five minutes!'), r('stage', 'She arrives tomorrow.')] }],
  'E-H11': [{ learn: 'ไม่ได้ครับ/ค่ะ', rom: 'mâi dâi khráp/khâ', react: [r('stage', 'Khun Pui takes forty selfies on her own, very slowly.'), r('thong', 'Say yes! dâi loei: sure!')] }],

  // ---------- Thai Gate · Level 1 ----------
  'T-A05': [{ learn: 'How much is these?', react: [r('barry', 'Is these? ARE these! ไวยากรณ์คิดเงินเพิ่มนะ เจ็ดร้อย'), r('thong', 'pants มีสองขา เลยใช้ are')] }],
  'T-A08': [{ learn: 'That’s too cheap!', react: [r('barry', 'ถูกไปเหรอ ได้เลย แปดร้อย!'), r('thong', 'cheap แปลว่าถูก แพงไปคือ too expensive')] }],
  'T-A13': [{ learn: 'How about three thousand?', react: [r('barry', 'สามพัน! ขายแล้ว! …ล้อเล่น เก็บกระเป๋าตังค์ไปเถอะ'), r('thong', 'thousand คือพัน สามร้อยคือ three hundred')] }],
  'T-A16': [{ learn: 'I’ll take it.', react: [r('stage', 'แบร์รี่ตัดขากางเกงให้ข้างเดียว'), r('barry', 'It? มันมาเป็นคู่นะเพื่อน')] }],
  'T-F04': [{ learn: 'Who are you?', react: [r('stage', 'ชายในภาพหันมามอง: “I am a PAINTING, young person. Who are YOU?”'), r('thong', 'ถามถึงคนในภาพ ใช้ Who’s this?')] }],
  'T-F10': [{ learn: 'I have one brother and two sister.', react: [r('stage', 'ภาพน้องสาวขนาดยักษ์หนึ่งคนโผล่ขึ้นมาบนผนัง'), r('taew', 'น้องสาวคนเดียว ตัวใหญ่สองเท่าเหรอจ๊ะ'), r('thong', 'มากกว่าหนึ่งเติม s: two sisters')] }],
  'T-F13': [{ learn: 'This is my father.', react: [r('taew', 'พ่อเธอผมยาวสวยจังเลย'), r('thong', 'แม่คือ mother')] }],
  'T-F16': [{ learn: 'Is she your grandfather?', react: [r('stage', 'คิ้วคุณยายในภาพพุ่งขึ้น มงกุฎกุหลาบหล่นลงพื้น'), r('thong', 'ผู้หญิงใช้ grandmother')] }],
  'T-U05': [{ learn: 'I’d like a apple, please.', react: [r('stage', 'แอปเปิ้ลงอน กลิ้งหนีไปตามทางเดิน'), r('mint2', 'No an, no apple.')] }],
  'T-U07': [{ learn: 'And two mango.', react: [r('stage', 'เฟิร์นยื่นมะม่วงยักษ์ลูกเดียวที่ใหญ่เท่าสองลูกให้'), r('thong', 'mango หลายลูกเติม es: mangoes')] }],
  'T-U09': [{ learn: 'How much is the bananas?', react: [r('naga', 'IS the bananas? ARE! กล้วยมีหลายลูก!')] }],
  'T-U12': [{ learn: 'Three banana, please.', react: [r('stage', 'ได้กล้วยหนึ่งลูก กับรูปกล้วยอีกสองลูกที่วาดด้วยปากกาเมจิก'), r('thong', 'สามลูกต้องเติม s: three bananas')] }],

  // ---------- Thai Gate · Level 2 ----------
  'T-K05': [{ learn: 'Go street to the market.', react: [r('stage', 'ลุงเขียวขับวนไปวนมาบนถนนเส้นเดียวอย่างมีความสุข'), r('naga', 'STRAIGHT คือตรงไป STREET คือถนน จงเลือกชะตาของเจ้าเอง!')] }],
  'T-K08': [{ learn: 'Turn lef at the Seven.', react: [r('stage', 'ลุงเขียวได้ยินเป็น “Turn leaf?” แล้วขับเข้าสวนลุงส้ม ใบตองปลิวว่อน'), r('som', '…ใบไม้ ตลกมาก'), r('thong', 'left ต้องมีเสียง t ท้าย')] }],
  'T-K13': [{ learn: 'Turn left at the bridge.', react: [r('stage', 'ตุ๊กตุ๊กไปจอดที่เวทีมวย'), r('kru', 'นักมวยใหม่! ซ้อมเดี๋ยวนี้!'), r('thong', 'left คือซ้าย right คือขวา')] }],
  'T-T02': [{ learn: 'Sorry for late.', react: [r('mo', 'Sorry for… late? Late อะไร มื้อสายเหรอ'), r('thong', 'ขอโทษที่มาสาย: I’m sorry I’m late.')] }],
  'T-T04': [{ learn: 'How time is it?', react: [r('stage', 'โมมองนาฬิกา แล้วมองหน้าคุณ'), r('mo', 'เวลา… สบายดีมั้ง'), r('thong', 'ถามเวลาใช้ What time is it?')] }],
  'T-T08': [{ learn: 'At four clock?', react: [r('stage', 'นาฬิกานกกุ๊กกูโผล่ออกมาจากกระเป๋าโม ร้องกุ๊กกูสี่ครั้งอย่างงอนๆ'), r('thong', 'เต็มชั่วโมงใช้ o’clock')] }],
  'T-T11': [{ learn: 'I’ll walk. It’s more quick!', react: [r('naga', 'MORE QUICK! คำสั้นๆ เติม -er! QUICKER!')] }],
  'T-T14': [{ learn: 'It’s four to ten.', react: [r('taew', 'อีกสี่นาทีสี่ทุ่มเหรอ ดึกขนาดนี้แล้ว ได้เวลานอนแล้วสิ'), r('thong', 'ten to four: บอกนาทีก่อน แล้วค่อยบอกชั่วโมง')] }],
  'T-T16': [{ learn: 'In the night!', react: [r('stage', 'ป้าผีแต๋วปิดม่านทุกบาน แล้วเข้านอนตอนบ่ายสี่โมง'), r('thong', 'บ่ายสี่โมงคือ in the afternoon')] }],
  'T-Y04': [{ learn: 'Yesterday I go to the market.', react: [r('stage', 'ฟ้าร้องครืน พื้นสั่น โปสการ์ดของแบร์รี่ปลิวลงลำธาร'), r('naga', 'GO? YESTERDAY? อีกแล้วเหรอ!'), r('thong', 'WENT!')] }],
  'T-Y09': [{ learn: 'I eated pad thai.', react: [r('naga', 'EATED! นั่นไม่ใช่คำ นั่นเสียงสะอึก! ATE!')] }],
  'T-Y11': [{ learn: 'I seed him at the Seven. He was asleep.', react: [r('stage', 'ถุงเมล็ดพันธุ์ตกลงบนโต๊ะ ลุงส้มโบกมือจากสวน'), r('thong', 'see เมื่อวานคือ saw')] }],
  'T-Y14': [{ learn: 'Yesterday you visit the floating market.', react: [r('barry', 'Same same… but wrong นะเพื่อน'), r('thong', 'เรื่องเมื่อวาน visit เติม -ed: visited')] }],
  'T-H02': [{ learn: 'Excuse me, can you help me?', react: [r('barry', 'ช่วยคุณเหรอ ผมก็หลงเหมือนกันนะเพื่อน'), r('stage', 'ทั้งสองคนหมุนตัวเป็นวงกลม')] }],
  'T-H05': [{ learn: 'He’s in the temple.', react: [r('stage', 'แบร์รี่ย่องเข้าไปในวัด พระเงยหน้ามองอย่างใจเย็น ไม่มีช้างในนั้น'), r('thong', 'ตรงข้ามคือ opposite')] }],
  'T-H07': [{ learn: 'The big one, next to the liver.', react: [r('barry', 'LIVER? ตับ? …ผมงดข้าวเที่ยงดีกว่า'), r('thong', 'river ต้องเป็นเสียง r')] }],
  'T-H09': [{ learn: 'Yes, it’s not far. Go pass the Seven.', react: [r('stage', 'แบร์รี่ส่งบอลให้ข้าวต้ม ข้าวต้มโหม่งกลับ'), r('thong', 'pass the ball คือส่งบอล แต่เดินผ่านต้องใช้ go past')] }],
  'T-H12': [{ learn: 'Sure! Say chess!', react: [r('stage', 'แบร์รี่หยิบกระดานหมากรุกออกมาจากกระเป๋า'), r('thong', 'cheese ลากเสียงอียาวๆ แล้วยิ้ม')] }],
  // ---------- Level 3 · English Gate ----------
  'E-N08': [{ learn: 'ไม่ต้องกลัวครับ/ค่ะ', rom: 'mâi dtông glua khráp/khâ', react: [r('naga', 'Yes, sir. Not scared, sir.'), r('stage', 'He salutes.'), r('thong', 'Right, but it sounds like an order. Add ná, and it’s a hug.')] }],
  'E-N10': [{ learn: 'เราอยู่คนเดียวนะครับ/คะ', rom: 'rao yùu khon diao ná khráp/khá', react: [r('naga', 'ALONE? We’re ALONE? In the JUNGLE? At NIGHT?'), r('stage', 'He wraps himself round the gate post twice.'), r('thong', 'Together is yùu dûai gan.')] }],
  'E-N13': [
    { learn: 'เกลือนิดหน่อย แต่ก็ตื่นเต้นครับ/ค่ะ', rom: 'gluea nít-nòi, dtàe gôr dtùen-dtên khráp/khâ', react: [r('naga', 'A little SALT? …Am I salty?'), r('stage', 'He licks the tip of his tail to check.'), r('thong', 'Scared is glua, with no ue.')] },
    { learn: 'กลัวนิดหน่อย แต่ก็ตื่นครับ/ค่ะ', rom: 'glua nít-nòi, dtàe gôr dtùen khráp/khâ', react: [r('naga', 'Awake? I AM awake. I may never sleep again.'), r('thong', 'Excited is dtùen-dtên, both halves.')] },
  ],
  'E-R07': [
    { learn: 'ผม/ฉันคิดถึงทุเรียนครับ/ค่ะ', rom: 'phǒm/chǎn khít thǔeng thú-rian khráp/khâ', react: [r('mak', 'You MISS durian? It’s right there! It’s hanging over my head!'), r('thong', 'I think that… is khít wâa.')] },
    { learn: 'ผม/ฉันคิดว่าทุเรียนอะไรครับ/คะ', rom: 'phǒm/chǎn khít wâa thú-rian à-rai khráp/khá', react: [r('phlu', 'Durian… what? Durian WHAT? Finish the sentence!'), r('thong', 'Tasty is à-ròi.')] },
  ],
  'E-R12': [{ learn: 'ไม่ใช่! อร่อย!', rom: 'mâi châi! à-ròi!', react: [r('stage', 'Granny Phlu’s hair floats straight up. Every candle in the jungle goes out.'), r('thong', 'Start with what’s true: gôr jing ná, tàe…')] }],
  'E-R17': [{ learn: 'แต่ละคนก็ชอบเหมือนกันครับ/ค่ะ', rom: 'dtàe-lá khon gôr chôp mǔean gan khráp/khâ', react: [r('stage', 'Both ghosts, together: “The SAME? We have NEVER liked the same thing!”'), r('thong', 'Different is mâi mǔean gan.')] }],
  'E-V06': [
    { learn: 'เมื่อคืนนี้ ตอนแรดผม/ฉันกำลังเดินอยู่ในป่า', rom: 'mûea-khuen-níi dtorn râet, phǒm/chǎn gam-lang dern yùu nai bpàa', react: [r('jum', 'Rhino time? Is there a rhino in your story? …Keep it. I like it.'), r('thong', 'At first is dtorn-râek, with a k at the end.')] },
    { learn: 'เมื่อคืนนี้ ในที่สุดผม/ฉันกำลังเดินอยู่ในป่า', rom: 'mûea-khuen-níi nai thîi-sùt, phǒm/chǎn gam-lang dern yùu nai bpàa', react: [r('taew', 'In the END? Darling, we haven’t had the beginning!'), r('thong', 'dtorn-râek first.')] },
  ],
  'E-V08': [{ learn: 'แล้วผม/ฉันก็เป็นแสงไฟ', rom: 'láew phǒm/chǎn gôr bpen sǎeng fai', react: [r('taew', 'And then you BECAME a light? You turned INTO it? Spooky!'), r('stage', 'The ghosts applaud anyway.'), r('thong', 'Saw is hěn.')] }],
  'E-I05': [{ learn: 'ทาคุณพูดกับผม/ฉัน ผม/ฉันก็จะฟังครับ/ค่ะ', rom: 'thaa khun phûut gàp phǒm/chǎn, phǒm/chǎn gôr jà fang khráp/khâ', react: [r('tani', 'Paint… me? With… banana yellow?'), r('thong', 'If is thâa, falling.')] }],
  'E-I09': [{ learn: 'ถ้าไม่อาบ คุณจะทำอะไรครับ/คะ', rom: 'thâa mâi àap, khun jà tham à-rai khráp/khá?', react: [r('tani', 'If I didn’t… BATHE?'), r('stage', 'Nang Tani vanishes into the tree completely.'), r('thong', 'Shy is aai, flat.')] }],
  'E-I13': [{ learn: 'ถ้าเป็นผม/ฉัน จะไปเมื่อวานเลย', rom: 'thâa bpen phǒm/chǎn, jà bpai mûea-waan loei', react: [r('tani', 'Yesterday? I’m a ghost, and even I can’t do that.'), r('thong', 'Tomorrow morning is phrûng-níi cháao.')] }],
  'E-O05': [{ learn: 'เข้าไปด้วยกันเถอะนะ', rom: 'khâo bpai dûai gan thòe ná', react: [r('stage', 'Big Yak faints from shock. The ground shakes, and three coconuts fall in the next village.'), r('thong', 'Big Yak needs formal Thai: khǒr à-nú-yâat.')] }],
  'E-O08': [
    { learn: 'ขออนุญาตเข้าไปข้างในครับ/ค่ะ', rom: 'khǒr à-nú-yâat khâo bpai khâang-nai khráp/khâ', react: [r('stage', 'Little Yak falls asleep standing up, and snores small stones.'), r('thong', 'Friendly for Little Yak: … gan thòe ná.')] },
    { learn: 'เข้าไปด้วยกันเถอะครับ/ค่ะ', rom: 'khâo bpai dûai gan thòe khráp/khâ', react: [r('smallyak', 'Half boring.'), r('stage', 'His club goes up halfway.'), r('thong', 'Drop khráp/khâ with a friend.')] },
  ],
  'E-O15': [{ learn: 'ไม่ใช่ความผิดของท่านหรอกครับ/ค่ะ', rom: 'mâi châi khwaam-phìt khǒrng thâan ròrk khráp/khâ', react: [r('smallyak', 'SIR? Me? …Say it again.'), r('stage', 'He stands very tall.'), r('thong', 'Lovely, but he’s your mate: naai.')] }],
  // ---------- Level 3 · Thai Gate ----------
  'T-N08': [{ learn: 'Don’t scared. I’m here.', react: [r('naga', 'Don’t BE scared ขาด be ไปตัวหนึ่ง'), r('stage', 'แล้วเขาก็นึกขึ้นได้ว่าตัวเองกำลังกลัวอยู่'), r('thong', 'Don’t worry. ฟังอบอุ่นกว่า')] }],
  'T-N10': [{ learn: 'We’re here alone.', react: [r('naga', 'ALONE? เราอยู่กันตามลำพังเหรอ ในป่า ตอนกลางคืนเนี่ยนะ'), r('stage', 'เขาเอาตัวพันเสาประตูไว้สองรอบ'), r('thong', 'ด้วยกันคือ together')] }],
  'T-N13': [
    { learn: 'I’m a bit scary, but I’m excited too.', react: [r('naga', 'ใช่! ข้าน่ากลัวมาก!'), r('stage', 'พญานาคายืดตัวขึ้นอย่างภูมิใจ ผีเสื้อกลางคืนบินหนีไปหนึ่งตัว'), r('thong', 'รู้สึกกลัวคือ scared ส่วน scary คือน่ากลัว')] },
    { learn: 'I’m a bit scared, but I’m exciting too.', react: [r('naga', 'เจ้าน่าตื่นเต้นเหรอ เจ้าเป็นดอกไม้ไฟหรือไง'), r('thong', 'รู้สึกตื่นเต้นคือ excited')] },
  ],
  'T-R07': [
    { learn: 'I am think durian is delicious.', react: [r('stage', 'พญานาคาโผล่หัวออกมาจากหลังต้นไม้ อ้าปากจะแก้ แล้วฝืนใจหดหัวกลับไปเงียบๆ'), r('thong', 'I think ไม่มี am')] },
    { learn: 'I think durian is dangerous.', react: [r('mak', 'อันตรายเหรอ ก็มันห้อยอยู่เหนือหัวข้าเนี่ย!'), r('thong', 'อร่อยคือ delicious')] },
  ],
  'T-R12': [{ learn: 'No! You’re wrong! It’s delicious.', react: [r('stage', 'ผมของยายผีพลูชี้ตั้งขึ้น เทียนทุกเล่มในป่าดับพรึ่บ'), r('thong', 'ยอมรับส่วนที่เขาพูดถูกก่อน That’s true, but…')] }],
  'T-V06': [
    { learn: 'Last night, at first, I walk in the jungle.', react: [r('naga', 'WALKED…'), r('stage', 'พญานาคาเผลอพูดออกมาจากหลังต้นไม้ แล้วรีบเอาหางปิดปากตัวเอง'), r('thong', 'กำลังเดินอยู่ตอนที่เรื่องเกิด: I was walking')] },
    { learn: 'Last night, suddenly, I was walking in the jungle.', react: [r('taew', 'อยู่ดีๆ อะไรล่ะจ๊ะ เรายังไม่ได้เริ่มเลย!'), r('thong', 'At first ก่อน แล้วค่อย Suddenly')] },
  ],
  'T-V08': [{ learn: 'Then I saw a lie.', react: [r('jum', 'เห็นคำโกหกเหรอ น่ากลัวกว่าผีอีก'), r('stage', 'ผีทุกตนพยักหน้า'), r('thong', 'light มีเสียง t ตอนท้าย')] }],
  'T-I05': [{ learn: 'If you read it, I listen.', react: [r('percy', 'ท่านฟังเป็นประจำอย่างนั้นหรือ ข้าพเจ้ายังไม่เคยอ่านให้ใครฟังเลย!'), r('thong', 'จะฟังทีหลัง: I’ll listen')] }],
  'T-I13': [{ learn: 'If I was you, I’d read it tonight.', react: [r('stage', 'พญานาคาอ้าปากจะแก้ แล้วหุบปากเอง'), r('percy', 'ในลอนดอนก็พูดกันแบบนี้แหละ แต่ข้าพเจ้าชอบ were มากกว่า')] }],
  'T-I15': [{ learn: 'Of curse!', react: [r('percy', 'คำสาปเหรอ ข้าพเจ้าเป็นผีนะ โดนมาแล้วหนึ่งรอบ'), r('thong', 'Of course! คือได้สิ')] }],
  'T-O05': [{ learn: 'Come on, let’s go in!', react: [r('stage', 'ยักษ์ใหญ่เป็นลมเพราะตกใจ แผ่นดินสะเทือน มะพร้าวหล่นที่หมู่บ้านถัดไปสามลูก'), r('thong', 'กับยักษ์ใหญ่ต้องพูดสุภาพ: Excuse me, sir. Could we possibly…?')] }],
  'T-O08': [{ learn: 'Excuse me, sir. Could we possibly come in?', react: [r('stage', 'ยักษ์เล็กหลับทั้งที่ยืน กรนออกมาเป็นก้อนหินเล็กๆ'), r('thong', 'ยักษ์เล็กชอบแบบเพื่อน: Come on, let’s…')] }],
  'T-O11': [{ learn: 'Are you all white, sir?', react: [r('bigyak', 'ข้าสีเขียว'), r('stage', 'ยักษ์ใหญ่ก้มมองตัวเอง'), r('thong', 'right ขึ้นต้นด้วยเสียง r ไม่ใช่ w')] }],
  'T-O15': [{ learn: 'I’m fine, mate.', react: [r('smallyak', 'ผมบอกว่าผมผิด ไม่ได้ถามว่านายสบายดีไหม'), r('thong', 'It’s not your fault.')] }],

  // ---------- Level 4 · English Gate ----------
  'E-ID13': [
    { learn: 'พญานาคา ใจร้อนๆ ครับ/ค่ะ', rom: 'phá-yaa naa-khaa jai-rórn-rórn khráp/khâ', react: [r('naga', 'HOT heart? It IS hot!'), r('stage', 'Steam comes out of his ears.'), r('thong', 'jai-yen-yen: a cool heart. Calm.')] },
    { learn: 'พญานาคา ใจดำ ครับ/ค่ะ', rom: 'phá-yaa naa-khaa jai-dam khráp/khâ', react: [r('naga', 'BLACK-hearted?! My heart is green and gold, thank you.'), r('thong', 'jai-dam means mean. You want jai-yen-yen.')] },
  ],
  'E-ID15': [{ learn: 'เหมือนขี่ช้างจับแตงโมเลยครับ/ค่ะ', rom: 'mǔean khìi cháang jàp dtaeng-moo loei khráp/khâ', react: [r('stage', 'An elephant gallops past with a watermelon, very proud.'), r('thong', 'dtaeng-moo is a watermelon. The grasshopper is dták-gà-dtaen.')] }],
  'E-ID20': [{ learn: 'น้ำขึ้นให้รีบตากครับ/ค่ะ', rom: 'nám khûen hâi rîip dtàak khráp/khâ', react: [r('stage', 'Everyone lies down on the pier to sunbathe.'), r('thong', 'dtàak, long, is drying in the sun. Scoop is dtàk: short.')] }],
  'E-ID23': [{ learn: 'ชาติหน้าตอนเช้าๆ ใช่ไหมครับ/คะ', rom: 'châat nâa dtorn cháo-cháo châi mǎi khráp/khá?', react: [r('naga', 'Next life, in the MORNING? That’s… sooner.'), r('thong', 'bàai-bàai: the afternoon is even later.')] }],
  'E-HF09': [{ learn: 'เจ้าผู้ใหญ่บ้าน และแขกทุกคน', rom: 'jâo phûu-yài-bâan láe khàek thúk khon', react: [r('stage', 'The gong sounds by itself and the soup goes cold. Everyone looks at Phaya Naga.'), r('thong', 'jâo is old-style. In a speech: thâan.')] }],
  'E-HF11': [{ learn: 'ข้ายินดีอย่างยิ่งที่ได้มาที่นี่', rom: 'khâa yin-dii yàang yîng thîi dâi maa thîi nîi', react: [r('stage', 'The whole hall freezes, as if a lord from an old play had walked in. Nobody dares to eat.'), r('thong', 'khâa is old-story Thai, and sounds lordly to a host. Say grà-phǒm or dì-chǎn.')] }],
  'E-HF13': [{ learn: 'ในนามของเพื่อนๆ ทุกคน ขอบใจนะ', rom: 'nai naam khǒng phûean-phûean thúk khon, khòop-jai ná', react: [r('stage', 'The gong sounds by itself, and the rice goes cold.'), r('thong', 'khòop-jai is for friends and people younger than you. To a host, in a speech: khǒr-khòop-phrá-khun.')] }],
  'E-HF18': [{ learn: 'กระผม/ดิฉันขอขอบพระคุณสำหรับของหวานอันเลิศรสครับ/ค่ะ', rom: 'grà-phǒm/dì-chǎn khǒr-khòop-phrá-khun sǎm-ràp khǒng-wǎan an lêrt-rót khráp/khâ', react: [r('stage', 'Every ghost in the hall falls asleep in their khanom chan.'), r('thong', 'The speech is over. Just say it’s tasty: à-ròi mâak loei.')] }],
  'E-CB05': [{ learn: 'ไก่ขายไข่ใคร', rom: 'gài khǎai khài khrai?', react: [r('stage', 'A chicken in an apron sets up an egg stall on stage.'), r('thong', 'Who sells comes first: khrai khǎai khài gài?')] }],
  'E-CB07': [{ learn: 'ไม้ไหม้ไม่ใหม่', rom: 'mái mâi mâi mài', react: [r('stage', 'A corner of the stage catches a small fire. Mae Yim puts it out with her tea.'), r('thong', 'mái mài mâi mâi: new wood doesn’t burn.')] }],
  'E-CB13': [{ learn: 'มุกนี้ขำเพราะว่าเป็นเส้นครับ/ค่ะ', rom: 'múk níi khǎm phrór wâa bpen sên khráp/khâ', react: [r('naga', 'Because it is noodles? That is not a reason. Joke flopped.'), r('thong', 'Say what khà-nǒm means first.')] }],
  'E-CB18': [{ learn: 'ยักษ์ใหญ่ไหว้ยักษ์เล็ก', rom: 'yák yài wâi yák lék', react: [r('stage', 'The two giants bow to each other, politely, and can’t stop.'), r('thong', 'lâi: chases. wâi is a greeting.')] }],
  'E-SN05': [{ learn: 'ไม่ดีเลยครับ/ค่ะ', rom: 'mâi dii loei khráp/khâ', react: [r('stage', 'He slams the score shut, and the chandelier swings.'), r('thong', 'Start soft: gôr dii ná, dtàe wâa…')] }],
  'E-SN08': [{ learn: 'ไม่เอาครับ/ค่ะ', rom: 'mâi ao khráp/khâ', react: [r('stage', 'The cats hiss at you, on his behalf.'), r('thong', 'Thank him first: khòop-khun mâak, dtàe mâi bpen rai.')] }],
  'E-SN10': [{ learn: 'ทุกคนต้องร้องเพลงครับ/ค่ะ', rom: 'thúk khon dtông rórng phleng khráp/khâ', react: [r('stage', 'He coils up three times tighter.'), r('thong', 'Ask, don’t order: thâa… lorng duu mǎi?')] }],
  'E-SN13': [{ learn: 'ตามใจผม/ฉันเลยครับ/ค่ะ', rom: 'dtaam jai phǒm/chǎn loei khráp/khâ', react: [r('naga', 'As YOU like? Who is the director here?'), r('thong', 'Give the choice back: dtaam jai phá-yaa naa-khaa.')] }],
  'E-RD05': [{ learn: 'หวี!', rom: 'wǐi!', react: [r('stage', 'Mr Jo hands you a comb, very slowly, as if you were a little silly.'), r('thong', 'The “comb” is a hand of bananas: glûai.')] }],
  'E-RD09': [{ learn: 'ผม!', rom: 'phǒm!', react: [r('jo', 'Hair? Your hair gets SHORTER when you cut it. I hope.'), r('thong', 'Cars run on it: thà-nǒn.')] }],
  'E-RD11': [{ learn: 'ฝน!', rom: 'fǒn!', react: [r('stage', 'It starts raining cats again, just a little.'), r('thong', 'You dry yourself with it: phâa-chét-dtua.')] }],
  'E-RD14': [{ learn: 'เฉลย สับปะรดครับ/ค่ะ', rom: 'chà-lǒei: sàp-bpà-rót khráp/khâ', react: [r('stage', 'Mr Jo covers his ears.'), r('jo', 'No spoilers!'), r('thong', 'The riddle first: à-rai òei…')] }],

  // ---------- Level 4 · Thai Gate ----------
  'T-ID08': [{ learn: 'What is "a piece of cake" mean?', react: [r('stage', 'กัปตันพัฟฟินยื่นเค้กให้คุณหนึ่งชิ้น'), r('thong', 'ถามความหมาย ใช้ What does … mean?')] }],
  'T-ID12': [{ learn: 'Keep your hat on, Phaya Naga!', react: [r('stage', 'หมวกใบหนึ่งร่วงลงมาครอบหัวพญานาคาพอดี'), r('thong', 'hair คือผม hat คือหมวก')] }],
  'T-ID15': [{ learn: 'Are you feeling under the water?', react: [r('stage', 'พญานาคาจมลงไปใต้น้ำทั้งตัว'), r('thong', 'weather คืออากาศ water คือน้ำ')] }],
  'T-ID22': [{ learn: 'When pigs fry? Look up!', react: [r('stage', 'หมูตัวหนึ่งถือกระทะเดินผ่านมา'), r('thong', 'fly ใช้เสียง l แปลว่าบิน fry แปลว่าทอด')] }],
  'T-HF10': [{ learn: 'Hey, everybody!', react: [r('stage', 'ฆ้องดังขึ้นเอง ต้มยำเย็นชืดทั้งหม้อ'), r('thong', 'เปิดงานแบบทางการ ใช้ Ladies and gentlemen')] }],
  'T-HF12': [{ learn: 'Thou art honoured to be here.', react: [r('percy', 'Splendid! Splendid!', 'ยอดเยี่ยม! ยอดเยี่ยม!'), r('stage', 'ลอร์ดเพอร์ซี่ลุกขึ้นปรบมือคนเดียว ที่เหลืองงกันทั้งศาลา'), r('thong', 'thou เป็นภาษาโบราณ พูดว่า It is a great honour to be here.')] }],
  'T-HF14': [{ learn: 'On behalf of me, I would like to thank you.', react: [r('headman', 'On behalf of… yourself? But you ARE yourself.', 'ในนามของ… ตัวเองเหรอ ก็คุณคือตัวคุณนี่นา'), r('thong', 'on behalf of ใช้แทนคนอื่น: On behalf of my friends')] }],
  'T-HF19': [{ learn: 'I would like to express my gratitude for this dessert.', react: [r('stage', 'ผีทั้งศาลาหลับคาขนมชั้น'), r('thong', 'กล่าวจบไปแล้ว พูดธรรมดาได้เลย It’s absolutely delicious!')] }],
  'T-CB05': [{ learn: 'She sells sea shirts by the seashore.', react: [r('stage', 'นางนวลตัวหนึ่งตั้งแผงขายเสื้อลายทะเลบนเวที'), r('thong', 'seashells คือเปลือกหอย')] }],
  'T-CB07': [{ learn: 'Red lolly, yellow lolly.', react: [r('stage', 'อมยิ้มสีแดงกับสีเหลืองตกลงมาจากเพดาน'), r('thong', 'lorry ใช้เสียง r แปลว่ารถบรรทุก')] }],
  'T-CB13': [{ learn: 'It’s funny because it’s fish.', react: [r('naga', 'เพราะ… ปลาเหรอ นั่นไม่ใช่เหตุผล มุกแป้ก'), r('thong', 'บอกก่อนว่า school แปลว่าอะไรได้บ้าง')] }],
  'T-CB18': [{ learn: 'I’m reading a book about glue. I can’t put it up!', react: [r('stage', 'หนังสือลอยขึ้นไปติดเพดาน'), r('thong', 'put it down คือวางลง')] }],
  'T-SN05': [{ learn: 'That’s a bad idea.', react: [r('stage', 'เขาปิดโน้ตดังปัง โคมระย้าแกว่ง'), r('thong', 'ชมก่อน: That’s a lovely idea, but…')] }],
  'T-SN08': [{ learn: 'No. I don’t want.', react: [r('stage', 'แมวทั้งคณะขู่ฟ่อใส่คุณแทนเขา'), r('thong', 'ขอบคุณก่อน: Thank you so much, but I’ll pass.')] }],
  'T-SN10': [{ learn: 'Everyone must sing!', react: [r('stage', 'เขาขดตัวแน่นขึ้นอีกสามรอบ'), r('thong', 'ถามแทนการสั่ง: What if…?')] }],
  'T-SN13': [{ learn: 'It’s up to me.', react: [r('naga', 'แล้วแต่เจ้าเหรอ ใครเป็นผู้กำกับที่นี่'), r('thong', 'ให้เขาเลือก: It’s up to you.')] }],
  'T-RD05': [{ learn: 'A key!', react: [r('stage', 'เจ้าโจยื่นกุญแจให้ช้าๆ เหมือนคุณยังไม่เข้าใจ'), r('thong', 'keys คือคีย์เปียโนด้วย: a piano')] }],
  'T-RD09': [{ learn: 'An apple!', react: [r('jo', 'แอปเปิลมีตาเหรอ ข้าว่าไม่มีนะ'), r('thong', 'รูเข็มเรียกว่า eye: a needle')] }],
  'T-RD11': [{ learn: 'The rain!', react: [r('stage', 'ฝนตกเป็นแมวอีกแล้ว นิดหน่อย'), r('thong', 'ยิ่งเช็ดยิ่งเปียก: a towel')] }],
  'T-RD14': [{ learn: 'The answer is a ruler!', react: [r('stage', 'เจ้าโจปิดหู'), r('jo', 'ห้ามสปอยล์!'), r('thong', 'ถามปริศนาก่อน แล้วค่อยเฉลย')] }],
};

/** Words for the gentle hint when a wrong choice is another phrase. */
export const HINT: Record<Track, (mean: string) => string> = {
  en: (mean) => `Close! That one means “${mean}”. Try again.`,
  th: (mean) => `เกือบแล้ว! อันนั้นแปลว่า “${mean}” ลองใหม่นะ`,
};

/** Country names for "I'm from…" lines. */
export const COUNTRY_TH: Record<string, [string, string]> = {
  Thailand: ['ประเทศไทย', 'bprà-thêet thai'],
  'United States': ['อเมริกา', 'à-mee-rí-gaa'],
  'United Kingdom': ['อังกฤษ', 'ang-grìt'],
  Australia: ['ออสเตรเลีย', 'órt-sà-dtree-lia'],
  Canada: ['แคนาดา', 'khae-naa-daa'],
  Ireland: ['ไอร์แลนด์', 'ai-laen'],
  'New Zealand': ['นิวซีแลนด์', 'niu-sii-laen'],
  Philippines: ['ฟิลิปปินส์', 'fí-líp-bpin'],
  India: ['อินเดีย', 'in-dia'],
  Singapore: ['สิงคโปร์', 'sǐng-khá-bpoo'],
  Germany: ['เยอรมนี', 'yoe-rá-má-nii'],
  France: ['ฝรั่งเศส', 'fà-ràng-sèet'],
  Netherlands: ['เนเธอร์แลนด์', 'nee-thoe-laen'],
  Japan: ['ญี่ปุ่น', 'yîi-bpùn'],
  China: ['จีน', 'jiin'],
  'South Korea': ['เกาหลีใต้', 'gao-lǐi dtâai'],
  Laos: ['ลาว', 'laao'],
  Myanmar: ['เมียนมา', 'mian-maa'],
};

/**
 * Fills a line in for this player: their name and country, and the polite words for their
 * voice (ครับ for a man's voice, ค่ะ / คะ for a woman's; ผม / ฉัน).
 */
export function personal(text: string, kind: 'th' | 'rom' | 'en', who: { name: string; country: string; g: VoiceG }) {
  const m = who.g === 'm';
  // no country on the profile (or "Other"): "from abroad" is natural in both languages
  const c = COUNTRY_TH[who.country] ?? (!who.country || who.country === 'Other' ? (['ต่างประเทศ', 'dtàang-bprà-thêet'] as [string, string]) : undefined);
  const english = !who.country || who.country === 'Other' ? 'abroad' : who.country;
  const country = kind === 'th' ? (c?.[0] ?? who.country) : kind === 'rom' ? (c?.[1] ?? who.country) : english;
  return text
    .replace(/\[(your name|name|ชื่อ)\]/g, who.name)
    .replace(kind === 'th' ? /\s?\[(country|ประเทศ)\]/g : /\[(country|ประเทศ)\]/g, country) // Thai: no space before the country
    .replace(/ครับ\/(ค่ะ|คะ)/g, (_, f: string) => (m ? 'ครับ' : f))
    .replace(/(ค่ะ|คะ)\/ครับ/g, (_, f: string) => (m ? 'ครับ' : f))
    .replace(/ผม\/ฉัน|ฉัน\/ผม/g, m ? 'ผม' : 'ฉัน')
    .replace(/khráp\/(khâ|khá)/g, (_, f: string) => (m ? 'khráp' : f))
    .replace(/phǒm\/chǎn/g, m ? 'phǒm' : 'chǎn');
}

// ---------- Teaching a partner (buddy.ts) ----------
//
// Two players from different gates teach each other the phrases of their twin missions:
// a Thai speaker teaches the Thai that the English Gate learns, and an English speaker
// teaches the English that the Thai Gate learns.

export interface TeachWord {
  id: string; // "gate:E-W06"
  th: string;
  rom: string;
  en: string;
  icon: string;
}
/** "ครับ/ค่ะ" → "ครับ / ค่ะ", so a voice reads only the first and both forms stay visible. */
const spaced = (s: string) => s.replace(/\s*\/\s*/g, ' / ');
const clean = (s: string) => s.replace(/[!?.]+$/, '');

function teachWord(id: string): TeachWord | null {
  const l = SCRIPT_DATA.lines[id];
  if (!l?.learn || l.learn.includes('[') || l.learn.includes(' · ')) return null;
  if (id.startsWith('E-'))
    // Thai, taught by a Thai speaker: the Thai and its karaoke, with the English meaning
    return { id: `gate:${id}`, th: spaced(clean(l.learn)), rom: spaced(clean(l.rom ?? '')), en: clean(l.mean ?? ''), icon: '🗣️' };
  // English, taught by an English speaker, with the Thai meaning
  return { id: `gate:${id}`, en: spaced(clean(l.learn)), th: clean(l.mean ?? ''), rom: '', icon: '🗣️' };
}
export const teachWordById = (id: string) => (id.startsWith('gate:') ? teachWord(id.slice(5)) : null);

/**
 * The phrases two partners can teach each other once `done` missions are finished (the
 * lower of the two): `th` are taught by the Thai speaker, `en` by the English speaker.
 */
export function teachWords(done: number): { th: TeachWord[]; en: TeachWord[] } {
  const pick = (t: Track) => {
    const seen = new Set<string>();
    return MISSIONS[t]
      .slice(0, Math.max(0, done))
      .flatMap((m) => SCRIPT_DATA.missions[m.id]?.lines ?? [])
      .filter((id) => SCRIPT_DATA.lines[id]?.who === 'you')
      .map(teachWord)
      .filter((w): w is TeachWord => !!w && !seen.has(w.id) && !!seen.add(w.id));
  };
  return { th: pick('en'), en: pick('th') };
}

const STARS = 'mp.teachstars';
/** ⭐ Teach Stars: one for every phrase a partner learned from you. */
export function teachStars() {
  try {
    return Number(localStorage.getItem(STARS) ?? '0') || 0;
  } catch {
    return 0;
  }
}
export function addTeachStar() {
  const n = teachStars() + 1;
  try {
    localStorage.setItem(STARS, String(n));
  } catch {
    /* blocked storage */
  }
  return n;
}

// ---------- The pictures (gatescenes.ts) ----------

/** Each mission's picture, and the lines that show a different one. */
export const MISSION_PIC: Record<string, string> = {
  'E-open': 'window', 'T-open': 'window',
  'E-0.1': 'plaza', 'T-0.1': 'postbox',
  'E-0.2': 'garden', 'T-0.2': 'roses',
  'E-0.3': 'palms', 'T-0.3': 'palms',
  'E-0.4': 'mirror', 'T-0.4': 'mirror',
  'E-Boss0': 'bridge', 'T-Boss0': 'bridge',
  'E-1.1': 'boats', 'T-1.1': 'boats',
  'E-1.★': 'seven', 'T-1.★': 'seven',
  'E-Boss1': 'boats', 'T-Boss1': 'boats',
  'E-1.2': 'stall', 'T-1.2': 'stall',
  'E-1.3': 'grill', 'T-1.3': 'portraits',
  'E-1.4': 'fruit', 'T-1.4': 'seven',
  'E-2.1': 'tuktuk', 'T-2.1': 'tuktuk',
  'E-2.2': 'ring', 'T-2.2': 'postbox',
  'E-2.3': 'grill', 'T-2.3': 'stall',
  'E-2.4': 'temple', 'T-2.4': 'lostbarry',
  'E-Boss2': 'tuktuk', 'T-Boss2': 'tuktuk',
  'E-3.1': 'vinegate', 'T-3.1': 'vinegate',
  'E-3.2': 'durian', 'T-3.2': 'durian',
  'E-3.3': 'candles', 'T-3.3': 'candles',
  'E-3.4': 'banana', 'T-3.4': 'banyan',
  'E-3.★': 'giants', 'T-3.★': 'giants',
  'E-Boss3': 'bell', 'T-Boss3': 'bell',
  'E-4.1': 'ferry', 'T-4.1': 'ferry',
  'E-4.2': 'feast', 'T-4.2': 'feast',
  'E-4.3': 'comedy', 'T-4.3': 'comedy',
  'E-4.4': 'rehearsal', 'T-4.4': 'rehearsal',
  'E-4.★': 'stagedoor', 'T-4.★': 'stagedoor',
  'E-Boss4': 'opera', 'T-Boss4': 'opera',
  'E-End': 'mended', 'T-End': 'mended',
};
const both = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).flatMap(([k, v]) => [[`E-${k}`, v], [`T-${k}`, v]]));
export const LINE_PIC: Record<string, string> = both({
  P02: 'worlds', P03: 'worlds', P04: 'market', P05: 'market', P06: 'market', P07: 'naga', P08: 'split',
  P09: 'split', P10: 'worlds', P11: 'worlds', P12: 'worlds', P13: 'window', P14: 'window', P15: 'worlds',
  L0: 'naga', D01: 'ring', L2: 'naga', Z08: 'bridge', L4: 'naga',
});
Object.assign(LINE_PIC, { 'E-T16': 'tuktuk', 'T-T09': 'tuktuk' });
/** Moments that happen in the town itself (scene.ts storyFx), not in a picture: Count the
 *  Coconuts drops real coconuts on the dock in front of you. */
export const TOWN_FX: Record<string, { kind: 'coconuts'; n: number }> = {
  'E-C03': { kind: 'coconuts', n: 3 },
  'E-C10': { kind: 'coconuts', n: 5 },
  'T-C03': { kind: 'coconuts', n: 3 },
  'T-C10': { kind: 'coconuts', n: 7 },
};
/** Moments that start with a line. */
export const LINE_FX: Record<string, string> = both({
  G05: 'bloom', M06: 'hat',
  B01: 'thunder', B08: 'thunder', B15: 'span', D12: 'dogup', D20: 'mat',
  A14: 'duel', K01: 'two', Z01: 'rush', Z02: 'naga', Z08: 'span',
  // Level 3
  N06: 'moth', N19: 'lanterns', R16: 'steal', R18: 'together', V11: 'dive', V14: 'scores',
  I11: 'blush', I17: 'laugh', O06: 'club', O10: 'drop', O17: 'open', X15: 'ring', X16: 'span',
  // Level 4
  ID10: 'dock', CB01: 'curtain', CB11: 'roar', CB15: 'laugh', CB19: 'giants', SN01: 'howl', SN14: 'eyes', SN16: 'sing',
  RD01: 'ahem', RD15: 'think', RD18: 'open', GO01: 'dark', GO08: 'blank', GO11: 'cry', GO14: 'span', EN01: 'colour', EN05: 'hug',
});
// the steam dragon is only on the English side (the Thai side's som tam scene has no such line)
Object.assign(LINE_FX, { 'E-S16': 'dragon' });
// moments whose line numbers differ between the gates
Object.assign(LINE_FX, {
  'E-T16': 'clock', 'T-T09': 'clock', 'E-K03': 'clock2', 'E-K14': 'clock3', 'E-K16': 'clock4', 'T-K16': 'clock2', 'E-Y16': 'clap', 'E-U17': 'extra',
  'E-H12': 'photo', 'T-H13': 'photo', 'T-F06': 'hat', 'T-F18': 'paint',
  // what each script's stage directions show (so the picture follows the story)
  'E-W11': 'skewer', 'E-W18': 'wai', 'E-M11': 'sash', 'T-M09': 'sash',
  'E-S05': 'chilli', 'E-S19': 'naga', 'T-S15': 'naga',
  'E-U08': 'hand', 'E-U13': 'durian', 'E-U16': 'banana',
  'T-U01': 'fruit', 'T-U08': 'hand', 'T-U15': 'banana', 'T-U16': 'extra',
  'E-F18': 'pin', 'E-K09': 'dog', 'E-I06': 'step', 'T-K19': 'naga', 'T-T01': 'letters', 'T-T12': 'sent',
  'E-Y01': 'paper', 'E-Y04': 'lower', 'E-Y06': 'raise', 'T-Y01': 'paper', 'T-Y05': 'lower',
  'E-ID14': 'cats', 'E-ID16': 'elephant', 'E-ID18': 'sun', 'E-ID22': 'pig', 'E-ID24': 'piglands',
  'T-ID13': 'cats', 'T-ID16': 'cloud', 'T-ID18': 'bluemoon', 'T-ID21': 'pig', 'T-ID23': 'piglands',
  'E-HF01': 'gong', 'E-HF05': 'spoon', 'E-HF10': 'tie', 'E-HF15': 'dessert', 'E-HF22': 'blush',
  'T-HF01': 'gong', 'T-HF07': 'spoon', 'T-HF11': 'tie', 'T-HF16': 'dessert', 'T-HF23': 'blush',
});
/** The moment each funny wrong answer plays (in the order of FAILS). */
export const FAIL_FX: Record<string, string[]> = {
  'E-W17': ['cloud'], 'E-G04': ['horse'], 'E-M03': ['fog'],
  'E-S08': ['duck'], 'E-D08': ['', 'offended'], 'E-D16': ['bags'], 'E-D18': ['buns'],
  'T-W05': ['sleep'], 'T-W08': ['robot'], 'T-W18': ['sleep'], 'T-G04': ['sheep'], 'T-G07': ['leaf'], 'T-G08': ['rye'],
  'T-S06': ['rye'], 'T-D11': ['offended'], 'T-D16': ['bags'], 'T-D18': ['buns'],
  'E-U12': ['mangoes'], 'E-K08': ['clock'], 'E-K13': ['clock'], 'E-Y10': ['skewers'], 'E-Y15': ['thunder'],
  'T-A16': ['leg'], 'T-F10': ['big'], 'T-F16': ['roses'], 'T-K08': ['leaf'], 'T-Y04': ['thunder'],
  'E-N10': ['coil'], 'T-N10': ['coil'], 'E-R12': ['dark'], 'T-R12': ['dark'], 'E-V06': ['rhino'], 'E-V08': ['light'],
  'E-I09': ['vanish'], 'E-O05': ['faint'], 'T-O05': ['faint'], 'E-O08': ['sleep'], 'T-O08': ['sleep'],
  'E-ID13': ['steam', ''], 'E-ID15': ['melon'], 'E-ID20': ['sunbathe'], 'T-ID08': ['cake'], 'T-ID12': ['hat'], 'T-ID15': ['sink'], 'T-ID22': ['pan'],
  'E-HF09': ['gong'], 'E-HF11': ['bow'], 'E-HF13': ['gong'], 'E-HF18': ['sleep'], 'T-HF10': ['gong'], 'T-HF12': ['clap'], 'T-HF19': ['sleep'],
  'E-CB05': ['chicken'], 'E-CB07': ['fire'], 'E-CB18': ['bow'], 'T-CB05': ['shirts'], 'T-CB07': ['lollies'], 'T-CB18': ['book'],
  'E-SN05': ['swing'], 'E-SN08': ['hiss'], 'E-SN10': ['coil'], 'T-SN05': ['swing'], 'T-SN08': ['hiss'], 'T-SN10': ['coil'],
  'E-RD05': ['comb'], 'E-RD11': ['cats'], 'T-RD05': ['key'], 'T-RD11': ['cats'],
};
