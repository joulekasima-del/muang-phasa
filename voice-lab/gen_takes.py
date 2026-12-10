"""Records takes of game lines with every free voice we can run, for the judge to score.

  voice-lab/.venv/bin/python voice-lab/gen_takes.py LIST.json [--sample N] [--engines a,b]

LIST.json comes from scripts/audio-list.ts. Takes go to voice-lab/judge/takes/<engine>/<key>.wav and
the list of all takes (new and the ones already in client/public/audio) to voice-lab/judge/takes.json.

Engines (all free):
  edge-*     Microsoft neural voices (online, no account)
  kokoro-*   Kokoro-82M, English, runs here (Apache-2.0)
  f5me       F5-TTS Thai cloning your own voice sample from the Voice Studio (runs here)
  thonburi   ThonburianTTS (Mahidol University), the same voice sample; weights CC BY-NC-SA 4.0,
             so fine for a free game, not for one that charges or shows ads
  game-*     what the game plays today: .mp3 (Microsoft), .m4a (Gemini), .clone.m4a, .me.m4a
"""

import asyncio
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO = os.path.join(ROOT, 'client', 'public', 'audio')
TAKES = os.path.join(HERE, 'judge', 'takes')

EDGE = {
    ('th', 'f'): ['th-TH-PremwadeeNeural', 'th-TH-AcharaNeural'],
    ('th', 'm'): ['th-TH-NiwatNeural'],
    ('en', 'f'): ['en-US-AvaMultilingualNeural', 'en-US-EmmaMultilingualNeural', 'en-GB-SoniaNeural', 'en-US-AvaNeural'],
    ('en', 'm'): ['en-US-AndrewMultilingualNeural', 'en-US-BrianMultilingualNeural', 'en-GB-RyanNeural', 'en-US-AndrewNeural'],
}
KOKORO = {'f': ['af_heart', 'af_bella', 'bf_emma'], 'm': ['am_michael', 'am_fenrir', 'bm_george']}


def rel(p):
    return os.path.relpath(p, ROOT)


def out(engine, key):
    d = os.path.join(TAKES, engine)
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, key + '.wav')


async def edge_takes(items):
    import edge_tts
    import subprocess
    sem = asyncio.Semaphore(4)

    async def one(it, voice):
        eng = 'edge-' + voice.split('-')[2].replace('Neural', '').replace('Multilingual', 'ML')
        dst = out(eng, it['key'])
        if not os.path.exists(dst):
            async with sem:
                mp3 = dst[:-4] + '.mp3'
                for attempt in range(3):
                    try:
                        await edge_tts.Communicate(it['text'], voice, rate='-5%' if it['lang'] == 'en' else '+0%').save(mp3)
                        break
                    except Exception:
                        await asyncio.sleep(2 + attempt * 3)
                if os.path.exists(mp3) and os.path.getsize(mp3):
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', dst], check=True)
                    os.remove(mp3)
        return eng, dst

    jobs = [one(it, v) for it in items for v in EDGE[(it['lang'], it['g'])]]
    return await asyncio.gather(*jobs)


def kokoro_takes(items):
    import soundfile as sf
    from kokoro import KPipeline
    pipes = {}
    res = []
    for it in items:
        if it['lang'] != 'en':
            continue
        for v in KOKORO[it['g']]:
            eng = 'kokoro-' + v
            dst = out(eng, it['key'])
            if not os.path.exists(dst):
                lc = v[0]  # a = American, b = British
                if lc not in pipes:
                    pipes[lc] = KPipeline(lang_code=lc, repo_id='hexgrad/Kokoro-82M')
                import numpy as np
                audio = np.concatenate([a for _, _, a in pipes[lc](it['text'], voice=v, speed=0.95)])
                sf.write(dst, audio, 24000)
            res.append((eng, dst))
    return res


def f5me_takes(items):
    """Your cloned voice: reuses the Voice Studio's drafts, makes the rest."""
    sys.path.insert(0, HERE)
    res = []
    th = [it for it in items if it['lang'] == 'th' and it['g'] == 'f']
    if not th:
        return res
    import soundfile as sf
    tts = None
    for it in th:
        dst = out('f5me', it['key'])
        draft = os.path.join(HERE, 'drafts', it['key'] + '.wav')
        if not os.path.exists(dst):
            if os.path.exists(draft):
                import shutil
                shutil.copy(draft, dst)
            else:
                if tts is None:
                    import server  # the studio's model set-up and your voice sample
                    import torch
                    import torchaudio

                    def _load(path, *a, **k):
                        data, sr = sf.read(path, dtype='float32', always_2d=True)
                        return torch.from_numpy(data.T.copy()), sr

                    torchaudio.load = _load
                    from f5_tts_th.tts import TTS
                    tts = TTS(model='v1')
                ref, rtext = server.practice_ref(it['text']) or (server.REF, server.ref_text())
                wav = tts.infer(ref_audio=ref, ref_text=server.say(rtext), gen_text=server.say(it['text']), step=32, cfg=2.0, speed=server.speed_for(it['text']))
                sf.write(dst, wav, 24000)
        res.append(('f5me', dst))
    return res


def thonburi_takes(items):
    """ThonburianTTS, cloning the same voice sample as f5me, so the two models can be compared fairly."""
    sys.path.insert(0, HERE)
    res = []
    th = [it for it in items if it['lang'] == 'th' and it['g'] == 'f']
    pipe = None
    for it in th:
        dst = out('thonburi', it['key'])
        if not os.path.exists(dst):
            import server
            if pipe is None:
                import torch
                from flowtts.inference import FlowTTSPipeline, ModelConfig, AudioConfig
                pipe = FlowTTSPipeline(
                    ModelConfig(language='th', model_type='F5', checkpoint='hf://biodatlab/ThonburianTTS/megaF5/mega_f5_last.safetensors',
                                vocab_file='hf://biodatlab/ThonburianTTS/megaF5/mega_vocab.txt', vocoder='vocos',
                                device='mps' if torch.backends.mps.is_available() else 'cpu'),
                    AudioConfig(silence_threshold=-45, cfg_strength=2.5, speed=1.0))
            ref, rtext = server.practice_ref(it['text']) or (server.REF, server.ref_text())
            pipe(text=server.say(it['text']), ref_voice=ref, ref_text=server.say(rtext), output_file=dst)
        res.append(('thonburi', dst))
    return res


def game_takes(items):
    res = []
    for it in items:
        for ext, eng in [('.mp3', 'game-microsoft'), ('.m4a', 'game-gemini'), ('.clone.m4a', 'game-clone'), ('.me.m4a', 'game-you')]:
            f = os.path.join(AUDIO, it['key'] + ext)
            if os.path.exists(f):
                res.append((eng, f))
    return res


def sample(items, n):
    """A spread of short words, phrases and sentences in both languages and voices."""
    rnd = random.Random(7)
    pick = []
    for lang in ('th', 'en'):
        for g in ('f', 'm'):
            group = sorted((i for i in items if i['lang'] == lang and i['g'] == g), key=lambda i: len(i['text']))
            if not group:
                continue
            k = max(1, n // 4)
            # even spread over length, so we hear short words and long sentences alike
            pick += [group[int(j * (len(group) - 1) / max(1, k - 1))] for j in range(k)]
    rnd.shuffle(pick)
    return pick


def main():
    items = json.load(open(sys.argv[1]))
    n = int(sys.argv[sys.argv.index('--sample') + 1]) if '--sample' in sys.argv else 0
    engines = sys.argv[sys.argv.index('--engines') + 1].split(',') if '--engines' in sys.argv else ['game', 'edge', 'kokoro', 'f5me']
    if n:
        items = sample(items, n)
    made = []
    if 'game' in engines:
        made += game_takes(items)
    if 'edge' in engines:
        made += asyncio.run(edge_takes(items))
    if 'kokoro' in engines:
        made += kokoro_takes(items)
    if 'f5me' in engines:
        made += f5me_takes(items)
    if 'thonburi' in engines:
        made += thonburi_takes(items)
    by_key = {i['key']: i for i in items}
    takes = []
    for eng, f in made:
        key = os.path.basename(f).split('.')[0]
        if os.path.exists(f) and key in by_key:
            it = by_key[key]
            takes.append({'key': key, 'lang': it['lang'], 'g': it['g'], 'text': it['text'], 'engine': eng, 'file': rel(f)})
    path = os.path.join(HERE, 'judge', 'takes.json')
    if os.path.exists(path):  # keep takes from earlier runs (other engines)
        seen = {(t['engine'], t['key']) for t in takes}
        takes += [t for t in json.load(open(path)) if (t['engine'], t['key']) not in seen]
    json.dump(takes, open(path, 'w'), ensure_ascii=False, indent=1)
    print(f'{len(takes)} takes of {len(items)} lines -> {rel(path)}')


if __name__ == '__main__':
    main()
