# Teaching research · how good schools teach, and what Sanuk Lands should borrow

This note looks at how respected schools and methods teach **Thai to English speakers** and
**English to Thai speakers**, and turns it into a teaching plan for Sanuk Lands: a level ladder,
mission types that plug into story chapters, a daily review loop, and how to keep it fun and free.

It is a research and design note only. Nothing here is built yet. Sources are linked inline and
collected at the end. Where a source is a forum, a blog or a school's own marketing, it says so.

---

## 1. What the game already teaches (December 2026)

Read from `docs/story.md`, `client/src/chapterdata.ts`, `client/src/worddata.ts`,
`client/src/study.ts`, `client/src/passport.ts`, `client/src/quests.ts`:

| Piece | What it does now | Teaching gap |
|---|---|---|
| **The Traveller's Map** (Chapters 1–5 built) | 3–5 steps per chapter; each step gives **one key word** (`ChapterStep.word`): you hear it, say it or tap it, and it goes into the passport. | One word, met once. No sentence around it, no second meeting, no check that it stuck. |
| **Town words** (`worddata.ts`) | ~4–20 nouns/adjectives per district, found on decorations and NPCs. `TO_OPEN = 4` words open the next place. | Mostly single nouns. Few verbs, few phrases, almost no grammar. |
| **Passport practice** (`passport.ts`) | Listen, then pick the right word from options. A streak counter. | Random order: no spacing, no memory of what you got wrong. |
| **Speech scoring** (`speech.ts`) | Browser speech recognition, or Whisper on Workers AI as a fallback; ⭐ scores. | Only scores single words/short phrases. |
| **Daily quests** (`quests.ts`) + **streak** (`rewards.ts`) | Reset daily; "practise 5 words", "say 3 words". | Counts activity, not what is due for review. |
| **Solo games** (`solo.ts`) | Harvest, fishing, photo spots, errands: all vocabulary. | Good task shapes; could carry phrases and sentences. |
| **Study Center** (`study.ts`) | Real teachers post group or 1:1 classes; whiteboard. | No shared syllabus; teachers don't know what a student has met in the game. |

**Summary:** the game is very good at *meeting* a word in a warm context. It doesn't yet make the
player *use* it, *meet it again*, or *build with it*. That is the step-up the plan below adds.

---

## 2. How respected schools and methods structure learning

### 2.1 AUA Language Center (Bangkok): listening first

- AUA's Thai programme was shaped by linguist **J. Marvin Brown**, who developed **Automatic
  Language Growth (ALG)**: students only listen to teachers acting out, drawing and telling stories,
  and are asked *not* to speak until speech comes on its own — in Brown's own account, for months.
  ([Wikipedia: J. Marvin Brown](https://en.wikipedia.org/wiki/J._Marvin_Brown);
  Brown, [*Learning Languages Like Children*](https://weakish.github.io/awesome-alg/learning.doc))
- Brown argued adults can move about twice as fast as babies through the early stages ("2-year-olds in a
  year"). These are his own claims and haven't been tested independently.
- Learner reviews describe classes of two teachers chatting, playing and storytelling in front of the
  room, with no textbook and no translation ([Thailand Starter Kit review](https://www.thailandstarterkit.com/language/thai-language-school-review-aua-thai-language-program/)).

**What to borrow:** lots of *understandable* listening with pictures before any test; never
forcing speech early. **What not to copy:** a whole year of silence — players won't wait that long,
and our speaking challenges are part of the fun. Use a *short* listening phase per word or chapter,
not per year.

### 2.2 Walen School: structured, reading-heavy, drill-based

- Walen's official course pages didn't come up in searches, so this is second-hand. Students on the
  ThaiVisa forum describe a structured, Callan-style drill method with reading and writing taught
  early; some say reading improves fast, others say there's too little free talk
  ([ThaiVisa forum: Walen, good or not?](https://forum.thaivisa.com/topic/197390-walen-school-of-thai-goodnot-good/);
  [comparison of language schools](https://forum.thaivisa.com/topic/769131-comparison-of-language-schools/)).
  Directories list conversation, reading/writing and intensive courses
  ([Talkpal Hua Hin directory](https://talkpal.ai/locations/language-courses-in-hua-hin/)).

**What to borrow:** fast question-and-answer drills (teacher asks, student answers at once, with
the same pattern repeated using new words). That's a great *mini-game* shape. **What not to copy:**
drills without a story — ours always sit inside a mission.

### 2.3 Duke Language School: speak first, then script, in 9 levels

- Duke runs about **9 levels**; the Thai alphabet and reading are taught in **levels 4–6 ("Explore
  1–3")**, after learners can already get by in speech. A survival track ("Journey") and a
  communicative track ("Connect") sit alongside
  ([Duke: Learn Thai](https://dukelanguage.com/learn-thai/);
  [learner review](https://onestep4ward.com/study-thai-at-duke-language-school-my-experience-and-review/)).
- Its script coursebook teaches tone marks, consonant classes and tone rules, including how silent
  ห changes the class ([Duke Explore 1](https://dukelanguage.com/explore1-ver4/)).

**What to borrow:** the order — **speaking with karaoke first, script later and optional**, with tone
rules arriving *with* the script. This matches our CLAUDE.md rule (karaoke first, Thai second).

### 2.4 Chulalongkorn University (CTFL): parallel tracks

- Chula runs **Communicative Thai** and **Reading and Writing Thai** as separate courses; the
  reading track has three 30-hour levels, from composing consonants, vowels and tone marks up to news
  and adverts ([Chula: Reading and Writing Thai](https://www.arts.chula.ac.th/CTFL/reading-and-writing-thai/);
  [Communicative Thai](https://www.arts.chula.ac.th/CTFL/communicative-thai/)).

**What to borrow:** script as an *optional parallel track*, not a gate.

### 2.5 Pimsleur: anticipation and spaced recall

- Three named principles: **anticipation** (you're asked to say it *before* you hear the answer),
  **core vocabulary** (a small set of very useful words) and **organic learning** (in context)
  ([Pimsleur method](https://www.pimsleur.com/the_pimsleur_method)).
- **Graduated interval recall:** Pimsleur's 1967 paper proposed reviewing at exponentially longer
  gaps (roughly ×5 each time) ([Wikipedia: Pimsleur](https://en.wikipedia.org/wiki/Pimsleur_Language_Programs);
  [Pimsleur blog: memory](https://www.pimsleur.com/blog/memory-and-language-learning-how-pimsleur-helps-you-retain-what-you-learn/)).
- Caveat: a CALICO study of German vocabulary found *uniform* gaps did as well or better than graduated
  ones for long-term retention ([Schuetze, UVic](https://www.uvic.ca/humanities/germanicslavic/assets/docs/RetentionCalico.pdf)).
  The lesson is "space it out and make the learner recall", not "use exactly Pimsleur's numbers".

**What to borrow:** the **"How would you say…?" pause** — the NPC asks, you try, *then* you hear it.
This is cheap to build and much stronger than "listen and repeat".

### 2.6 Comprehensible input and TPRS

- Krashen's input hypothesis: we acquire language by understanding messages slightly beyond our level.
  **TPRS** (Blaine Ray) builds on it in three steps: **establish meaning** (translate a few target
  phrases, gesture, ask personal questions), **ask a story** (teacher and class build a story,
  with lots of yes/no and either/or questions — "circling"), then **read** it
  ([Wikipedia: TPR Storytelling](https://en.wikipedia.org/wiki/TPR_Storytelling);
  [BYU methods site](https://methodsoflanguageteaching.byu.edu/teaching-proficiency-and-reading-through-storytelling-tprs);
  [Bridge TEFL](https://bridge.edu/tefl/blog/tprs/)).
- Criticism: some find pure input impractical in real classrooms (see the
  [Atlantis Press paper](https://www.atlantis-press.com/article/55910274.pdf)).

**What to borrow:** *circling* is perfect for NPC dialogue. "Did Ada draw a tree, or a boat?"
"A tree!" "Yes! Ada drew a **dtôn-máai**." Each question reuses the target word without feeling
like a test. Our chapters are already stories — this is the most natural fit of all.

### 2.7 Task-based teaching (TBLT)

- Willis's lesson shape: **pre-task** (topic and useful language) → **task cycle** (do a real task
  with whatever language you have, plan, report) → **language focus** (look at the forms afterwards)
  ([Wikipedia: Task-based language learning](https://en.wikipedia.org/wiki/Task-based_language_learning);
  [Rod Ellis, NUS](https://fass.nus.edu.sg/cls/wp-content/uploads/sites/32/2020/10/ellis_rod.pdf)).

**What to borrow:** this is exactly a game quest. "Buy three things for Uncle Daeng" is a task;
the chapter's words are the pre-task; a short "Khun Thong's notebook" after it is the language focus.

### 2.8 Retrieval practice and spaced repetition

- Testing yourself beats re-reading for long-term memory, including for foreign vocabulary
  (Karpicke & Roediger 2008; Adesope et al. 2017 meta-analysis,
  [WSU PDF](https://education.wsu.edu/documents/2018/01/rethinking-use-tests.pdf/);
  [review in PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11461721/)).
  The effect for words learned in rich context is smaller, so retrieval should *add to* story context, not replace it
  ([PMC 2025 flashcard study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12649105/)).
- **FSRS** is a free, open-source scheduler, built into Anki since 23.10, with implementations in
  several languages ([open-spaced-repetition/fsrs4anki](https://github.com/open-spaced-repetition/fsrs4anki);
  [Anki manual](https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm.md);
  [plain-English recap](https://domenic.me/fsrs/)). A simple Leitner box schedule is a fine first step.

### 2.9 Levels: CEFR, Cambridge and the British Council

- **CEFR** has six levels (A1–C2). A1 means understanding and using familiar everyday expressions for
  concrete needs ([Council of Europe global scale](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale)).
- **Cambridge Young Learners**: Pre A1 Starters → A1 Movers → A2 Flyers, with published "can-do"
  statements and **no pass/fail** — every child gets shields
  ([Cambridge can-do statements](https://www.cambridgeenglish.org/images/461492-young-learners-can-do-statements-.pdf);
  [Starters](https://www.cambridgeenglish.org/exams-and-tests/starters)).
- **British Council Thailand** sorts adults by a placement test into Elementary → Pre-intermediate →
  Intermediate → Upper-intermediate, and children by age band
  ([adults](https://www.britishcouncil.or.th/en/english-courses/adults);
  [kids and teens](https://britishcouncil.or.th/en/english-courses/kids-teens);
  [check your level](https://www.britishcouncil.or.th/en/english/check-level)).
- **Thailand's targets:** the Ministry of Education adopted the CEFR in 2014; primary school leavers
  are aimed at A1 and later stages at A2–B1; universities are pushed towards B1–B2. Research finds many
  learners fall short ("A2 is normal")
  ([ERIC: EJ1229633](https://files.eric.ed.gov/fulltext/EJ1229633.pdf);
  [British Council report on higher education](https://www.britishcouncil.or.th/sites/default/files/the_state_of_english_as_a_subject_eas_in_the_higher_education_in_thailand.pdf);
  ["A2 is Normal"](https://eld.bl.uk/catalog/100074430629_0x000001);
  [LEARN journal: Revisiting English-in-Education Policies](https://so04.tci-thaijo.org/index.php/LEARN/article/view/282280)).

**What to borrow:** "can-do" goals per level (players like knowing *what they can now do*), and
Cambridge's **no-fail, shield-style** results. CEFR names give the levels a real-world meaning.

### 2.10 How hard is it?

- The US Foreign Service Institute puts Thai among the **"hard" languages: about 44 weeks /
  1,100 class hours** for English speakers, flagged as harder than most in its group because of tones
  ([Wikibooks summary of FSI](https://en.wikibooks.org/wiki/Language_Learning_Difficulty_for_English_Speakers);
  [Mango Languages](https://mangolanguages.com/resources/learn/general/how-to-learn-a-language/science-behind-language-learning/are-some-languages-harder-to-learn)).
  A game can't replace that, but it can give the steady daily contact that classes don't.

---

## 3. Thai script, tones and karaoke for beginners

**Romanisation (karaoke):**
- The official **RTGS** drops tones and vowel length, so it's poor for learners. Learner systems
  (**Paiboon**, thai-language.com) mark both
  ([Wikipedia: Romanization of Thai](https://en.wikipedia.org/wiki/Romanization_of_Thai);
  [RTGS](https://en.wikipedia.org/wiki/Royal_Thai_General_System_of_Transcription);
  [ThaiPod101 on romanisation types](https://www.thaipod101.com/lesson/thai-teachers-answer-your-questions-12-what-types-of-thai-romanization-are-there)).
- The game already marks tones (`phǎen-tîi`, `dtôn-máai`) and doubles long vowels (`náam`, `sùut`),
  which is Paiboon-like. **Keep this and make it consistent.** Check a few existing spellings (e.g.
  `ruea-hò` for เรือเหาะ, `nák-dern-taang`) against one written house style, and put that style in `docs/thai-text.md`.

**Tones:**
- English speakers find Thai tones harder than speakers of pitch-accent languages do; **level vs
  contour** (e.g. high vs falling) and **mid vs low** are the hardest pairs, and mid–low improved
  after only 2–5 days of training
  ([Schaefer & Darcy, Laboratory Phonology 2014](https://psycholinguistics.indiana.edu/papers/SchaeferDarcy_LaboratoryPhonology_2014.pdf);
  [Schaefer dissertation 2015](https://psyling.sitehost.iu.edu/dissertations/Schaefer_2015.pdf)).
- So: short, regular **minimal-pair listening** (ไกล glai far / ใกล้ glâi near; ม้า máa horse / หมา mǎa dog /
  มา maa come) works and is quick to build.

**Vowel length:** No study turned up that directly measures English speakers on Thai vowel length;
English has length-like contrasts, so it's probably easier than tones. It still changes meaning
(เข้า khâo enter / ข้าว khâao rice), so include a few long/short pairs.

**Script:**
- Tone in writing depends on **consonant class (mid/high/low) + live/dead syllable + tone mark**;
  44 consonants (9 mid, 11 high, 24 low)
  ([Ling: Thai tone rules](https://ling-app.com/blog/what-are-the-thai-tone-rules/);
  [Fluent in 3 Months: reading Thai tones](https://www.fluentin3months.com/reading-thai-tones-is-easy/)).
- Guides disagree on teaching classes up front vs letting them emerge from reading
  ([Preply](https://preply.com/en/blog/thai-alphabet); Ling, above). The common ground:
  **learn letters through words you already know**, start with mid-class letters and live
  syllables (no tone mark → mid tone), add ่ and ้ first, ๊ ๋ later.
- Thai children learn each consonant with an acrophonic word (ก ไก่ gor gài, chicken). Many of those
  words are already in the town (ไก่, ช้าง cháang elephant, ระฆัง rá-khang bell).

---

## 4. The common struggles

### 4.1 English speakers learning Thai

| Struggle | Why | Game answer |
|---|---|---|
| **Tones** | English uses pitch for emotion and stress, not meaning. | Tone Duel minimal pairs; tone shown as colour + arrow in karaoke; speech scoring that hears tone. |
| **Vowel length** | Not written in RTGS; easy to miss. | Doubled vowels in karaoke; long/short pairs in Tone Duel. |
| **Unreleased finals and aspiration** (ก/ค, ป/พ, ต/ท; final -k -p -t not released) | English releases final stops; aspiration isn't meaningful in English. | `dt`/`t`, `bp`/`p` in karaoke (already used); "Echo" with slow audio. |
| **Politeness particles** (ครับ khráp / ค่ะ khâ) and pronouns | No equivalent in English. | Every NPC line ends with the right particle; a mission where getting it right pleases the NPC. |
| **Classifiers** (ขวด khùat, ตัว dtuua, อัน an) | No equivalent. | Ordering missions: "two bottles" = น้ำ 2 ขวด náam sǒng khùat. |
| **The script** | 44 consonants, vowels around the consonant, no spaces. | Optional Ada's Notebook track (§6.6). |

### 4.2 Thai speakers learning English

| Struggle | Evidence | Game answer |
|---|---|---|
| **Final consonants and clusters** dropped or changed (Thai allows 8 final sounds, English about 21) | [TCI study](https://so04.tci-thaijo.org/index.php/nakboot/article/view/256076); [Walailak paper](https://ajaclibrary.wu.ac.th/index.php/ajac/article/download/77/34/145); final /l/ often becomes [w] ([Chula thesis](https://digital.car.chula.ac.th/chulaetd/24393)) | Final Sound Hunt: *rice / right / rights*, *bell / bed*, *five / fine*; scoring that checks the last sound. |
| **R and L** swapped or merged at the start of words | [Noobutra 2019, Newcastle](https://theses.ncl.ac.uk/jspui/handle/10443/4566); [Southern Thai study](https://so04.tci-thaijo.org/index.php/nakboot/article/view/256076) | R/L minimal pairs: *rice/lice, road/load, right/light*. |
| **Articles** (a / an / the) — the most frequent error in one Grade 12 study (22%) | [IAFOR ACLL2019](https://papers.iafor.org/wp-content/uploads/papers/acll2019/ACLL2019_50572.pdf); [PASAA](https://www.culi.chula.ac.th/Images/asset/pasaa_journal/file-75-976-2dwgzb817271.pdf) | "A or the?": first time you see a thing it's *a*, after that *the* — built into story lines. |
| **Tense** — Thai marks time with words, not verb endings; verb tense ranks first in some error studies | [Reflections journal](https://so05.tci-thaijo.org/index.php/reflections/article/download/248862/169222/872512); [LEARN journal](https://so04.tci-thaijo.org/index.php/LEARN/article/download/274117/184859/1124479) | Time-word missions: *yesterday* → *walked*, *every day* → *walks*; memory scenes (all past tense) are perfect practice. |
| **Plural -s and he/she -s** | same studies | Counting at stalls (*two chillies*), "Uncle Som *waters* the garden every day". |
| **Sounds not in Thai**: /θ ð/ (th), /v/, /z/, /ʃ/, /dʒ/ | standard contrastive analysis | Echo missions with these words picked on purpose. |

---

## 5. How good lessons step up in intensity

Nearly every school above follows the same rise, even when they argue about the timing:

1. **Listen and understand** (AUA, TPRS "establish meaning") — hear it many times, with pictures.
2. **Recognise** — point to it, pick it, yes/no (TPR, circling).
3. **Anticipate / repeat** — try saying it before hearing it (Pimsleur), echo it.
4. **Use in a fixed frame** — swap words in a sentence pattern (Walen/Callan drills).
5. **Build sentences** — order words, fill gaps, answer questions.
6. **Do a task** — use whatever you have to get something done (TBLT).
7. **Free conversation** — talk to a person (Study Center, voice chat).

**Which of these work as game missions** (✅ easy, ⚠️ needs care, ❌ not in the game):

| Stage | As a mission | Fit |
|---|---|---|
| Listen & understand | NPC tells a short scene with pictures; the word is heard 3+ times. | ✅ (already the dialogue box) |
| Recognise | "Point to the **má-lét**" — tap the right thing in the world or in a picture. | ✅ |
| Anticipate | "How do you say *water*?" → pause → you speak or tap → you hear the answer. | ✅ |
| Repeat / echo | Speech scoring; ⭐ stars. | ✅ (speech.ts) |
| Fixed frame | Stall drill: "**Khǒr** ___ **nùeng** ___ **khráp**" with picture swaps. | ✅ |
| Build a sentence | Word tiles, choose the reply (`choices` already exists). | ✅ |
| Task | Errands, fetch quests, ordering, giving directions to lost travellers (`visitors.ts`). | ✅ |
| Grammar focus | Khun Thong's notebook after a chapter: 1 pattern, 3 examples. | ✅ |
| Free conversation | AI chat would cost money at scale; real people do it free. | ⚠️ Use Study Center + voice chat; a *tiny* AI "Spirit Tree" chat only within the Workers AI free allowance. |
| Long silent period | A year of listening only. | ❌ |
| Correcting free speech by a teacher | | ❌ (leave to Study Center teachers) |

---

## 6. The plan for Sanuk Lands

### 6.1 Principles

1. **Story first, lesson inside.** Every exercise is something a person in town needs. No grey quiz screens in the story.
2. **Hear before say, say before build, build before free talk.** Within a step, a chapter, and the whole ladder.
3. **Every word comes back.** Met in a step → used in the next step → reviewed tomorrow → used in a later chapter.
4. **Nothing can be failed, nothing is timed** (as `story.md` promises). A wrong answer gets a hint and another try; stars are for pride, not gates.
5. **Karaoke first, Thai second** for Thai learners (`thaiHtml()`), Thai under the English line for English learners. All new UI follows `docs/thai-text.md` spacing.
6. **Free:** all audio pre-made at build time (Gemini TTS free tier, as now); scoring in the browser or Whisper on Workers AI; progress in `localStorage`/profile; no per-turn AI calls in the core loop.

### 6.2 The curriculum ladder (8 units)

Each unit is tied to the places and chapters that already exist, so the ladder is *the map*.
CEFR names are a rough guide, shown on the passport as "can-do" lines, like Cambridge's.

| Unit | Place / chapter | CEFR | Thai learners can… | English learners can… | Grammar / sound focus |
|---|---|---|---|---|---|
| **1 · Hello, traveller** | Dock, Plaza · Ch 1 | Pre-A1 | greet, say name, thank, ครับ/ค่ะ, point and name 10 things | greet, *I'm…*, *This is a…*, name 10 things | TH: polite particles, mid tone. EN: *a/an*, final /p t k/ |
| **2 · At the market** | Market Street · Ch 2 | A1 | ask the price, order food, count 1–10, say *spicy / not spicy* | order, *How much is…?*, numbers, *some* | TH: เอา ao / ขอ khǒr, classifiers, numbers' tones. EN: plural -s, *the* after first mention |
| **3 · Growing things** | Garden, Thai Garden · Ch 3 | A1 | say what you do (*plant, water, wait*), *today / tomorrow* | daily actions, *every day* | TH: verb + จะ jà (will) / แล้ว láew (already). EN: present simple, he/she **-s** |
| **4 · Letters by the sea** | Coconut Beach · Ch 4 | A1+ | read and write a short message (karaoke), *I miss / I hope* | write 3 short lines, *Dear…* | TH: ไม่ mâi / ไหม mǎi questions. EN: past simple (*came, wrote*), R/L pairs |
| **5 · Up the mountain** | Misty Mountain · Ch 5 | A2 | give and follow directions, describe weather and feelings | directions, *there is / there are* | TH: ไป bpai / มา maa, sentence-end particles. EN: prepositions, final clusters (*mist, left, rights*) |
| **6 · Festival night** | Tea, Fun Lane, Canal · Ch 6 | A2 | make a plan, invite, talk about wishes | *Let's…*, *I'd like…*, *going to* | TH: อยาก yàak / ได้ dâi. EN: future with *going to*, /v/ /θ/ |
| **7 · Stories of the town** | Houses, Chess, Ramen · next chapters | A2+ | retell a memory, say what happened | retell a memory in the past | TH: เคย khoei (ever), time words. EN: past vs present contrast |
| **8 · Two languages** | Finale | B1 (start) | hold a short free conversation, help a newcomer | same, in English | Free talk; Study Center classes; helping lost travellers |

A **script side-track** (§6.6) runs alongside units 2–8 for Thai learners who opt in.

### 6.3 A chapter step, made more intense: "the 4-beat step"

Today: one step = dialogue + one key word. Proposal: keep the dialogue, and wrap each key word in four
short beats (about 60–90 seconds altogether). Beats 2–4 only appear the **first** time you do the step;
reliving a chapter in the Story Portal just plays the story.

1. **Hear it (input):** the host's lines use the key word **2–3 times** (TPRS), with its picture.
   *Uncle Som:* "Look at this tin. **Má-lét** เมล็ด! Lots of tiny **má-lét**."
2. **Circle it (recognise):** one either/or question. "Is this a **má-lét** or a **dtôn-máai**?" → tap the picture.
3. **Anticipate it (produce):** "How do you say *seed*?" → speak (⭐) or tap the tile → you hear the answer.
4. **Use it (build):** a frame or choice that needs the word in a sentence, *with words from earlier steps*:
   "**bplùuk** ___ **nai** ___" (plant ___ in ___) → tiles: má-lét, din.

Then the existing outcome: word into the passport, ❗ moves on.

This fits the current data with a few optional fields on `ChapterStep` (to be designed by whoever builds
it; this note doesn't change code), e.g. a `circle` pair, a `frame` with blanks, and per-language versions
for Thai learners and English learners.

### 6.4 Mission types that plug into chapters

Each is a reusable "step kind", so a writer can drop it into any chapter with data only.

| Mission | Stage | How it plays | Example in the story |
|---|---|---|---|
| **Point & Find** | Recognise | NPC says a word; walk to or tap the right thing. | Ch 3: "Bring me the **bùa-rót-náam**" (watering can). |
| **Tone Duel** / **Sound Duel** | Listen | Two or three words that differ only by tone (TH) or final sound / R–L (EN); pick what you heard. 5 quick rounds. | Khun Thong's hobby: he mixes up *mǎa* (dog) and *máa* (horse) at the dock. EN: *rice / right / light*. |
| **Echo** | Repeat | Slow audio → normal audio → you say it; stars. | Spirit Tree step (exists); add a phrase, not just a word. |
| **"How do you say…?"** | Anticipate | Pimsleur pause: prompt in your language → try → hear it. | Every step's beat 3. |
| **Stall Drill** | Fixed frame | A customer queue at a stall: same frame, new item each time, faster each round (Walen/Callan-style, but no timer to fail). | Ch 2: *khǒr prík sǎam mét khráp* / *Three chillies, please.* |
| **Sentence Builder** | Build | Order 3–6 tiles; karaoke on tiles for Thai learners. | Ch 4: build the reply letter line by line (extends `choices`). |
| **A or The? / Time Words** | Grammar (EN) | Fill one gap in a story line; the story makes the answer obvious. | Ch 5 memory: "Yesterday the Captain **gave** Ada his compass." |
| **Particle Please** | Grammar (TH) | Pick ครับ/ค่ะ/นะ/ไหม; the NPC reacts warmly to the right one. | Grandma Ying smiles at a polite *khâ*. |
| **Errand Chain** | Task | Information gap: A tells you what's needed, B has it, you must ask. | Ch 2 recipe ingredients (exists); add a "ask for it" line. |
| **Lost Traveller** | Task | Give directions in the target language (exists in `visitors.ts`); level up the phrases per unit. | Unit 5 directions. |
| **Retell the Memory** | Build → free | After a memory scene, put 4 picture cards in order and pick or say a line for each (past tense!). | After every chapter's memory. |
| **Khun Thong's Notebook** | Language focus | One page after a chapter: 1 pattern, 3 examples from the story, 1 tap-to-hear. | "เอา ao + thing + number + classifier". |
| **Spirit Tree Talk** (optional) | Free | Short guided chat with the Spirit Tree, limited to a few turns a day within the Workers AI free allowance, using only the unit's words. Fallback: scripted branching talk. | Finale. |
| **Study Center Class** | Free talk | Real teachers; each class can be tagged with a unit, and students see "you've met these words in-game". | Any time. |

### 6.5 Daily practice and review (spaced repetition)

**What gets reviewed:** every chapter key word, every found town word, and (new) each step's **phrase**.
Each item has a *card* with several faces, from easier to harder:

1. hear → pick the picture (recognise)
2. see picture → pick the word (recall, with options)
3. hear your language → say it (produce, scored)
4. fill it into a sentence (use)

A card moves up a face when you get it right, and the *interval* grows.

**Schedule:**
- **Start simple:** Leitner boxes with gaps of **1, 2, 4, 7, 15, 30, 60 days**. Right → next box. Wrong → back to box 1 (gently: "Let's hear it again"). This is a few dozen lines and has no dependencies.
- **Later, if wanted:** FSRS via an open-source library (MIT licensed; runs in the browser, no server).
- Keep "due" counts small: **max 10 reviews + 3 new items** a day, so it never feels like homework.

**The daily loop: "Khun Thong's Morning Round" (about 5 minutes)**
1. Khun Thong lands on your windowsill at the Lantern Inn (the room already exists) with **today's due cards** — 5–10 quick rounds mixing Tone/Sound Duel, Point & Find and "How do you say…?".
2. **One listening story** (30 s): a town character tells a tiny scene using only words you know + 1 new one (comprehensible input).
3. **One speaking line** for the day.
4. Then the world: the tracker points to the next chapter step or a daily quest.

**Tie into what exists:**
- `quests.ts`: change "Practise 5 words" into "Finish Khun Thong's Morning Round".
- `rewards.ts` streak 🔥 counts the Morning Round as the day's practice.
- `passport.ts` Practice tab: pick **due** cards first, then the ones you got wrong, instead of random.
- **Review in the world:** words due today sparkle (✨) on their decorations in town; tapping one counts as a review. Players review while walking around — the town *is* the flashcard deck.
- **Chapter callbacks:** each new chapter's steps reuse 2–3 earlier chapters' words on purpose (e.g. Ch 5 mountain path: *náam* water and *dtôn-máai* tree come back).

### 6.6 The optional Thai script track: "Ada's Notebook"

For English speakers who want to read (Duke and Chula both keep this separate):

- Unlocked after Chapter 2. Ada's notebook teaches **letters through words you already have**: ก from ไก่, ช from ช้าง (Ch 5), น from น้ำ (Ch 3), ม from แม่ค้า.
- Order: **mid-class letters + long vowels (no tone marks)** → low class → high class → ่ and ้ → dead syllables → ๊ ๋. Consonant classes are shown as **three colours** everywhere (signs, word cards), so the pattern sinks in before the rule is named.
- **Sign Reading missions:** town signs are already in Thai (`worddata` `on: 'sign'`); read one to earn a stamp.
- **Fading karaoke** (opt-in setting): karaoke stays first (CLAUDE.md), but once a word is in a high review box, its karaoke can fade to "tap to show", and the Thai line gets bolder. Off by default.

For **Thai speakers learning English**, the script isn't the problem; the matching track is **"Sound Spelling"**: silent letters, *-ed* sounds (/t/ /d/ /ɪd/), and stress, taught with the same word-first approach.

### 6.7 Levels and progress the player can see

- **Passport "can-do" pages** per unit: "✅ I can order food and ask the price." Ticked when the unit's missions are done, like Cambridge's shields (no fail, just progress).
- A unit badge on the map region (already a habit with 🏅 stamps).
- **Placement:** a 2-minute listening check on first arrival (optional) that skips Unit 1's beats 2–4 for players who already know the basics. Never locks story content.

### 6.8 Keeping it fun

- **Variety per step:** no two beats in a row of the same kind.
- **Characters react**, not scoreboards: Grandma Ying laughs, Khun Thong ruffles his feathers when you nail a tone.
- **Silly minimal pairs** are memorable: *mǎa* dog vs *máa* horse vs *maa* come — Khun Thong yelling "the horse is coming!" at a dog.
- **Social:** daily "Word of the Day" shared by everyone online (Durable Object, free); co-op Stall Drill at the Night Market with a friend (one orders, one serves).
- **Short sessions:** the Morning Round fits a phone break; chapters stay playable in 10–15 minutes per sitting.

### 6.9 Free-of-charge check

| Need | Free way |
|---|---|
| Audio for new phrases and minimal pairs | Pre-generate with Gemini TTS free tier via `scripts/make_audio.py`, ship in `public/audio` (as now). |
| Speech scoring | Browser Web Speech API; Whisper on Workers AI free allowance as fallback (as now). Tone checking: compare the recognised text — wrong tone usually gives a different word. |
| Spaced repetition | Runs on the device; saved in `localStorage` + profile. No server. |
| Shared Word of the Day, co-op drills | Existing Durable Object. |
| Free conversation | Study Center + voice chat with real people. Optional Spirit Tree AI chat only with a strict daily cap per player and a scripted fallback. |

---

## 7. Top recommendations (in build order)

1. **Spaced review first.** Make passport Practice pick *due* and *missed* cards (Leitner 1-2-4-7-15-30-60 days). Biggest learning gain for the least work, and it makes every existing word worth more.
2. **The 4-beat step** for chapter key words: hear it 2–3 times → either/or circle → "How do you say…?" → use it in a sentence with earlier words. Turns one-word steps into real lessons without changing the story.
3. **Khun Thong's Morning Round** as the daily loop (due cards + one listening story + one speaking line), replacing the "practise 5 words" quest and feeding the streak.
4. **Tone Duel / Sound Duel**: short minimal-pair rounds — tones and vowel length for Thai learners; final consonants and R/L for English learners. The research is clear these are the hardest sounds, and they're trainable in days.
5. **An 8-unit ladder tied to the map**, with Cambridge-style can-do pages (no fail) and CEFR names from Pre-A1 to the start of B1.
6. **Grammar inside the story** for English learners (articles, past tense in memory scenes, he/she -s) and particles/classifiers for Thai learners, plus a one-page Notebook after each chapter.
7. **Ada's Notebook**, an optional Thai script track that teaches letters through words players already know, with consonant-class colours and opt-in fading karaoke.
8. **Give Study Center teachers the syllabus:** tag classes by unit so human free-talk sits on top of what the game taught.

---

## Sources

**Schools and methods**
- J. Marvin Brown, Wikipedia — https://en.wikipedia.org/wiki/J._Marvin_Brown
- Brown, *Learning Languages Like Children* — https://weakish.github.io/awesome-alg/learning.doc
- AUA review, Thailand Starter Kit — https://www.thailandstarterkit.com/language/thai-language-school-review-aua-thai-language-program/
- Walen on ThaiVisa (forum, second-hand) — https://forum.thaivisa.com/topic/197390-walen-school-of-thai-goodnot-good/ · https://forum.thaivisa.com/topic/769131-comparison-of-language-schools/
- Talkpal directory (Hua Hin) — https://talkpal.ai/locations/language-courses-in-hua-hin/
- Duke Language School — https://dukelanguage.com/learn-thai/ · https://dukelanguage.com/explore1-ver4/ · review: https://onestep4ward.com/study-thai-at-duke-language-school-my-experience-and-review/
- Chulalongkorn CTFL — https://www.arts.chula.ac.th/CTFL/reading-and-writing-thai/ · https://www.arts.chula.ac.th/CTFL/communicative-thai/
- Pimsleur method — https://www.pimsleur.com/the_pimsleur_method · https://www.pimsleur.com/blog/memory-and-language-learning-how-pimsleur-helps-you-retain-what-you-learn/ · https://en.wikipedia.org/wiki/Pimsleur_Language_Programs
- Schuetze, graduated vs uniform intervals (CALICO) — https://www.uvic.ca/humanities/germanicslavic/assets/docs/RetentionCalico.pdf
- TPRS — https://en.wikipedia.org/wiki/TPR_Storytelling · https://methodsoflanguageteaching.byu.edu/teaching-proficiency-and-reading-through-storytelling-tprs · https://bridge.edu/tefl/blog/tprs/ · critique: https://www.atlantis-press.com/article/55910274.pdf
- TBLT — https://en.wikipedia.org/wiki/Task-based_language_learning · https://fass.nus.edu.sg/cls/wp-content/uploads/sites/32/2020/10/ellis_rod.pdf
- Retrieval practice — https://education.wsu.edu/documents/2018/01/rethinking-use-tests.pdf/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC11461721/ · https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12649105/
- FSRS — https://github.com/open-spaced-repetition/fsrs4anki · https://docs.ankiweb.net/faqs/what-spaced-repetition-algorithm.md · https://domenic.me/fsrs/
- FSI difficulty — https://en.wikibooks.org/wiki/Language_Learning_Difficulty_for_English_Speakers · https://mangolanguages.com/resources/learn/general/how-to-learn-a-language/science-behind-language-learning/are-some-languages-harder-to-learn

**Levels**
- CEFR global scale — https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale
- Cambridge YLE can-do statements — https://www.cambridgeenglish.org/images/461492-young-learners-can-do-statements-.pdf · https://www.cambridgeenglish.org/exams-and-tests/starters
- British Council Thailand — https://www.britishcouncil.or.th/en/english-courses/adults · https://britishcouncil.or.th/en/english-courses/kids-teens · https://www.britishcouncil.or.th/en/english/check-level
- Thai CEFR policy — https://files.eric.ed.gov/fulltext/EJ1229633.pdf · https://www.britishcouncil.or.th/sites/default/files/the_state_of_english_as_a_subject_eas_in_the_higher_education_in_thailand.pdf · https://eld.bl.uk/catalog/100074430629_0x000001 · https://so04.tci-thaijo.org/index.php/LEARN/article/view/282280

**Thai sounds and script**
- Schaefer & Darcy 2014 — https://psycholinguistics.indiana.edu/papers/SchaeferDarcy_LaboratoryPhonology_2014.pdf
- Schaefer 2015 — https://psyling.sitehost.iu.edu/dissertations/Schaefer_2015.pdf
- Romanisation — https://en.wikipedia.org/wiki/Romanization_of_Thai · https://en.wikipedia.org/wiki/Royal_Thai_General_System_of_Transcription · https://www.thaipod101.com/lesson/thai-teachers-answer-your-questions-12-what-types-of-thai-romanization-are-there
- Tone rules and script order — https://ling-app.com/blog/what-are-the-thai-tone-rules/ · https://www.fluentin3months.com/reading-thai-tones-is-easy/ · https://preply.com/en/blog/thai-alphabet

**Thai speakers learning English**
- Final consonants, R/L — https://so04.tci-thaijo.org/index.php/nakboot/article/view/256076 · https://ajaclibrary.wu.ac.th/index.php/ajac/article/download/77/34/145 · https://digital.car.chula.ac.th/chulaetd/24393 · https://theses.ncl.ac.uk/jspui/handle/10443/4566
- Articles, tense, agreement — https://papers.iafor.org/wp-content/uploads/papers/acll2019/ACLL2019_50572.pdf · https://www.culi.chula.ac.th/Images/asset/pasaa_journal/file-75-976-2dwgzb817271.pdf · https://so05.tci-thaijo.org/index.php/reflections/article/download/248862/169222/872512 · https://so04.tci-thaijo.org/index.php/LEARN/article/download/274117/184859/1124479
