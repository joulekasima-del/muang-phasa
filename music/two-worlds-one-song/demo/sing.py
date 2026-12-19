"""Sung demo (2026-12-19): run `python3 demo/sing.py` from music/two-worlds-one-song after sanuk.py has rendered
sanuk-backing.wav. Writes sanuk-sung-demo.ogg. Robot voices, only to hear the song: macOS voices (Kanya th, Fred en) with flat pitch ([[pmod 0]]), tuned per syllable, stretched to the notes."""
import sys, os, wave, array, math, subprocess, contextlib, io
HERE = os.path.dirname(os.path.abspath(__file__)); SONG = os.path.dirname(HERE)
sys.path.insert(0, SONG); sys.path.insert(0, HERE)
os.chdir(SONG)
with contextlib.redirect_stdout(io.StringIO()):
    import compose as c
import tempfile; WORK = tempfile.mkdtemp(); os.chdir(WORK)
from yin import f0
SR, BEAT = 22050, 60 / 96
TH = {0: 'ฉัน พูด พา สา เธอ ไม่ เป็น', 1: 'แต่ จะ ร้อง เพลง ให้ เธอ ฟัง', 2: 'ทุก คำ ที่ เธอ พูด เหมือน เสียง เพลง',
      3: 'ไม่ เข้า ใจ แต่ ใจ ยัง อยาก ฟัง'}
TH_CH = ['สอง โลก หนึ่ง เพลง', 'เธอ สอน ฉัน ฉัน สอน เธอ', 'ไม่ ต้อง เป๊ะ แค่ กล้า ร้อง', 'ค่อย ค่อย โต ค่อย ค่อย บาน']
EN = {'i': 'I', "i'll": "I'll", 'a': 'uh', 'AN': 'en', 'y': 'ee', 'EV': 'ev', 'ery': 'ree', 'LIT': 'lit', 'tle': 'tull',
      'LIS': 'liss', 'ten': 'en', 'ing': 'ing', 'PER': 'per', 'fect': 'fect', 'ly': 'lee'}
KANYA = [(35, 43.9), (40, 50.7), (45, 56.5), (50, 60.1), (55, 63.7), (60, 68.0)]
FRED = [(45, 46.0), (50, 51.5), (55, 54.9), (60, 57.9), (65, 62.3)]
def pbas_for(m, table):
    for (p1, m1), (p2, m2) in zip(table, table[1:]):
        if m <= m2: return round(p1 + (p2 - p1) * max(0, (m - m1)) / (m2 - m1))
    return table[-1][0]
def read(p):
    w = wave.open(p); return array.array('h', w.readframes(w.getnframes()))
def trim(a, th=600):
    idx = [i for i in range(0, len(a), 64) if abs(a[i]) > th]
    return a[max(0, idx[0] - 200): idx[-1] + 400] if idx else a
def ff(src, dst, filt):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-af', filt, '-ar', str(SR), '-ac', '1', dst], check=True)
def tempo_chain(r):  # atempo accepts 0.5..100
    out = []
    while r < .5: out.append('atempo=0.5'); r /= .5
    out.append(f'atempo={r:.4f}'); return ','.join(out)
n = 0
def syllable(text, voice, table, midis, seconds):
    global n; n += 1
    m0 = midis[0]
    say = f'[[pbas {pbas_for(m0, table)}]][[pmod 0]]{text}'
    subprocess.run(['say', '-v', voice, '-o', f's{n}.aiff', say], check=True)
    ff(f's{n}.aiff', f's{n}.wav', 'anull')
    a = trim(read(f's{n}.wav'))
    with wave.open(f't{n}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes())
    try: got = 69 + 12 * math.log2(f0(f't{n}.wav') / 440)
    except Exception: got = m0
    if abs(got - m0) > 7: got = m0            # a bad reading: trust the table
    r = 2 ** ((m0 - got) / 12)
    length = len(a) / SR
    # tune: asetrate moves pitch (and length by 1/r); then stretch to the note
    ff(f't{n}.wav', f'u{n}.wav', f'asetrate={int(SR * r)},aresample={SR},{tempo_chain((length / r) / seconds)}')
    out = read(f'u{n}.wav')
    if len(midis) > 1:                          # a slur: the second half moves to the next note
        half = len(out) // 2
        with wave.open(f'h{n}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out[half:].tobytes())
        r2 = 2 ** ((midis[1] - m0) / 12)
        ff(f'h{n}.wav', f'h2{n}.wav', f'asetrate={int(SR * r2)},aresample={SR},atempo={max(.5, min(2, r2)):.4f}')
        out = out[:half] + read(f'h2{n}.wav')
    # soft edges
    L = len(out); f = min(300, L // 4)
    return array.array('f', [out[i] * min(1, i / f, (L - i) / f) for i in range(L)])
def place(track, line, words, voice, table, t_beats, gain):
    for (w, st, ln, notes), text in zip(line, words):
        midis = [c.midi(x) - 12 for x in notes.split('-')]
        s = syllable(text, voice, table, midis, ln * BEAT * .92)
        at = int((t_beats + st) * BEAT * SR)
        for i, x in enumerate(s):
            if 0 <= at + i < len(track): track[at + i] += x * gain
back = read(os.path.join(SONG, 'sanuk-backing.wav'))
START, END = 12 * BEAT, 113 * BEAT          # from the last intro bar to the end of the first chorus
voc = array.array('f', [0.0]) * len(back)
for i, (th, line) in enumerate(c.V1_TH): place(voc, line, TH[i].split(), 'Kanya', KANYA, 16 + i * 8, 1.0)
for i, (en, line) in enumerate(c.V1_EN): place(voc, line, [EN.get(w, w.lower()) for w, *_ in line], 'Fred', FRED, 48 + i * 8, 1.0)
for i, (th, line) in enumerate(c.CH_TH): place(voc, line, TH_CH[i].split(), 'Kanya', KANYA, 80 + i * 8, .85)
for i, (en, line) in enumerate(c.CH_EN): place(voc, line, [EN.get(w, w.lower()) for w, *_ in line], 'Fred', FRED, 80 + i * 8, .55)
a, b = int(START * SR), int(END * SR)
vp = max(abs(x) for x in voc[a:b]) or 1; bp = max(abs(x) for x in back[a:b]) or 1
with wave.open('voc.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(array.array('h', (int(voc[i] / vp * 22000) for i in range(a, b))).tobytes())
with wave.open('bk.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(back[a:b].tobytes())
print('syllables:', n)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'voc.wav', '-i', 'bk.wav', '-filter_complex',
    '[0]highpass=f=120,aecho=0.8:0.5:90|180:0.25|0.15[v];[1]volume=0.55[b];[v][b]amix=inputs=2:normalize=0,'
    'afade=t=in:d=1,afade=t=out:st=62:d=1.5,loudnorm=I=-16:TP=-1.5', '-ar', '48000', '-c:a', 'libopus', '-b:a', '96k',
    os.path.join(SONG, 'sanuk-sung-demo.ogg')], check=True)
print('wrote sanuk-sung-demo.ogg')
