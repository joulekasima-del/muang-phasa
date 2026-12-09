import Phaser from 'phaser';
import type { Net } from './net';
import type { Voice } from './voice';
import type { Sound } from './sound';
import type { Profile, Settings, Safety } from './storage';
import type { ChessState, Lang, PlayerInfo, PlayState } from '../../shared/protocol';
import type { TableMeta } from '../../shared/games';
import type { World, RoomId } from './map';

export interface MapInfo {
  world: World;
  me: { x: number; y: number; room: RoomId | null };
  others: { x: number; y: number; room: RoomId | null }[];
  /** Things worth finding: a lost traveller ❓, the story spot ✨. */
  marks?: { x: number; y: number; icon: string; label: string }[];
}

/** Event bus between the game scene and the DOM interface. */
export const bus = new Phaser.Events.EventEmitter();

export interface App {
  profile: Profile;
  settings: Settings;
  learning: Lang;
  net: Net;
  voice: Voice;
  sound: Sound;
  joy: { x: number; y: number }; // virtual joystick vector (mobile)
  modalOpen: boolean;
  /** Display name of a player id (filled in by the scene). */
  nameOf: (id: string) => string;
  /** Name of whoever sits in a seat, or null (filled in by the scene). */
  seatName: (table: string, seat: number) => string | null;
  /** Latest chess game per chess table, from the server. */
  chess: Map<string, ChessState>;
  /** Board Game Sala: host settings and current game per hall table. */
  metas: Map<string, TableMeta>;
  plays: Map<string, PlayState>;
  /** Current info for another player (filled in by the scene). */
  player: (id: string) => PlayerInfo | undefined;
  /** Everyone else I can see in town right now (filled in by the scene). */
  players: () => PlayerInfo[];
  /** Everything the world map needs, read live (filled in by the scene). */
  mapInfo: () => MapInfo | null;
  /** Jump to a spot in town (world map "Go there"). */
  travel: (x: number, y: number) => void;
  /** Is it night in town right now? (filled in by the scene) */
  isNight: () => boolean;
  /** Mutes and blocks (by pid). */
  safety: Safety;
  /** Players the server says to keep apart from me (someone blocked the other, maybe under a new name). */
  hiddenIds: Set<string>;
}

// Where the world server lives. In production this is set at build time
// (VITE_SERVER_URL); locally it's the wrangler dev server on port 8787.
export const SERVER_URL: string =
  import.meta.env.VITE_SERVER_URL || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.hostname}:8787/ws`;
