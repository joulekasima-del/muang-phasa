"""Voices the game's Thai lines with the Gemini voices chosen by ear (women and men).

    cd client && npx tsx ../scripts/audio-list.ts > ../voice-lab/judge/list.json
    voice-lab/.venv/bin/python voice-lab/gemini_voice.py [--limit N] [--batch 10] [--status]

(voice-lab/daily_voices.sh does both, once a day, until every line is done.)

Who gets which voice (by who says the line, from scripts/audio-list.ts):
  Gacrux     (older, motherly)  the aunties and grannies: Pa Jit, Auntie Lamai, the ghost aunties, Yai Bua, Granny Phlu
  Laomedeia  (lively, cheerful) the younger women: Nong Fah, Mint, Pui, Nam, Postie Mo, the mirror, Nang Tani
  Sulafat    (warm, friendly)   every other woman: you, Khun Malee, and the town's words
  Puck       (upbeat, young)    you, when you're a man, and the young men: Little Yak, your partner
  Charon     (calm, clear)      every other man: the town's words, Phaya Naga, Khun Thong, the uncles, the ghosts
                                (an older "uncle" voice hasn't been chosen yet; Charon stands in)

Order: lines with no voice at all first (new story lines), then your clone's lines, then the rest,
then one more try for lines that failed the check.

The free tier allows only 10 requests a day, so each request reads about twenty lines with a pause after
each, and the audio is cut at the pauses. Every piece is checked by the recogniser (at least 90% of
the words heard) before it replaces the game's file (client/public/audio/<key>.best.m4a). If the
pieces don't line up, the batch is halved and tried again. Lines your clone made go first.
Progress is saved to voice-lab/judge/gemini.json: stop any time, run again tomorrow to go on.
The key is read from .env.local and never printed.
"""
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO = os.path.join(ROOT, 'client', 'public', 'audio')
STATE = os.path.join(HERE, 'judge', 'gemini.json')
OLD = os.path.join(HERE, 'judge', 'old-clones')  # your clone's files, moved out of the game (kept)
sys.path.insert(0, HERE)
import revoice as R  # noqa: E402  (score, keep, write_manifest)

TTS_MODEL = 'gemini-3.1-flash-tts-preview'
VOICE_OF = {**{w: 'Gacrux' for w in ['jit', 'lamai', 'jum', 'taew', 'bua', 'phlu', 'yim']},
            **{w: 'Laomedeia' for w in ['fah', 'mint', 'mint2', 'pui', 'nam', 'mo', 'krajok', 'partner', 'tani']}}
YOUNG_MEN = {'you', 'partner', 'smallyak', 'punch'}  # Mr Punchline, the quick young comic


def voice_for(x):
    if x['g'] == 'f':
        return VOICE_OF.get(x['who'], 'Sulafat')
    return 'Puck' if x['who'] in YOUNG_MEN else 'Charon'


VOICES = ['Sulafat', 'Gacrux', 'Laomedeia', 'Charon', 'Puck']
STYLE = {
    'Sulafat': 'like a warm, friendly young Thai woman chatting with a new friend',
    'Gacrux': 'like a kind, warm Thai auntie',
    'Laomedeia': 'like a cheerful young Thai woman',
    'Charon': 'like a calm, friendly Thai man',
    'Puck': 'like a cheerful, playful young Thai man',
}


class DailyLimit(Exception):
    pass


def key():
    for line in open(os.path.join(ROOT, '.env.local')):
        if line.startswith('GEMINI_API_KEY='):
            return line.split('=', 1)[1].strip().strip('"')
    raise SystemExit('No GEMINI_API_KEY in .env.local')


def ask(voice, lines, wav):
    """One request: the lines read in order, a pause after each → wav (24 kHz mono)."""
    text = (f'Read these Thai lines {STYLE[voice]}, clearly and a little slowly for a learner. '
            'Read each line once, in order. After every line stay completely silent for two seconds. '
            'Say nothing else.\n\n' + '\n'.join(lines))
    body = json.dumps({
        'contents': [{'parts': [{'text': text}]}],
        'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}},
    }).encode()
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{TTS_MODEL}:generateContent'
    for attempt in range(5):
        req = urllib.request.Request(url, data=body, headers={'Content-Type': 'application/json', 'x-goog-api-key': key()})
        try:
            with urllib.request.urlopen(req, timeout=240) as r:
                j = json.load(r)
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()
            if e.code == 429 and re.search(r'PerDay|per day|daily', msg, re.I):  # the free tier: 10 requests a day
                raise DailyLimit(msg)
            print(f'  {voice}: {e.code}, waiting', flush=True)
            if e.code in (429, 500, 503) and attempt < 4:
                time.sleep(65)
                continue
            raise
    else:
        raise RuntimeError('no answer')
    parts = j['candidates'][0]['content']['parts']
    data = next(p['inlineData']['data'] for p in parts if 'inlineData' in p)
    raw = wav + '.pcm'
    open(raw, 'wb').write(base64.b64decode(data))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw, wav], check=True)
    os.remove(raw)


def speech_spans(wav, d):
    """Where the speech is, between pauses of at least `d` seconds."""
    out = subprocess.run(['ffmpeg', '-i', wav, '-af', f'silencedetect=noise=-40dB:d={d}', '-f', 'null', '-'], capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    total = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
    spans, at = [], 0.0
    for s, e in zip(starts, ends + [None] * (len(starts) - len(ends))):
        if s - at > 0.15:
            spans.append((at, s))
        at = e if e is not None else total
    if total - at > 0.15:
        spans.append((at, total))
    return spans


def cut(wav, span, dest):
    a, b = span
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ss', f'{max(0, a - 0.08):.3f}', '-to', f'{b + 0.12:.3f}', dest], check=True)


def voice_batch(voice, items, state, tmp):
    """Voices a batch; halves it when the pieces don't line up with the lines."""
    wav = os.path.join(tmp, f'{voice}-{items[0]["key"]}-{len(items)}.wav')
    ask(voice, [it['text'] for it in items], wav)
    spans = None
    for d in (0.7, 0.55, 0.9, 0.45, 1.2):
        s = speech_spans(wav, d)
        if len(s) == len(items):
            spans = s
            break
    if spans is None:
        if len(items) == 1:
            spans = [(0.0, 9999.0)]
        else:
            h = len(items) // 2
            print(f'  {voice}: pieces didn\'t line up, halving ({len(items)})', flush=True)
            return voice_batch(voice, items[:h], state, tmp) + voice_batch(voice, items[h:], state, tmp)
    kept = 0
    for it, span in zip(items, spans):
        piece = os.path.join(tmp, it['key'] + '.wav')
        cut(wav, span, piece)
        sc = R.score(it, piece)
        ok = sc['words'] >= R.PASS
        tries = state.get(it['key'], {}).get('tries', 0) + 1
        bare = not has_voice(it['key'])  # nothing else to play: keep it anyway, flagged
        state[it['key']] = {'voice': voice, 'ok': ok, 'tries': tries, **sc, **({'kept_unchecked': True} if bare and not ok else {})}
        if ok or bare:
            R.keep(piece, it['key'])
            clone = os.path.join(AUDIO, it['key'] + '.clone.m4a')
            if os.path.exists(clone):  # the clone would still be played first
                os.makedirs(OLD, exist_ok=True)
                shutil.move(clone, os.path.join(OLD, it['key'] + '.clone.m4a'))
            kept += 1
        print(f'  {"✓" if ok else "✗"} {voice:9} {sc["words"]:.2f} {it["text"]}', flush=True)
    return kept


def has_voice(key):
    return any(os.path.exists(os.path.join(AUDIO, key + x)) for x in ('.me.m4a', '.clone.m4a', '.best.m4a', '.m4a', '.mp3'))


def main():
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 10_000
    size = int(sys.argv[sys.argv.index('--batch') + 1]) if '--batch' in sys.argv else 20
    lines = [x for x in json.load(open(os.path.join(HERE, 'judge', 'list.json'))) if x['lang'] == 'th']
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    old = json.load(open(R.STATE)) if os.path.exists(R.STATE) else {}
    files = set(os.listdir(AUDIO))
    clone = lambda x: x['key'] + '.clone.m4a' in files or str(old.get(x['key'], {}).get('win', {}).get('engine', '')).startswith('f5me')

    def tier(x):
        """0 no voice yet, 1 your clone, 2 the rest, 3 one more try after failing the check; None = done."""
        if x['key'] + '.me.m4a' in files:
            return None  # your own recording stays
        st = state.get(x['key'])
        if st:
            return 3 if not st['ok'] and st.get('tries', 1) < 2 else None
        return 0 if not has_voice(x['key']) else 1 if clone(x) else 2

    todo = sorted((x for x in lines if tier(x) is not None), key=tier)[:limit]
    if '--status' in sys.argv:
        names = ['with no voice yet', 'were your clone', 'old voices to replace', 'to try once more']
        for t in range(4):
            print(f'{sum(1 for x in todo if tier(x) == t)} lines {names[t]}')
        return
    print(f'{len(todo)} lines to voice ({sum(1 for x in todo if tier(x) == 0)} have no voice yet)', flush=True)
    kept = 0
    try:
        with tempfile.TemporaryDirectory() as tmp:
            for t in range(4):
                for voice in VOICES:
                    mine = [x for x in todo if tier(x) == t and voice_for(x) == voice]
                    for i in range(0, len(mine), size):
                        kept += voice_batch(voice, mine[i:i + size], state, tmp)
                        json.dump(state, open(STATE, 'w'), ensure_ascii=False, indent=1)
                        R.write_manifest()
    except DailyLimit:
        print('Gemini\'s free daily limit is used up. Run this again tomorrow to go on.', flush=True)
    json.dump(state, open(STATE, 'w'), ensure_ascii=False, indent=1)
    R.write_manifest()
    left = sum(1 for x in lines if tier(x) is not None)
    bad = sum(1 for v in state.values() if not v['ok'])
    print(f'kept {kept} this run · {left} lines still to do · {bad} failed the check', flush=True)
    if left == 0:
        print('ALL DONE: every Thai line has a Gemini voice.', flush=True)


if __name__ == '__main__':
    main()
