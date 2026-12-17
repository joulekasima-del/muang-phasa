// The fresh town on screen: the ground, the objects with their fogged signs, the people, you,
// Khun Thong, the three lanterns and the light trail to the brightest one. It knows nothing
// about lessons: it tells the UI what you touched ('talk', 'tapWord', 'gate') and the UI
// tells it what to show.

import Phaser from 'phaser';
import { generateArt, ensureChar, TS, TILE } from '../art';
import { paintGround } from '../ground';
import { thaiMetrics } from '../thai';
import type { Sound, Surface } from '../sound';
import { OBJECTS, W, H, buildGround, START, GATE, type Obj } from './town';
import { PEOPLE, WORDS, type Person } from './data';
import { S, isLearned, learningThai, show } from './lang';

export const ev = new Phaser.Events.EventEmitter();

type Lantern = 'new' | 'new2' | 'again';
const LANTERN_TINT: Record<Lantern, number> = { new: 0xff6b4a, new2: 0xff9a80, again: 0xffd23f };

interface Sign {
  obj: Obj;
  text: Phaser.GameObjects.Text;
  cloud: Phaser.GameObjects.Graphics;
  clear: boolean;
}
interface Folk {
  p: Person;
  sprite: Phaser.GameObjects.Sprite;
  key: string;
}

const FONT = '"Chakra Petch", sans-serif';

export class FreshScene extends Phaser.Scene {
  sound2!: Sound;
  private ground: number[][] = [];
  private solids: Phaser.Geom.Rectangle[] = [];
  private me!: Phaser.GameObjects.Sprite;
  private meKey = '';
  private dir = 3;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private target: { x: number; y: number; then?: string } | null = null;
  private stuck = { t: 0, x: 0, y: 0 };
  private stepT = 0;
  frozen = false;
  private signs = new Map<string, Sign[]>();
  private folk = new Map<string, Folk>();
  private bird!: Phaser.GameObjects.Image;
  private lanterns: { who: string; kind: Lantern; img: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image }[] = [];
  private trail!: Phaser.GameObjects.Graphics;
  private trailTo: { x: number; y: number } | null = null;
  private props: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('fresh');
  }

  create() {
    generateArt(this);
    this.ground = buildGround();
    paintGround(this, this.ground);
    this.makeTextures();

    // objects, and their signs
    for (const o of OBJECTS) {
      const img = this.add.image(o.x * TS, o.y * TS, o.key).setOrigin(0.5, 1).setDepth(o.y * TS);
      if (o.flip) img.setFlipX(true);
      const sw = o.solid ?? Math.round(img.width * 0.7);
      if (sw > 0) this.solids.push(new Phaser.Geom.Rectangle(o.x * TS - sw / 2, o.y * TS - 9, sw, 8));
      if (o.word) {
        img.setInteractive({ useHandCursor: true });
        img.on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
          e.stopPropagation();
          ev.emit('tapWord', o.word);
        });
        this.addSign(o);
      }
    }
    // water you can't walk on: one solid per run of water tiles in a row
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) if (this.ground[y][x] === TILE.WATER) this.solids.push(new Phaser.Geom.Rectangle(x * TS, y * TS, TS, TS));

    // the fog beyond the north gate: Ring 2, for later
    const fog = this.add.graphics().setDepth(5000);
    for (let i = 0; i < 12; i++) {
      fog.fillStyle(0xf4f1ff, 0.9 - i * 0.07);
      fog.fillRect(0, i * 4, W * TS, 4);
    }
    this.add
      .text(GATE.x, 10, learningThai() ? '☁ Ring 2 · still fog' : '☁ วงที่ 2 · ยังเป็นหมอก', { fontFamily: FONT, fontSize: '7px', color: '#6a6488', resolution: 8, metrics: thaiMetrics(7) })
      .setOrigin(0.5, 0)
      .setDepth(5001);

    // the people
    for (const p of PEOPLE) {
      const key = ensureChar(this, p.look);
      this.add.image(p.x * TS, p.y * TS + 1, 'fshadow').setDepth(p.y * TS - 1);
      const sprite = this.add.sprite(p.x * TS, p.y * TS, key, `${p.dir}_0`).setOrigin(0.5, 22 / 24).setDepth(p.y * TS);
      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
        e.stopPropagation();
        this.walkTo(p.x * TS, p.y * TS + 12, p.id);
      });
      this.solids.push(new Phaser.Geom.Rectangle(p.x * TS - 5, p.y * TS - 4, 10, 6));
      this.folk.set(p.id, { p, sprite, key });
      // a name tag
      this.add
        .text(p.x * TS, p.y * TS - 24, (learningThai() ? p.name.en : p.name.th), { fontFamily: FONT, fontSize: '5px', color: '#fff3b0', stroke: '#3a2618', strokeThickness: 2, resolution: 8, metrics: thaiMetrics(5) })
        .setOrigin(0.5, 1)
        .setDepth(90000);
    }

    // you
    this.meKey = ensureChar(this, { ...S!.look });
    this.add.image(START.x, START.y, 'fshadow').setDepth(-1).setName('meShadow');
    this.me = this.add.sprite(START.x, START.y, this.meKey, '3_0').setOrigin(0.5, 22 / 24).setDepth(START.y);
    // Khun Thong, your guide, flies with you
    this.bird = this.add.image(START.x - 14, START.y - 26, 'bird').setDepth(99000);
    this.tweens.add({ targets: this.bird, scaleY: 0.92, duration: 220, yoyo: true, repeat: -1 });

    this.trail = this.add.graphics().setDepth(-2);

    // camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, W * TS, H * TS);
    cam.startFollow(this.me, true, 0.12, 0.12);
    cam.setBackgroundColor('#7fc1d6');
    const fit = () => cam.setZoom(Phaser.Math.Clamp(Math.round(Math.min(this.scale.width / (TS * 24), this.scale.height / (TS * 14))), 2, 5));
    fit();
    this.scale.on('resize', fit);

    // input
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SHIFT,E,SPACE,ENTER', false) as Record<string, Phaser.Input.Keyboard.Key>;
    for (const k of ['E', 'SPACE', 'ENTER'])
      this.keys[k].on('down', () => {
        if (this.frozen || isTyping()) return;
        const n = this.nearest(26);
        if (n) ev.emit('talk', n);
      });
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length || this.frozen) return;
      this.walkTo(ptr.worldX, ptr.worldY);
    });

    ev.emit('ready');
  }

  /** Little textures this town needs that the game's art doesn't have. */
  private makeTextures() {
    if (!this.textures.exists('fshadow')) {
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.22).fillEllipse(7, 2.5, 14, 5);
      g.generateTexture('fshadow', 14, 5).destroy();
    }
    if (!this.textures.exists('fcoco')) {
      const g = this.add.graphics();
      g.fillStyle(0x2b1d14).fillCircle(5.5, 6, 5.5);
      g.fillStyle(0x7a4a26).fillCircle(5.5, 6, 4.5);
      g.fillStyle(0xa86a3a).fillCircle(4.2, 4.6, 2);
      g.fillStyle(0x3a2414).fillRect(4, 8, 1, 1).fillRect(6, 8, 1, 1);
      g.generateTexture('fcoco', 11, 12).destroy();
    }
  }

  // ---------- Fogged signs ----------

  private addSign(o: Obj) {
    const word = WORDS[o.word!];
    const text = this.add
      .text(o.x * TS, o.y * TS - (o.sign ?? 30), '', {
        fontFamily: FONT,
        fontSize: '7px',
        color: '#3a2618',
        backgroundColor: '#fff6dc',
        padding: { x: 3, y: 1 },
        resolution: 8,
        metrics: thaiMetrics(7),
        align: 'center',
      })
      .setOrigin(0.5, 1)
      .setDepth(80000);
    text.setInteractive({ useHandCursor: true });
    text.on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      ev.emit('tapWord', o.word);
    });
    const cloud = this.add.graphics().setDepth(80001);
    this.tweens.add({ targets: cloud, x: 1.5, duration: 1600 + Math.random() * 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const s: Sign = { obj: o, text, cloud, clear: false };
    const list = this.signs.get(word.id) ?? [];
    list.push(s);
    this.signs.set(word.id, list);
    this.paintSign(s, isLearned(word.id));
  }

  private paintSign(s: Sign, clear: boolean, peek = false) {
    const word = WORDS[s.obj.word!];
    const shown = show(word);
    s.text.setText(peek && !clear ? `${shown.short}\n${shown.mean}` : shown.short);
    s.clear = clear;
    s.text.setAlpha(clear || peek ? 1 : 0.4);
    // the fog: a little cloud over the sign, until you learn the word
    const g = s.cloud;
    g.clear();
    if (clear || peek) return;
    const b = s.text.getBounds();
    const cx = b.centerX;
    const cy = b.centerY;
    const w = b.width + 8;
    const h = b.height + 4;
    g.fillStyle(0xffffff, 0.55).fillEllipse(cx, cy, w, h);
    g.fillStyle(0xf2f0ff, 0.7).fillEllipse(cx - w * 0.22, cy - 1, w * 0.55, h * 0.8).fillEllipse(cx + w * 0.22, cy + 1, w * 0.55, h * 0.8);
    g.fillStyle(0xffffff, 0.5).fillEllipse(cx, cy - h * 0.25, w * 0.45, h * 0.6);
  }

  /** Words just learned: their signs come clear everywhere, with a sparkle. */
  clearFog(ids: string[]) {
    let i = 0;
    for (const id of ids)
      for (const s of this.signs.get(id) ?? []) {
        if (s.clear) continue;
        this.time.delayedCall(250 * i++, () => {
          this.paintSign(s, true);
          this.tweens.add({ targets: s.text, scale: { from: 1.6, to: 1 }, duration: 500, ease: 'Back.out' });
          this.sparkle(s.text.x, s.text.y - 4);
          this.sound2.chime();
        });
      }
    return i;
  }

  /** Tapping a thing: its sign clears for a moment and shows what it means. */
  peek(id: string) {
    for (const s of this.signs.get(id) ?? []) {
      if (s.clear) {
        this.tweens.add({ targets: s.text, scale: { from: 1.25, to: 1 }, duration: 300 });
        continue;
      }
      this.paintSign(s, false, true);
      this.time.delayedCall(3200, () => !s.clear && this.paintSign(s, false));
    }
  }

  sparkle(x: number, y: number) {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const dot = this.add.rectangle(x, y, 2, 2, 0xfff3b0).setDepth(99999);
      this.tweens.add({ targets: dot, x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 10, alpha: 0, duration: 650, onComplete: () => dot.destroy() });
    }
  }

  // ---------- Lanterns and the light trail ----------

  /** Lanterns over people: the first 'new' one is the brightest, and the trail leads to it. */
  setLanterns(list: { who: string; kind: Lantern }[]) {
    for (const l of this.lanterns) {
      l.img.destroy();
      l.glow.destroy();
    }
    this.lanterns = [];
    for (const { who, kind } of list) {
      const f = this.folk.get(who);
      if (!f) continue;
      const x = f.sprite.x;
      const y = f.sprite.y - 34;
      const bright = kind === 'new' || kind === 'again';
      const glow = this.add.image(x, y + 6, 'glow').setTint(LANTERN_TINT[kind]).setBlendMode(Phaser.BlendModes.ADD).setAlpha(bright ? 0.8 : 0.4).setDepth(95000);
      const img = this.add.image(x, y, 'khom').setOrigin(0.5, 0).setTint(LANTERN_TINT[kind]).setScale(bright ? 1.2 : 0.8).setDepth(95001);
      this.tweens.add({ targets: [img, glow], y: `-=3`, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.lanterns.push({ who, kind, img, glow });
    }
    const first = list.find((l) => l.kind === 'new') ?? list[0];
    const f = first && this.folk.get(first.who);
    this.trailTo = f ? { x: f.sprite.x, y: f.sprite.y + 4 } : null;
  }

  private drawTrail(t: number) {
    this.trail.clear();
    if (!this.trailTo || this.frozen) return;
    const dx = this.trailTo.x - this.me.x;
    const dy = this.trailTo.y - this.me.y;
    const d = Math.hypot(dx, dy);
    if (d < 30) return;
    const n = Math.min(70, Math.floor((d - 24) / 9));
    for (let i = 1; i <= n; i++) {
      const k = (i * 9 + 6) / d;
      const pulse = 0.55 + 0.45 * Math.max(0, Math.sin(t / 260 - i * 0.55));
      const x = this.me.x + dx * k;
      const y = this.me.y + dy * k;
      this.trail.fillStyle(0x5a3a10, 0.3 * pulse).fillCircle(x, y + 0.6, 2.4);
      this.trail.fillStyle(0xffd54a, pulse).fillCircle(x, y, 1.8);
      this.trail.fillStyle(0xfffbe0, pulse).fillCircle(x - 0.5, y - 0.5, 0.7);
    }
  }

  // ---------- People and speech ----------

  personPos(id: string) {
    const f = this.folk.get(id)!;
    return { x: f.sprite.x, y: f.sprite.y };
  }
  mePos() {
    return { x: this.me.x, y: this.me.y };
  }

  /** A speech bubble over someone ('me' or a person id). */
  bubble(who: string, text: string, ms = 4200) {
    const at = who === 'me' ? this.me : this.folk.get(who)?.sprite;
    if (!at) return;
    const b = this.add
      .text(at.x, at.y - 26, text, {
        fontFamily: FONT,
        fontSize: '7px',
        color: '#2b1d14',
        backgroundColor: '#ffffff',
        padding: { x: 4, y: 2 },
        wordWrap: { width: 130 },
        align: 'center',
        resolution: 8,
        metrics: thaiMetrics(7),
      })
      .setOrigin(0.5, 1)
      .setDepth(100000);
    b.setData('who', who);
    // one bubble per speaker
    for (const o of this.children.list) if (o !== b && o.getData?.('who') === who) o.destroy();
    this.tweens.add({ targets: b, y: b.y - 3, duration: 200, ease: 'Back.out' });
    this.time.delayedCall(ms, () => b.active && this.tweens.add({ targets: b, alpha: 0, duration: 300, onComplete: () => b.destroy() }));
  }

  /** Turns a person to face you. */
  face(id: string) {
    const f = this.folk.get(id);
    if (!f) return;
    const dx = this.me.x - f.sprite.x;
    const dy = this.me.y - f.sprite.y;
    const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 2) : dy > 0 ? 3 : 0;
    f.sprite.setFrame(`${d}_0`);
  }

  /** Coconuts fall from the nearest palm and land in a row in front of Grandpa Chuen. */
  dropCoconuts(n: number) {
    this.clearProps();
    const mon = this.personPos('mon');
    const per = Math.min(n, 5);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / per);
      const col = i % per;
      const x = mon.x + 18 + col * 12;
      const y = mon.y + 6 + row * 11;
      const c = this.add.image(x, y - 80, 'fcoco').setOrigin(0.5, 1).setDepth(y + 100);
      this.props.push(c);
      this.tweens.add({ targets: c, y, delay: i * 180, duration: 520, ease: 'Bounce.out', onStart: () => this.sound2.pop() });
    }
    this.cameras.main.stopFollow();
    this.cameras.main.pan(mon.x + 30, mon.y + this.cameras.main.followOffset.y * -1, 600, 'Sine.easeInOut');
  }

  /** Someone points at a thing: a picture of it in a bubble over them. */
  showThing(who: string, emoji: string) {
    this.clearProps();
    const at = this.personPos(who);
    const t = this.add.text(at.x, at.y - 28, emoji, { fontSize: '16px', backgroundColor: '#ffffff', padding: { x: 3, y: 1 }, resolution: 8 }).setOrigin(0.5, 1).setDepth(100001);
    this.props.push(t);
    this.tweens.add({ targets: t, scale: { from: 0.4, to: 1 }, duration: 300, ease: 'Back.out' });
  }

  clearProps() {
    for (const p of this.props) p.destroy();
    this.props = [];
  }

  /** During a lesson the panel covers the bottom: the camera looks a little lower, so you and
   *  the person you're talking to sit in the top half of the screen. */
  lift(on: boolean) {
    const cam = this.cameras.main;
    this.tweens.add({ targets: cam.followOffset, y: on ? -Math.round(this.scale.height * 0.22 / cam.zoom) : 0, duration: 400, ease: 'Sine.inOut' });
  }

  /** Back to following you, after a lesson. */
  follow() {
    this.lift(false);
    this.cameras.main.pan(this.me.x, this.me.y, 400, 'Sine.easeInOut', false, (_c: unknown, done: number) => {
      if (done === 1) this.cameras.main.startFollow(this.me, true, 0.12, 0.12);
    });
  }

  // ---------- Walking ----------

  walkTo(x: number, y: number, then?: string) {
    this.target = { x, y, then };
    this.stuck = { t: 0, x: this.me.x, y: this.me.y };
  }

  private blocked(x: number, y: number) {
    if (x < 4 || x > W * TS - 4 || y < GATE.y + 10 || y > H * TS - 2) return true;
    for (const r of this.solids) if (r.contains(x, y)) return true;
    return false;
  }

  /** The person you're standing next to (within `r` px). */
  nearest(r: number) {
    let best: string | null = null;
    let bd = r;
    for (const [id, f] of this.folk) {
      const d = Phaser.Math.Distance.Between(this.me.x, this.me.y, f.sprite.x, f.sprite.y);
      if (d < bd) {
        bd = d;
        best = id;
      }
    }
    return best;
  }

  private surface(): Surface {
    const t = this.ground[Math.floor(this.me.y / TS)]?.[Math.floor(this.me.x / TS)];
    return t === TILE.STONE ? 'stone' : t === TILE.WOOD ? 'wood' : t === TILE.SAND ? 'sand' : t === TILE.PATH ? 'soft' : 'grass';
  }

  update(time: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    let vx = 0;
    let vy = 0;
    if (!this.frozen && !isTyping()) {
      const k = this.keys;
      if (k.LEFT.isDown || k.A.isDown) vx -= 1;
      if (k.RIGHT.isDown || k.D.isDown) vx += 1;
      if (k.UP.isDown || k.W.isDown) vy -= 1;
      if (k.DOWN.isDown || k.S.isDown) vy += 1;
      if (vx || vy) this.target = null;
      else if (this.target) {
        const dx = this.target.x - this.me.x;
        const dy = this.target.y - this.me.y;
        const d = Math.hypot(dx, dy);
        const arrive = this.target.then ? 16 : 3;
        if (d < arrive) {
          const then = this.target.then;
          this.target = null;
          if (then) ev.emit('talk', then);
        } else {
          vx = dx / d;
          vy = dy / d;
          // stuck against something for a second: give up
          this.stuck.t += dt;
          if (this.stuck.t > 1) {
            if (Math.hypot(this.me.x - this.stuck.x, this.me.y - this.stuck.y) < 4) {
              const then = this.target.then;
              this.target = null;
              if (then && this.nearest(34) === then) ev.emit('talk', then);
            }
            this.stuck = { t: 0, x: this.me.x, y: this.me.y };
          }
        }
      }
    }
    const moving = !!(vx || vy);
    if (moving) {
      const len = Math.hypot(vx, vy);
      const speed = (this.keys.SHIFT.isDown ? 120 : 72) * dt;
      const sx = (vx / len) * speed;
      const sy = (vy / len) * speed;
      if (!this.blocked(this.me.x + sx, this.me.y)) this.me.x += sx;
      if (!this.blocked(this.me.x, this.me.y + sy)) this.me.y += sy;
      const d = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 1 : 2) : vy > 0 ? 3 : 0;
      if (d !== this.dir || !this.me.anims.isPlaying) {
        this.dir = d;
        this.me.play(`${this.meKey}_w${d}`, true);
      }
      this.stepT -= dt;
      if (this.stepT <= 0) {
        this.sound2.footstep(this.surface());
        this.stepT = this.keys.SHIFT.isDown ? 0.22 : 0.32;
      }
      // the gate north: Ring 2 is still fog
      if (Math.abs(this.me.x - GATE.x) < 26 && this.me.y < GATE.y + 22) ev.emit('gate');
    } else if (this.me.anims.isPlaying) {
      this.me.anims.stop();
      this.me.setFrame(`${this.dir}_0`);
    }
    this.me.setDepth(this.me.y);
    (this.children.getByName('meShadow') as Phaser.GameObjects.Image).setPosition(this.me.x, this.me.y + 1);
    // Khun Thong follows, a little behind
    const bx = this.me.x + (this.dir === 1 ? -16 : 16);
    this.bird.x += (bx - this.bird.x) * Math.min(1, dt * 4);
    this.bird.y += (this.me.y - 28 + Math.sin(time / 300) * 2 - this.bird.y) * Math.min(1, dt * 4);
    this.bird.setFlipX(this.bird.x > this.me.x);
    this.drawTrail(time);
  }
}

/** True while typing in a text box (so walking keys don't move you). */
export function isTyping() {
  const a = document.activeElement;
  return !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
}
