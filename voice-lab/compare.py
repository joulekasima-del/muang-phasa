"""The same Thai lines in each free Thai woman's voice, on one page, to choose by ear.

    voice-lab/.venv/bin/python voice-lab/compare.py          (women: compare.html)
    voice-lab/.venv/bin/python voice-lab/compare.py --men    (men: compare-men.html)
    voice-lab/.venv/bin/python voice-lab/compare.py --uncles (older men: compare-uncles.html)

Writes voice-lab/judge/compare/<voice>.m4a (all lines, with a pause between) and
voice-lab/judge/compare.html (open it at http://localhost:8791/compare.html).
The Gemini key is read from .env.local and never printed.
"""
import asyncio
import base64
import json
import os
import subprocess
import tempfile
import time
import urllib.request

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'voice-lab', 'judge', 'compare')
TTS_MODEL = 'gemini-3.1-flash-tts-preview'

# One of each kind the game says: a welcome, a story phrase, a short word, a question, tone pairs
LINES = [
    ('Khun Malee\'s welcome', 'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์นะคะ'),
    ('A story phrase', 'ขอผัดไทยหนึ่งจาน ไม่เผ็ดค่ะ'),
    ('A question', 'อันนี้เท่าไหร่คะ'),
    ('Tone pair: auntie · forest', 'ป้า ... ป่า'),
    ('Tone pair: dog · come', 'หมา ... มา'),
    ('Thanks', 'ขอบคุณมากค่ะ'),
]

VOICES = [
    ('premwadee', 'Premwadee (Microsoft)', 'Free and unlimited; used today for short words.', ('edge', 'th-TH-PremwadeeNeural', '+0%')),
    ('premwadee-slow', 'Premwadee, a little slower', 'The same voice at 85% speed, for learners.', ('edge', 'th-TH-PremwadeeNeural', '-15%')),
    ('sulafat', 'Gemini · Sulafat', 'Google Gemini (free tier, about 100 lines a day).', ('gemini', 'Sulafat', 'like a warm, friendly young Thai woman chatting with a new friend, speaking clearly and a little slowly for a learner')),
    ('gacrux', 'Gemini · Gacrux', 'Google Gemini, an older, motherly voice.', ('gemini', 'Gacrux', 'like a kind, warm Thai auntie, speaking clearly and a little slowly for a learner')),
    ('laomedeia', 'Gemini · Laomedeia', 'Google Gemini, a lively, cheerful voice.', ('gemini', 'Laomedeia', 'like a cheerful young Thai woman, speaking clearly and a little slowly for a learner')),
]

PAGE, PREFIX, WHO = 'compare.html', '', "Thai woman's voice"

# --men: the same kind of lines for the Thai men in town (Khun Thong, Uncle Som, Kru Chat, ...)
import sys  # noqa: E402
if '--men' in sys.argv:
    PAGE, PREFIX, WHO = 'compare-men.html', 'men-', "Thai man's voice"
    LINES = [
        ('A welcome', 'สวัสดีครับ ยินดีต้อนรับสู่สนุกแลนด์นะครับ'),
        ('A story phrase', 'ขอผัดไทยหนึ่งจาน ไม่เผ็ดครับ'),
        ('A question', 'อันนี้เท่าไหร่ครับ'),
        ('Tone pair: auntie · forest', 'ป้า ... ป่า'),
        ('Tone pair: dog · come', 'หมา ... มา'),
        ('Thanks', 'ขอบคุณมากครับ'),
    ]
    VOICES = [
        ('niwat', 'Niwat (Microsoft)', 'Free and unlimited; the Thai man in the game today.', ('edge', 'th-TH-NiwatNeural', '+0%')),
        ('niwat-slow', 'Niwat, a little slower', 'The same voice at 85% speed, for learners.', ('edge', 'th-TH-NiwatNeural', '-15%')),
        ('charon', 'Gemini · Charon', 'Google Gemini, a calm, clear voice.', ('gemini', 'Charon', 'like a calm, friendly Thai man, speaking clearly and a little slowly for a learner')),
        ('puck', 'Gemini · Puck', 'Google Gemini, an upbeat, playful voice.', ('gemini', 'Puck', 'like a cheerful, playful young Thai man, speaking clearly and a little slowly for a learner')),
        ('achird', 'Gemini · Achird', 'Google Gemini, a warm, friendly voice.', ('gemini', 'Achird', 'like a warm, friendly Thai man chatting with a new friend, speaking clearly and a little slowly for a learner')),
        ('algenib', 'Gemini · Algenib', 'Google Gemini, a deeper, older voice (an uncle, a coach).', ('gemini', 'Algenib', 'like a kind older Thai uncle, speaking clearly and a little slowly for a learner')),
        ('iapetus', 'Gemini · Iapetus', 'Google Gemini, a clear, steady voice.', ('gemini', 'Iapetus', 'like a clear, steady Thai teacher, speaking clearly and a little slowly for a learner')),
    ]

# --uncles: older, deeper men for the uncles and the Muay Thai coach (same lines as --men)
if '--uncles' in sys.argv:
    PAGE, PREFIX, WHO = 'compare-uncles.html', 'uncle-', 'An uncle or a coach'
    LINES = [
        ('A welcome', 'สวัสดีครับ ยินดีต้อนรับสู่สนุกแลนด์นะครับ'),
        ('A story phrase', 'ขอผัดไทยหนึ่งจาน ไม่เผ็ดครับ'),
        ('A question', 'อันนี้เท่าไหร่ครับ'),
        ('Tone pair: auntie · forest', 'ป้า ... ป่า'),
        ('Tone pair: dog · come', 'หมา ... มา'),
        ('Thanks', 'ขอบคุณมากครับ'),
    ]
    UNCLE = 'like a kind Thai uncle in his sixties with a deep, slightly gravelly voice, relaxed and fatherly, speaking clearly and a little slowly for a learner'
    COACH = 'like a tough but kind Thai Muay Thai coach in his fifties, a deep, firm, confident voice, speaking clearly and a little slowly for a learner'
    VOICES = [
        ('algenib', 'Gemini · Algenib, as an older uncle', 'Algenib again, asked to sound older and deeper.', ('gemini', 'Algenib', UNCLE)),
        ('umbriel', 'Gemini · Umbriel (uncle)', 'Easy-going; asked for a relaxed, fatherly uncle.', ('gemini', 'Umbriel', UNCLE)),
        ('sadaltager', 'Gemini · Sadaltager (uncle)', 'Knowledgeable; asked for a wise older uncle.', ('gemini', 'Sadaltager', UNCLE)),
        ('enceladus', 'Gemini · Enceladus (uncle)', 'Breathy and soft; asked for a gentle old uncle.', ('gemini', 'Enceladus', UNCLE)),
        ('schedar', 'Gemini · Schedar (uncle)', 'Even and steady; asked for a calm uncle.', ('gemini', 'Schedar', UNCLE)),
        ('orus', 'Gemini · Orus (coach)', 'Firm; asked for a tough, kind Muay Thai coach.', ('gemini', 'Orus', COACH)),
        ('alnilam', 'Gemini · Alnilam (coach)', 'Firm; asked for a tough, kind Muay Thai coach.', ('gemini', 'Alnilam', COACH)),
        ('rasalgethi', 'Gemini · Rasalgethi (coach)', 'Clear and strong; asked for a coach.', ('gemini', 'Rasalgethi', COACH)),
    ]


def key():
    for line in open(os.path.join(ROOT, '.env.local')):
        if line.startswith('GEMINI_API_KEY='):
            return line.split('=', 1)[1].strip().strip('"')
    raise SystemExit('No GEMINI_API_KEY in .env.local')


def to_m4a(src, dest, filt='anull'):
    wav = dest + '.wav'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '24000', '-af', filt, wav], check=True)
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', wav, dest], check=True)
    os.remove(wav)


def edge(voice, rate, dest):
    """Each line on its own, joined with a second of quiet."""
    with tempfile.TemporaryDirectory() as tmp:
        parts = []
        for i, (_, th) in enumerate(LINES):
            for j, piece in enumerate(th.split(' ... ')):
                f = os.path.join(tmp, f'{i}-{j}.mp3')
                # the service now and then refuses one exact sentence; a full stop or space gets it through
                for attempt, text in enumerate([piece, piece, piece + ' ', piece, ' ' + piece, piece, piece, piece]):
                    try:
                        asyncio.run(edge_tts.Communicate(text, voice, rate=rate).save(f))
                        if os.path.getsize(f):
                            break
                    except Exception:
                        time.sleep(2 + attempt * 3)
                w = f[:-4] + '.wav'  # the same format for every piece, so they join cleanly
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', '24000', '-c:a', 'pcm_s16le', w], check=True)
                parts.append(w)
        lst = os.path.join(tmp, 'list.txt')
        quiet = os.path.join(tmp, 'quiet.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '1', '-c:a', 'pcm_s16le', quiet], check=True)
        with open(lst, 'w') as f:
            for p in parts:
                f.write(f"file '{p}'\nfile '{quiet}'\n")
        joined = os.path.join(tmp, 'all.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-ac', '1', '-ar', '24000', joined], check=True)
        to_m4a(joined, dest)


def gemini(voice, style, dest):
    """All the lines in one request (the free tier allows few a day), a pause after each."""
    text = (f'Say these Thai lines {style}. Say each line once, in order, with a pause of about one second '
            f'after each line. Where a line has "...", pause briefly there. Say nothing else.\n\n'
            + '\n'.join(th for _, th in LINES))
    body = json.dumps({
        'contents': [{'parts': [{'text': text}]}],
        'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}},
    }).encode()
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{TTS_MODEL}:generateContent'
    for attempt in range(4):
        req = urllib.request.Request(url, data=body, headers={'Content-Type': 'application/json', 'x-goog-api-key': key()})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                j = json.load(r)
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:200]
            print(f'  {voice}: {e.code} {msg}', flush=True)
            if e.code in (429, 500, 503) and attempt < 3:
                time.sleep(30)
                continue
            raise
    data = next(p['inlineData']['data'] for p in j['candidates'][0]['content']['parts'] if 'inlineData' in p)
    with tempfile.TemporaryDirectory() as tmp:
        raw = os.path.join(tmp, 'a.pcm')
        open(raw, 'wb').write(base64.b64decode(data))
        wav = os.path.join(tmp, 'a.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw, wav], check=True)
        to_m4a(wav, dest, 'loudnorm=I=-18:TP=-2')


def page(made):
    rows = ''.join(f'<li><b>{name}</b> <span lang="th">{th}</span></li>' for name, th in LINES)
    cards = ''.join(
        f'<section><h2>{label}</h2><p>{note}</p><audio controls preload="auto" src="compare/{PREFIX}{vid}.m4a"></audio></section>'
        for vid, label, note, _ in VOICES if vid in made)
    html = f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{WHO}: compare</title>
<style>body{{font:16px/1.8 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;background:#fbf6ec;color:#2b1f15}}
section{{background:#fff;border:2px solid #e0cfae;border-radius:10px;padding:12px 16px;margin:12px 0}}
h2{{margin:0;font-size:19px}} p{{margin:2px 0 8px;color:#6e4a24}} audio{{width:100%}} [lang=th]{{line-height:1.9}}</style>
<h1>{WHO}: compare by ear</h1>
<p>Each voice says the same lines, in this order:</p><ol>{rows}</ol>{cards}'''
    open(os.path.join(ROOT, 'voice-lab', 'judge', PAGE), 'w').write(html)


def main():
    os.makedirs(OUT, exist_ok=True)
    made = set()
    for vid, label, _, how in VOICES:
        dest = os.path.join(OUT, PREFIX + vid + '.m4a')
        try:
            if how[0] == 'edge':
                edge(how[1], how[2], dest)
            else:
                gemini(how[1], how[2], dest)
            made.add(vid)
            print(f'{label}: done', flush=True)
        except Exception as e:
            print(f'{label}: failed ({type(e).__name__})', flush=True)
    page(made)
    print(f'{len(made)} of {len(VOICES)} voices on voice-lab/judge/{PAGE}')


if __name__ == '__main__':
    main()
