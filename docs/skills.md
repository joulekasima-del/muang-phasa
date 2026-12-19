# Skills for building Sanuk Lands (2026-12-16)

Skills are instruction files that make Claude better at one kind of work. Project skills live in
`.claude/skills/` and load in every new session in this folder.

## Added

**Project skills** (in `.claude/skills/`, each read before adding):

| Skill | What it does | Tracker | Where from |
|---|---|---|---|
| **i-have-adhd** | Replies lead with the next action, numbered steps, one next action at the end. Always on (CLAUDE.md §5) | all | github.com/ayghri/i-have-adhd (MIT) |
| `phaser-core` | Scenes, the loader, the camera, Phaser bugs | B-004, all game work | gamedev-skills/awesome-gamedev-agent-skills (Apache-2.0) |
| `web-game-playtest` | Plays the game through real clicks and taps, with screenshots and errors | B-315, B-505 | same |
| `game-ui-ux` | Menus, HUD, phone screens, safe areas | B-305, B-409, B-459 | same |
| `dialogue-systems` | Story boxes, branching talk, characters | B-105, B-302–B-308 | same |
| `itch-publish` | Putting a web game on itch.io | B-456, B-457 | same |
| `frontend-design` | The look of web pages | B-411 front page | anthropics/skills |
| `level-design` | Maps, getting lost, locked places, pacing | B-202, B-214, all places | gamedev-skills (Apache-2.0) |
| `rpg` | Progress, XP, quests, rewards | B-104, B-213 | same |
| `game-feel` | Celebrations, the feel of duets and fights | B-308, B-1005 | same |
| `create-game-assets` | Consistent pixel art, asset records, AI disclosure | B-109, B-112 | same |
| `audio-design` | Music, voices and sound together | B-108, B-808 | same |
| `english-for-thai` | Made for us: checks Thai players' English against **your table first** (`docs/english-table/owner-table.json`); a reference only flags mismatches (forms, formulas, missing rows, Thai meanings, everyday verbs outside the 50, chapter picks). Run `npm run check-english -w client` | B-318, B-105, all Thai-side lessons | our own, 2026-12-17 |
| `kien-thai` | Natural Thai writing: Thai-shaped sentences, the right register, no "AI Thai". Text files only (no scripts) plus a Sanuk Lands note: character speech keeps its own particles | B-105, all Thai text | github.com/chakrit/kien-thai (MIT), added 2026-12-17 |
| `songwriting` | Made for us: the song and game music. Thai lyrics follow the tones, English stress on strong beats, one tune for both verses, only taught words; music theory for play (word tunes, pentatonic Chorus Tree, duet harmony, layers by place and Thai time); ABC notation; your FL Studio + M-VAVE workflow. Check: `python3 .claude/skills/songwriting/scripts/tone_fit.py "sǒrng:D-E lôok:A-G nùeng:D phleeng:E"` | B-108, §93, §94, §118.4 | our own, 2026-12-19 |
| `thai-tone-songwriting` | Made for us: Thai lyrics set so the melody follows the five tones (tone from Thai script or karaoke), Thai rhyme (สัมผัส), line shapes, singing styles and เอื้อน; `tone_fit.py` checks syllables against notes | B-108, §93 | our own, 2026-12-19 |
| `music-production` | Made for us: produce and analyse game music like a producer with your FL Studio 2026 + M-VAVE. `make_track.py` writes FL piano-roll scripts, MIDI and a preview; `analyse.sh` measures loudness, peaks, spectrum and the loop seam; plugin picks per theme (free first) | B-108, §94 | our own, 2026-12-19 |

**Plugins in the Claude app** (the owner installs them; their skills work in every project):

| Plugin | Helps with | Tracker | Status |
|---|---|---|---|
| **Cloudflare** (by Cloudflare) | Durable Objects, Workers, wrangler, R2: our server and paid chapters | B-110, B-404, B-1005 | ✅ installed |
| **Marketing** (by Anthropic) | Campaign plans, post drafts, brand voice | Phase 8b | ✅ installed |
| **privacy-legal** (by Anthropic) | Privacy impact checks (PDPA, UK/EU), data requests | B-408 | ✅ installed |
| **Legal** (by Anthropic) | Terms of use and sale, compliance checks, legal risk | B-408, B-405, B-1103 | ✅ installed |

**Maybe later** (same gamedev collection): `save-systems` (B-402), `camera-systems`.

## Looked at, not chosen

- **Thai skills (2026-12-17):** `thai-natural-writing` (good, but for social posts and marketing; 1 commit) and
  `claude-thai-skills/thai-text-processing` (for code; its romanisation drops tones, so it can't do karaoke).
  No skill does tone-marked karaoke; ours stays in `client/src/thai.ts`.
- **Claude-Code-Game-Studios** (49 agents, 75 skills): too big; it would bury our own way of working.
- Smaller Phaser skills (`phaser-gamedev`, `phaser-best-practices`): fewer users, or made for a
  different setup. `phaser-core` covers the same ground.
