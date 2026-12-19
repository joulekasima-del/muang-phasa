# Setting Thai lyrics: the melody follows the tones

Thai has five tones. In Thai songs (luk thung, luk krung, pop, children's songs), composers usually move
the melody **the same way** the tones move from one syllable to the next, so listeners hear the right
words. Studies of Thai songs report this match is strong, especially avoiding *opposite* moves (the
tone goes down while the melody goes up). Treat these as strong guidelines, not laws.

## The tones in karaoke (the game's spelling, `client/src/thai.ts`)

| Tone | Mark | Example | Its shape | Setting it |
|---|---|---|---|---|
| Mid | none | *phleeng* เพลง | level, middle | a held note; same or near its neighbours |
| Low | grave `à` | *nùeng* หนึ่ง | level, low | **lower than** the notes around it |
| Falling | circumflex `â` | *lôok* โลก, *mâi* ไม่ | high, then down | starts higher; **the next note goes down**, or a two-note slur down (A→G) |
| High | acute `á` | *rórng* ร้อง | high (rises a little) | **higher than** the note before |
| Rising | caron `ǎ` | *sǒrng* สอง, *chǎn* ฉัน | low, then up | starts low; a slur up (D→E), or **the next note goes up** |

## Between syllables

| From → to | Melody should |
|---|---|
| Low → mid / high | go up |
| High → low / mid | go down |
| Falling → anything lower | go down (best) |
| Rising → anything | go up or stay |
| Mid → mid | stay or move a step |

**Opposites to avoid:** a falling syllable followed by a higher note; a rising syllable set on a
downward slur; a low syllable higher than both neighbours.

## Long notes and short syllables

- Dead syllables (ending in -p, -t, -k, or a short vowel: *dtàe*, *bpàak*) sound best on **short**
  notes. Put long notes on live syllables (*phleeng*, *fang*, *thoe*).
- Particles (*ná*, *khráp*, *khâ*, *jâa*) are light: short, off the beat, usually lower.

## Worked example: the chorus title

*sǒrng lôok, nùeng phleeng* · สองโลก หนึ่งเพลง

| Syllable | Tone | Notes | Why |
|---|---|---|---|
| sǒrng | rising | D→E (slur up) | rises |
| lôok | falling | A→G (slur down) | starts high, falls |
| nùeng | low | D | lower than both neighbours |
| phleeng | mid | E (held) | level, middle; a live syllable for the long note |

Check: `tone_fit.py "sǒrng:D-E lôok:A-G nùeng:D phleeng:E"` → no flags.
