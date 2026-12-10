// Treasure hunts (docs/treasure-hunts.md): the data for each level's hunt. Level 0 is
// "The Naga's Doorbell": four golden scales fell off Phaya Naga's doorbell rope when he split
// the land. Each Level 0 mission ends with a clue stop: two halves of a torn map, one from each
// gate, point to a dig spot in town.
//
// Every half exists in both languages: you read your own half in your own language, and
// Khun Thong (or your buddy) reads you the other half. To share your half you say its key word
// in the language you're learning, and the one who speaks it checks it.

type Bi = { en: string; th: string };
/** A phrase in the language you learn (the same shape as the story's lines). */
export interface HuntPhrase {
  learn: string;
  /** English Gate: karaoke. Thai Gate: the English in Thai letters. */
  rom: string;
  /** What it means, in your own language. */
  mean: string;
  /** What happens if you pick it and it's wrong. */
  react?: { en: string; th: string };
}
export interface HuntStop {
  /** The thing in town where you dig (map.ts places it). */
  id: string;
  tile: [number, number];
  piece: Bi;
  icon: string;
  /** Where the spot is, for the map and the tracker. */
  place: Bi;
  /** The English Gate's half and the Thai Gate's half (each in both languages). */
  half: { en: Bi; th: Bi };
  /** The key word of your half, said in the language you're learning, by gate. */
  tell: { en: HuntPhrase[]; th: HuntPhrase[] };
}

export const HUNT_INTRO: Bi = {
  en: 'Four golden scales fell off Phaya Naga’s doorbell rope. Find them all, and the bell can ring again.',
  th: 'เกล็ดทองสี่ชิ้นหลุดจากเชือกกริ่งของพญานาคา หาให้ครบ แล้วกริ่งจะดังได้อีกครั้ง',
};
export const HUNT_TITLE: Bi = { en: 'The Naga’s Doorbell', th: 'กริ่งประตูพญานาคา' };

/** Level 0's stops, in mission order (0.1 → 0.4). The first phrase in `tell` is the right one. */
export const HUNT0: HuntStop[] = [
  {
    id: 'hunt.0',
    tile: [35, 13],
    piece: { en: 'Greeting Scale', th: 'เกล็ดทักทาย' },
    icon: '👋',
    place: { en: 'in front of the Buddy Board', th: 'หน้าบอร์ดหาบัดดี้' },
    half: {
      en: { en: 'Scale one lies where people come to find a friend.', th: 'เกล็ดชิ้นแรกอยู่ที่ที่คนมาหาเพื่อน' },
      th: { en: 'Dig at the stone in front of the Buddy Board.', th: 'ขุดที่แผ่นหินหน้าบอร์ดหาบัดดี้' },
    },
    tell: {
      en: [
        { learn: 'เพื่อน', rom: 'phûean', mean: 'friend' },
        { learn: 'พ่อ', rom: 'phâw', mean: 'father', react: { en: 'พ่อ is “father”. Now Ploy thinks your dad has the scale.', th: 'พ่อ แปลว่า father ตอนนี้พลอยคิดว่าเกล็ดอยู่กับพ่อคุณ' } },
        { learn: 'ฝน', rom: 'fǒn', mean: 'rain', react: { en: 'ฝน is “rain”. Ploy looks up at the sky, puzzled.', th: 'ฝน แปลว่า rain พลอยเงยหน้ามองฟ้า งงเลย' } },
      ],
      th: [
        { learn: 'the Buddy Board', rom: 'เดอะ บัดดี้ บอ{ร์ด}', mean: 'บอร์ดหาบัดดี้' },
        { learn: 'the body board', rom: 'เดอะ บอดี้ บอ{ร์ด}', mean: 'กระดานโต้คลื่น', react: { en: 'A body board? Sam runs off to look for a surfboard.', th: 'กระดานโต้คลื่นเหรอ แซมวิ่งไปหากระดานเซิร์ฟซะแล้ว' } },
        { learn: 'the bread board', rom: 'เดอะ เบร{ด} บอ{ร์ด}', mean: 'เขียงหั่นขนมปัง', react: { en: 'A bread board? Sam checks the roti stall instead.', th: 'เขียงหั่นขนมปังเหรอ แซมไปค้นร้านโรตีแทน' } },
      ],
    },
  },
  {
    id: 'hunt.1',
    tile: [11, 9],
    piece: { en: 'Sound Scale', th: 'เกล็ดเสียง' },
    icon: '🎵',
    place: { en: 'among the flowers in the temple garden', th: 'ในดงดอกไม้ที่สวนวัด' },
    half: {
      en: { en: 'Scale two hides by the flowers in the temple garden.', th: 'เกล็ดชิ้นที่สองซ่อนอยู่ข้างดอกไม้ในสวนวัด' },
      th: { en: 'Listen well: it’s under the flower that sings a high note.', th: 'ฟังให้ดี มันอยู่ใต้ดอกไม้ที่ร้องเสียงสูง' },
    },
    tell: {
      en: [
        { learn: 'ดอกไม้', rom: 'dàwk-máai', mean: 'flower' },
        { learn: 'ม้า', rom: 'máa', mean: 'horse', react: { en: 'ม้า is a horse. A horse in the garden? Uncle Som will not be happy.', th: 'ม้า แปลว่า horse ม้าในสวนเหรอ ลุงส้มไม่ปลื้มแน่' } },
        { learn: 'หมา', rom: 'mǎa', mean: 'dog', react: { en: 'หมา is a dog. Ploy starts looking for a dog that sings.', th: 'หมา แปลว่า dog พลอยเริ่มหาหมาที่ร้องเพลงได้' } },
      ],
      th: [
        { learn: 'flower', rom: 'ฟลาวเวอ{ร์}', mean: 'ดอกไม้' },
        { learn: 'floor', rom: 'ฟลอ{ร์}', mean: 'พื้น', react: { en: 'The floor? Sam starts digging up the garden path.', th: 'พื้นเหรอ แซมเริ่มขุดทางเดินในสวนซะแล้ว' } },
        { learn: 'follow', rom: 'ฟอลโล{ว์}', mean: 'ตาม', react: { en: 'Follow? Sam follows you round in a circle.', th: 'ตามเหรอ แซมเดินตามคุณวนเป็นวงกลม' } },
      ],
    },
  },
  {
    id: 'hunt.2',
    tile: [20, 34],
    piece: { en: 'Number Scale', th: 'เกล็ดตัวเลข' },
    icon: '🥥',
    place: { en: 'under the third palm from the dock', th: 'ใต้ต้นมะพร้าวต้นที่สามจากท่าเรือ' },
    half: {
      en: { en: 'Start at the Sky Ferry Dock and count the coconut palms.', th: 'เริ่มที่ท่าเรือเหาะ แล้วนับต้นมะพร้าว' },
      th: { en: 'The third one. The scale is under its roots.', th: 'ต้นที่สาม เกล็ดอยู่ใต้รากของมัน' },
    },
    tell: {
      en: [
        { learn: 'สาม', rom: 'sǎam', mean: 'three' },
        { learn: 'ห้า', rom: 'hâa', mean: 'five', react: { en: 'ห้า is five. The fifth palm is in the river!', th: 'ห้า แปลว่า five ต้นที่ห้าอยู่ในแม่น้ำนะ!' } },
        { learn: 'สิบ', rom: 'sìp', mean: 'ten', react: { en: 'สิบ is ten. There aren’t even ten palms here.', th: 'สิบ แปลว่า ten ที่นี่มีมะพร้าวไม่ถึงสิบต้นด้วยซ้ำ' } },
      ],
      th: [
        { learn: 'three', rom: 'ธรี', mean: 'สาม' },
        { learn: 'tree', rom: 'ทรี', mean: 'ต้นไม้', react: { en: 'Tree? They’re ALL trees. Bite your tongue for th: three.', th: 'tree เหรอ มันก็ต้นไม้ทุกต้นแหละ กัดลิ้นเบาๆ ตอนพูด th: three' } },
        { learn: 'free', rom: 'ฟรี', mean: 'ฟรี ไม่เสียเงิน', react: { en: 'Free? The scale is free, but you still have to dig!', th: 'ฟรีเหรอ เกล็ดน่ะฟรี แต่ยังต้องขุดอยู่ดี!' } },
      ],
    },
  },
  {
    id: 'hunt.3',
    tile: [33, 18],
    piece: { en: 'Name Scale', th: 'เกล็ดชื่อ' },
    icon: '📛',
    place: { en: 'under the Spirit Tree', th: 'ใต้ต้นไม้ศักดิ์สิทธิ์' },
    half: {
      en: { en: 'The last scale sleeps under the Spirit Tree.', th: 'เกล็ดชิ้นสุดท้ายหลับอยู่ใต้ต้นไม้ศักดิ์สิทธิ์' },
      th: { en: 'Say your own name before you dig, or the tree won’t let you.', th: 'ต้องบอกชื่อตัวเองก่อนขุด ไม่งั้นต้นไม้ไม่ยอม' },
    },
    tell: {
      en: [
        { learn: 'ชื่อ', rom: 'chûe', mean: 'name' },
        { learn: 'ซื้อ', rom: 'súe', mean: 'buy', react: { en: 'ซื้อ is “buy”. The Spirit Tree is not for sale!', th: 'ซื้อ แปลว่า buy ต้นไม้ศักดิ์สิทธิ์ไม่ขายนะ!' } },
        { learn: 'เชื่อ', rom: 'chûea', mean: 'believe', react: { en: 'เชื่อ is “believe”. Nice, but the tree wants your name.', th: 'เชื่อ แปลว่า believe ดีนะ แต่ต้นไม้อยากรู้ชื่อคุณ' } },
      ],
      th: [
        { learn: 'name', rom: 'เน{ม}', mean: 'ชื่อ' },
        { learn: 'same', rom: 'เซ{ม}', mean: 'เหมือนกัน', react: { en: 'Same? Same same, but different!', th: 'same เหรอ เซมเซม บั๊ตดิฟเฟอเรนท์!' } },
        { learn: 'game', rom: 'เก{ม}', mean: 'เกม', react: { en: 'A game? Sam challenges the tree to rock-paper-scissors.', th: 'เกมเหรอ แซมท้าต้นไม้เป่ายิ้งฉุบซะแล้ว' } },
      ],
    },
  },
];

/** The word you say to dig, in the language you're learning. */
export const DIG_WORD: Record<'en' | 'th', HuntPhrase> = {
  en: { learn: 'ขุด', rom: 'khùt', mean: 'dig' },
  th: { learn: 'Dig!', rom: 'ดิ{ก}!', mean: 'ขุด!' },
};

export const huntStop = (id: string) => HUNT0.find((s) => s.id === id) ?? null;
