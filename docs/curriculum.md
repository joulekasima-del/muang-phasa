# What we teach · หลักสูตร (proposal, 2026-12-15)

**Status:** a proposal to talk through. Nothing is built from it yet. Once the owner agrees on
*what* we teach, we rewrite the story around it (part 5).

The owner's request (2026-12-15): reset the story so it happens in the town and follows the
player's own journey. Teach from the foundation up, both languages, complete sets ("numbers
1–10, not two numbers"), with more grammar: how the language is built, how to use it, and how
to start learning it. Use Thai Talk Breaks' way of teaching as the reference.

---

## 1. What we have today, and what's wrong with it

I listed every phrase each mission teaches (from `client/src/gatescript.json`).

| Level | What it teaches now | Problem |
|---|---|---|
| 0 (Pre-A1) | hello, thank you, sorry · 3 tones · **two numbers** (3 and 5 / 3 and 7) · name and country | Numbers are a taste, not a set. No "yes / no / not", no "I don't understand". Name and country are crammed into one mission. |
| 1 (A1) | Full sentences right away: *khǒr khâao-nǐao sǒong hòr gàp náam nùeng khùat* ("two sticky rice and one bottle of water"), prices in the **hundreds**, family, fruit by the kilo | Uses numbers 1–10 that were never taught, then jumps to 100s. Uses classifiers (*jaan, hòr, khùat, lûuk, wǐi*) and never explains what a classifier is. Question words show up one at a time and are never pulled together. |
| 2 (A2) | Directions, time, yesterday, places | Good topics. But past (*láew*), future (*jà*), days of the week and north/south/east/west are never taught as a set. |
| 3–4 (B1–C2) | Feelings, opinions, story order, *if*, idioms, register, humour | These are fine. They are built on a foundation that isn't there. |

**On the Thai Gate (Thai speakers learning English) it's worse**, because English changes its
words and Thai doesn't. Nowhere does the game teach:

- **am / is / are** (the verb "to be"). Thai has no word for it in *"I'm hungry"*.
- **a / an / the**. These are the most common mistake Thai learners make (`docs/teaching-research.md` §4.2).
- **plural -s** (*one coconut, three coconuts*)
- **he / she / it + -s** (*she likes*)
- **do / does** questions and **don't** (*Do you like…? I don't like…*)
- **-ed** for the past, and the common irregular verbs (*went, ate, saw*)
- **the English letters and their sounds**, final sounds (*rice / right*) and R / L

The story is lovely, but **the language is a row of phrases, not a ladder.** A player who
finishes Level 0 can't count to ten, can't say "I don't understand", and (on the Thai Gate)
can't say *"I am…"*.

## 2. What we borrow from Thai Talk Breaks

Thai Talk Breaks (`~/Documents/GitHub/thai-talk-breaks/curriculum/`) is already a tested,
native-reviewed course. Its rules:

1. **One real situation per lesson, one new pattern at a time.** *mâi* (not) → *mâi chôrp*
   (don't like). *dâi mǎi* (can I?) → *khǒr … dâi mǎi* (may I…?).
2. **Teach before you test.** A lesson only uses words already taught. Every lesson has a
   "builds on" list (course-order.md, rule 2).
3. **Complete sets.** Numbers 1–10 is one lesson, all ten, right before prices.
4. **The lesson card.** In this order:
   picture → karaoke → meaning → Thai script → audio → 🧩 word by word → ➕ bonus →
   💬 "you might hear back" → 💡 tip.
5. **"How it works"** after the card. One pattern or culture note, shown with the real words
   the learner just heard (lesson-explanations.md).
6. **A session's rhythm:**
   warm-up review (earlier words come back on growing gaps) → lesson → quick check (3 buttons) →
   game (🎧 *Listen & tap* or 🧩 *Build the sentence*) → wrap-up.
7. **Five tone marks, explained once at the start:** a mid, à low, â falling, á high, ǎ rising.
8. **Warm, funny right and wrong lines:** *gèng mâak!*, "Close, but no sticky rice 🍚". Mistakes are never punished.

**What we keep from Sanuk Lands:**
- The town.
- The people.
- Phaya Naga, who learns to love mistakes.
- Buddies who help each other.
- Speaking with ⭐.

**What we add from Thai Talk Breaks:** the ladder, the lesson card, "How it works", complete
sets, review, and the two games.

**Audio we already have:** Thai Talk Breaks has native recordings of numbers 1–10, hello,
thank you, sorry, ordering and more, in the owner's own voice
(`curriculum/pilot/audio/`, `curriculum/new-audio/drafts/`). Reusing them saves ElevenLabs
credits.

## 3. The rules for the new course

1. **The same lesson in both gates.**
   - Lesson 1.2 is "numbers and money" for the English speaker learning Thai *and* for the Thai speaker learning English.
   - So your buddy is always on the same topic, and is a native speaker of what you're learning. They can help, and you help them back.
   - (This is the Two Gates idea, made exact.)
2. **Lesson zero teaches how to learn,** before any phrase. See 4.1.
3. **Every lesson has a "How it works" note.**
   - One pattern, three examples, compared with your own language.
   - Example: "Thai puts the describing word *after* the thing, *khâao phàt* = rice fried. English puts it *before*: fried rice."
4. **Complete sets:**
   - numbers 0–10, then 11–100
   - days of the week
   - the 4 + 4 directions
   - the Thai clock, all of it
   - the question words, together
   - I / you / he / she / we / they, together
5. **Teach before test, and every lesson says what it builds on.**
6. **Use it in the town.** Every lesson ends with you *doing* something for a real person
   where they stand: count the coconuts that fall, pay at the stall, send the lost tourist the
   right way.
7. **Hear → recognise → say → build → use.** The step-up from the teaching research (§5).
8. **Everything comes back.** The warm-up before each lesson asks 3–8 earlier words, on growing
   gaps (Anki-style), as Thai Talk Breaks does.
9. **The Thai alphabet stays optional** ("Ada's Notebook"; now Postie Mo's Letter Book at the Letter House, vision §144.3). Karaoke comes first, Thai script second, as now.
   - For the Thai Gate, **English letters and sounds are part of the foundation.** Reading English is needed from day one.

## 4. The syllabus

Each row is one lesson: about 5–8 minutes, one card, one "How it works", one thing to do in town.
*"Builds on"* is in brackets.

### 4.1 Level 0 · Newcomer (Pre-A1) · the dock and Spirit Tree Plaza

You've just stepped off the ferry. By the end you can greet, be polite, count to ten, say who
you are, and keep a conversation alive when you don't understand.

| # | Lesson | Learning Thai (English Gate) | Learning English (Thai Gate) | How it works |
|---|---|---|---|---|
| 0.0 | **How this language works** (Khun Thong's notebook) | Karaoke and the 5 tone marks. Long vowels are written double (*aa*). *dt* and *bp* are sounds English doesn't have. Thai doesn't change its words (no *-s*, no *-ed*). Order is the same as English: I eat rice. A polite ending finishes every sentence. | The 26 letters and their sounds. The karaoke in Thai letters, and what `{ }` means (a soft final sound). English *changes* its words (*I am / you are, cat / cats, walk / walked*). Order is the same as Thai: I eat rice. | How to learn here: **listen → say → use → review**. Your buddy is your native speaker. |
| 0.1 | **Hello** | *sà-wàt-dii khráp / khâ* · *sà-baai-dii mǎi?* · *sà-baai-dii* | *Hello / Hi / Good morning / afternoon / evening* · *How are you? I'm fine, thanks.* | TH: the polite ending *khráp* (male voice) and *khâ* (female voice). EN: the time of day changes the greeting. Thai's *sà-wàt-dii* doesn't. |
| 0.2 | **Thank you, sorry, excuse me** (0.1) | *khòop-khun* · *mâi bpen rai* · *khǒr-thôot* (sorry *and* excuse me) | *Thank you · You're welcome · Sorry · Excuse me* | TH: *mâi bpen rai* is "no problem", "you're welcome" and "never mind", all in one. EN: *sorry* and *excuse me* are two different words. |
| 0.3 | **Sounds** (Sound Garden) | The 5 tones: *maa / máa / mǎa*. Long and short vowels. | Long and short vowels: *sheep / ship*. Final sounds: *rice / right*. *R / L*: *rice / lice*. | The sounds your own language doesn't have, and why they change the meaning. |
| 0.4 | **Numbers 0–10** (Count the Coconuts) | *sǔun, nùeng, sǒong, sǎam, sìi, hâa, hòk, jèt, bpàet, gâo, sìp* | *zero … ten* | TH: the tone of each number. *hâa* (5), and why 555 means "hahaha". EN: one coconut, two coconut**s**: English adds *-s* for more than one. Thai doesn't. |
| 0.5 | **I and you · my name** (0.1) | *phǒm / chǎn* (I) · *khun* (you) · *chûe* (name) · *chûe-lên* (nickname) · *phǒm chûe …* | *I am · you are · my name is …* · *What's your name?* | TH: "I" depends on who's speaking, and Thais use nicknames. EN: **am / is / are**. Thai has no word for it in *"I'm hungry"*. |
| 0.6 | **Where from · nice to meet you** (0.5) | *maa jàak …* · countries · *yin-dii thîi dâi rúu-jàk* · *khun maa jàak nǎi?* | *I'm from … · Where are you from? · Nice to meet you.* | Your first question word: *nǎi* (where) / *where*. Thai puts it at the end, English at the start. |
| 0.7 | **Yes, no, not, and "I don't understand"** (0.2) | *châi / mâi châi* · *mâi* (not) · *khâo-jai / mâi khâo-jai* · *phûut ìik thii dâi mǎi?* · *cháa-cháa nòi* | *Yes / No · I understand / I don't understand · Can you say it again? · Slowly, please.* | TH: *mâi* goes in front to make "not". EN: *don't* goes before the verb. These are your survival tools: no conversation leaves you stuck. |
| 0.8 | **What is this?** (0.4, 0.7) | *nîi à-rai?* · *nîi khue …* · 10 things in the plaza (tree, water, boat, dog, house…) | *What is this? It's a … / an …* · the same 10 things | TH: *nîi* this, *nân* that. EN: **a** before a consonant sound, **an** before a vowel sound (*a boat, an apple*). |
| Boss 0 | **Phaya Naga's Doorbell** (with a buddy) | Everything in Level 0, put together | Everything in Level 0, put together | — |

### 4.2 Level 1 · Living here (A1) · the Floating Market

You can buy, pay, talk about family, and say what you like.

| # | Lesson | Learning Thai (English Gate) | Learning English (Thai Gate) | How it works |
|---|---|---|---|---|
| 1.1 | **I'd like…** (ordering) (0.4, 0.8) | *ao …* · *khǒr …* · *phèt / mâi phèt / phèt nít-nòi* | *I'd like …, please · Can I have …? · spicy / not spicy* | TH: *ao* (I want, everyday) and *khǒr* (may I have, polite). EN: *please* changes everything. |
| 1.2 | **Numbers 11–100 and money** (0.4) | *sìp-èt, sìp-sǒong … yîi-sìp, sǎam-sìp … róoi* · *bàat* | *eleven … twenty … hundred · baht* | TH: 20 is *yîi*-sìp, not *sǒong*-sìp. 11, 21, 31 end in *èt*. EN: thir**teen** and thir**ty** sound alike, so listen for the end. |
| 1.3 | **How much? Bargaining** (1.2) | *an-níi thâo-rài?* · *phaeng (jang)* · *lót dâi mǎi?* · *ao an-níi* | *How much is this? · It's too expensive · Can you do …? · I'll take it* | TH: *dâi mǎi* = "can …?". It goes at the end. |
| 1.4 | **Counting things** (1.1, 1.2) | Classifiers: *jaan* (plate), *khùat* (bottle), *lûuk* (fruit), *an* (thing), *khon* (person), *dtuua* (animal) | *a bottle of water · two plates · some rice* · plural *-s* vs *rice, water* (can't count) | TH: Thai counts with a "kind" word: *náam sǒong khùat* = water two bottles. EN: some things can't take *-s* (*water, rice*). You count their containers instead. |
| 1.5 | **Family** (0.5, 1.4) | *phôr, mâe, phîi, nóong, lûuk, yaai, dtaa* · *mii phîi-nóong gìi khon?* · *nîi khrai?* | *This is my … · I have … · he / she · Who is this?* | TH: older and younger, not brother and sister. EN: **he / she**, and **have / has**. |
| 1.6 | **Like, don't like, describing** (0.7) | *chôp / mâi chôp* · *à-ròi, sǔai, phaeng, yài, lék* · *khâao phàt* (the describing word comes after) | *I like / I don't like · She likes · delicious, beautiful, big, small* | TH: adjectives come after the noun. EN: adjectives come before, and **she likes** has an *-s*. |
| 1.7 | **Question words, all together** (0.6–1.6) | *mǎi? · rǔe yang? · à-rai? · thîi-nǎi? · khrai? · thâo-rài? · mûea-rài? · thammai?* | *Do you …? · what · where · who · how much · when · why* | TH: question words go at the end. EN: they go at the start, and **do / does** makes yes-or-no questions. |
| 1.★ | **The Dog at the Door / 7-Eleven** (1.1–1.7) | *ùn mǎi? ráp thǔng mǎi?* | *Do you want a bag? Shall I heat it?* | Hearing fast real questions, and answering yes or no. |
| Boss 1 | **The Great Lunch Rush** (with a buddy) | | | |

### 4.3 Level 2 · Finding your way (A2) · Tuk-Tuk Town, and the whole town map

You can go anywhere, keep appointments, and talk about yesterday and tomorrow. The compass,
signposts and clock built on 2026-12-15 become these lessons.

| # | Lesson | Learning Thai (English Gate) | Learning English (Thai Gate) | How it works |
|---|---|---|---|---|
| 2.1 | **Directions** | *dtrong bpai · líao sáai / khwǎa · jòt dtrong-níi* | *Go straight · Turn left / right · Stop here* | Following the signposts in town. |
| 2.2 | **North, south, east, west** (2.1) | *nǔea, dtâi, dtà-wan-òk, dtà-wan-dtòk* + the 4 in between | *north, south, east, west, north-east…* | TH: *dtà-wan* = sun: east is "sun out", west is "sun falls". EN: north-**east**, not east-north. |
| 2.3 | **Where is it?** (0.6, 2.1) | *… yùu thîi-nǎi? · khâang-khâang · dtrong-khâam · glai / glâi* | *Where is …? · next to · opposite · near / far · there is / there are* | TH: *yùu* = "is at". EN: **in / on / at**, and **there is / are**. |
| 2.4 | **Telling the time** (1.2) | The 6-part Thai day: *dtii, moong cháao, bàai, yen, thûm* | *o'clock, half past, quarter to / past, a.m. / p.m.* | TH: the same 3 o'clock has a different name in the morning and the afternoon. EN: *past* and *to*. |
| 2.5 | **Days, today and tomorrow** (2.4) | *wan-jan … wan-aa-thít · mûea-waan · wan-níi · phrûng-níi* | *Monday … Sunday · yesterday, today, tomorrow* | TH: each day has a colour (Monday is yellow). EN: capital letters for days. |
| 2.6 | **What did you do?** (2.5) | *… láew* · *mûea-waan bpai … maa* · *gin láew rǔe yang?* | Past simple: *walked, played* · *went, ate, saw, had* · *Did you …?* | TH: Thai shows the past with **time words**, not word changes. EN: the verb itself changes. This is the hardest step for Thai learners, so it gets a whole lesson. |
| 2.7 | **Plans and "let's"** (2.5) | *jà* (will) · *bpai … gan* (let's) · *phrûng-níi jà …* | *I'm going to … · I will … · Let's …* | TH: *jà* before the verb. EN: *going to* for plans, *will* for deciding now. |
| 2.8 | **Can, may, must** (1.3, 2.7) | *dâi · khǒr … dâi mǎi? · dtông · mâi dtông* | *can / can't · May I …? · must / don't have to* | Asking permission politely in both languages. |
| Boss 2 | **Rush Hour** (with a buddy) | | | |

### 4.4 Levels 3 and 4 (B1–C2) · the jungle and the island

**What stays:** the missions and their stories. They're written, reviewed by the professor and
built.

**What changes:** with Levels 0–2 now a real foundation, each mission gets a "How it works" note,
so these patterns become explicit:

- feelings: *rúu-sùek* / *I feel*
- opinions: *khít wâa* / *I think that*
- story order: *dtorn-râek, láew, nai thîi-sùt* / *first, then, in the end*
- "I'm doing it now": *gam-lang* / *-ing*
- "ever": *khoei* / *have you ever*
- comparing: *gwàa, thîi-sùt* / *-er, -est*
- if: *thâa … gôr* / *if … would*
- register and idioms

## 5. The story, rebuilt around the lessons

**The player's journey is the syllabus.** You arrive knowing nothing, like a real newcomer, and
each lesson is something the town needs from you that day:

| Level | Your journey | Who teaches you, where they stand |
|---|---|---|
| 0 Newcomer | Off the ferry. You can't say anything yet. | Khun Thong (notebook, 0.0) at the dock. Mo at the plaza (hello, thanks). The Sound Garden (sounds). The coconut palms (numbers). The mirror in your Cloud Room (name). |
| 1 Living here | You need to eat and shop. | The Floating Market sellers, one stall per lesson. The family on the canal (family). 7-Eleven. |
| 2 Finding your way | The town is big now: appointments, errands, visitors. | Tuk-tuk drivers (directions). The signposts and compass (N / S / E / W). The clock tower (time). Yai Bua (yesterday and plans). |
| 3 Understanding people | The jungle temple: feelings, stories, opinions. | The ghosts, Phaya Naga. |
| 4 Being a local | The island: jokes, saying no nicely, idioms. | The headman, the comedy boat. |

**How a lesson plays in the town** (the in-town story box built on 2026-12-15):

1. **Warm-up.** Khun Thong flies over with 3 earlier words. Tap or say them.
2. **The person who needs you.** You walk to them. Signposts and the arrow show the way.
3. **The lesson card** pops up over the town (not a new page). It follows Thai Talk Breaks' order.
4. **Hear it 3 times** in their lines.
5. **Quick check:** one tap, 3 choices.
6. **Do it in the town:** pay, count, point, give directions. It takes 1–3 turns.
7. **"How it works":** Khun Thong's notebook, one pattern.
8. **Your buddy:** if a buddy from the other gate is near, they see your lesson in their language and can say it for you. You do the same for them on the same lesson.
9. **Wrap-up:** words go to your review deck, and a drop goes in the Water Jar.

**Phaya Naga's arc** doesn't change:
- He hates mistakes.
- The player keeps making brave ones.
- At Level 4 he learns that *wrong is how right begins*.
- Each Level 0–2 boss is still a buddy trial at his door.

## 6. How big this is

Level 0 goes from 4 missions to 9 lessons, and Levels 1 and 2 go from 4–5 missions each to 8
lessons each. That's about **15 new lessons per gate**. Most existing missions are kept, but
re-cut:

| Today | Becomes |
|---|---|
| E/T-0.1 Wave and Say Hi | 0.1 Hello + 0.2 Thank you, sorry |
| E/T-0.2 Sound Garden | 0.3 Sounds (unchanged) |
| E/T-0.3 Count the Coconuts | 0.4 Numbers 0–10 (all of them) |
| E/T-0.4 Who Am I? | 0.5 I and you + 0.6 Where from |
| new | 0.0 How it works · 0.7 Yes, no, I don't understand · 0.8 What is this? |
| E/T-1.1 Spicy Order | 1.1 I'd like… |
| E/T-1.2 Bargain Duel | 1.3 How much? (after the new 1.2 Numbers to 100) |
| E/T-1.3 Family Tree | 1.5 Family |
| E/T-1.4 Fruit Boat | 1.4 Counting things (classifiers) |
| new | 1.2 Numbers 11–100 · 1.6 Like and describe · 1.7 Question words |
| E/T-2.1–2.4 | 2.1, 2.3, 2.4 + 2.6, 2.3 · new 2.2 N/S/E/W, 2.5 Days, 2.7 Plans, 2.8 Can / must |

**Lines:** about 15 lessons × 2 gates × 15–20 lines ≈ **500 new lines**.
- Each needs the Thai review and a voice.
- With Thai Talk Breaks audio reused where we can, ElevenLabs credits go further.
- We could voice only the new lesson cards first and let the story lines follow.

## 7. Decisions for the owner

1. **This ladder.** Is 0.0–0.8, 1.1–1.7 and 2.1–2.8 the right set and order? Anything missing or not needed?
2. **The same lesson in both gates at once.** This is what makes buddies always useful. OK?
3. **English letters and sounds for the Thai Gate.** Inside Level 0 (lessons 0.0 and 0.3), or a separate optional track like the Thai alphabet?
4. **The lesson card.** Thai Talk Breaks' order, shown over the town. Or keep teaching only through the characters' lines?
5. **Reusing Thai Talk Breaks recordings** for Thai words that match.
6. **Order of work:** Level 0 first (rewrite, review, build, voice), play it, then Level 1, then Level 2.
