// Messages exchanged between the game client and the world server.
// Shared by client/ and server/ so both sides agree on the shapes.

export type Lang = 'th' | 'en';

export interface Look {
  skin: number;
  hair: number; // hair style index
  hairColor: number;
  outfit: number;
  extra?: 'apron' | 'chef' | 'farmer';
}

export interface PlayerInfo {
  id: string;
  name: string;
  look: Look;
  native: Lang;
  country: string;
  x: number;
  y: number;
  dir: number; // 0 down, 1 left, 2 right, 3 up
  moving: boolean;
  table: string | null; // table id when seated
  seat: number;
  muted: boolean;
  voice: boolean; // has turned voice on
}

export type ClientMsg =
  | { t: 'join'; name: string; look: Look; native: Lang; country: string; x: number; y: number; dir: number }
  | { t: 'move'; x: number; y: number; dir: number; moving: boolean }
  | { t: 'sit'; table: string; seat: number }
  | { t: 'stand' }
  | { t: 'status'; muted: boolean; voice: boolean }
  | { t: 'signal'; to: string; data: unknown } // WebRTC voice handshake, relayed to one player
  | { t: 'table'; data: unknown }; // table event (conversation card, timer), relayed to the same table

export type ServerMsg =
  | { t: 'welcome'; id: string; players: PlayerInfo[] }
  | { t: 'add'; p: PlayerInfo }
  | { t: 'remove'; id: string }
  | { t: 'move'; id: string; x: number; y: number; dir: number; moving: boolean }
  | { t: 'sit'; id: string; table: string; seat: number }
  | { t: 'sitDenied'; table: string; seat: number }
  | { t: 'stand'; id: string }
  | { t: 'status'; id: string; muted: boolean; voice: boolean }
  | { t: 'signal'; from: string; data: unknown }
  | { t: 'table'; from: string; data: unknown }
  | { t: 'full' };
