// The town scene: map, players, movement, seats, and who-can-hear-whom.

import Phaser from 'phaser';
import { cloud } from './pixelkit';
import { thaiMetrics } from './thai';
import { WORDS, DISTRICTS, LATER, hasWord, isOpen, collectWord, districtOf, type Word } from './words';
import { stats } from './rewards';
import { chapterAt, chapterNow, myTrack, jungleOpen, islandOpen } from './chapters';
import { huntTogetherSpot } from './hunt';
import * as review from './review';
import { VISITOR_SPOTS } from './visitors';
import { bus, type App } from './app';
import { isRegion, roomShown, STORY_ONLY, GHOSTS, GATES, gateTo, DOCK, type Thing, type RegionId } from './map';
import { thingLabel } from './solo';
import { setKara, karaSinger } from './karaoke';
import { setCine } from './cinema';
import { setStudy, studyError, classroomGate } from './study';
import { RIDES } from './regionart';
import { buildWorld, zoneAt, roomAt, ROOMS, ZONES, OUT_W, MAP_W, MAP_H, TOWN_H, type World, type Table, type ZoneId, type Sign, type Npc, type Room } from './map';
import { generateArt, ensureChar, ensurePet, TS, TILE, TILE_MARGIN, TILE_SPACING } from './art';
import { Atmosphere } from './atmosphere';
import { paintGround, naturalGround } from './ground';
import type { Surface } from './sound';
import type { PlayerInfo } from '../../shared/protocol';
import { EMOTES, ZONE_NAMES } from './content';
import { bi } from './i18n';

/** The story camera's ease, passed as a function. Phaser only sets a pan's ease from a name it can
 * look up; given the function, it always has one (B-004: "this.ease is not a function"). */
const STORY_EASE = Phaser.Math.Easing.Sine.InOut;

const SPEED = 75; // px per second
export const HEAR_ON = 80; // start hearing someone within 5 tiles
const HEAR_OFF = 104; // stop hearing them beyond 6.5 tiles
const FULL_VOL = 28;

type Target =
  | { kind: 'seat'; table: Table; seat: number; x: number; y: number }
  | { kind: 'sign'; sign: Sign; x: number; y: number }
  | { kind: 'npc'; npc: Npc; x: number; y: number }
  | { kind: 'watch'; table: Table; x: number; y: number }
  | { kind: 'door'; room: Room; x: number; y: number }
  | { kind: 'exit'; room: Room; x: number; y: number }
  | { kind: 'lobby'; x: number; y: number }
  | { kind: 'visitor'; x: number; y: number }
  | { kind: 'word'; word: Word; x: number; y: number }
  | { kind: 'thing'; thing: Thing; x: number; y: number }
  | { kind: 'player'; id: string; x: number; y: number };

/** A dig spot: a scuffed ✕ of turned earth with a gold glint. */
function ensureDigMark(scene: Phaser.Scene) {
  if (!scene.textures.exists('digmark')) {
    const cv = document.createElement('canvas');
    cv.width = 16;
    cv.height = 12;
    const c = cv.getContext('2d')!;
    const px = (x: number, y: number, col: string) => ((c.fillStyle = col), c.fillRect(x, y, 1, 1));
    for (let i = 0; i < 10; i++) {
      for (const [x, y] of [[3 + i, 1 + i], [12 - i, 1 + i]]) {
        px(x, y, '#4a2a17');
        px(x + 1, y, '#6e4024');
        px(x, y + 1, '#2b1d14');
      }
    }
    px(8, 5, '#f6dd7a');
    px(7, 5, '#dcae3a');
    px(8, 4, '#fff6c0');
    scene.textures.addCanvas('digmark', cv);
  }
  return 'digmark';
}

/** The soft oval shadow drawn under people's feet. */
function ensureShadow(scene: Phaser.Scene) {
  if (!scene.textures.exists('footshadow')) {
    const cv = document.createElement('canvas');
    cv.width = 14;
    cv.height = 5;
    const c = cv.getContext('2d')!;
    c.fillStyle = 'rgba(40,25,10,0.28)';
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 14; x++) {
        const nx = (x + 0.5 - 7) / 7;
        const ny = (y + 0.5 - 2.5) / 2.5;
        if (nx * nx + ny * ny <= 1) c.fillRect(x, y, 1, 1);
      }
    scene.textures.addCanvas('footshadow', cv);
  }
  return 'footshadow';
}

class Avatar {
  /** Name tag: name · native language · level. */
  static tag(i: PlayerInfo) {
    return `${i.name} · ${i.native.toUpperCase()}${i.lvl && i.lvl > 1 ? ` · Lv${i.lvl}` : ''}`;
  }
  setLevel(lvl: number) {
    this.info.lvl = lvl;
    this.label.setText(Avatar.tag(this.info));
  }
  sprite: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  icon: Phaser.GameObjects.Text;
  /** The Buddy Lantern over the head, while looking for a language buddy. */
  lantern: Phaser.GameObjects.Image;
  /** My own native language: lanterns of people who speak the language I learn glow. */
  static myNative: 'th' | 'en' = 'en';
  key: string;
  tx: number;
  ty: number;
  speaking = 0;
  hidden = false;
  private bubble: Phaser.GameObjects.Text | null = null;
  private bubbleTimer: Phaser.Time.TimerEvent | null = null;
  /** A pet from the market shop follows a little way behind. */
  private pet: Phaser.GameObjects.Sprite | null = null;
  /** The vehicle you ride on the roads outside town (beach, mountain). */
  private rideImg: Phaser.GameObjects.Image | null = null;
  private rideFlip = false;
  /** A soft shadow on the ground under the feet. */
  private shadow: Phaser.GameObjects.Image;
  /** Riding right now? (has a vehicle and is somewhere you drive) */
  riding() {
    const r = this.info.look.ride ?? 0;
    const id = roomAt(this.info.x, this.info.y)?.id;
    return r > 0 && !this.info.table && (id === 'beach' || id === 'mountain' || id === 'muaythai') ? r : 0;
  }
  private trail: { x: number; y: number }[] = [];

  constructor(
    scene: Phaser.Scene,
    public info: PlayerInfo,
    isMe: boolean,
  ) {
    this.key = ensureChar(scene, info.look);
    this.shadow = scene.add.image(info.x, info.y, ensureShadow(scene)).setDepth(-3);
    this.sprite = scene.add.sprite(info.x, info.y, this.key, `${info.dir}_0`).setOrigin(0.5, 22 / 24);
    this.label = scene.add
      .text(info.x, info.y, Avatar.tag(info), {
        fontFamily: '"Chakra Petch", sans-serif',
        metrics: thaiMetrics(6),
        fontSize: '6px',
        color: isMe ? '#fff3b0' : '#ffffff',
        stroke: '#3a2618',
        strokeThickness: 2,
        resolution: 6,
      })
      .setOrigin(0.5, 1);
    this.icon = scene.add.text(info.x, info.y, '', { fontSize: '8px', resolution: 6 }).setOrigin(0.5, 1);
    this.lantern = scene.add.image(info.x, info.y, 'khom').setOrigin(0.5, 1).setScale(0.75).setVisible(false);
    if (!isMe) {
      // Tap / click a player to see who they are (and mute or block them).
      this.sprite.setInteractive({ useHandCursor: true, pixelPerfect: false });
      this.sprite.on('pointerup', () => bus.emit('playerTap', this.info.id));
    }
    this.tx = info.x;
    this.ty = info.y;
    this.setPet(info.look.pet ?? 0);
  }

  /** New hat, accessory or pet. */
  setLook(look: PlayerInfo['look']) {
    this.info.look = look;
    this.key = ensureChar(this.sprite.scene, look);
    this.sprite.setTexture(this.key, `${this.info.dir}_0`);
    this.setPet(look.pet ?? 0);
  }

  private setPet(id: number) {
    this.pet?.destroy();
    this.pet = null;
    const key = id ? ensurePet(this.sprite.scene, id) : null;
    if (!key) return;
    this.pet = this.sprite.scene.add.sprite(this.info.x + 12, this.info.y, key, '0').setOrigin(0.5, 1);
    this.trail = [];
  }

  private movePet(time: number) {
    const pet = this.pet;
    if (!pet) return;
    const i = this.info;
    const last = this.trail[this.trail.length - 1];
    if (last && Math.hypot(last.x - i.x, last.y - i.y) > 64) {
      // a jump (door, "Go there"): the pet comes along instead of waiting at the old spot
      this.trail = [];
      pet.setPosition(i.x + 12, i.y + 2);
    }
    if (!last || Math.hypot(last.x - i.x, last.y - i.y) > 1) this.trail.push({ x: i.x, y: i.y });
    if (this.trail.length > 40) this.trail.shift();
    // A spot about 16 px back along the path walked (or beside the seat when sitting)
    let tx = i.x + 12;
    let ty = i.y + 2;
    if (!i.table) {
      let d = 0;
      for (let k = this.trail.length - 1; k > 0; k--) {
        d += Math.hypot(this.trail[k].x - this.trail[k - 1].x, this.trail[k].y - this.trail[k - 1].y);
        if (d >= 16) {
          tx = this.trail[k - 1].x;
          ty = this.trail[k - 1].y + 2;
          break;
        }
      }
    }
    const dx = tx - pet.x;
    const nx = pet.x + dx * 0.2;
    const ny = pet.y + (ty - pet.y) * 0.2;
    const moving = Math.hypot(tx - pet.x, ty - pet.y) > 1;
    if (Math.abs(dx) > 0.3) pet.setFlipX(dx > 0);
    pet.setFrame(moving && Math.floor(time / 160) % 2 ? '1' : '0');
    pet.setPosition(Math.round(nx), Math.round(ny)).setDepth(ny).setVisible(!this.hidden);
  }

  refresh(showName: boolean, time: number) {
    const i = this.info;
    const s = this.sprite;
    const ride = this.riding();
    if (ride) {
      const def = RIDES[ride]!;
      if (!this.rideImg || this.rideImg.texture.key !== def.key) {
        this.rideImg?.destroy();
        this.rideImg = s.scene.add.image(i.x, i.y, def.key).setOrigin(0.5, 1);
      }
      if (i.dir === 1) this.rideFlip = true;
      if (i.dir === 2) this.rideFlip = false;
      this.rideImg
        .setPosition(Math.round(i.x), Math.round(i.y + 6))
        .setFlipX(this.rideFlip)
        .setDepth(i.y - 1) // the rider sits on top / in front
        .setVisible(!this.hidden);
    } else if (this.rideImg) {
      this.rideImg.destroy();
      this.rideImg = null;
    }
    if (ride) {
      s.anims.stop();
      s.setFrame(`${this.rideFlip ? 1 : 2}_3`);
    } else if (i.table) {
      s.anims.stop();
      s.setFrame(`${i.dir}_3`);
    } else if (i.moving) {
      s.anims.play(`${this.key}_w${i.dir}`, true);
    } else {
      s.anims.stop();
      s.setFrame(`${i.dir}_0`);
    }
    const bounce = this.speaking > 0 ? Math.round(Math.sin(time / 90)) * 0.5 : 0;
    s.setPosition(Math.round(i.x), Math.round(i.y + bounce - (ride ? (ride >= 3 ? 6 : 4) : 0)));
    s.setDepth(i.y + (i.table ? 4 : 0));
    this.shadow.setPosition(Math.round(i.x), Math.round(i.y + 1)).setVisible(!this.hidden && !ride && !i.table);
    const top = i.y - 20 + (i.table ? 2 : 0);
    s.setVisible(!this.hidden);
    this.icon.setVisible(!this.hidden);
    this.bubble?.setVisible(!this.hidden).setPosition(Math.round(i.x), Math.round(top - (showName ? 8 : 1)));
    this.label.setPosition(Math.round(i.x), Math.round(top)).setDepth(100000).setVisible(showName && !this.hidden);
    this.label.setAlpha(i.voice ? 1 : 0.75);
    this.icon.setText(i.muted && i.voice ? '🔇' : this.speaking > 0 ? '💬' : '');
    this.icon.setPosition(Math.round(i.x), Math.round(top - (showName ? 7 : 0))).setDepth(100001);
    // the Buddy Lantern: bobs over the head; bright for someone who speaks the language I learn
    const lit = !!i.buddy && !this.hidden;
    this.lantern.setVisible(lit);
    if (lit) {
      const match = i.native !== Avatar.myNative;
      this.lantern
        .setPosition(Math.round(i.x), Math.round(top - (showName ? 8 : 1) - (this.icon.text ? 8 : 0) + Math.sin(time / 400) * 1.5))
        .setDepth(100002)
        .setAlpha(match || this.sprite === null ? 0.75 + Math.sin(time / 250) * 0.25 : 0.45);
    }
    this.movePet(time);
  }

  emote(text: string) {
    const scene = this.sprite.scene;
    this.bubble?.destroy();
    this.bubbleTimer?.remove();
    this.bubble = scene.add
      .text(this.info.x, this.info.y - 28, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        metrics: thaiMetrics(7),
        fontSize: '7px',
        color: '#3a2618',
        backgroundColor: '#fff4dc',
        padding: { x: 3, y: 2 },
        resolution: 6,
      })
      .setOrigin(0.5, 1)
      .setDepth(100003);
    // a little hop (a bow for the wai)
    scene.tweens.add({ targets: this.sprite, scaleY: 0.88, duration: 120, yoyo: true, repeat: 1 });
    const b = this.bubble;
    this.bubbleTimer = scene.time.delayedCall(2600, () => {
      scene.tweens.add({ targets: b, alpha: 0, duration: 300, onComplete: () => b.destroy() });
      if (this.bubble === b) this.bubble = null;
    });
  }

  destroy() {
    this.shadow.destroy();
    this.pet?.destroy();
    this.rideImg?.destroy();
    this.bubble?.destroy();
    this.sprite.destroy();
    this.label.destroy();
    this.icon.destroy();
    this.lantern.destroy();
  }
}

export class WorldScene extends Phaser.Scene {
  private world!: World;
  private me!: Avatar;
  private others = new Map<string, Avatar>();
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private target: Target | null = null;
  // Night-only things (night market) and story / visitor markers
  private npcSprites: { npc: Npc; sprite: Phaser.GameObjects.Sprite; bubble: Phaser.GameObjects.Text }[] = [];
  private readonly isNight = false; // day only for now
  /** ❗ over the things a story step happens at (an id with a dot, e.g. the mirror). */
  private storyMarks = new Map<string, Phaser.GameObjects.Text>();
  private digMarks = new Map<string, Phaser.GameObjects.Image>();
  private visitor: { sprite: Phaser.GameObjects.Sprite; bubble: Phaser.GameObjects.Text; x: number; y: number; until: number; g: 'm' | 'f' } | null = null;
  private visitorAt = 0; // when the next traveller may appear
  private cloudBack: { x: number; y: number } | null = null; // where ☁️ took you from
  /** "Walk me there": the tiles still to walk, where it ends, and what to do on arrival. */
  private walk: { path: { x: number; y: number }[]; goal: { x: number; y: number }; act: boolean; run: boolean; from: { x: number; y: number }; last: number } | null = null;
  private gateArmed = true;
  private postAt = '';
  private guide!: Phaser.GameObjects.Graphics;
  private guideTimer = 0;
  private talkMark: Phaser.GameObjects.Text | null = null;
  private storyCam = false;
  private storyTimer = 0;
  private lastTargetKey = '';
  private lastSent = 0;
  private sentState = '';
  private zone: ZoneId | null = null;
  private area: string | null = null; // room id I'm in, or null outdoors
  private houseLabels = new Map<string, Phaser.GameObjects.Text>();
  private houseLamps = new Map<string, Phaser.GameObjects.Image>();
  atmo!: Atmosphere;
  private stepTimer = 0;
  private ambTimer = 0;
  private skyIcon = '';
  private voiceTimer = 0;
  private ring!: Phaser.GameObjects.Graphics;
  private bird!: Phaser.GameObjects.Image;
  private locks = new Map<string, Phaser.GameObjects.Text>();
  private hintedNear = 0;
  private decoImgs: { key: string; x: number; y: number; h: number }[] = [];
  /** Words to find: an invisible tap spot over the thing, and where to stand to look at it. */
  private wordSpots: { word: Word; mark: Phaser.GameObjects.Text; x: number; y: number }[] = [];
  private fogs = new Map<ZoneId, Phaser.GameObjects.GameObject[]>();
  private vendorMarks: { mark: Phaser.GameObjects.Text; words: Word[] }[] = [];
  private lockedHintAt = 0;

  constructor(private app: App) {
    super('world');
  }

  create() {
    generateArt(this);
    this.world = buildWorld();
    const w = this.world;

    // Ground: painted naturally (ground.ts), or the old square tiles with ?ground=tiles
    if (naturalGround()) paintGround(this, w.ground);
    else {
      const map = this.make.tilemap({ data: w.ground, tileWidth: TS, tileHeight: TS });
      const tileset = map.addTilesetImage('tiles', 'tiles', TS, TS, TILE_MARGIN, TILE_SPACING)!;
      map.createLayer(0, tileset, 0, 0)!.setDepth(-10);
    }

    // Day and night (overlay, window glows, fireflies)
    this.atmo = new Atmosphere(this, w, MAP_W * TS, MAP_H * TS);
    {
      const j = ROOMS.find((r) => r.id === 'jungle')!;
      const rect = { x: j.rx * TS, y: j.ry * TS, w: j.w * TS, h: j.h * TS };
      this.atmo.dusk(rect);
      this.atmo.duskAt = (x, y) => x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
    }

    // Decorations
    for (const d of w.decos) {
      const img = this.add.image(d.x, d.y, d.key).setOrigin(0.5, 1).setDepth(d.depth ?? d.y);
      this.decoImgs.push({ key: d.key, x: d.x, y: d.y, h: img.height });
      if (d.flip) img.setFlipX(true);
      if (d.key === 'lotus') img.setDepth(-5);
      if (d.bob) this.tweens.add({ targets: img, y: d.y + 1.5, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      // where the light is: the candle's flame, a torch's flame, a hanging lantern's paper body
      const lightY = d.y - (d.key === 'candle' ? 8 : d.key === 'lantern' ? 33 : 22);
      const lightX = d.x + (d.key === 'lampstand' ? 4 : 0);
      if (d.glow && this.atmo.duskAt(d.x, d.y)) this.atmo.addGlow(lightX, lightY, d.key === 'candle' ? 0.55 : 0.9, 1).setAlpha(d.key === 'candle' ? 0.7 : 0.6);
      else if (d.glow) this.atmo.addGlow(lightX, lightY + 2, 1, 0.35);
      // a torch flickers
      if (d.key === 'lantern') this.tweens.add({ targets: img, scaleY: 1.015, alpha: 0.94, duration: 140 + (d.x % 7) * 20, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      if (d.when === 'day') img.setVisible(false); // day only now: the market stalls are always open
    }
    // Tables and their seats
    for (const t of w.tables) {
      for (const s of t.seats) {
        if (t.seatSprite === 'stool') this.add.image(s.x, s.y + 3, 'stool').setOrigin(0.5, 0.5).setDepth(s.y - 2);
        else this.add.image(s.x, s.y + 5, t.seatSprite).setOrigin(0.5, 0.75).setDepth(s.y - 2);
      }
      if (t.sprite) this.add.image(t.x, t.y + 8, t.sprite).setOrigin(0.5, 1).setDepth(t.y + 8);
      if (!t.private) continue;
      const lock = this.add
        .text(t.x, t.y - 10, '🔒', { fontSize: '7px', resolution: 6 })
        .setOrigin(0.5, 1)
        .setDepth(100000)
        .setVisible(false);
      this.locks.set(t.id, lock);
    }
    // Lantern House name tags (with how many people are inside)
    for (const r of ROOMS) {
      if (!roomShown(r)) continue;
      const label = this.add
        .text(r.door.x, r.door.y - (r.id === 'studylobby' ? 100 : r.mode === 'hall' ? 92 : r.mode === 'region' ? 30 : r.house ? 74 : 40), '', {
          fontFamily: '"Chakra Petch", sans-serif',
        metrics: thaiMetrics(6),
          fontSize: '6px',
          color: '#fff3b0',
          stroke: '#3a2618',
          strokeThickness: 2,
          resolution: 6,
          align: 'center',
        })
        .setOrigin(0.5, 1)
        .setDepth(100000);
      this.houseLabels.set(r.id, label);
      if (r.house) this.houseLamps.set(r.id, this.add.image(r.door.x, r.door.y, 'khom').setOrigin(0.5, 1).setScale(0.6).setDepth(100000));
    }
    // Shopkeepers
    for (const n of w.npcs) {
      const key = ensureChar(this, n.look);
      this.add.image(n.x, n.y + 1, ensureShadow(this)).setDepth(-3);
      const sprite = this.add.sprite(n.x, n.y, key, `${n.dir}_0`).setOrigin(0.5, 22 / 24).setDepth(n.y);
      // a ghost: a little see-through, bobbing gently
      if (GHOSTS.has(n.id)) {
        sprite.setAlpha(0.72);
        this.tweens.add({ targets: sprite, y: n.y - 2, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      const bubble = this.add.text(n.x, n.y - 22, '💬', { fontSize: '8px', resolution: 6 }).setOrigin(0.5, 1).setDepth(100000);
      this.tweens.add({ targets: bubble, y: n.y - 24, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.npcSprites.push({ npc: n, sprite, bubble });
    }
    for (const th of this.world.things.filter((x) => x.act === 'story' || x.id === 'inn.mirror')) {
      const lift = th.id.startsWith('hunt.') ? 8 : 26; // a dig spot is on the ground, not a tall thing
      const m = this.add.text(th.x, th.y - lift, '❗', { fontSize: '10px', resolution: 6 }).setOrigin(0.5, 1).setDepth(100000).setVisible(false);
      this.tweens.add({ targets: m, y: th.y - lift - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.storyMarks.set(th.id, m);
      // a treasure-hunt spot: a scuffed ✕ on the ground with a glint, while it's the one to dig
      if (th.id.startsWith('hunt.')) {
        const x = this.add.image(th.x, th.y + 4, ensureDigMark(this)).setDepth(-3).setVisible(false);
        this.tweens.add({ targets: x, alpha: { from: 1, to: 0.65 }, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.digMarks.set(th.id, x);
      }
    }
    if (!STORY_ONLY) this.setupWords(); // the old word tour: no words to find in the story town
    this.visitorAt = Date.now() + 90_000; // the first traveller after a minute and a half
    this.app.isNight = () => this.isNight;
    // arriving somewhere by road (the road trip ends here)
    bus.on('travel', (id: string) => {
      const r = ROOMS.find((x) => x.id === id);
      if (r) this.teleport(r.inside.x, r.inside.y, 2);
    });
    bus.on('visitorDone', () => this.visitorLeaves());
    // ☁️ the Cloud Room: your own room, one tap away from anywhere; the way out takes you back
    bus.on('cloudRoom', () => {
      const inn = ROOMS.find((r) => r.id === 'inn')!;
      if (this.area === 'inn') return this.leaveCloudRoom();
      if (this.me.info.table) this.standUp(true);
      this.cloudBack = { x: this.me.info.x, y: this.me.info.y };
      this.teleport(inn.inside.x, inn.inside.y - 8, 2);
      this.app.sound.door();
    });

    // Me (just checked in? Khun Thong has brought you to your room at the inn)
    const p = this.app.profile;
    const innRoom = ROOMS.find((r) => r.id === 'inn')!;
    let toInn = false;
    try {
      toInn = localStorage.getItem('mp_toInn') === '1';
      localStorage.removeItem('mp_toInn');
    } catch {
      /* storage blocked */
    }
    this.me = new Avatar(
      this,
      {
        id: 'me',
        name: p.name,
        look: p.look,
        native: p.native,
        country: p.country,
        x: toInn ? innRoom.inside.x : w.spawn.x,
        y: toInn ? innRoom.inside.y - 8 : w.spawn.y,
        dir: 0,
        moving: false,
        table: null,
        seat: 0,
        muted: false,
        voice: false,
        lvl: stats().level,
      },
      true,
    );
    this.ring = this.add.graphics().setDepth(-4);
    this.bird = this.add.image(0, 0, 'bird').setOrigin(0.5, 1).setScale(0.6).setDepth(100002);

    // Camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, OUT_W * TS, TOWN_H * TS);
    cam.startFollow(this.me.sprite, true, 0.09, 0.09); // a soft glide behind you, never a jerk
    cam.setRoundPixels(true);
    this.fitZoom();
    if (import.meta.env.DEV) (window as unknown as { __scene: unknown }).__scene = this; // for looking around while testing
    this.scale.on('resize', () => this.fitZoom());

    // Keyboard
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,SPACE,ENTER,M,G,V,TAB,SHIFT') as Record<string, Phaser.Input.Keyboard.Key>;
    kb.on('keydown-H', () => !this.app.modalOpen && bus.emit('howToPlay'));
    this.setupWayfinding();
    kb.on('keydown-E', () => this.action());
    kb.on('keydown-SPACE', () => this.action());
    kb.on('keydown-ENTER', () => this.action());
    kb.on('keydown-M', () => !this.app.modalOpen && bus.emit('toggleMute'));
    kb.on('keydown-G', () => !this.app.modalOpen && bus.emit('openGuide'));
    kb.on('keydown-TAB', () => bus.emit('toggleMap'));
    kb.on('keydown-R', () => !this.app.modalOpen && bus.emit('toggleRoom'));
    kb.on('keydown-V', () => this.app.voice.setPttHeld(true));
    kb.on('keyup-V', () => this.app.voice.setPttHeld(false));

    bus.on('action', () => this.action());
    bus.on('myStatus', () => {
      this.me.info.voice = this.app.voice.enabled;
      this.me.info.muted = this.app.voice.muted;
      this.app.net.send({ t: 'status', muted: this.me.info.muted, voice: this.me.info.voice });
    });
    this.app.player = (id) => this.others.get(id)?.info;
    this.app.mapInfo = () => ({
      world: this.world,
      me: { x: this.me.info.x, y: this.me.info.y, room: roomAt(this.me.info.x, this.me.info.y)?.id ?? null },
      others: [...this.others.values()]
        .filter((a) => !a.hidden)
        .map((a) => ({ x: a.info.x, y: a.info.y, room: roomAt(a.info.x, a.info.y)?.id ?? null })),
      marks: [
        ...(this.visitor ? [{ x: this.visitor.x, y: this.visitor.y, icon: '❓', label: 'Lost traveller' }] : []),
        ...[...this.others.values()].filter((a) => !a.hidden && a.info.buddy && a.info.native !== this.me.info.native).map((a) => ({ x: a.info.x, y: a.info.y, icon: '🏮', label: `${a.info.name}: looking for a buddy` })),
      ],
    });
    bus.on('safeExit', () => this.app.travel(this.world.spawn.x, this.world.spawn.y));
    this.app.travel = (x, y) => {
      if (this.me.info.table) this.standUp(true);
      // land on the nearest walkable spot
      for (let r = 0; r < 64; r += 4)
        for (const [dx, dy] of [[0, r], [r, 0], [-r, 0], [0, -r], [r, r], [-r, r]]) {
          if (!this.collides(x + dx, y + dy)) {
            this.teleport(x + dx, y + dy, 0);
            return;
          }
        }
    };
    // Emotes: mine (from the picker or keys 1-8) and other people's
    const emoteText = (e: number) => {
      const em = EMOTES[e];
      return em ? em.e + (em.say ? ' ' + bi(em) : '') : '';
    };
    bus.on('emote', (e: number) => {
      if (!EMOTES[e]) return;
      this.me.emote(emoteText(e));
      this.app.sound.pop();
      this.app.net.send({ t: 'emote', e });
    });
    this.app.net.on('emote', (m) => {
      const a = this.others.get(m.id);
      if (a && !a.hidden) {
        a.emote(emoteText(m.e));
        if (Math.hypot(a.info.x - this.me.info.x, a.info.y - this.me.info.y) < 160) this.app.sound.pop();
      }
    });
    for (let n = 1; n <= EMOTES.length; n++) kb.on(`keydown-${['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT'][n - 1]}`, () => !this.app.modalOpen && bus.emit('emote', n - 1));
    this.app.seatName = (table, seat) => {
      for (const a of [this.me, ...this.others.values()]) if (a.info.table === table && a.info.seat === seat) return a.info.name;
      if (this.app.metas.get(table)?.bot === seat) return '🐦 Khun Thong';
      return null;
    };
    Avatar.myNative = this.app.profile.native;
    this.app.players = () => [...this.others.values()].filter((a) => !a.hidden).map((a) => a.info);
    this.app.nameOf = (id) => (id === this.app.net.myId ? this.me.info.name : (this.others.get(id)?.info.name ?? '?'));

    this.setupNet();
  }

  private fitZoom() {
    const { width, height } = this.scale;
    const z = Math.max(2, Math.min(4, Math.floor(Math.min(width, height) / (13 * TS))));
    this.cameras.main.setZoom(z);
    if (this.me) {
      this.area = '?'; // force the camera bounds to be recomputed for the new size
      this.applyArea();
    }
  }

  // ---------- Networking ----------

  private setupNet() {
    const net = this.app.net;
    net.on('welcome', (m) => {
      this.others.forEach((a) => a.destroy());
      this.others.clear();
      m.players.forEach((p) => this.addOther(p));
      this.app.metas = new Map(Object.entries(m.metas ?? {}));
      this.app.plays = new Map(Object.entries(m.plays ?? {}));
      if (m.kara) setKara(m.kara, m.now ?? Date.now());
      if (m.cine) setCine(m.cine, m.now ?? Date.now());
      this.app.chess.clear();
      for (const [id, s] of Object.entries(m.chess ?? {})) this.app.chess.set(id, s);
      bus.emit('chess', null);
      // Seat may have been lost on reconnect
      if (this.me.info.table) this.app.net.send({ t: 'sit', table: this.me.info.table, seat: this.me.info.seat });
      bus.emit('myStatus');
      if (this.me.info.buddy) net.send({ t: 'buddy', buddy: this.me.info.buddy }); // my lantern after a reconnect
      bus.emit('buddyList');
      this.afterSeatsChanged();
    });
    net.on('add', (m) => {
      this.addOther(m.p);
      bus.emit('buddyList');
      this.afterSeatsChanged();
    });
    net.on('remove', (m) => {
      this.others.get(m.id)?.destroy();
      this.others.delete(m.id);
      bus.emit('buddyList');
      bus.emit('buddyGone', m.id);
      this.afterSeatsChanged();
    });
    net.on('move', (m) => {
      const a = this.others.get(m.id);
      if (!a) return;
      a.tx = m.x;
      a.ty = m.y;
      a.info.dir = m.dir;
      a.info.moving = m.moving;
    });
    net.on('sit', (m) => {
      if (m.id === net.myId) return; // I already sat locally
      const a = this.others.get(m.id);
      const seat = this.world.tableById.get(m.table)?.seats[m.seat];
      if (!a || !seat) return;
      a.info.table = m.table;
      a.info.seat = m.seat;
      a.info.dir = seat.face;
      a.info.moving = false;
      a.info.x = a.tx = seat.x;
      a.info.y = a.ty = seat.y;
      this.afterSeatsChanged();
    });
    net.on('sitDenied', () => {
      this.standUp(false);
      bus.emit('toast', 'seatTaken');
    });
    net.on('stand', (m) => {
      const a = this.others.get(m.id);
      if (a) a.info.table = null;
      this.afterSeatsChanged();
    });
    net.on('lvl', (m) => this.others.get(m.id)?.setLevel(m.lvl));
    net.on('ms', (m) => {
      const a = this.others.get(m.id);
      if (a) a.info.ms = m.ms;
    });
    net.on('jar', (m) => bus.emit('jar', m.n));
    net.on('buddy', (m) => {
      const a = this.others.get(m.id);
      if (a) a.info.buddy = m.buddy;
      bus.emit('buddyList');
    });
    net.on('bud', (m) => {
      // a high five shows on their character; everything else is for the buddy panel
      if (m.data.k === 'hi5') this.others.get(m.from)?.emote('🙌');
    });
    bus.on('myBuddy', (b: PlayerInfo['buddy']) => {
      this.me.info.buddy = b;
      net.send({ t: 'buddy', buddy: b ?? null });
    });
    net.on('look', (m) => this.others.get(m.id)?.setLook(m.look));
    bus.on('myLook', (look: PlayerInfo['look']) => {
      this.me.setLook(look);
      net.send({ t: 'look', look });
    });
    bus.on('levelUp', (e: { level: number }) => {
      this.me.setLevel(e.level);
      net.send({ t: 'lvl', lvl: e.level });
    });
    net.on('status', (m) => {
      const a = this.others.get(m.id);
      if (a) {
        a.info.muted = m.muted;
        a.info.voice = m.voice;
      }
    });
    net.on('meta', (m) => {
      if (m.meta) this.app.metas.set(m.table, m.meta);
      else this.app.metas.delete(m.table);
      bus.emit('meta', m.table);
    });
    net.on('kara', (m) => setKara(m.s, m.now));
    net.on('cine', (m) => setCine(m.s, m.now));
    net.on('study', (m) => setStudy(m.s));
    net.on('studyErr', (m) => studyError(m.e));
    // you got the mic: step up onto the stage
    bus.on('toStage', () => {
      const r = ROOMS.find((x) => x.id === 'karaoke')!;
      this.teleport((r.rx + 7) * TS + 8, (r.ry + 4) * TS + 10, 0);
    });
    net.on('play', (m) => {
      if (m.state) this.app.plays.set(m.table, m.state);
      else this.app.plays.delete(m.table);
      bus.emit('play', m.table);
    });
    net.on('chess', (m) => {
      this.app.chess.set(m.table, m.s);
      bus.emit('chess', m.table);
    });
    net.onConn(() => bus.emit('count', this.others.size + 1));
    // under 18: the whole story with Khun Thong, but no other players for now (no connection at all)
    if (!this.app.profile.adult) return;
    net.connect(() => ({
      t: 'join',
      name: this.me.info.name,
      look: this.me.info.look,
      native: this.me.info.native,
      country: this.me.info.country,
      x: this.me.info.x,
      y: this.me.info.y,
      dir: this.me.info.dir,
      lvl: stats().level,
      adult: true,
      ms: chapterNow()?.chapter.id ?? '',
    }));
  }

  private addOther(p: PlayerInfo) {
    this.others.get(p.id)?.destroy();
    if (p.table) {
      const seat = this.world.tableById.get(p.table)?.seats[p.seat];
      if (seat) {
        p.x = seat.x;
        p.y = seat.y;
        p.dir = seat.face;
      }
    }
    this.others.set(p.id, new Avatar(this, p, false));
  }

  private afterSeatsChanged() {
    const counts = new Map<string, number>();
    for (const a of [this.me, ...this.others.values()]) if (a.info.table) counts.set(a.info.table, (counts.get(a.info.table) ?? 0) + 1);
    this.locks.forEach((lock, id) => lock.setVisible((counts.get(id) ?? 0) > 0));
    bus.emit('count', this.others.size + 1);
    bus.emit('seats');
  }

  // ---------- Interaction ----------

  private seatTaken(tableId: string, seat: number) {
    for (const a of this.others.values()) if (a.info.table === tableId && a.info.seat === seat) return true;
    return false;
  }

  private findTarget(): Target | null {
    const { x, y } = this.me.info;
    // The main story's Spirit Tree step comes first, at the tree or at its sign
    // (the sign also has a word to find, which would otherwise win)
    const at = chapterAt();
    if (at?.includes('.')) {
      const th = this.world.things.find((t) => t.id === at);
      if (th && Math.hypot(th.x - x, th.y - y) < 40) return { kind: 'thing', thing: th, x: th.x, y: th.y };
    }
    let best: Target | null = null;
    let bestD = Infinity;
    const consider = (t: Target, range: number) => {
      const d = Math.hypot(t.x - x, t.y - y);
      if (d < range && d < bestD) {
        best = t;
        bestD = d;
      }
    };
    for (const table of this.world.tables)
      table.seats.forEach((s, i) => {
        if (!this.seatTaken(table.id, i)) consider({ kind: 'seat', table, seat: i, x: s.x, y: s.y }, 18);
      });
    for (const table of this.world.tables) if (table.kind === 'chess') consider({ kind: 'watch', table, x: table.x, y: table.y }, 24);
    const here = roomAt(x, y);
    for (const th of this.world.things) if (roomAt(th.x, th.y) === here) consider({ kind: 'thing', thing: th, x: th.x, y: th.y }, 26);
    for (const room of ROOMS) {
      if (!roomShown(room)) continue; // a hangout place that isn't in the world right now
      if (room.private) continue; // your room is in the clouds: ☁️, not a door in town
      if (!(isRegion(room) && gateTo(room.id as RegionId).walk)) consider({ kind: 'door', room, x: room.door.x, y: room.door.y }, 22);
      consider({ kind: 'exit', room, x: room.exit.x, y: room.exit.y }, 20);
    }
    for (const b of this.world.boards) consider({ kind: 'lobby', x: b.x, y: b.y }, 26);
    for (const sign of this.world.signs) consider({ kind: 'sign', sign, x: sign.x, y: sign.y }, 24);
    for (const npc of this.world.npcs) consider({ kind: 'npc', npc, x: npc.ix, y: npc.iy }, 26);
    if (this.visitor) consider({ kind: 'visitor', x: this.visitor.x, y: this.visitor.y }, 26);
    // a high five, when either of you has the Buddy Lantern lit (it wins over the Buddy Board itself)
    let mate: Target | null = null;
    let mateD = 22;
    for (const a of this.others.values()) {
      const d = Math.hypot(a.info.x - x, a.info.y - y);
      if (!a.hidden && !a.info.table && (a.info.buddy || this.me.info.buddy) && d < mateD) {
        mate = { kind: 'player', id: a.info.id, x: a.info.x, y: a.info.y };
        mateD = d;
      }
    }
    const near = best as Target | null;
    if (mate && (!near || (near.kind === 'thing' && near.thing.act === 'buddy'))) return mate;
    if (mate) consider(mate, 22);
    for (const s of this.wordSpots) if (s.mark.visible) consider({ kind: 'word', word: s.word, x: s.x, y: s.y }, 30);
    return best;
  }

  private action() {
    if (this.app.modalOpen) return;
    this.app.voice.resumeAudio();
    if (this.me.info.table) {
      this.standUp(true);
      return;
    }
    const t = this.target;
    if (!t) return;
    if (t.kind === 'seat') this.sitDown(t.table, t.seat);
    else if (t.kind === 'sign') bus.emit('sign', t.sign.id);
    else if (t.kind === 'watch') bus.emit('watch', t.table);
    else if (t.kind === 'door') this.enterRoom(t.room);
    else if (t.kind === 'lobby') bus.emit('lobby');
    else if (t.kind === 'exit') {
      // out of a place outside town: back through its gate
      if (t.room.id === 'inn') return this.leaveCloudRoom();
      if (isRegion(t.room)) this.leaveRegion(t.room);
      else this.teleport(t.room.door.x, t.room.door.y + 6, 0);
      this.app.sound.door();
    }
    else if (t.kind === 'thing') bus.emit('thing', t.thing);
    else if (t.kind === 'visitor') bus.emit('visitor', { g: this.visitor!.g });
    else if (t.kind === 'word') bus.emit('wordTap', t.word);
    else if (t.kind === 'player') {
      this.me.emote('🙌');
      this.app.sound.pop();
      bus.emit('hi5', t.id);
    }
    else bus.emit('npc', t.npc.id);
  }

  // ---------- Night market, story markers, travellers ----------

  /** Called every frame: night-only stalls and vendors, story ❗, the traveller. */
  private updateLife(now: number) {
    this.storyTimer -= 1;
    if (this.storyTimer <= 0) {
      this.storyTimer = 30;
      const ch = chapterAt();
      // 💭: someone from an old mission wants to hear a phrase again (review.ts)
      const npcs = new Set(this.npcSprites.map((n) => n.npc.id as string));
      const asks = review.roomLeft() ? new Set(review.due(myTrack()).map((l) => review.reviewerOf(l, npcs))) : new Set<string>();
      for (const n of this.npcSprites) n.bubble.setText(n.npc.id === ch ? '❗' : asks.has(n.npc.id) ? '💭' : '💬');
      const tog = huntTogetherSpot(); // helping a buddy dig at their ✕
      for (const [id, m] of this.storyMarks) m.setVisible(ch === id || tog === id);
      for (const [id, m] of this.digMarks) m.setVisible(ch === id || tog === id);
    }
    // a lost traveller now and then (outdoors only)
    if (!STORY_ONLY && !this.visitor && now > this.visitorAt && !this.area) this.spawnVisitor();
    if (this.visitor && now > this.visitor.until) this.visitorLeaves(true);
  }

  private spawnVisitor() {
    const i = this.me.info;
    const spots = VISITOR_SPOTS.map(([tx, ty]) => ({ x: tx * TS + 8, y: ty * TS + 8 })).filter((p) => !this.collides(p.x, p.y) && isOpen(zoneAt(p.x, p.y)) && Math.hypot(p.x - i.x, p.y - i.y) > 120);
    if (!spots.length) return;
    const at = spots[Math.floor(Math.random() * spots.length)];
    const g = Math.random() < 0.5 ? 'm' : 'f';
    const look = { skin: Math.floor(Math.random() * 5), hair: g === 'f' ? 1 : 0, hairColor: Math.floor(Math.random() * 3), outfit: Math.floor(Math.random() * 6), hat: 1, acc: 5 };
    const sprite = this.add.sprite(at.x, at.y, ensureChar(this, look), '0_0').setOrigin(0.5, 22 / 24).setDepth(at.y).setAlpha(0);
    const bubble = this.add.text(at.x, at.y - 22, '❓', { fontSize: '9px', resolution: 6 }).setOrigin(0.5, 1).setDepth(100000);
    this.tweens.add({ targets: sprite, alpha: 1, duration: 600 });
    this.tweens.add({ targets: bubble, y: at.y - 25, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    // look around, a bit lost
    this.time.addEvent({ delay: 1400, repeat: -1, callback: () => sprite.active && sprite.setFrame(`${Math.floor(Math.random() * 4)}_0`) });
    this.visitor = { sprite, bubble, x: at.x, y: at.y, until: Date.now() + 4 * 60_000, g };
    bus.emit('visitorAppeared', zoneAt(at.x, at.y));
  }

  private visitorLeaves(timeout = false) {
    const v = this.visitor;
    if (!v) return;
    this.visitor = null;
    this.visitorAt = Date.now() + (6 + Math.random() * 4) * 60_000; // the next one in 6–10 minutes
    v.bubble.setText(timeout ? '' : '🙏');
    this.tweens.add({ targets: [v.sprite, v.bubble], alpha: 0, delay: timeout ? 0 : 1600, duration: 900, onComplete: () => {
      v.sprite.destroy();
      v.bubble.destroy();
    } });
  }

  private peopleIn(room: Room) {
    let n = 0;
    if (room.private) return 0; // your own room: nobody else is ever in it
    for (const a of this.others.values()) if (roomAt(a.info.x, a.info.y)?.id === room.id) n++;
    return n;
  }

  /** Out of the Cloud Room: back to where you were when you tapped ☁️ (or the inn's door by the dock). */
  private leaveCloudRoom() {
    const back = this.cloudBack;
    this.cloudBack = null;
    if (back && roomAt(back.x, back.y)?.id !== 'inn') this.teleport(back.x, back.y, 0);
    else this.teleport(DOCK.x, DOCK.y, 0); // no inn in town any more: the Sky Ferry dock
    this.app.sound.door();
  }

  private enterRoom(room: Room) {
    if (room.id === 'jungle' && !jungleOpen()) {
      bus.emit('jungleLocked');
      return;
    }
    if (room.id === 'island' && !islandOpen()) {
      bus.emit('islandLocked');
      return;
    }
    if (!isOpen(room.id)) {
      bus.emit('districtLocked', room.id);
      return;
    }
    const gate = classroomGate(room.id);
    if (!gate.ok) {
      bus.emit('classLocked', gate.cls);
      return;
    }
    if (this.peopleIn(room) >= room.capacity) {
      bus.emit('toast', 'roomFull');
      return;
    }
    this.teleport(room.inside.x, room.inside.y, 3);
    this.app.sound.door();
  }

  /** What kind of ground is under a point (for footstep sounds). */
  private surfaceAt(x: number, y: number): Surface {
    const t = this.world.ground[Math.floor(y / TS)]?.[Math.floor(x / TS)];
    if (t === TILE.PATH || t === TILE.STONE) return 'stone';
    if (t === TILE.WOOD || t === TILE.FLOORBOARD || t === TILE.DOORMAT) return 'wood';
    if (t === TILE.SAND || t === TILE.DIRT) return 'sand';
    if (t === TILE.MAT || t === TILE.CARPET) return 'soft';
    return 'grass';
  }

  /** Jump somewhere (doors), snapping the camera instead of gliding. */
  private teleport(x: number, y: number, dir: number) {
    const i = this.me.info;
    i.x = x;
    i.y = y;
    i.dir = dir;
    i.moving = false;
    this.me.sprite.setPosition(x, y);
    this.applyArea();
    this.cameras.main.centerOn(x, y);
    this.cameras.main.fadeIn(280, 24, 16, 8); // a quick fade through a door, as in most RPGs
    this.app.net.send({ t: 'move', x: Math.round(x), y: Math.round(y), dir, moving: false });
  }


  // ---------- Finding your way (docs/my-journey.md) ----------

  private setupWayfinding() {
    this.guide = this.add.graphics().setDepth(99990);
    // a little green coconut, for Count the Coconuts
    if (!this.textures.exists('coco')) {
      const g = this.make.graphics({}, false);
      // a ripe brown coconut with a soft shadow, easy to see on grass, stone or boards
      g.fillStyle(0x000000, 0.25).fillEllipse(5.5, 10, 10, 3);
      g.fillStyle(0x3b2410).fillCircle(5.5, 5.5, 5);
      g.fillStyle(0x7a4f26).fillCircle(5.5, 5.5, 4);
      g.fillStyle(0xa8743e).fillRect(3, 3, 2, 2);
      g.fillStyle(0x2a180a).fillRect(5, 7, 1, 1).fillRect(7, 7, 1, 1).fillRect(6, 8, 1, 1);
      g.generateTexture('coco', 11, 12);
      g.destroy();
    }
    // click or tap the ground to walk there; on a person or a thing, walk up and talk / use it
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (this.app.modalOpen || over.length || p.rightButtonDown()) return;
      const x = p.worldX;
      const y = p.worldY;
      const near = this.pointAt(x, y);
      this.walkTo(near?.x ?? x, near?.y ?? y, !!near);
    });
    bus.on('walkTo', (t: { x: number; y: number; act?: boolean; run?: boolean }) => this.walkTo(t.x, t.y, !!t.act, t.run));
    bus.on('storyFocus', (who: string | null, vision?: boolean) => this.storyFocus(who, !!vision));
    bus.on('storyFx', (fx: { kind: string; n?: number }) => this.storyFx(fx));
  }

  /** Something you can talk to or use near a point you clicked: where to stand for it. */
  private pointAt(x: number, y: number): { x: number; y: number } | null {
    let best: { x: number; y: number } | null = null;
    let bd = 18;
    const here = roomAt(this.me.info.x, this.me.info.y);
    const look = (px: number, py: number, sx: number, sy: number) => {
      const d = Math.hypot(px - x, py - y);
      if (d < bd) {
        bd = d;
        best = { x: sx, y: sy };
      }
    };
    for (const n of this.npcSprites) if (n.sprite.visible) look(n.npc.x, n.npc.y - 8, n.npc.ix, n.npc.iy);
    for (const t of this.world.things) if (roomAt(t.x, t.y) === here) look(t.x, t.y - 8, t.x, t.y);
    for (const sg of this.world.signs) look(sg.x, sg.y - 8, sg.x, sg.y + 12);
    return best;
  }

  /** Walks you to a point along the paths (and through gates, if it's out of town). */
  walkTo(x: number, y: number, act = false, run = false) {
    if (this.me.info.table) this.standUp(true);
    const goal = { x, y };
    const path = this.findPath(this.waypoint(goal));
    if (!path) {
      this.walk = null;
      return;
    }
    this.walk = { path, goal, act, run, from: { x: this.me.info.x, y: this.me.info.y }, last: Date.now() };
    this.clickMark(path.length ? path[path.length - 1] : goal);
  }

  /** The next place to head for on the way to `goal`: the goal itself, or the gate on the way. */
  private waypoint(goal: { x: number; y: number }) {
    const mine = roomAt(this.me.info.x, this.me.info.y);
    const theirs = roomAt(goal.x, goal.y);
    if (mine?.id === theirs?.id) return goal;
    if (mine && isRegion(mine)) return mine.exit; // out of this place first
    if (theirs && isRegion(theirs)) return { x: gateTo(theirs.id as RegionId).x, y: gateTo(theirs.id as RegionId).y };
    return goal;
  }

  /** The tiles to walk from here to `to` (8 ways, never cutting a corner), or null if there's no way. */
  private findPath(to: { x: number; y: number }): { x: number; y: number }[] | null {
    const W = MAP_W;
    const H = MAP_H;
    const b = this.world.blocked;
    const sx = Math.floor(this.me.info.x / TS);
    const sy = Math.floor((this.me.info.y - 2) / TS);
    let tx = Math.floor(to.x / TS);
    let ty = Math.floor((to.y - 2) / TS);
    // a blocked goal (a wall, a stall): the nearest open tile to it
    if (b[ty]?.[tx] !== false) {
      let found = false;
      for (let r = 1; r < 4 && !found; r++)
        for (let dy = -r; dy <= r && !found; dy++)
          for (let dx = -r; dx <= r && !found; dx++)
            if (b[ty + dy]?.[tx + dx] === false) {
              tx += dx;
              ty += dy;
              found = true;
            }
      if (!found) return null;
    }
    const prev = new Int32Array(W * H).fill(-1);
    const start = sy * W + sx;
    const goal = ty * W + tx;
    prev[start] = start;
    const q = new Int32Array(W * H);
    let qh = 0;
    let qt = 0;
    q[qt++] = start;
    const free = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !b[y][x];
    while (qh < qt) {
      const c = q[qh++];
      if (c === goal) break;
      const cx = c % W;
      const cy = (c - cx) / W;
      for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (!free(nx, ny)) continue;
        if (dx && dy && (!free(cx + dx, cy) || !free(cx, cy + dy))) continue;
        const n = ny * W + nx;
        if (prev[n] !== -1) continue;
        prev[n] = c;
        q[qt++] = n;
      }
    }
    if (prev[goal] === -1) return null;
    const out: { x: number; y: number }[] = [];
    for (let c = goal; c !== start; c = prev[c]) out.push({ x: (c % W) * TS + 8, y: Math.floor(c / W) * TS + 10 });
    out.reverse();
    // the last step goes to the exact point (a person's spot), when it's open ground
    if (out.length && !this.collides(to.x, to.y) && Math.hypot(out[out.length - 1].x - to.x, out[out.length - 1].y - to.y) < 16) out[out.length - 1] = { x: to.x, y: to.y };
    return out;
  }

  /** Which way to go this frame along "walk me there" (a direction, like the joystick). */
  private walkStep(x: number, y: number): [number, number] {
    const w = this.walk!;
    while (w.path.length && Math.hypot(w.path[0].x - x, w.path[0].y - y) < 3) w.path.shift();
    if (!w.path.length) {
      const g = w.goal;
      const there = Math.hypot(g.x - x, g.y - y) < 20;
      this.walk = null;
      if (!there) {
        // through a gate on the way: plan again from the other side
        this.time.delayedCall(450, () => this.walkTo(g.x, g.y, w.act, w.run));
      } else if (w.act) this.time.delayedCall(120, () => this.action());
      return [0, 0];
    }
    const n = w.path[0];
    // stuck on something (another player, a corner): give up after a second
    const now = Date.now();
    if (now - w.last > 1000) {
      // moved less than a few pixels in the last second: stuck
      if (Math.hypot(x - w.from.x, y - w.from.y) < 4) {
        this.walk = null;
        return [0, 0];
      }
      w.from = { x, y };
      w.last = now;
    }
    const dx = n.x - x;
    const dy = n.y - y;
    const d = Math.hypot(dx, dy);
    return [dx / d, dy / d];
  }

  /** A little ring where you're walking to. */
  private clickMark(p: { x: number; y: number }) {
    const g = this.add.graphics().setDepth(5);
    g.lineStyle(1, 0xfff3b0, 0.9).strokeEllipse(p.x, p.y, 12, 6);
    this.tweens.add({ targets: g, alpha: 0, duration: 700, onComplete: () => g.destroy() });
  }

  /** Walk into a gate and you're through; walk out of a place and you're home. */
  private checkGates() {
    const i = this.me.info;
    if (this.app.modalOpen || i.table) return;
    const here = roomAt(i.x, i.y);
    let near = false;
    if (!here) {
      for (const g of GATES) {
        if (!g.walk) continue;
        const d = Math.hypot(g.x - i.x, g.y - i.y);
        if (d < 24) near = true;
        if (d < 14 && this.gateArmed) {
          this.gateArmed = false;
          const room = ROOMS.find((r) => r.id === g.to)!;
          this.walk = null; // the walk ends at the gate (its path is in town)
          this.enterRoom(room);
          if (roomAt(this.me.info.x, this.me.info.y)?.id === g.to) bus.emit('arrived', g.to);
          else this.teleportSoft(g.back.x, g.back.y); // a closed gate: step back
          return;
        }
      }
    } else if (isRegion(here) && gateTo(here.id as RegionId).walk) {
      const d = Math.hypot(here.exit.x - i.x, here.exit.y - i.y);
      // (you arrive 18 px from the way out, so it is ready again as soon as you are past 14)
      if (d < 14) near = true;
      if (d < 10 && this.gateArmed) {
        this.gateArmed = false;
        this.leaveRegion(here);
        return;
      }
    }
    if (!near) this.gateArmed = true;
  }

  /** Back home from a place out of town: through its gate. */
  private leaveRegion(room: Room) {
    const g = gateTo(room.id as RegionId);
    this.walk = null;
    this.teleport(g.back.x, g.back.y, g.dir.includes('N') ? 0 : g.dir.includes('S') ? 3 : g.dir === 'E' ? 1 : 2);
    this.gateArmed = false;
    this.app.sound.door();
    bus.emit('arrived', zoneAt(g.back.x, g.back.y) ?? 'town');
  }

  /** A few steps back, no fade (a closed gate). */
  private teleportSoft(x: number, y: number) {
    const i = this.me.info;
    i.x = x;
    i.y = y;
    i.moving = false;
    this.me.sprite.setPosition(x, y);
  }

  /** Where the story wants you now (the step's person or thing), as a point in the world. */
  private storyPoint(): { x: number; y: number } | null {
    const at = chapterAt();
    if (!at || at === 'thong' || at === 'inn.mirror') return null;
    const th = this.world.things.find((t) => t.id === at);
    if (th) return { x: th.x, y: th.y };
    const n = this.world.npcs.find((x) => x.id === at);
    return n ? { x: n.ix, y: n.iy } : null;
  }

  /** The guide arrow round your feet, pointing the way to your mission (and the words for it). */
  private updateGuide(time: number) {
    this.guide.clear();
    const i = this.me.info;
    const goal = this.app.modalOpen && !this.storyCam ? null : this.storyPoint();
    const way = goal ? this.waypoint(goal) : null;
    const d = way ? Math.hypot(way.x - i.x, way.y - i.y) : 0;
    if (way && d > 40 && !this.storyCam) {
      const a = Math.atan2(way.y - i.y, way.x - i.x);
      const r = 17 + Math.sin(time / 220) * 1.5;
      const cx = i.x + Math.cos(a) * r;
      const cy = i.y - 5 + Math.sin(a) * r * 0.75;
      const tip = (k: number, s: number) => [cx + Math.cos(a + k) * s, cy + Math.sin(a + k) * s * 0.75] as const;
      const [x1, y1] = tip(0, 5);
      const [x2, y2] = tip(2.5, 4);
      const [x3, y3] = tip(-2.5, 4);
      this.guide.fillStyle(0x3a2618, 0.6).fillTriangle(x1 + 1, y1 + 1, x2 + 1, y2 + 1, x3 + 1, y3 + 1);
      this.guide.fillStyle(0xffd84a, 0.95).fillTriangle(x1, y1, x2, y2, x3, y3);
    }
    // the mission card's "which way" line, twice a second
    this.guideTimer -= 1;
    if (this.guideTimer <= 0) {
      this.guideTimer = 30;
      const here = roomAt(i.x, i.y);
      const via = way && goal && (way.x !== goal.x || way.y !== goal.y) ? (here && isRegion(here) ? 'back' : (roomAt(goal.x, goal.y)?.id ?? null)) : null;
      bus.emit('guide', way && d > 24 ? { dx: way.x - i.x, dy: way.y - i.y, far: Math.round(d / 16), via } : null);
      // players from the other gate near you, and the mission each is on (you can help)
      const near = [...this.others.values()]
        .filter((a) => !a.hidden && a.info.native !== i.native && a.info.ms && Math.hypot(a.info.x - i.x, a.info.y - i.y) < 160)
        .map((a) => ({ id: a.info.id, name: a.info.name, ms: a.info.ms!, x: a.info.x, y: a.info.y }));
      bus.emit('nearPlayers', near);
      // a signpost next to you: what it says
      let post = '';
      for (const p of this.world.posts) if (Math.hypot(p.x - i.x, p.y + 8 - i.y) < 30) post = `${p.x},${p.y}`;
      if (post !== this.postAt) {
        this.postAt = post;
        bus.emit('signpost', post ? { x: Number(post.split(',')[0]), y: Number(post.split(',')[1]) } : null);
      }
    }
  }

  // ---------- The story, told in town ----------

  /** The camera turns to whoever is speaking, and a 💬 bobs over them. null: back to you. */
  private storyFocus(who: string | null, vision = false) {
    const cam = this.cameras.main;
    const i = this.me.info;
    this.talkMark?.destroy();
    this.talkMark = null;
    if (!who) {
      if (this.storyCam) {
        this.storyCam = false;
        // force: if the camera is still turning to a speaker, this move must replace it, or the
        // camera never comes back to follow you
        cam.pan(i.x, i.y, 400, STORY_EASE, true, (_c: unknown, p: number) => p === 1 && cam.startFollow(this.me.sprite, true, 0.09, 0.09));
      }
      return;
    }
    const npc = this.npcSprites.find((n) => n.npc.id === who && n.sprite.visible);
    const at = npc ? { x: npc.sprite.x, y: npc.sprite.y - 26 } : who === 'you' ? { x: i.x, y: i.y - 26 } : who === 'thong' ? { x: this.bird.x, y: this.bird.y - 10 } : null;
    // the camera sits between you and whoever you're talking to, a little above the story box
    const mid = npc ? { x: (npc.sprite.x + i.x) / 2, y: (npc.sprite.y + i.y) / 2 } : { x: i.x, y: i.y };
    cam.stopFollow();
    this.storyCam = true;
    // the speaker sits in the open part of the screen: above the story box, or (when a picture
    // is up top) between the picture and the box
    const viewH = cam.height / cam.zoom;
    cam.pan(mid.x, mid.y + (vision ? -0.12 : 0.1) * viewH, 450, STORY_EASE, true);
    if (at) {
      this.talkMark = this.add.text(at.x, at.y, '💬', { fontSize: '10px', resolution: 6 }).setOrigin(0.5, 1).setDepth(100001);
      this.tweens.add({ targets: this.talkMark, y: at.y - 3, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  /** Story moments that happen in the town itself. */
  private storyFx(fx: { kind: string; n?: number }) {
    if (fx.kind !== 'coconuts') return;
    // n coconuts drop from the palms, one by one, and land in a row in front of you; each
    // one shows its number as it lands (the counting is done by the story box)
    const i = this.me.info;
    const n = fx.n ?? 0;
    const drops: Phaser.GameObjects.Image[] = [];
    for (let k = 0; k < n; k++) {
      const x = i.x - ((n - 1) * 12) / 2 + k * 12;
      const y = i.y + 14;
      const c = this.add.image(x, y - 70, 'coco').setDepth(y + 100).setAlpha(0);
      drops.push(c);
      this.tweens.add({
        targets: c,
        alpha: 1,
        y,
        delay: k * 260,
        duration: 420,
        ease: 'Bounce.easeOut',
        onStart: () => this.app.sound.pop(),
      });
    }
    // they roll away after a while
    this.time.delayedCall(n * 260 + 5200, () => this.tweens.add({ targets: drops, alpha: 0, duration: 500, onComplete: () => drops.forEach((c) => c.destroy()) }));
  }

  private skyDone = false;
  /** Soft clouds drifting past the Cloud Room (made once, the first time you go in). */
  private cloudSky(room: Room) {
    if (this.skyDone) return;
    this.skyDone = true;
    for (let i = 1; i <= 3; i++) if (!this.textures.exists(`skycloud${i}`)) this.textures.addCanvas(`skycloud${i}`, cloud(i, i !== 2));
    const x0 = room.rx * TS, y0 = room.ry * TS, W = room.w * TS, H = room.h * TS;
    // sky over the empty tiles all round the room (the room itself stays uncovered)
    const g = this.add.graphics().setDepth(-9);
    g.fillStyle(0x9fd4f2, 1);
    const M = 600;
    g.fillRect(x0 - M, y0 - M, W + 2 * M, M);
    g.fillRect(x0 - M, y0 + H, W + 2 * M, M);
    g.fillRect(x0 - M, y0, M, H);
    g.fillRect(x0 + W, y0, M, H);
    const spots: [number, number][] = [[-70, 20], [-40, 120], [-90, 190], [W + 40, 40], [W + 80, 140], [W + 30, 210], [60, -40], [W - 40, -50], [90, H + 30], [W - 70, H + 40], [-120, H - 10], [W + 120, H - 20]];
    spots.forEach(([dx, dy], i) => {
      const img = this.add.image(x0 + dx, y0 + dy, `skycloud${(i % 3) + 1}`).setDepth(-8).setAlpha(0.95);
      this.tweens.add({ targets: img, x: img.x + 18 + (i % 4) * 6, duration: 7000 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });
  }

  /** Inside a room the camera shows only that room; outside, only the town. */
  private applyArea() {
    const room = roomAt(this.me.info.x, this.me.info.y);
    const id = room?.id ?? null;
    if (id === this.area) return;
    this.area = id;
    const cam = this.cameras.main;
    if (room && isRegion(room)) {
      cam.setBounds(room.rx * TS, room.ry * TS, room.w * TS, room.h * TS);
      cam.setBackgroundColor(room.id === 'jungle' ? '#1f3324' : room.id === 'island' ? '#3a6ea8' : '#4b873c');
    } else if (room) {
      // Centre the room on screen (rooms are smaller than most screens).
      const vw = cam.width / cam.zoom,
        vh = cam.height / cam.zoom;
      const w = Math.max(room.w * TS, vw),
        h = Math.max(room.h * TS, vh);
      const cx = (room.rx + room.w / 2) * TS,
        cy = (room.ry + room.h / 2) * TS;
      cam.setBounds(cx - w / 2, cy - h / 2, w, h);
      cam.setBackgroundColor(room.id === 'inn' ? '#9fd4f2' : '#2b1d16');
      if (room.id === 'inn') this.cloudSky(room); // ☁️ your room floats above the clouds
    } else {
      cam.setBounds(0, 0, OUT_W * TS, TOWN_H * TS);
      cam.setBackgroundColor('rgba(0,0,0,0)');
    }
    this.ring.setVisible(!room || isRegion(room));
    bus.emit('region', isRegion(room) ? room!.id : null);
  }

  private updateHouseLabels() {
    for (const r of ROOMS) {
      let n = this.peopleIn(r);
      if (roomAt(this.me.info.x, this.me.info.y)?.id === r.id && !r.private) n++;
      const text = `${r.id === 'studylobby' ? '🎓' : r.mode === 'hall' ? '🎲' : r.mode === 'region' ? '🌱' : r.house ? '' : '📚'}${r.house ? '' : ' '}${bi(ZONE_NAMES[r.id])}${n ? `\n👥 ${n}/${r.capacity}` : ''}`;
      const label = this.houseLabels.get(r.id);
      if (label && label.text !== text) label.setText(text);
      const shown = !LATER.includes(districtOf(r.id) ?? r.id) || isOpen(r.id); // places outside the story stay unnamed until they open
      label?.setVisible(shown);
      // a Lantern House's name hangs under a little Lanna lantern
      const lamp = this.houseLamps.get(r.id);
      if (lamp && label) lamp.setPosition(label.x, label.y - label.height - 1).setVisible(shown);
    }
  }

  private sitDown(table: Table, seat: number) {
    const s = table.seats[seat];
    const i = this.me.info;
    i.table = table.id;
    i.seat = seat;
    i.x = s.x;
    i.y = s.y;
    i.dir = s.face;
    i.moving = false;
    this.app.net.send({ t: 'sit', table: table.id, seat });
    bus.emit('seated', table, seat);
    this.afterSeatsChanged();
  }

  private standUp(send: boolean) {
    const i = this.me.info;
    if (!i.table) return;
    const table = this.world.tableById.get(i.table);
    i.table = null;
    if (table) {
      // step away from the table so we don't stand inside it
      const s = table.seats[i.seat];
      i.x = s.x + Math.sign(s.x - table.x) * 4;
      i.y = s.y + Math.sign(s.y - table.y) * 4 + (s.y === table.y ? 4 : 0);
    }
    if (send) this.app.net.send({ t: 'stand' });
    bus.emit('seated', null);
    this.afterSeatsChanged();
  }

  // ---------- Words to find, and districts that open one by one ----------

  private setupWords() {
    const w = this.world;
    for (const [zone, list] of Object.entries(WORDS) as [ZoneId, Word[]][]) {
      const decos = this.decoImgs.filter((d) => districtOf(zoneAt(d.x, d.y - 4)) === zone);
      for (const word of list) {
        if (word.vendor) continue; // a shopkeeper's things: one tap spot over the shopkeeper (below)
        let at: { x: number; y: number; top: number } | null = null;
        if (word.on) {
          const d = decos.filter((x) => x.key === word.on)[word.nth ?? 0];
          if (d) at = { x: d.x, y: d.y + 6, top: d.y - d.h - 2 };
        } else if (word.npc) {
          const n = w.npcs.find((x) => x.id === word.npc);
          if (n) at = { x: n.ix + 10, y: n.iy, top: n.y - 24 };
        } else if (word.table) {
          const t = w.tables.find((x) => x.id === word.table);
          if (t) at = { x: t.x, y: t.y + 12, top: t.y - 12 };
        }
        if (!at) continue;
        // several words on one thing: their tap spots sit side by side
        const same = this.wordSpots.filter((o) => o.x === at!.x && o.y === at!.y).length;
        const markX = at.x + (same ? (same % 2 ? 1 : -1) * Math.ceil(same / 2) * 12 : 0);
        // no sparkle in the world: the mark is an invisible tap spot (walking up shows the word's button)
        const mark = this.add.text(markX, at.top, '✨', { fontSize: '12px', resolution: 6 }).setOrigin(0.5, 1).setDepth(100001).setAlpha(0);
        mark.setInteractive({ useHandCursor: true }).on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, ev: { stopPropagation: () => void }) => {
          ev.stopPropagation();
          bus.emit('wordTap', word);
        });
        this.wordSpots.push({ word, mark, x: at.x, y: at.y });
      }
    }
    // Shopkeepers with things to learn get one tap spot; talking to them shows the words
    for (const n of w.npcs) {
      const words = Object.values(WORDS)
        .flat()
        .filter((x) => x!.vendor === n.id) as Word[];
      if (!words.length) continue;
      const mark = this.add.text(n.x + 9, n.y - 20, '✨', { fontSize: '12px', resolution: 6 }).setOrigin(0.5, 1).setDepth(100001).setAlpha(0);
      mark.setInteractive({ useHandCursor: true }).on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, ev: { stopPropagation: () => void }) => {
        ev.stopPropagation();
        bus.emit('npc', n.id);
      });
      this.vendorMarks.push({ mark, words });
    }
    this.refreshWords();
    // Mist over the districts that aren't open yet
    for (const z of ZONES) {
      if (!DISTRICTS.includes(z.id) || isOpen(z.id)) continue;
      const [tx, ty, tw, th] = z.rect;
      const g = this.add.graphics().setDepth(99000);
      g.fillStyle(0xf4f7fb, 0.78);
      g.fillRoundedRect(tx * TS + 2, ty * TS + 2, tw * TS - 4, th * TS - 4, 14);
      const name = ZONE_NAMES[z.id];
      const thai = this.app.profile.native === 'th';
      // places outside the story: no name, just a promise that they open after the story
      const text = LATER.includes(z.id) ? `📜\n${thai ? 'เปิดหลังจบเรื่องราว' : 'Opens after the story'}` : `🔒\n${thai ? name.th : name.en}`;
      const label = this.add
        .text((tx + tw / 2) * TS, (ty + th / 2) * TS, text, {
          fontFamily: '"Chakra Petch", sans-serif',
          metrics: thaiMetrics(8),
          fontSize: '8px',
          color: '#6b5a48',
          align: 'center',
          resolution: 6,
        })
        .setOrigin(0.5)
        .setDepth(99001);
      this.fogs.set(z.id, [g, label]);
    }
    bus.on('word', () => this.refreshWords());
    bus.on('wordTap', (word: Word) => collectWord(word.id));
    const clearFog = (z: ZoneId) => {
      const fog = this.fogs.get(z);
      if (!fog) return;
      this.fogs.delete(z);
      this.tweens.add({ targets: fog, alpha: 0, duration: 1400, onComplete: () => fog.forEach((o) => o.destroy()) });
      this.refreshWords();
    };
    bus.on('districtOpen', clearFog);
    bus.on('laterOpen', () => LATER.forEach(clearFog));
  }

  /** Tap spots only for words you haven't collected, in districts that are open. */
  private refreshWords() {
    for (const s of this.wordSpots) s.mark.setVisible(!hasWord(s.word.id) && isOpen(s.word.id.split('.')[0] as ZoneId));
    for (const v of this.vendorMarks) v.mark.setVisible(v.words.some((x) => !hasWord(x.id)) && isOpen(v.words[0].id.split('.')[0] as ZoneId));
  }

  /** Closed districts are misty and you can't walk in (yet). */
  private mayEnter(x: number, y: number) {
    const z = zoneAt(x, y);
    if (isOpen(z)) return true;
    if (Date.now() - this.lockedHintAt > 4000) {
      this.lockedHintAt = Date.now();
      bus.emit('districtLocked', z);
    }
    return false;
  }

  // ---------- Movement ----------

  private blockedAt(px: number, py: number) {
    const tx = Math.floor(px / TS),
      ty = Math.floor(py / TS);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
    return this.world.blocked[ty][tx];
  }
  private collides(x: number, y: number) {
    return this.blockedAt(x - 4, y - 3) || this.blockedAt(x + 3, y - 3) || this.blockedAt(x - 4, y) || this.blockedAt(x + 3, y);
  }

  /** The camera leans a little the way you walk, so you see where you're going. */
  private lead = { x: 0, y: 0 };
  private lookAhead() {
    const i = this.me.info;
    const DIR: Record<number, [number, number]> = { 0: [0, 1], 1: [-1, 0], 2: [1, 0], 3: [0, -1] };
    const [dx, dy] = i.moving && !this.area ? (DIR[i.dir] ?? [0, 0]) : [0, 0];
    this.lead.x += (dx * 18 - this.lead.x) * 0.035;
    this.lead.y += (dy * 12 - this.lead.y) * 0.035;
    this.cameras.main.setFollowOffset(-this.lead.x, -this.lead.y);
  }

  update(time: number, dtMs: number) {
    const dt = Math.min(dtMs, 50) / 1000;
    const i = this.me.info;
    const k = this.keys;

    let vx = 0,
      vy = 0;
    if (!this.app.modalOpen) {
      if (k.A.isDown || k.LEFT.isDown) vx -= 1;
      if (k.D.isDown || k.RIGHT.isDown) vx += 1;
      if (k.W.isDown || k.UP.isDown) vy -= 1;
      if (k.S.isDown || k.DOWN.isDown) vy += 1;
      if (vx === 0 && vy === 0) {
        vx = this.app.joy.x;
        vy = this.app.joy.y;
      }
      if (vx || vy) this.walk = null; // your own steps always win over "walk me there"
      else if (this.walk) [vx, vy] = this.walkStep(i.x, i.y);
    } else this.walk = null;
    const mag = Math.hypot(vx, vy);
    if (mag > 0.15) {
      if (i.table) this.standUp(true);
      const n = Math.min(1, mag);
      const ride = this.me.riding();
      const run = !ride && (this.keys.SHIFT.isDown || (this.walk?.run ?? false)) ? 1.7 : 1; // Shift: run
      const sp = SPEED * (ride ? RIDES[ride]!.speed : run);
      vx = (vx / mag) * n * sp * dt;
      vy = (vy / mag) * n * sp * dt;
      // landed inside something solid (an old door spot, a moved building)? walk out freely
      const stuck = this.collides(i.x, i.y);
      if ((stuck || !this.collides(i.x + vx, i.y)) && this.mayEnter(i.x + vx, i.y)) i.x += vx;
      if ((stuck || !this.collides(i.x, i.y + vy)) && this.mayEnter(i.x, i.y + vy)) i.y += vy;
      i.dir = Math.abs(vx) > Math.abs(vy) ? (vx < 0 ? 1 : 2) : vy < 0 ? 3 : 0;
      i.moving = true;
    } else {
      i.moving = false;
    }

    // Send my position ~10x per second while it changes
    const st = `${Math.round(i.x)},${Math.round(i.y)},${i.dir},${i.moving}`;
    if (st !== this.sentState && time - this.lastSent > 100) {
      this.sentState = st;
      this.lastSent = time;
      this.app.net.send({ t: 'move', x: Math.round(i.x), y: Math.round(i.y), dir: i.dir, moving: i.moving });
    }

    // Smoothly move other players toward their latest position
    for (const a of this.others.values()) {
      if (a.info.table) continue;
      const dx = a.tx - a.info.x,
        dy = a.ty - a.info.y;
      if (Math.hypot(dx, dy) > 80) {
        a.info.x = a.tx;
        a.info.y = a.ty;
      } else {
        const f = Math.min(1, dt * 10);
        a.info.x += dx * f;
        a.info.y += dy * f;
      }
    }

    this.updateLife(Date.now());
    this.checkGates();
    this.updateGuide(time);

    // What can I interact with?
    this.target = i.table ? null : this.findTarget();
    const tk = i.table ? 'stand' : (this.target?.kind ?? '');
    const tid = this.target ? `${tk}:${this.target.x},${this.target.y}` : tk;
    if (tid !== this.lastTargetKey) {
      this.lastTargetKey = tid;
      const labels: Record<string, string> = { seat: 'sit', sign: 'read', npc: 'talk', stand: 'stand', watch: 'watch', door: 'enter', exit: 'leave', lobby: 'tables', visitor: 'helpVisitor', pier: 'floatIt', word: 'lookAt', player: 'actHi5' };
      const t = this.target;
      const room = t && t.kind === 'exit' ? t.room : null;
      bus.emit('interact', t?.kind === 'thing' ? thingLabel(t.thing) : room && isRegion(room) ? (room.id === 'island' ? 'driveBack' : 'walkBack') : (labels[tk] ?? null));
    }

    this.applyArea();

    // Day / night, music mood, footsteps and nature sounds
    const sound = this.app.sound;
    this.atmo.update(time, !!this.area, dtMs);
    sound.setNight(this.atmo.night);
    sound.setCalm(this.area === 'inn' || (!this.area && this.zone === 'garden')); // calm places: the calm version of the song
    if (this.atmo.icon !== this.skyIcon) {
      this.skyIcon = this.atmo.icon;
      bus.emit('sky', this.skyIcon);
    }
    this.stepTimer -= dtMs;
    if (i.moving && this.stepTimer <= 0) {
      this.stepTimer = 290;
      sound.footstep(this.surfaceAt(i.x, i.y));
    }
    this.ambTimer -= dtMs;
    if (this.ambTimer <= 0) {
      this.ambTimer = 1000;
      const outdoors = !this.area;
      sound.setWater(outdoors ? Math.max(0, 1 - (38 * TS - i.y) / 170) : 0); // the canal starts at row 38
      if (outdoors) {
        const leafy = this.zone === 'garden' || this.zone === 'plaza' || this.zone === 'houses';
        if (Math.random() < (leafy ? 0.22 : 0.08)) sound.bird();
      }
    }

    // Zone changes → Khun Thong greets you
    const z = zoneAt(i.x, i.y);
    if (z !== this.zone) {
      this.zone = z;
      bus.emit('zone', z);
    }

    // Voice: decide who I can hear, ~5x per second
    this.voiceTimer -= dtMs;
    if (this.voiceTimer <= 0) {
      this.voiceTimer = 200;
      this.updateVoice();
    }

    // Draw
    const showNames = this.app.settings.names;
    this.me.speaking = Math.max(0, this.me.speaking - dtMs);
    this.me.refresh(showNames, time);
    this.lookAhead();
    for (const a of this.others.values()) {
      a.speaking = Math.max(0, a.speaking - dtMs);
      a.refresh(showNames, time);
    }
    const dirFlip = i.dir === 2;
    this.bird
      .setPosition(Math.round(i.x + (dirFlip ? -7 : 7)), Math.round(i.y - 11 + (i.table ? 2 : 0) + Math.sin(time / 300) * 1.2))
      .setFlipX(i.dir === 1);

    this.ring.clear();
    if (this.app.voice.enabled && this.app.settings.range && !i.table) {
      this.ring.lineStyle(1, 0xfff3b0, 0.55).strokeCircle(i.x, i.y - 4, HEAR_ON);
      this.ring.fillStyle(0xfff3b0, 0.06).fillCircle(i.x, i.y - 4, HEAR_ON);
    }
  }

  private updateVoice() {
    const me = this.me.info;
    const voice = this.app.voice;
    const desired = new Map<string, number>();
    let nearNoVoice: string | null = null;
    let nearStranger: string | null = null;
    let nearVoiced = false;
    const { muted, blocked, pals } = this.app.safety;
    const myRoomObj = roomAt(me.x, me.y);
    const myRoom = myRoomObj?.id ?? null;
    this.updateHouseLabels();
    for (const [id, a] of this.others) {
      const o = a.info;
      const pid = o.pid ?? o.id;
      const theirRoomObj = roomAt(o.x, o.y);
      // blocked, or either of you is in your own room at the inn: no seeing, no voice, either way
      a.hidden = pid in blocked || this.app.hiddenIds.has(o.id) || !!myRoomObj?.private || !!theirRoomObj?.private;
      if (a.hidden) continue;
      let vol = 0;
      const theirRoom = theirRoomObj?.id ?? null;
      if (myRoom !== theirRoom) {
        // walls: people in different rooms (or inside vs outside) can't hear each other
      } else if (myRoom === 'karaoke' && karaSinger()) {
        vol = o.id === karaSinger() ? 1 : 0; // a song is on: only the singer is heard
      } else if (myRoom && myRoomObj?.mode === 'room') {
        vol = 1; // everyone inside the same room hears everyone
      } else if (me.table || o.table) {
        // Tables are private bubbles: only people at the same table hear each other.
        if (me.table && me.table === o.table) vol = 1;
      } else {
        // out in the open: only people you both high fived (tables and rooms are places you chose to join)
        const d = Math.hypot(o.x - me.x, o.y - me.y);
        const limit = voice.isConnected(id) ? HEAR_OFF : HEAR_ON;
        if (d < limit) {
          if (pid in pals) vol = d <= FULL_VOL ? 1 : Math.max(0.12, 1 - (d - FULL_VOL) / (HEAR_OFF - FULL_VOL));
          else if (o.voice) nearStranger = o.name;
        }
      }
      if (vol > 0) {
        if (o.voice) {
          desired.set(id, pid in muted ? 0 : vol); // muted: they can still hear me, I don't hear them
          nearVoiced = true;
        } else nearNoVoice = o.name;
      }
    }
    voice.blocked = new Set([...this.others].filter(([, a]) => a.hidden).map(([id]) => id));
    voice.update(desired);
    this.app.sound.duck(voice.enabled && desired.size > 0);

    // Speaking bubbles
    const lv = voice.levels();
    for (const [id, l] of lv) {
      if (l < 0.035) continue;
      if (id === 'me') this.me.speaking = 350;
      else {
        const a = this.others.get(id);
        if (a) a.speaking = 350;
      }
    }

    // Gentle hints from Khun Thong (at most once a minute)
    const now = Date.now();
    if (now - this.hintedNear > 60000) {
      if (!voice.enabled && nearVoiced) {
        this.hintedNear = now;
        bus.emit('toast', 'someoneNear');
      } else if (voice.enabled && nearNoVoice) {
        this.hintedNear = now;
        bus.emit('hintNoVoice', nearNoVoice);
      } else if (voice.enabled && nearStranger) {
        this.hintedNear = now;
        bus.emit('hintHi5', nearStranger);
      }
    }
  }
}
