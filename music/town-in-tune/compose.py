"""Sanuk Town (in tune): the square after the First Duet. Writes spec.json.

Brief: daytime town loop, warm and open, 84 BPM, C major pentatonic, 16 bars (~46 s), loops.
Leitmotif: the chorus title sǒrng lôok, nùeng phleeng (D-E, A-G, D, E) opens bars 1, 5 and 15.
Layers (the M-VAVE faders): 1 Khim melody · 2 Guitar · 3 Bass · 4 Ching.
"""
import json

CHORDS = ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'C']
# Producer pass 1: voicings and bass raised (the first preview had mud under 150 Hz).
VOICE = {'C': [48, 55, 60, 64], 'G': [47, 50, 55, 59], 'Am': [45, 52, 57, 60], 'F': [45, 48, 53, 57]}
ROOT = {'C': 36, 'G': 43, 'Am': 45, 'F': 41}

# (pitch, beat, length, velocity): C4=60 D=62 E=64 G=67 A=69 C5=72 D5=74 E5=76
MOTIF = [(62, 0, .5, .8), (64, .5, .5, .7), (69, 1, .5, .85), (67, 1.5, .5, .7), (62, 2, 1, .75)]
melody = []
def at(bar, notes):
    melody.extend((p, bar * 4 + b, l, v) for p, b, l, v in notes)

at(0, MOTIF + [(64, 3, 2, .7)])                                   # sǒrng lôok, nùeng phleeng
at(1, [(67, 1, 1, .7), (69, 2, .5, .7), (67, 2.5, .5, .6), (62, 3, 1, .7)])
at(2, [(64, 0, .5, .75), (67, .5, .5, .7), (72, 1, .5, .85), (69, 1.5, .5, .7), (69, 2, 1, .75), (64, 3, 1, .7)])
at(3, [(72, 0, 1.5, .8), (69, 1.5, .5, .65), (67, 2, 1, .7), (69, 3, 1, .7)])
at(4, MOTIF + [(64, 3, 2, .7)])
at(5, [(67, 1, 1, .7), (74, 2, .5, .8), (72, 2.5, .5, .7), (74, 3, 1, .75)])
at(6, [(72, 0, 1, .8), (69, 1, 1, .7), (67, 2, .5, .65), (69, 2.5, .5, .65), (72, 3, 1, .75)])
at(7, [(74, 0, 2, .8), (67, 2, 1, .65), (62, 3, 1, .65)])
at(8, [(76, 0, 1, .9), (74, 1, .5, .75), (72, 1.5, .5, .7), (69, 2, 2, .8)])      # B: higher, Am
at(9, [(72, 0, 1, .75), (69, 1, 1, .7), (67, 2, 1, .7), (69, 3, 1, .7)])
at(10, [(76, 0, 1, .9), (74, 1, .5, .75), (72, 1.5, .5, .7), (67, 2, 2, .75)])
at(11, [(69, 0, .5, .7), (67, .5, .5, .65), (62, 1, 1, .7), (67, 2, 1, .7), (74, 3, 1, .8)])
at(12, [(72, 0, 1.5, .85), (69, 1.5, .5, .7), (72, 2, 1, .75), (74, 3, 1, .8)])
at(13, [(76, 0, 1, .9), (74, 1, 1, .8), (67, 2, 2, .75)])
at(14, MOTIF + [(64, 3, 1, .7)])
at(15, [(60, 0, 2, .75), (67, 3, .5, .6), (69, 3.5, .5, .65)])     # home on C, then a pickup back to the top

guitar, bass, ching = [], [], []
ARP = [0, 1, 2, 3, 1, 2, 3, 2]
for bar, ch in enumerate(CHORDS):
    v, r, t = VOICE[ch], ROOT[ch], bar * 4
    if 8 <= bar <= 11:      # B section: guitar in quarters, bass long: room for the higher melody
        guitar += [(v[i], t + k, 1, .5) for k, i in enumerate([0, 2, 1, 3])]
        bass += [(r, t, 3, .7), (r + 7, t + 3, 1, .55)]
    elif bar == 15:         # last bar breathes before the loop
        guitar += [(n, t + i * .1, 4, .45) for i, n in enumerate(v)]   # a slow strum, held
        bass += [(r, t, 4, .65)]
    else:
        guitar += [(v[i], t + k * .5, .5, .5 if k % 2 else .6) for k, i in enumerate(ARP)]
        bass += [(r, t, 1.5, .75), (r + 7, t + 2, 1, .6), (r, t + 3, 1, .55)]
    if bar < 4 or 8 <= bar <= 11:   # lighter: open ching on 2 and 4 only
        ching += [(81, t + 1, .25, .5), (81, t + 3, .25, .55)]
    elif bar != 15:                 # fuller: closed on 1 and 3, open on 2 and 4
        ching += [(80, t, .25, .45), (81, t + 1, .25, .6), (80, t + 2, .25, .4), (81, t + 3, .25, .6)]

spec = {
    'name': 'town-in-tune', 'title': 'Sanuk Town (in tune)', 'fl_name': 'Sanuk Town',
    'bpm': 84, 'bars': 16, 'beats_per_bar': 4, 'key': 'C major pentatonic', 'chords': CHORDS,
    'parts': [
        {'name': 'Khim', 'sound': 'khim', 'program': 15, 'notes': melody},
        {'name': 'Guitar', 'sound': 'guitar', 'program': 24, 'notes': guitar, 'gain': .9},
        {'name': 'Bass', 'sound': 'bass', 'program': 32, 'notes': bass},
        {'name': 'Ching', 'sound': 'ching', 'drums': True, 'notes': ching},
    ],
}
json.dump(spec, open('spec.json', 'w'), indent=1)
print(len(melody), 'melody notes')
