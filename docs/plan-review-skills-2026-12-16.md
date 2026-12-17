# The whole-game plan, judged by the new skills (2026-12-16)

The six project skills (`.claude/skills/`) were used as checklists against the plan
(`docs/build-tracker.md`, `docs/promotion-plan.md`, the vision Part 18 and Part 20) and the real
code. The four app plugins (Marketing, Legal, privacy-legal, Cloudflare) only work in a new session,
so they come in a second review (§8).

## The verdict

The plan holds up. **One thing would have stopped the itch.io launch** (§1), and five changes make
the build safer. Nothing here changes the story, the order or the decisions.

## The top 5 fixes

| # | Problem | Fix | Tracker |
|---|---|---|---|
| 1 | **itch.io takes at most 1,000 files** for a game played in the browser. We have **3,387 voice files** (48 MB). | The itch.io build loads voices from our own storage (the same R2 storage as the paid chapters), not from the upload | new B-464 |
| 2 | **itch.io can't sell from a page played in the browser** (donations only) | The itch.io page stays free (Prologue + Chapter 1) and links to our website for the pass. Selling on itch.io only with a downloadable version, later | plan §4 changed |
| 3 | **itch.io asks for an AI disclosure.** The voices are made with ElevenLabs and Gemini | Say so on the itch.io page, and on our website and store pages too: honest, and required in places | B-456, B-411 |
| 4 | Nothing checks the story automatically. Chapters 1–5 will be about 1,000+ new lines | A story checker: every line has a speaker, both languages, the length limits, no dead ends | new B-111 |
| 5 | Playing through the whole game by hand, both sides, on phones, again after every fix, is days of work | Recorded play routes for each chapter that the computer replays | new B-316 |

## 1. itch-publish

- ❌ **The 1,000-file limit** for HTML5 uploads (also 500 MB in all, 200 MB per file). We have 3,421
  files in `client/public/`, 3,387 of them voices. → **B-464.**
- ❌ **Selling:** "HTML pages take payment only as donations." Our promotion plan said the pass
  could later be sold on itch.io. → Changed: the itch.io page is the free part plus a link to our
  website. A downloadable desktop version could be sold there later, with Steam (B-1102).
- ⚠️ **Paths:** itch.io serves the game from a folder, so paths starting with `/` break. Our build
  uses `base: process.env.BASE_PATH || '/'`; the itch.io build needs `./`. → B-464.
- ⚠️ **AI disclosure:** pages that use generative AI must say so, or they can be delisted. → B-456.
- ✅ Our server connects over HTTPS, which itch.io allows.
- ✅ "Most Recent" lists a page only on its first public release, so don't publish an empty page
  early: keep it a draft until launch week. → B-456 notes.

## 2. dialogue-systems

- ✅ **Line IDs from day one:** the story already has them (`E-P01`, `E-W01` … in
  `gatescript.json`, 967 lines). Keep this for the new story.
- ✅ **No new scripting language:** our story is data (JSON), with a small player. Keep it that
  way for *Two Worlds, One Song*.
- ✅ Voices are named from the line's text (`audiokey.ts`), so the same sentence is voiced once, and
  an edited line gets a new voice automatically. This saves ElevenLabs credits.
- ⚠️ **"Dead ends silently stall the conversation. The validation step catches them."** We have no
  validation step. → **B-111:** a checker that runs on every change:
  every line exists, has a speaker the game knows, has both languages, keeps to the release-plan
  limits (one box: at most 2 sentences, about 25 English words), and every scene can be reached
  and finished.
- ⚠️ **Coins go on the choice, not on a scene you can visit again**, or they're paid every
  visit. → a rule for the coin table (B-104) and the new story (B-105).

## 3. web-game-playtest

- ⚠️ **Each play route needs a before → input → after**, for example "the Song Map shows 0 notes, play
  lesson 1.1, it shows 5". It also needs a fresh save every time, and checks on a phone in **both
  orientations** and a small laptop (1024 × 600). → **B-316:** one route per chapter, replayed after every
  change; B-505 (the whole-game play-through) uses them.
- ⚠️ Playwright isn't installed. It's free, and it goes in as a test tool only, never into the game
  people download. → part of B-316.
- ✅ Browser errors are already caught when testing (that's how B-004 was found).

## 4. game-ui-ux

- ✅ Safe areas for phones (notches) are used in `style.css`.
- ✅ Pixel art is set up right (`pixelArt: true`, `roundPixels: true`).
- ✅ Thai spacing rules (CLAUDE.md §1) already go beyond the skill's text rules.
- ⚠️ **"Menu flow as booleans breaks on the third overlay."** Our screens use one switch,
  `app.modalOpen`, in 50 places. The plan adds many screens: the check-in, the Song Book, the Song
  Map, the ticket booth, homes and the village. → **B-212:** a screen stack (open on top, back
  closes the top one) before those screens are built.
- ⚠️ **Never colour alone:** the Song Map (notes → pencil → colour) and the status badges must also
  use a shape or an icon, for colour-blind players. → B-311, B-701 notes.
- 💤 Gamepad support matters only for Steam (B-1102).

## 5. phaser-core

- ✅ Our version, Phaser 3.90, is the one the skill was checked against.
- ⚠️ **Phaser 4 is out** and changes a lot (effects, masks, render textures). → **Stay on 3.90 until
  after launch.** Moving mid-build would cost weeks and risk every scene. Noted in Phase 11.
- ✅ B-004 (the camera error) was fixed with this skill.

## 6. frontend-design (for the front page, B-411)

- ⚠️ The skill lists the looks that make a page feel **machine-made**. The first one is ours: "a warm
  cream background with a terracotta accent". The boards and the title use cream, brown and orange.
  → The front page should start from the subject instead: a Thai town at lantern night, two
  people singing across two languages. Give it **one** memorable moment (a live mini-duet you can
  play on the page), not a stack of cards.
- ⚠️ Avoid the other tells: ALL-CAPS labels over every heading, one word in a headline in a
  different colour, every section fading in.

## 7. Changes made to the plan

- **New steps:** B-111 (story checker), B-212 (screen stack), B-316 (play routes), B-1106 (Phaser 4, after launch), B-464 (the itch.io
  build).
- **Changed:** B-456 (AI disclosure; keep the page a draft until launch week), B-411 (design notes),
  B-311 and B-701 (not colour alone), `docs/promotion-plan.md` §4 (no selling from the itch.io
  web page), the vision §162 to match.

## 8. Still to judge, with the plugins (new session)

| Plugin | What to judge |
|---|---|
| **Marketing** | The promotion plan: audiences, the five kinds of clips, the timeline, how we measure |
| **Legal** | Terms of use and sale, refunds, adults only, selling through a merchant of record |
| **privacy-legal** | What player data we keep (Google sign-in, saves, voice chat, the waiting list); PDPA, UK/EU |
| **Cloudflare** | The free-tier budget (B-110): fight nights, events, saves; R2 for voices and paid chapters |
