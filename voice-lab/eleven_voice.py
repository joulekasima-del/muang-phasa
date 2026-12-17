"""Voices the game's Thai and English lines with ElevenLabs (the user chose it on 2026-12-12).

    cd client && npx tsx ../scripts/audio-list.ts > ../voice-lab/judge/list.json
    voice-lab/.venv/bin/python voice-lab/eleven_voice.py [--limit N] [--status] [--lang th|en]

(voice-lab/daily_voices.sh does both, once a day, until every line is done.)

One request per line, model eleven_v4 (it speaks Thai). Each line is checked by the recogniser
(at least 90% of the words heard). A line that fails gets one more try, and the closer take is kept.
The file replaces client/public/audio/<key>.best.m4a, which the game plays first.
Your own recordings (<key>.me.m4a) are never touched.

Order: lines with no voice yet, then Thai, then English. When the account's credits run out the
run stops and saves its place (voice-lab/judge/eleven.json); run it again once credits come back.
The key is read from .env.local (ELEVENLABS_API_KEY) and never printed.
"""
import json
import os
import sys
import tempfile
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO = os.path.join(ROOT, 'client', 'public', 'audio')
STATE = os.path.join(HERE, 'judge', 'eleven.json')
sys.path.insert(0, HERE)
import revoice as R  # noqa: E402  (score, keep, write_manifest)

MODEL = 'eleven_v4'

# ElevenLabs' ready-made voices, one per kind of character
V = {
    'sarah': 'EXAVITQu4vr4xnSDxMaL',    # mature, reassuring: the town's words (women)
    'jessica': 'cgSgspJ2msm6clMCkdW9',  # playful, bright, warm: you (woman), young women
    'lily': 'pFZP5JQG7iQjIQuC4Bku',     # velvety actress: aunties, ghost aunties, grannies
    'alice': 'Xb7hH8MSUJpSbSDYk0k2',    # clear educator: Khun Malee, Postie Mo, Khun Krajok
    'eric': 'cjVigY5qzO86Huf0OWal',     # smooth, trustworthy: the town's words (men)
    'will': 'bIHbv24MWmeRgasZH58o',     # relaxed optimist: you (man), your partner
    'chris': 'iP95p4xoKVk53GoZ742B',    # charming, down-to-earth: Khun Thong
    'george': 'JBFqnCBsd6RMkjVDRZzb',   # warm storyteller: Phaya Naga
    'bill': 'pqHfZKP75CvOlQylNhV4',     # wise, older: uncles, grandpas, the headman
    'daniel': 'onwK4e9ZLuTAKqWW03F9',   # steady broadcaster: Lord Percy
    'callum': 'N2lVS1w4EtoT3dr4eOWO',   # husky trickster: Captain Puffin, Mr Jo
    'roger': 'CwhRBWXzGAHq8TQ4Fs17',    # laid-back: Barry
    'liam': 'TX3LPaxmHKxFdv7VOQHJ',     # energetic: Mr Punchline, Little Yak
    'adam': 'pNInz6obpgDQGcFmaJgB',     # dominant, firm: Big Yak
}
CAST = {
    **{w: 'lily' for w in ['jit', 'lamai', 'jum', 'taew', 'bua', 'phlu', 'yim']},
    **{w: 'jessica' for w in ['fah', 'mint', 'mint2', 'pui', 'nam', 'tani', 'lek']},
    **{w: 'alice' for w in ['malee', 'mo', 'krajok']},
    **{w: 'bill' for w in ['chai', 'som', 'khiao', 'kru', 'mak', 'chalawan', 'headman']},
    'thong': 'chris', 'naga': 'george', 'percy': 'daniel', 'puffin': 'callum', 'jo': 'callum',
    'barry': 'roger', 'punch': 'liam', 'smallyak': 'liam', 'bigyak': 'adam',
}


def voice_for(x):
    if x['who'] in ('you', 'partner'):
        return 'jessica' if x['g'] == 'f' else 'will'
    if x['who'] == 'me':
        return 'sarah' if x['g'] == 'f' else 'eric'
    v = CAST.get(x['who'])
    if v:
        return v
    return 'sarah' if x['g'] == 'f' else 'eric'


class OutOfCredits(Exception):
    pass


def key():
    for line in open(os.path.join(ROOT, '.env.local')):
        if line.startswith('ELEVENLABS_API_KEY='):
            return line.split('=', 1)[1].strip().strip('"')
    raise SystemExit('No ELEVENLABS_API_KEY in .env.local')


def tts(x, dest):
    body = json.dumps({'text': x['text'], 'model_id': MODEL, 'language_code': x['lang']}).encode()
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{V[voice_for(x)]}?output_format=mp3_44100_128'
    for attempt in range(5):
        req = urllib.request.Request(url, data=body, headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                open(dest, 'wb').write(r.read())
            return
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='ignore')
            if 'quota_exceeded' in msg or 'credits' in msg.lower() and e.code in (401, 402):
                raise OutOfCredits(msg[:200])
            if e.code in (429, 500, 502, 503) and attempt < 4:
                print(f'  {e.code}, waiting', flush=True)
                time.sleep(20 * (attempt + 1))
                continue
            raise SystemExit(f'ElevenLabs said {e.code}: {msg[:300]}')
        except (urllib.error.URLError, TimeoutError):
            if attempt < 4:
                time.sleep(15)
                continue
            raise


def main():
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 100_000
    only = sys.argv[sys.argv.index('--lang') + 1] if '--lang' in sys.argv else None
    lines = json.load(open(os.path.join(HERE, 'judge', 'list.json')))
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    files = set(os.listdir(AUDIO))

    def has_voice(k):
        return any(k + x in files for x in ('.me.m4a', '.clone.m4a', '.best.m4a', '.m4a', '.mp3'))

    def tier(x):
        """0 no voice yet, 1 Thai, 2 English; None = done (or your own recording)."""
        if x['key'] + '.me.m4a' in files or x['key'] in state:
            return None
        if only and x['lang'] != only:
            return None
        return 0 if not has_voice(x['key']) else 1 if x['lang'] == 'th' else 2

    todo = sorted((x for x in lines if tier(x) is not None), key=tier)
    if '--status' in sys.argv:
        for t, name in enumerate(['with no voice yet', 'Thai to re-voice', 'English to re-voice']):
            mine = [x for x in todo if tier(x) == t]
            print(f'{len(mine)} lines {name} ({sum(len(x["text"]) for x in mine)} characters)')
        print(f'{len(state)} done with ElevenLabs')
        return
    todo = todo[:limit]
    print(f'{len(todo)} lines to voice ({sum(len(x["text"]) for x in todo)} characters)', flush=True)
    kept = 0
    try:
        with tempfile.TemporaryDirectory() as tmp:
            for n, x in enumerate(todo):
                best = None
                for attempt in (1, 2):
                    f = os.path.join(tmp, f'{x["key"]}-{attempt}.mp3')
                    tts(x, f)
                    sc = R.score(x, f)
                    if best is None or sc['words'] > best[1]['words']:
                        best = (f, sc)
                    if sc['words'] >= R.PASS:
                        break
                f, sc = best
                R.keep(f, x['key'])
                clone = os.path.join(AUDIO, x['key'] + '.clone.m4a')
                if os.path.exists(clone):  # a clone file would be played before .best
                    os.makedirs(os.path.join(HERE, 'judge', 'old-clones'), exist_ok=True)
                    os.replace(clone, os.path.join(HERE, 'judge', 'old-clones', x['key'] + '.clone.m4a'))
                ok = sc['words'] >= R.PASS
                state[x['key']] = {'voice': voice_for(x), 'ok': ok, 'tries': attempt, **sc}
                kept += 1
                print(f'  {"✓" if ok else "✗"} {voice_for(x):8} {sc["words"]:.2f} {x["text"][:70]}', flush=True)
                if n % 20 == 19:
                    json.dump(state, open(STATE, 'w'), ensure_ascii=False, indent=1)
                    R.write_manifest()
    except OutOfCredits:
        print('ElevenLabs credits are used up. Run this again when they come back to go on.', flush=True)
    json.dump(state, open(STATE, 'w'), ensure_ascii=False, indent=1)
    R.write_manifest()
    files = set(os.listdir(AUDIO))
    left = sum(1 for x in lines if x['key'] + '.me.m4a' not in files and x['key'] not in state)
    bad = sum(1 for v in state.values() if not v['ok'])
    print(f'kept {kept} this run · {left} lines still to do · {bad} failed the check', flush=True)
    if left == 0:
        print('ALL DONE: every line has an ElevenLabs voice.', flush=True)


if __name__ == '__main__':
    main()
