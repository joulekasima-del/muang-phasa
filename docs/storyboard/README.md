# Story Board and Gamify Board

The board shows every section of Sanuk Lands as numbered panels, so you can point at any
moment and say what to change.

**Open it:** http://127.0.0.1:5173/storyboard.html (the dev server has to be running; ask
Claude to start it). It's a dev page only, and it never goes to the live site.

The board reads the game's own script and draws the game's own pictures. When the game
changes, the board changes with it, and it never drifts from what players see.

## What's on it

| Part | Shows |
|---|---|
| **Gate switch** | 🇬🇧 English Gate (English speakers learning Thai) or 🇹🇭 Thai Gate (Thai speakers learning English) |
| **Section tabs** | 1 Arrival · 2 The Opening · 3 Level 0 · 4 Level 1 · 5 Level 2 · 6 Level 3 · 7 Level 4 · 8 The Ending |
| **🎬 Story board** | What the player sees and hears, panel by panel: the picture, who speaks, every line |
| **🎮 Gamify board** | What the player does, learns and wins in each mission: phrases, challenges, funny wrong answers, rewards, buddy play |
| **★ Gamify · whole game** | The systems around the story: coins, streak, quests, hunts, trials, review, shop, solo games… |

Panel labels:

- 💬 Story
- 🎯 You choose
- 🐉 Level opens
- ⛏ Treasure dig
- 📜 Recap
- 🤝 Buddy Trial
- ⚠️ Not played: the line is in the script, but the game skips it

## IDs

| Looks like | Means |
|---|---|
| `A-07` | Arrival, panel 7 (both gates) |
| `E0.1-03` | **E**nglish Gate, mission **0.1**, panel **03** (`T…` = Thai Gate) |
| `EOP-02` · `EB0-04` · `E1★-01` · `EEND-01` | Opening · Buddy Trial of Level 0 · ★ side mission · Ending |
| `E0.1` | The whole mission |
| `G-E0.1` · `G-L0` | Gamify card of a mission · of a whole level |
| `G-COIN`, `G-STREAK`… | A system on the whole-game board |
| `W09` (small grey) | One script line (full id `E-W09`) |

## How to ask for changes

**Option A, on the board:**

1. Press ✏️ **Add a note** on any panel, mission or card, and write what you want.
2. When a section is done, press **📋 Copy notes for Claude** and paste it into the chat.

**Option B, in the chat:** type the requests yourself, one per line:

```
E0.1-03 change: Pa Jit should laugh, not sigh
E0.1 add after E0.1-05: Khao Tom the dog steals the roti
E0.2-04 remove
E0.1-02 line W05 say: "new wording here"
G-E0.1: make the player say it with 🎤, not only pick it
G-STREAK: remove the streak
A-07: make picking the gate feel like a big moment
```

Words that help: **change**, **add after / before**, **remove**, **move to**, **line … say:**,
**make it funnier / shorter / scarier**. A plain idea works too, like "this part is boring" or
"I don't get why Thong is here". Claude will suggest how to fix it.

## What Claude does with a request

1. Reads back what it understood, if anything is unclear.
2. Changes the game: the script (`client/src/gatescript.json` via `scripts/gates_script.py`,
   from `docs/two-gates-scripts.md`), the pictures (`gatescenes.ts`) or the rules (`gatesdata.ts`, `ui.ts`…).
3. Keeps both gates fair: a change to one gate is offered for its twin too.
4. Logs it in [changes.md](changes.md) with the ID, what changed, and what's left (new voice lines, for example).
5. Re-voices changed lines (ElevenLabs, sparingly) only when you say so.

After that, the board shows the new version. Clear your notes once they're done.

## Rules that still apply

- Thai text needs room: line height at least 1.8 ([thai-text.md](../thai-text.md)).
- English Gate shows karaoke first, Thai script second.
- Everything stays free.

## The Asset Library

http://127.0.0.1:5173/assets.html (dev only, linked from the board's header).

- **Redrawn**: every object drawn with the four-step process, side by side: 1 · Rough shape,
  2 · Outline, 3 · Shading, 4 · Polish, and how it looks in the game. Note an object (`barrel`)
  or one step of it (`barrel/shading`).
- **Still to redraw**: every other sprite as it is now, grouped by place. They are redrawn in
  batches, in story order.
- How an object is drawn: a grid of letters in `client/src/assetdefs.ts`, one letter per
  material (wood, iron, leaf…); `client/src/assetkit.ts` turns it into the four steps.
