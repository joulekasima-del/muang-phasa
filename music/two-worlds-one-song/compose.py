"""Two Worlds, One Song · สองโลก หนึ่งเพลง: the melody (draft 2, Botanica, 2026-12-19). Writes spec.json + melody.md.

Thai set first (every Thai line passes tone_fit.py), English fitted after with stress on strong beats.
76 BPM, 4/4, D major (bright major-7th chords), Fon (Thai) and Tom (English, an octave lower) sing the same tune.
Each line is 2 bars. A syllable is (word, start beat in the line, length in beats, 'NOTE-NOTE');
a slur's notes share the length. Negative start = a pickup from the bar before.
"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../.claude/skills/thai-tone-songwriting/scripts'))
from tone_fit import check, pitch

def L(s):  # "chǎn 0 .5 C-D | phûut .5 .5 A-G" -> list
    out = []
    for item in s.split('|'):
        w, st, ln, n = item.split()
        out.append((w, float(st), float(ln), n))
    return out

# ---------- Thai (Fon) ----------
V1_TH = [
 ('ฉันพูดภาษาเธอไม่เป็น', L('chǎn 0 1 D-E | phûut 1 .5 A-F# | phaa 1.5 .5 E | sǎa 2 1.5 E-F# | thoe 3.5 .5 A | mâi 4 1 B-A | bpen 5 2 F#')),
 ('แต่จะร้องเพลงให้เธอฟัง', L('dtàe 0 .5 E | jà .5 .5 E | rórng 1 1 A | phleeng 2 2 A | hâi 4 .5 B-A | thoe 4.5 .5 F# | fang 5 2.5 E')),
 ('ทุกคำที่เธอพูดเหมือนเสียงเพลง', L('thúk 0 .5 B | kham .5 .5 A | thîi 1 1 B-A | thoe 2 .5 A | phûut 2.5 .5 D5-B | mǔean 3 1 A-B | sǐang 4 1 B-D5 | phleeng 5 2.5 D5')),
 ('ไม่เข้าใจ แต่ใจยังอยากฟัง', L('mâi 0 .5 B-A | khâo .5 .5 A-F# | jai 1 1.5 F# | dtàe 3 .5 D | jai 3.5 .5 E | yang 4 1 F# | yàak 5 .5 D | fang 5.5 2 E')),
]
CH_TH = [
 ('สองโลก หนึ่งเพลง', L('sǒrng 0 1 A-B | lôok 1 1 D5-B | nùeng 2 1 A | phleeng 3 3.5 B')),
 ('เธอสอนฉัน ฉันสอนเธอ', L('thoe 0 .5 F# | sǒrn .5 .5 F#-A | chǎn 1 1.5 A-B | chǎn 3 .5 B-D5 | sǒrn 3.5 .5 D5-E5 | thoe 4 2.5 D5')),
 ('เพี้ยนก็ร้อง ผิดก็ลอง', L('phíian 0 .5 E5 | gôr .5 .5 E5-D5 | rórng 1 1.5 E5 | phìt 3 .5 B | gôr 3.5 .5 D5-B | lorng 4 2.5 A')),  # owner: more poetic (was ไม่ต้องเป๊ะ แค่กล้าร้อง)
 ('ค่อย ๆ โต ค่อย ๆ บาน', L('khôy 0 .5 B-A | khôy .5 .5 A-F# | dtoo 1 2 F# | khôy 4 .5 A-F# | khôy 4.5 .5 F#-E | baan 5 3 F#')),
]
V2_TH = [
 ('วันละคำ ค่อย ๆ จำ', L('wan 0 1 D | lá 1 .5 E | kham 1.5 1.5 E | khôy 3.5 .5 B-A | khôy 4 .5 A-F# | jam 4.5 2.5 F#')),
 ('ผิดบ้างถูกบ้าง ไม่เป็นไร', L('phìt 0 .5 E | bâang .5 .5 A-F# | thùuk 1 .5 E | bâang 1.5 1 A-F# | mâi 3 .5 A-F# | bpen 3.5 .5 F# | rai 4 3 E')),
 ('ฝังเมล็ดเล็ก ๆ ไว้ด้วยกัน', L('fǎng 0 1 E-F# | má 1 .5 A | lét 1.5 .5 A | lék 2 .5 B | lék 2.5 .5 B | wái 3 1 D5 | dûay 4 1 D5-B | gan 5 2.5 A')),
 ('แดดอุ่นวันนั้น ดอกไม้ก็บาน', L('dàet 0 .5 F# | ùn .5 .5 E | wan 1 .5 F# | nán 1.5 1 A | dòrk 3 .5 E | mái 3.5 .5 F# | gôr 4 .5 F#-E | baan 4.5 3 E')),
]
BR_TH = [
 ('หายใจเข้า หายใจออก', L('hǎai 0 1 D-E | jai 1 1 F# | khâo 2 2 A-F# | hǎai 4 1 E-F# | jai 5 1 F# | òrk 6 .5 D')),
 ('ใจเย็น ๆ ทางยังอีกไกล', L('jai 0 .5 E | yen .5 .5 E | yen 1 2 G | thaang 4 .5 F# | yang 4.5 .5 F# | ìik 5 .5 E | glai 5.5 2.5 F#')),
]
# ---------- English (Tom), stress in CAPS ----------
V1_EN = [
 ("I don't know the words you say", L("i -.5 .5 D | DON'T 0 1 E | know 1 .5 A | the 1.5 .5 F# | WORDS 2 1.5 E-F# | you 3.5 .5 A | SAY 4 3 A-F#")),
 ("but I'll hum along anyway", L("but -.5 .5 E | I'LL 0 .5 E | hum .5 .5 F# | a 1 1 A | LONG 2 1.5 A | AN 4 .5 B | y 4.5 .5 F# | WAY 5 2.5 E")),
 ("every word's a little tune to me", L("EV 0 .5 B | ery .5 .5 A | WORD'S 1 .5 B | a 1.5 .5 A | LIT 2 .5 D5 | tle 2.5 .5 B | TUNE 3 .75 A-B | to 3.75 .25 B | ME 4 3.5 D5")),
 ("and I'll keep on listening till I see", L("and -.5 .25 A | i'll -.25 .25 A | KEEP 0 1 B-A | on 1 .5 F# | LIS 2 .5 F# | ten 2.5 .5 E | ing 3 .5 D | TILL 4 1 F# | i 5 .5 D | SEE 5.5 2 E")),
]
CH_EN = [
 ("Two worlds, one song", L("TWO 0 1 A-B | WORLDS 1 1 D5-B | ONE 2 1 A | SONG 3 3.5 B")),
 ("You teach me, I teach you", L("YOU 0 .5 F# | teach .5 .5 F#-A | ME 1 1.5 A-B | I 3 .5 B-D5 | teach 3.5 .5 D5-E5 | YOU 4 2.5 D5")),
 ("Not perfect, just be brave", L("not -.5 .5 F#5 | PER 0 .5 E5 | fect .5 1 D5 | JUST 2 .5 D5 | be 2.5 .5 A | BRAVE 3 3 B")),
 ("Slowly grow, slowly bloom", L("SLOW 0 .5 B-A | ly .5 .5 A-F# | GROW 1 2 F# | SLOW 4 .5 A-F# | ly 4.5 .5 F#-E | BLOOM 5 3 F#")),
]
V2_EN = [
 ("One word a day, then two, then three", L("ONE 0 1 D | word 1 .5 E | a 1.5 .5 E | DAY 2 1 E | then 3.5 .5 B | TWO 4 1 A | then 5 1 F# | THREE 6 1 F#")),
 ("some wrong, some right, that's fine with me", L("some -.5 .5 E | WRONG 0 1 A-F# | some 1 1 E | RIGHT 2 1 A-F# | that's 3 .5 A | FINE 4 1 F# | with 5 .5 F# | ME 5.5 2 E")),
 ("we plant a little seed today", L("we -.5 .5 E | PLANT 0 1 F# | a 1 1 A | LIT 2 .5 B | tle 2.5 .5 B | SEED 4 1 D5-B | to 5 .5 A | DAY 5.5 2 A")),
 ("and in the sun it finds its way", L("and -.5 .5 E | IN 0 1 F# | the 1 .5 F# | SUN 2 1 A | it 3 1 E | FINDS 4 .5 F# | its 4.5 .5 E | WAY 5 2.5 E")),
]
BR_EN = [
 ("Breathe in, breathe out", L("BREATHE 0 2 D-E | IN 2 2 A | BREATHE 4 2 F# | OUT 6 1.5 D")),
 ("Easy now, the road is long", L("EA 0 .5 E | sy .5 .5 E | NOW 1 2 G | the 3.5 .5 E | ROAD 4 1 F# | is 5 .5 E | LONG 5.5 2.5 F#")),
]

# ---------- check the Thai ----------
def tf(line):
    return [f"{w}:{n}" for w, st, ln, n in line]
problems = 0
for name, sec in [('Verse 1', V1_TH), ('Chorus', CH_TH), ('Verse 2', V2_TH), ('Bridge', BR_TH)]:
    for th, line in sec:
        _, flags = check(tf(line))
        assert 6 <= max(st + ln for _, st, ln, _ in line) <= 8, (th, 'line must fit 2 bars')
        print(('⚠️ ' if flags else '✅ ') + name + ': ' + th + ('  ' + '; '.join(flags) if flags else ''))
        problems += len(flags)

# ---------- arrangement (Sanuk Botanica: bright, calm, a little unusual) ----------
# D major. Major 7ths and add-9s everywhere; E/D (the Lydian "wonder" chord) in the verse;
# the chorus opens on G (IV) so it lifts instead of landing; the bridge borrows Cmaj7 (bVII) for a dreamy turn.
CH_V = ['Dmaj9', 'E/D', 'Gmaj9', 'Dmaj9', 'Gmaj9', 'D/F#', 'Gmaj9', 'Asus4']
CH_C = ['Gmaj9', 'Asus2', 'D/F#', 'Gmaj9', 'Gmaj9', 'A6', 'Dmaj9', 'Dmaj9']
CH_B = ['Gmaj7', 'Dmaj7', 'Gmaj7', 'Dmaj7', 'Cmaj7', 'Gmaj7', 'Cmaj7', 'Asus4']
FORM = [('Intro', None, None, ['Dmaj9', 'E/D', 'Gmaj9', 'Dmaj9']),
        ('Verse 1 · Fon', 'fon', V1_TH, CH_V), ('Verse 1 · Tom', 'tom', V1_EN, CH_V),
        ('Chorus', 'both', (CH_TH, CH_EN), CH_C),
        ('Verse 2 · Fon', 'fon', V2_TH, CH_V), ('Verse 2 · Tom', 'tom', V2_EN, CH_V),
        ('Chorus', 'both', (CH_TH, CH_EN), CH_C),
        ('Bridge', 'alt', (BR_TH, BR_EN), CH_B),
        ('Chorus', 'both', (CH_TH, CH_EN), CH_C),
        ("Your verse (the player's melody goes here)", 'guide', V1_TH, CH_V),
        ('Last line, together', 'last', (CH_TH[:1], CH_EN[:1]), ['Gmaj9', 'A6', 'Dmaj9', 'Dmaj9'])]

VOICE = {'Dmaj9': [50, 57, 61, 64, 66], 'E/D': [50, 56, 59, 64], 'Gmaj9': [55, 59, 62, 66, 69],
         'Asus4': [57, 62, 64, 69], 'Asus2': [57, 59, 64, 69], 'A6': [57, 61, 64, 66], 'D/F#': [54, 57, 62, 66],
         'Dmaj7': [50, 57, 61, 66], 'Gmaj7': [55, 59, 62, 66], 'Cmaj7': [48, 55, 59, 64]}
ROOT = {'Dmaj9': 38, 'E/D': 38, 'Gmaj9': 43, 'Asus4': 45, 'Asus2': 45, 'A6': 45, 'D/F#': 42,
        'Dmaj7': 38, 'Gmaj7': 43, 'Cmaj7': 36}
midi = lambda n: pitch(n) + 12

fon, tom, khim, kalimba, guitar, felt, bass, pad = [], [], [], [], [], [], [], []
lead = {'flute': [], 'felt': [], 'kalimba': []}   # the instrumental version's tune

def loose(line, t0, shift=0):
    """The tune for instruments: not every word. Slurs become one note unless long, repeated short notes
    blend into the note before, pickups drop, and each note rings on to the next (legato)."""
    out = []
    for w, st, ln, n in line:
        if st < 0: continue
        ns = n.split('-')
        keep = ns if ln >= 1.5 and len(ns) > 1 else ns[:1]
        for k, nn in enumerate(keep):
            p, at = midi(nn) + shift, st + k * ln / len(keep)
            if out and ln <= .5 and out[-1][0] == p: continue
            out.append([p, at])
    notes = []
    for i, (p, at) in enumerate(out):
        nxt = out[i + 1][1] if i + 1 < len(out) else min(8, at + 3)
        notes.append((p, t0 + at, max(.5, nxt - at) * .98, .62 + .12 * (i == 0)))
    return notes

def sing(dest, line, t0, shift=0, vel=.8):
    for w, st, ln, n in line:
        ns = n.split('-')
        for k, nn in enumerate(ns):
            d = ln / len(ns)
            dest.append((midi(nn) + shift, t0 + st + k * d, d * .97, vel if w[:1].isupper() or k else vel * .9))

bar = 0
sections = []
for title, who, lines, chords in FORM:
    t = bar * 4
    sections.append((title, bar))
    if who == 'fon':
        for i, (_, ln) in enumerate(lines):
            sing(fon, ln, t + i * 8)
            lead['flute'] += loose(ln, t + i * 8)
    elif who == 'tom':
        for i, (_, ln) in enumerate(lines): lead['felt'] += loose(ln, t + i * 8, 12)
    if who == 'tom':
        for i, (_, ln) in enumerate(lines): sing(tom, ln, t + i * 8, -12)
    elif who in ('both', 'last'):
        th, en = lines
        for i in range(len(th)):
            sing(fon, th[i][1], t + i * 8)
            sing(tom, en[i][1], t + i * 8, -12, .65)
            lead['flute'] += loose(th[i][1], t + i * 8)
            if title.startswith('Last') or (i % 2 == 1):   # kalimba blends in on the long notes, an octave up
                lead['kalimba'] += [(p + 12, at, l, v * .7) for p, at, l, v in loose(th[i][1], t + i * 8) if l >= 1.5]
    elif who == 'alt':
        th, en = lines
        for i in range(2):
            sing(fon, th[i][1], t + i * 16)
            sing(tom, en[i][1], t + i * 16 + 8, -12)
            lead['flute'] += loose(th[i][1], t + i * 16)
            lead['felt'] += loose(en[i][1], t + i * 16 + 8, 12)
    elif who == 'guide':   # the player's verse: the tune as dew drops, quiet, so a new melody can replace it
        for i, (_, ln) in enumerate(lines): lead['felt'] += loose(ln, t + i * 8, 12)   # instrumental only: piano takes a turn
    if title == 'Intro':   # the hook once, softly on the felt piano (owner: no khim, it sounded like tapping wood)
        felt.extend((p, at, l, .42) for p, at, l, v in loose(CH_TH[0][1], t + 8, 12))
    for k, ch in enumerate(chords):
        v, r, tb = VOICE[ch], ROOT[ch], (bar + k) * 4
        calm = who in (None, 'alt', 'last', 'fon') or (who == 'guide')
        pad.extend((n, tb, 4, .45 if calm else .35) for n in v[1:])
        if who in (None, 'alt', 'last'):          # open, airy: felt piano rolls the chord, kalimba dew drops
            felt.extend((n + 12, tb + i * .15, 3.5, .38) for i, n in enumerate(v))
            kalimba.extend([(v[-1] + 24, tb + 1.5, .5, .3), (v[-2] + 24, tb + 2.5, .5, .25)])
            bass.append((r, tb, 4, .45))
        elif who == 'fon':                        # verse 1 voice alone: piano in halves, bass long
            felt.extend([(v[0] + 12, tb, 2, .4), (v[2] + 12, tb + .5, 1.5, .3), (v[-1] + 12, tb + 1, 1, .3),
                         (v[1] + 12, tb + 2, 2, .35), (v[-1] + 12, tb + 2.5, 1.5, .28)])
            bass.append((r, tb, 4, .5))
        else:                                     # Tom's verse, chorus, your verse: fingerpicked guitar joins
            g = .5 if who == 'both' else .42
            guitar.extend((v[i % len(v)], tb + j * .5, .5, g if j % 2 == 0 else g - .08)
                          for j, i in enumerate([0, 2, 1, 3, 2, 4, 1, 3]))
            felt.extend([(v[-1] + 12, tb, 1.5, .3), (v[-2] + 12, tb + 2, 1.5, .28)])
            bass.extend([(r, tb, 2.5, .6), (r + 7, tb + 2.5, 1.5, .45)] if who == 'both' else [(r, tb, 4, .55)])
            if who == 'both' and k % 2 == 1:      # dew drops in the chorus too: air on top, every other bar
                kalimba.extend([(v[-1] + 24, tb + 1.5, .5, .24), (v[-3] + 24, tb + 3.5, .5, .2)])
    bar += len(chords)
# the last chord rings: a slow roll and a high dew drop
end = bar * 4
felt.extend((n + 12, end - 4 + i * .25, 4, .35) for i, n in enumerate(VOICE['Dmaj9']))
kalimba.append((78, end - 2, 2, .3))

BACKING = [{'name': 'Felt Piano', 'sound': 'felt', 'program': 0, 'notes': felt},
           {'name': 'Guitar', 'sound': 'guitar', 'program': 24, 'notes': guitar, 'gain': .75},
           {'name': 'Bass', 'sound': 'bass', 'program': 32, 'notes': bass, 'gain': .68},
           {'name': 'Pad', 'sound': 'pad', 'program': 89, 'notes': pad},
           {'name': 'Kalimba', 'sound': 'kalimba', 'program': 108, 'notes': kalimba}]
LEADS = [{'name': 'Lead Flute', 'sound': 'flute', 'program': 73, 'notes': lead['flute'], 'gain': 1.1},
         {'name': 'Lead Piano', 'sound': 'felt', 'program': 0, 'notes': lead['felt'], 'gain': 1.3},
         {'name': 'Lead Kalimba', 'sound': 'kalimba', 'program': 108, 'notes': lead['kalimba']}]
VOICES = [{'name': 'Fon Thai', 'sound': 'flute', 'program': 73, 'notes': fon},
          {'name': 'Tom English', 'sound': 'reed', 'program': 71, 'notes': tom}]
base = {'bpm': 76, 'bars': bar, 'beats_per_bar': 4, 'key': 'D major', 'loop': False, 'fl_name': 'Two Worlds'}
for name, title, parts in [('backing', 'Two Worlds, One Song: backing track', BACKING),
                           ('instrumental', 'Two Worlds, One Song: instrumental', BACKING + LEADS),
                           ('guide', 'Two Worlds, One Song: sung-melody guide', VOICES + BACKING)]:
    json.dump(dict(base, name='two-worlds-one-song-' + name, preview=name, title=title, parts=parts),
              open(f'spec-{name}.json', 'w'), indent=1)

# ---------- melody.md: the sheet for the owner ----------
def sheet(line):
    return ' '.join(f"{w}({n})" for w, st, ln, n in line)
md = ['# Two Worlds, One Song: the melody (draft 2, Botanica, 2026-12-19)', '',
      'Made by `compose.py`. 76 BPM, 4/4, D major: the tune uses D E F# A B (one G in the bridge). Every line is 2 bars.',
      'Sound: flute (Fon), soft reed (Tom), felt piano, fingerpicked guitar, warm pad, kalimba dew drops; the felt piano plays the hook once in the intro; no khim, no ching.',
      'Fon sings the Thai; Tom sings the English **to the same tune**, an octave lower. Notes are',
      'written word(NOTE): a dash is a slur (two notes on one syllable). **All Thai is a draft.**', '',
      "**Three versions** (all 252 s, mastered to about −16 LUFS for listening):\n\n| File | What's in it | Use it for |\n|---|---|---|\n| `backing.ogg` | no melody: felt piano, fingerpicked guitar, bass, pad, kalimba dew drops, the hook once on felt piano in the intro | singing over it (karaoke, the owner's demo) |\n| `instrumental.ogg` | the backing + the tune played loosely: flute (Fon's lines), felt piano (Tom's lines and your verse), kalimba on the long chorus notes | the radio, the town, menus |\n| `guide.ogg` | the backing + every sung syllable (flute = Fon, reed = Tom) | learning the exact melody |\n\nIn the instrumental, the instruments **don't follow every word**: short repeated notes blend into the note\nbefore, slurs become one note, pickups drop and each note rings on to the next. In FL Studio, run the\npiano-roll scripts **Two Worlds 1–8** (backing parts, then Lead Flute, Lead Piano, Lead Kalimba).", '',
      '| Section | Starts at bar | Chords (one per bar) |', '|---|---|---|']
for (title, b), (_, _, _, chords) in zip(sections, FORM):
    md.append(f'| {title} | {b + 1} | {" ".join(chords)} |')
for name, th, en in [('Verse 1', V1_TH, V1_EN), ('Chorus', CH_TH, CH_EN), ('Verse 2', V2_TH, V2_EN), ('Bridge', BR_TH, BR_EN)]:
    md += ['', f'## {name}', '', '| Thai (Fon) | Notes | English (Tom) | Notes |', '|---|---|---|---|']
    for (t, tl), (e, el) in zip(th, en):
        md.append(f'| {t} | {sheet(tl)} | {e} | {sheet(el)} |')
open('melody.md', 'w').write('\n'.join(md) + '\n')
print(f'{bar} bars, {len(fon)} Fon notes, {len(tom)} Tom notes, {problems} tone flags')
