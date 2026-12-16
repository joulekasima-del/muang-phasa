// Small wrappers around localStorage. Everything still works if storage is blocked.
// (Later: profile + progress move to Supabase with Google login.)

import type { Lang, Look } from '../../shared/protocol';
import type { VoiceG } from './audiokey';

export interface Profile {
  name: string;
  look: Look;
  native: Lang;
  country: string;
  level: 'beginner' | 'some' | 'chat';
  goal: string;
  /** Man's voice + ครับ, or woman's voice + ค่ะ. Missing on profiles made before this was asked. */
  voice?: VoiceG;
  /** The Sky Ferry ticket you filled in on arrival (kept in your passport). */
  ticket?: { seat: string; date: string };
  /** Said they are 18 or older (asked with the house rules). Only adults meet other players for now. */
  adult?: boolean;
  /** Which version of the house rules they agreed to (RULES_V in onboarding.ts). */
  rulesV?: number;
}

export interface Settings {
  uiLang: Lang;
  pron: boolean;
  names: boolean;
  range: boolean;
  volume: number;
  deafen: boolean;
  ptt: boolean;
  music: boolean;
  musicVol: number;
  sfx: boolean;
  dayCycle: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  uiLang: 'en',
  pron: true,
  names: true,
  range: true,
  volume: 1,
  deafen: false,
  ptt: true, // new players start on push-to-talk: nothing is sent until they hold the button
  music: true,
  musicVol: 0.35,
  sfx: true,
  dayCycle: true,
};

function read<T>(key: string): T | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
}

export const loadProfile = () => read<Profile>('mp_profile');
export const saveProfile = (p: Profile) => write('mp_profile', p);
export const clearProfile = () => {
  try {
    localStorage.removeItem('mp_profile');
  } catch {
    /* ignore */
  }
};
export const loadSettings = (): Settings => ({ ...DEFAULT_SETTINGS, ...(read<Partial<Settings>>('mp_settings') ?? {}) });
export const saveSettings = (s: Settings) => write('mp_settings', s);
export const loadNotebook = () => read<string[]>('mp_notebook') ?? [];
export const saveNotebook = (n: string[]) => write('mp_notebook', n);

export interface QuestState {
  date: string;
  prog: Record<string, number>;
  stars: number;
}
export const loadQuests = () => read<QuestState>('mp_quests');
export const saveQuests = (q: QuestState) => write('mp_quests', q);

/** People I muted or blocked, by their stable pid, with the name I saw. */
export interface Safety {
  muted: Record<string, string>;
  blocked: Record<string, string>;
  /** People I high fived (both of us, within seconds): out in the open, voice only opens with them. */
  pals: Record<string, string>;
}
export const loadSafety = (): Safety => ({ muted: {}, blocked: {}, pals: {}, ...(read<Safety>('mp_safety') ?? {}) });
export const saveSafety = (s: Safety) => write('mp_safety', s);

/** Flashcard progress per phrase id: Leitner box (0-6) and next due day (YYYY-MM-DD). */
export type Cards = Record<string, { box: number; due: string }>;
export const loadCards = (): Cards => read<Cards>('mp_cards') ?? {};
export const saveCards = (c: Cards) => write('mp_cards', c);
