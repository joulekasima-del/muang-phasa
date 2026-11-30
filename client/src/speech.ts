// Pronunciation. Every sentence in the game has a natural-sounding recording
// (made once with scripts/make_audio.py and shipped in public/audio).
// Anything without a recording falls back to the browser's own voice.

import type { Lang } from '../../shared/protocol';
import { audioKey, speakable } from './audiokey';
import { bus } from './app';

const BASE = `${import.meta.env.BASE_URL}audio/`;
let recorded: Set<string> = new Set();
const ready = fetch(`${BASE}manifest.json`)
  .then((r) => (r.ok ? r.json() : []))
  .then((keys: string[]) => {
    recorded = new Set(keys);
  })
  .catch(() => {});

let current: HTMLAudioElement | null = null;

export function speak(text: string, lang: Lang) {
  void ready.then(() => {
    const key = audioKey(text, lang);
    current?.pause();
    if (recorded.has(key)) {
      const a = new Audio(BASE + key + '.mp3');
      current = a;
      a.play().catch(() => browserVoice(text, lang));
    } else browserVoice(text, lang);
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

function pickVoice(lang: Lang) {
  if (!voices.length) loadVoices();
  const matching = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang));
  return matching.find((v) => PREFERRED[lang].test(v.name)) ?? matching[0] ?? null;
}

let warned = false;
function browserVoice(text: string, lang: Lang) {
  if (!('speechSynthesis' in window)) return;
  const voice = pickVoice(lang);
  if (!voice) {
    // Never let an English voice read Thai (it sounds like nonsense).
    if (!warned) bus.emit('toast', 'noVoice');
    warned = true;
    return;
  }
  const u = new SpeechSynthesisUtterance(speakable(text));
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
