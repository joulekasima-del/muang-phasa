"""ElevenLabs next to the voices the game uses now, on one page, to choose by ear.

    python3 voice-lab/eleven_compare.py

Writes voice-lab/judge/eleven/*.mp3 and voice-lab/judge/compare-eleven.html
(open it at http://localhost:8791/compare-eleven.html).
The key is read from .env.local (ELEVENLABS_API_KEY) and never printed.
"""
import json, os, shutil, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JUDGE = os.path.join(ROOT, 'voice-lab', 'judge')
OUT = os.path.join(JUDGE, 'eleven')
AUDIO = os.path.join(ROOT, 'client', 'public', 'audio')
MODEL = 'eleven_v4'

def key():
    for line in open(os.path.join(ROOT, '.env.local')):
        if line.startswith('ELEVENLABS_API_KEY='):
            return line.split('=', 1)[1].strip()
    raise SystemExit('ELEVENLABS_API_KEY is not in .env.local')

def tts(voice, text, lang, path):
    if os.path.exists(path):
        return
    body = json.dumps({'text': text, 'model_id': MODEL, 'language_code': lang}).encode()
    req = urllib.request.Request(
        f'https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128',
        data=body, headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            open(path, 'wb').write(r.read())
    except urllib.error.HTTPError as e:
        raise SystemExit(f'ElevenLabs said {e.code}: {e.read()[:300].decode(errors="ignore")}')

# The same six Thai lines as compare.py, so Gemini's clips line up
TH = 'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์นะคะ ... ขอผัดไทยหนึ่งจาน ไม่เผ็ดค่ะ ... อันนี้เท่าไหร่คะ ... ป้า ... ป่า ... หมา ... มา ... ขอบคุณมากค่ะ'
TH_M = TH.replace('ค่ะ', 'ครับ').replace('นะคะ', 'นะครับ').replace('คะ', 'ครับ')
TH_VOICES = [  # (file, label, voice id, text)
    ('th-jessica', 'Jessica (young woman)', 'cgSgspJ2msm6clMCkdW9', TH),
    ('th-sarah', 'Sarah (woman)', 'EXAVITQu4vr4xnSDxMaL', TH),
    ('th-chris', 'Chris (man)', 'iP95p4xoKVk53GoZ742B', TH_M),
    ('th-bill', 'Bill (older man, for uncles)', 'pqHfZKP75CvOlQylNhV4', TH_M),
]
TH_NOW = [('compare/sulafat.m4a', 'Gemini Sulafat (the game now)'),
          ('compare/men-charon.m4a', 'Gemini Charon (the game now)')]

# English: Auntie Ghost Taew's lines, and the player's order
EN = [('en-f-93310e55', 'Good evening, darling! What would you like?'),
      ('en-f-2291a467', 'AN orange juice! With the "an"! Oh, darling, I could cry.'),
      ('en-f-98fba672', 'Ninety baht, darling. Or one very good joke.')]
EN_VOICES = [('en-lily', 'Lily (British actress)', 'pFZP5JQG7iQjIQuC4Bku'),
             ('en-jessica', 'Jessica (playful)', 'cgSgspJ2msm6clMCkdW9')]

os.makedirs(OUT, exist_ok=True)
rows = []
for f, label, vid, text in TH_VOICES:
    tts(vid, text, 'th', os.path.join(OUT, f + '.mp3'))
    rows.append(('th', 'ElevenLabs · ' + label, 'eleven/' + f + '.mp3'))
for path, label in TH_NOW:
    rows.append(('th', label, path))
for k, text in EN:
    shutil.copy(os.path.join(AUDIO, k + '.best.m4a'), os.path.join(OUT, k + '.m4a'))
    rows.append(('en', f'“{text}” · the game now', 'eleven/' + k + '.m4a'))
    for f, label, vid in EN_VOICES:
        name = f'{f}-{k}'
        tts(vid, text, 'en', os.path.join(OUT, name + '.mp3'))
        rows.append(('en', f'“{text}” · ElevenLabs {label}', 'eleven/' + name + '.mp3'))

html = ['<!doctype html><meta charset="utf-8"><title>ElevenLabs or Gemini?</title>',
        '<style>body{font:16px system-ui;max-width:760px;margin:2em auto;line-height:1.8}'
        'h2{margin-top:1.6em}.r{display:flex;gap:1em;align-items:center;margin:.4em 0}.r span{flex:1}</style>',
        '<h1>ElevenLabs or the voices now?</h1>',
        '<p>Thai: the same six lines (welcome, pad thai, how much, ป้า/ป่า, หมา/มา, thanks).</p><h2>Thai</h2>']
last = 'th'
for lang, label, src in rows:
    if lang != last:
        html.append('<h2>English: Auntie Ghost Taew</h2>'); last = lang
    html.append(f'<div class="r"><span>{label}</span><audio controls preload="none" src="{src}"></audio></div>')
open(os.path.join(JUDGE, 'compare-eleven.html'), 'w').write('\n'.join(html))
print('ok', len(rows), 'clips')
