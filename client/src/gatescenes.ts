// The pictures of the main story (Two Gates): every setting in the script drawn as a small
// animated scene behind the story box, the way the arrival is told. Each story line picks a
// picture (gatesdata.ts PICS) and can start a moment in it (an "fx": Phaya Naga rising,
// the land cracking, a duck popping out of the wok, Khao Tom springing up…).
//
// Everything is drawn in code on a 320 x 180 canvas, in the game's pixel style, and scaled
// up crisply by CSS (.arr-canvas).

import type { Look } from '../../shared/protocol';
import { drawChar, birdDataUrl, petCanvas } from './art';
import { boat, lantern, stallCounter, house, cloud, temple, bananaPlant, R } from './pixelkit';
import { JUNGLE_SPRITES } from './jungleart';
import { ISLAND_SPRITES } from './islandart';
import { REGION_SPRITES } from './regionart';
import { TOWN_SPRITES } from './townart';
import { LOOKS } from './people';

export type Pic =
  | 'window'
  | 'market'
  | 'naga'
  | 'split'
  | 'worlds'
  | 'bridge'
  | 'plaza'
  | 'garden'
  | 'palms'
  | 'mirror'
  | 'postbox'
  | 'roses'
  | 'boats'
  | 'seven'
  | 'ring'
  | 'stall'
  | 'grill'
  | 'portraits'
  | 'fruit'
  | 'tuktuk'
  | 'temple'
  | 'lostbarry'
  | 'vinegate'
  | 'durian'
  | 'candles'
  | 'banana'
  | 'banyan'
  | 'giants'
  | 'bell'
  | 'ferry'
  | 'feast'
  | 'comedy'
  | 'rehearsal'
  | 'stagedoor'
  | 'opera'
  | 'mended';

const W = 320;
const H = 180;
type C = CanvasRenderingContext2D;

// ---------- small drawing helpers ----------

const rect = (c: C, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const oval = (c: C, cx: number, cy: number, rx: number, ry: number, col: string) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.3))));
    c.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
  }
};
const disc = (c: C, cx: number, cy: number, r: number, col: string) => oval(c, cx, cy, r, r, col);
const ease = (k: number) => 1 - (1 - Math.min(1, Math.max(0, k))) ** 3;
const wrap = (v: number, m: number) => ((v % m) + m) % m;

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
/** A person, twice their size (close to the camera): x, y = top-left. */
const person = (c: C, look: Look | undefined, x: number, y: number, dir = 0, frame = 0, alpha = 1) => {
  if (!look) return;
  c.globalAlpha = alpha;
  c.drawImage(charCanvas(look, dir, frame), 0, 0, 16, 24, Math.round(x), Math.round(y), 32, 48);
  c.globalAlpha = 1;
};
const birdImg = new Image();
birdImg.src = birdDataUrl(1);
const bird = (c: C, x: number, y: number, size = 16) => birdImg.complete && c.drawImage(birdImg, Math.round(x), Math.round(y), size, size);

const cache = new Map<string, HTMLCanvasElement>();
function once(key: string, make: () => HTMLCanvasElement) {
  let cv = cache.get(key);
  if (!cv) cache.set(key, (cv = make()));
  return cv;
}
function townSprite(key: string) {
  return once(`town:${key}`, () => {
    const [w, h, paint] = TOWN_SPRITES[key];
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    paint(cv.getContext('2d')!);
    return cv;
  });
}
function regionSprite(key: string) {
  return once(`region:${key}`, () => {
    const [w, h, paint] = REGION_SPRITES[key];
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    paint(cv.getContext('2d')!);
    return cv;
  });
}
const art = {
  boat: () => once('boat', boat),
  temple: () => once('temple', temple),
  lamp: () => once('lamp', lantern),
  counter: () => once('counter', stallCounter),
  house: () => once('house', house),
  cloud: (n: number) => once(`cloud${n}`, () => cloud(n)),
  dog: (f: number) => petCanvas(2, f),
  banana: () => once('banana', bananaPlant),
};

/** A sky from top to horizon. */
function sky(c: C, top: string, bottom: string, h = H) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, W, h);
}
function grass(c: C, y: number, h = H - y) {
  rect(c, 0, y, W, h, R.leaf[1]);
  for (let i = 0; i < 90; i++) rect(c, (i * 37) % W, y + ((i * 53) % h), 2, 1, i % 2 ? R.leaf[2] : R.leaf[0]);
}
function water(c: C, y: number, t: number, night = false, h = H - y) {
  rect(c, 0, y, W, h, night ? '#1d3a5c' : R.water[1]);
  c.fillStyle = night ? 'rgba(160,200,255,0.35)' : 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 26; i++) {
    const x = wrap(i * 47 + t / (60 + (i % 4) * 10), W + 40) - 20;
    c.fillRect(Math.round(x), y + 4 + ((i * 13) % Math.max(4, h - 6)), 8 + (i % 3) * 4, 1);
  }
}
function stars(c: C, t: number) {
  for (let i = 0; i < 40; i++) if ((i + Math.floor(t / 600)) % 7) rect(c, (i * 71) % W, (i * 23) % 70, 1, 1, '#fff6d8');
}
function cobbles(c: C, y: number, h: number) {
  rect(c, 0, y, W, h, '#cdbb97');
  for (let r = 0; r < h; r += 5) for (let x = (r % 10) * 1.5; x < W; x += 12) rect(c, x, y + r, 10, 4, r % 10 ? '#d9c9a6' : '#c3b08a');
}
function lightning(c: C, since: number, at = 0) {
  const k = since - at;
  if (k > 0 && k < 360 && Math.floor(k / 90) % 2 === 0) {
    rect(c, 0, 0, W, H, 'rgba(255,255,240,0.55)');
    c.strokeStyle = '#fffbe0';
    c.beginPath();
    c.moveTo(210, 0);
    c.lineTo(198, 30);
    c.lineTo(212, 34);
    c.lineTo(196, 72);
    c.stroke();
  }
}
/** Soft dark corners, for a storybook feel. */
function vignette(c: C) {
  const g = c.createRadialGradient(W / 2, H / 2, 70, W / 2, H / 2, 210);
  g.addColorStop(0, 'rgba(20,12,6,0)');
  g.addColorStop(1, 'rgba(20,12,6,0.45)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

/** The Thai Gate: red posts, a tiered red roof with gold trim and a gold spire. (x, y) = top of the posts. */
function thaiGate(c: C, x: number, y: number, h = 56) {
  rect(c, x + 6, y, 5, h, '#b03a2e');
  rect(c, x + 36, y, 5, h, '#b03a2e');
  rect(c, x, y - 6, 47, 7, '#c9483b');
  rect(c, x + 6, y - 12, 35, 7, '#c9483b');
  rect(c, x - 2, y - 1, 51, 2, R.gold[2]);
  rect(c, x + 4, y - 7, 39, 2, R.gold[2]);
  rect(c, x + 22, y - 20, 3, 8, R.gold[2]);
  rect(c, x - 2, y - 9, 3, 4, R.gold[3]);
  rect(c, x + 46, y - 9, 3, 4, R.gold[3]);
}
/** The English Gate: a grey stone arch with a keystone, and a red post box beside it. */
function englishGate(c: C, x: number, y: number, h = 56) {
  rect(c, x, y, 7, h, '#a9a39a');
  rect(c, x + 32, y, 7, h, '#a9a39a');
  oval(c, x + 19, y, 20, 8, '#bdb7ad');
  rect(c, x + 7, y, 25, 8, '#bdb7ad');
  rect(c, x + 16, y - 8, 6, 6, '#d6d0c5');
  for (let yy = y + 6; yy < y + h; yy += 6) {
    rect(c, x, yy, 7, 1, '#8f897f');
    rect(c, x + 32, yy, 7, 1, '#8f897f');
  }
  rect(c, x + 46, y + 30, 9, 15, '#c9302c');
  rect(c, x + 44, y + 28, 13, 3, '#9e241f');
}
const bigBoat = (c: C, x: number, y: number, flip = false) => {
  const b = art.boat();
  c.save();
  if (flip) {
    c.translate(x + b.width * 2, 0);
    c.scale(-1, 1);
    c.drawImage(b, 0, 0, b.width, b.height, 0, y, b.width * 2, b.height * 2);
  } else c.drawImage(b, 0, 0, b.width, b.height, x, y, b.width * 2, b.height * 2);
  c.restore();
};

// ---------- the characters only this story has ----------

/** A Thai flame ornament (kranok): a curl of orange flame tongues, pointing up. */
function flame(c: C, x: number, y: number, h: number, t: number, lean = 0) {
  const cols = ['#d9622b', '#ef8a3a', '#f6b55a'];
  for (let i = 0; i < 5; i++) {
    const k = i / 4;
    const fx = x + (k - 0.5) * h * 0.55;
    const tip = y - h * (0.55 + 0.45 * Math.sin(k * Math.PI)) + Math.sin(t / 260 + i) * 2;
    c.fillStyle = cols[i % 3];
    c.beginPath();
    c.moveTo(fx - h * 0.12, y);
    c.quadraticCurveTo(fx - h * 0.18 + lean, (y + tip) / 2, fx + lean * 1.6, tip);
    c.quadraticCurveTo(fx + h * 0.1 + lean, (y + tip) / 2, fx + h * 0.12, y);
    c.fill();
  }
}

/** A point on a cubic curve. */
const bez = (p: number[][], k: number) => {
  const u = 1 - k;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * k * p[1][i] + 3 * u * k * k * p[2][i] + k * k * k * p[3][i]);
};

/**
 * Phaya Naga, the river swimmer: a Thai temple naga (green scales, an orange belly ridge,
 * kranok flames along his back, a jewelled collar, a flame crest, an open mouth with fangs and
 * a red tongue, a flame-tipped tail, and his tiny round reading glasses) who swims through the
 * water. His body follows his head through time, so his coils rise out of the water and dip
 * back in as he travels. `path(time)` is where his head is at that moment; `wl` is the water
 * line (coils below it are seen through the water). Returns where his tail is.
 */
function naga(c: C, t: number, path: (time: number) => [number, number], wl: number, s = 1, opts: { blink?: boolean; rise?: number } = {}) {
  const N = 46;
  const DT = 55; // ms between body segments
  const lift = (1 - ease(opts.rise ?? 1)) * 70 * s; // still coming up out of the water
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const [x, y] = path(t - i * DT);
    pts.push([x, y + lift]);
  }
  // the body, from the tail to the neck
  for (let i = N - 1; i >= 1; i--) {
    const [x, y] = pts[i];
    const [px, py] = pts[i - 1];
    const k = i / N;
    const r = (6 - 3.5 * k) * s;
    const dx = px - x;
    const dy = py - y;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const under = y > wl + 1;
    if (i % 6 === 3 && !under) flame(c, x - nx * r * 0.8, y - ny * r * 0.8, r * 1.7, t + i * 90, 0);
    c.globalAlpha = under ? 0.35 : 1;
    disc(c, x, y, r, '#2f8f4e');
    if (i % 3 === 0) disc(c, x - nx * r * 0.3, y - ny * r * 0.3, r * 0.5, '#3fae60');
    disc(c, x + nx * r * 0.7, y + ny * r * 0.7, Math.max(1, r * 0.38), '#e0782f');
    c.globalAlpha = 1;
    if (i === Math.round(N * 0.12) && !under) {
      disc(c, x, y, r * 1.15, '#c24e22');
      disc(c, x, y, Math.max(1, r * 0.45), '#c42a2a');
    }
  }
  const [tx, ty] = pts[N - 1];
  if (ty <= wl + 1) flame(c, tx, ty, 8 * s, t, 1);
  // the head, facing the way he swims
  const [hx, hy] = pts[0];
  const dir = hx - pts[3][0] >= 0 ? 1 : -1;
  c.save();
  c.translate(Math.round(hx), Math.round(hy));
  if (dir < 0) c.scale(-1, 1);
  for (let i = 0; i < 3; i++) flame(c, -6 * s + i * 5 * s, -6 * s, 13 * s, t + i * 150, -2); // the crest
  oval(c, 0, 0, 10 * s, 7 * s, '#2f8f4e');
  oval(c, 1 * s, -2 * s, 7 * s, 3 * s, '#3fae60');
  rect(c, 5 * s, -1.5 * s, 11 * s, 4 * s, '#2f8f4e'); // upper jaw
  rect(c, 5 * s, 2.5 * s, 10 * s, 3 * s, '#a3242a'); // the open mouth
  rect(c, 4 * s, 5.5 * s, 10 * s, 2.5 * s, '#e0782f'); // lower jaw
  for (const fx of [8, 11.5, 14]) rect(c, fx * s, 2.5 * s, Math.max(1, s), Math.max(1, 1.5 * s), '#fff6d8'); // fangs
  const flick = Math.sin(t / 150) * 1.5;
  rect(c, 14 * s, 4 * s, 5 * s, 1, '#d93636'); // the red tongue
  rect(c, 18 * s, 3 * s + flick, 2 * s, 1, '#d93636');
  // the eye, behind tiny round glasses
  const ex = 2 * s;
  const ey = -2.5 * s;
  const er = 2.6 * s;
  disc(c, ex, ey, er, '#fff6d8');
  if (opts.blink) rect(c, ex - er, ey, er * 2, 1, '#1c2a20');
  else disc(c, ex + 0.6 * s, ey, er * 0.5, '#1c2a20');
  c.strokeStyle = '#3a2618';
  c.lineWidth = 1;
  c.beginPath();
  c.arc(ex, ey, er + 1.5, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(ex - er - 1.5, ey);
  c.lineTo(ex - er - 5, ey - 1);
  c.stroke();
  c.restore();
  return [tx, ty] as [number, number];
}

/** Phlai Toon the elephant (facing left). `trunk` 0 = down, 1 = raised in a wai. */
function elephant(c: C, x: number, y: number, trunk: number) {
  const g = ['#6f7780', '#8a939c', '#a4adb5'];
  oval(c, x + 30, y + 46, 30, 3, 'rgba(0,0,0,0.2)');
  oval(c, x + 34, y + 24, 26, 18, g[1]); // body
  for (const lx of [14, 24, 40, 50]) rect(c, x + lx, y + 34, 8, 12, g[0]); // legs
  oval(c, x + 12, y + 16, 14, 13, g[1]); // head
  oval(c, x + 22, y + 14, 9, 12, g[2]); // ear
  oval(c, x + 22, y + 14, 6, 9, '#c9a0a8');
  disc(c, x + 7, y + 12, 2, '#1c1c1c'); // eye
  // the trunk: hanging down, or curled up to the forehead
  const tip = trunk > 0.5 ? [x - 2, y + 2] : [x - 4, y + 40];
  c.strokeStyle = g[1];
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x + 2, y + 22);
  c.quadraticCurveTo(x - 10, trunk > 0.5 ? y + 16 : y + 30, tip[0], tip[1]);
  c.stroke();
  c.lineWidth = 1;
  rect(c, x - 2, y + 24, 6, 2, '#efe6d0'); // tusk
}

/** Mr Jo the macaque, hanging from a palm. */
function monkey(c: C, x: number, y: number, t: number) {
  const sw = Math.sin(t / 300) * 2;
  oval(c, x + sw, y + 10, 6, 7, '#9a6b3f');
  disc(c, x + sw, y, 6, '#9a6b3f');
  oval(c, x + sw, y + 2, 4, 3, '#e8b99a');
  rect(c, x - 2 + sw, y - 1, 1, 1, '#1c1c1c');
  rect(c, x + 2 + sw, y - 1, 1, 1, '#1c1c1c');
  rect(c, x + 5 + sw, y + 14, 6, 2, '#9a6b3f'); // tail
}

function palm(c: C, x: number, y: number, h: number, t: number) {
  for (let i = 0; i < h; i += 3) rect(c, x + Math.sin(i / 14) * 4, y + i, 5, 3, i % 6 ? '#8a5a35' : '#a8733f');
  const sw = Math.sin(t / 900) * 2;
  for (const [dx, dy] of [
    [-22, 6],
    [20, 6],
    [-14, -6],
    [14, -6],
    [0, -10],
  ]) {
    c.strokeStyle = R.leaf[2];
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x + 2, y);
    c.quadraticCurveTo(x + dx / 2 + sw, y + dy - 8, x + dx + sw, y + dy + 6);
    c.stroke();
  }
  c.lineWidth = 1;
  disc(c, x - 1, y + 4, 3, '#6b4a24');
  disc(c, x + 5, y + 5, 3, '#6b4a24');
}

/** Phaya Naga at the next table, behind a newspaper, in tiny reading glasses. `low` brings the paper down (0→1). */
function newspaper(c: C, x: number, y: number, low: number, t: number) {
  oval(c, x + 40, y + 52, 14, 4, '#2f8f4e'); // his tail, curled under the table
  rect(c, x + 2, y + 38, 40, 3, '#8a5a35'); // the table
  rect(c, x + 6, y + 41, 3, 14, '#6e4024');
  rect(c, x + 35, y + 41, 3, 14, '#6e4024');
  const hy = y + Math.round(Math.sin(t / 900));
  oval(c, x + 22, hy, 9, 8, '#3a9a5a'); // his head
  rect(c, x + 16, hy - 9, 12, 2, '#e0a43a'); // the flame crest
  // tiny round glasses: they slide to the tip of his nose as the paper comes down
  const gy = hy - 3 + Math.round(low * 3);
  c.strokeStyle = '#2a2a2a';
  c.lineWidth = 1;
  for (const gx of [x + 16, x + 24]) c.strokeRect(gx + 0.5, gy + 0.5, 4, 3);
  rect(c, x + 21, gy + 1, 3, 1, '#2a2a2a');
  // the newspaper, held up
  const py = y + 2 + Math.round(low * 16);
  rect(c, x + 6, py, 32, 22, '#f2eee2');
  for (let k = 0; k < 5; k++) rect(c, x + 9, py + 4 + k * 3, k === 0 ? 26 : 12 + ((k * 7) % 12), 1, '#9a948a');
  rect(c, x + 22, py, 1, 22, '#d6d0c2');
}

/** Market Street by the big temple: a lost visitor turning in circles (Khun Pui, or Barry with his map upside down). */
function lostTourist(c: C, t: number, fx: string | null, fs: number, barry: boolean) {
  sky(c, '#9fd3ef', '#fdebc0', 80);
  water(c, 80, t, false, 14);
  c.drawImage(art.temple(), 0, 0, 72, 58, 176, 6, 108, 87);
  cobbles(c, 94, 86);
  c.drawImage(townSprite('shop_seven'), 0, 0, 64, 64, 30, 14, 84, 84);
  const photo = fx === 'photo' && fs >= 400;
  // in Barry's photo: Phlai Toon, doing his wai
  if (barry && photo) elephant(c, 222, 100, 1);
  const turn = Math.floor(t / 600) % 2;
  if (barry) {
    // Barry, his map upside down
    person(c, LOOKS.barry, 130, 92, turn, Math.floor(t / 300) % 2);
    rect(c, turn ? 122 : 150, 104, 16, 11, '#f2e6c0');
    rect(c, turn ? 124 : 152, 107, 12, 1, '#7fb0d8');
    rect(c, turn ? 127 : 155, 110, 1, 4, '#c9483b');
  } else {
    // Khun Pui, and her selfie stick
    person(c, { skin: 1, hair: 1, hairColor: 1, outfit: 3, acc: 3 }, 130, 92, turn, Math.floor(t / 300) % 2);
    rect(c, turn ? 124 : 158, 70, 2, 30, '#3a3a3a');
    rect(c, turn ? 120 : 156, 66, 8, 6, '#1c1c1c');
  }
  // Khao Tom, following in case anyone drops a snack
  const d = art.dog(Math.floor(t / 300) % 2);
  if (d) c.drawImage(d, 0, 0, 14, 12, 170, 140, 28, 24);
  if (fx === 'photo' && fs < 400) rect(c, 0, 0, W, H, `rgba(255,255,255,${1 - fs / 400})`);
  if (photo) {
    // the peace sign from the canal
    rect(c, 212, 84, 2, 8, '#3a8a5a');
    rect(c, 217, 84, 2, 8, '#3a8a5a');
  }
}

/** A flower: a closed green bud (open 0) that opens into its colour (open 1). `dip` pushes it down. */
function flower(c: C, x: number, y: number, kind: number, open: number, dip = 0) {
  const cols = ['#f2c14e', '#e8834a', '#d65d8b', '#8e6cc0', '#4f86c6'];
  const lift = [0, 4, -2, -5, -3][kind] * open - dip; // each tone blooms its own way
  rect(c, x, y - lift, 1, 12 + lift, R.leaf[0]);
  if (open < 0.3) {
    // still a bud: green, closed tight, with just a hint of colour at the tip
    oval(c, x, y - lift, 2, 3, R.leaf[2]);
    rect(c, x, y - lift - 3, 1, 1, cols[kind]);
    return;
  }
  const r = 1 + Math.round(open * 4);
  disc(c, x, y - lift, r, cols[kind]);
  disc(c, x, y - lift, Math.max(1, r - 2), '#fff6d8');
}

function lanternString(c: C, y: number, t: number) {
  c.strokeStyle = '#3a2618';
  c.beginPath();
  c.moveTo(0, y);
  c.quadraticCurveTo(W / 2, y + 14, W, y);
  c.stroke();
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 36;
    const yy = y + 4 + Math.sin((x / W) * Math.PI) * 10;
    const glow = 0.6 + Math.sin(t / 400 + i) * 0.2;
    disc(c, x, yy + 5, 6, `rgba(255,200,90,${0.25 * glow})`);
    oval(c, x, yy + 5, 3, 4, i % 2 ? '#e05a3a' : '#f2c14e');
  }
}

// ---------- signs: pixel boards, sharp words ----------

export interface Sign {
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
}
/** A wooden sign board drawn in pixels; its words go on the sharp layer (SignLayer). */
export function board(c: C, signs: Sign[], x: number, y: number, w: number, h: number, text: string) {
  rect(c, x - 2, y - 2, w + 4, h + 4, '#5a3a22');
  rect(c, x, y, w, h, '#fbf3e0');
  rect(c, x, y + h - 1, w, 1, '#e6d8b8');
  signs.push({ x, y, w, h, text });
}

/**
 * Sharp words over a pixel picture: a second canvas, 4x the size, laid exactly over the
 * picture (same box, same cropping), so the text on sign boards is crisp at any screen size.
 */
export class SignLayer {
  cv: HTMLCanvasElement;
  private c: C;
  private key = '';
  constructor(parent: HTMLElement, w = W, h = H) {
    this.cv = document.createElement('canvas');
    this.cv.width = w * 4;
    this.cv.height = h * 4;
    this.cv.className = 'arr-canvas arr-signs';
    parent.appendChild(this.cv);
    this.c = this.cv.getContext('2d')!;
  }
  draw(signs: Sign[]) {
    const key = JSON.stringify(signs);
    if (key === this.key) return;
    this.key = key;
    const c = this.c;
    c.clearRect(0, 0, this.cv.width, this.cv.height);
    for (const s of signs) {
      let size = s.h * 4 * 0.62;
      c.font = `700 ${size}px "Chakra Petch", "Noto Sans Thai", sans-serif`;
      const room = s.w * 4 * 0.86;
      const wide = c.measureText(s.text).width;
      if (wide > room) {
        size *= room / wide;
        c.font = `700 ${size}px "Chakra Petch", "Noto Sans Thai", sans-serif`;
      }
      c.fillStyle = '#3a2618';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      // Thai marks sit above and below the line: centre a little low so they have room
      c.fillText(s.text, (s.x + s.w / 2) * 4, (s.y + s.h / 2) * 4 + size * 0.06);
    }
  }
}

// ---------- the jungle (Level 3) ----------

function jungleSprite(key: string) {
  return once(`jungle:${key}`, () => {
    const [w, h, paint] = JUNGLE_SPRITES[key];
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    paint(cv.getContext('2d')!);
    return cv;
  });
}
/** A jungle sprite at (x, y), scaled by k. */
const jsp = (c: C, key: string, x: number, y: number, k = 1) => {
  const cv = jungleSprite(key);
  c.drawImage(cv, Math.round(x), Math.round(y), Math.round(cv.width * k), Math.round(cv.height * k));
};
/** A row of jungle trees behind everything, a little faded by the dusk. */
function backTrees(c: C, y: number, dark = 0.35) {
  for (let i = 0; i < 8; i++) jsp(c, 'jungletree', i * 44 - 24, y + (i % 3) * 7 - (i % 2) * 10, 1.3 + (i % 2) * 0.3);
  rect(c, 0, 0, W, y + 100, `rgba(30,20,60,${dark})`);
}
function jungleFloor(c: C, y: number) {
  rect(c, 0, y, W, H - y, '#2e4a2c');
  for (let i = 0; i < 70; i++) rect(c, (i * 41) % W, y + ((i * 31) % (H - y)), 3, 1, i % 2 ? '#3d5f36' : '#24391f');
}
/** A soft round glow (candles, lanterns). */
function glow(c: C, x: number, y: number, r: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function fireflies(c: C, t: number, n = 14) {
  for (let i = 0; i < n; i++) {
    if ((Math.floor(t / 400) + i) % 5 === 0) continue;
    const x = wrap(i * 53 + Math.sin(t / 900 + i) * 20, W);
    const y = 30 + ((i * 37) % 110) + Math.sin(t / 700 + i * 2) * 6;
    rect(c, x - 1, y - 1, 3, 3, 'rgba(228,255,138,0.3)');
    rect(c, x, y, 1, 1, '#e4ff8a');
  }
}
/** A ghost: a person, a little see-through, floating gently. */
const ghost = (c: C, look: Look | undefined, x: number, y: number, t: number, dir = 0, alpha = 0.72) => person(c, look, x, y + Math.sin(t / 500 + x) * 2, dir, 0, alpha);
/** A small "z" (asleep). */
function zz(c: C, x: number, y: number, s: number) {
  rect(c, x, y, s, 1, '#fff6d8');
  for (let k = 0; k < s; k++) rect(c, x + s - 1 - k, y + k, 1, 1, '#fff6d8');
  rect(c, x, y + s - 1, s, 1, '#fff6d8');
}

// ---------- the stage ----------

export class GateStage {
  cv: HTMLCanvasElement;
  c: C;
  private pic: Pic = 'window';
  private fx: string | null = null;
  private fxAt = 0;
  private picAt = 0;
  private raf = 0;
  private t0 = performance.now();
  /** The player's own look (for the mirror). */
  me: Look | null = null;
  /** The signs this frame's picture shows (their words go on the sharp layer). */
  signs: Sign[] = [];
  private layer: SignLayer;
  /** A picture shown again right after the last one keeps its finished state (no replay). */
  private static last: { pic: Pic; at: number } | null = null;
  /** What has already happened in each picture during this mission (flowers that bloomed stay bloomed). */
  private static memory = new Map<Pic, Set<string>>();
  /** The moments this picture has seen so far, so a later moment doesn't undo an earlier one. */
  seen = new Set<string>();
  /** A new mission starts every picture fresh. */
  static forget() {
    GateStage.memory.clear();
  }

  constructor(parent: HTMLElement) {
    this.cv = document.createElement('canvas');
    this.cv.width = W;
    this.cv.height = H;
    this.cv.className = 'arr-canvas';
    parent.appendChild(this.cv);
    this.c = this.cv.getContext('2d')!;
    this.c.imageSmoothingEnabled = false;
    this.layer = new SignLayer(parent);
    const loop = (now: number) => {
      this.draw(now);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }
  show(pic: Pic) {
    const now = performance.now();
    if (pic === this.pic && this.picAt) return;
    const last = GateStage.last;
    this.pic = pic;
    // shown again just after: start as it was left, not from the beginning
    this.picAt = last && last.pic === pic && now - last.at < 4000 ? now - 60_000 : now;
    this.fx = null;
    let seen = GateStage.memory.get(pic);
    if (!seen) GateStage.memory.set(pic, (seen = new Set()));
    this.seen = seen;
  }
  play(fx: string) {
    this.fx = fx;
    this.fxAt = performance.now();
    this.seen.add(fx);
  }
  /** A lasting change: happening now (0→1 over `ms`), or already done (1). */
  done(fx: string, now: string | null, fs: number, ms = 700) {
    if (now === fx) return ease(fs / ms);
    return this.seen.has(fx) ? 1 : 0;
  }
  stop() {
    cancelAnimationFrame(this.raf);
    GateStage.last = { pic: this.pic, at: performance.now() };
  }

  private draw(now: number) {
    const t = now - this.t0;
    const since = now - this.picAt;
    const fx = this.fx;
    const fs = now - this.fxAt; // time since the moment started
    const c = this.c;
    c.clearRect(0, 0, W, H);
    const scene = SCENES[this.pic];
    this.signs = [];
    scene(c, t, since, fx, fs, this);
    vignette(c);
    this.layer.draw(this.signs);
  }
}

type Scene = (c: C, t: number, since: number, fx: string | null, fs: number, st: GateStage) => void;

// ---------- the Island of Idioms (Level 4) ----------

function islandSprite(key: string) {
  return once(`island:${key}`, () => {
    const [w, h, paint] = ISLAND_SPRITES[key];
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    paint(cv.getContext('2d')!);
    return cv;
  });
}
const isp = (c: C, key: string, x: number, y: number, k = 1) => {
  const cv = islandSprite(key);
  c.drawImage(cv, Math.round(x), Math.round(y), Math.round(cv.width * k), Math.round(cv.height * k));
};
/** Phaya Naga coiled round (x, y); returns where his head is, for hats, cats and tears. */
function nagaAt(c: C, t: number, x: number, y: number, amp = 18, wl = H + 10, s = 0.7, opts: { blink?: boolean; rise?: number } = {}) {
  const path = (tt: number): [number, number] => [x + Math.sin(tt / 1700) * amp, y + Math.sin(tt / 900) * 3];
  naga(c, t, path, wl, s, opts);
  const [hx, hy] = path(t);
  return [hx, hy + (1 - ease(opts.rise ?? 1)) * 70 * s] as [number, number];
}
function kitty(c: C, x: number, y: number, col = '#e8964a') {
  oval(c, x, y, 4, 3, col);
  disc(c, x + 4, y - 2, 3, col);
  rect(c, x + 2, y - 6, 1, 2, col);
  rect(c, x + 5, y - 6, 1, 2, col);
  rect(c, x - 6, y - 3, 1, 3, col);
  rect(c, x + 4, y - 3, 1, 1, '#2b1d14');
}
function puppy(c: C, x: number, y: number, col = '#9a6b3f') {
  oval(c, x, y, 5, 3, col);
  disc(c, x + 5, y - 2, 3, col);
  rect(c, x + 3, y - 4, 2, 4, '#5a3a20');
  rect(c, x - 6, y - 2, 2, 1, col);
  rect(c, x + 6, y - 2, 1, 1, '#2b1d14');
}
function piggy(c: C, x: number, y: number, t: number, wings = true) {
  if (wings) {
    const f = Math.floor(t / 120) % 2 ? 4 : 1;
    oval(c, x - 2, y - 5 - f, 5, 2, '#fbf3e0');
  }
  oval(c, x, y, 8, 5, '#f0a0b0');
  disc(c, x + 7, y - 2, 4, '#f0a0b0');
  rect(c, x + 10, y - 2, 2, 2, '#d87890');
  rect(c, x + 7, y - 4, 1, 1, '#2b1d14');
  for (const lx of [-5, -1, 3]) rect(c, x + lx, y + 4, 2, 2, '#d87890');
}
/** Grandpa Chalawan: an old crocodile king who rows the ferry, in a straw hat and a dented crown. */
function croc(c: C, x: number, y: number, t: number) {
  const g = ['#3e5a2a', '#5a7a3a', '#7a9a4e'];
  oval(c, x, y, 10, 13, g[1]); // body, sitting up
  oval(c, x - 2, y + 2, 5, 9, '#c8c890'); // pale belly
  oval(c, x + 2, y - 15, 7, 6, g[1]); // head
  rect(c, x + 4, y - 16, 16, 5, g[1]); // the long snout
  rect(c, x + 4, y - 12, 16, 2, g[0]);
  for (let i = 0; i < 5; i++) rect(c, x + 6 + i * 3, y - 12, 1, 2, '#fff6d8'); // teeth
  disc(c, x + 3, y - 18, 2, g[2]);
  rect(c, x + 3, y - 19, 1, 1, '#1c1c1c');
  // the straw hat, and a dented gold crown on top of it
  rect(c, x - 9, y - 21, 20, 2, '#d8b860');
  rect(c, x - 4, y - 25, 10, 4, '#e8c870');
  for (let i = 0; i < 4; i++) rect(c, x - 3 + i * 3, y - 29 + (i === 2 ? 1 : 0), 2, 4, R.gold[2]);
  // the oar, rowing
  const a = Math.sin(t / 600) * 0.4;
  c.strokeStyle = '#8a5a35';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x - 6, y - 4);
  c.lineTo(x - 22 + a * 10, y + 22);
  c.stroke();
  c.lineWidth = 1;
}
/** Captain Puffin, harbour master of the English side: a puffin in a captain's hat. */
function puffin(c: C, x: number, y: number, t: number) {
  const bob = Math.sin(t / 500) * 1;
  oval(c, x, y + bob, 7, 10, '#1f2228');
  oval(c, x + 1, y + 3 + bob, 4, 7, '#f2ece0');
  disc(c, x + 1, y - 9 + bob, 5, '#f2ece0');
  rect(c, x + 5, y - 10 + bob, 5, 2, '#e8642a');
  rect(c, x + 5, y - 8 + bob, 4, 2, '#f2b23a');
  rect(c, x + 2, y - 10 + bob, 1, 1, '#1c1c1c');
  rect(c, x - 5, y - 16 + bob, 12, 2, '#1f2228');
  rect(c, x - 3, y - 19 + bob, 9, 3, '#f2ece0');
  rect(c, x - 3, y + 10, 3, 2, '#e8642a');
  rect(c, x + 2, y + 10, 3, 2, '#e8642a');
}
/** Mr Punchline, a stand-up seagull, in a sparkly bow tie. */
function gull(c: C, x: number, y: number, t: number, flap = 0) {
  oval(c, x, y, 7, 9, '#f2f2ee');
  oval(c, x - 3 - flap * 4, y - flap * 4, 5, 6, '#9aa0a6');
  disc(c, x + 1, y - 11, 5, '#f2f2ee');
  rect(c, x + 5, y - 12, 6, 2, '#f2c23a');
  rect(c, x + 2, y - 13, 1, 1, '#1c1c1c');
  rect(c, x - 2, y - 6, 3, 3, '#d23c3c');
  rect(c, x + 2, y - 6, 3, 3, '#d23c3c');
  if (Math.floor(t / 250) % 3 === 0) rect(c, x + 3, y - 6, 1, 1, '#fff6d8');
  rect(c, x - 3, y + 9, 2, 3, '#f2c23a');
  rect(c, x + 2, y + 9, 2, 3, '#f2c23a');
}
/** Music notes floating up from (x, y). */
function notes(c: C, x: number, y: number, t: number, n = 4) {
  for (let i = 0; i < n; i++) {
    const k = wrap(t / 1600 + i / n, 1);
    const nx = x + Math.sin(k * 6 + i) * 10 + i * 12;
    const ny = y - k * 50;
    c.globalAlpha = 1 - k;
    rect(c, nx, ny, 3, 2, '#fff3b0');
    rect(c, nx + 2, ny - 6, 1, 7, '#fff3b0');
    c.globalAlpha = 1;
  }
}
const HEADMAN: Look = { skin: 2, hair: 0, hairColor: 7, outfit: 1, style: 0, brows: 1 };
const MAE_YIM: Look = { skin: 1, hair: 2, hairColor: 0, outfit: 3, style: 2, acc: 1 };
const VILLAGER = (i: number): Look => ({ skin: i % 4, hair: i % 3, hairColor: i % 2 ? 0 : 7, outfit: (i * 3) % 8, style: i % 3 });
/** A tie (or a sash of a pha khao ma) on a person at (x, y) = their top-left, drawn twice size. */
const tie = (c: C, x: number, y: number) => {
  rect(c, x + 15, y + 24, 2, 2, '#c42a2a');
  rect(c, x + 14, y + 26, 4, 8, '#c42a2a');
};

const ISLAND_SCENES: Record<'ferry' | 'feast' | 'comedy' | 'rehearsal' | 'stagedoor' | 'opera' | 'mended', Scene> = {
  /** Grandpa Chalawan's ferry crossing to the Island of Idioms, under its own small rain cloud. */
  ferry(c, t, since, fx, fs, st) {
    const clear = Math.max(st.done('sun', fx, fs, 1400), st.done('bluemoon', fx, fs, 1400));
    sky(c, '#7fb6e6', '#d8ecf6', 100);
    if (st.seen.has('sun')) disc(c, 60, 30, 12 * clear, '#fbe38a');
    if (st.seen.has('bluemoon')) disc(c, 60, 30, 11 * clear, '#8ab8ff');
    c.drawImage(art.cloud(1), 120, 14);
    water(c, 96, t);
    // the island: green, palms, the opera house's red dome peeking over the top
    oval(c, 250, 100, 90, 22, '#e8d49a');
    oval(c, 250, 96, 80, 20, R.leaf[1]);
    rect(c, 250, 70, 24, 12, '#e8d8b4'); // the little opera house, its red dome over the trees
    for (let y = 0; y < 7; y++) rect(c, 262 - Math.round(Math.sqrt(49 - (7 - y) ** 2)), 63 + y, Math.round(Math.sqrt(49 - (7 - y) ** 2)) * 2, 1, '#a8283e');
    rect(c, 261, 59, 2, 4, R.gold[2]);
    palm(c, 196, 62, 30, t);
    palm(c, 300, 60, 30, t);
    // the island pier and Captain Puffin on it
    rect(c, 182, 104, 36, 4, '#a86e42');
    for (const x of [184, 214]) rect(c, x, 104, 3, 14, '#5e3820');
    puffin(c, 200, 92, t);
    // the little rain cloud, raining cats and dogs (until it runs out)
    const onNaga = st.done('cloud', fx, fs, 1200);
    const docked = st.done('dock', fx, fs, 900);
    const bx = docked ? 80 + docked * 60 : 20 + Math.min(1, since / 9000) * 60;
    const head = (): [number, number] => (docked ? [236, 100] : [bx + 52, 98]);
    if (clear < 1) {
      const [nx] = head();
      const cx0 = 236 + (nx - 236) * onNaga;
      c.globalAlpha = 1 - clear;
      // a small grey storm cloud of its own
      oval(c, cx0, 40, 26, 9, '#7a8490');
      oval(c, cx0 - 12, 35, 13, 8, '#8a94a0');
      oval(c, cx0 + 10, 33, 15, 9, '#9aa4b0');
      for (let i = 0; i < 8; i++) {
        const k = wrap(t / 1800 + i / 8, 1);
        const px = cx0 - 18 + ((i * 13) % 40);
        const py = 50 + k * 50;
        if (i % 2) kitty(c, px, py, ['#e8964a', '#3a3a3a', '#f2ece0'][i % 3]);
        else puppy(c, px, py);
      }
      c.globalAlpha = 1;
    }
    // the ferry: Grandpa Chalawan rowing at the back, Phaya Naga in the front (until he climbs out)
    const bump = fx === 'dock' && fs < 600 ? Math.sin(fs / 40) * 2 : 0;
    const by = 112 + Math.sin(t / 700) * 1.5 + bump;
    croc(c, bx + 14, by - 12, t);
    let nh: [number, number];
    const sink = fx === 'sink' ? (fs < 2400 ? ease(fs / 400) : 1 - ease((fs - 2400) / 500)) : 0;
    if (!docked) nh = nagaAt(c, t, bx + 52, 100, 10, 108, 0.6, { rise: 1 - sink });
    c.fillStyle = '#6b4226';
    c.beginPath();
    c.moveTo(bx - 6, by);
    c.lineTo(bx + 80, by);
    c.lineTo(bx + 72, by + 10);
    c.lineTo(bx + 2, by + 10);
    c.fill();
    rect(c, bx - 6, by, 86, 2, '#a86e42');
    if (docked) nh = nagaAt(c, t, 236, 100, 14, 112, 0.6, { rise: 1 - sink });
    const [hx, hy] = nh!;
    // what lands on his head
    if (st.seen.has('cats') || fx === 'cats') {
      kitty(c, hx - 6, hy - 10);
      kitty(c, hx + 6, hy - 12, '#3a3a3a');
    }
    if (fx === 'hat') rect(c, hx - 8, hy - 14 + Math.min(0, fs / 10 - 40), 16, 5, '#2a3a6a');
    if (fx === 'steam') for (let i = 0; i < 3; i++) oval(c, hx - 4 + i * 6, hy - 14 - ((fs / 30 + i * 8) % 24), 3, 2, 'rgba(255,255,255,0.8)');
    const pig = st.done('pig', fx, fs, 3200);
    if (fx === 'pig' || (st.seen.has('pig') && !st.seen.has('piglands'))) piggy(c, -20 + pig * 200, 40 + Math.sin(t / 300) * 4, t);
    const lands = st.done('piglands', fx, fs, 1500);
    if (lands > 0) piggy(c, 180 + (hx - 180) * lands, 40 + (hy - 18 - 40) * lands, t, lands < 1);
    // the elephant tiptoeing after a grasshopper, up on the island
    if (st.seen.has('elephant') && clear < 1) {
      c.save();
      c.translate(268 + Math.sin(t / 900) * 8, 60);
      c.scale(0.4, 0.4);
      elephant(c, 0, 0, 0);
      c.restore();
      rect(c, 258 + Math.sin(t / 900) * 8, 72 - Math.abs(Math.sin(t / 200)) * 6, 3, 2, '#7cb85a');
    }
    // the wrong answers
    if (fx === 'melon') {
      const x = -60 + ease(fs / 2200) * 420;
      c.save();
      c.translate(x, 116);
      c.scale(0.5, 0.5);
      elephant(c, 0, 0, 1);
      c.restore();
      oval(c, x + 2, 116, 6, 5, '#3f8a3a');
    }
    if (fx === 'sunbathe') for (let i = 0; i < 3; i++) {
      rect(c, 186 + i * 10, 100, 8, 3, ['#e86a6a', '#6ab8e8', '#f2c23a'][i]);
      oval(c, 190 + i * 10, 99, 3, 2, '#e8b99a');
    }
    if (fx === 'cake') {
      const k = ease(fs / 500);
      c.fillStyle = '#f6e0b0';
      c.beginPath();
      c.moveTo(150, 180 - 30 * k);
      c.lineTo(190, 180 - 30 * k);
      c.lineTo(190, 180 - 10 * k);
      c.fill();
      rect(c, 150, 180 - 32 * k, 40, 3, '#f0a0b0');
      disc(c, 186, 176 - 34 * k, 3, '#d23c3c');
    }
    if (fx === 'pan') {
      const x = -30 + ease(fs / 2600) * 360;
      piggy(c, x, 150, t, false);
      rect(c, x + 10, 146, 10, 2, '#3a3a3a');
      oval(c, x + 24, 147, 6, 2, '#3a3a3a');
    }
  },

  /** The Headman's sala: a long feast table, a hundred ghosts, a gong, and Phaya Naga at the far end. */
  feast(c, t, since, fx, fs, st) {
    rect(c, 0, 0, W, H, '#3e2414');
    for (let y = 0; y < 40; y += 8) rect(c, 0, y, W, 4, y % 16 ? '#5e3820' : '#80502e');
    rect(c, 0, 40, W, 60, '#9bc47a'); // the rice field outside, between the posts
    for (let i = 0; i < 40; i++) rect(c, (i * 37) % W, 50 + ((i * 23) % 44), 1, 4, '#5a8a3a');
    for (const x of [0, 104, 208, 308]) rect(c, x, 30, 12, 110, '#5e3820');
    rect(c, 0, 130, W, 50, '#80502e');
    for (let x = 0; x < W; x += 14) rect(c, x, 130, 1, 50, '#5e3820');
    const ties = st.done('tie', fx, fs, 400) && !st.seen.has('dessert');
    const bowed = fx === 'bow' ? 1 : 0;
    // the guests behind the table: ghosts, sitting very straight (or bowing, or asleep)
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 34;
      ghost(c, VILLAGER(i), x, 70 + bowed * 14, t, 0, 0.72);
      if (ties || fx === 'tie') tie(c, x, 70 + bowed * 14);
      if (fx === 'sleep') zz(c, x + 26, 62 - ((fs / 40 + i * 6) % 12), 3);
    }
    // Lord Percy among them (the Thai Gate's speech-maker), clapping on his own
    ghost(c, LOOKS.percy, 36, 74, t, 0, 0.72);
    if (fx === 'clap') {
      const k = Math.floor(fs / 150) % 2;
      rect(c, 46 + k * 4, 96, 4, 4, '#f2e6d0');
      rect(c, 58 - k * 4, 96, 4, 4, '#f2e6d0');
    }
    // the table, the khanom chan (once dessert comes), the spoon falling very slowly
    rect(c, 20, 112, 290, 6, '#f2ece0');
    rect(c, 20, 118, 290, 12, '#5e3820');
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 34;
      if (st.done('dessert', fx, fs, 500) > 0.5) for (let l = 0; l < 4; l++) rect(c, x, 106 - l * 2, 10, 2, ['#7ab85a', '#f2ece0', '#e86a9a', '#f2ece0'][l]);
      else oval(c, x + 5, 110, 6, 2, i % 2 ? '#e7a43a' : '#c8e0d0');
    }
    if (fx === 'spoon' && fs < 3000) {
      const y = 92 + (fs / 3000) * 20;
      c.save();
      c.translate(120, y);
      c.rotate(fs / 600);
      rect(c, -1, -5, 2, 8, '#c8ccd0');
      oval(c, 0, -6, 2, 2, '#c8ccd0');
      c.restore();
    }
    // the Headman Ghost at the head of the table, by his gong
    ghost(c, HEADMAN, 8, 64, t, 3, 0.8);
    for (let i = 0; i < 4; i++) rect(c, 12 + i * 6, 88, 3, 3, i % 2 ? '#e86a6a' : '#f2ece0'); // pha khao ma
    rect(c, 50, 40, 1, 24, '#3e2414');
    disc(c, 50, 70, 8, R.gold[1]);
    disc(c, 50, 70, 5, R.gold[2]);
    const gong = fx === 'gong' || st.done('blush', fx, fs, 300) === 1 && fx === 'blush';
    if (gong) {
      const k = (fs % 900) / 900;
      c.strokeStyle = `rgba(255,226,150,${1 - k})`;
      c.beginPath();
      c.arc(50, 70, 8 + k * 40, 0, Math.PI * 2);
      c.stroke();
    }
    // Phaya Naga at the far end, as far from everyone as a naga can sit
    const [hx, hy] = nagaAt(c, t, 290, 108, 6, H + 10, 0.6);
    const blush = st.done('blush', fx, fs, 900);
    if (blush > 0) {
      c.globalAlpha = 0.5 * blush;
      oval(c, hx, hy, 9, 6, '#ff7a9a');
      c.globalAlpha = 1;
    }
    void since;
  },

  /** The comedy boat in the cove at dusk: a little stage, Mae Yim and Mr Punchline, and Phaya Naga in the front row. */
  comedy(c, t, since, fx, fs, st) {
    sky(c, '#3a2a5a', '#e88a6a', 110);
    for (let i = 0; i < 20; i++) rect(c, (i * 61) % W, 10 + ((i * 17) % 50), 1, 1, '#fff6d8');
    water(c, 110, t, true);
    // the stone giants at the back (who walked from the jungle to be here), standing in the shallows
    const giants = st.seen.has('giants') || fx === 'giants' || fx === 'bow';
    if (giants) {
      const nod = fx === 'bow' ? Math.abs(Math.sin(fs / 300)) * 10 : fx === 'giants' ? Math.abs(Math.sin(fs / 150)) * 3 : 0;
      jsp(c, 'giant_big', 0, 52 + nod, 1.2);
      jsp(c, 'giant_small', 282, 76 + nod, 1.2);
    }
    // the boat and its stage
    rect(c, 30, 120, 260, 14, '#35507a');
    rect(c, 30, 120, 260, 2, '#f2ece0');
    rect(c, 50, 104, 220, 16, '#80502e');
    rect(c, 70, 36, 180, 68, '#2a1a2a');
    for (let x = 52; x < 270; x += 8) disc(c, x, 30 + Math.abs(x - 160) / 12, 1.5, ['#ffd85a', '#ff8a7a', '#8ad8ff'][(x / 8) % 3 | 0]);
    // the curtain opens (once)
    const open = st.done('curtain', fx, fs, 1400);
    const cw = 90 - open * 70;
    for (const [x0, dir] of [[70, 1], [250, -1]] as const) {
      const x = dir > 0 ? x0 : x0 - cw;
      rect(c, x, 36, cw, 68, '#7a1a2c');
      for (let i = 2; i < cw; i += 5) rect(c, x + i, 36, 1, 68, '#a8283e');
    }
    rect(c, 66, 30, 188, 8, '#4a0f1c');
    rect(c, 66, 30, 188, 1, R.gold[2]);
    if (open > 0.3) {
      // Mae Yim in her sequined jacket, and Mr Punchline at the microphone
      person(c, MAE_YIM, 96, 56);
      for (let i = 0; i < 5; i++) if ((Math.floor(t / 200) + i) % 3 === 0) rect(c, 104 + i * 4, 82 + (i % 2) * 6, 1, 1, '#fff6d8');
      rect(c, 196, 72, 1, 32, '#9aa0a6');
      rect(c, 194, 70, 4, 3, '#4a4a52');
      gull(c, 210, 88, t, fx === 'roar' ? Math.abs(Math.sin(fs / 120)) : 0);
    }
    // the wrong answers, on stage
    if (fx === 'chicken') {
      oval(c, 150, 96, 6, 5, '#f2ece0');
      disc(c, 155, 89, 3, '#f2ece0');
      rect(c, 154, 85, 2, 2, '#d23c3c');
      rect(c, 158, 89, 2, 1, '#f2c23a');
      rect(c, 147, 95, 6, 5, '#e86a9a');
      for (let i = 0; i < 3; i++) oval(c, 166 + i * 6, 101, 2, 3, '#f6ead0');
    }
    if (fx === 'shirts') for (let i = 0; i < 3; i++) {
      rect(c, 140 + i * 14, 88, 10, 10, ['#6ab8e8', '#f2c23a', '#e86a6a'][i]);
      rect(c, 138 + i * 14, 88, 14, 3, ['#6ab8e8', '#f2c23a', '#e86a6a'][i]);
    }
    if (fx === 'fire') flame(c, 248, 104, 14, t);
    if (fx === 'lollies') for (let i = 0; i < 6; i++) {
      const y = 30 + ((fs / 6 + i * 23) % 80);
      disc(c, 90 + i * 28, y, 4, i % 2 ? '#f2c23a' : '#d23c3c');
      rect(c, 90 + i * 28, y + 4, 1, 6, '#fff6d8');
    }
    if (fx === 'book') rect(c, 150, Math.max(38, 90 - fs / 8), 16, 10, '#3a6ea8');
    // the audience, from behind, and Phaya Naga in the front row with his notebook
    const roar = fx === 'roar' || st.seen.has('laugh') ? Math.abs(Math.sin(t / 140)) * 3 : 0;
    for (let i = 0; i < 9; i++) disc(c, 20 + i * 34, 166 - (i % 2 ? roar : 0), 9, '#1a1426');
    const laughing = st.done('laugh', fx, fs, 300) > 0;
    const shake = laughing ? Math.sin(t / 70) * 2 : 0;
    const [hx, hy] = nagaAt(c, t, 230 + shake, 160, 6, H + 10, 0.6);
    if (!laughing) rect(c, hx - 18, hy - 2, 10, 12, '#f2ece0');
    else board(c, st.signs, hx - 10, hy - 30, 22, 12, 'HA!');
    void since;
  },

  /** The opera house at rehearsal: a chorus of cats and dogs, a chandelier, and the director in a beret. */
  rehearsal(c, t, since, fx, fs, st) {
    rect(c, 0, 0, W, H, '#4a0f1c');
    for (let x = 0; x < W; x += 10) rect(c, x, 0, 4, 110, '#5a1424');
    rect(c, 0, 0, W, 6, R.gold[1]);
    // the chandelier (it swings when he slams the score)
    const sw = fx === 'swing' ? Math.sin(fs / 160) * Math.max(0, 1 - fs / 2600) * 0.5 : Math.sin(t / 2000) * 0.03;
    c.save();
    c.translate(160, 0);
    c.rotate(sw);
    rect(c, 0, 0, 1, 18, R.gold[0]);
    oval(c, 0, 22, 18, 5, R.gold[2]);
    for (let i = -3; i <= 3; i++) {
      rect(c, i * 5, 24, 1, 5, '#fff6d8');
      glow(c, i * 5, 22, 6, 'rgba(255,226,150,0.35)');
    }
    c.restore();
    // the stage and the chorus
    rect(c, 0, 110, W, 26, '#80502e');
    rect(c, 0, 110, W, 2, '#a86e42');
    const eyes = st.done('eyes', fx, fs, 400);
    const sing = st.seen.has('sing') || fx === 'sing';
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 32;
      const y = 104 - (sing ? Math.abs(Math.sin(t / 200 + i)) * 2 : 0);
      if (i % 2) kitty(c, x, y, ['#e8964a', '#3a3a3a', '#f2ece0', '#c0a080'][i % 4]);
      else puppy(c, x, y, ['#9a6b3f', '#f2ece0', '#5a3a20', '#c8a070'][i % 4]);
      if (eyes) disc(c, x + 4, y - 3, 2 * eyes, '#fff6d8'), rect(c, x + 4, y - 3, 1, 1, '#1c1c1c');
      if (fx === 'hiss' && i % 2) rect(c, x + 4, y - 14, 1, 4, '#ff6a5a');
    }
    // the howl: a dog points its nose to the ceiling
    if (fx === 'howl') for (let k = 0; k < 3; k++) {
      c.strokeStyle = `rgba(255,243,176,${1 - k / 3})`;
      c.beginPath();
      c.arc(44, 98, 6 + k * 6 + (fs / 60) % 6, -2.2, -1);
      c.stroke();
    }
    if (sing) notes(c, 80, 96, t, 6);
    // the orchestra pit, and the director
    rect(c, 0, 136, W, 44, '#1a0a10');
    const [hx, hy] = nagaAt(c, t, 160, 156, 14, H + 10, 0.7);
    // his beret, and the baton (snapped since the howl, until the chorus sings)
    oval(c, hx - 1, hy - 9, 8, 3, '#1f2228');
    rect(c, hx - 1, hy - 13, 2, 2, '#1f2228');
    const broken = st.seen.has('howl') && !sing;
    const wave = sing ? Math.sin(t / 220) * 6 : 0;
    rect(c, hx + 14, hy - 14 + wave, 1, broken ? 6 : 14, '#fbf3e0');
    if (fx === 'coil') for (let k = 0; k < 3; k++) {
      c.strokeStyle = '#2f8f4e';
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(160, 166, 26 - k * 6, 8 - k * 2, 0, 0, Math.PI * 2);
      c.stroke();
      c.lineWidth = 1;
    }
    if (fx === 'swing' && fs < 400) rect(c, 120, 140, 30, 4, '#f2ece0'); // the score, slammed shut
    void since;
  },

  /** The stage door at the side of the opera house: Mr Jo on a barrel, in a tiny waistcoat. */
  stagedoor(c, t, since, fx, fs, st) {
    sky(c, '#5a6aa8', '#f0b090', 90);
    palm(c, 30, 40, 60, t);
    rect(c, 80, 20, 240, 130, '#cdb894');
    rect(c, 80, 20, 240, 4, '#fbf0d6');
    for (let y = 30; y < 150; y += 12) rect(c, 80, y, 240, 1, '#b8a07c');
    rect(c, 0, 140, W, 40, '#e8d49a');
    for (let i = 0; i < 30; i++) rect(c, (i * 43) % W, 144 + ((i * 17) % 34), 2, 1, '#c8b47a');
    // the door: swings open (light spills out) when he laughs
    const open = st.done('open', fx, fs, 900);
    rect(c, 190, 66, 46, 76, '#2a1a10');
    if (open > 0) {
      glow(c, 213, 104, 50 * open, 'rgba(255,220,150,0.5)');
      rect(c, 190, 66, 46, 76, '#f6d08a');
    }
    rect(c, 190 + (open > 0 ? 0 : 0), 66, 46 - open * 34, 76, '#5e3820');
    rect(c, 190, 66, 46 - open * 34, 2, '#a86e42');
    if (open < 0.5) disc(c, 228, 106, 2, R.gold[3]);
    rect(c, 206, 52, 12, 8, '#ffd85a');
    glow(c, 212, 56, 18, 'rgba(255,220,120,0.35)');
    // the barrel, and Mr Jo on it (falls off laughing at the end)
    rect(c, 130, 112, 30, 30, '#80502e');
    for (const y of [116, 136]) rect(c, 128, y, 34, 2, '#5a5a62');
    const fall = st.done('open', fx, fs, 600);
    c.save();
    c.translate(145, 96 + fall * 30);
    c.rotate(fall * 1.3);
    monkey(c, -2, -6, t);
    rect(c, -6, 2, 10, 6, '#3a6ea8'); // the tiny waistcoat
    c.restore();
    // a hand of bananas beside him
    for (let i = 0; i < 4; i++) oval(c, 168 + i * 4, 134, 2, 6, '#f2c23a');
    // thinking hard, talking, and the wrong answers
    if (fx === 'ahem' && fs < 1600) board(c, st.signs, 150, 66, 20, 12, '…');
    if (fx === 'think') for (let i = 0; i < 3; i++) board(c, st.signs, 116 + i * 16, 60 - ((fs / 30 + i * 10) % 20), 10, 10, '?');
    if (fx === 'comb') rect(c, 156, 98, 12, 4, '#e86a9a');
    if (fx === 'key') {
      rect(c, 156, 98, 10, 2, R.gold[2]);
      disc(c, 156, 99, 3, R.gold[2]);
    }
    if (fx === 'cats') for (let i = 0; i < 3; i++) kitty(c, 120 + i * 30, 20 + ((fs / 8 + i * 30) % 120));
    void since;
  },

  /** The Grammar Opera: the full house, Phaya Naga in a cape, the two of you either side of the stage. */
  opera(c, t, since, fx, fs, st) {
    rect(c, 0, 0, W, H, '#2a0a14');
    // the stage, the footlights and the curtains
    rect(c, 30, 30, 260, 90, '#3a1a2a');
    const span = st.done('span', fx, fs, 2200);
    rect(c, 30, 104 - span * 110, 260, 16, span > 0 ? R.gold[2] : '#80502e');
    if (span > 0) {
      // confetti, and one surprised cat riding the span up through the roof
      for (let i = 0; i < 30; i++) rect(c, (i * 47 + fs / 10) % W, (i * 31 + fs / 6) % H, 2, 2, ['#ffd85a', '#ff8a7a', '#8ad8ff', '#b8ff8a'][i % 4]);
      kitty(c, 200, 98 - span * 110);
    }
    for (let i = 0; i < 10; i++) glow(c, 40 + i * 27, 120, 10, 'rgba(255,226,150,0.35)');
    for (const [x, w] of [[0, 40], [280, 40]] as const) {
      rect(c, x, 0, w, 140, '#7a1a2c');
      for (let i = 3; i < w; i += 6) rect(c, x + i, 0, 1, 140, '#a8283e');
    }
    rect(c, 0, 0, W, 14, '#4a0f1c');
    rect(c, 0, 14, W, 2, R.gold[2]);
    // the two of you, either side, each with half of the libretto
    person(c, VILLAGER(5), 54, 64, 0);
    person(c, VILLAGER(2), 234, 64, 0);
    rect(c, 80, 84, 8, 10, '#fbf3e0');
    rect(c, 232, 84, 8, 10, '#fbf3e0');
    // Phaya Naga in his cape, centre stage; then the tears, like a river through a dam
    const [hx, hy] = nagaAt(c, t, 160, 100, 16, H + 10, 0.75);
    rect(c, hx - 10, hy + 4, 20, 10, '#7a1a2c');
    const cry = st.done('cry', fx, fs, 400);
    if (cry > 0) for (let i = 0; i < 6; i++) {
      const k = wrap(t / 700 + i / 6, 1);
      rect(c, hx - 4 + (i % 2) * 8, hy + k * 26, 2, 3, '#8ad8ff');
    }
    // the blank fifth page
    if (st.seen.has('blank') && !st.seen.has('cry')) {
      rect(c, 140, 34, 40, 28, '#fbf3e0');
      board(c, st.signs, 142, 36, 36, 10, 'V');
    }
    // the full house, from behind: ghosts, giants at the back, Khao Tom asleep across two seats
    jsp(c, 'giant_big', 270, 120, 1);
    for (let i = 0; i < 10; i++) disc(c, 14 + i * 30, 168, 10, i % 3 ? '#1a0a14' : 'rgba(232,238,248,0.5)');
    const dog = art.dog(0);
    if (dog) c.drawImage(dog, 0, 0, dog.width, dog.height, 124, 150, 24, 24);
    zz(c, 146, 146, 3);
    const dark = fx === 'dark' ? ease(fs / 800) : st.seen.has('dark') && !st.seen.has('span') ? 1 : 0;
    if (dark) rect(c, 0, 130, W, 50, `rgba(0,0,0,${0.5 * dark})`);
    void since;
  },

  /** The mended bridge, the town in colour again: Yai Bua, and Phaya Naga with his glasses on a string. */
  mended(c, t, since, fx, fs, st) {
    sky(c, '#7fb6e6', '#f6e0c0', 110);
    c.drawImage(art.cloud(1), 30, 16);
    c.drawImage(art.cloud(2), 220, 26);
    thaiGate(c, 18, 58, 50);
    englishGate(c, 262, 58, 50);
    water(c, 112, t);
    // the whole bridge, every span in place
    c.fillStyle = '#a86e42';
    c.beginPath();
    c.moveTo(0, 116);
    c.quadraticCurveTo(160, 74, W, 116);
    c.lineTo(W, 124);
    c.quadraticCurveTo(160, 84, 0, 124);
    c.fill();
    for (let x = 10; x < W; x += 22) {
      const y = 116 - Math.sin((x / W) * Math.PI) * 21;
      rect(c, x, y - 12, 2, 12, R.gold[2]);
    }
    for (let x = 40; x < W; x += 60) rect(c, x, 122 - Math.sin((x / W) * Math.PI) * 21, 4, 40, '#5e3820');
    // Yai Bua with her grill tongs; then she drops them and hugs him
    const hug = st.done('hug', fx, fs, 900);
    person(c, LOOKS.grandma, 110 + hug * 20, 48);
    if (hug < 0.5) rect(c, 142, 74, 10, 2, '#9aa0a6');
    else rect(c, 128, 94, 10, 2, '#9aa0a6');
    const [hx, hy] = nagaAt(c, t, 188, 84, 10, H + 10, 0.7);
    // his reading glasses, hanging on a string round his neck now
    c.strokeStyle = '#3a2618';
    c.beginPath();
    c.arc(hx, hy + 8, 6, 0, Math.PI);
    c.stroke();
    disc(c, hx, hy + 14, 2, '#c8e0f0');
    if (hug > 0) for (let i = 0; i < 3; i++) board(c, st.signs, 150 + i * 14, 40 - ((t / 40 + i * 12) % 20), 9, 9, '♥');
    bird(c, 60 + Math.sin(t / 900) * 30, 30 + Math.sin(t / 400) * 4, 16);
    // the colour runs back into the map, like ink into water
    const colour = st.done('colour', fx, fs, 2600);
    if (colour < 1) {
      c.globalCompositeOperation = 'saturation';
      c.fillStyle = `rgba(128,128,128,${1 - colour})`;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over';
    }
    void since;
  },
};


const SCENES: Record<Pic, Scene> = {
  ...ISLAND_SCENES,
  /** Your room at the Lantern Inn: Khun Thong taps on the window. */
  window(c, t) {
    // teak wall
    rect(c, 0, 0, W, H, R.teak[2]);
    for (let y = 6; y < H; y += 9) rect(c, 0, y, W, 1, R.teak[1]);
    // the window, a morning sky with clouds
    rect(c, 100, 26, 120, 92, R.teak[0]);
    c.save();
    c.beginPath();
    c.rect(106, 32, 108, 80);
    c.clip();
    sky(c, '#7cc4ec', '#fde9b8');
    c.drawImage(art.cloud(1), Math.round(wrap(t / 80, 200) + 60), 46);
    c.drawImage(art.cloud(2), Math.round(wrap(t / 110 + 90, 220) + 40), 70);
    c.restore();
    rect(c, 158, 32, 4, 80, R.teak[0]);
    rect(c, 106, 70, 108, 4, R.teak[0]);
    rect(c, 94, 118, 132, 8, R.teak[1]); // sill
    // Khun Thong, tapping with his beak
    const tap = Math.floor(t / 260) % 4 < 2 ? 0 : 4;
    bird(c, 170 - tap, 92, 24);
    if (tap) {
      rect(c, 162, 92, 3, 1, '#ffffff');
      rect(c, 160, 96, 3, 1, '#ffffff');
    }
    // the bed corner and a lantern
    rect(c, 0, 132, 70, 48, '#c9483b');
    rect(c, 0, 128, 74, 6, R.cream[3]);
    c.drawImage(art.lamp(), 262, 70);
  },

  /** The market, the moment someone says ซวย: Yai Bua drops her tongs and everyone freezes. */
  market(c, t, since) {
    sky(c, '#9fd3ef', '#fdebc0', 70);
    rect(c, 0, 70, W, H, '#cdbb97');
    ['shop_chayen', 'shop_khaogaeng', 'shop_seven', 'shop_garland'].forEach((k, i) => c.drawImage(townSprite(k), i * 80 + 8, 18));
    cobbles(c, 84, 96);
    // Yai Bua at her grill, tongs falling
    c.drawImage(art.counter(), 34, 104);
    person(c, LOOKS.grandma ?? { skin: 4, hair: 2, hairColor: 7, outfit: 5, style: 2, extra: 'apron', brows: 1 }, 52, 74);
    const fall = ease(since / 700);
    rect(c, 90, 108 + fall * 30, 2, 12, '#8a8f96');
    rect(c, 93, 108 + fall * 32, 2, 12, '#8a8f96');
    // a visitor, mouth open, and the crowd frozen
    person(c, { skin: 5, hair: 1, hairColor: 4, outfit: 2 }, 150, 92, 1);
    person(c, { skin: 2, hair: 3, hairColor: 0, outfit: 4 }, 214, 98, 1);
    person(c, { skin: 1, hair: 2, hairColor: 1, outfit: 6 }, 252, 96, 1);
    // a dog stops chewing
    const dog = art.dog(0);
    if (dog) c.drawImage(dog, 0, 0, 14, 12, 118, 140, 28, 24);
    // "!" over everyone, popping in one by one
    [70, 166, 230, 268, 132].forEach((x, i) => {
      if (since > 500 + i * 120) {
        rect(c, x, 74, 3, 9, '#ffffff');
        rect(c, x, 85, 3, 3, '#ffffff');
      }
    });
    if (since > 900) rect(c, 0, 0, W, H, `rgba(10,10,30,${Math.min(0.35, (since - 900) / 2000)})`);
    void t;
  },

  /** Night on the river: Phaya Naga rises, furious, with lightning. */
  naga(c, t, since) {
    sky(c, '#0d1430', '#273a6b', 110);
    stars(c, t);
    disc(c, 268, 34, 12, '#fff2c0');
    disc(c, 264, 31, 12, '#0d1430');
    water(c, 110, t, true);
    naga(c, t, (tt) => {
      const x = 160 + Math.sin(tt / 2400) * 100;
      return [x, 96 + Math.sin(x / 12) * 14];
    }, 110, 1.4, { rise: since / 1600 });
    // ripples where he breaks the water
    for (let i = 0; i < 3; i++) oval(c, 150 - i * 10, 120 + i * 5, 30 + i * 14, 2, 'rgba(190,220,255,0.4)');
    lightning(c, since, 1500);
    lightning(c, since, 2600);
  },

  /** The split: thunder, a crack runs through town, the stream pours in, two gates rise. */
  split(c, t, since) {
    sky(c, '#5d6b8f', '#a9b6cf', 60);
    grass(c, 60);
    // the town on both sides, further back
    const hs = art.house();
    c.drawImage(hs, 0, 0, hs.width, hs.height, 14, 22, hs.width * 0.55, hs.height * 0.55);
    c.drawImage(hs, 0, 0, hs.width, hs.height, 250, 26, hs.width * 0.55, hs.height * 0.55);
    // the crack, running down the middle
    const crack = ease(since / 1100);
    const pts: [number, number][] = [];
    for (let y = 60; y <= 60 + 120 * crack; y += 6) pts.push([160 + Math.sin(y / 9) * 8 + ((y * 7) % 5) - 2, y]);
    if (pts.length > 1) {
      const fill = ease((since - 1100) / 900);
      c.fillStyle = fill > 0 ? R.water[1] : '#2a1e14';
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x - 4 - fill * 8, y) : c.moveTo(x - 4, y)));
      for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0] + 4 + fill * 8, pts[i][1]);
      c.fill();
    }
    // the two gates rise up on either bank
    const up = ease((since - 1700) / 900);
    if (up > 0) {
      const gy = 124 - up * 56;
      c.save();
      c.beginPath();
      c.rect(0, 0, W, 124);
      c.clip();
      thaiGate(c, 90, gy);
      englishGate(c, 188, gy);
      c.restore();
    }
    // the bridge between them, snapping in the middle
    const snap = ease((since - 1300) / 500);
    c.save();
    c.translate(132, 104);
    c.rotate(snap * 0.3);
    rect(c, 0, 0, 28, 6, R.teak[2]);
    rect(c, 0, 0, 28, 1, R.teak[3]);
    c.restore();
    c.save();
    c.translate(190, 104);
    c.rotate(-snap * 0.3);
    rect(c, -28, 0, 28, 6, R.teak[2]);
    rect(c, -28, 0, 28, 1, R.teak[3]);
    c.restore();
    lightning(c, since, 0);
    lightning(c, since, 1250);
  },

  /** The two worlds: Thai on one side, English on the other, Khun Thong in between. */
  worlds(c, t, _since, _fx, _fs, st) {
    sky(c, '#fbd9a0', '#fdeccb', 90);
    c.save();
    c.beginPath();
    c.rect(160, 0, 160, H);
    c.clip();
    sky(c, '#9fd3ef', '#dcefff', 90);
    c.restore();
    grass(c, 90);
    rect(c, 156, 90, 8, 90, R.water[1]);
    c.drawImage(townSprite('shop_khaogaeng'), 40, 30);
    c.drawImage(townSprite('shop_tailor'), 216, 30);
    // signs in each world's language
    rect(c, 48, 114, 3, 10, R.teak[1]);
    rect(c, 268, 114, 3, 10, R.teak[1]);
    board(c, st.signs, 18, 94, 64, 20, 'ร้านข้าวแกง');
    board(c, st.signs, 236, 94, 66, 20, 'TAILOR');
    // a dog on each side, barking at the other
    const d = art.dog(Math.floor(t / 300) % 2);
    if (d) {
      c.drawImage(d, 0, 0, 14, 12, 104, 104, 28, 24);
      c.save();
      c.scale(-1, 1);
      c.drawImage(d, 0, 0, 14, 12, -216, 104, 28, 24);
      c.restore();
    }
    rect(c, 152, 100, 16, 3, R.teak[1]); // a post in the stream
    rect(c, 158, 100, 4, 30, R.teak[1]);
    bird(c, 152, 82 + Math.sin(t / 300) * 2, 18);
  },

  /** The broken bridge at dusk: Phaya Naga coiled across the gap, a bell on his tail. */
  bridge(c, t, since, fx, fs, st) {
    sky(c, '#e8825a', '#6a4a8c', 100);
    disc(c, 60, 70, 14, '#ffd48a');
    water(c, 120, t);
    // the gates on either bank
    thaiGate(c, 26, 58, 58);
    englishGate(c, 250, 58, 58);
    // the bridge halves
    rect(c, 0, 112, 110, 6, R.teak[2]);
    rect(c, 210, 112, 110, 6, R.teak[2]);
    // the span coming back (after the boss)
    const span = st.done('span', fx, fs, 1200);
    if (span > 0) rect(c, 110, 112 + (1 - span) * 40, 100, 6, R.gold[2]);
    // Phaya Naga, coiled in the gap; his eye opens when the bell rings
    const awake = st.seen.has('thunder') || st.seen.has('span') || since > 1200;
    const tail = naga(c, t, (tt) => {
      const x = 160 + Math.sin(tt / 2600) * 48;
      return [x, 112 + Math.sin(x / 11) * 12];
    }, 120, 1.2, { blink: !awake });
    // the bell on the tip of his tail
    const swing = Math.sin(t / 300) * 2;
    rect(c, tail[0] - 1 + swing, tail[1] - 2, 2, 5, R.teak[0]);
    rect(c, tail[0] - 5 + swing, tail[1] + 3, 10, 8, R.gold[1]);
    rect(c, tail[0] - 6 + swing, tail[1] + 10, 12, 2, R.gold[2]);
    if (fx === 'thunder') lightning(c, fs, 0);
  },

  /** The Thai side of Gate Plaza: Pa Jit's roti, Uncle Chai's moo ping, Phlai Toon. */
  plaza(c, t, since, fx, fs, st) {
    sky(c, '#9fd3ef', '#fdebc0', 80);
    grass(c, 80);
    // the Spirit Tree behind
    rect(c, 146, 20, 18, 70, R.teak[1]);
    oval(c, 155, 22, 70, 30, R.leaf[2]);
    oval(c, 130, 30, 40, 18, R.leaf[3]);
    cobbles(c, 120, 60);
    c.drawImage(art.counter(), 20, 104);
    person(c, LOOKS.jit, 36, 74);
    c.drawImage(art.counter(), 96, 108);
    person(c, LOOKS.chai, 112, 78);
    // a skewer rolling off the cart
    if (fx === 'skewer') rect(c, 120 + ease(fs / 600) * 30, 128 + ease(fs / 600) * 18, 10, 2, '#8a5a35');
    // Phlai Toon, eyes closed, across the path; a wai when greeted, a rain cloud when not
    const wai = st.done('wai', fx, fs, 300);
    const aside = fx === 'wai' ? ease((fs - 900) / 900) : wai;
    elephant(c, 220 + aside * 44, 110, wai);
    if (fx === 'cloud') {
      c.drawImage(art.cloud(3), 212, 70);
      for (let i = 0; i < 6; i++) rect(c, 222 + i * 7, 96 + ((t / 8 + i * 9) % 14), 1, 3, R.water[2]);
    }
    void since;
  },

  /** Uncle Som's flower beds: five kinds of flowers, one for each tone; Khao Tom asleep. */
  garden(c, t, since, fx, fs, st) {
    sky(c, '#a9dcf2', '#fdf0c8', 70);
    grass(c, 70);
    rect(c, 20, 96, 280, 50, '#6b4a2e');
    // every bed is still in bud; the dog flowers (the last bed) hear หมา, dip, shoot up and open
    const now = fx === 'bloom';
    const dip = now ? Math.sin(Math.min(1, fs / 500) * Math.PI) * 4 : 0;
    const bloom = now ? ease((fs - 350) / 700) : st.seen.has('bloom') ? 1 : 0;
    const all = st.done('all', fx, fs);
    for (let k = 0; k < 5; k++)
      for (let i = 0; i < 5; i++) {
        const open = Math.max(all, k === 4 ? bloom : 0);
        flower(c, 38 + k * 56 + i * 9, 104 + (i % 2) * 14, k, open, k === 4 ? dip : 0);
      }
    person(c, LOOKS.som, 270, 54);
    // Khao Tom asleep among the dog flowers: he opens one eye when he hears หมา, then goes back to sleep
    const d = art.dog(0);
    if (d) c.drawImage(d, 0, 0, 14, 12, 250, 132, 28, 24);
    const peek = now && fs > 900 && fs < 2600;
    if (peek) {
      rect(c, 254, 138, 3, 3, '#ffffff');
      rect(c, 255, 139, 2, 2, '#1c1c1c');
    } else if (Math.floor(t / 900) % 2) rect(c, 278, 128, 3, 1, '#ffffff');
    // a carousel horse when you call one
    if (fx === 'horse') {
      const x = 330 - ease(fs / 900) * 80;
      rect(c, x, 120, 28, 12, '#f2c14e');
      rect(c, x - 6, 112, 10, 10, '#f2c14e');
      rect(c, x + 2, 132, 3, 10, '#c9483b');
      rect(c, x + 22, 132, 3, 10, '#c9483b');
      rect(c, x + 12, 80, 2, 40, R.gold[2]);
    }
    void since;
  },

  /** The palms by the Sky Ferry Dock: coconuts falling, Mr Jo up top. */
  palms(c, t, since, fx, fs) {
    sky(c, '#86cdef', '#fdf0c8', 90);
    water(c, 90, t, false, 30);
    rect(c, 0, 120, W, 60, '#e8cf8f');
    for (let i = 0; i < 40; i++) rect(c, (i * 31) % W, 122 + ((i * 17) % 56), 2, 1, '#d4b874');
    palm(c, 60, 30, 92, t);
    palm(c, 150, 16, 106, t + 400);
    palm(c, 250, 36, 86, t + 900);
    // Mr Jo: at the top, or swinging down to steal
    const steal = fx === 'steal' ? Math.sin(Math.min(1, fs / 1400) * Math.PI) : 0;
    monkey(c, 156, 24 + steal * 90, t);
    // baskets and falling coconuts
    for (let i = 0; i < 4; i++) {
      rect(c, 40 + i * 70, 122, 26, 12, '#b88544');
      rect(c, 40 + i * 70, 122, 26, 2, '#d4a55e');
    }
    const rainbow = fx === 'rainbow';
    for (let i = 0; i < 3; i++) {
      const y = wrap(t / 6 + i * 60, 100) + 24;
      disc(c, 62 + i * 92, y, 4, rainbow ? ['#e05a3a', '#f2c14e', '#4f86c6'][i] : '#6b4a24');
    }
    if (fx === 'tree') rect(c, 120, 100 + ease(fs / 500) * 40, 10, 40, '#8a5a35');
    void since;
  },

  /** The wardrobe mirror in your room: it ripples, gets your name wrong, and dresses you. */
  mirror(c, t, since, fx, fs, st) {
    rect(c, 0, 0, W, H, R.teak[2]);
    for (let y = 6; y < H; y += 9) rect(c, 0, y, W, 1, R.teak[1]);
    rect(c, 110, 14, 100, 156, R.teak[0]); // wardrobe
    rect(c, 122, 24, 76, 132, R.gold[2]); // gilded frame
    rect(c, 126, 28, 68, 124, '#bfe3ef');
    // the reflection: you, rippling
    const rip = Math.sin(t / 250) * (since < 1500 ? 2 : 0.5);
    c.save();
    c.beginPath();
    c.rect(126, 28, 68, 124);
    c.clip();
    for (let i = 0; i < 6; i++) rect(c, 126, 36 + i * 20 + rip, 68, 1, 'rgba(255,255,255,0.5)');
    person(c, st.me ?? { skin: 2, hair: 1, hairColor: 0, outfit: 1 }, 144 + rip, 82);
    // the Beginner's outfit, a piece at a time
    const hat = st.done('hat', fx, fs, 500);
    if (hat) rect(c, 150 + rip, 70 + hat * 10, 20, 6, '#e8cf8f');
    const sash = st.done('sash', fx, fs, 500);
    if (sash) for (let i = 0; i < 10; i++) rect(c, 147 + i * 2 + rip, 96 + i * 2, 3, 3, `rgba(201,72,59,${sash})`);
    if (fx === 'fog') rect(c, 126, 28, 68, 124, `rgba(255,255,255,${Math.min(0.7, fs / 800)})`);
    c.restore();
    // the mirror's face in the glass: two shining eyes
    if (Math.floor(t / 2000) % 3 !== 2) {
      rect(c, 148, 40, 4, 2, '#ffffff');
      rect(c, 168, 40, 4, 2, '#ffffff');
    }
    void since;
  },

  /** The English side of Gate Plaza: the stone arch, a red post box, Postie Mo, Barry, Taew. */
  postbox(c, t, since, fx, fs, st) {
    sky(c, '#a9d6f2', '#e6f2fb', 80);
    grass(c, 80);
    cobbles(c, 120, 60);
    rect(c, 40, 30, 10, 92, '#a9a39a');
    rect(c, 96, 30, 10, 92, '#a9a39a');
    rect(c, 36, 22, 74, 12, '#bdb7ad');
    rect(c, 128, 86, 14, 28, '#c9302c'); // post box
    rect(c, 126, 82, 18, 5, '#9e241f');
    rect(c, 131, 94, 8, 2, '#3a1210');
    person(c, LOOKS.mo, 150, 78);
    if (st.seen.has('letters') && !st.seen.has('sent'))
      for (let i = 0; i < 7; i++) {
        rect(c, 146 + ((i * 3) % 7), 70 - i * 4, 16, 4, i % 2 ? '#fbf3e0' : '#e6dcc4');
        rect(c, 146 + ((i * 3) % 7), 70 - i * 4, 16, 1, '#bfb49a');
      }
    person(c, LOOKS.barry, 206, 82, 1, Math.floor(t / 400) % 2);
    // Auntie Ghost Taew, a little see-through, under her lace parasol
    person(c, LOOKS.taew, 252, 76, 0, 0, 0.7);
    oval(c, 268, 70, 18, 6, '#fbf3e0');
    rect(c, 267, 70, 2, 14, R.teak[1]);
    if (fx === 'sleep') {
      rect(c, 150, 120, 32, 6, 'rgba(0,0,0,0.0)');
      for (let i = 0; i < 3; i++) if (fs > i * 300) rect(c, 182 + i * 6, 70 - i * 8, 4, 1, '#ffffff');
    }
    if (fx === 'robot') rect(c, 0, 0, W, H, `rgba(150,170,200,${0.25 + Math.sin(fs / 120) * 0.05})`);
    void since;
  },

  /** Auntie Ghost Taew's rose garden by her tea boat. */
  roses(c, t, since, fx, fs, st) {
    sky(c, '#a9d6f2', '#fdf0c8', 70);
    water(c, 70, t, false, 30);
    bigBoat(c, 190, 58);
    grass(c, 100);
    // the white fence at the back of the garden; a sheep peeks over it once the roses bloom
    const sheep = st.done('bloom', fx, fs, 1200);
    if (sheep > 0) {
      const sy = 112 - ease(sheep) * 12 + Math.sin(t / 500);
      oval(c, 44, sy, 8, 6, '#f4f1ea');
      oval(c, 44, sy + 3, 4, 4, '#3a3a3a');
      oval(c, 38, sy + 1, 3, 1, '#3a3a3a');
      oval(c, 50, sy + 1, 3, 1, '#3a3a3a');
      rect(c, 42, sy + 2, 1, 1, '#ffffff');
      rect(c, 46, sy + 2, 1, 1, '#ffffff');
    }
    for (let x = 2; x < 96; x += 8) rect(c, x, 104, 4, 18, '#f4f1ea');
    rect(c, 0, 108, 98, 2, '#ddd6c8');
    rect(c, 0, 116, 98, 2, '#ddd6c8');
    // the roses: closed green buds until they hear "sheep" said long, then wide open like a smile
    const bloom = st.done('bloom', fx, fs);
    for (let i = 0; i < 7; i++) {
      if (i === 5) {
        // the sheep-shaped rose bush you talk to
        oval(c, 226, 140, 16, 9, R.leaf[0]);
        oval(c, 244, 133, 6, 5, R.leaf[0]);
        for (const lx of [214, 222, 230, 236]) rect(c, lx, 146, 3, 6, R.leaf[0]);
      } else oval(c, 30 + i * 40, 140, 14, 10, R.leaf[0]);
      for (let k = 0; k < 3; k++) {
        const [x, y, col] = [22 + i * 40 + k * 8, 134 + (k % 2) * 6, ['#d65d8b', '#e05a3a', '#f4a6c0'][k]];
        if (bloom < 0.3) {
          oval(c, x, y, 2, 3, R.leaf[2]);
          rect(c, x, y - 3, 1, 1, col);
        } else disc(c, x, y, 1 + Math.round(bloom * 3), col);
      }
    }
    person(c, LOOKS.taew, 140, 76, 0, 0, 0.7);
    if (fx === 'sheep') {
      const x = -40 + ease(fs / 1500) * 360;
      c.drawImage(art.boat(), x, 74);
      oval(c, x + 22, 70, 8, 6, '#ffffff');
      disc(c, x + 30, 68, 3, '#3a3a3a');
    }
    if (fx === 'leaf') oval(c, 180, 110, 6, 3, R.leaf[2]);
    if (fx === 'rye') oval(c, 176, 116, 14, 7, '#a8733f');
    void since;
  },

  /** Night at the Floating Hub: Auntie Ghost Jum's boat kitchen and Auntie Taew's tea boat. */
  boats(c, t, since, fx, fs, st) {
    sky(c, '#151b3a', '#3b2e5a', 80);
    stars(c, t);
    lanternString(c, 14, t);
    water(c, 80, t, true);
    // the two boats, side by side
    bigBoat(c, 40, 92);
    bigBoat(c, 186, 96, true);
    // Jum's wok, smoking, and the chilli meter
    rect(c, 82, 98, 16, 6, '#3a3a3a');
    for (let i = 0; i < 3; i++) disc(c, 86 + i * 5, 92 - ((t / 20 + i * 8) % 20), 2, 'rgba(220,220,220,0.5)');
    for (let i = 0; i < 5; i++) rect(c, 60 + i * 5, 92, 3, 6, i < 3 ? '#e05a3a' : '#5a2a22');
    // the two ghost aunties, a little see-through and floating
    const float = Math.sin(t / 500) * 2;
    person(c, LOOKS.jum, 96, 58 + float, 0, 0, 0.75);
    person(c, LOOKS.taew, 226, 62 - float, 1, 0, 0.75);
    rect(c, 206, 100, 20, 4, '#fbf3e0'); // lace tablecloth
    // the moments
    if (fx === 'duck') {
      const k = fs / 1600;
      const x = 90 + ease(k) * 70;
      const y = 92 - Math.sin(Math.min(1, k * 2) * Math.PI) * 20;
      oval(c, x, y, 6, 4, '#ffffff');
      disc(c, x + 5, y - 4, 3, '#ffffff');
      rect(c, x + 8, y - 4, 3, 1, '#f2a03a');
    }
    if (fx === 'dragon') {
      for (let i = 0; i < 10; i++) disc(c, 100 + i * 4, 90 - i * 3 - Math.sin(i + t / 200) * 3, 3 - i * 0.2, 'rgba(255,120,80,0.6)');
      rect(c, 138, 58, 3, 2, '#ffde8a');
    }
    if (fx === 'chilli') {
      // a chilli the size of a cucumber, bursting into flame
      oval(c, 124, 84, 12, 4, '#d8352a');
      rect(c, 134, 81, 4, 3, '#4a8a3f');
      if (fs > 500) flame(c, 122, 82, 10 + Math.min(8, (fs - 500) / 80), t);
    }
    if (st.seen.has('naga'))
      naga(c, t, (tt) => {
        const x = 290 + Math.sin(tt / 1800) * 18;
        return [x, 86 + Math.sin(x / 9) * 8];
      }, 92, 0.9, { rise: fx === 'naga' ? fs / 1400 : 1 });
    if (fx === 'rye') oval(c, 216, 96, 10, 5, '#a8733f');
    void since;
  },

  /** The Muay Thai Village: Kru Chat at the ring, Nong Nam holding her shin by the banana tree. */
  ring(c, t) {
    sky(c, '#9fd3ef', '#fdebc0', 70);
    grass(c, 70);
    // the ring: posts, three ropes, a canvas floor
    rect(c, 70, 96, 180, 14, '#4f86c6');
    rect(c, 70, 94, 180, 3, '#d6e4f0');
    for (const x of [70, 246]) rect(c, x, 50, 5, 50, '#c9483b');
    for (let i = 0; i < 3; i++) rect(c, 72, 58 + i * 12, 176, 2, ['#c9483b', '#ffffff', '#4f86c6'][i]);
    // the banana tree she kicked, perfectly fine
    rect(c, 274, 40, 6, 70, '#8aa83a');
    for (const [dx, dy] of [[-18, 4], [14, 0], [-10, -10], [10, -12]]) oval(c, 277 + dx, 40 + dy, 12, 5, R.leaf[2]);
    person(c, LOOKS.kru, 130, 46);
    person(c, { skin: 2, hair: 3, hairColor: 0, outfit: 4, style: 4 }, 220, 66, 1, Math.floor(t / 500) % 2);
    // a little "ow" star over Nong Nam's shin
    if (Math.floor(t / 400) % 2) rect(c, 246, 104, 3, 3, '#f2c14e');
  },

  /** A market stall of elephant pants, Same Same: Nong Fah on one side, Barry (in four pairs) on the other. */
  stall(c, t, since, fx, fs, st) {
    sky(c, '#a9d6f2', '#fdebc0', 70);
    rect(c, 0, 70, W, 30, '#cdbb97');
    cobbles(c, 100, 80);
    // the awning, striped, and the rail of pants (the middle of the picture shows on every screen)
    for (let i = 0; i < 10; i++) rect(c, 76 + i * 17, 30, 17, 10, i % 2 ? '#e8d6a8' : '#c9483b');
    rect(c, 76, 40, 170, 2, '#5a3a22');
    for (const x of [78, 242]) rect(c, x, 40, 4, 74, '#6e4024');
    const pants = ['#4a8a3f', '#4f84c4', '#b8466e', '#dcae3a', '#7f4592', '#e05a3a'];
    for (let i = 0; i < 6; i++) {
      const x = 88 + i * 25;
      const sway = Math.round(Math.sin(t / 500 + i) * 1);
      rect(c, x + sway, 44, 16, 6, pants[i]);
      rect(c, x + sway, 50, 7, 22, pants[i]);
      rect(c, x + 9 + sway, 50, 7, 22, pants[i]);
      for (let k = 0; k < 3; k++) rect(c, x + 2 + k * 5 + sway, 56 + k * 5, 3, 3, 'rgba(255,255,255,0.45)'); // little elephants
    }
    board(c, st.signs, 118, 12, 84, 14, 'กางเกงช้าง · Same Same');
    person(c, LOOKS.fah, 100, 84);
    person(c, LOOKS.barry, 192, 86, 1, Math.floor(t / 400) % 2);
    // Barry's four pairs, one over the other
    for (let i = 0; i < 4; i++) rect(c, 198, 120 + i * 2, 20, 2, pants[i]);
    c.drawImage(art.counter(), 0, 0, 50, 16, 125, 104, 70, 22);
    if (fx === 'duel') {
      if (Math.floor(fs / 120) % 2 === 0 && fs < 600) rect(c, 0, 0, W, H, 'rgba(255,250,220,0.35)');
      rect(c, 156, 70, 8, 8, '#dcae3a');
      rect(c, 158, 78, 4, 4, '#7a5313');
    }
    if (st.seen.has('paper')) newspaper(c, 262, 94, st.done('lower', fx, fs, 1200), t);
    if (fx === 'leg') rect(c, 150 + ease(fs / 500) * 20, 136, 8, 24, '#4a8a3f');
    if (fx === 'thunder') lightning(c, fs, 0);
    void since;
  },

  /** Yai Bua's grill: smoke, skewers, and her family photos pinned along the awning. */
  grill(c, t, since, fx, fs, st) {
    sky(c, '#9fd3ef', '#fdebc0', 70);
    grass(c, 70, 30);
    cobbles(c, 100, 80);
    // the awning, and the photos pinned under it
    rect(c, 96, 14, 128, 8, '#c9483b');
    rect(c, 96, 22, 128, 2, '#7a2a22');
    for (const x of [98, 220]) rect(c, x, 22, 3, 86, '#6e4024');
    const pin = st.done('pin', fx, fs, 700);
    for (let i = 0; i < (pin ? 5 : 4); i++) {
      const k = pin ? [0, 1, -1, 2, 3][i] : i; // -1 is your new photo, pinned in the middle
      const x = pin ? 103 + i * 23 : 112 + i * 26;
      const y = k < 0 ? Math.round(-(1 - pin) * 24) : 0;
      rect(c, x - 1, 26 + y, 20, 22, '#dcae3a');
      rect(c, x + 1, 28 + y, 16, 18, k < 0 ? '#fff2c8' : ['#e6d8bc', '#c9e0f0', '#f6d2b0', '#e6d8bc'][k]);
      disc(c, x + 9, 35 + y, 3, R.skin[2]);
      rect(c, x + 5, 40 + y, 8, 6, k < 0 ? '#dcae3a' : ['#c9483b', '#4f84c4', '#4a8a3f', '#7f4592'][k]);
    }
    person(c, LOOKS.grandma, 146, 62);
    // her jade earrings
    rect(c, 152, 80, 2, 2, '#3fbf7f');
    rect(c, 164, 80, 2, 2, '#3fbf7f');
    // the grill: coals, skewers, smoke
    rect(c, 106, 106, 108, 14, '#3a3a3a');
    rect(c, 106, 104, 108, 3, '#5a5a5a');
    for (let i = 0; i < 14; i++) rect(c, 110 + i * 7, 108, 4, 3, Math.floor(t / 200 + i) % 3 ? '#e05a3a' : '#f2a03a');
    const skew = fx === 'skewers' ? 5 : 3;
    for (let i = 0; i < skew; i++) {
      rect(c, 118 + i * 18, 98, 2, 10, '#a2714a');
      rect(c, 116 + i * 18, 98, 6, 4, '#8a4a2a');
    }
    const puff = fx === 'smoke' ? 3 : 1;
    for (let i = 0; i < 5 * puff; i++) disc(c, 120 + ((i * 29) % 80), 94 - ((t / 25 + i * 11) % 50), 3 + (i % 3), 'rgba(230,230,230,0.45)');
    rect(c, 110, 120, 5, 40, '#5a5a5a');
    rect(c, 205, 120, 5, 40, '#5a5a5a');
    if (st.seen.has('paper')) {
      const low = fx === 'lower' ? ease(fs / 900) : fx === 'raise' ? 1 - ease(fs / 900) : st.seen.has('lower') && !st.seen.has('raise') ? 1 : 0;
      newspaper(c, 250, 92, low, t);
    }
    if (fx === 'thunder') lightning(c, fs, 0);
    if (fx === 'clap') for (let i = 0; i < 8; i++) if (Math.floor(fs / 150 + i) % 2) rect(c, 96 + i * 18, 150 + (i % 2) * 8, 4, 4, '#ffffff');
    void since;
  },

  /** Auntie Ghost Taew's tea boat: oil portraits in gold frames, and the people in them still move. */
  portraits(c, t, since, fx, fs, st) {
    rect(c, 0, 0, W, H, R.teak[2]);
    for (let y = 6; y < H; y += 9) rect(c, 0, y, W, 1, R.teak[1]);
    rect(c, 0, 140, W, 40, R.teak[0]);
    // four portraits across the middle of the wall: a cousin, the father, the grandmother, an aunt
    const frames: [number, number, number, number, string][] = [
      [96, 18, 26, 38, '#d8e8c8'],
      [128, 10, 30, 44, '#c9e0f0'],
      [164, 10, 30, 44, '#f4d6e0'],
      [200, 18, 26, 38, '#e6d8bc'],
    ];
    frames.forEach(([x, y, w, h, bg], i) => {
      rect(c, x - 3, y - 3, w + 6, h + 6, R.gold[2]);
      rect(c, x - 3, y - 3, w + 6, 2, R.gold[3]);
      rect(c, x, y, w, h, bg);
      const bob = Math.round(Math.sin(t / 700 + i * 2) * 1);
      disc(c, x + w / 2, y + h * 0.4 + bob, w * 0.22, R.skin[2]);
      rect(c, x + w * 0.22, y + h * 0.62 + bob, w * 0.56, h * 0.38 - bob, ['#4a8a3f', '#3a3a5a', '#b8466e', '#7f4592'][i]);
    });
    // the father's moustache (and his hat, which he lifts), and the grandmother's crown of roses
    const lift = fx === 'hat' ? Math.sin(Math.min(1, fs / 900) * Math.PI) * 6 : 0;
    rect(c, 134, 13 - lift, 18, 4, '#2a2a2a');
    rect(c, 137, 32, 12, 2, '#3a2620');
    const drop = fx === 'roses' ? ease(fs / 700) * 100 : 0;
    for (let k = 0; k < 4; k++) disc(c, 171 + k * 5, 21 + drop, 2, k % 2 ? '#e05a3a' : '#f4a6c0');
    if (fx === 'big') {
      rect(c, 116, 60, 88, 76, R.gold[2]);
      rect(c, 120, 64, 80, 68, '#f6e8f0');
      disc(c, 160, 90, 14, R.skin[2]);
      rect(c, 146, 106, 28, 26, '#b8466e');
    }
    person(c, LOOKS.taew, 146, 84, 0, 0, 0.7);
    if (st.seen.has('paint')) {
      const k = st.done('paint', fx, fs, 900);
      rect(c, 182, 92, 24, 30, `rgba(220,174,58,${k})`);
      rect(c, 185, 95, 18, 24, `rgba(251,243,224,${k})`);
      disc(c, 194, 104, 4, `rgba(232,180,138,${k})`);
    }
    void since;
  },

  /** Auntie Lamai's fruit boat on the canal: mangoes, bananas and mangosteens. */
  fruit(c, t, since, fx, fs, st) {
    sky(c, '#a9d6f2', '#fdf0c8', 60);
    rect(c, 0, 60, W, 18, R.leaf[1]);
    water(c, 78, t);
    const bob = Math.sin(t / 600) * 2;
    // Auntie Lamai in the stern, under her straw hat, then the fruit along the deck
    person(c, { skin: 2, hair: 2, hairColor: 0, outfit: 5, extra: 'farmer' }, 112, 80 + bob);
    rect(c, 106, 78 + bob, 34, 4, '#e6cf8a');
    bigBoat(c, 96, 104 + bob);
    const y = 122 + bob;
    for (let i = 0; i < 6; i++) disc(c, 140 + (i % 3) * 7, y - Math.floor(i / 3) * 5, 3, '#f2c14e'); // mangoes
    for (let i = 0; i < (st.seen.has('banana') && !(fx === 'banana' && fs < 800) ? 3 : 4); i++) oval(c, 163 + i * 4, y - 2, 2, 6, '#f6dd7a'); // a hand of bananas
    // the king of fruits, on the deck (Auntie Lamai holds it up like a trophy)
    const up = fx === 'durian' ? ease(fs / 700) : 0;
    const [dx, dy] = [214 - up * 88, y - 5 - up * 46];
    oval(c, dx, dy, 8, 7, '#8a8a3a');
    for (let i = 0; i < 7; i++) rect(c, dx - 7 + i * 2, dy - 8 + (i % 2) * 15, 1, 2, '#5a5a22');
    // the reeds by the bank, where something small and brown is counting the bananas
    for (let i = 0; i < 9; i++) rect(c, 4 + i * 7, 62 + (i % 3) * 5, 2, 34 - (i % 3) * 5, i % 2 ? R.leaf[2] : R.leaf[0]);
    if (fx === 'hand') {
      const k = ease(fs / 600);
      rect(c, 60, 90, 4 + k * 8, 3, '#9a6b3f');
      rect(c, 62 + k * 8, 88, 3, 3, '#9a6b3f');
    }
    if (fx === 'banana' && fs < 1600) {
      // Mr Jo swings out, takes exactly one banana, and is back in the reeds
      const ph = Math.sin((fs / 1600) * Math.PI);
      monkey(c, 40 + ph * 124, 92 + ph * 16, t);
    }
    rect(c, 161, y + 3, 18, 2, '#7a5313');
    for (let i = 0; i < 6; i++) disc(c, 184 + (i % 3) * 7, y - Math.floor(i / 3) * 5, 3, '#5a2a4a'); // mangosteens
    if (fx === 'mangoes') for (let i = 0; i < 12; i++) disc(c, 40 + i * 20, 150 + Math.sin(i + fs / 200) * 4, 4, '#f2c14e');
    if (fx === 'extra') oval(c, 180 + ease(fs / 700) * 30, y - 20 + ease(fs / 700) * 14, 2, 6, '#f6dd7a');
    void since;
  },

  /** Uncle Khiao's green tuk-tuk: a garland on the mirror, and a clock that jumps an hour for every "five minutes". */
  tuktuk(c, t, since, fx, fs, st) {
    const rush = st.seen.has('rush');
    sky(c, rush ? '#f2a96a' : '#9fd3ef', '#fdebc0', 70);
    rect(c, 0, 70, W, 20, '#cdbb97');
    cobbles(c, 90, 90);
    // the stand's sign, hung between two posts
    for (const x of [126, 214]) rect(c, x, 24, 3, 66, '#6e4024');
    board(c, st.signs, 132, 20, 80, 13, 'ท่าตุ๊กตุ๊ก · Tuk-tuks');
    // the rush: tuk-tuks streaming past behind
    if (rush) for (let i = 0; i < 6; i++) c.drawImage(regionSprite(i % 2 ? 'ride_tuktuk' : 'tuktuk_green'), Math.round(wrap(i * 70 + t / 8, W + 80) - 60), 56 + (i % 2) * 6);
    // Uncle Khiao in the driver's seat, then his tuk-tuk around him
    person(c, { skin: 3, hair: 0, hairColor: 7, outfit: 1, style: 0, brows: 1 }, 166, 92);
    c.drawImage(regionSprite('tuktuk_green'), 0, 0, 36, 28, 106, 80, 108, 84);
    // the garland on the mirror and the fairy lights
    for (let i = 0; i < 5; i++) disc(c, 202 + i * 2, 96 + i * 3, 2, i % 2 ? '#ffffff' : '#f2c14e');
    for (let i = 0; i < 12; i++) if ((i + Math.floor(t / 300)) % 3) rect(c, 110 + i * 8, 86, 2, 2, ['#e05a3a', '#4f84c4', '#f2c14e'][i % 3]);
    // the dashboard clock: it jumps an hour on "five minutes"
    // the tour starts at 2:00 ('two'); 'clockN' jumps from N to N+1; plain 'clock' jumps from wherever it is
    let at = st.seen.has('two') ? 2 : 4;
    for (const n of [2, 3, 4]) if (st.seen.has(`clock${n}`) && fx !== `clock${n}`) at = n + 1;
    const tick = /^clock(\d)?$/.exec(fx ?? '');
    const jump = tick ? Math.min(1, fs / 700) : 0;
    const hour = tick?.[1] ? Number(tick[1]) : at;
    const [kx, ky] = [108, 44];
    disc(c, kx, ky, 15, '#fbf3e0');
    disc(c, kx, ky, 13, '#ffffff');
    const ang = -Math.PI / 2 + (hour + jump) * (Math.PI / 6);
    c.strokeStyle = '#2a2a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(kx, ky);
    c.lineTo(kx + Math.cos(ang) * 7, ky + Math.sin(ang) * 7);
    c.moveTo(kx, ky);
    c.lineTo(kx + Math.cos(-Math.PI / 2 + jump * 2 * Math.PI) * 11, ky + Math.sin(-Math.PI / 2 + jump * 2 * Math.PI) * 11);
    c.stroke();
    if (fx === 'leaf') for (let i = 0; i < 10; i++) oval(c, wrap(i * 33 + fs / 6, W), 40 + ((i * 17 + fs / 20) % 60), 4, 2, R.leaf[2]);
    // Khao Tom, the boss of this street, lying in the road
    if (fx === 'dog') c.drawImage(townSprite('sleepdog'), 0, 0, 24, 12, 26, 146, 48, 24);
    // Phaya Naga, up out of the canal (in a tiny traffic police hat at rush hour)
    if (st.seen.has('naga')) {
      const path = (tt: number): [number, number] => [282 + Math.sin(tt / 1500) * 20, 150 + Math.sin(tt / 700) * 8];
      naga(c, t, path, H + 10, 0.7, { rise: fx === 'naga' ? fs / 1400 : 1 });
      if (rush) {
        const [hx, hy] = path(t);
        rect(c, hx - 6, hy - 16, 12, 5, '#24345a');
        rect(c, hx - 8, hy - 12, 16, 2, '#1a2440');
        rect(c, hx - 1, hy - 15, 2, 2, R.gold[2]);
      }
    }
    void since;
  },

  /** Market Street and the big temple by the river: a lost visitor with a selfie stick. */
  temple(c, t, _since, fx, fs) {
    lostTourist(c, t, fx, fs, false);
  },
  /** The same street on the Thai Gate: it's Barry who is lost, looking for Phlai Toon. */
  lostbarry(c, t, _since, fx, fs) {
    lostTourist(c, t, fx, fs, true);
  },

  /** The Seven: sliding glass doors, ding-dong, and Khao Tom across the doormat. */
  seven(c, t, since, fx, fs, st) {
    sky(c, '#9fd3ef', '#fdebc0', 60);
    rect(c, 0, 60, W, 30, '#cdbb97');
    c.drawImage(townSprite('shop_seven'), 0, 0, 64, 64, 108, 4, 104, 104);
    cobbles(c, 112, 68);
    // the doors sliding open and shut, as he twitches
    const open = Math.max(0, Math.sin(t / 700)) * 10;
    rect(c, 142 - open, 80, 18, 26, 'rgba(200,235,245,0.8)');
    rect(c, 160 + open, 80, 18, 26, 'rgba(200,235,245,0.8)');
    // Khao Tom: asleep belly-up on the mat, or up and away to Lek's bike (until he's back on the mat)
    const running = fx === 'dogup';
    const up = running ? ease(fs / 800) : st.seen.has('dogup') && !st.seen.has('mat') ? 1 : 0;
    const dog = townSprite('sleepdog');
    if (!up) c.drawImage(dog, 0, 0, 24, 12, 136, 104, 48, 24);
    else {
      const d = art.dog(running && up < 1 ? Math.floor(t / 120) % 2 : 0);
      if (d) c.drawImage(d, 0, 0, 14, 12, 150 + up * 110, 118 - Math.sin(up * Math.PI) * 30, 28, 24);
    }
    // the new fruit shelf by the door, priced in English (and Mr Jo, counting the bananas too)
    if (st.seen.has('fruit')) {
      rect(c, 34, 108, 66, 4, '#8a5a35');
      rect(c, 36, 112, 3, 18, '#6e4024');
      rect(c, 95, 112, 3, 18, '#6e4024');
      for (let i = 0; i < 5; i++) disc(c, 40 + i * 5, 104, 3, '#d8352a'); // apples
      for (let i = 0; i < 3; i++) disc(c, 66 + i * 5, 104, 3, '#f2c14e'); // mangoes
      const bananas = st.seen.has('banana') && !(fx === 'banana' && fs < 800) ? 3 : 4;
      for (let i = 0; i < bananas; i++) oval(c, 86 + i * 3, 102, 1, 5, '#f6dd7a');
    }
    if (fx === 'hand') {
      // a small brown hand, reaching up from behind the shelf
      const k = ease(fs / 600);
      rect(c, 82, 112 - k * 14, 3, 6 + k * 14, '#7a5232');
      rect(c, 80, 110 - k * 14, 7, 4, '#7a5232');
    }
    if (fx === 'banana' && fs < 1600) {
      const ph = Math.sin((fs / 1600) * Math.PI);
      monkey(c, 108 - ph * 16, 120 - ph * 22, t);
    }
    if (fx === 'extra') oval(c, 90 + ease(fs / 700) * 40, 102 + ease(fs / 700) * 26, 1, 5, '#f6dd7a');
    if (fx === 'offended') {
      rect(c, 176, 104, 3, 7, '#ffffff');
      rect(c, 176, 113, 3, 2, '#ffffff');
    }
    // Lek at the motorbike-taxi stand, in his orange vest
    person(c, LOOKS.lek, 262, 66);
    rect(c, 250, 106, 40, 9, '#c9483b');
    rect(c, 246, 112, 48, 4, '#3a3a3a');
    disc(c, 254, 118, 5, '#1c1c1c');
    disc(c, 286, 118, 5, '#1c1c1c');
    if (fx === 'buns') for (let i = 0; i < 12; i++) disc(c, 40 + (i % 6) * 10, 140 - Math.floor(i / 6) * 8, 4, '#fbf3e0');
    if (fx === 'bags') for (let i = 0; i < 3; i++) rect(c, 40 + i * 14, 132, 10, 14, '#ffffff');
    void since;
  },
  // ---------- Level 3 · The Old Temple in the Jungle (always dusk or night) ----------

  /** The vine gate at dusk: Phaya Naga "inspecting" a gate post much thinner than he is. */
  vinegate(c, t, since, fx, fs, st) {
    sky(c, '#3b2e5a', '#e8825a', 110);
    backTrees(c, 26);
    jungleFloor(c, 124);
    rect(c, 132, 124, 56, H - 124, '#7a5a3c'); // the path in
    // lanterns up the path: they light one by one when the ghosts laugh
    const lit = fx === 'lanterns' ? Math.floor(fs / 260) : st.seen.has('lanterns') ? 4 : 0;
    [[40, 112], [96, 118], [224, 118], [280, 112]].forEach(([x, y], i) => {
      if (i < lit) glow(c, x + 7, y + 10, 16, 'rgba(255,200,120,0.35)');
      jsp(c, 'jlantern', x, y - 32);
    });
    jsp(c, 'junglegate', 107, 16, 2.4);
    // Phaya Naga, coiled behind the left post (not hidden at all); the 'coil' wraps him round it twice
    const path = (tt: number): [number, number] => [92 + Math.sin(tt / 1500) * 26, 146 + Math.sin(tt / 700) * 9];
    naga(c, t, path, H + 10, 0.8);
    if (fx === 'coil') for (let k = 0; k < 2; k++) oval(c, 118, 96 + k * 18, 12, 4, '#2f8f4e');
    if (fx === 'moth') {
      // a very big moth lands on his nose
      const [hx, hy] = path(t);
      const k = ease(fs / 900);
      const mx = 40 + (hx + 10 - 40) * k;
      const my = 30 + (hy - 8 - 30) * k;
      const flap = Math.floor(t / 90) % 2 ? 4 : 2;
      oval(c, mx - 4, my, flap, 3, '#c9b48a');
      oval(c, mx + 4, my, flap, 3, '#c9b48a');
      rect(c, mx - 1, my - 2, 2, 5, '#5a4632');
    }
    fireflies(c, t);
    void since;
  },

  /** The durian tree at dusk: Grandpa Ghost Mak and Granny Ghost Phlu, back to back. */
  durian(c, t, since, fx, fs, st) {
    sky(c, '#2c2650', '#c86a5a', 100);
    backTrees(c, 30);
    jungleFloor(c, 120);
    jsp(c, 'durian_tree', 108, 10, 2);
    // the one durian, hanging very low between them, like a bomb (until Mr Jo takes it)
    const gone = fx === 'steal' ? ease(fs / 900) : 0;
    const swing = Math.sin(t / 700) * 3;
    if (!st.seen.has('steal') || (fx === 'steal' && fs < 2600)) {
      const dx = 160 + swing + gone * 170;
      const dy = 92 - gone * 80;
      if (!gone) rect(c, 160, 62, 1, 26, '#5a4632');
      oval(c, dx, dy, 7, 9, '#8a8a3a');
      for (let i = 0; i < 6; i++) rect(c, dx - 7 + i * 3, dy - 8 + (i % 2) * 14, 1, 2, '#5a5a22');
      if (gone) monkey(c, dx + 10, dy - 14, t);
    }
    // two stone seats; back to back, or side by side once they agree
    const side = st.done('together', fx, fs, 900);
    jsp(c, 'stoneseat', 88 + side * 40, 132, 2);
    jsp(c, 'stoneseat', 204 - side * 40, 132, 2);
    ghost(c, LOOKS.mak, 88 + side * 40, 92, t, side > 0.5 ? 0 : 1);
    ghost(c, LOOKS.phlu, 204 - side * 40, 92, t, side > 0.5 ? 0 : 2);
    if (fx === 'dark') rect(c, 0, 0, W, H, `rgba(6,6,20,${0.6 * ease(fs / 300)})`);
    else fireflies(c, t);
    void since;
  },

  /** Ghost Story Night: a ring of candles, two aunties on a log, ghosts with scorecards. */
  candles(c, t, since, fx, fs, st) {
    sky(c, '#0f1430', '#2a2350', 110);
    stars(c, t);
    backTrees(c, 20, 0.6);
    jungleFloor(c, 104);
    oval(c, 160, 134, 140, 34, '#5e4630'); // the clearing
    // the audience at the back: ghosts holding scorecards (they duck when the story gets scary)
    const duck = fx === 'dive' ? (fs < 2600 ? ease(fs / 250) : 1 - ease((fs - 2600) / 600)) : 0;
    [60, 112, 164, 216, 268].forEach((x, i) => {
      const y = 58 + duck * 40 + Math.sin(t / 600 + i) * 2;
      c.globalAlpha = 0.75;
      oval(c, x, y + 8, 10, 12, '#e8eef8');
      rect(c, x - 10, y + 8, 20, 12, '#e8eef8');
      rect(c, x - 4, y + 4, 2, 3, '#2a2350');
      rect(c, x + 2, y + 4, 2, 3, '#2a2350');
      c.globalAlpha = 1;
      if (st.seen.has('scores') && i < 4) board(c, st.signs, x - 9, y - 16, 18, 12, i === 3 ? '9' : '10');
    });
    // the candle ring
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const x = 160 + Math.cos(a) * 118;
      const y = 134 + Math.sin(a) * 26;
      glow(c, x, y - 12, 10, 'rgba(255,190,110,0.25)');
      jsp(c, 'candle', x - 8, y - 26, 2);
    }
    // the front log: Auntie Jum and Auntie Taew under one blanket
    jsp(c, 'logseat', 60, 140, 2);
    ghost(c, LOOKS.jum, 66, 104 + duck * 30, t);
    ghost(c, LOOKS.taew, 94, 104 + duck * 30, t);
    rect(c, 64, 136 + duck * 30, 60, 10, '#8e6cc0');
    jsp(c, 'logseat', 196, 140, 2);
    if (fx === 'dive' && fs < 1400) {
      // Auntie Taew's tea, flying
      const k = fs / 1400;
      rect(c, 110 + k * 60, 120 - Math.sin(k * Math.PI) * 70, 5, 4, '#fbf3e0');
    }
    if (fx === 'rhino') {
      const x = -60 + ease(fs / 2200) * 420;
      oval(c, x, 150, 22, 11, '#8a8f96');
      oval(c, x + 20, 146, 9, 7, '#8a8f96');
      rect(c, x + 27, 136, 2, 8, '#e8e2d4');
    }
    if (fx === 'light') glow(c, 160, 120, 40 + Math.sin(t / 200) * 4, 'rgba(255,240,170,0.55)');
    fireflies(c, t, 10);
    void since;
  },

  /** Nang Tani's banana grove: one old tree tied with three-coloured cloth, and someone shy behind it. */
  banana(c, t, since, fx, fs, st) {
    sky(c, '#3b2e5a', '#e89a6a', 100);
    backTrees(c, 28);
    jungleFloor(c, 118);
    const shake = fx === 'laugh' && fs < 2400 ? Math.sin(fs / 60) * 2 : 0;
    [[10, 60], [60, 52], [236, 56], [278, 64]].forEach(([x, y]) => c.drawImage(art.banana(), Math.round(x + shake), y, 54, 69));
    // Nang Tani: hiding behind her tree and peeking out, until she steps out ('step'), one step
    const out = st.done('step', fx, fs, 600);
    const fade = fx === 'vanish' ? 1 - ease(fs / 700) : 1;
    const tx = out ? 170 + out * 18 : Math.sin(t / 900) > 0.2 ? 170 : 159;
    if (!out) ghost(c, LOOKS.tani, tx, 92, t, 0, 0.8);
    jsp(c, 'banana_ribbon', 108 + shake, 8, 2.8);
    // the bunches: green, until she blushes and every one goes ripe
    const ripe = Math.max(st.done('blush', fx, fs, 600), st.done('laugh', fx, fs, 600));
    for (const [x, y] of [[40, 96], [88, 92], [262, 94], [302, 100], [150, 86]]) for (let k = 0; k < 4; k++) oval(c, x + (k % 2) * 4 + shake, y + Math.floor(k / 2) * 4, 3, 2, ripe > 0.5 ? '#f2cf4a' : '#8fbf4a');
    // once she's out, in front of her tree (or gone, if you ask about bathing)
    if (out && fade > 0) {
      ghost(c, LOOKS.tani, tx, 92, t, 0, 0.8 * fade);
      if (st.seen.has('blush')) {
        rect(c, tx + 8, 114, 3, 2, '#f08aa0');
        rect(c, tx + 19, 114, 3, 2, '#f08aa0');
      }
    }
    fireflies(c, t);
    void since;
  },

  /** The great banyan, older than the temple: Lord Percy, sighing at one sheet of paper. */
  banyan(c, t, since, fx, fs, st) {
    sky(c, '#2c2650', '#d27a5c', 100);
    backTrees(c, 30, 0.7);
    jungleFloor(c, 122);
    jsp(c, 'banyan', 20, 4, 2);
    if (fx === 'laugh' && fs < 3000) for (let i = 0; i < 8; i++) oval(c, 40 + i * 28 + Math.sin(fs / 200 + i) * 6, 20 + ((fs / 12 + i * 20) % 120), 3, 2, R.leaf[2]);
    // Lord Percy on a root: a long coat, a white wig, a monocle and his poem
    ghost(c, LOOKS.percy, 196, 92, t, 1, 0.8);
    rect(c, 204, 104, 2, 2, '#fff6d8'); // the monocle's glint
    const shine = st.seen.has('blush') || st.seen.has('laugh');
    if (shine) glow(c, 196, 126, 12 + Math.sin(t / 180) * 2, 'rgba(255,240,170,0.5)');
    rect(c, 190, 120, 10, 12, '#fbf3e0');
    for (let k = 0; k < 4; k++) rect(c, 192, 123 + k * 2, 6, 1, '#9a8f7a');
    if (shine) {
      rect(c, 203, 106, 3, 2, '#f08aa0');
      rect(c, 213, 106, 3, 2, '#f08aa0');
    }
    fireflies(c, t);
    void since;
  },

  /** The old temple's front gate: Big Yak (green, very formal) and Little Yak (red, very casual). */
  giants(c, t, since, fx, fs, st) {
    sky(c, '#1d1a3c', '#7a4a6a', 110);
    stars(c, t);
    jsp(c, 'chedi', 122, 6, 1);
    for (let x = -10; x < W; x += 64) jsp(c, 'ruinwall', x, 70, 2);
    jungleFloor(c, 126);
    rect(c, 120, 100, 80, H - 100, '#9a9488'); // the walkway
    // the gate between them: shut, or opening with warm light inside
    const open = st.done('open', fx, fs, 1400);
    rect(c, 128, 54, 64, 72, '#8a4a32'); // the old brick arch
    rect(c, 124, 50, 72, 6, '#a65a3a');
    rect(c, 140, 42, 40, 9, '#a65a3a');
    rect(c, 157, 34, 6, 9, R.gold[2]);
    rect(c, 136, 62, 48, 64, '#e8c27a'); // warm light inside
    if (open) glow(c, 160, 100, 34 * open, 'rgba(255,214,140,0.6)');
    // the two teak doors, sliding open
    for (const side of [-1, 1]) {
      const x = side < 0 ? 136 - open * 22 : 160 + open * 22;
      rect(c, x, 62, 24, 64, '#5a3a22');
      rect(c, x + 2, 64, 20, 60, '#6e4a2c');
      for (let k = 0; k < 3; k++) rect(c, x + (side < 0 ? 19 : 3), 74 + k * 18, 2, 2, R.gold[2]);
    }
    rect(c, 120, 62, 16, 64, '#8a4a32'); // the arch hides the open doors
    rect(c, 184, 62, 16, 64, '#8a4a32');
    // the giants (they step aside once the gate opens)
    const faint = fx === 'faint' ? ease(fs / 500) : 0;
    c.save();
    c.translate(36 - open * 30 + 44, 172);
    c.rotate(-faint * 1.4);
    jsp(c, 'giant_big', -44, -128, 2);
    c.restore();
    jsp(c, 'giant_small', 222 + open * 30, 84, 2);
    // their clubs, crossed over the way
    // their clubs: crossed over the way, until Big Yak raises his and Little Yak drops his
    const dropped = st.seen.has('drop');
    if (!open) {
      c.strokeStyle = '#6a4424';
      c.lineWidth = 4;
      c.beginPath();
      if (st.seen.has('club')) {
        c.moveTo(110, 86);
        c.lineTo(116, 34);
      } else {
        c.moveTo(116, 70);
        c.lineTo(206, 120);
      }
      if (!dropped) {
        c.moveTo(224, 86);
        c.lineTo(124, 128);
      }
      c.stroke();
      c.lineWidth = 1;
    }
    if (dropped && !open) {
      // Little Yak's club, dropped right on Big Yak's foot, and one stone tear
      const k = fx === 'drop' ? ease(fs / 500) : 1;
      rect(c, 200 - k * 100, 96 + k * 64, 30, 6, '#6a4424');
      const tear = fx === 'drop' ? (fs - 800) / 60 : 16;
      if (tear > 0) rect(c, 96, 52 + Math.min(16, tear), 2, 3, '#bfe4f2');
    }
    if (fx === 'sleep') for (let i = 0; i < 3; i++) zz(c, 258 + i * 10, 74 - i * 10 - ((fs / 40) % 10), 3 + i);
    if (fx === 'faint' && fs > 500 && fs < 1600) {
      // the ground shakes; coconuts fall in the next village
      c.translate(Math.sin(fs / 25) * 2, 0);
      for (let i = 0; i < 3; i++) disc(c, 290 + i * 9, ((fs - 500) / 4 + i * 20) % 180, 3, '#6b4a24');
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    fireflies(c, t, 8);
    void since;
  },

  /** Midnight at the bell tower: every ghost in the jungle, a candle each, and the old bell. */
  bell(c, t, since, fx, fs, st) {
    sky(c, '#0b0f26', '#241c46', 120);
    stars(c, t);
    disc(c, 270, 30, 12, '#f4efd6');
    backTrees(c, 36, 0.5);
    rect(c, 0, 126, W, H - 126, '#6e6a60');
    for (let i = 0; i < 30; i++) rect(c, (i * 47) % W, 128 + ((i * 29) % 50), 14, 6, i % 2 ? '#7e7a6e' : '#5e5a52');
    // the temple pond (the span rises out of it), bottom right
    oval(c, 262, 166, 70, 16, '#1d3a5c');
    const span = st.done('span', fx, fs, 1600);
    if (span > 0) {
      rect(c, 214, 160 - span * 38, 96, 6, R.gold[2]);
      for (let i = 0; i < 3; i++) oval(c, 228 + i * 30, 160 - span * 38 + 7, 6, 2, R.leaf[2]);
    }
    // the bell tower; the bell swings and rings
    jsp(c, 'belltower', 120, 2, 2);
    const ring = st.seen.has('ring') || st.seen.has('span');
    if (ring) {
      const k = (fs % 1400) / 1400;
      c.strokeStyle = `rgba(255,226,150,${1 - k})`;
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(160, 56, 10 + k * 90, 6 + k * 50, 0, 0, Math.PI * 2);
      c.stroke();
    }
    // the ghosts round the tower, each with a candle
    const who = [LOOKS.jum, LOOKS.taew, LOOKS.tani, LOOKS.mak, LOOKS.phlu, LOOKS.percy];
    [6, 44, 82, 204, 242, 280].forEach((x, i) => {
      ghost(c, who[i], x, 96, t, 0, 0.7);
      flame(c, x + 26, 120, 5, t + i * 200, 0);
    });
    // Phaya Naga, quietly coiled at the foot of the tower
    naga(c, t, (tt) => [160 + Math.sin(tt / 1700) * 22, 160 + Math.sin(tt / 900) * 4], H + 10, 0.7, { blink: !ring && since < 1500 });
    fireflies(c, t, 8);
  },
};
