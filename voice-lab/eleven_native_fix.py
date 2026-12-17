"""The Thai lines that weren't correct, re-voiced with native Thai voices the user chose (2026-12-13):
Mali for women (eleven_v4; her voice isn't available on v3) and Kirin for men (eleven_v3, then v4).
Lines already correct are kept. The Thai place names in the English word list (Songthaew, Loy Krathong)
are said in Thai by the same voices, from their Thai spelling.
Up to 4 takes per line; the one the recogniser hears best is kept.
    voice-lab/.venv/bin/python voice-lab/eleven_native_fix.py
"""
import json, os, shutil, sys, tempfile, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import revoice as R, eleven_voice as E, eleven_fix as F

MALI, KIRIN = '7XW5JhaNn90bnFojQ5DA', 'uI1epevl1X6hqrxEciKt'
THAI_SPELLING = {'Songthaew': 'สองแถว', 'Loy Krathong': 'ลอยกระทง'}


def takes(x):
    if x['g'] == 'f':
        return [(MALI, 'eleven_v4')] * 4
    return [(KIRIN, 'eleven_v3'), (KIRIN, 'eleven_v3'), (KIRIN, 'eleven_v4'), (KIRIN, 'eleven_v3')]


def tts(text, vid, model, dest):
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128',
                                 data=json.dumps({'text': text, 'model_id': model, 'language_code': 'th'}).encode(),
                                 headers={'xi-api-key': E.key(), 'Content-Type': 'application/json'})
    try:
        open(dest, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
        return True
    except urllib.error.HTTPError as e:
        print('   ', model, e.code, e.read()[:150], flush=True)
        return False


state = json.load(open(E.STATE))
lines = {x['key']: x for x in json.load(open(os.path.join(HERE, 'judge', 'list.json')))}
todo = [lines[k] for k, v in state.items() if k in lines and not v['ok']
        and (lines[k]['lang'] == 'th' or lines[k]['text'] in THAI_SPELLING)]
print(len(todo), 'lines', flush=True)
tmp = tempfile.mkdtemp()
for x in todo:
    k = x['key']
    thai = {**x, 'lang': 'th', 'text': THAI_SPELLING.get(x['text'], x['text'])}
    best = None
    for i, (vid, model) in enumerate(takes(x)):
        f = os.path.join(tmp, f'{k}-{i}.mp3')
        if not tts(thai['text'], vid, model, f):
            continue
        sc = F.judged(thai, f)
        if best is None or sc['words'] > best[1]['words']:
            best = (f, sc, model)
        if sc['words'] >= R.PASS:
            break
    if not best:
        print('  ✗ no take', x['text'], flush=True)
        continue
    if not os.path.exists(os.path.join(F.BEFORE, k + '.m4a')):
        shutil.copy(os.path.join(R.AUDIO, k + '.best.m4a'), os.path.join(F.BEFORE, k + '.m4a'))
    R.keep(best[0], k)
    v = state[k]
    state[k] = {**v, **best[1], 'ok': best[1]['words'] >= R.PASS, 'voice': 'mali' if x['g'] == 'f' else 'kirin',
                'model': best[2], 'fixed': True, 'native': True, 'was': v.get('was', v['words'])}
    state[k].pop('by_ear', None)
    print(f"  {'✓' if state[k]['ok'] else '~'} {state[k]['voice']:5} {best[1]['words']:.2f} {x['text']} | {best[1]['heard']}", flush=True)
    json.dump(state, open(E.STATE, 'w'), ensure_ascii=False, indent=1)
R.write_manifest()
