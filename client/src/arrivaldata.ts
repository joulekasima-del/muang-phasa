// The arrival story's lines as plain data (no browser code), so scripts/ can read them too.
// Reworked 2026-12-14 from the board notes (docs/storyboard/changes.md): the ride starts in
// the Sky Ferry's cabin, you fill in your own ticket (name, seat, gate), Phaya Naga's tail
// flicks out of the river, and Khun Malee welcomes you as a host, in your own language.

import type { Look } from '../../shared/protocol';

export type Bi = { en: string; th: string };
export type Scene = 'title' | 'cabin' | 'world' | 'river' | 'arrive' | 'hall' | 'desk' | 'inn';

/** The seats a traveller can get: always by a window. */
export const SEATS = ['3A', '4F', '5A', '6F', '7A', '8F', '9A'];

/** In the cabin, before the ticket: Khun Thong speaks both languages (you haven't picked yours yet). */
export const WAKE: Bi[] = [
  {
    en: "Wake up, traveller! We're nearly there. I'm Khun Thong, a myna bird, and the only one on this ferry who really speaks both Thai and English.",
    th: 'ตื่นได้แล้ว นักเดินทาง! ใกล้ถึงแล้วนะ ฉันชื่อขุนทอง เป็นนกขุนทอง และเป็นตัวเดียวบนเรือเหาะลำนี้ที่พูดได้ทั้งภาษาไทยและภาษาอังกฤษจริงๆ',
  },
  {
    en: 'Before we land: your ticket! Write your name on it, and tick the gate you are going to.',
    th: 'ก่อนลงจอด เอาตั๋วมานี่! เขียนชื่อของคุณ แล้วเลือกประตูที่คุณจะไป',
  },
];

/** The ticket: every label in both languages, since it's filled in before you pick a gate. */
export const TICKET = {
  title: { en: 'SKY FERRY', th: 'เรือเหาะ' },
  passenger: { en: 'Passenger', th: 'ผู้โดยสาร' },
  seat: { en: 'Seat', th: 'ที่นั่ง' },
  from: { en: 'From', th: 'จาก' },
  fromPlace: { en: 'Above the clouds', th: 'เหนือเมฆ' },
  to: { en: 'To', th: 'ถึง' },
  toPlace: { en: 'Sanuk Lands', th: 'สนุกแลนด์' },
  gate: { en: 'Gate', th: 'ประตู' },
  gates: {
    en: { name: 'The English Gate', sub: "I speak English, and I'm learning Thai" },
    th: { name: 'ประตูไทย', sub: 'ฉันพูดภาษาไทย และกำลังเรียนภาษาอังกฤษ' },
  },
  namePh: { en: 'Your name or nickname', th: 'ชื่อหรือชื่อเล่น' },
  needName: { en: 'Write your name first', th: 'เขียนชื่อก่อนนะ' },
  needGate: { en: 'Tick a gate', th: 'เลือกประตูก่อนนะ' },
  punch: { en: 'Punch my ticket', th: 'เจาะตั๋ว' },
};

type Line = { scene: Scene; who?: 'thong' | 'naga'; line: Bi };
/** After the ticket: everything is in your own language ({name} and {seat} are filled in). */
export const FERRY: Line[] = [
  {
    scene: 'cabin',
    line: {
      en: 'Seat {seat}, {name}! A window seat. Now look around: you are not the only one going to Sanuk Lands.',
      th: 'ที่นั่ง {seat} คุณ{name}! ติดหน้าต่างด้วย ลองมองรอบๆ สิ คุณไม่ใช่คนเดียวที่จะไปสนุกแลนด์นะ',
    },
  },
  {
    scene: 'cabin',
    line: {
      en: 'Auntie Noi takes this ferry every week, with a basket of mangoes for her grandchildren. Uncle Daeng’s rooster has never missed a trip. And the backpacker has been asleep since the first cloud.',
      th: 'ป้าน้อยนั่งเรือเหาะลำนี้ทุกอาทิตย์ หิ้วมะม่วงไปฝากหลานเต็มตะกร้า ไก่ของลุงแดงไม่เคยพลาดสักเที่ยว ส่วนหนุ่มแบกเป้คนนั้นหลับตั้งแต่ก้อนเมฆแรกแล้ว',
    },
  },
  {
    scene: 'world',
    line: {
      en: "Look out of the window. Below the clouds is Sanuk Lands: canals, markets, temples and lantern-lit streets. You'll love it.",
      th: 'มองออกไปนอกหน้าต่างสิ ใต้ก้อนเมฆนั่นคือสนุกแลนด์ มีทั้งคลอง ตลาด วัด และถนนที่ประดับโคมไฟ รับรองว่าต้องชอบ',
    },
  },
  {
    scene: 'world',
    line: {
      en: 'One small thing. The town has been split in two. One side speaks only Thai, the other only English. A very grumpy river naga did it.',
      th: 'มีเรื่องนิดหนึ่ง เมืองนี้ถูกแบ่งเป็นสองฝั่ง ฝั่งหนึ่งพูดแต่ภาษาไทย อีกฝั่งพูดแต่ภาษาอังกฤษ ฝีมือพญานาคขี้หงุดหงิดตัวหนึ่ง',
    },
  },
  { scene: 'river', who: 'naga', line: { en: '(thunder, and a huge scaly tail flicks out of the river) …I HEARD that.', th: '(ฟ้าร้องครืน หางเกล็ดใหญ่โผล่พ้นแม่น้ำ) …ข้าได้ยินนะ' } },
  { scene: 'cabin', line: { en: "…And he has very good ears. Long story. I'll tell you in the morning.", th: '…แล้วก็หูดีมากด้วย เรื่องยาว เดี๋ยวพรุ่งนี้เช้าเล่าให้ฟัง' } },
  {
    scene: 'arrive',
    line: {
      en: "We land at the dock, right between the two gates. It's the one place where both sides still meet. Everyone checks in at the same desk.",
      th: 'เราจะลงจอดที่ท่าเรือ ตรงกลางระหว่างสองประตูพอดี เป็นที่เดียวที่สองฝั่งยังมาเจอกัน ทุกคนเช็กอินที่เคาน์เตอร์เดียวกัน',
    },
  },
  {
    scene: 'hall',
    line: {
      en: "Here's the arrival hall. On the left, a Thai sign. On the right, an English one. Nobody has talked across this room in forty years.",
      th: 'นี่คืออาคารผู้โดยสาร ทางซ้ายป้ายภาษาไทย ทางขวาป้ายภาษาอังกฤษ สี่สิบปีแล้วที่ไม่มีใครคุยข้ามห้องนี้เลย',
    },
  },
];

/** Khun Malee at the welcome desk: a host who cares, speaking your own language. */
export const HOST = {
  name: { en: 'Khun Malee', th: 'คุณมาลี' },
  look: { skin: 1, hair: 1, hairColor: 0, outfit: 1, hat: 3 } as Look, // long hair
  hello: {
    en: "🙏 Welcome to Sanuk Lands! I'm Khun Malee. You must be tired after such a long flight. How was your journey?",
    th: '🙏 ยินดีต้อนรับสู่สนุกแลนด์ค่ะ ดิฉันชื่อมาลี เดินทางมาไกลคงเหนื่อยแย่เลย การเดินทางเป็นยังไงบ้างคะ',
  },
  journey: [
    {
      pick: { en: 'Lovely! I could see the whole town.', th: 'สนุกมาก เห็นทั้งเมืองเลย' },
      reply: { en: "I'm so glad! The view from the ferry is the best in town. Wait until you see it from the ground.", th: 'ดีใจจังค่ะ วิวจากเรือเหาะสวยที่สุดแล้ว แต่รอดูจากข้างล่างก่อนนะคะ สวยไม่แพ้กัน' },
    },
    {
      pick: { en: 'A bit bumpy…', th: 'โคลงเคลงนิดหน่อย…' },
      reply: { en: 'Oh no! Sit down a moment. Here, some cold lemongrass tea. It helps, I promise.', th: 'แย่จัง นั่งพักก่อนนะคะ นี่ค่ะ น้ำตะไคร้เย็นๆ ดื่มแล้วจะดีขึ้น รับรองค่ะ' },
    },
    {
      pick: { en: 'There was THUNDER!', th: 'มีฟ้าร้องด้วย!' },
      reply: { en: 'Ah, that was only Phaya Naga. He grumbles, but he has never once hurt a guest. You are safe here with us.', th: 'อ๋อ นั่นแค่พญานาคาบ่นค่ะ บ่นเก่ง แต่ไม่เคยทำร้ายแขกเลยสักคน อยู่กับเราปลอดภัยแน่นอนค่ะ' },
    },
  ],
  garland: {
    en: "🌼 This jasmine garland is for you. We make one for every guest, so you know you're welcome here.",
    th: '🌼 พวงมาลัยมะลินี้ให้คุณค่ะ เราร้อยให้แขกทุกคน ให้รู้ว่าที่นี่ยินดีต้อนรับคุณเสมอ',
  },
  ticket: {
    en: 'May I see your ticket? …{name}, seat {seat}, to {gate}. Wonderful. Let’s make your passport, and I’ll keep your ticket safe inside it.',
    th: 'ขอดูตั๋วหน่อยนะคะ …คุณ{name} ที่นั่ง {seat} ไป{gate} เยี่ยมเลยค่ะ มาทำหนังสือเดินทางกัน แล้วดิฉันจะเก็บตั๋วไว้ในเล่มให้นะคะ',
  },
  gateName: { en: { en: 'the English Gate', th: 'ประตูอังกฤษ' }, th: { en: 'the Thai Gate', th: 'ประตูไทย' } },
  sex: {
    en: 'How should I address you: Mr or Ms? In Thai, men end polite sentences with ครับ (khráp) and women with ค่ะ (khâ). Your phrases will use yours.',
    th: 'ให้ดิฉันเรียกคุณว่า Mr. หรือ Ms. ดีคะ จะได้เลือกเสียงที่ใช้อ่านประโยคให้คุณฟังด้วยค่ะ',
  },
  sexes: {
    en: ['👨 Mr <small>my phrases end with ครับ (khráp)</small>', '👩 Ms <small>my phrases end with ค่ะ (khâ)</small>'],
    th: ['👨 Mr. <small>ใช้เสียงผู้ชาย</small>', '👩 Ms. <small>ใช้เสียงผู้หญิง</small>'],
  },
  photo: { en: 'Now a photo for your passport. Make yourself look just the way you like. Smile!', th: 'ถ่ายรูปติดพาสปอร์ตกันค่ะ แต่งตัวให้เป็นแบบที่คุณชอบเลย ยิ้มหน่อยนะคะ' },
  from: { en: 'And where are you from? I love hearing where our guests come from.', th: 'แล้วคุณมาจากไหนคะ ดิฉันชอบฟังว่าแขกของเรามาจากที่ไหนบ้าง' },
  why: { en: 'What brings you to Sanuk Lands?', th: 'มาสนุกแลนด์ครั้งนี้ มาทำอะไรคะ' },
  whys: [
    {
      id: 'words',
      pick: { en: 'To learn Thai', th: 'มาเรียนภาษาอังกฤษ' },
      reply: { en: 'Then you came to the right place. Everyone here will help you, and nobody minds mistakes. Well… almost nobody.', th: 'มาถูกที่แล้วค่ะ ที่นี่ทุกคนยินดีช่วย ไม่มีใครถือเรื่องพูดผิด เอ่อ… เกือบทุกคนน่ะค่ะ' },
    },
    {
      id: 'friends',
      pick: { en: 'To make friends', th: 'มาหาเพื่อน' },
      reply: { en: "You'll find plenty. Half the town is waiting to meet someone from the other side.", th: 'เจอแน่นอนค่ะ คนครึ่งเมืองรอเจอเพื่อนจากอีกฝั่งอยู่' },
    },
    {
      id: 'explore',
      pick: { en: 'Just visiting', th: 'มาเที่ยว' },
      reply: { en: 'Then take your time. Every street has a story, and the aunties will happily tell you all of them.', th: 'งั้นค่อยๆ เที่ยวนะคะ ทุกถนนมีเรื่องเล่า และป้าๆ แถวนี้ยินดีเล่าให้ฟังทุกเรื่อง' },
    },
  ],
  done: {
    en: '🛂 There! Welcome to Sanuk Lands, {name}. Your room at the Lantern Inn is ready. If you need anything at all, come and find me here.',
    th: '🛂 เรียบร้อยค่ะ ยินดีต้อนรับสู่สนุกแลนด์นะคะ คุณ{name} ห้องของคุณที่โรงแรมโคมไฟพร้อมแล้ว ถ้าต้องการอะไร มาหาดิฉันที่นี่ได้เสมอนะคะ',
  },
};

/** Outside the Lantern Inn at night, under the Chiang Mai lanterns. */
export const INN: Bi[] = [
  {
    en: 'Look: the Lantern Inn! Lanna lanterns on every string, just like Chiang Mai at Yi Peng. Tonight you sleep here, Gate Walker.',
    th: 'ดูสิ โรงแรมโคมไฟ! โคมล้านนาแขวนเต็มทุกสาย เหมือนเชียงใหม่ช่วงยี่เป็งเลย คืนนี้นอนที่นี่นะ ผู้เดินผ่านประตู',
  },
  {
    en: "Only you can go into your room. Keep your things in the chest. Your welcome garland is already in there. Oh, and the mirror talks. Ignore it. It's very vain.",
    th: 'ห้องของคุณเข้าได้คนเดียวนะ เก็บของไว้ในหีบ พวงมาลัยต้อนรับก็อยู่ในหีบแล้ว อ้อ แล้วกระจกในห้องพูดได้ ไม่ต้องไปสนใจ หลงตัวเองมาก',
  },
  {
    en: "Sleep well. In the morning I'll tap on your window and tell you what happened to this town.",
    th: 'หลับฝันดีนะ พรุ่งนี้เช้าฉันจะไปเคาะหน้าต่าง แล้วเล่าให้ฟังว่าเกิดอะไรขึ้นกับเมืองนี้',
  },
];

/** Fills {name}, {seat} and {gate}. */
export const fillIn = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
