"""The voice judge: listens to every take of a line and scores it, so only good takes reach the game.

  voice-lab/.venv/bin/python voice-lab/judge.py voice-lab/judge/takes.json

takes.json is a list of {"key", "lang", "text", "engine", "file"} (file relative to the repo).
For each take it measures:
  words  - a speech recogniser writes down what it hears (Typhoon Whisper for Thai, Whisper for
           English) and we compare it with the script, letter by letter (1.00 = every letter right).
  nat    - how natural it sounds, 1 to 5, from UTMOSv2 (a model trained on thousands of human
           listening scores).
  pace   - letters per second, so a take that is rushed or dragged can be caught.
A take passes when words >= 0.90. Among passing takes of a line, the one with the best naturalness wins.
Results go to voice-lab/judge/scores.json (re-running only scores new takes).
Everything runs on this computer; all models are free (MIT licence).
"""

import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'judge', 'scores.json')

ASR = {'th': 'typhoon-ai/typhoon-whisper-turbo', 'en': 'openai/whisper-large-v3-turbo'}


def wav16(src: str) -> str:
    """Any audio file → a 16 kHz mono wav (what both models expect)."""
    fd, dst = tempfile.mkstemp(suffix='.wav')
    os.close(fd)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', '16000', dst], check=True)
    return dst


def duration(src: str) -> float:
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


# ---------- comparing what was heard with the script ----------

def norm_th(s: str) -> str:
    from pythainlp.util import num_to_thaiword
    s = re.sub(r'\d+', lambda m: num_to_thaiword(int(m.group())), s)
    s = s.replace('ๆ', '')  # the repeat mark is said, not written, by the recogniser
    return re.sub(r'[^฀-๿]', '', s).replace('ๆ', '')


_en_norm = None


def norm_en(s: str) -> str:
    global _en_norm
    if _en_norm is None:
        from transformers.models.whisper.english_normalizer import EnglishTextNormalizer
        from transformers import WhisperTokenizer
        tok = WhisperTokenizer.from_pretrained(ASR['en'])
        _en_norm = EnglishTextNormalizer(tok.english_spelling_normalizer)
    return re.sub(r'\s+', ' ', _en_norm(s)).strip()


def closeness(script: str, heard: str, lang: str) -> float:
    import jiwer
    a, b = (norm_th(script), norm_th(heard)) if lang == 'th' else (norm_en(script), norm_en(heard))
    if not a:
        return 1.0
    return max(0.0, 1 - jiwer.cer(a, b))


# ---------- models (loaded once, on first use) ----------

_asr = {}


def hear(path16: str, lang: str) -> str:
    import torch
    from transformers import pipeline
    if lang not in _asr:
        dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
        _asr[lang] = pipeline('automatic-speech-recognition', model=ASR[lang], torch_dtype=torch.float16 if dev == 'mps' else torch.float32, device=dev)
    kw = {'language': 'thai' if lang == 'th' else 'english', 'task': 'transcribe'}
    return _asr[lang](path16, generate_kwargs=kw)['text'].strip()


_mos = None


def naturalness(path16: str) -> float:
    global _mos
    import utmosv2
    import torch
    dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
    if _mos is None:
        _mos = utmosv2.create_model(pretrained=True, device=dev)
    return float(_mos.predict(input_path=path16, device=dev, verbose=False))


def main():
    takes = json.load(open(sys.argv[1]))
    scores = json.load(open(OUT)) if os.path.exists(OUT) else {}
    todo = [t for t in takes if f"{t['engine']}|{t['key']}" not in scores and os.path.exists(os.path.join(ROOT, t['file']))]
    print(f'{len(todo)} takes to judge ({len(takes) - len(todo)} already done or missing)', flush=True)
    for i, t in enumerate(todo):
        src = os.path.join(ROOT, t['file'])
        w = wav16(src)
        try:
            heard = hear(w, t['lang'])
            dur = duration(src)
            letters = len(norm_th(t['text'])) if t['lang'] == 'th' else len(re.sub(r'[^a-z]', '', t['text'].lower()))
            scores[f"{t['engine']}|{t['key']}"] = {
                **t,
                'heard': heard,
                'words': round(closeness(t['text'], heard, t['lang']), 3),
                'nat': round(naturalness(w), 2),
                'pace': round(letters / dur, 1) if dur else 0,
                'secs': round(dur, 2),
            }
        except Exception as e:  # one bad file shouldn't stop the rest
            print(f"  skip {t['engine']} {t['key']}: {type(e).__name__}: {e}", flush=True)
        finally:
            os.remove(w)
        if i % 10 == 9 or i == len(todo) - 1:
            json.dump(scores, open(OUT, 'w'), ensure_ascii=False, indent=1)
            print(f'  {i + 1}/{len(todo)}', flush=True)


if __name__ == '__main__':
    main()
