# The owner's setup: FL Studio and the M-VAVE keyboard

## The keyboard → FL Studio
- Plug in by USB, then FL Studio → Options → MIDI settings → enable the M-VAVE as input.
- **Keys:** play the melody into the **Piano roll** (record, or step-enter). Use the octave buttons to
  reach the song's range (about C4–A4 for the chorus sketch).
- **16 pads:** drums and small sounds (ching, klong, claps, a "ding" for a learned word).
- **8 knobs:** filter, reverb, volume of each layer: good for trying the grey → in-tune change live.
- **4 faders:** the four music layers (game-music.md), so the owner can hear how the town grows.
- **Arpeggiator (ARP, rate, latch):** hold a chord and it plays the notes in turn, which sounds like
  a khim. Try rate 1/8 or 1/16 on the chorus chords.

## From Claude to FL Studio
Claude gives: key, tempo, chords, and the melody in ABC with note names. The owner plays it in, changes
anything, and keeps what sounds right.

## From FL Studio to the game
1. Export the melody track as **MIDI** (File → Export → MIDI file).
2. Save it in `client/public/music/` with a clear name: `song-chorus-v1.mid`, `theme-tukkae-v1.mid`,
   `word-tune-test.mid`.
3. Claude converts the MIDI to the game's note list, so the browser plays it with free sounds.
4. Finished background music: export **.ogg** (small) as well. Keep the `.flp` project out of the repo
   if it holds paid sample packs.

## Licences
Only use sounds the owner has the right to use in a sold game (FL Studio's own instruments are fine
for your own music; check any sample pack's licence). Never copy a known melody.
