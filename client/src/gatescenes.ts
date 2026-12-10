// The pictures of the main story (Two Gates): every setting in the script drawn as a small
// animated scene behind the story box, the way the arrival is told. Each story line picks a
// picture (gatesdata.ts PICS) and can start a moment in it (an "fx": Phaya Naga rising,
// the land cracking, a duck popping out of the wok, Khao Tom springing up…).
//
// Everything is drawn in code on a 320 x 180 canvas, in the game's pixel style, and scaled
// up crisply by CSS (.arr-canvas).

import type { Look } from '../../shared/protocol';
import { drawChar, birdDataUrl, petCanvas } from './art';
import { boat, lantern, stallCounter, house, cloud, temple, R } from './pixelkit';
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
  | 'temple';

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

function flower(c: C, x: number, y: number, kind: number, open: number) {
  rect(c, x, y, 1, 12, R.leaf[0]);
  const cols = ['#f2c14e', '#e8834a', '#d65d8b', '#8e6cc0', '#4f86c6'];
  const r = 1 + Math.round(open * 4);
  const lift = [0, 4, -2, -5, -3][kind] * open; // each tone blooms its own way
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
  }
  play(fx: string) {
    this.fx = fx;
    this.fxAt = performance.now();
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

const SCENES: Record<Pic, Scene> = {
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
  bridge(c, t, since, fx, fs) {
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
    const span = fx === 'span' ? ease(fs / 1200) : 0;
    if (span > 0) rect(c, 110, 112 + (1 - span) * 40, 100, 6, R.gold[2]);
    // Phaya Naga, coiled in the gap; his eye opens when the bell rings
    const awake = fx === 'thunder' || fx === 'span' || since > 1200;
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
  plaza(c, t, since, fx, fs) {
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
    elephant(c, 220, 110, fx === 'wai' ? 1 : 0);
    if (fx === 'cloud') {
      c.drawImage(art.cloud(3), 212, 70);
      for (let i = 0; i < 6; i++) rect(c, 222 + i * 7, 96 + ((t / 8 + i * 9) % 14), 1, 3, R.water[2]);
    }
    void since;
  },

  /** Uncle Som's flower beds: five kinds of flowers, one for each tone; Khao Tom asleep. */
  garden(c, t, since, fx, fs) {
    sky(c, '#a9dcf2', '#fdf0c8', 70);
    grass(c, 70);
    rect(c, 20, 96, 280, 50, '#6b4a2e');
    const bloom = fx === 'bloom' || fx === 'all' ? ease(fs / 700) : 0.15;
    for (let k = 0; k < 5; k++)
      for (let i = 0; i < 5; i++) flower(c, 38 + k * 56 + i * 9, 104 + (i % 2) * 14, k, fx === 'all' ? bloom : k === 4 && fx === 'bloom' ? bloom : 0.2 + (Math.sin(t / 600 + k) + 1) * 0.05);
    person(c, LOOKS.som, 270, 54);
    // Khao Tom asleep among the dog flowers
    const d = art.dog(0);
    if (d) c.drawImage(d, 0, 0, 14, 12, 250, 132, 28, 24);
    if (Math.floor(t / 900) % 2) rect(c, 278, 128, 3, 1, '#ffffff');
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
    if (fx === 'hat') rect(c, 150 + rip, 70 + ease(fs / 500) * 10, 20, 6, '#e8cf8f');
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
  postbox(c, t, since, fx, fs) {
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
  roses(c, t, since, fx, fs) {
    sky(c, '#a9d6f2', '#fdf0c8', 70);
    water(c, 70, t, false, 30);
    bigBoat(c, 190, 58);
    grass(c, 100);
    const bloom = fx === 'bloom' ? ease(fs / 700) : 0.3;
    for (let i = 0; i < 7; i++) {
      oval(c, 30 + i * 40, 140, 14, 10, R.leaf[0]);
      for (let k = 0; k < 3; k++) disc(c, 22 + i * 40 + k * 8, 134 + (k % 2) * 6, 1 + Math.round(bloom * 3), ['#d65d8b', '#e05a3a', '#f4a6c0'][k]);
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
  boats(c, t, since, fx, fs) {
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
    if (fx === 'naga')
      naga(c, t, (tt) => {
        const x = 290 + Math.sin(tt / 1800) * 18;
        return [x, 86 + Math.sin(x / 9) * 8];
      }, 92, 0.9, { rise: fs / 1400 });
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
    if (fx === 'leg') rect(c, 150 + ease(fs / 500) * 20, 136, 8, 24, '#4a8a3f');
    if (fx === 'thunder') lightning(c, fs, 0);
    void since;
  },

  /** Yai Bua's grill: smoke, skewers, and her family photos pinned along the awning. */
  grill(c, t, since, fx, fs) {
    sky(c, '#9fd3ef', '#fdebc0', 70);
    grass(c, 70, 30);
    cobbles(c, 100, 80);
    // the awning, and the photos pinned under it
    rect(c, 96, 14, 128, 8, '#c9483b');
    rect(c, 96, 22, 128, 2, '#7a2a22');
    for (const x of [98, 220]) rect(c, x, 22, 3, 86, '#6e4024');
    for (let i = 0; i < 4; i++) {
      const x = 112 + i * 26;
      rect(c, x - 1, 26, 20, 22, '#dcae3a');
      rect(c, x + 1, 28, 16, 18, ['#e6d8bc', '#c9e0f0', '#f6d2b0', '#e6d8bc'][i]);
      disc(c, x + 9, 35, 3, R.skin[2]);
      rect(c, x + 5, 40, 8, 6, ['#c9483b', '#4f84c4', '#4a8a3f', '#7f4592'][i]);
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
    if (fx === 'thunder') lightning(c, fs, 0);
    if (fx === 'clap') for (let i = 0; i < 8; i++) if (Math.floor(fs / 150 + i) % 2) rect(c, 96 + i * 18, 150 + (i % 2) * 8, 4, 4, '#ffffff');
    void since;
  },

  /** Auntie Ghost Taew's tea boat: oil portraits in gold frames, and the people in them still move. */
  portraits(c, t, since, fx, fs) {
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
    if (fx === 'paint') {
      const k = ease(fs / 900);
      rect(c, 182, 92, 24, 30, `rgba(220,174,58,${k})`);
      rect(c, 185, 95, 18, 24, `rgba(251,243,224,${k})`);
      disc(c, 194, 104, 4, `rgba(232,180,138,${k})`);
    }
    void since;
  },

  /** Auntie Lamai's fruit boat on the canal: mangoes, bananas and mangosteens. */
  fruit(c, t, since, fx, fs) {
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
    for (let i = 0; i < 4; i++) oval(c, 163 + i * 4, y - 2, 2, 6, '#f6dd7a'); // a hand of bananas
    rect(c, 161, y + 3, 18, 2, '#7a5313');
    for (let i = 0; i < 6; i++) disc(c, 184 + (i % 3) * 7, y - Math.floor(i / 3) * 5, 3, '#5a2a4a'); // mangosteens
    if (fx === 'mangoes') for (let i = 0; i < 12; i++) disc(c, 40 + i * 20, 150 + Math.sin(i + fs / 200) * 4, 4, '#f2c14e');
    if (fx === 'extra') oval(c, 180 + ease(fs / 700) * 30, y - 20 + ease(fs / 700) * 14, 2, 6, '#f6dd7a');
    void since;
  },

  /** Uncle Khiao's green tuk-tuk: a garland on the mirror, and a clock that jumps an hour for every "five minutes". */
  tuktuk(c, t, since, fx, fs, st) {
    sky(c, fx === 'rush' ? '#f2a96a' : '#9fd3ef', '#fdebc0', 70);
    rect(c, 0, 70, W, 20, '#cdbb97');
    cobbles(c, 90, 90);
    // the stand's sign, hung between two posts
    for (const x of [126, 214]) rect(c, x, 24, 3, 66, '#6e4024');
    board(c, st.signs, 132, 20, 80, 13, 'ท่าตุ๊กตุ๊ก · Tuk-tuks');
    // the rush: tuk-tuks streaming past behind
    if (fx === 'rush') for (let i = 0; i < 6; i++) c.drawImage(regionSprite(i % 2 ? 'ride_tuktuk' : 'tuktuk_green'), Math.round(wrap(i * 70 + t / 8, W + 80) - 60), 56 + (i % 2) * 6);
    // Uncle Khiao in the driver's seat, then his tuk-tuk around him
    person(c, { skin: 3, hair: 0, hairColor: 7, outfit: 1, style: 0, brows: 1 }, 166, 92);
    c.drawImage(regionSprite('tuktuk_green'), 0, 0, 36, 28, 106, 80, 108, 84);
    // the garland on the mirror and the fairy lights
    for (let i = 0; i < 5; i++) disc(c, 202 + i * 2, 96 + i * 3, 2, i % 2 ? '#ffffff' : '#f2c14e');
    for (let i = 0; i < 12; i++) if ((i + Math.floor(t / 300)) % 3) rect(c, 110 + i * 8, 86, 2, 2, ['#e05a3a', '#4f84c4', '#f2c14e'][i % 3]);
    // the dashboard clock: it jumps an hour on "five minutes"
    // 'clock2' jumps from 2 to 3 o'clock (the story's first "five minutes"), plain 'clock' from 4 to 5
    const tick = /^clock(\d)?$/.exec(fx ?? '');
    const jump = tick ? Math.min(1, fs / 700) : 0;
    const hour = tick?.[1] ? Number(tick[1]) : 4;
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
    void since;
  },

  /** Market Street and the big temple by the river: a lost visitor with a selfie stick. */
  temple(c, t, since, fx, fs) {
    sky(c, '#9fd3ef', '#fdebc0', 80);
    water(c, 80, t, false, 14);
    c.drawImage(art.temple(), 0, 0, 72, 58, 176, 6, 108, 87);
    cobbles(c, 94, 86);
    c.drawImage(townSprite('shop_seven'), 0, 0, 64, 64, 30, 14, 84, 84);
    // the visitor turning in circles, and her selfie stick
    const turn = Math.floor(t / 600) % 2;
    person(c, { skin: 1, hair: 1, hairColor: 1, outfit: 3, acc: 3 }, 130, 92, turn, Math.floor(t / 300) % 2);
    rect(c, turn ? 124 : 158, 70, 2, 30, '#3a3a3a');
    rect(c, turn ? 120 : 156, 66, 8, 6, '#1c1c1c');
    // Khao Tom, following in case she drops a snack
    const d = art.dog(Math.floor(t / 300) % 2);
    if (d) c.drawImage(d, 0, 0, 14, 12, 170, 140, 28, 24);
    if (fx === 'photo' && fs < 400) rect(c, 0, 0, W, H, `rgba(255,255,255,${1 - fs / 400})`);
    if (fx === 'photo' && fs >= 400) {
      // the peace sign from the canal
      rect(c, 212, 84, 2, 8, '#3a8a5a');
      rect(c, 217, 84, 2, 8, '#3a8a5a');
    }
    void since;
  },

  /** The Seven: sliding glass doors, ding-dong, and Khao Tom across the doormat. */
  seven(c, t, since, fx, fs) {
    sky(c, '#9fd3ef', '#fdebc0', 60);
    rect(c, 0, 60, W, 30, '#cdbb97');
    c.drawImage(townSprite('shop_seven'), 0, 0, 64, 64, 108, 4, 104, 104);
    cobbles(c, 112, 68);
    // the doors sliding open and shut, as he twitches
    const open = Math.max(0, Math.sin(t / 700)) * 10;
    rect(c, 142 - open, 80, 18, 26, 'rgba(200,235,245,0.8)');
    rect(c, 160 + open, 80, 18, 26, 'rgba(200,235,245,0.8)');
    // Khao Tom: asleep belly-up on the mat, or up and away to Lek's bike
    const up = fx === 'dogup' ? ease(fs / 800) : 0;
    const dog = townSprite('sleepdog');
    if (!up) c.drawImage(dog, 0, 0, 24, 12, 136, 104, 48, 24);
    else {
      const d = art.dog(Math.floor(t / 120) % 2);
      if (d) c.drawImage(d, 0, 0, 14, 12, 150 + up * 110, 118 - Math.sin(up * Math.PI) * 30, 28, 24);
    }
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
};
