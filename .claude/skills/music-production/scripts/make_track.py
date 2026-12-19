#!/usr/bin/env python3
"""Build a Sanuk Lands track from a spec: FL Studio piano-roll scripts, a MIDI file, a rough preview.

Usage:  python3 make_track.py music/<track>/spec.json [--no-fl] [--no-preview]

spec.json:
{
  "name": "town-in-tune", "title": "Sanuk Town (in tune)", "bpm": 84, "bars": 16, "beats_per_bar": 4,
  "parts": [
    {"name": "Khim", "sound": "khim", "program": 15, "notes": [[62, 0, 0.5, 0.8], ...]},
    {"name": "Ching", "sound": "ching", "drums": true, "notes": [[81, 1, 0.25, 0.6], ...]}
  ]
}
Notes are [midi pitch, start beat, length in beats, velocity 0..1]. Sounds for the preview:
khim (pluck + tremolo on long notes), guitar, bass, piano, pad, ching (81 open, 80 closed).
Pure Python (no packages). The preview is for notes and timing only, not the final sound.
"""
import array
import json
import math
import os
import random
import struct
import subprocess
import sys
import wave

SR = 22050
FL_DIR = os.path.expanduser('~/Documents/Image-Line/FL Studio/Settings/Piano roll scripts')
PPQ = 480


def freq(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------- FL Studio piano-roll scripts ----------
FL_TEMPLATE = '''import flpianoroll as flp

# {title} - {n} {part}: written by Claude (music-production skill) for Sanuk Lands.
# Clears this channel's notes in the current pattern, then writes the {bars}-bar part.
NOTES = {notes}


def createDialog():
    return flp.ScriptDialog("{title} - {n} {part}",
                            "Writes the {part} part ({bars} bars, {bpm} BPM). Replaces notes in this pattern.")


def apply(form):
    flp.score.clearNotes(True)
    ppq = flp.score.PPQ
    for number, time, length, velocity in NOTES:
        note = flp.Note()
        note.number = int(number)
        note.time = int(round(time * ppq))
        note.length = int(round(length * ppq))
        note.velocity = float(velocity)
        flp.score.addNote(note)
'''


def write_fl(spec):
    if not os.path.isdir(FL_DIR):
        print('  (FL Studio scripts folder not found, skipped)')
        return
    short = spec.get('fl_name', spec['title'])
    for i, part in enumerate(spec['parts'], 1):
        path = os.path.join(FL_DIR, f"{short} {i} {part['name']}.pyscript")
        with open(path, 'w') as f:
            f.write(FL_TEMPLATE.format(title=short, n=i, part=part['name'], bars=spec['bars'],
                                       bpm=spec['bpm'], notes=repr([tuple(n) for n in part['notes']])))
        print('  FL script:', path)


# ---------- MIDI (type 1) ----------
def vlq(n):
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.insert(0, (n & 0x7F) | 0x80)
        n >>= 7
    return bytes(out)


def track_chunk(events):
    events.sort(key=lambda e: (e[0], e[1]))
    data, last = b'', 0
    for tick, _order, msg in events:
        data += vlq(tick - last) + msg
        last = tick
    data += vlq(0) + b'\xff\x2f\x00'
    return b'MTrk' + struct.pack('>I', len(data)) + data


def write_midi(spec, path):
    tempo = int(60_000_000 / spec['bpm'])
    meta = [(0, 0, b'\xff\x51\x03' + tempo.to_bytes(3, 'big')),
            (0, 0, b'\xff\x58\x04' + bytes([spec.get('beats_per_bar', 4), 2, 24, 8]))]
    chunks = [track_chunk(meta)]
    ch = 0
    for part in spec['parts']:
        c = 9 if part.get('drums') else ch
        if not part.get('drums'):
            ch = ch + 1 if ch + 1 != 9 else 10
        name = part['name'].encode()
        ev = [(0, 0, b'\xff\x03' + vlq(len(name)) + name)]
        if not part.get('drums'):
            ev.append((0, 1, bytes([0xC0 | c, part.get('program', 0)])))
        for m, beat, length, vel in part['notes']:
            on, off = int(round(beat * PPQ)), int(round((beat + length) * PPQ))
            v = max(1, min(127, int(vel * 127)))
            ev.append((on, 3, bytes([0x90 | c, m, v])))
            ev.append((off, 2, bytes([0x80 | c, m, 0])))
        chunks.append(track_chunk(ev))
    with open(path, 'wb') as f:
        f.write(b'MThd' + struct.pack('>IHHH', 6, 1, len(chunks), PPQ) + b''.join(chunks))
    print('  MIDI:', path)


# ---------- rough preview synth ----------
def pluck(out, start, f, dur, vel, bright=1.0, decay=0.996):
    n = int(SR / f)
    if n < 2:
        return
    buf = [random.uniform(-1, 1) * vel for _ in range(n)]
    if bright < 1.0:  # soften the attack
        for _ in range(int((1 - bright) * 6)):
            buf = [(buf[i] + buf[i - 1]) * 0.5 for i in range(n)]
    total = int(dur * SR)
    for i in range(total):
        j = i % n
        k = (j + 1) % n
        s = buf[j]
        buf[j] = decay * 0.5 * (s + buf[k])
        idx = start + i
        if idx < len(out):
            out[idx] += s * (1.0 if i < total - 200 else (total - i) / 200)


def tone(out, start, f, dur, vel, partials=((1, 1.0), (2, 0.3)), attack=0.01, decay=2.5):
    total = int(dur * SR)
    for i in range(total):
        t = i / SR
        env = min(1.0, t / attack) * math.exp(-decay * t) * (1.0 if i < total - 300 else (total - i) / 300)
        s = sum(a * math.sin(2 * math.pi * f * p * t) for p, a in partials)
        idx = start + i
        if idx < len(out):
            out[idx] += s * env * vel


def hit(out, start, dur, vel, diffs=1):
    """A noise burst, high-passed by differencing (no metal ring, no wood knock)."""
    prev = [0.0] * (diffs + 1)
    total = int(dur * SR)
    for i in range(total):
        x = random.uniform(-1, 1)
        for d in range(diffs):
            x, prev[d] = x - prev[d], x
        idx = start + i
        if idx < len(out):
            out[idx] += x * vel * math.exp(-5 * i / total)


def clap(out, start, vel):      # three quick bursts and a short tail, like hands
    for k in range(3):
        hit(out, start + int(k * 0.009 * SR), 0.012, vel * 0.35)
    hit(out, start + int(0.027 * SR), 0.09, vel * 0.28)


def snap(out, start, vel):      # one short, bright burst
    hit(out, start, 0.03, vel * 0.3, diffs=2)


def kick(out, start, vel):      # a soft thump: a sine that drops from 110 Hz to 48 Hz
    ph, total = 0.0, int(0.3 * SR)
    for i in range(total):
        t = i / SR
        ph += 2 * math.pi * (48 + 62 * math.exp(-t * 28)) / SR
        idx = start + i
        if idx < len(out):
            out[idx] += math.sin(ph) * math.exp(-t * 11) * min(1.0, t / 0.003) * vel * 0.55


def ching(out, start, vel, open_=True):
    dur = 0.9 if open_ else 0.08
    tone(out, start, 1.0, dur, vel * 0.18,
         partials=((3150, 1.0), (4720, 0.7), (6310, 0.5), (8020, 0.3)), attack=0.002, decay=4.0 if open_ else 30.0)


def render(spec, beat_sec):
    beats = spec['bars'] * spec.get('beats_per_bar', 4)
    length = int(beats * beat_sec * SR)
    out = array.array('f', [0.0]) * (length + int(3 * SR))
    for part in spec['parts']:
        snd, gain = part.get('sound', 'piano'), part.get('gain', 1.0)
        for m, beat, ln, vel in part['notes']:
            st, dur, v = int(beat * beat_sec * SR), ln * beat_sec, vel * gain
            if snd == 'khim':
                if ln >= 1.0:  # khim players tremolo long notes
                    step = beat_sec / 4
                    for k in range(int(ln * 4)):
                        pluck(out, st + int(k * step * SR), freq(m), min(0.35, step * 3), v * (0.75 if k else 1.0), decay=0.995)
                else:
                    pluck(out, st, freq(m), min(1.6, dur + 0.6), v, decay=0.996)
            elif snd == 'guitar':
                pluck(out, st, freq(m), min(2.0, dur + 0.8), v * 0.55, bright=0.5, decay=0.997)
            elif snd == 'bass':
                tone(out, st, freq(m), dur + 0.1, v * 0.5, partials=((1, 1.0), (2, 0.35), (3, 0.1)), decay=1.2)
            elif snd == 'pad':
                tone(out, st, freq(m), dur + 0.4, v * 0.12, partials=((1, 1.0), (2, 0.2), (3, 0.1)), attack=0.4, decay=0.15)
            elif snd == 'flute':   # a soft guide voice (breathy, slow attack)
                tone(out, st, freq(m), dur + 0.15, v * 0.3, partials=((1, 1.0), (2, 0.18), (3, 0.06)), attack=0.08, decay=0.25)
            elif snd == 'reed':    # a warm low guide voice (clarinet-like, odd harmonics)
                tone(out, st, freq(m), dur + 0.15, v * 0.26, partials=((1, 1.0), (3, 0.35), (5, 0.15), (7, 0.05)), attack=0.05, decay=0.3)
            elif snd == 'kalimba': # dew drops: short, bright, a bell-like overtone
                tone(out, st, freq(m), min(1.8, dur + 1.2), v * 0.28, partials=((1, 1.0), (5.4, 0.22)), attack=0.002, decay=3.5)
            elif snd == 'felt':    # felt piano: soft hammer, short sustain
                tone(out, st, freq(m), dur + 0.6, v * 0.3, partials=((1, 1.0), (2, 0.22), (3, 0.07)), attack=0.015, decay=1.6)
            elif snd == 'uke':     # ukulele-style strum string: bright, short
                pluck(out, st, freq(m), min(1.0, dur + 0.35), v * 0.42, bright=1.0, decay=0.993)
            elif snd == 'clap':
                clap(out, st, v)
            elif snd == 'snap':
                snap(out, st, v)
            elif snd == 'kick':
                kick(out, st, v)
            elif snd == 'ching':
                ching(out, st, v, open_=(m != 80))
            else:  # piano
                tone(out, st, freq(m), dur + 0.3, v * 0.35, partials=((1, 1.0), (2, 0.4), (3, 0.15), (4, 0.08)), decay=2.0)
    if spec.get('loop', True):  # fold the tail onto the start, so the loop is seamless
        for i in range(len(out) - length):
            out[i] += out[length + i]
        out = out[:length]
    rc, dt = 1 / (2 * math.pi * 40), 1 / SR   # high-pass at 40 Hz: no rumble (do the same in FL)
    a, px, py = rc / (rc + dt), 0.0, 0.0
    for i in range(len(out)):
        x = out[i]
        py = a * (py + x - px)
        px = x
        out[i] = py
    peak = max(abs(x) for x in out) or 1.0
    g = 0.7 / peak  # about -3 dBFS
    return array.array('h', (int(max(-1, min(1, x * g)) * 32767) for x in out))


def write_wav(samples, path):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(samples.tobytes())
    print('  preview:', path)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 1:
        print(__doc__)
        return 2
    random.seed(7)
    spec_path = args[0]
    spec = json.load(open(spec_path))
    folder = os.path.dirname(os.path.abspath(spec_path))
    print(f"{spec['title']}: {spec['bars']} bars at {spec['bpm']} BPM "
          f"= {spec['bars'] * spec.get('beats_per_bar', 4) * 60 / spec['bpm']:.1f} s")
    if '--no-fl' not in sys.argv:
        write_fl(spec)
    write_midi(spec, os.path.join(folder, spec['name'] + '.mid'))
    if '--no-preview' not in sys.argv:
        wav = os.path.join(folder, spec.get('preview', 'preview') + '.wav')
        write_wav(render(spec, 60 / spec['bpm']), wav)
        ogg = os.path.join(folder, spec.get('preview', 'preview') + '.ogg')
        enc = subprocess.run(['ffmpeg', '-hide_banner', '-encoders'], capture_output=True, text=True).stdout
        codec = ['-c:a', 'libvorbis', '-q:a', '4'] if 'libvorbis' in enc else ['-c:a', 'libopus', '-b:a', '96k']
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav] + codec + [ogg])
        if r.returncode == 0:
            print('  preview:', ogg, f'({codec[1]})')
    return 0


if __name__ == '__main__':
    sys.exit(main())
