# Sanuk Lands · what the game is, and what it covers

*An analysis of the game as it stands (9 December 2026), to decide what the psychological
research should look at. Read from the code in `client/src/`, `docs/two-gates-scripts.md`
and `docs/teaching-research.md`.*

## In one sentence

**Sanuk Lands is a free, online, two-language pixel RPG where English speakers learning Thai
and Thai speakers learning English can only move forward by helping each other.**

It is three things at once, and the research has to cover all three:

1. **A story game:** Phaya Naga split the town over language mistakes; you put it back together.
2. **A language course:** Pre-A1 to C2, in levels, with twin lessons for each direction.
3. **A social world:** real people from two cultures meet, talk by voice, and teach each other.

---

## 1. The story layer

| What | How it works now |
|---|---|
| **Premise** | Phaya Naga, a grumpy grammar-loving river naga, heard one mistake too many and split Sanuk Lands into the **English Gate** and the **Thai Gate**. |
| **Your role** | A new arrival on the Sky Ferry. You reconnect the town place by place, with a partner from the other gate. |
| **Guide** | **Khun Thong**, the old myna bird. He's the only one who speaks both languages, and he always speaks yours. |
| **Villain's arc** | Phaya Naga hates mistakes at first. By the end he learns that "wrong is how right begins". The game's whole message is in his arc. |
| **Tone** | Thai humour and daily life: ghost aunties, the 7-Eleven dog asleep across the door, a monkey, street food, tuk-tuks, 555. |
| **Pictures** | Every story line has an animated pixel scene behind it, and the text types itself out. |
| **Progress you can see** | The **Merge Map**: each place joins back together, with both its names, when a level is finished. |

**Built:** the arrival, the opening, Level 0 (four missions + trial) and Level 1 (two missions + a ★ side mission + trial).
That's 267 story lines and 62 phrases you say yourself (31 per gate).
**Planned:** Level 1's other missions (1.2–1.4) and Levels 2–4, up to the Grammar Opera.

## 2. The language layer

| Area | What the game covers | Where |
|---|---|---|
| **Levels** | Pre-A1 → C2 (CEFR), one town area per level | Script Part A §4 |
| **Phrases (the core)** | Greetings, thanks and sorry, numbers, name and country, ordering food, spice level | The story missions |
| **Vocabulary** | 115 town words (things you can see and tap), plus shop items, vendors' goods, vegetables, fish, road signs | Word Book, vendors, solo games |
| **Politeness and social register** | ครับ / ค่ะ and ผม / ฉัน follow your chosen voice; wai; *mâi bpen rai* | Throughout |
| **Pronunciation** | Recorded voices for every sentence (Gemini TTS), plus 🎤 speech scoring | `speech.ts`, `listen.ts` |
| **Tones** | Taught through jokes (สวย/ซวย) and a "Sound Garden" mission | 0.2 missions |
| **Reading** | Karaoke first, Thai script second (English Gate); English with Thai karaoke (Thai Gate) | `thai.ts` |
| **Grammar** | Light and in context: classifiers, a/an, plural -s, past tense (แล้ว vs went/ate) | Levels 1–2 plan |
| **Culture** | Food, markets, the 7-Eleven, temples, ghosts, Muay Thai, Loy Krathong (as decoration) | Everywhere |

**How a lesson works today:**
1. You hear the phrase in the story.
2. You pick it from three choices.
3. A wrong choice gets a funny reaction, then the right way, then you try again.
4. At the end you see "What you learned", where you can hear each phrase and say it.

**Not built yet:** the planned "4-beat step" (hear → recognise → say → use) from the teaching research. Also missing: spaced review of the story phrases.

## 3. The social layer

| Area | What it does |
|---|---|
| **Buddy Lantern and Buddy Board** | Find a player who speaks the language you're learning. ⭐ marks your best match: the other gate, the same level. |
| **High five** | Two players meet in person in the world, and both press it within 3 seconds. |
| **Buddy Trials** (new) | You can't open the next level alone. In each round, the player who knows the answer has to teach it, and the player who's learning has to say it. |
| **Teach Stars** | Rewards for teaching, not only for learning. |
| **Proximity voice chat** | You hear the people near you (WebRTC, peer-to-peer). |
| **Shared spaces** | Cinema (watch videos together), Karaoke Hall, Board Game Sala, Chess Pavilion |
| **Study Center** | Real teachers rent classrooms and teach paid classes or 1:1. |
| **Safety** | Mute and block players |

## 4. The play and motivation layer

| System | What it rewards |
|---|---|
| Coins 🪙, XP and levels, daily streak 🔥 | Any practice at all |
| 12 daily quests from Khun Thong | Coming back every day |
| Word Book and district unlocking | Collecting words opens new places |
| Shop (17 items), wardrobe, pets | Looks only; every item name is a word |
| Mai Pen Rai Badge | Getting it right after a mistake |
| Solo games | Arcade (Word Pop, Tuk-tuk Dash), Road Trip, Harvest, Fishing, Photo spots, Muay Thai drills |
| Lost travellers | Surprise word quizzes around town |

## 5. The experience layer

- **First visit:** title screen → Sky Ferry → arrival hall → check-in. You pick your lane, fill in a passport, make your character and get an entry stamp.
- **Style:** a storybook pixel-art town, with original "phin reggae" music made in code.
- **Access:** works on phone and desktop, with keyboard support. Thai text always gets room for its stacked marks.
- **Cost:** everything runs on free tiers.

---

## 6. What the analysis shows

**Strengths to keep:**
- **The core idea is unusual and strong.** The two learner groups are each other's teachers, so the social bond *is* the lesson.
- **The story carries the message.** Mistakes are funny, the villain learns to love mistakes, and no one is ever punished.
- **The two gates get equal care:** twin missions and the same rewards.

**Risks and tensions the research should test:**

1. **Uneven numbers of players.** There may be many more Thai speakers learning English than English speakers learning Thai. If trials need one of each, the bigger group will often wait. (Khun Thong standing in after 10 minutes is a patch, not a fix.)
2. **Fear of speaking.** Voice chat with strangers is the scariest part of learning a language, and many Thai learners worry about losing face over English mistakes.
3. **Too many side systems.** Arcade, cinema, karaoke, chess, board games, fishing, the Study Center and daily quests grew before the Two Gates story existed. Many teach single words and don't connect to the story. A new player may not know what the game is *for*.
4. **Rewards that pull attention away.** Coins, XP, streaks and quests can turn learning into chasing points, and a broken streak can make people quit.
5. **Lessons are mostly recognition.** Picking one of three is easy. Remembering a phrase days later and saying it out loud is the real goal.
6. **Strangers online, possibly young players.** Who the game is for (age) changes the safety design.
7. **Two cultures, one tone of humour.** Thai jokes (ghosts, 555, aunties) need to land for English speakers, and English jokes for Thai speakers.

---

## 7. The psychological research to do

Each topic lists what we need to find out for Sanuk Lands. Topics 1–6 matter most.

| # | Topic | What we want to know |
|---|---|---|
| 1 | **Motivation** (Self-Determination Theory: autonomy, competence, relatedness) | Which parts of the game feed real motivation, and which only feed points? |
| 2 | **Foreign language anxiety and willingness to speak** (Horwitz, MacIntyre) | How do we get shy players to speak to a stranger? What should come first: 🔊, text, or voice? |
| 3 | **Cooperative learning and information gaps** (jigsaw classroom, social interdependence) | What makes two-person tasks work, and what makes one player carry the other? |
| 4 | **Learning by teaching** (the protégé effect, peer tutoring, tandem learning) | Does teaching your own language help *you* learn? How should Teach Stars work? |
| 5 | **Memory** (retrieval practice, spacing, testing effect) | How and when should story phrases come back so they stick? |
| 6 | **Mistakes and feedback** (growth mindset, error-friendly learning, humour) | Do funny wrong answers help, or do they distract? Which kind of feedback works best? |
| 7 | **Gamification** (rewards and the overjustification effect, streaks, badges) | Which rewards to keep, change or remove. How streaks can avoid causing guilt. |
| 8 | **Story and immersion** (narrative transportation, flow) | How a story helps memory. Pacing, and how long a mission should be. |
| 9 | **Cognitive load and multimedia learning** (Mayer, dual coding) | How much text, sound and pictures fit on one screen. Karaoke vs script. |
| 10 | **Culture** (Thai *kreng jai*, face, *sanuk*; the contact hypothesis; humour across cultures) | How Thai and Western players feel about mistakes, correcting each other and jokes. What makes contact between groups friendly. |
| 11 | **Tones and pronunciation for adult learners** | How tone-deaf (non-tonal) learners best learn to hear and say Thai tones. |
| 12 | **The first session and coming back** (onboarding, habits) | What a new player must feel in the first 10 minutes to return tomorrow. |
| 13 | **Player types and audience** (age, goals, Bartle and other player models) | Who the game is really for, and what each group wants. |
| 14 | **Safety and wellbeing online** | Talking with strangers, younger players, harassment, and staying kind. |

**What the research should end with:**
- design principles for Sanuk Lands, each backed by evidence;
- a list of changes to the current game: keep, change or remove;
- how to measure whether it works (for example, whether players remember phrases a week later, and whether they come back).
