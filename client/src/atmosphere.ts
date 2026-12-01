// Day and night. Everyone shares the same sky, because the time of day is
// worked out from the real clock: one full day in Muang Phasa = 40 minutes.

import Phaser from 'phaser';
import { ROOMS, type World } from './map';

export const DAY_MINUTES = 40;

/** 0..1 through the town's day (0 = dawn). */
export function dayPhase(now = Date.now()) {
  return (now / 60000 / DAY_MINUTES) % 1;
}

interface Key {
  t: number;
  color: number;
  alpha: number;
  night: number;
}
// Tint keyframes (the screen is multiplied by `color`, with strength `alpha`)
const KEYS: Key[] = [
  { t: 0.0, color: 0xffb88c, alpha: 0.3, night: 0.4 }, // dawn
  { t: 0.08, color: 0xffffff, alpha: 0, night: 0 }, // day
  { t: 0.5, color: 0xffffff, alpha: 0, night: 0 },
  { t: 0.58, color: 0xff9a5c, alpha: 0.38, night: 0.3 }, // sunset
  { t: 0.66, color: 0x9a70c0, alpha: 0.5, night: 0.8 }, // dusk
  { t: 0.72, color: 0x1e2a7a, alpha: 0.7, night: 1 }, // night
  { t: 0.92, color: 0x1e2a7a, alpha: 0.7, night: 1 },
  { t: 1.0, color: 0xffb88c, alpha: 0.3, night: 0.4 }, // back to dawn
];

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
function mix(c1: number, c2: number, f: number) {
  const r = lerp((c1 >> 16) & 255, (c2 >> 16) & 255, f);
  const g = lerp((c1 >> 8) & 255, (c2 >> 8) & 255, f);
  const b = lerp(c1 & 255, c2 & 255, f);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

export function skyAt(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1].t <= p) i++;
  const a = KEYS[i],
    b = KEYS[i + 1];
  const f = (p - a.t) / (b.t - a.t || 1);
  const night = lerp(a.night, b.night, f);
  const icon = p < 0.06 ? '🌅' : p < 0.54 ? '☀️' : p < 0.66 ? '🌇' : '🌙';
  return { color: mix(a.color, b.color, f), alpha: lerp(a.alpha, b.alpha, f), night, icon };
}

export class Atmosphere {
  private overlay: Phaser.GameObjects.Rectangle;
  private glows: { img: Phaser.GameObjects.Image; base: number; phase: number }[] = [];
  private flies: Phaser.GameObjects.Image[] = [];
  /** Set to a number 0..1 to freeze the time of day (testing / "always day"). */
  override: number | null = null;
  night = 0;
  icon = '☀️';

  constructor(
    private scene: Phaser.Scene,
    world: World,
    mapW: number,
    mapH: number,
  ) {
    this.overlay = scene.add
      .rectangle(0, 0, mapW, mapH, 0xffffff, 0)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setDepth(90000);


    // Warm light from every house window and door lantern
    for (const r of ROOMS) {
      if (r.mode !== 'room') continue;
      const left = r.door.x - 28;
      const top = r.door.y - 10 - 64; // the house stands just above its door
      for (const [x, y, s] of [
        [left + 14, top + 40, 0.5],
        [left + 42, top + 40, 0.5],
        [left + 39, top + 41, 0.6],
      ])
        this.addGlow(x, y, s, 0.15);
    }
    void world;

    // Fireflies in the garden, by the canal and around the plaza
    const areas = [
      [2 * 16, 2 * 16, 15 * 16, 9 * 16], // garden
      [2 * 16, 30 * 16, 48 * 16, 3 * 16], // canal bank
      [17 * 16, 22 * 16, 18 * 16, 6 * 16], // south of the plaza
    ];
    for (let i = 0; i < 36; i++) {
      const [ax, ay, aw, ah] = areas[i % areas.length];
      const x = ax + Math.random() * aw,
        y = ay + Math.random() * ah;
      const f = scene.add.image(x, y, 'glow').setScale(0.2).setTint(0xfff080).setBlendMode(Phaser.BlendModes.ADD).setDepth(95001).setAlpha(0);
      scene.tweens.add({
        targets: f,
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 24,
        duration: 3000 + Math.random() * 4000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      f.setData('phase', Math.random() * Math.PI * 2);
      this.flies.push(f);
    }
  }

  /** Register a glow (street lanterns etc.). `base` = brightness during the day. */
  addGlow(x: number, y: number, scale = 1, base = 0.35) {
    const img = this.scene.add.image(x, y, 'glow').setScale(scale).setBlendMode(Phaser.BlendModes.ADD).setDepth(95000);
    this.glows.push({ img, base, phase: Math.random() * 10 });
    return img;
  }

  update(time: number, indoors: boolean) {
    const p = this.override ?? dayPhase();
    const sky = skyAt(p);
    this.night = sky.night;
    this.icon = sky.icon;
    // Multiply the whole scene by a colour (white = no change).
    // Inside the houses the lamps are on, so night is much softer.
    const strength = sky.alpha * (indoors ? 0.3 : 1);
    this.overlay.setFillStyle(mix(0xffffff, sky.color, strength), 1);
    for (const g of this.glows) {
      const flicker = 0.88 + 0.12 * Math.sin(time / 650 + g.phase);
      g.img.setAlpha((g.base + (1 - g.base) * sky.night) * flicker);
    }
    for (const f of this.flies) {
      const tw = 0.5 + 0.5 * Math.sin(time / 400 + (f.getData('phase') as number));
      f.setAlpha(indoors ? 0 : Math.max(0, sky.night - 0.3) * 1.4 * tw);
    }
  }
}
