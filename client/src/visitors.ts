// Surprise visitors: a lost traveller shows up somewhere in town and asks the way,
// in the language you are learning. Pick the right directions to help them.
// Wrong answers are a little silly on purpose.

export interface Choice {
  th: string;
  rom: string;
  en: string;
  ok: boolean;
}
export interface Visitor {
  th: string; // the question ("ครับ / ค่ะ" follows the visitor's voice)
  rom: string;
  en: string;
  choices: Choice[];
}

export const VISITORS: Visitor[] = [
  {
    th: 'ขอโทษครับ / ค่ะ ศาลาน้ำชาอยู่ที่ไหนครับ / คะ',
    rom: 'kǒr-tôht kráp / kâ, sǎa-laa náam-chaa yùu tîi-nǎi kráp / ká',
    en: 'Excuse me, where is the tea sala?',
    choices: [
      { th: 'อยู่ข้างซอยบ้านโคมไฟ', rom: 'yùu kâang soi bâan kohm-fai', en: "It's next to the Lantern Houses.", ok: true },
      { th: 'อยู่ใต้น้ำ', rom: 'yùu dtâi náam', en: "It's under the water.", ok: false },
      { th: 'อยู่บนหลังคา', rom: 'yùu bon lǎng-kaa', en: "It's on the roof.", ok: false },
    ],
  },
  {
    th: 'ขอโทษครับ / ค่ะ ร้านราเมนอยู่ที่ไหนครับ / คะ',
    rom: 'kǒr-tôht kráp / kâ, ráan raa-men yùu tîi-nǎi kráp / ká',
    en: 'Excuse me, where is the ramen stall?',
    choices: [
      { th: 'อยู่บนต้นไม้', rom: 'yùu bon dtôn-máai', en: "It's up in a tree.", ok: false },
      { th: 'อยู่ริมคลอง ฝั่งตะวันออก', rom: 'yùu rim klong, fàng dtà-wan-òk', en: "It's by the canal, on the east side.", ok: true },
      { th: 'อยู่ในห้องสมุด', rom: 'yùu nai hông-sà-mùt', en: "It's in the library.", ok: false },
    ],
  },
  {
    th: 'ขอโทษครับ / ค่ะ ศาลาหมากรุกอยู่ที่ไหนครับ / คะ',
    rom: 'kǒr-tôht kráp / kâ, sǎa-laa màak-rúk yùu tîi-nǎi kráp / ká',
    en: 'Excuse me, where is the chess pavilion?',
    choices: [
      { th: 'อยู่บนเรือ', rom: 'yùu bon rʉa', en: "It's on a boat.", ok: false },
      { th: 'อยู่ในร้านราเมน', rom: 'yùu nai ráan raa-men', en: "It's inside the ramen stall.", ok: false },
      { th: 'อยู่ข้างศาลาบอร์ดเกม', rom: 'yùu kâang sǎa-laa bɔ̀ɔt-geem', en: "It's next to the Board Game Sala.", ok: true },
    ],
  },
  {
    th: 'ขอโทษครับ / ค่ะ ห้องสมุดอยู่ที่ไหนครับ / คะ',
    rom: 'kǒr-tôht kráp / kâ, hông-sà-mùt yùu tîi-nǎi kráp / ká',
    en: 'Excuse me, where is the library?',
    choices: [
      { th: 'อยู่ในซอยบ้านโคมไฟ', rom: 'yùu nai soi bâan kohm-fai', en: "It's in the Lantern Houses lane.", ok: true },
      { th: 'อยู่ในหม้อก๋วยเตี๋ยว', rom: 'yùu nai môr gǔay-dtǐao', en: "It's in a noodle pot.", ok: false },
      { th: 'อยู่บนดวงจันทร์', rom: 'yùu bon duang-jan', en: "It's on the moon.", ok: false },
    ],
  },
  {
    th: 'ขอโทษครับ / ค่ะ ต้นไม้ศักดิ์สิทธิ์อยู่ที่ไหนครับ / คะ',
    rom: 'kǒr-tôht kráp / kâ, dtôn-máai sàk-sìt yùu tîi-nǎi kráp / ká',
    en: 'Excuse me, where is the Spirit Tree?',
    choices: [
      { th: 'อยู่กลางเมือง', rom: 'yùu glaang mʉang', en: "It's in the middle of town.", ok: true },
      { th: 'อยู่ในกระเป๋าฉัน', rom: 'yùu nai grà-bpǎo chǎn', en: "It's in my bag.", ok: false },
      { th: 'อยู่ในตู้เย็น', rom: 'yùu nai dtûu-yen', en: "It's in the fridge.", ok: false },
    ],
  },
  {
    th: 'ขอโทษครับ / ค่ะ ตลาดกลางคืนอยู่ที่ไหนครับ / คะ',
    rom: 'kǒr-tôht kráp / kâ, dtà-làat glaang-kʉʉn yùu tîi-nǎi kráp / ká',
    en: 'Excuse me, where is the night market?',
    choices: [
      { th: 'อยู่บนภูเขา', rom: 'yùu bon puu-kǎo', en: "It's on a mountain.", ok: false },
      { th: 'อยู่ริมถนนใหญ่ ทางขวาของลานต้นไม้', rom: 'yùu rim tà-nǒn yài, taang kwǎa kǒng laan dtôn-máai', en: "It's on the main street, right of the tree plaza.", ok: true },
      { th: 'อยู่ใต้เตียง', rom: 'yùu dtâi dtiang', en: "It's under the bed.", ok: false },
    ],
  },
];

/** What the traveller says when you help them. */
export const VISITOR_THANKS = { th: 'ขอบคุณมากครับ / ค่ะ! ใจดีจัง', rom: 'kòp-kun mâak kráp / kâ! jai-dii jang', en: "Thank you so much! You're so kind." };

/** Open spots near the paths where a traveller may appear (tiles). */
export const VISITOR_SPOTS: [number, number][] = [
  [28, 25],
  [36, 16],
  [20, 21],
  [44, 23],
  [31, 12],
  [12, 22],
  [58, 21],
  [40, 33],
];
