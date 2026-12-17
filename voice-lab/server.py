"""Voice Studio: give the game's Thai lines your own voice, on this computer.

  voice-lab/.venv/bin/python voice-lab/server.py      then open http://localhost:8790

Two ways to voice a line:
  🎙 Record  - say it yourself. Saved as client/public/audio/<key>.me.m4a
  🧬 Clone   - F5-TTS Thai (free, open source, runs here) says it in your voice, copied
               from a short article you read (8-12 seconds of it are used). You listen to each draft and keep it or not.
               Kept clones are saved as client/public/audio/<key>.clone.m4a

  📞 Call  - http://localhost:8790/call.html: the story as a phone call. The person you're
               talking to says their line, then you answer the way you'd really say it; the mic
               starts and stops by itself. Listen back after the call and keep the takes you like
               (saved as client/public/audio/<key>.me.m4a, like a recording).

The game plays your recording first, then a kept clone, then the AI voice (speech.ts).
Drafts and your voice sample stay in voice-lab/ (git-ignored). Nothing leaves this computer.
"""

import http.server
import json
import os
import collections
import subprocess
import threading
import time
import traceback
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO = os.path.join(ROOT, 'client', 'public', 'audio')
SAMPLES = os.path.join(HERE, 'samples')
DRAFTS = os.path.join(HERE, 'drafts')
REF = os.path.join(SAMPLES, 'ref.wav')
REF_INFO = os.path.join(SAMPLES, 'ref.json')
ARTICLE_INFO = os.path.join(SAMPLES, 'article.json')
# Your voice sample: a short article read in one take. It covers all five tones, long and
# short vowels, final consonants and questions. The model can only use about 15 seconds,
# so a few sentences (8-12 s) are picked as the sample; you can change which.
ARTICLE = [
    'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์นะคะ',
    'เช้านี้ฉันไปตลาดน้ำ ซื้อข้าวเหนียวมะม่วงกับชาเย็นหนึ่งแก้ว',
    'แม่ค้าใจดีมาก ยิ้มแล้วบอกว่า ขอบคุณค่ะ มาอีกนะ',
    'ตอนบ่ายเรานั่งรถสองแถวไปทะเล ลมเย็นสบาย น้ำใสสีฟ้า',
    'น้องหมาวิ่งเล่นบนหาดทราย ส่วนพี่ชายว่ายน้ำอยู่ไกลๆ',
    'ไปไหนมาคะ กินข้าวหรือยัง วันนี้เหนื่อยไหม',
    'ถ้าคุณอยากเรียนภาษาไทย ลองพูดตามช้าๆ ทีละคำนะคะ',
]
MAX_REF = 12.0

# Practice sentences for the lines the clone finds hard. Each one has the hard words in it, said
# your way. When a practice sentence is recorded, the lines it helps are cloned from it (plus one
# sentence of the article, so it still sounds like the rest), instead of from the usual sample.
PRACTICE = [
    {'text': 'ขอก๋วยเตี๋ยวเส้นเล็กหนึ่งชาม ไม่ใส่ผักนะคะ', 'helps': ['ก๋วยเตี๋ยว']},
]

# How a word is said, where the spelling misleads the model. Used only for cloning; the game
# still shows the real spelling.
SAY = {
    'เช็กบิล': 'เช็กบิน',
    'เช็คบิล': 'เช็กบิน',
}


def say(text: str) -> str:
    for a, b in SAY.items():
        text = text.replace(a, b)
    return text


def helps(p: dict, text: str) -> bool:
    if text in p['helps']:
        return True
    return bool(p.get('has')) and p['has'] in text and not any(text in q['helps'] for q in PRACTICE)


def practice_ref(text: str):
    """(sample file, its text) for a line a recorded practice sentence helps, else None."""
    for i, p in enumerate(PRACTICE):
        f = os.path.join(SAMPLES, f'ref-p{i}.wav')
        if helps(p, text) and os.path.exists(f):
            try:
                return f, json.load(open(f + '.json', encoding='utf-8'))['text']
            except Exception:
                return None
    return None


def build_practice_ref(i: int):
    """The practice sentence, a short pause, then the shortest article sentence that still fits."""
    clip = os.path.join(SAMPLES, f'p{i}.wav')
    out = os.path.join(SAMPLES, f'ref-p{i}.wav')
    d = duration(clip)
    parts, text = [clip], PRACTICE[i]['text']
    fits = [(a['dur'], n, a) for n, a in enumerate(article()) if a.get('dur') and a['use'] and d + 0.3 + a['dur'] <= MAX_REF]
    if fits:
        _, n, a = min(fits)
        gap = os.path.join(SAMPLES, 'gap.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.3', gap], check=True)
        parts += [gap, os.path.join(SAMPLES, f's{n}.wav')]
        text += ' ' + a['text']
    lst = os.path.join(SAMPLES, 'concat-p.txt')
    with open(lst, 'w') as f:
        f.writelines(f"file '{x}'\n" for x in parts)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out], check=True)
    json.dump({'text': text}, open(out + '.json', 'w', encoding='utf-8'), ensure_ascii=False)


def ref_text() -> str:
    try:
        return json.load(open(REF_INFO, encoding='utf-8'))['text']
    except Exception:
        return 'วันนี้อากาศดีมาก เราไปเดินเล่นที่ตลาดกันเถอะ'  # the first, one-sentence sample


def article() -> list:
    try:
        return json.load(open(ARTICLE_INFO, encoding='utf-8'))
    except Exception:
        return [{'text': t, 'dur': None, 'use': False} for t in ARTICLE]


def duration(f: str) -> float:
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout
    return round(float(out.strip() or 0), 2)


def cut_sentence(src: str, i: int, start=None, end=None, clean=0):
    cmd = ['ffmpeg', '-y', '-loglevel', 'error']
    if start is not None:
        cmd += ['-ss', f'{max(0, start):.3f}']
    if end is not None:
        cmd += ['-to', f'{end:.3f}']
    cmd += ['-i', src, '-ac', '1', '-ar', '24000', '-af', DENOISE.get(clean, '') + CLEAN, os.path.join(SAMPLES, f's{i}.wav')]
    subprocess.run(cmd, check=True)


def auto_pick(items: list):
    """Sentences in reading order until the sample is 8-12 seconds long."""
    total = 0.0
    for it in items:
        it['use'] = False
    for it in items:
        if it['dur'] and it['dur'] >= 1.5 and total + it['dur'] + 0.3 <= MAX_REF:
            it['use'] = True
            total += it['dur'] + 0.3
        if total >= 8:
            break


def build_ref(items: list):
    """Joins the chosen sentences (with a short pause) into the sample the clone copies."""
    used = [(i, it) for i, it in enumerate(items) if it['use'] and it['dur']]
    if not used:
        return
    lst = os.path.join(SAMPLES, 'concat.txt')
    gap = os.path.join(SAMPLES, 'gap.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.3', gap], check=True)
    with open(lst, 'w') as f:
        for n, (i, _) in enumerate(used):
            if n:
                f.write(f"file '{gap}'\n")
            f.write(f"file '{os.path.join(SAMPLES, f's{i}.wav')}'\n")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', REF], check=True)
    # the model reads the sample's text too, so it must match what was said
    json.dump({'text': ' '.join(it['text'] for _, it in used)}, open(REF_INFO, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(items, open(ARTICLE_INFO, 'w', encoding='utf-8'), ensure_ascii=False)
# Your voice fits the lines said in a woman's voice (the player, Noi, Lamai, the shopkeepers...)
VOICE = os.environ.get('STUDIO_VOICE', 'f')
for d in (SAMPLES, DRAFTS):
    os.makedirs(d, exist_ok=True)

lock = threading.Lock()
lines: list[dict] = []


def load_lines():
    """Every Thai line the game says in this voice (scripts/audio-list.ts)."""
    out = subprocess.run(
        ['npx', 'tsx', '../scripts/audio-list.ts'],  # tsx: the game's files import each other without .ts
        cwd=os.path.join(ROOT, 'client'), capture_output=True, text=True, check=True, stdin=subprocess.DEVNULL,
    ).stdout
    items = [i for i in json.loads(out) if i['lang'] == 'th' and i['g'] == VOICE]
    story = subprocess.run(
        ['npx', 'tsx', '../scripts/call-list.ts'],
        cwd=os.path.join(ROOT, 'client'), capture_output=True, text=True, check=True, stdin=subprocess.DEVNULL, env=dict(os.environ, STUDIO_VOICE=VOICE),
    ).stdout
    with lock:
        lines[:] = items
        calls[:] = json.loads(story)


calls: list = []  # the story as phone calls (scripts/call-list.ts)


def call_take(key: str) -> str:
    return os.path.join(DRAFTS, f'{key}.call.webm')


def status(key: str) -> str:
    if os.path.exists(os.path.join(AUDIO, f'{key}.me.m4a')):
        return 'me'
    if os.path.exists(os.path.join(AUDIO, f'{key}.clone.m4a')):
        return 'clone'
    if os.path.exists(os.path.join(DRAFTS, f'{key}.wav')):
        return 'draft'
    if os.path.exists(os.path.join(AUDIO, f'{key}.m4a')) or os.path.exists(os.path.join(AUDIO, f'{key}.mp3')):
        return 'ai'
    return 'none'


def current_file(key: str):
    for ext in ('.me.m4a', '.clone.m4a', '.best.m4a', '.m4a', '.mp3'):
        if os.path.exists(os.path.join(AUDIO, key + ext)):
            return key + ext
    return None


def write_manifest():
    files = sorted(f for f in os.listdir(AUDIO) if f.endswith('.mp3') or f.endswith('.m4a'))
    with open(os.path.join(AUDIO, 'manifest.json'), 'w') as f:
        json.dump(files, f, separators=(',', ':'))


# Trim silence at both ends and even out the loudness, so every clip sounds alike.
# Background-noise clean-up after recording (the browser's own noise filter runs first).
# highpass cuts hum and rumble below the voice; afftdn learns the steady noise (a fan,
# air-con, traffic) and takes it out. 0 = off, 1 = light, 2 = strong (can sound a bit thin).
DENOISE = {
    0: '',
    1: 'highpass=f=80,afftdn=nr=12:nf=-50:tn=1,',
    2: 'highpass=f=100,afftdn=nr=24:nf=-42:tn=1,anlmdn=s=0.0008,',
}
CLEAN = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
         'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,'
         'loudnorm=I=-18:TP=-2')


def to_m4a(src: str, dest: str, clean=0):
    tmp = dest + '.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '24000', '-af', DENOISE.get(clean, '') + CLEAN, tmp], check=True)
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '48000', tmp, dest], check=True)
    os.remove(tmp)


# ---------- cloning, one line at a time in the background ----------

jobs: 'collections.deque[str]' = collections.deque()
has_job = threading.Condition(lock)
work = {'current': None, 'waiting': set(), 'error': None, 'lastSecs': None}
tts = None


def speed_for(text: str) -> float:
    # The model rushes short words; slow those down.
    n = len(text.replace(' ', ''))
    return 0.65 if n <= 8 else 0.8 if n <= 20 else 0.9


def worker():
    global tts
    while True:
        with lock:
            while not jobs:
                has_job.wait()
            key = jobs.popleft()
            item = next((i for i in lines if i['key'] == key), None)
            work['current'] = key
        try:
            if item and os.path.exists(REF):
                if tts is None:
                    import soundfile as sf
                    import torch
                    import torchaudio

                    def _load(path, *a, **k):  # torchaudio 2.9+ wants TorchCodec; soundfile does the job
                        data, sr = sf.read(path, dtype='float32', always_2d=True)
                        return torch.from_numpy(data.T.copy()), sr

                    torchaudio.load = _load
                    from f5_tts_th.tts import TTS
                    tts = TTS(model='v1')
                import soundfile as sf
                t = time.time()
                ref, rtext = practice_ref(item['text']) or (REF, ref_text())
                wav = tts.infer(ref_audio=ref, ref_text=say(rtext), gen_text=say(item['text']), step=32, cfg=2.0, speed=speed_for(item['text']))
                sf.write(os.path.join(DRAFTS, f'{key}.wav'), wav, 24000)
                work['lastSecs'] = round(time.time() - t, 1)
                work['error'] = None
        except Exception as e:  # keep going with the next line
            traceback.print_exc()
            work['error'] = f'{type(e).__name__}: {e}'
        finally:
            with lock:
                work['waiting'].discard(key)
                work['current'] = None


threading.Thread(target=worker, daemon=True).start()


def enqueue(keys, first=False):
    """Queues lines to clone; first=True puts them ahead of the rest."""
    with lock:
        if first:
            for k in keys:
                if k in jobs:
                    jobs.remove(k)
            for k in reversed(keys):
                if k != work['current']:
                    work['waiting'].add(k)
                    jobs.appendleft(k)
        else:
            for k in keys:
                if k not in work['waiting'] and k != work['current']:
                    work['waiting'].add(k)
                    jobs.append(k)
        has_job.notify()


# ---------- the web page ----------

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=HERE, **k)

    def log_message(self, *a):
        pass

    def translate_path(self, path):
        p = urllib.parse.urlparse(path).path
        if p.startswith('/audio/'):
            return os.path.join(AUDIO, os.path.basename(p))
        if p.startswith('/drafts/'):
            return os.path.join(DRAFTS, os.path.basename(p))
        return super().translate_path(path)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == '/api/lines':
            with lock:
                items = [dict(i, status=status(i['key']), file=current_file(i['key'])) for i in lines]
                w = {'current': work['current'], 'waiting': len(work['waiting']), 'error': work['error'], 'lastSecs': work['lastSecs']}
            arts = article()
            prac = [dict(p, dur=duration(os.path.join(SAMPLES, f'p{i}.wav')) if os.path.exists(os.path.join(SAMPLES, f'p{i}.wav')) else None,
                         keys=[l['key'] for l in items if helps(p, l['text'])]) for i, p in enumerate(PRACTICE)]
            return self._json({'practice': prac, 'lines': items, 'work': w, 'sample': os.path.exists(REF), 'refText': ref_text(),
                               'article': arts, 'refSecs': duration(REF) if os.path.exists(REF) else 0})
        if u.path == '/api/calls':
            with lock:
                out = [dict(c, turns=[dict(t, file=current_file(t['key']), status=status(t['key']),
                                           take=f"{t['key']}.call.wav" if os.path.exists(os.path.join(DRAFTS, f"{t['key']}.call.wav")) else None)
                                      if 'key' in t else t for t in c['turns']]) for c in calls]
            return self._json({'calls': out, 'voice': VOICE})
        return super().do_GET()

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))
        key = os.path.basename(q.get('key', ''))
        clean = int(q.get('clean', '1')) if q.get('clean', '1') in ('0', '1', '2') else 1
        n = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(n) if n else b''
        try:
            if u.path == '/api/mictest':
                # a short test: the raw take and the cleaned one, to compare
                raw = os.path.join(SAMPLES, 'test.webm')
                open(raw, 'wb').write(body)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', os.path.join(SAMPLES, 'test-raw.wav')], check=True)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', '-af', DENOISE.get(clean, '') + 'loudnorm=I=-18:TP=-2',
                                os.path.join(SAMPLES, 'test-clean.wav')], check=True)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(SAMPLES, 'test-raw.wav'), '-af', 'loudnorm=I=-18:TP=-2',
                                os.path.join(SAMPLES, 'test-before.wav')], check=True)
            elif u.path == '/api/article':
                # the whole article in one take; marks = when each sentence started (seconds)
                marks = json.loads(q.get('marks', '[]'))
                raw = os.path.join(SAMPLES, 'article.webm')
                open(raw, 'wb').write(body)
                full = os.path.join(SAMPLES, 'article.wav')
                # clean the whole take at once: the noise filter learns the room better from a longer recording
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', '-af', DENOISE.get(clean, '').rstrip(',') or 'anull', full], check=True)
                items = article()
                for i, start in enumerate(marks[:len(items)]):
                    end = marks[i + 1] if i + 1 < len(marks) else None
                    cut_sentence(full, i, start - 0.15 if i else None, end)
                    items[i]['dur'] = duration(os.path.join(SAMPLES, f's{i}.wav'))
                auto_pick(items)
                build_ref(items)
            elif u.path == '/api/sentence':
                # one sentence again
                i = int(q.get('i', -1))
                items = article()
                raw = os.path.join(SAMPLES, f's{i}.webm')
                open(raw, 'wb').write(body)
                cut_sentence(raw, i, clean=clean)
                items[i]['dur'] = duration(os.path.join(SAMPLES, f's{i}.wav'))
                build_ref(items)
                json.dump(items, open(ARTICLE_INFO, 'w', encoding='utf-8'), ensure_ascii=False)
            elif u.path == '/api/practice':
                # one practice sentence; then the lines it helps are cloned again from it, next in line
                i = int(q.get('i', -1))
                raw = os.path.join(SAMPLES, f'p{i}.webm')
                open(raw, 'wb').write(body)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', '-af', DENOISE.get(clean, '') + CLEAN,
                                os.path.join(SAMPLES, f'p{i}.wav')], check=True)
                build_practice_ref(i)
                with lock:
                    keys = [l['key'] for l in lines if helps(PRACTICE[i], l['text']) and status(l['key']) not in ('me', 'clone')]
                for k in keys:
                    d = os.path.join(DRAFTS, f'{k}.wav')
                    if os.path.exists(d):
                        os.remove(d)
                enqueue(keys, True)
            elif u.path == '/api/use':
                items = article()
                use = json.loads(body)
                for it, on in zip(items, use):
                    it['use'] = bool(on) and bool(it['dur'])
                total = sum(it['dur'] + 0.3 for it in items if it['use'])
                if total > MAX_REF + 3:
                    return self._json({'ok': False, 'error': f'That is {total:.0f} seconds. The model can only use about 15, so pick fewer sentences.'})
                build_ref(items)
            elif u.path == '/api/record' and key:
                raw = os.path.join(DRAFTS, f'{key}.rec.webm')
                open(raw, 'wb').write(body)
                to_m4a(raw, os.path.join(AUDIO, f'{key}.me.m4a'), clean)
                os.remove(raw)
                write_manifest()
            elif u.path == '/api/calltake' and key:
                # one answer from a call: kept as a draft (and a cleaned copy to listen to) until you keep it
                raw = call_take(key)
                open(raw, 'wb').write(body)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-ar', '24000', '-af', DENOISE.get(clean, '') + CLEAN,
                                os.path.join(DRAFTS, f'{key}.call.wav')], check=True)
                return self._json({'ok': True, 'take': f'{key}.call.wav', 'secs': duration(os.path.join(DRAFTS, f'{key}.call.wav'))})
            elif u.path == '/api/callkeep' and key:
                raw = call_take(key)
                to_m4a(raw, os.path.join(AUDIO, f'{key}.me.m4a'), clean)
                for f in (raw, os.path.join(DRAFTS, f'{key}.call.wav')):
                    if os.path.exists(f):
                        os.remove(f)
                write_manifest()
            elif u.path == '/api/calldrop' and key:
                for f in (call_take(key), os.path.join(DRAFTS, f'{key}.call.wav')):
                    if os.path.exists(f):
                        os.remove(f)
            elif u.path == '/api/clone':
                keys = json.loads(body or b'[]')
                first = q.get('first') == '1' or (isinstance(keys, list) and len(keys) <= 20)  # a few lines: do them next
                if keys == 'missing':  # every line not yet in your voice
                    with lock:
                        keys = [i['key'] for i in lines if status(i['key']) in ('ai', 'none')]
                for k in keys:  # "again": the old draft goes
                    d = os.path.join(DRAFTS, f'{k}.wav')
                    if os.path.exists(d):
                        os.remove(d)
                enqueue(keys, first)
            elif u.path == '/api/stop':
                with lock:
                    work['waiting'].clear()
                    jobs.clear()
            elif u.path == '/api/keep' and key:
                d = os.path.join(DRAFTS, f'{key}.wav')
                to_m4a(d, os.path.join(AUDIO, f'{key}.clone.m4a'))
                os.remove(d)
                write_manifest()
            elif u.path == '/api/drop' and key:
                what = q.get('what')
                f = os.path.join(DRAFTS, f'{key}.wav') if what == 'draft' else os.path.join(AUDIO, f'{key}.{what}.m4a') if what in ('me', 'clone') else None
                if f and os.path.exists(f):
                    os.remove(f)
                    write_manifest()
            elif u.path == '/api/reload':
                load_lines()
            else:
                return self.send_error(404)
        except Exception as e:
            traceback.print_exc()
            return self._json({'ok': False, 'error': str(e)})
        self._json({'ok': True})

    def _json(self, d):
        b = json.dumps(d, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)


if __name__ == '__main__':
    load_lines()
    print(f'Voice Studio: {len(lines)} lines. Open http://localhost:8790', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', 8790), H).serve_forever()
