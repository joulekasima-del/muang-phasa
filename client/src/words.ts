// Vocabulary world: every district has a handful of words, each one a real thing you
// can see there (the lantern, the boat, the auntie at the tea counter). Tap it → hear
// it → it goes into your passport's Word Book. Collect enough to open the next district.
//
// Words are tied to objects by kind ("the 1st lantern in the plaza"), not coordinates,
// so they follow the objects when the town is rebuilt.

import { bus } from './app';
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
export const DISTRICTS: ZoneId[] = ['study', 'gateway', 'plaza', 'market', 'garden', 'thaigarden', 'beach', 'mountain', 'tea', 'houses', 'chess', 'ramen', 'canal'];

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
    w('plaza', 'lamp', 'โคมไฟ', 'kohm-fai', 'lamp', '🏮', { on: 'lantern' }),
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
  study: [
    w('study', 'school', 'โรงเรียน', 'rohng-rian', 'school', '🏫', { on: 'studycenter' }),
    w('study', 'teacher', 'ครู', 'kruu', 'teacher', '🧑‍🏫', { npc: 'ploy' }),
    w('study', 'learn', 'เรียน', 'rian', 'to study', '📚', { on: 'reception' }),
  ],
};

export const allWords = () => Object.values(WORDS).flat() as Word[];
export const wordById = (id: string) => allWords().find((x) => x.id === id);

// ---------- progress ----------

const KEY = 'mp.words';
interface State {
  got: string[];
  /** Districts open so far. Missing = an older player: the whole town is open. */
  open?: ZoneId[];
  /** Districts whose arrival scene was shown. */
  met?: ZoneId[];
}
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (s && Array.isArray(s.got)) return s;
  } catch {
    /* blocked storage */
  }
  return { got: [] };
}
let st = load();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(st));
  } catch {
    /* blocked storage */
  }
};

/** A brand-new player starts the tour: only the Sky Ferry dock and the plaza are open. */
export function startTour() {
  st = { got: st.got, open: ['study', 'gateway', 'plaza'], met: [] }; // the Study Center is open from day one
  save();
}
export const touring = () => !!st.open && st.open.length < DISTRICTS.length;
export const districtOf = (z: ZoneId | null) => (z ? (DISTRICT_OF[z] ?? z) : null);
export function isOpen(z: ZoneId | null) {
  const d = districtOf(z);
  return !d || !st.open || !DISTRICTS.includes(d) || st.open.includes(d);
}
export const openDistricts = () => st.open ?? DISTRICTS;
export const newestDistrict = () => (st.open ? st.open[st.open.length - 1] : null);
export const nextDistrict = () => (st.open ? (DISTRICTS.find((d) => !st.open!.includes(d)) ?? null) : null);

export const hasWord = (id: string) => st.got.includes(id);
export const wordCount = () => st.got.length;
export function districtWords(z: ZoneId) {
  const list = WORDS[z] ?? [];
  const got = list.filter((x) => st.got.includes(x.id)).length;
  return { list, got, total: list.length, done: list.length > 0 && got >= list.length };
}

/** First time in a district? (for its little arrival scene) */
export function firstVisit(z: ZoneId) {
  if (!st.open || st.met?.includes(z)) return false;
  st.met = [...(st.met ?? []), z];
  save();
  return true;
}

/** Collects a word. May open the next district and finish a district's stamp. */
export function collectWord(id: string) {
  if (st.got.includes(id)) return;
  st.got.push(id);
  const z = id.split('.')[0] as ZoneId;
  save();
  const p = districtWords(z);
  bus.emit('word', { id, zone: z, ...p });
  if (p.done) bus.emit('districtDone', z);
  const newest = newestDistrict();
  const next = nextDistrict();
  if (newest && next && z === newest && p.got >= Math.min(TO_OPEN, p.total)) {
    st.open!.push(next);
    save();
    bus.emit('districtOpen', next);
  }
}
