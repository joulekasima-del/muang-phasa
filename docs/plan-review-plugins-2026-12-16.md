# The whole-game plan, judged by the four plugins (2026-12-16)

The second review (the first: `docs/plan-review-skills-2026-12-16.md`). The Marketing, Legal,
privacy-legal and Cloudflare plugins were used as checklists against the plan
(`docs/promotion-plan.md`, `docs/build-tracker.md`, the vision Part 18 and Part 20) and the real code
(`server/src/index.ts`, `server/src/account.ts`, `client/src/account.ts`, `server/wrangler.toml`).

**How the plugins were used.** Their outside connections were not used: nothing was sent anywhere.
- **privacy-legal** has no practice profile yet, so it ran in "provisional" mode, with Thailand, the
  UK and the EU as the laws instead of its US default.
- **Cloudflare** can't read the real account until it's connected (type `/mcp`). The server numbers
  below are **estimates from the code** and Cloudflare's published limits (checked today), not
  measured use.
- 🧑‍⚖️ **Lawyer** and 🧮 **Accountant** mark what needs a real professional. This review is not
  legal advice.

**Next action (5 minutes):** read "The top 5 fixes", then tick the ones you agree with in the
tracker.

## The verdict

The plan works, but **three things would hurt on launch day**: the free server plan stops for the
day when it gets busy, players can't delete their data, and the legal to-do list is longer than
"terms and privacy". All three are cheap to fix. Nothing here changes the story, the order or the
decisions.

## The top 5 fixes

| # | Problem | Fix | Tracker |
|---|---|---|---|
| 1 | **The free plan stops for the day when it's busy.** About **300 town visits a day** use it up. Then the town is closed until **07:00 Thai time** (midnight UTC). A clip that goes viral in launch week would close the game at its best moment | **Switch to Workers Paid (US$5 a month) in launch week**, when sales start (fits CLAUDE.md rule 3). Even 100,000 visits a month cost about US$10. Fight nights only on the paid plan | B-110, new B-415 |
| 2 | **Players can't delete their account or download their data.** Saves are kept forever, and a sign-in lasts 180 days with no way to cancel it. Thailand's PDPA and UK/EU law require deleting and downloading | "Delete my account" and "Download my data" buttons, a server route that removes the save, and "sign out everywhere" | new B-414 |
| 3 | **The legal list is longer than the plan says.** Thai adulthood starts at **20**, not 18. An online seller in Thailand may need to register. The EU and UK may need a local representative. The UK's Online Safety Act needs a written risk check for games with voice chat between strangers | **One paid hour with a Thai lawyer**, with the question list in §2.6. 🧑‍⚖️ | new B-416, B-407, B-408 |
| 4 | **The clips send people to a game that isn't there yet.** Every clip ends "Play free at sanuklands.com", but the site shows the old story until launch (B-002). The plan also asks for about **12 hours a week** on 9 platforms, while you build the whole game | Until launch, clips end with **"Join the waiting list"**. **Two lead platforms** (TikTok, and Facebook for Thai players). Post the same clip to Reels and Shorts too, about 10 minutes for each clip. About **4 hours a week** | B-451, B-453, B-454 |
| 5 | **Voices sent through the Worker would use up the free day.** Each voice file would be one request. One player hears about 200 lines, so 500 players use the whole 100,000-request day | Free voices: a **public R2 bucket on our own domain**, with caching, so the Worker isn't used. Paid chapters: **one pack per chapter**, opened once by the Worker for buyers | B-404, B-464 |

## 1. Marketing (`docs/promotion-plan.md`, Phase 8b)

Checked with the plugin's campaign frame: goal → audience → message → channel → measure.

- ✅ **Audiences:** four clear groups, each with where they are and what makes them stop. Strong.
- ✅ **The five kinds of clips** fit the game. "First two seconds", both languages on screen and our
  own sound are the right rules. Laughing with learners, never at them, protects the brand.
- ✅ **Costs time, not money**, with ads only once we know what works. Right for one person.
- ❌ **The call to action doesn't match the website** until launch. → Before launch, end with "Join the
  waiting list" or "Follow @sanuklands", and switch to "Play free" in launch week. The waiting
  list (B-453) has to come **before** the clips start (B-454).
- ⚠️ **Too much for one person:** 3–5 TikToks, 3 Reels, 2 posts, 3 Facebook posts, a daily Group,
  LINE, 3 Shorts, a monthly video, devlogs and X come to about 12 hours a week. → Lead with **TikTok**
  (everyone) and the **Facebook Page and Group** (Thai players). Post each clip to Reels and Shorts
  with the schedulers. Open LINE OA and X closer to launch. Target: **3 clips a week, about 4 hours.**
- ⚠️ **No numbers to aim for**, so "keep what works" has nothing to compare with. First guesses to
  change later:
  1. **2,000** on the waiting list (email and LINE) by launch
  2. **5,000** start the free part in the launch month
  3. **30%** of them reach the First Duet
  4. **20%** come back a week later
  5. **3%** buy the pass
- ⚠️ **Measuring needs more than visits.** B-461 counts where visits come from. The plan also wants
  "reach the First Duet", "come back", "buy". → Each player's save keeps where they first came from.
  The server keeps only **totals per day** (source × milestone), never a person. → B-461.
- ⚠️ **A long wait before launch.** The whole game comes first, so months of posts may have nothing
  to play, and followers drift away. → **Your call:** a free demo of the Prologue and Chapter 1 on
  itch.io before launch, or not. A demo uses up itch.io's one "Most Recent" listing, so the full
  launch would get less attention.
- ⚠️ **Creators with a free pass must say so** ("#gifted", "free copy"): the rules in the US, the
  UK and Thailand. Put it in the creator email. → B-458.
- ⚠️ **AI labels on social posts too:** TikTok asks for a label on AI-made realistic content. Our
  voices are AI-made. → B-454 notes.
- ⚠️ **The LINE OA free plan counts every message to every friend.** One message to 1,000 friends could
  use up a month. Check the current Thai free quota before you plan on LINE. → B-452.
- ⚠️ **Say what makes us different** from Duolingo, Ling and HelloTalk/Tandem in one line: *the game
  where a real Thai speaker and a real English speaker help each other.* Don't name rivals in clips.

## 2. Legal (selling the pass: Part 20 §160–167, B-405–B-413, B-211, B-1103)

### 2.1 Selling through a merchant of record
- ✅ **A merchant of record is the right choice.** It is the seller to the buyer, so it handles VAT and
  sales tax in every country, payments, refunds and chargebacks.
- ⚠️ **Check both companies before choosing:** does it accept a seller living in Thailand, and can it
  pay out to a Thai bank (or through PayPal or Payoneer)? Lemon Squeezy now belongs to Stripe: check
  what it offers today. → B-405, you.
- ⚠️ **They check the website before they approve you.** They want a live site with prices, terms,
  a refund policy and a privacy notice. → B-405 also depends on **B-408 and B-411**, not only B-407.

### 2.2 Adults only
- ⚠️ **Thailand's age of adulthood is 20** (Civil and Commercial Code). A Thai 18- or 19-year-old
  buying the pass may be a minor in law. 🧑‍⚖️ Ask whether a ฿299 game counts as a small everyday
  purchase that a minor may make.
- ⚠️ **Today's build doesn't match "adults first".** `onboarding.ts` lets under-18s play the whole
  story alone; only meeting players is 18+. → **Your call** (B-211). Suggested: under-18s may play
  **the free part as a guest only**: no account, no purchase, no microphone sent to the server.
- ⚠️ **Ticking "I'm 18" doesn't count as an age check under the UK Online Safety Act.** Voice chat
  between strangers and player-made content make us a "user-to-user service" there. → Write the
  Ofcom risk checks (illegal content, and whether children can get in). They're free, just
  paperwork. 🧑‍⚖️ → B-408.

### 2.3 Terms, refunds, gifts
- ⚠️ **Refunds:** offer **14 days, no questions asked**. That's simple, honest and matches the
  EU/UK right to cancel. The checkout asks the buyer to agree that play starts at once. 🧑‍⚖️ Ask
  whether Thai consumer law adds anything. → B-408.
- ⚠️ **Gifts:** a gift is a code. Codes **never expire** (some places forbid expiry dates). A refund
  goes to the buyer, while the code is unused. Only an adult account can use a code. → B-405, B-406.
- ⚠️ **"Every future season" sounds like forever.** → The terms say "for as long as we run the
  game", and what happens if it closes (for example, 90 days' notice). 🧑‍⚖️ → B-408.
- ⚠️ **Rules for moderation** (EU Digital Services Act, small-service basics): a contact address, terms
  that say how reports work, and telling a paused player **why** and how to appeal. The automatic
  pause after 3 reports already exists. → B-408.

### 2.4 The Founder's Pass no longer fits
- ⚠️ §165 meant early access while building. The whole game is now ready before launch, so the
  Founder's Pass is really **a launch-week price with founder thanks** (the ribbon, the badge).
  **Don't take money before launch** (pre-orders add duties). → B-412.

### 2.5 Rights and the owner
- ⚠️ **AI voices:** ElevenLabs allows selling only for voices made on a **paid plan**. Check every
  voice file was made on one. Check the Gemini TTS free tier's terms for selling too. → B-807.
- ⚠️ **YouTube karaoke and cinema:** YouTube's rules don't allow charging for access to its videos.
  Keep those rooms free for everyone, not behind the pass. Check the current policy. → B-704.
- ⚠️ **The Study Center shows teacher prices** ("payments come later"). Taking money for teachers
  makes you a marketplace. Don't switch it on before a lawyer. 🧑‍⚖️ → B-1104.
- ⚠️ **The name:** search "Sanuk Lands" and "สนุกแลนด์" for trademarks, then register in Thailand
  (Department of Intellectual Property). Do it before you spend on the domain and handles. → new
  B-417.
- ⚠️ **Selling as a person:** you are personally responsible for everything. Ask about income tax,
  VAT (Thailand's threshold is ฿1.8 million a year), the online-seller registration, and when a
  company is worth it. 🧮 → B-407.
- ✅ **Coins never sold, no betting at fight nights, no loot boxes.** This keeps the game away from
  gambling and loot-box laws. Keep it so.
- ✅ The wai kru recording is cleared, and clips use our own music only.
- ✅ Teens wait until the legal side is ready (B-1103). Right.

### 2.6 The lawyer hour: questions to bring (B-416)
1. Thai buyers aged 18–19: may they buy, or do we sell to 20+ only?
2. Online selling through a merchant of record: do I need the DBD's online-seller registration, or
   anything from the consumer protection office (OCPB)?
3. EU and UK: do I need a local representative, and the UK Online Safety Act risk checks?
4. Refunds, gift codes and "every future season": do my terms cover Thai and foreign buyers?
5. Is it time for a company?

## 3. privacy-legal (player data: PDPA, UK and EU GDPR; B-408, B-453, B-461)

**Triage (provisional): a short privacy check is needed before launch.** Strangers talk by voice
in the game, ages are only self-declared, and speech goes to an AI. No law found that makes a full
DPIA compulsory. 🧑‍⚖️ Confirm.

**What the game keeps today:**

| Data | Where | Kept | Verdict |
|---|---|---|---|
| Google sign-in | Only a scrambled code of the Google id; **no email, name or password** | Until deleted | ✅ Very little |
| Session token | The browser; signed by the server | 180 days, can't be cancelled | ⚠️ |
| Saved game (name, country, level, goal, voice choice, 18+ answer, words, coins) | One Durable Object per player | **Forever, no delete** | ❌ |
| Connection code (from the IP address) | Blocks and reports in the town room | Reports 30 days; blocks kept | ⚠️ |
| Speech clips for 🎤 challenges | Sent to Cloudflare Workers AI, **not stored by us** | — | ✅ Say so |
| Voice chat | **Player to player**, the server never hears it | — | ⚠️ IP addresses |

- ❌ **No delete, no download** (PDPA sections 30–33; GDPR articles 15, 17, 20). → **B-414:**
  delete the save, cancel all sign-ins, and download the save as a file. The save is already JSON,
  so downloading is quick to build.
- ❌ **Voice chat shows each player's IP address to the other player.** It goes player to player,
  using STUN only, and an IP address gives a rough location. → Send voice through a relay
  (Cloudflare TURN, about **US$0.05 per GB**, a few dollars per 1,000 hours of talk), so players
  never see each other's address. Until then, the privacy notice must say so. → new B-113, B-408.
- ⚠️ **The connection code can be undone.** It's a hash of the IP with a word that's in the public code,
  so anyone can try all 4 billion addresses in minutes. → Mix in a **secret** (`wrangler secret`).
  It's still personal data in law: list it in the notice. → B-113.
- ⚠️ **YouTube rooms load youtube.com**, which sets cookies before anyone agrees (a problem in the
  EU and UK). → Use `youtube-nocookie.com`, and load the video only when a player presses play. →
  B-704.
- ⚠️ **The waiting list will be the first place we keep emails** (B-453):
  1. An unticked box that says what it's for
  2. Confirm by email (double opt-in)
  3. Unsubscribe in one click
  4. Delete the list after the launch emails
  5. Thai players can join by adding the LINE OA instead (no email)
  The waiting list needs only a **short privacy notice**, not all the legal pages. → B-453
  stops waiting for the whole of B-408.
- ⚠️ **Data leaves Thailand** (Cloudflare and Google, worldwide). → The notice says so (PDPA sections
  28–29). 🧑‍⚖️ Confirm the legal basis.
- ⚠️ **If data leaks:** report within **72 hours** (to the PDPC in Thailand, the regulators in the
  EU and UK). → One page in B-408: who to tell, and how.
- ⚠️ **A record of what we process** (PDPA section 39, GDPR article 30). → The table above is its
  first version. → B-408.
- ✅ **Source tags (B-461)** that count only tag + day, with no cookie and no IP, need no cookie banner.
- ✅ Reports are deleted after 30 days, and names are cleaned of phone numbers and social IDs.
  Good, privacy-first choices.

## 4. Cloudflare (the free budget B-110; R2 for B-404 and B-464)

Limits checked today on Cloudflare's docs. Free plan, per day:
- Workers: **100,000 requests**
- Durable Objects: **100,000 requests**, **13,000 GB-s** awake time, **100,000 rows written**
- Workers AI: **10,000 Neurons**
- The day resets at **00:00 UTC (07:00 Thai time)**

WebSocket messages a player sends count as **1 request per 20**. Messages the server sends cost
nothing.

### 4.1 What one town visit (30 minutes) uses

| What | How it's used now | Per visit | Free day lasts for |
|---|---|---|---|
| Walking | Position sent up to 10× a second | about 300 requests | **about 330 visits** |
| Saving | Every 30 seconds if changed, in 50 KB pieces | up to 60 requests, 120–180 rows | about 600 visits |
| One busy town room | Awake all day | 11,000 GB-s | **only one room** |

- ❌ **The free plan fits building and testing, not a launch.** → **B-415:** Workers Paid in launch
  week (US$5 a month; it includes 10M Worker requests and 1M Durable Object requests, then
  US$0.15 per million). Usage alerts on.
- ⚠️ **Make the free plan last longer while building:**
  1. Send your position 5× a second, not 10×
  2. Save every 2 minutes and when you leave
  3. Save in **one row** (one value can hold 8 MB)
  These roughly halve the use. → B-110.

### 4.2 Fight nights (B-1005–B-1007)
- ❌ **Cheers sent one tap at a time won't fit.** 200 watchers tapping once a second for 3 hours
  is 2.16 million messages, or **108,000 requests**: more than a whole free day. → Each device
  **bundles its taps** and sends at most one message every 2 seconds; you still hear yourself at
  once. Worst case: about 54,000 requests a night. On the paid plan, 4 fight nights a month are
  inside the US$5. → B-1007.
- ⚠️ **One stadium room** can take about **1,000 requests a second**. → Cap a stadium at about 300 live
  watchers. Overflow rooms get the same events, and their cheers are added in as totals. → B-1006.
- ✅ **Bouts are cheap:** about 210 requests for a whole fight. The band and sounds play on each
  device from events, so no audio is streamed.

### 4.3 R2: paid chapters and voices
- ✅ **Space:** 48 MB of voices today, out of **10 GB free**. Downloads from R2 are free.
- ❌ **Don't send voice files through the Worker** (fix 5). → Free voices: a public R2 bucket on
  `voices.sanuklands.com`, with caching. That needs the domain on Cloudflare (B-410). `r2.dev`
  addresses are rate-limited and "for development only". For itch.io, the bucket must allow
  itch.io's address (CORS). → B-464.
- ⚠️ **Paid chapters:** one pack per chapter (story + voices). The Worker checks the pass and sends
  it **once**, and the browser keeps it. That's one request per chapter, not hundreds. → B-404.
- ⚠️ **Purchases** (B-406): the merchant of record calls a Worker route. Check its signature (the
  secret goes in `wrangler secret`). The pass goes in the player's save object. **Gift codes and
  refunds** go in a small **D1** table (free: 5 GB, 100,000 writes a day). A refund or chargeback
  removes the pass.

### 4.4 Other server points
- ⚠️ **`/stt` is open to anyone on the internet**, so anyone could use up the daily AI allowance
  (about 1,300 ten-second clips a day). → Only players in the game, with a per-player limit. →
  B-113. ✅ When the allowance runs out, it already answers "busy" calmly.
- ⚠️ **Turn on Workers Logs** (`observability`) before the tester test (B-501), so errors are visible.
  Never log personal data. → B-415.
- ✅ **Already done well:** rooms sleep between messages, pings are answered without waking the
  room, a room holds at most 60 players, the storage is SQLite (on the free plan), secrets are kept
  out of `wrangler.toml`, and YouTube searches are cached for a day.
- ✅ The website itself (Cloudflare Pages or Workers static files) is **free and unlimited**, and our
  3,421 files fit.

## 5. Changes proposed

Nothing has been changed yet. These are proposals for you to agree to. Only this review file was
written.

**New steps:**
- **B-113** Server privacy and allowance fixes:
  1. `/stt` only for players in the game, with a limit
  2. A secret in the connection code
  3. Voice through a TURN relay
- **B-414** Delete my account, download my data, sign out everywhere.
- **B-415** Launch-week server switch: Workers Paid, usage alerts, Workers Logs.
- **B-416** 👤 One paid hour with a Thai lawyer (questions in §2.6). 🧑‍⚖️
- **B-417** 👤 Trademark search and Thai registration for the name.

**Changed steps:**
- **B-110:** the numbers in §4.1–4.2, plus the trims (position 5×, save every 2 min, one row).
- **B-211:** under-18s get the free part as a guest only. Your call.
- **B-404, B-464:** one pack per paid chapter; a public R2 bucket on our domain for free voices.
- **B-405:** check payouts to Thailand; it depends on B-408 and B-411 too.
- **B-406:** purchases, gift codes and refunds in D1.
- **B-407:** 🧮 tax, VAT, online-seller registration, company or not.
- **B-408:** add refunds (14 days), gift codes, "while we run the game", moderation rules, Ofcom
  risk checks, the data table, a 72-hour leak plan, data leaving Thailand, voice and IP addresses.
- **B-412:** the Founder's Pass becomes a launch-week price with founder thanks; no pre-orders.
- **B-451, B-454:** two lead platforms, 4 hours a week, the waiting list as the call to action,
  target numbers, AI labels.
- **B-453:** needs only a short privacy notice; double opt-in; LINE as the Thai way in.
- **B-458:** creators say "#gifted".
- **B-461:** totals by source for start, First Duet, a week later and bought.
- **B-704:** YouTube from `youtube-nocookie.com`, on press only, never behind the pass.
- **B-807:** check every voice was made on a paid plan that allows selling.
- **B-1006, B-1007:** bundled cheers and a stadium cap.
- **B-1104:** no paid teacher bookings before a lawyer.

**Your calls:** B-211 (under-18s), a free demo before launch or not, and B-412 (the Founder's Pass).
