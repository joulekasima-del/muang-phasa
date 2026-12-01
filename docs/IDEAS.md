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

## 2. World map ✅ (built: 🗺️ button / Tab)

- A **map screen** (button in the top bar, or key `M`/`Tab`) that shows the whole town: every area, the Lantern Houses, the market and farms.
- **"You are here"** marker for the player, and optionally friends or other players.
- Tap a place to see its name in both languages, and maybe "walk there" or a fast-travel point.
- Useful on mobile, where the screen shows only a small part of the town.
- Can be drawn from the same tile map the game already uses (a scaled-down render), so it stays correct as the world grows.

## 3. Board Game Sala ✅ (built next to the Chess Pavilion: hosting, lobby board, Word Match, Charades, Spot the Spy, Snakes & Ladders, Checkers; conversation cards and the timer stay at the outdoor tables)

Still to do from this idea: invite-only tables, scheduled game nights, Go / makruk / Ludo / dominoes, more word games, coin rewards.

A **big sala (pavilion) full of tables** for many kinds of games, bigger than the 5-table Chess Pavilion.

### Popular group games to add next (shortlist)
Chosen because they're well loved in groups (many are favourites in Thailand) and they make people *talk*:
1. **Charades / ใบ้คำ (Heads Up style):** one player describes or acts out a word card; the team guesses before the timer runs out. Thailand's favourite party game. Cards come from our phrases, in the language being learned.
2. **Spot the Spy / ใครคือสายลับ (Undercover):** everyone gets the same secret word except one spy, who gets a similar one. Players take turns describing their word, then vote on who the spy is. 4–8 players; great speaking practice.
3. **Draw & Guess / วาดภาพทายคำ:** one person draws a word on a shared canvas while the others guess it out loud or by typing.
4. **Snakes & Ladders / บันไดงู:** a dice classic for 2–4 players. Landing on special squares asks you to say or translate a phrase.
5. **Ludo / ลูโด้:** another very popular dice race for 2–4 players.
6. **Vocabulary Bingo:** a caller reads words in one language, and players mark the matching words on their bingo card in the other language. Works for big groups.
7. **Five in a Row / โอเอ็กซ์ (Gomoku):** simple, quick 2-player strategy game.
8. **Crazy Eights / Old Maid (ไพ่อีแก่):** easy card games for 2–4 players.
9. **Two Truths and a Lie:** say three facts about yourself and the others guess the lie. Needs only a timer and a vote, and is great for getting to know people.
10. **Quiz Night:** questions about Thai and English language and culture, with teams and a scoreboard.

### Games (ideas)
- Classic: chess (already built), checkers, Go, Thai chess (หมากรุกไทย / makruk), Ludo, dominoes.
- Word and language games that fit the language-exchange theme:
  - a Thai–English word-matching game
  - "guess the word" (one player describes, the others guess)
  - a bilingual Scrabble-style game
  - picture flashcard battles
- Party games for groups: quiz night, charades with emotes, story-building in both languages.

### Organising the tables
- **Hosting:** players can "host" a table, then pick a game, set the number of seats, and give the table a title (for example "Beginner Thai word game 🌱", "Chess, slow and friendly").
- **Open or invite-only:** anyone can sit, or only friends and people the host invites.
- **Level and language tags** so people find the right group (🌱 🌿 🌳, Thai / English / both).
- **A board at the entrance** lists every table: game, players, open seats and level, with a "Join" button that walks you there.
- **Scheduled game nights:** a host can post a time ("Friday 8 pm, quiz night") so others can plan to come. This links with the class booking idea.
- **Watching:** other players can watch, like the current Watch mode for chess.
- **Voice:** each table is a private voice bubble (as at the outdoor tables), so many games can run side by side without noise.
- **Rewards:** coins for playing or hosting, which link with the coin economy idea.

### Building it
- **Reusable game rules:** one shared "table + game rules on the server" system (chess already works this way), so each new game only needs its own rules and board.
- **Flexible layout:** the sala could let tables be added or rearranged depending on how many groups are playing.

## 4. Gamification

**Stage 1 ✅ (built): make effort count.**
- Coins 🪙 for quests, conversation minutes, NPC talks, games and reviewing; daily limits so effort counts, not grinding.
- XP levels with titles (Visitor → New Neighbour → Friendly Neighbour → Town Regular → Lantern Keeper); level on the name tag.
- Daily streak 🔥 with one free missed day a week, and a bonus that grows each day.
- Feedback: coin pops and sounds, level-up celebration with confetti, quest tracker under the top bar.
- Saved in the browser for now; moves to the server with Google login before coins can buy classes.

**Stage 2 ✅ (built): something to spend coins on.**
- Nong Fah's market stall in the Spirit Tree Plaza: 6 hats, 5 accessories and 5 pets that follow you (cosmetic, seen by everyone). Every item name is a Thai/English word with audio.
- Phrase collection book (📖 Book tab): a phrase is collected when you get it right in Review; a full place earns a 🏅 stamp on the world map and +50 🪙.
- Still to do from this idea: bird colours, room decorations, more items (festival outfits).

**Stage 3 ✅ (built): a living town.**
- 🌙 Night Market on the main street east of the plaza: covered carts by day; at night Uncle Chai (moo ping) and Pa Jit (banana roti) open with ordering talks, string lights, tables, new phrases and a stamp.
- 📜 Story quest "Auntie Noi's Loy Krathong": 5 steps over 3 days (Noi → Uncle Som → Auntie Lamai → Noi → float the krathong at the canal pier at night), a key word each step, ❗ over whoever has the next step, and an exclusive paper lantern.
- ❓ Lost travellers appear every 6–10 minutes and ask the way in the language you learn.
- 🙏 After 2 minutes of conversation you can thank the other person; both earn coins.
- The world map shows the Night Market, shopkeepers (vendors only at night), the traveller ❓ and the story spot ✨.
- Still to do from this idea: festival days on the real calendar (Songkran, Loy Krathong night, New Year), more story quests.

## Already planned elsewhere

- **Google login** with progress saved across devices.
- **Teacher classroom booking** in the Study Room (rent rooms for online classes).
- **Reporting and moderation tools** for a growing community.
