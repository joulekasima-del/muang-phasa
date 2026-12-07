// Records the game's Thai lines with Gemini text-to-speech (free tier), the way
// Thai Talk Breaks does: each speaker has their own Gemini voice and a short
// description of how they talk. English lines keep the Microsoft voices
// (scripts/make_audio.py).
//
//   node --experimental-strip-types scripts/audio-list.ts > scripts/.audio-list.json
//   node --experimental-strip-types scripts/gemini_audio.ts            # carry on where it stopped
//   node --experimental-strip-types scripts/gemini_audio.ts --limit 10 # only a few lines (a test)
//   node --experimental-strip-types scripts/gemini_audio.ts --who noi,ken,lamai
//
// The free tier allows only about 10 speech requests a day, so lines go to Gemini
// in packs of up to 10, said with a long pause between them, and are cut apart at
// the pauses. Each clip is then transcribed back by Gemini; a clip whose Thai
// doesn't come back close to the script is made again (best of 3 kept).
// When the daily limit is reached it stops; run it again the next day.
//
// Output: client/public/audio/<key>.m4a (the game prefers these over the .mp3),
// the manifest, scripts/gemini-audio.json (what was made), and a review list for a
// native ear, docs/thai-voices.md.
//
// The API key is read from GEMINI_API_KEY or .env.local (git-ignored), never printed.
// macOS only (afconvert makes the .m4a files).

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

type Who = 'me' | 'noi' | 'ken' | 'lamai';
type G = 'm' | 'f';
interface Item {
  key: string;
  lang: 'th' | 'en';
  g: G;
  who: Who;
  text: string;
}
interface Clip {
  key: string;
  text: string;
  voice: string;
  heard: string;
  score: number;
  /** Changes when the voice, its style or the Thai changes, so the clip is made again. */
  sig: string;
}

/** Each speaker's Gemini voice and how they talk (told to the model in English). */
const VOICES: Record<`${Who}-${G}`, { gemini: string; style: string } | undefined> = {
  'me-f': { gemini: 'Sulafat', style: 'like a warm, friendly young Thai woman chatting with a new friend, speaking clearly and a little slowly for a learner' },
  'me-m': { gemini: 'Achird', style: 'like a friendly, relaxed young Thai man chatting with a new friend, speaking clearly and a little slowly for a learner' },
  'noi-f': { gemini: 'Gacrux', style: 'like a kind, motherly Thai auntie who runs a tea stall, speaking clearly and a little slowly for a learner' },
  'lamai-f': { gemini: 'Laomedeia', style: 'like a lively, cheerful Thai market seller calling out to customers, speaking clearly and a little slowly for a learner' },
  'ken-m': { gemini: 'Umbriel', style: 'like an easy-going, smiley ramen chef welcoming a customer, speaking clearly and a little slowly for a learner' },
  'noi-m': undefined,
  'lamai-m': undefined,
  'ken-f': undefined,
};

const ROOT = process.cwd();
const AUDIO = path.join(ROOT, 'client', 'public', 'audio');
const LIST = path.join(ROOT, 'scripts', '.audio-list.json');
const MADE = path.join(ROOT, 'scripts', 'gemini-audio.json');
const REVIEW = path.join(ROOT, 'docs', 'thai-voices.md');
const API = 'https://generativelanguage.googleapis.com/v1beta/models';
// Thai Talk Breaks found 3.8-flash-tts and -lite-tts add seconds of noise after a line; 3.1 doesn't.
const TTS_MODEL = 'gemini-3.1-flash-tts-preview';
const CHECK_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash'];
const PASS = 0.8;
const TRIES = 3;
const PACK = 10;
const RATE = 24_000;
const FRAME = RATE / 50; // 20 ms

const sig = (v: { gemini: string; style: string }, text: string) => createHash('sha1').update(`${v.gemini}|${v.style}|${text}`).digest('hex').slice(0, 8);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};

// ---------- Gemini ----------

function apiKey(): string {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  const file = path.join(ROOT, '.env.local');
  if (existsSync(file)) {
    const match = readFileSync(file, 'utf8').match(/^GEMINI_API_KEY=(.+)$/m);
    if (match) return match[1].trim().replace(/^["']|["']$/g, '');
  }
  throw new Error('No GEMINI_API_KEY: add a line GEMINI_API_KEY=... to .env.local');
}

class DailyLimit extends Error {}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string; inlineData?: { data: string } }[] } }[];
}

/** POSTs to one of the models, moving on when a model is busy or out of quota. */
async function generate(models: string[], body: unknown): Promise<GeminiResponse> {
  const key = apiKey();
  for (let attempt = 0; attempt < 6; attempt++) {
    let waitFor = 0;
    let allDaily = true;
    for (const model of models) {
      const res = await fetch(`${API}/${model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(90_000),
      }).catch((e: Error) => ({ ok: false, status: 0, text: async () => e.message }) as unknown as Response);
      if (res.ok) return (await res.json()) as GeminiResponse;
      const text = await res.text();
      if (res.status === 429) {
        if (!/PerDay|per day|daily/i.test(text)) allDaily = false;
        const retry = text.match(/"retryDelay":\s*"(\d+)s"/);
        waitFor = Math.max(waitFor, retry ? Number(retry[1]) * 1000 : 20_000);
        continue;
      }
      allDaily = false;
      if ([0, 404, 500, 503].includes(res.status)) continue;
      throw new Error(`${model}: ${res.status} ${text.slice(0, 300)}`);
    }
    if (allDaily && waitFor) throw new DailyLimit(`The free daily limit is used up for ${models.join(', ')}.`);
    await sleep(Math.min(waitFor || 5_000, 65_000));
  }
  throw new Error('Gemini kept failing; try again later.');
}

/** Says several lines in one voice, with a long pause after each. Returns 24 kHz 16-bit PCM. */
async function speakPack(v: { gemini: string; style: string }, thai: string[]): Promise<Buffer> {
  const text =
    thai.length === 1
      ? `Say this Thai ${v.style}: ${thai[0]}`
      : `Say these Thai lines ${v.style}. Say each line once, in order, with a long pause of about two seconds after each line. Say nothing else.\n\n${thai.join('\n')}`;
  const json = await generate([TTS_MODEL], {
    contents: [{ parts: [{ text }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v.gemini } } } },
  });
  const data = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
  if (!data) throw new Error(`No audio back for ${v.gemini}`);
  return Buffer.from(data, 'base64');
}

async function transcribe(wavData: Buffer): Promise<string> {
  const json = await generate(CHECK_MODELS, {
    contents: [
      {
        parts: [
          { inlineData: { mimeType: 'audio/wav', data: wavData.toString('base64') } },
          { text: 'Transcribe this Thai speech exactly, in Thai script, with tone marks as spoken. Output only the transcript.' },
        ],
      },
    ],
    generationConfig: { temperature: 0 },
  });
  return String(json?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '').trim();
}

// ---------- audio ----------

/** Cuts a pack into its spoken lines at pauses of 0.7 s or more; null if the count doesn't match. */
function split(pcm: Buffer, count: number): Buffer[] | null {
  const frames = Math.floor(pcm.length / 2 / FRAME);
  const loud: boolean[] = [];
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let i = 0; i < FRAME; i++) {
      const v = pcm.readInt16LE((f * FRAME + i) * 2);
      sum += v * v;
    }
    loud.push(Math.sqrt(sum / FRAME) > 300);
  }
  let runs: [number, number][] = [];
  for (let f = 0; f < frames; f++) {
    if (!loud[f]) continue;
    const last = runs[runs.length - 1];
    if (last && f - last[1] < 35) last[1] = f;
    else runs.push([f, f]);
  }
  runs = runs.filter(([a, b]) => b - a >= 8); // drop clicks shorter than 0.16 s
  while (runs.length > count) {
    let at = 1;
    for (let i = 2; i < runs.length; i++) if (runs[i][0] - runs[i - 1][1] < runs[at][0] - runs[at - 1][1]) at = i;
    runs.splice(at - 1, 2, [runs[at - 1][0], runs[at][1]]);
  }
  if (runs.length !== count) return null;
  return runs.map(([a, b]) => pcm.subarray(Math.max(0, (a - 4) * FRAME) * 2, Math.min(frames * FRAME, (b + 10) * FRAME) * 2));
}

function wav(pcm: Buffer): Buffer {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

/** 25 → ยี่สิบห้า (the checker often writes spoken numbers as digits). Up to 9,999. */
function thaiNumber(n: number): string {
  const D = ['', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  if (n === 0) return 'ศูนย์';
  const parts: string[] = [];
  const th = Math.floor(n / 1000);
  const h = Math.floor((n % 1000) / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  if (th) parts.push(D[th] + 'พัน');
  if (h) parts.push(D[h] + 'ร้อย');
  if (t) parts.push(t === 1 ? 'สิบ' : t === 2 ? 'ยี่สิบ' : D[t] + 'สิบ');
  if (u) parts.push(u === 1 && n > 10 ? 'เอ็ด' : D[u]);
  return parts.join('');
}
const normalizeThai = (t: string) =>
  t
    .normalize('NFC')
    .replace(/[0-9๐-๙,]+/g, (m) => {
      const n = Number(m.replace(/,/g, '').replace(/[๐-๙]/g, (d) => String(d.charCodeAt(0) - 0x0e50)));
      return Number.isFinite(n) && n < 10000 ? thaiNumber(n) : m;
    })
    .replace(/[^฀-๿]/g, '')
    .replace(/[ๆฯ]/g, '');
function similarity(a: string, b: string) {
  const x = normalizeThai(a);
  const y = normalizeThai(b);
  if (!x.length && !y.length) return 1;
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
  return 1 - d[y.length] / Math.max(x.length, y.length);
}

// ---------- outputs ----------

function writeManifest() {
  const files = readdirSync(AUDIO).filter((f) => f.endsWith('.mp3') || f.endsWith('.m4a'));
  writeFileSync(path.join(AUDIO, 'manifest.json'), JSON.stringify(files.sort()));
}

function writeOutputs(clips: Map<string, Clip>, total: number) {
  const list = [...clips.values()].sort((a, b) => a.voice.localeCompare(b.voice) || a.text.localeCompare(b.text));
  writeFileSync(MADE, JSON.stringify(list, null, 1) + '\n');
  writeManifest();
  const rows = list.map((c) => `| ${c.voice} | ${c.text} | ${c.heard.replace(/\|/g, '/')} | ${c.score.toFixed(2)}${c.score < PASS ? ' ⚠️' : ''} |`);
  writeFileSync(
    REVIEW,
    [
      '# Thai voices: review list',
      '',
      `Made by \`scripts/gemini_audio.ts\` with Gemini text-to-speech (free tier). ${list.length} of ${total} Thai lines so far; the rest still use the Microsoft voices.`,
      '',
      'Each clip was transcribed back by Gemini to check it says the right Thai. **Heard** is what the checker heard; **Match** is how close that is to the script (1.00 = the same). ⚠️ marks clips below ' +
        PASS +
        ': listen to those first. This is an automatic check, not a native-speaker check: tones especially need a native ear.',
      '',
      '| Voice | Thai | Heard | Match |',
      '|---|---|---|---|',
      ...rows,
      '',
    ].join('\n'),
  );
}

// ---------- main ----------

async function main() {
  const items = (JSON.parse(readFileSync(LIST, 'utf8')) as Item[]).filter((i) => i.lang === 'th');
  const clips = new Map<string, Clip>(existsSync(MADE) ? (JSON.parse(readFileSync(MADE, 'utf8')) as Clip[]).map((c) => [c.key, c]) : []);
  for (const c of clips.values()) c.score = Math.max(c.score, similarity(c.heard, c.text)); // re-check with the latest rules
  const want = new Set(items.map((i) => i.key));
  for (const k of [...clips.keys()]) if (!want.has(k)) clips.delete(k); // sentence no longer in the game
  // (your own voice, .me.m4a and .clone.m4a from voice-lab/, is never removed)
  for (const f of readdirSync(AUDIO)) if (f.endsWith('.m4a') && !/\.(me|clone)\.m4a$/.test(f) && !want.has(f.slice(0, -4))) rmSync(path.join(AUDIO, f));

  let todo = items.filter((i) => {
    const v = VOICES[`${i.who}-${i.g}`]!;
    const c = clips.get(i.key);
    return !c || c.sig !== sig(v, i.text) || !existsSync(path.join(AUDIO, `${i.key}.m4a`));
  });
  console.log(`${items.length} Thai lines; ${items.length - todo.length} done; ${todo.length} to make.`);
  const who = arg('who'); // e.g. --who noi,ken,lamai
  if (who) todo = todo.filter((i) => who.split(',').includes(i.who));
  const limit = Number(arg('limit') ?? 0);
  if (limit) todo = todo.slice(0, limit);

  const tmp = mkdtempSync(path.join(os.tmpdir(), 'mp-voices-'));
  let made = 0;
  const save = (item: Item, best: { pcm: Buffer; heard: string; score: number }) => {
    const v = VOICES[`${item.who}-${item.g}`]!;
    const wavFile = path.join(tmp, 'clip.wav');
    writeFileSync(wavFile, wav(best.pcm));
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '48000', wavFile, path.join(AUDIO, `${item.key}.m4a`)]);
    clips.set(item.key, { key: item.key, text: item.text, voice: `${item.who}-${item.g} (${v.gemini})`, heard: best.heard, score: best.score, sig: sig(v, item.text) });
    made++;
    console.log(`${best.score >= PASS ? '✓' : '⚠️'} ${item.who}-${item.g} ${item.text}  (${best.score.toFixed(2)}: ${best.heard})`);
  };

  try {
    // One speaker at a time, so a pack is always one voice.
    for (const who of [...new Set(todo.map((i) => `${i.who}-${i.g}` as const))]) {
      const v = VOICES[who]!;
      let pending = todo.filter((i) => `${i.who}-${i.g}` === who);
      const best = new Map<Item, { pcm: Buffer; heard: string; score: number }>();
      for (let round = 0; round < TRIES && pending.length; round++) {
        const size = round === TRIES - 1 ? 1 : PACK; // last round: one line per request
        const failed: Item[] = [];
        for (let i = 0; i < pending.length; i += size) {
          const pack = pending.slice(i, i + size);
          const parts = split(await speakPack(v, pack.map((l) => l.text)), pack.length);
          if (!parts) {
            console.log(`  ${who}: a pack of ${pack.length} didn't split cleanly; trying again`);
            failed.push(...pack);
            continue;
          }
          for (const [j, item] of pack.entries()) {
            const pcm = parts[j];
            const seconds = pcm.length / 2 / RATE;
            const heard = await transcribe(wav(pcm));
            // A clip much longer than the line probably has extra speech or noise.
            const score = seconds > 1.2 + item.text.length * 0.25 ? 0 : similarity(heard, item.text);
            const old = best.get(item);
            if (!old || score > old.score) best.set(item, { pcm, heard, score });
            if (best.get(item)!.score >= PASS) save(item, best.get(item)!);
            else failed.push(item);
          }
          writeOutputs(clips, items.length);
        }
        pending = failed;
      }
      for (const item of pending) if (best.has(item)) save(item, best.get(item)!);
    }
  } catch (error) {
    if (!(error instanceof DailyLimit)) throw error;
    console.warn(`\nStopped: ${error.message} Run it again tomorrow; it carries on where it left off.`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
    writeOutputs(clips, items.length);
  }
  console.log(`Made ${made} clips; ${clips.size} of ${items.length} Thai lines now use Gemini. Review list: docs/thai-voices.md`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
