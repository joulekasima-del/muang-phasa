"""Two Worlds, One Song · สองโลก หนึ่งเพลง: the melody (draft 1, 2026-12-19). Writes spec.json + melody.md.

Thai set first (every Thai line passes tone_fit.py), English fitted after with stress on strong beats.
80 BPM, 4/4, C major pentatonic, Fon (Thai) and Tom (English, an octave lower) sing the same tune.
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
 ('ฉันพูดภาษาเธอไม่เป็น', L('chǎn 0 .5 C-D | phûut .5 .5 A-G | phaa 1 .5 E | sǎa 1.5 1.5 D-E | thoe 3 .5 G | mâi 3.5 .5 A-G | bpen 4 3 E')),
 ('แต่จะร้องเพลงให้เธอฟัง', L('dtàe 0 .5 D | jà .5 .5 D | rórng 1 1 A | phleeng 2 1.5 G | hâi 3.5 .5 A-G | thoe 4 1 E | fang 5 2.5 D')),
 ('ทุกคำที่เธอพูดเหมือนเสียงเพลง', L('thúk 0 .5 A | kham .5 .5 G | thîi 1 1 A-G | thoe 2 .5 G | phûut 2.5 .5 C5-A | mǔean 3 1 E-G | sǐang 4 1 G-A | phleeng 5 2.5 A')),
 ('ไม่เข้าใจ แต่ใจยังอยากฟัง', L('mâi 0 .5 A-G | khâo .5 .5 G-E | jai 1 1.5 E | dtàe 3 .5 D | jai 3.5 .5 E | yang 4 1 G | yàak 5 .5 D | fang 5.5 2 C')),
]
CH_TH = [
 ('สองโลก หนึ่งเพลง', L('sǒrng 0 1 D-E | lôok 1 1 A-G | nùeng 2 1 D | phleeng 3 4 E')),
 ('เธอสอนฉัน ฉันสอนเธอ', L('thoe 0 .5 E | sǒrn .5 .5 E-G | chǎn 1 1.5 G-A | chǎn 3 .5 A-C5 | sǒrn 3.5 .5 C5-D5 | thoe 4 2.5 C5')),
 ('ไม่ต้องเป๊ะ แค่กล้าร้อง', L('mâi 0 .5 E5-D5 | dtôrng .5 .5 D5-C5 | bpé 1 .5 D5 | khâe 2 .5 C5-A | glâa 2.5 .5 A-G | rórng 3 3 A')),
 ('ค่อย ๆ โต ค่อย ๆ บาน', L('khôy 0 .5 A-G | khôy .5 .5 G-E | dtoo 1 2 E | khôy 4 .5 E-D | khôy 4.5 .5 D-C | baan 5 3 C')),
]
V2_TH = [
 ('วันละคำ ค่อย ๆ จำ', L('wan 0 .5 E | lá .5 .5 G | kham 1 1.5 E | khôy 3 .5 A-G | khôy 3.5 .5 G-E | jam 4 3 E')),
 ('ผิดบ้างถูกบ้าง ไม่เป็นไร', L('phìt 0 .5 D | bâang .5 .5 A-G | thùuk 1 .5 D | bâang 1.5 1 A-G | mâi 3 .5 G-E | bpen 3.5 .5 E | rai 4 3.5 D')),
 ('ฝังเมล็ดเล็ก ๆ ไว้ด้วยกัน', L('fǎng 0 1 E-G | má 1 .5 A | lét 1.5 .5 A | lék 2 .5 C5 | lék 2.5 .5 C5 | wái 3 1 D5 | dûay 4 1 D5-C5 | gan 5 2.5 A')),
 ('แดดอุ่นวันนั้น ดอกไม้ก็บาน', L('dàet 0 .5 E | ùn .5 .5 D | wan 1 .5 E | nán 1.5 1 G | dòrk 3 .5 D | mái 3.5 .5 E | gôr 4 .5 E-D | baan 4.5 3 C')),
]
BR_TH = [
 ('หายใจเข้า หายใจออก', L('hǎai 0 1 A3-C | jai 1 1 D | khâo 2 2 E-D | hǎai 4 1 C-D | jai 5 1 D | òrk 6 .5 A3')),
 ('ใจเย็น ๆ ทางยังอีกไกล', L('jai 0 .5 E | yen .5 .5 E | yen 1 2 G | thaang 4 .5 E | yang 4.5 .5 E | ìik 5 .5 D | glai 5.5 2.5 G')),
]
# ---------- English (Tom), stress in CAPS ----------
V1_EN = [
 ("I don't know the words you say", L("i -.5 .5 C | DON'T 0 1 A-G | know 1 .5 E | the 1.5 .5 D | WORDS 2 1.5 D-E | you 3.5 .5 G | SAY 4 3 E")),
 ("but I'll hum along anyway", L("but -.5 .5 D | I'LL 0 .5 E | hum .5 .5 G | a 1 1 G | LONG 2 1.5 A-G | AN 4 .5 E | y 4.5 .5 D | WAY 5 2.5 D")),
 ("every word's a little tune to me", L("EV 0 .5 A | ery .5 .5 G | WORD'S 1 .5 A | a 1.5 .5 G | LIT 2 .5 C5 | tle 2.5 .5 A | TUNE 3 .75 E-G | to 3.75 .25 G | ME 4 3.5 A")),
 ("and I'll keep on listening till I see", L("and -.5 .25 G | i'll -.25 .25 G | KEEP 0 1 A-G | on 1 .5 E | LIS 2 .5 E | ten 2.5 .5 D | ing 3 .5 E | TILL 4 1 G | i 5 .5 D | SEE 5.5 2 C")),
]
CH_EN = [
 ("Two worlds, one song", L("TWO 0 1 D-E | WORLDS 1 1 A-G | ONE 2 1 D | SONG 3 4 E")),
 ("You teach me, I teach you", L("YOU 0 .5 E | teach .5 .5 E-G | ME 1 1.5 G-A | I 3 .5 A-C5 | teach 3.5 .5 C5-D5 | YOU 4 2.5 C5")),
 ("Not perfect, just be brave", L("not -.5 .5 E5 | PER 0 .5 D5 | fect .5 1 C5 | JUST 2 .5 C5 | be 2.5 .5 A | BRAVE 3 3 A")),
 ("Slowly grow, slowly bloom", L("SLOW 0 .5 A-G | ly .5 .5 G-E | GROW 1 2 E | SLOW 4 .5 E-D | ly 4.5 .5 D-C | BLOOM 5 3 C")),
]
V2_EN = [
 ("One word a day, then two, then three", L("ONE 0 1 E | word 1 .5 G | a 1.5 .5 E | DAY 2 1 E | then 3.5 .5 A | TWO 4 1 G | then 5 1 E | THREE 6 1.5 E")),
 ("some wrong, some right, that's fine with me", L("some -.5 .5 D | WRONG 0 1 A-G | some 1 1 D | RIGHT 2 1 A-G | that's 3 .5 G | FINE 4 1 E | with 5 .5 E | ME 5.5 2 D")),
 ("we plant a little seed today", L("we -.5 .5 E | PLANT 0 1 G | a 1 1 A | LIT 2 .5 C5 | tle 2.5 .5 C5 | SEED 4 1 D5-C5 | to 5 .5 A | DAY 5.5 2 A")),
 ("and in the sun it finds its way", L("and -.5 .5 E | IN 0 1 D | the 1 .5 E | SUN 2 1 G | it 3 1 D | FINDS 4 .5 E | its 4.5 .5 D | WAY 5 2.5 C")),
]
BR_EN = [
 ("Breathe in, breathe out", L("BREATHE 0 2 C-D | IN 2 2 E | BREATHE 4 2 D | OUT 6 1.5 A3")),
 ("Easy now, the road is long", L("EA 0 .5 E | sy .5 .5 E | NOW 1 2 G | the 3.5 .5 E | ROAD 4 1 E | is 5 .5 D | LONG 5.5 2.5 G")),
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

# ---------- arrangement ----------
CH_V = ['C', 'Am', 'Dm', 'G', 'Am', 'F', 'C', 'G']
CH_C = ['C', 'Am', 'F', 'C', 'Dm', 'F', 'G', 'C']
CH_B = ['Am', 'F', 'Am', 'F', 'Em', 'G', 'Em', 'G']
# (section, who, lines, chords)
FORM = [('Intro', None, None, ['C', 'Am', 'F', 'G']),
        ('Verse 1 · Fon', 'fon', V1_TH, CH_V), ('Verse 1 · Tom', 'tom', V1_EN, CH_V),
        ('Chorus', 'both', (CH_TH, CH_EN), CH_C),
        ('Verse 2 · Fon', 'fon', V2_TH, CH_V), ('Verse 2 · Tom', 'tom', V2_EN, CH_V),
        ('Chorus', 'both', (CH_TH, CH_EN), CH_C),
        ('Bridge', 'alt', (BR_TH, BR_EN), CH_B),
        ('Chorus', 'both', (CH_TH, CH_EN), CH_C),
        ("Your verse (the player's melody goes here)", 'guide', V1_TH, CH_V),
        ('Last line, together', 'last', (CH_TH[:1], CH_EN[:1]), ['C', 'Am', 'F', 'C'])]

VOICE = {'C': [48, 55, 60, 64], 'G': [47, 50, 55, 59], 'Am': [45, 52, 57, 60], 'F': [45, 48, 53, 57],
         'Dm': [50, 53, 57, 62], 'Em': [47, 52, 55, 59]}
ROOT = {'C': 36, 'G': 43, 'Am': 45, 'F': 41, 'Dm': 38, 'Em': 40}
midi = lambda n: pitch(n) + 12

fon, tom, khim, guitar, bass, pad, ching = [], [], [], [], [], [], []
def sing(dest, line, t0, shift=0, vel=.8):
    for w, st, ln, n in line:
        ns = n.split('-')
        for k, nn in enumerate(ns):
            d = ln / len(ns)
            dest.append((midi(nn) + shift, t0 + st + k * d, d * .95, vel if w[:1].isupper() or k else vel * .9))

bar = 0
sections = []
for title, who, lines, chords in FORM:
    t = bar * 4
    sections.append((title, bar))
    if who == 'fon':
        for i, (_, ln) in enumerate(lines): sing(fon, ln, t + i * 8)
    elif who == 'tom':
        for i, (_, ln) in enumerate(lines): sing(tom, ln, t + i * 8, -12)
    elif who in ('both', 'last'):
        th, en = lines
        for i in range(len(th)):
            sing(fon, th[i][1], t + i * 8)
            sing(tom, en[i][1], t + i * 8, -12, .7)
    elif who == 'alt':   # Fon line, Tom answers, Fon, Tom
        th, en = lines
        for i in range(2):
            sing(fon, th[i][1], t + i * 16)
            sing(tom, en[i][1], t + i * 16 + 8, -12)
    elif who == 'guide':
        for i, (_, ln) in enumerate(lines): sing(khim, ln, t + i * 8, 12, .45)
    if title == 'Intro':
        sing(khim, CH_TH[0][1], t, 12, .7)
    for k, ch in enumerate(chords):
        v, r, tb = VOICE[ch], ROOT[ch], (bar + k) * 4
        soft = who in ('alt', None) or (who == 'last' and k == 3)
        if soft:
            guitar.extend((n, tb + i * .12, 4, .4) for i, n in enumerate(v))
            bass.append((r, tb, 4, .6))
        else:
            guitar.extend((v[i], tb + j * .5, .5, .55 if j % 2 == 0 else .45) for j, i in enumerate([0, 1, 2, 3, 1, 2, 3, 2]))
            bass.extend([(r, tb, 1.5, .7), (r + 7, tb + 2, 1, .55), (r, tb + 3, 1, .5)])
        pad.extend((n + 12, tb, 4, .5) for n in v[1:])
        if who == 'both':
            ching.extend([(80, tb, .25, .4), (81, tb + 1, .25, .55), (80, tb + 2, .25, .4), (81, tb + 3, .25, .55)])
        elif who not in ('alt', None, 'last'):
            ching.extend([(81, tb + 1, .25, .45), (81, tb + 3, .25, .5)])
    bar += len(chords)

spec = {'name': 'two-worlds-one-song', 'title': 'Two Worlds, One Song (melody draft 1)', 'fl_name': 'Two Worlds',
        'bpm': 80, 'bars': bar, 'beats_per_bar': 4, 'key': 'C major pentatonic', 'loop': False,
        'parts': [{'name': 'Fon Thai', 'sound': 'khim', 'program': 73, 'notes': fon},
                  {'name': 'Tom English', 'sound': 'piano', 'program': 71, 'notes': tom},
                  {'name': 'Khim', 'sound': 'khim', 'program': 15, 'notes': khim},
                  {'name': 'Guitar', 'sound': 'guitar', 'program': 24, 'notes': guitar, 'gain': .8},
                  {'name': 'Bass', 'sound': 'bass', 'program': 32, 'notes': bass},
                  {'name': 'Pad', 'sound': 'pad', 'program': 89, 'notes': pad},
                  {'name': 'Ching', 'sound': 'ching', 'drums': True, 'notes': ching}]}
json.dump(spec, open('spec.json', 'w'), indent=1)

# ---------- melody.md: the sheet for the owner ----------
def sheet(line):
    return ' '.join(f"{w}({n})" for w, st, ln, n in line)
md = ['# Two Worlds, One Song: the melody (draft 1, 2026-12-19)', '',
      'Made by `compose.py`. 80 BPM, 4/4, C major pentatonic (C D E G A). Every line is 2 bars.',
      'Fon sings the Thai; Tom sings the English **to the same tune**, an octave lower. Notes are',
      'written word(NOTE): a dash is a slur (two notes on one syllable). **All Thai is a draft.**', '',
      '| Section | Starts at bar | Chords (one per bar) |', '|---|---|---|']
for (title, b), (_, _, _, chords) in zip(sections, FORM):
    md.append(f'| {title} | {b + 1} | {" ".join(chords)} |')
for name, th, en in [('Verse 1', V1_TH, V1_EN), ('Chorus', CH_TH, CH_EN), ('Verse 2', V2_TH, V2_EN), ('Bridge', BR_TH, BR_EN)]:
    md += ['', f'## {name}', '', '| Thai (Fon) | Notes | English (Tom) | Notes |', '|---|---|---|---|']
    for (t, tl), (e, el) in zip(th, en):
        md.append(f'| {t} | {sheet(tl)} | {e} | {sheet(el)} |')
open('melody.md', 'w').write('\n'.join(md) + '\n')
print(f'{bar} bars, {len(fon)} Fon notes, {len(tom)} Tom notes, {problems} tone flags')
