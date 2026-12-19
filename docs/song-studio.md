# Your song: the Song Studio, the radio, the engine and every sound (2026-12-19)

> **The owner asked:** judge the game with all our skills. The town song should be proper lyrics, not
> only Chapter 1 words, because **the players write their own lyrics and song to finish the mission**,
> from what they learn. How would the engine work? List every sound the game needs (like the tunes in
> speech bubbles). Players should have moments, in their room or in public places, to do the
> "homework" (lyrics, melody, vibe) and build the song piece by piece until the end, when it's shown
> or even **released on the game's radio**.

**Short answer: yes, and it's the heart of the game.** The main quest *The Unfinished Song* ends with
**your** song: written from your lessons, built a piece per chapter, played on the town radio and sung
with your duet partner. All Thai below is a draft for the owner.

---

## 1. The game judged with all our skills

| Skill | What works | Risk | Fix |
|---|---|---|---|
| **level-design** | Small station first, one clear lantern, places open by chapter (§ Chapter 1 outline) | Five chapters of lessons can feel like a list | **Each chapter ends in a song piece** (§3): a goal you can see on the departures board and in your Song Book |
| **rpg** (quests, rewards) | A big main quest (the unfinished song), errands for coins | Rewards are coins and words only | The **biggest reward is creative**: a line, a melody, a vibe for *your* song. Coins buy studio extras (instruments, a cover picture), never progress |
| **dialogue-systems** | Short boxes, choices, time-of-day lines | Players only answer, never author | The Song Studio is where **players speak in their own words** |
| **game-ui-ux** | One card after each lesson, icons + words, karaoke first | A song editor can be too complex on a phone | **Fill-in frames**, big tiles, one step per screen, always "Skip / do later" |
| **game-feel** | Colour floods in at the Duet | Writing could feel like homework | Every placed word **plays its note**, the line **blooms** into a flower on the Chorus Tree, the radio debut is a celebration |
| **audio-design** | Live Web Audio music and sound already (`sound.ts`), ducking under voice | Music doesn't change with places or the story yet | **Layers that bloom** (§170.1), a vibe engine shared with the Studio (§4) |
| **songwriting + thai-tone-songwriting** | The song is a duet, one tune for two languages | Players can't be expected to know tones or stress | **The engine does the theory**: it only offers melodies that fit the Thai tones and English stress (§4) |
| **music-production** | FL Studio + the M-VAVE for the owner's tracks | Lots of tracks to make | **Stems, not songs**: each vibe is 4–5 short loops reused by the town, the Studio and the radio |
| **create-game-assets** | 4-step pixel process | New places need art (studio desk, radio booth) | Reuse: a desk in your room, the café's corner, the Letter House radio booth |
| **english-for-thai / kien-thai** | Lessons from the owner's table; Thai written natively | Player lyrics in a second language can be wrong | **Wrong is fine** (*ไม่ต้องเป๊ะ*): the Studio gently offers the lesson's version, never forces it |
| **phaser-core / web-game-playtest** | One Phaser 3.90 town, DOM panels on top | A new editor is a big UI | Build the Studio as a **DOM panel** like the Song Book, test it on a phone with a recorded route |

**Verdict:** a cosy, social language RPG with a clear spine. The Song Studio turns *learning* into
*making*: the strongest reason to come back and to buy the Full Journey Pass (§160).

---

## 2. The town song stays a proper song

The town song *Two Worlds, One Song* is a real song by Fon and Tom, written for meaning and music,
using words from **all five chapters** (`docs/song-lyrics.md`, draft 3). You understand more of it as
you learn. The **♪ lesson lines** at the end of each lesson are short sung lines for the *Learn with
songs* way and **word material for your own song**, not the town song's verse.

---

## 3. Your song, piece by piece (the main quest)

**The mission:** Tukkae asked you to finish the town's song. Its last verse is empty, and the town
can only finish it in a new voice: **yours**. Each chapter gives you one piece.

| Chapter | Piece | What you do (5–10 minutes, any time) | What you hear |
|---|---|---|---|
| **1** | **The seed: title + feeling** | Pick a title from your words (*Hello, Rain*, *สวัสดีดอกไม้*) and a feeling (sunny, calm, playful, homesick) | A 4-note motif plays on the khim: your song's seed |
| **2** | **Your first lines** | Fill 2 lines from frames, using words you learned (*"I ___ the ___ today"*) | Each word plays its note as you place it |
| **3** | **Your melody** | For each line, pick 1 of 3 melodies the engine offers (all fit the tones), or hum one in | Your lines sung by the khim, karaoke on screen |
| **4** | **Your vibe** | Pick a vibe (Botanica dawn, market luk thung, lantern evening, rain lo-fi, festival pop, sala calm) and 1–2 instruments | The full backing under your lines |
| **5** | **Your chorus + duet** | Write 2 chorus lines with your duet partner (one in each language), then perform | **Radio debut** on Radio Sanuk, and the town sings the finished song with your verse |

**After the end:** the Studio stays open. Write more songs, any length, about anything you learned.
Your Song Book becomes an album. This is the "keep playing, keep writing" loop (§170.4).

### Where you do it (the homework moments)

| Place | Feels like | Who's there |
|---|---|---|
| **The desk in your room** (✍️) | private, quiet, the window shows the real Thai time | only you (§169: your room is private) |
| **A café table** | writing in a café; your status shows ✍️ *writing* | others see you writing; a 🙋 helper can sit and suggest a word |
| **The Chorus Tree roots** | the song's home; your finished lines hang as ribbons | anyone; a duet partner can co-write |
| **The Samadhi Sala porch** | calm, no voice (§170.3) | for the bridge-like, quiet songs |
| **The radio booth** (the Letter House) | where songs are sent to the radio | Mo, the radio host role (one name per character: check before naming a DJ) |

The Song Book shows a **progress ribbon** (seed → lines → melody → vibe → chorus → on air), so the
song always feels a step closer, and **"do it later"** is always there: lessons never wait on it.

### Radio Sanuk (คลื่นสนุก, draft name)

- **What plays:** the town song, NPC songs, and **players' songs** (with their permission).
- **Safe by design:** a song is **data** (word tiles + notes + a vibe id), not a recording. Songs made
  only from word tiles can play on the radio at once. Free-typed lines need a check first
  (word filter, then a report button).
- **Moments:** your debut is announced in the town (*"Next up: a new song from @you!"*), your duet
  partner gets a notification, and listeners can give 🌸 (a bloom, not a like count).
- **Where:** every radio in the world (the café, songthaews, the night train, your room).

---

## 4. How the engine works

**Today:** Phaser 3.90 for the town, DOM panels for the Song Book and cards, Web Audio synthesis for
music and sound (`client/src/sound.ts`), recorded voices (`speech.ts`), speech scoring (`listen.ts`),
WebRTC voice chat (`voice.ts`), a Cloudflare Worker with Durable Objects (World, Saves).

**New parts (all free-tier friendly):**

| Part | What it does | Where |
|---|---|---|
| **Sampler** | Plays short instrument samples (khim, piano, guitar, ching: ~20 notes each, `.ogg`) at any pitch | `client/src/sampler.ts` |
| **Word-tune engine** | Turns any line into its bubble tune: Thai tones → pitch, English stress → rhythm (the songwriting skills' rules in TypeScript) | `client/src/tunes.ts` |
| **Vibe engine** | Loops 4–5 stems per vibe on the bar, adds or removes layers (the blooming music, §170.1) | `client/src/vibes.ts` |
| **Melody helper** | For a player's line, makes 3 melodies that fit the tones and stress (`tone_fit` rules), in the vibe's key | `client/src/melody.ts` |
| **Song format** | `{title, vibe, tempo, key, sections: [{lines: [{tiles, text, notes}]}]}`, 1–3 KB | `shared/song.ts` |
| **Song Studio UI** | Fill-in frames, word tiles from your Song Book, the 3 melodies, the vibe picker, preview | DOM panel, like the Song Book |
| **Saving** | Your songs in your save (the existing **Saves** Durable Object) | `server/` |
| **Radio** | A **Radio** Durable Object holds the play queue; every listener's browser plays the song itself | `server/` |

**Free to run (CLAUDE.md §3):** songs are tiny data and every browser plays them itself, so the radio
sends a few kilobytes, not audio. 1,000 song plays a day ≈ 1,000 small requests + ~3 MB: far inside
the free plan. Samples and stems are static files on GitHub Pages.

---

## 5. Every sound the game needs

✅ have · 🔧 partly · ⬜ to make. "Synth" = made live by the code, no file.

### Music
| Sound | Status | Made with |
|---|---|---|
| Town background (pentatonic, endless) | ✅ synth | `sound.ts` |
| Place themes × time of day (dawn, day, evening, night) with blooming layers | ⬜ | owner in FL Studio, as stems (music-production) |
| Grey-place versions (one quiet layer) | ⬜ | the same stems, fewer layers |
| **The town song** instrumental + the chorus motif | 🔧 first theme (`music/town-in-tune`) | FL Studio |
| The town song **sung** by Fon and Tom | ⬜ | singers (owner, friends) or a sung voice later; until then the khim plays the melody |
| **Vibe stems** for the Studio (6 vibes × 4–5 loops) | ⬜ | FL Studio, the most important music job |
| Radio jingle, chapter themes, the Duet swell | ⬜ | FL Studio |
| Samadhi Sala: bell, soft drone | ⬜ | FL Studio + a real bell recording |
| Muay Thai Village (rounds, wai kru) | ✅ files | `public/music/muay` |

### Tunes and voices
| Sound | Status | Made with |
|---|---|---|
| **Speech-bubble tunes** for unknown words (♪ ♫) | ⬜ | **word-tune engine**: made from the line itself, no recording, one instrument per character (Tukkae: ranat, Kwan/Lily: flute, Khun Thong: a little bell…) |
| The "decode" sparkle when a tune turns into words | ⬜ | synth |
| NPC spoken lines, phrase cards | ✅ 2,100+ files, re-voicing paused (B-314) | ElevenLabs, all at once when the script is final |
| ♪ Lesson lines (Learn with songs) | ⬜ | the sampler plays them; sung voices later |
| Your song's lines | ⬜ | sampler + karaoke; optional: record your own voice (stays on your device) |

### Sound effects
| Sound | Status |
|---|---|
| Footsteps by surface, door, blip, pop, chime, coin, fanfare, chess, water | ✅ synth |
| Birds, crickets (night) | ✅ synth |
| Word tile placed (plays its note), line blooms, page turn, pen scratch, stamp (the ticket) | ⬜ synth |
| Lantern found, lesson done, chapter done, map opens, departures board flip | 🔧 some exist (chime, fanfare); the flip-board clack ⬜ |
| Mic on/off chime, someone near (§169) | ⬜ synth |
| Radio switch-on, "on air" | ⬜ |

### Places (ambience)
| Sound | Status |
|---|---|
| **The owner's garden** (insects, birds, bamboo, hose water, far city): the Botanica base | ⬜ record on a phone, dawn and noon |
| Market chatter, the night train, songthaew, rain, temple, café, beach waves | ⬜ record or synth; rain and waves can be synth |
| Night hush (§169), Samadhi Sala silence | ⬜ |

---

## 6. What isn't possible yet, and what the game does instead

| Not yet (cost or law) | For now, the game gives | Later |
|---|---|---|
| AI singing voices for Fon, Tom and players | **The khim plays the melody, karaoke text on screen**; the owner or friends sing the town song | A sung voice when the budget allows |
| Players humming a melody in (pitch detection) | **Pick 1 of 3 tone-safe melodies** | Hum-to-melody in the browser (free, no server) |
| Free-typed lyrics on the public radio | **Word tiles + frames** go on air at once; typed lines stay private or with friends | A review queue and better filters |
| Real instrument samples (a real khim) | FLEX / Sytrus plucks, the free packs (music-production → plugins) | Record a real khim, or Soniccouture Kim |
| Every place's music | The current pentatonic synth + the first theme | One place theme per chapter |

**Mock-ups for the owner:** the Studio screen mock-up shown in the chat (2026-12-19). The Studio panel
gets build steps B-343 to B-350.
