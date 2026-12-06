// Daylight. Sanuk Lands is always sunny for now (no night): a soft warm sun over the
// whole town, and a few cloud shadows drifting slowly across the ground, which makes
// the light feel natural instead of flat. Lantern glows stay off in daylight.

import Phaser from 'phaser';
import type { World } from './map';

const SUN = 0xfff4e4; // the scene is multiplied by this: a gentle warm afternoon
const CLOUD = 0x7d8fb0; // cloud shadows: cool and faint

export class Atmosphere {
  private clouds: { img: Phaser.GameObjects.Image; speed: number }[] = [];
  /** Kept for the sound and UI (always day now). */
  night = 0;
  icon = '☀️';

  constructor(
    private scene: Phaser.Scene,
    _world: World,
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
  }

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
