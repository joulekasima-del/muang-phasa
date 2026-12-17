# Sanuk Lands · สนุกแลนด์: rules for working on this game

## 1. Thai text spacing comes first

Thai stacks up to three layers (vowel and tone mark above, vowel below: ที่นี่ ญี่ปุ่น).
Anything that shows Thai must leave room for them, or the marks hit the line above.

- Line height for Thai is **at least 1.8** (`--lh-th`). The `[data-th]` block at the
  **end** of `client/src/style.css` applies it, and `watchThaiSpacing()` tags Thai
  elements automatically.
- Phaser text that can show Thai uses `metrics: thaiMetrics(px)` from `client/src/thai.ts`.
- Don't put Thai in a fixed-height box with `overflow: hidden`.
- Test new UI with **ที่นี่ ญี่ปุ่น ปู่ น้ำ** in both the Thai and English interface.

Details and measurements: `docs/thai-text.md`.

## 2. Thai learners: karaoke first

For English speakers learning Thai, show the karaoke (romanised) line first and the
Thai alphabet second (`thaiHtml()` in `client/src/thai.ts`). This is the default.
Players can choose other script modes: ears only, or (opt-in, reading level 2+) Thai first
with karaoke on tap, or Thai only (`docs/open-town-vision.md` §144).

## 3. Free to run

Everything must run on free tiers: GitHub Pages and the Cloudflare Workers free plan
(Durable Objects, Workers AI allowance). Before building anything real-time and busy (fight
nights, big events), estimate its messages against the free daily limits.
Voices are made with the owner's ElevenLabs credits: spend them sparingly, and only on new
lines. The Gemini TTS free tier is the fallback.
In-game coins are only ever earned, never sold for real money (`docs/coin-table.md`).
Never commit `.env.local` or print keys.

## 4. The direction (decided 2026-12-16)

- **The game is *Sanuk Lands · สนุกแลนด์*.** Subtitle: *Learn Thai. Make Thai friends. ·
  เรียนอังกฤษ ได้เพื่อนต่างชาติ* (`docs/name-candidates.md`).
- **The story is *Two Worlds, One Song* (สองโลก หนึ่งเพลง).** It replaces Phaya Naga, Ada and
  the Two Gates. Don't write new content for the old story. Reuse its art and places as
  `docs/open-town-vision.md` §151 says.
- **Chapters are numbered from 1** (old Level 0 = Chapter 1). In Thai, a chapter is **ตอน** (ตอนที่ 1). Code ids like `E-0.1` stay.
- **The world follows the real Thai clock** (UTC+7) with lantern nights, the real sun, moon,
  seasons and festivals. "Day only" is gone.
- **Adults first (18+).** No teen modes until the legal side is ready.
- **The Muay Thai Village is its own game** inside the world, separate from the story and
  lessons. The 3D Muay Thai game stays a separate project.
- **One name, one character:** no two characters share a name, even with different titles
  (`docs/open-town-vision.md` §155.1). Check before naming anyone new.
- **The owner is Thai and reviews every Thai line.** Mark new Thai text as a draft.
- Read Part 18 of `docs/open-town-vision.md` first. Log changes in `docs/storyboard/changes.md`.

## 5. How Claude replies: ADHD-friendly (owner, 2026-12-16)

Every reply follows `.claude/skills/i-have-adhd/SKILL.md` (from github.com/ayghri/i-have-adhd, MIT):
lead with the next action, number steps, one next action at the end, no tangents, restate where we
are, give real time estimates, show what now works. The owner can say "stop adhd mode" for one
session. Skills chosen for this build are listed in `docs/skills.md`.
