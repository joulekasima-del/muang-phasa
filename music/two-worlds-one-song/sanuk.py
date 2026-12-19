"""Two Worlds, One Song: the Sanuk version (happy, bouncy). Same melody and words as compose.py.

Owner (2026-12-19): keep the calm Botanica version, and add a happy "Sanuk" sound.
96 BPM. Ukulele-style strums, a skipping bass, soft claps and finger snaps, a soft kick in the choruses,
kalimba fills in the gaps. No khim, no ching, nothing metal or wooden.
The last chorus steps up a tone (D to E) for a lift; the bridge ends on B to lead into it.
Writes spec-sanuk-*.json (render with make_track.py).
"""
import contextlib, io, json
with contextlib.redirect_stdout(io.StringIO()):
    import compose as c

UP_FROM = 60          # bar where the last chorus starts: everything from here is a tone higher
VOICE = dict(c.VOICE, Bsus4=[59, 64, 66, 71])
ROOT = dict(c.ROOT, Bsus4=47)

uke, bass, pad, kal, clap, snap, kick, keys = [], [], [], [], [], [], [], []
bar = 0
for title, who, lines, chords in c.FORM:
    chords = list(chords)
    if who == 'alt':
        chords[-1] = 'Bsus4'                     # the bridge leads up into E
    for k, ch in enumerate(chords):
        b = bar + k
        up = 2 if b >= UP_FROM else 0
        v, r, tb = [n + up for n in VOICE[ch]], ROOT[ch] + up, b * 4
        high = [n + 12 for n in v[-4:]]          # uke range: bright, above the voices
        if who == 'alt':                         # bridge: breathe. long strums, no drums
            uke.extend((n, tb + i * .03, 2, .4) for i, n in enumerate(high))
            uke.extend((n, tb + 2 + i * .03, 2, .3) for i, n in enumerate(high))
            bass.append((r, tb, 4, .45))
            pad.extend((n, tb, 4, .4) for n in v[1:])
            continue
        if who is None or who == 'last' and k >= 2:   # intro and the ending: strum, kalimba, snaps
            uke.extend((n, tb + i * .03, 1.5, .45) for i, n in enumerate(high))
            uke.extend((n, tb + 2.5 + i * .03, 1, .35) for i, n in enumerate(high))
            snap.extend([(37, tb + 1, .1, .5), (37, tb + 3, .1, .55)])
            kal.extend([(v[-1] + 24, tb + 1.5, .5, .3), (v[-2] + 24, tb + 3.5, .5, .25)])
            bass.append((r, tb, 2, .5))
            continue
        full = who in ('both', 'last')
        # strum: D . D U . U D U  (down = low to high, up = high to low, a quick spread)
        for at, dn, vel in [(0, 1, .55), (1, 1, .45), (1.5, 0, .35), (2.5, 0, .38), (3, 1, .45), (3.5, 0, .35)]:
            notes = high if dn else high[::-1]
            uke.extend((n, tb + at + i * .025, .5, vel + (.08 if full else 0)) for i, n in enumerate(notes))
        # felt-piano stabs on the off-beats: the bounce in the middle of the sound
        keys.extend((n + 12, tb + at, .4, .32 if full else .26) for at in (.5, 1.5, 2.5, 3.5) for n in v[:3])
        # skipping bass: dotted root, a bounce up the fifth and octave
        bass.extend([(r, tb, .75, .6), (r + 7, tb + 1.5, .5, .45), (r, tb + 2, .75, .55),
                     (r + 12, tb + 3, .25, .4), (r + 7, tb + 3.5, .5, .45)])
        if full:
            clap.extend([(39, tb + 1, .1, .6), (39, tb + 3, .1, .65)])
            kick.extend([(36, tb, .25, .45), (36, tb + 2, .25, .38)])
            pad.extend((n, tb, 4, .3) for n in v[1:])
            if k % 2 == 1:
                kal.extend([(v[-1] + 24, tb + 1.5, .5, .25), (v[-3] + 24, tb + 3.5, .5, .2)])
        else:
            snap.extend([(37, tb + 1, .1, .5), (37, tb + 3, .1, .55)])
        if k % 2 == 1 and who != 'guide':        # a kalimba skip in the gap at the end of each line
            top = v[-1] + 12
            kal.extend([(top, tb + 3, .25, .35), (top + 2, tb + 3.25, .25, .35), (top + 5, tb + 3.5, .5, .4)])
    bar += len(chords)
end = bar * 4
uke.extend((n + 12, end - 4 + i * .08, 4, .45) for i, n in enumerate(VOICE['Dmaj9'][-4:]))
kal.append((80, end - 2, 2, .35))


def up(notes):   # move the melody and leads up a tone from the last chorus on
    return [(p + (2 if at >= UP_FROM * 4 else 0), at, ln, v) for p, at, ln, v in notes]


BACKING = [{'name': 'Uke', 'sound': 'uke', 'program': 24, 'notes': uke},
           {'name': 'Bass', 'sound': 'bass', 'program': 33, 'notes': bass, 'gain': .5},
           {'name': 'Keys', 'sound': 'felt', 'program': 0, 'notes': keys},
           {'name': 'Pad', 'sound': 'pad', 'program': 89, 'notes': pad},
           {'name': 'Kalimba', 'sound': 'kalimba', 'program': 108, 'notes': kal},
           {'name': 'Clap', 'sound': 'clap', 'drums': True, 'notes': clap},
           {'name': 'Snap', 'sound': 'snap', 'drums': True, 'notes': snap},
           {'name': 'Kick', 'sound': 'kick', 'drums': True, 'notes': kick}]
LEADS = [{'name': 'Lead Flute', 'sound': 'flute', 'program': 73, 'notes': up(c.lead['flute']), 'gain': 1.15},
         {'name': 'Lead Piano', 'sound': 'felt', 'program': 0, 'notes': up(c.lead['felt']), 'gain': 1.35},
         {'name': 'Lead Kalimba', 'sound': 'kalimba', 'program': 108, 'notes': up(c.lead['kalimba'])}]
VOICES = [{'name': 'Fon Thai', 'sound': 'flute', 'program': 73, 'notes': up(c.fon)},
          {'name': 'Tom English', 'sound': 'reed', 'program': 71, 'notes': up(c.tom)}]
base = {'bpm': 96, 'bars': bar, 'beats_per_bar': 4, 'key': 'D major, last chorus E major', 'loop': False,
        'fl_name': 'Two Worlds Sanuk'}
for name, title, parts in [('backing', 'Two Worlds, One Song (Sanuk): backing track', BACKING),
                           ('instrumental', 'Two Worlds, One Song (Sanuk): instrumental', BACKING + LEADS),
                           ('guide', 'Two Worlds, One Song (Sanuk): sung-melody guide', VOICES + BACKING)]:
    json.dump(dict(base, name='two-worlds-one-song-sanuk-' + name, preview='sanuk-' + name, title=title, parts=parts),
              open(f'spec-sanuk-{name}.json', 'w'), indent=1)
print(f'Sanuk: {bar} bars at 96 BPM = {bar * 4 * 60 / 96:.0f} s; key up a tone from bar {UP_FROM + 1}')

# the Sanuk notes go at the end of melody.md (compose.py rebuilds it on import, so this always comes after)
open('melody.md', 'a').write('''
## The Sanuk version (happy, bouncy) · `sanuk.py`

Same melody and words, a second mood for the town: the daytime market, festivals, the radio debut.
The calm Botanica version stays for home, the garden, night and the Sala.

| | Calm Botanica | Sanuk |
|---|---|---|
| Speed | 76 BPM, 4:12 | 96 BPM, 3:20 |
| Key | D major | D major; **the last chorus steps up to E** (the bridge ends on B to lead there) |
| Sounds | felt piano, fingerpicked guitar, pad, kalimba | ukulele-style strums, felt-piano off-beat stabs, skipping bass, soft claps (choruses), finger snaps (verses), a soft kick (choruses), kalimba skips at the end of each line |
| Never | khim, ching | khim, ching, nothing metal or wooden |

Files: `sanuk-backing.ogg` (no melody), `sanuk-instrumental.ogg`, `sanuk-guide.ogg`.
**Singers:** from bar 61 everything is a tone higher (D → E, F# → G#, A → B, B → C#).
FL Studio: piano-roll scripts **Two Worlds Sanuk 1–11** (Clap, Snap, Kick are drum parts: pick your own one-shots).
''')
