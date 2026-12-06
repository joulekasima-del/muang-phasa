// First visit: the Sky Ferry flies you to Sanuk Lands, and immigration is the tutorial.
// You play through it instead of reading it: tap to talk, choose your lane (Thai speakers
// or visitors), answer the officer (in the language you're learning, with help), fill in
// your passport, take your passport photo (the character maker) and get your entry stamp.

import { drawChar, birdDataUrl, SKINS, HAIR_COLORS, OUTFITS, HAIR_STYLES } from './art';
import { COUNTRIES } from './content';
import type { Profile } from './storage';
import type { Lang, Look } from '../../shared/protocol';
import type { VoiceG } from './audiokey';
import { setReader, thaiHtml as thaiPair } from './thai';

/** Karaoke over Thai script, stacked (the reader's rule: karaoke first). */
const thaiHtml = (text: string, rom?: string) => `<span class="th-line">${thaiPair(text, rom)}</span>`;
import { speak, setMyVoice } from './speech';
import { canListen, hear } from './listen';
import { esc } from './util';
import { startTour } from './words';

type Bi = { en: string; th: string };
/** An officer line: what they say (in the language you learn) and its meaning. */
type Said = { th: string; rom: string; en: string };

// ---------- the script ----------

const FERRY: { scene: Scene; line: Bi }[] = [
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

const OFFICER = {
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
type Officer = (typeof OFFICER)['en'];

// ---------- the stage (pixel art drawn in code, 320 x 180) ----------

type Scene = 'title' | 'sky' | 'land' | 'hall' | 'desk';
const W = 320;
const H = 180;

type C = CanvasRenderingContext2D;
const wrap = (v: number, m: number) => ((v % m) + m) % m;
const rect = (c: C, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
function oval(c: C, cx: number, cy: number, rx: number, ry: number, col: string | ((dy: number) => string)) {
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
    c.fillStyle = typeof col === 'string' ? col : col(dy);
    c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1);
  }
}
function cloud(c: C, x: number, y: number, s: number) {
  oval(c, x, y + 1, 13 * s, 5 * s, '#dcecf6');
  oval(c, x, y, 12 * s, 5 * s, '#ffffff');
  oval(c, x + 9 * s, y - 3 * s, 8 * s, 5 * s, '#ffffff');
  oval(c, x - 8 * s, y - 1 * s, 7 * s, 4 * s, '#ffffff');
}
function skyBg(c: C, low = '#d8f1fb') {
  const bands = ['#7cc4ea', '#8ccdee', '#9dd6f1', '#b0def4', '#c4e8f7', low];
  bands.forEach((b, i) => rect(c, 0, (i * H) / bands.length, W, H / bands.length + 1, b));
  oval(c, 270, 30, 14, 14, '#fff3b8');
  oval(c, 270, 30, 10, 10, '#fffbe2');
}
/** A fantasy airship: striped balloon, a wooden boat with a little Thai roof. */
function airship(c: C, x: number, y: number, t: number) {
  // ropes
  for (const dx of [-14, -4, 6, 14]) rect(c, x + dx, y + 8, 1, 10, '#6b4a2b');
  oval(c, x, y, 30, 12, (dy) => (Math.abs(dy) % 6 < 3 ? '#c9483b' : '#f2c14e'));
  oval(c, x - 6, y - 5, 14, 3, 'rgba(255,255,255,0.35)');
  // tail fins
  rect(c, x - 36, y - 8, 6, 16, '#a8322d');
  rect(c, x - 40, y - 4, 4, 8, '#a8322d');
  // propeller
  const spin = Math.floor(t / 80) % 2;
  rect(c, x - 44, spin ? y - 6 : y - 1, 2, spin ? 12 : 2, '#3a2618');
  // gondola (boat) with a roof
  rect(c, x - 18, y + 18, 36, 6, '#8a5a3b');
  rect(c, x - 22, y + 16, 4, 4, '#8a5a3b');
  rect(c, x + 18, y + 16, 4, 4, '#8a5a3b');
  rect(c, x - 18, y + 22, 36, 2, '#6b4a2b');
  rect(c, x - 10, y + 12, 20, 6, '#fff4dc');
  for (let i = 0; i < 4; i++) rect(c, x - 8 + i * 5, y + 14, 3, 2, '#7cc4ea');
  rect(c, x - 13, y + 10, 26, 2, '#c9483b');
  rect(c, x - 9, y + 8, 18, 2, '#c9483b');
  rect(c, x - 14, y + 8, 2, 2, '#f2c14e');
  rect(c, x + 12, y + 8, 2, 2, '#f2c14e');
}
function island(c: C, x: number, y: number, s: number) {
  oval(c, x, y + 4 * s, 16 * s, 8 * s, '#8a5a3b');
  oval(c, x, y, 18 * s, 4 * s, '#6aa84f');
  oval(c, x - 4 * s, y - 4 * s, 5 * s, 5 * s, '#4c8a3c');
}

/** Draws a 16x24 character (or the bird) scaled up. */
const sprites = new Map<string, HTMLCanvasElement>();
function charCanvas(look: Look, dir: number, frame: number) {
  const k = JSON.stringify([look, dir, frame]);
  let cv = sprites.get(k);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = 16;
    cv.height = 24;
    drawChar(cv.getContext('2d')!, 0, 0, dir, frame, look);
    sprites.set(k, cv);
  }
  return cv;
}
const birdImg = new Image();
birdImg.src = birdDataUrl(1);

class Stage {
  cv: HTMLCanvasElement;
  c: C;
  scene: Scene = 'title';
  officer: Officer | null = null;
  me: Look | null = null;
  flash = 0;
  private raf = 0;
  private t0 = performance.now();
  private sceneAt = performance.now();

  constructor(parent: HTMLElement) {
    this.cv = document.createElement('canvas');
    this.cv.width = W;
    this.cv.height = H;
    this.cv.className = 'arr-canvas';
    parent.appendChild(this.cv);
    this.c = this.cv.getContext('2d')!;
    this.c.imageSmoothingEnabled = false;
    const loop = (now: number) => {
      this.draw(now - this.t0);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  go(s: Scene) {
    if (s !== this.scene) this.sceneAt = performance.now();
    this.scene = s;
  }
  stop() {
    cancelAnimationFrame(this.raf);
  }
  private bird(x: number, y: number, t: number) {
    if (birdImg.complete) this.c.drawImage(birdImg, Math.round(x), Math.round(y + Math.sin(t / 220) * 2), 16, 16);
  }
  private draw(t: number) {
    const c = this.c;
    const since = performance.now() - this.sceneAt;
    if (this.scene === 'title' || this.scene === 'sky') {
      skyBg(c);
      for (let i = 0; i < 6; i++) cloud(c, wrap(i * 70 - t / (30 + i * 8), 400) - 40, 20 + ((i * 37) % 120), 0.8 + (i % 3) * 0.3);
      island(c, 60, 130, 1);
      island(c, 250, 150, 0.7);
      const x = this.scene === 'title' ? 160 + Math.sin(t / 1400) * 6 : 140;
      airship(c, x, 70 + Math.sin(t / 700) * 3, t);
      for (let i = 0; i < 3; i++) cloud(c, wrap(i * 140 - t / 12, 480) - 80, 150 + i * 9, 1.3);
      if (this.scene === 'sky') this.bird(178, 60, t);
    } else if (this.scene === 'land') {
      skyBg(c, '#e8f6fb');
      // Sanuk Lands below: an island town with Thai roofs, a pier
      oval(c, 160, 168, 190, 40, '#4c8a3c');
      oval(c, 160, 165, 185, 36, '#6aa84f');
      for (const [hx, hy, col] of [
        [90, 140, '#c9483b'],
        [130, 132, '#4f86c6'],
        [180, 136, '#c9483b'],
        [222, 142, '#d65d8b'],
      ] as [number, number, string][]) {
        rect(c, hx - 9, hy, 18, 12, '#fff4dc');
        rect(c, hx - 12, hy - 4, 24, 4, col);
        rect(c, hx - 8, hy - 8, 16, 4, col);
        rect(c, hx - 1, hy + 5, 3, 7, '#8a5a3b');
      }
      oval(c, 160, 128, 10, 9, '#3f7a35'); // the Spirit Tree
      rect(c, 158, 134, 4, 8, '#6b4a2b');
      rect(c, 250, 150, 40, 4, '#8a5a3b'); // pier
      const d = Math.min(1, since / 2500);
      airship(c, 150 + d * 110, 40 + d * 60 + Math.sin(t / 700) * 2, t);
      this.bird(120 + d * 100, 34 + d * 60, t);
      for (let i = 0; i < 3; i++) cloud(c, wrap(i * 150 - t / 20, 480) - 80, 20 + i * 14, 1);
    } else if (this.scene === 'hall') {
      // Arrival hall: windows to the sky (the ferry is docked), two lanes, two booths
      rect(c, 0, 0, W, 104, '#f3e3c3');
      for (let i = 0; i < 6; i++) rect(c, i * 64, 0, 4, 104, '#d9bf8f');
      for (const wx of [34, 124, 214]) {
        rect(c, wx, 14, 72, 54, '#8a5a3b');
        rect(c, wx + 3, 17, 66, 48, '#9dd6f1');
        rect(c, wx + 3, 50, 66, 15, '#c4e8f7');
        rect(c, wx + 35, 17, 2, 48, '#8a5a3b');
      }
      cloud(c, 60, 34, 0.7);
      airship(c, 160, 34, t);
      cloud(c, 250, 40, 0.8);
      rect(c, 0, 100, W, 4, '#8a5a3b');
      rect(c, 0, 104, W, H - 104, '#efdcb2');
      for (let row = 0; row * 10 + 104 < H; row++) for (let x = row % 2 ? 0 : 10; x < W; x += 20) rect(c, x, 104 + row * 10, 10, 10, '#e2cb9a');
      rect(c, 0, 104, W, 1, '#c9ad78');
      // lanes: rope posts
      for (const lx of [118, 202]) for (let y = 118; y < 176; y += 18) {
        rect(c, lx, y, 3, 12, '#c9a227');
        rect(c, lx - 1, y, 5, 2, '#f2c14e');
      }
      for (const lx of [118, 202]) for (let y = 120; y < 176; y += 18) rect(c, lx + 1, y + 1, 1, 18, '#c9483b');
      this.booth(68, t, OFFICER.th);
      this.booth(252, t, OFFICER.en);
      this.bird(152, 80, t);
    } else if (this.scene === 'desk') {
      rect(c, 0, 0, W, H, '#f3e3c3');
      for (let i = 0; i < 6; i++) rect(c, i * 64, 0, 4, 120, '#d9bf8f');
      rect(c, 30, 14, 76, 56, '#8a5a3b');
      rect(c, 33, 17, 70, 50, '#9dd6f1');
      cloud(c, 60, 36, 0.6);
      // the officer, big, behind the desk
      if (this.officer) {
        const blink = Math.floor(t / 2600) % 7 === 0 ? 0 : 0;
        c.drawImage(charCanvas(this.officer.look, 0, blink), 128, 22, 64, 96);
      }
      rect(c, 0, 116, W, 64, '#8a5a3b');
      rect(c, 0, 116, W, 6, '#a8744c');
      rect(c, 0, 176, W, 4, '#6b4a2b');
      // the stamp and ink pad on the desk
      rect(c, 230, 104, 26, 12, '#3a2618');
      rect(c, 232, 106, 22, 8, '#c9483b');
      rect(c, 262, 96, 8, 16, '#6b4a2b');
      rect(c, 258, 110, 16, 6, '#3a2618');
      // a little flag pair
      rect(c, 56, 92, 2, 24, '#6b4a2b');
      rect(c, 58, 92, 14, 3, '#c9483b');
      rect(c, 58, 95, 14, 3, '#fff');
      rect(c, 58, 98, 14, 3, '#2d3f8f');
      rect(c, 58, 101, 14, 3, '#fff');
      rect(c, 58, 104, 14, 3, '#c9483b');
      this.bird(276, 70, t);
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(0, 0, W, H);
      this.flash = Math.max(0, this.flash - 0.05);
    }
  }
  private booth(x: number, _t: number, o: Officer) {
    const c = this.c;
    c.drawImage(charCanvas(o.look, 0, 0), x - 12, 84, 24, 36);
    rect(c, x - 26, 112, 52, 22, '#8a5a3b');
    rect(c, x - 26, 112, 52, 4, '#a8744c');
    // the lane sign: a Thai flag for Thai speakers, a globe for visitors
    rect(c, x - 22, 58, 44, 18, '#6b4a2b');
    rect(c, x - 20, 60, 40, 14, '#fff4dc');
    if (o === OFFICER.th) {
      for (const [dy, h, col] of [
        [0, 2, '#c9483b'],
        [2, 2, '#ffffff'],
        [4, 4, '#2d3f8f'],
        [8, 2, '#ffffff'],
        [10, 2, '#c9483b'],
      ] as [number, number, string][])
        rect(c, x - 9, 61 + dy, 18, h, col);
    } else {
      oval(c, x, 67, 6, 6, '#4f86c6');
      rect(c, x - 3, 63, 4, 3, '#6aa84f');
      rect(c, x + 1, 68, 3, 3, '#6aa84f');
    }
  }
}

// ---------- the dialog box ----------

interface Ui {
  root: HTMLElement;
  stage: Stage;
  box: HTMLElement;
  panel: HTMLElement;
  native: Lang;
}

/** A line in the box. Resolves when the player taps to continue. */
function say(ui: Ui, who: string, html: string, sub = '', listen?: () => void): Promise<void> {
  return new Promise((res) => {
    ui.box.innerHTML = `
      <div class="arr-who">${esc(who)}</div>
      <div class="arr-text">${html}${listen ? ` <button class="icon arr-listen" title="Listen">🔊</button>` : ''}</div>
      ${sub ? `<div class="arr-sub">${sub}</div>` : ''}
      <button class="arr-next" aria-label="Next">▶</button>`;
    ui.box.querySelector('.arr-listen')?.addEventListener('click', (e) => {
      e.stopPropagation();
      listen?.();
    });
    ui.box.onclick = null;
    // armed on the next tick, so the tap that showed this line doesn't also skip it
    setTimeout(() => {
      ui.box.onclick = () => {
        ui.box.onclick = null;
        res();
      };
    }, 250);
  });
}

/** A line with answer buttons. Resolves with the chosen index. */
function ask(ui: Ui, who: string, html: string, sub: string, options: string[], listen?: () => void): Promise<number> {
  return new Promise((res) => {
    ui.box.onclick = null;
    ui.box.innerHTML = `
      <div class="arr-who">${esc(who)}</div>
      <div class="arr-text">${html}${listen ? ` <button class="icon arr-listen" title="Listen">🔊</button>` : ''}</div>
      ${sub ? `<div class="arr-sub">${sub}</div>` : ''}
      <div class="arr-choices">${options.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div>`;
    ui.box.querySelector('.arr-listen')?.addEventListener('click', () => listen?.());
    ui.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => b.addEventListener('click', () => res(Number(b.dataset.i))));
  });
}

// ---------- the passport ----------

function passportHtml(prof: Profile, native: Lang, body: string, stamped = false) {
  const tr = (o: Bi) => o[native];
  return `<div class="passport">
    <div class="pp-head">🛂 ${tr({ en: 'PASSPORT', th: 'หนังสือเดินทาง' })} · SANUK LANDS</div>
    <div class="pp-page">
      <canvas class="pp-photo" width="64" height="96"></canvas>
      <div class="pp-lines">
        <div><small>${tr({ en: 'Name', th: 'ชื่อ' })}</small><b>${esc(prof.name) || '—'}</b></div>
        <div><small>${tr({ en: 'From', th: 'มาจาก' })}</small><b>${esc(prof.country) || '—'}</b></div>
        <div><small>${tr({ en: 'Speaks', th: 'พูดภาษา' })}</small><b>${prof.native === 'th' ? 'ไทย · Thai' : 'English'}</b></div>
      </div>
      ${stamped ? `<div class="pp-stamp">ENTRY ✓<small>SANUK LANDS<br/>${new Date().toLocaleDateString()}</small></div>` : ''}
    </div>
    <div class="pp-body">${body}</div>
  </div>`;
}
function drawPhoto(panel: HTMLElement, look: Look) {
  const cv = panel.querySelector<HTMLCanvasElement>('.pp-photo');
  if (!cv) return;
  const c = cv.getContext('2d')!;
  c.imageSmoothingEnabled = false;
  c.fillStyle = '#cfe8f5';
  c.fillRect(0, 0, cv.width, cv.height);
  c.drawImage(charCanvas(look, 0, 0), 0, 4, 64, 96);
}

// ---------- the flow ----------

export function runArrival(): Promise<Profile> {
  return new Promise((resolve) => {
    const root = document.getElementById('onboarding')!;
    root.hidden = false;
    root.className = 'arrival';
    root.innerHTML = `<div class="arr-stage"></div><div class="arr-panel" hidden></div><div class="arr-box"></div>`;
    const stage = new Stage(root.querySelector('.arr-stage')!);
    const ui: Ui = { root, stage, box: root.querySelector('.arr-box')!, panel: root.querySelector('.arr-panel')!, native: 'en' };
    const prof: Profile = {
      name: '',
      look: { skin: Math.floor(Math.random() * 5), hair: Math.floor(Math.random() * 4), hairColor: Math.floor(Math.random() * 3), outfit: Math.floor(Math.random() * 6) },
      native: 'en',
      country: '',
      level: 'beginner',
      goal: 'words',
    };
    const both = (o: Bi) => `${esc(o.en)}<br/><span class="arr-th" lang="th">${esc(o.th)}</span>`;

    void (async () => {
      // Title
      ui.box.innerHTML = `
        <div class="arr-title">Sanuk Lands<small lang="th">สนุกแลนด์</small></div>
        <div class="arr-tag">Learn Thai ⇄ English by playing together<br/><span lang="th">เรียนไทย ⇄ อังกฤษ ด้วยการเล่นด้วยกัน</span></div>
        <button class="primary arr-start">▶ Start the journey · เริ่มเดินทาง</button>`;
      await new Promise<void>((r) => ui.box.querySelector('.arr-start')!.addEventListener('click', () => r()));

      // The Sky Ferry
      for (const f of FERRY) {
        stage.go(f.scene);
        await say(ui, 'Khun Thong · ขุนทอง', both(f.line));
      }

      // Arrival hall: pick your lane
      stage.go('hall');
      const lane = await ask(ui, 'Khun Thong · ขุนทอง', both({ en: "We've landed! First stop: immigration. Which lane is yours?", th: 'ถึงแล้ว! ด่านแรกคือตรวจคนเข้าเมือง คุณต่อแถวไหน' }), '', [
        `<b lang="th">🇹🇭 ช่องคนไทย</b><small lang="th">ฉันพูดไทย อยากฝึกภาษาอังกฤษ</small>`,
        `<b>🌏 Visitors lane</b><small>I speak English and want to learn Thai</small>`,
      ]);
      const native: Lang = lane === 0 ? 'th' : 'en';
      ui.native = native;
      prof.native = native;
      if (native === 'th') prof.country = 'Thailand';
      const tr = (o: Bi) => o[native];
      const o = OFFICER[native];
      const learnTh = native === 'en';
      setReader({ learnTh, voice: undefined, script: true });
      stage.officer = o;
      stage.go('desk');

      // How an officer line looks: karaoke + Thai for visitors; English + Thai meaning for Thai speakers
      const line = (s: Said) => (learnTh ? thaiHtml(s.th, s.rom) : esc(s.en));
      const meaning = (s: Said) => (learnTh ? esc(s.en) : `<span lang="th">${esc(s.th)}</span>`);
      const sayLine = (s: Said) => () => speak(learnTh ? s.th : s.en, o.lang, o.g);
      const officer = async (s: Said) => {
        sayLine(s)();
        await say(ui, o.name, line(s), meaning(s), sayLine(s));
      };
      const thong = (b: Bi) => say(ui, tr({ en: 'Khun Thong', th: 'ขุนทอง' }), esc(tr(b)));

      // 1. Hello: your first word, said or tapped
      sayLine(o.hello)();
      await say(ui, o.name, line(o.hello), meaning(o.hello), sayLine(o.hello));
      const wordHtml = learnTh ? thaiHtml(o.word.th, o.word.rom) : `${esc(o.word.en)} <small>(${esc(o.word.rom)})</small>`;
      const wordText = learnTh ? o.word.th : o.word.en;
      for (;;) {
        const pick = await ask(
          ui,
          tr({ en: 'Khun Thong', th: 'ขุนทอง' }),
          esc(tr({ en: 'Say hello back! Tap 🎤 and say it, or just tap the word.', th: 'ทักทายกลับสิ! กด 🎤 แล้วพูด หรือแตะที่คำก็ได้' })),
          '',
          [...(canListen() ? [`🎤 ${tr({ en: 'Say', th: 'พูด' })} ${wordHtml}`] : []), `👋 ${wordHtml}`],
          () => speak(wordText, o.lang, 'f'),
        );
        if (pick === 0 && canListen()) {
          ui.box.innerHTML = `<div class="arr-text">🎤 ${esc(tr({ en: 'Listening… say it now!', th: 'กำลังฟัง… พูดเลย!' }))}</div>`;
          const r = await hear(wordText, o.lang);
          if (r.stars >= 1) {
            await say(ui, o.name, `${'⭐'.repeat(r.stars)} ${line(o.word)}!`, esc(tr({ en: 'Great accent!', th: 'สำเนียงดีมาก!' })));
            break;
          }
          await thong({ en: "I didn't quite catch that. Let's try again, or just tap the word.", th: 'ยังไม่ได้ยินชัดเลย ลองอีกที หรือแตะที่คำก็ได้นะ' });
          continue;
        }
        speak(wordText, o.lang, 'f');
        break;
      }
      await thong({
        en: `Your first word: ${o.word.en === 'hello' ? 'สวัสดี (sà-wàt-dii) means hello' : 'Hello'}! You'll collect many more in town.`,
        th: 'คำแรกของคุณ: Hello แปลว่า สวัสดี! ในเมืองยังมีคำให้เก็บอีกเยอะเลย',
      });

      // 2. Passport
      await officer(o.passport);
      await thong({ en: "You get a brand-new Sanuk Lands passport. Let's fill it in!", th: 'คุณได้หนังสือเดินทางสนุกแลนด์เล่มใหม่ มากรอกกันเลย!' });

      // 3. Name
      ui.panel.hidden = false;
      const showPassport = (body: string, stamped = false) => {
        ui.panel.innerHTML = passportHtml(prof, native, body, stamped);
        drawPhoto(ui.panel, prof.look);
      };
      sayLine(o.name_)();
      ui.box.innerHTML = `<div class="arr-who">${esc(o.name)}</div><div class="arr-text">${line(o.name_)} <button class="icon arr-listen">🔊</button></div><div class="arr-sub">${meaning(o.name_)}</div>`;
      ui.box.querySelector('.arr-listen')!.addEventListener('click', sayLine(o.name_));
      showPassport(`<label class="pp-field">${tr({ en: 'Your name (or nickname)', th: 'ชื่อ (หรือชื่อเล่น)' })}
        <input id="pp-name" maxlength="16" autocomplete="nickname" /></label>
        <button class="primary" id="pp-ok">${tr({ en: 'Write it in', th: 'เขียนลงไป' })} ✍️</button><p class="ob-err" id="pp-err"></p>`);
      await new Promise<void>((r) => {
        const input = ui.panel.querySelector<HTMLInputElement>('#pp-name')!;
        input.focus();
        const ok = () => {
          const v = input.value.trim();
          if (!v) {
            ui.panel.querySelector('#pp-err')!.textContent = tr({ en: 'Please type a name', th: 'กรุณาใส่ชื่อ' });
            return;
          }
          prof.name = v;
          r();
        };
        ui.panel.querySelector('#pp-ok')!.addEventListener('click', ok);
        input.addEventListener('keydown', (e) => e.key === 'Enter' && ok());
      });
      showPassport('');

      // 4. Sir or madam (sets your voice and ครับ / ค่ะ)
      sayLine(o.sex)();
      const sex = await ask(
        ui,
        o.name,
        line(o.sex),
        meaning(o.sex),
        learnTh
          ? [`👨 ${thaiHtml('ผู้ชาย', 'pûu-chaai')} <small>man · I end with ครับ (kráp)</small>`, `👩 ${thaiHtml('ผู้หญิง', 'pûu-yǐng')} <small>woman · I end with ค่ะ (kâ)</small>`]
          : ['👨 Mr. <small lang="th">ผู้ชาย · ใช้เสียงผู้ชาย</small>', '👩 Ms. <small lang="th">ผู้หญิง · ใช้เสียงผู้หญิง</small>'],
        sayLine(o.sex),
      );
      prof.voice = sex === 0 ? 'm' : 'f';
      setMyVoice(prof.voice);
      setReader({ learnTh, voice: prof.voice, script: true });

      // 5. Passport photo = make your character
      sayLine(o.photo)();
      ui.box.innerHTML = `<div class="arr-who">${esc(o.name)}</div><div class="arr-text">${line(o.photo)} <button class="icon arr-listen">🔊</button></div><div class="arr-sub">${meaning(o.photo)}</div>`;
      ui.box.querySelector('.arr-listen')!.addEventListener('click', sayLine(o.photo));
      const sw = (k: keyof Look, n: number, colors?: string[]) =>
        `<div class="ob-pick"><div class="swatches">${Array.from({ length: n }, (_, i) =>
          colors ? `<button class="sw" data-k="${k}" data-v="${i}" style="background:${colors[i]}"></button>` : `<button class="sw num" data-k="${k}" data-v="${i}">${i + 1}</button>`,
        ).join('')}</div></div>`;
      showPassport(`<div class="pp-looks">
          <small>${tr({ en: 'Skin', th: 'สีผิว' })}</small>${sw('skin', SKINS.length, SKINS)}
          <small>${tr({ en: 'Hair', th: 'ทรงผม' })}</small>${sw('hair', HAIR_STYLES)}
          <small>${tr({ en: 'Hair colour', th: 'สีผม' })}</small>${sw('hairColor', HAIR_COLORS.length, HAIR_COLORS)}
          <small>${tr({ en: 'Outfit', th: 'ชุด' })}</small>${sw('outfit', OUTFITS.length, OUTFITS)}
        </div>
        <button class="primary" id="pp-snap">📸 ${tr({ en: 'Take the photo', th: 'ถ่ายรูป' })}</button>`);
      const mark = () => ui.panel.querySelectorAll<HTMLButtonElement>('.sw').forEach((b) => b.classList.toggle('on', prof.look[b.dataset.k as keyof Look] === Number(b.dataset.v)));
      mark();
      await new Promise<void>((r) => {
        ui.panel.querySelectorAll<HTMLButtonElement>('.sw').forEach((b) =>
          b.addEventListener('click', () => {
            (prof.look as unknown as Record<string, number>)[b.dataset.k!] = Number(b.dataset.v);
            drawPhoto(ui.panel, prof.look);
            mark();
          }),
        );
        ui.panel.querySelector('#pp-snap')!.addEventListener('click', () => r());
      });
      stage.flash = 1;
      ui.panel.classList.add('snap');
      setTimeout(() => ui.panel.classList.remove('snap'), 400);
      showPassport('');

      // 6. Where from
      if (native === 'en') {
        sayLine(o.from)();
        ui.box.innerHTML = `<div class="arr-who">${esc(o.name)}</div><div class="arr-text">${line(o.from)} <button class="icon arr-listen">🔊</button></div><div class="arr-sub">${meaning(o.from)}</div>`;
        ui.box.querySelector('.arr-listen')!.addEventListener('click', sayLine(o.from));
        showPassport(`<label class="pp-field">${tr({ en: 'Country', th: 'ประเทศ' })}
          <select id="pp-country">${['', ...COUNTRIES].map((c) => `<option value="${c}">${c || '—'}</option>`).join('')}</select></label>
          <button class="primary" id="pp-ok">${tr({ en: 'Next', th: 'ต่อไป' })}</button>`);
        await new Promise<void>((r) => ui.panel.querySelector('#pp-ok')!.addEventListener('click', () => r()));
        prof.country = ui.panel.querySelector<HTMLSelectElement>('#pp-country')!.value;
        showPassport('');
      }

      // 7. Why are you visiting (sets the first goal)
      sayLine(o.why)();
      const why = await ask(
        ui,
        o.name,
        line(o.why),
        meaning(o.why),
        o.whys.map((w) => (learnTh ? `${thaiHtml(w.th, w.rom)} <small>${esc(w.en)}</small>` : `${esc(w.en)} <small lang="th">${esc(w.th)}</small>`)),
        sayLine(o.why),
      );
      prof.goal = o.whys[why].id;
      speak(learnTh ? o.whys[why].th : o.whys[why].en, o.lang);

      // 8. The entry stamp
      showPassport('', true);
      ui.panel.classList.add('stamped');
      await officer(o.done);
      ui.panel.hidden = true;
      stage.go('hall');
      await thong({
        en: "Your passport is ready! Tap me any time to see it. Let's go into town. I'll show you around one place at a time.",
        th: 'หนังสือเดินทางพร้อมแล้ว! แตะฉันเมื่อไหร่ก็ดูได้นะ ไปเข้าเมืองกันเลย ฉันจะพาเที่ยวทีละที่',
      });

      startTour(); // the town opens one district at a time
      stage.stop();
      root.hidden = true;
      root.className = '';
      root.innerHTML = '';
      resolve(prof);
    })();
  });
}
