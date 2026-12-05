// Speaking challenges: the game listens to you say a phrase and scores it.
// Uses the browser's own speech recognition (free, no key). Chrome and Edge send the
// audio to their speech service; Safari may recognise on the device. Firefox has none,
// so the 🎤 buttons are hidden there.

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

/** Can this browser listen? */
export const canListen = () => !!getCtor();

export interface Heard {
  heard: string; // what the browser heard (best match)
  score: number; // 0..1, how close to the target
  stars: 0 | 1 | 2 | 3;
  error?: 'no-speech' | 'denied' | 'failed';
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

/** Listens once (up to ~7 s) and returns every alternative the browser heard. */
export function listen(lang: 'th' | 'en'): Promise<{ alts: string[]; error?: Heard['error'] }> {
  return new Promise((resolve) => {
    const Ctor = getCtor();
    if (!Ctor) return resolve({ alts: [], error: 'failed' });
    active?.abort();
    const rec = new Ctor();
    active = rec;
    rec.lang = lang === 'th' ? 'th-TH' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    let done = false;
    const finish = (r: { alts: string[]; error?: Heard['error'] }) => {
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
    rec.onerror = (e) => finish({ alts: [], error: e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : e.error === 'no-speech' ? 'no-speech' : 'failed' });
    rec.onend = () => finish({ alts: [], error: 'no-speech' });
    try {
      rec.start();
    } catch {
      finish({ alts: [], error: 'failed' });
    }
  });
}

/** Listens and scores against one target sentence (the best of the alternatives). */
export async function hear(target: string, lang: 'th' | 'en'): Promise<Heard> {
  const { alts, error } = await listen(lang);
  if (!alts.length) return { heard: '', score: 0, stars: 0, error: error ?? 'no-speech' };
  let best = { heard: alts[0], score: 0 };
  for (const a of alts) {
    const sc = similarity(a, target, lang);
    if (sc > best.score) best = { heard: a, score: sc };
  }
  return { ...best, stars: starsFor(best.score) };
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
