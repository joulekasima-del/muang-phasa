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
export type Speaker = 'thong' | 'fah' | 'captain' | 'ada' | 'memory' | 'daeng' | 'pim' | 'boon' | 'yai' | 'grandma' | 'som' | 'mon' | 'jaeng' | 'pong' | 'sanuk' | 'you' | 'jit' | 'chai' | 'mo' | 'taew' | 'barry' | 'kru' | 'lek' | 'jum';
export interface Said {
  who: Speaker;
  en: string;
  th: string;
}
export interface ChapterStep {
  /** Where the step happens: Khun Thong finds you, a person, the Spirit Tree or the mountain bell. */
  at: 'thong' | 'tree' | 'bell' | NpcId;
  lines: Said[];
  word: Word;
  /** What to do next (shown in the tracker after this step). */
  next: Bi | null;
  /** The step happens the next Sanuk Lands morning (the story jumps there). */
  nextDay?: boolean;
  /** You choose one of these lines (e.g. what to write); `after` is said once you have. */
  choices?: Bi[];
  after?: Said;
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
  ada: { en: 'Ada Marlowe', th: 'เอด้า มาร์โลว์' },
  memory: { en: 'A memory', th: 'ความทรงจำ' },
  daeng: VENDORS.daeng.name,
  pim: VENDORS.pim.name,
  boon: VENDORS.boon.name,
  yai: VENDORS.yai.name,
  grandma: { en: 'Grandma Ying', th: 'ยายหญิง' },
  som: { en: 'Uncle Som', th: 'ลุงส้ม' },
  mon: { en: 'Auntie Mon', th: 'ป้ามน' },
  jaeng: VENDORS.jaeng.name,
  pong: { en: 'Ranger Pong', th: 'พี่ป้อง' },
  jit: { en: 'Pa Jit', th: 'ป้าจิต' },
  chai: { en: 'Uncle Chai', th: 'ลุงชัย' },
  mo: { en: 'Postie Mo', th: 'โม' },
  taew: { en: 'Auntie Ghost Taew', th: 'ป้าผีแต๋ว' },
  barry: { en: 'Barry', th: 'แบร์รี่' },
  kru: { en: 'Kru Chat', th: 'ครูชาติ' },
  lek: VENDORS.lek.name,
  jum: { en: 'Auntie Ghost Jum', th: 'ป้าผีจุ๋ม' },
  sanuk: { en: 'Sanuk Lands', th: 'สนุกแลนด์' },
  you: { en: 'You', th: 'คุณ' },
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
  som: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'farmer' },
  mon: { skin: 2, hair: 2, hairColor: 0, outfit: 2, extra: 'farmer', hat: 4 },
  jaeng: VENDORS.jaeng.look,
  pong: { skin: 2, hair: 0, hairColor: 0, outfit: 2, hat: 1 },
  // Two Gates
  jit: { skin: 1, hair: 2, hairColor: 1, outfit: 0, extra: 'apron', acc: 2 },
  chai: { skin: 2, hair: 0, hairColor: 0, outfit: 2, extra: 'apron' },
  mo: { skin: 5, hair: 3, hairColor: 3, outfit: 6, hat: 1 },
  taew: { skin: 0, hair: 2, hairColor: 7, outfit: 3, style: 2, acc: 1 },
  barry: { skin: 5, hair: 1, hairColor: 4, outfit: 2, style: 0 },
  kru: { skin: 3, hair: 0, hairColor: 0, outfit: 7, style: 0, brows: 2, beard: 1 },
  lek: VENDORS.lek.look,
  jum: { skin: 0, hair: 2, hairColor: 0, outfit: 5, extra: 'apron', style: 2 },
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
  {
    id: 'ch3',
    title: { en: 'Chapter 3 · Seeds for the Garden', th: 'บทที่ 3 · เมล็ดพันธุ์ของสวน' },
    inks: ['garden', 'thaigarden'],
    opens: 'thaigarden',
    start: { en: 'Talk to Uncle Som in the Lotus Temple Garden', th: 'คุยกับลุงส้มที่สวนบัววัดเก่า' },
    coins: 90,
    steps: [
      {
        at: 'som',
        lines: [
          { who: 'som', en: "The old temple garden hasn't flowered in years. I've tried everything.", th: 'สวนวัดเก่านี้ไม่มีดอกไม้บานมาหลายปีแล้ว ลุงลองทุกวิธีแล้วนะ' },
          { who: 'som', en: 'Then I found this tin of seeds under the temple steps. The label is in Ada’s handwriting, and I can’t read English.', th: 'แล้วลุงก็เจอกระป๋องเมล็ดนี้ใต้บันไดวัด ฉลากเป็นลายมือของเอด้า แต่ลุงอ่านภาษาอังกฤษไม่ออก' },
          { who: 'som', en: 'Auntie Mon in the Thai Garden can. Her mother learned English from Ada herself.', th: 'ป้ามนที่สวนผักสวนครัวอ่านได้ แม่ของเธอเรียนภาษาอังกฤษจากเอด้าเองเลย' },
        ],
        word: { th: 'เมล็ด', rom: 'má-lét', en: 'seed' },
        next: { en: 'Take the seed tin to Auntie Mon in the Thai Garden', th: 'เอากระป๋องเมล็ดไปให้ป้ามนที่สวนผักสวนครัว' },
      },
      {
        at: 'mon',
        lines: [
          { who: 'mon', en: 'Let me see… "Jasmine and mango, from the very first tree. Plant in dark soil, near water, with a friend."', th: 'ขอดูหน่อย… "มะลิกับมะม่วง จากต้นแรกสุด ปลูกในดินดำ ใกล้น้ำ กับเพื่อน"' },
          { who: 'mon', en: '"With a friend." That’s so like Ada. Here, take some of my best dark soil.', th: '"กับเพื่อน" เหมือนเอด้าจริงๆ เลย เอาดินดำดีๆ ของป้าไปด้วยนะ' },
        ],
        word: { th: 'ดิน', rom: 'din', en: 'soil' },
        next: { en: 'Plant the seeds with Uncle Som by the lotus pond', th: 'ไปปลูกเมล็ดกับลุงส้มข้างสระบัว' },
      },
      {
        at: 'som',
        lines: [
          { who: 'som', en: 'Dark soil, near the water… and with a friend. That’s you!', th: 'ดินดำ ใกล้น้ำ… แล้วก็กับเพื่อน นั่นก็คือคุณไง!' },
          { who: 'som', en: 'Press them in gently. Now a little water from the pond. There. Let them sleep tonight, and come and see me in the morning.', th: 'กดลงไปเบาๆ แล้วรดน้ำจากสระนิดหน่อย เรียบร้อย ปล่อยให้มันนอนสักคืน แล้วพรุ่งนี้เช้ามาหาลุงนะ' },
        ],
        word: { th: 'ปลูก', rom: 'bplùuk', en: 'to plant' },
        next: { en: 'Talk to Uncle Som the next morning: have the seeds sprouted?', th: 'คุยกับลุงส้มในเช้าวันรุ่งขึ้น: เมล็ดงอกหรือยัง' },
      },
      {
        at: 'som',
        nextDay: true,
        lines: [
          { who: 'som', en: 'Look! Look! Little green leaves, all along the pond!', th: 'ดูสิ ดูสิ! ใบเขียวเล็กๆ ขึ้นเต็มริมสระเลย!' },
          { who: 'som', en: 'The first new seedlings in this garden for years. Thank you, friend.', th: 'ต้นกล้าต้นแรกในสวนนี้ในรอบหลายปีเลย ขอบคุณนะเพื่อน' },
        ],
        word: { th: 'ต้นกล้า', rom: 'dtôn-glâa', en: 'seedling' },
        next: null,
      },
    ],
    memory: {
      scene: 'memory3',
      lines: [
        { who: 'memory', en: 'On their second morning in Sanuk Lands, the Captain and Ada planted a tree together.', th: 'ในเช้าวันที่สองบนสนุกแลนด์ กัปตันกับเอด้าปลูกต้นไม้ด้วยกัน' },
        { who: 'captain', en: 'A mango from my mother’s garden. In Thai we say "bplùuk", to plant.', th: 'มะม่วงจากสวนของแม่ผม ภาษาไทยเรียกว่า "ปลูก"' },
        { who: 'ada', en: 'Bplùuk. And I brought jasmine. My grandmother said it grows best with a friend.', th: 'ปลูก ส่วนฉันเอามะลิมา คุณยายของฉันบอกว่ามันจะโตดีที่สุดถ้ามีเพื่อน' },
        { who: 'memory', en: 'They kept some of the seeds in a tin, for whoever came next.', th: 'พวกเขาเก็บเมล็ดบางส่วนไว้ในกระป๋อง ให้ใครก็ตามที่มาทีหลัง' },
      ],
    },
    outro: { who: 'thong', en: 'The Lotus Temple Garden is back on the map! The Captain would be so proud of you.', th: 'สวนบัววัดเก่ากลับมาอยู่บนแผนที่แล้ว! กัปตันคงภูมิใจในตัวคุณมากแน่ๆ' },
  },
  {
    id: 'ch4',
    title: { en: 'Chapter 4 · The Message in a Bottle', th: 'บทที่ 4 · จดหมายในขวด' },
    inks: ['beach'],
    opens: 'beach',
    start: { en: 'Talk to Jaeng at the coconut stand on Coconut Beach', th: 'คุยกับแจงที่ร้านมะพร้าวบนหาดมะพร้าว' },
    coins: 100,
    steps: [
      {
        at: 'jaeng',
        lines: [
          { who: 'jaeng', en: 'Look what the tide brought in this morning! A bottle, with a letter inside.', th: 'ดูสิ น้ำทะเลพัดอะไรมาเมื่อเช้า! ขวดที่มีจดหมายอยู่ข้างใน' },
          { who: 'jaeng', en: 'Half of it is in Thai and half in English, and the ink has faded. Khun Thong reads both, doesn’t he?', th: 'ครึ่งหนึ่งเป็นภาษาไทย อีกครึ่งเป็นภาษาอังกฤษ แล้วหมึกก็จางไปแล้ว ขุนทองอ่านได้ทั้งสองภาษาใช่ไหม' },
        ],
        word: { th: 'ขวด', rom: 'khùat', en: 'bottle' },
        next: { en: 'Khun Thong is on his way to read the letter', th: 'ขุนทองกำลังบินมาอ่านจดหมาย' },
      },
      {
        at: 'thong',
        lines: [
          { who: 'thong', en: 'A letter? Let me see… "To whoever runs the coconut stand on the beach. My name is Malai."', th: 'จดหมายเหรอ ขอดูหน่อย… "ถึงใครก็ตามที่ดูแลร้านมะพร้าวบนหาด ฉันชื่อมาลัย"' },
          { who: 'thong', en: '"I sold coconuts here when I was young, before I moved far away. Is the stand still there? Is the sea still so blue? Please write back."', th: '"ตอนสาวๆ ฉันขายมะพร้าวอยู่ที่นี่ ก่อนจะย้ายไปอยู่ไกล ร้านยังอยู่ไหม ทะเลยังสีฟ้าเหมือนเดิมไหม เขียนตอบมาด้วยนะ"' },
          { who: 'thong', en: 'Malai! She taught Jaeng’s mother to open a coconut. Let’s help Jaeng write back.', th: 'มาลัย! เธอสอนแม่ของแจงผ่ามะพร้าว ไปช่วยแจงเขียนตอบกันเถอะ' },
        ],
        word: { th: 'จดหมาย', rom: 'jòt-mǎai', en: 'letter' },
        next: { en: 'Help Jaeng write a reply', th: 'ช่วยแจงเขียนจดหมายตอบ' },
      },
      {
        at: 'jaeng',
        lines: [{ who: 'jaeng', en: 'What should we write back to Malai? You choose the first line.', th: 'เราจะเขียนตอบมาลัยว่าอะไรดี คุณเลือกประโยคแรกเลย' }],
        choices: [
          { en: 'The stand is still here, and the coconuts are still sweet.', th: 'ร้านยังอยู่ที่นี่ และมะพร้าวก็ยังหวานเหมือนเดิม' },
          { en: 'The sea is still blue. Please come and visit!', th: 'ทะเลยังสีฟ้าเหมือนเดิม มาเที่ยวนะ!' },
          { en: 'Everyone here still remembers you. Thank you.', th: 'ทุกคนที่นี่ยังจำคุณได้ ขอบคุณนะ' },
        ],
        after: { who: 'jaeng', en: 'Perfect. I’ll write it in Thai and you write it in English, just like the Captain and Ada did.', th: 'เยี่ยมเลย ฉันเขียนภาษาไทย คุณเขียนภาษาอังกฤษ เหมือนที่กัปตันกับเอด้าเคยทำ' },
        word: { th: 'ทะเล', rom: 'thá-lee', en: 'sea' },
        next: { en: 'Throw the bottle into the sea with Jaeng', th: 'โยนขวดลงทะเลกับแจง' },
      },
      {
        at: 'jaeng',
        lines: [
          { who: 'jaeng', en: 'Ready? One, two, three… throw!', th: 'พร้อมไหม หนึ่ง สอง สาม… โยน!' },
          { who: 'jaeng', en: 'Look at it go! All the way to Malai. Here, a fresh coconut for you, from her old stand.', th: 'ดูสิ ลอยไปแล้ว! ไปถึงมาลัยแน่ๆ นี่ มะพร้าวสดสำหรับคุณ จากร้านเก่าของเธอ' },
        ],
        word: { th: 'มะพร้าว', rom: 'má-práao', en: 'coconut' },
        next: null,
      },
    ],
    memory: {
      scene: 'memory4',
      lines: [
        { who: 'memory', en: 'One evening, the Captain and Ada sat on the beach and wrote a letter together.', th: 'เย็นวันหนึ่ง กัปตันกับเอด้านั่งเขียนจดหมายด้วยกันบนชายหาด' },
        { who: 'ada', en: 'Let’s make a promise. Anyone who finds Sanuk Lands will be welcome here.', th: 'มาสัญญากันเถอะ ใครก็ตามที่มาเจอสนุกแลนด์ จะได้รับการต้อนรับที่นี่' },
        { who: 'captain', en: '"Everyone is welcome." I’ll write it in Thai, and you write it in English.', th: 'ทุกคนยินดีต้อนรับ ผมจะเขียนเป็นภาษาไทย คุณเขียนเป็นภาษาอังกฤษนะ' },
        { who: 'memory', en: 'They threw the bottle into the sea. Some say it is still out there, floating from shore to shore.', th: 'พวกเขาโยนขวดลงทะเล บางคนว่ามันยังลอยอยู่ที่ไหนสักแห่ง จากฝั่งหนึ่งไปอีกฝั่งหนึ่ง' },
      ],
    },
    outro: { who: 'thong', en: 'Coconut Beach is back on the map! And somewhere out there, two bottles are floating now.', th: 'หาดมะพร้าวกลับมาอยู่บนแผนที่แล้ว! และตอนนี้มีขวดสองใบลอยอยู่ที่ไหนสักแห่ง' },
  },
  {
    id: 'ch5',
    title: { en: 'Chapter 5 · The Bell on the Mountain', th: 'บทที่ 5 · ระฆังบนภูเขา' },
    inks: ['mountain'],
    opens: 'mountain',
    coins: 120,
    steps: [
      {
        at: 'thong',
        lines: [
          { who: 'thong', en: 'The road to Misty Mountain is open! But look up there: the mountain is hidden in mist, all day, every day.', th: 'ทางไปดอยหมอกเปิดแล้ว! แต่ดูข้างบนสิ ภูเขาถูกหมอกบังอยู่ทั้งวันทุกวันเลย' },
          { who: 'thong', en: 'It wasn’t always so. The Captain hung a bell at the old wat on top. It rang every morning, so the Sky Ferry could find its way.', th: 'แต่ก่อนไม่ได้เป็นแบบนี้ กัปตันแขวนระฆังไว้ที่วัดเก่าบนยอดเขา มันดังทุกเช้า เพื่อให้เรือเหาะหาทางมาได้' },
          { who: 'thong', en: 'Ranger Pong knows the mountain better than anyone. Go and find him by his hut.', th: 'พี่ป้องรู้จักภูเขานี้ดีที่สุด ไปหาเขาที่กระท่อมสิ' },
        ],
        word: { th: 'ภูเขา', rom: 'phuu-khǎo', en: 'mountain' },
        next: { en: 'Find Ranger Pong by his hut on Misty Mountain', th: 'ไปหาพี่ป้องที่กระท่อมบนดอยหมอก' },
      },
      {
        at: 'pong',
        lines: [
          { who: 'pong', en: 'Hello, traveller! You’re here about the mist? It came the year the bell went quiet, and it never left.', th: 'สวัสดีครับ นักเดินทาง! มาเรื่องหมอกใช่ไหม มันมาตั้งแต่ปีที่ระฆังเงียบไป แล้วก็ไม่เคยหายไปอีกเลย' },
          { who: 'pong', en: 'Let’s climb up to the wat and see. Don’t worry about the elephant: she always follows me.', th: 'ขึ้นไปดูที่วัดกันเถอะ ไม่ต้องห่วงช้างนะ เธอเดินตามผมตลอด' },
        ],
        word: { th: 'หมอก', rom: 'mòk', en: 'mist' },
        next: { en: 'Climb up to the old wat at the top and look at the bell', th: 'ปีนขึ้นไปที่วัดเก่าบนยอดเขา แล้วดูระฆัง' },
      },
      {
        at: 'bell',
        lines: [
          { who: 'pong', en: 'Here it is, the Captain’s bell. Oh! The rope has worn right through. That’s why it stopped ringing.', th: 'นี่ไง ระฆังของกัปตัน อ้าว! เชือกขาดหมดแล้ว มันถึงไม่ดังอีกเลย' },
          { who: 'pong', en: 'We need something strong to tie it with. I have an old pha khao ma cloth at my hut. Will you come and get it with me?', th: 'เราต้องมีอะไรเหนียวๆ มาผูก ผมมีผ้าขาวม้าผืนเก่าอยู่ที่กระท่อม ไปเอากับผมไหม' },
        ],
        word: { th: 'ระฆัง', rom: 'rá-khang', en: 'bell' },
        next: { en: 'Get the pha khao ma cloth from Ranger Pong at his hut', th: 'ไปเอาผ้าขาวม้าจากพี่ป้องที่กระท่อม' },
      },
      {
        at: 'pong',
        lines: [
          { who: 'pong', en: 'My grandfather’s pha khao ma: red and white checks, and stronger than any rope. He tied it round his waist every day.', th: 'ผ้าขาวม้าของคุณปู่ผม ลายตารางแดงขาว เหนียวกว่าเชือกเส้นไหนๆ ท่านคาดเอวทุกวันเลย' },
          { who: 'pong', en: 'Ha! Look, the elephant has taken it in her trunk. She wants to carry it up for you.', th: 'ฮ่าๆ ดูสิ ช้างเอางวงม้วนผ้าไปแล้ว เธออยากถือขึ้นไปให้คุณ' },
        ],
        word: { th: 'ช้าง', rom: 'cháang', en: 'elephant' },
        next: { en: 'Tie the cloth to the bell at the wat, and ring it', th: 'เอาผ้าไปผูกระฆังที่วัด แล้วตีระฆัง' },
      },
      {
        at: 'bell',
        lines: [
          { who: 'pong', en: 'There, tied tight. You ring it. Pull, and let go…', th: 'ผูกแน่นแล้ว คุณตีเลย ดึง แล้วปล่อย…' },
          { who: 'memory', en: 'DONG… The sound rolls down the mountain, and the mist begins to move.', th: 'หง่าง… เสียงระฆังก้องลงไปทั้งภูเขา แล้วหมอกก็เริ่มเคลื่อนตัว' },
          { who: 'thong', en: 'Look! The mist is lifting! You can see all of Sanuk Lands from here: the dock, the market, the garden, the beach!', th: 'ดูสิ! หมอกจางไปแล้ว! จากตรงนี้มองเห็นสนุกแลนด์ทั้งหมดเลย ท่าเรือ ตลาด สวน ชายหาด!' },
          { who: 'pong', en: 'The wat feels awake again. Thank you, my friend.', th: 'วัดเหมือนตื่นขึ้นมาอีกครั้ง ขอบคุณนะเพื่อน' },
        ],
        word: { th: 'วัด', rom: 'wát', en: 'temple' },
        next: null,
      },
    ],
    memory: {
      scene: 'memory5',
      lines: [
        { who: 'memory', en: 'Long ago, on a misty morning, the Captain and Ada climbed to the bell together for the last time.', th: 'นานมาแล้ว ในเช้าที่มีหมอก กัปตันกับเอด้าปีนขึ้นมาที่ระฆังด้วยกันเป็นครั้งสุดท้าย' },
        { who: 'captain', en: 'This is my last trip, Ada. My eyes are old now. I want you to have my compass.', th: 'นี่เป็นการเดินทางครั้งสุดท้ายของผมแล้ว เอด้า ตาผมแก่แล้ว ผมอยากให้คุณเก็บเข็มทิศของผมไว้' },
        { who: 'captain', en: 'Keep the map bright. Teach the words to everyone who comes.', th: 'ช่วยดูแลให้แผนที่สว่างอยู่เสมอนะ สอนคำต่างๆ ให้ทุกคนที่มาที่นี่' },
        { who: 'ada', en: 'I will. And when the bell rings, I’ll think of you.', th: 'ฉันสัญญา และทุกครั้งที่ระฆังดัง ฉันจะคิดถึงคุณ' },
        { who: 'memory', en: 'On Ada’s shoulder, a young myna bird listened to every word, in both languages.', th: 'บนไหล่ของเอด้า นกขุนทองตัวน้อยฟังทุกคำ ทั้งสองภาษา' },
      ],
    },
    outro: { who: 'thong', en: 'Misty Mountain is back on the map. That young bird was me, you know. I remember that morning. Thank you for ringing the bell again.', th: 'ดอยหมอกกลับมาอยู่บนแผนที่แล้ว รู้ไหม นกตัวน้อยตัวนั้นก็คือฉันเอง ฉันจำเช้าวันนั้นได้ ขอบคุณที่ทำให้ระฆังดังอีกครั้งนะ' },
  },
];
