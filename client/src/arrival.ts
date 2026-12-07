// The title screen (every visit, with music) and, on the first visit, the arrival story:
// the Sky Ferry flies you to Sanuk Lands and you check in at the arrival hall. It's a trip,
// not a lesson: the story types itself out, you choose your lane, fill in your passport,
// take your passport photo (the character maker) and get your entry stamp.

import { drawChar, birdDataUrl, SKINS, HAIR_COLORS, OUTFITS, HAIR_STYLES } from './art';
import { COUNTRIES } from './content';
import type { Profile } from './storage';
import type { Lang, Look } from '../../shared/protocol';
import type { VoiceG } from './audiokey';
import { setReader, thaiHtml as thaiPair } from './thai';

/** Karaoke over Thai script, stacked (the reader's rule: karaoke first). */
const thaiHtml = (text: string, rom?: string) => `<span class="th-line">${thaiPair(text, rom)}</span>`;
import { speak, setMyVoice } from './speech';
import type { Sound } from './sound';
import { drawSky, skyFerry, cloud, floatingIsland, townPicture, hallPicture, deskPicture, person, portrait, titlePicture, bananaPlant, R } from './pixelkit';
import { esc } from './util';
import { FERRY, GREETER, OFFICER, type Bi, type Scene } from './arrivaldata';
import { startTour } from './words';

/** An officer line: what they say (in the language you learn) and its meaning. */
type Said = { th: string; rom: string; en: string };

// ---------- the script ----------

type Officer = (typeof OFFICER)['en'];

// ---------- the stage (pixel art drawn in code, 320 x 180) ----------

const W = 320;
const H = 180;

type C = CanvasRenderingContext2D;
const wrap = (v: number, m: number) => ((v % m) + m) % m;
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

/** The new-style pictures, drawn once. */
type Art = {
  ferry: HTMLCanvasElement[];
  clouds: HTMLCanvasElement[];
  big: HTMLCanvasElement[];
  island: HTMLCanvasElement;
  town: HTMLCanvasElement;
  hall: HTMLCanvasElement;
  desk: HTMLCanvasElement;
  title: HTMLCanvasElement;
  leaf: HTMLCanvasElement;
  people: HTMLCanvasElement[];
};
let art: Art | null = null;
function getArt(): Art {
  if (art) return art;
  const ferry = [skyFerry(0), skyFerry(1)];
  const island = floatingIsland();
  return (art = {
    ferry,
    clouds: [cloud(1), cloud(2), cloud(3)],
    big: [cloud(4, true), cloud(5, true)],
    island,
    town: townPicture(),
    hall: hallPicture(ferry[0]),
    desk: deskPicture('greeter', island),
    title: titlePicture(),
    leaf: bananaPlant(),
    people: [person('greeter'), person('traveller'), person('backpacker'), person('auntie')],
  });
}

/** Dialogue box portraits, by speaker name. */
const faces = new Map<string, HTMLCanvasElement>();
function initFaces() {
  if (faces.size) return;
  faces.set(GREETER.name, portrait(person('greeter')));
  const bird = document.createElement('canvas');
  bird.width = bird.height = 64;
  const bc = bird.getContext('2d')!;
  bc.imageSmoothingEnabled = false;
  const img = new Image();
  img.onload = () => bc.drawImage(img, 0, 0, 64, 64);
  img.src = birdDataUrl(1);
  for (const n of ['Khun Thong', 'ขุนทอง', 'Khun Thong · ขุนทอง']) faces.set(n, bird);
}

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
    const a = getArt();
    const ferry = a.ferry[Math.floor(Math.max(0, t) / 90) % 2];
    if (this.scene === 'title') {
      // a lantern street in Sanuk Lands: the greeter at the door, travellers arriving
      c.drawImage(a.title, 0, 0);
      a.clouds.forEach((cl, i) => c.drawImage(cl, Math.round(wrap(i * 150 - t / 90, 460) - 70), 6 + i * 16));
      c.drawImage(ferry, Math.round(wrap(t / 60, 520) - 110), Math.round(24 + Math.sin(t / 750) * 2));
      const [greeter, traveller, backpacker, auntie] = a.people;
      const bob = (k: number) => Math.round(Math.sin(t / 260 + k) * 0.6);
      c.drawImage(greeter, 150, 90);
      c.drawImage(traveller, 168, 138 + bob(0));
      c.drawImage(backpacker, 134, 150 + bob(1.3));
      c.drawImage(auntie, 196, 156 + bob(2.1));
      for (let i = 0; i < 18; i++) {
        const px = wrap(i * 47 + t / 40 + Math.sin(t / 900 + i) * 8, 340) - 10;
        const py = wrap(i * 29 + t / 30, 200) - 10;
        c.fillStyle = i % 3 ? '#fbf3e0' : R.pink[3];
        c.fillRect(Math.round(px), Math.round(py), i % 2 ? 2 : 1, 1);
      }
      // big leaves close to the camera frame the bottom corners
      c.drawImage(a.leaf, 0, 0, 36, 46, -14, 104, 72, 92);
      c.save();
      c.scale(-1, 1);
      c.drawImage(a.leaf, 0, 0, 36, 46, -334, 104, 72, 92);
      c.restore();
    } else if (this.scene === 'sky') {
      // drifting clouds, a floating island and the Sky Ferry, all in the new style
      const fast = 2.2;
      drawSky(c, W, H);
      a.clouds.forEach((cl, i) => c.drawImage(cl, Math.round(wrap(i * 140 - (t * fast) / 70, 440) - 60), 14 + i * 26));
      c.drawImage(a.island, 206, Math.round(96 + Math.sin(t / 1900) * 2));
      c.drawImage(ferry, Math.round(110 + Math.sin(t / 1600) * 6), Math.round(60 + Math.sin(t / 750) * 3));
      a.big.forEach((cl, i) => c.drawImage(cl, Math.round(wrap(i * 230 - (t * fast) / 28, 520) - 90), 140 + i * 12));
      this.bird(150, 46, t);
    } else if (this.scene === 'land') {
      // the town below; the ferry comes down beside the canal
      c.drawImage(a.town, 0, -8);
      const d = Math.min(1, since / 3200);
      const e = 1 - (1 - d) ** 3;
      const fx = Math.round(330 - e * 218); // comes in from the right and stops over the middle of town
      const fy = Math.round(-70 + e * 74 + Math.sin(t / 750) * 2);
      c.fillStyle = `rgba(30,20,10,${0.12 + e * 0.16})`;
      for (let y = -4; y <= 4; y++) {
        const w = Math.round(30 * Math.sqrt(1 - (y * y) / 20.25));
        c.fillRect(fx + 50 - w, 96 + y, w * 2, 1);
      }
      c.drawImage(ferry, fx, fy);
      this.bird(fx + 20, fy + 6, t);
    } else if (this.scene === 'hall') {
      c.drawImage(a.hall, 0, 0);
      this.bird(152, 84, t);
    } else if (this.scene === 'desk') {
      // a closer camera: the desk is drawn at 160 x 90 and shown at 2x
      c.drawImage(a.desk, 0, 0, 160, 90, 0, 0, W, H);
      if (birdImg.complete) c.drawImage(birdImg, 256, Math.round(84 + Math.sin(t / 220) * 2), 32, 32);
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(0, 0, W, H);
      this.flash = Math.max(0, this.flash - 0.05);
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

let blip: () => void = () => {};
const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

/** Types the html out letter by letter (Thai clusters stay whole), with a soft blip.
 *  A tap on the box shows the rest at once. */
function typeInto(el: HTMLElement, html: string, box: HTMLElement): Promise<void> {
  el.innerHTML = html;
  const nodes: { n: Text; g: string[] }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const tn = n as Text;
    nodes.push({ n: tn, g: [...seg.segment(tn.data)].map((x) => x.segment) });
    tn.data = '';
  }
  return new Promise((res) => {
    let i = 0;
    let j = 0;
    let count = 0;
    let timer = 0;
    const finish = () => {
      clearTimeout(timer);
      for (const x of nodes) x.n.data = x.g.join('');
      box.removeEventListener('click', skip, true);
      res();
    };
    const skip = (e: Event) => {
      e.stopPropagation();
      finish();
    };
    box.addEventListener('click', skip, true);
    const step = () => {
      while (i < nodes.length && j >= nodes[i].g.length) ((i += 1), (j = 0));
      if (i >= nodes.length) return finish();
      const g = nodes[i].g[j++];
      nodes[i].n.data += g;
      if (g.trim() && ++count % 2 === 0) blip();
      timer = window.setTimeout(step, /[.!?]/.test(g) ? 200 : 30);
    };
    step();
  });
}

/** Shows a line (typed out), then its meaning underneath. Doesn't wait for a tap. */
async function show(ui: Ui, who: string, html: string, sub = '', listen?: () => void) {
  ui.box.onclick = null;
  ui.box.innerHTML = `
    <div class="arr-who">${esc(who)}</div>
    <div class="arr-text"></div>
    <div class="arr-sub" hidden>${sub}</div>`;
  const face = faces.get(who);
  ui.box.classList.toggle('has-face', !!face);
  if (face) {
    const f = document.createElement('canvas');
    f.className = 'arr-face';
    f.width = f.height = 64;
    const fc = f.getContext('2d')!;
    fc.imageSmoothingEnabled = false;
    fc.drawImage(face, 0, 0);
    ui.box.prepend(f);
  }
  await typeInto(ui.box.querySelector('.arr-text')!, html, ui.box);
  if (listen) {
    const b = document.createElement('button');
    b.className = 'icon arr-listen';
    b.title = 'Listen';
    b.textContent = '🔊';
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      listen();
    });
    ui.box.querySelector('.arr-text')!.append(' ', b);
  }
  if (sub) ui.box.querySelector<HTMLElement>('.arr-sub')!.hidden = false;
}

/** A line in the box. Resolves when the player taps to continue. */
async function say(ui: Ui, who: string, html: string, sub = '', listen?: () => void): Promise<void> {
  await show(ui, who, html, sub, listen);
  ui.box.insertAdjacentHTML('beforeend', '<button class="arr-next" aria-label="Next">▼</button>');
  return new Promise((res) => {
    // armed on the next tick, so the tap that finished the typing doesn't also skip the line
    setTimeout(() => {
      ui.box.onclick = () => {
        ui.box.onclick = null;
        res();
      };
    }, 200);
  });
}

/** A line with answer buttons. Resolves with the chosen index. */
async function ask(ui: Ui, who: string, html: string, sub: string, options: string[], listen?: () => void): Promise<number> {
  await show(ui, who, html, sub, listen);
  ui.box.insertAdjacentHTML('beforeend', `<div class="arr-choices">${options.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div>`);
  return new Promise((res) => ui.box.querySelectorAll<HTMLButtonElement>('[data-i]').forEach((b) => b.addEventListener('click', () => res(Number(b.dataset.i)))));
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

export function runArrival(sound: Sound, existing: Profile | null): Promise<Profile> {
  return new Promise((resolve) => {
    const root = document.getElementById('onboarding')!;
    root.hidden = false;
    root.className = 'arrival';
    root.innerHTML = `<div class="arr-stage"></div><div class="arr-panel" hidden></div><div class="arr-box" hidden></div>
      <div class="arr-titlecard"><div class="arr-logo"><span class="a">Sanuk</span> <span class="b">Lands</span><small lang="th">สนุกแลนด์</small></div>
        <div class="arr-tagline">A Thai-inspired world where everyone is welcome<br/><span lang="th">โลกที่ได้แรงบันดาลใจจากเมืองไทย ต้อนรับทุกคน</span></div>
        <div class="arr-tap">✦ Tap to begin · แตะเพื่อเริ่ม ✦</div><div class="arr-menu" hidden></div></div>
      <button class="arr-music" hidden title="Music">🎵</button>`;
    const stage = new Stage(root.querySelector('.arr-stage')!);
    const ui: Ui = { root, stage, box: root.querySelector('.arr-box')!, panel: root.querySelector('.arr-panel')!, native: 'en' };
    blip = () => sound.blip();
    initFaces();
    const finish = (p: Profile) => {
      stage.stop();
      root.hidden = true;
      root.className = '';
      root.innerHTML = '';
      resolve(p);
    };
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
      // Title: the first tap also lets the browser start the music
      const card = root.querySelector<HTMLElement>('.arr-titlecard')!;
      await new Promise<void>((r) => root.addEventListener('pointerdown', () => r(), { once: true }));
      const music = root.querySelector<HTMLButtonElement>('.arr-music')!;
      music.hidden = false;
      music.classList.toggle('off', !sound.musicOn);
      music.addEventListener('click', () => {
        sound.setMusic(!sound.musicOn, sound.musicVol);
        music.classList.toggle('off', !sound.musicOn);
      });
      card.querySelector<HTMLElement>('.arr-tap')!.hidden = true;
      const menu = card.querySelector<HTMLElement>('.arr-menu')!;
      menu.hidden = false;
      menu.innerHTML = `${
        existing
          ? `<button class="arr-bar arr-start">Continue as ${esc(existing.name)}<small lang="th">เล่นต่อในชื่อ ${esc(existing.name)}</small></button>`
          : `<button class="arr-bar arr-start">Start<small lang="th">เริ่มเดินทาง</small></button>`
      }<button class="arr-bar arr-more">Menu<small lang="th">เมนู</small></button>
        <div class="arr-options" hidden>
          <button data-o="music"></button><button data-o="sfx"></button>
        </div>`;
      const opts = menu.querySelector<HTMLElement>('.arr-options')!;
      const label = () => {
        opts.querySelector('[data-o="music"]')!.textContent = `🎵 Music · ดนตรี: ${sound.musicOn ? 'on' : 'off'}`;
        opts.querySelector('[data-o="sfx"]')!.textContent = `🔔 Sounds · เสียง: ${sound.sfxOn ? 'on' : 'off'}`;
        music.classList.toggle('off', !sound.musicOn);
      };
      label();
      menu.querySelector('.arr-more')!.addEventListener('click', () => (opts.hidden = !opts.hidden));
      opts.addEventListener('click', (e) => {
        const k = (e.target as HTMLElement).closest<HTMLElement>('[data-o]')?.dataset.o;
        if (k === 'music') sound.setMusic(!sound.musicOn, sound.musicVol);
        if (k === 'sfx') sound.setSfx(!sound.sfxOn);
        label();
      });
      await new Promise<void>((r) => menu.querySelector('.arr-start')!.addEventListener('click', () => r()));
      sound.chime();
      if (existing) return finish(existing);
      card.remove();
      stage.go('sky');
      ui.box.hidden = false;

      // The Sky Ferry
      for (const f of FERRY) {
        stage.go(f.scene);
        await say(ui, 'Khun Thong · ขุนทอง', both(f.line));
      }

      // The arrival hall: one welcome desk for everyone
      stage.go('hall');
      await say(ui, 'Khun Thong · ขุนทอง', both({ en: "Here's the arrival hall. Everyone checks in at the same welcome desk. Come on!", th: 'มาถึงอาคารผู้โดยสารแล้ว ทุกคนเช็กอินที่เคาน์เตอร์ต้อนรับเดียวกัน ไปกันเลย!' }));
      stage.go('desk');

      // Khun Malee greets everyone in both languages, with a wai and a jasmine garland
      setReader({ learnTh: true, voice: undefined, script: true }); // karaoke shows for everyone here
      const twoWays = (s: Said) => `${thaiHtml(s.th, s.rom)}<br/>${esc(s.en)}`;
      speak(GREETER.hello.th, 'th', 'f');
      await say(ui, GREETER.name, `🙏 ${twoWays(GREETER.hello)}`, '', () => speak(GREETER.hello.th, 'th', 'f'));
      sound.chime();
      speak(GREETER.garland.th, 'th', 'f');
      await say(ui, GREETER.name, `🌼 ${twoWays(GREETER.garland)}`, '', () => speak(GREETER.garland.th, 'th', 'f'));

      // Which language to practise (a choice, not who you are)
      const pick = await ask(ui, GREETER.name, both(GREETER.practise), '', [
        `<b>ABC · English</b><small lang="th">อยากฝึกภาษาอังกฤษ</small>`,
        `<b lang="th">กขค · ภาษาไทย</b><small>I'd like to practise Thai</small>`,
      ]);
      const native: Lang = pick === 0 ? 'th' : 'en'; // the interface uses the other language
      ui.native = native;
      prof.native = native;
      const tr = (o: Bi) => o[native];
      const o = OFFICER[native];
      const learnTh = native === 'en';
      setReader({ learnTh, voice: undefined, script: true });
      stage.officer = o;

      // How Khun Malee's lines look: karaoke + Thai for Thai practice; English + Thai meaning for English practice
      const line = (s: Said) => (learnTh ? thaiHtml(s.th, s.rom) : esc(s.en));
      const meaning = (s: Said) => (learnTh ? esc(s.en) : `<span lang="th">${esc(s.th)}</span>`);
      const sayLine = (s: Said) => () => speak(learnTh ? s.th : s.en, o.lang, o.g);
      const officer = async (s: Said) => {
        sayLine(s)();
        await say(ui, o.name, line(s), meaning(s), sayLine(s));
      };
      const thong = (b: Bi) => say(ui, tr({ en: 'Khun Thong', th: 'ขุนทอง' }), esc(tr(b)));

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
      await show(ui, o.name, line(o.name_), meaning(o.name_), sayLine(o.name_));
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
      await show(ui, o.name, line(o.photo), meaning(o.photo), sayLine(o.photo));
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
      sound.pop();
      ui.panel.classList.add('snap');
      setTimeout(() => ui.panel.classList.remove('snap'), 400);
      showPassport('');

      // 6. Where from
      {
        sayLine(o.from)();
        await show(ui, o.name, line(o.from), meaning(o.from), sayLine(o.from));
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
      sound.chime();
      await officer(o.done);
      ui.panel.hidden = true;
      stage.go('hall');
      await thong({
        en: "Stamped! Welcome to Sanuk Lands. Tap me any time to see your passport. Come on, the town's waiting!",
        th: 'ประทับตราแล้ว! ยินดีต้อนรับสู่สนุกแลนด์ แตะฉันเมื่อไหร่ก็ดูพาสปอร์ตได้นะ ไปกันเถอะ เมืองรออยู่!',
      });

      startTour(); // the town opens one district at a time
      finish(prof);
    })();
  });
}
