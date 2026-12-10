"""Re-voices every line of the game, keeping only takes the judge passes.

  cd client && npx tsx ../scripts/audio-list.ts > /tmp/list.json
  voice-lab/.venv/bin/python voice-lab/revoice.py /tmp/list.json [--only th-f] [--limit N]

Each kind of line has a main voice and a back-up, chosen by the voice judge (voice-lab/judge/):

  Thai, woman, a phrase or sentence  your cloned voice (F5-TTS Thai), up to 3 takes, then Premwadee
  Thai, woman, a single short word   Premwadee (the clone garbles very short words)
  Thai, man                          Niwat (no free natural Thai man's voice yet: record one in the studio)
  English, woman                     Kokoro "Heart", then Microsoft Ava
  English, man                       Kokoro "Michael", then Microsoft Ryan

A take passes when the recogniser hears at least 90% of the script. The first passing take of the
main voice wins, so a character keeps one voice; if nothing passes, the take with the most words
right is kept and flagged for a human ear. Winners go to client/public/audio/<key>.best.m4a, which
the game plays ahead of the old Microsoft (.mp3) and Gemini (.m4a) files but after your own
recordings (.me.m4a) and kept clones (.clone.m4a). Lines that already have one of those are skipped.
Progress is saved to voice-lab/judge/revoice.json, so the script can be stopped and run again.
"""

import asyncio
import json
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO = os.path.join(ROOT, 'client', 'public', 'audio')
TAKES = os.path.join(HERE, 'judge', 'takes')
STATE = os.path.join(HERE, 'judge', 'revoice.json')
sys.path.insert(0, HERE)
import judge  # noqa: E402  (the recogniser and the naturalness model)

PASS = 0.9
EDGE_RATE = {'th': '+0%', 'en': '-5%'}


def thai_letters(t):
    return len(re.sub(r'[^฀-๿]', '', t))


def plan(it):
    """The voices to try for a line, best first."""
    if it['lang'] == 'th' and it['g'] == 'f':
        if thai_letters(it['text']) >= 10:
            return [('f5me', 1), ('f5me', 2), ('f5me', 3), ('edge', 'th-TH-PremwadeeNeural'), ('edge', 'th-TH-PremwadeeNeural@-25%')]
        return [('edge', 'th-TH-PremwadeeNeural'), ('f5me', 1), ('edge', 'th-TH-PremwadeeNeural@-25%')]
    if it['lang'] == 'th':
        # a slower take as the second try: short words come out with clearer tones
        return [('edge', 'th-TH-NiwatNeural'), ('edge', 'th-TH-NiwatNeural@-25%')]
    if it['g'] == 'f':
        return [('kokoro', 'af_heart'), ('edge', 'en-US-AvaMultilingualNeural')]
    return [('kokoro', 'am_michael'), ('edge', 'en-GB-RyanNeural')]


def path_for(name, key):
    d = os.path.join(TAKES, name)
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, key + '.wav')


# ---------- the voices ----------

def edge_name(voice):
    voice, _, slow = voice.partition('@')
    return 'edge-' + voice.split('-')[2].replace('Neural', '').replace('Multilingual', 'ML') + ('-slow' if slow else '')


def edge(it, voice):
    import edge_tts
    voice, _, slow = voice.partition('@')  # 'th-TH-NiwatNeural@-25%': the same voice, slower
    name = 'edge-' + voice.split('-')[2].replace('Neural', '').replace('Multilingual', 'ML') + ('-slow' if slow else '')
    dst = path_for(name, it['key'])
    if not os.path.exists(dst):
        mp3 = dst[:-4] + '.mp3'
        # the service now and then refuses one exact sentence; a full stop or space gets it through
        for attempt, text in enumerate([it['text'], it['text'] + '.', it['text'] + ' ', ' ' + it['text'] + '.']):
            try:
                asyncio.run(edge_tts.Communicate(text, voice, rate=slow or EDGE_RATE[it['lang']]).save(mp3))
                if os.path.getsize(mp3):
                    break
            except Exception:
                time.sleep(2 + attempt * 3)
        if not os.path.exists(mp3) or not os.path.getsize(mp3):
            return name, None
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '24000', dst], check=True)
        os.remove(mp3)
    return name, dst


_kokoro = {}


def kokoro(it, voice):
    import numpy as np
    import soundfile as sf
    name = 'kokoro-' + voice
    dst = path_for(name, it['key'])
    if not os.path.exists(dst):
        from kokoro import KPipeline
        lc = voice[0]
        if lc not in _kokoro:
            _kokoro[lc] = KPipeline(lang_code=lc, repo_id='hexgrad/Kokoro-82M')
        sf.write(dst, np.concatenate([a for _, _, a in _kokoro[lc](it['text'], voice=voice, speed=0.95)]), 24000)
    return name, dst


_f5 = None


def f5me(it, attempt):
    """Your cloned voice. Each attempt is a fresh roll of the model, slightly slower and steadier each time."""
    global _f5
    import soundfile as sf
    import server  # the studio's voice sample and its spelling-for-sound fixes
    name = 'f5me' if attempt == 1 else f'f5me-{attempt}'
    dst = path_for(name, it['key'])
    if not os.path.exists(dst):
        draft = os.path.join(HERE, 'drafts', it['key'] + '.wav')
        if attempt == 1 and os.path.exists(draft):
            import shutil
            shutil.copy(draft, dst)
        else:
            if _f5 is None:
                import torch
                import torchaudio

                def _load(path, *a, **k):
                    data, sr = sf.read(path, dtype='float32', always_2d=True)
                    return torch.from_numpy(data.T.copy()), sr

                torchaudio.load = _load
                from f5_tts_th.tts import TTS
                _f5 = TTS(model='v1')
            ref, rtext = server.practice_ref(it['text']) or (server.REF, server.ref_text())
            speed = server.speed_for(it['text']) * (1, 0.95, 0.9)[attempt - 1]
            wav = _f5.infer(ref_audio=ref, ref_text=server.say(rtext), gen_text=server.say(it['text']),
                            step=32, cfg=(2.0, 2.3, 2.6)[attempt - 1], speed=speed)
            sf.write(dst, wav, 24000)
    return name, dst


def make(it, how):
    kind, arg = how
    return {'edge': edge, 'kokoro': kokoro, 'f5me': f5me}[kind](it, arg)


# ---------- judging and keeping ----------

def score(it, f):
    w = judge.wav16(f)
    try:
        heard = judge.hear(w, it['lang'])
        return {'heard': heard, 'words': round(judge.closeness(it['text'], heard, it['lang']), 3), 'nat': round(judge.naturalness(w), 2)}
    finally:
        os.remove(w)


def keep(src, key):
    """The winner → client/public/audio/<key>.best.m4a: trimmed, evened out, AAC like the studio's files."""
    dest = os.path.join(AUDIO, key + '.best.m4a')
    tmp = dest + '.wav'
    trim = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
            'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,loudnorm=I=-18:TP=-2')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '24000', '-af', trim, tmp], check=True)
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '48000', tmp, dest], check=True)
    os.remove(tmp)


def write_manifest():
    files = sorted(f for f in os.listdir(AUDIO) if f.endswith('.mp3') or f.endswith('.m4a'))
    with open(os.path.join(AUDIO, 'manifest.json'), 'w') as f:
        json.dump(files, f, separators=(',', ':'))


def main():
    items = json.load(open(sys.argv[1]))
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else 0
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    retry = '--retry' in sys.argv  # only the flagged lines again, with every take in the plan
    todo = [it for it in items
            if (it['key'] in state and not state[it['key']]['ok'] if retry else it['key'] not in state)
            and not any(os.path.exists(os.path.join(AUDIO, it['key'] + x)) for x in ('.me.m4a', '.clone.m4a'))
            and (not only or f"{it['lang']}-{it['g']}" == only)]
    if limit:
        todo = todo[:limit]
    print(f'{len(todo)} lines to voice', flush=True)
    t0 = time.time()
    for i, it in enumerate(todo):
        tried = list(state[it['key']]['tried']) if retry else []
        for how in plan(it):
            if retry and (how[0] != 'edge' or any(t['engine'] == edge_name(how[1]) for t in tried)):
                continue  # judged already (the clone and Kokoro takes don't change on a second run)
            try:
                name, f = make(it, how)
            except Exception as e:  # one voice failing shouldn't stop the line
                print(f"  {it['key']} {how}: {type(e).__name__}: {e}", flush=True)
                continue
            if not f:
                continue
            tried.append({'engine': name, 'file': os.path.relpath(f, ROOT), **score(it, f)})
            if tried[-1]['words'] >= PASS:
                break
        if not tried:
            print(f"  {it['key']}: no voice could say it", flush=True)
            continue
        win = next((t for t in tried if t['words'] >= PASS), max(tried, key=lambda t: t['words']))
        keep(os.path.join(ROOT, win['file']), it['key'])
        state[it['key']] = {'text': it['text'], 'lang': it['lang'], 'g': it['g'], 'ok': win['words'] >= PASS, 'win': win, 'tried': tried}
        if i % 10 == 9 or i == len(todo) - 1:
            json.dump(state, open(STATE, 'w'), ensure_ascii=False, indent=1)
            write_manifest()
            left = (time.time() - t0) / (i + 1) * (len(todo) - i - 1)
            bad = sum(1 for v in state.values() if not v['ok'])
            print(f'  {i + 1}/{len(todo)} done, {bad} flagged, about {left / 60:.0f} min left', flush=True)


if __name__ == '__main__':
    main()
