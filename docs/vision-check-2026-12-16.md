# Vision check before the build tracker (2026-12-16)

**What this is:** before making a build tracker, I read the whole of `docs/open-town-vision.md`
(Parts 1–17, about 3,600 lines). I checked it against the shipped game (`client/src/`),
`docs/curriculum.md`, `docs/world-reset.md`, `docs/learning-paths.md` and the project rules in
`CLAUDE.md`. This report lists every place where things don't match or feel off.

**Short answer: not quite ready.** Most of the dream fits together well. But **five big choices** are
still open, and the tracker's order depends on them (section A). Section B lists small wording fixes I
can make myself once you say yes. Section C lists the open questions that can wait until later.

---

## A. Five choices to make before the tracker

### A1. Which story: the old one, the new one, or a blend?

The vision now holds **two stories that disagree**, and §76 Q6 ("replace or blend") was never answered.

| | Parts 1–4 + the shipped game | Parts 6–17 (the new dream) |
|---|---|---|
| The two sides | Thai Gate / English Gate | Thai Verse / English Verse |
| How you arrive | The Sky Ferry, with Khun Thong (shipped) | A gecko and a night train to Muang Phasa Station |
| Your guide | Khun Thong | Tukkae the gecko |
| The tree in the square | The Spirit Tree (shipped) | The Chorus Tree |
| The "villain" | Phaya Naga, who learns to love mistakes (shipped) | Maestro Mono and the Hush |
| The gentle shadow | The fog of shyness (§49.4) | The Hush (§69) |
| Words you don't know yet | Fog (§2) | Musical notes (§67) |
| Quiz-show host | Phaya Naga (§6, §49.2) | Maestro Mono (§73, §85.3) |
| Titles | Newcomer → Regular → Local → Guide → Elder (§18) | Listener → Singer → Harmoniser → Composer (§73) |
| The ending you take with you | Your wish ribbon (§47) | Your line in the Great Song (§72) |
| Level 3–4 places | The jungle temple, the Island of Idioms, the Grammar Opera (shipped) | The jungle festival, Krung Sanuk, Mono's tower |

**What helps:** the **language** of each level already matches the new acts. And the shipped Level 1 is
already *The Floating Market*, the same place as the new Act 2.

**My suggestion:** a **blend**, along the lines of §76. Keep the shipped places and Phaya Naga for
Levels 0–4. Add the song, the notes and Fon and Tom as the mystery on top. Bring in the new places
(the night train, Krung Sanuk) after the story ends. That keeps everything already built and voiced.
But this is your choice, and it changes almost every row of the tracker.

### A2. Is the story about six months, and what level does it reach?

Three parts of the vision say different things:

- §102 and §109: the story takes **about 6 months** at 15 minutes a day, with Level 4 in month 5.
- §114: Level 4 = **B2**, and after the story comes B2 → C1.
- §116 (honest hours): **B1 takes about 4 years** at 15 minutes a day, and B2 is "too slow".
- `curriculum.md`, `placement.ts` and §7: Level 4 = **C1–C2** (the Island of Idioms).

All of these can't be true together. Six months at 15 minutes a day is about 45 hours. That's enough
for a strong A1 start, not B2.

**Suggested fix (needs your OK):** the story levels are **chapters, not certificates**. Each level
teaches a **taste** of its CEFR band (the curriculum already says this), and the honest hours in §116
show how far you really are. Then:
- §114 keeps its order of grammar but loses the "B2" claim for finishing the story.
- §102 says "about 6 months at 15 min a day, or about 2 months at 45 min".
- Goal finish levels (§113) are reached in the living world after the story, as §116 already says.

### A3. Day only, or the real Thai clock?

`world-reset.md` and §44 say **day only**. §110 (your wish) says **the real Thai clock with lantern
nights**, but §112 Q2 still asks this question, and §56 still says "the town stays day only".

**To decide:** real clock with lantern nights (plus an "always golden evening" switch for anyone who
wants it)? If yes, I'll mark `world-reset.md` and §44 and §56 as changed.

### A4. One table for coins

Coins appear everywhere, but there's no single plan for them:
- **Earning:** missions (30 each in the shipped game), jobs (§20), fight purses (§133).
- **Hosts aren't paid** (§111.4), because the research warns against paying per task.
- **Spending:** rides and split fares (§53), moving home (§107.3), furniture (§107.6), stadium
  tickets of 10 / 30 / 80 (§132), food at the stadium.

There's no contradiction yet. But without one table, prices will drift (for example, is a ringside
ticket worth almost three missions?). **The tracker should have a "coin table" step before homes,
rides or the stadium are built.** No decision needed now, only agreement that this comes first.

### A5. Who can play: teens, or adults only at first?

The vision mentions teens in many places, and the rules don't agree:
- §36: teens and adults are in **separate copies** of the town.
- §40 Q2: maybe **adults only** until moderation is ready.
- §121: a 13–17 player **only spars with friends**. §134: 13–17 players **fight normally**.
- §111.5: the 13–17 mode has no stranger voice.
- The shipped game has **no age setting at all** (nothing in `client/src/` checks age).

**To decide:** launch the social parts (voice, events, fights) for **adults only** first, or 13+ with
a teen mode? This changes the safety steps in the tracker.

---

## B. Small fixes I can make (say "yes" and I'll do them all)

These are wording and leftover issues inside the vision doc. None of them changes a decision.

| # | Where | What's off | Fix |
|---|---|---|---|
| 1 | §117 | "A placement test (already built for Level 4)" | It's built for **all levels**: it tests Levels 0–3 and can place you at Level 4 (`placement.ts`). |
| 2 | §16, §49.3, §104.1 | A season is "about 6 weeks", "about a month" and "about three months" | Use §110.2's real seasons: hot (Mar–mid May), rainy (mid May–Oct), cool (Nov–Feb). |
| 3 | §6 vs §37 and §85.6 | Ton is from Khon Kaen, then from Chiang Mai | Make him from Chiang Mai everywhere. |
| 4 | §113 | The "Muay Thai teaching" goal ends with a pad round "at the camp (Part 14)", but Part 15 made the camp its own game with no language grading | Move this Goal Day to the **English half of the village**, the boxing gym (§123): teach a pad round there as an English lesson. The fight game stays separate. |
| 5 | §120–§123 | Only §119 has the "changed by Part 15" note; the language pad rounds, 3-round friendly bouts and the "teens only spar with friends" rule are still written as plans | Add the same note to each, and point to Part 15. |
| 6 | §130, §131, §134 | Fighters still choose a **weight class** and are "matched by weight" | §137 changed this: divisions are by **skill**; weight is just a name on the card. |
| 7 | §138 | Still says "the owner should confirm the file is theirs before it goes into the game" | Add: "Answered in §138.1: it's the owner's own." |
| 8 | §102 | The Muay Thai Village "opens" in weeks 2–5 of the song story | Part 15 says the village is its own game. It should be open from the start, or after Act 1. Your call; I'd say **open from the start**. |
| 9 | §107.3 | Camp dorm says "Part 14" | Point to Part 15. |
| 10 | §70, §92 | The default duet partner for English-Verse players is "Nam". The only Nam in the game is **Nong Nam, the young fighter** in the Muay Thai Village. Lily doesn't exist yet. | Either choose a new townsperson for the duet partner, or say Nong Nam plays both parts. |
| 11 | §144.3 | "Announced after their **first game**": the first mission (0.1), or all of Level 0? | My guess: after **mission 0.1** (the first win), so the invitation comes early. Tell me if you meant Level 0. |
| 12 | `curriculum.md` §4.1 table | The header says "Thai Gate → learning Thai", but the code and the curriculum's own line 24 say **the Thai Gate is Thai speakers learning English** | Swap the column headers to match the code (`gatesdata.ts`: `en` = English Gate = learning Thai). |

## C. Project rules that don't match the dream

| Rule | What's off | To decide |
|---|---|---|
| **CLAUDE.md rule 3**: "free tiers … and the Gemini TTS free tier" | The voices are now made with **ElevenLabs credits** (since 2026-12-12), and Gemini is no longer the main voice | Update rule 3 to say voices use the owner's ElevenLabs credits, sparingly, with Gemini as the free fallback? (I won't change CLAUDE.md without your yes.) |
| **CLAUDE.md rule 2**: karaoke first | Script modes 3–4 (Thai first) bend it (§144) | Allow modes 3–4 as opt-in for reading level 2+, or leave them out (§148 Q1)? |
| **Rule 3**: free of charge (the free plan) | **A busy fight night could use up the free daily limit for the game server.** On the free plan, every message a player sends to the server counts toward a daily limit (about 100,000 a day; check the current figure). 200 spectators who each send one cheer bundle per second for a 3-hour fight night would pass that limit on their own. The town, events and watch parties share the same limit. | The tracker should include a **"measure the server load"** step before the stadium: send cheers only while someone is tapping, bundle them every 1–2 seconds, and test with fake crowds. |

## D. Open questions that don't block the tracker

These can be answered while things are being built. Each Part ends with its own list:
§10, §27, §40, §52, §65, §77, §88, §112, §126, §136, §141, §148. The ones that **matter soonest**:
- §112 Q1: is the free first home only the Cloud Room, or a choice?
- §112 Q3: first festival, **Songkran** (April) or **Loy Krathong** (November)?
- §126 Q4: how the 3D Muay Thai game connects: A (a door), B (rules only) or C (one game)?
- §136 Q2–Q4: training time, the purse split, fight length.
- §148 Q3: letters from known words, or the classic ก ข ค order?

## E. Thai lines for you to check

Every Thai line in the vision is a first draft. These are the most visible:
1. The name: *สองท่อน หนึ่งเพลง* or *สองโลก หนึ่งเพลง* (§66, §77 Q1)
2. The Thai screen (§108): ท่อนไทย / ท่อนอังกฤษ, the titles (ผู้ฟัง → นักร้อง → ผู้ประสานเสียง →
   นักแต่งเพลง), the menu, Tukkae's line, the help buttons
3. The song's Thai verse (§93): *ฉันพูดภาษาเธอไม่เป็น / แต่จะร้องเพลงให้เธอฟัง*
4. Tom's Thai line in the finale: *chǎn glàp maa láew* · ฉันกลับมาแล้ว (§95)
5. The camp names (§129) and Lung Sak's whole library (§140, worked through together at build time)
6. The Thai lesson card for Ton (§108) and the "I can" line (§117)
7. Home names (§107.3) and the festival table (§110.3)

## F. Where the real game stands (for the tracker's first rows)

- **Built but not live yet:** Levels 3–4, the Grammar Opera, the ending and the new lesson notes
  (committed, not released). The website push needs your go-ahead; the game server needs a manual
  deploy.
- **Still waiting:** your Thai review of `lessonnotes.ts`, and the voices for the new lines.
- **Already in the code and useful for the dream:** the placement test, the script setting
  (`setScript`), the hidden hangouts (`SHOW_HANGOUTS = false`), the buddy system and the Water Jar,
  the Muay Thai Village with Kru Chat and Nong Nam, and Ada's Map House.

So the tracker should probably start by **releasing what's already built**, then add the dream one
step at a time (the §11 rule: grow inside Sanuk Lands, one step at a time).

---

**Next step:** answer A1–A5 (and say yes or no to the B fixes and the C rules). Then I'll make the
build tracker.
