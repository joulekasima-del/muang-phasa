// The town's vocabulary as plain data (no browser code), so scripts/ can read it too.
// Progress and the tour live in words.ts.

import type { ZoneId } from './map';

export interface Word {
  id: string; // "plaza.tree"
  th: string;
  rom: string;
  en: string;
  icon: string;
  /** Where it is: on a decoration of this kind (nth in the district), at an NPC, or at a table. */
  on?: string;
  nth?: number;
  npc?: string;
  table?: string;
  /** Sold by a shopkeeper: shown when you talk to them (no ✨ of its own). */
  vendor?: string;
}

/** The districts in the order they open (the dock and the plaza are open from the start). */
export const DISTRICTS: ZoneId[] = ['study', 'gateway', 'plaza', 'market', 'garden', 'thaigarden', 'beach', 'mountain', 'muaythai', 'tea', 'houses', 'chess', 'ramen', 'canal'];

/** Rooms and halls belong to the district their door is in. */
export const DISTRICT_OF: Partial<Record<ZoneId, ZoneId>> = {
  studylobby: 'study',
  classA: 'study',
  classB: 'study',
  priv1: 'study',
  priv2: 'study',
  priv3: 'study',
  priv4: 'study',
  // (the regions are their own districts)
  boardgames: 'chess',
  karaoke: 'houses',
  lounge: 'houses',
  arcade: 'houses',
  inn: 'gateway', // your room at the inn is open from the start
  cinema: 'houses',
};

/** Words needed in the newest district to open the next one. */
export const TO_OPEN = 4;

const w = (z: string, key: string, th: string, rom: string, en: string, icon: string, where: Partial<Word>): Word => ({ id: `${z}.${key}`, th, rom, en, icon, ...where });

export const WORDS: Partial<Record<ZoneId, Word[]>> = {
  gateway: [
    w('gateway', 'airship', 'เรือเหาะ', 'ruea-hò', 'airship', '🎈', { on: 'skyship' }),
    w('gateway', 'welcome', 'ยินดีต้อนรับ', 'yin-dii dtôn-ráp', 'welcome', '👋', { on: 'welcomearch' }),
    w('gateway', 'dock', 'ท่าเรือ', 'tâa ruea', 'pier', '⚓', { on: 'pot' }),
  ],
  plaza: [
    w('plaza', 'tree', 'ต้นไม้', 'dtôn-máai', 'tree', '🌳', { on: 'spirit' }),
    w('plaza', 'lamp', 'โคมไฟ', 'kohm-fai', 'lamp', '🏮', { on: 'lampstand' }),
    w('plaza', 'shop', 'ร้านค้า', 'ráan-káa', 'shop', '🛍️', { on: 'shopstall' }),
    w('plaza', 'sign', 'ป้าย', 'bpâai', 'sign', '🪧', { on: 'sign' }),
    w('plaza', 'seller', 'แม่ค้า', 'mâe-káa', 'seller (woman)', '👩', { npc: 'fah' }),
  ],
  market: [
    w('market', 'pork', 'หมูปิ้ง', 'mǔu bpîng', 'grilled pork', '🍢', { on: 'nightstall_moo' }),
    w('market', 'roti', 'โรตี', 'roh-dtii', 'roti', '🥞', { on: 'nightstall_roti' }),
    w('market', 'price', 'ราคา', 'raa-kaa', 'price', '🏷️', { on: 'sign' }),
    w('market', 'light', 'ไฟ', 'fai', 'light', '💡', { on: 'stringlights' }),
    w('market', 'gate', 'ประตูเมือง', 'bprà-dtuu mueang', 'town gate', '🏯', { on: 'towngate' }),
    w('market', 'seller', 'พ่อค้า', 'pôr-káa', 'seller (man)', '👨', { npc: 'chai' }),
    w('market', 'yummy', 'อร่อย', 'à-ròi', 'delicious', '😋', { npc: 'jit' }),
    // the shopkeepers' things (shown when you talk to them)
    w('market', 'chayen', 'ชาเย็น', 'chaa-yen', 'Thai iced tea', '🧋', { vendor: 'pim' }),
    w('market', 'ice', 'น้ำแข็ง', 'náam-kǎeng', 'ice', '🧊', { vendor: 'pim' }),
    w('market', 'sweet', 'หวาน', 'wǎan', 'sweet', '🍬', { vendor: 'pim' }),
    w('market', 'rice', 'ข้าว', 'kâao', 'rice', '🍚', { vendor: 'daeng' }),
    w('market', 'curry', 'แกง', 'gaeng', 'curry', '🍛', { vendor: 'daeng' }),
    w('market', 'spicy', 'เผ็ด', 'pèt', 'spicy', '🌶️', { vendor: 'daeng' }),
    w('market', 'shirt', 'เสื้อ', 'sûea', 'shirt', '👕', { vendor: 'wan' }),
    w('market', 'trousers', 'กางเกง', 'gaang-geng', 'trousers', '👖', { vendor: 'wan' }),
    w('market', 'colour', 'สี', 'sǐi', 'colour', '🎨', { vendor: 'wan' }),
    w('market', 'garland', 'พวงมาลัย', 'puang-maa-lai', 'garland', '💮', { vendor: 'dao' }),
    w('market', 'jasmine', 'ดอกมะลิ', 'dòk má-lí', 'jasmine', '🌼', { vendor: 'dao' }),
    w('market', 'fragrant', 'หอม', 'hǒrm', 'fragrant', '👃', { vendor: 'dao' }),
    w('market', 'somtam', 'ส้มตำ', 'sôm-dtam', 'papaya salad', '🥗', { vendor: 'boon' }),
    w('market', 'papaya', 'มะละกอ', 'má-lá-gor', 'papaya', '🍈', { vendor: 'boon' }),
    w('market', 'lime', 'มะนาว', 'má-naao', 'lime', '🍋', { vendor: 'boon' }),
    w('market', 'mango', 'มะม่วง', 'má-mûang', 'mango', '🥭', { vendor: 'yai' }),
    w('market', 'watermelon', 'แตงโม', 'dtaeng-moh', 'watermelon', '🍉', { vendor: 'yai' }),
    w('market', 'mangosteen', 'มังคุด', 'mang-kút', 'mangosteen', '🟣', { vendor: 'yai' }),
    w('market', 'motorbike', 'มอเตอร์ไซค์', 'mor-dter-sai', 'motorbike', '🛵', { vendor: 'lek' }),
    w('market', 'helmet', 'หมวกกันน็อก', 'mùak gan-nók', 'helmet', '⛑️', { vendor: 'lek' }),
    w('market', 'go', 'ไป', 'bpai', 'to go', '➡️', { vendor: 'lek' }),
  ],
  tea: [
    w('tea', 'tea', 'ชา', 'chaa', 'tea', '🍵', { on: 'teacounter' }),
    w('tea', 'sala', 'ศาลา', 'sǎa-laa', 'pavilion', '🛖', { on: 'roof' }),
    w('tea', 'pot', 'กระถาง', 'grà-tǎang', 'flowerpot', '🪴', { on: 'pot' }),
    w('tea', 'table', 'โต๊ะ', 'dtó', 'table', '🪑', { table: 'tea-1' }),
    w('tea', 'auntie', 'ป้า', 'bpâa', 'auntie', '👵', { npc: 'noi' }),
  ],
  garden: [
    w('garden', 'bush', 'พุ่มไม้', 'pûm-máai', 'bush', '🌿', { on: 'bush' }),
    w('garden', 'chedi', 'เจดีย์', 'jee-dii', 'stupa', '🛕', { on: 'chedi' }),
    w('garden', 'pond', 'สระน้ำ', 'sà náam', 'pond', '💧', { on: 'lotus' }),
    w('garden', 'gardener', 'ชาวสวน', 'chaao sǔan', 'gardener', '👩‍🌾', { npc: 'som' }),
    w('garden', 'chair', 'เก้าอี้', 'gâo-îi', 'chair', '🪑', { table: 'garden-1' }),
  ],
  houses: [
    w('houses', 'house', 'บ้าน', 'bâan', 'house', '🏠', { on: 'house0' }),
    w('houses', 'door', 'ประตู', 'bprà-dtuu', 'door', '🚪', { on: 'house1' }),
    w('houses', 'window', 'หน้าต่าง', 'nâa-dtàang', 'window', '🪟', { on: 'house2' }),
    w('houses', 'song', 'เพลง', 'pleng', 'song', '🎤', { on: 'sign' }),
  ],
  chess: [
    w('chess', 'game', 'เกม', 'geem', 'game', '🎲', { on: 'sign' }),
    w('chess', 'chess', 'หมากรุก', 'màak-rúk', 'chess', '♟️', { on: 'gamehall' }),
    w('chess', 'friend', 'เพื่อน', 'pûean', 'friend', '🤝', { table: 'chess-1' }),
    w('chess', 'win', 'ชนะ', 'chá-ná', 'to win', '🏆', { table: 'chess-2' }),
  ],
  ramen: [
    w('ramen', 'noodles', 'ราเมน', 'raa-men', 'ramen', '🍜', { on: 'ramencart' }),
    w('ramen', 'chef', 'เชฟ', 'chéf', 'chef', '👨‍🍳', { npc: 'ken' }),
    w('ramen', 'chopsticks', 'ตะเกียบ', 'dtà-gìap', 'chopsticks', '🥢', { table: 'ramen-1' }),
    w('ramen', 'bowl', 'ชาม', 'chaam', 'bowl', '🥣', { table: 'ramen-2' }),
  ],
  canal: [
    w('canal', 'boat', 'เรือ', 'ruea', 'boat', '🛶', { on: 'boat' }),
    w('canal', 'lotus', 'ดอกบัว', 'dòk bua', 'lotus', '🪷', { on: 'lotus' }),
    w('canal', 'fruit', 'ผลไม้', 'pǒn-lá-máai', 'fruit', '🍎', { on: 'fruitbasket' }),
    w('canal', 'canal', 'คลอง', 'klong', 'canal', '〰️', { npc: 'lamai' }),
    w('canal', 'noodles', 'ก๋วยเตี๋ยว', 'gǔay-dtǐao', 'noodles', '🍜', { vendor: 'nok' }),
    w('canal', 'soup', 'น้ำซุป', 'náam súp', 'soup', '🍲', { vendor: 'nok' }),
    w('canal', 'hot', 'ร้อน', 'rón', 'hot', '🔥', { vendor: 'nok' }),
  ],
  thaigarden: [
    w('thaigarden', 'chilli', 'พริก', 'prík', 'chilli', '🌶️', { on: 'crop_chilli' }),
    w('thaigarden', 'basil', 'กะเพรา', 'gà-prao', 'holy basil', '🌿', { on: 'crop_basil' }),
    w('thaigarden', 'lemongrass', 'ตะไคร้', 'dtà-krái', 'lemongrass', '🌾', { on: 'crop_lemongrass' }),
    w('thaigarden', 'eggplant', 'มะเขือ', 'má-kǔea', 'eggplant', '🍆', { on: 'crop_eggplant' }),
    w('thaigarden', 'coriander', 'ผักชี', 'pàk-chii', 'coriander', '🌱', { on: 'crop_coriander' }),
    w('thaigarden', 'galangal', 'ข่า', 'kàa', 'galangal', '🫚', { on: 'crop_galangal' }),
    w('thaigarden', 'pumpkin', 'ฟักทอง', 'fák-tong', 'pumpkin', '🎃', { on: 'crop_pumpkin' }),
    w('thaigarden', 'morningglory', 'ผักบุ้ง', 'pàk-bûng', 'morning glory', '🥬', { on: 'crop_morningglory' }),
    w('thaigarden', 'mangotree', 'ต้นมะม่วง', 'dtôn má-mûang', 'mango tree', '🌳', { on: 'tree_mango' }),
    w('thaigarden', 'banana', 'กล้วย', 'glûay', 'banana', '🍌', { on: 'tree_banana' }),
    w('thaigarden', 'papayatree', 'ต้นมะละกอ', 'dtôn má-lá-gor', 'papaya tree', '🌴', { on: 'tree_papaya' }),
    w('thaigarden', 'limetree', 'ต้นมะนาว', 'dtôn má-naao', 'lime tree', '🍋', { on: 'tree_lime' }),
    w('thaigarden', 'coconut', 'มะพร้าว', 'má-práao', 'coconut', '🥥', { on: 'palm' }),
    w('thaigarden', 'well', 'บ่อน้ำ', 'bòr náam', 'well', '🪣', { on: 'well' }),
  ],
  beach: [
    w('beach', 'sea', 'ทะเล', 'tá-lee', 'sea', '🌊', { on: 'pierpost' }),
    w('beach', 'sand', 'ทราย', 'saai', 'sand', '🏖️', { on: 'umbrella' }),
    w('beach', 'shell', 'เปลือกหอย', 'bplùeak hǒi', 'shell', '🐚', { on: 'shell' }),
    w('beach', 'crab', 'ปู', 'bpuu', 'crab', '🦀', { on: 'crab' }),
    w('beach', 'starfish', 'ปลาดาว', 'bplaa daao', 'starfish', '⭐', { on: 'starfish' }),
    w('beach', 'hut', 'กระท่อม', 'grà-tôm', 'hut', '🛖', { on: 'beachhut' }),
    w('beach', 'rock', 'หิน', 'hǐn', 'rock', '🪨', { on: 'rock' }),
    w('beach', 'fish', 'ปลา', 'bplaa', 'fish', '🐟', { on: 'fishsign' }),
    // caught when fishing (no ✨ of their own)
    w('beach', 'shrimp', 'กุ้ง', 'gûng', 'shrimp', '🦐', {}),
    w('beach', 'squid', 'ปลาหมึก', 'bplaa-mùek', 'squid', '🦑', {}),
    w('beach', 'coconutwater', 'น้ำมะพร้าว', 'náam má-práao', 'coconut water', '🥥', { vendor: 'jaeng' }),
    w('beach', 'straw', 'หลอด', 'lòrt', 'straw', '🥤', { vendor: 'jaeng' }),
    w('beach', 'cold', 'เย็น', 'yen', 'cold', '🧊', { vendor: 'jaeng' }),
  ],
  mountain: [
    w('mountain', 'mountain', 'ภูเขา', 'puu-kǎo', 'mountain', '⛰️', { on: 'roadsign' }),
    w('mountain', 'waterfall', 'น้ำตก', 'náam-dtòk', 'waterfall', '💦', { on: 'waterfall' }),
    w('mountain', 'elephant', 'ช้าง', 'cháang', 'elephant', '🐘', { on: 'elephant' }),
    w('mountain', 'monkey', 'ลิง', 'ling', 'monkey', '🐒', { on: 'monkey' }),
    w('mountain', 'hornbill', 'นกเงือก', 'nók ngûeak', 'hornbill', '🐦', { on: 'hornbill' }),
    w('mountain', 'temple', 'วัด', 'wát', 'temple', '🛕', { on: 'wat' }),
    w('mountain', 'forest', 'ป่า', 'bpàa', 'forest', '🌲', { on: 'tree' }),
    w('mountain', 'view', 'วิว', 'wiw', 'view', '🔭', { on: 'binoculars' }),
  ],
  muaythai: [
    w('muaythai', 'muaythai', 'มวยไทย', 'muay thai', 'Thai boxing', '🥊', { on: 'muayring' }),
    w('muaythai', 'bag', 'กระสอบทราย', 'grà-sòrp saai', 'punching bag', '🎯', { on: 'bagframe' }),
    w('muaythai', 'gloves', 'นวม', 'nuam', 'boxing gloves', '🥊', { on: 'gloverack' }),
    w('muaythai', 'drum', 'กลอง', 'glorng', 'drum', '🥁', { on: 'klong' }),
    w('muaythai', 'spirithouse', 'ศาลพระภูมิ', 'sǎan prá-puum', 'spirit house', '🏯', { on: 'sanphra' }),
    w('muaythai', 'village', 'หมู่บ้าน', 'mùu-bâan', 'village', '🏘️', { on: 'stilthouse' }),
    // learned in Kru Chat's lesson (no ✨ of their own; see MOVES in muay.ts)
    w('muaythai', 'punch', 'หมัด', 'màt', 'punch', '👊', {}),
    w('muaythai', 'kick', 'เตะ', 'dtè', 'kick', '🦵', {}),
    w('muaythai', 'knee', 'เข่า', 'kào', 'knee', '🦿', {}),
    w('muaythai', 'elbow', 'ศอก', 'sòrk', 'elbow', '💪', {}),
    w('muaythai', 'teep', 'ถีบ', 'tìip', 'push kick', '🦶', {}),
    w('muaythai', 'guard', 'ตั้งการ์ด', 'dtâng gàat', 'guard up', '🛡️', {}),
  ],
  study: [
    w('study', 'school', 'โรงเรียน', 'rohng-rian', 'school', '🏫', { on: 'studycenter' }),
    w('study', 'teacher', 'ครู', 'kruu', 'teacher', '🧑‍🏫', { npc: 'ploy' }),
    w('study', 'learn', 'เรียน', 'rian', 'to study', '📚', { on: 'reception' }),
  ],
};

export const allWords = () => Object.values(WORDS).flat() as Word[];
export const wordById = (id: string) => allWords().find((x) => x.id === id);

/** Places on the road-trip signs (roadtrip.ts). */
export const ROAD_PLACES: Record<string, { th: string; rom: string; en: string; icon: string }> = {
  sea: { th: 'ทะเล', rom: 'tá-lee', en: 'sea', icon: '🌊' },
  mountain: { th: 'ภูเขา', rom: 'puu-kǎo', en: 'mountain', icon: '⛰️' },
  beach: { th: 'หาดทราย', rom: 'hàat saai', en: 'sandy beach', icon: '🏖️' },
  rice: { th: 'นาข้าว', rom: 'naa kâao', en: 'rice field', icon: '🌾' },
  coconut: { th: 'สวนมะพร้าว', rom: 'sǔan má-práao', en: 'coconut grove', icon: '🌴' },
  forest: { th: 'ป่า', rom: 'bpàa', en: 'forest', icon: '🌲' },
  market: { th: 'ตลาด', rom: 'dtà-làat', en: 'market', icon: '🛍️' },
  waterfall: { th: 'น้ำตก', rom: 'náam-dtòk', en: 'waterfall', icon: '💦' },
  temple: { th: 'วัด', rom: 'wát', en: 'temple', icon: '🛕' },
  village: { th: 'หมู่บ้าน', rom: 'mùu-bâan', en: 'village', icon: '🏘️' },
  boxing: { th: 'มวยไทย', rom: 'muay thai', en: 'Thai boxing', icon: '🥊' },
};

/** What the solo-game hosts say (solo.ts). Auntie Mon speaks in a woman's voice, Ranger Pong a man's. */
export const SOLO_LINES = {
  monAsk: { th: 'ช่วยเก็บผักให้ป้าหน่อยนะ', rom: 'chûay gèp pàk hâi bpâa nòi ná', en: 'Could you pick these for me, dear?', g: 'f' },
  monThanks: { th: 'ขอบใจจ้ะ ผักสวยมาก', rom: 'kòp-jai jâ, pàk sǔay mâak', en: 'Thank you, dear! Lovely vegetables.', g: 'f' },
  pongAsk: { th: 'ช่วยถ่ายรูปพวกนี้ให้หน่อยครับ', rom: 'chûay tàai rûup pûak níi hâi nòi kráp', en: 'Can you take photos of these for me?', g: 'm' },
  pongThanks: { th: 'รูปสวยมากครับ', rom: 'rûup sǔay mâak kráp', en: 'Beautiful photos!', g: 'm' },
} as const;
