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
→ build Chapter 1 (the free part) → get ready to sell on our website → launch → Chapters 2–5 and the
living town → the Muay Thai Village → apps.

---

## Phase 0 · Keep what's built safe

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-001 | Commit the work that isn't saved in git yet (the My Journey town, wayfinding, the boards, sign-in, lesson notes, the vision docs) | ✅ | | — | Committed 2026-12-16 (`183621f`). Still uncommitted on purpose: the voice audio, `voice-lab/`, `sound.ts`, the audio and call lists, `.claude/launch.json`. |
| B-002 | Decide what the public website shows until Chapter 1 of the new story is ready | 🔒 | 👤 | — | Choices: leave the site as it is now, or push the improved town without the old Levels 3–4 story. Suggested: don't release old-story content that's being replaced. |
| B-003 | Your Thai review of `lessonnotes.ts` (the "How it works" notes) | 🔒 | 👤 | — | The lesson notes carry over to the new story |
| B-004 | Fix a game error seen in the browser: the story camera's pan stops with "this.ease is not a function" (`scene.ts`, `cam.pan`) | ⬜ | | — | Found 2026-12-16 while testing the tracker page |

## Phase 1 · The last decisions and the new story on paper

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-101 | The Thai word for "chapter": บท, ท่อน or ด่าน | 🔒 | 👤 | — | §150. Suggested: บท |
| B-102 | The four small choices in §155 (Muay Thai goal day, village open from the start, a duet-partner townsperson, "first game" = lesson 1.1) | 🔒 | 👤 | — | Suggested answers are in §155 |
| B-103 | Chapter 5's place: Maestro Mono's opera house on the island (reuse) or a tower in Krung Sanuk (new) | 🔒 | 👤 | — | §151. Suggested: the island |
| B-104 | The coin table's open questions (100 coins a day, streak → visit diary, thanks pay, moving home, income after the story) | 🔒 | 👤 | — | `docs/coin-table.md` §4 |
| B-105 | Write the Prologue and Chapter 1 scene by scene, both sides (English and Thai learners) | ⬜ | | B-101 | In the storyboard style: short boxes, karaoke first |
| B-106 | Your Thai review of the Prologue and Chapter 1 | ⬜ | 👤 | B-105 | |
| B-107 | The song: Fon's Thai verse as proper กลอน, Tom's English verse, the chorus | ⬜ | 👤 | — | You and the Thai professor. §93, Part 19 |
| B-108 | The song's tune and who sings it (real voices or recorded) | 🔒 | 👤 | B-107 | §77 Q5 |
| B-109 | New characters through the Asset Library: Tukkae, Grandma Fon, Old Tom, Maestro Mono | ⬜ | 👤 | — | The 4-step pixel process, reviewed at `assets.html` |
| B-110 | Server budget: estimate messages per day for the town, events and fight nights against the free limits | ⬜ | | — | CLAUDE.md rule 3 |

## Phase 2 · Rewire the town for the new story

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-201 | Chapters numbered from 1 everywhere players see (lessons 1.1, 2.1 …); code ids stay | ⬜ | | B-101 | §150 |
| B-202 | The Spirit Tree becomes the Chorus Tree (names in both languages) | ⬜ | | — | §151 |
| B-203 | The Map House becomes Postie Mo's Letter House | ⬜ | | — | §151 |
| B-204 | The title page: Sanuk Lands with the mirrored subtitle (*Learn Thai. Make Thai friends. · เรียนอังกฤษ ได้เพื่อนต่างชาติ*) | ⬜ | | — | `docs/name-candidates.md` |
| B-205 | Take Phaya Naga, Ada and the Two Gates story out of play; keep every lesson line | ⬜ | | B-105 | His art is retired; Khun Thong's art stays |
| B-206 | Real Thai clock: the world on Thai time (UTC+7), your own clock in the corner, lantern nights, an "always golden evening" switch | ⬜ | | — | §110.1, §152 |
| B-207 | The real sky: sunrise and sunset (Bangkok, Sunrise Point, Sunset Point), the moon's phase, the Thai lunar date, quiet วันพระ | ⬜ | | B-206 | §110.4. On the device, free |
| B-208 | The real seasons (hot, rainy, cool) dressing the town | ⬜ | | B-206 | §110.2 |
| B-209 | The festival calendar (a yearly list) and the first festival's decorations | 🔒 | 👤 | B-208 | §112 Q3: Songkran or Loy Krathong first? |
| B-210 | Streak → visit diary and a "welcome back" gift | 🔒 | 👤 | B-104 | §17, coin table |
| B-211 | Adults only: an 18+ check at the start | ⬜ | | — | §153 |

## Phase 3 · Chapter 1 · First Notes (the free part)

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-301 | Teach before test: every lesson opens with a lesson card and a quick check | ✅ | | — | §11 step 1, built 2026-12-15 |
| B-302 | The Prologue: the song through your wall, the gecko, the night train | ⬜ | | B-105, B-109 | New art: your room, the platform, the carriage |
| B-303 | Tukkae is your guide; Khun Thong becomes the train's conductor | ⬜ | | B-302 | §151 |
| B-304 | Arriving at Muang Phasa Station (at Lek's stand, Market Street) | ⬜ | | B-302 | §53 |
| B-305 | The check-in: two levels (talking, reading), the four script modes, your goal | ⬜ | | — | §142–144, §113. Builds on `placement.ts` |
| B-306 | Notes that turn into words: speech bubbles and signs show ♪ for words you don't know yet | ⬜ | | — | §67 (was "fogged signs", §11 step 3) |
| B-307 | Full sets in Chapter 1: numbers 0–10, greetings, I and you, yes and no, what is this | ⬜ | | — | §11 step 2 |
| B-308 | The First Duet at the Chorus Tree: with a real player, or a townsperson when nobody's online | ⬜ | | B-102 | §72, §82 |
| B-309 | The music grows: a khim and a guitar join after the First Duet | ⬜ | | B-108 | §94 |
| B-310 | The Song Book (first version): your words as notes, what's due, "How it works" | ⬜ | | — | §74, §11 step 7 |
| B-311 | The Song Map (first version): notes → pencil → colour | ⬜ | | — | §103 |
| B-312 | Mo's invitation to the Letter House after lesson 1.1, and the first letter-track lessons | ⬜ | | B-203 | §144.3 |
| B-313 | Rhyme games (first version): pairs that rhyme, clapping syllables | ⬜ | | — | Part 19 |
| B-314 | Voices for the new Chapter 1 lines (ElevenLabs, sparingly) | ⬜ | 👤 | B-106 | Only new lines |
| B-315 | Play-through of the Prologue and Chapter 1 on both sides, on a phone | ⬜ | 👤 | all above | |

## Phase 4 · Ready to sell on our website

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-401 | Sign in with Google | ✅ | | — | `account.ts`; saves follow your account |
| B-402 | Sign-up offered in the free part (after the First Duet), plus sign-in by email link | ⬜ | | B-308 | §166.1 |
| B-403 | Make the repository private and host the website on Cloudflare Pages (free) | 🔒 | 👤 | B-001 | §163 |
| B-404 | Paid chapters in private storage (Cloudflare R2), opened by the server only for buyers | ⬜ | | B-403 | Free tier |
| B-405 | Payments through a merchant of record (Paddle or Lemon Squeezy): the Full Journey Pass, regional prices, gifts | 🔒 | 👤 | B-407 | §160–162. You open the account |
| B-406 | The purchase record on the server (the payment service tells the server who bought) | ⬜ | | B-405 | |
| B-407 | Your seller identity, a bank account for payouts, and an accountant's advice on tax | 🔒 | 👤 | — | §163 |
| B-408 | Legal pages: terms of use, terms of sale, refunds, privacy (PDPA, UK/EU), deleting your account, reporting | ⬜ | 👤 | — | Drafts by Claude; you check them, ideally with a lawyer |
| B-409 | The ticket booth: an honest buy screen at the end of Chapter 1, with "Not now" | ⬜ | | B-405 | §160 |
| B-410 | sanuklands.com and @sanuklands on Facebook, LINE OA, TikTok, Instagram, YouTube and X | 🔒 | 👤 | — | Buying the address is yours |
| B-411 | The front page: what the game is, a short trailer, "Play free" | ⬜ | | B-204 | |
| B-412 | Founder's Pass: yes or no, and its price | 🔒 | 👤 | — | §165 |
| B-413 | Prices: ฿299 / US$14.99 / £12.99 / €14.99 to start? | 🔒 | 👤 | — | §161 |

## Phase 5 · Launch

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-501 | A small test with friends from both sides (Thai and English speakers) | ⬜ | 👤 | Phase 3, 4 | |
| B-502 | Fix what they find | ⬜ | | B-501 | |
| B-503 | Launch the website: the free part open to everyone; the pass on sale (or the Founder's Pass) | ⬜ | 👤 | B-502 | Your "make it live" |

## Phase 6 · Chapter 2 · The Everyday Song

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

## Phase 7 · The living town

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-701 | Status badges over heads (on a journey, hanging out, happy to help, just looking) | ⬜ | | — | §29 |
| B-702 | Café tables with topic signs and a "just listen" seat | ⬜ | | — | §33 |
| B-703 | The noticeboard with an end: today's ten things | ⬜ | | — | §31 |
| B-704 | Bring back the hidden hangouts one by one (Fun Lane, the Board Game Sala, the ramen corner) | ⬜ | | — | They're built, behind `SHOW_HANGOUTS` |
| B-705 | The Event Board: anyone can host (club, watch party, open mic, jam, game night) | ⬜ | | — | §111 |
| B-706 | The errand engine (fresh errands from your due words) | ⬜ | | — | §14 |
| B-707 | Letters that arrive at your home | ⬜ | | — | §107.4 |
| B-708 | Homes: more kinds, shared doors with private rooms, lit windows | ⬜ | | coin table | §107 |
| B-709 | Decorating with things from town; every item is a word | ⬜ | | B-708 | §107.6 |
| B-710 | Jobs: postie, stall cook, boat driver, tour guide, radio host | ⬜ | | coin table | §20 |
| B-711 | Poetry nights and the Rhyme Book | ⬜ | | B-313 | Part 19 |

## Phase 8 · Chapters 3, 4 and 5, and the finale

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-801 | Chapter 3: the night train north, the Mountain at dawn, the Old Capital, Lantern North | ⬜ | | — | Tom's log and Fon's letters (past tense) |
| B-802 | Sunrise Point and Sunset Point with the real sky | ⬜ | | B-207 | §110.4 |
| B-803 | Chapter 4: the jungle festival (the old temple clearing, reused), the First Chorus as a live event with a solo way | ⬜ | | — | |
| B-804 | Chapter 5: Harmony, at Maestro Mono's stage | ⬜ | | B-103 | |
| B-805 | The finale: write your line, with the poetry helper; the Great Song | ⬜ | | B-711 | |
| B-806 | Text, Thai review and voices for each chapter | ⬜ | 👤 | — | |

## Phase 9 · After the story

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-901 | Seasons as chapters, with a weekly mystery | ⬜ | | B-208 | §104.1, §19 |
| B-902 | Songs of the land: a little story in every place | ⬜ | | — | §104.2 |
| B-903 | Harmonisers: welcome newcomers, be a duet partner | ⬜ | | — | §104.4 |
| B-904 | Goal Days for English learners (travel, friends, work…) | ⬜ | | — | Part 13 |
| B-905 | Regional speech and accents | 💤 | | — | §104.3 |

## Phase 10 · The Muay Thai Village (its own game)

Can start any time after launch; it doesn't touch the story.

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-1001 | The wai kru and round music: one slow part, looped at six speeds | ✅ | | — | §138.2. In `voice-lab/` (not committed); ask before adding the audio to the game |
| B-1002 | The village's own life: the street, the three camps, the stadium, the temple-fair ring | ⬜ | | — | §128–129 |
| B-1003 | Registration and the 11 training modules | ⬜ | | — | §130 |
| B-1004 | Graduation and your fighter card | ⬜ | | B-1003 | |
| B-1005 | Real-time bouts: 5 × 1 minute, skill divisions, any gender | ⬜ | | B-110 | §131, §137 |
| B-1006 | Fight nights on a schedule, tickets, purses | ⬜ | | B-1005 | §131–133 |
| B-1007 | Cheers from real taps | ⬜ | | B-110 | §139 |
| B-1008 | Uncle MC Lung Sak: the line library, worked through together | ⬜ | 👤 | B-1005 | §140 |

## Phase 11 · Apps and beyond

| ID | Step | Status | You | Depends on | Notes |
|---|---|---|---|---|---|
| B-1101 | iPhone and Android apps (the same game, wrapped), with store payments and Sign in with Apple | 💤 | 👤 | launch | §162 |
| B-1102 | Steam (PC and Mac) | 💤 | 👤 | — | |
| B-1103 | Teen mode, after the legal side is ready | 💤 | 👤 | — | §153 |
| B-1104 | Live classes with real teachers; licences for schools and workplaces | 💤 | 👤 | — | §166 |
| B-1105 | A new verse: a third language | 💤 | | — | §104.5 |
