---
name: songwriting
description: Writes and checks songs and game music for Sanuk Lands. Thai lyrics set so the melody follows the Thai tones, English lyrics with stress on the strong beats, one tune for two languages, only words the game has taught, plus music theory for play (word tunes, the Chorus Tree, duet harmony, music by time of day and place). Notes are written in ABC notation for FL Studio and the browser. TRIGGER when: writing or changing lyrics or melodies for the song "Two Worlds, One Song · สองโลก หนึ่งเพลง", sung lines for the "Learn with songs" way, NPC word tunes, chapter or place themes, the owner's FL Studio or MIDI keyboard work, or running the tone-fit check. DO NOT TRIGGER for: sound effects and mixing alone (use audio-design), Thai prose that isn't sung (use kien-thai), voice recording (B-314).
---

# Songwriting for Sanuk Lands

**Made for this project (2026-12-19).** The owner writes music in **FL Studio** with an **M-VAVE MIDI
keyboard** (keys, 16 pads, 8 knobs, 4 faders, arpeggiator). Claude drafts lyrics, melodies and theory
as text the owner can play in. **The owner has the final say**, and every Thai lyric is a draft.

## The one rule: the song comes from the lessons

The story is *Two Worlds, One Song · สองโลก หนึ่งเพลง* (CLAUDE.md §4). Fon sings in Thai, Tom sings
in English, **to the same tune**. Each word of the other verse is a word some lesson teaches, so as
players learn, the ♪ notes turn into words (vision §93). A lyric word nobody teaches breaks the game.

## Workflow

1. **Read first:** vision §93 (the song), §94 (music grows with you), §118.4 (Learn with songs), the
   chapter scripts (`docs/chapter-*-script.md`) for which words are taught where.
2. **Write the words (both sides).**
   - Thai: write it the way a Thai person would sing it (kien-thai; never translate the English).
   - English: plain, singable words from the owner's table (english-for-thai).
   - **List every word with the lesson that teaches it.** No lesson yet → change the word or add it to
     a lesson plan, and say which.
3. **Fit the syllables.** Both verses use one tune, so count syllables per line. Thai syllables are
   short and many; English can stretch one syllable over two notes (a slur). Write the count per line.
4. **Set the Thai to the tones** (`references/thai-tones.md`). Each syllable's tone decides whether its
   note goes up, down, or stays, compared with its neighbours. A tune that fights the tones changes the
   meaning (*mâi* "not" sung rising sounds like *mǎi*, the question word).
5. **Set the English to the stress** (`references/english-prosody.md`). Stressed syllables on strong
   beats, long open vowels on long notes, no stress on *the / a / to*.
6. **Write the notes in ABC** (below), with the karaoke line under the Thai.
7. **Check the tones with the script:**
   `python3 .claude/skills/songwriting/scripts/tone_fit.py "sǒrng:D-E lôok:A-G nùeng:D phleeng:E"`
   It flags notes that fight a tone. A flag is a question, not a rule: the owner's ear decides.
8. **Hand it to the owner for FL Studio** (`references/fl-studio.md`): the ABC, the tempo, the key, the
   chords, and what each knob or pad could do. When the owner exports MIDI, convert it back to the
   game's note list (B-108).

## Notation: ABC (text, free, plays in a browser)

```abc
X:1
T:Two Worlds, One Song · สองโลก หนึ่งเพลง (chorus sketch)
M:4/4
L:1/8
Q:1/4=84
K:C
(DE)2 (AG)2 D2 E2- | E8 |
w:sǒrng* lôok* nùeng phleeng
w:Two* worlds* one song
```

- `L:1/8` = one letter is an eighth note; `2` doubles it. `(DE)` = a slur (one syllable, two notes).
- `w:` lines put words under notes; `*` holds a syllable over the next note.
- It can be pasted into a free ABC player (abcjs) to hear it, and abcjs can play it in the game later.

## Music theory for play (details: `references/game-music.md`)

| Where in the game | The rule | Why |
|---|---|---|
| **Word tunes** (§67: unknown words are little piano tunes) | Each NPC line becomes a short piano phrase built from its real syllables: Thai tones shape the pitch, English stress shapes the rhythm | It sounds like the language, so learning the word "decodes" the tune |
| **The Chorus Tree ribbons** | Player-made notes use a **pentatonic scale** (C D E G A) | Any order sounds good, so nobody plays a "wrong" note |
| **Duets** | The two parts move in **thirds and sixths**, meeting on the same note at the end of a line | Two different voices, one sound: the story's idea in harmony |
| **Grey and in tune** (§94) | Grey places: one quiet instrument, no chords. Each tuned place adds a layer (khim, guitar, bass, drums) | The music grows as the town wakes |
| **The real Thai clock** | Morning: brighter, faster. Afternoon: lazy. Evening: lanterns, warm. Night: soft, slow, fewer layers | Matches Tukkae's time-of-day lines and the night hush (§169) |
| **Leitmotifs** | Fon's theme, Tom's theme, Tukkae's theme: 3–5 notes each, used in the story's key moments | Players learn to hear who's coming |

## Gotchas

- **A melody that's lovely in English but flips Thai tones.** Write the Thai setting first, then fit
  English to it: English is more forgiving.
- **Too many words for a learner.** A sung line for a lesson: 4–8 syllables, words from that lesson
  only, repeated twice.
- **Clashing notes in player-made music.** Keep player input on the pentatonic scale.
- **Copying a real song's melody.** Every tune is original. Thai folk style (luk thung, lam) is fine as
  a *style*; never copy a known tune or lyric.
- **Voices cost credits.** Sung voices wait for the full script (B-314); use piano or khim notes until then.

## References

- `references/thai-tones.md`: tone-to-melody rules with examples. Read before setting any Thai lyric.
- `references/english-prosody.md`: stress, vowels, rhyme for singable English.
- `references/game-music.md`: scales, harmony, word tunes, adaptive layers, Thai instruments.
- `references/fl-studio.md`: the owner's setup, the keyboard's controls, export and file names.
- `scripts/tone_fit.py`: checks Thai syllables against their notes.
