// Speaking challenges: the game listens to you say a phrase and scores it.
// Chrome, Edge and Safari: the browser's own speech recognition (free, no key).
// Brave has the feature but no speech service behind it (it stops at once), and Firefox
// has none, so there the game records the clip itself and our server turns it into
// words with Whisper (Workers AI, free daily allowance).

import { SERVER_URL } from './app';

type Rec = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecCtor = new () => Rec;

const getCtor = (): RecCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const STT_URL = SERVER_URL.replace(/^ws/, 'http').replace(/\/ws$/, '/stt');
/** Set once the browser's recognizer turns out not to work; from then on we record instead. */
let nativeBroken = !!(navigator as unknown as { brave?: unknown }).brave;

/** Can this browser listen? */
export const canListen = () => !!getCtor() || !!navigator.mediaDevices?.getUserMedia;

export interface Heard {
  heard: string; // what the browser heard (best match)
  score: number; // 0..1, how close to the target
  stars: 0 | 1 | 2 | 3;
  error?: 'no-speech' | 'denied' | 'failed';
  /** A recording of what you said, to hear next to the model (when this browser can keep one). */
  clip?: Blob;
}

// ---------- scoring ----------

/** 25 → ยี่สิบห้า, so "30 บาท" matches "สามสิบบาท". Up to 9,999. */
function thaiNumber(n: number): string {
  const D = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  if (n === 0) return 'ศูนย์';
  const out: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  if (th) out.push(D[th] + 'พัน');
  if (h) out.push(D[h] + 'ร้อย');
  if (t) out.push(t === 1 ? 'สิบ' : t === 2 ? 'ยี่สิบ' : D[t] + 'สิบ');
  if (u) out.push(u === 1 && n > 10 ? 'เอ็ด' : D[u]);
  return out.join('');
}

const EN_NUM: Record<string, string> = { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten' };

export function normalize(text: string, lang: 'th' | 'en') {
  if (lang === 'th')
    return text
      .normalize('NFC')
      .replace(/[0-9๐-๙,]+/g, (m) => {
        const n = Number(m.replace(/,/g, '').replace(/[๐-๙]/g, (d) => String(d.charCodeAt(0) - 0x0e50)));
        return Number.isFinite(n) && n < 10000 ? thaiNumber(n) : m;
      })
      .replace(/[^฀-๿]/g, '')
      .replace(/[ๆฯ]/g, '');
  return text
    .toLowerCase()
    .replace(/\b(\d+)\b/g, (m) => EN_NUM[m] ?? m)
    .replace(/[’']/g, '')
    .replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 0..1 similarity (edit distance) between what was heard and the target. */
export function similarity(heard: string, target: string, lang: 'th' | 'en') {
  const x = normalize(heard, lang);
  const y = normalize(target, lang);
  if (!x.length || !y.length) return 0;
  const d = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= y.length; j++) {
      const tmp = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (x[i - 1] === y[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return Math.max(0, 1 - d[y.length] / Math.max(x.length, y.length));
}

export const starsFor = (score: number): Heard['stars'] => (score >= 0.85 ? 3 : score >= 0.65 ? 2 : score >= 0.4 ? 1 : 0);

// ---------- listening ----------

let active: Rec | null = null;

type Got = { alts: string[]; error?: Heard['error']; clip?: Blob };

// ---------- keeping a copy of what you said ----------
// The browser's recognizer owns the microphone; on phones a second recorder can starve it,
// so the copy is only kept on computers, and never again on a device where it broke once.
const TAP_OFF = 'mp.tapOff';
const tapOk = () => !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) && typeof MediaRecorder !== 'undefined' && !localStorage.getItem(TAP_OFF);

async function startTap(): Promise<{ stop: () => Promise<Blob | undefined> } | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const rec = new MediaRecorder(stream);
    const parts: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    rec.start();
    return {
      stop: () =>
        new Promise((resolve) => {
          rec.onstop = () => {
            stream.getTracks().forEach((t) => t.stop());
            resolve(parts.length ? new Blob(parts, { type: rec.mimeType }) : undefined);
          };
          try {
            rec.stop();
          } catch {
            stream.getTracks().forEach((t) => t.stop());
            resolve(undefined);
          }
        }),
    };
  } catch {
    return null;
  }
}

/** Listens once (up to ~7 s) and returns every alternative heard. */
export async function listen(lang: 'th' | 'en'): Promise<Got> {
  if (!getCtor() || nativeBroken) return recordAndTranscribe(lang);
  const tap = tapOk() ? await startTap() : null;
  const t0 = performance.now();
  const r = await listenNative(lang);
  const clip = tap ? await tap.stop() : undefined;
  if (tap && r.error === 'failed') localStorage.setItem(TAP_OFF, '1'); // maybe the copy got in the way
  // A recognizer with no service behind it gives up within a moment (or says "network").
  if (r.broken || (r.error === 'no-speech' && performance.now() - t0 < 1500)) {
    nativeBroken = true;
    return recordAndTranscribe(lang);
  }
  return { ...r, clip };
}

function listenNative(lang: 'th' | 'en'): Promise<Got & { broken?: boolean }> {
  return new Promise((resolve) => {
    const Ctor = getCtor()!;
    active?.abort();
    const rec = new Ctor();
    active = rec;
    rec.lang = lang === 'th' ? 'th-TH' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    let done = false;
    const finish = (r: Got & { broken?: boolean }) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (active === rec) active = null;
      resolve(r);
    };
    const timer = window.setTimeout(() => {
      rec.stop();
      window.setTimeout(() => finish({ alts: [], error: 'no-speech' }), 800);
    }, 7000);
    rec.onresult = (e) => {
      const res = e.results[0];
      const alts: string[] = [];
      for (let i = 0; i < (res?.length ?? 0); i++) alts.push(res[i].transcript);
      finish({ alts });
    };
    rec.onerror = (e) =>
      e.error === 'not-allowed'
        ? finish({ alts: [], error: 'denied' })
        : e.error === 'no-speech' || e.error === 'aborted'
          ? finish({ alts: [], error: 'no-speech' })
          : finish({ alts: [], error: 'failed', broken: true }); // network, service-not-allowed, …
    rec.onend = () => finish({ alts: [], error: 'no-speech' });
    try {
      rec.start();
    } catch {
      finish({ alts: [], error: 'failed', broken: true });
    }
  });
}

// ---------- recording fallback (Brave, Firefox) ----------

let stopRec: (() => void) | null = null;

/** Records until you stop talking (or ~7 s), then asks the server what was said. */
async function recordAndTranscribe(lang: 'th' | 'en'): Promise<Got> {
  stopRec?.();
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    return { alts: [], error: (e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'failed' };
  }
  const ctx = new AudioContext();
  await ctx.resume().catch(() => {});
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const chunks: Float32Array[] = [];
  const chunkMs = (4096 / ctx.sampleRate) * 1000;
  let elapsed = 0;
  let floor = 0;
  let spoke = false;
  let quiet = 0;
  const pcm = await new Promise<Float32Array[] | null>((resolve) => {
    let done = false;
    const end = (ok: boolean) => {
      if (done) return;
      done = true;
      stopRec = null;
      proc.disconnect();
      src.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close();
      resolve(ok && spoke ? chunks : null);
    };
    stopRec = () => end(false);
    proc.onaudioprocess = (e) => {
      const d = new Float32Array(e.inputBuffer.getChannelData(0));
      chunks.push(d);
      elapsed += chunkMs;
      let sum = 0;
      for (const v of d) sum += v * v;
      const rms = Math.sqrt(sum / d.length);
      if (elapsed < 300) floor = Math.max(floor, rms); // room noise
      else if (rms > Math.max(0.015, floor * 2.5)) {
        spoke = true;
        quiet = 0;
      } else if (spoke) quiet += chunkMs;
      if ((spoke && quiet > 1100) || elapsed > 7000 || (!spoke && elapsed > 4500)) end(true);
    };
    src.connect(proc);
    proc.connect(ctx.destination); // ScriptProcessor only runs while connected (it outputs silence)
  });
  if (!pcm) return { alts: [], error: 'no-speech' };
  const clip = toWav(pcm, ctx.sampleRate);
  try {
    const res = await fetch(`${STT_URL}?lang=${lang}`, { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: clip });
    const j = (await res.json()) as { text?: string };
    return j.text ? { alts: [j.text], clip } : { alts: [], error: res.ok ? 'no-speech' : 'failed', clip };
  } catch {
    return { alts: [], error: 'failed', clip };
  }
}

/** Joins the chunks, downsamples to 16 kHz mono and wraps it as a 16-bit WAV file. */
function toWav(chunks: Float32Array[], rate: number): Blob {
  const total = chunks.reduce((n, c) => n + c.length, 0);
  const all = new Float32Array(total);
  let o = 0;
  for (const c of chunks) {
    all.set(c, o);
    o += c.length;
  }
  const step = rate / 16000;
  const n = Math.floor(total / step);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  str(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, 16000, true);
  v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * step);
    const b = Math.min(total, Math.floor((i + 1) * step));
    let s = 0;
    for (let j = a; j < b; j++) s += all[j];
    const x = Math.max(-1, Math.min(1, s / Math.max(1, b - a)));
    v.setInt16(44 + i * 2, x * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

/** Listens and scores against one target sentence (the best of the alternatives). */
export async function hear(target: string, lang: 'th' | 'en'): Promise<Heard> {
  const { alts, error, clip } = await listen(lang);
  if (!alts.length) return { heard: '', score: 0, stars: 0, error: error ?? 'no-speech', clip };
  let best = { heard: alts[0], score: 0 };
  for (const a of alts) {
    const sc = similarity(a, target, lang);
    if (sc > best.score) best = { heard: a, score: sc };
  }
  return { ...best, stars: starsFor(best.score), clip };
}

/** Listens and finds which of several answers was said (for answering NPCs by voice). */
export async function hearChoice(options: string[], lang: 'th' | 'en'): Promise<{ index: number; heard: string; score: number; error?: Heard['error'] }> {
  const { alts, error } = await listen(lang);
  if (!alts.length) return { index: -1, heard: '', score: 0, error: error ?? 'no-speech' };
  let best = { index: -1, heard: alts[0], score: 0 };
  for (const a of alts)
    options.forEach((o, i) => {
      const sc = similarity(a, o, lang);
      if (sc > best.score) best = { index: i, heard: a, score: sc };
    });
  return best.score >= 0.5 ? best : { index: -1, heard: best.heard, score: best.score };
}
