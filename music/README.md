# Sanuk Lands music (sources)

Each track has a folder: `compose.py` (the notes, written with the songwriting skills) → `spec.json` →
`make_track.py` builds the FL Studio piano-roll scripts, the MIDI and a rough preview
(`.claude/skills/music-production/`). Analyse any export with `analyse.sh`.
WAV files, spectrum pictures and FL projects stay out of git. Finished game music goes to
`client/public/music/` as `.ogg`.

| Track | Where in the game | Tempo · key · length | Status |
|---|---|---|---|
| `town-in-tune` | The square after the First Duet (daytime) | 84 BPM · C major pentatonic · 16 bars, 46 s loop | Notes done (producer pass 1); owner to pick sounds and mix in FL Studio |
