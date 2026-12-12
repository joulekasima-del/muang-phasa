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
  /** The mission this stop ends, without the gate letter: '0.1', '1.★'. */
  m: string;
  tile: [number, number];
  piece: Bi;
  icon: string;
  /** Where the spot is, for the map and the tracker. */
  place: Bi;
  /** The English Gate's half and the Thai Gate's half (each in both languages). */
  half: { en: Bi; th: Bi };
  /** The key word of your half, said in the language you're learning, by gate. */
  tell: { en: HuntPhrase[]; th: HuntPhrase[] };
  /** What to do before the dig word, when it's more than just digging. */
  before?: Bi;
}

/** One level's hunt: its story, its stops, and what you collect. */
export interface Hunt {
  level: number;
  title: Bi;
  intro: Bi;
  /** What the pieces are called, for counts: "golden scales". */
  pieces: Bi;
  icon: string;
  /** Said when the last piece is found. */
  finale: Bi;
  stops: HuntStop[];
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
    m: '0.1',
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
        { learn: 'พ่อ', rom: 'phôr', mean: 'father', react: { en: 'พ่อ is “father”. Now Ploy thinks your dad has the scale.', th: 'พ่อ แปลว่า father ตอนนี้พลอยคิดว่าเกล็ดอยู่กับพ่อคุณ' } },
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
    m: '0.2',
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
        { learn: 'ดอกไม้', rom: 'dòrk-máai', mean: 'flower' },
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
    m: '0.3',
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
    m: '0.4',
    tile: [33, 18],
    piece: { en: 'Name Scale', th: 'เกล็ดชื่อ' },
    icon: '📛',
    place: { en: 'under the Spirit Tree', th: 'ใต้ต้นไม้ศักดิ์สิทธิ์' },
    before: { en: 'Say your name to the tree, then say the dig word:', th: 'บอกชื่อตัวเองกับต้นไม้ก่อน แล้วพูดคำว่าขุด:' },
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

/** Level 1's stops (1.1 → 1.4, then ★): the five ingredients of the Reunion Feast. */
export const HUNT1: HuntStop[] = [
  {
    id: 'hunt.4',
    m: '1.1',
    tile: [60, 38],
    piece: { en: 'chilli', th: 'พริก' },
    icon: '🌶️',
    place: { en: 'on the jetty by the boat kitchens', th: 'บนท่าน้ำข้างเรือครัว' },
    half: {
      en: { en: 'The chilli hides where the food is very spicy.', th: 'พริกซ่อนอยู่ที่ที่อาหารเผ็ดมาก' },
      th: { en: 'Dig where it’s delicious: the jetty by the boat kitchens.', th: 'ขุดตรงที่อร่อย: ท่าน้ำข้างเรือครัว' },
    },
    tell: {
      en: [
        { learn: 'เผ็ด', rom: 'phèt', mean: 'spicy' },
        { learn: 'เป็ด', rom: 'bpèt', mean: 'duck', react: { en: 'เป็ด is a duck. Ploy looks for a spicy duck on the river.', th: 'เป็ด แปลว่า duck พลอยมองหาเป็ดเผ็ดในแม่น้ำ' } },
        { learn: 'เปิด', rom: 'bpèrt', mean: 'open', react: { en: 'เปิด is “open”. Ploy opens every pot on the jetty.', th: 'เปิด แปลว่า open พลอยเปิดหม้อทุกใบบนท่าน้ำ' } },
      ],
      th: [
        { learn: 'delicious', rom: 'ดีลิเชิ{ส}', mean: 'อร่อย' },
        { learn: 'dangerous', rom: 'เดนเจอรั{ส}', mean: 'อันตราย', react: { en: 'Dangerous? Sam tiptoes past the boat kitchens.', th: 'อันตรายเหรอ แซมเดินย่องผ่านเรือครัว' } },
        { learn: 'delivery', rom: 'ดีลิเวอรี่', mean: 'ส่งของ', react: { en: 'Delivery? Sam waits on the jetty for a rider.', th: 'เดลิเวอรี่เหรอ แซมยืนรอไรเดอร์ที่ท่าน้ำ' } },
      ],
    },
  },
  {
    id: 'hunt.5',
    m: '1.2',
    tile: [43, 27],
    piece: { en: 'pan', th: 'กระทะ' },
    icon: '🍳',
    place: { en: 'in front of Barry’s elephant-pants stall', th: 'หน้าแผงกางเกงช้างของแบร์รี่' },
    half: {
      en: { en: 'The pan is at a stall where everything is too expensive.', th: 'กระทะอยู่ที่แผงที่ทุกอย่างแพงเกินไป' },
      th: { en: 'Ask for a discount at the elephant-pants stall, then dig.', th: 'ขอส่วนลดที่แผงกางเกงช้าง แล้วขุด' },
    },
    tell: {
      en: [
        { learn: 'แพง', rom: 'phaeng', mean: 'expensive' },
        { learn: 'แพะ', rom: 'pháe', mean: 'goat', react: { en: 'แพะ is a goat. Now Ploy is looking for a goat in elephant pants.', th: 'แพะ แปลว่า goat ตอนนี้พลอยหาแพะใส่กางเกงช้าง' } },
        { learn: 'แมว', rom: 'maew', mean: 'cat', react: { en: 'แมว is a cat. Ploy asks every cat for the price.', th: 'แมว แปลว่า cat พลอยถามราคาแมวทุกตัว' } },
      ],
      th: [
        { learn: 'discount', rom: 'ดิสเคาน{ต์}', mean: 'ส่วนลด' },
        { learn: 'disco', rom: 'ดิสโก้', mean: 'ดิสโก้', react: { en: 'Disco? Sam starts dancing in front of the stall.', th: 'ดิสโก้เหรอ แซมเต้นหน้าแผงซะแล้ว' } },
        { learn: 'biscuit', rom: 'บิสกิ{ต}', mean: 'ขนมปังกรอบ', react: { en: 'A biscuit? Sam checks the snack stall instead.', th: 'บิสกิตเหรอ แซมไปค้นร้านขนมแทน' } },
      ],
    },
  },
  {
    id: 'hunt.6',
    m: '1.3',
    tile: [266, 43],
    piece: { en: 'secret spoon', th: 'ช้อนลับ' },
    icon: '🥄',
    place: { en: 'by Yai Bua’s grill in the Muay Thai Village', th: 'ข้างเตาปิ้งย่างของยายบัว หมู่บ้านมวยไทย' },
    half: {
      en: { en: 'Grandma keeps the secret spoon.', th: 'ยายเก็บช้อนลับไว้' },
      th: { en: 'Dig where the family eats together: Yai Bua’s grill.', th: 'ขุดตรงที่ครอบครัวกินข้าวด้วยกัน: เตาปิ้งย่างของยายบัว' },
    },
    tell: {
      en: [
        { learn: 'ยาย', rom: 'yaai', mean: 'grandma' },
        { learn: 'ยา', rom: 'yaa', mean: 'medicine', react: { en: 'ยา is “medicine”. Ploy heads off to the pharmacy.', th: 'ยา แปลว่า medicine พลอยเดินไปร้านขายยาซะแล้ว' } },
        { learn: 'ไก่', rom: 'gài', mean: 'chicken', react: { en: 'ไก่ is “chicken”. Ploy checks the grill. It does smell good.', th: 'ไก่ แปลว่า chicken พลอยไปดูเตาย่าง หอมจริงด้วย' } },
      ],
      th: [
        { learn: 'family', rom: 'แฟมิลี่', mean: 'ครอบครัว' },
        { learn: 'famous', rom: 'เฟมั{ส}', mean: 'มีชื่อเสียง', react: { en: 'Famous? Sam looks for a movie star at the grill.', th: 'มีชื่อเสียงเหรอ แซมมองหาดาราที่เตาย่าง' } },
        { learn: 'funny', rom: 'ฟันนี่', mean: 'ตลก', react: { en: 'Funny? Sam tells Yai Bua a joke. She doesn’t laugh.', th: 'ตลกเหรอ แซมเล่ามุกให้ยายบัวฟัง ยายไม่ขำ' } },
      ],
    },
  },
  {
    id: 'hunt.7',
    m: '1.4',
    tile: [46, 36],
    piece: { en: 'two mangoes', th: 'มะม่วงสองลูก' },
    icon: '🥭',
    place: { en: 'on the canal bank by Auntie Lamai’s fruit boat', th: 'ริมคลองข้างเรือผลไม้ของป้าละมัย' },
    half: {
      en: { en: 'Two mangoes are waiting by the fruit boat.', th: 'มะม่วงสองลูกรออยู่ข้างเรือผลไม้' },
      th: { en: 'Dig where the bananas hang, on the canal bank.', th: 'ขุดตรงที่กล้วยแขวนอยู่ ริมคลอง' },
    },
    tell: {
      en: [
        { learn: 'มะม่วง', rom: 'má-mûang', mean: 'mango' },
        { learn: 'มะนาว', rom: 'má-naao', mean: 'lime', react: { en: 'มะนาว is a lime. Ploy finds a lime. Not quite a mango.', th: 'มะนาว แปลว่า lime พลอยเจอมะนาว ยังไม่ใช่มะม่วงนะ' } },
        { learn: 'มะพร้าว', rom: 'má-phráao', mean: 'coconut', react: { en: 'มะพร้าว is a coconut. Coconuts were last level!', th: 'มะพร้าว แปลว่า coconut มะพร้าวน่ะด่านที่แล้ว!' } },
      ],
      th: [
        { learn: 'bananas', rom: 'บานาน่า{ส}', mean: 'กล้วย' },
        { learn: 'bandanas', rom: 'แบนดาน่า{ส}', mean: 'ผ้าโพกหัว', react: { en: 'Bandanas? Sam goes to ask Barry, who is wearing four.', th: 'ผ้าโพกหัวเหรอ แซมไปถามแบร์รี่ที่โพกอยู่สี่ผืน' } },
        { learn: 'pyjamas', rom: 'พาจาม่า{ส}', mean: 'ชุดนอน', react: { en: 'Pyjamas? Sam suddenly feels very sleepy.', th: 'ชุดนอนเหรอ แซมง่วงขึ้นมาทันที' } },
      ],
    },
  },
  {
    id: 'hunt.8',
    m: '1.★',
    tile: [47, 19],
    piece: { en: 'bag of rice', th: 'ถุงข้าว' },
    icon: '🍚',
    place: { en: 'beside the Seven’s door on Market Street', th: 'ข้างประตูเซเว่นบนถนนตลาด' },
    half: {
      en: { en: 'The rice is under a sleepy dog called Khao Tom.', th: 'ข้าวอยู่ใต้หมาขี้เซาชื่อข้าวต้ม' },
      th: { en: 'Say “excuse me” to the dog at the Seven’s door, then dig.', th: 'พูด “ขอโทษ” กับหมาที่หน้าประตูเซเว่น แล้วขุด' },
    },
    tell: {
      en: [
        { learn: 'ข้าวต้ม', rom: 'khâao-dtôm', mean: 'Khao Tom' },
        { learn: 'ข้าวผัด', rom: 'khâao-phàt', mean: 'fried rice', react: { en: 'ข้าวผัด is fried rice. Ploy thinks you’re just hungry.', th: 'ข้าวผัด แปลว่า fried rice พลอยคิดว่าคุณแค่หิว' } },
        { learn: 'ไข่ต้ม', rom: 'khài-dtôm', mean: 'boiled egg', react: { en: 'ไข่ต้ม is a boiled egg. Ploy looks for an egg that’s asleep.', th: 'ไข่ต้ม แปลว่า boiled egg พลอยหาไข่ที่นอนหลับอยู่' } },
      ],
      th: [
        { learn: 'Excuse me', rom: 'เอ็กซ์คิ้ว{ส} มี', mean: 'ขอโทษ' },
        { learn: 'Exercise', rom: 'เอ็กเซอร์ไซ{ส์}', mean: 'ออกกำลังกาย', react: { en: 'Exercise? Khao Tom is on a diet, but he still says no.', th: 'ออกกำลังกายเหรอ ข้าวต้มลดน้ำหนักอยู่ก็จริง แต่ไม่เอาด้วย' } },
        { learn: 'Ice cream', rom: 'ไอ{ซ์} ครี{ม}', mean: 'ไอศกรีม', react: { en: 'Ice cream? Khao Tom wakes up at once. So does Sam.', th: 'ไอศกรีมเหรอ ข้าวต้มตื่นทันที แซมก็ด้วย' } },
      ],
    },
    before: { en: 'Ask Khao Tom nicely to move, then say the dig word:', th: 'ขอข้าวต้มดีๆ ให้ขยับก่อน แล้วพูดคำว่าขุด:' },
  },
];

/** Level 2's stops (2.1 → 2.4): Barry's photos of yesterday, then his camera. */
export const HUNT2: HuntStop[] = [
  {
    id: 'hunt.9',
    m: '2.1',
    tile: [22, 18],
    piece: { en: 'tuk-tuk photo', th: 'รูปตุ๊กตุ๊ก' },
    icon: '🛺',
    place: { en: 'at the end of the broken bridge', th: 'ที่ปลายสะพานที่หัก' },
    half: {
      en: { en: 'Photo one: Barry’s tuk-tuk turned left at the Seven…', th: 'รูปแรก: ตุ๊กตุ๊กของแบร์รี่เลี้ยวซ้ายที่เซเว่น…' },
      th: { en: '…and stopped at the broken bridge. Dig there.', th: '…แล้วจอดที่สะพานที่หัก ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'ซ้าย', rom: 'sáai', mean: 'left' },
        { learn: 'สาย', rom: 'sǎai', mean: 'late', react: { en: 'สาย is “late”. Ploy checks her watch and panics.', th: 'สาย แปลว่า late พลอยดูนาฬิกาแล้วตกใจ' } },
        { learn: 'ขวา', rom: 'khwǎa', mean: 'right', react: { en: 'ขวา is “right”. Ploy turns right and nearly walks into the river.', th: 'ขวา แปลว่า right พลอยเลี้ยวขวาจนเกือบเดินตกแม่น้ำ' } },
      ],
      th: [
        { learn: 'bridge', rom: 'บริ{ดจ์}', mean: 'สะพาน' },
        { learn: 'fridge', rom: 'ฟริ{ดจ์}', mean: 'ตู้เย็น', react: { en: 'A fridge? Sam opens every fridge in the Seven.', th: 'ตู้เย็นเหรอ แซมเปิดตู้เย็นในเซเว่นทุกตู้' } },
        { learn: 'bread', rom: 'เบร{ด}', mean: 'ขนมปัง', react: { en: 'Bread? Sam buys a loaf and waits.', th: 'ขนมปังเหรอ แซมซื้อขนมปังแล้วยืนรอ' } },
      ],
    },
  },
  {
    id: 'hunt.10',
    m: '2.2',
    tile: [41, 20],
    piece: { en: 'clock photo', th: 'รูปนาฬิกา' },
    icon: '⏰',
    place: { en: 'next to Postie Mo in Spirit Tree Plaza', th: 'ข้างโมที่ลานต้นไม้ศักดิ์สิทธิ์' },
    half: {
      en: { en: 'Photo two was taken at seven in the morning.', th: 'รูปที่สองถ่ายตอนเจ็ดโมงเช้า' },
      th: { en: 'Postie Mo is in it, saying Barry is late. Dig next to Mo.', th: 'ในรูปมีโม บอกว่าแบร์รี่มาสาย ขุดข้างโม' },
    },
    tell: {
      en: [
        { learn: 'เช้า', rom: 'cháao', mean: 'morning' },
        { learn: 'ช้าง', rom: 'cháang', mean: 'elephant', react: { en: 'ช้าง is an elephant. Ploy looks for an elephant with a watch.', th: 'ช้าง แปลว่า elephant พลอยหาช้างที่ใส่นาฬิกา' } },
        { learn: 'เช่า', rom: 'châo', mean: 'rent', react: { en: 'เช่า is “rent”. Ploy asks Mo how much a room costs.', th: 'เช่า แปลว่า rent พลอยถามค่าเช่าห้องกับโมซะแล้ว' } },
      ],
      th: [
        { learn: 'late', rom: 'เล{ท}', mean: 'สาย' },
        { learn: 'plate', rom: 'เพล{ท}', mean: 'จาน', react: { en: 'A plate? Sam looks for a plate next to Mo.', th: 'จานเหรอ แซมหาจานข้างโม' } },
        { learn: 'lake', rom: 'เล{ค}', mean: 'ทะเลสาบ', react: { en: 'A lake? There’s no lake in the plaza. Just Mo.', th: 'ทะเลสาบเหรอ ในลานไม่มีทะเลสาบ มีแต่โม' } },
      ],
    },
  },
  {
    id: 'hunt.11',
    m: '2.3',
    tile: [54, 24],
    piece: { en: 'pad thai photo', th: 'รูปผัดไทย' },
    icon: '🍜',
    place: { en: 'on Market Street by Pa Jit’s roti stall', th: 'ถนนตลาด ข้างร้านโรตีป้าจิต' },
    half: {
      en: { en: 'Photo three: yesterday Barry ate pad thai.', th: 'รูปที่สาม: เมื่อวานแบร์รี่กินผัดไทย' },
      th: { en: 'He went to the market first. Dig on Market Street, by the roti stall.', th: 'เขาไปตลาดมาก่อน ขุดที่ถนนตลาด ข้างร้านโรตี' },
    },
    tell: {
      en: [
        { learn: 'กิน', rom: 'gin', mean: 'ate' },
        { learn: 'ขิง', rom: 'khǐng', mean: 'ginger', react: { en: 'ขิง is ginger. Ploy goes looking for ginger.', th: 'ขิง แปลว่า ginger พลอยไปหาขิงซะแล้ว' } },
        { learn: 'บิน', rom: 'bin', mean: 'fly', react: { en: 'บิน is “fly”. Ploy looks up for a flying Barry.', th: 'บิน แปลว่า fly พลอยเงยหน้าหาแบร์รี่ที่บินได้' } },
      ],
      th: [
        { learn: 'went', rom: 'เวน{ท์}', mean: 'ไป (เมื่อวาน)' },
        { learn: 'goed', rom: 'โก{ด}', mean: 'ไม่มีคำนี้', react: { en: 'Goed? Phaya Naga’s glasses fog up. It’s WENT!', th: 'โกดเหรอ แว่นพญานาคาขึ้นฝ้าเลย ต้องเป็น WENT!' } },
        { learn: 'want', rom: 'วอน{ท์}', mean: 'อยาก', react: { en: 'Want? Barry wants his camera back, that’s what.', th: 'อยากเหรอ แบร์รี่อยากได้กล้องคืนน่ะสิ' } },
      ],
    },
  },
  {
    id: 'hunt.12',
    m: '2.4',
    tile: [24, 10],
    piece: { en: 'camera', th: 'กล้อง' },
    icon: '📷',
    place: { en: 'by the bench across the stream from the temple', th: 'ข้างม้านั่งริมลำธาร ฝั่งตรงข้ามวัด' },
    half: {
      en: { en: 'The last photo: Barry sat down opposite the temple.', th: 'รูปสุดท้าย: แบร์รี่นั่งลงตรงข้ามวัด' },
      th: { en: 'He said “cheese” on a bench. The camera is under it.', th: 'เขาพูดว่า “ชีส” บนม้านั่ง กล้องอยู่ใต้ม้านั่งนั้น' },
    },
    tell: {
      en: [
        { learn: 'วัด', rom: 'wát', mean: 'temple' },
        { learn: 'หวัด', rom: 'wàt', mean: 'a cold', react: { en: 'หวัด is “a cold”. Ploy offers Barry a tissue.', th: 'หวัด แปลว่า a cold พลอยยื่นทิชชูให้แบร์รี่' } },
        { learn: 'วัว', rom: 'wua', mean: 'cow', react: { en: 'วัว is a cow. Ploy looks for a cow with a camera.', th: 'วัว แปลว่า cow พลอยหาวัวที่ถือกล้อง' } },
      ],
      th: [
        { learn: 'cheese', rom: 'ชี{ส}', mean: 'ชีส (ตอนถ่ายรูป)' },
        { learn: 'cheeks', rom: 'ชี{คส์}', mean: 'แก้ม', react: { en: 'Cheeks? Sam pinches Barry’s cheeks. Barry is confused.', th: 'แก้มเหรอ แซมหยิกแก้มแบร์รี่ แบร์รี่งงเลย' } },
        { learn: 'chess', rom: 'เช{ส}', mean: 'หมากรุก', react: { en: 'Chess? Sam sets up a chess board on the bench.', th: 'หมากรุกเหรอ แซมตั้งกระดานหมากรุกบนม้านั่งซะแล้ว' } },
      ],
    },
  },
];

/** Level 3's stops (3.1 → 3.4): Phaya Naga's reading glasses, lost in the jungle while he ran from a moth. */
export const HUNT3: HuntStop[] = [
  {
    id: 'hunt.13',
    m: '3.1',
    tile: [80 + 52, 64 + 37],
    piece: { en: 'left lens', th: 'เลนส์ข้างซ้าย' },
    icon: '🔍',
    place: { en: 'where the stream leaves the jungle', th: 'ตรงที่ลำธารไหลออกจากป่า' },
    half: {
      en: { en: 'Phaya Naga got scared of a moth and ran, holding his glasses…', th: 'พญานาคากลัวผีเสื้อกลางคืน เลยถือแว่นวิ่งหนีไป…' },
      th: { en: '…The moth wasn’t even scary. A lens fell out where the stream leaves the jungle. Dig there.', th: '…ผีเสื้อตัวนั้นไม่น่ากลัวสักนิด เลนส์หลุดตกตรงที่ลำธารไหลออกจากป่า ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'กลัว', rom: 'glua', mean: 'scared' },
        { learn: 'เกลือ', rom: 'gluea', mean: 'salt', react: { en: 'เกลือ is salt. Ploy sprinkles salt on the moth. The moth is offended.', th: 'เกลือ แปลว่า salt พลอยโรยเกลือใส่ผีเสื้อ ผีเสื้องอนเลย' } },
        { learn: 'กล้วย', rom: 'glûai', mean: 'banana', react: { en: 'กล้วย is a banana. Ploy offers the moth a banana.', th: 'กล้วย แปลว่า banana พลอยยื่นกล้วยให้ผีเสื้อ' } },
      ],
      th: [
        { learn: 'scary', rom: 'สแกรี่', mean: 'น่ากลัว' },
        { learn: 'scared', rom: 'สแกร์{ด}', mean: 'กลัว', react: { en: 'Scared is how Phaya Naga felt. The moth itself was scary.', th: 'scared แปลว่ากลัว แบบพญานาคา ส่วนผีเสื้อต่างหากที่ scary' } },
        { learn: 'scarf', rom: 'สกา{ฟ}', mean: 'ผ้าพันคอ', react: { en: 'A scarf? Sam wraps the moth in a scarf. It looks cosy.', th: 'ผ้าพันคอเหรอ แซมเอาผ้าพันคอห่มผีเสื้อ ดูอุ่นดี' } },
      ],
    },
  },
  {
    id: 'hunt.14',
    m: '3.2',
    tile: [80 + 48, 64 + 25],
    piece: { en: 'right lens', th: 'เลนส์ข้างขวา' },
    icon: '🔍',
    place: { en: 'under the durian tree', th: 'ใต้ต้นทุเรียน' },
    half: {
      en: { en: 'Grandpa Mak thinks the best seat in the jungle is under the durian tree…', th: 'ตาผีหมากคิดว่าที่นั่งที่ดีที่สุดในป่าคือใต้ต้นทุเรียน…' },
      th: { en: '…and for once, Granny Phlu agrees. The other lens is under that tree. Dig there.', th: '…แล้วครั้งนี้ยายผีพลูก็เห็นด้วย เลนส์อีกข้างอยู่ใต้ต้นนั้น ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'คิด', rom: 'khít', mean: 'thinks' },
        { learn: 'คิ้ว', rom: 'khíu', mean: 'eyebrow', react: { en: 'คิ้ว is an eyebrow. Ploy stares at Grandpa Mak’s eyebrows. They are very bushy.', th: 'คิ้ว แปลว่า eyebrow พลอยจ้องคิ้วตาผีหมาก ดกมาก' } },
        { learn: 'ติด', rom: 'dtìt', mean: 'stuck', react: { en: 'ติด is “stuck”. Ploy checks whether Grandpa Mak is stuck to his seat. (A little.)', th: 'ติด แปลว่า stuck พลอยดูว่าตาผีหมากติดเก้าอี้ไหม (นิดหน่อย)' } },
      ],
      th: [
        { learn: 'agrees', rom: 'อะกรี{ส}', mean: 'เห็นด้วย' },
        { learn: 'angry', rom: 'แองกรี่', mean: 'โกรธ', react: { en: 'Angry? For once, nobody is angry. That’s the surprise.', th: 'โกรธเหรอ ครั้งนี้ไม่มีใครโกรธเลย นั่นแหละที่น่าแปลก' } },
        { learn: 'a tree', rom: 'อะ ทรี', mean: 'ต้นไม้', react: { en: 'A tree? There are a thousand trees here. Granny Phlu AGREES.', th: 'ต้นไม้เหรอ ที่นี่มีเป็นพันต้น ยายผีพลู AGREES ต่างหาก' } },
      ],
    },
  },
  {
    id: 'hunt.15',
    m: '3.3',
    tile: [80 + 46, 64 + 34], // the middle of the ring (map.ts: candles round X(46), Y(34))
    piece: { en: 'frame', th: 'กรอบแว่น' },
    icon: '🕯️',
    place: { en: 'in the middle of the ring of candles', th: 'กลางวงเทียน' },
    half: {
      en: { en: 'At Ghost Story Night, Phaya Naga sat in the ring of candles. Suddenly, a ghost said “Boo!”…', th: 'คืนเล่าเรื่องผี พญานาคานั่งอยู่ในวงเทียน อยู่ดีๆ ก็มีผีร้อง “แฮ่!”…' },
      th: { en: '…He jumped so high that, in the end, the frame fell in the middle of the candles. Dig there.', th: '…เขากระโดดสูงมาก ในที่สุดกรอบแว่นก็หล่นอยู่กลางวงเทียน ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'อยู่ดีๆ', rom: 'yùu dii-dii', mean: 'suddenly' },
        { learn: 'หมูดีๆ', rom: 'mǔu dii-dii', mean: 'good pork', react: { en: 'หมูดีๆ is “good pork”. Ploy goes looking for a butcher in the jungle.', th: 'หมูดีๆ แปลว่า good pork พลอยออกไปหาร้านหมูกลางป่า' } },
        { learn: 'ดูดีๆ', rom: 'duu dii-dii', mean: 'look carefully', react: { en: 'ดูดีๆ is “look carefully”. Good advice! But it’s not your word.', th: 'ดูดีๆ แปลว่า look carefully คำแนะนำดีนะ แต่ไม่ใช่คำของเรา' } },
      ],
      th: [
        { learn: 'in the end', rom: 'อิน ดิ เอน{ด}', mean: 'ในที่สุด' },
        { learn: 'in the sand', rom: 'อิน เดอะ แซน{ด}', mean: 'ในทราย', react: { en: 'In the sand? Sam looks for sand. There is no sand. Only candles.', th: 'ในทรายเหรอ แซมหาทราย ไม่มีทรายเลย มีแต่เทียน' } },
        { learn: 'in the hand', rom: 'อิน เดอะ แฮน{ด}', mean: 'ในมือ', react: { en: 'In his hand? If it were in his hand, he wouldn’t have lost it.', th: 'ในมือเหรอ ถ้าอยู่ในมือ เขาก็ไม่ทำหายสิ' } },
      ],
    },
  },
  {
    id: 'hunt.16',
    m: '3.4',
    tile: [80 + 8, 64 + 27],
    piece: { en: 'glasses case', th: 'กล่องแว่น' },
    icon: '👓',
    place: { en: 'under the banana tree tied with three-coloured cloth', th: 'ใต้ต้นกล้วยที่ผูกผ้าสามสี' },
    half: {
      en: { en: 'If you want the glasses back, ask the shy spirit of the banana tree…', th: 'ถ้าอยากได้แว่นคืน ไปถามผีขี้อายแห่งต้นกล้วย…' },
      th: { en: '…Of course she kept everything safe, in the case under her banana tree. Dig there.', th: '…แน่นอนสิ เธอเก็บไว้อย่างดีในกล่องแว่นใต้ต้นกล้วยของเธอ ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'ถ้า', rom: 'thâa', mean: 'if' },
        { learn: 'ทา', rom: 'thaa', mean: 'spread on', react: { en: 'ทา is “spread on”. Ploy spreads jam on the banana tree.', th: 'ทา แปลว่า spread on พลอยทาแยมบนต้นกล้วยซะแล้ว' } },
        { learn: 'ท้า', rom: 'tháa', mean: 'dare', react: { en: 'ท้า is “dare”. Ploy dares the banana tree to a staring contest. The tree wins.', th: 'ท้า แปลว่า dare พลอยท้าต้นกล้วยแข่งจ้องตา ต้นกล้วยชนะ' } },
      ],
      th: [
        { learn: 'Of course', rom: 'ออฟ คอร์{ส}', mean: 'แน่นอน' },
        { learn: 'Of curse', rom: 'ออฟ เคิร์{ส}', mean: 'คำสาป', react: { en: 'A curse? Every ghost in the grove gasps. Nobody wants a curse.', th: 'คำสาปเหรอ ผีทั้งดงกล้วยสะดุ้ง ไม่มีใครอยากโดนสาปนะ' } },
        { learn: 'Off course', rom: 'ออฟ คอร์{ส}', mean: 'หลงทาง', react: { en: '“Off course” means lost. That’s Phaya Naga, not you.', th: 'Off course แปลว่าหลงทาง นั่นพญานาคาต่างหาก ไม่ใช่เรา' } },
      ],
    },
    before: { en: 'Nang Tani peeks out from the tree and nods. Say the dig word:', th: 'นางตานีโผล่หน้าออกมาจากต้นกล้วยแล้วพยักหน้า พูดคำว่าขุด:' },
  },
];

/** Every level's hunt, in order. */
// Level 4 · The Lost Libretto: the four finished acts of Phaya Naga's opera, scattered on the island.
const IX = 146; // the island (map.ts)
const IY = 64;
export const HUNT4: HuntStop[] = [
  {
    id: 'hunt.17',
    m: '4.1',
    tile: [IX + 25, IY + 31],
    piece: { en: 'first act', th: 'องก์ที่หนึ่ง' },
    icon: '📜',
    place: { en: 'by the island pier', th: 'ข้างท่าเรือบนเกาะ' },
    half: {
      en: { en: 'Act One blew off the ferry when the cats started falling…', th: 'องก์ที่หนึ่งปลิวตกจากเรือข้ามฟากตอนแมวเริ่มร่วงลงมา…' },
      th: { en: '…It landed by the island pier, under a sleeping cat. Dig there.', th: '…ไปตกข้างท่าเรือบนเกาะ ใต้แมวที่นอนหลับอยู่ ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'ใจเย็นๆ', rom: 'jai-yen-yen', mean: 'calm down' },
        { learn: 'ใจร้อน', rom: 'jai-rórn', mean: 'impatient', react: { en: 'ใจร้อน is a hot heart: impatient. The sleeping cat wakes up, cross.', th: 'ใจร้อน แปลว่า impatient แมวที่หลับอยู่ตื่นขึ้นมาอย่างหงุดหงิด' } },
        { learn: 'ใจดี', rom: 'jai-dii', mean: 'kind', react: { en: 'ใจดี is kind. Lovely, but the cat still won’t move.', th: 'ใจดี แปลว่า kind น่ารักดี แต่แมวก็ยังไม่ยอมขยับ' } },
      ],
      th: [
        { learn: 'a piece of cake', rom: 'อะ พี{ซ} อ็อ{ฟ} เค{ก}', mean: 'ง่ายมาก หมูๆ' },
        { learn: 'a cup of tea', rom: 'อะ คั{พ} อ็อ{ฟ} ที', mean: 'ชาหนึ่งถ้วย', react: { en: 'A cup of tea? Sam pours one for the cat. Kind, but not easy.', th: 'ชาหนึ่งถ้วยเหรอ แซมรินชาให้แมว ใจดีนะ แต่ไม่ได้แปลว่าง่าย' } },
        { learn: 'a slice of bread', rom: 'อะ สไล{ซ} อ็อ{ฟ} เบร{ด}', mean: 'ขนมปังหนึ่งแผ่น', react: { en: 'A slice of bread is just toast. Easy is a piece of CAKE.', th: 'ขนมปังหนึ่งแผ่นก็แค่ขนมปัง ง่ายมากต้องเป็นเค้ก' } },
      ],
    },
  },
  {
    id: 'hunt.18',
    m: '4.2',
    tile: [IX + 17, IY + 22],
    piece: { en: 'second act', th: 'องก์ที่สอง' },
    icon: '📜',
    place: { en: 'under the feast table in the sala', th: 'ใต้โต๊ะงานเลี้ยงในศาลา' },
    half: {
      en: { en: 'The Headman Ghost used Act Two as a placemat…', th: 'ผีผู้ใหญ่บ้านเอาองก์ที่สองไปรองจาน…' },
      th: { en: '…and it slipped under the feast table in the sala. Dig there.', th: '…แล้วมันก็ลื่นหล่นลงไปใต้โต๊ะงานเลี้ยงในศาลา ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'เป็นเกียรติ', rom: 'bpen gìat', mean: 'an honour' },
        { learn: 'เป็นไข้', rom: 'bpen khâi', mean: 'have a fever', react: { en: 'เป็นไข้ is having a fever. The Headman Ghost feels your forehead.', th: 'เป็นไข้ แปลว่า have a fever ผีผู้ใหญ่บ้านเอามือแตะหน้าผากคุณ' } },
        { learn: 'เป็นไก่', rom: 'bpen gài', mean: 'is a chicken', react: { en: 'เป็นไก่ is “is a chicken”. A chicken under the table looks up, proud.', th: 'เป็นไก่ แปลว่า is a chicken ไก่ใต้โต๊ะเงยหน้าขึ้นมาอย่างภูมิใจ' } },
      ],
      th: [
        { learn: 'Cheers!', rom: 'เชียร์{ซ}', mean: 'ชนแก้ว!' },
        { learn: 'Chairs!', rom: 'แชร์{ซ}', mean: 'เก้าอี้!', react: { en: 'Chairs? Every ghost brings Sam a chair. Cheers, with ee, is the toast.', th: 'เก้าอี้เหรอ ผีทุกตนยกเก้าอี้มาให้แซม คำชนแก้วคือ Cheers เสียงอี' } },
        { learn: 'Cheese!', rom: 'ชี{ซ}', mean: 'ชีส!', react: { en: 'Cheese! Everyone smiles for a photo. Lovely. Wrong, but lovely.', th: 'ชีส! ทุกคนยิ้มถ่ายรูป น่ารักดี ผิดนะ แต่น่ารัก' } },
      ],
    },
  },
  {
    id: 'hunt.19',
    m: '4.3',
    tile: [IX + 42, IY + 29],
    piece: { en: 'third act', th: 'องก์ที่สาม' },
    icon: '📜',
    place: { en: 'on the shore by the comedy boat', th: 'บนฝั่งข้างเรือตลก' },
    half: {
      en: { en: 'Mae Yim and Mr Punchline both wanted Act Three for their show…', th: 'แม่ยิ้มกับมิสเตอร์พันช์ไลน์อยากได้องก์ที่สามไปเล่นในโชว์ทั้งคู่…' },
      th: { en: '…so they buried it on the shore by the comedy boat, to share. Dig there.', th: '…เลยฝังไว้บนฝั่งข้างเรือตลก จะได้แบ่งกัน ขุดตรงนั้น' },
    },
    tell: {
      en: [
        { learn: 'ขำ', rom: 'khǎm', mean: 'funny' },
        { learn: 'ขม', rom: 'khǒm', mean: 'bitter', react: { en: 'ขม is bitter. Ploy pulls the face you make at bitter melon.', th: 'ขม แปลว่า bitter พลอยทำหน้าเหมือนกินมะระ' } },
        { learn: 'คำ', rom: 'kham', mean: 'a word', react: { en: 'คำ is a word. Flat tone. Funny rises: khǎm.', th: 'คำ แปลว่า a word เสียงสามัญ ส่วนขำเสียงจัตวา' } },
      ],
      th: [
        { learn: 'funny', rom: 'ฟันนี่', mean: 'ตลก ขำ' },
        { learn: 'fun', rom: 'ฟัน', mean: 'สนุก', react: { en: 'Fun is enjoyable. Funny makes you laugh. Close!', th: 'fun แปลว่าสนุก funny แปลว่าตลก ใกล้แล้ว!' } },
        { learn: 'money', rom: 'มันนี่', mean: 'เงิน', react: { en: 'Money? Mr Punchline checks his pockets. Empty. He’s a seagull.', th: 'เงินเหรอ มิสเตอร์พันช์ไลน์ค้นกระเป๋า ว่างเปล่า เขาเป็นนกนางนวล' } },
      ],
    },
  },
  {
    id: 'hunt.20',
    m: '4.4',
    tile: [IX + 24, IY + 12],
    piece: { en: 'fourth act', th: 'องก์ที่สี่' },
    icon: '📜',
    place: { en: 'at the foot of the opera house steps', th: 'ที่ตีนบันไดโรงอุปรากร' },
    half: {
      en: { en: 'Phaya Naga threw Act Four down the opera house steps: “Not correct enough!”…', th: 'พญานาคาโยนองก์ที่สี่ลงบันไดโรงอุปรากร: “ยังถูกต้องไม่พอ!”…' },
      th: { en: '…It’s buried at the foot of the steps. Ask him nicely before you dig.', th: '…มันถูกฝังอยู่ที่ตีนบันได ขอเขาดีๆ ก่อนขุดนะ' },
    },
    tell: {
      en: [
        { learn: 'ตามใจ', rom: 'dtaam jai', mean: 'up to you' },
        { learn: 'ตามไป', rom: 'dtaam bpai', mean: 'follow', react: { en: 'ตามไป is follow. Phaya Naga follows you round the steps.', th: 'ตามไป แปลว่า follow พญานาคาเดินตามคุณรอบบันได' } },
        { learn: 'ตามหา', rom: 'dtaam hǎa', mean: 'look for', react: { en: 'ตามหา is look for. You already are!', th: 'ตามหา แปลว่า look for ก็กำลังหาอยู่นี่ไง!' } },
      ],
      th: [
        { learn: 'It’s up to you.', rom: 'อิท{ส} อั{พ} ทู ยู', mean: 'แล้วแต่คุณ' },
        { learn: 'It’s up to me.', rom: 'อิท{ส} อั{พ} ทู มี', mean: 'แล้วแต่ฉัน', react: { en: 'Up to ME? Phaya Naga folds his whole tail. Give him the choice.', th: 'แล้วแต่ฉันเหรอ พญานาคาขดหางทั้งหาง ให้เขาเป็นคนเลือกสิ' } },
        { learn: 'It’s under you.', rom: 'อิท{ส} อันเดอร์ ยู', mean: 'อยู่ใต้ตัวคุณ', react: { en: 'Under you? Sam looks under his own feet. Nothing.', th: 'อยู่ใต้ตัวคุณเหรอ แซมก้มดูใต้เท้าตัวเอง ไม่มีอะไร' } },
      ],
    },
  },
];

export const HUNTS: Hunt[] = [
  {
    level: 0,
    title: HUNT_TITLE,
    intro: HUNT_INTRO,
    pieces: { en: 'golden scales', th: 'เกล็ดทอง' },
    icon: '🐉',
    finale: { en: 'All four scales! Phaya Naga’s doorbell can ring again. Bring a buddy.', th: 'ครบสี่ชิ้นแล้ว! กริ่งของพญานาคาดังได้อีกครั้ง พาบัดดี้มาด้วยนะ' },
    stops: HUNT0,
  },
  {
    level: 1,
    title: { en: 'Auntie Jum’s Lost Recipe', th: 'สูตรที่หายไปของป้าผีจุ๋ม' },
    intro: {
      en: 'The Reunion Feast recipe was torn in two, and its ingredients got lost around the market. Find all five before the Great Lunch Rush.',
      th: 'สูตรงานเลี้ยงรวมญาติถูกฉีกเป็นสองท่อน วัตถุดิบหายไปทั่วตลาด หาให้ครบห้าอย่างก่อนศึกมื้อเที่ยง',
    },
    pieces: { en: 'ingredients', th: 'วัตถุดิบ' },
    icon: '🍲',
    finale: { en: 'All five ingredients! The Reunion Feast can be cooked. Bring a buddy for the Great Lunch Rush.', th: 'ครบห้าอย่างแล้ว! ทำอาหารงานเลี้ยงรวมญาติได้แล้ว พาบัดดี้มาลุยศึกมื้อเที่ยงด้วยนะ' },
    stops: HUNT1,
  },
  {
    level: 2,
    title: { en: 'Barry’s Lost Day', th: 'วันที่หายไปของแบร์รี่' },
    intro: {
      en: 'Barry woke up and can’t find his camera. The photos on his phone show yesterday. Follow his day around town.',
      th: 'แบร์รี่ตื่นมาแล้วหากล้องไม่เจอ รูปในมือถือบอกว่าเมื่อวานเขาไปไหนมา ตามรอยเขาไปรอบเมือง',
    },
    pieces: { en: 'clues', th: 'เบาะแส' },
    icon: '📸',
    finale: { en: 'Barry’s camera is back! Now bring a buddy and get him to the ferry in Rush Hour.', th: 'ได้กล้องแบร์รี่คืนแล้ว! ชวนบัดดี้มาช่วยกันพาเขาไปขึ้นเรือในชั่วโมงเร่งด่วนกัน' },
    stops: HUNT2,
  },
  {
    level: 3,
    title: { en: 'Phaya Naga’s Lost Glasses', th: 'แว่นที่หายไปของพญานาคา' },
    intro: {
      en: 'Phaya Naga ran from a moth and lost his reading glasses in the jungle. Find both lenses, the frame and the case.',
      th: 'พญานาคาวิ่งหนีผีเสื้อกลางคืนจนแว่นอ่านหนังสือหายในป่า หาเลนส์ทั้งสองข้าง กรอบแว่น และกล่องแว่นให้ครบ',
    },
    pieces: { en: 'pieces of his glasses', th: 'ชิ้นส่วนแว่น' },
    icon: '👓',
    finale: {
      en: 'Phaya Naga puts his glasses on, looks at you, and takes them off again. “I don’t think I need them to listen.” Now bring a buddy to the Midnight Bell.',
      th: 'พญานาคาใส่แว่น มองหน้าคุณ แล้วถอดออกอีกครั้ง “ข้าว่าไม่ต้องใช้แว่นก็ฟังได้” พาบัดดี้ไปที่ระฆังเที่ยงคืนกัน',
    },
    stops: HUNT3,
  },
  {
    level: 4,
    title: { en: 'The Lost Libretto', th: 'บทอุปรากรที่หายไป' },
    intro: {
      en: 'The four finished acts of Phaya Naga’s opera are scattered all over the island. Find them, so the Grammar Opera can go on.',
      th: 'บทอุปรากรสี่องก์ที่เขียนเสร็จแล้วของพญานาคากระจัดกระจายไปทั่วเกาะ หาให้ครบ อุปรากรไวยากรณ์จะได้เปิดแสดง',
    },
    pieces: { en: 'acts of the libretto', th: 'องก์ของบทอุปรากร' },
    icon: '📜',
    finale: {
      en: 'Four acts, back in order. The fifth page is still blank. “It needs two people,” says Khun Thong. Bring a buddy to the Grammar Opera.',
      th: 'ครบสี่องก์ เรียงกันแล้ว หน้าที่ห้ายังว่างอยู่ “ต้องใช้สองคน” ขุนทองบอก พาบัดดี้ไปที่อุปรากรไวยากรณ์กัน',
    },
    stops: HUNT4,
  },
];
/** Every stop of every hunt, in story order. */
export const ALL_STOPS: HuntStop[] = HUNTS.flatMap((h) => h.stops);
/** The hunt a stop belongs to. */
export const huntOf = (stop: HuntStop) => HUNTS.find((h) => h.stops.includes(stop))!;

/** The word you say to dig, in the language you're learning. */
export const DIG_WORD: Record<'en' | 'th', HuntPhrase> = {
  en: { learn: 'ขุด', rom: 'khùt', mean: 'dig' },
  th: { learn: 'Dig!', rom: 'ดิ{ก}!', mean: 'ขุด!' },
};

export const huntStop = (id: string) => ALL_STOPS.find((s) => s.id === id) ?? null;
