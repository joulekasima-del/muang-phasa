# Your own journey · เส้นทางของคุณเอง (options, 2026-12-15)

**Status:** options to choose from. Nothing is built from this yet. It goes with
`docs/curriculum.md` (what we teach); this page is about **how each player learns it**.

What the owner asked for (2026-12-15):

> We'll walk through the lessons from the beginning again. Players should be able to start
> at different levels of knowledge. How do language schools teach their students? Players
> should choose their style of learning, and each player gets their own journey and their
> own lessons while they walk around the town. The buddy system has to change; show me
> the options.

---

## 1. How language schools teach

Almost every school does the same five things, whatever its method.

| What they do | How | What it means for us |
|---|---|---|
| **1. Placement** | A short test on day one, plus "what do you already know?". Nobody who can already chat starts at "hello". | Ask, then a short test, and let anyone skip a lesson by passing its check. |
| **2. Levels with can-do goals** | CEFR Pre-A1 → C2, each with "I can…" lines (Cambridge, British Council). | Our Levels 0–4, with "I can…" on each lesson. |
| **3. A syllabus** | Units in a fixed order, each building on the last (Thai Talk Breaks, Walen, Duke). | The ladder in `docs/curriculum.md`. |
| **4. A lesson shape** | Warm-up review → new language → practice → use it → review. | The lesson card and "do it in the town". |
| **5. Practice outside class** | Homework, spaced review, conversation clubs. | The review deck, the buddy, the town. |

**The three common lesson shapes** (British Council teacher training: [Bewick 2021 slides](https://www.britishcouncil.cn/sites/default/files/0928presentation_slides.pdf); [Cambridge TKT, PPP vs TBL](https://cambridge.org/core/books/tkt-course-training-activities/ppp-vs-tbl/143796EAD5160E75B3799DA7C6BE2212)):

| Shape | Order | Good for |
|---|---|---|
| **PPP** (Present, Practise, Produce) | Teach it → controlled practice → free use | Beginners. Clear and safe. Thai Talk Breaks is this shape. |
| **TTT** (Test, Teach, Test) | Try it first → learn what you missed → try again | People who already know some. They don't sit through what they know. |
| **TBL** (Task-Based) | Do a real task → hear how a native did it → learn the language → practise | Confident players. Feels like a game, not a class. |

[TeachingEnglish](https://www.teachingenglish.org.uk/comment/18480) notes that many teachers mix them: PPP for structure and accuracy, tasks for fluency.

**How some well-known schools are built** (more in `docs/teaching-research.md` §2):

| School / method | How it works |
|---|---|
| **AUA Bangkok** | Listening first: lots of input before speaking. |
| **Pimsleur** | Audio only: you're asked to say it *before* you hear it, and it comes back on growing gaps. |
| **Berlitz / Duke** | Speak from the first lesson. The script comes later. |
| **Walen** | Reading and drills, with clear grammar. |
| **Wall Street English** | Blended ([their method](https://www.wallstreetenglish.com/english-classes)): self-study lessons any time → a small class of about 4 students at the same level → a "Social Club" of workshops and parties. |
| **Thai Talk Breaks** | One situation per lesson, the lesson card, quick check, game, spaced warm-up. |

**Wall Street English is the closest to our game:**
- their self-study → your own lessons in town
- their small class → a buddy session
- their Social Club → town events and the Water Jar

## 2. Starting at your own level

**Recommended: all three of these, in this order.**

1. **Ask (10 seconds).** At check-in:
   - 🌱 "I'm new"
   - 🙂 "I know a few words"
   - 💬 "I can have a simple chat"
   - 📖 "I can read and talk"
2. **Short test, only if they didn't pick 🌱.** We already have one (`client/src/placement.ts`, 12 questions). It changes in two ways:
   - **adaptive:** it stops early when it finds your level
   - **listening as well as reading:** you hear the phrase, not only read it
3. **Test out of any lesson, any time.** Every lesson starts with "Already know this? Try the check":
   - Pass the quick check and the game, and the lesson counts as done. Its words still go into your review deck.
   - Nobody is ever stuck in a lesson they don't need, even if the test placed them too low.

Your journey map then shows what's done (✅), what's open now, and what's next.

## 3. Choosing how you learn

**What the research says (said plainly):**
- "Learning styles" (visual / auditory / kinesthetic) is a myth when it means "match the lesson to your style and you'll learn more".
- Big reviews found no good evidence for that ([Pashler et al. 2008](https://pubmed.ncbi.nlm.nih.gov/26162104/), and later reviews).
- But **choosing** how you learn does help. It makes you feel in charge (autonomy), so you keep coming back. And people really do have different goals and time.

So we don't test your "type". We let you **choose a way**, change it any time, and every way
still covers hearing, saying, reading and using.

### 3.1 Your way (pick one, switch any time)

> **Thai players (2026-12-17):** the main way is Story + table, and their other ways are in
> `docs/open-town-vision.md` §118.

All five ways teach the **same lesson and the same words**. Only the order and the weight change.

| Way | Like | The order in a lesson |
|---|---|---|
| 📜 **Story** (default) | Thai Talk Breaks + the town | Meet the person → lesson card → hear it 3× → quick check → do it in town → "How it works" |
| 🎧 **Listen first** | AUA, Pimsleur | Hear it many times with pictures → recognise it → say it before you hear it → the card at the end |
| 🗣️ **Speak first** | Berlitz, Duke | Every new line is said aloud (⭐). The speaking challenge comes first, then the card. |
| 📖 **Rules first** | Walen, a grammar book | "How it works" first: the pattern, a table, 3 examples. Then build sentences with tiles. Thai script switched on. |
| 🎮 **Try first** | TTT and TBL | The task in town straight away. If you get stuck, the lesson opens to help you. Then try again. |

### 3.2 Three more choices (at check-in, changeable in your room)

- **Why you're learning:**
  - travel
  - partner or family
  - work
  - school or exams
  - just for fun

  This changes the examples, the bonus phrases and which lessons are suggested first. Thai Talk Breaks asks the same question.
- **Time a day:**
  - 5 minutes: one lesson
  - 15 minutes: a lesson + review + a game
  - 30 minutes: free

  The daily goal follows it, and there's no punishment for a missed day.
- **Script:**
  - English Gate (English speakers learning Thai): karaoke only, or karaoke + Thai letters.
  - Thai Gate (Thai speakers learning English): Thai-letter karaoke under the English, or English only.

## 4. Your own lessons while you walk

Today the story is one line: mission 1, then 2, then 3. Instead:

1. **A lesson map, not a line.** Each lesson lists what it builds on (`docs/curriculum.md`). When those are done, it **opens**. Usually 2–3 lessons are open at once, and you choose.
2. **Lessons live in places.** Each open lesson is a person standing somewhere in town, with a ❗ over them and on the map:
   - Numbers: the coconut palms by the dock
   - Money: the market
   - Directions: the tuk-tuk stand
   - Time: the clock tower

   You walk there whenever you like, in any order the map allows.
3. **Your journey card** (top of the screen, and in your room):
   - where you are
   - the lessons open now
   - what you've done
   - the words due for review today
4. **The story follows you.** Big story moments (Phaya Naga, the bridge, the jungle, the island) happen when you finish a level's lessons, whatever order you took them in. Two players in the same town can be on different lessons and different chapters.
5. **Pocket lessons.** In a hurry? Do the review or the next lesson from your journey card anywhere. The "do it in town" part waits for you at the place.

## 5. The buddy system: options

**How it works today:**
- **Finding a buddy:** you light a Buddy Lantern, find someone on the Buddy Board and both high-five, which starts a Word Swap. A buddy from the other gate can see your mission (built today).
- **Trials lock levels:** each level ends with a **Buddy Trial**, and the next level won't open without a buddy from the other gate. Khun Thong stands in after 10 minutes.

**What's wrong with it:**
- You can't move on unless someone from the other side is online **at the same moment**, on about your level.
- With few players, or more on one side than the other, people wait or give up (`docs/reports/Sanuk Lands learning psychology.md`: "The uneven queue needs more than a 10-minute wait").
- High-five matching with strangers is a lot to ask in your first hour.

**Seven options. They can be mixed.**

| | Option | How it plays | Good | Not so good |
|---|---|---|---|---|
| **A** | **Locked trials** (today) | You need a buddy from the other gate to open the next level | Forces real contact, the heart of Two Gates | Blocks you when nobody's online; feels like a wall |
| **B** | **Bonus, never a lock** | Everything can be done alone. Doing it with a buddy gives more: ⭐ Teach Stars, drops in the Water Jar, special rewards, a bonus scene | Nobody is ever stuck | Some people never try a buddy |
| **C** | **Drop-in help** | Anyone near you from the other gate sees your current lesson card **in their language**, with a 🙋 *Help* button. One tap: they say your phrase for you, or check yours. 1–2 minutes, no commitment | Light, kind, happens while walking; teaching helps the teacher too | Needs people in the same place at the same time |
| **D** | **Voice mailbox** (not live) | Record your phrase at the Spirit Tree or from your journey card. A native player from the other gate listens later and answers ✅ / 🔁 with their own recording. You get it next time you play | Works across time zones; no live pressure (easier for shy players) | Slower; needs moderation of recordings |
| **E** | **Steady tandem partner** | Opt in to be matched with one partner (level, goal, time of day). You see each other's journey, leave messages, meet in town, and do trials together | Real friendship; the best-evidenced form of tandem learning | Needs care for safety and for when a partner drops out |
| **F** | **Town meet-ups** (like a Social Club) | Set times (e.g. Saturday 8 pm Bangkok) where both gates gather: a trial night, karaoke, a group lesson with a Study Center teacher | Many people at once, so matching is easy; feels like a community (Aquarius) | Only at fixed times |
| **G** | **Khun Thong** (AI-free stand-in) | He plays the other side when nobody's there | Always available | Not a person, so no Teach Stars |

### 5.1 Three ways to put them together

| Mix | What it is | Who it suits |
|---|---|---|
| **1 · Gentle (recommended)** | **B + C + D + G**, with **E** and **F** as opt-ins | A game with few players now, room to grow. The buddy is always worth it, never a wall. |
| **2 · Two Gates, strict** | **A** for the level trials, with **D**, **F** and **G** to soften the wait | Keeps the "you can't cross alone" story rule, but you may wait for a meet-up night. |
| **3 · Partner first** | **E** at the centre: everyone is offered a steady partner at check-in, plus **C** and **G** | Feels like a real tandem course. Needs enough players on both sides. |

**With Mix 1, the story still works.** Phaya Naga's line changes from "you can't pass alone" to
"you *can* pass alone, but the bridge only shines when two gates cross it together". A level
crossed with a buddy gets the golden bridge span and a scene. One crossed alone gets the plain span.

**Safety, whatever we choose:** meeting players stays adults-only (18+) for now. Blocking and
reporting stay as they are. A voice mailbox needs a report button on every recording.

## 6. Decisions for the owner

1. **Starting level:** ask + short adaptive test + test out of any lesson. OK?
2. **Ways to learn:** the five ways (Story, Listen first, Speak first, Rules first, Try first) plus goal, time and script. Too many? Too few?
3. **The lesson map:** 2–3 lessons open at once, living in places, story moments at the end of each level. OK?
4. **Buddy system:** Mix 1, 2 or 3, or your own mix of A–G.
5. **Walking through the lessons together:** we start at lesson 0.0 "How this language works" and go one lesson at a time; for each I show you both gates side by side.
