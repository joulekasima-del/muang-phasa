// The title screen (every visit, with music) and, on the first visit, the arrival story:
// the Sky Ferry flies you to Sanuk Lands and you check in at the arrival hall. It's a trip,
// not a lesson: the story types itself out, you choose your lane, fill in your passport,
// take your passport photo (the character maker) and get your entry stamp.

import { drawChar, birdDataUrl, petCanvas } from './art';
import { mountCreator } from './creator';
import { COUNTRIES } from './content';
import type { Profile } from './storage';
import type { Lang, Look } from '../../shared/protocol';
import type { VoiceG } from './audiokey';
import { setReader, thaiHtml as thaiPair } from './thai';

/** Karaoke over Thai script, stacked (the reader's rule: karaoke first). */
const thaiHtml = (text: string, rom?: string) => `<span class="th-line">${thaiPair(text, rom)}</span>`;
import { speak, setMyVoice } from './speech';
import type { Sound } from './sound';
import { skyFerry, cloud, floatingIsland, hallPicture, deskPicture, person, portrait, titlePicture, bananaPlant, bush, house, memoryPicture, memoryMarketPicture, memoryGardenPicture, memoryBeachPicture, memoryMountainPicture, worldPicture, WORLD_W, WORLD_H, stallCounter, ladder, kite, lantern, boat, R } from './pixelkit';
import { esc } from './util';
import { GateStage, SignLayer, board, type Pic, type Sign } from './gatescenes';
import { FERRY, GREETER, OFFICER, type Bi, type Scene } from './arrivaldata';
import { LOOKS } from './chapterdata';
import { REGION_SPRITES } from './regionart';
import { startTour } from './words';
import { grant } from './rewards';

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
  world: HTMLCanvasElement;
  house: HTMLCanvasElement;
  memory: HTMLCanvasElement;
  memoryMarket: HTMLCanvasElement;
  memoryGarden: HTMLCanvasElement;
  memoryBeach: HTMLCanvasElement;
  memoryMountain: HTMLCanvasElement;
  counter: HTMLCanvasElement;
  ladder: HTMLCanvasElement;
  kite: HTMLCanvasElement;
  lamp: HTMLCanvasElement;
  boat: HTMLCanvasElement;
  bushes: HTMLCanvasElement[];
  dog: (HTMLCanvasElement | null)[];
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
  return (art = {
    ferry,
    clouds: [cloud(1), cloud(2), cloud(3)],
    world: worldPicture(),
    house: house(),
    memory: memoryPicture(),
    memoryMarket: memoryMarketPicture(),
    memoryGarden: memoryGardenPicture(),
    memoryBeach: (() => {
      // the sunset beach, with two palms from the beach's own art
      const cv = memoryBeachPicture();
      const c = cv.getContext('2d')!;
      const [pw, ph, paint] = REGION_SPRITES.palm;
      const palm = document.createElement('canvas');
      palm.width = pw;
      palm.height = ph;
      paint(palm.getContext('2d')!);
      c.imageSmoothingEnabled = false;
      c.drawImage(palm, 0, 0, pw, ph, 14, 52, pw * 2, ph * 2);
      c.drawImage(palm, 0, 0, pw, ph, 268, 92, pw, ph);
      return cv;
    })(),
    memoryMountain: memoryMountainPicture(),
    counter: stallCounter(),
    ladder: ladder(),
    kite: kite(),
    lamp: lantern(),
    boat: boat(),
    bushes: [bush(71), bush(72), bush(73)],
    dog: [petCanvas(2, 0), petCanvas(2, 1)],
    hall: hallPicture(ferry[0]),
    desk: deskPicture('greeter', floatingIsland()),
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
  for (const [k, look] of Object.entries(LOOKS)) faces.set(k, portrait(charCanvas(look!, 0, 0)));
}

class Stage {
  cv: HTMLCanvasElement;
  c: C;
  scene: Scene = 'title';
  officer: Officer | null = null;
  me: Look | null = null;
  flash = 0;
  /** Sharp words for sign boards (the arrival hall's two signs). */
  private signs: SignLayer;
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
    this.signs = new SignLayer(parent);
    const loop = (now: number) => {
      this.draw(now - this.t0);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  go(s: Scene) {
    if (s !== this.scene) this.sceneAt = performance.now();
    this.scene = s;
    // the ferry ride is a wider view from high up: a bigger canvas, so everything looks smaller
    const wide = s === 'world' || s === 'arrive';
    const [w, h] = wide ? [WORLD_W, WORLD_H] : [W, H];
    if (this.cv.width !== w) {
      this.cv.width = w;
      this.cv.height = h;
      this.c.imageSmoothingEnabled = false;
    }
  }
  stop() {
    cancelAnimationFrame(this.raf);
  }
  private bird(x: number, y: number, t: number) {
    if (birdImg.complete) this.c.drawImage(birdImg, Math.round(x), Math.round(y + Math.sin(t / 220) * 2), 16, 16);
  }
  /** A memory: the Captain and Ada meet under the great tree, in a warm, misty light. */
  private memory1(t: number) {
    const c = this.c;
    const a = getArt();
    c.drawImage(a.memory, 0, 0);
    const ferry = a.ferry[Math.floor(Math.max(0, t) / 90) % 2];
    c.drawImage(ferry, 12, Math.round(46 + Math.sin(t / 900) * 2));
    // the two of them, drawn twice the size: close to the camera
    const big = (look: Look, dir: number, x: number, y: number) => c.drawImage(charCanvas(look, dir, 0), 0, 0, 16, 24, x, y, 32, 48);
    big(LOOKS.captain!, 0, 128, 100);
    big(LOOKS.ada!, 1, 166, 100);
    // Ada's map, and the young Khun Thong on the Captain's shoulder
    c.fillStyle = R.cream[3];
    c.fillRect(166, 126, 10, 8);
    c.fillStyle = R.leaf[2];
    c.fillRect(169, 128, 4, 3);
    c.fillStyle = R.teak[1];
    c.fillRect(170, 131, 2, 2);
    this.bird(150, 94, t);
    // mist drifting across, a warm memory tint, and soft dark corners
    for (let i = 0; i < 4; i++) {
      c.fillStyle = 'rgba(255,255,255,0.22)';
      const x = Math.round(wrap(i * 120 + t / (40 + i * 10), 460) - 140);
      c.fillRect(x, 70 + i * 22, 140, 6);
      c.fillRect(x + 20, 76 + i * 22, 90, 4);
    }
    this.memoryTint();
  }
  /** The warm light and soft dark corners every memory has. */
  private memoryTint() {
    const c = this.c;
    c.fillStyle = 'rgba(255,214,160,0.16)';
    c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 200);
    g.addColorStop(0, 'rgba(40,24,10,0)');
    g.addColorStop(1, 'rgba(40,24,10,0.55)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  /** A memory: the Captain's last trip. At the bell on Misty Mountain he gives Ada his compass. */
  private memory5(t: number) {
    const c = this.c;
    const a = getArt();
    c.drawImage(a.memoryMountain, 0, 0);
    // the bell, swinging gently under the pavilion
    const sw = Math.round(Math.sin(t / 520) * 2);
    c.fillStyle = R.teak[0];
    c.fillRect(249, 85, 2, 6);
    c.fillStyle = R.gold[1];
    c.fillRect(242 + sw, 91, 16, 16);
    c.fillRect(240 + sw, 105, 20, 3);
    c.fillStyle = R.gold[2];
    c.fillRect(244 + sw, 92, 4, 12);
    c.fillStyle = R.gold[3];
    c.fillRect(245 + sw, 93, 2, 6);
    c.fillStyle = R.teak[1];
    c.fillRect(249 + sw * 2, 108, 2, 4);
    const big = (look: Look, dir: number, x: number, y: number) => c.drawImage(charCanvas(look, dir, 0), 0, 0, 16, 24, x, y, 32, 48);
    big(LOOKS.captain!, 0, 112, 94);
    big(LOOKS.ada!, 0, 152, 94);
    // the young Khun Thong on Ada's shoulder
    this.bird(174, 104, t);
    // the compass in the Captain's hand, catching the morning light
    c.fillStyle = R.gold[1];
    c.fillRect(140, 118, 9, 9);
    c.fillStyle = R.cream[3];
    c.fillRect(142, 120, 5, 5);
    c.fillStyle = '#c9463a';
    c.fillRect(144, 120, 1, 3);
    if (Math.floor(t / 500) % 3 === 0) {
      c.fillStyle = '#fff6d8';
      c.fillRect(148, 117, 2, 2);
    }
    // mist drifting past, thinning
    for (let i = 0; i < 4; i++) {
      c.fillStyle = 'rgba(255,255,255,0.2)';
      const x = Math.round(wrap(i * 130 + t / (45 + i * 12), 480) - 150);
      c.fillRect(x, 120 + i * 12, 150, 5);
      c.fillRect(x + 24, 125 + i * 12, 90, 3);
    }
    this.memoryTint();
  }
  /** A memory: the Captain and Ada write a message in a bottle on the beach at sunset. */
  private memory4(t: number) {
    const c = this.c;
    const a = getArt();
    c.drawImage(a.memoryBeach, 0, 0);
    // little waves coming in along the shore
    const k = (t / 2200) % 1;
    c.fillStyle = 'rgba(255,255,255,0.7)';
    for (let x = 0; x < W; x += 22) c.fillRect(x + Math.round(Math.sin(x + t / 900) * 3), Math.round(130 + k * 3), 12, 1);
    const sit = (look: Look, x: number, y: number) => c.drawImage(charCanvas(look, 0, 3), 0, 0, 16, 24, x, y, 32, 48);
    sit(LOOKS.captain!, 112, 88);
    sit(LOOKS.ada!, 168, 88);
    this.bird(130, 84, t);
    // the bottle between them, with the rolled-up letter inside
    c.fillStyle = '#5aa27a';
    c.fillRect(150, 122, 10, 5);
    c.fillRect(160, 123, 3, 3);
    c.fillStyle = '#9fd6b4';
    c.fillRect(151, 122, 8, 1);
    c.fillStyle = R.cream[3];
    c.fillRect(152, 124, 6, 2);
    this.memoryTint();
  }
  /** A memory: the Captain and Ada plant the first mango tree by the pond. */
  private memory3(t: number) {
    const c = this.c;
    const a = getArt();
    c.drawImage(a.memoryGarden, 0, 0);
    // the sapling, swaying a little, and a watering can
    const sway = Math.round(Math.sin(t / 700));
    c.fillStyle = R.teak[1];
    c.fillRect(147, 112, 2, 18);
    c.fillStyle = R.leaf[2];
    c.fillRect(141 + sway, 108, 7, 4);
    c.fillRect(148 + sway, 104, 7, 4);
    c.fillStyle = R.leaf[3];
    c.fillRect(142 + sway, 108, 3, 1);
    c.fillRect(149 + sway, 104, 3, 1);
    c.fillStyle = '#8a8f96';
    c.fillRect(176, 124, 10, 7);
    c.fillRect(186, 122, 5, 2);
    // water drops falling from the can, now and then
    const p = (t / 900) % 1;
    if (p < 0.6) {
      c.fillStyle = R.water[3];
      c.fillRect(170, Math.round(116 + p * 20), 1, 2);
      c.fillRect(167, Math.round(118 + p * 18), 1, 2);
    }
    const big = (look: Look, dir: number, x: number, y: number) => c.drawImage(charCanvas(look, dir, 0), 0, 0, 16, 24, x, y, 32, 48);
    big(LOOKS.captain!, 0, 96, 84);
    big(LOOKS.ada!, 0, 184, 84);
    this.bird(118, 76, t);
    // Ada's jasmine: a few white flowers in her hands
    c.fillStyle = '#fbf3e0';
    for (const [x, y] of [
      [194, 112],
      [198, 110],
      [201, 113],
    ])
      c.fillRect(x, y, 2, 2);
    this.memoryTint();
  }
  /** A memory: Ada tastes Grandma Ying's curry at the very first stall. */
  private memory2(t: number) {
    const c = this.c;
    const a = getArt();
    c.drawImage(a.memoryMarket, 0, 0);
    const big = (look: Look, dir: number, x: number, y: number) => c.drawImage(charCanvas(look, dir, 0), 0, 0, 16, 24, x, y, 32, 48);
    big(LOOKS.grandma!, 0, 184, 70);
    c.drawImage(a.counter, 0, 0, 50, 16, 150, 98, 100, 32);
    // the curry pot on the counter, steaming
    c.fillStyle = '#5a5a5a';
    c.fillRect(196, 92, 22, 10);
    c.fillStyle = '#8a8a8a';
    c.fillRect(196, 92, 22, 2);
    c.fillStyle = '#e8a33a';
    c.fillRect(198, 91, 18, 2);
    for (let i = 0; i < 4; i++) {
      const p = (t / 1400 + i / 4) % 1;
      c.fillStyle = `rgba(255,255,255,${(0.5 * (1 - p)).toFixed(2)})`;
      c.fillRect(Math.round(201 + i * 4 + Math.sin(p * 6 + i) * 2), Math.round(88 - p * 22), 2, 3);
    }
    big(LOOKS.captain!, 0, 86, 104);
    big(LOOKS.ada!, 2, 118, 104);
    this.bird(108, 96, t);
    // Ada's bowl, and her cheeks gone red from the chilli
    c.fillStyle = R.cream[3];
    c.fillRect(140, 132, 8, 4);
    c.fillStyle = '#e8a33a';
    c.fillRect(141, 131, 6, 1);
    if (Math.floor(t / 400) % 2) {
      c.fillStyle = '#e8553e';
      c.fillRect(140, 118, 2, 2);
    }
    this.memoryTint();
  }
  /** Sanuk Lands seen from the Sky Ferry: everyone busy with their day. */
  private world(t: number, since: number, ferry: HTMLCanvasElement) {
    const c = this.c;
    const a = getArt();
    const ch = (look: Look, dir: number, frame: number, x: number, y: number, rows = 24) =>
      c.drawImage(charCanvas(look, dir, frame), 0, 0, 16, rows, Math.round(x), Math.round(y), 16, rows);
    const step = (k: number, speed = 130) => [1, 0, 2, 0][Math.floor(t / speed + k) % 4];
    c.drawImage(a.world, 0, 0);
    a.clouds.forEach((cl, i) => c.drawImage(cl, Math.round(wrap(i * 220 - t / 120, 640) - 80), 6 + i * 22));

    // the kite, flown from the pier
    const kx = 118 + Math.sin(t / 1300) * 10;
    const ky = 66 + Math.sin(t / 900) * 5;
    c.strokeStyle = 'rgba(43,29,20,0.55)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(kx + 5, ky + 10);
    c.quadraticCurveTo(kx + 22, ky + 56, 170, 138);
    c.stroke();
    c.save();
    c.translate(Math.round(kx + 5), Math.round(ky));
    c.rotate(Math.sin(t / 700) * 0.12);
    c.drawImage(a.kite, -5, 0);
    c.restore();

    // the Sky Ferry, high over the whole town; on the last line it glides down a little
    let fx = 196 + Math.sin(t / 3000) * 18;
    let fy = 10 + Math.sin(t / 750) * 2;
    if (this.scene === 'arrive') {
      const e = 1 - (1 - Math.min(1, since / 3600)) ** 3;
      fx -= e * 46;
      fy += e * 26;
    }
    c.drawImage(ferry, Math.round(fx), Math.round(fy));
    this.bird(fx + 70, fy + 24, t);

    // farmers planting rice on the terraces, in ngob hats
    const farmer = (i: number): Look => ({ skin: [3, 5, 1, 6][i], hair: 1, hairColor: 0, outfit: [4, 1, 6, 8][i], style: [0, 2, 3, 0][i], hat: 4 });
    [298, 322, 346, 370].forEach((x, i) => {
      const bend = Math.sin(t / 650 + i * 2) > 0.2 ? 2 : 0;
      ch(farmer(i), i % 2 ? 2 : 1, 0, x, 122 + bend, 19 - bend);
    });

    // a floating market: fruit boats on the canal, and ducks paddling behind one
    const boatAt = (bx: number, by: number, flip: boolean) => {
      c.save();
      if (flip) {
        c.translate(Math.round(bx) * 2 + 46, 0);
        c.scale(-1, 1);
      }
      c.drawImage(a.boat, Math.round(bx), by);
      const stroke = Math.sin(t / 300);
      c.fillStyle = R.teak[0];
      for (let k = 0; k < 9; k++) c.fillRect(Math.round(bx + 40 + k * (0.6 + stroke * 0.4)), by + 9 + k, 1, 1);
      c.restore();
    };
    const bx = wrap(560 - t / 40, 620) - 70;
    const by = 140 + Math.round(Math.sin(t / 500));
    boatAt(bx, by, false);
    boatAt(wrap(t / 55 + 200, 620) - 70, 143 + Math.round(Math.sin(t / 560 + 1)), true);
    for (let d = 0; d < 3; d++) {
      const dx = Math.round(bx + 54 + d * 7);
      const dy = 157 + Math.round(Math.sin(t / 260 + d) * 0.6);
      c.fillStyle = '#fbf3e0';
      c.fillRect(dx, dy, 4, 2);
      c.fillRect(dx, dy - 2, 2, 2);
      c.fillStyle = R.gold[2];
      c.fillRect(dx - 1, dy - 1, 1, 1);
    }

    // the kite flyer on the pier
    const kid: Look = { skin: 2, hair: 5, hairColor: 1, outfit: 3, style: 3 };
    ch(kid, 1, 0, 164, 128 + (Math.sin(t / 400) > 0.6 ? -1 : 0));

    // the stall: a vendor fanning the grill, smoke curling up
    const vendor: Look = { skin: 4, hair: 2, hairColor: 0, outfit: 2, style: 2, hat: 1 };
    ch(vendor, 0, Math.sin(t / 220) > 0 ? 1 : 0, 34, 150);
    c.drawImage(a.counter, 14, 166);
    for (let i = 0; i < 5; i++) {
      const p = (t / 1600 + i / 5) % 1;
      c.fillStyle = `rgba(245,242,235,${(0.55 * (1 - p)).toFixed(2)})`;
      const sz = 2 + Math.round(p * 2);
      c.fillRect(Math.round(54 + Math.sin(p * 6 + i) * 3 + p * 8), Math.round(164 - p * 30), sz, sz);
    }

    // the raised house: lanterns along the veranda, a neighbour on the ladder putting up one more
    c.drawImage(a.house, 390, 98);
    const lit = Math.floor(t / 900) % 8;
    for (let i = 0; i < 6; i++) {
      const lx = 408 + i * 11;
      const ly = 140 + Math.round(Math.sin((i / 5) * Math.PI) * 4);
      const sway = Math.round(Math.sin(t / 600 + i) * 1);
      c.drawImage(a.lamp, 0, 0, 14, 10, lx - 7 + sway, ly, 14, 10);
      if (i < lit) {
        c.fillStyle = 'rgba(255,214,140,0.35)';
        c.fillRect(lx - 5 + sway, ly - 1, 10, 11);
      }
    }
    c.drawImage(a.ladder, 394, 136);
    const climber: Look = { skin: 0, hair: 6, hairColor: 2, outfit: 2, style: 0 };
    const reach = Math.floor(t / 700) % 2;
    ch(climber, 2, reach ? 1 : 0, 390, 122 + reach);
    c.drawImage(a.lamp, 0, 0, 14, 10, 400, 130 - reach * 2 + Math.round(Math.sin(t / 300)), 14, 10);

    // children racing along the path with a dog; a traveller strolling the other way
    const rx = wrap(t / 22, 580) - 50;
    const runners: Look[] = [
      { skin: 6, hair: 7, hairColor: 0, outfit: 5, style: 0 },
      { skin: 1, hair: 6, hairColor: 4, outfit: 7, style: 1 },
    ];
    ch(runners[0], 2, step(0, 90), rx, 164);
    ch(runners[1], 2, step(1, 90), rx - 20, 166);
    const dog = a.dog[Math.floor(t / 120) % 2];
    if (dog) {
      c.save();
      c.scale(-1, 1);
      c.drawImage(dog, -Math.round(rx - 34) - 14, 178);
      c.restore();
    }
    const walker: Look = { skin: 7, hair: 0, hairColor: 6, outfit: 1, style: 0, hat: 3, acc: 5 };
    ch(walker, 1, step(2, 200), wrap(560 - t / 60, 600) - 40, 172);

    // petals on the breeze, and flowering bushes close to the camera
    for (let i = 0; i < 20; i++) {
      const px = wrap(i * 47 + t / 40 + Math.sin(t / 900 + i) * 8, 500) - 10;
      const py = wrap(i * 29 + t / 30, 290) - 10;
      c.fillStyle = i % 3 ? '#fbf3e0' : R.pink[3];
      c.fillRect(Math.round(px), Math.round(py), i % 2 ? 2 : 1, 1);
    }
    a.bushes.forEach((b, i) => c.drawImage(b, 0, 0, 24, 16, [-6, 200, 432][i], 236 + (i % 2) * 6, 48, 32));
    c.drawImage(a.leaf, 0, 0, 36, 46, -18, 186, 72, 92);
    c.save();
    c.scale(-1, 1);
    c.drawImage(a.leaf, 0, 0, 36, 46, -498, 190, 72, 92);
    c.restore();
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
    } else if (this.scene === 'memory1') {
      this.memory1(t);
    } else if (this.scene === 'memory2') {
      this.memory2(t);
    } else if (this.scene === 'memory3') {
      this.memory3(t);
    } else if (this.scene === 'memory4') {
      this.memory4(t);
    } else if (this.scene === 'memory5') {
      this.memory5(t);
    } else if (this.scene === 'world' || this.scene === 'arrive') {
      this.world(t, since, ferry);
    }
    if (this.scene !== 'hall') this.signs.draw([]);
    if (this.scene === 'title') {
      // drawn above
    } else if (this.scene === 'hall') {
      c.drawImage(a.hall, 0, 0);
      // a Thai sign on the left, an English sign on the right: the two sides of town
      const signs: Sign[] = [];
      board(c, signs, 16, 28, 72, 22, 'ยินดีต้อนรับ');
      board(c, signs, 232, 28, 72, 22, 'WELCOME');
      this.signs.draw(signs);
      this.bird(152, 84, t);
    } else if (this.scene === 'desk') {
      // a closer camera: the desk is drawn at 160 x 90 and shown at 2x
      c.drawImage(a.desk, 0, 0, 160, 90, 0, 0, W, H);
      if (birdImg.complete) c.drawImage(birdImg, 256, Math.round(84 + Math.sin(t / 220) * 2), 32, 32);
    }
    if (this.flash > 0) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(0, 0, this.cv.width, this.cv.height);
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
 *  The whole line is laid out from the start, with the part not typed yet invisible, so
 *  lines wrap where the finished text wraps: a Thai word is never split while it types
 *  (without this, a half-typed "คว" sits on its own and breaks as "คว / าม").
 *  A tap on the box shows the rest at once. */
function typeInto(el: HTMLElement, html: string, box: HTMLElement): Promise<void> {
  el.innerHTML = html;
  const nodes: { shown: Text; rest: Text; g: string[] }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text);
  for (const tn of texts) {
    const shown = document.createTextNode('');
    const hide = document.createElement('span');
    hide.className = 'arr-untyped';
    const rest = document.createTextNode(tn.data);
    hide.appendChild(rest);
    tn.replaceWith(shown, hide);
    nodes.push({ shown, rest, g: [...seg.segment(tn.data)].map((x) => x.segment) });
  }
  return new Promise((res) => {
    let i = 0;
    let j = 0;
    let count = 0;
    let timer = 0;
    const finish = () => {
      clearTimeout(timer);
      for (const x of nodes) {
        x.shown.data = x.g.join('');
        x.rest.parentElement?.remove();
      }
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
      const n = nodes[i];
      const g = n.g[j++];
      n.shown.data += g;
      n.rest.data = n.g.slice(j).join('');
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

// ---------- story scenes in the game (chapters) ----------

export interface SceneLine {
  /** The name tag. */
  who: string;
  /** A key into the faces (a LOOKS speaker, or a name tag). */
  face?: string;
  html: string;
  sub?: string;
  listen?: () => void;
  /** Buttons to choose from; the answer is returned by storyScene. */
  options?: string[];
  /** The main story's picture behind this line (gatescenes.ts), and a moment to play in it. */
  pic?: Pic;
  fx?: string;
}

/** Plays lines in the typed story box over the game, with an optional full picture
 *  (a Stage scene such as a memory). Resolves after the last line is tapped. */
export async function storyScene(sound: Sound, lines: SceneLine[], scene?: Scene, me?: Look): Promise<number[]> {
  const answers: number[] = [];
  const root = document.createElement('div');
  const pics = !scene && lines.some((l) => l.pic);
  root.className = `story-scene${scene || pics ? ' with-pic' : ''}`;
  root.innerHTML = `${scene || pics ? '<div class="arr-stage"></div>' : ''}<div class="arr-box"></div>`;
  document.body.appendChild(root);
  let stage: Stage | null = null;
  let gate: GateStage | null = null;
  if (scene) {
    stage = new Stage(root.querySelector('.arr-stage')!);
    stage.go(scene);
  } else if (pics) {
    gate = new GateStage(root.querySelector('.arr-stage')!);
    gate.me = me ?? null;
  }
  blip = () => sound.blip();
  initFaces();
  const box = root.querySelector<HTMLElement>('.arr-box')!;
  const ui = { root, stage: stage!, box, panel: box, native: 'en' } as Ui;
  for (const l of lines) {
    if (gate && l.pic) gate.show(l.pic);
    if (gate && l.fx) gate.play(l.fx);
    const face = l.face ? faces.get(l.face) : undefined;
    if (face) faces.set(l.who, face);
    if (l.options) answers.push(await ask(ui, l.who, l.html, l.sub ?? '', l.options, l.listen));
    else await say(ui, l.who, l.html, l.sub ?? '', l.listen);
  }
  stage?.stop();
  gate?.stop();
  root.remove();
  return answers;
}

// ---------- the flow ----------

export function runArrival(sound: Sound, existing: Profile | null): Promise<Profile> {
  return new Promise((resolve) => {
    const root = document.getElementById('onboarding')!;
    root.hidden = false;
    root.className = 'arrival';
    root.innerHTML = `<div class="arr-stage"></div><div class="arr-panel" hidden></div><div class="arr-box" hidden></div>
      <div class="arr-titlecard"><div class="arr-logo"><span class="a">Sanuk</span> <span class="b">Lands</span><small lang="th">สนุกแลนด์</small></div>
        <div class="arr-tagline">Two gates. Two languages. One town to put back together.<br/><span lang="th">สองประตู สองภาษา หนึ่งเมืองที่รอให้ต่อกันอีกครั้ง</span></div>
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
      look: { skin: Math.floor(Math.random() * 8), hair: Math.floor(Math.random() * 8), hairColor: Math.floor(Math.random() * 3), outfit: Math.floor(Math.random() * 9), style: Math.floor(Math.random() * 5), eyes: Math.floor(Math.random() * 4), brows: 1 },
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
      stage.go('world');
      ui.box.hidden = false;

      // The Sky Ferry
      for (const f of FERRY) {
        stage.go(f.scene);
        if (f.who) stage.flash = 0.9; // Phaya Naga answers from below: a flash of lightning
        await say(ui, f.who ?? 'Khun Thong · ขุนทอง', both(f.line));
      }

      // The arrival hall: one welcome desk for everyone
      stage.go('hall');
      await say(ui, 'Khun Thong · ขุนทอง', both({ en: "Here's the arrival hall. On the left, a Thai sign. On the right, an English one. Nobody has talked across this room in forty years.", th: 'นี่คืออาคารผู้โดยสาร ทางซ้ายป้ายภาษาไทย ทางขวาป้ายภาษาอังกฤษ สี่สิบปีแล้วที่ไม่มีใครคุยข้ามห้องนี้เลย' }));
      stage.go('desk');
      await say(ui, 'Khun Thong · ขุนทอง', both({ en: "(whispering) That's Khun Malee. She knows exactly enough of each language to stamp a passport. Not one word more.", th: '(กระซิบ) นั่นคุณมาลี รู้ภาษาละนิดพอแค่ประทับตราพาสปอร์ต ไม่เกินนั้นสักคำ' }));

      // Khun Malee greets everyone in both languages, with a wai and a jasmine garland
      setReader({ learnTh: true, voice: undefined, script: true }); // karaoke shows for everyone here
      const twoWays = (s: Said) => `${thaiHtml(s.th, s.rom)}<br/>${esc(s.en)}`;
      speak(GREETER.hello.th, 'th', 'f');
      await say(ui, GREETER.name, `🙏 ${twoWays(GREETER.hello)}`, '', () => speak(GREETER.hello.th, 'th', 'f'));
      sound.chime();
      grant('acc:4'); // the welcome garland goes into your chest at the inn
      speak(GREETER.garland.th, 'th', 'f');
      await say(ui, GREETER.name, `🌼 ${twoWays(GREETER.garland)}`, '', () => speak(GREETER.garland.th, 'th', 'f'));

      // Which gate is yours: the first choice in the story (it decides the language you learn)
      const pick = await ask(ui, GREETER.name, both(GREETER.practise), '', [
        `<b lang="th">🇹🇭 ประตูไทย</b><small lang="th">ฉันพูดภาษาไทย และกำลังเรียนภาษาอังกฤษ</small>`,
        `<b>🇬🇧 The English Gate</b><small>I speak English, and I'm learning Thai</small>`,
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
      showPassport(`<div class="pp-creator"></div>
        <p class="pp-hint">${tr({ en: 'You can change your look any time at the mirror in your room.', th: 'เปลี่ยนลุคได้ทุกเมื่อที่กระจกในห้องพักของคุณ' })}</p>
        <button class="primary" id="pp-snap">📸 ${tr({ en: 'Take the photo', th: 'ถ่ายรูป' })}</button>`);
      ui.panel.classList.add('wide');
      mountCreator(ui.panel.querySelector('.pp-creator')!, prof.look, native, (l) => {
        prof.look = l;
        drawPhoto(ui.panel, l);
      });
      await new Promise<void>((r) => ui.panel.querySelector('#pp-snap')!.addEventListener('click', () => r()));
      ui.panel.classList.remove('wide');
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
        en: 'Stamped! Welcome, Gate Walker. Tonight you sleep at the Lantern Inn, just across from the dock.',
        th: 'ประทับตราแล้ว! ยินดีต้อนรับ ผู้เดินผ่านประตู คืนนี้นอนที่โรงแรมโคมไฟก่อนนะ อยู่ตรงข้ามท่าเรือเลย',
      });
      await thong({
        en: "Only you can go into your room. Keep your things in the chest. Your welcome garland is already in there. Oh, and the mirror talks. Ignore it. It's very vain.",
        th: 'ห้องของคุณเข้าได้คนเดียวนะ เก็บของไว้ในหีบ พวงมาลัยต้อนรับก็อยู่ในหีบแล้ว อ้อ แล้วกระจกในห้องพูดได้ ไม่ต้องไปสนใจ หลงตัวเองมาก',
      });
      await thong({
        en: "Sleep well. In the morning I'll tap on your window and tell you what happened to this town.",
        th: 'หลับฝันดีนะ พรุ่งนี้เช้าฉันจะไปเคาะหน้าต่าง แล้วเล่าให้ฟังว่าเกิดอะไรขึ้นกับเมืองนี้',
      });
      try {
        localStorage.setItem('mp_toInn', '1'); // the town starts you in your room
      } catch {
        /* storage blocked */
      }

      startTour(); // the town opens one district at a time
      finish(prof);
    })();
  });
}
