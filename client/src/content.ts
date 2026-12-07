// Learning content for Khun Thong (ขุนทอง), the guide bird.
// Every phrase works both ways:
//   English speakers learning Thai see  th + rom (romanised Thai) + en (meaning)
//   Thai speakers learning English see en + enPron (Thai-script reading) + th (meaning)

import { VENDORS, type VendorId } from './vendors';
import type { ZoneId, SignId, NpcId } from './map';
import type { VoiceG } from './audiokey';

export interface Phrase {
  lvl?: 1 | 2 | 3; // 🌱 beginner (default), 🌿 some, 🌳 can chat
  en: string;
  th: string;
  rom: string; // how to say the Thai, for English speakers
  enPron: string; // how to say the English, written in Thai script
}
export interface Bi {
  en: string;
  th: string;
}

export const ZONE_NAMES: Record<ZoneId | 'town', Bi> = {
  town: { en: 'Muang Phasa', th: 'เมืองภาษา' },
  plaza: { en: 'Spirit Tree Plaza', th: 'ลานต้นไม้ศักดิ์สิทธิ์' },
  garden: { en: 'Lotus Temple Garden', th: 'สวนบัววัดเก่า' },
  tea: { en: 'Afternoon Tea Sala', th: 'ศาลาน้ำชายามบ่าย' },
  gateway: { en: 'Sky Ferry Dock', th: 'ท่าเรือเหาะ' },
  chess: { en: 'Board Game Sala', th: 'ศาลาบอร์ดเกม' },
  ramen: { en: 'Canal Ramen Stall', th: 'ร้านราเมนริมคลอง' },
  canal: { en: 'Floating Market Canal', th: 'คลองตลาดน้ำ' },
  houses: { en: 'Fun Lane', th: 'ซอยสนุก' },
  karaoke: { en: 'Karaoke Hall', th: 'ห้องคาราโอเกะ' },
  lounge: { en: 'Cushion Lounge', th: 'ห้องนั่งเล่นหมอนขวาน' },
  study: { en: 'Study Center', th: 'ศูนย์เรียนภาษา' },
  studylobby: { en: 'Study Center lobby', th: 'ล็อบบี้ศูนย์เรียนภาษา' },
  classA: { en: 'Classroom A', th: 'ห้องเรียน A' },
  classB: { en: 'Classroom B', th: 'ห้องเรียน B' },
  priv1: { en: 'Private room 1', th: 'ห้องเรียนเดี่ยว 1' },
  priv2: { en: 'Private room 2', th: 'ห้องเรียนเดี่ยว 2' },
  priv3: { en: 'Private room 3', th: 'ห้องเรียนเดี่ยว 3' },
  priv4: { en: 'Private room 4', th: 'ห้องเรียนเดี่ยว 4' },
  boardgames: { en: 'Board Game Sala', th: 'ศาลาบอร์ดเกม' },
  market: { en: 'Market Street', th: 'ถนนตลาด' },
  thaigarden: { en: 'Thai Garden', th: 'สวนผักสวนครัว' },
  beach: { en: 'Coconut Beach', th: 'หาดมะพร้าว' },
  mountain: { en: 'Misty Mountain', th: 'ดอยหมอก' },
};

export const PHRASES: Record<ZoneId, Phrase[]> = {
  studylobby: [],
  classA: [],
  classB: [],
  priv1: [],
  priv2: [],
  priv3: [],
  priv4: [],
  thaigarden: [],
  beach: [],
  mountain: [],
  plaza: [
    { en: 'Hello!', th: 'สวัสดีครับ / ค่ะ', rom: 'sà-wàt-dee kráp / kâ', enPron: 'เฮล-โล' },
    { en: "What's your name?", th: 'คุณชื่ออะไร', rom: 'kun chêu à-rai', enPron: 'วอทส์ ยัวร์ เนม' },
    { en: 'Nice to meet you.', th: 'ยินดีที่ได้รู้จัก', rom: 'yin-dee têe dâai rúu-jàk', enPron: 'ไนซ์ ทู มีท ยู' },
    { en: 'Where are you from?', th: 'คุณมาจากไหน', rom: 'kun maa jàak nǎi', enPron: 'แวร์ อาร์ ยู ฟรอม' },
    { en: 'Have you eaten yet?', th: 'กินข้าวหรือยัง', rom: 'gin kâao rʉ̌ʉ yang', enPron: 'แฮฟ ยู อีทเท่น เย็ท' },
    { lvl: 2, en: 'How long have you been learning?', th: 'เรียนมานานแค่ไหนแล้ว', rom: 'rian maa naan kâe nǎi láew', enPron: 'ฮาว ลอง แฮฟ ยู บีน เลิร์น-นิ่ง' },
    { lvl: 2, en: 'What do you do for work?', th: 'ทำงานอะไร', rom: 'tam-ngaan à-rai', enPron: 'วอท ดู ยู ดู ฟอร์ เวิร์ค' },
    { lvl: 3, en: 'You speak really well!', th: 'คุณพูดเก่งมากเลย', rom: 'kun pûut gèng mâak ləəi', enPron: 'ยู สปีค เรีย-ลี่ เวล' },
  ],
  tea: [
    { en: 'One Thai iced tea, please.', th: 'ขอชาเย็นหนึ่งแก้ว', rom: 'kǒr chaa-yen nʉ̀ng gâew', enPron: 'วัน ไท ไอซ์-ที พลีส' },
    { en: 'Less sweet, please.', th: 'หวานน้อย', rom: 'wǎan nói', enPron: 'เลส สวีท พลีส' },
    { en: 'How much is it?', th: 'เท่าไหร่ครับ / คะ', rom: 'tâo-rài kráp / ká', enPron: 'ฮาว มัช อีส อิท' },
    { en: 'This is delicious!', th: 'อร่อยมาก', rom: 'à-ròi mâak', enPron: 'ดิส อีส ดิ-ลิช-เชิส' },
    { lvl: 2, en: 'No ice, please.', th: 'ขอไม่ใส่น้ำแข็ง', rom: 'kǒr mâi sài nám-kǎeng', enPron: 'โน ไอซ์ พลีส' },
    { lvl: 2, en: 'What do you recommend?', th: 'มีอะไรแนะนำไหม', rom: 'mii à-rai náe-nam mǎi', enPron: 'วอท ดู ยู เรค-คอม-เมนด์' },
    { lvl: 3, en: 'Shall we order a snack to share?', th: 'สั่งขนมมากินด้วยกันไหม', rom: 'sàng kà-nǒm maa gin dûay-gan mǎi', enPron: 'แชล วี ออร์-เดอร์ อะ สแน็ค ทู แชร์' },
  ],
  garden: [
    { en: 'The weather is nice today.', th: 'วันนี้อากาศดี', rom: 'wan-née aa-gàat dee', enPron: 'เดอะ เวท-เธอร์ อีส ไนซ์ ทู-เดย์' },
    { en: 'What do you like to do?', th: 'คุณชอบทำอะไร', rom: 'kun chôp tam à-rai', enPron: 'วอท ดู ยู ไลค์ ทู ดู' },
    { en: 'The flowers are so pretty!', th: 'ดอกไม้สวยจัง', rom: 'dòk-máai sǔay jang', enPron: 'เดอะ ฟลาว-เวอร์ส อาร์ โซ พริท-ตี้' },
    { en: "Let's take a photo.", th: 'ถ่ายรูปกันเถอะ', rom: 'tàai rûup gan tə̀', enPron: 'เล็ทส์ เทค อะ โฟ-โต้' },
    { lvl: 2, en: 'Have you been to Thailand before?', th: 'เคยไปเมืองไทยไหม', rom: 'kəəi bpai mʉang-tai mǎi', enPron: 'แฮฟ ยู บีน ทู ไท-แลนด์ บิ-ฟอร์' },
    { lvl: 2, en: 'What is the weather like where you live?', th: 'ที่ที่คุณอยู่อากาศเป็นยังไง', rom: 'têe têe kun yùu aa-gàat bpen yang-ngai', enPron: 'วอท อีส เดอะ เวท-เธอร์ ไลค์ แวร์ ยู ลิฟ' },
    { lvl: 3, en: 'It feels so peaceful here.', th: 'ที่นี่สงบดีจัง', rom: 'têe-nîi sà-ngòp dee jang', enPron: 'อิท ฟีลส์ โซ พีซ-ฟูล เฮียร์' },
  ],
  ramen: [
    { en: 'One bowl of ramen, please.', th: 'ขอราเมนหนึ่งชาม', rom: 'kǒr raa-men nʉ̀ng chaam', enPron: 'วัน โบวล์ ออฟ รา-เมน พลีส' },
    { en: 'Not spicy, please.', th: 'ไม่เผ็ด', rom: 'mâi pèt', enPron: 'น็อท สไป-ซี่ พลีส' },
    { en: 'A little spicy.', th: 'เผ็ดนิดหน่อย', rom: 'pèt nít-nòi', enPron: 'อะ ลิท-เทิล สไป-ซี่' },
    { en: 'The bill, please.', th: 'เช็คบิลครับ / ค่ะ', rom: 'chék bin kráp / kâ', enPron: 'เดอะ บิล พลีส' },
    { lvl: 2, en: 'Extra noodles, please.', th: 'ขอเส้นเพิ่ม', rom: 'kǒr sên pə̂əm', enPron: 'เอ็กซ์-ตร้า นู้ด-เดิ้ลส์ พลีส' },
    { lvl: 2, en: 'Is this spicy?', th: 'อันนี้เผ็ดไหม', rom: 'an-née pèt mǎi', enPron: 'อีส ดิส สไป-ซี่' },
    { lvl: 3, en: 'Which do you like more, ramen or Thai noodles?', th: 'ชอบราเมนหรือก๋วยเตี๋ยวมากกว่ากัน', rom: 'chôp raa-men rʉ̌ʉ gǔay-tǐao mâak-gwàa gan', enPron: 'วิช ดู ยู ไลค์ มอร์ รา-เมน ออร์ ไท นู้ด-เดิ้ลส์' },
  ],
  chess: [
    { en: 'Do you want to play?', th: 'อยากเล่นด้วยกันไหม', rom: 'yàak lên dûay-gan mǎi', enPron: 'ดู ยู วอนท์ ทู เพลย์' },
    { en: 'Your turn.', th: 'ตาคุณ', rom: 'taa kun', enPron: 'ยัวร์ เทิร์น' },
    { en: 'You play really well!', th: 'เล่นเก่งมาก', rom: 'lên gèng mâak', enPron: 'ยู เพลย์ เรีย-ลี่ เวล' },
    { en: 'Checkmate!', th: 'รุกฆาต', rom: 'rúk-kâat', enPron: 'เช็ค-เมท' },
    { lvl: 2, en: 'Good move!', th: 'เดินดีมาก', rom: 'dəən dee mâak', enPron: 'กู๊ด มูฟ' },
    { lvl: 2, en: 'Can I take that move back?', th: 'ขอเดินใหม่ได้ไหม', rom: 'kǒr dəən mài dâai mǎi', enPron: 'แคน ไอ เทค แดท มูฟ แบ็ค' },
    { lvl: 3, en: "Let's play again tomorrow.", th: 'พรุ่งนี้มาเล่นกันอีกนะ', rom: 'prûng-née maa lên gan ìik ná', enPron: 'เล็ทส์ เพลย์ อะ-เกน ทู-มอร์-โร่' },
  ],
  houses: [
    { en: 'Can I join you?', th: 'ขอเข้าไปด้วยได้ไหม', rom: 'kǒr kâo bpai dûay dâai mǎi', enPron: 'แคน ไอ จอยน์ ยู' },
    { en: 'Come in!', th: 'เข้ามาเลย', rom: 'kâo maa ləəi', enPron: 'คัม อิน' },
    { en: 'Where are you going?', th: 'ไปไหน', rom: 'bpai nǎi', enPron: 'แวร์ อาร์ ยู โก-อิ้ง' },
    { en: 'See you later!', th: 'แล้วเจอกัน', rom: 'láew jəə gan', enPron: 'ซี ยู เล-เทอร์' },
  ],
  gateway: [
    { en: 'What are you reading?', th: 'อ่านอะไรอยู่', rom: 'àan à-rai yùu', enPron: 'วอท อาร์ ยู รีด-ดิ้ง' },
    { en: 'Do you like reading?', th: 'ชอบอ่านหนังสือไหม', rom: 'chôp àan nǎng-sʉ̌ʉ mǎi', enPron: 'ดู ยู ไลค์ รีด-ดิ้ง' },
    { en: 'Can you recommend a book?', th: 'แนะนำหนังสือหน่อยได้ไหม', rom: 'náe-nam nǎng-sʉ̌ʉ nòi dâai mǎi', enPron: 'แคน ยู เรค-คอม-เมนด์ อะ บุ๊ค' },
    { en: 'What does this word mean?', th: 'คำนี้แปลว่าอะไร', rom: 'kam née bplae wâa à-rai', enPron: 'วอท ดัส ดิส เวิร์ด มีน' },
  ],
  karaoke: [
    { en: "Let's sing together!", th: 'ร้องเพลงด้วยกันเถอะ', rom: 'róng pleng dûay-gan tə̀', enPron: 'เล็ทส์ ซิง ทู-เก็ธ-เธอร์' },
    { en: "What's your favourite song?", th: 'เพลงโปรดของคุณคือเพลงอะไร', rom: 'pleng bpròht kǒng kun keu pleng à-rai', enPron: 'วอทส์ ยัวร์ เฟ-เวอ-ริท ซอง' },
    { en: 'You sing so well!', th: 'ร้องเพลงเพราะมาก', rom: 'róng pleng práw mâak', enPron: 'ยู ซิง โซ เวล' },
    { en: 'One more song!', th: 'อีกเพลง!', rom: 'ìik pleng', enPron: 'วัน มอร์ ซอง' },
  ],
  lounge: [
    { en: 'Make yourself at home.', th: 'ตามสบายนะ', rom: 'taam sà-baai ná', enPron: 'เมค ยัวร์-เซลฟ์ แอท โฮม' },
    { en: 'Are you tired?', th: 'เหนื่อยไหม', rom: 'nʉ̀ay mǎi', enPron: 'อาร์ ยู ไท-เอิร์ด' },
    { en: "I'm so full!", th: 'อิ่มมาก', rom: 'ìm mâak', enPron: 'แอม โซ ฟูล' },
    { en: "Let's chat for a bit.", th: 'คุยกันหน่อย', rom: 'kui gan nòi', enPron: 'เล็ทส์ แชท ฟอร์ อะ บิท' },
  ],
  study: [
    { en: "I don't understand.", th: 'ไม่เข้าใจ', rom: 'mâi kâo-jai', enPron: 'ไอ ดอนท์ อัน-เดอร์-สแตนด์' },
    { en: 'Can you say that again?', th: 'พูดอีกทีได้ไหม', rom: 'pûut ìik tii dâai mǎi', enPron: 'แคน ยู เซย์ แดท อะ-เกน' },
    { en: 'How do you say this?', th: 'อันนี้พูดว่ายังไง', rom: 'an née pûut wâa yang-ngai', enPron: 'ฮาว ดู ยู เซย์ ดิส' },
    { en: 'Please speak slowly.', th: 'พูดช้าๆ หน่อย', rom: 'pûut cháa-cháa nòi', enPron: 'พลีส สปีค สโลว์-ลี่' },
  ],
  boardgames: [
    { en: 'Whose turn is it?', th: 'ตาใคร', rom: 'taa krai', enPron: 'ฮูส เทิร์น อีส อิท' },
    { en: 'Can I join your game?', th: 'ขอเล่นด้วยได้ไหม', rom: 'kǒr lên dûay dâai mǎi', enPron: 'แคน ไอ จอยน์ ยัวร์ เกม' },
    { en: 'That was fun!', th: 'สนุกมาก', rom: 'sà-nùk mâak', enPron: 'แดท วอส ฟัน' },
    { en: 'I won!', th: 'ฉันชนะแล้ว', rom: 'chǎn chá-ná láew', enPron: 'ไอ วอน' },
    { lvl: 2, en: 'Shall we play one more round?', th: 'เล่นอีกรอบไหม', rom: 'lên ìik rôp mǎi', enPron: 'แชล วี เพลย์ วัน มอร์ ราวนด์' },
    { lvl: 2, en: 'How do you play this game?', th: 'เกมนี้เล่นยังไง', rom: 'geem née lên yang-ngai', enPron: 'ฮาว ดู ยู เพลย์ ดิส เกม' },
    { lvl: 3, en: 'I almost lost!', th: 'เกือบแพ้แล้ว', rom: 'gʉ̀ap páe láew', enPron: 'ไอ ออล-โมสท์ ลอสท์' },
  ],
  market: [
    { en: 'Two of these, please.', th: 'ขออันนี้สองไม้', rom: 'kǒr an-níi sǒng mái', enPron: 'ทู ออฟ ดีส พลีส' },
    { en: 'How much is one pork skewer?', th: 'หมูปิ้งไม้ละเท่าไหร่', rom: 'mǔu-bpîng mái lá tâo-rài', enPron: 'ฮาว มัช อีส วัน พอร์ค สกิว-เวอร์' },
    { en: 'Sticky rice too, please.', th: 'ขอข้าวเหนียวด้วย', rom: 'kǒr kâao-nǐao dûay', enPron: 'สติก-กี้ ไรซ์ ทู พลีส' },
    { en: 'Lots of condensed milk, please.', th: 'ใส่นมข้นเยอะๆ', rom: 'sài nom-kôn yə́-yə́', enPron: 'ล็อทส์ ออฟ คอน-เดนสด์ มิลค์ พลีส' },
    { lvl: 2, en: 'Eat here or take away?', th: 'กินที่นี่หรือกลับบ้าน', rom: 'gin tîi-nîi rʉ̌ʉ glàp bâan', enPron: 'อีท เฮียร์ ออร์ เทค อะ-เวย์' },
    { lvl: 2, en: 'What is the most popular one?', th: 'อันไหนขายดีที่สุด', rom: 'an nǎi kǎai dii tîi-sùt', enPron: 'วอท อีส เดอะ โมสท์ ป๊อป-ปู-ล่าร์ วัน' },
    { lvl: 3, en: 'The night market is so lively!', th: 'ตลาดกลางคืนคึกคักจัง', rom: 'dtà-làat glaang-kʉʉn kʉ́k-kák jang', enPron: 'เดอะ ไนท์ มาร์-เก็ท อีส โซ ไลฟ์-ลี่' },
  ],
  canal: [
    { en: 'How much is this?', th: 'อันนี้เท่าไหร่', rom: 'an-née tâo-rài', enPron: 'ฮาว มัช อีส ดิส' },
    { en: 'Can you give me a discount?', th: 'ลดหน่อยได้ไหม', rom: 'lót nòi dâai mǎi', enPron: 'แคน ยู กิฟ มี อะ ดิส-เคานท์' },
    { en: "I'll take this one.", th: 'เอาอันนี้', rom: 'ao an-née', enPron: 'ไอล์ เทค ดิส วัน' },
    { en: 'Mango sticky rice', th: 'ข้าวเหนียวมะม่วง', rom: 'kâao-nǐao má-mûang', enPron: 'แมง-โก้ สติก-กี้ ไรซ์' },
    { lvl: 2, en: 'Is it sweet?', th: 'หวานไหม', rom: 'wǎan mǎi', enPron: 'อีส อิท สวีท' },
    { lvl: 2, en: "I'll take two, please.", th: 'เอาสองอัน', rom: 'ao sǒng an', enPron: 'ไอล์ เทค ทู พลีส' },
    { lvl: 3, en: "It's a bit expensive. How about 50 baht?", th: 'แพงไปหน่อย ห้าสิบบาทได้ไหม', rom: 'paeng bpai nòi, hâa-sìp bàat dâai mǎi', enPron: 'อิทส์ อะ บิท เอ็กซ์-เพน-ซิฟ ฮาว อะ-เบาท์ ฟิฟ-ตี้ บาท' },
  ],
};

/** Conversation cards drawn at tables — always shown in both languages. */
export const CARDS: (Bi & { rom: string })[] = [
  { en: 'What food do you miss most when you travel?', th: 'เวลาเดินทาง คุณคิดถึงอาหารอะไรที่สุด', rom: 'wee-laa dəən-taang, kun kít-tʉ̌ng aa-hǎan à-rai tîi-sùt' },
  { en: 'Why are you learning this language?', th: 'ทำไมคุณถึงเรียนภาษานี้', rom: 'tam-mai kun tʉ̌ng rian paa-sǎa níi' },
  { en: 'What did you do last weekend?', th: 'สุดสัปดาห์ที่แล้วคุณทำอะไร', rom: 'sùt-sàp-daa tîi-láew kun tam à-rai' },
  { en: 'Tea or coffee? Why?', th: 'ชาหรือกาแฟ? เพราะอะไร', rom: 'chaa rʉ̌ʉ gaa-fae? prór à-rai' },
  { en: 'Describe your hometown in three words.', th: 'อธิบายบ้านเกิดของคุณด้วยคำสามคำ', rom: 'à-tí-baai bâan-gə̀ət kǒng kun dûay kam sǎam kam' },
  { en: 'Is there a word in your language that is hard to translate?', th: 'มีคำไหนในภาษาของคุณที่แปลยากบ้าง', rom: 'mii kam nǎi nai paa-sǎa kǒng kun tîi bplae yâak bâang' },
  { en: 'What is your dream trip?', th: 'ทริปในฝันของคุณคือที่ไหน', rom: 'tríp nai fǎn kǒng kun kʉʉ tîi-nǎi' },
  { en: 'Spicy food: love it or no thanks?', th: 'อาหารเผ็ด ชอบหรือไม่ไหว', rom: 'aa-hǎan pèt, chôp rʉ̌ʉ mâi wǎi' },
  { en: 'What festival do you love most?', th: 'เทศกาลที่คุณชอบที่สุดคืออะไร', rom: 'têet-sà-gaan tîi kun chôp tîi-sùt kʉʉ à-rai' },
  { en: 'If you could live anywhere, where would it be?', th: 'ถ้าเลือกอยู่ที่ไหนก็ได้ คุณจะอยู่ที่ไหน', rom: 'tâa lʉ̂ak yùu tîi-nǎi gôr dâai, kun jà yùu tîi-nǎi' },
  { en: 'What does your morning look like?', th: 'ตอนเช้าของคุณเป็นยังไงบ้าง', rom: 'dton-cháao kǒng kun bpen yang-ngai bâang' },
  { en: 'Teach me one word you love.', th: 'สอนคำที่คุณชอบให้หนึ่งคำหน่อย', rom: 'sǒn kam tîi kun chôp hâi nʉ̀ng kam nòi' },
  { en: 'What movie or series do you recommend?', th: 'แนะนำหนังหรือซีรีส์สักเรื่องหน่อย', rom: 'náe-nam nǎng rʉ̌ʉ sii-rîi sàk rʉ̂ang nòi' },
  { en: 'What surprised you most about the other culture?', th: 'อะไรในอีกวัฒนธรรมที่ทำให้คุณแปลกใจที่สุด', rom: 'à-rai nai ìik wát-tá-ná-tam tîi tam-hâi kun bplàek-jai tîi-sùt' },
  { en: 'What music are you listening to these days?', th: 'ช่วงนี้ฟังเพลงอะไรอยู่', rom: 'chûang-níi fang pleeng à-rai yùu' },
  { en: 'What is the best meal you have ever had?', th: 'มื้ออาหารที่อร่อยที่สุดที่เคยกินคืออะไร', rom: 'mʉ́ʉ aa-hǎan tîi à-ròi tîi-sùt tîi kəəi gin kʉʉ à-rai' },
  { en: 'What do you do to relax?', th: 'คุณทำอะไรเพื่อผ่อนคลาย', rom: 'kun tam à-rai pʉ̂a pòn-klaai' },
  { en: 'Tell me about a funny language mistake you made.', th: 'เล่าเรื่องตลกตอนพูดภาษาผิดให้ฟังหน่อย', rom: 'lâo rʉ̂ang dtà-lòk dton pûut paa-sǎa pìt hâi fang nòi' },
  { en: 'Beach or mountains?', th: 'ทะเลหรือภูเขา', rom: 'tá-lee rʉ̌ʉ puu-kǎo' },
  { en: 'What is something you want to learn this year?', th: 'ปีนี้อยากเรียนรู้อะไรใหม่ๆ บ้าง', rom: 'bpii-níi yàak rian-rúu à-rai mài-mài bâang' },
  { en: 'What is your favourite Thai dish?', th: 'อาหารไทยจานโปรดของคุณคืออะไร', rom: 'aa-hǎan tai jaan bpròot kǒng kun kʉʉ à-rai' },
  { en: 'What was your first job?', th: 'งานแรกของคุณคืออะไร', rom: 'ngaan râek kǒng kun kʉʉ à-rai' },
  { en: 'Where would you take a friend visiting your city?', th: 'ถ้ามีเพื่อนมาเที่ยว คุณจะพาไปที่ไหนในเมืองของคุณ', rom: 'tâa mii pʉ̂an maa tîao, kun jà paa bpai tîi-nǎi nai mʉang kǒng kun' },
  { en: 'Do you have any pets?', th: 'คุณเลี้ยงสัตว์ไหม', rom: 'kun líang sàt mǎi' },
  { en: 'What is the hardest part of learning a language?', th: 'ส่วนที่ยากที่สุดของการเรียนภาษาคืออะไร', rom: 'sùan tîi yâak tîi-sùt kǒng gaan rian paa-sǎa kʉʉ à-rai' },
  { en: 'What did you want to be when you were a child?', th: 'ตอนเด็กๆ อยากเป็นอะไร', rom: 'dton dèk-dèk yàak bpen à-rai' },
  { en: 'What always makes you laugh?', th: 'อะไรที่ทำให้คุณหัวเราะได้ทุกครั้ง', rom: 'à-rai tîi tam-hâi kun hǔa-rór dâai túk kráng' },
  { en: 'Morning person or night owl?', th: 'คุณเป็นคนตื่นเช้าหรือนอนดึก', rom: 'kun bpen kon dtʉ̀ʉn cháao rʉ̌ʉ non dʉ̀k' },
];

/** Culture tips, written in the reader's own language about the culture they're learning. */
export const TIPS: { forEnglishSpeakers: string[]; forThaiSpeakers: string[] } = {
  forEnglishSpeakers: [
    'End sentences with ครับ (kráp) if you are male, or ค่ะ (kâ) if you are female. It makes everything polite.',
    'The wai 🙏 (palms together, small bow) is used to greet, thank and apologise. Younger people usually wai first.',
    'Thai has 5 tones. ใกล้ (glâi, near) and ไกล (glai, far) differ only by tone, so listen closely!',
    'Most Thais have a short nickname, like Ploy, Bank or Mint. It is normal to ask "What\'s your nickname?" (ชื่อเล่นอะไร).',
    'ไม่เป็นไร (mâi bpen rai), "no worries", is almost a philosophy. Use it when someone apologises.',
    '"Have you eaten yet?" (กินข้าวหรือยัง) is a friendly greeting, a bit like "How are you?"',
    'Address people older than you as พี่ (pîi) + their name, and younger people as น้อง (nóng).',
    'Thai writing has no spaces between words. A space marks the end of a sentence or a pause instead.',
    'จ้า (jâa) and นะ (ná) at the end of a sentence sound warm and friendly, as in ได้จ้า (dâai jâa), "sure!"',
    'Pointing with your feet, or touching someone on the head, is considered rude in Thailand.',
  ],
  forThaiSpeakers: [
    'เวลาฝรั่งถามว่า "How are you?" ตอบสั้นๆ ได้เลยว่า "Good, thanks! And you?" ไม่ต้องเล่ายาว',
    '"What do you do?" แปลว่า "คุณทำงานอะไร" ไม่ใช่ "คุณกำลังทำอะไรอยู่"',
    'อายุ น้ำหนัก และเงินเดือน ถือเป็นเรื่องส่วนตัวในวัฒนธรรมตะวันตก ไม่ควรถามตอนเพิ่งรู้จักกัน',
    '"Please" และ "Thank you" ใช้บ่อยมาก ทำหน้าที่คล้าย ครับ/ค่ะ ในภาษาไทย',
    'เวลาคุยกัน คนตะวันตกมักสบตา ถือว่าแสดงความจริงใจและตั้งใจฟัง',
    'คุยเรื่องอากาศเป็น small talk ที่ปลอดภัยที่สุด ลองพูดว่า "Lovely weather today!"',
    'ภาษาอังกฤษไม่มีวรรณยุกต์แบบไทย แต่ "เน้นเสียง" สำคัญมาก เช่น PHO-to กับ pho-TO-gra-pher',
    'คำว่า "Sorry" ใช้ได้ทั้งขอโทษและแสดงความเห็นใจ เช่น "Sorry to hear that" แปลว่า "เสียใจด้วยนะ"',
    'ถ้าฟังไม่ทัน พูดว่า "Could you say that again, please?" ได้เลย ไม่เสียมารยาทเลย',
    'ฝรั่งมักเรียกกันด้วยชื่อต้นเลย ไม่ต้องมีคำนำหน้าแบบ พี่/น้อง',
  ],
};

export const SIGNS: Record<SignId, { title: Bi; body: Bi }> = {
  plaza: {
    title: ZONE_NAMES.plaza,
    body: {
      en: 'The Spirit Tree understands every language. Make a wish, in the language you are learning!',
      th: 'ต้นไม้ศักดิ์สิทธิ์ฟังเข้าใจทุกภาษา ลองอธิษฐานด้วยภาษาที่คุณกำลังเรียนดูสิ!',
    },
  },
  garden: {
    title: ZONE_NAMES.garden,
    body: { en: 'A quiet garden beside the old temple. Sit with a friend and practise slowly.', th: 'สวนเงียบสงบข้างวัดเก่า นั่งคุยกับเพื่อนแล้วค่อยๆ ฝึกกันนะ' },
  },
  tea: {
    title: ZONE_NAMES.tea,
    body: { en: "Auntie Noi has poured tea here for a hundred years (she won't tell you her age).", th: 'ป้าน้อยชงชาที่นี่มาร้อยปีแล้ว (แต่ป้าไม่ยอมบอกอายุหรอกนะ)' },
  },
  chess: {
    title: ZONE_NAMES.chess,
    body: {
      en: 'Twelve game tables inside: Word Match, Snakes & Ladders, Checkers, Chess and more. Bring a friend (or make one here)!',
      th: 'ข้างในมีโต๊ะเกม 12 ตัว: จับคู่คำศัพท์ บันไดงู หมากฮอส หมากรุก และอีกเพียบ ชวนเพื่อนมา (หรือมาหาเพื่อนใหม่ที่นี่)!',
    },
  },
  ramen: {
    title: ZONE_NAMES.ramen,
    body: { en: "Chef Ken's stall by the canal. Spicy or not? Your call.", th: 'ร้านของเชฟเคนริมคลอง เผ็ดหรือไม่เผ็ด แล้วแต่คุณเลย' },
  },
  canal: {
    title: ZONE_NAMES.canal,
    body: { en: 'Boats bring fruit from faraway lands. Practise bargaining here!', th: 'เรือนำผลไม้มาจากแดนไกล มาฝึกต่อราคากันที่นี่!' },
  },
  market: {
    title: { en: 'Market Street', th: 'ถนนตลาด' },
    body: {
      en: 'Thai tea, curry, garlands, som tam, fresh fruit and a tailor, all on one street. Every shopkeeper has words to teach you!',
      th: 'ชาเย็น ข้าวแกง พวงมาลัย ส้มตำ ผลไม้สด และร้านตัดเสื้อ รวมอยู่ในถนนเดียว ทุกร้านมีคำศัพท์มาสอนคุณ!',
    },
  },
  rooms: {
    title: { en: 'Fun Lane', th: 'ซอยสนุก' },
    body: {
      en: 'The fun side of town: the Karaoke Hall and the Cushion Lounge, for up to 8 friends each. Everyone inside a room hears each other. More fun places are coming!',
      th: 'มุมสนุกของเมือง: ห้องคาราโอเกะ และห้องนั่งเล่นหมอนขวาน รับได้ห้องละ 8 คน ทุกคนในห้องได้ยินกัน ที่สนุกๆ อีกเพียบกำลังจะมา!',
    },
  },
};

// ---------- NPC practice dialogues ----------

export interface Line {
  text: string;
  pron: string;
  mean: string;
}
export interface Option extends Line {
  ok: boolean;
}
export interface Dialog {
  name: Bi;
  steps: { npc: Line; options: Option[] }[];
  end: Line;
}

/** Dialogues are keyed by the language the player is LEARNING. */
export const DIALOGS: Record<'noi' | 'ken' | 'lamai' | 'chai' | 'jit', Record<'th' | 'en', Dialog>> = {
  chai: {
    th: {
      name: { en: 'Uncle Chai', th: 'ลุงชัย' },
      steps: [
        {
          npc: { text: 'หมูปิ้งร้อนๆ ครับ ไม้ละสิบบาท', pron: 'mǔu-bpîng rón-rón kráp, mái lá sìp bàat', mean: 'Hot grilled pork! Ten baht a skewer.' },
          options: [
            { text: 'ตาคุณ', pron: 'taa kun', mean: 'Your turn.', ok: false },
            { text: 'ขอสามไม้', pron: 'kǒr sǎam mái', mean: 'Three skewers, please.', ok: true },
            { text: 'หวานน้อย', pron: 'wǎan nói', mean: 'Less sweet.', ok: false },
          ],
        },
        {
          npc: { text: 'เอาข้าวเหนียวด้วยไหมครับ', pron: 'ao kâao-nǐao dûay mǎi kráp', mean: 'Would you like sticky rice too?' },
          options: [
            { text: 'เอาครับ / ค่ะ ขอข้าวเหนียวด้วย', pron: 'ao kráp / kâ, kǒr kâao-nǐao dûay', mean: 'Yes, sticky rice too, please.', ok: true },
            { text: 'รุกฆาต', pron: 'rúk-kâat', mean: 'Checkmate!', ok: false },
            { text: 'ถ่ายรูปกันเถอะ', pron: 'tàai rûup gan tə̀', mean: "Let's take a photo.", ok: false },
          ],
        },
      ],
      end: { text: 'ทั้งหมดสี่สิบบาทครับ ขอบคุณครับ', pron: 'táng-mòt sìi-sìp bàat kráp, kòp-kun kráp', mean: "That's 40 baht in total. Thank you!" },
    },
    en: {
      name: { en: 'Uncle Chai', th: 'ลุงชัย' },
      steps: [
        {
          npc: { text: 'Hot grilled pork skewers! Ten baht each.', pron: 'ฮอท กริลด์ พอร์ค สกิว-เวอร์ส! เทน บาท อีช', mean: 'หมูปิ้งร้อนๆ ไม้ละสิบบาท' },
          options: [
            { text: 'Three skewers, please.', pron: 'ธรี สกิว-เวอร์ส พลีส', mean: 'ขอสามไม้', ok: true },
            { text: 'Your turn.', pron: 'ยัวร์ เทิร์น', mean: 'ตาคุณ', ok: false },
            { text: 'Checkmate!', pron: 'เช็ค-เมท', mean: 'รุกฆาต!', ok: false },
          ],
        },
        {
          npc: { text: 'Would you like sticky rice too?', pron: 'วู้ด ยู ไลค์ สติก-กี้ ไรซ์ ทู', mean: 'เอาข้าวเหนียวด้วยไหม' },
          options: [
            { text: 'Less sweet, please.', pron: 'เลส สวีท พลีส', mean: 'หวานน้อย', ok: false },
            { text: 'Yes, please!', pron: 'เยส พลีส', mean: 'เอาครับ / ค่ะ', ok: true },
            { text: 'See you later!', pron: 'ซี ยู เล-เทอร์', mean: 'แล้วเจอกัน', ok: false },
          ],
        },
      ],
      end: { text: "That's forty baht. Enjoy!", pron: 'แดทส์ ฟอร์-ตี้ บาท เอ็น-จอย', mean: 'ทั้งหมดสี่สิบบาท ทานให้อร่อยนะ' },
    },
  },
  jit: {
    th: {
      name: { en: 'Pa Jit', th: 'ป้าจิต' },
      steps: [
        {
          npc: { text: 'โรตีกล้วยไข่จ้า อร่อยมาก', pron: 'roh-dtii glûay kài jâa, à-ròi mâak', mean: 'Banana and egg roti! Very tasty.' },
          options: [
            { text: 'ไปไหน', pron: 'bpai nǎi', mean: 'Where are you going?', ok: false },
            { text: 'ถ่ายรูปกันเถอะ', pron: 'tàai rûup gan tə̀', mean: "Let's take a photo.", ok: false },
            { text: 'ขอหนึ่งอัน', pron: 'kǒr nʉ̀ng an', mean: 'One, please.', ok: true },
          ],
        },
        {
          npc: { text: 'ใส่นมข้นไหมจ๊ะ', pron: 'sài nom-kôn mǎi já', mean: 'Condensed milk on top?' },
          options: [
            { text: 'ใส่เยอะๆ เลย', pron: 'sài yə́-yə́ ləəi', mean: 'Lots, please!', ok: true },
            { text: 'ไม่ใส่', pron: 'mâi sài', mean: 'No, thanks.', ok: true },
            { text: 'รุกฆาต', pron: 'rúk-kâat', mean: 'Checkmate!', ok: false },
          ],
        },
      ],
      end: { text: 'สามสิบบาทจ้า ระวังร้อนนะ', pron: 'sǎam-sìp bàat jâa, rá-wang rón ná', mean: 'Thirty baht. Careful, it is hot!' },
    },
    en: {
      name: { en: 'Pa Jit', th: 'ป้าจิต' },
      steps: [
        {
          npc: { text: 'Banana roti! Fresh and hot.', pron: 'บะ-นา-น่า โร-ตี! เฟรช แอนด์ ฮอท', mean: 'โรตีกล้วย สดๆ ร้อนๆ' },
          options: [
            { text: 'Where are you from?', pron: 'แวร์ อาร์ ยู ฟรอม', mean: 'คุณมาจากไหน', ok: false },
            { text: 'One, please.', pron: 'วัน พลีส', mean: 'ขอหนึ่งอัน', ok: true },
            { text: 'Good move!', pron: 'กู๊ด มูฟ', mean: 'เดินดีมาก', ok: false },
          ],
        },
        {
          npc: { text: 'Condensed milk on top?', pron: 'คอน-เดนสด์ มิลค์ ออน ท็อป', mean: 'ราดนมข้นไหม' },
          options: [
            { text: 'Yes, lots please!', pron: 'เยส ล็อทส์ พลีส', mean: 'ใส่เยอะๆ เลย', ok: true },
            { text: 'I won!', pron: 'ไอ วอน', mean: 'ฉันชนะแล้ว', ok: false },
            { text: 'No, thank you.', pron: 'โน แธงค์ ยู', mean: 'ไม่ใส่ ขอบคุณ', ok: true },
          ],
        },
      ],
      end: { text: "Thirty baht. Careful, it's hot!", pron: 'เธอร์-ตี้ บาท แคร์-ฟูล อิทส์ ฮอท', mean: 'สามสิบบาท ระวังร้อนนะ' },
    },
  },
  lamai: {
    th: {
      name: { en: 'Auntie Lamai', th: 'ป้าละมัย' },
      steps: [
        {
          npc: { text: 'มะม่วงสุกๆ จ้า ลูกละสามสิบบาท', pron: 'má-mûang sùk-sùk jâa, lûuk lá sǎam-sìp bàat', mean: 'Ripe mangoes! 30 baht each.' },
          options: [
            { text: 'หวานน้อย', pron: 'wǎan nói', mean: 'Less sweet.', ok: false },
            { text: 'ลดหน่อยได้ไหม', pron: 'lót nòi dâai mǎi', mean: 'Can you give me a discount?', ok: true },
            { text: 'รุกฆาต', pron: 'rúk-kâat', mean: 'Checkmate!', ok: false },
          ],
        },
        {
          npc: { text: 'ได้จ้า ยี่สิบห้าบาท เอากี่ลูก', pron: 'dâai jâa, yîi-sìp-hâa bàat, ao gìi lûuk', mean: 'Okay, 25 baht. How many?' },
          options: [
            { text: 'เอาสองลูก', pron: 'ao sǒng lûuk', mean: 'Two, please.', ok: true },
            { text: 'ตาคุณ', pron: 'taa kun', mean: 'Your turn.', ok: false },
            { text: 'วันนี้อากาศดี', pron: 'wan-née aa-gàat dee', mean: 'The weather is nice today.', ok: false },
          ],
        },
      ],
      end: { text: 'ห้าสิบบาทจ้า ขอบคุณจ้า', pron: 'hâa-sìp bàat jâa, kòp-kun jâa', mean: "That's 50 baht. Thank you!" },
    },
    en: {
      name: { en: 'Auntie Lamai', th: 'ป้าละมัย' },
      steps: [
        {
          npc: { text: 'Sweet ripe mangoes! Thirty baht each.', pron: 'สวีท ไรพ์ แมง-โก้ส์! เธอร์-ตี้ บาท อีช', mean: 'มะม่วงสุกหวานๆ ลูกละสามสิบบาท' },
          options: [
            { text: 'Checkmate!', pron: 'เช็ค-เมท', mean: 'รุกฆาต!', ok: false },
            { text: 'Less sweet, please.', pron: 'เลส สวีท พลีส', mean: 'หวานน้อย', ok: false },
            { text: 'Can you give me a discount?', pron: 'แคน ยู กิฟ มี อะ ดิส-เคานท์', mean: 'ลดหน่อยได้ไหม', ok: true },
          ],
        },
        {
          npc: { text: 'Okay, twenty-five baht. How many would you like?', pron: 'โอ-เค ทเวน-ตี้ ไฟฟ์ บาท ฮาว เม-นี่ วู้ด ยู ไลค์', mean: 'ได้ ยี่สิบห้าบาท เอากี่ลูก' },
          options: [
            { text: 'Two, please.', pron: 'ทู พลีส', mean: 'สองลูก', ok: true },
            { text: 'Your turn.', pron: 'ยัวร์ เทิร์น', mean: 'ตาคุณ', ok: false },
            { text: 'Nice to meet you.', pron: 'ไนซ์ ทู มีท ยู', mean: 'ยินดีที่ได้รู้จัก', ok: false },
          ],
        },
      ],
      end: { text: "That's fifty baht. Thank you!", pron: 'แดทส์ ฟิฟ-ตี้ บาท แธงค์ ยู', mean: 'ห้าสิบบาทค่ะ ขอบคุณค่ะ' },
    },
  },
  noi: {
    th: {
      name: { en: 'Auntie Noi', th: 'ป้าน้อย' },
      steps: [
        {
          npc: { text: 'สวัสดีจ้า รับอะไรดีจ๊ะ', pron: 'sà-wàt-dee jâa, ráp à-rai dee já', mean: 'Hello dear! What would you like?' },
          options: [
            { text: 'ขอชาเย็นหนึ่งแก้วครับ / ค่ะ', pron: 'kǒr chaa-yen nʉ̀ng gâew kráp / kâ', mean: 'One Thai iced tea, please.', ok: true },
            { text: 'ไม่เผ็ด', pron: 'mâi pèt', mean: 'Not spicy.', ok: false },
            { text: 'รุกฆาต', pron: 'rúk-kâat', mean: 'Checkmate!', ok: false },
          ],
        },
        {
          npc: { text: 'หวานปกติไหมจ๊ะ', pron: 'wǎan bpòk-gà-tì mǎi já', mean: 'Normal sweetness?' },
          options: [
            { text: 'ตาคุณ', pron: 'taa kun', mean: 'Your turn.', ok: false },
            { text: 'หวานน้อยครับ / ค่ะ', pron: 'wǎan nói kráp / kâ', mean: 'Less sweet, please.', ok: true },
            { text: 'เช็คบิล', pron: 'chék bin', mean: 'The bill, please.', ok: false },
          ],
        },
      ],
      end: { text: 'ได้เลยจ้า ห้าสิบบาทจ้า', pron: 'dâai ləəi jâa, hâa-sìp bàat jâa', mean: "Sure thing! That's 50 baht." },
    },
    en: {
      name: { en: 'Auntie Noi', th: 'ป้าน้อย' },
      steps: [
        {
          npc: { text: 'Good afternoon! What can I get you?', pron: 'กู๊ด อาฟ-เตอร์-นูน! วอท แคน ไอ เก็ท ยู', mean: 'สวัสดีตอนบ่าย! รับอะไรดีคะ' },
          options: [
            { text: 'Checkmate!', pron: 'เช็ค-เมท', mean: 'รุกฆาต!', ok: false },
            { text: 'One Thai iced tea, please.', pron: 'วัน ไท ไอซ์-ที พลีส', mean: 'ขอชาเย็นหนึ่งแก้ว', ok: true },
            { text: 'Where are you from?', pron: 'แวร์ อาร์ ยู ฟรอม', mean: 'คุณมาจากไหน', ok: false },
          ],
        },
        {
          npc: { text: 'Would you like it sweet?', pron: 'วู้ด ยู ไลค์ อิท สวีท', mean: 'เอาหวานไหมคะ' },
          options: [
            { text: 'Less sweet, please.', pron: 'เลส สวีท พลีส', mean: 'หวานน้อย', ok: true },
            { text: 'Your turn.', pron: 'ยัวร์ เทิร์น', mean: 'ตาคุณ', ok: false },
            { text: 'Not spicy, please.', pron: 'น็อท สไป-ซี่ พลีส', mean: 'ไม่เผ็ด', ok: false },
          ],
        },
      ],
      end: { text: "Here you go! That's 50 baht.", pron: 'เฮียร์ ยู โก! แดทส์ ฟิฟ-ตี้ บาท', mean: 'ได้แล้วค่ะ! ห้าสิบบาทค่ะ' },
    },
  },
  ken: {
    th: {
      name: { en: 'Chef Ken', th: 'เชฟเคน' },
      steps: [
        {
          npc: { text: 'ยินดีต้อนรับครับ รับราเมนไหมครับ', pron: 'yin-dee dtôn-ráp kráp, ráp raa-men mǎi kráp', mean: 'Welcome! Would you like some ramen?' },
          options: [
            { text: 'วันนี้อากาศดี', pron: 'wan-née aa-gàat dee', mean: 'The weather is nice today.', ok: false },
            { text: 'หวานน้อย', pron: 'wǎan nói', mean: 'Less sweet.', ok: false },
            { text: 'ขอราเมนหนึ่งชามครับ / ค่ะ', pron: 'kǒr raa-men nʉ̀ng chaam kráp / kâ', mean: 'One bowl of ramen, please.', ok: true },
          ],
        },
        {
          npc: { text: 'เผ็ดไหมครับ', pron: 'pèt mǎi kráp', mean: 'Spicy?' },
          options: [
            { text: 'เผ็ดนิดหน่อย', pron: 'pèt nít-nòi', mean: 'A little spicy.', ok: true },
            { text: 'ไม่เผ็ด', pron: 'mâi pèt', mean: 'Not spicy.', ok: true },
            { text: 'ยินดีที่ได้รู้จัก', pron: 'yin-dee têe dâai rúu-jàk', mean: 'Nice to meet you.', ok: false },
          ],
        },
      ],
      end: { text: 'รอสักครู่นะครับ!', pron: 'ror sàk-krûu ná kráp', mean: 'Just a moment, please!' },
    },
    en: {
      name: { en: 'Chef Ken', th: 'เชฟเคน' },
      steps: [
        {
          npc: { text: 'Welcome! Ramen tonight?', pron: 'เวล-คัม! รา-เมน ทู-ไนท์', mean: 'ยินดีต้อนรับ! คืนนี้รับราเมนไหมครับ' },
          options: [
            { text: 'One bowl of ramen, please.', pron: 'วัน โบวล์ ออฟ รา-เมน พลีส', mean: 'ขอราเมนหนึ่งชาม', ok: true },
            { text: 'The flowers are so pretty!', pron: 'เดอะ ฟลาว-เวอร์ส อาร์ โซ พริท-ตี้', mean: 'ดอกไม้สวยจัง', ok: false },
            { text: 'Less sweet, please.', pron: 'เลส สวีท พลีส', mean: 'หวานน้อย', ok: false },
          ],
        },
        {
          npc: { text: 'Do you want it spicy?', pron: 'ดู ยู วอนท์ อิท สไป-ซี่', mean: 'เอาเผ็ดไหมครับ' },
          options: [
            { text: 'Nice to meet you.', pron: 'ไนซ์ ทู มีท ยู', mean: 'ยินดีที่ได้รู้จัก', ok: false },
            { text: 'A little spicy.', pron: 'อะ ลิท-เทิล สไป-ซี่', mean: 'เผ็ดนิดหน่อย', ok: true },
            { text: 'Not spicy, please.', pron: 'น็อท สไป-ซี่ พลีส', mean: 'ไม่เผ็ด', ok: true },
          ],
        },
      ],
      end: { text: 'Coming right up!', pron: 'คัม-มิ่ง ไรท์ อัพ', mean: 'ได้เลยครับ เดี๋ยวมา!' },
    },
  },
};

/** Who reads each NPC's lines aloud. */
export const NPC_VOICE: Record<keyof typeof DIALOGS, VoiceG> = { noi: 'f', ken: 'm', lamai: 'f', chai: 'm', jit: 'f' };

export const NPC_NAMES: Record<NpcId, Bi> = {
  noi: { en: 'Auntie Noi', th: 'ป้าน้อย' },
  ken: { en: 'Chef Ken', th: 'เชฟเคน' },
  som: { en: 'Uncle Som the gardener', th: 'ลุงส้ม คนสวน' },
  lamai: { en: 'Auntie Lamai', th: 'ป้าละมัย' },
  fah: { en: 'Nong Fah at the market stall', th: 'น้องฟ้า ร้านของฝาก' },
  chai: { en: 'Uncle Chai (moo ping)', th: 'ลุงชัย หมูปิ้ง' },
  jit: { en: 'Pa Jit (roti)', th: 'ป้าจิต โรตี' },
  mon: { en: 'Auntie Mon the gardener', th: 'ป้ามน คนสวน' },
  pong: { en: 'Ranger Pong', th: 'พี่ป้อง ผู้พิทักษ์ป่า' },
  ploy: { en: 'Ploy at reception', th: 'พลอย ประชาสัมพันธ์' },
  ...(Object.fromEntries(Object.values(VENDORS).map((v) => [v.id, v.name])) as Record<VendorId, Bi>),
};

export const COUNTRIES = [
  'Thailand',
  'United States',
  'United Kingdom',
  'Australia',
  'Canada',
  'Ireland',
  'New Zealand',
  'Philippines',
  'India',
  'Singapore',
  'Germany',
  'France',
  'Netherlands',
  'Japan',
  'China',
  'South Korea',
  'Laos',
  'Myanmar',
  'Other',
];

/** Emotes (keys 1-8). `say` ones also show a short label in the viewer's language. */
export const EMOTES: { e: string; en: string; th: string; say?: boolean }[] = [
  { e: '🙏', en: 'Wai (hello / thank you)', th: 'ไหว้' },
  { e: '👋', en: 'Wave', th: 'โบกมือ' },
  { e: '😂', en: 'Haha', th: 'ฮ่าๆ' },
  { e: '❤️', en: 'Love it', th: 'ชอบมาก' },
  { e: '👍', en: 'Nice!', th: 'เยี่ยม!' },
  { e: '🤔', en: 'Thinking…', th: 'กำลังคิด…' },
  { e: '❓', en: 'Say again?', th: 'พูดอีกทีได้ไหม?', say: true },
  { e: '🐢', en: 'Slower, please', th: 'ช้าๆ หน่อยนะ', say: true },
];

// ---------- Level helpers, word of the day ----------

export const LEVEL_OF = { beginner: 1, some: 2, chat: 3 } as const;
export const LEVEL_ICON = { 1: '🌱', 2: '🌿', 3: '🌳' } as const;
export const phraseLevel = (p: Phrase) => p.lvl ?? 1;

/** Every phrase id ("zone.index") in town. */
export function allPhraseIds() {
  return (Object.keys(PHRASES) as ZoneId[]).flatMap((z) => PHRASES[z].map((_, i) => `${z}.${i}`));
}

/** Same phrase for everyone on the same day. */
export function wordOfTheDay(date = new Date()) {
  const ids = allPhraseIds();
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return ids[(day * 2654435761) % ids.length];
}
