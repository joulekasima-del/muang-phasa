# Build plan: turning the research into the game

Source: `docs/reports/Sanuk Lands learning psychology.md` (the report) and the notes in
`docs/research_notes/Sanuk Lands learning psychology/`. This plan picks the changes with the most
evidence and the least cost, puts them in an order, and says which files each one touches.
Everything stays on the free tiers (GitHub Pages, Cloudflare Workers free plan, Gemini TTS free tier).

Sizes: **S** = an hour or two, **M** = about a day, **L** = several days.

---

## Two decisions first

| Decision | Options | Recommended | Blocks |
|---|---|---|---|
| **A. Who is the game for?** | (1) 18+ only for now · (2) 13+ with age bands (teens get no voice with strangers) · (3) all ages | **(1) 18+ for now**, then (2) after a lawyer checks Thai PDPA and US/UK/EU rules | Phase 2 |
| **B. Should karaoke fade?** | (1) Always on (today's rule 2) · (2) After about 3 correct recalls, show Thai script first, with karaoke one tap away | **(2)**, for Thai learners of English as well | Phase 7, and a change to CLAUDE.md rule 2 |

---

## Phase 1 · Fix what teaches the wrong thing today (S–M) · ✅ built 2026-12-09, not live yet

These are small, and each one removes a risk the report found in the current build.

What was built: final sounds in English-in-Thai-letters are written `{ค}` in the script and shown
highlighted with a dotted underline (`enKaraHtml` in `thai.ts`), with a legend on the words card;
ร์ and ย์ stay (silent British r, the y glide). Final ส read as /t/ (อิส, ดัส) is not marked yet.
A wrong pick shows "❌ You said" above "✅ The right way" and saves the line id in `mp.missed`.
Speaking results get ▶ you / 🔊 model / ✅ I said it right (your clip only on computers and in
the recording fallback). Tuk-tuk Dash is a 20-gate run with no lives.

| # | Change | Files | Done when |
|---|---|---|---|
| 1.1 | **English written in Thai letters stops dropping final sounds.** 37 of the 55 Thai-Gate karaoke lines use ์ on a sound that must be said (กู๊ด มอร์นิ่ง, ไบค์, ไรซ์, ไนซ์…), which tells Thai readers to drop final /k/, /s/, /m/. Rewrite them so the final sound is written and shown with a small "say this" mark instead of ์ (the exact notation to be agreed with a Thai reader), show the English first and the Thai-letter line smaller. Same for `NUMBERS.kar` and `ORDERS_EN` in `trial.ts`. | `docs/two-gates-scripts.md` → `gatescript.json` (rerun `gates_script.py`), `trial.ts`, `thai.ts` (style of the ending mark) | No ์ on a spoken sound anywhere; a Thai reader checks 10 lines; audio files unchanged (check the audio key does not use the karaoke text) |
| 1.2 | **Wrong pick: the joke lands on the right answer.** Today: gag → "✅ The right way" → pick again, which is already close. Add one contrast line ("ลูกเป็ด = duckling · ขอบคุณ = thank you"), keep the gag under 2 s, and remember the phrase as *missed* for review (Phase 3). | `ui.ts` (`sayStep`, around line 1048), `gatescenes.ts` | Every wrong pick shows the contrast line; a `missed` list is saved |
| 1.3 | **Speech scoring is fair to tones.** Stars are already 3 bands (`starsFor` in `listen.ts`). Add "▶ yours · ▶ model" replay and an "I said it right" button that counts without penalty. Never show a percentage. | `listen.ts`, `ui.ts` (words card) | Replay works on Chrome and Safari phone; override counts as practised (not as recalled) |
| 1.4 | **No cost for a wrong answer anywhere.** Check every game for lost coins, lives or progress on a wrong answer and remove them. | `arcade.ts`, `solo.ts`, `roadtrip.ts`, `muay.ts`, `trial.ts` | A grep and a play-through find none |

## Phase 2 · Safety basics (M, needs decision A) · ✅ built 2026-12-09 with decision A(1) "18+ for now", not live yet

Proximity voice with strangers is already live, so this comes before the bigger learning work.

What was built:
- **House rules card + age question** (`askHouseRules`, `RULES_V` in `onboarding.ts`), asked once of every player (new and old) and again whenever the rules change. Includes "not a dating app" and a short privacy note (no `docs/privacy.md` yet).
- **Under 18 = solo**: the game never connects (no other players, no voice), chip shows 🧭 Solo, Buddy Board and Buddy Trials use Khun Thong at once. The server also refuses a join without `adult: true` (close 4005). `CLIENT_VERSION`/`MIN_CLIENT` are now 4, so old open tabs reload.
- **Voice after a mutual high five**: out in the open you only hear "pals" (`safety.pals`, saved by pid); tables, rooms and the karaoke hall are unchanged (you chose to join them). Push-to-talk is on by default for new players. This rule is enforced in the client only; the server enforces blocks and pauses.
- **Report** (6 reasons, in `REPORT_REASONS`) also blocks. **Blocks live on the server** by pid and by a hashed connection code, so a fresh save can't get around them; blocked pairs are hidden from each other and the server drops their voice handshakes and buddy messages. **3 different connections reporting one player in a day pause** their voice, high fives and Buddy Trials for 24 h. Reports are forgotten after 30 days.
- **🛟 button**: voice off, closes the open window (a buddy is told you left), lantern out, back to the Sky Ferry dock.
- **Contact filter**: phone numbers, LINE/social ids, @handles and links are taken out of player names on the server (there is no text chat).

Known limits: the hashed connection code means people sharing one connection (a café, campus Wi-Fi, a mobile network) can be hidden together from someone who blocked one of them; the pause counts connections, so it was not testable locally (every local player shares one address); self-declared age is easy to lie about, so the defaults carry the safety.

| # | Change | Files | Done when |
|---|---|---|---|
| 2.1 | **Age question at first launch**, neutral ("Which group are you in?" with bands). With decision A(1): under 18 can play solo and with Khun Thong; no voice and no buddy matching. | `onboarding.ts`, `storage.ts`, `i18n.ts` | The band is saved and sent with `hello`; the server refuses buddy/voice for under-18 |
| 2.2 | **Voice only after both players high five** (today: anyone nearby who opted in). Push-to-talk on by default for new players. | `voice.ts`, `buddy.ts`, `net.ts` | Two strangers near each other hear nothing until both high five |
| 2.3 | **Report button** next to mute/block, counted server-side per device id in the Durable Object, with a "thanks, we did X" reply (e.g. "you won't meet them again"). Blocks also saved server-side so a new save can't undo them. | `voice.ts`, `buddy.ts`, `server/src/index.ts`, `shared/protocol.ts` | A report hides the pair from each other for good; 3 reports in a day mutes the reported device for 24 h |
| 2.4 | **One-tap safety exit**: mute everyone, leave the buddy, go home. **Filter contact details** (phone numbers, LINE IDs, @handles) out of chat text. | `ui.ts`, `server/src/index.ts` | Tested with ที่นี่ ญี่ปุ่น ปู่ น้ำ and with `line: abc123` |
| 2.5 | **"Not a dating app" rule and a short privacy notice** in Thai and English. | `onboarding.ts`, `docs/privacy.md` (new) | Shown once at first launch |

Later in this phase, or when teens come in: same-band matching, a personal-space bubble, and a TURN relay so voice doesn't share IP addresses (check whether the Cloudflare free allowance covers it first).

## Phase 3 · Spaced review: the biggest free win (L) · ✅ built 2026-12-09, not live yet

What was built (`client/src/review.ts`, wired in `ui.ts` and `scene.ts`):
- **Schedule**: every phrase you say in a finished mission gets a card; reviews on days 1, 3, 8, 19, 40, then every ~2 months (due 4 h early so a different time of day still counts). A miss goes back to "tomorrow" and keeps its best level. Phrases missed in the story come first. Players who finished missions before this get cards due now. `checkSchedule()` returns `[1, 3, 8, 19, 40]`.
- **In town**: the person from that mission shows 💭 instead of 💬 and asks when you talk to them (up to 3 at a time). Phrases from places (palms, mirror, the Seven) come back in **market chatter**: Khun Thong offers it once a day in "Welcome back" when 2+ are due (up to 8, "Later" skips it). At most 10 reviews a session; the story is never blocked.
- **Ask first, then the model**: you answer, then hear it. The mission's own words card stays model-first; replays already ask first.
- **Ladder** per phrase: pick (easy wrong choices) → pick from the story's funny look-alikes → listen and pick the meaning → say it (🎤, or say it aloud and check yourself; "✅ I said it right" because the machine is weak on tones). Right first try climbs one rung, a miss steps down one.
- **Mai Pen Rai Badge** is now earned only when a missed phrase is right on a later day (≥ 20 h). After a mission with misses, a toast says they will come back.
- Recall by review number and mode is counted on the device (`reviewStats()`, e.g. `r3:say`), ready for Phase 4 to send.

Not built: the 5th rung ("use it in a new scene", needs new script lines); saving cards on the server (there is no server save yet; cards live on the device like the rest of the progress).

| # | Change | Files | Done when |
|---|---|---|---|
| 3.1 | **A review schedule for every story phrase**: R0 at the end of the mission, then next play day (≥ 20 h), ~3 days, ~7–8 days, ~16–21 days, ~35–45 days. A miss goes back to R1 and never deletes progress. Missed picks from 1.2 start at R1 first. Saved locally (and in the server save if it exists). | `review.ts` (new), `storage.ts` | Unit check: a phrase passed on day 0 is due on days 1, 3, 8, 19, 40 |
| 3.2 | **Reviews happen in the town, not on a flashcard screen.** The NPC from that mission waves with a 💬; talking to them asks the phrase. Plus a "market chatter" warm-up of 5–8 due phrases when you arrive. At most 10 reviews a session; never blocks the story. | `scene.ts` (bubbles), `ui.ts`, `review.ts` | A due phrase shows on its NPC; the warm-up appears once a day |
| 3.3 | **Ask first, then play the model.** A review shows the meaning or the situation, the player says it (or types / picks if the mic is off), then hears the model. The first meeting stays model-first. | `review.ts`, `listen.ts`, `ui.ts` (`openMissionWords`) | The words card on a replayed mission asks before it plays |
| 3.4 | **Mai Pen Rai badge moves**: earned when a missed phrase is recalled on a later review, not on the immediate retry. The immediate retry no longer counts as "learned". | `rewards.ts`, `review.ts` | Badge only after a recall ≥ 20 h later |
| 3.5 | **Difficulty ladder per phrase**: easy pick → confusable pick → audio-only → say it → use it in a new scene. Aim for 75–90% first-try right. | `review.ts` | Ladder step stored per phrase |

## Phase 4 · Measure it (M)

Without this nothing after it can be judged. All counts are daily totals in the Durable Object (no personal data, free-tier friendly).

| # | Measure | Where |
|---|---|---|
| 4.1 | Day 1 / 7 / 30 return, and yesterday's players back today, per gate | `net.ts` → `server/src/index.ts` (`ev` message, counters by day) |
| 4.2 | Review recall at ~7 days (R3) and ~35 days (R5), pick vs say | `review.ts` |
| 4.3 | First-try accuracy in missions; retry within 30 s after a miss | `ui.ts` |
| 4.4 | Buddy Trials: live / Khun Thong share, wait time per gate, peer verdict vs auto check | `trial.ts`, `buddy.ts` |
| 4.5 | Reports and blocks per 1,000 voice minutes | `voice.ts` |
| 4.6 | A small dev page (`/stats.html`) that reads the counters | `client/stats.html` (new) |
| 4.7 | A/B arms per device id (e.g. first review at 1 vs 3 days) | `server/src/index.ts` |

## Phase 5 · Buddy Trials, upgraded (L)

Buddy Trials are built but not live. Option: do 5.1–5.3 before they go live, so players never meet the peer-verdict version.

| # | Change | Files |
|---|---|---|
| 5.1 | **The game gives the verdict; the buddy cheers.** Rounds 1–3 are auto-checkable (picks and tiles); the game plays the model answer, and the native buddy confirms with "👏 got it / 🤏 almost / 🔁 not yet" + a cheer. Log when buddy and game disagree. | `trial.ts` |
| 5.2 | **Each player's own score**, shown, with a minimum each before the level opens. | `trial.ts` |
| 5.3 | **A say-back or type-back step** in Half a Message (the listener says or types the key word, not only picks). | `trial.ts`, `listen.ts` |
| 5.4 | **Teach Stars when a hint leads to a correct retry**, not just when the partner passes. Hints are preset (no free text). | `trial.ts` |
| 5.5 | **No more 10-minute wall.** Show the expected wait and offer at once: wait · Khun Thong · practise with someone from your own gate. Khun Thong makes realistic mistakes for *you* to coach, so the teaching benefit stays. | `ui.ts` (`openTrialGate`, `TRIAL_WAIT`), `trial.ts` |
| 5.6 | **20-second debrief**: each picks one thing they learned and one thing the partner taught them. | `trial.ts` |
| Later | Recorded "ghost" partners (with consent) and a mentor path for players who passed. Needs storage for recordings and a consent step; check the free R2 allowance first. | — |

## Phase 6 · Rewards and systems, trimmed (M)

| # | Change | Files |
|---|---|---|
| 6.1 | **Forgiving streak**: there is already one freeze a week (`freezeWeek`); make freezes automatic, add a cheap repair, never open the game on a broken-streak message. | `rewards.ts`, `ui.ts` |
| 6.2 | **12 daily quests → 1–3 core** (today's reviews first), the rest optional. | `quests.ts` |
| 6.3 | **Coins**: fewer fixed payouts, more skill messages ("You said ขอบคุณ from memory 3 days running!") and surprise drops. | `rewards.ts` |
| 6.4 | **Reveal systems through the story**: shop, mini-games and badges unlock in missions instead of all at once. First real success in under 3 minutes. | `onboarding.ts`, `ui.ts` |
| 6.5 | **Side games use Word Book words** or move behind a story unlock. Decide case by case (cinema, chess, arcade). | `arcade.ts`, `cinema.ts`, `chessui.ts`… |

## Phase 7 · Tones and fading karaoke (M–L, needs decision B)

| # | Change | Files |
|---|---|---|
| 7.1 | **Tone drill**: 1–2 minutes of two-choice minimal pairs (สวย/ซวย, ใกล้/ไกล…) at the start of some missions, many voices, adaptive, with a hand gesture drawing each tone. A Thai speaker checks every recording. | `tones.ts` (new), Sound Garden mission |
| 7.2 | **English ending-sound drill** for Thai learners (final /k/, /s/, /d/, clusters). | same |
| 7.3 | **Karaoke fades** after ~3 correct recalls (decision B), with a one-time "letters that lie" tip (ph, th, kh aren't English sounds). | `thai.ts` (`thaiHtml`), `review.ts`, CLAUDE.md rule 2 |
| 7.4 | **A learner action every 2–4 dialogue boxes**; dim the background at the phrase moment. | `gatescenes.ts`, `ui.ts` |

---

## Suggested order

1. Decisions A and B.
2. Phase 1 (one session), then Phase 2 (safety, since voice is already live).
3. Phase 3 + Phase 4 together, so review is measured from day one.
4. Phase 5 before Buddy Trials go live, or straight after.
5. Phases 6 and 7.

Every phase follows the same rules: test with ที่นี่ ญี่ปุ่น ปู่ น้ำ in both languages, two-player test on
localhost + 127.0.0.1, and nothing goes live without "Yes, make it live".
