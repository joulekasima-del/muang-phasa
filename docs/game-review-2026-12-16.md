# The game itself, judged by the design skills (2026-12-16)

Played and measured: the story (967 lines), the lessons (58 missions), the town on a phone and
from above, the art, the celebrations and the voices. Skills used: `dialogue-systems`, `rpg`,
`level-design`, `game-ui-ux`, `game-feel`, `create-game-assets`, `audio-design`.

**The verdict:** the world is the strongest part. The weakest parts are how much the story makes
you read, and how many new words some lessons teach at once. Most fixes belong in the new story
(B-105), so they cost nothing extra if we do them while writing.

## The top 5 fixes

| # | What we found | Fix | Tracker |
|---|---|---|---|
| 1 | **The opening is 15 story boxes in a row with nothing to do.** After that the rhythm is good: at most 3–5 boxes between things to do | The new Prologue gives the player something to do within the first 3 boxes: tap the wall, answer the gecko | B-105, B-302 |
| 2 | **1 in 3 English story boxes is too long** for our own rule of 2 sentences, about 25 words (111 of 305; the longest has 45 words). 17 Thai boxes are long too | The story checker enforces the limit (B-111); the new story is written to it | B-111, B-105 |
| 3 | **14 lessons teach more new words than our limit.** Lesson 0.1 teaches 8–9 (limit 5); 1.★ teaches 11–12 (limit 7) | Split them, or make some words "hear only" | new B-317 |
| 4 | **Three different "levels":** Lv 4 on your name tag (XP), the old Levels 0–4, and the planned talking and reading levels | Chapters replace Levels 0–4. Give the XP number its own name. Keep "level" for talking and reading only | new B-213 |
| 5 | **Voices differ in loudness by up to 5 dB** (from −17 to −22 LUFS in a sample of 20), so some lines sound much quieter | Even them out to −18 LUFS when making audio. No new voices, no credits | new B-808 |

## 1. The story (`dialogue-systems`, `rpg`)

- ✅ Every line has an ID; the story is data, not code; the same sentence is voiced once.
- ✅ After the opening, story and practice take turns well: a median of 3 boxes between things to do.
- ✅ The camera turns to whoever speaks (B-004 fixed it), and a 💬 marks the speaker.
- ✅ **A good choice already exists:** "Take me there" or "I'll walk myself". Players pick between
  being guided and exploring.
- ❌ **The opening: 15 boxes before you do anything** (`E-open`, `T-open`). → fix 1.
- ⚠️ **Long boxes:** 111 of 305 English boxes go over 2 sentences or 25 words. → fix 2.
- ⚠️ **One voice carries the story:** Khun Thong speaks 204 lines, more than anyone. In the new
  story the guide (Tukkae) should share the talking with the townspeople you meet.
- ⚠️ **No story choices:** none of the 967 lines lets the player choose what to say. The lessons'
  questions are choices, but the story never asks "what do you say?". → The new story gives the
  player a few small, harmless choices of reply in the language they're learning, which is
  practice too (B-105).

## 2. The lessons (`rpg`, `level-design`'s teaching loop, `docs/teaching-research.md`)

- ✅ **The teaching loop is there:** lesson card → practice → a ★ review → a Boss test. That's the
  skill's "introduce, develop, twist, test".
- ✅ Both sides are balanced: English and Thai learners get the same number of lessons and practice
  lines (17/22 at Level 0, 41/44 at Level 1 …).
- ✅ **XP grows gently** (60, 90, 120 … per level), comes from everything you do (not one source),
  and has daily limits so grinding doesn't pay. That's what the `rpg` skill asks for.
- ⚠️ **Too many new words** in 14 lessons. → fix 3.
- ⚠️ **The rhythm is uneven:** Level 1 has a ★ review but no Boss; Level 2 has a Boss but no ★. The
  new chapters should each get the same rhythm: lessons → ★ → a chapter test (the duet).
- ⚠️ **"Level" means three things.** → fix 4.
- ⚠️ **Talking pays much more than lessons:** an hour of talking gives up to 480 XP a day, a finished
  lesson 30. That fits a game about meeting people, but it should be a decision, not an accident.
  → Coin table question (B-104).

## 3. The 2D world and the maps (`level-design`)

The whole town from above, at real size: 72 × 44 tiles.

- ✅ **A clear centre:** the stone square with the big tree (the future Chorus Tree) is the landmark,
  and roads lead out from it like spokes.
- ✅ **Strong edges:** the river on the west, the sea and pier on the south, the sky ferry. You always
  know which side you're on.
- ✅ **Guidance without walls:** signposts, a compass, a clock, and "Take me there" when lost.
- ⚠️ **The five shops on the east road look the same**, differing only in colour. That's hard to tell apart,
  and impossible for colour-blind players. → Give each a shape of its own (a big fish, a fruit pile, a
  noodle pot on the roof). New B-214.
- ⚠️ **The west side of the river is mostly empty grass**: a few tables, one stage. → A good home for
  something in the plan: the Letter House, homes (B-708) or the café tables (B-702).
- ⚠️ **On a phone you see about a sixth of the town.** From the pier you can't see the tree. → A tall
  thing that's seen from everywhere (the Chorus Tree glowing at night, lanterns on its branches)
  helps players find their way. Part of B-202.
- ⚠️ **To check on a real phone:** when the window changed size, the game kept its old size until it
  was refreshed. Turning a phone sideways may do the same. → B-316 (play routes in both
  orientations) will show it.

## 4. The screen on a phone (`game-ui-ux`)

- ✅ Thai text has room for its marks, in the story box too.
- ⚠️ **The top of the screen is crowded:** the mission card, five round buttons, the compass and the
  clock take about a quarter of a phone screen. A long Thai story box takes another quarter. Half
  the screen is left for the world. → Fold the five buttons into one menu button plus the one
  you need now; shrink the mission card to one line until tapped. New B-215.
- ⚠️ The buttons along the bottom show faintly through the story box. Make the box solid.

## 5. Art (`create-game-assets`)

- ✅ **One consistent pixel style** across the town, the people and the title.
- ✅ The Asset Library's 4-step process is what the skill recommends: one approved target, then
  families made from it.
- ⚠️ **No record of where each picture came from** (hand-drawn, made from an old picture, made with
  AI). itch.io and Steam ask about AI content, and it protects us if anyone asks. → New B-112:
  an asset record. It also lets the skill's checker look for "fake pixel art" (blended colours,
  off-grid pixels) in the pictures made automatically.

## 6. Feel (`game-feel`)

- ✅ Levelling up has a real celebration (confetti and a card), and the game respects "reduce
  motion" on the device.
- ✅ No screen shake, which suits a calm, cosy game.
- ⚠️ **Give celebrations three sizes:** small (a right answer), medium (a finished lesson), big (a
  chapter, a duet). The First Duet is the game's biggest moment, so it should get the biggest:
  the music swells and the town reacts. → B-308 notes.

## 7. Sound (`audio-design`)

- ✅ Separate volume for music, sounds and voices; music already ducks under voices.
- ⚠️ **Uneven loudness** between voice files. → fix 5.
- ⚠️ The volume sliders are straight lines, so the bottom half of the slider does almost
  nothing you can hear and the top half jumps. A curve (square the slider value) feels even. Small;
  part of B-808.

## 8. Changes made to the plan

New steps: B-213 (one meaning for "level"), B-214 (shops you can tell apart), B-215 (a calmer top of the
screen), B-317 (lessons within the new-word limit), B-808 (even voice loudness and slider curve),
B-112 (the asset record). Notes added to B-105, B-202, B-302, B-308.
