# Sanuk Lands · สนุกแลนด์

A cozy top-down pixel RPG world for **Thai ⇄ English language exchange**.
The first town is **Muang Phasa (เมืองภาษา)**; more lands can be added later.
Walk around, talk with people near you by voice, sit at tables for private chats,
and learn with **Khun Thong (ขุนทอง)**, a hill myna who helps you along the way.

โลกพิกเซลแสนสนุกสำหรับแลกเปลี่ยนภาษาไทย ⇄ อังกฤษ เดินเล่น คุยกับคนที่อยู่ใกล้ๆ
นั่งโต๊ะคุยแบบส่วนตัว และเรียนไปกับ "ขุนทอง" นกขุนทองผู้ช่วยฝึกภาษา

## What's in the prototype (phase 1)

- **Onboarding**: choose your language (Thai speakers learn English, English speakers learn Thai), level, goal, country, and make your character.
- **The town**: Spirit Tree Plaza, Lotus Temple Garden, Afternoon Tea Sala, Night Ramen Stall, Chess Pavilion (5 tables), Floating Market Canal.
- **Proximity voice**: turn on voice and anyone within your circle can hear you, getting quieter with distance. Mute, push-to-talk, and "silence everyone" options.
- **Private tables**: sit down and only people at your table can hear you.
- **Khun Thong, the guide**:
  - greets you in each area with useful phrases (🔊 listen, ☆ save)
  - bilingual signs around town
  - practice conversations with Auntie Noi (tea) and Chef Ken (ramen)
  - culture tips from Uncle Som the gardener
  - conversation cards + "half-half" timer (10 min Thai / 10 min English) at tables
  - word notebook and daily quests with stars
  - phrases in 3 levels (🌱 🌿 🌳), sorted for your level (changeable in Settings)
  - a "Today" page: word of the day, tip of the day, and flashcard review with spaced repetition
  - bargaining practice with Auntie Lamai, the mango seller at the canal
- **Chess Pavilion** (phase 2): real chess at all 5 tables. Sit on the left to play White, on the right to play Black. The server checks every move and saves games; anyone standing by a table can **Watch**.
- **Lantern Houses** (north street): four rooms for up to 8 people each: Lantern Library, Karaoke Room, Cushion Lounge and Study Room. Everyone inside a room hears everyone inside it; nobody outside can. Door labels show how many people are inside.
- **Progress:** coins 🪙, XP levels with titles (shown on name tags), a daily streak 🔥 with one free missed day a week, a quest tracker and a level-up celebration. Talking with people earns the most.
- **Market stall** (Nong Fah, Spirit Tree Plaza): spend coins on hats, accessories and pets that follow you; everyone sees them. **Collection book:** phrases you get right in review; a full place earns a 🏅 map stamp.
- **A living town:** a 🌙 Night Market that opens at dusk, the story quest "Auntie Noi's Loy Krathong" over three days, lost travellers asking the way, and a 🙏 thank-you after a conversation.
- **Board Game Sala** (next to the Chess Pavilion): 12 hostable tables. The first person to sit hosts and picks a title, game (Word Match, Charades, Spot the Spy, Snakes & Ladders, Checkers), level and language. Conversation cards and the half-half timer stay at the outdoor tables. A lobby board lists every table with "Go there". Each table is a private voice bubble; the hall itself works like outdoors (hear people near you).
- **Atmosphere**: a shared day–night cycle (one town day = 40 minutes) with sunsets, glowing lanterns and windows, and fireflies; gentle pentatonic background music and sounds (footsteps by ground type, canal water, birds, crickets, effects), all synthesised in the browser, with settings to turn them off.
- **Safety**: tap any player to see their card, then mute them (you stop hearing them) or block them (you can't see or hear each other). Mutes and blocks are remembered per browser and can be undone in Settings.
- **Emotes** (😊 button or keys 1–8): 🙏 wai, 👋, 😂, ❤️, 👍, 🤔, ❓ "Say again?" and 🐢 "Slower, please", shown in the viewer's own language.
- **Town map** (🗺️ button or Tab): the whole town drawn from the real map, bilingual place names, a live "you are here" marker, other players, shopkeepers, and **Go there** to travel to any place or Lantern House.
- **Desktop and mobile**: keyboard (WASD / arrows, E to interact, M mute, G guide, hold V for push-to-talk) or a touch joystick (drag anywhere).

All art is placeholder pixel art drawn in code (`client/src/art.ts`), so it can be swapped for real art later.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:5173>. Open a second browser (or a private window) to be a second player.

> Voice needs a secure page: it works on `localhost` and on the real https site,
> but not when a phone opens your computer's `192.168.x.x` address.

## How it's built (all free)

| Part | Tech | Where it runs |
|---|---|---|
| Game website | Phaser 3 + TypeScript + Vite (`client/`) | GitHub Pages |
| World server (positions, seats, voice handshakes) | Cloudflare Worker + Durable Object (`server/`) | Cloudflare free plan |
| Voice audio | WebRTC peer-to-peer, players connect directly | players' browsers |
| Pronunciation | Browser text-to-speech | players' browsers |
| Shared message types | `shared/protocol.ts` | both |

## Put it online

1. **Push to GitHub** (repo name `muang-phasa`).
2. **Website**: repo **Settings → Pages → Source: GitHub Actions**. Every push to `main` deploys it to `https://<you>.github.io/muang-phasa/`.
3. **Server** (free Cloudflare account, no credit card):
   - Create an API token at dash.cloudflare.com → My Profile → API Tokens → "Edit Cloudflare Workers" template.
   - In the GitHub repo add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
   - Run the **Deploy server** workflow. It prints the server address, `https://muang-phasa-server.<subdomain>.workers.dev`.
   - Add a repo **variable** `SERVER_URL` = `wss://muang-phasa-server.<subdomain>.workers.dev/ws` and re-run **Deploy website**.

## Roadmap

- **Phase 2**: ✅ real chess at the 5 tables (chess.js) · Google login + saved progress (Supabase free plan) · more guide content.
- **Phase 3**: ✅ hangout rooms (Lantern Houses) · ✅ mute / block · teacher classroom rental and booking, friends list, reporting / moderation.
- Real pixel art (asset packs or commissioned), maps in the Tiled editor, ambient music.

## Pronunciation recordings

Every phrase, shopkeeper line, conversation card and sign title has a natural-sounding
recording in `client/public/audio/` (Thai: Niwat, English: Ava, neural voices from the free
Microsoft Edge read-aloud service via [edge-tts](https://github.com/rany2/edge-tts)).
The game plays these; anything without a recording falls back to the browser's own voice
(never an English voice reading Thai).

After adding or changing phrases, record the new ones (existing files are kept):

```bash
python3 -m venv .venv && .venv/bin/pip install edge-tts   # once
npm run audio
```

## Project layout

```
client/src/
  main.ts        start-up
  scene.ts       the town: movement, seats, who-can-hear-whom
  map.ts         town layout (zones, tables, signs, shopkeepers)
  art.ts         placeholder pixel art drawn in code
  voice.ts       peer-to-peer proximity voice
  net.ts         connection to the world server
  ui.ts          buttons, guide, signs, dialogues, table tools, settings, joystick
  onboarding.ts  first-visit flow + character creator
  content.ts     phrases, conversation cards, culture tips, NPC dialogues
  quests.ts      daily quests
server/src/index.ts  world server
shared/protocol.ts   message types
```
