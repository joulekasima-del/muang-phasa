---
name: thai-tone-songwriting
description: Sets Thai lyrics to melody so the tune follows the five Thai tones and the words stay clear, and writes Thai song lyrics with Thai rhyme (สัมผัส), syllable counts and singing style (เอื้อน, luk thung, luk krung, pop). Works out each syllable's tone from Thai script or karaoke, then checks the notes with tone_fit.py. TRIGGER when: writing or setting any Thai lyric (Fon's verse, the chorus, Thai sung lines for lessons, Thai word tunes), checking whether a melody fits Thai words, or the owner asks about Thai tones in music. DO NOT TRIGGER for: English lyrics alone (songwriting), arranging and mixing (music-production), Thai prose that isn't sung (kien-thai).
---

# Thai-tone songwriting

**Made for Sanuk Lands (2026-12-19).** Thai is tonal: the pitch of a syllable is part of the word.
A melody that moves against the tones makes listeners hear another word (*mâi* ไม่ "not" sung rising
sounds like *mǎi* ไหม, the question word). Good Thai songwriters move the melody **with** the tones.
Studies of Thai songs report a strong match between tone moves and melody moves, especially in
avoiding opposite moves. **The owner is Thai and has the final ear.** Every Thai lyric is a draft.

## Workflow

1. **Write the Thai first, as a Thai person would sing it** (kien-thai frames; song Thai uses ฉัน/เธอ,
   short words, repetition). Never translate the English verse; the two verses meet in the tune.
2. **Count syllables and split into phrases (วรรค)** of 2–4 syllables. A song line is usually 6–9
   syllables; กลอนแปด (8 a line) is the classic shape.
3. **Mark every syllable's tone** (from Thai script with `references/tone-rules.md`, or from the
   game's karaoke marks: none = mid, `à` low, `â` falling, `á` high, `ǎ` rising).
4. **Mark live or dead.** Dead syllables (short vowel, or ending -p/-t/-k) go on short notes; long
   notes and เอื้อน (the sung ornament) go on live syllables.
5. **Draw the contour** before choosing notes: for each pair of syllables, up, down or level
   (`references/tone-contours.md`). Then pick notes from the scale (pentatonic C D E G A fits).
6. **Check:** `python3 .claude/skills/thai-tone-songwriting/scripts/tone_fit.py "sǒrng:D-E lôok:A-G nùeng:D phleeng:E"`.
   Each flag is a question for the owner's ear. Fix it, or keep it on purpose and say why.
7. **Rhyme (สัมผัส)** with `references/thai-rhyme.md`: the end of one line rhymes inside the next.
8. **Hand over** the Thai line, the karaoke, the tones, the notes (ABC), and the flags you kept.

## Quick rules

| Tone | Sing it |
|---|---|
| Mid (สามัญ) | level, middle; good for long notes |
| Low (เอก) | lower than its neighbours |
| Falling (โท) | starts high, goes down (a two-note fall, or the next note lower) |
| High (ตรี) | higher than the note before |
| Rising (จัตวา) | starts low, goes up (a two-note rise, or the next note higher) |

**Never:** falling then a higher note · rising on a downward slur · low above both neighbours.
**Where it matters most:** the words players learn (the game's taught words) and question words.
Particles (นะ จ้ะ ค่ะ ครับ) are light and short, and can bend.

## Gotchas

- **The English tune came first.** Set the Thai first, then fit English: English bends more easily.
- **A long note on a dead syllable** (*dtàe* แต่, *jàk* จัก) sounds cut off. Move the long note.
- **เอื้อน on the wrong vowel.** Ornament the last live syllable of a phrase, starting in the tone's
  direction.
- **Rhyme by spelling, not sound.** Rhyme is vowel + final sound (ร้อง / ของ), not the tone.
- **Only taught words** in the song (songwriting skill): list each word with its lesson.

## References

- `references/tone-rules.md`: tone from Thai script (consonant class × live/dead × tone mark).
- `references/tone-contours.md`: syllable-to-syllable melody moves, with the chorus worked example.
- `references/thai-rhyme.md`: สัมผัส, line shapes, singing styles and ornaments.
- `scripts/tone_fit.py`: checks karaoke syllables against notes.

Related: `songwriting` (the whole song, English, ABC), `music-production` (FL Studio, arrangement, mix),
`kien-thai` (natural Thai).
