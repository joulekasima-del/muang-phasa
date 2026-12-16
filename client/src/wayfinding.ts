// Finding your way (docs/my-journey.md): the points of the compass, where every place is,
// what the signposts say, and the time of day, each in the language you're learning.
//
// - Directions: north, north-east… in English, and ทิศเหนือ… in Thai with its karaoke.
// - Places: every place in town and every place you walk out to, with its direction.
// - The clock: the time where you are, the Thai way (the six-hour clock: ตี, โมงเช้า, บ่าย,
//   เย็น, ทุ่ม) for Thai learners, the English way ("half past three") for English learners.

import { GATES, DOCK, roomAt, type RegionId, type ZoneId } from './map';
import { ZONE_NAMES } from './content';

export type DirKey = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export interface Word3 {
  en: string;
  th: string;
  rom: string;
}

export const DIRS: Record<DirKey, Word3 & { arrow: string }> = {
  N: { en: 'north', th: 'ทิศเหนือ', rom: 'thít nǔea', arrow: '↑' },
  NE: { en: 'north-east', th: 'ทิศตะวันออกเฉียงเหนือ', rom: 'thít dtà-wan-òk chǐang nǔea', arrow: '↗' },
  E: { en: 'east', th: 'ทิศตะวันออก', rom: 'thít dtà-wan-òk', arrow: '→' },
  SE: { en: 'south-east', th: 'ทิศตะวันออกเฉียงใต้', rom: 'thít dtà-wan-òk chǐang dtâi', arrow: '↘' },
  S: { en: 'south', th: 'ทิศใต้', rom: 'thít dtâi', arrow: '↓' },
  SW: { en: 'south-west', th: 'ทิศตะวันตกเฉียงใต้', rom: 'thít dtà-wan-dtòk chǐang dtâi', arrow: '↙' },
  W: { en: 'west', th: 'ทิศตะวันตก', rom: 'thít dtà-wan-dtòk', arrow: '←' },
  NW: { en: 'north-west', th: 'ทิศตะวันตกเฉียงเหนือ', rom: 'thít dtà-wan-dtòk chǐang nǔea', arrow: '↖' },
};
/** The four main points, for the compass rose. */
export const POINTS: DirKey[] = ['N', 'E', 'S', 'W'];

/** Which way (dx, dy) points, as one of the eight directions (north is up the map). */
export function dirOf(dx: number, dy: number): DirKey {
  const a = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = north, clockwise
  const keys: DirKey[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return keys[Math.round(((a + 360) % 360) / 45) % 8];
}

/** A place you can walk to: its name in both languages (with the Thai karaoke) and where it is. */
export interface Place {
  id: ZoneId;
  rom: string;
  x: number;
  y: number;
  icon: string;
  /** A place outside town (through a gate). */
  out?: RegionId;
}
const T = (t: number) => t * 16 + 8;
export const PLACES: Place[] = [
  { id: 'gateway', rom: 'thâa ruea hào', x: DOCK.x, y: DOCK.y, icon: '⛴️' },
  { id: 'plaza', rom: 'laan dtôn-máai sàk-sìt', x: T(33), y: T(18), icon: '🌳' },
  { id: 'market', rom: 'thà-nǒn dtà-làat', x: T(56), y: T(19), icon: '🛍️' },
  { id: 'garden', rom: 'sǔan bua wát gào', x: T(9), y: T(8), icon: '🪷' },
  { id: 'tea', rom: 'sǎa-laa náam-chaa', x: T(50), y: T(7), icon: '🍵' },
  { id: 'maphouse', rom: 'bâan phǎen-thîi', x: T(33), y: T(9), icon: '🗺️' },
  { id: 'festival', rom: 'laan thêet-sà-gaan', x: T(7), y: T(27), icon: '🎪' },
  { id: 'boathouse', rom: 'thâa náam glaang', x: T(55), y: T(34), icon: '🛶' },
];
const OUT_ROM: Record<RegionId, string> = {
  thaigarden: 'sǔan phàk sǔan khrua',
  jungle: 'wát gào glaang bpàa',
  mountain: 'doi mòk',
  muaythai: 'mùu-bâan muai thai',
  beach: 'hàat má-phráao',
  island: 'gò sǎm-nuan',
};
const OUT_ICON: Record<RegionId, string> = { thaigarden: '🥬', jungle: '🛕', mountain: '⛰️', muaythai: '🥊', beach: '🏖️', island: '🏝️' };
for (const g of GATES) PLACES.push({ id: g.to, rom: OUT_ROM[g.to], x: g.x, y: g.y, icon: OUT_ICON[g.to], out: g.to });

export const placeName = (p: Place) => ZONE_NAMES[p.id];
export const placeRom = (id: ZoneId) => PLACES.find((p) => p.id === id)?.rom ?? '';
export const placeIcon = (id: ZoneId) => PLACES.find((p) => p.id === id)?.icon ?? '📍';

/** What a signpost at (x, y) says: every place, nearest first (the place you're in is left out). */
export function signpost(x: number, y: number) {
  const region = roomAt(x, y);
  if (region) {
    // out of town: one arrow, the way home
    const g = GATES.find((gt) => gt.to === region.id);
    // the town lies the opposite way from the gate you took (the beach is south-east of town,
    // so town is north-west of the beach), however the path bends to get there
    const back: Record<DirKey, DirKey> = { N: 'S', NE: 'SW', E: 'W', SE: 'NW', S: 'N', SW: 'NE', W: 'E', NW: 'SE' };
    return g ? [{ place: null, dir: back[g.dir], far: Math.round(Math.hypot(region.exit.x - x, region.exit.y - y) / 16) }] : [];
  }
  return PLACES.map((p) => ({ place: p, dir: dirOf(p.x - x, p.y - y), far: Math.round(Math.hypot(p.x - x, p.y - y) / 16) }))
    .filter((r) => r.far > 4)
    .sort((a, b) => a.far - b.far)
    .slice(0, 8);
}

// ---------- the clock ----------

const TH_NUM = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const ROM_NUM = ['', 'nùeng', 'sǒong', 'sǎam', 'sìi', 'hâa', 'hòk', 'jèt', 'bpàet', 'gâo'];
/** A number 1–59 in Thai, and its karaoke. */
export function thaiNumber(n: number): [string, string] {
  if (n < 10) return [TH_NUM[n], ROM_NUM[n]];
  const t = Math.floor(n / 10);
  const u = n % 10;
  const tens: [string, string] = t === 1 ? ['สิบ', 'sìp'] : t === 2 ? ['ยี่สิบ', 'yîi-sìp'] : [TH_NUM[t] + 'สิบ', ROM_NUM[t] + '-sìp'];
  if (!u) return tens;
  const unit: [string, string] = u === 1 ? ['เอ็ด', 'èt'] : [TH_NUM[u], ROM_NUM[u]];
  return [tens[0] + unit[0], `${tens[1]}-${unit[1]}`];
}

/** The six parts of a Thai day: which hours each covers, and how you say an hour in it. */
export const THAI_DAY: { from: number; to: number; th: string; rom: string; en: string; eg: string }[] = [
  { from: 1, to: 5, th: 'ตี…', rom: 'dtii …', en: '1–5 am: “strike” (the night drum)', eg: 'ตีสอง dtii sǒong = 2 am' },
  { from: 6, to: 11, th: '…โมงเช้า', rom: '… mohng cháo', en: '6–11 am: “o’clock in the morning” (the gong)', eg: 'เจ็ดโมงเช้า jèt mohng cháo = 7 am' },
  { from: 12, to: 12, th: 'เที่ยง', rom: 'thîang', en: '12 noon', eg: 'เที่ยง thîang = noon' },
  { from: 13, to: 15, th: 'บ่าย…โมง', rom: 'bàai … mohng', en: '1–3 pm: “afternoon … o’clock”', eg: 'บ่ายสองโมง bàai sǒong mohng = 2 pm' },
  { from: 16, to: 18, th: '…โมงเย็น', rom: '… mohng yen', en: '4–6 pm: “o’clock in the evening”', eg: 'ห้าโมงเย็น hâa mohng yen = 5 pm' },
  { from: 19, to: 23, th: '…ทุ่ม', rom: '… thûm', en: '7–11 pm: counted again from one (the drum: “thûm”)', eg: 'สองทุ่ม sǒong thûm = 8 pm' },
  { from: 0, to: 0, th: 'เที่ยงคืน', rom: 'thîang khuen', en: '12 midnight', eg: 'เที่ยงคืน thîang khuen = midnight' },
];

/** The hour said the Thai way. */
function thaiHour(h: number): [string, string] {
  const n = (k: number) => thaiNumber(k);
  if (h === 0) return ['เที่ยงคืน', 'thîang khuen'];
  if (h <= 5) return [`ตี${n(h)[0]}`, `dtii ${n(h)[1]}`];
  if (h <= 11) return [`${n(h)[0]}โมงเช้า`, `${n(h)[1]} mohng cháo`];
  if (h === 12) return ['เที่ยง', 'thîang'];
  if (h === 13) return ['บ่ายโมง', 'bàai mohng'];
  if (h <= 15) return [`บ่าย${n(h - 12)[0]}โมง`, `bàai ${n(h - 12)[1]} mohng`];
  if (h <= 18) return [`${n(h - 12)[0]}โมงเย็น`, `${n(h - 12)[1]} mohng yen`];
  return [`${n(h - 18)[0]}ทุ่ม`, `${n(h - 18)[1]} thûm`];
}

const EN_NUM = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const EN_MIN: Record<number, string> = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };
const enPart = (h: number) => (h === 0 || h === 12 ? '' : h < 12 ? ' in the morning' : h < 18 ? ' in the afternoon' : h < 21 ? ' in the evening' : ' at night');

/** The time now (to the nearest five minutes), said both ways. */
export function timeWords(d = new Date()) {
  let h = d.getHours();
  let m = Math.round(d.getMinutes() / 5) * 5;
  if (m === 60) {
    m = 0;
    h = (h + 1) % 24;
  }
  // Thai: the hour, then "and a half" or the minutes
  const [hth, hrom] = thaiHour(h);
  const [mth, mrom] = m === 30 ? ['ครึ่ง', 'khrûeng'] : m ? [`${thaiNumber(m)[0]}นาที`, `${thaiNumber(m)[1]} naa-thii`] : ['', ''];
  const th = m === 30 ? `${hth}ครึ่ง` : mth ? `${hth} ${mth}` : hth;
  const rom = m === 30 ? `${hrom} ${mrom}` : mth ? `${hrom} ${mrom}` : hrom;
  // English: "half past three", "twenty to four", "noon"
  const h12 = (x: number) => EN_NUM[x % 12 === 0 ? 12 : x % 12];
  let en: string;
  if (m === 0) en = h === 12 ? 'noon' : h === 0 ? 'midnight' : `${h12(h)} o’clock`;
  else if (m <= 30) en = `${EN_MIN[m]} past ${h === 12 ? 'twelve' : h12(h)}`;
  else en = `${EN_MIN[60 - m]} to ${h12((h + 1) % 24)}`;
  const nextH = m > 30 ? (h + 1) % 24 : h;
  if (!(m === 0 && (h === 12 || h === 0))) en += enPart(nextH);
  const digits = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return { th, rom, en, digits, hour: h };
}
