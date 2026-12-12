# The road to expert · เส้นทางสู่ระดับเชี่ยวชาญ

What it takes to finish Sanuk Lands: both gates, from Level 0 (Pre-A1) to Level 4
(C1–C2, "expert"), ending with the Grammar Opera. Written 2026-12-10.

## Where we are

| Level | CEFR | Place | Missions | Buddy Trial | Hunt | State |
|---|---|---|---|---|---|---|
| Opening | – | your room | ✅ | – | – | built, live |
| 0 | Pre-A1 | Gate Plaza | ✅ 4 + 4 | ✅ Doorbell | ✅ Naga's Doorbell | built, live |
| 1 | A1 | Floating Market | ✅ 5 + 5 | ✅ Great Lunch Rush | ✅ Lost Recipe | built, live |
| 2 | A2 | Tuk-Tuk Town | ✅ 4 + 4 | ✅ Rush Hour | ✅ Barry's Lost Day | built, live |
| 3 | B1–B2 | The Old Temple in the Jungle | ✅ 5 + 5 | ✅ Midnight Bell | ✅ Lost Glasses | built and live (2026-12-11); Thai review applied, new voices queued |
| 4 | C1–C2 | Island of Idioms | ✅ 6 + 6 | ✅ Grammar Opera | ✅ Lost Libretto | built 2026-12-11, not live yet; voices queued |
| End | – | the bridge | ✅ One Town + credits | – | – | built 2026-12-11 |

Levels 0–2 have 32 missions and about 490 script lines, which became about 1,300 voice
lines with both gates and polite forms.
Levels 3–4 add about 22 missions, 2 trials, 2 hunts, 2 new areas and the ending. That is
**roughly as much again as everything built so far**, and the language is much harder.

## What has to be made

1. **Level 2 hunt:** *Barry's Lost Day* (docs/treasure-hunts.md). Small, the same pattern
   as Level 1.
2. **Levels 3 and 4, for each:**
   - **Story and mission plan** for both gates, with CEFR can-do goals. B1–B2 covers
     opinions, stories, feelings, *if*, and Thai particles and register. C1–C2 covers
     idioms, wordplay, formal and royal register, humour, and old-style speech
     (ข้า / เจ้า).
   - **A new area in town:** the Haunted Temple and Jungle, and the Island of Idioms. Map,
     art, and the people who live there.
   - **Scripts written in full:** 4 missions per gate, and wrong-answer moments that stay
     funny.
   - **The build:** missions, the Buddy Trial (Boss 3, then the Grammar Opera), and the
     hunt.
3. **The ending:** Phaya Naga gives in, cries, and joins the party. "Wrong is how right
   begins." The last bridge span returns, and the whole map is back in colour.
4. **Placement:** advanced players must not start at "hello". A short test at the start
   (built on the Doorbell) can place a player at Level 1, 2, 3 or 4.
5. **Voices:** about 900 more lines. On Gemini's free tier (10 requests a day, about 20
   lines each), that's **at least 5 days** of voicing.
6. **Checks:**
   - The owner reads every Thai line on the review sheet. This can't be skipped at B1–C2.
   - Spaced review covers every new phrase.
   - A full play-through of both gates, on phone and desktop.
   - Then "Yes, make it live".

## What only the owner can do

- Approve each level's story plan before the scripts are written.
- Read and mark every Thai line (`docs/thai-review.md`).
- Listen to the new voices.
- Give the go-ahead for each release.

## Order of work

Each step is about one working session. Steps 2–5 repeat for Level 4.

1. Level 2 hunt, then commit and make Levels 1–2 hunts live.
2. ✅ Level 3 story and mission plan: approved 2026-12-10, in `docs/level-3-plan.md`.
3. ✅ Level 3 area: map and art, built 2026-12-10 (`jungle` region in `client/src/map.ts`, art in `client/src/jungleart.ts`).
4. ✅ Level 3 scripts, plus the Thai review sheet: written 2026-12-11 (B4 and C4 in `docs/two-gates-scripts.md`, Boss 3 in E6; 222 lines; Level 3 rows in `docs/thai-review.md`). ✍️ means written, not built.
5. 🟡 Level 3 build: missions and Boss 3 built 2026-12-11 (both gates, 7 new story pictures, 4 ghost NPCs, played start to finish). The hunt "Lost Glasses" built the same day (4 stops, both gates, played through). Still to do: the voices and the Thai review.
6. ✅ Level 4, built 2026-12-11: the island (`island` region in `client/src/map.ts`, art in `client/src/islandart.ts`), 4 missions + 4.★ + Boss 4 per gate, the Grammar Opera trial, the hunt *The Lost Libretto*, 7 story pictures, and the ending (E/T-End "One Town", then the credits). Scripts in B5, C5 and E7 of `docs/two-gates-scripts.md`.
7. ✅ Placement test, built 2026-12-11 (`client/src/placement.ts`): 12 questions from the story's own phrases, offered on the Journey map until Boss 0 is done.
8. ✅ Thai professor review: verdicts in `docs/thai-professor/` (1–4 for Levels 0–3 and the hunts, 5 for Level 4); every must-fix and should-fix applied.
9. Voices: every new line is on the daily list (`voice-lab/daily_voices.sh`, 15:35 each day). About 620 lines were still to do on 2026-12-11: at least 3–4 days.
10. Still to do: the owner listens to the new voices, a full play-through of both gates on phone and desktop, then "Yes, make it live".
