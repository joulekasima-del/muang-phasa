"""Native Thai voices from ElevenLabs' library, next to Microsoft's, to choose by ear.
Writes voice-lab/judge/thai-native/* and voice-lab/judge/compare-thai-native.html
(http://localhost:8791/compare-thai-native.html). Each voice also says 12 tone words one by one,
and the recogniser's count of how many it heard right is shown (it is unsure on lone syllables:
ข่า is heard as ค่ะ from every voice)."""
import asyncio, json, os, subprocess, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import revoice as R, eleven_voice as E
OUT = os.path.join(HERE, 'judge', 'thai-native'); os.makedirs(OUT, exist_ok=True)
F_LINES = 'สวัสดีค่ะ ยินดีต้อนรับสู่สนุกแลนด์นะคะ ขอผัดไทยหนึ่งจาน ไม่เผ็ดค่ะ อันนี้เท่าไหร่คะ'
M_LINES = F_LINES.replace('นะคะ', 'นะครับ').replace('ค่ะ', 'ครับ').replace('คะ', 'ครับ')
WORDS = ['ทา', 'งู', 'หก', 'ข่า', 'ชา', 'สี', 'ปู', 'ม้า', 'ลิง', 'ซ้าย', 'ป้า', 'ป่า', 'หมา', 'มา']
VOICES = [  # (name, label, g, engine, id/model)
    ('mali', 'Mali: natural, clear (young woman)', 'f', 'eleven_v4', '7XW5JhaNn90bnFojQ5DA'),
    ('hammy', 'Hammy: warm, friendly (woman)', 'f', 'eleven_v3', 'MYZYcGOqrkYQcwDunXl7'),
    ('beam', 'Beam: young, lively (woman)', 'f', 'eleven_v3', 'UjBxWv1V7fV0cO58n675'),
    ('tatar', 'Tatar: sweet, cheerful (woman)', 'f', 'eleven_v3', 'tBiVUbaPjPf0J5lIPaQq'),
    ('nareerat', 'Nareerat: warm storyteller (older woman)', 'f', 'eleven_v3', 'kaCz8AzxvIHdlX86sst4'),
    ('mira', 'Mira: natural (young woman)', 'f', 'eleven_v3', '0DvLL27RgqOF54UAnhGx'),
    ('premwadee', 'Microsoft Premwadee (woman, free)', 'f', 'edge', 'th-TH-PremwadeeNeural'),
    ('kirin', 'Kirin: natural (young man)', 'm', 'eleven_v3', 'uI1epevl1X6hqrxEciKt'),
    ('ake', 'Ake: friendly (young man)', 'm', 'eleven_v3', 'JTfQv1rq84UdcXVunY5m'),
    ('songkran', 'Songkran: calm, humble (man)', 'm', 'eleven_v3', 'xYmBpJREC3WfqEFpbPvO'),
    ('tonce', 'Tonce: friendly (man)', 'm', 'eleven_v3', 'yq05eeRaHPMGuWTVpqeP'),
    ('garngluay', 'GarnGluay: storyteller (older man, for uncles)', 'm', 'eleven_v3', 'W2zHAa9mXG1beuuELFLS'),
    ('niwat', 'Microsoft Niwat (man, free)', 'm', 'edge', 'th-TH-NiwatNeural'),
]

def make(engine, vid, text, dest):
    if os.path.exists(dest):
        return True
    if engine == 'edge':
        import edge_tts
        asyncio.run(edge_tts.Communicate(text, vid).save(dest)); return True
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128',
        data=json.dumps({'text': text, 'model_id': engine, 'language_code': 'th'}).encode(),
        headers={'xi-api-key': E.key(), 'Content-Type': 'application/json'})
    try:
        open(dest, 'wb').write(urllib.request.urlopen(req, timeout=120).read()); return True
    except urllib.error.HTTPError as e:
        print('  ', dest, e.code, e.read()[:160]); return False

rows = []
for name, label, g, engine, vid in VOICES:
    make(engine, vid, F_LINES if g == 'f' else M_LINES, os.path.join(OUT, name + '-lines.mp3'))
    hits, pieces = 0, []
    for i, w in enumerate(WORDS):
        f = os.path.join(OUT, f'{name}-w{i}.mp3')
        if not make(engine, vid, w, f):
            continue
        sc = R.score({'text': w, 'lang': 'th'}, f); hits += sc['words'] >= 0.9; pieces.append(f)
    # the tone words, one after another with a short gap, to listen in one go
    lst = os.path.join(OUT, name + '.txt')
    gap = os.path.join(OUT, 'gap.mp3')
    if not os.path.exists(gap):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '0.6', '-q:a', '9', gap], check=True)
    open(lst, 'w').write(''.join(f"file '{p}'\nfile '{gap}'\n" for p in pieces))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-ac', '1', '-ar', '44100', os.path.join(OUT, name + '-words.mp3')], check=True)
    print(f'{name:10} {hits}/{len(WORDS)}', flush=True)
    rows.append((g, label, name, hits))

h = ['<!doctype html><meta charset="utf-8"><title>Native Thai voices</title><style>body{font:16px system-ui;max-width:900px;margin:2em auto;line-height:1.8}'
     'td{padding:.3em .6em;border-bottom:1px solid #ddd}</style><h1>Native Thai voices: which sound most Thai?</h1>'
     f'<p>Sentences: welcome, pad thai, how much. Tone words: {" · ".join(WORDS)}.<br>'
     '"Heard" is how many tone words the recogniser got (it struggles with lone syllables, so trust your ear).</p>']
for g, title in (('f', 'Women'), ('m', 'Men')):
    h.append(f'<h2>{title}</h2><table><tr><th>Voice</th><th>Sentences</th><th>Tone words</th><th>Heard</th></tr>')
    for gg, label, name, hits in rows:
        if gg == g:
            h.append(f'<tr><td>{label}</td><td><audio controls preload="none" src="thai-native/{name}-lines.mp3"></audio></td>'
                     f'<td><audio controls preload="none" src="thai-native/{name}-words.mp3"></audio></td><td>{hits}/{len(WORDS)}</td></tr>')
    h.append('</table>')
open(os.path.join(HERE, 'judge', 'compare-thai-native.html'), 'w').write(''.join(h))
