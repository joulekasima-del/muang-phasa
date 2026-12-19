# The Prologue and Chapter 1: the lines (B-105, written 2026-12-17)

*Two Worlds, One Song · สองโลก หนึ่งเพลง* · **ตอนที่ 1 · โน้ตแรก (First Notes)**

**Status: written draft, waiting for the owner.** All Thai is a **draft for the owner's review**
(CLAUDE.md §4). No voicing until every script in the game is written and confirmed (B-314).

The plan behind these lines is `docs/chapter-1-outline.md` (order, places and words, agreed by the
owner). Check them with `npm run check-chapters -w client -- --strict`.

## How to read this file

**Time of day:** the town follows the real Thai clock (UTC+7). Lines marked *(Thai time …)* are
variants of one line: the game shows the one that fits the time now. Never tell a player to sleep in
the morning.

- The format is the old script's (`docs/two-gates-scripts.md`), so `scripts/gates_script.py` can
  turn it into game data when Chapter 1 is built.
- **IDs:** missions are `E-C1.1` … (English side) and `T-C1.1` … (Thai side). Lines are
  `E-C1A01` … The letter is the part: **P** the opening, **A–H** lessons 1.1–1.8, **M** Mo's
  invitation, **W** the town walk, **R** your room, **S** the First Duet.
- **A line in your own language** is one `>` line. **A phrase you learn** is a group: on the
  English side karaoke, Thai, `= meaning`; on the Thai side English, `= ความหมาย`.
- **The player's lines** say *khráp/khâ* and *phǒm/chǎn* (ครับ/ค่ะ, ผม/ฉัน) by the choice made at
  check-in. Questions end in *khráp/khá* (ครับ/คะ).
- **Townspeople speak your language in the story boxes.** Only the phrases you learn, and the
  replies you learn to understand, are in the other language. (Same rule as the old script.)
- *(Stage directions are in italics in brackets.)*
- **Every lesson ends with** "You might hear back" (B-321), a recap from Tukkae, and one
  end-of-lesson card (learned + coins, at most 3 new things, **Next** with *Walk there*).
- **Wrong answers are funny, never a fail.** If you leave off *khráp/khâ* with an elder or someone
  new, Tukkae whispers *"khráp!"* (or *"khâ!"*) and you say it again.

## Cast in Chapter 1

| Who | English side | Thai side | Notes |
|---|---|---|---|
| Tukkae, the gecko guide | Tukkae | ตุ๊กแก | New. Funny, short, never lectures. Says เรา for himself in Thai |
| The friend from the train | Kwan | ลิลลี่ | Kwan · ขวัญ learns English; Lily · ลิลลี่ learns Thai (§155.1) |
| You | You | คุณ | |
| Stage directions | Stage | ฉาก | |
| The night train's conductor | Khun Thong | ขุนทอง | Old art, new job (§151). Speaks both languages |
| The porter | The porter | พนักงานยกกระเป๋า | No name. Old on the English side; from the English half on the Thai side |
| Postie Mo | Postie Mo | โม | Old townsperson. Sorts the mail for both halves, so she speaks both |
| Lek, the motorbike-taxi driver | Lek | | Old townsperson (§155.1: one person) |
| The busker | | แบร์รี่ | **Barry**, the backpacker from Bristol, old townsperson, now with a guitar |
| Uncle Som | Uncle Som | | Old townsperson, now at the Chorus Tree |
| **Granny Maggie** | | ยายแม็กกี้ | **New name (checked unused).** An English granny who knits under the Chorus Tree |
| Yai Bua | Yai Bua | | Old townsperson. Lost, looking for songthaew number 3 |
| The old man at the bus stop | | คุณตา | No name. Looking for bus number 3 |
| The family by the tree | The mum · The dad · The kid | คุณแม่ · ลูกสาว | No names. A Thai family / an English family |
| Pa Jit | Pa Jit | | Old townsperson, roti stall |
| **Mrs Crumb** | | คุณนายครัมบ์ | **New name (checked unused).** The baker on the English half of Market Street |

**Two new names for the owner to OK:** Granny Maggie and Mrs Crumb.

---

# Part 1 · English side (English speakers learning Thai)

## Screen 0 · Hello · สวัสดี (both sides)

Before any story, a plain card in both languages, like the first screen of any app: **Hello · สวัสดี**,
with two buttons: *I speak English, I'm learning Thai* · *พูดไทย อยากเรียนอังกฤษ*. It picks the side,
because the game can't show a scene before it knows which language to show it in (UI skill).

**The vibe (owner, 2026-12-17):** you are a travelling songwriter, stuck on a song. At home everything
is ordinary: a normal trip to a normal tourist town. The magic starts on the night train, after the
tunnel, when a gecko talks. Tukkae's mission is told on the train, never at home.

## The title card

> **Sanuk Lands**
> *Learn Thai. Make Thai friends.*
> A town where Thai and English speakers meet. Every Thai word you don't know is a little tune, until you learn it.
> **[ Start ]**

### E-C1.O · Home, and a ticket

**1. Place, time:** your own room, an ordinary evening · about 2 minutes · the very start, after Screen 0.
**2. Goal:** know who you are (a travelling songwriter, stuck on a song) and where you're going; make your ticket, which is your character. Everything here is ordinary: no magic until the train.
**3. Words:** none yet.

**4. Scene:** Evening in your room, seen over your shoulder, so your face isn't shown until the ticket photo. A desk, a guitar in the corner, a map on the wall, a laptop.

**5. Dialogue**

**E-C1O01 · Stage** *(your notebook lies open on the desk. Tap it.)*

**E-C1O02 · You** *(thinking: four lines of a song, crossed out again and again)*
> Same four lines, a week now. The song isn't stuck… I am.

**E-C1O03 · Stage** *(tap around the room if you like, in any order, or go straight to the laptop)*

**E-C1O04 · You** *(the wall map: every pin holds a sticky note with a song title. Lisbon, Hanoi, Oaxaca…)*
> Every song I like, I wrote somewhere new.

**E-C1O05 · You** *(the laptop playlist: "Thai songs I can't understand but can't stop playing")*
> I can't understand a word, and I still hum them all day.

**E-C1O06 · You** *(the phrasebook on the shelf: Thai for Travellers, the bookmark on page 1)*
> Bought it two years ago. Page one.

**E-C1O07 · You** *(the phone buzzes. A friend: "How's the new song? 😬")*
> Don't ask.

**E-C1O08 · Stage** *(the laptop glows: a travel page, **Muang Phasa · Sanuk Lands ★ 4.9 · 2,431 reviews**. Scroll the reviews: "Ordered a roti, left with a friend." (D., Leeds) · "Best mango sticky rice of my life. Went back three times." (M.) · "The night market by the old square. Go hungry." (P.) · "Learn three Thai words. People's faces light up." (S.) · "Take the night train in. Waking up to the sunrise out the window was worth it." (J.))*

**E-C1O09 · You** *(thinking, tapping the last review)*
> A night train and a sunrise… When did I last do something like that?

**E-C1O10 · You** *(thinking)*
> I always write better somewhere new: new streets, new voices, air that isn't this room.

**E-C1O11 · You** *(looking at the guitar in the corner)*
> Fresh air, a town I don't know. Maybe that's what this song is waiting for.

**E-C1O12 · Stage** *(a banner slides onto the page: 🚆 **Night train tonight · 1 seat left**. Button: **Book the night train**.)*

**E-C1O13 · You** *(thinking, a small smile)*
> One seat left? Of course there is.

**E-C1O14 · Stage** *(a paper train ticket fills the screen and fills in one line at a time. Small print: everything can be changed later.)*

**E-C1O15 · Stage** *(**Name:** type your name.)*

**E-C1O16 · Stage** *(**Photo:** the photo booth flashes. Pick your look; it's the first time you see your face.)*

**E-C1O17 · Stage** *(**Title:** Mr · Ms · Mx. The small print: "In Thailand, polite sentences end with khráp (men) or khâ (women)." Mr gives you khráp, Ms gives you khâ, Mx lets you pick.)*

**E-C1O18 · Stage** *(**Reason for travel:** Living here · Travel · Family or a partner · Work · Just for fun)*

**E-C1O19 · Stage** *(**Thai you're carrying:** None yet · A few words · I can chat a bit)*

**E-C1O20 · Stage** *(**Travel style:** Follow the story · Songs · Speaking first · Listening first)*

**E-C1O21 · Stage** *(STAMP! The ticket thumps and the screen holds for a heartbeat. Your bag, your guitar, the door.)*

### E-C1.P · The night train

**1. Place, time:** the night train to Muang Phasa · about 4 minutes · right after your ticket.
**2. Goal:** cross into Sanuk Lands, where the magic starts; hear your first Thai word turn from a tune into words; meet Kwan and Tukkae; hear the unfinished song, and say yes to the mission.
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| sà-wàt-dii | สวัสดี | hello |
| châi | ใช่ | yes (that's right) |
| khâ (heard) | ค่ะ | the polite ending (taught in 1.1) |

**4. Scene:** Night. The train rocks gently. Lights from small towns slide past, until a long tunnel takes you into Sanuk Lands.

**5. Dialogue**

**E-C1P01 · Stage** *(night. An ordinary inspector punches your ticket and wishes you a good trip. You lean on the window, guitar on your knees, and doze.)*

**E-C1P02 · Stage** *(the train dives into a long tunnel. When it comes out, the window is full of lanterns, and the stars look too close.)*

**E-C1P03 · You** *(thinking, sitting up)*
> Huh. That wasn't on the map.

**E-C1P04 · Stage** *(across the aisle, a young Thai woman smiles and says something to you. Her speech bubble is a little piano tune: ♪ ♫ ♪. Tap it.)*

**E-C1P05 · Tukkae** *(a small round gecko climbs out of your bag)*
> Hi, I'm Tukkae! Welcome to Sanuk Lands, where words you don't know come out as little tunes.

**E-C1P06 · You** *(thinking, staring)*
> …The gecko is talking.

**E-C1P07 · Tukkae**
> Yes, the gecko talks. Now learn one word, and her tune turns into words.

**E-C1P08 · Tukkae** *(the phrase card)*
> *sà-wàt-dii*
> สวัสดี
> = Hello

**E-C1P09 · You** *(🎤 say it, or tap if you'd rather not)*
> *sà-wàt-dii*
> สวัสดี
> = Hello!

**E-C1P10 · Stage** *(her bubble shimmers. The ♪ ♫ ♪ turns into words. A chime: your first Thai word.)*

**E-C1P11 · Kwan**
> *sà-wàt-dii khâ!*
> สวัสดีค่ะ
> = Hello!

**E-C1P12 · Tukkae**
> Hear the little khâ at the end? That's the polite part, and you'll learn it as soon as we get off the train.

**E-C1P13 · Kwan** *(points at herself, then speaks slowly, in wobbly English)*
> Kwan… I… learn… English. You… learn Thai?

**E-C1P14 · Tukkae**
> Everyone from the Thai side is learning English: help them, and they'll help you. Tell her yes: châi!

**E-C1P15 · You** *(or just say "Yes!": both work)*
> *châi!*
> ใช่
> = Yes!

**E-C1P16 · Kwan** *(clapping)*
> Châi, yes! We… help… each other!

**E-C1P17 · Stage** *(the train radio crackles into a song. A man sings in English, and you understand every word. A woman answers him in Thai: all ♪. Tap to hum along.)*

**E-C1P18 · Kwan** *(humming along, eyes closed)*
> Everybody… knows this song. Nobody… knows all the words.

**E-C1P19 · You** *(the songwriter in you sits up: That song isn't finished. · Who wrote that?)*
> That song isn't finished.

**E-C1P20 · Tukkae**
> You can hear that? Nobody remembers who wrote it, but this whole land grew around that song.

**E-C1P21 · Stage** *(your notebook falls open on your lap. On a fresh page, a song has written itself: his verse in words, her verse in ♪, and a last verse of only empty lines.)*

**E-C1P22 · Tukkae**
> You understand his half. Hers is Thai, and every Thai word you learn turns one of her notes into a word.

**E-C1P23 · Kwan** *(holds up her own notebook: the same page, the other way round)*
> My book… same song. Your half… is ♪ for me.

**E-C1P24 · Tukkae**
> She hears the half you can't, and you hear the half she can't. Together, you have the whole song.

**E-C1P25 · Tukkae** *(tapping the empty lines, quieter now)*
> This land is going quiet, and nobody can finish its song.

**E-C1P26 · Tukkae** *(a little embarrassed)*
> I've been in your bag since the station, and I read your notebook. Four lines, crossed out eleven times?

**E-C1P27 · Tukkae**
> You write songs. Will you help us finish this one?

**E-C1P28 · You** *(I'll help! · What's in it for me?)*
> I'll help!

**E-C1P29 · Tukkae** *(only if you asked "What's in it for me?", then you say yes)*
> Snacks. And maybe your own song comes unstuck on the way.

**E-C1P30 · Stage** *(the notebook page glows, and a heading writes itself: **The Unfinished Song**. Your main quest.)*

**E-C1P31 · Khun Thong** *(a different conductor now: a myna bird in a cap, calling the stop in both languages)*
> Muang Phasa, สถานีเมืองภาษา! Mind the gap, and your bags!

**E-C1P32 · Stage** *(the station is grey and quiet. Everyone talks in ♪. A poster on the wall says: ONE VOICE. ONE WAY.)*

**E-C1P33 · Tukkae** *(looking at the poster, then at the grey platform)*
> See? When people stop listening to each other, the song goes quiet, and so does the town.

**E-C1P34 · Kwan** *(waving from the train door)*
> See you… at the big tree!

**E-C1P35 · Tukkae**
> Come on. Let's go and turn some tunes into words.

### E-C1.1 · Hello, politely

**1. Place, time:** the station platform · 5 minutes · right after the train.
**2. Goal:** greet an elder politely with *khráp/khâ* and a wai; ask and answer "How are you?".
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| khráp / khâ | ครับ / ค่ะ | the polite ending (men / women); khá in a question |
| (the wai) | ไหว้ | palms together, a small bow |
| sà-baai-dii mǎi khráp/khá? | สบายดีไหมครับ/คะ | How are you? |
| sà-baai-dii khráp/khâ | สบายดีครับ/ค่ะ | I'm fine |

**4. Scene:** The platform. An old porter with a squeaky trolley stops beside you.

**5. Dialogue**

**E-C1A01 · Stage** *(the old porter smiles and says something: ♪ ♫. Tap him.)*

**E-C1A02 · Tukkae**
> He's an elder, and you've just met. In Thai, that means one thing: be polite.

**E-C1A03 · Tukkae**
> End what you say with khráp if you're a man, khâ if you're a woman. It's how Thais show respect.

**E-C1A04 · Tukkae** *(the phrase card)*
> *sà-wàt-dii khráp · sà-wàt-dii khâ*
> สวัสดีครับ · สวัสดีค่ะ
> = Hello (polite)

**E-C1A05 · Tukkae** *(showing you, with tiny gecko hands)*
> And a small wai: palms together at your chest, a little bow. For elders, hands a bit higher.

**E-C1A06 · You** *(with a wai)*
> *sà-wàt-dii khráp/khâ*
> สวัสดีครับ/ค่ะ
> = Hello!

**E-C1A07 · The porter** *(wais back, delighted)*
> *sà-wàt-dii khráp!*
> สวัสดีครับ
> = Hello!

**E-C1A08 · The porter**
> *sà-baai-dii mǎi khráp?*
> สบายดีไหมครับ
> = How are you?

**E-C1A09 · Tukkae**
> mǎi at the end makes a question. To answer, say it back without mǎi.

**E-C1A10 · You**
> *sà-baai-dii khráp/khâ*
> สบายดีครับ/ค่ะ
> = I'm fine.

**E-C1A11 · Tukkae**
> Now ask him. In a question men keep khráp, and women say khá, with a high tune.

**E-C1A12 · You**
> *sà-baai-dii mǎi khráp/khá?*
> สบายดีไหมครับ/คะ
> = How are you?

**E-C1A13 · The porter** *(laughs and pats his trolley)*
> *sà-baai-dii khráp!*
> สบายดีครับ
> = I'm fine!

**E-C1A14 · Tukkae**
> Your first Thai chat, with an elder, politely. I'm a very proud gecko.

**Reply choices (A10):** ✓ *sà-baai-dii khráp/khâ* · ✗ *sà-baai-dii mǎi?* (you answered a question
with a question: the porter answers *"sà-baai-dii"* and waits, smiling) · ✗ *châi!* (yes? yes what?
He laughs and asks again, slower).

**6. You might hear back:** *sà-wàt-dii khâ!* (a woman's hello) · *sà-baai-dii mǎi khá?* · *sà-baai-dii jâa* (a friendly aunt's "fine!")

**9. Tukkae's recap**
> Hello is sà-wàt-dii. How are you is sà-baai-dii mǎi, and I'm fine is sà-baai-dii.
> To elders and new people: always khráp or khâ, and a small wai.

**♪ Song line** *(Fon's verse 1, line 1: this lesson's line of the town's song; sung in "Learn with songs")*
> *sà-wàt-dii khâ, sà-baai-dii mǎi* · สวัสดีค่ะ สบายดีไหม
> = Hello, how are you?

### E-C1.M · Postie Mo's invitation

**Only for players at reading level 0 (§144.3). Never a gate: you can say "Not now".**

**E-C1M01 · Postie Mo** *(rings her bicycle bell at the end of the platform, waving an envelope)*
> A letter for the new arrival! Well, an invitation.

**E-C1M02 · Postie Mo**
> Thai has its own letters: when you want to read them, come to my Letter House. No rush!

### E-C1.2 · Thank you, sorry

**1. Place, time:** the platform · 5 minutes · after 1.1.
**2. Goal:** say thank you and sorry politely, and know their two answers: *yin-dii* (you're welcome) and *mâi bpen rai* (no problem, no worries).
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| khòop-khun | ขอบคุณ | thank you |
| khǒr-thôot | ขอโทษ | sorry / excuse me |
| yin-dii | ยินดี | you're welcome (the answer to thank you) |
| mâi bpen rai | ไม่เป็นไร | no problem · no worries · never mind |

**4. Scene:** The train is about to leave. Khun Thong leans out of the door with something in his wing.

**5. Dialogue**

**E-C1B01 · Stage** *(Khun Thong holds out your bag. You left it on the train.)*

**E-C1B02 · Khun Thong**
> Your bag! You'd leave your head on the train if it weren't stuck on.

**E-C1B03 · Tukkae**
> Someone helps you: say thank you. khòop-khun, plus your polite ending.

**E-C1B04 · Tukkae** *(the phrase card)*
> *khòop-khun khráp · khòop-khun khâ*
> ขอบคุณครับ · ขอบคุณค่ะ
> = Thank you

**E-C1B05 · You**
> *khòop-khun khráp/khâ*
> ขอบคุณครับ/ค่ะ
> = Thank you!

**E-C1B06 · Khun Thong** *(tips his cap; the train starts to roll)*
> *yin-dii khráp!*
> ยินดีครับ
> = You're welcome!

**E-C1B07 · Tukkae**
> yin-dii: you're welcome, my pleasure. It's the answer to khòop-khun.

**E-C1B08 · Stage** *(you turn with your bag and bump the porter's trolley. Suitcases wobble.)*

**E-C1B09 · Tukkae**
> Oops. Say sorry: khǒr-thôot.

**E-C1B10 · You**
> *khǒr-thôot khráp/khâ*
> ขอโทษครับ/ค่ะ
> = Sorry!

**E-C1B11 · The porter** *(steadying a suitcase, smiling)*
> *mâi bpen rai khráp*
> ไม่เป็นไรครับ
> = No worries!

**E-C1B12 · Tukkae**
> Sorry gets a different answer: mâi bpen rai, no problem, no worries. Thais say it all day long.

**E-C1B13 · Tukkae**
> khǒr-thôot also means excuse me, to get past someone. Handy in a market.

**Reply choices (B10):** ✓ *khǒr-thôot khráp/khâ* · ✗ *khòop-khun khráp/khâ* (thank you… for the
crash? The porter laughs: *"mâi bpen rai!"* and Tukkae hides his face).

**6. You might hear back:** *yin-dii khâ* (you're welcome) · *mâi bpen rai khráp* (no worries) · *mâi bpen rai jâ* (no worries, dear, from an elder)

**9. Tukkae's recap**
> Thank you: khòop-khun, and the answer is yin-dii.
> Sorry, or excuse me: khǒr-thôot, and the answer is mâi bpen rai.

**♪ Song line** *(Fon's verse 1, line 2: this lesson's line of the town's song; sung in "Learn with songs")*
> *khòop-khun, khǒr-thôot, mâi bpen rai* · ขอบคุณ ขอโทษ ไม่เป็นไร
> = Thank you, sorry, no worries

### E-C1.3 · I'm practising

**1. Place, time:** the station exit, Lek's motorbike-taxi stand · 6 minutes · after 1.2.
**2. Goal:** keep a fast speaker in Thai: say you don't understand, ask again and slower, and say you're practising.
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| mâi khâo-jai | ไม่เข้าใจ | I don't understand |
| phûut ìik thii dâi mǎi? | พูดอีกทีได้ไหม | Can you say it again? |
| cháa-cháa nòi | ช้า ๆ หน่อย | a bit slower, please |
| gam-lang fùek yùu | กำลังฝึกอยู่ | I'm practising |
| (understand) phûut thai dâi mǎi? | พูดไทยได้ไหม | Can you speak Thai? |

**4. Scene:** Outside the station, a row of motorbike taxis in orange vests. Lek leans on his bike, helmet on the mirror.

**5. Dialogue**

**E-C1C01 · Stage** *(Lek fires a stream of ♪ ♫ ♪ ♫ at you, all in one breath.)*

**E-C1C02 · Tukkae**
> That's Lek, fastest mouth in town. Don't panic: tell him you don't understand.

**E-C1C03 · You**
> *mâi khâo-jai khráp/khâ*
> ไม่เข้าใจครับ/ค่ะ
> = I don't understand.

**E-C1C04 · Stage** *(Lek grins and says it all again, just as fast.)*

**E-C1C05 · Tukkae**
> Ask him to say it again.

**E-C1C06 · You**
> *phûut ìik thii dâi mǎi khráp/khá?*
> พูดอีกทีได้ไหมครับ/คะ
> = Can you say it again?

**E-C1C07 · Stage** *(he says it again. A tiny bit slower. Still mostly ♪.)*

**E-C1C08 · Tukkae**
> Closer. Now: slower, please.

**E-C1C09 · You**
> *cháa-cháa nòi khráp/khâ*
> ช้า ๆ หน่อยครับ/ค่ะ
> = A bit slower, please.

**E-C1C10 · Lek** *(very slowly, like a teacher)*
> *bpai… nǎi… khráp?*
> ไป…ไหน…ครับ
> = Where… are you… going?

**E-C1C11 · Tukkae**
> He's asking where you're going, the way others say hi. You don't have to answer properly.

**E-C1C12 · Lek** *(tilting his head)*
> *phûut thai dâi mǎi khráp?*
> พูดไทยได้ไหมครับ
> = Can you speak Thai?

**E-C1C13 · Tukkae**
> He's asking if you speak Thai. Tell him the truth: you're practising!

**E-C1C14 · You**
> *gam-lang fùek yùu khráp/khâ!*
> กำลังฝึกอยู่ครับ/ค่ะ
> = I'm practising!

**E-C1C15 · Lek** *(slaps his helmet, delighted)*
> *gèng!*
> เก่ง
> = Great! (clever!)

**E-C1C16 · Stage** *(he keeps talking, slowly, all in Thai. You catch half. That's half more than this morning.)*

**E-C1C17 · Tukkae**
> Remember this: you never have to switch to English. "I'm practising" keeps the Thai coming.

**Reply choices (C14):** ✓ *gam-lang fùek yùu khráp/khâ* · ✗ *mâi khâo-jai!* (Lek, kindly: *"phûut… thai…
dâi… mǎi?"*, even slower) · ✗ *châi!* (Yes? Lek bursts into fast Thai again. Tukkae: *"Too confident. Try again."*)

**6. You might hear back:** *bpai nǎi khráp?* (fast) · *bpai… nǎi… khráp?* (slow) · *gèng!*

**9. Tukkae's recap**
> Lost? mâi khâo-jai. Again? phûut ìik thii dâi mǎi. Slower? cháa-cháa nòi.
> And when they ask if you speak Thai: gam-lang fùek yùu. I'm practising.

**♪ Song line** *(Fon's verse 1, line 3: this lesson's line of the town's song; sung in "Learn with songs")*
> *mâi khâo-jai, gôr phûut ìik thii* · ไม่เข้าใจ ก็พูดอีกที
> = Don't understand? Then say it again

**End-of-lesson card, ✨ What's new:** the town is open · Tukkae will show you around.

### E-C1.W · The town walk

**A rest, about 3 minutes. Tukkae walks ahead and you follow. Skippable.**

**E-C1W01 · Tukkae** *(Follow Tukkae · Skip the tour)*
> The station's done: want the tour? Follow my tail.

**E-C1W02 · Tukkae** *(in the square)*
> This is the square, and the big tree is the Chorus Tree. You can see it from anywhere, so you can't get lost.

**E-C1W03 · Tukkae**
> Well, you can. But less.

**E-C1W04 · Tukkae** *(pointing at a glowing lantern with a 🆕 New sign)*
> See that lantern? 🆕 means your next lesson: follow its light trail and you'll find it.

**E-C1W05 · Tukkae** *(at Market Street)*
> Market Street: food, noise, and Pa Jit's roti. You'll order one soon, in Thai.

**E-C1W06 · Tukkae** *(at the Letter House)*
> Postie Mo's Letter House. Mail, and Thai letters, if you want them.

**E-C1W07 · Tukkae** *(by a grey street with a sign: "Opens in Chapter 2")*
> Grey places open later, and the sign tells you when. No walls here, just patience.

**E-C1W08 · Tukkae** *(tapping the map button)*
> The map shows where you are and where the lantern is. If you're lost, tap it.

**E-C1W09 · Tukkae** *(the ferry to Cloud Street, then your room)*
> And this is your room. Small, but the view is free.

**E-C1W10 · Tukkae** *(Thai time 05:00–11:59, morning)*
> Rest here if you like. The town keeps real Thai time, and the market's only just waking up.

**E-C1W11 · Tukkae** *(Thai time 12:00–16:59, afternoon)*
> Rest here if you like. Come back this evening, and the whole town will have its lanterns on.

**E-C1W12 · Tukkae** *(Thai time 17:00–20:59, evening)*
> A good place to stop for today. Come back tomorrow and see the town by daylight: it's a different place.

**E-C1W13 · Tukkae** *(Thai time 21:00–04:59, night)*
> It's late, so this is a good place to stop. The town keeps real Thai time: come back tomorrow and see what's changed.

### E-C1.4 · Tunes

**1. Place, time:** the Chorus Tree, in the square · 7 minutes · the first 🆕 lantern after the walk.
**2. Goal:** hear that the same sound on a different tune is a different word; meet the five tunes.
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| maa | มา | come (mid tune) |
| máa | ม้า | horse (high tune) |
| mǎa | หมา | dog (rising tune) |
| the five tunes | เสียงวรรณยุกต์ | mid, low, falling, high, rising |

**4. Scene:** The Chorus Tree. Cloth ribbons hang from every branch and hum in the wind: five different notes.

**5. Dialogue**

**E-C1D01 · Stage** *(the ribbons hum. Tap one, then another: each sings a different note.)*

**E-C1D02 · Uncle Som** *(an old man in a straw hat, leaning on his broom)*
> Five notes. Thai has five tunes, and every word wears one.

**E-C1D03 · Uncle Som**
> Same sound, different tune, different word. Listen.

**E-C1D04 · Uncle Som** *(the phrase card)*
> *maa*
> มา
> = come

**E-C1D05 · Uncle Som** *(the phrase card)*
> *máa*
> ม้า
> = horse

**E-C1D06 · Uncle Som** *(the phrase card)*
> *mǎa*
> หมา
> = dog

**E-C1D07 · Tukkae**
> Flat for come, high for horse, up-and-over for dog. Your mouth is now a tiny zoo.

**E-C1D08 · Stage** *(a scruffy dog trots up to the tree and sits. Uncle Som points at it and raises his eyebrows.)*

**E-C1D09 · You**
> *mǎa khráp/khâ*
> หมาครับ/ค่ะ
> = It's a dog.

**E-C1D10 · Uncle Som** *(nodding)*
> *châi!*
> ใช่
> = Yes!

**E-C1D11 · Uncle Som**
> Now hum the five tunes with the ribbons: mid, low, falling, high, rising.

**E-C1D12 · Stage** *(the tune drill: the five ribbons light up one by one as you hum. One minute.)*

**E-C1D13 · Tukkae**
> From now on, every lesson starts with one minute of tunes. Like stretching, but for your ears.

**Reply choices (D09):** ✓ *mǎa khráp/khâ* · ✗ *máa khráp/khâ* (Uncle Som, laughing: *"mǎa, mâi châi
máa!"* Dog, not horse! The dog looks offended.) · ✗ *maa khráp/khâ* (come? The dog comes closer. Fair enough.)

**6. You might hear back:** *mǎa, mâi châi máa!* (dog, not horse!) · *maa nîi!* (come here!)

**9. Tukkae's recap**
> Five tunes: mid, low, falling, high, rising. maa is come, máa is horse, mǎa is dog.
> Get the tune wrong and you call a dog a horse. People will laugh, kindly.

**♪ Song line** *(Fon's verse 1, line 4: this lesson's line of the town's song; sung in "Learn with songs")*
> *maa, máa, mǎa, rórng dtaam gan* · มา ม้า หมา ร้องตามกัน
> = maa, máa, mǎa: let's sing them along

### E-C1.5 · Numbers 0–10

**1. Place, time:** the songthaew stop by the square · 8 minutes · after 1.4.
**2. Goal:** count from zero to ten fast enough to find songthaew number 3 before it leaves.
**3. Words:** a full set of 11 (the one allowed exception to the 5-word rule):

| Karaoke | Thai | Meaning |
|---|---|---|
| sǔun · nùeng · sǒrng · sǎam · sìi · hâa | ศูนย์ · หนึ่ง · สอง · สาม · สี่ · ห้า | 0 · 1 · 2 · 3 · 4 · 5 |
| hòk · jèt · bpàet · gâo · sìp | หก · เจ็ด · แปด · เก้า · สิบ | 6 · 7 · 8 · 9 · 10 |

**4. Scene:** Red songthaews (pickup trucks with two benches) pull in, each with a big number. They don't wait long.

**5. Dialogue**

**E-C1E01 · Stage** *(a songthaew roars off in a cloud of dust. A tiny grandma with a basket of lotus flowers sighs.)*

**E-C1E02 · Yai Bua**
> Oh dear. Mine is number three, and they all look the same to me.

**E-C1E03 · Tukkae**
> Thai numbers! Learn zero to ten, and we'll find hers.

**E-C1E04 · Tukkae** *(the phrase card)*
> *sǔun · nùeng · sǒrng · sǎam · sìi · hâa*
> ศูนย์ · หนึ่ง · สอง · สาม · สี่ · ห้า
> = 0 · 1 · 2 · 3 · 4 · 5

**E-C1E05 · Tukkae** *(the phrase card)*
> *hòk · jèt · bpàet · gâo · sìp*
> หก · เจ็ด · แปด · เก้า · สิบ
> = 6 · 7 · 8 · 9 · 10

**E-C1E06 · Tukkae**
> Count the songthaews before they leave! Tap each one and say its number.

**E-C1E07 · Stage** *(the counting game: number five, number eight, number one… then number three!)*

**E-C1E08 · You**
> *sǎam khráp/khâ!*
> สามครับ/ค่ะ
> = Three!

**E-C1E09 · Yai Bua** *(hurrying to it)*
> *khan thîi sǎam! khòop-khun jâ*
> คันที่สาม ขอบคุณจ้ะ
> = Number three! Thank you, dear.

**E-C1E10 · You**
> *yin-dii khráp/khâ*
> ยินดีครับ/ค่ะ
> = You're welcome.

**E-C1E11 · Tukkae**
> khan is how Thais count cars and buses, so khan thîi sǎam is vehicle number three. You'll hear it everywhere.

**E-C1E12 · Stage** *(Yai Bua waves from the back bench as the songthaew rattles away.)*

**E-C1E13 · Tukkae**
> From now on, 🔁 Again lanterns bring old words back in new places. Little errands: good for the memory, and the coins.

**Reply choices (E08):** ✓ *sǎam* · ✗ *sìi* (four? Yai Bua climbs into number four. Tukkae: *"Quick, get her out!"*) · ✗ *sǒrng* (two? It's long gone).

**6. You might hear back:** *khan thîi sǎam* (number three) · *sǎam khan* (three vehicles) · *sìp bàat* (ten baht)

**9. Tukkae's recap**
> Zero to ten: sǔun, nùeng, sǒrng, sǎam, sìi, hâa, hòk, jèt, bpàet, gâo, sìp.
> Number three, for a bus: khan thîi sǎam.

**♪ Song line** *(Fon's verse 1, line 5: this lesson's line of the town's song; sung in "Learn with songs")*
> *nùeng, sǒrng, sǎam, gâao bpai dûay gan* · หนึ่ง สอง สาม ก้าวไปด้วยกัน
> = One, two, three, we step on together

### E-C1.6 · I, you, my name

**1. Place, time:** Postie Mo's Letter House · 7 minutes · after 1.5.
**2. Goal:** say "I", "you" politely, your name and a nickname, so Mo can label your mailbox.
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| phǒm / chǎn | ผม / ฉัน | I (men / women) |
| khun | คุณ | you (polite) |
| chûe | ชื่อ | name; to be called |
| chûe-lên | ชื่อเล่น | nickname |

**4. Scene:** The Letter House: shelves of letters, and a wall of empty mailboxes. Postie Mo holds up a blank name tag.

**5. Dialogue**

**E-C1F01 · Postie Mo**
> Every new arrival gets a mailbox, so I just need your name. In Thai, please!

**E-C1F02 · Tukkae**
> First, "I": men say phǒm, women say chǎn. It's the same choice as khráp and khâ.

**E-C1F03 · Tukkae** *(the phrase card)*
> *phǒm · chǎn*
> ผม · ฉัน
> = I (men · women)

**E-C1F04 · Postie Mo**
> *khun chûe à-rai khá?*
> คุณชื่ออะไรคะ
> = What's your name?

**E-C1F05 · Tukkae**
> khun is "you", the polite way, chûe is name and à-rai is what. So: you, name, what?

**E-C1F06 · You**
> *phǒm/chǎn chûe [your name] khráp/khâ*
> ผม/ฉันชื่อ [ชื่อคุณ] ครับ/ค่ะ
> = My name is [your name].

**E-C1F07 · Postie Mo** *(squinting at the tag)*
> Thais love nicknames: short, fun, easy to shout across a market. Do you have one?

**E-C1F08 · Postie Mo**
> *chûe-lên à-rai khá?*
> ชื่อเล่นอะไรคะ
> = What's your nickname?

**E-C1F09 · Tukkae** *(type one, or pick one from a list)*
> Pick one! Mine is Tukkae, which is also what I am: I didn't think very hard.

**E-C1F10 · You**
> *chûe-lên [nickname] khráp/khâ*
> ชื่อเล่น [ชื่อเล่น] ครับ/ค่ะ
> = My nickname is [nickname].

**E-C1F11 · Stage** *(Mo writes it on your mailbox with a big flourish.)*

**E-C1F12 · Postie Mo**
> There. Now the whole town can write to you.

**E-C1F13 · Tukkae**
> And you can write back. That's how friendships start here.

**6. You might hear back:** *khun chûe à-rai khá?* · *chûe-lên à-rai?* (casual) · *chûe nâa-rák!* (cute name!)

**9. Tukkae's recap**
> I is phǒm or chǎn. You is khun. My name is: phǒm/chǎn chûe…
> And everyone here has a chûe-lên. Now so do you.

**♪ Song line** *(Fon's verse 1, line 6: this lesson's line of the town's song; sung in "Learn with songs")*
> *chǎn chûe Fǒn, láew khun lâ* · ฉันชื่อฝน แล้วคุณล่ะ
> = My name is Fon, and you?

### E-C1.7 · Where from, nice to meet you

**1. Place, time:** the square, under the Chorus Tree · 7 minutes · after 1.6.
**2. Goal:** say where you're from, ask back, and say "nice to meet you".
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| maa jàak… | มาจาก… | (I) come from… |
| khun maa jàak nǎi? | คุณมาจากไหน | Where are you from? |
| yin-dii thîi dâi rúu-jàk | ยินดีที่ได้รู้จัก | Nice to meet you |
| [your country] | (from check-in) | the name of your country in Thai |

**4. Scene:** A family sits on a mat under the Chorus Tree, sharing sticky rice. The mum waves you over.

**5. Dialogue**

**E-C1G01 · The mum** *(smiling, making room on the mat)*
> *khun maa jàak nǎi khá?*
> คุณมาจากไหนคะ
> = Where are you from?

**E-C1G02 · Tukkae**
> maa jàak is "come from" and nǎi is "where", like Lek's bpai nǎi. Same nǎi!

**E-C1G03 · You**
> *phǒm/chǎn maa jàak [your country] khráp/khâ*
> ผม/ฉันมาจาก [ประเทศของคุณ] ครับ/ค่ะ
> = I'm from [your country].

**E-C1G04 · The dad** *(the game says your country back)*
> *oh, angkrìt!*
> โอ้ อังกฤษ
> = Oh, England!

**E-C1G05 · Tukkae**
> Now ask them back. Same question, your turn.

**E-C1G06 · You**
> *khun maa jàak nǎi khráp/khá?*
> คุณมาจากไหนครับ/คะ
> = Where are you from?

**E-C1G07 · The mum**
> *maa jàak chiang-mai khâ*
> มาจากเชียงใหม่ค่ะ
> = From Chiang Mai.

**E-C1G08 · Tukkae**
> Now the lovely one. When you meet someone new, say: nice to meet you.

**E-C1G09 · You** *(with a wai)*
> *yin-dii thîi dâi rúu-jàk khráp/khâ*
> ยินดีที่ได้รู้จักครับ/ค่ะ
> = Nice to meet you.

**E-C1G10 · The kid** *(loudest of the whole family)*
> *yin-dii thîi dâi rúu-jàk!*
> ยินดีที่ได้รู้จัก
> = Nice to meet you!

**E-C1G11 · Stage** *(the kid holds out a ball of sticky rice. You know exactly what to say.)*

**E-C1G12 · You**
> *khòop-khun khráp/khâ*
> ขอบคุณครับ/ค่ะ
> = Thank you!

**Reply choices (G12):** ✓ *khòop-khun khráp/khâ* · ✗ *khǒr-thôot khráp/khâ* (sorry? For what? The kid
giggles and gives you two balls, just in case).

**6. You might hear back:** *maa jàak nǎi khá?* · *oh, angkrìt!* · *phûut thai gèng!* (you speak Thai well!)

**9. Tukkae's recap**
> Where are you from: khun maa jàak nǎi? I'm from: phǒm/chǎn maa jàak…
> And for every new friend: yin-dii thîi dâi rúu-jàk.

**♪ Song line** *(Fon's verse 1, line 7: this lesson's line of the town's song; sung in "Learn with songs")*
> *maa jàak glai, yin-dii thîi dâi rúu-jàk* · มาจากไกล ยินดีที่ได้รู้จัก
> = From far away, nice to meet you

### E-C1.8 · What is this?

**1. Place, time:** Market Street, Pa Jit's roti stall · 8 minutes · after 1.7.
**2. Goal:** ask what something is, understand the answer, and say "I'll have it" the Thai way.
**3. Words:**

| Karaoke | Thai | Meaning |
|---|---|---|
| nîi à-rai? | นี่อะไร | What is this? |
| nîi khue… | นี่คือ… | This is… |
| ao | เอา | want, take ("I'll have it") |
| rôh-dtii | โรตี | roti |
| náam | น้ำ | water |

**4. Scene:** Market Street. Stalls, steam, shouting. Every sign is ♪. Pa Jit flips roti on a hot plate.

**5. Dialogue**

**E-C1H01 · Stage** *(you point at a golden, crispy thing on Pa Jit's hot plate. It smells wonderful.)*

**E-C1H02 · Tukkae**
> Can't name it? One question opens every stall: nîi à-rai?

**E-C1H03 · You**
> *nîi à-rai khráp/khá?*
> นี่อะไรครับ/คะ
> = What is this?

**E-C1H04 · Pa Jit** *(without looking up from the pan)*
> *nîi rôh-dtii khâ*
> นี่โรตีค่ะ
> = It's roti.

**E-C1H05 · Tukkae**
> Properly it's nîi khue rôh-dtii: this is roti. Busy people drop the khue, and Pa Jit is always busy.

**E-C1H06 · Tukkae** *(the phrase card)*
> *nîi khue…*
> นี่คือ…
> = This is…

**E-C1H07 · Pa Jit**
> *ao mǎi khá?*
> เอาไหมคะ
> = Do you want one?

**E-C1H08 · Tukkae**
> Thais answer with the verb, not with yes. So say ao, "want", plus your polite ending.

**E-C1H09 · You**
> *ao khráp/khâ*
> เอาครับ/ค่ะ
> = Yes, please. (I'll have one.)

**E-C1H10 · Stage** *(Pa Jit folds in banana, drizzles condensed milk, and hands it over in paper.)*

**E-C1H11 · Stage** *(a market dog sits at your feet and stares at your roti. Pa Jit points at it: "nîi à-rai?")*

**E-C1H12 · You**
> *nîi khue mǎa khráp/khâ*
> นี่คือหมาครับ/ค่ะ
> = This is a dog.

**E-C1H13 · Pa Jit** *(laughing)*
> *châi! mǎa hǐw*
> ใช่ หมาหิว
> = Yes! A hungry dog.

**E-C1H14 · Stage** *(thirsty, you point at a cold bottle in her cooler.)*

**E-C1H15 · You**
> *nîi à-rai khráp/khá?*
> นี่อะไรครับ/คะ
> = What is this?

**E-C1H16 · Pa Jit**
> *náam khâ*
> น้ำค่ะ
> = Water.

**E-C1H17 · You**
> *ao khráp/khâ*
> เอาครับ/ค่ะ
> = Yes, please.

**E-C1H18 · Tukkae**
> Two questions, and you've got lunch. Thai is basically a key to food.

**Reply choices (H12):** ✓ *nîi khue mǎa* · ✗ *nîi khue máa* (a horse? Pa Jit nearly drops the pan
laughing) · ✗ *nîi khue rôh-dtii* (the dog agrees. It would like the roti, please).

**6. You might hear back:** *nîi rôh-dtii khâ* · *ao mǎi?* · *sìp bàat khâ* (ten baht)

**9. Tukkae's recap**
> What is this: nîi à-rai? This is: nîi khue…
> Want it? Answer with the verb: ao khráp, ao khâ.

**♪ Song line** *(Fon's verse 1, line 8: this lesson's line of the town's song; sung in "Learn with songs")*
> *nîi à-rai? nîi khue dòrk-mái* · นี่อะไร นี่คือดอกไม้
> = What's this? This is a flower

### E-C1.R · Your room

**A rest before the Duet, about 2 minutes.**

**E-C1R01 · Stage** *(your room. The Song Book lies open on the bed. Its first pages are full of words that were tunes this morning.)*

**E-C1R02 · Tukkae**
> Look: every word in here is something you can say now. This morning they were all tunes.

**E-C1R03 · Tukkae**
> Kwan said the big tree. Ready when you are.

### E-C1.★ · The First Duet

**1. Place, time:** the Chorus Tree, at whatever time it really is in Thailand · 5 minutes · after your room.
**2. Goal:** talk with Kwan using everything from Chapter 1, help her English, and hear the song open up.
**With a real player online:** a real player from the Thai side comes instead, and Kwan cheers from the bench (B-308).
**3. Words:** everything in Chapter 1, and one word from the song:

| Karaoke | Thai | Meaning |
|---|---|---|
| thoe | เธอ | you (in songs, and between close friends) |

**4. Scene:** Kwan sits on the roots of the Chorus Tree with a notebook full of English words, crossed out and written again.

**5. Dialogue**

**E-C1S01 · Kwan** *(jumping up)*
> *sà-wàt-dii khâ!*
> สวัสดีค่ะ
> = Hello!

**E-C1S02 · You**
> *sà-wàt-dii khráp/khâ. sà-baai-dii mǎi khráp/khá?*
> สวัสดีครับ/ค่ะ สบายดีไหมครับ/คะ
> = Hello! How are you?

**E-C1S03 · Kwan** *(then in English, slowly)*
> *sà-baai-dii khâ!* I… practise English all day. Is… hard!

**E-C1S04 · Tukkae**
> Your turn to be the teacher, and hers to teach you. That's a duet.

**E-C1S05 · Kwan**
> *khun chûe à-rai khá?*
> คุณชื่ออะไรคะ
> = What's your name?

**E-C1S06 · You**
> *phǒm/chǎn chûe [your name] khráp/khâ*
> ผม/ฉันชื่อ [ชื่อคุณ] ครับ/ค่ะ
> = My name is [your name].

**E-C1S07 · Kwan** *(carefully, in English: help her)*
> My… name… Kwan. Is right?

**E-C1S08 · You** *(Help her: "My name is Kwan." · Laugh and say "châi!")*
> Almost! "My name is Kwan." Perfect.

**E-C1S09 · Kwan** *(writes it in her notebook, proudly)*
> *khun maa jàak nǎi khá?*
> คุณมาจากไหนคะ
> = Where are you from?

**E-C1S10 · You**
> *phǒm/chǎn maa jàak [your country] khráp/khâ*
> ผม/ฉันมาจาก [ประเทศของคุณ] ครับ/ค่ะ
> = I'm from [your country].

**E-C1S11 · Stage** *(she points at a bird in the tree and asks something in Thai. You don't know. She asks it in English. She doesn't know either.)*

**E-C1S12 · Kwan** *(laughing)*
> *mâi khâo-jai!*
> ไม่เข้าใจ
> = I don't understand!

**E-C1S13 · You**
> *mâi bpen rai khráp/khâ!*
> ไม่เป็นไรครับ/ค่ะ
> = No worries!

**E-C1S14 · Stage** *(and it's enough. The ribbons of the Chorus Tree begin to glow. Red, gold and green flood the grey square. A khim and a guitar start to play.)*

**E-C1S15 · Stage** *(the song from the train. Fon's first verse comes out almost all in words: each lesson gave you one line. In the chorus, the first notes turn into words: chǎn… thoe… mâi… sǒrng… nùeng…)*

**E-C1S16 · Tukkae** *(the phrase card)*
> *thoe*
> เธอ
> = you (in songs, and between close friends)

**E-C1S17 · Tukkae**
> Every lesson gave you a line, and now the chorus: I, you, not, two, one. Only a few thousand to go.

**E-C1S18 · Tukkae**
> You heard each other. That's all harmony is.

**E-C1S19 · Kwan** *(with a wai)*
> See you… soon, friend!

**E-C1S20 · Stage** *(the colour keeps spreading across the square. Grey shadows you walked past all day sharpen into people: other travellers on the benches, buying roti, laughing under the Chorus Tree.)*

**E-C1S21 · You** *(thinking)*
> Wait… they were here all along?

**E-C1S22 · Tukkae**
> When a place is out of tune, people walk past each other like ghosts. Now you can see them, and they can see you.

**E-C1S23 · Tukkae**
> They're travellers like you. Some learn Thai, some learn English, and everyone here helps someone.

**E-C1S24 · You** *(What can I do here? · What's next? · Let's just walk. Ask one or both; "Let's just walk" ends the talk.)*
> What can I do here?

**E-C1S25 · Tukkae** *(if you asked "What can I do here?")*
> Anywhere in colour is yours: the square, Market Street, the Letter House, your room. No lesson needed.

**E-C1S26 · Tukkae**
> Chat under the tree, help someone with a 🙋 sign, or follow a 🔁 lantern for a small errand and a few coins.

**E-C1S27 · Tukkae** *(a traveller walks past, chatting. A small sign appears once: 🔊 You can hear people nearby, and they can hear you · [Keep it on] · [Mute everyone nearby] · You can change this any time: Settings → Voice.)*
> The town can hear now: with your mic on, people nearby hear you and you hear them. Settings can mute everyone, any time.

**E-C1S28 · Stage** *(the map opens by itself. The places in colour glow; grey places carry a small sign, "Chapter 2". Tap anywhere to close it.)*

**E-C1S29 · Tukkae** *(if you asked "What's next?")*
> This is only one square. Past the station there's a floating market, a beach, mountains… a whole country.

**E-C1S30 · Stage** *(back at the station, the departures board flickers on. A new line appears: Chapter 2 · The Floating Market.)*

**E-C1S31 · Tukkae**
> The night train goes on from here. Whenever you want more of Sanuk Lands, the board will be waiting.

**E-C1S32 · Tukkae** *(Thai time 05:00–11:59, morning)*
> And the whole day's ahead. Walk the town, say hi to someone, or head for the board.

**E-C1S33 · Tukkae** *(Thai time 12:00–16:59, afternoon)*
> Thai afternoons are hot, so grab something cold from Pa Jit first. The town's yours.

**E-C1S34 · Tukkae** *(Thai time 17:00–20:59, evening)*
> The lanterns are coming on. A good evening to walk the town and meet a few travellers.

**E-C1S35 · Tukkae** *(Thai time 21:00–04:59, night)*
> It's late in Thailand, so get some sleep. The town and the board will still be here in the morning.

**6. You might hear back:** your partner's real replies.

**9. Tukkae's recap**
> Today you said hello, thanks, sorry, your name, where you're from, and what's this. All politely.
> And you helped a friend with her English. Not bad for a first day, and this is only one square.

**Chapter 1 end card:** ✅ Chapter 1 done · the coins · ✨ (three things) the square in colour · other
travellers you can meet · the departures board · ➡️ two buttons: **Explore the town** · **To the station (Chapter 2)**.

---

# Part 2 · Thai side (Thai speakers learning English) · ฝั่งคนไทยที่เรียนภาษาอังกฤษ

**All Thai here is a draft for the owner (ร่าง รอเจ้าของเกมตรวจ).** The story and the places are
the same, mirrored: the English half of the town is the adventure. Each lesson colours in one piece
of the Song Book tables (§118). Verbs come from the owner's table (`docs/english-table/owner-table.json`).

## The title card

> **สนุกแลนด์**
> *เรียนอังกฤษ ได้เพื่อนต่างชาติ*
> เมืองที่คนไทยกับคนพูดอังกฤษมาเจอกัน คำอังกฤษที่ยังไม่รู้ จะได้ยินเป็นเสียงเพลง เรียนคำไหน ก็เข้าใจคำนั้น
> **[ เริ่มเลย ]**

### T-C1.O · บ้าน กับตั๋วรถไฟ · Home, and a ticket

**1. ที่ไหน เมื่อไร:** ห้องของคุณเอง เย็นวันธรรมดา · ราว 2 นาที · เริ่มเกม ต่อจากหน้าแรก
**2. เป้าหมาย:** รู้ว่าตัวเองเป็นใคร (นักแต่งเพลงที่ชอบเดินทาง กำลังแต่งเพลงไม่ออก) และกำลังจะไปไหน กรอกตั๋วรถไฟ ซึ่งก็คือการสร้างตัวละคร ทุกอย่างในห้องธรรมดามาก ยังไม่มีเวทมนตร์จนกว่าจะขึ้นรถไฟ
**3. คำใหม่:** ยังไม่มี

**4. ฉาก:** ตอนเย็นในห้องคุณ มองจากข้างหลังไหล่ จึงยังไม่เห็นหน้า จนถึงตอนถ่ายรูปติดตั๋ว มีโต๊ะ กีตาร์ที่มุมห้อง แผนที่บนผนัง และแล็ปท็อป

**5. บทพูด**

**T-C1O01 · ฉาก** *(สมุดเพลงเปิดค้างอยู่บนโต๊ะ ลองแตะดู)*

**T-C1O02 · คุณ** *(คิดในใจ เนื้อเพลงสี่บรรทัด ขีดฆ่าแล้วขีดฆ่าอีก)*
> เขียนวนอยู่สี่บรรทัดนี้มาเป็นอาทิตย์ ตันสนิทเลย

**T-C1O03 · ฉาก** *(จะแตะดูของในห้องก่อนก็ได้ หรือไปที่แล็ปท็อปเลยก็ได้)*

**T-C1O04 · คุณ** *(แผนที่บนผนัง ทุกหมุดมีโพสต์อิท เขียนชื่อเพลง เชียงใหม่ น่าน หลวงพระบาง…)*
> เพลงดี ๆ ของเรา ได้มาตอนออกเดินทางทั้งนั้นแหละ

**T-C1O05 · คุณ** *(เพลย์ลิสต์ในแล็ปท็อป: "เพลงฝรั่ง ฟังไม่ออกแต่ติดหู")*
> ฟังไม่ออกสักคำ แต่ร้องมั่ว ๆ ตามได้ทั้งเพลง

**T-C1O06 · คุณ** *(ตารางไวยากรณ์อังกฤษที่เขียนเอง ติดผนังไว้ เขียนไว้ได้ครึ่งเดียว)*
> ปีนี้เรียนให้จบแน่… พูดแบบนี้มาสามปีแล้ว

**T-C1O07 · คุณ** *(โทรศัพท์สั่น เพื่อนทักมา: "เพลงใหม่ถึงไหนแล้วแก 😬")*
> อย่าเพิ่งถามเลย

**T-C1O08 · ฉาก** *(จอแล็ปท็อปสว่าง เป็นหน้าเว็บรีวิวที่เที่ยว **Muang Phasa · Sanuk Lands ★ 4.9 · 2,431 รีวิว** เลื่อนดูรีวิว: "บรรยากาศดีมาก ถ่ายรูปสวยทุกมุม 📸" (ก., เชียงใหม่) · "คุณป้าร้านขนมปังเรียกเราว่า love ทุกประโยค เขินเลย" (ม.) · "ตลาดกลางคืนแถวจัตุรัสเก่า ของกินเยอะมาก ไปตอนท้องว่าง ๆ นะ" (ป.) · "พูดอังกฤษไม่เก่งก็ไม่ต้องกลัว คนที่นั่นใจดีมาก" (ส.) · "นั่งรถไฟกลางคืนไป ตื่นมาเจอพระอาทิตย์ขึ้น คุ้มทุกบาท" (จ.))*

**T-C1O09 · คุณ** *(คิดในใจ แตะรีวิวอันสุดท้าย)*
> นั่งรถไฟกลางคืน ตื่นมาดูพระอาทิตย์ขึ้น… ไม่ได้ทำอะไรแบบนี้มานานแค่ไหนแล้วเนี่ย

**T-C1O10 · คุณ** *(คิดในใจ)*
> อยู่แต่ในห้องนี้ คิดยังไงก็ไม่ออกหรอก ต้องออกไปเจออะไรใหม่ ๆ บ้าง

**T-C1O11 · คุณ** *(มองกีตาร์ที่มุมห้อง)*
> ไปเปลี่ยนบรรยากาศสักหน่อยดีกว่า เผื่อเพลงนี้จะไปต่อได้

**T-C1O12 · ฉาก** *(แถบประกาศเลื่อนขึ้นมาบนหน้าเว็บ: 🚆 **รถไฟกลางคืน รอบคืนนี้ · เหลือ 1 ที่** ปุ่ม: **จองเลย**)*

**T-C1O13 · คุณ** *(คิดในใจ ยิ้มนิด ๆ)*
> เหลือที่เดียวพอดีเลย ฟ้าส่งมาแน่ ๆ

**T-C1O14 · ฉาก** *(ตั๋วรถไฟกระดาษขึ้นเต็มจอ กรอกทีละช่อง ตัวเล็ก ๆ ข้างล่างบอกว่า แก้ไขทีหลังได้ทุกช่อง)*

**T-C1O15 · ฉาก** *(**ชื่อ:** พิมพ์ชื่อของคุณ)*

**T-C1O16 · ฉาก** *(**รูปถ่าย:** ตู้ถ่ายรูปแฟลชแวบ เลือกหน้าตาของคุณ ครั้งแรกที่ได้เห็นหน้าตัวเอง)*

**T-C1O17 · ฉาก** *(**คำนำหน้า:** นาย · นาง · นางสาว · ไม่ระบุ ใช้ตอนคุณพูดไทยในเกม นายลงท้ายครับ นางกับนางสาวลงท้ายค่ะ ไม่ระบุก็เลือกเองได้)*

**T-C1O18 · ฉาก** *(**จุดประสงค์การเดินทาง:** ทำงาน · เที่ยว · คุยกับเพื่อนต่างชาติ · สอบ · สนุก ๆ)*

**T-C1O19 · ฉาก** *(**ระดับภาษาอังกฤษ:** ยังไม่ได้เลย · ได้นิดหน่อย · พอคุยได้)*

**T-C1O20 · ฉาก** *(**ชอบเรียนแบบไหน:** เรียนตามเรื่อง + สูตรไวยากรณ์ (แนะนำ, §118.4) · เรียนจากเพลง · เน้นพูด · เน้นฟัง · ลงมือเลย)*

**T-C1O21 · ฉาก** *(ปั๊ก! ตราประทับลงบนตั๋ว จอนิ่งไปจังหวะหนึ่ง แล้วก็คว้ากระเป๋า สะพายกีตาร์ ออกจากบ้าน)*

### T-C1.P · รถไฟกลางคืน · The night train

**1. ที่ไหน เมื่อไร:** รถไฟกลางคืนไปเมืองภาษา · ราว 4 นาที · ต่อจากกรอกตั๋ว
**2. เป้าหมาย:** ข้ามเข้าสนุกแลนด์ ที่ที่เวทมนตร์เริ่มขึ้น ได้ยินคำอังกฤษคำแรกเปลี่ยนจากเสียงเพลงเป็นคำพูด ได้รู้จักลิลลี่กับตุ๊กแก ได้ยินเพลงที่ยังแต่งไม่จบ แล้วตอบรับภารกิจ
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| Hello | สวัสดี | — |
| Yes | ใช่ | — |
| I'm … | ฉันชื่อ… / ฉันคือ… | (who-table, 1.1) |

**4. ฉาก:** กลางคืน รถไฟโคลงเบา ๆ ไฟจากเมืองเล็ก ๆ วิ่งผ่านหน้าต่าง จนรถไฟวิ่งผ่านอุโมงค์ยาวเข้าสนุกแลนด์

**5. บทพูด**

**T-C1P01 · ฉาก** *(กลางคืน พนักงานตรวจตั๋วเจาะตั๋วให้ อวยพรให้เดินทางปลอดภัย คุณพิงหน้าต่าง กอดกีตาร์ไว้ แล้วก็เผลอหลับไป)*

**T-C1P02 · ฉาก** *(รถไฟลอดอุโมงค์ยาว พอพ้นออกมา นอกหน้าต่างมีแต่โคมไฟ ดาวก็ดูใกล้กว่าปกติ)*

**T-C1P03 · คุณ** *(คิดในใจ ลุกขึ้นนั่งตรง)*
> เอ๊ะ… นี่มันที่ไหนเนี่ย

**T-C1P04 · ฉาก** *(ผู้หญิงต่างชาติฝั่งตรงข้าม ยิ้มแล้วพูดอะไรบางอย่าง ในกรอบคำพูดมีแต่โน้ตเพลง ♪ ♫ ♪ ลองแตะดู)*

**T-C1P05 · ตุ๊กแก** *(ตุ๊กแกตัวกลม ๆ ปีนออกมาจากกระเป๋าคุณ)*
> หวัดดี! เราตุ๊กแกเอง ถึงสนุกแลนด์แล้วนะ ที่นี่คำไหนที่ยังไม่รู้ จะได้ยินเป็นเสียงเพลงหมด

**T-C1P06 · คุณ** *(คิดในใจ ตาค้าง)*
> เดี๋ยวนะ ตุ๊กแกพูดได้เหรอ

**T-C1P07 · ตุ๊กแก**
> พูดได้สิ ตกใจทำไม ลองเรียนสักคำ แล้วที่เขาพูดจะฟังออกเอง

**T-C1P08 · ตุ๊กแก** *(การ์ดคำ)*
> Hello
> = สวัสดี

**T-C1P09 · คุณ** *(🎤 พูดตาม หรือแตะก็ได้ ถ้ายังไม่อยากพูด)*
> Hello!
> = สวัสดี

**T-C1P10 · ฉาก** *(กรอบคำพูดของเธอส่องแสงวิบวับ ♪ ♫ ♪ กลายเป็นตัวหนังสือ ติ๊ง! คำอังกฤษคำแรกของคุณ)*

**T-C1P11 · ลิลลี่**
> Hello!
> = สวัสดี

**T-C1P12 · ลิลลี่** *(ชี้ที่ตัวเอง)*
> I'm Lily.
> = ฉันชื่อลิลลี่

**T-C1P13 · ลิลลี่** *(พูดช้า ๆ เป็นภาษาไทยแบบติด ๆ ขัด ๆ)*
> ฉัน… เรียน… ภาษาไทย คุณ… เรียน… อังกฤษ… ใช่ไหม คะ?

**T-C1P14 · ตุ๊กแก**
> ไม่ต้องอายนะ เขาก็พูดไทยผิด ๆ ถูก ๆ เหมือนกันแหละ เราช่วยเขา เขาก็ช่วยเรา

**T-C1P15 · ตุ๊กแก**
> ตอบเขาไปสิ ว่าใช่ ภาษาอังกฤษพูดว่า Yes

**T-C1P16 · คุณ** *(หรือจะตอบว่า "ใช่!" ก็ได้)*
> Yes!
> = ใช่

**T-C1P17 · ลิลลี่** *(ปรบมือ)*
> ใช่! Yes! เรา… ช่วย… กัน!

**T-C1P18 · ฉาก** *(วิทยุบนรถไฟเปิดเพลง ผู้หญิงคนหนึ่งร้องเป็นภาษาไทย คุณฟังออกทุกคำ ผู้ชายร้องตอบเป็นภาษาอังกฤษ มีแต่ ♪ แตะเพื่อฮัมตาม)*

**T-C1P19 · ลิลลี่** *(ฮัมตาม หลับตา)*
> ทุกคน… รู้จัก… เพลงนี้ ไม่มีใคร… รู้… ทุกคำ

**T-C1P20 · คุณ** *(หูนักแต่งเพลงกระดิกทันที: เอ๊ะ เพลงนี้ยังไม่จบนี่นา · ใครแต่งเนี่ย)*
> เอ๊ะ เพลงนี้ยังไม่จบนี่นา

**T-C1P21 · ตุ๊กแก**
> หูดีนี่ ไม่มีใครจำได้หรอกว่าใครแต่ง รู้แต่ว่าเมืองนี้เกิดขึ้นมาได้ก็เพราะเพลงนี้แหละ

**T-C1P22 · ฉาก** *(สมุดเพลงบนตักเปิดออกเอง หน้าว่างค่อย ๆ มีเพลงนี้เขียนขึ้นมา ท่อนผู้หญิงเป็นตัวหนังสือ ท่อนผู้ชายมีแต่ ♪ ส่วนท่อนสุดท้ายเป็นบรรทัดว่าง)*

**T-C1P23 · ตุ๊กแก**
> ท่อนผู้หญิงร้องไทย ฟังออกสบาย ๆ ท่อนผู้ชายร้องอังกฤษ เรียนได้คำไหน โน้ตตรงนั้นก็กลายเป็นคำ

**T-C1P24 · ลิลลี่** *(ชูสมุดของตัวเอง หน้าเดียวกัน แต่กลับด้าน)*
> สมุด… ฉัน… เพลงเดียวกัน ท่อน… ของคุณ… เป็น ♪

**T-C1P25 · ตุ๊กแก**
> ท่อนที่เราฟังไม่ออก เขาฟังออก ท่อนที่เขาฟังไม่ออก เราฟังออก มารวมกันก็ครบทั้งเพลงพอดี

**T-C1P26 · ตุ๊กแก** *(แตะบรรทัดว่าง เสียงเบาลง)*
> เมืองนี้เงียบลงทุกวัน แล้วก็ไม่มีใครแต่งเพลงนี้ต่อได้สักคน

**T-C1P27 · ตุ๊กแก** *(ทำหน้าเขิน ๆ)*
> ขอโทษนะ เราแอบนั่งในกระเป๋ามาตั้งแต่สถานี เลยเผลออ่านสมุดไปแล้ว สี่บรรทัด ขีดทิ้งไปสิบเอ็ดรอบ ใช่ไหมล่ะ

**T-C1P28 · ตุ๊กแก**
> คุณเป็นนักแต่งเพลงใช่ไหม ช่วยเราแต่งเพลงนี้ให้จบหน่อยได้ไหม

**T-C1P29 · คุณ** *(ได้เลย! · แล้วจะได้อะไรล่ะ)*
> ได้เลย!

**T-C1P30 · ตุ๊กแก** *(เฉพาะถ้าถามว่าจะได้อะไร แล้วคุณก็ตอบตกลง)*
> ขนมไง! แถมเพลงที่ตันอยู่ อาจจะไปต่อได้ระหว่างทางก็ได้นะ

**T-C1P31 · ฉาก** *(หน้าสมุดเรืองแสง แล้วมีหัวข้อใหม่เขียนขึ้นมาเอง: **เพลงที่ยังไม่จบ** ภารกิจหลักของคุณ)*

**T-C1P32 · ขุนทอง** *(คนตรวจตั๋วไม่ใช่คนเดิมแล้ว เป็นนกขุนทองใส่หมวก ประกาศสองภาษา)*
> ถึงแล้วครับ สถานีเมืองภาษา! Muang Phasa! ระวังช่องว่างระหว่างรถกับชานชาลา อย่าลืมสัมภาระนะครับ

**T-C1P33 · ฉาก** *(สถานีเป็นสีเทา เงียบ ๆ ใคร ๆ ก็พูดกันเป็นโน้ตเพลง โปสเตอร์บนผนังเขียนว่า ONE VOICE. ONE WAY.)*

**T-C1P34 · ตุ๊กแก** *(มองโปสเตอร์ แล้วมองชานชาลาสีเทา)*
> เห็นไหม พอคนเลิกฟังกัน เพลงก็เงียบ เมืองก็เงียบตาม

**T-C1P35 · ลิลลี่** *(โบกมือจากประตูรถไฟ)*
> เจอกัน… ที่ต้นไม้… ใหญ่!

**T-C1P36 · ตุ๊กแก**
> ไปกันเถอะ ไปทำให้เพลงพวกนี้ฟังออกกัน

### T-C1.1 · ทักทายให้ถูก · Hello, properly

**1. ที่ไหน เมื่อไร:** ชานชาลา · 5 นาที · หลังลงจากรถไฟ
**2. เป้าหมาย:** ทักทายตอนเช้า ถามว่าสบายดีไหม และตอบได้
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| Hi | หวัดดี (เป็นกันเอง) | — |
| Good morning | สวัสดี (ทักตอนเช้า) | — |
| How are you? | สบายดีไหม | — |
| I'm fine, thanks. | สบายดี ขอบคุณ | Who-table: **I am** |

**4. ฉาก:** ชานชาลา พนักงานยกกระเป๋าจากฝั่งอังกฤษ ผมหงอก เข็นรถเข็นเสียงเอี๊ยดอ๊าดมาหยุดข้างคุณ

**5. บทพูด**

**T-C1A01 · ฉาก** *(พนักงานยกกระเป๋ายิ้มแล้วพูดว่า ♪ ♫ ลองแตะดู)*

**T-C1A02 · ตุ๊กแก**
> ตอนเช้า ฝรั่งเขาทักกันว่า Good morning ลองฟังดู

**T-C1A03 · พนักงานยกกระเป๋า**
> Good morning!
> = สวัสดี (ทักตอนเช้า)

**T-C1A04 · คุณ**
> Good morning!
> = สวัสดี (ทักตอนเช้า)

**T-C1A05 · พนักงานยกกระเป๋า**
> How are you?
> = สบายดีไหม

**T-C1A06 · ตุ๊กแก**
> เขาถามว่าสบายดีไหม ตอบไปเลยว่า I'm fine, thanks ไม่ต้องไหว้นะ ยิ้มให้ก็พอ

**T-C1A07 · คุณ**
> I'm fine, thanks.
> = สบายดี ขอบคุณนะ

**T-C1A08 · ตุ๊กแก**
> อย่าลืมถามเขากลับด้วย ฝรั่งถือนะ ตอบแล้วเงียบ เหมือนไม่อยากคุยต่อ

**T-C1A09 · คุณ**
> How are you?
> = แล้วคุณล่ะ สบายดีไหม

**T-C1A10 · พนักงานยกกระเป๋า** *(หัวเราะ ตบรถเข็นเบา ๆ)*
> I'm fine!
> = สบายดี

**T-C1A11 · ตุ๊กแก**
> I'm ก็คือ I am แบบย่อ จำไว้เลย I ต้องคู่กับ am ตลอด

**T-C1A12 · ฉาก** *(สมุดเพลงเปิดเอง ช่องแรกในตารางมีสีขึ้นมา: I · am)*

**T-C1A13 · ตุ๊กแก**
> ถ้าเป็นเพื่อนกัน ทัก Hi ก็พอ แต่ถ้าเป็นผู้ใหญ่ที่เพิ่งเจอ Good morning จะดูสุภาพกว่า

**T-C1A14 · ตุ๊กแก** *(การ์ดคำ)*
> Hi!
> = หวัดดี (เป็นกันเอง)

**ตัวเลือกคำตอบ (A07):** ✓ *I'm fine, thanks.* · ✗ *Good morning!* (ทักซ้ำ คุณลุงงงนิดนึง
แต่ก็ทักกลับมาอีกรอบ) · ✗ *Yes!* (ใช่อะไรนะ คุณลุงหัวเราะ แล้วถามช้า ๆ อีกที)

**6. อาจได้ยินตอบกลับ:** *Hi there!* · *How are you doing?* · *Morning!*

**9. สรุปจากตุ๊กแก**
> เช้า ๆ ทัก Good morning ถามสบายดีไหม How are you? ตอบ I'm fine, thanks
> แล้วอย่าลืมถามกลับ ส่วน I ต้องคู่กับ am นะ

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 1: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> Hello, good morning, how are you?
> = สวัสดี (ทักตอนเช้า) สบายดีไหม

### T-C1.2 · ขอบคุณ ขอโทษ · Thank you, sorry

**1. ที่ไหน เมื่อไร:** ชานชาลา · 5 นาที · หลังบทที่ 1.1
**2. เป้าหมาย:** ขอบคุณ ขอโทษ ขอทาง และตอบให้ถูกคำ (ขอบคุณตอบว่า You're welcome ขอโทษตอบว่า That's OK)
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| Thank you | ขอบคุณ | — |
| You're welcome | ยินดี (ตอบคำขอบคุณ) | — |
| Sorry | ขอโทษ (เมื่อทำผิด) | — |
| Excuse me | ขอโทษนะ (ขอทาง เรียกคน) | — |

**4. ฉาก:** รถไฟกำลังจะออก ขุนทองชะโงกออกมาจากประตู ถืออะไรบางอย่างไว้ใต้ปีก

**5. บทพูด**

**T-C1B01 · ฉาก** *(ขุนทองยื่นกระเป๋าให้คุณ ลืมไว้บนรถไฟ)*

**T-C1B02 · ขุนทอง**
> กระเป๋าครับ! ขี้ลืมขนาดนี้ ระวังลืมหัวไว้บนรถไฟด้วยนะครับ

**T-C1B03 · ตุ๊กแก**
> มีคนช่วย ก็ขอบคุณเขาสิ ภาษาอังกฤษพูดว่า Thank you

**T-C1B04 · คุณ**
> Thank you!
> = ขอบคุณ

**T-C1B05 · ขุนทอง** *(แตะหมวก รถไฟเริ่มเคลื่อน)*
> You're welcome!
> = ยินดีครับ

**T-C1B06 · ตุ๊กแก**
> You're welcome ใช้ตอบตอนคนขอบคุณเรา แต่ถ้าไปชนใครเข้า อย่าเผลอพูดคำนี้นะ

**T-C1B07 · ฉาก** *(คุณหันกลับมาพร้อมกระเป๋า แล้วชนรถเข็นของพนักงานยกกระเป๋า กระเป๋าเดินทางโยกเยก)*

**T-C1B08 · ตุ๊กแก**
> อุ๊ย! ขอโทษเขาเร็ว พูดว่า Sorry

**T-C1B09 · คุณ**
> Sorry!
> = ขอโทษ

**T-C1B10 · พนักงานยกกระเป๋า** *(จับกระเป๋าไว้ แล้วยิ้ม)*
> That's OK!
> = ไม่เป็นไร

**T-C1B11 · ตุ๊กแก**
> เหมือนบ้านเราเลย ขอบคุณ ตอบว่ายินดี ก็คือ You're welcome ขอโทษ ตอบว่าไม่เป็นไร ก็คือ That's OK

**T-C1B12 · ฉาก** *(คนกลุ่มหนึ่งยืนคุยกันขวางทางออก คุณต้องเดินผ่าน)*

**T-C1B13 · ตุ๊กแก**
> จะขอทางหรือเรียกใคร ใช้ Excuse me นะ ไม่ใช่ Sorry เพราะเรายังไม่ได้ทำอะไรผิดเลย

**T-C1B14 · คุณ**
> Excuse me.
> = ขอโทษนะ ขอทางหน่อย

**T-C1B15 · ฉาก** *(ทุกคนหลบให้ แล้วยิ้มให้คุณ)*

**ตัวเลือกคำตอบ (B14):** ✓ *Excuse me.* · ✗ *Sorry!* (ทุกคนหันมามอง ทำอะไรผิดหรือเปล่า ตุ๊กแกกระซิบ
*"ยังไม่ได้ชนใครเลยนะ"*) · ✗ *You're welcome!* (ไม่มีใครขอบคุณเลย แต่ทุกคนก็หลบให้ งง ๆ)

**6. อาจได้ยินตอบกลับ:** *No worries!* · *That's OK* · *Cheers!* (ขอบใจนะ แบบอังกฤษ)

**9. สรุปจากตุ๊กแก**
> ขอบคุณ Thank you ตอบ You're welcome ขอโทษ Sorry ตอบ That's OK
> ส่วนขอทางหรือเรียกคน ใช้ Excuse me

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 2: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> Thank you, sorry, that's OK
> = ขอบคุณ ขอโทษ ไม่เป็นไร

### T-C1.3 · พูดอีกที ช้า ๆ · Again, slowly

**1. ที่ไหน เมื่อไร:** หน้าสถานี มุมของแบร์รี่ · 6 นาที · หลังบทที่ 1.2
**2. เป้าหมาย:** คุยกับคนพูดเร็วให้ได้ โดยไม่ต้องหนีกลับมาพูดไทย
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| Sorry, I don't understand. | ขอโทษ ฟังไม่ออก | — |
| Can you say it again? | พูดอีกทีได้ไหม | Verb book: **say** |
| Slowly, please. | ช้า ๆ หน่อย | — |
| I'm learning English. | กำลังเรียนภาษาอังกฤษอยู่ | Verb book: **learn** |
| Listen! | ฟังนะ | Verb book: **listen** |

**4. ฉาก:** หน้าสถานี แบร์รี่ใส่กางเกงช้าง นั่งดีดกีตาร์ หมวกหงายอยู่ข้างเท้า

**5. บทพูด**

**T-C1C01 · ฉาก** *(แบร์รี่หยุดดีดกีตาร์ แล้วพูดกับคุณเร็วปรื๋อ ♪ ♫ ♪ ♫ ไม่หยุดหายใจ)*

**T-C1C02 · ตุ๊กแก**
> นั่นแบร์รี่ มาเที่ยวสองอาทิตย์ อยู่ยาวมาสิบปี ฟังไม่ทัน ก็บอกเขาไปตรง ๆ เลย

**T-C1C03 · คุณ**
> Sorry, I don't understand.
> = ขอโทษ ฟังไม่ออก

**T-C1C04 · ฉาก** *(แบร์รี่ยิ้มกว้าง แล้วพูดเร็วเท่าเดิมอีกรอบ)*

**T-C1C05 · ตุ๊กแก**
> ให้เขาพูดใหม่อีกที

**T-C1C06 · คุณ**
> Can you say it again?
> = พูดอีกทีได้ไหม

**T-C1C07 · ฉาก** *(เขาพูดอีกรอบ ช้าลงนิดเดียว ยังเป็น ♪ อยู่เกือบหมด)*

**T-C1C08 · ตุ๊กแก**
> ใกล้แล้ว ขอให้ช้าลงอีกหน่อย

**T-C1C09 · คุณ**
> Slowly, please.
> = ช้า ๆ หน่อยนะ

**T-C1C10 · แบร์รี่** *(พูดช้ามาก ๆ เหมือนครู)*
> Where… are… you… going?
> = จะไปไหน

**T-C1C11 · ตุ๊กแก**
> เขาถามว่าจะไปไหน ยังไม่ต้องตอบยาว บอกไปก่อนว่ากำลังเรียนภาษาอังกฤษอยู่

**T-C1C12 · คุณ**
> I'm learning English!
> = กำลังเรียนภาษาอังกฤษอยู่

**T-C1C13 · แบร์รี่** *(ดีใจ ดีดกีตาร์ดังแก๊ง)*
> Great! Listen!
> = เยี่ยมเลย! ฟังนะ

**T-C1C14 · ฉาก** *(เขาร้องเพลงช้า ๆ ทีละคำ ฟังทันครึ่งนึงแล้ว ทั้งที่เมื่อเช้ายังฟังไม่ออกสักคำ)*

**T-C1C15 · ตุ๊กแก**
> จำไว้นะ ไม่ต้องหนีกลับไปพูดไทย บอกเขาว่า I'm learning English เดี๋ยวเขาก็พูดช้าลงให้เอง

**T-C1C16 · ฉาก** *(สมุดคำกริยาเปิดหน้าแรก say · listen · learn มีสีขึ้นมา)*

**T-C1C17 · ตุ๊กแก**
> say พูด listen ฟัง learn เรียน สามคำแรกเข้าสมุดคำกริยาแล้ว

**ตัวเลือกคำตอบ (C12):** ✓ *I'm learning English!* · ✗ *Yes!* (แบร์รี่ได้ใจ พูดเร็วกว่าเดิมอีก ตุ๊กแก: *"มั่นใจไปนิด ลองใหม่"*)
· ✗ *Thank you!* (แบร์รี่ตอบ *"You're welcome!"* แล้วรอว่าคุณจะไปไหน)

**6. อาจได้ยินตอบกลับ:** *No problem!* · *Where are you going?* (เร็ว แล้วช้า)

**9. สรุปจากตุ๊กแก**
> ฟังไม่ทัน Sorry, I don't understand ให้พูดใหม่ Can you say it again? ให้ช้าลง Slowly, please
> แล้วบอกเขาว่า I'm learning English เดี๋ยวเขาช่วยเอง

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 3: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> Say it again, slowly, please
> = พูดอีกทีได้ไหม ช้า ๆ หน่อยนะ

**การ์ดจบบท ✨ มีอะไรใหม่:** เมืองเปิดแล้ว · ตุ๊กแกจะพาเดินดูรอบเมือง

### T-C1.W · เดินดูเมือง · The town walk

**พักสั้น ๆ ราว 3 นาที ตุ๊กแกเดินนำ คุณเดินตาม ข้ามได้**

**T-C1W01 · ตุ๊กแก** *(เดินตามตุ๊กแก · ข้ามไปก่อน)*
> สถานีเสร็จแล้ว ไปเดินดูเมืองไหม ตามหางเรามา

**T-C1W02 · ตุ๊กแก** *(ที่ลานกลางเมือง)*
> นี่ลานกลางเมือง ต้นใหญ่นั่นคือต้นไม้ร้องเพลง เดินไปไหนก็เห็น หลงยาก

**T-C1W03 · ตุ๊กแก**
> หลงได้นะ แต่ยากหน่อย

**T-C1W04 · ตุ๊กแก** *(ชี้โคมที่ส่องแสง มีป้าย 🆕 ใหม่)*
> เห็นโคมนั่นไหม 🆕 คือบทเรียนต่อไป เดินตามแสงไปก็เจอ

**T-C1W05 · ตุ๊กแก** *(ที่ถนนตลาด)*
> ถนนตลาด ฝั่งอังกฤษมีร้านเบเกอรี่ หอมไปทั้งถนน เดี๋ยวได้มาสั่งเป็นภาษาอังกฤษ

**T-C1W06 · ตุ๊กแก** *(ที่บ้านจดหมาย มีตู้ไปรษณีย์สีแดงตั้งอยู่หน้าประตู)*
> บ้านจดหมายของโม ตู้แดงนั่นมาจากฝั่งอังกฤษ ส่งจดหมายข้ามฝั่งได้

**T-C1W07 · ตุ๊กแก** *(ถนนสีเทาที่มีป้าย "เปิดในตอนที่ 2")*
> ที่ที่ยังเป็นสีเทา คือยังไม่เปิด ป้ายบอกไว้ว่าเปิดตอนไหน ไม่ได้ห้ามนะ แค่ต้องรอหน่อย

**T-C1W08 · ตุ๊กแก** *(แตะปุ่มแผนที่)*
> แผนที่บอกว่าเราอยู่ตรงไหน โคมอยู่ตรงไหน หลงเมื่อไหร่ ก็กดดู

**T-C1W09 · ตุ๊กแก** *(เรือข้ามไปถนนเมฆ แล้วเข้าห้อง)*
> ห้องของคุณ เล็กไปหน่อย แต่วิวฟรีนะ

**T-C1W10 · ตุ๊กแก** *(เวลาไทย 05:00–11:59 เช้า)*
> จะพักตรงนี้ก่อนก็ได้ เมืองนี้เดินตามเวลาไทยจริง ตอนนี้ตลาดเพิ่งเริ่มเปิดเลย

**T-C1W11 · ตุ๊กแก** *(เวลาไทย 12:00–16:59 บ่าย)*
> จะพักตรงนี้ก่อนก็ได้ ตกเย็นกลับมาดูนะ โคมจะติดทั้งเมือง

**T-C1W12 · ตุ๊กแก** *(เวลาไทย 17:00–20:59 เย็น)*
> วันนี้พักตรงนี้ก่อนก็ได้ พรุ่งนี้กลับมาดูเมืองตอนกลางวันบ้าง หน้าตาไม่เหมือนกันเลยนะ

**T-C1W13 · ตุ๊กแก** *(เวลาไทย 21:00–04:59 ดึก)*
> ดึกแล้ว พักตรงนี้ก่อนเถอะ เมืองนี้เดินตามเวลาไทยจริง พรุ่งนี้มาดูกันว่ามีอะไรเปลี่ยนไปบ้าง

### T-C1.4 · เสียงสั้น เสียงยาว · Sounds

**1. ที่ไหน เมื่อไร:** ต้นไม้ร้องเพลง กลางลาน · 7 นาที · โคม 🆕 ดวงแรกหลังเดินดูเมือง
**2. เป้าหมาย:** ได้ยินว่าเสียงยาวกับเสียงสั้นเปลี่ยนความหมาย และอย่าลืมเสียงท้ายคำ
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| ship | เรือ (เสียงสั้น) | — |
| sheep | แกะ (เสียงยาว) | — |
| Sit! | นั่ง | Verb book: **sit** |
| Eat! | กิน | Verb book: **eat** |
| rice | ข้าว (มีเสียง ซ ท้ายคำ) | — |

**4. ฉาก:** ต้นไม้ร้องเพลง ริบบิ้นผ้าทุกกิ่งส่งเสียงตามลม ยาวบ้าง สั้นบ้าง ยายแม็กกี้นั่งถักไหมพรมอยู่ใต้ต้น

**5. บทพูด**

**T-C1D01 · ฉาก** *(ริบบิ้นส่งเสียง ลองแตะเส้นหนึ่ง แล้วอีกเส้น เสียงยาวบ้าง สั้นบ้าง)*

**T-C1D02 · ยายแม็กกี้** *(คุณยายผมขาว หมวกฟาง ไม้ถักไหมพรมในมือ)*
> ฟังนะหลาน ภาษาอังกฤษมีเสียงยาวเสียงสั้น ลากผิดนิดเดียว ความหมายเปลี่ยนเลยนะจ๊ะ

**T-C1D03 · ยายแม็กกี้** *(การ์ดคำ)*
> ship
> = เรือ (เสียงสั้น)

**T-C1D04 · ยายแม็กกี้** *(การ์ดคำ)*
> sheep
> = แกะ (เสียงยาว)

**T-C1D05 · ตุ๊กแก**
> ship สั้น ๆ ห้วน ๆ sheep ลากยาวเหมือนแกะร้อง แบ๊~

**T-C1D06 · ฉาก** *(แกะตัวหนึ่งเดินมาที่ต้นไม้ ยายแม็กกี้ชี้แล้วเลิกคิ้ว What's that?)*

**T-C1D07 · คุณ**
> A sheep!
> = แกะ

**T-C1D08 · ยายแม็กกี้** *(พยักหน้า)*
> ใช่แล้ว แกะจ้ะ เก่งมาก มานั่งข้างยายนี่มา

**T-C1D09 · ยายแม็กกี้** *(ตบที่นั่งข้าง ๆ แล้วยื่นขนมปังให้)*
> Sit! Eat!
> = นั่งก่อนสิ กินก่อนนะ

**T-C1D10 · ตุ๊กแก**
> sit เสียงสั้น eat เสียงยาว เหมือน ship กับ sheep เป๊ะเลย

**T-C1D11 · ยายแม็กกี้**
> Rice?
> = กินข้าวไหม

**T-C1D12 · ตุ๊กแก**
> ระวังเสียงท้ายด้วย rice ต้องมีเสียง ซ ปิดท้าย ถ้าพูดแค่ ไร ฝรั่งงงแน่

**T-C1D13 · คุณ**
> Rice, please!
> = ขอข้าวหน่อย

**T-C1D14 · ฉาก** *(ฝึกเสียงหนึ่งนาที ริบบิ้นห้าเส้นส่งเสียงทีละเส้น ship · sheep · sit · eat · rice ให้คุณพูดตาม)*

**T-C1D15 · ตุ๊กแก**
> ต่อไปทุกบทจะเริ่มด้วยฝึกเสียงหนึ่งนาที เหมือนวอร์มก่อนวิ่ง แต่วอร์มหูแทน

**ตัวเลือกคำตอบ (D07):** ✓ *A sheep!* · ✗ *A ship!* (ยายแม็กกี้หัวเราะ *"A ship? ทะเลอยู่ไหนล่ะจ๊ะ"*
แกะทำหน้าไม่พอใจ)

**6. อาจได้ยินตอบกลับ:** *Rice or bread?* · *Sit down, dear.*

**9. สรุปจากตุ๊กแก**
> ship สั้น sheep ยาว sit สั้น eat ยาว
> และเสียงท้ายคำก็สำคัญ rice ไม่ใช่ ไร

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 4: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> A ship, a sheep, come sit and eat
> = เรือ แกะ มานั่งกินด้วยกัน

### T-C1.5 · ตัวเลข 0–10 · Numbers

**1. ที่ไหน เมื่อไร:** ป้ายรถเมล์ฝั่งอังกฤษ ข้างจุดจอดสองแถว · 8 นาที · หลังบทที่ 1.4
**2. เป้าหมาย:** นับศูนย์ถึงสิบให้ทัน ช่วยคุณตาหารถเมล์สายสามก่อนรถออก
**3. คำใหม่:** ครบชุด 11 คำ (ข้อยกเว้นเดียวของกฎ 5 คำ)

| English | ความหมาย | Table piece |
|---|---|---|
| zero · one · two · three · four · five | ศูนย์ · หนึ่ง · สอง · สาม · สี่ · ห้า | — |
| six · seven · eight · nine · ten | หก · เจ็ด · แปด · เก้า · สิบ | — |

**4. ฉาก:** รถเมล์สองชั้นสีแดงเข้ามาจอดทีละคัน แต่ละคันมีเลขใหญ่ ๆ จอดไม่นาน

**5. บทพูด**

**T-C1E01 · ฉาก** *(รถเมล์คันหนึ่งแล่นออกไป คุณตาถือร่มคันยาว ถอนหายใจ)*

**T-C1E02 · คุณตา**
> ตายจริง สายสามของตาคันไหนล่ะเนี่ย หน้าตาเหมือนกันไปหมด

**T-C1E03 · ตุ๊กแก**
> เลขภาษาอังกฤษไง! เรียนแล้วไปช่วยคุณตากัน ศูนย์ถึงสิบ

**T-C1E04 · ตุ๊กแก** *(การ์ดคำ)*
> zero · one · two · three · four · five
> = ศูนย์ · หนึ่ง · สอง · สาม · สี่ · ห้า

**T-C1E05 · ตุ๊กแก** *(การ์ดคำ)*
> six · seven · eight · nine · ten
> = หก · เจ็ด · แปด · เก้า · สิบ

**T-C1E06 · ตุ๊กแก**
> นับให้ทันก่อนรถออก แตะทีละคัน แล้วพูดเลขออกมา

**T-C1E07 · ฉาก** *(เกมนับรถ สายห้า สายแปด สายหนึ่ง… แล้วก็สายสาม!)*

**T-C1E08 · คุณ**
> Three!
> = สาม

**T-C1E09 · คุณตา** *(รีบเดินไปที่รถ)*
> Number three! Thank you!
> = สายสาม ขอบใจนะ

**T-C1E10 · คุณ**
> You're welcome!
> = ยินดีครับ/ค่ะ

**T-C1E11 · ตุ๊กแก**
> three ไม่ใช่ ทรี นะ ตรง th ให้แลบปลายลิ้นแตะฟันหน้านิดนึง แล้วเป่าลมออก

**T-C1E12 · ตุ๊กแก**
> th ทุกคำทำแบบเดียวกันหมด แลบลิ้นแตะฟันแล้วเป่าลม เช่น thank you, think, Thursday, bath

**T-C1E13 · ตุ๊กแก**
> ส่วน this, that, the ก็แลบลิ้นเหมือนกัน แค่เปล่งเสียงออกมาด้วย ลองพูด thank you อีกทีสิ

**T-C1E14 · ฉาก** *(คุณตาโบกมือจากชั้นบนของรถเมล์)*

**T-C1E15 · ตุ๊กแก**
> ต่อไปจะมีโคม 🔁 ชวนเอาคำเก่าไปใช้ที่ใหม่ ๆ จำได้แม่นขึ้น แถมได้เหรียญด้วย

**ตัวเลือกคำตอบ (E08):** ✓ *Three!* · ✗ *Four!* (คุณตาขึ้นสายสี่ไปแล้ว ตุ๊กแก: *"เร็ว ๆ ไปเรียกคุณตาลงมา!"*)
· ✗ *Tree!* (ต้นไม้? คุณตามองไปที่ต้นไม้ร้องเพลง งงเลย)

**6. อาจได้ยินตอบกลับ:** *Platform three* · *Three buses* · *Number seven!*

**9. สรุปจากตุ๊กแก**
> zero, one, two, three, four, five, six, seven, eight, nine, ten
> three ตรง th แลบลิ้นแตะฟันแล้วเป่าลม ไม่งั้นจะกลายเป็น tree ต้นไม้ th คำอื่นก็ทำแบบเดียวกัน

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 5: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> One, two, three, we're on our way
> = หนึ่ง สอง สาม ออกเดินทางกัน

### T-C1.6 · ฉันกับคุณ ชื่อของฉัน · I and you, my name

**1. ที่ไหน เมื่อไร:** บ้านจดหมายของโม · 7 นาที · หลังบทที่ 1.5
**2. เป้าหมาย:** บอกชื่อ ถามชื่อ ให้โมเขียนชื่อบนตู้จดหมาย
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| What's your name? | คุณชื่ออะไร | Who-table: **your** |
| My name is… | ฉันชื่อ… | Who-table: **my** |
| You are… | คุณคือ… | Who-table: **you are** |
| See you! | แล้วเจอกัน | Verb book: **see** |

**4. ฉาก:** บ้านจดหมาย ตู้ไปรษณีย์สีแดงฝั่งอังกฤษตั้งอยู่หน้าประตู ผนังเต็มไปด้วยตู้จดหมายว่าง ๆ โมถือป้ายชื่อเปล่า

**5. บทพูด**

**T-C1F01 · โม**
> คนมาใหม่ได้ตู้จดหมายคนละตู้นะ ฝั่งนี้เขียนชื่อเป็นภาษาอังกฤษ บอกชื่อมาเป็นภาษาอังกฤษเลย

**T-C1F02 · โม**
> What's your name?
> = คุณชื่ออะไร

**T-C1F03 · ตุ๊กแก**
> your แปลว่าของคุณ เขาถามว่าคุณชื่ออะไร ตอบว่า My name is… ได้เลย

**T-C1F04 · คุณ**
> My name is [your name].
> = ฉันชื่อ [ชื่อคุณ]

**T-C1F05 · โม** *(เขียนชื่อบนตู้ แล้วยิ้ม)*
> ทีนี้ลองถามชื่อฉันบ้างสิ

**T-C1F06 · คุณ**
> What's your name?
> = คุณชื่ออะไร

**T-C1F07 · โม**
> I'm Mo. You are [your name]!
> = ฉันโม ส่วนคุณก็ [ชื่อคุณ] นี่เอง

**T-C1F08 · ตุ๊กแก**
> I คู่กับ am ส่วน you คู่กับ are ตารางได้อีกช่องแล้ว

**T-C1F09 · ฉาก** *(ตารางในสมุดเพลงมีสีขึ้นอีกแถว: You · are · your ใต้ I · am · my)*

**T-C1F10 · โม** *(โบกมือ)*
> See you!
> = แล้วเจอกันนะ

**T-C1F11 · ตุ๊กแก**
> see แปลว่าเห็น See you! ก็เลยแปลว่าแล้วเจอกัน อีกคำเข้าสมุดคำกริยาแล้ว

**T-C1F12 · คุณ**
> See you!
> = แล้วเจอกัน

**ตัวเลือกคำตอบ (F04):** ✓ *My name is…* · ✗ *Your name is…* (โมหัวเราะ *"ชื่อฉันเหรอ ฉันชื่อโมนะ"* ตุ๊กแก:
*"my ของเรา your ของคุณ"*)

**6. อาจได้ยินตอบกลับ:** *What's your name?* · *Nice name!*

**9. สรุปจากตุ๊กแก**
> ถามชื่อ What's your name? ตอบ My name is…
> my ของฉัน your ของคุณ I am, you are

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 6: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> My name is Tom, and what's your name?
> = ฉันชื่อทอม แล้วเธอชื่ออะไร

### T-C1.7 · เขา เรา พวกเขา · He, she, we, they

**1. ที่ไหน เมื่อไร:** ลานกลางเมือง ใต้ต้นไม้ร้องเพลง · 7 นาที · หลังบทที่ 1.6
**2. เป้าหมาย:** บอกว่ามาจากไหน แนะนำคนอื่นด้วย he, she, we, they
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| from | จาก | — |
| he is | เขา (ผู้ชาย) เป็น… | Who-table: **he is** |
| she is | เขา (ผู้หญิง) เป็น… | Who-table: **she is** |
| we are | พวกเรา เป็น… | Who-table: **we are** |
| they are | พวกเขา เป็น… | Who-table: **they are** |

**4. ฉาก:** ครอบครัวจากฝั่งอังกฤษปูผ้านั่งปิกนิกใต้ต้นไม้ร้องเพลง มีแซนด์วิชกับชาร้อน คุณแม่โบกมือเรียก

**5. บทพูด**

**T-C1G01 · คุณแม่** *(ขยับที่บนผ้าให้)*
> Where are you from?
> = มาจากไหน

**T-C1G02 · ตุ๊กแก**
> from แปลว่าจาก ตอบไปว่า I'm from Thailand

**T-C1G03 · คุณ**
> I'm from Thailand.
> = มาจากเมืองไทย

**T-C1G04 · คุณแม่** *(ชี้ลูก ๆ แล้วชี้ตัวเอง)*
> We are from London.
> = เรามาจากลอนดอน

**T-C1G05 · ตุ๊กแก**
> we คือพวกเรา คู่กับ are ทีนี้แนะนำเราให้เขารู้จักหน่อย

**T-C1G06 · คุณ** *(ชี้ตุ๊กแก)*
> He is Tukkae. He is a gecko.
> = นี่ตุ๊กแก เป็นตุ๊กแกจริง ๆ ด้วย

**T-C1G07 · ลูกสาว** *(เด็กหญิงหัวเราะคิกคัก)*
> A gecko!
> = ตุ๊กแก!

**T-C1G08 · ตุ๊กแก**
> ภาษาไทยใช้ เขา คำเดียวจบ แต่ภาษาอังกฤษต้องเลือก ผู้ชาย he ผู้หญิง she

**T-C1G09 · คุณ** *(หันไปทางคุณแม่)*
> She is from London.
> = เขา (ผู้หญิง) มาจากลอนดอน

**T-C1G10 · ตุ๊กแก**
> แล้วถ้าทั้งครอบครัวล่ะ หลายคนใช้ they

**T-C1G11 · คุณ**
> They are from London.
> = พวกเขามาจากลอนดอน

**T-C1G12 · คุณแม่** *(ปรบมือ)*
> Yes! And you are from Thailand!
> = ใช่ แล้วคุณมาจากเมืองไทย

**T-C1G13 · ฉาก** *(ตารางในสมุดเพลงมีสีครบทั้งคอลัมน์ am · is · are)*

**T-C1G14 · ตุ๊กแก**
> I am, you are, he she it is, we they are ครบแถวแล้ว ร้องเป็นเพลงยิ่งจำง่าย

**ตัวเลือกคำตอบ (G09):** ✓ *She is from London.* · ✗ *He is from London.* (คุณแม่ทำตาโต *"He?"*
ลูกสาวหัวเราะจนแซนด์วิชหล่น ตุ๊กแก: *"ผู้หญิง she นะ"*)

**6. อาจได้ยินตอบกลับ:** *Where are you from?* · *They're from London.*

**9. สรุปจากตุ๊กแก**
> มาจาก from ผู้ชาย he ผู้หญิง she พวกเรา we พวกเขา they
> he she มากับ is ส่วน we they มากับ are

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 7: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> You're from there and I'm from here
> = เธอมาจากที่นั่น ฉันมาจากที่นี่

### T-C1.8 · นี่คืออะไร · What is this?

**1. ที่ไหน เมื่อไร:** ถนนตลาด ร้านเบเกอรี่ของคุณนายครัมบ์ · 8 นาที · หลังบทที่ 1.7
**2. เป้าหมาย:** ถามว่านี่คืออะไร ใช้ a กับ an ให้ถูก แล้วชวนไปต่อด้วย Let's go!
**3. คำใหม่:**

| English | ความหมาย | Table piece |
|---|---|---|
| What is this? | นี่คืออะไร | — |
| It's a… / It's an… | มันคือ… (ของหนึ่งชิ้น) | — |
| Come in! | เข้ามาเลย | Verb book: **come** |
| Let's go! | ไปกันเถอะ | Verb book: **let, go** |

**4. ฉาก:** ถนนตลาดฝั่งอังกฤษ ร้านเบเกอรี่ป้ายสีครีม กลิ่นขนมอบลอยออกมา คุณนายครัมบ์ผ้ากันเปื้อนเต็มแป้งยืนอยู่หน้าร้าน

**5. บทพูด**

**T-C1H01 · คุณนายครัมบ์** *(เปิดประตูกว้าง)*
> Come in! Come in!
> = เข้ามาเลย ๆ

**T-C1H02 · ตุ๊กแก**
> come แปลว่ามา Come in! ก็คือเข้ามาสิ ในร้านมีแต่ของไม่รู้ชื่อ ถามประโยคเดียวก็พอ

**T-C1H03 · คุณ** *(ชี้ขนมก้อนกลม ๆ ในตู้)*
> What is this?
> = นี่คืออะไร

**T-C1H04 · คุณนายครัมบ์**
> It's a scone.
> = สโคนจ้ะ (ขนมปังแบบอังกฤษ)

**T-C1H05 · ตุ๊กแก**
> ภาษาไทยไม่ต้องมี a แต่ภาษาอังกฤษต้องมี ของชิ้นเดียวต้องมี a นำหน้า

**T-C1H06 · คุณนายครัมบ์**
> Do you want one?
> = เอาสักชิ้นไหม

**T-C1H07 · คุณ**
> Yes, please!
> = เอาครับ/ค่ะ ขอชิ้นนึง

**T-C1H08 · ฉาก** *(คุณชี้ผลไม้สีส้มลูกกลมในตะกร้าข้างเคาน์เตอร์)*

**T-C1H09 · คุณ**
> What is this?
> = นี่คืออะไร

**T-C1H10 · คุณนายครัมบ์**
> It's an orange.
> = ส้มจ้ะ

**T-C1H11 · ตุ๊กแก**
> orange ขึ้นต้นด้วยเสียงสระ เลยใช้ an แทน a พูดง่ายกว่า a orange เยอะ

**T-C1H12 · ตุ๊กแก** *(การ์ดสระ a · e · i · o · u)*
> สระภาษาอังกฤษมีห้าตัว a e i o u คำไหนขึ้นต้นด้วยสระพวกนี้ ใช้ an เช่น an apple, an egg, an ice cream, an orange, an umbrella

**T-C1H13 · ตุ๊กแก** *(ปัดเศษขนมออกจากปาก)*
> อิ่มแล้ว ไปต่อกัน ชวนแบบฝรั่งเขาพูดว่า Let's go!

**T-C1H14 · คุณ**
> Let's go!
> = ไปกันเถอะ

**T-C1H15 · ตุ๊กแก**
> go แปลว่าไป Let's ก็คือ …กันเถอะ come go let อีกสามคำเข้าสมุดคำกริยาแล้ว

**ตัวเลือกคำตอบ (H09 → H10):** ✓ *It's an orange.* · ✗ *It's a orange.* (คุณนายครัมบ์ยิ้ม แล้วพูดซ้ำช้า ๆ
*"an orange, dear"*) · ✗ *It's orange.* (ก็สีส้มจริง แต่ถามว่าคืออะไรนะ)

**6. อาจได้ยินตอบกลับ:** *It's a scone* · *Do you want one?* · *Lovely!*

**9. สรุปจากตุ๊กแก**
> ถามว่านี่อะไร What is this? ตอบ It's a… ถ้าขึ้นต้นด้วยสระ a e i o u ใช้ It's an…
> เข้ามา Come in! ไปกัน Let's go!

**♪ บรรทัดในเพลง** *(ท่อนแรกของทอม บรรทัดที่ 8: บรรทัดของบทนี้ในเพลงประจำเมือง ร้องในแบบ "เรียนจากเพลง")*
> What is this? It's a flower
> = นี่คืออะไร ดอกไม้ไง

### T-C1.R · ห้องของคุณ · Your room

**พักก่อนเพลงคู่ ราว 2 นาที**

**T-C1R01 · ฉาก** *(ห้องของคุณ สมุดเพลงเปิดอยู่บนเตียง หน้าแรก ๆ เต็มไปด้วยคำที่เมื่อเช้ายังเป็นเสียงเพลง)*

**T-C1R02 · ตุ๊กแก**
> ดูสิ ทุกคำในนี้พูดได้หมดแล้ว เมื่อเช้ายังเป็นเสียงเพลงอยู่เลย

**T-C1R03 · ตุ๊กแก**
> ลิลลี่นัดไว้ที่ต้นไม้ใหญ่ พร้อมเมื่อไหร่ ก็ไปกัน

### T-C1.★ · เพลงคู่เพลงแรก · The First Duet

**1. ที่ไหน เมื่อไร:** ต้นไม้ร้องเพลง ตามเวลาจริงที่เมืองไทย · 5 นาที · หลังพักที่ห้อง
**2. เป้าหมาย:** คุยกับลิลลี่ด้วยทุกอย่างในตอนที่ 1 ช่วยภาษาไทยของเธอ แล้วฟังเพลงที่เริ่มเปิดออก
**ถ้ามีผู้เล่นจริงออนไลน์:** ผู้เล่นจริงจากฝั่งอังกฤษมาแทน ลิลลี่นั่งเชียร์อยู่ที่ม้านั่ง (B-308)
**3. คำใหม่:** ทุกอย่างในตอนที่ 1 บวกอีกหนึ่งประโยค

| English | ความหมาย | Table piece |
|---|---|---|
| I don't know. | ไม่รู้ | Verb book: **know** · the whole **be** column and verb pages 1–2 colour in |

**4. ฉาก:** ลิลลี่นั่งบนรากต้นไม้ร้องเพลง มือถือสมุดจดคำไทยที่เขียนผิดแล้วขีดฆ่าเต็มหน้า

**5. บทพูด**

**T-C1S01 · ลิลลี่** *(ลุกขึ้นทันทีที่เห็นคุณ)*
> สวัสดี… ค่ะ! คุณ… มา!

**T-C1S02 · คุณ**
> Hello, Lily! How are you?
> = หวัดดีลิลลี่ สบายดีไหม

**T-C1S03 · ลิลลี่**
> I'm fine, thanks! ฉัน… ฝึก… ไทย… ทั้งวัน ยาก… มาก!

**T-C1S04 · ตุ๊กแก**
> ทีนี้ผลัดกันเป็นครู เขาสอนเรา เราสอนเขา นี่แหละเพลงคู่

**T-C1S05 · ลิลลี่**
> What's your name?
> = คุณชื่ออะไร

**T-C1S06 · คุณ**
> My name is [your name].
> = ฉันชื่อ [ชื่อคุณ]

**T-C1S07 · ลิลลี่** *(พูดไทยช้า ๆ ช่วยเธอหน่อย)*
> ฉัน… ชื่อ… ลิลลี่ ถูก… ไหม

**T-C1S08 · คุณ** *(ช่วยเธอ "ถูกแล้ว!" · หัวเราะแล้วตอบ "Yes!")*
> ถูกเป๊ะ! ฉันชื่อลิลลี่ พูดชัดมากเลย

**T-C1S09 · ลิลลี่** *(จดลงสมุดอย่างภูมิใจ)*
> Where are you from?
> = มาจากไหน

**T-C1S10 · คุณ**
> I'm from Thailand.
> = มาจากเมืองไทย

**T-C1S11 · ฉาก** *(ลิลลี่ชี้นกบนต้นไม้ แล้วถามเป็นภาษาไทยว่านกอะไร คุณเองก็ไม่รู้ว่าภาษาอังกฤษเรียกว่าอะไร)*

**T-C1S12 · ตุ๊กแก**
> ไม่รู้ก็บอกว่าไม่รู้ ภาษาอังกฤษพูดง่าย ๆ แบบนี้

**T-C1S13 · คุณ**
> I don't know!
> = ไม่รู้เหมือนกัน

**T-C1S14 · ลิลลี่** *(หัวเราะ)*
> ไม่… รู้! ฉัน… ก็… ไม่รู้!

**T-C1S15 · ฉาก** *(แค่นั้นก็พอแล้ว ริบบิ้นบนต้นไม้เริ่มเรืองแสง สีแดง ทอง เขียว ไหลท่วมลานสีเทา ขิมกับกีตาร์เริ่มบรรเลง)*

**T-C1S16 · ฉาก** *(เพลงจากรถไฟดังขึ้นอีกครั้ง ท่อนแรกของทอมฟังออกเกือบทุกคำ เพราะทุกบทเรียนให้มาบทละบรรทัด ส่วนท่อนร้องรับ โน้ตบางตัวกลายเป็นคำ: I… you… not… two… one…)*

**T-C1S17 · ตุ๊กแก**
> ทุกบทเรียนให้มาบรรทัดหนึ่ง ทีนี้ท่อนร้องรับก็มี I, you, not, two, one แล้ว เหลืออีกไม่กี่พันคำเอง

**T-C1S18 · ตุ๊กแก**
> แค่ฟังกันรู้เรื่อง ก็เป็นเพลงคู่แล้ว

**T-C1S19 · ลิลลี่** *(ไหว้แบบเก้ ๆ กัง ๆ)*
> See you soon!
> = แล้วเจอกันนะ

**T-C1S20 · ฉาก** *(สมุดเพลง: คอลัมน์ be ทั้งแถว กับสมุดคำกริยาหน้า 1–2 มีสีครบ)*

**T-C1S21 · ฉาก** *(สีไหลไปทั่วลาน เงาสีเทาที่เดินสวนมาทั้งวันค่อย ๆ ชัดขึ้นเป็นคน นักเดินทางคนอื่น ๆ นั่งเล่นบนม้านั่ง ซื้อขนม หัวเราะกันใต้ต้นไม้ร้องเพลง)*

**T-C1S22 · คุณ** *(คิดในใจ)*
> เอ๊ะ… คนพวกนี้อยู่ตรงนี้มาตลอดเลยเหรอ

**T-C1S23 · ตุ๊กแก**
> ที่ไหนเสียงเพี้ยน คนก็เดินสวนกันเหมือนผี มองไม่เห็นกัน พอเสียงกลับมา ก็เห็นกันแล้ว

**T-C1S24 · ตุ๊กแก**
> นักเดินทางเหมือนเราแหละ บางคนเรียนไทย บางคนเรียนอังกฤษ ที่นี่ใคร ๆ ก็ช่วยกัน

**T-C1S25 · คุณ** *(ที่นี่ทำอะไรได้บ้าง · แล้วต่อไปล่ะ · เดินเล่นเลยดีกว่า ถามข้อเดียวหรือทั้งสองข้อก็ได้ "เดินเล่นเลยดีกว่า" คือจบคุย)*
> ที่นี่ทำอะไรได้บ้าง

**T-C1S26 · ตุ๊กแก** *(ถ้าถามว่าทำอะไรได้บ้าง)*
> ที่ไหนมีสี ไปได้หมด ลาน ถนนตลาด บ้านจดหมาย ห้องของคุณ ไม่ต้องมีบทเรียนก็ไปได้

**T-C1S27 · ตุ๊กแก**
> นั่งคุยใต้ต้นไม้ก็ได้ ช่วยคนที่เปิดสัญญาณ 🙋 ก็ได้ หรือตามโคม 🔁 ไปทำธุระเล็ก ๆ ได้เหรียญด้วย

**T-C1S28 · ตุ๊กแก** *(นักเดินทางคนหนึ่งเดินคุยผ่านไป ป้ายเล็ก ๆ ขึ้นมาครั้งเดียว: 🔊 ตอนนี้ได้ยินเสียงคนที่อยู่ใกล้ ๆ แล้ว เขาก็ได้ยินเราเหมือนกัน · [เปิดไว้แบบนี้] · [ปิดเสียงทุกคน] · เปลี่ยนได้ตลอดนะ ที่ ตั้งค่า → เสียง)*
> ได้ยินกันแล้วนะ เปิดไมค์ไว้ คนแถวนี้ก็ได้ยินเรา เราก็ได้ยินเขา ไม่อยากได้ยินใคร ก็ไปปิดเสียงในตั้งค่าได้ตลอด

**T-C1S29 · ฉาก** *(แผนที่เปิดขึ้นเอง ที่ที่มีสีส่องแสง ที่ที่ยังเป็นสีเทามีป้ายเล็ก ๆ ว่า "ตอนที่ 2" แตะตรงไหนก็ได้เพื่อปิด)*

**T-C1S30 · ตุ๊กแก** *(ถ้าถามว่าต่อไปล่ะ)*
> นี่แค่ลานเดียวนะ พ้นสถานีไปยังมีตลาดน้ำ ทะเล ภูเขา… ทั้งประเทศเลย

**T-C1S31 · ฉาก** *(ที่สถานี ป้ายรถไฟออกสว่างขึ้น มีบรรทัดใหม่: ตอนที่ 2 · ตลาดน้ำ)*

**T-C1S32 · ตุ๊กแก**
> รถไฟกลางคืนยังวิ่งต่อจากที่นี่ อยากเห็นสนุกแลนด์มากกว่านี้เมื่อไหร่ ป้ายรอคุณอยู่

**T-C1S33 · ตุ๊กแก** *(เวลาไทย 05:00–11:59 เช้า)*
> นี่เพิ่งเช้าเอง วันยังอีกยาว จะเดินเล่น ทักใครสักคน หรือไปที่ป้ายเลยก็ได้

**T-C1S34 · ตุ๊กแก** *(เวลาไทย 12:00–16:59 บ่าย)*
> บ่ายนี้ร้อนนะ หาอะไรเย็น ๆ กินก่อนก็ดี เมืองนี้เป็นของคุณแล้ว

**T-C1S35 · ตุ๊กแก** *(เวลาไทย 17:00–20:59 เย็น)*
> โคมเริ่มติดแล้ว เย็นแบบนี้ เดินเล่นรู้จักนักเดินทางคนอื่น ๆ บ้างก็ดีนะ

**T-C1S36 · ตุ๊กแก** *(เวลาไทย 21:00–04:59 ดึก)*
> ดึกแล้วนะ ไปนอนก่อนเถอะ ตื่นมา เมืองกับป้ายก็ยังรออยู่ตรงนี้

**6. อาจได้ยินตอบกลับ:** คำตอบจริงจากเพื่อนที่เล่นด้วย

**9. สรุปจากตุ๊กแก**
> วันนี้ทั้งทักทาย ขอบคุณ ขอโทษ บอกชื่อ บอกว่ามาจากไหน ถามว่านี่อะไร ได้หมดแล้ว
> แถมยังช่วยภาษาไทยให้เพื่อนอีก วันแรกแค่นี้เก่งมากแล้ว แล้วนี่เพิ่งลานเดียวเองนะ

**การ์ดจบตอนที่ 1:** ✅ จบตอนที่ 1 · เหรียญ · ✨ (สามอย่าง) ลานกลางเมืองมีสี · เห็นนักเดินทางคนอื่น ·
ป้ายรถไฟออก · ➡️ สองปุ่ม: **เดินเล่นในเมือง** · **ไปสถานี (ตอนที่ 2)**
