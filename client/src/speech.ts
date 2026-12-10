// Pronunciation. Every sentence in the game has a natural-sounding recording
// (made once with scripts/make_audio.py and shipped in public/audio).
// Anything without a recording falls back to the browser's own voice.

import type { Lang } from '../../shared/protocol';
import { audioKey, spoken, type VoiceG } from './audiokey';
import { bus } from './app';

const BASE = `${import.meta.env.BASE_URL}audio/`;
/**
 * Recording key → file. The best voice wins: your own recording (.me.m4a), then a clone
 * of your voice you kept (.clone.m4a), both made in voice-lab/; then the take the voice
 * judge picked (.best.m4a, voice-lab/revoice.py); then Gemini (.m4a); then Microsoft (.mp3).
 */
const RANK: Record<string, number> = { '.me.m4a': 5, '.clone.m4a': 4, '.best.m4a': 3, '.m4a': 2, '.mp3': 1 };
const recorded = new Map<string, string>();
const rankOf = new Map<string, number>();
const ready = fetch(`${BASE}manifest.json`)
  .then((r) => (r.ok ? r.json() : []))
  .then((files: string[]) => {
    for (const f of files) {
      const m = f.match(/^(.+?)(\.me\.m4a|\.clone\.m4a|\.best\.m4a|\.m4a|\.mp3)$/);
      const [key, file, rank] = m ? [m[1], f, RANK[m[2]]] : [f, `${f}.mp3`, 1];
      if (rank > (rankOf.get(key) ?? 0)) {
        recorded.set(key, file);
        rankOf.set(key, rank);
      }
    }
  })
  .catch(() => {});

let current: HTMLAudioElement | null = null;

/** The player's own voice (from their profile): used for everything except NPC lines. */
let myVoice: VoiceG = 'f';
export function setMyVoice(g: VoiceG | undefined) {
  myVoice = g ?? 'f';
}

/** Plays a sentence; `voice` picks a man's or woman's voice (defaults to the player's own). */
export function speak(text: string, lang: Lang, voice: VoiceG = myVoice) {
  void ready.then(() => {
    const key = audioKey(text, lang, voice);
    current?.pause();
    const file = recorded.get(key);
    if (file) {
      const a = new Audio(BASE + file);
      current = a;
      a.play().catch(() => browserVoice(text, lang, voice));
    } else browserVoice(text, lang, voice);
  });
}

// ---------- Fallback: the browser's voices ----------

// Voices load late (the first call often returns none), so keep the list fresh.
let voices: SpeechSynthesisVoice[] = [];
function loadVoices() {
  if ('speechSynthesis' in window) voices = speechSynthesis.getVoices();
}
loadVoices();
if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

const PREFERRED: Record<Lang, RegExp> = {
  th: /Premwadee|Niwat|Achara|Narisa|Google|Kanya/i,
  en: /Google US English|Ava|Jenny|Aria|Samantha|Alex|Daniel/i,
};

const MALE = /Niwat|Andrew|Brian|Guy|Daniel|Alex|Fred|Male/i;

function pickVoice(lang: Lang, g: VoiceG) {
  if (!voices.length) loadVoices();
  const matching = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang));
  const byGender = matching.filter((v) => MALE.test(v.name) === (g === 'm'));
  return byGender.find((v) => PREFERRED[lang].test(v.name)) ?? byGender[0] ?? matching.find((v) => PREFERRED[lang].test(v.name)) ?? matching[0] ?? null;
}

let warned = false;
function browserVoice(text: string, lang: Lang, g: VoiceG) {
  if (!('speechSynthesis' in window)) return;
  const voice = pickVoice(lang, g);
  if (!voice) {
    // Never let an English voice read Thai (it sounds like nonsense).
    if (!warned) bus.emit('toast', 'noVoice');
    warned = true;
    return;
  }
  const u = new SpeechSynthesisUtterance(spoken(text, g));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85;
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  // Chrome sometimes drops an utterance spoken in the same tick as cancel()
  setTimeout(() => speechSynthesis.speak(u), 60);
}

/** A soft two-note chime (used when the half-half timer switches language). */
export function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.start(t);
      o.stop(t + 0.55);
    });
    setTimeout(() => void ctx.close(), 1500);
  } catch {
    /* no audio */
  }
}
