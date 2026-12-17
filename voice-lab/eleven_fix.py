"""Second pass on the lines the recogniser doubted after eleven_voice.py (the user found them bad).

    voice-lab/.venv/bin/python voice-lab/eleven_fix.py

ElevenLabs often gets the tone of a lone Thai syllable wrong (ทา → ค่ะ, ม้า → มา), and now and then
"corrects" a learner's deliberate mistake (Of curse! → Of course). It is a coin toss each time, so
each doubted line gets up to 6 new takes, mixing eleven_v4, eleven_v4 with context around the word,
and eleven_v3, and the first take the recogniser hears right is kept.
A Thai line that still fails falls back to Microsoft's Thai voices (Premwadee / Niwat), which say
single words with the right tone. Only a take that scores better than the current file replaces it.
The old file is kept in voice-lab/judge/eleven-before/ for the before/after page.
English sound-alikes (sea / C, write / right) count as heard.
"""
import json
import os
import shutil
import sys
import tempfile
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import revoice as R  # noqa: E402
import eleven_voice as E  # noqa: E402

BEFORE = os.path.join(HERE, 'judge', 'eleven-before')
SAME = {'sea': {'c', 'see'}, 'write': {'right'}, 'tea': {'t'}, 'buy': {'bye', 'by'},
        'pier': {'peer'}, 'flower': {'flour'}, 'knee': {'nee'}}
# Thai spellings the recogniser writes differently but that sound the same (a Thai teacher's ear)
SAME_TH = [('ศาลา', 'สาลา'), ('ศาลา', 'สารา'), ('ศาล', 'สาร'), ('สาน', 'สาร'), ('ไอศกรีม', 'ไอศครีม'), ('กีตาร์', 'กีต้า'),
           ('เจดีย์', 'เจดี'), ('แปรง', 'แปลง'), ('บาสเกตบอล', 'บาสเก็ตบอล'), ('ซูเปอร์', 'ซุปเปอร์')]
# How to say a word the voice reads wrongly (the file keeps the game's key and spelling)
SAY = {'Songthaew': 'Song-tao', 'Loy Krathong': 'Loy Kra-tong'}
# Lone tone words the recogniser can't judge (it hears ค่ะ for ข่า from every voice): Microsoft's Thai voice, by ear
MS = {'ม้า', 'ข่า', 'ทา', 'ไชโย!'}
CTX = {'th': {'previous_text': 'คำว่า', 'next_text': 'ครับ'}, 'en': {'previous_text': 'The word is', 'next_text': '.'}}


def ways(x):
    short = len(x['text']) <= 12
    ctx = CTX[x['lang']] if short else {}
    return [('eleven_v4', {}), ('eleven_v4', ctx), ('eleven_v3', {}),
            ('eleven_v4', {}), ('eleven_v4', ctx), ('eleven_v3', {})]


def tts(x, model, extra, dest):
    body = {'text': SAY.get(x['text'], x['text']), 'model_id': model, 'language_code': x['lang'], **extra}
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{E.V[E.voice_for(x)]}?output_format=mp3_44100_128'
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={'xi-api-key': E.key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            open(dest, 'wb').write(r.read())
        return True
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors='ignore')
        if 'quota_exceeded' in msg:
            raise E.OutOfCredits(msg[:200])
        print(f'    {model}: {e.code} {msg[:120]}', flush=True)
        return False


def norm(t, lang):
    t = t.replace('’', "'").replace('…', ' ').replace('...', ' ')
    if lang == 'th':
        for a, b in SAME_TH:
            t = t.replace(b, a)
    else:
        t = t.lower().replace("it's okay", "it's ok").replace('flower pot', 'flowerpot')
    return t


def judged(x, f):
    sc = R.score({**x, 'text': norm(x['text'], x['lang'])}, f)
    if sc['words'] < R.PASS:  # the recogniser's own spelling, evened out the same way
        heard = norm(sc['heard'], x['lang'])
        import judge
        sc['words'] = max(sc['words'], round(judge.closeness(norm(x['text'], x['lang']), heard, x['lang']), 3))
    word = x['text'].strip(' .!?…').lower()
    if x['lang'] == 'en' and sc['heard'].strip(' .!?…').lower() in SAME.get(word, ()):
        sc['words'] = 1.0
    return sc


def main():
    state = json.load(open(E.STATE))
    lines = {x['key']: x for x in json.load(open(os.path.join(HERE, 'judge', 'list.json')))}
    todo = [lines[k] for k, v in state.items() if not v['ok'] and k in lines]
    if '--rescore' in sys.argv:  # judge the files already in the game again, with the fairer checker
        n = 0
        for x in todo:
            sc = judged(x, os.path.join(R.AUDIO, x['key'] + '.best.m4a'))
            if sc['words'] >= R.PASS:
                state[x['key']] = {**state[x['key']], **sc, 'ok': True, 'fixed': True, 'was': state[x['key']].get('was', state[x['key']]['words'])}
                n += 1
        json.dump(state, open(E.STATE, 'w'), ensure_ascii=False, indent=1)
        print(f'{n} were heard right after all', flush=True)
        todo = [lines[k] for k, v in state.items() if not v['ok'] and k in lines]
    if '--ms' in sys.argv:  # the lone tone words: Microsoft's Thai voice, kept for the ear to judge
        for x in todo:
            if x['text'] not in MS:
                continue
            voice = 'th-TH-PremwadeeNeural' if x['g'] == 'f' else 'th-TH-NiwatNeural'
            _, f = R.edge(x, voice)
            k = x['key']
            if not os.path.exists(os.path.join(BEFORE, k + '.m4a')):
                shutil.copy(os.path.join(R.AUDIO, k + '.best.m4a'), os.path.join(BEFORE, k + '.m4a'))
            R.keep(f, k)
            state[k] = {**state[k], 'model': 'microsoft', 'fixed': True, 'was': state[k].get('was', state[k]['words']), 'by_ear': True}
            print(f'  ♪ Microsoft {x["text"]}', flush=True)
        json.dump(state, open(E.STATE, 'w'), ensure_ascii=False, indent=1)
        todo = [lines[k] for k, v in state.items() if not v['ok'] and k in lines and k and not v.get('by_ear')]
        todo = [x for x in todo if x['text'] in SAY]
    print(f'{len(todo)} doubted lines', flush=True)
    os.makedirs(BEFORE, exist_ok=True)
    fixed = edge = 0
    try:
        with tempfile.TemporaryDirectory() as tmp:
            for x in todo:
                k, old = x['key'], state[x['key']]
                best = None
                for i, (model, extra) in enumerate(ways(x)):
                    f = os.path.join(tmp, f'{k}-{i}.mp3')
                    if not tts(x, model, extra, f):
                        continue
                    sc = judged(x, f)
                    if best is None or sc['words'] > best[1]['words']:
                        best = (f, sc, model)
                    if sc['words'] >= R.PASS:
                        break
                if (best is None or best[1]['words'] < R.PASS) and x['lang'] == 'th':
                    voice = 'th-TH-PremwadeeNeural' if x['g'] == 'f' else 'th-TH-NiwatNeural'
                    _, f = R.edge(x, voice)
                    if f:
                        sc = judged(x, f)
                        if best is None or sc['words'] > best[1]['words']:
                            best = (f, sc, 'microsoft')
                if best and best[1]['words'] > old['words']:
                    src = os.path.join(R.AUDIO, k + '.best.m4a')
                    if os.path.exists(src) and not os.path.exists(os.path.join(BEFORE, k + '.m4a')):
                        shutil.copy(src, os.path.join(BEFORE, k + '.m4a'))
                    R.keep(best[0], k)
                    ok = best[1]['words'] >= R.PASS
                    state[k] = {**old, **best[1], 'ok': ok, 'model': best[2], 'fixed': True, 'was': old['words']}
                    fixed += ok
                    edge += best[2] == 'microsoft'
                    mark = '✓' if ok else '~'
                else:
                    mark = '✗'
                print(f'  {mark} {old["words"]:.2f}→{state[k]["words"]:.2f} {state[k].get("model", "")[:9]:9} {x["text"][:50]} | {state[k]["heard"][:40]}', flush=True)
                json.dump(state, open(E.STATE, 'w'), ensure_ascii=False, indent=1)
    except E.OutOfCredits:
        print('ElevenLabs credits are used up.', flush=True)
    R.write_manifest()
    left = sum(1 for k, v in state.items() if not v['ok'])
    print(f'fixed {fixed} ({edge} with Microsoft\'s Thai voices) · {left} still doubted', flush=True)


if __name__ == '__main__':
    main()
