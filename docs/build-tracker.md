# Sanuk Lands · the build tracker

**Started 2026-12-16.** This is the plan for building everything decided in
`docs/open-town-vision.md` (Part 18 first), step by step, inside the real game (§11: grow inside
Sanuk Lands, one step at a time, each small enough to play and ship).

**How to read it**
- Each step has an **ID** (like `B-301`). Use it when you ask for a change: *"B-301: make the train
  slower"*.
- **Status:** ✅ done · 🟡 in progress · ⬜ to do · 🔒 waiting for a decision · 💤 later
- **👤** in the "You" column means the step needs you (a decision, a review, an account, a payment).
- The board at `http://127.0.0.1:5173/tracker.html` shows this same file as cards (dev only).
- When a step changes, update its row here and log it in `docs/storyboard/changes.md`.

**The order, in one line:** keep what's built safe → decide the last few things → rewire the town
→ build **every chapter (1–5), the full living town and the Muay Thai Village** → get ready to sell on our website, **while
telling the world** (social media, from now on) → play the whole game through → launch on our
website → life after the story → **the apps, after launch**.

**Decided 2026-12-16:** the full town, every chapter and the Muay Thai Village are ready before launch. Step IDs keep their
numbers when a phase moves (so Chapter 2's steps are still B-6xx).

---

## Phase 0 · Keep what's built safe

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-001 | Commit the work that isn't saved in git yet (the My Journey town, wayfinding, the boards, sign-in, lesson notes, the vision docs) | ✅ | | — | Committed 2026-12-16 (`183621f`). Still uncommitted on purpose: the voice audio, `voice-lab/`, `sound.ts`, the audio and call lists, `.claude/launch.json`. |
| B-002 | Decide what the public website shows until Chapter 1 of the new story is ready | ✅ | | — | **Decided 2026-12-16: leave it as is** (the old story, Levels 0–3). Don't push until the repository is private (B-403): pushing would also publish the plans. A "coming soon" page can come with the waiting list (B-453). |
| B-003 | Your Thai review of `lessonnotes.ts` (the "How it works" notes) | ✅ | 👤 | — | Folded into B-106 on 2026-12-17: the Thai-side lesson cards are rewritten in the table order (§118) with Chapter 1, so you review them once, there |
| B-004 | Fix a game error seen in the browser: the story camera's pan stops with "this.ease is not a function" (`scene.ts`, `cam.pan`) | ✅ | | — | Fixed 2026-12-16: the pan gets its ease as a function (always set), and the "back to you" move is forced, so the camera follows you again even when a story box closes quickly (that was a second bug, found while testing). Checked in the browser. The first error could not be made to happen again on purpose. |

## Phase 1 · The last decisions and the new story on paper

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-101 | The Thai word for "chapter": บท, ท่อน or ด่าน | ✅ | 👤 | — | §150. Decided 2026-12-17: **ตอน** (ตอนที่ 1), like a web novel or drama episode |
| B-102 | The four small choices in §155 (Muay Thai goal day, village open from the start, a duet-partner townsperson, "first game" = lesson 1.1) | ✅ | 👤 | — | Decided 2026-12-17: keep the Muay Thai teaching goal (its Goal Day in the village, as an English lesson); the village is open from the start but not in the free part; every character has their own name (§155.1: Kwan, Fern, Khun Pang, Kru Khem, Grandpa Chuen, Uncle Thep, agreed); the Letter House invitation comes after lesson 1.1 |
| B-103 | Chapter 5's place: Maestro Mono's opera house on the island (reuse) or a tower in Krung Sanuk (new) | ✅ | 👤 | — | §151. Decided 2026-12-17: **the island**. Krung Sanuk opens after the story |
| B-104 | The coin table's open questions (100 coins a day, streak → visit diary, thanks pay, moving home, income after the story) | ✅ | 👤 | — | `docs/coin-table.md` §4. Decided 2026-12-17: yes to all five suggestions |
| B-105 | Write the Prologue and Chapter 1 scene by scene, both sides (English and Thai learners) | 🟡 | | B-101 | In the storyboard style: short boxes, karaoke first. From the game review: something to do within the first 3 boxes; a few small reply choices in the language you learn; the guide shares the talking. Thai side: lessons follow the table order (§118.2). Check with `npm run check-story -w client -- --strict`. English side: see `docs/expat-thai-research-2026-12-17.md` §5 (all six decided 2026-12-17); Chapter 1 English order there. Scene outline: `docs/chapter-1-outline.md` (waiting for your OK). **2026-12-17: written** in `docs/chapter-1-script.md` (25 parts, 345 lines, both sides), passing `npm run check-chapters -w client -- --strict` (new checker for written scripts). Waiting for the owner: the Thai, two new names (Granny Maggie, Mrs Crumb), and the small changes marked *(script)* in the outline |
| B-106 | Your Thai review of the Prologue and Chapter 1 | ✅ | 👤 | B-105 | Includes the new Thai-side lesson cards in `lessonnotes.ts` (was B-003). Owner: "ok" (2026-12-19) |
| B-107 | The song: Fon's Thai verse as proper กลอน, Tom's English verse, the chorus | 🟡 | 👤 | — | Lyrics draft 3 in `docs/song-lyrics.md` (2026-12-19); waiting for your Thai review. §93, Part 19 |
| B-108 | The song's tune and who sings it (real voices or recorded) | 🟡 | 👤 | B-107 | Tune done: melody draft 2, a calm and a Sanuk backing (`music/two-worlds-one-song/`). Singers: the owner sings the Thai; the owner also sings the English, and ElevenLabs Voice Changer turns it into Tom's voice (how-to in `docs/song-lyrics.md`). §77 Q5 |
| B-109 | New characters through the Asset Library: Tukkae, Grandma Fon, Old Tom, Maestro Mono | ⬜ | 👤 | — | The 4-step pixel process, reviewed at `assets.html` |
| B-110 | Server budget: estimate messages per day for the town, events and fight nights against the free limits | ⬜ | | — | CLAUDE.md rule 3. Measured from the code: one 30-minute visit ≈ 300 requests; the free day lasts about 330 visits, and only one busy room. Trims while building: send position 5× a second (not 10×), save every 2 minutes and on leaving, save in one row (plugin review) |
| B-111 | A story checker that runs on every change: every line has a speaker, both languages, the length limits; no dead ends; every scene can be reached and finished | ✅ | | — | From the skills review (`docs/plan-review-skills-2026-12-16.md` §2). Before B-105. Also flags two characters with the same name (§155.1). Done 2026-12-17: `scripts/check-story.ts`, run before every build and after `gates_script.py`. Long boxes are warnings for now (136 in the old story); the new chapters use `--strict`. 2026-12-17: warns when the player's Thai has no ครับ / ค่ะ (politeness rule) |
| B-112 | An asset record: where each picture came from (hand-drawn, from an old picture, AI), and a check for "fake pixel art" in the automatic ones | ⬜ | | — | From the game review §5. Needed for itch.io and Steam AI questions |
| B-113 | Server privacy and allowance fixes: speech-to-text only for players in the game, with a limit; a secret in the connection code; voice through a relay so players never see each other's address | ⬜ | | — | From the plugin review (`docs/plan-review-plugins-2026-12-16.md`) |

## Phase 2 · Rewire the town for the new story

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-201 | Chapters numbered from 1 everywhere players see (lessons 1.1, 2.1 …); code ids stay | ⬜ | | B-101 | §150 |
| B-202 | The Spirit Tree becomes the Chorus Tree (names in both languages) | ⬜ | | — | §151. Make it seen from far away (glowing, lanterns at night): on a phone you see a sixth of the town (game review §3) |
| B-203 | The Map House becomes Postie Mo's Letter House | ⬜ | | — | §151 |
| B-204 | The title page: Sanuk Lands with the mirrored subtitle (*Learn Thai. Make Thai friends. · เรียนอังกฤษ ได้เพื่อนต่างชาติ*) | ⬜ | | — | `docs/name-candidates.md` |
| B-205 | Take Phaya Naga, Ada and the Two Gates story out of play; keep every lesson line | ⬜ | | B-105 | His art is retired; Khun Thong's art stays |
| B-206 | Real Thai clock: the world on Thai time (UTC+7), your own clock in the corner, lantern nights, an "always golden evening" switch | ⬜ | | — | §110.1, §152 |
| B-207 | The real sky: sunrise and sunset (Bangkok, Sunrise Point, Sunset Point), the moon's phase, the Thai lunar date, quiet วันพระ | ⬜ | | B-206 | §110.4. On the device, free |
| B-208 | The real seasons (hot, rainy, cool) dressing the town | ⬜ | | B-206 | §110.2 |
| B-209 | The festival calendar (a yearly list) and the first festival's decorations | 🔒 | 👤 | B-208 | §112 Q3: Songkran or Loy Krathong first? |
| B-210 | Streak → visit diary and a "welcome back" gift | ⬜ | | B-104 | §17, coin table |
| B-211 | Adults only: an 18+ check at the start | ⬜ | | — | §153. Decided 2026-12-16: players must be 18+. No under-18s, not even as guests. (Thai adulthood is 20: the lawyer hour, B-416, checks 18 is fine) |
| B-212 | A screen stack: a new screen opens on top, Back closes the top one (today one switch, `modalOpen`, is used in 50 places) | ⬜ | | — | From the skills review §4. Before the check-in, Song Book, ticket booth |
| B-213 | One meaning for "level": chapters replace Levels 0–4, the XP number on your name tag gets its own name, "level" stays for talking and reading | ⬜ | 👤 | B-101 | From the game review §2. You pick the name |
| B-214 | Shops you can tell apart: each of the five east-road shops gets its own shape, not only a colour | ⬜ | | B-109 | From the game review §3 |
| B-215 | A calmer top of the phone screen: one menu button plus the button you need now; a one-line mission card until tapped; a solid story box | ⬜ | | B-212 | From the game review §4 |

## Phase 3 · Chapter 1 · First Notes (the free part)

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-301 | Teach before test: every lesson opens with a lesson card and a quick check | ✅ | | — | §11 step 1, built 2026-12-15 |
| B-302 | The Prologue: the song through your wall, the gecko, the night train | ⬜ | | B-105, B-109 | New art: your room, the platform, the carriage. The player does something within the first 3 boxes (today's opening is 15 boxes with nothing to do) |
| B-303 | Tukkae is your guide; Khun Thong becomes the train's conductor | ⬜ | | B-302 | §151 |
| B-304 | Arriving at Muang Phasa Station (at Lek's stand, Market Street) | ⬜ | | B-302 | §53 |
| B-305 | The check-in: two levels (talking, reading), the four script modes, your goal | ⬜ | | — | §142–144, §113. Builds on `placement.ts`. Also offers the way you learn (Thai side: §118.4) |
| B-306 | Notes that turn into words: speech bubbles and signs show ♪ for words you don't know yet | ⬜ | | — | §67 (was "fogged signs", §11 step 3) |
| B-307 | Full sets in Chapter 1: numbers 0–10, greetings, I and you, yes and no, what is this | ⬜ | | — | §11 step 2. English side, 2026-12-17: add "keep it in Thai" (I don't understand · again · slowly · can we speak Thai?), early in the chapter (§145.1.1) |
| B-308 | The First Duet at the Chorus Tree: with a real player, or a townsperson when nobody's online | ⬜ | | B-102 | §72, §82. The biggest celebration in the game: the music swells, the town reacts (game review §6) |
| B-309 | The music grows: guitar and kalimba join after the First Duet (no khim: owner, 2026-12-19); before the Duet the town plays a thinner mix of the backing | ⬜ | | B-108, B-351 | §94 |
| B-310 | The Song Book (first version): your words as notes, what's due, "How it works" | ⬜ | | — | §74, §11 step 7 |
| B-311 | The Song Map (first version): notes → pencil → colour | ⬜ | | — | §103. Not colour alone: a shape or icon too (skills review §4) |
| B-312 | Mo's invitation to the Letter House after lesson 1.1, and the first letter-track lessons | ⬜ | | B-203 | §144.3 |
| B-313 | Rhyme games (first version): pairs that rhyme, clapping syllables | ⬜ | | — | Part 19 |
| B-314 | Voices for the new Chapter 1 lines (ElevenLabs, sparingly) | ⬜ | 👤 | B-106 | Only new lines. **Owner, 2026-12-17: no voicing until the whole game's scripts are written and confirmed**; then voice everything at once. The daily voicing task is paused |
| B-315 | Play-through of the Prologue and Chapter 1 on both sides, on a phone | ⬜ | 👤 | all above | |
| B-316 | Recorded play routes the computer replays: one per chapter, both sides, fresh save, phone both ways round and a small laptop | ⬜ | | — | From the skills review §3. Playwright as a test tool only. Grows with each chapter; B-505 uses them. Chapter 1 cold on a phone: the first session should reach your room in about 20 minutes; also watch one new player and note every "where now?" |
| B-317 | Lessons within the new-word limit: split or lighten the 14 lessons that teach too many (0.1 teaches 8–9, limit 5) | ⬜ | | — | From the game review §2. Same rhythm in every chapter: lessons → ★ → the chapter's duet |
| B-318 | Story + table, the main way for Thai players: the who-table, the verb book (50 verbs + a bonus page, 51-60) and the tense grid as Song Book pages that colour in, and "build a sentence" with a buddy | ⬜ | | B-310 | §118. Decided 2026-12-17: the table is the main way, inside the story. Thai text is a draft for your review. 2026-12-17: the `english-for-thai` skill and `npm run check-english -w client` check the table (report: `docs/english-table/check-report.md`, 42 flags for the owner). Same day the owner's sheet was fixed (We/They rows, 4 formulas, a typo, 7 meanings, bonus verbs 51-60, now 60 verbs) and re-copied: 17 flags left, all "everyday verbs not in the table" plus *Excuse me* as a set phrase. Chapter 1 verbs: say, listen, learn, sit, eat, see, come, go, let, know |
| B-319 | Other ways for Thai players, picked at check-in under "เลือกวิธีเรียน": learn with songs, speaking first, listening first, doing first. All fill the same tables | ⬜ | | B-318 | §118.4. Decided 2026-12-17: keep all four |
| B-320 | Ways to learn for English-side players, in plain words: Follow the story, Listen first, Speak first, Learn to read too, Just do it | ⬜ | | B-305 | §145.1.1, decided 2026-12-17 |
| B-321 | "You might hear back" in every lesson: 2–3 real replies at real speed to understand (both sides) | ⬜ | | — | §145.1.1. Expats freeze when the answer comes fast |
| B-322 | Tone ears: a 1-minute tone drill opens many lessons, with a hand tracing the tone | ⬜ | | — | §145.1.1, research report (HVPT). A native checks every drill sound |
| B-323 | The station is the tutorial area: lessons 1.1–1.3 there, each starting where the last ended; the town opens after 1.3 | ⬜ | | B-304 | `docs/chapter-1-outline.md` "How Chapter 1 runs", decided 2026-12-17 |
| B-324 | Tukkae's town walk after 1.3 (skippable): the Chorus Tree, Market Street, the Letter House, your room; shows the lantern, the map and the grey places; ends in your room (the first-session stop, about 20 minutes in) | ⬜ | | B-323 | `docs/chapter-1-outline.md` "How Chapter 1 runs", decided 2026-12-17 |
| B-325 | One end-of-lesson card: what you learned and coins, at most 3 new things, "Next" with Walk there. No pile of pop-ups | ⬜ | | — | `docs/chapter-1-outline.md` "How Chapter 1 runs", decided 2026-12-17 |
| B-326 | Lanterns in Chapter 1: one 🆕 lantern with a light trail, 🔁 errands from 1.5, 🤝 when someone's online; icon + word, never colour alone. Places not open yet are grey with an "opens in Chapter …" sign | ⬜ | | — | `docs/chapter-1-outline.md` "How Chapter 1 runs", decided 2026-12-17. Vision §3.1. Two 🆕 to choose from start in Chapter 2 |
| B-327 | Story checker: every lesson's place must be open in its chapter (no lesson behind a locked place) | ⬜ | | B-111 | `docs/chapter-1-outline.md` "How Chapter 1 runs", decided 2026-12-17 |
| B-328 | Save the step you're on inside a lesson, so closing the game resumes mid-lesson | ⬜ | | — | `docs/chapter-1-outline.md` "How Chapter 1 runs", decided 2026-12-17 (quest skill) |
| B-329 | The song page: the Song Book opens on the train at the song (your verse in words, the other verse in ♪, the last verse as empty lines). It is the main quest: each song word you learn turns its note into a word there, with a small ♪ counter on the Song Book button | ⬜ | | B-306 | `docs/chapter-1-outline.md` "The song on the train", from the skills check 2026-12-17. Lines: `docs/chapter-1-script.md` E/T-C1P14–22 |
| B-330 | Lessons in a focus view: the camera moves in, the street dims, the conversation is private; others see your 🏮 lantern and your bubbles as words or ♪ | ⬜ | | B-306 | `docs/open-town-vision.md` §168.1–168.2, 2026-12-17 |
| B-331 | Two layers: the story layer is per player (grey or colour, story characters, your trail); the town layer is shared (players, chat, stalls, events) | ⬜ | | — | §168.3 |
| B-332 | Step into a lesson: "Happy to help" players near a lesson can take the townsperson's part with a script card; the learner can say no; Chapter 1 default is nobody until the First Duet. Estimate messages first | ⬜ | | B-330 | §168.4, §168.6 |
| B-333 | Messages wait during a lesson as a small 💬; players pass through each other at lesson spots | ⬜ | | B-330 | §168.5 |
| B-334 | Ghosts become players: in places not yet in tune, other players show as soft grey shadows; when your square comes into tune (First Duet) they sharpen into people you can talk to | ⬜ | | B-331 | `docs/chapter-1-outline.md` "Chapter 1's ending", 2026-12-18 |
| B-335 | Chapter 1 ending: Tukkae's questions (What can I do here? · What's next? · Let's just walk), the map opening by itself, and the end card with two buttons: Explore the town · To the station | ⬜ | | B-325 | same section |
| B-336 | The map key that stays from Chapter 2: 🟢 open · 🆕 lesson waiting · ⬜ opens later (with the chapter), and one welcome card on arriving in a new chapter | ⬜ | | B-326 | same section |
| B-337 | Benches as private voice bubbles (2–3 seats, "…" over heads for outsiders, lock 🔒 when wanted) | ⬜ | | | `docs/open-town-vision.md` §169 |
| B-338 | The place chip and the dome: a 3-second chip on stepping into a voice place, a soft dome over a seated group, the place icon on the 🎙️ button | ⬜ | | B-337 | §169.2 |
| B-339 | New voice places: rides (songthaew, boat, train compartment), cinema whisper to the next seat, the quiet garden and temple with no voice, home door open or closed | ⬜ | | B-337 | §169.2 |
| B-340 | Café table extras: topic and language sign (🇹🇭 / 🇬🇧 / 🌏), the 👂 just-listen seat | ⬜ | | | §169.3 |
| B-341 | Clock and weather: the night hush (22:00–06:00 Thai time, 3 tiles outdoors), rain softens far voices; grey places are silent (with B-334) | ⬜ | | B-334 | §169.3 |
| B-342 | Voice settings and safety: strangers nearby are heard straight away (owner); a one-time sign the first time someone talks as they pass (Keep it on · Mute everyone nearby); Settings → Voice → Strangers nearby (hear them · mute everyone · never connect), changeable any time; push-to-talk on for new players; hear only the nearest 6 in the street; Esc leaves at once | ⬜ | | | §169.4–169.5 |
| B-343 | Song format (`shared/song.ts`) and saving songs in Saves | ⬜ | | | song-studio.md §4 |
| B-344 | Sampler: khim, piano, guitar, ching samples played at any pitch | ⬜ | | | song-studio.md §4 |
| B-345 | Word-tune engine: speech-bubble tunes from Thai tones and English stress | ⬜ | | | song-studio.md §4–5 |
| B-346 | Vibe engine: 6 vibes × 4–5 stems, layers that bloom | ⬜ | | | song-studio.md §4, §170.1 |
| B-347 | Melody helper: 3 tone-safe melodies for a player's line | ⬜ | | | song-studio.md §4 |
| B-348 | Song Studio panel: frames, word tiles, melody and vibe pickers, progress ribbon, do it later | ⬜ | | | song-studio.md §3 |
| B-349 | Writing places: room desk, café table ✍️ status, Chorus Tree, Sala porch | ⬜ | | | song-studio.md §3 |
| B-350 | Radio Sanuk: Radio Durable Object, play queue, debut, 🌸 blooms, report button | ⬜ | | | song-studio.md §3 |
| B-351 | Town music: the Sanuk backing in the daytime town, the calm version in calm places (Cloud Room, garden), the old synth at night outdoors; crossfades; music settings and voice ducking kept | ✅ | | B-108 | `client/src/sound.ts`, `music/two-worlds-one-song/` |

## Phase 4 · Chapter 2 · The Everyday Song

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-601 | The station's rides: win, tuk-tuk (haggle), songthaew (split fares), treat a friend | ⬜ | | coin table | §53 |
| B-602 | The Floating Market (already built) reworked: Grandma Fon's noodle boat | ⬜ | | — | §72 Act 2 |
| B-603 | The Beach: Old Tom's lighthouse and the pier | ⬜ | | — | |
| B-604 | The farm family (family words) | ⬜ | | — | |
| B-605 | Maestro Mono's Unison Pins | ⬜ | | — | |
| B-606 | Duet missions around town (one talks, one helps, swap) | ⬜ | | — | Part 8 |
| B-607 | Market Day: run a stall together; a phin and a fiddle join the music | ⬜ | | B-606 | |
| B-608 | Text, Thai review and voices for Chapter 2 | ⬜ | 👤 | — | |
| B-609 | "Living here" lessons, part 1: the pharmacy and the doctor; Grab and food delivery (your address, "I'm at the gate") | ⬜ | | — | §145.1.1. No expat course teaches these well |

## Phase 5 · The living town

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-701 | Status badges over heads (on a journey, hanging out, happy to help, just looking) | ⬜ | | — | §29. Not colour alone: an icon each |
| B-702 | Café tables with topic signs and a "just listen" seat | ⬜ | | — | §33 |
| B-703 | The noticeboard with an end: today's ten things | ⬜ | | — | §31 |
| B-704 | Bring back the hidden hangouts one by one (Fun Lane, the Board Game Sala, the ramen corner) | ⬜ | | — | They're built, behind `SHOW_HANGOUTS`. YouTube from youtube-nocookie.com, only after a press, never behind the pass (plugin review) |
| B-705 | The Event Board: anyone can host (club, watch party, open mic, jam, game night) | ⬜ | | — | §111 |
| B-706 | The errand engine (fresh errands from your due words) | ⬜ | | — | §14 |
| B-707 | Letters that arrive at your home | ⬜ | | — | §107.4 |
| B-708 | Homes: more kinds, shared doors with private rooms, lit windows | ⬜ | | coin table | §107. You keep every home you buy and pick which is "home" (coin table §4) |
| B-709 | Decorating with things from town; every item is a word | ⬜ | | B-708 | §107.6 |
| B-710 | Jobs: postie, stall cook, boat driver, tour guide, radio host | ⬜ | | coin table | §20 |
| B-711 | Poetry nights and the Rhyme Book | ⬜ | | B-313 | Part 19 |

## Phase 6 · Chapters 3, 4 and 5, and the finale

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-801 | Chapter 3: the night train north, the Mountain at dawn, the Old Capital, Lantern North | ⬜ | | — | Tom's log and Fon's letters (past tense) |
| B-802 | Sunrise Point and Sunset Point with the real sky | ⬜ | | B-207 | §110.4 |
| B-803 | Chapter 4: the jungle festival (the old temple clearing, reused), the First Chorus as a live event with a solo way | ⬜ | | — | |
| B-804 | Chapter 5: Harmony, at Maestro Mono's stage | ⬜ | | B-103 | |
| B-805 | The finale: write your line, with the poetry helper; the Great Song | ⬜ | | B-711 | |
| B-806 | Text, Thai review and voices for each chapter | ⬜ | 👤 | — | |
| B-807 | The voice budget: count every new line in all chapters against the ElevenLabs credits; Gemini for what doesn't fit | ⬜ | 👤 | B-105 | Do this early, before voicing Chapter 1. Check every voice was made on a plan that allows selling (plugin review) |
| B-808 | Even voice loudness (all at −18 LUFS; today −17 to −22) and volume sliders on a curve | ⬜ | 👤 | — | From the game review §7. No new voices, no credits. Re-saves the audio files: needs your OK |
| B-809 | "Living here" lessons, part 2: LINE messages, the landlord and the bills, the bank | ⬜ | | B-609 | §145.1.1. In Chapters 3–4 |

## Phase 7 · The Muay Thai Village (its own game)

Ready before launch too (owner, 2026-12-16). Built alongside the chapters; it doesn't touch the story.

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-1001 | The wai kru and round music: one slow part, looped at six speeds | ✅ | | — | §138.2. Added to the game on 2026-12-17 (owner's OK): `client/public/music/muay/` has five loops, 1.2 MB (round 5 uses the round 4 loop). The long samples are gone |
| B-1002 | The village's own life: the street, the three camps, the stadium, the temple-fair ring | ⬜ | | — | §128–129 |
| B-1003 | Registration and the 11 training modules | ⬜ | | — | §130 |
| B-1004 | Graduation and your fighter card | ⬜ | | B-1003 | |
| B-1005 | Real-time bouts: 5 × 1 minute, skill divisions, any gender | ⬜ | | B-110 | §131, §137 |
| B-1006 | Fight nights on a schedule, tickets, purses | ⬜ | | B-1005 | §131–133. Cap a stadium at about 300 live watchers; overflow rooms get the same events (plugin review) |
| B-1007 | Cheers from real taps | ⬜ | | B-110 | §139. Each device bundles its taps: at most one message every 2 seconds (plugin review) |
| B-1009 | The village at launch: in the free part, in the Full Journey Pass, or its own add-on? | 🔒 | 👤 | — | §167. 2026-12-17: not in the free part. Still open: in the pass, or its own add-on |
| B-1010 | Sparring partners from the camp when no real fighter is online, so bouts work on a quiet launch day | ⬜ | | B-1005 | |
| B-1008 | Uncle MC Lung Sak: the line library, worked through together | ⬜ | 👤 | B-1005 | §140 |

## Phase 8 · Ready to sell on our website

Can be built alongside the chapters; it has to be finished before launch.

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-401 | Sign in with Google | ✅ | | — | `account.ts`; saves follow your account |
| B-402 | Sign-up offered in the free part (after the First Duet), plus sign-in by email link | ⬜ | | B-308 | §166.1 |
| B-403 | Make the repository private and host the website on Cloudflare Pages (free) | 🔒 | 👤 | B-001 | §163 |
| B-404 | Paid chapters in private storage (Cloudflare R2), opened by the server only for buyers | ⬜ | | B-403 | Free tier. Paid chapters as one pack per chapter, opened once by the server for buyers (plugin review) |
| B-405 | Payments through a merchant of record (Paddle or Lemon Squeezy): the Full Journey Pass, regional prices, gifts | 🔒 | 👤 | B-407 | §160–162. You open the account. Check payouts to a Thai bank. Also depends on B-408 (legal pages) and B-411 (front page) (plugin review). 🧮 Tax, VAT, online-seller registration, a company or not (plugin review) |
| B-406 | The purchase record on the server (the payment service tells the server who bought) | ⬜ | | B-405 |. Purchases, gift codes and refunds kept in D1 (Cloudflare's free database) (plugin review) |
| B-407 | Your seller identity, a bank account for payouts, and an accountant's advice on tax | 🔒 | 👤 | — | §163 |
| B-408 | Legal pages: terms of use, terms of sale, refunds, privacy (PDPA, UK/EU), deleting your account, reporting | ⬜ | 👤 | — | Drafts by Claude; you check them, ideally with a lawyer. Add: refunds (14 days), gift codes, "while we run the game", moderation rules, the UK online-safety risk check, a table of the data we keep, a 72-hour plan if data leaks, data leaving Thailand, voices and IP addresses (plugin review) |
| B-409 | The ticket booth: an honest buy screen at the end of Chapter 1, with "Not now" | ⬜ | | B-405 | §160 |
| B-410 | sanuklands.com and @sanuklands on Facebook, LINE OA, TikTok, Instagram, YouTube and X | 🔒 | 👤 | — | Buying the address is yours |
| B-411 | The front page: what the game is, a short trailer, "Play free" | ⬜ | | B-204 | Start from the subject (lantern night, the duet), one memorable moment; avoid the machine-made look (skills review §6). Say the voices are AI-made |
| B-412 | Founder's Pass: yes or no, and its price | 🔒 | 👤 | — | §165. Changed: the Founder's Pass is a launch-week price with founders thanked in the game. No pre-orders: don't take money before launch (plugin review) |
| B-413 | Prices: ฿299 / US$14.99 / £12.99 / €14.99 to start? | 🔒 | 👤 | — | §161 |
| B-414 | "Delete my account", "Download my data" and "Sign out everywhere" (PDPA, UK/EU law) | ⬜ | | B-401 | From the plugin review: today saves are kept forever |
| B-415 | Launch-week server switch: Workers Paid (US$5 a month), usage alerts, logs. The free plan runs out at about 300 town visits a day | ⬜ | 👤 | B-110 | From the plugin review. Fits rule 3: paid when sales start |
| B-416 | One paid hour with a Thai lawyer (Thai adulthood is 20; online-seller registration; EU/UK representative; UK online safety check for voice chat) | ⬜ | 👤 | — | From the plugin review §2.6. 🧑‍⚖️ |
| B-417 | Trademark search and Thai registration for the name | ⬜ | 👤 | — | From the plugin review |

## Phase 8b · Tell the world

Starts now, keeps going while every chapter is built, and after launch. The plan: `docs/promotion-plan.md`.

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-451 | Agree the promotion plan (who we talk to, five kinds of clips, platforms, timeline) | 🔒 | 👤 | — | `docs/promotion-plan.md`. Two lead platforms (TikTok; Facebook for Thai players), the same clip also to Reels and Shorts, about 4 hours a week, the waiting list as the call to action, target numbers, AI labels on clips (plugin review) |
| B-452 | The Facebook Page and Group, LINE Official Account and LINE OpenChat, TikTok, Instagram, YouTube, X, all as @sanuklands | ⬜ | 👤 | B-410 | You open the accounts |
| B-453 | A waiting list on the website ("tell me when it's ready"), with a privacy notice | ⬜ | | B-408 |. A short privacy notice is enough; double opt-in (confirm by email); LINE as the Thai way in (plugin review) |
| B-454 | Building-in-public clips start: the art, the song, the gecko (3 a week) | ⬜ | 👤 | B-452 | You post; Claude can help script and cut. Clips end with "Join the waiting list" until launch (plugin review) |
| B-455 | The teaser trailer | ⬜ | 👤 | B-302 | Our own music only |
| B-456 | The itch.io page: a draft until launch week, then the free part playable on the page, devlogs, a link to buy the pass on our website | 💤 | 👤 | B-452 | Decided 2026-12-16: not at launch, too many rules for now (1,000 files, no selling on the page, AI disclosure). Maybe after launch, if it's easy. §4 of the plan. You open the account. Fill in the AI disclosure (the voices). It's listed under "Most Recent" only on its first public release |
| B-464 | The itch.io build: voices load from our own storage (itch.io takes at most 1,000 files; we have 3,387), and paths work from a folder | 💤 | | B-404 | From the skills review §1. Free voices from a public R2 bucket on our own domain, with caching, so the server isn't used (plugin review). Only if B-456 comes back; the R2 voices still help the website (B-404) |
| B-457 | Make the game work inside itch.io's page (Google sign-in in a new window, the connection to our server) | 💤 | | B-456 | Only if B-456 comes back |
| B-458 | Creators: early access for a few Thai English-teacher, expat, travel and Muay Thai creators | ⬜ | 👤 | B-505 | Nothing paid. Creators say "#gifted" for early access (plugin review). Check coin income after the story is enough (coin table §4.5) |
| B-459 | A share button with a Sanuk Lands frame, and a clip-friendly mode (menus hidden) | ⬜ | | — | §8 of the plan |
| B-460 | A press kit page (logo, screenshots, trailer, a short description in Thai and English) | ⬜ | | B-455 | |
| B-461 | Source tags on links, and simple counts of where players come from (no tracking of people) | ⬜ | | — | §7 of the plan. The server keeps only totals per day by source: starts, First Duet, a week later, bought. Never a person; no cookie banner needed (plugin review) |
| B-462 | The content calendar from the real Thai calendar (festivals, full moons, the first sunrise) | ⬜ | | B-209 | |
| B-463 | Discord: a small one for testers and Founder's Pass holders, yes or no? | 🔒 | 👤 | — | Recommended: yes, small. Thai players: the Facebook Group and LINE OpenChat |

## Phase 9 · Launch

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-505 | The whole game played through, Prologue to the finale and the Muay Thai Village, on both sides, on a phone | ⬜ | 👤 | Phases 3–7 | |
| B-506 | Your final Thai read of the whole game | ⬜ | 👤 | B-505 | |
| B-501 | A test with friends from both sides (Thai and English speakers): the whole game, a test fight night included | ⬜ | 👤 | B-505, Phase 8 | Small tests of each chapter can happen earlier, as each one is done |
| B-502 | Fix what they find | ⬜ | | B-501 | |
| B-503 | Launch on our website: the free part open to everyone; the pass on sale (or the Founder's Pass) | ⬜ | 👤 | B-502 | Your "make it live" |
| B-504 | The launch party in the game: a First Duet party at the Chorus Tree, at Thai evening time | ⬜ | 👤 | B-503 | Posted everywhere the week before |

## Phase 10 · After the story

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-901 | Seasons as chapters, with a weekly mystery | ⬜ | | B-208 | §104.1, §19 |
| B-902 | Songs of the land: a little story in every place | ⬜ | | — | §104.2 |
| B-903 | Harmonisers: welcome newcomers, be a duet partner | ⬜ | | — | §104.4 |
| B-904 | Goal Days for English learners (travel, friends, work…) | ⬜ | | — | Part 13 |
| B-905 | Regional speech and accents | ⬜ | | — | §104.3. 2026-12-17: start with optional Isan and Northern bonus words for players whose partner's family speaks them (§145.1.1) |

## Phase 11 · Apps and beyond (after launch)

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-1101 | iPhone and Android apps (the same game, wrapped), with store payments and Sign in with Apple | 💤 | 👤 | launch | §162 |
| B-1102 | Steam (PC and Mac), and a downloadable version that can be sold on itch.io | 💤 | 👤 | — | itch.io can't sell a game played on its page |
| B-1106 | Move to Phaser 4 | 💤 | | launch | Not before launch: it changes effects, masks and drawing (skills review §5) |
| B-1103 | Teen mode, after the legal side is ready | 💤 | 👤 | — | §153 |
| B-1104 | Live classes with real teachers; licences for schools and workplaces | 💤 | 👤 | — | §166. No paid teacher bookings before a lawyer's OK (plugin review) |
| B-1105 | A new verse: a third language | 💤 | | — | §104.5 |
