// The arrival story's lines as plain data (no browser code), so scripts/ can read them too.

import type { Lang, Look } from '../../shared/protocol';
import type { VoiceG } from './audiokey';

export type Bi = { en: string; th: string };
export type Scene = 'title' | 'sky' | 'land' | 'hall' | 'desk';

export const FERRY: { scene: Scene; line: Bi }[] = [
  {
    scene: 'sky',
    line: {
      en: "Hi! I'm Khun Thong, a hill myna. Mynas copy human voices, so I'm great at languages! Welcome aboard the Sky Ferry.",
      th: 'สวัสดี! ฉันชื่อขุนทอง เป็นนกขุนทอง นกที่เลียนเสียงคนเก่งที่สุด เลยเก่งภาษามาก! ยินดีต้อนรับสู่เรือเหาะนะ',
    },
  },
  {
    scene: 'sky',
    line: {
      en: "We're flying to Sanuk Lands, where Thai speakers and English speakers meet, play and learn each other's language.",
      th: 'เรากำลังบินไปสนุกแลนด์ ดินแดนที่คนไทยและคนพูดภาษาอังกฤษมาเจอกัน เล่นด้วยกัน และสอนภาษากันและกัน',
    },
  },
  {
    scene: 'land',
    line: {
      en: 'Everything there has a name to learn: tap it, hear it, keep it. And everyone you meet is a language buddy!',
      th: 'ทุกอย่างที่นั่นมีชื่อให้เรียนรู้ แตะ ฟัง แล้วเก็บไว้ และทุกคนที่เจอคือเพื่อนฝึกภาษา!',
    },
  },
];

export const OFFICER = {
  // Visitors (learning Thai) meet Khun Malee, who speaks Thai.
  en: {
    name: 'Khun Malee',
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
  // Thai speakers (learning English) meet Officer Sam, who speaks English.
  th: {
    name: 'Officer Sam',
    g: 'm' as VoiceG,
    look: { skin: 0, hair: 0, hairColor: 3, outfit: 1, hat: 3 } as Look,
    lang: 'en' as Lang,
    hello: { th: 'สวัสดีครับ ยินดีต้อนรับสู่สนุกแลนด์', rom: 'เฮล-โล! เวล-คัม ทู สะ-นุก แลนด์ส', en: 'Hello! Welcome to Sanuk Lands.' },
    word: { th: 'สวัสดี', rom: 'เฮล-โล', en: 'Hello' },
    passport: { th: 'ขอดูพาสปอร์ตหน่อยครับ', rom: 'เม ไอ ซี ยัวร์ พาส-ปอร์ต, พลีส', en: 'May I see your passport, please?' },
    name_: { th: 'คุณชื่ออะไรครับ', rom: 'วอทส์ ยัวร์ เนม', en: "What's your name?" },
    sex: { th: 'คุณผู้ชายหรือคุณผู้หญิงครับ', rom: 'มิส-เตอร์ ออร์ มิซ', en: 'Mr. or Ms.?' },
    photo: { th: 'ถ่ายรูปครับ ยิ้มหน่อย', rom: 'โฟ-โต ไทม์. สไมล์!', en: 'Photo time. Smile!' },
    from: { th: 'มาจากไหนครับ', rom: 'แวร์ อาร์ ยู ฟรอม', en: 'Where are you from?' },
    why: { th: 'มาเที่ยวทำไมครับ', rom: 'วาย อาร์ ยู วิ-ซิ-ติ้ง', en: 'Why are you visiting?' },
    done: { th: 'เรียบร้อยครับ ขอให้สนุกนะครับ', rom: 'ออล ดัน. แฮฟ ฟัน!', en: 'All done. Have fun!' },
    whys: [
      { id: 'words', th: 'มาเรียนภาษาอังกฤษ', rom: 'ทู เลิร์น อิง-ลิช', en: 'To learn English' },
      { id: 'friends', th: 'มาหาเพื่อน', rom: 'ทู เมค เฟรนด์ส', en: 'To make friends' },
      { id: 'explore', th: 'มาเที่ยว', rom: 'จัสท์ วิ-ซิ-ติ้ง', en: 'Just visiting' },
    ],
  },
};
