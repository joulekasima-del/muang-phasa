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
import { skyFerry, cloud, floatingIsland, hallPicture, deskPicture, person, portrait, titlePicture, bananaPlant, bush, house, worldPicture, WORLD_W, WORLD_H, stallCounter, ladder, kite, lantern, lannaLantern, lannaLanternSmall, innFront, drawSky, hash, boat, R } from './pixelkit';
import { esc } from './util';
import { GateStage, SignLayer, board, type Pic, type Sign } from './gatescenes';
import { FERRY, WAKE, TICKET, HOST, INN, SEATS, fillIn, type Bi, type Scene } from './arrivaldata';
import { account, canSignIn, mountSignIn, signOut } from './account';
import { LOOKS } from './people';
import { startTour } from './words';
import { grant } from './rewards';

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
  inn: HTMLCanvasElement;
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
    inn: innFront(),
    leaf: bananaPlant(),
    people: [person('greeter'), person('traveller'), person('backpacker'), person('auntie')],
  });
}

/** Dialogue box portraits, by speaker name. */
const faces = new Map<string, HTMLCanvasElement>();
function initFaces() {
  if (faces.size) return;
  const malee = portrait(person('greeter'));
  for (const n of ['Khun Malee', 'คุณมาลี']) faces.set(n, malee);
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

export class Stage {
  cv: HTMLCanvasElement;
  c: C;
  scene: Scene = 'title';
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
  /** One still frame of a scene, for the storyboard page (storyboard.ts). */
  still(s: Scene, ms = 3000) {
    this.stop();
    this.go(s);
    this.sceneAt = performance.now() - ms;
    this.flash = 0;
    this.draw(ms);
  }
  private bird(x: number, y: number, t: number) {
    if (birdImg.complete) this.c.drawImage(birdImg, Math.round(x), Math.round(y + Math.sin(t / 220) * 2), 16, 16);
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
      c.drawImage(lannaLanternSmall(i), lx - 4 + sway, ly - 2);
      if (i < lit) {
        c.fillStyle = 'rgba(255,214,140,0.35)';
        c.fillRect(lx - 5 + sway, ly - 1, 10, 11);
      }
    }
    c.drawImage(a.ladder, 394, 136);
    const climber: Look = { skin: 0, hair: 6, hairColor: 2, outfit: 2, style: 0 };
    const reach = Math.floor(t / 700) % 2;
    ch(climber, 2, reach ? 1 : 0, 390, 122 + reach);
    c.drawImage(lannaLanternSmall(1), 403, 128 - reach * 2 + Math.round(Math.sin(t / 300)));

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
  /** Inside the Sky Ferry: under the deck's sala roof, passengers on their benches, clouds rushing past. */
  private cabin(t: number) {
    const c = this.c;
    const a = getArt();
    drawSky(c, W, H, [60, 30]);
    a.clouds.forEach((cl, i) => c.drawImage(cl, Math.round(wrap(i * 150 - t / 18, 470) - 80), 40 + i * 24));
    a.clouds.forEach((cl, i) => c.drawImage(cl, 0, 0, cl.width, cl.height, Math.round(wrap(i * 190 + 90 - t / 11, 520) - 100), 64 + i * 20, cl.width * 1.5, cl.height * 1.5));
    // the balloon's striped underside across the top, and its ropes
    for (let x = 0; x < W; x++) {
      const bot = Math.round(16 - ((x - 160) / 175) ** 2 * 12);
      for (let y = 0; y < bot; y++) {
        const band = Math.floor(y / 4) % 2 ? R.cream : R.roof;
        c.fillStyle = y >= bot - 2 ? band[0] : band[1];
        c.fillRect(x, y, 1, 1);
      }
    }
    c.fillStyle = R.teak[0];
    for (const rx of [46, 122, 198, 274]) c.fillRect(rx, 8, 1, 16);
    // the sala roof we sit under: red, with a gold trim and a scalloped edge
    c.fillStyle = R.gold[2];
    c.fillRect(0, 22, W, 2);
    c.fillStyle = R.roof[1];
    c.fillRect(0, 24, W, 8);
    c.fillStyle = R.roof[2];
    c.fillRect(0, 24, W, 2);
    for (let x = 0; x < W; x += 8) {
      c.fillStyle = R.gold[2];
      c.fillRect(x, 32, 6, 2);
      c.fillRect(x + 2, 34, 2, 1);
    }
    // three Lanna lanterns hang from the eave, swinging with the ride
    [70, 160, 250].forEach((lx, i) => c.drawImage(lannaLantern(i + 1), Math.round(lx - 7 + Math.sin(t / 700 + i) * 2), 34));
    // the posts and the rail behind the benches
    c.fillStyle = R.cream[2];
    for (const px of [4, 154, 308]) c.fillRect(px, 34, 8, 116);
    c.fillStyle = R.cream[1];
    for (const px of [4, 154, 308]) c.fillRect(px + 6, 34, 2, 116);
    c.fillStyle = R.gold[1];
    c.fillRect(0, 98, W, 3);
    c.fillStyle = R.gold[3];
    c.fillRect(0, 98, W, 1);
    c.fillStyle = R.teak[1];
    for (let x = 6; x < W; x += 12) c.fillRect(x, 101, 2, 26);
    // the bench backs (teak, with red cushions)
    c.fillStyle = R.teak[2];
    c.fillRect(0, 126, W, 12);
    c.fillStyle = R.teak[3];
    c.fillRect(0, 126, W, 1);
    // the passengers, sitting and facing us (head and shoulders above the bench)
    const sit = (look: Look, x: number, y = 98, tilt = 0) => {
      c.save();
      c.translate(x + 16, y + 40);
      c.rotate(tilt);
      c.drawImage(charCanvas(look, 0, 0), 0, 0, 16, 20, -16, -40, 32, 40);
      c.restore();
    };
    const bob = (k: number) => Math.round(Math.sin(t / 380 + k) * 1);
    // Auntie Noi and her mangoes
    sit({ skin: 3, hair: 2, hairColor: 0, outfit: 2, style: 2 }, 20, 98 + bob(0));
    c.fillStyle = R.khaki[1];
    c.fillRect(14, 132, 40, 8);
    c.fillStyle = R.khaki[2];
    for (let x = 14; x < 54; x += 3) c.fillRect(x, 133 + (x % 2), 2, 1);
    c.fillStyle = R.gold[2];
    for (const [mx, my] of [[18, 128], [26, 127], [34, 128], [42, 127], [48, 129]]) c.fillRect(mx, my, 6, 5);
    c.fillStyle = R.gold[3];
    for (const [mx, my] of [[18, 128], [26, 127], [34, 128], [42, 127], [48, 129]]) c.fillRect(mx + 1, my, 2, 1);
    // Uncle Daeng and his rooster, who crows now and then
    sit({ skin: 5, hair: 0, hairColor: 0, outfit: 4, style: 0, hat: 4 }, 80, 98 + bob(1));
    const crow = Math.floor(t / 2600) % 3 === 0 && (t % 2600) < 700;
    const rx = 102;
    const ry = 132;
    c.fillStyle = '#c8641e';
    c.fillRect(rx, ry, 9, 6);
    c.fillStyle = '#2f5c3a';
    c.fillRect(rx - 3, ry - 2, 4, 6); // tail
    c.fillStyle = '#e8b048';
    c.fillRect(rx + 7, ry - 5, 4, 5); // neck and head
    c.fillStyle = R.roof[2];
    c.fillRect(rx + 8, ry - 7, 2, 2); // comb
    c.fillStyle = R.gold[2];
    c.fillRect(rx + 11, ry - 4, 2, crow ? 2 : 1); // beak
    if (crow) {
      c.fillStyle = '#fbf3e0';
      c.fillRect(rx + 15, ry - 9, 2, 5);
      c.fillRect(rx + 15, ry - 3, 2, 2);
    }
    // the empty seat: Khun Thong waits on it
    c.fillStyle = R.roof[1];
    c.fillRect(132, 134, 36, 4);
    if (birdImg.complete) c.drawImage(birdImg, 136, Math.round(106 - Math.abs(Math.sin(t / 500)) * 4), 28, 28);
    // the backpacker, asleep, head on his big pack
    c.fillStyle = R.blue[1];
    c.fillRect(214, 108, 18, 30);
    c.fillStyle = R.blue[2];
    c.fillRect(214, 108, 18, 3);
    c.fillStyle = R.khaki[2];
    c.fillRect(216, 102, 14, 6); // the rolled mat on top
    sit({ skin: 0, hair: 6, hairColor: 2, outfit: 7, style: 1 }, 184, 100, 0.28);
    for (let i = 0; i < 3; i++) {
      const p = ((t / 1400 + i / 3) % 1);
      const zx = Math.round(206 + p * 12 + i);
      const zy = Math.round(100 - p * 26);
      c.fillStyle = `rgba(255,255,255,${(1 - p).toFixed(2)})`;
      c.fillRect(zx, zy, 4, 1);
      c.fillRect(zx + 2, zy + 1, 1, 1);
      c.fillRect(zx + 1, zy + 2, 1, 1);
      c.fillRect(zx, zy + 3, 4, 1);
    }
    // a girl kneeling on the bench, nose at the rail, waving at the clouds
    c.save();
    c.translate(256, 96 + bob(2));
    c.drawImage(charCanvas({ skin: 2, hair: 5, hairColor: 1, outfit: 3, style: 3 }, 3, Math.floor(t / 300) % 2), 0, 0, 16, 20, 0, 0, 32, 40);
    c.restore();
    // the bench fronts and the deck
    c.fillStyle = R.roof[1];
    c.fillRect(0, 138, W, 4);
    c.fillStyle = R.roof[2];
    c.fillRect(0, 138, W, 1);
    c.fillStyle = R.teak[1];
    c.fillRect(0, 142, W, 22);
    c.fillStyle = R.gold[2];
    c.fillRect(0, 151, W, 1);
    for (let y = 164; y < H; y++) {
      c.fillStyle = (y - 164) % 6 === 0 ? R.teak[0] : y < 172 ? R.teak[2] : R.teak[1];
      c.fillRect(0, y, W, 1);
    }
  }

  /** Down to the river: the camera dives in from the ferry, and Phaya Naga's tail flicks out of the water. */
  private river(t: number, since: number) {
    const c = this.c;
    const a = getArt();
    const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
    const ZOOM = 900;
    if (since < ZOOM + 300) {
      // the zoom: from the whole town down to the canal
      const e = ease(since / ZOOM);
      const sw = WORLD_W - e * (WORLD_W - 96);
      const sh = (sw * H) / W;
      const cx = 250;
      const cy = 156;
      c.drawImage(a.world, cx - sw / 2, Math.min(WORLD_H - sh, cy - sh / 2), sw, sh, 0, 0, W, H);
      if (since < ZOOM) return;
      c.globalAlpha = (since - ZOOM) / 300;
    }
    const s = since - ZOOM;
    // a stormy sky, and the far bank
    const sky = ['#1f2638', '#262f45', '#2e3852', '#37425e', '#414d6a'];
    sky.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(0, i * 14, W, 15);
    });
    c.fillStyle = '#17241f';
    for (let x = 0; x < W; x++) c.fillRect(x, Math.round(66 + Math.sin(x / 19) * 3 + Math.sin(x / 7) * 1), 1, 16);
    c.fillRect(226, 44, 6, 26); // a chedi on the bank
    c.fillRect(224, 52, 10, 18);
    c.fillRect(222, 62, 14, 8);
    for (const px of [40, 70, 286]) {
      c.fillRect(px, 46, 2, 24); // palms
      c.fillRect(px - 6, 45, 14, 2);
      c.fillRect(px - 4, 43, 10, 2);
    }
    // the river
    for (let y = 78; y < H; y++) {
      const k = (y - 78) / (H - 78);
      c.fillStyle = k < 0.15 ? '#2c5a6e' : k < 0.5 ? '#234b5e' : '#1b3d4e';
      c.fillRect(0, y, W, 1);
    }
    c.fillStyle = 'rgba(160,210,230,0.35)';
    for (let i = 0; i < 26; i++) {
      const y = 82 + ((i * 37) % 96);
      const x = wrap(i * 61 - t / (30 + (i % 4) * 10), W + 40) - 20;
      c.fillRect(Math.round(x), y, 8 + (i % 3) * 4, 1);
    }
    // lightning, just as he speaks
    if (s < 260) {
      c.strokeStyle = '#fff6d8';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(150, 0);
      for (const [lx, ly] of [[140, 14], [154, 24], [136, 40], [148, 50], [132, 66]]) c.lineTo(lx, ly);
      c.stroke();
    }
    // the tail: a loop of the body rises, the flame-tipped end flicks, then it all slides back under
    const WL = 124;
    const cyc = wrap(s, 6400);
    const rise = cyc < 700 ? ease(cyc / 700) : cyc < 3600 ? 1 : cyc < 4300 ? 1 - ease((cyc - 3600) / 700) : 0;
    if (rise > 0.02) {
      const N = 34;
      const flick = Math.sin(t / 260) * 6;
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        // a loop of his body, back under the water, then the tail rising out with a flick
        const x = 84 + u * 170 + (u > 0.72 ? flick * ((u - 0.72) / 0.28) ** 2 : 0);
        const up = u < 0.62 ? Math.sin((u / 0.62) * Math.PI) * 50 : u < 0.72 ? -6 : ((u - 0.72) / 0.28) ** 0.8 * 58;
        const y = WL + 8 - up * rise;
        pts.push([x, y, 10 - u * 7]);
      }
      for (const [x, y, r] of pts) {
        if (y > WL + 2) continue;
        c.fillStyle = '#2f8f4e';
        c.beginPath();
        c.arc(Math.round(x), Math.round(y), r, 0, Math.PI * 2);
        c.fill();
      }
      pts.forEach(([x, y, r], i) => {
        if (y > WL) return;
        if (i % 2 === 0) {
          c.fillStyle = '#3fae60';
          c.fillRect(Math.round(x - r * 0.6), Math.round(y - r * 0.7), Math.max(1, Math.round(r * 0.6)), Math.max(1, Math.round(r * 0.4)));
        }
        c.fillStyle = '#e0782f'; // the belly
        c.fillRect(Math.round(x - r * 0.4), Math.round(y + r * 0.5), Math.max(1, Math.round(r * 0.8)), Math.max(1, Math.round(r * 0.35)));
        if (i % 3 === 1) {
          // the flame ridge along his back
          c.fillStyle = i % 2 ? '#f6dd7a' : '#e0782f';
          c.beginPath();
          c.moveTo(x - 2, y - r + 1);
          c.lineTo(x + 1, y - r - 5 - Math.sin(t / 120 + i) * 2);
          c.lineTo(x + 3, y - r + 1);
          c.fill();
        }
      });
      // the tail's flame fin
      const [tx, ty] = pts[N];
      if (ty < WL) {
        for (const [k, col] of [[1, '#e0782f'], [0.65, '#f6dd7a']] as [number, string][]) {
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(tx - 3 * k, ty + 2);
          c.lineTo(tx + 10 * k + flick, ty - 14 * k);
          c.lineTo(tx + 2 * k, ty - 3);
          c.lineTo(tx + 14 * k, ty + 4 * k);
          c.fill();
        }
      }
      // splashes where he breaks the surface
      c.fillStyle = 'rgba(220,240,250,0.7)';
      for (const sx of [92, 186, 214]) {
        const sp = Math.round(4 + Math.sin(t / 150 + sx) * 2) * rise;
        c.fillRect(Math.round(sx - 10 - sp), WL + 1, Math.round(20 + sp * 2), 2);
        c.fillRect(Math.round(sx - 4), Math.round(WL - 3 - sp), 2, 3);
        c.fillRect(Math.round(sx + 4), Math.round(WL - 2 - sp / 2), 2, 2);
      }
    }
    // the near water over his lower body
    c.fillStyle = '#234b5e';
    c.fillRect(0, WL + 3, W, 6);
    c.fillStyle = 'rgba(160,210,230,0.45)';
    c.fillRect(0, WL + 3, W, 1);
    // rain
    c.fillStyle = 'rgba(200,220,240,0.4)';
    for (let i = 0; i < 70; i++) {
      const rx = wrap(i * 47 - t / 9, W + 20) - 10;
      const ry = wrap(i * 29 + t / 4, H + 20) - 10;
      c.fillRect(Math.round(rx), Math.round(ry), 1, 4);
    }
    c.globalAlpha = 1;
  }

  /** The Lantern Inn at night, under strings of Chiang Mai lanterns, with sky lanterns rising. */
  private inn(t: number) {
    const c = this.c;
    const a = getArt();
    const night = ['#10142e', '#161b3a', '#1d2347', '#252b55', '#2e3462', '#3a3d6c'];
    night.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(0, i * 26, W, 27);
    });
    for (let i = 0; i < 40; i++) {
      const tw = Math.sin(t / 500 + i * 3) > 0.6;
      c.fillStyle = tw ? '#fff6d8' : 'rgba(255,246,216,0.55)';
      c.fillRect(Math.floor(hash(i, 1, 90) * W), Math.floor(hash(i, 2, 90) * 110), 1, 1);
    }
    // khom loi: sky lanterns drifting up
    for (let i = 0; i < 9; i++) {
      const lx = hash(i, 3, 91) * W + Math.sin(t / 1800 + i) * 6;
      const ly = wrap(150 - t / (55 + i * 6) - i * 31, 200) - 30;
      const k = 0.6 + hash(i, 4, 91) * 0.6;
      c.fillStyle = 'rgba(255,190,90,0.16)';
      c.beginPath();
      c.arc(lx + 1, ly + 4 * k, 8 * k, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f6c26a';
      c.beginPath();
      c.moveTo(lx - 3 * k, ly);
      c.lineTo(lx + 5 * k, ly);
      c.lineTo(lx + 4 * k, ly + 7 * k);
      c.lineTo(lx - 2 * k, ly + 7 * k);
      c.fill();
      c.fillStyle = '#fff0b0';
      c.fillRect(Math.round(lx), Math.round(ly + 5 * k), 2, 2);
    }
    // the street and the inn
    c.fillStyle = '#3a2a22';
    c.fillRect(0, 150, W, 30);
    c.fillStyle = '#4a372c';
    for (let x = 0; x < W; x += 9) c.fillRect(x + ((x / 9) % 2) * 4, 156 + ((x / 9) % 3) * 7, 5, 2);
    c.drawImage(a.inn, 112, 62);
    c.fillStyle = 'rgba(255,200,120,0.22)';
    c.fillRect(130, 120, 60, 30); // warm light from the door
    c.drawImage(a.leaf, 0, 0, 36, 46, -6, 112, 54, 69);
    c.save();
    c.scale(-1, 1);
    c.drawImage(a.leaf, 0, 0, 36, 46, -326, 112, 54, 69);
    c.restore();
    // strings of Lanna lanterns across the street
    for (const [y0, sag, n, off, short] of [
      [4, 10, 11, 0, false],
      [50, 8, 13, 3, true],
    ] as [number, number, number, number, boolean][]) {
      c.strokeStyle = '#0c0f22';
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const y = y0 + Math.sin((x / W) * Math.PI) * sag;
        if (x === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n) * W;
        const y = y0 + Math.sin((x / W) * Math.PI) * sag;
        const sway = Math.round(Math.sin(t / 650 + i * 1.7) * 1.5);
        c.fillStyle = 'rgba(255,190,110,0.16)';
        c.beginPath();
        c.arc(x + sway, y + 9, 10, 0, Math.PI * 2);
        c.fill();
        c.drawImage(lannaLantern(i + off, short), Math.round(x - 7 + sway), Math.round(y));
      }
    }
    // Khun Thong, flying a loop over the street
    this.bird(150 + Math.sin(t / 1400) * 70, 86 + Math.sin(t / 700) * 8, t);
    // fireflies
    for (let i = 0; i < 8; i++) {
      if (Math.sin(t / 300 + i * 2) < 0.2) continue;
      c.fillStyle = '#e8f59a';
      c.fillRect(Math.round(wrap(i * 41 + Math.sin(t / 900 + i) * 12, W)), Math.round(126 + Math.sin(t / 700 + i) * 14), 1, 1);
    }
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
    } else if (this.scene === 'world' || this.scene === 'arrive') {
      this.world(t, since, ferry);
    } else if (this.scene === 'cabin') {
      this.cabin(t);
    } else if (this.scene === 'river') {
      this.river(t, since);
    } else if (this.scene === 'inn') {
      this.inn(t);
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

/** A line with answer buttons (each with its own 🔊 when `hear` gives one). Resolves with the chosen index. */
async function ask(ui: Ui, who: string, html: string, sub: string, options: string[], listen?: () => void, hear?: ((() => void) | undefined)[]): Promise<number> {
  await show(ui, who, html, sub, listen);
  const pick = (o: string, i: number) => `<button data-i="${i}">${o}</button>`;
  ui.box.insertAdjacentHTML(
    'beforeend',
    `<div class="arr-choices">${options.map((o, i) => (hear?.[i] ? `<div class="arr-opt">${pick(o, i)}<button class="arr-opt-say" data-say="${i}" title="Listen" aria-label="Listen">🔊</button></div>` : pick(o, i))).join('')}</div>`,
  );
  ui.box.querySelectorAll<HTMLButtonElement>('[data-say]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      hear?.[Number(b.dataset.say)]?.();
    }),
  );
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
      ${prof.ticket ? `<div class="pp-ticket">🎫 SKY FERRY · ${tr({ en: 'Seat', th: 'ที่นั่ง' })} ${esc(prof.ticket.seat)}</div>` : ''}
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

// ---------- the ferry ticket ----------

/** Fills in the Sky Ferry ticket: your name and the gate you're going to. Resolves with your own language. */
function fillTicket(ui: Ui, prof: Profile, seat: string, sound: Sound, name: string): Promise<Lang> {
  const T = TICKET;
  const two = (b: Bi) => `${esc(b.en)} · <span lang="th">${esc(b.th)}</span>`;
  ui.panel.hidden = false;
  ui.panel.innerHTML = `<div class="ticket">
    <div class="tk-main">
      <div class="tk-head">✦ ${two(T.title)} <span class="tk-no">№ ${String(Math.floor(1000 + Math.random() * 9000))}</span></div>
      <label class="tk-field"><small>${two(T.passenger)}</small><input id="tk-name" maxlength="16" autocomplete="nickname" value="${esc(name)}" placeholder="${esc(T.namePh.en)} · ${esc(T.namePh.th)}" /></label>
      <div class="tk-row"><div><small>${two(T.from)}</small><b>${two(T.fromPlace)}</b></div><div><small>${two(T.to)}</small><b>${two(T.toPlace)}</b></div></div>
      <div class="tk-gates"><small>${two(T.gate)}</small>
        <button data-g="en"><b>🇬🇧 ${esc(T.gates.en.name)}</b><small>${esc(T.gates.en.sub)}</small></button>
        <button data-g="th"><b lang="th">🇹🇭 ${esc(T.gates.th.name)}</b><small lang="th">${esc(T.gates.th.sub)}</small></button>
      </div>
      <p class="ob-err" id="tk-err"></p>
    </div>
    <div class="tk-stub"><small>${two(T.seat)}</small><b class="tk-seat">${esc(seat)}</b>
      <button class="primary" id="tk-punch">✂ ${esc(T.punch.en)}<small lang="th">${esc(T.punch.th)}</small></button></div>
  </div>`;
  let gate: Lang | null = null;
  const err = ui.panel.querySelector<HTMLElement>('#tk-err')!;
  ui.panel.querySelectorAll<HTMLButtonElement>('[data-g]').forEach((b) =>
    b.addEventListener('click', () => {
      gate = b.dataset.g as Lang;
      ui.panel.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('on', x === b));
      sound.pop();
      err.textContent = '';
    }),
  );
  const input = ui.panel.querySelector<HTMLInputElement>('#tk-name')!;
  if (!name) setTimeout(() => input.focus(), 50);
  return new Promise((res) => {
    const punch = () => {
      const v = input.value.trim();
      if (!v) return void (err.innerHTML = two(T.needName));
      if (!gate) return void (err.innerHTML = two(T.needGate));
      prof.name = v;
      input.disabled = true;
      ui.panel.querySelector('.ticket')!.classList.add('punched');
      sound.chime();
      setTimeout(() => {
        ui.panel.hidden = true;
        res(gate!);
      }, 900);
    };
    ui.panel.querySelector('#tk-punch')!.addEventListener('click', punch);
    input.addEventListener('keydown', (e) => e.key === 'Enter' && punch());
  });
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
  /** A 🔊 for each option, to hear it before choosing. */
  hear?: ((() => void) | undefined)[];
  /** The main story's picture behind this line (gatescenes.ts), and a moment to play in it. */
  pic?: Pic;
  fx?: string;
  /** In town: show the picture for this line (a magic moment or a memory) in a small window. */
  vision?: boolean;
  /** Who says it (a script speaker id: a person in town, 'you', 'thong'…), for the camera. */
  speaker?: string;
  /** A moment that happens in the town itself (scene.ts storyFx). */
  townFx?: { kind: string; n?: number };
}
/** The story told in town: the town stays on screen, and each line can turn the camera. */
export interface TownOpts {
  town: boolean;
  onLine?: (l: SceneLine) => void;
}

/** Plays lines in the typed story box over the game, with an optional full picture
 *  (a Stage scene such as a memory). Resolves after the last line is tapped. */
export async function storyScene(sound: Sound, lines: SceneLine[], scene?: Scene, me?: Look, opts?: TownOpts): Promise<number[]> {
  const answers: number[] = [];
  const root = document.createElement('div');
  const town = !!opts?.town && !scene;
  const pics = !scene && lines.some((l) => l.pic && (!town || l.vision));
  root.className = `story-scene${town ? ' in-town' : scene || pics ? ' with-pic' : ''}`;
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
  const stageEl = root.querySelector<HTMLElement>('.arr-stage');
  for (const l of lines) {
    if (town) {
      // in town, a picture only for a magic moment or a memory, in a small window
      stageEl?.classList.toggle('on', !!(l.vision && l.pic));
      opts?.onLine?.(l);
    }
    if (gate && l.pic) gate.show(l.pic);
    if (gate && l.fx) gate.play(l.fx);
    const face = l.face ? faces.get(l.face) : undefined;
    if (face) faces.set(l.who, face);
    if (l.options) answers.push(await ask(ui, l.who, l.html, l.sub ?? '', l.options, l.listen, l.hear));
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
      const signed = account();
      menu.innerHTML = `${
        existing
          ? `<button class="arr-bar arr-start">Continue as ${esc(existing.name)}<small lang="th">เล่นต่อในชื่อ ${esc(existing.name)}</small></button>`
          : `<button class="arr-bar arr-start">Start<small lang="th">เริ่มเดินทาง</small></button>`
      }${
        !canSignIn()
          ? ''
          : signed
            ? `<div class="arr-acct">☁️ ${esc(signed.name)} · saved <span lang="th">บันทึกเกมแล้ว</span> <button data-o="signout">Sign out · ออกจากระบบ</button></div>`
            : `<div class="arr-signin"><div class="arr-gbtn"></div><small>Save your game and play on any device<br/><span lang="th">บันทึกเกมไว้ แล้วเล่นต่อได้ทุกเครื่อง</span></small></div>`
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
      menu.addEventListener('click', (e) => {
        const k = (e.target as HTMLElement).closest<HTMLElement>('[data-o]')?.dataset.o;
        if (k === 'music') sound.setMusic(!sound.musicOn, sound.musicVol);
        if (k === 'sfx') sound.setSfx(!sound.sfxOn);
        if (k === 'signout') {
          signOut();
          location.reload();
        }
        label();
      });
      // Sign in with Google: your game is saved on the server and follows you to any device
      const gbtn = menu.querySelector<HTMLElement>('.arr-gbtn');
      if (gbtn) {
        const box = menu.querySelector<HTMLElement>('.arr-signin')!;
        const note = (en: string, th: string) => (box.innerHTML = `<small>${esc(en)}<br/><span lang="th">${esc(th)}</span></small>`);
        void mountSignIn(gbtn, 'en', (r) => {
          if (r.kind === 'error') {
            note('Sign-in didn’t work. Try again later, or play as a guest.', 'เข้าสู่ระบบไม่สำเร็จ ลองใหม่ภายหลัง หรือเล่นแบบไม่เข้าสู่ระบบก็ได้');
          } else if (r.kind === 'restored') {
            note(`Welcome back, ${r.name}! Loading your game…`, `ยินดีต้อนรับกลับมา ${r.name}! กำลังโหลดเกมของคุณ…`);
            setTimeout(() => location.reload(), 900);
          } else if (r.kind === 'saved') {
            note(`☁️ Signed in as ${r.name}. Your game will be saved.`, `☁️ เข้าสู่ระบบในชื่อ ${r.name} แล้ว เกมของคุณจะถูกบันทึกไว้`);
          } else {
            box.innerHTML = `<small>Your account has a game saved as <b>${esc(r.saved.name)}</b>. This device has <b>${esc(r.here.name)}</b>. Which one?<br/><span lang="th">บัญชีของคุณมีเกมที่บันทึกไว้ชื่อ ${esc(r.saved.name)} ส่วนเครื่องนี้มีเกมชื่อ ${esc(r.here.name)} จะใช้อันไหน</span></small>
              <div class="arr-choose"><button data-k="saved">☁️ ${esc(r.saved.name)}</button><button data-k="here">💻 ${esc(r.here.name)}</button></div>`;
            box.querySelector('[data-k="saved"]')!.addEventListener('click', () => {
              r.useSaved();
              location.reload();
            });
            box.querySelector('[data-k="here"]')!.addEventListener('click', () => void r.keepHere().then(() => note(`☁️ Saved ${r.here.name} to your account.`, `☁️ บันทึก ${r.here.name} ไว้ในบัญชีแล้ว`)));
          }
        });
      }
      await new Promise<void>((r) => menu.querySelector('.arr-start')!.addEventListener('click', () => r()));
      sound.chime();
      if (existing) return finish(existing);
      card.remove();
      ui.box.hidden = false;
      const both2 = (o: Bi) => both(o);

      // 1. Waking up in the Sky Ferry's cabin (both languages: you haven't picked your gate yet)
      stage.go('cabin');
      for (const l of WAKE) await say(ui, 'Khun Thong · ขุนทอง', both2(l));

      // 2. Your ticket: your name, your seat, and the gate you're going to
      const seat = SEATS[Math.floor(Math.random() * SEATS.length)];
      const native = await fillTicket(ui, prof, seat, sound, signed?.name ?? '');
      ui.native = native;
      prof.native = native;
      prof.ticket = { seat, date: new Date().toISOString().slice(0, 10) };
      const tr = (o: Bi) => o[native];
      const th = native === 'th' ? ' lang="th"' : '';
      const vars: Record<string, string> = { name: prof.name, seat };
      const mine = (b: Bi, more: Record<string, string> = {}) => `<span${th}>${esc(fillIn(tr(b), { ...vars, ...more }))}</span>`;
      const thongName = tr({ en: 'Khun Thong', th: 'ขุนทอง' });
      const thong = (b: Bi) => say(ui, thongName, mine(b));

      // 3. The ride: the cabin, the view, the naga, the landing, the hall
      for (const f of FERRY) {
        stage.go(f.scene);
        if (f.scene === 'river') setTimeout(() => (stage.flash = 0.9), 950); // lightning, once the camera is down at the water
        await say(ui, f.who === 'naga' ? tr({ en: 'Phaya Naga', th: 'พญานาคา' }) : thongName, mine(f.line));
      }

      // 4. Khun Malee, the host at the welcome desk, in your own language
      stage.go('desk');
      const host = tr(HOST.name);
      const j = await ask(ui, host, mine(HOST.hello), '', HOST.journey.map((x) => mine(x.pick)));
      await say(ui, host, mine(HOST.journey[j].reply));
      sound.chime();
      grant('acc:4'); // the welcome garland goes into your chest at the inn
      await say(ui, host, mine(HOST.garland));
      await say(ui, host, mine(HOST.ticket, { gate: tr(HOST.gateName[native]) }));

      // 5. The passport: your name from the ticket, and the ticket kept inside
      ui.panel.hidden = false;
      const showPassport = (body: string, stamped = false) => {
        ui.panel.innerHTML = passportHtml(prof, native, body, stamped);
        drawPhoto(ui.panel, prof.look);
      };
      showPassport('');

      // Mr or Ms (sets your voice and ครับ / ค่ะ)
      const sex = await ask(ui, host, mine(HOST.sex), '', HOST.sexes[native].map((o) => `<span${th}>${o}</span>`));
      prof.voice = sex === 0 ? 'm' : 'f';
      setMyVoice(prof.voice);
      setReader({ learnTh: native === 'en', voice: prof.voice, script: true });

      // The passport photo = make your character
      await show(ui, host, mine(HOST.photo));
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

      // Where you're from
      await show(ui, host, mine(HOST.from));
      showPassport(`<label class="pp-field">${tr({ en: 'Country', th: 'ประเทศ' })}
        <select id="pp-country">${['', ...COUNTRIES].map((c) => `<option value="${c}">${c || '—'}</option>`).join('')}</select></label>
        <button class="primary" id="pp-ok">${tr({ en: 'Next', th: 'ต่อไป' })}</button>`);
      await new Promise<void>((r) => ui.panel.querySelector('#pp-ok')!.addEventListener('click', () => r()));
      prof.country = ui.panel.querySelector<HTMLSelectElement>('#pp-country')!.value;
      showPassport('');

      // Why you came (sets the first goal), and Khun Malee's answer
      const why = await ask(ui, host, mine(HOST.why), '', HOST.whys.map((w) => mine(w.pick)));
      prof.goal = HOST.whys[why].id;
      await say(ui, host, mine(HOST.whys[why].reply));

      // 6. The entry stamp
      showPassport('', true);
      ui.panel.classList.add('stamped');
      sound.chime();
      await say(ui, host, mine(HOST.done));
      ui.panel.hidden = true;

      // 7. The Lantern Inn, under the Chiang Mai lanterns
      stage.go('inn');
      for (const l of INN) await thong(l);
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
