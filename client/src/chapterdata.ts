// The main story, The Traveller's Map (docs/story.md), as plain data: each chapter's
// steps, what people say, the key words and the memory scene.

import type { Look } from '../../shared/protocol';
import type { NpcId, ZoneId } from './map';
import type { Scene } from './arrivaldata';
import { VENDORS } from './vendors';

export type Bi = { en: string; th: string };
export interface Word {
  th: string;
  rom: string; // Thai karaoke
  en: string;
}
/** Who says a line: a person's name tag is looked up from WHO. */
export type Speaker = 'thong' | 'fah' | 'captain' | 'ada' | 'memory' | 'daeng' | 'pim' | 'boon' | 'yai' | 'grandma';
export interface Said {
  who: Speaker;
  en: string;
  th: string;
}
export interface ChapterStep {
  /** Where the step happens: Khun Thong finds you, a person, or the Spirit Tree. */
  at: 'thong' | 'tree' | NpcId;
  lines: Said[];
  word: Word;
  /** What to do next (shown in the tracker after this step). */
  next: Bi | null;
}
export interface Chapter {
  id: string;
  title: Bi;
  /** The places drawn back onto the map when the chapter is finished. */
  inks: ZoneId[];
  /** The chapter waits until this place is open (by finding words, as before). */
  opens?: ZoneId;
  /** What to do first (the tracker, before the first step). */
  start?: Bi;
  steps: ChapterStep[];
  memory: { scene: Scene; lines: Said[] };
  /** Khun Thong's last line, after the map is drawn in. */
  outro: Said;
  coins: number;
}

export const WHO: Record<Speaker, Bi> = {
  thong: { en: 'Khun Thong', th: 'ขุนทอง' },
  fah: { en: 'Nong Fah', th: 'น้องฟ้า' },
  captain: { en: 'Captain Kaew', th: 'กัปตันแก้ว' },
  ada: { en: 'Ada Finch', th: 'เอด้า ฟินช์' },
  memory: { en: 'A memory', th: 'ความทรงจำ' },
  daeng: VENDORS.daeng.name,
  pim: VENDORS.pim.name,
  boon: VENDORS.boon.name,
  yai: VENDORS.yai.name,
  grandma: { en: 'Grandma Ying', th: 'ยายหญิง' },
};

/** How the people in the memories look (drawn with the character art). */
export const LOOKS: Partial<Record<Speaker, Look>> = {
  captain: { skin: 3, hair: 7, hairColor: 7, outfit: 7, style: 0, eyes: 2, brows: 2, beard: 2 },
  ada: { skin: 5, hair: 6, hairColor: 4, outfit: 1, style: 1, eyes: 1, eyeColor: 3, brows: 3 },
  fah: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 },
  daeng: VENDORS.daeng.look,
  pim: VENDORS.pim.look,
  boon: VENDORS.boon.look,
  yai: VENDORS.yai.look,
  grandma: { skin: 4, hair: 2, hairColor: 7, outfit: 5, style: 2, extra: 'apron', brows: 1 },
};

export const CHAPTERS: Chapter[] = [
  {
    id: 'ch1',
    title: { en: 'Chapter 1 · The Faded Map', th: 'บทที่ 1 · แผนที่ที่จางหาย' },
    inks: ['plaza'],
    coins: 60,
    steps: [
      {
        at: 'thong',
        lines: [
          { who: 'thong', en: 'Good morning, traveller! Did you sleep well? I have something for you.', th: 'อรุณสวัสดิ์ นักเดินทาง! หลับสบายไหม ฉันมีของจะให้' },
          { who: 'thong', en: "This is the Captain's map. Captain Kaew flew the very first Sky Ferry, and I was his bird.", th: 'นี่คือแผนที่ของกัปตัน กัปตันแก้วขับเรือเหาะลำแรก และฉันก็คือนกของเขาเอง' },
          { who: 'thong', en: 'Look, it has faded. Only the dock is left. The Captain always said: the map remembers what people share.', th: 'ดูสิ มันจางไปหมดแล้ว เหลือแค่ท่าเรือ กัปตันเคยบอกว่า แผนที่จะจำทุกอย่างที่ผู้คนแบ่งปันกัน' },
          { who: 'thong', en: 'Let’s start at Spirit Tree Plaza. Nong Fah at the souvenir stall knows its old story.', th: 'เริ่มที่ลานต้นไม้ศักดิ์สิทธิ์กันเถอะ น้องฟ้าที่ร้านของฝากรู้เรื่องเก่าของที่นั่น' },
        ],
        word: { th: 'แผนที่', rom: 'phǎen-tîi', en: 'map' },
        next: { en: 'Talk to Nong Fah at her stall in Spirit Tree Plaza', th: 'คุยกับน้องฟ้าที่ร้านของเธอในลานต้นไม้ศักดิ์สิทธิ์' },
      },
      {
        at: 'fah',
        lines: [
          { who: 'fah', en: "Oh, the Captain's map! My grandma told me about it.", th: 'โอ้ แผนที่ของกัปตัน! คุณยายเคยเล่าให้ฟัง' },
          { who: 'fah', en: 'When the first travellers came, there was only one thing here: the Spirit Tree. The Captain and Ada met under it.', th: 'ตอนที่นักเดินทางกลุ่มแรกมาถึง ที่นี่มีแค่ต้นไม้ศักดิ์สิทธิ์ต้นเดียว กัปตันกับเอด้าพบกันใต้ต้นนี้' },
          { who: 'fah', en: "They say the tree understands every language. Go and say a word to it, in the language you're learning!", th: 'เขาว่ากันว่าต้นไม้ต้นนี้เข้าใจทุกภาษา ลองไปพูดกับมันสักคำ ด้วยภาษาที่คุณกำลังเรียนสิ!' },
        ],
        word: { th: 'นักเดินทาง', rom: 'nák-dern-taang', en: 'traveller' },
        next: { en: 'Say a word at the Spirit Tree (walk up to its sign)', th: 'ไปพูดสักคำที่ต้นไม้ศักดิ์สิทธิ์ (เดินไปที่ป้ายข้างต้นไม้)' },
      },
      {
        at: 'tree',
        lines: [
          { who: 'thong', en: 'Here we are. Hold the map up to the tree, and say the word.', th: 'ถึงแล้ว ชูแผนที่ขึ้นหาต้นไม้ แล้วพูดคำนี้เลย' },
        ],
        word: { th: 'ต้นไม้', rom: 'dtôn-máai', en: 'tree' },
        next: null,
      },
    ],
    memory: {
      scene: 'memory1',
      lines: [
        { who: 'memory', en: 'Long ago, in the mist, the first Sky Ferry landed beside a single great tree.', th: 'นานมาแล้ว ท่ามกลางหมอก เรือเหาะลำแรกลงจอดข้างต้นไม้ใหญ่ต้นหนึ่ง' },
        { who: 'ada', en: "Hello! I'm Ada. I'm afraid I don't know your words yet.", th: 'สวัสดี! ฉันชื่อเอด้า แต่ฉันยังไม่รู้ภาษาของคุณเลย' },
        { who: 'memory', en: 'So Ada drew the tree on her map, and pointed at it.', th: 'เอด้าจึงวาดรูปต้นไม้ลงบนแผนที่ แล้วชี้ไปที่มัน' },
        { who: 'captain', en: '"Dtôn-máai." That is a tree. And you, traveller, are welcome here!', th: 'ต้นไม้ นี่คือต้นไม้ และคุณ นักเดินทาง ยินดีต้อนรับนะ!' },
        { who: 'memory', en: 'It was the first word on the map, in two languages. And the map began to glow.', th: 'นั่นคือคำแรกบนแผนที่ เขียนไว้สองภาษา แล้วแผนที่ก็เริ่มเรืองแสง' },
      ],
    },
    outro: { who: 'thong', en: 'The plaza is back on the map! One place at a time, traveller. More of it will come back as you explore.', th: 'ลานกลับมาอยู่บนแผนที่แล้ว! ทีละที่นะ นักเดินทาง เดินสำรวจไปเรื่อยๆ แล้วแผนที่จะกลับมาอีก' },
  },
  {
    id: 'ch2',
    title: { en: 'Chapter 2 · The Two-Language Recipe', th: 'บทที่ 2 · สูตรอาหารสองภาษา' },
    inks: ['market'],
    opens: 'market',
    start: { en: 'Talk to Uncle Daeng at the Khao Gaeng Canteen on Market Street', th: 'คุยกับลุงแดงที่ร้านข้าวแกงบนถนนตลาด' },
    coins: 80,
    steps: [
      {
        at: 'daeng',
        lines: [
          { who: 'daeng', en: "Ah, you're the one with the Captain's map! Maybe you can help me.", th: 'อ้อ คุณคือคนที่มีแผนที่ของกัปตันนี่เอง! บางทีคุณอาจช่วยผมได้' },
          { who: 'daeng', en: "This is my grandma's curry recipe, the first dish ever cooked on Market Street. But the card is torn in half.", th: 'นี่คือสูตรแกงของยายผม อาหารจานแรกที่ทำบนถนนตลาด แต่การ์ดมันขาดเป็นสองท่อน' },
          { who: 'daeng', en: 'My half is in Thai. Grandma wrote the other half in English, for her friend Ada. Pim at the Cha Yen Tavern keeps it in a frame.', th: 'ครึ่งของผมเป็นภาษาไทย อีกครึ่งยายเขียนเป็นภาษาอังกฤษให้เพื่อนชื่อเอด้า พิมที่ร้านชาเย็นใส่กรอบเก็บไว้' },
        ],
        word: { th: 'สูตร', rom: 'sùut', en: 'recipe' },
        next: { en: 'Ask Pim at the Cha Yen Tavern for the other half of the recipe', th: 'ไปขออีกครึ่งของสูตรจากพิมที่ร้านชาเย็น' },
      },
      {
        at: 'pim',
        lines: [
          { who: 'pim', en: 'The English half? Of course! My grandma and his grandma were best friends at this market.', th: 'ครึ่งภาษาอังกฤษเหรอ ได้เลย! ยายฉันกับยายของลุงแดงเป็นเพื่อนสนิทกันที่ตลาดนี้' },
          { who: 'pim', en: 'Let me read it… "Fresh chillies from the cart by the gate. Coconut milk from the fruit wagon." That’s Auntie Boon and Uncle Yai!', th: 'ขออ่านนะ… "พริกสดจากรถเข็นข้างประตู กะทิจากรถผลไม้" นั่นคือป้าบุญกับลุงใหญ่!' },
        ],
        word: { th: 'ตลาด', rom: 'dtà-làat', en: 'market' },
        next: { en: "Get fresh chillies from Auntie Boon's som tam cart", th: 'ไปเอาพริกสดจากรถส้มตำของป้าบุญ' },
      },
      {
        at: 'boon',
        lines: [
          { who: 'boon', en: "Chillies for Grandma Ying's curry? Take the little red ones. They're the hottest!", th: 'พริกไปทำแกงของยายหญิงเหรอ เอาเม็ดเล็กสีแดงไปเลย เผ็ดที่สุด!' },
          { who: 'boon', en: 'Careful, now. Small chilli, big fire!', th: 'ระวังนะ พริกขี้หนูเม็ดเล็กแต่เผ็ดมาก!' },
        ],
        word: { th: 'พริก', rom: 'prík', en: 'chilli' },
        next: { en: "Get coconut milk from Uncle Yai's fruit wagon", th: 'ไปเอากะทิจากรถผลไม้ของลุงใหญ่' },
      },
      {
        at: 'yai',
        lines: [
          { who: 'yai', en: 'Coconut milk? I grate it fresh every morning. Here you go, still sweet!', th: 'กะทิเหรอ ลุงขูดมะพร้าวสดทุกเช้าเลย เอาไปเลย ยังหวานอยู่เลย!' },
          { who: 'yai', en: 'Tell Daeng to save me a bowl.', th: 'บอกแดงให้เก็บไว้ให้ลุงสักถ้วยนะ' },
        ],
        word: { th: 'กะทิ', rom: 'gà-tí', en: 'coconut milk' },
        next: { en: 'Bring everything back to Uncle Daeng', th: 'เอาของทั้งหมดกลับไปให้ลุงแดง' },
      },
      {
        at: 'daeng',
        lines: [
          { who: 'daeng', en: 'Chillies, coconut milk, and both halves of the card. Let’s cook!', th: 'พริก กะทิ แล้วก็การ์ดครบทั้งสองครึ่ง มาทำกันเลย!' },
          { who: 'daeng', en: 'Smell that! Just like Grandma made it. The first bowl is yours. Taste it!', th: 'หอมไหม! เหมือนที่ยายทำเลย ถ้วยแรกเป็นของคุณ ลองชิมสิ!' },
        ],
        word: { th: 'อร่อย', rom: 'à-ròi', en: 'delicious' },
        next: null,
      },
    ],
    memory: {
      scene: 'memory2',
      lines: [
        { who: 'memory', en: 'Long ago, there was only one stall where Market Street is now: Grandma Ying and her curry pot.', th: 'นานมาแล้ว ตรงที่เป็นถนนตลาดตอนนี้มีร้านอยู่ร้านเดียว คือยายหญิงกับหม้อแกงของเธอ' },
        { who: 'grandma', en: 'Eat, eat! You came such a long way.', th: 'กินเลย กินเลย มาไกลเหนื่อยแย่' },
        { who: 'ada', en: 'Oh! It’s wonderful… and oh dear, it’s on fire!', th: 'โอ้ อร่อยมาก… แต่ตายแล้ว มันร้อนเหมือนไฟเลย!' },
        { who: 'captain', en: '"Pèt!" That means spicy. Drink some water, my friend.', th: 'เผ็ด! แปลว่าเผ็ด ดื่มน้ำหน่อยนะเพื่อน' },
        { who: 'memory', en: 'Ada laughed, and wrote "เผ็ด, spicy" on the map. Grandma Ying copied out her recipe for her, in both languages.', th: 'เอด้าหัวเราะ แล้วเขียนคำว่า "เผ็ด, spicy" ลงบนแผนที่ ยายหญิงเขียนสูตรแกงให้เธอ เป็นสองภาษา' },
      ],
    },
    outro: { who: 'thong', en: 'Market Street is back on the map! A recipe shared is a recipe kept, the Captain used to say.', th: 'ถนนตลาดกลับมาอยู่บนแผนที่แล้ว! กัปตันเคยพูดว่า สูตรที่แบ่งปันคือสูตรที่ไม่มีวันหาย' },
  },
];
