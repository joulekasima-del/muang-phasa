// The lesson card and "How it works" for each mission (docs/curriculum.md §2, Thai Talk Breaks'
// way of teaching): before the story, the card teaches the phrases you're about to use, word by
// word, with a goal; after it, one pattern of the language, shown with the words you just used.
//
// Text is in the player's own language: English for the English Gate (E-…), Thai for the Thai
// Gate (T-…). In `words`, the first part is the piece being learned (karaoke on the English Gate,
// English on the Thai Gate) and the second what it means.
// Levels 0 and 1 are written; the later levels get their notes next (open-town-vision.md §11).
// The Thai lines still need the owner's review.

export interface LessonNote {
  /** "I can…": what you'll be able to do after this mission. */
  goal: string;
  /** 🧩 Word by word. */
  words: [string, string][];
  /** 💡 One short tip on the card. */
  tip?: string;
  /** 📒 How it works: one pattern, shown with the words just used. */
  how: string;
}

export const LESSON_NOTES: Record<string, LessonNote> = {
  // ---------- English Gate: learning Thai ----------
  'E-0.1': {
    goal: 'I can say hello, thank you and sorry, politely.',
    words: [
      ['sà-wàt-dii', 'hello, and goodbye too'],
      ['khòop-khun', 'thank you'],
      ['khǒr-thôot', 'sorry, excuse me'],
      ['mâi bpen rai', 'never mind · you’re welcome · it’s OK'],
      ['khráp / khâ', 'the polite ending: khráp in a man’s voice, khâ in a woman’s'],
    ],
    tip: 'Say hello with a wai: palms together at your chest, then a small bow.',
    how: 'Thai makes anything polite with one little word at the end: khráp if you’re a man, khâ if you’re a woman. It goes by your voice, not by who you’re talking to. sà-wàt-dii khâ · khòop-khun khâ · khǒr-thôot khâ. Without it, you sound a bit rude, like a grumpy elephant.',
  },
  'E-0.2': {
    goal: 'I can hear that the tune of a Thai word changes what it means.',
    words: [
      ['maa (flat)', 'come'],
      ['máa (high)', 'horse'],
      ['mǎa (dips, then rises)', 'dog'],
      ['bpâa (falls)', 'auntie'],
      ['bpàa (low)', 'forest'],
    ],
    tip: 'The marks on the karaoke show the tune: a flat · à low · â falling · á high · ǎ rising.',
    how: 'Thai has five tones. The same sounds sung on a different tune are a different word: maa come · máa horse · mǎa dog. You don’t have to get them perfect today. Listen, copy the tune, and people will still understand you from the rest of the sentence.',
  },
  'E-0.3': {
    goal: 'I can count from 0 to 10.',
    words: [
      ['sǔun', '0'],
      ['nùeng', '1'],
      ['sǒong', '2'],
      ['sǎam', '3'],
      ['sìi', '4'],
      ['hâa', '5'],
      ['hòk', '6'],
      ['jèt', '7'],
      ['bpàet', '8'],
      ['gâo', '9'],
      ['sìp', '10'],
    ],
    tip: 'Five is hâa. Laugh "ha!" and let it fall.',
    how: 'Thai words never change for more than one: one coconut, five coconut, no "-s". To count things, the number goes after the thing, with a little "kind" word: má-phráao sǎam lûuk = coconut three (round things). You’ll meet more kind words at the market.',
  },
  'E-0.4': {
    goal: 'I can say my name, my nickname, where I’m from, and "nice to meet you".',
    words: [
      ['phǒm', 'I (a man says it)'],
      ['chǎn', 'I (a woman says it)'],
      ['chûe', 'is named, name'],
      ['chûe-lên', 'nickname'],
      ['maa jàak', 'come from'],
      ['yin-dii thîi dâi rúu-jàk', 'nice to meet you (glad to get to know you)'],
    ],
    how: 'Thai has no "am / is / are". You put the words side by side: phǒm chûe Tom = I named Tom. chǎn maa jàak Canada = I come from Canada. "I" depends on who you are: phǒm for men, chǎn for women. And almost everyone in Thailand has a short nickname (chûe-lên) that friends use every day.',
  },
  'E-1.1': {
    goal: 'I can order food, say how spicy, and ask the price.',
    words: [
      ['khǒr', 'may I have'],
      ['nùeng jaan', 'one plate'],
      ['mâi', 'not'],
      ['phèt', 'spicy'],
      ['nít-nòi', 'a little'],
      ['hòr · khùat', 'packet · bottle'],
      ['thâo-rài', 'how much'],
    ],
    tip: 'phèt (spicy) has a puff of air. Without it, bpèt is a duck.',
    how: 'To order: khǒr + the food + the number + its kind word. khǒr phàt-thai nùeng jaan = may I have pad thai, one plate. The kind word tells what you’re counting: jaan for plates, hòr for packets, khùat for bottles. And mâi in front of a word means "not": mâi phèt = not spicy.',
  },
  'E-1.2': {
    goal: 'I can ask a price, say it’s too much, and bargain.',
    words: [
      ['an-níi', 'this one'],
      ['thâo-rài', 'how much'],
      ['phaeng jang', 'so expensive'],
      ['lót', 'lower (the price)'],
      ['dâi mǎi', 'can you? is that OK?'],
      ['ao', 'I’ll take, I want'],
      ['róoi · hâa-sìp', 'hundred · fifty'],
    ],
    how: 'dâi mǎi at the end turns anything into a polite "can you?": lót dâi mǎi = lower, can you? sǒong róoi dâi mǎi = two hundred, OK? The answer is just dâi (can) or mâi dâi (can’t). Big numbers stack like blocks: sǎam róoi = three hundred, sǒong róoi hâa-sìp = two hundred fifty.',
  },
  'E-1.3': {
    goal: 'I can ask who someone is and talk about my family.',
    words: [
      ['nîi', 'this (one here)'],
      ['khrai', 'who'],
      ['mâe · phôr', 'mum · dad'],
      ['phîi', 'older brother or sister'],
      ['nóong', 'younger brother or sister'],
      ['khon', 'the kind word for people'],
      ['yaai', 'grandma (your mum’s mum)'],
    ],
    how: 'Thai cares who is older, not who is a boy or a girl: phîi is any older brother or sister, nóong any younger one. People are counted with khon: phîi nùeng khon = one older sibling. And Thai people call friends and even strangers phîi and nóong too, by age.',
  },
  'E-1.4': {
    goal: 'I can buy fruit by the piece, by the bunch and by the kilo.',
    words: [
      ['má-mûang', 'mango'],
      ['lûuk', 'the kind word for round things'],
      ['glûai · wǐi', 'banana · a hand of bananas'],
      ['gì-loh lá', 'per kilo'],
      ['thǎem', 'a free extra'],
    ],
    how: 'Every thing has its kind word: round fruit are lûuk (má-mûang sǒong lûuk = two mangoes), a bunch of bananas is wǐi. For a price by weight: the thing + gì-loh lá + the price. And mâi bpen rai, "never mind", is also the kind way to say "no, thanks".',
  },
  'E-1.★': {
    goal: 'I can call a dog, and say yes or no at the shop counter.',
    words: [
      ['maa nîi', 'come here'],
      ['bpai thîao gan', 'let’s go out (together)'],
      ['ùn', 'heat up'],
      ['dûai', 'please, too (makes it softer)'],
      ['mâi ráp', 'no, I don’t want it'],
      ['phôem', 'more, extra'],
    ],
    how: 'Shop questions end with mǎi: ùn mǎi? (heat it?) ráp thǔng mǎi? (take a bag?). Thai answers with the verb, not with "yes" or "no". To say yes, say the verb: ùn dûai = heat it, please. To say no, put mâi in front: mâi ráp = don’t take.',
  },

  // ---------- Thai Gate: learning English ----------
  'T-0.1': {
    goal: 'ฉันทักทายได้ทั้งวัน ถามว่าสบายดีไหม และบอกลาได้',
    words: [
      ['Hello · Hi', 'สวัสดี ใช้ได้ทั้งวัน กับทุกคน'],
      ['Good morning', 'สวัสดีตอนเช้า (จนถึงเที่ยง)'],
      ['Good afternoon', 'สวัสดีตอนบ่าย'],
      ['Good evening', 'สวัสดีตอนเย็น'],
      ['Good night', 'ราตรีสวัสดิ์ ใช้ตอนลาไปนอนเท่านั้น'],
    ],
    tip: 'How are you? ไม่ได้ถามจริงจัง ตอบสั้นๆ ว่า Good, thanks! And you? ก็พอ',
    how: 'ภาษาอังกฤษไม่มีคำลงท้ายอย่าง ครับ ค่ะ ความสุภาพอยู่ที่น้ำเสียงและการเลือกคำ และทักให้ตรงเวลา: Good morning ตอนเช้า Good afternoon ตอนบ่าย Good evening ตอนเย็น ส่วน Good night ใช้ตอนลาไปนอนเท่านั้น ไม่ใช่คำทักทาย',
  },
  'T-0.2': {
    goal: 'ฉันได้ยินความต่างของเสียงสั้นกับเสียงยาว และออกเสียงท้ายคำได้',
    words: [
      ['sheep', 'แกะ (เสียง อี ลากยาว)'],
      ['ship', 'เรือ (เสียง อิ สั้นๆ)'],
      ['bike', 'จักรยาน (ท้ายคำมีเสียง ค)'],
      ['rice', 'ข้าว (ท้ายคำมีเสียง ซ)'],
    ],
    tip: 'ในคำอ่าน ตัวที่ทำสีไว้ท้ายคำ คือเสียงที่ต้องออกให้ได้ยิน อย่ากลืน',
    how: 'ภาษาอังกฤษออกเสียงท้ายคำทุกคำ ถ้ากลืนเสียงท้าย จะกลายเป็นคำอื่น: rice ถ้าไม่มีเสียง ซ ฝรั่งจะได้ยินเป็น rye หรือ right ส่วน bike ถ้าไม่มีเสียง ค จะกลายเป็น buy เสียงสั้นยาวก็เปลี่ยนความหมาย: sheep (แกะ) ลากยาว ship (เรือ) สั้น',
  },
  'T-0.3': {
    goal: 'ฉันนับเลข 0 ถึง 10 เป็นภาษาอังกฤษได้',
    words: [
      ['zero', '0'],
      ['one', '1'],
      ['two', '2'],
      ['three', '3'],
      ['four', '4'],
      ['five', '5'],
      ['six', '6'],
      ['seven', '7'],
      ['eight', '8'],
      ['nine', '9'],
      ['ten', '10'],
    ],
    tip: 'three มีเสียง th (ปลายลิ้นแตะฟันบน) ไม่ใช่ tree ที่แปลว่าต้นไม้',
    how: 'ภาษาอังกฤษเปลี่ยนคำเมื่อมีมากกว่าหนึ่ง: one coconut แต่ three coconuts (เติม s) และไม่มีลักษณนามอย่าง ลูก หรือ ตัว ตัวเลขนำหน้าของเลย: มะพร้าวสามลูก = three coconuts',
  },
  'T-0.4': {
    goal: 'ฉันบอกชื่อ บอกว่ามาจากไหน และพูดว่ายินดีที่ได้รู้จักได้',
    words: [
      ['My name is…', 'ฉันชื่อ…'],
      ['I’m = I am', 'ฉัน… (เป็น / อยู่ / คือ)'],
      ['from', 'จาก'],
      ['Nice to meet you', 'ยินดีที่ได้รู้จัก'],
    ],
    how: 'ประโยคภาษาอังกฤษต้องมีคำว่า am / is / are เสมอ แม้ภาษาไทยจะไม่ใช้: My name IS Ton (ชื่อฉัน คือ ต้น) · I AM from Thailand (ฉัน มาจาก ไทย) ใช้ am กับ I ใช้ is กับ he / she / it และชื่อ ใช้ are กับ you / we / they พูดเร็วๆ ย่อได้: I am = I’m',
  },
  'T-1.1': {
    goal: 'ฉันสั่งอาหารและเครื่องดื่มอย่างสุภาพ และถามราคาได้',
    words: [
      ['I’d like…', 'ขอ… (แบบสุภาพ ย่อมาจาก I would like)'],
      ['please', 'คำสุภาพ วางท้ายประโยค'],
      ['not spicy', 'ไม่เผ็ด'],
      ['a / an', 'หนึ่ง (ของชิ้นเดียว)'],
      ['How much is it?', 'เท่าไหร่'],
    ],
    tip: 'พูดว่า Not spicy ไม่ใช่ No spicy',
    how: 'ของชิ้นเดียวต้องมี a หรือ an นำหน้า: a juice, a sandwich ถ้าคำถัดไปขึ้นต้นด้วยเสียงสระ (a e i o u) ใช้ an: an orange juice, an apple ภาษาไทยไม่มีคำนี้ คนไทยเลยลืมบ่อยที่สุด ป้าแต๋วถึงได้ดีใจจนจะร้องไห้',
  },
  'T-1.2': {
    goal: 'ฉันถามราคา บอกว่าแพงไป และต่อราคาได้',
    words: [
      ['How much are these?', 'อันนี้เท่าไหร่ (ของหลายชิ้น หรือของที่เป็นคู่)'],
      ['too expensive', 'แพงเกินไป'],
      ['a discount', 'ส่วนลด'],
      ['How about…?', '…ได้ไหม (เวลาเสนอ)'],
      ['I’ll take them', 'เอาอันนี้'],
    ],
    how: 'this กับ these และ is กับ are เปลี่ยนตามจำนวน: ชิ้นเดียว How much IS THIS? หลายชิ้น How much ARE THESE? ของที่มาเป็นคู่ อย่าง pants (กางเกง) shoes (รองเท้า) glasses (แว่นตา) นับเป็นหลายชิ้นเสมอ ส่วนหลักร้อยไม่เติม s: three hundred',
  },
  'T-1.3': {
    goal: 'ฉันถามว่านี่ใคร และเล่าเรื่องครอบครัวได้',
    words: [
      ['Who’s this?', 'นี่ใคร (ย่อมาจาก Who is this?)'],
      ['father · mother', 'พ่อ · แม่'],
      ['brother', 'พี่ชาย หรือ น้องชาย'],
      ['sister', 'พี่สาว หรือ น้องสาว'],
      ['grandmother', 'ยาย หรือ ย่า'],
      ['Do you have…?', 'มี…ไหม'],
    ],
    how: 'ภาษาอังกฤษบอกเพศ แต่ไม่บอกว่าแก่หรืออ่อนกว่า: brother คือพี่ชายหรือน้องชายก็ได้ ถ้าอยากบอก ต้องเติม older (พี่) หรือ younger (น้อง) มีหลายคนเติม s: two sisters ถามว่ามีไหม ใช้ Do you have…? ตอบว่า I have…',
  },
  'T-1.4': {
    goal: 'ฉันซื้อผลไม้ บอกจำนวน และถามราคาได้',
    words: [
      ['an apple', 'แอปเปิ้ลหนึ่งลูก'],
      ['two mangoes', 'มะม่วงสองลูก (เติม es)'],
      ['three bananas', 'กล้วยสามลูก (เติม s)'],
      ['each', 'ลูกละ ชิ้นละ'],
      ['a bag', 'ถุง'],
    ],
    how: 'ของหลายชิ้นเติม s: bananas ส่วนคำที่ลงท้ายด้วย o s sh ch มักเติม es: mangoes, peaches ไม่มีลักษณนามอย่าง ลูก หวี ให้ตัวเลขนำหน้าเลย: three bananas และถามราคาของหลายชิ้นใช้ are: How much ARE the bananas?',
  },
  'T-1.★': {
    goal: 'ฉันขอร้องอย่างสุภาพ และตอบรับหรือปฏิเสธที่ร้านได้',
    words: [
      ['Excuse me', 'ขอโทษนะ (พูดก่อนขออะไร)'],
      ['Could you…, please?', 'ช่วย…หน่อยได้ไหม'],
      ['Let’s…', '…กันเถอะ'],
      ['Yes, please', 'เอาครับ / เอาค่ะ'],
      ['No, thank you', 'ไม่เป็นไร ขอบคุณ'],
    ],
    how: 'ภาษาอังกฤษตอบด้วย Yes หรือ No แล้วเติม please หรือ thank you ให้สุภาพ: Yes, please. = เอาครับ/ค่ะ · No, thank you. = ไม่เป็นไร ขอบคุณ เวลาขอร้อง ใช้ Could you…, please? จะสุภาพกว่าสั่งตรงๆ: Could you move, please? ฟังดีกว่า Move! เยอะ แม้แต่กับหมา',
  },
};
