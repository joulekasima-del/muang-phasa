// The words a Buddy Trial is made of: numbers, lunch orders, rush-hour directions and each level's
// last word. Kept apart from trial.ts (which needs the browser) so scripts/audio-list.ts can record them.

export interface Word {
  th: string;
  rom: string; // how to say it: the Thai in Latin letters, or (for English phrases) the English in Thai letters
  en: string;
  cue?: string;
  kar?: string; // the English in Thai letters, when rom is the Thai's
}

export const NUMBERS: Word[] = [
  ['หนึ่ง', 'nùeng', 'one', 'วัน'],
  ['สอง', 'sǒong', 'two', 'ทู'],
  ['สาม', 'sǎam', 'three', 'ทรี'],
  ['สี่', 'sìi', 'four', 'โฟร์'],
  ['ห้า', 'hâa', 'five', 'ไฟ{ฟ}'],
  ['หก', 'hòk', 'six', 'ซิก{ซ}'],
  ['เจ็ด', 'jèt', 'seven', 'เซเวิน'],
  ['แปด', 'bpàet', 'eight', 'เอท'],
  ['เก้า', 'gâo', 'nine', 'ไน{น}'],
  ['สิบ', 'sìp', 'ten', 'เท็น'],
].map(([th, rom, en, kar], i) => ({ th, rom, en, kar, cue: `${i + 1} ⚡` }));

/** Level 1's relay: the lunch orders. Each is said in the language the speaker learns. */
export const ORDERS_TH: Word[] = [
  { th: 'ขอผัดไทยหนึ่งจาน ไม่เผ็ดครับ / ค่ะ', rom: 'khǒr phàt-thai nùeng jaan, mâi phèt khráp / khâ', en: 'One pad thai, not spicy', cue: '🍜🚫🌶️' },
  { th: 'ขอส้มตำหนึ่งจาน เผ็ดนิดหน่อยครับ / ค่ะ', rom: 'khǒr sôm-dtam nùeng jaan, phèt nít-nòi khráp / khâ', en: 'One som tam, a little spicy', cue: '🥗🌶️' },
  { th: 'ขอข้าวเหนียวสองห่อครับ / ค่ะ', rom: 'khǒr khâao-nǐao sǒong hòr khráp / khâ', en: 'Two sticky rice', cue: '🍚🍚' },
];
export const ORDERS_EN: Word[] = [
  { en: "I'd like fish fried rice, please.", rom: 'อาย{ด} ไล{ค} ฟิช ฟราย{ด} ไร{ซ} พลี{ส}', th: 'ขอข้าวผัดปลาหน่อย', cue: '🐟🍚' },
  { en: "I'd like an orange juice, please.", rom: 'อาย{ด} ไล{ค} แอน ออเรน{จ} จู{ซ} พลี{ส}', th: 'ขอน้ำส้มหนึ่งแก้ว', cue: '🍊🥤' },
  { en: 'How much is it?', rom: 'ฮาว มัช อิ{ซ} อิท', th: 'เท่าไหร่', cue: '💰❓' },
];

/** Level 2's relay: Rush Hour at the tuk-tuk stand, directions and times. The first three are played. */
export const RUSH_TH: Word[] = [
  { th: 'เลี้ยวซ้ายที่วัดครับ / ค่ะ', rom: 'líao sáai thîi wát khráp / khâ', en: 'Turn left at the temple', cue: '⬅️🛕' },
  { th: 'จอดตรงนี้ครับ / ค่ะ', rom: 'jòt dtrong-níi khráp / khâ', en: 'Stop here', cue: '🛑' },
  { th: 'หนึ่งทุ่มครับ / ค่ะ', rom: 'nùeng thûm khráp / khâ', en: 'Seven in the evening', cue: '🕖🌙' },
  { th: 'ตรงไปครับ / ค่ะ', rom: 'dtrong bpai khráp / khâ', en: 'Go straight', cue: '⬆️' },
  { th: 'เลี้ยวขวาที่สะพานครับ / ค่ะ', rom: 'líao khwǎa thîi sà-phaan khráp / khâ', en: 'Turn right at the bridge', cue: '➡️🌉' },
  { th: 'เจ็ดโมงเช้าครับ / ค่ะ', rom: 'jèt moong cháao khráp / khâ', en: 'Seven in the morning', cue: '🕖🌅' },
];
export const RUSH_EN: Word[] = [
  { en: 'Turn left at the temple.', rom: 'เทิร์น เลฟ{ท} แอท เดอะ เทมเปิ้ล', th: 'เลี้ยวซ้ายที่วัด', cue: '⬅️🛕' },
  { en: 'Stop here, please.', rom: 'สต็อป เฮียร์ พลี{ส}', th: 'จอดตรงนี้', cue: '🛑' },
  { en: 'It’s half past three.', rom: 'อิท{ส} ฮา{ฟ} พาส{ท} ธรี', th: 'สามโมงครึ่ง', cue: '🕞' },
  { en: 'Go straight.', rom: 'โก สเตรท', th: 'ตรงไป', cue: '⬆️' },
  { en: 'Turn right at the bridge.', rom: 'เทิร์น ไร{ท} แอท เดอะ บริด{จ}', th: 'เลี้ยวขวาที่สะพาน', cue: '➡️🌉' },
  { en: 'It’s ten to four.', rom: 'อิท{ส} เท็น ทู โฟร์', th: 'อีกสิบนาทีสี่โมง', cue: '⏰' },
];

/** Level 3's relay: the temple's story, told in order with the four stepping stones. The first three are played. */
export const STORY_TH: Word[] = [
  { th: 'ตอนแรก', rom: 'dtorn-râek', en: 'At first', cue: '1️⃣👻😄' },
  { th: 'แล้วก็', rom: 'láew gôr', en: 'And then', cue: '2️⃣🐉' },
  { th: 'อยู่ดีๆ ก็…', rom: 'yùu dii-dii gôr…', en: 'Suddenly…', cue: '3️⃣⚡' },
  { th: 'ในที่สุด', rom: 'nai thîi-sùt', en: 'In the end', cue: '4️⃣🔔' },
  { th: 'เมื่อคืนนี้', rom: 'mûea-khuen-níi', en: 'Last night', cue: '🌙' },
  { th: 'กำลังเดินอยู่', rom: 'gam-lang dern yùu', en: 'was walking', cue: '🚶…' },
];
export const STORY_EN: Word[] = [
  { en: 'At first…', rom: 'แอท เฟิร์ส{ท}', th: 'ตอนแรก', cue: '1️⃣👻😄' },
  { en: 'Then…', rom: 'เดน', th: 'แล้วก็', cue: '2️⃣🐉' },
  { en: 'Suddenly…', rom: 'ซัดเดินลี่', th: 'อยู่ดีๆ ก็', cue: '3️⃣⚡' },
  { en: 'In the end…', rom: 'อิน ดิ เอน{ด}', th: 'ในที่สุด', cue: '4️⃣🔔' },
  { en: 'Last night…', rom: 'ลาส{ท} ไน{ท}', th: 'เมื่อคืนนี้', cue: '🌙' },
  { en: 'I was walking…', rom: 'ไอ วอ{ซ} วอคกิ้ง', th: 'กำลังเดินอยู่', cue: '🚶…' },
];

/** Level 4's relay: the idioms of the island, one from each mission. The first three are played. */
export const IDIOMS_TH: Word[] = [
  { th: 'ใจเย็นๆ', rom: 'jai-yen-yen', en: 'Calm down', cue: '❄️❤️' },
  { th: 'ก็ดีนะ แต่ว่า…', rom: 'gôr dii ná, dtàe wâa…', en: 'That’s good, but…', cue: '👍…' },
  { th: 'อะไรเอ่ย', rom: 'à-rai òei', en: 'What is it? (a riddle)', cue: '❓🍌' },
  { th: 'น้ำขึ้นให้รีบตัก', rom: 'nám khûen hâi rîip dtàk', en: 'Make hay while the sun shines', cue: '🌊🪣' },
  { th: 'ขอขอบพระคุณ', rom: 'khǒr-khòop-phrá-khun', en: 'Thank you very much (formal)', cue: '🙏🎩' },
  { th: 'ชาติหน้าตอนบ่ายๆ', rom: 'châat nâa dtorn bàai-bàai', en: 'When pigs fly', cue: '🐷🪽' },
];
export const IDIOMS_EN: Word[] = [
  { en: 'Keep your hair on!', rom: 'คี{พ} ยัวร์ แฮร์ ออน', th: 'ใจเย็นๆ', cue: '❄️❤️' },
  { en: 'That’s a lovely idea, but…', rom: 'แด{ท}{ส} อะ ลัฟลี่ ไอเดีย บั{ท}', th: 'ดีนะ แต่ว่า…', cue: '👍…' },
  { en: 'What has…?', rom: 'วอท แฮ{ซ}', th: 'อะไรเอ่ยมี…', cue: '❓🎹' },
  { en: 'It’s a piece of cake.', rom: 'อิท{ส} อะ พี{ซ} อ็อ{ฟ} เค{ก}', th: 'ง่ายมาก หมูๆ', cue: '🍰' },
  { en: 'Ladies and gentlemen', rom: 'เลดี้{ซ} แอน{ด} เจนเทิ{ล}เมน', th: 'ท่านผู้มีเกียรติทุกท่าน', cue: '🎩' },
  { en: 'When pigs fly!', rom: 'เวน พิ{ก}{ซ} ฟลาย', th: 'ชาติหน้าตอนบ่ายๆ', cue: '🐷🪽' },
];

export const FINALES: Record<'en' | 'th', Word>[] = [
  {
        en: { th: 'ขอบคุณครับ / ค่ะ', rom: 'khòop-khun khráp / khâ', en: 'Thank you!' },
        th: { en: 'Thank you!', rom: 'แธง{ค} ยู', th: 'ขอบคุณ' },
  },
  {
        en: { th: 'ไปเที่ยวกัน!', rom: 'bpai thîao gan!', en: "Let's go out!" },
        th: { en: "Let's go out!", rom: 'เล็ท{ส} โก เอา{ท}', th: 'ไปเที่ยวกัน' },
  },
  {
        en: { th: 'ห้านาที!', rom: 'hâa naa-thii!', en: 'Five minutes!' },
        th: { en: 'Five minutes!', rom: 'ไฟ{ฟ} มินิท{ส}', th: 'ห้านาที' },
  },
  {
        en: { th: 'ไม่เป็นไรครับ / ค่ะ', rom: 'mâi bpen rai khráp / khâ', en: "It's OK." },
        th: { en: "It's OK.", rom: 'อิท{ส} โอเค', th: 'ไม่เป็นไร' },
  },
  {
        en: { th: 'ไปด้วยกันครับ / ค่ะ', rom: 'bpai dûai gan khráp / khâ', en: "Let's go together!" },
        th: { en: 'Of course! Come with us.', rom: 'ออฟ คอร์{ส} คัม วิ{ธ} อัส', th: 'ได้สิ ไปด้วยกัน' },
  },
];
