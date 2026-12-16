// The way-finding on screen (docs/my-journey.md): the compass and the clock under the top
// buttons, what a signpost says when you stand by it, the "which way" line of your mission,
// the mission of a player from the other gate who's near you (in your own language, so you can
// help), the place card when you walk through a gate, How to play, and the Water Jar.

import { bus, type App } from './app';
import { esc } from './util';
import { speak } from './speech';
import { DIRS, POINTS, dirOf, signpost, timeWords, THAI_DAY, placeRom, placeIcon, PLACES, type DirKey, type Word3 } from './wayfinding';
import { ZONE_NAMES } from './content';
import { MISSIONS, SCRIPT_DATA, gateLine, type Mission, type Track } from './gatesdata';
import { chapterNow, myTrack } from './chapters';
import type { RegionId, ZoneId } from './map';

type Modal = (html: string, onClose?: () => void) => { body: HTMLElement; close: () => void };
type Toast = (html: string, ms?: number, buttons?: { label: string; onClick: () => void }[], kind?: string) => void;
let app: App;
let openModal: Modal;
let toast: Toast;

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
/** Learning Thai? (an English speaker at the English Gate) */
const learnTh = () => app.learning === 'th';
/** In your own language. */
const tn = (b: { en: string; th: string }) => b[app.profile.native === 'th' ? 'th' : 'en'];
const thAttr = () => (app.profile.native === 'th' ? ' lang="th"' : '');

/** A word in the language you're learning, small and inline: karaoke first, then the Thai (and
 *  what it means); or the English, with the Thai under it for Thai speakers. */
function learnInline(w: Word3) {
  return learnTh()
    ? `<span class="kara">${esc(w.rom)}</span> <small lang="th">${esc(w.th)}</small>`
    : `<b lang="en">${esc(w.en)}</b> <small lang="th">${esc(w.th)}</small>`;
}
const sayIt = (w: Word3) => (learnTh() ? speak(w.th, 'th') : speak(w.en, 'en'));
const placeWord = (id: ZoneId): Word3 => ({ ...ZONE_NAMES[id], rom: placeRom(id) });

// ---------- the compass and the clock ----------

function renderHud() {
  const tw = timeWords();
  $('#wayClock').innerHTML = `<b>🕒 ${tw.digits}</b><span>${learnTh() ? `<span class="kara">${esc(tw.rom)}</span>` : `<span lang="en">${esc(tw.en)}</span>`}</span>`;
}

function openClock() {
  const tw = timeWords();
  const big = learnTh()
    ? `<div class="wy-big"><span class="kara">${esc(tw.rom)}</span><span class="th-script" lang="th">${esc(tw.th)}</span><small>${esc(tw.en)}</small></div>`
    : `<div class="wy-big"><b lang="en">${esc(tw.en)}</b><small lang="th">${esc(tw.th)}</small></div>`;
  const how = learnTh()
    ? `<p>Thai splits the day into parts, and each part counts its hours its own way:</p>
       <table class="wy-table">${THAI_DAY.map((d) => `<tr><td>${d.from === d.to ? `${d.from}:00` : `${d.from}–${d.to}`}</td><td><span class="kara">${esc(d.rom)}</span> <small lang="th">${esc(d.th)}</small></td><td><small>${esc(d.eg)}</small></td></tr>`).join('')}</table>
       <p class="wy-tip">💡 <b>thûm</b> is the sound of the evening drum and <b>dtii</b> means “strike”: long ago the hours were drummed and struck around town. Half past is <span class="kara">khrûeng</span> (ครึ่ง).</p>`
    : `<p lang="th">ภาษาอังกฤษบอกเวลาเป็น 12 ชั่วโมง แล้วบอกว่า “เลย” (past) หรือ “อีก…จะถึง” (to):</p>
       <table class="wy-table">
         <tr><td>3:00</td><td><b lang="en">three o’clock</b></td><td><small lang="th">สามโมง / บ่ายสาม</small></td></tr>
         <tr><td>3:15</td><td><b lang="en">quarter past three</b></td><td><small lang="th">สามโมงสิบห้า (quarter = หนึ่งในสี่)</small></td></tr>
         <tr><td>3:30</td><td><b lang="en">half past three</b></td><td><small lang="th">สามโมงครึ่ง</small></td></tr>
         <tr><td>3:40</td><td><b lang="en">twenty to four</b></td><td><small lang="th">อีกยี่สิบนาทีสี่โมง</small></td></tr>
         <tr><td>3:45</td><td><b lang="en">quarter to four</b></td><td><small lang="th">อีกสิบห้านาทีสี่โมง</small></td></tr>
       </table>
       <p class="wy-tip" lang="th">💡 in the morning = ตอนเช้า, in the afternoon = ตอนบ่าย, in the evening = ตอนเย็น, at night = ตอนกลางคืน</p>`;
  const { body } = openModal(`<div class="npc wy-card"><div class="story-head">🕒 ${esc(tn({ en: 'What time is it?', th: 'กี่โมงแล้ว' }))}</div>
    <p${thAttr()}>${esc(tn({ en: 'The time where you are, right now:', th: 'เวลาที่คุณอยู่ตอนนี้:' }))}</p>
    ${big}<div class="ob-nav"><button class="primary" data-say>🔊 ${esc(tn({ en: 'Listen', th: 'ฟัง' }))}</button></div>${how}</div>`);
  body.querySelector('[data-say]')!.addEventListener('click', () => (learnTh() ? speak(tw.th, 'th') : speak(tw.en, 'en')));
}

function openCompass() {
  const order: DirKey[] = ['NW', 'N', 'NE', 'W', 'E', 'SW', 'S', 'SE'];
  const cells = order.map((k, i) => `${i === 4 ? '<span class="wy-me">🧭</span>' : ''}<button class="wy-dir" data-d="${k}"><b>${DIRS[k].arrow}</b>${learnInline(DIRS[k])}${learnTh() ? `<small>${esc(DIRS[k].en)}</small>` : ''}</button>`).join('');
  const tip = learnTh()
    ? '💡 <b>dtà-wan</b> (ตะวัน) is the sun. East, <b>dtà-wan-òk</b>, is where the sun comes out (ออก); west, <b>dtà-wan-dtòk</b>, is where it falls (ตก). In between: <b>chǐang</b> (เฉียง), “slanting”.'
    : '💡 จำง่ายๆ เวียนตามเข็มนาฬิกาจากบน: <b lang="en">N</b>ever <b lang="en">E</b>at <b lang="en">S</b>oggy <b lang="en">W</b>affles = north, east, south, west. ทิศเฉียงเอามาต่อกันด้วยขีด: <b lang="en">north-east</b>';
  const { body } = openModal(`<div class="npc wy-card"><div class="story-head">🧭 ${esc(tn({ en: 'The compass', th: 'ทิศทั้งแปด' }))}</div>
    <p${thAttr()}>${esc(tn({ en: 'North is always up the map. Signposts and your mission say which way to go. Tap one to hear it.', th: 'ทิศเหนืออยู่ด้านบนของแผนที่เสมอ ป้ายบอกทางและภารกิจของคุณบอกว่าไปทางไหน แตะเพื่อฟัง' }))}</p>
    <div class="wy-rose">${cells}</div><p class="wy-tip"${thAttr()}>${tip}</p></div>`);
  body.addEventListener('click', (e) => {
    const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d as DirKey | undefined;
    if (d) sayIt(DIRS[d]);
  });
}

// ---------- the signpost ----------

function showPost(p: { x: number; y: number } | null) {
  const el = $('#signpost');
  if (!p) return void (el.hidden = true);
  const rows = signpost(p.x, p.y);
  el.innerHTML = `<div class="sp-head">🪧 ${esc(tn({ en: 'Signpost', th: 'ป้ายบอกทาง' }))}</div>${rows
    .map((r) => {
      const d = DIRS[r.dir];
      if (!r.place) return `<button class="sp-row" data-home><b class="sp-arrow">${d.arrow}</b><span>🏘️ ${esc(tn({ en: 'Back to town', th: 'กลับเข้าเมือง' }))}</span><small>${learnInline(d)}</small></button>`;
      const name = placeWord(r.place.id);
      const main = learnTh() ? `<span class="kara">${esc(name.rom)}</span> <small>${esc(name.en)}</small>` : `<b lang="en">${esc(name.en)}</b> <small lang="th">${esc(name.th)}</small>`;
      return `<button class="sp-row" data-x="${r.place.x}" data-y="${r.place.y}" data-d="${r.dir}"><b class="sp-arrow">${d.arrow}</b><span>${r.place.icon} ${main}</span><small>${learnInline(d)} · ${r.far} ${esc(tn({ en: 'm', th: 'ม.' }))}</small></button>`;
    })
    .join('')}<small class="sp-foot"${thAttr()}>${esc(tn({ en: 'Tap a place to walk there.', th: 'แตะชื่อที่เพื่อเดินไป' }))}</small>`;
  el.hidden = false;
}

// ---------- your mission: which way ----------

let lastGuide: { dx: number; dy: number; far: number; via: string | null } | null = null;
/** The "which way" line of the mission card. */
export function guideHtml() {
  const g = lastGuide;
  if (!g) return '';
  const d = DIRS[dirOf(g.dx, g.dy)];
  const via =
    g.via === 'back'
      ? ` · ${esc(tn({ en: 'back to town first', th: 'กลับเข้าเมืองก่อน' }))}`
      : g.via
        ? ` · ${placeIcon(g.via as ZoneId)} ${esc(tn({ en: `through the gate to ${ZONE_NAMES[g.via as ZoneId].en}`, th: `ผ่านประตูไป${ZONE_NAMES[g.via as ZoneId].th}` }))}`
        : '';
  return `<b class="sp-arrow">${d.arrow}</b> ${learnInline(d)} · ${g.far} ${esc(tn({ en: 'm', th: 'ม.' }))}${via}`;
}

// ---------- a player from the other gate: their mission, in your language ----------

const otherTrack = (): Track => (myTrack() === 'en' ? 'th' : 'en');
let nearKey = '';
function showNear(list: { id: string; name: string; ms: string; x: number; y: number }[]) {
  const el = $('#buddyMs');
  const shown = list.filter((p) => MISSIONS[otherTrack()].some((m) => m.id === p.ms)).slice(0, 2);
  const key = shown.map((p) => p.id + p.ms).join('|');
  if (key === nearKey) return;
  nearKey = key;
  if (!shown.length) return void (el.hidden = true);
  el.innerHTML = shown
    .map((p) => {
      const m = MISSIONS[otherTrack()].find((x) => x.id === p.ms)!;
      const phrases = learning(m).slice(0, 2);
      return `<div class="bm-card"><div class="bm-head">🤝 ${esc(tn({ en: `${p.name}'s mission`, th: `ภารกิจของ ${p.name}` }))}</div>
        <b${thAttr()}>${esc(tn(m.title))}</b><small${thAttr()}>${esc(tn(m.steps[0].go))}</small>
        ${phrases.length ? `<div class="bm-say"${thAttr()}>${esc(tn({ en: 'They’re learning to say (in your language!):', th: 'เขากำลังฝึกพูด (เป็นภาษาของคุณ!):' }))}${phrases.map((ph, i) => `<button class="bm-ph" data-say="${i}" data-ms="${esc(m.id)}">🔊 ${esc(ph)}</button>`).join('')}</div>` : ''}
        <button class="bm-go" data-ms="${esc(m.id)}"${thAttr()}>🚶 ${esc(tn({ en: 'Walk there together', th: 'เดินไปด้วยกัน' }))}</button></div>`;
    })
    .join('');
  el.hidden = false;
}
/** The phrases a mission's player learns: your own language, so you can say them for them. */
function learning(m: Mission) {
  const seen = new Set<string>();
  return (SCRIPT_DATA.missions[m.id]?.lines ?? [])
    .map((id) => gateLine(id))
    .filter((l) => l?.who === 'you' && l.learn && !seen.has(l.learn) && seen.add(l.learn))
    .map((l) => l!.learn!.replace(/[{}]/g, ''));
}
/** Where a mission happens (its first step's person or thing). */
function missionSpot(m: Mission) {
  const w = app.mapInfo()?.world;
  const at = m.steps[0].at;
  if (!w || at === 'thong' || at === 'inn.mirror') return null;
  const th = w.things.find((t) => t.id === at);
  if (th) return { x: th.x, y: th.y + 10 };
  const n = w.npcs.find((x) => x.id === at);
  return n ? { x: n.ix, y: n.iy + 6 } : null;
}

// ---------- How to play ----------

const HOWTO_KEY = 'mp.howto';
export function openHowToPlay() {
  try {
    localStorage.setItem(HOWTO_KEY, '1');
  } catch {
    /* blocked storage */
  }
  const row = (icon: string, keys: string, en: string, th: string) => `<tr><td class="ht-icon">${icon}</td><td class="ht-keys">${keys}</td><td${thAttr()}>${esc(tn({ en, th }))}</td></tr>`;
  const k = (s: string) => `<kbd>${s}</kbd>`;
  openModal(`<div class="npc wy-card ht"><div class="story-head">🎮 ${esc(tn({ en: 'How to play', th: 'วิธีเล่น' }))}</div>
    <p class="ht-lead"${thAttr()}>${esc(tn({ en: 'This is your journey. Your character, your missions, your town to walk. Players from the other gate are on their own journeys: meet them, help each other, and go on together.', th: 'นี่คือการเดินทางของคุณ ตัวละครของคุณ ภารกิจของคุณ เมืองที่คุณเดินได้ทุกที่ ผู้เล่นจากอีกประตูก็มีการเดินทางของเขา เจอกัน ช่วยกัน แล้วไปต่อด้วยกัน' }))}</p>
    <table class="ht-table">
      ${row('🚶', `${k('W')}${k('A')}${k('S')}${k('D')} ${k('←')}${k('↑')}${k('→')}${k('↓')}`, 'Walk. Or click / tap where you want to go. On a phone: the joystick.', 'เดิน หรือคลิก / แตะตรงที่อยากไป บนมือถือ: ใช้จอยสติ๊ก')}
      ${row('🏃', k('Shift'), 'Hold to run', 'กดค้างเพื่อวิ่ง')}
      ${row('💬', `${k('E')} ${k('Space')} ${k('Enter')}`, 'Talk to someone or use something next to you (or click on them)', 'คุยกับคนหรือใช้ของที่อยู่ข้างๆ (หรือคลิกที่เขา)')}
      ${row('🧭', '', 'Your mission is top left. The yellow arrow at your feet points the way; “Walk there” takes you.', 'ภารกิจของคุณอยู่มุมซ้ายบน ลูกศรสีเหลืองที่เท้าชี้ทาง กด “เดินไป” แล้วตัวละครจะเดินไปเอง')}
      ${row('🪧', '', 'Stand by a signpost to see the way to every place', 'ยืนข้างป้ายบอกทาง จะเห็นทางไปทุกที่')}
      ${row('🚪', '', 'Walk into a gate at the edge of town: the garden, the jungle, the mountain, the village, the beach', 'เดินเข้าประตูที่ขอบเมือง: สวนผัก ป่า ภูเขา หมู่บ้านมวย ชายหาด')}
      ${row('☁️', k('R'), 'Your Cloud Room (your mirror and your chest)', 'ห้องบนเมฆของคุณ (กระจกและหีบ)')}
      ${row('🗺️', k('Tab'), 'Your Journey: every mission and where it is', 'เส้นทางของคุณ: ทุกภารกิจและอยู่ที่ไหน')}
      ${row('🐦', k('G'), 'Your passport and Word Book', 'พาสปอร์ตและสมุดคำศัพท์')}
      ${row('🎙️', k('V'), 'Hold to talk (when voice is on)', 'กดค้างเพื่อพูด (เมื่อเปิดเสียง)')}
      ${row('😊', `${k('1')}–${k('8')}`, 'Emotes', 'อีโมต')}
      ${row('❓', k('H'), 'This page', 'หน้านี้')}
      ${row('✖️', k('Esc'), 'Close a window', 'ปิดหน้าต่าง')}
    </table></div>`);
}

// ---------- the Water Jar (the water bearer: docs/my-journey.md) ----------

const MINE = 'mp.jar.mine';
let town: number | null = null;
const mine = () => Number(localStorage.getItem(MINE)) || 0;
function pour() {
  try {
    localStorage.setItem(MINE, String(mine() + 1));
  } catch {
    /* blocked storage */
  }
  app.net.send({ t: 'jar', pour: true });
  toast(`💧 <b>${esc(tn({ en: 'A drop for the Water Jar!', th: 'หยดน้ำหนึ่งหยดลงโอ่ง!' }))}</b> ${esc(tn({ en: 'You helped someone. The whole town’s jar fills a little.', th: 'คุณช่วยคนอื่น โอ่งของทั้งเมืองเต็มขึ้นอีกนิด' }))}`, 5000);
}
function openJar() {
  app.net.send({ t: 'jar' });
  const all = town ?? mine();
  const full = Math.min(100, Math.round((100 * (all % 1000)) / 1000));
  openModal(`<div class="npc wy-card jar"><div class="story-head">🏺 ${esc(tn({ en: 'The Water Jar of Sanuk Lands', th: 'โอ่งน้ำแห่งสนุกแลนด์' }))}</div>
    <div class="jar-pic"><i style="height:${Math.max(6, full)}%"></i><span>💧 ${all}</span></div>
    <p class="jar-thong"${thAttr()}>🐦 ${esc(tn({
      en: '“The age of the two fish is ending: two fish tied together, each swimming its own way, like our two gates. The age of the water bearer is coming: everyone pours what they know into one jar, for everyone.”',
      th: '“ยุคของปลาสองตัวกำลังจะจบ ปลาสองตัวผูกกันไว้แต่ว่ายไปคนละทาง เหมือนสองประตูของเรา ยุคของผู้แบกหม้อน้ำกำลังมา ทุกคนเทสิ่งที่ตัวเองรู้ลงโอ่งใบเดียว ให้ทุกคน”',
    }))}</p>
    <p${thAttr()}>${esc(tn({ en: 'Phaya Naga gives the land its water. Here, the water is what we know. Each time you help someone (teach a buddy a word, pass a Buddy Trial together), a drop goes in, for the whole town.', th: 'พญานาคาให้น้ำแก่แผ่นดิน ที่นี่ น้ำคือสิ่งที่เรารู้ ทุกครั้งที่คุณช่วยใคร (สอนคำให้บัดดี้ ผ่านบททดสอบคู่หูด้วยกัน) น้ำหนึ่งหยดจะลงโอ่ง ให้ทั้งเมือง' }))}</p>
    <p class="jar-mine"${thAttr()}>${esc(tn({ en: `Drops you have poured: ${mine()}`, th: `น้ำที่คุณเทลงไปแล้ว: ${mine()} หยด` }))}${town === null ? '' : ` · ${esc(tn({ en: `the whole town: ${town}`, th: `ทั้งเมือง: ${town}` }))}`}</p></div>`);
}

// ---------- setup ----------

export function initWayUI(o: { app: App; openModal: Modal; toast: Toast; onGuide: () => void }) {
  app = o.app;
  openModal = o.openModal;
  toast = o.toast;
  const hud = document.createElement('div');
  hud.id = 'wayHud';
  hud.innerHTML = `<button id="wayCompass" title="Compass"><span class="wc-n">N</span>🧭</button><button id="wayClock" title="Clock"></button>`;
  $('#ui').appendChild(hud);
  // just under the top buttons, however tall they are (one row, or a 2 × 2 square on phones)
  const btns = $('.top-btns');
  const place = () => (hud.style.top = `${Math.round(btns.getBoundingClientRect().bottom + 6)}px`);
  // (the buttons can slide down, e.g. under a notice, so keep checking)
  setInterval(place, 400);
  place();
  for (const [id, cls] of [['signpost', 'panel'], ['buddyMs', 'panel']]) {
    const el = document.createElement('div');
    el.id = id;
    el.className = cls;
    el.hidden = true;
    $('#ui').appendChild(el);
  }
  renderHud();
  setInterval(renderHud, 20_000);
  $('#wayClock').addEventListener('click', () => !app.modalOpen && openClock());
  $('#wayCompass').addEventListener('click', () => !app.modalOpen && openCompass());
  void POINTS;

  bus.on('signpost', (p: { x: number; y: number } | null) => showPost(p));
  $('#signpost').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.sp-row');
    if (!b) return;
    if (b.dataset.home !== undefined) {
      const info = app.mapInfo();
      const room = info?.me.room;
      if (room) bus.emit('walkTo', { x: info!.world.spawn.x, y: info!.world.spawn.y });
      return;
    }
    if (b.dataset.d) sayIt(DIRS[b.dataset.d as DirKey]);
    bus.emit('walkTo', { x: Number(b.dataset.x), y: Number(b.dataset.y) + 18 });
  });
  bus.on('guide', (g: typeof lastGuide) => {
    lastGuide = g;
    o.onGuide();
  });
  bus.on('nearPlayers', showNear);
  $('#buddyMs').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    const m = b && MISSIONS[otherTrack()].find((x) => x.id === b.dataset.ms);
    if (!b || !m) return;
    if (b.dataset.say !== undefined) return speak(learning(m)[Number(b.dataset.say)], app.profile.native);
    const spot = missionSpot(m);
    if (spot) bus.emit('walkTo', spot);
  });
  // tell everyone which mission I'm on (a player from the other gate reads it in their language)
  let sentMs = '';
  const sendMs = () => {
    const ms = chapterNow()?.chapter.id ?? '';
    if (ms !== sentMs) {
      sentMs = ms;
      app.net.send({ t: 'ms', ms });
    }
  };
  setInterval(sendMs, 3000);
  // through a gate: where you are now
  bus.on('arrived', (z: ZoneId | 'town') => {
    if (z === 'town') return;
    const p = PLACES.find((x) => x.id === z);
    const w = placeWord(z);
    const d = p?.out ? DIRS[gateDir(p.out)] : null;
    toast(
      `${placeIcon(z)} <b${thAttr()}>${esc(tn(ZONE_NAMES[z]))}</b> · ${learnTh() ? `<span class="kara">${esc(w.rom)}</span>` : `<b lang="en">${esc(w.en)}</b>`}${d ? `<br/><small${thAttr()}>${esc(tn({ en: `${d.en} of town`, th: `${d.th}ของเมือง` }))} · ${learnInline(d)}</small>` : ''}`,
      5000,
      [],
      'arrived',
    );
  });
  // How to play: the first time in town, and with ❓ / H any time
  bus.on('howToPlay', () => !app.modalOpen && openHowToPlay());
  // the Water Jar
  bus.on('openJar', openJar);
  bus.on('jar', (n: number) => (town = n));
  bus.on('helped', pour);
  app.net.send({ t: 'jar' });
}
/** Has the player seen How to play yet? */
export const seenHowTo = () => {
  try {
    return localStorage.getItem(HOWTO_KEY) === '1';
  } catch {
    return true;
  }
};
const gateDir = (id: RegionId): DirKey => {
  const p = PLACES.find((x) => x.out === id)!;
  return dirOf(p.x - 33 * 16, p.y - 18 * 16); // from Spirit Tree Plaza, the middle of town
};
