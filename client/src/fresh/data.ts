// The fresh town (docs/open-town-vision.md): what Ring 1 teaches, for both gates at once.
//
// Every phrase is a PAIR: the Thai and the English say the same thing. A player learning Thai
// sees the Thai (karaoke first, then Thai letters) and reads the English as its meaning; a
// player learning English sees the English (with its Thai-letter reading) and reads the Thai
// as its meaning. So the same lesson teaches both gates, and a buddy is always on your topic.
//
// Karaoke follows the game's system (docs/thai-text.md): a mid, à low, â falling, á high,
// ǎ rising; long vowels doubled. Thai-letter readings of English mark a final sound that must
// be said with { } (thai.ts → enKaraHtml).

export type Track = 'th' | 'en'; // the language being LEARNED: 'th' = learning Thai, 'en' = learning English
export type G = 'm' | 'f';
export type Bi = { en: string; th: string };

export interface Phrase {
  id: string;
  th: string; // Thai (may hold "ครับ / ค่ะ", resolved by the player's voice)
  rom: string; // its karaoke ("khráp / khâ")
  en: string; // English
  kth: string; // English read in Thai letters
}

/** A thing in the town with a name: its sign is fogged until the word is learned. */
export interface Word extends Phrase {
  emoji: string;
}

const p = (id: string, th: string, rom: string, en: string, kth: string): Phrase => ({ id, th, rom, en, kth });
const w = (id: string, emoji: string, th: string, rom: string, en: string, kth: string): Word => ({ id, emoji, th, rom, en, kth });

// ---------- Phrases ----------

export const PHRASES: Record<string, Phrase> = Object.fromEntries(
  [
    p('hello', 'สวัสดีครับ / ค่ะ', 'sà-wàt-dii khráp / khâ', 'Hello!', 'เฮลโล'),
    p('howru', 'สบายดีไหมครับ / คะ', 'sà-baai-dii mǎi khráp / khá', 'How are you?', 'ฮาว อาร์ ยู'),
    p('fine', 'สบายดีครับ / ค่ะ', 'sà-baai-dii khráp / khâ', "I'm fine, thanks.", 'อาย{ม} ไฟ{น} แธง{ค}{ส}'),
    p('thanks', 'ขอบคุณครับ / ค่ะ', 'khòop-khun khráp / khâ', 'Thank you!', 'แธง{ค} ยู'),
    p('welcome', 'ไม่เป็นไรครับ / ค่ะ', 'mâi bpen rai khráp / khâ', "You're welcome.", 'ยัวร์ เวล{ค}คัม'),
    p('sorry', 'ขอโทษครับ / ค่ะ', 'khǒr-thôot khráp / khâ', "I'm sorry!", 'อาย{ม} ซอร์รี่'),
    p('itsok', 'ไม่เป็นไรครับ / ค่ะ', 'mâi bpen rai khráp / khâ', "That's OK.", 'แด{ท}{ส} โอเค'),
    p('drink', 'ดื่มน้ำก่อนนะ', 'dùem náam gòn ná', 'Have some water.', 'แฮ{ฟ} ซัม วอเทอร์'),
    p('hot', 'ร้อนมากเลย', 'róon mâak loei', "It's so hot!", 'อิท{ส} โซ ฮ็อ{ท}'),
    p('howmany', 'กี่ลูกครับ', 'gìi lûuk khráp', 'How many?', 'ฮาว เมนี่'),
    p('yourname', 'ชื่ออะไรครับ / คะ', 'chûe à-rai khráp / khá', "What's your name?", 'วอท{ส} ยัวร์ เน{ม}'),
    p('myname', '{I}ชื่อ {name} ครับ / ค่ะ', '{I} chûe {name} khráp / khâ', 'My name is {name}.', 'มาย เน{ม} อิ{ซ} {name}'),
    p('nice', 'ยินดีที่ได้รู้จักครับ / ค่ะ', 'yin-dii thîi dâai rúu-jàk khráp / khâ', 'Nice to meet you.', 'ไน{ซ} ทู มี{ท} ยู'),
    p('fast', 'มาใหม่เหรอ จะไปไหนล่ะ ขึ้นรถไหม เดี๋ยวพาไปเที่ยวรอบเมือง', 'maa mài rǒe, jà bpai nǎi lâ, khûen rót mǎi, dǐao phaa bpai thîao rôop mueang', 'New here? Where are you off to? Hop in, I can take you round the whole town!', 'นิว เฮียร์ แวร์ อาร์ ยู ออ{ฟ} ทู ฮ็อ{พ} อิน'),
    p('dontget', 'ไม่เข้าใจครับ / ค่ะ', 'mâi khâo-jai khráp / khâ', "I don't understand.", 'อาย โดน{ท} อันเดอร์สแตน{ด}'),
    p('slowly', 'พูดช้าๆ หน่อยได้ไหมครับ / คะ', 'phûut cháa-cháa nòi dâai mǎi khráp / khá', 'Slowly, please.', 'สโลว์ลี่ พลี{ซ}'),
    p('newhere', 'มาใหม่เหรอ', 'maa mài rǒe', 'Are you new here?', 'อาร์ ยู นิว เฮียร์'),
    p('yes', 'ใช่ครับ / ค่ะ', 'châi khráp / khâ', 'Yes.', 'เยส'),
    p('no', 'ไม่ใช่ครับ / ค่ะ', 'mâi châi khráp / khâ', 'No.', 'โน'),
    p('whatis', 'นี่อะไรครับ / คะ', 'nîi à-rai khráp / khá', 'What is this?', 'วอท อิ{ซ} ดิ{ส}'),
  ].map((x) => [x.id, x]),
);

// ---------- Words (things in town) ----------

export const NUMBERS: Word[] = [
  w('n0', '0', 'ศูนย์', 'sǔun', 'zero', 'ซีโร่'),
  w('n1', '1', 'หนึ่ง', 'nùeng', 'one', 'วัน'),
  w('n2', '2', 'สอง', 'sǒong', 'two', 'ทู'),
  w('n3', '3', 'สาม', 'sǎam', 'three', 'ธรี'),
  w('n4', '4', 'สี่', 'sìi', 'four', 'โฟร์'),
  w('n5', '5', 'ห้า', 'hâa', 'five', 'ไฟ{ฟ}'),
  w('n6', '6', 'หก', 'hòk', 'six', 'ซิก{ซ}'),
  w('n7', '7', 'เจ็ด', 'jèt', 'seven', 'เซเวิน'),
  w('n8', '8', 'แปด', 'bpàet', 'eight', 'เอ{ท}'),
  w('n9', '9', 'เก้า', 'gâo', 'nine', 'ไน{น}'),
  w('n10', '10', 'สิบ', 'sìp', 'ten', 'เท็น'),
];

export const THINGS: Word[] = [
  w('water', '💧', 'น้ำ', 'náam', 'water', 'วอเทอร์'),
  w('coconut', '🥥', 'มะพร้าว', 'má-phráao', 'a coconut', 'อะ โคโคนั{ท}'),
  w('tree', '🌳', 'ต้นไม้', 'dtôn-máai', 'a tree', 'อะ ทรี'),
  w('boat', '⛵', 'เรือ', 'ruea', 'a boat', 'อะ โบ{ท}'),
  w('house', '🏠', 'บ้าน', 'bâan', 'a house', 'อะ เฮา{ส}'),
  w('dog', '🐕', 'หมา', 'mǎa', 'a dog', 'อะ ด็อ{ก}'),
  w('fruit', '🍉', 'ผลไม้', 'phǒn-lá-máai', 'fruit', 'ฟรู{ท}'),
  w('orange', '🍊', 'ส้ม', 'sôm', 'an orange', 'แอน ออเรน{จ}'),
  w('tea', '🧋', 'ชา', 'chaa', 'tea', 'ที'),
  w('shop', '🏪', 'ร้าน', 'ráan', 'a shop', 'อะ ช็อ{พ}'),
  w('gate', '⛩️', 'ประตู', 'bprà-dtuu', 'a gate', 'อะ เก{ท}'),
];

export const WORDS: Record<string, Word> = Object.fromEntries([...NUMBERS, ...THINGS].map((x) => [x.id, x]));

// ---------- The people of Ring 1 ----------

export interface Person {
  id: string;
  name: Bi;
  look: { skin: number; hair: number; hairColor: number; outfit: number; extra?: 'apron' | 'chef' | 'farmer'; style?: number; hat?: number; acc?: number; brows?: number; beard?: number };
  g: G;
  /** Where they stand, in tiles. */
  x: number;
  y: number;
  dir: number; // 0 up, 1 right, 2 left, 3 down
  /** What they say when you just say hi (target language). */
  idle: string;
}

export const PEOPLE: Person[] = [
  { id: 'ploy', name: { en: 'Ploy', th: 'พลอย' }, look: { skin: 1, hair: 3, hairColor: 0, outfit: 1, style: 1, hat: 1 }, g: 'f', x: 26.6, y: 27.4, dir: 2, idle: 'hello' },
  { id: 'jit', name: { en: 'Auntie Jit', th: 'ป้าจิต' }, look: { skin: 1, hair: 2, hairColor: 1, outfit: 0, extra: 'apron', acc: 2 }, g: 'f', x: 35, y: 16, dir: 3, idle: 'hot' },
  { id: 'mon', name: { en: 'Grandpa Chuen', th: 'ตาชื่น' }, look: { skin: 2, hair: 2, hairColor: 7, outfit: 2, extra: 'farmer', hat: 4, brows: 1, beard: 1 }, g: 'm', x: 9, y: 24, dir: 1, idle: 'hello' },
  { id: 'kru', name: { en: 'Kru Somchai', th: 'ครูสมชาย' }, look: { skin: 3, hair: 0, hairColor: 0, outfit: 7, style: 0, brows: 2, beard: 1 }, g: 'm', x: 21, y: 15, dir: 3, idle: 'hello' },
  { id: 'lek', name: { en: 'Lek the tuk-tuk driver', th: 'เล็ก คนขับตุ๊กตุ๊ก' }, look: { skin: 2, hair: 0, hairColor: 0, outfit: 2, hat: 1 }, g: 'm', x: 27, y: 6, dir: 3, idle: 'hello' },
  { id: 'fah', name: { en: 'Little Fah', th: 'น้องฟ้า' }, look: { skin: 0, hair: 1, hairColor: 2, outfit: 4, hat: 2, acc: 3 }, g: 'f', x: 40, y: 16, dir: 3, idle: 'hello' },
];

export const personById = (id: string) => PEOPLE.find((x) => x.id === id)!;

// ---------- Lessons ----------

/** A step of "do it in town": someone says something, and you answer with your phrase wheel. */
export interface Exchange {
  they: string; // phrase id (or '' for nothing said)
  you: string; // the phrase id that answers it
  /** What's going on, in the player's own language. */
  cue: Bi;
}

export interface Lesson {
  id: string;
  title: Bi;
  emoji: string;
  /** The "I can…" goal. */
  goal: Bi;
  who: string; // person id
  builds: string[]; // lessons that must be done first
  /** The new phrases (they go on your phrase wheel). */
  phrases: string[];
  /** The new words (their signs come clear in town). */
  words: string[];
  /** The first thing they say to you, in your own language (the scene). */
  scene: Bi;
  /** 🧩 Word by word, for each track. */
  parts: Record<Track, [string, Bi][]>;
  /** 💡 one tip per track, in the player's own language. */
  tip: Record<Track, Bi>;
  /** 📒 How it works: one pattern, compared with your own language. */
  how: Record<Track, Bi>;
  /** The kind of "do it in town". */
  task: { kind: 'talk'; steps: Exchange[] } | { kind: 'count'; counts: number[] } | { kind: 'name'; things: string[] };
}

export const LESSONS: Lesson[] = [
  {
    id: 'hello',
    title: { en: 'Hello', th: 'ทักทาย' },
    emoji: '👋',
    goal: { en: 'I can greet anyone and ask how they are.', th: 'ฉันทักทายและถามสารทุกข์สุกดิบได้' },
    who: 'ploy',
    builds: [],
    phrases: ['hello', 'howru', 'fine'],
    words: ['boat'],
    scene: {
      en: 'Ploy runs the ferry. She waves as you step off the boat.',
      th: 'พลอยดูแลเรือข้ามฟาก เธอโบกมือทักตอนคุณก้าวลงจากเรือ',
    },
    parts: {
      th: [
        ['sà-wàt-dii', { en: 'hello / goodbye', th: '' }],
        ['khráp / khâ', { en: 'the polite ending (man’s voice / woman’s voice)', th: '' }],
        ['sà-baai-dii', { en: 'well, fine', th: '' }],
        ['mǎi', { en: 'turns it into a yes-or-no question', th: '' }],
      ],
      en: [
        ['Hello', { en: '', th: 'สวัสดี ใช้ได้ทั้งวัน' }],
        ['How are you?', { en: '', th: 'สบายดีไหม' }],
        ["I'm fine", { en: '', th: 'ฉันสบายดี (I am = I’m)' }],
        ['thanks', { en: '', th: 'ขอบคุณ (แบบสั้น)' }],
      ],
    },
    tip: {
      th: { en: 'khráp (man’s voice) or khâ (woman’s voice) at the end makes anything polite. Questions take khá instead of khâ.', th: '' },
      en: { en: '', th: 'ภาษาอังกฤษไม่มีคำลงท้ายอย่าง ครับ/ค่ะ ความสุภาพอยู่ที่น้ำเสียง และคำว่า please กับ thank you' },
    },
    how: {
      th: {
        en: 'Thai never changes its words. No "am / is / are", no "-s", no "-ed". The order is like English: subject, verb, object. You add small words to change the meaning: mǎi at the end turns a sentence into a question. sà-baai-dii = fine. sà-baai-dii mǎi? = fine? (are you fine?)',
        th: '',
      },
      en: {
        en: '',
        th: 'ลำดับคำของภาษาอังกฤษเหมือนภาษาไทย: ใคร + ทำอะไร + อะไร แต่ภาษาอังกฤษ "เปลี่ยนรูปคำ" ได้ ภาษาไทยไม่เปลี่ยน\nI am fine (ฉัน + เป็น + สบายดี) ย่อเป็น I’m fine\nภาษาไทยพูดแค่ "สบายดี" ได้ แต่ภาษาอังกฤษต้องมีคำว่า I am เสมอ',
      },
    },
    task: {
      kind: 'talk',
      steps: [
        { they: 'hello', you: 'hello', cue: { en: 'Ploy greets you. Greet her back.', th: 'พลอยทักคุณ ทักเธอกลับ' } },
        { they: 'howru', you: 'fine', cue: { en: 'She asks how you are.', th: 'เธอถามว่าคุณสบายดีไหม' } },
      ],
    },
  },
  {
    id: 'thanks',
    title: { en: 'Thank you and sorry', th: 'ขอบคุณ และ ขอโทษ' },
    emoji: '🙏',
    goal: { en: 'I can say thank you, sorry and excuse me, and answer them.', th: 'ฉันพูดขอบคุณ ขอโทษ และตอบกลับได้' },
    who: 'jit',
    builds: ['hello'],
    phrases: ['thanks', 'welcome', 'sorry', 'itsok'],
    words: ['water', 'tea'],
    scene: {
      en: 'Auntie Jit sells Thai tea. It is very hot today, and she hands you a glass of cold water.',
      th: 'ป้าจิตขายชาไทย วันนี้ร้อนมาก ป้ายื่นน้ำเย็นให้คุณหนึ่งแก้ว',
    },
    parts: {
      th: [
        ['khòop-khun', { en: 'thank you', th: '' }],
        ['mâi bpen rai', { en: '“no problem”: you’re welcome / that’s OK / never mind', th: '' }],
        ['khǒr-thôot', { en: 'sorry, and also excuse me', th: '' }],
        ['náam', { en: 'water', th: '' }],
      ],
      en: [
        ['Thank you', { en: '', th: 'ขอบคุณ' }],
        ["You're welcome", { en: '', th: 'ไม่เป็นไร (ตอบคำขอบคุณ)' }],
        ["I'm sorry", { en: '', th: 'ขอโทษ (ทำผิด)' }],
        ["That's OK", { en: '', th: 'ไม่เป็นไร (ตอบคำขอโทษ)' }],
      ],
    },
    tip: {
      th: { en: 'mâi bpen rai is the most Thai phrase there is: no problem, don’t worry, it’s fine. You’ll hear it all day.', th: '' },
      en: { en: '', th: '"ไม่เป็นไร" ภาษาอังกฤษมีหลายคำ: ตอบ Thank you ใช้ You’re welcome ตอบ Sorry ใช้ That’s OK' },
    },
    how: {
      th: {
        en: 'One Thai phrase can do many English jobs. khǒr-thôot is both “sorry” (I did something wrong) and “excuse me” (to start a question). mâi bpen rai answers both “thank you” and “sorry”.',
        th: '',
      },
      en: {
        en: '',
        th: 'ภาษาอังกฤษแยกคำตามสถานการณ์\nSorry = ฉันทำผิด\nExcuse me = ขอโทษนะ (ขอทาง เรียกคน เริ่มถาม)\nภาษาไทยใช้ "ขอโทษ" ได้ทั้งสองแบบ',
      },
    },
    task: {
      kind: 'talk',
      steps: [
        { they: 'drink', you: 'thanks', cue: { en: 'Auntie Jit gives you water.', th: 'ป้าจิตยื่นน้ำให้คุณ' } },
        { they: 'thanks', you: 'welcome', cue: { en: 'You help her carry a crate of tea. She thanks you.', th: 'คุณช่วยป้ายกลังชา ป้าขอบคุณคุณ' } },
        { they: '', you: 'sorry', cue: { en: 'Oops! You knock over her sign. Say sorry.', th: 'อุ๊ย! คุณชนป้ายร้านล้ม ขอโทษป้า' } },
        { they: 'sorry', you: 'itsok', cue: { en: 'Now she steps on your foot.', th: 'ทีนี้ป้าเหยียบเท้าคุณ' } },
      ],
    },
  },
  {
    id: 'numbers',
    title: { en: 'Numbers 0 to 10', th: 'ตัวเลข 0 ถึง 10' },
    emoji: '🔢',
    goal: { en: 'I can count from zero to ten.', th: 'ฉันนับเลขศูนย์ถึงสิบได้' },
    who: 'mon',
    builds: ['hello'],
    phrases: [],
    words: ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'coconut', 'tree'],
    scene: {
      en: 'Grandpa Chuen picks coconuts under the palms. He shakes a tree and asks you to count what falls.',
      th: 'ตาชื่นเก็บมะพร้าวอยู่ใต้ต้นมะพร้าว ตาเขย่าต้นแล้วให้คุณนับลูกที่หล่นลงมา',
    },
    parts: { th: [], en: [] },
    tip: {
      th: { en: 'Five is hâa, so Thais type 555 for “hahaha”. Every number has its own tone: sǒong and sǎam rise, hâa and gâo fall.', th: '' },
      en: { en: '', th: 'เลขสอง-สามต้องออกเสียงท้ายด้วย: thre(e) ไม่ใช่ "ธรี" สั้นๆ, five มีเสียง ฟ ท้าย, six มีเสียง ซ ท้าย' },
    },
    how: {
      th: {
        en: 'Thai counts things with a little “kind” word after the number: má-phráao sǎam lûuk = coconut three (round things). You’ll meet more kind-words at the market. And Thai never adds “-s”: one coconut, three coconut.',
        th: '',
      },
      en: {
        en: '',
        th: 'ภาษาอังกฤษเติม -s เมื่อมีมากกว่าหนึ่ง\none coconut → three coconuts\none tree → two trees\nภาษาไทยไม่เปลี่ยนคำ ใช้ลักษณนามแทน: มะพร้าว 3 ลูก',
      },
    },
    task: { kind: 'count', counts: [3, 7, 10] },
  },
  {
    id: 'name',
    title: { en: 'My name is…', th: 'ฉันชื่อ…' },
    emoji: '📛',
    goal: { en: 'I can say my name and ask yours.', th: 'ฉันบอกชื่อตัวเองและถามชื่อคนอื่นได้' },
    who: 'kru',
    builds: ['hello'],
    phrases: ['yourname', 'myname', 'nice'],
    words: ['house'],
    scene: {
      en: 'Kru Somchai keeps the Town Book under the Spirit Tree. Every newcomer writes their name in it.',
      th: 'ครูสมชายดูแลสมุดประจำเมืองใต้ต้นไม้ศักดิ์สิทธิ์ ทุกคนที่มาใหม่ต้องเขียนชื่อไว้',
    },
    parts: {
      th: [
        ['phǒm / chǎn', { en: 'I (man’s voice / woman’s voice)', th: '' }],
        ['chûe', { en: 'name, to be named', th: '' }],
        ['à-rai', { en: 'what', th: '' }],
        ['yin-dii thîi dâai rúu-jàk', { en: 'glad to know you', th: '' }],
      ],
      en: [
        ['My name is…', { en: '', th: 'ฉันชื่อ…' }],
        ['What is your name?', { en: '', th: 'คุณชื่ออะไร (What’s = What is)' }],
        ['Nice to meet you', { en: '', th: 'ยินดีที่ได้รู้จัก' }],
      ],
    },
    tip: {
      th: { en: 'Thais use nicknames all the time: Ploy, Lek, Fah. And “I” depends on who speaks: phǒm for men, chǎn for women.', th: '' },
      en: { en: '', th: 'ในภาษาอังกฤษ คำถามขึ้นต้นด้วยคำถาม: What is your name? แต่ภาษาไทยไว้ท้าย: คุณชื่ออะไร' },
    },
    how: {
      th: {
        en: 'Question words stay where the answer goes. khun chûe à-rai? = you named what? → phǒm chûe Tom = I named Tom. English moves “what” to the front; Thai leaves it in place.',
        th: '',
      },
      en: {
        en: '',
        th: 'am / is / are = เป็น อยู่ คือ (ภาษาไทยมักไม่พูด)\nI am Ton (ฉัน + am)\nYou are Maya (คุณ + are)\nHe is / She is / It is (เขา มัน + is)\nMy name is Ton = ชื่อของฉัน + is + Ton',
      },
    },
    task: {
      kind: 'talk',
      steps: [
        { they: 'hello', you: 'hello', cue: { en: 'Kru Somchai looks up from the Town Book.', th: 'ครูสมชายเงยหน้าจากสมุด' } },
        { they: 'yourname', you: 'myname', cue: { en: 'He asks your name.', th: 'ครูถามชื่อคุณ' } },
        { they: 'nice', you: 'nice', cue: { en: 'He writes it in the book.', th: 'ครูเขียนชื่อคุณลงในสมุด' } },
      ],
    },
  },
  {
    id: 'survive',
    title: { en: "Yes, no, and “I don't understand”", th: 'ใช่ ไม่ใช่ และ "ไม่เข้าใจ"' },
    emoji: '🛟',
    goal: { en: 'I can say I don’t understand, ask for slower, and answer yes or no.', th: 'ฉันบอกว่าไม่เข้าใจ ขอให้พูดช้าลง และตอบใช่หรือไม่ใช่ได้' },
    who: 'lek',
    builds: ['thanks'],
    phrases: ['dontget', 'slowly', 'yes', 'no'],
    words: ['gate'],
    scene: {
      en: 'Lek drives a tuk-tuk by the north gate, and he talks very, very fast.',
      th: 'เล็กขับตุ๊กตุ๊กอยู่ที่ประตูเมืองทางเหนือ และพูดเร็วมากกก',
    },
    parts: {
      th: [
        ['mâi', { en: 'not (goes in front)', th: '' }],
        ['khâo-jai', { en: 'understand', th: '' }],
        ['cháa-cháa', { en: 'slowly (said twice = softer)', th: '' }],
        ['châi / mâi châi', { en: 'yes (that’s right) / no (that’s not right)', th: '' }],
      ],
      en: [
        ["I don't understand", { en: '', th: 'ฉันไม่เข้าใจ (don’t = do not)' }],
        ['Slowly, please', { en: '', th: 'ช้าๆ หน่อย' }],
        ['Yes / No', { en: '', th: 'ใช่ / ไม่ใช่' }],
      ],
    },
    tip: {
      th: { en: 'These four phrases rescue every conversation. Nobody minds: Thais are happy you’re trying.', th: '' },
      en: { en: '', th: 'คนพูดภาษาอังกฤษไม่ถือที่คุณขอให้พูดช้าลง ใช้บ่อยๆ ได้เลย' },
    },
    how: {
      th: {
        en: 'To say “not”, put mâi in front: khâo-jai (understand) → mâi khâo-jai (don’t understand). châi (that’s right) → mâi châi. One small word, always in the same place.',
        th: '',
      },
      en: {
        en: '',
        th: 'ภาษาไทยใส่ "ไม่" ข้างหน้าคำกริยา ภาษาอังกฤษใส่ don’t\nI understand → I don’t understand\nI like it → I don’t like it\nกับ am / is / are ใส่ not ข้างหลัง: I am not, it is not',
      },
    },
    task: {
      kind: 'talk',
      steps: [
        { they: 'fast', you: 'dontget', cue: { en: 'Lek says something very fast.', th: 'เล็กพูดอะไรเร็วมาก' } },
        { they: 'fast', you: 'slowly', cue: { en: 'He says it again. Still fast!', th: 'เขาพูดอีกรอบ ยังเร็วอยู่ดี!' } },
        { they: 'newhere', you: 'yes', cue: { en: 'Slowly now: he asks if you’re new here.', th: 'ทีนี้พูดช้าๆ: เขาถามว่าคุณมาใหม่หรือเปล่า' } },
        { they: 'thanks', you: 'welcome', cue: { en: 'He thanks you for being patient.', th: 'เขาขอบคุณที่คุณใจเย็น' } },
      ],
    },
  },
  {
    id: 'whatis',
    title: { en: 'What is this?', th: 'นี่คืออะไร' },
    emoji: '❓',
    goal: { en: 'I can ask what something is, and name ten things in town.', th: 'ฉันถามว่านี่คืออะไร และบอกชื่อของสิบอย่างในเมืองได้' },
    who: 'fah',
    builds: ['numbers', 'survive'],
    phrases: ['whatis'],
    words: ['dog', 'fruit', 'orange', 'shop'],
    scene: {
      en: 'Little Fah is six and wants to know the name of EVERYTHING. She points and asks.',
      th: 'น้องฟ้าอายุหกขวบ อยากรู้ชื่อทุกอย่าง เธอชี้แล้วถาม',
    },
    parts: {
      th: [
        ['nîi', { en: 'this', th: '' }],
        ['à-rai', { en: 'what', th: '' }],
        ['nîi khue…', { en: 'this is…', th: '' }],
      ],
      en: [
        ['What is this?', { en: '', th: 'นี่คืออะไร' }],
        ['a boat', { en: '', th: 'เรือ (หนึ่งลำ) ใช้ a หน้าเสียงพยัญชนะ' }],
        ['an orange', { en: '', th: 'ส้ม (หนึ่งลูก) ใช้ an หน้าเสียงสระ' }],
      ],
    },
    tip: {
      th: { en: 'Point and ask nîi à-rai? anywhere in Thailand. It’s how children learn, and it works for you too.', th: '' },
      en: { en: '', th: 'ถามได้ทุกที่: What is this? แล้วจำคำตอบไว้ เด็กๆ ก็เรียนแบบนี้' },
    },
    how: {
      th: {
        en: 'Thai has no “a” or “the”: ruea = a boat, the boat, boats. nîi = this, nân = that, nôon = that over there.',
        th: '',
      },
      en: {
        en: '',
        th: 'ภาษาอังกฤษต้องมี a / an หน้าของหนึ่งชิ้น\na + เสียงพยัญชนะ: a boat, a dog, a tree\nan + เสียงสระ: an orange, an apple\nของที่นับไม่ได้ไม่ต้องมี: water, tea, fruit',
      },
    },
    task: { kind: 'name', things: ['dog', 'boat', 'orange', 'tree', 'water'] },
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id)!;

/** Errands for the 🟡 Again lantern: an old exchange, somewhere new. */
export const AGAIN: Exchange[] = LESSONS.flatMap((l) => (l.task.kind === 'talk' ? l.task.steps.filter((s) => s.they && PHRASES[s.they]) : []));
