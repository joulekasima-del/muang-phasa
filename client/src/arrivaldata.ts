// The arrival story's lines as plain data (no browser code), so scripts/ can read them too.

import type { Lang, Look } from '../../shared/protocol';
import type { VoiceG } from './audiokey';

export type Bi = { en: string; th: string };
export type Scene = 'title' | 'world' | 'arrive' | 'hall' | 'desk' | 'memory1' | 'memory2' | 'memory3' | 'memory4' | 'memory5';

export const FERRY: { scene: Scene; line: Bi }[] = [
  {
    scene: 'world',
    line: {
      en: "Wake up, traveller! We're nearly there. I'm Khun Thong, the guide on this Sky Ferry.",
      th: 'ตื่นได้แล้ว นักเดินทาง! ใกล้ถึงแล้วนะ ฉันชื่อขุนทอง เป็นไกด์ประจำเรือเหาะลำนี้',
    },
  },
  {
    scene: 'world',
    line: {
      en: 'Below the clouds is Sanuk Lands, a new world dreamed up from the tastes and colours of Thailand: canals, markets, temples and lantern-lit streets.',
      th: 'ใต้ก้อนเมฆนั่นคือสนุกแลนด์ โลกใหม่ที่ได้แรงบันดาลใจจากรสชาติและสีสันของเมืองไทย มีทั้งคลอง ตลาด วัด และถนนที่ประดับโคมไฟ',
    },
  },
  {
    scene: 'world',
    line: {
      en: 'Everyone is welcome here. People speak Thai and English, and they help each other with both.',
      th: 'ที่นี่ต้อนรับทุกคน ผู้คนพูดทั้งภาษาไทยและภาษาอังกฤษ และช่วยกันฝึกทั้งสองภาษา',
    },
  },
  {
    scene: 'arrive',
    line: {
      en: "There it is! We'll land by the canal. First, a quick check-in at the arrival hall.",
      th: 'ถึงแล้ว! เราจะลงจอดริมคลอง แวะเช็กอินที่อาคารผู้โดยสารกันก่อนนะ',
    },
  },
];

/** The greeter at the welcome desk says hello to everyone in both languages. */
export const GREETER = {
  name: 'Khun Malee · คุณมาลี',
  hello: { th: 'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์นะคะ', rom: 'sà-wàt-dii kâ, yin-dii dtôn-ráp sùu sà-nùk-laen ná ká', en: 'Hello, and welcome to Sanuk Lands!' },
  garland: { th: 'พวงมาลัยดอกมะลิ ต้อนรับค่ะ', rom: 'puang-maa-lai dòk má-lí, dtôn-ráp kâ', en: 'A jasmine garland, to welcome you.' },
  practise: {
    en: 'Here, everyone helps each other with Thai and English. Which language would you like to practise?',
    th: 'ที่นี่ทุกคนช่วยกันฝึกทั้งภาษาไทยและภาษาอังกฤษ คุณอยากฝึกภาษาไหนคะ',
  },
};

export const OFFICER = {
  // For people practising Thai, Khun Malee speaks Thai (karaoke first, English meanings).
  en: {
    name: 'Khun Malee · คุณมาลี',
    g: 'f' as VoiceG,
    look: { skin: 1, hair: 1, hairColor: 0, outfit: 1, hat: 3 } as Look, // long hair
    lang: 'th' as Lang,
    hello: { th: 'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์', rom: 'sà-wàt-dii kâ, yin-dii dtôn-ráp sùu sà-nùk-laen', en: 'Hello! Welcome to Sanuk Lands.' },
    word: { th: 'สวัสดี', rom: 'sà-wàt-dii', en: 'hello' },
    passport: { th: 'ขอดูพาสปอร์ตหน่อยค่ะ', rom: 'kǒr duu páat-sà-bpòt nòi kâ', en: 'May I see your passport?' },
    name_: { th: 'คุณชื่ออะไรคะ', rom: 'kun chûe à-rai ká', en: "What's your name?" },
    sex: { th: 'คุณผู้ชายหรือคุณผู้หญิงคะ', rom: 'kun pûu-chaai rǔe kun pûu-yǐng ká', en: 'Sir or madam?' },
    photo: { th: 'ถ่ายรูปนะคะ ยิ้มหน่อย', rom: 'tàai rûup ná ká, yím nòi', en: 'Photo time. Smile!' },
    from: { th: 'มาจากไหนคะ', rom: 'maa jàak nǎi ká', en: 'Where are you from?' },
    why: { th: 'มาสนุกแลนด์ทำไมคะ', rom: 'maa sà-nùk-laen tam-mai ká', en: 'Why are you visiting?' },
    done: { th: 'เรียบร้อยค่ะ ขอให้สนุกนะคะ', rom: 'rîap-rói kâ, kǒr hâi sà-nùk ná ká', en: 'All done. Have fun!' },
    whys: [
      { id: 'words', th: 'มาเรียนภาษา', rom: 'maa rian paa-sǎa', en: 'To learn the language' },
      { id: 'friends', th: 'มาหาเพื่อน', rom: 'maa hǎa pûean', en: 'To make friends' },
      { id: 'explore', th: 'มาเที่ยว', rom: 'maa tîao', en: 'Just visiting' },
    ],
  },
  // For people practising English, Khun Malee speaks English (Thai meanings underneath).
  th: {
    name: 'Khun Malee · คุณมาลี',
    g: 'f' as VoiceG,
    look: { skin: 1, hair: 1, hairColor: 0, outfit: 1, hat: 3 } as Look,
    lang: 'en' as Lang,
    hello: { th: 'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์', rom: 'เฮล-โล! เวล-คัม ทู สะ-นุก แลนด์ส', en: 'Hello! Welcome to Sanuk Lands.' },
    word: { th: 'สวัสดี', rom: 'เฮล-โล', en: 'Hello' },
    passport: { th: 'ขอดูพาสปอร์ตหน่อยค่ะ', rom: 'เม ไอ ซี ยัวร์ พาส-ปอร์ต, พลีส', en: 'May I see your passport, please?' },
    name_: { th: 'คุณชื่ออะไรคะ', rom: 'วอทส์ ยัวร์ เนม', en: "What's your name?" },
    sex: { th: 'คุณผู้ชายหรือคุณผู้หญิงคะ', rom: 'มิส-เตอร์ ออร์ มิซ', en: 'Mr. or Ms.?' },
    photo: { th: 'ถ่ายรูปค่ะ ยิ้มหน่อย', rom: 'โฟ-โต ไทม์. สไมล์!', en: 'Photo time. Smile!' },
    from: { th: 'มาจากไหนคะ', rom: 'แวร์ อาร์ ยู ฟรอม', en: 'Where are you from?' },
    why: { th: 'มาเที่ยวทำไมคะ', rom: 'วาย อาร์ ยู วิ-ซิ-ติ้ง', en: 'Why are you visiting?' },
    done: { th: 'เรียบร้อยค่ะ ขอให้สนุกนะคะ', rom: 'ออล ดัน. แฮฟ ฟัน!', en: 'All done. Have fun!' },
    whys: [
      { id: 'words', th: 'มาเรียนภาษาอังกฤษ', rom: 'ทู เลิร์น อิง-ลิช', en: 'To learn English' },
      { id: 'friends', th: 'มาหาเพื่อน', rom: 'ทู เมค เฟรนด์ส', en: 'To make friends' },
      { id: 'explore', th: 'มาเที่ยว', rom: 'จัสท์ วิ-ซิ-ติ้ง', en: 'Just visiting' },
    ],
  },
};
