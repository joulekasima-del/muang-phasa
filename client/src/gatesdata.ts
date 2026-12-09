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
export type StoryAt = 'thong' | NpcId | 'inn.mirror' | 'gates.palms' | 'gates.bridge' | 'gates.seven';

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
  react: { who: string; say: string }[];
}

const step = (at: StoryAt, en: string, th: string): MissionStep => ({ at, go: { en, th } });

export const MISSIONS: Record<Track, Mission[]> = {
  en: [
    { id: 'E-open', title: { en: 'How the land split', th: 'วันที่โลกแยกเป็นสอง' }, steps: [step('thong', 'Khun Thong is on his way', 'ขุนทองกำลังบินมา')], coins: 0 },
    { id: 'E-0.1', title: { en: '0.1 · Wave and Say Hi', th: '0.1 · โบกมือทักทาย' }, intro: 'E-L0', steps: [step('jit', 'Say hello to Pa Jit at her roti stall on Market Street', 'ไปทักทายป้าจิตที่ร้านโรตีบนถนนตลาด')], coins: 30 },
    { id: 'E-0.2', title: { en: '0.2 · Sound Garden', th: '0.2 · สวนเสียง' }, steps: [step('som', "Visit Uncle Som's flower beds in the temple garden", 'ไปหาลุงส้มที่แปลงดอกไม้ในสวนวัด')], coins: 30 },
    { id: 'E-0.3', title: { en: '0.3 · Count the Coconuts', th: '0.3 · นับมะพร้าว' }, steps: [step('gates.palms', 'Go to the coconut palms by the Sky Ferry Dock', 'ไปที่ต้นมะพร้าวริมท่าเรือฟ้า')], coins: 30 },
    { id: 'E-0.4', title: { en: '0.4 · Who Am I?', th: '0.4 · ฉันคือใคร' }, steps: [step('inn.mirror', 'Look in the mirror in your room at the Lantern Inn', 'ส่องกระจกในห้องพักของคุณที่โรงแรมโคมไฟ')], coins: 30 },
    { id: 'E-Boss0', title: { en: "Buddy Trial · Phaya Naga's Doorbell", th: 'บททดสอบคู่หู · กริ่งประตูพญานาคา' }, steps: [step('gates.bridge', 'Bring a buddy from the Thai Gate to Phaya Naga’s doorbell: high five at the bridge or the Buddy Board', 'พาบัดดี้จากประตูไทยไปที่กริ่งของพญานาคา: ไฮไฟว์กันที่สะพานหรือที่บอร์ดหาบัดดี้')], coins: 100, inks: ['plaza', 'gateway'], trial: 0 },
    // Level 1 · The Floating Market
    { id: 'E-1.1', title: { en: '1.1 · The Spicy Order', th: '1.1 · เผ็ดนิดเดียว' }, steps: [step('jum', "Order dinner at Auntie Ghost Jum's boat kitchen, at the Floating Hub on the river", 'ไปสั่งอาหารที่เรือครัวป้าผีจุ๋ม ท่าน้ำกลางริมแม่น้ำ')], coins: 60 },
    { id: 'E-1.★', title: { en: '★ The Dog at the Door', th: '★ ข้าวต้มนอนขวางประตู' }, steps: [step('gates.seven', 'Kru Chat needs ice from the Seven on Market Street', 'ครูชาติอยากได้น้ำแข็งจากเซเว่นบนถนนตลาด')], coins: 40 },
    { id: 'E-Boss1', title: { en: 'Buddy Trial · The Great Lunch Rush', th: 'บททดสอบคู่หู · ศึกมื้อเที่ยง' }, steps: [step('jum', 'Bring a buddy from the Thai Gate to the Floating Hub for the Great Lunch Rush: high five there or at the Buddy Board', 'พาบัดดี้จากประตูไทยไปท่าน้ำกลางเพื่อศึกมื้อเที่ยง: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 120, inks: ['market', 'boathouse'], trial: 1 },
  ],
  th: [
    { id: 'T-open', title: { en: 'How the land split', th: 'วันที่โลกแยกเป็นสอง' }, steps: [step('thong', 'Khun Thong is on his way', 'ขุนทองกำลังบินมา')], coins: 0 },
    { id: 'T-0.1', title: { en: '0.1 · Good Morning!', th: '0.1 · Good Morning!' }, intro: 'T-L0', steps: [step('mo', 'Say good morning to Postie Mo in Spirit Tree Plaza', 'ไปทักทายโมพนักงานไปรษณีย์ที่ลานต้นไม้ศักดิ์สิทธิ์')], coins: 30 },
    { id: 'T-0.2', title: { en: '0.2 · The Rose Garden of Sounds', th: '0.2 · สวนกุหลาบของเสียง' }, steps: [step('taew', "Visit Auntie Ghost Taew's rose garden, by her tea boat at the Floating Hub", 'ไปหาป้าผีแต๋วที่สวนกุหลาบ ข้างเรือน้ำชาของป้าที่ท่าน้ำกลาง')], coins: 30 },
    { id: 'T-0.3', title: { en: '0.3 · Count the Coconuts', th: '0.3 · นับมะพร้าว' }, steps: [step('gates.palms', 'Go to the coconut palms by the Sky Ferry Dock', 'ไปที่ต้นมะพร้าวริมท่าเรือฟ้า')], coins: 30 },
    { id: 'T-0.4', title: { en: '0.4 · Who Am I?', th: '0.4 · ฉันคือใคร' }, steps: [step('inn.mirror', 'Look in the mirror in your room at the Lantern Inn', 'ส่องกระจกในห้องพักของคุณที่โรงแรมโคมไฟ')], coins: 30 },
    { id: 'T-Boss0', title: { en: "Buddy Trial · Phaya Naga's Doorbell", th: 'บททดสอบคู่หู · กริ่งประตูพญานาคา' }, steps: [step('gates.bridge', 'Bring a buddy from the English Gate to Phaya Naga’s doorbell: high five at the bridge or the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปที่กริ่งของพญานาคา: ไฮไฟว์กันที่สะพานหรือที่บอร์ดหาบัดดี้')], coins: 100, inks: ['plaza', 'gateway'], trial: 0 },
    // Level 1 · The Floating Market
    { id: 'T-1.1', title: { en: '1.1 · Tea for Two', th: '1.1 · น้ำชาสำหรับสอง' }, steps: [step('taew', "Order dinner at Auntie Ghost Taew's tea boat, at the Floating Hub on the river", 'ไปสั่งอาหารที่เรือน้ำชาป้าผีแต๋ว ท่าน้ำกลางริมแม่น้ำ')], coins: 60 },
    { id: 'T-1.★', title: { en: '★ The Dog at the Door', th: '★ ข้าวต้มนอนขวางประตู' }, steps: [step('gates.seven', 'Kru Chat needs ice from the Seven on Market Street', 'ครูชาติอยากได้น้ำแข็งจากเซเว่นบนถนนตลาด')], coins: 40 },
    { id: 'T-Boss1', title: { en: 'Buddy Trial · The Great Lunch Rush', th: 'บททดสอบคู่หู · ศึกมื้อเที่ยง' }, steps: [step('taew', 'Bring a buddy from the English Gate to the Floating Hub for the Great Lunch Rush: high five there or at the Buddy Board', 'พาบัดดี้จากประตูอังกฤษไปท่าน้ำกลางเพื่อศึกมื้อเที่ยง: ไฮไฟว์กันที่นั่นหรือที่บอร์ดหาบัดดี้')], coins: 120, inks: ['market', 'boathouse'], trial: 1 },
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
  mint2: { en: 'Other Mint', th: 'มิ้นท์อีกคน' },
  kru: { en: 'Kru Chat', th: 'ครูชาติ' },
  lek: { en: 'Lek', th: 'เล็ก' },
  khiao: { en: 'Uncle Khiao', th: 'ลุงเขียว' },
};
export const VOICES: Record<string, VoiceG> = { thong: 'm', naga: 'm', partner: 'f', jit: 'f', chai: 'm', som: 'm', jo: 'm', krajok: 'f', mo: 'f', barry: 'm', taew: 'f', jum: 'f', mint: 'f', mint2: 'f', kru: 'm', lek: 'm', khiao: 'm' };

const r = (who: string, say: string) => ({ who, say });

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
    { learn: 'สี', rom: 'sǐi', react: [r('stage', 'Three coconuts turn rainbow colours.'), r('thong', 'Pretty. Wrong. But pretty. sǐi means colour.')] },
    { learn: 'สิบ', rom: 'sìp', react: [r('stage', 'Mr Jo swings down and steals ten coconuts. All of them. He waves.'), r('thong', 'That was ten! Small numbers first.')] },
  ],
  'E-C08': [
    { learn: 'หก', rom: 'hòk', react: [r('thong', 'hòk is six. Count the baskets again.')] },
    { learn: 'สิบ', rom: 'sìp', react: [r('stage', 'Mr Jo steals ten. All of them. He waves.'), r('thong', 'Ten again! Five is hâa, like laughing.')] },
  ],
  'E-M03': [
    { learn: 'ผม/ฉันชื่อ [ชื่อ]', rom: 'phǒm/chǎn chûe [your name]', react: [r('krajok', 'Polite mirrors only answer polite people.'), r('stage', 'It fogs up and draws a sad face in the mist.'), r('thong', 'Add khráp or khâ at the end.')] },
    { learn: 'ผม/ฉัน [ชื่อ] ครับ/ค่ะ', rom: 'phǒm/chǎn [your name] khráp/khâ', react: [r('krajok', 'You ARE [your name]? A whole person, just like that? Say chûe: “my name is”.')] },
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
  'T-W05': [{ learn: 'Good night!', react: [r('stage', 'โมหาวยาวๆ แล้วนอนหลับไปบนทางเท้า'), r('thong', 'Good night ใช้ตอนจะเข้านอนเท่านั้น ตอนเช้าใช้ Good morning')] }],
  'T-W08': [
    { learn: 'I’m fine, thank you, and you?', react: [r('mo', 'I. Am. Fine. Too.'), r('stage', 'ทั้งคู่แข็งค้างเป็นหุ่นยนต์'), r('thong', 'ถูก แต่เหมือนอ่านจากตำรา ลองตอบแบบสบายๆ')] },
    { learn: 'Yes!', react: [r('mo', 'Yes… what?'), r('thong', 'How are you? ถามว่าสบายดีไหม ไม่ได้ถามว่าใช่ไหม')] },
  ],
  'T-W15': [{ learn: 'Good evening!', react: [r('taew', 'Evening? Splendid! I knew it.'), r('thong', 'ป้าผีหลงเวลาอีกแล้ว ตอนนี้ยังเช้าอยู่นะ')] }],
  'T-W18': [{ learn: 'Good night!', react: [r('stage', 'โมหาวแล้วเดินกลับบ้านไปนอน'), r('thong', 'ตอนบอกลากลางวัน ใช้ Bye! See you!')] }],
  'T-G04': [{ learn: 'ship', react: [r('stage', 'แกะตัวหนึ่งนั่งเรือลำเล็กแล่นผ่านไป ร้องแบ๊ะ'), r('thong', 'สัตว์ผิด เรือถูก sheep ต้องยาวและยิ้ม')] }],
  'T-G07': [{ learn: 'buy', react: [r('stage', 'ป้าผีแต๋วยื่นใบไม้ให้หนึ่งใบ'), r('taew', 'Bai? Here’s a bai, darling. A leaf.'), r('thong', 'bike ต้องปิดท้ายด้วยเสียง k')] }],
  'T-G08': [{ learn: 'rye', react: [r('stage', 'ขนมปังไรย์ก้อนใหญ่ลอยมาวางตรงหน้า'), r('taew', 'Rye? How continental.'), r('thong', 'rice ลากเสียง s ท้ายยาวๆ')] }],
  'T-C05': [
    { learn: 'tree', react: [r('stage', 'มะพร้าวทั้งต้นหล่นลงมาในตะกร้า เจ้าโจปรบมือ'), r('thong', 'three ต้องเอาลิ้นแตะฟันหน้า')] },
    { learn: 'ten', react: [r('stage', 'เจ้าโจขโมยไปสิบลูก ทั้งหมดเลย แล้วโบกมือบ๊ายบาย'), r('thong', 'นั่นสิบ! พูดเลขน้อยๆ ก่อน')] },
  ],
  'T-C09': [
    { learn: 'six', react: [r('thong', 'six คือหก นับตะกร้าใหม่นะ')] },
    { learn: 'ten', react: [r('stage', 'เจ้าโจขโมยไปสิบลูก แล้วโบกมือ'), r('thong', 'สิบอีกแล้ว! ตอนนี้เจ็ด: seven')] },
  ],
  'T-M03': [{ learn: 'My name [ชื่อ].', react: [r('krajok', 'My name… IS… [ชื่อ] คำว่า is ตัวจิ๋วนั่นแหละที่ค้ำประโยคไว้ทั้งประโยค'), r('stage', 'ประโยคบนจอล้มลงไปกองกับพื้น')] }],
  'T-M07': [{ learn: 'I’m come from Thailand.', react: [r('naga', 'I’M COME งั้นรึ! จะ I’m from หรือ I come from ก็เลือกมาอย่างเดียว! ไม่ใช่ทั้งสองอย่าง!'), r('stage', 'เสียงตะโกนดังมาจากท่อในห้องน้ำ')] }],
  'T-B04': [{ learn: 'Good night!', react: [r('stage', 'พญานาคาหาว แล้วเกือบหลับไปจริงๆ'), r('thong', 'ตอนนี้พลบค่ำ ใช้ Good evening')] }],
  'T-S06': [
    { learn: 'I’d like fish fried rye, please. Not spicy.', react: [r('taew', 'Fried… RYE? A whole loaf of rye bread, fried? How continental!'), r('stage', 'ขนมปังไรย์ร้อนๆ ทั้งก้อนลอยมาวางบนโต๊ะ'), r('thong', 'rice ลากเสียง s ท้ายยาวๆ')] },
    { learn: 'I’d like fish fried rice, please. No spicy.', react: [r('naga', 'No spicy คือป้ายติดผนัง! Not spicy, please คือการขอร้อง!')] },
  ],
  'T-S09': [{ learn: 'I’d like a orange juice, please.', react: [r('stage', 'น้ำส้มมาแบบไม่มีแก้ว ลอยเป็นก้อนกลมๆ กลางอากาศ'), r('taew', 'No “an”, no glass, darling.'), r('thong', 'orange ขึ้นต้นด้วยเสียงสระ เลยใช้ an')] }],
  'T-D08': [{ learn: 'You move!', react: [r('stage', 'ข้าวต้มพลิกตัว แล้วนอนทับเท้าคุณ'), r('thong', 'หมาก็ชอบคำว่า please นะ')] }],
  'T-D11': [{ learn: 'Let’s go outside!', react: [r('stage', 'ข้าวต้มคิดว่าโดนไล่ งอน หันก้นให้'), r('thong', 'Let’s go out! แปลว่าไปเที่ยวกัน ไม่ใช่ไล่ออกไปข้างนอก')] }],
  'T-D16': [{ learn: 'Yes, please.', react: [r('stage', 'มิ้นท์อีกคนใส่โทสต์ชิ้นเดียวลงถุงสามใบ'), r('thong', 'คุณมีถุงแล้ว! No, thank you. I have one.')] }],
  'T-D18': [{ learn: 'Yes, please!', react: [r('stage', 'ซาลาเปาสิบสองลูก บัตรสมาชิก เติมเงินมือถือ แล้วก็ปฏิทินหนึ่งเล่มกองอยู่บนเคาน์เตอร์ ข้าวต้มตื่นเต็มตาทันที'), r('thong', 'ปฏิเสธอย่างสุภาพก็เป็นทักษะนะ No, thank you.')] }],
  'T-B11': [{ learn: 'You’re welcome!', react: [r('naga', 'You’re welcome? ข้ายังไม่ได้ขอบคุณเจ้าเลยนะ …กลับหัวกลับหาง'), r('thong', 'เราเป็นคนขอบคุณเขา ใช้ Thank you')] }],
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
};
const both = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).flatMap(([k, v]) => [[`E-${k}`, v], [`T-${k}`, v]]));
export const LINE_PIC: Record<string, string> = both({
  P02: 'worlds', P03: 'worlds', P04: 'market', P05: 'market', P06: 'market', P07: 'naga', P08: 'split',
  P09: 'split', P10: 'worlds', P11: 'worlds', P12: 'worlds', P13: 'window', P14: 'window', P15: 'worlds',
  L0: 'naga', D01: 'ring',
});
/** Moments that start with a line. */
export const LINE_FX: Record<string, string> = both({
  W11: 'skewer', W18: 'wai', G05: 'bloom', C06: 'steal', M06: 'hat',
  B01: 'thunder', B08: 'thunder', B15: 'span', S16: 'dragon', S19: 'naga', S15: 'naga', D12: 'dogup',
});
/** The moment each funny wrong answer plays (in the order of FAILS). */
export const FAIL_FX: Record<string, string[]> = {
  'E-W17': ['cloud'], 'E-G04': ['horse'], 'E-C05': ['rainbow', 'steal'], 'E-C08': ['', 'steal'], 'E-M03': ['fog'],
  'E-S08': ['duck'], 'E-D08': ['', 'offended'], 'E-D16': ['bags'], 'E-D18': ['buns'],
  'T-W05': ['sleep'], 'T-W08': ['robot'], 'T-W18': ['sleep'], 'T-G04': ['sheep'], 'T-G07': ['leaf'], 'T-G08': ['rye'],
  'T-C05': ['tree', 'steal'], 'T-C09': ['', 'steal'], 'T-S06': ['rye'], 'T-D11': ['offended'], 'T-D16': ['bags'], 'T-D18': ['buns'],
};
