// Free pronunciation using the browser's built-in text-to-speech.

import type { Lang } from '../../shared/protocol';

export function speak(text: string, lang: Lang) {
  if (!('speechSynthesis' in window)) return;
  // "ครับ / ค่ะ" → say just the first option
  const clean = text.split(' / ')[0];
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = lang === 'th' ? 'th-TH' : 'en-US';
  const voices = speechSynthesis.getVoices();
  const v = voices.find((x) => x.lang.replace('_', '-').startsWith(u.lang)) ?? voices.find((x) => x.lang.startsWith(lang));
  if (v) u.voice = v;
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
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
