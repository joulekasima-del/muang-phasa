# Muang Phasa — future ideas

Ideas collected for later. Nothing here is built yet.

## 1. Farming, cooking and a coin economy ("learn by effort")

**The vision:** players grow and harvest food, cook Thai dishes, and sell them at the market to earn coins. Coins pay for language classes. A learner who can't afford a class right away can still earn one through effort and play, so learning is open to everyone.

### Places to add
- **Kitchen garden** (สวนครัว): chilli, basil, lemongrass, kaffir lime, morning glory, garlic, shallots.
- **Fruit garden** (สวนผลไม้): mango, banana, coconut, papaya, rambutan, mangosteen, durian.
- **Rice field** (นาข้าว): plant seedlings, grow, harvest and mill. This could be seasonal or a group activity.
- **Market** (ตลาด): next to the Floating Market Canal, with stalls players can rent and run.

### Core loop
1. **Plant** → water → wait (real time, like the 40-minute day cycle) → **harvest**.
2. **Cook** recipes from what you harvest, at a kitchen (Auntie Noi and Chef Ken could teach recipes). For example:
   - som tam (ส้มตำ)
   - pad kra pao (ผัดกะเพรา)
   - mango sticky rice (ข้าวเหนียวมะม่วง)
   - tom yum (ต้มยำ)
   - Thai iced tea (ชาเย็น)
3. **Sell** dishes or produce, either to NPCs or to other players at your own market stall, and **collect coins**.
4. **Spend** coins on classes, and later maybe on clothes, house decorations and seeds.

### Language learning built in
- Every seed, tool, ingredient and dish has its name in Thai and English, with a recording, like the current phrases.
- Recipes are written in the language you're learning. Following one is reading practice.
- Selling at a stall means talking to buyers: greetings, prices, bargaining. The existing canal and Auntie Lamai phrases fit here.
- Quests such as: "Harvest 5 chillies", "Cook som tam", "Sell a dish using a full sentence".
- Help another player (water their plants, teach them a word) and you both earn coins.

### Player-run vendors
- Players can set up their own stall (food, drinks, crafts), choose a name and sign, and set prices.
- Stalls could work while the owner is offline (an NPC helper sells for them), or only live.

### Coins and classes
- Coins earned by effort can pay for a class with a Thai or English teacher (ties into the Study Room / teacher booking idea).
- Needs thought:
  - how teachers are paid (real money vs. coins topped up by sponsors or the platform)
  - limits so coins can't be farmed by bots
  - balancing how long it takes to earn a class
- Needs Google login + a database (Supabase free plan) so coins, crops and items are saved per player and can't be cheated client-side. The server must own all coin changes.

### Story and vibe
- Muang Phasa should have its own story and lore, not only places. For example:
  - why the Spirit Tree understands every language
  - who built the Lantern Houses
  - the floating market's history
- Recurring characters (Khun Thong, Auntie Noi, Chef Ken, Auntie Lamai, Uncle Som) with small story arcs and seasonal festivals, such as Songkran water fights and Loy Krathong lanterns on the canal.

## 2. World map

- A **map screen** (button in the top bar, or key `M`/`Tab`) that shows the whole town: every area, the Lantern Houses, the market and farms.
- **"You are here"** marker for the player, and optionally friends or other players.
- Tap a place to see its name in both languages, and maybe "walk there" or a fast-travel point.
- Useful on mobile, where the screen shows only a small part of the town.
- Can be drawn from the same tile map the game already uses (a scaled-down render), so it stays correct as the world grows.

## Already planned elsewhere

- **Google login** with progress saved across devices.
- **Teacher classroom booking** in the Study Room (rent rooms for online classes).
- **Reporting and moderation tools** for a growing community.
