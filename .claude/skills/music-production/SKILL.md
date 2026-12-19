---
name: music-production
description: Produces and analyses Sanuk Lands' game music like a music producer, with the owner's FL Studio 2026 and M-VAVE keyboard. Writes each part as an FL Studio piano-roll script and a MIDI file (make_track.py), renders a quick preview, analyses loudness, peaks, spectrum and loops (analyse.sh), picks plugins and sounds per theme, and gives producer notes on arrangement, sound and mix. TRIGGER when: making or changing game music (themes, place and time-of-day loops, the song's backing, stingers), choosing instruments or plugins, mixing or mastering, analysing a track, or working in FL Studio. DO NOT TRIGGER for: lyrics and melody writing alone (songwriting, thai-tone-songwriting), sound effects only (audio-design).
---

# Music production for Sanuk Lands

**Made for this project (2026-12-19).** Claude writes the notes and the plan; the owner plays,
chooses sounds and mixes in **FL Studio 2026** (Python piano-roll scripts work in it), with an
**M-VAVE MIDI keyboard**. Claude can't hear inside FL Studio, so it listens through rendered files:
the owner exports a WAV, and `analyse.sh` measures it. **The owner's ears decide.**

## Workflow (one track)

1. **Brief.** Where in the game, what time of day, what feeling, which leitmotif, loop or one-shot,
   length (loops: 16–32 bars, 45–90 seconds). Read `songwriting` → `references/game-music.md`.
2. **Palette.** Pick 3–5 sounds from `references/plugins.md` (free first). One lead (khim), one
   harmony (guitar or keys), one low end (bass), one rhythm colour (ching), maybe one pad.
3. **Write the spec** in `music/<track>/spec.json` (tempo, key, bars, chords, parts with notes as
   `[midi, beat, length, velocity]`). The melody follows `songwriting`; Thai lines follow
   `thai-tone-songwriting`.
4. **Build:** `python3 .claude/skills/music-production/scripts/make_track.py music/<track>/spec.json`
   - writes one **FL Studio piano-roll script per part** into the owner's FL settings folder
     (Piano roll → Tools → Scripting → pick the part), named `Sanuk <Track> <n> <Part>`
   - writes a **multi-track MIDI** (`music/<track>/<track>.mid`) to drag into FL Studio
   - renders a **rough preview** (`preview.wav` + `.ogg`) with simple built-in sounds: for checking
     notes and timing only, never the final sound
5. **Analyse** the preview, and later the owner's real export:
   `bash .claude/skills/music-production/scripts/analyse.sh music/<track>/preview.wav`
   It reports loudness (LUFS), true peak, loudness range, a spectrum picture, and the loop seam.
   Read the picture and give **producer notes** (below).
6. **The owner produces in FL Studio:** sounds, playing, mix. Export `.wav` → analyse again →
   export `.ogg` into `client/public/music/` for the game.

## Producer notes: what to listen for (and say)

| Area | Check | Typical fix |
|---|---|---|
| **Arrangement** | Does something change every 4–8 bars? Is there space for voices and word tunes? | Drop a layer, answer the melody, add a fill at bar 8 |
| **Melody** | Singable? Strong-beat notes are chord tones? The leitmotif is clear? | Simplify, repeat the hook, move a note to a chord tone |
| **Low end** | One thing owns the bass; kick and bass don't fight | High-pass everything else at 100–150 Hz |
| **Mids (300 Hz–3 kHz)** | Voices live here: the game's dialogue must cut through | Cut the guitar and pad around 1–3 kHz, keep the lead narrow |
| **Highs** | Ching and khim shimmer without hurting | Soften 6–9 kHz harshness, use reverb on a send |
| **Space** | Same room for everything? | One reverb send for the place (small room for the café, big hall for the temple) |
| **Loudness** | Integrated about **−16 LUFS**, true peak **≤ −1 dBTP** (web and phones) | Lower the master, a gentle limiter |
| **Loop** | No click or jump at the seam; the reverb tail wraps to the start | Render with the tail wrapped (make_track does), cross-fade 10–50 ms |
| **Game fit** | Ducks under voices (built), not tiring after 10 minutes | Fewer high notes, less density, a quieter version for night |

## Gotchas

- **The preview sounds plain on purpose.** Judge notes and timing from it, sound from the owner's export.
- **Loudness wars.** Game music sits under dialogue; −16 LUFS is loud enough. Never push to −8.
- **Sample licences.** The game is sold (§160): only sounds licensed for commercial use. FL Studio's
  own instruments are fine; check every free pack's licence and write it in `music/LICENSES.md`.
- **No copying.** Original melodies only; Thai styles are fine, known tunes are not.
- **Big files.** Keep `.wav` and FL projects out of the repo; commit the spec, MIDI and `.ogg`.

## References

- `references/plugins.md`: sounds and plugins per theme, free first, with licence notes.
- `references/fl-studio.md`: the owner's setup, the keyboard's controls, exporting.
- `references/mix-and-master.md`: gain staging, EQ, reverb, loudness for games, loops.
- `scripts/make_track.py`, `scripts/analyse.sh`.
