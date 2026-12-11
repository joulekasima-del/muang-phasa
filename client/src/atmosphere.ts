// Daylight. Sanuk Lands is always sunny for now (no night): a soft warm sun over the
// whole town, and a few cloud shadows drifting slowly across the ground, which makes
// the light feel natural instead of flat. Lantern glows stay off in daylight.
//
// The RPG finish (docs/style-study.md): slanting sun shafts, warm dust motes and a few
// frangipani petals drifting through the view, glints twinkling on the water, and a soft
// vignette at the screen edges. All of it is generated here; there are no image files.

import Phaser from 'phaser';
import type { World } from './map';
import { TILE, TS } from './art';

const SUN = 0xfff4e4; // the scene is multiplied by this: a gentle warm afternoon
const CLOUD = 0x7d8fb0; // cloud shadows: cool and faint

export class Atmosphere {
  private clouds: { img: Phaser.GameObjects.Image; speed: number }[] = [];
  private rays: { img: Phaser.GameObjects.Image; at: number }[] = [];
  private drift: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  /** Kept for the sound and UI (always day now). */
  night = 0;
  icon = '☀️';

  constructor(
    private scene: Phaser.Scene,
    world: World,
    private mapW: number,
    private mapH: number,
  ) {
    scene.add.rectangle(0, 0, mapW, mapH, SUN, 1).setOrigin(0, 0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(90000);
    for (let i = 0; i < 5; i++) {
      const img = scene.add
        .image(Math.random() * mapW, Math.random() * mapH, 'glow')
        .setScale(5 + Math.random() * 3, 3 + Math.random() * 1.5)
        .setTint(CLOUD)
        .setAlpha(0.16)
        .setBlendMode(Phaser.BlendModes.MULTIPLY)
        .setDepth(90001);
      this.clouds.push({ img, speed: 4 + Math.random() * 4 }); // px per second
    }
    makeTextures(scene);
    // sun shafts: tall soft beams slanting from the top of the view, breathing slowly
    for (const [i, at] of [0.18, 0.47, 0.8].entries()) {
      const img = scene.add.image(0, 0, 'ray').setOrigin(0.5, 0).setRotation(-0.42).setBlendMode(Phaser.BlendModes.ADD).setDepth(95500).setAlpha(0);
      scene.tweens.add({ targets: img, alpha: { from: 0.14, to: 0.3 }, duration: 5200 + i * 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: i * 900 });
      this.rays.push({ img, at });
    }
    // dust motes floating up in the sunlight, and now and then a petal falling
    const motes = scene.add.particles(0, 0, 'mote', {
      x: { min: 0, max: 1 },
      y: { min: 0, max: 1 },
      lifespan: 7000,
      speedX: { min: -5, max: 5 },
      speedY: { min: -12, max: -4 },
      alpha: { start: 0.75, end: 0, ease: 'Sine.in' },
      scale: { min: 0.5, max: 1 },
      tint: 0xfff0b8,
      blendMode: 'ADD',
      frequency: 260,
    });
    const petals = scene.add.particles(0, 0, 'petal', {
      x: { min: 0, max: 1 },
      y: 0,
      lifespan: 16000,
      speedX: { min: 6, max: 16 },
      speedY: { min: 10, max: 18 },
      rotate: { start: 0, end: 540 },
      alpha: { start: 1, end: 0.6 },
      frequency: 2600,
    });
    for (const e of [motes, petals]) this.drift.push(e.setDepth(95400));
    // glints on the water: small stars twinkling at random over the river and ponds
    const water: [number, number][] = [];
    world.ground.forEach((row, y) => row.forEach((t, x) => t === TILE.WATER && water.push([x, y])));
    Phaser.Utils.Array.Shuffle(water);
    for (const [x, y] of water.slice(0, Math.min(180, Math.ceil(water.length / 8)))) {
      const g = scene.add
        .image(x * TS + 2 + Math.random() * (TS - 4), y * TS + 2 + Math.random() * (TS - 4), 'glint')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(-4)
        .setAlpha(0);
      scene.tweens.add({ targets: g, alpha: 0.9, duration: 380, yoyo: true, repeat: -1, repeatDelay: 2500 + Math.random() * 5000, delay: Math.random() * 6000 });
    }
    // (the soft vignette at the screen edges is CSS: #game::after in style.css)
  }

  /** Level 3's jungle is always at dusk: a cool blue-violet over the whole region, warm
   *  lights that show (candles, lanterns), and fireflies drifting between the trees. */
  dusk(rect: { x: number; y: number; w: number; h: number }) {
    this.scene.add.rectangle(rect.x, rect.y, rect.w, rect.h, 0x8a86c8, 1).setOrigin(0, 0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(90002);
    const flies = this.scene.add.particles(0, 0, 'mote', {
      emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(rect.x + 16, rect.y + 16, rect.w - 32, rect.h - 32), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
      lifespan: { min: 3000, max: 6000 },
      speedX: { min: -8, max: 8 },
      speedY: { min: -8, max: 6 },
      alpha: { start: 0, end: 1, ease: (t: number) => Math.sin(t * Math.PI) },
      scale: { min: 0.6, max: 1.2 },
      tint: 0xe4ff8a,
      blendMode: 'ADD',
      frequency: 90,
      maxAliveParticles: 120,
    });
    flies.setDepth(95400);
  }
  /** Is (x, y) in a dusk area? Glows there are always on. */
  duskAt = (_x: number, _y: number) => false;

  /** A warm light spot. In daylight only markers (base ≥ 1) show, softly. */
  addGlow(x: number, y: number, scale = 1, base = 0.35) {
    return this.scene.add
      .image(x, y, 'glow')
      .setScale(scale)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(95000)
      .setAlpha(base >= 1 ? 0.45 : 0);
  }

  update(_time: number, indoors: boolean, dtMs = 16) {
    // the shafts and drifting things fill whatever the camera shows
    const v = this.scene.cameras.main.worldView;
    for (const r of this.rays) {
      r.img.setVisible(!indoors);
      r.img.setPosition(v.x + v.width * r.at, v.y - v.height * 0.1);
      r.img.setDisplaySize(Math.max(48, v.width * 0.22), v.height * 1.5);
    }
    for (const e of this.drift) {
      e.setVisible(!indoors);
      e.emitting = !indoors;
      e.setPosition(v.x, v.y);
      (e.ops.x as unknown as { end: number }).end = v.width;
      if (e.texture.key === 'mote') (e.ops.y as unknown as { end: number }).end = v.height;
    }
    for (const c of this.clouds) {
      c.img.setVisible(!indoors);
      c.img.x += (c.speed * dtMs) / 1000;
      c.img.y += (c.speed * 0.3 * dtMs) / 1000;
      const w = c.img.displayWidth;
      if (c.img.x - w / 2 > this.mapW) {
        c.img.x = -w / 2;
        c.img.y = Math.random() * this.mapH;
      }
      if (c.img.y - c.img.displayHeight / 2 > this.mapH) c.img.y = -c.img.displayHeight / 2;
    }
  }
}

/** The small textures the effects use, drawn once. */
function makeTextures(scene: Phaser.Scene) {
  const tex = scene.textures;
  if (!tex.exists('ray')) {
    const c = tex.createCanvas('ray', 32, 256)!;
    const x = c.getContext();
    const across = x.createLinearGradient(0, 0, 32, 0);
    across.addColorStop(0, 'rgba(255,240,200,0)');
    across.addColorStop(0.5, 'rgba(255,240,200,1)');
    across.addColorStop(1, 'rgba(255,240,200,0)');
    x.fillStyle = across;
    x.fillRect(0, 0, 32, 256);
    x.globalCompositeOperation = 'destination-in';
    const down = x.createLinearGradient(0, 0, 0, 256);
    down.addColorStop(0, 'rgba(0,0,0,1)');
    down.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = down;
    x.fillRect(0, 0, 32, 256);
    c.refresh();
  }
  const pixels = (key: string, rows: string[], colors: Record<string, string>) => {
    if (tex.exists(key)) return;
    const c = tex.createCanvas(key, rows[0].length, rows.length)!;
    const x = c.getContext();
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (colors[ch]) {
          x.fillStyle = colors[ch];
          x.fillRect(i, j, 1, 1);
        }
      }),
    );
    c.refresh();
  };
  pixels('mote', ['ww', 'ww'], { w: '#ffffff' });
  pixels('glint', ['.w.', 'www', '.w.'], { w: '#ffffff' });
  // a frangipani petal: cream with a yellow heart
  pixels('petal', ['.cc.', 'cyyc', '.cc.'], { c: '#fff8ea', y: '#f6d66a' });
}
