#!/usr/bin/env python3
"""Check a Thai lyric line against its notes: does the melody follow the tones?

Usage:  python3 tone_fit.py "sǒrng:D-E lôok:A-G nùeng:D phleeng:E"
Each item is  karaoke-syllable:NOTE[-NOTE...]  (notes like C, D#, Bb, or with octave: A3, C5).
Tones come from the karaoke marks: grave = low, acute = high, circumflex = falling,
caron = rising, none = mid. Flags are questions for the owner's ear, not rules.
"""
import re
import sys
import unicodedata

TONE = {'̀': 'low', '́': 'high', '̂': 'falling', '̌': 'rising'}
STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def tone_of(syl):
    for ch in unicodedata.normalize('NFD', syl):
        if ch in TONE:
            return TONE[ch]
    return 'mid'


def pitch(note):
    m = re.fullmatch(r'([A-Ga-g])([#b]?)(\d?)', note.strip())
    if not m:
        raise ValueError(f'not a note: {note!r}')
    name, acc, octave = m.groups()
    p = STEP[name.upper()] + (1 if acc == '#' else -1 if acc == 'b' else 0)
    return p + 12 * (int(octave) if octave else 4)


def check(items):
    sylls = []
    for it in items:
        syl, _, notes = it.partition(':')
        if not notes:
            raise ValueError(f'missing notes for {syl!r} (use syllable:NOTE)')
        sylls.append((syl, tone_of(syl), [pitch(n) for n in notes.split('-')]))
    flags = []
    for i, (syl, tone, ps) in enumerate(sylls):
        prev = sylls[i - 1][2][-1] if i > 0 else None
        nxt = sylls[i + 1][2][0] if i + 1 < len(sylls) else None
        inner = ps[-1] - ps[0]
        if tone == 'falling':
            if inner > 0:
                flags.append(f'{syl}: falling tone sung going up')
            if nxt is not None and nxt > ps[0]:
                flags.append(f'{syl}: falling tone, but the next note is higher')
        elif tone == 'rising':
            if inner < 0:
                flags.append(f'{syl}: rising tone sung going down')
            if nxt is not None and nxt < ps[-1] - 2:
                flags.append(f'{syl}: rising tone, but the next note drops a lot')
        elif tone == 'low':
            lo = min(ps)
            if prev is not None and nxt is not None and lo > prev and lo > nxt:
                flags.append(f'{syl}: low tone sits higher than both neighbours')
            if inner > 2:
                flags.append(f'{syl}: low tone with a big rise inside')
        elif tone == 'high':
            if prev is not None and max(ps) < prev:
                flags.append(f'{syl}: high tone sung lower than the note before')
        elif tone == 'mid':
            if abs(inner) > 4:
                flags.append(f'{syl}: mid tone with a big slide inside')
    return sylls, flags


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    sylls, flags = check(sys.argv[1].split())
    for syl, tone, ps in sylls:
        print(f'  {syl:<12} {tone:<8} {ps}')
    if flags:
        print('\nCheck these with your ear:')
        for f in flags:
            print('  ⚠️ ', f)
        return 1
    print('\n✅ The melody follows the tones.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
