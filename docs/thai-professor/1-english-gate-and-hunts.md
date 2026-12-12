# Thai review 1 · English Gate (E-0.1 to E-Boss3) and the treasure hunts

> **Applied 2026-12-11:** every *must fix* and *should fix* row below is now in the game and in `docs/two-gates-scripts.md`. The *optional* rows are left for the owner to choose.

I checked all **193 English Gate rows** in `docs/thai-review.md` (lines 11–308: 126 model lines and 67 wrong-on-purpose lines). I also checked the Thai in `client/src/huntdata.ts`: **52 Thai `tell` phrases** (17 stops × 3, plus the dig word ขุด) and **155 `th:` strings** (halves, reacts, places, pieces, titles, intros and finales). Overall this is good, living Thai. The shop and family Thai (เอาอะไรดีจ๊ะ, แถมให้จ้ะ, รับถุงไหมคะ, มาๆ ลูก) sounds like real people. Classifiers (จาน ห่อ ขวด ลูก หวี คน ตัว ตน), ครับ/ค่ะ vs ครับ/คะ in questions, and นะคะ / สิคะ / ล่ะคะ after a particle are all handled correctly. The tone minimal pairs in the wrong answers (เผ็ด/เป็ด, ข้าว/เข่า, ซ้าย/สาย, วัด/หวัด, สวย/ซวย, ถ้า/ทา/ท้า, เช้า/ช้าง/เช่า) are excellent teaching. ภาษาไทยในเกมนี้เป็นธรรมชาติและถูกต้องเป็นส่วนใหญ่ ที่ต้องแก้จริงมีไม่กี่จุด ส่วนใหญ่เป็นเรื่องคำอ่านอักษรโรมันที่ยังไม่คงเส้นคงวา

The table is short. Most of it is karaoke that drifts from the house system (`docs/release-plan.md`: `bp dt` for ป ต, vowels `ae aa ii uu ue oo er`). The other rows are a handful of wrong-answer choices and hunt sentences that sound translated.

General notes, no change needed:
- เท่าไหร่ and ยังไง are not Royal Institute spellings (เท่าไร, อย่างไร), but they are what people say and what signs show. They are right for spoken dialogue, and the house rule already allows เท่าไหร่.
- ข้างๆ, ดีๆ, มาๆ: the Royal Institute writes a space before ๆ (ข้าง ๆ). The house style without the space is fine for a game, as long as it's consistent.
- The karaoke mixes `oe` (choen, phôem, thòe, loei) with `er` (dern, bpèrt), and `o` (gòn, jòt) with `or` (khǒr, phôr, hòr, dtorn) for the same Thai vowels. I list only the forms that use a third system (aw, ɔ, ee, uua, a bare t). Picking one spelling for เ-อ and one for -อ across the whole game is a worthwhile later pass.
- E-V06 ✗ ตอนแรด: แรด is the real word for rhino, so the joke works. Be aware that แรด is also common, mildly rude slang for a flirtatious woman. In a ghost-story scene with a rhino reaction it reads as the animal, so I would keep it.
- ซวย (E-Y15 ✗) is informal but not vulgar. Said about Grandma, it's the right kind of shocking.
- The hunt's ท่าเรือเหาะ matches the place name in `content.ts`. The two mission steps in `gatesdata.ts` say ท่าเรือฟ้า (outside my rows; worth aligning).

| Line | Current Thai (or karaoke) | Corrected | Severity | Why |
|---|---|---|---|---|
| E-M03 ✗ (2nd) | ผม/ฉัน [ชื่อ] ครับ/ค่ะ | ผม/ฉันเชื่อ [ชื่อ] ครับ/ค่ะ · *phǒm/chǎn chûea [your name] khráp/khâ* | **must fix** | "ผมมะม่วงครับ" / "ฉันมะลิค่ะ" is correct, everyday Thai (on the phone, at a door), so it isn't a mistake. เชื่อ chûea "believe" is a real vowel slip (ue vs uea) and keeps the joke: "You BELIEVE [name]?". The mirror's reaction needs updating. |
| E-N13 ✓ and both ✗ | tàe gôr … | dtàe gôr … | **must fix** | แต่ starts with ต, which the house system writes `dt`. A bare `t` makes learners breathe it out like ท. |
| E-R12 | … tàe à-ròi. | … dtàe à-ròi. | **must fix** | Same: ต = dt. |
| E-R17 ✓ and ✗ | tàe-lá khon … | dtàe-lá khon … | **must fix** | Same: ต = dt. |
| hunt.5 tell[1] | แพะ · phá | pháe | **must fix** | The vowel of แพะ is แ-ะ (ae), not a. "phá" is a different syllable. The tone (high) is right. |
| E-V08 ✓ | แล้วก็ผม/ฉันเห็นแสงไฟ · láew gôr phǒm/chǎn hěn sǎeng fai | แล้วผม/ฉันก็เห็นแสงไฟ · láew phǒm/chǎn gôr hěn sǎeng fai | **should fix** | In a narrative "แล้ว…ก็…" sentence, ก็ goes after the subject. "แล้วก็ผม…" is a spoken filler, not the pattern a B1 storyteller should learn. (E-V13 ในที่สุดผม/ฉันก็พูดต่อ already uses the right order.) |
| E-V08 ✗ | แล้วก็ผม/ฉันเป็นแสงไฟ | แล้วผม/ฉันก็เป็นแสงไฟ · láew phǒm/chǎn gôr bpen sǎeng fai | **should fix** | Keep the wrong answer parallel to the corrected right one, so the only difference is เห็น / เป็น. |
| E-U09 ✗ | มังคุดเท่าไหร่ครับ/คะ | มังคุดกี่กิโลครับ/คะ · *mang-khút gìi gì-loh khráp/khá?* | **should fix** | "มังคุดเท่าไหร่" is a perfectly natural question at a fruit boat, and a vendor would simply answer per kilo. "กี่กิโล" (how many kilos?) is a real slip for "กิโลละ" (per kilo), and Lamai's "the whole boat?" joke still fits. |
| E-F13 ✗ | นี่หมาครับ/ค่ะ | นี่แมวครับ/ค่ะ · *nîi maew khráp/khâ* | **should fix** | Calling your mother หมา is a real insult in Thai, and Thai players will wince even with the "dog in the photo" rescue. แมว (maew) is a closer sound slip for แม่ (mâe), which makes it better teaching, and it's harmless. Change Yai Bua's line to "the cat in the photo". |
| E-R03 | hǎawm | hǒrm | **should fix** | `aaw` reads as "how-m" to English speakers. The house writes -อ- as `or` (khǒr, phôr, dtorn). |
| E-O15 ✓ and ✗ | khǎwng … rɔ̀ɔk | khǒrng … ròrk | **should fix** | `aw` and the IPA letter ɔ are outside the house system (and ɔ may not render in the game font). หรอก: ห + ร, long dead syllable, low tone: ròrk. |
| E-I10 | glûay | glûai | **should fix** | E-U07 writes กล้วย as glûai. Use one spelling. |
| E-V10, E-X06 | yùu dee-dee | yùu dii-dii | **should fix** | ดี is `dii` everywhere else (sà-wàt-dii, yin-dii). |
| hunt.0 tell[1] | พ่อ · phâw | phôr | **should fix** | E-F15 teaches พ่อ as phôr. `aw` with â is a different system and reads as "pow". |
| hunt.1 tell[0] | ดอกไม้ · dàwk-máai | dòrk-máai | **should fix** | House `or` for -อ-, as in khǒr and hòr. |
| hunt.12 tell[2] | วัว · wuua | wua | **should fix** | วัว has the ua vowel, as in glua, sǔai and bua. `uua` isn't a house vowel and invites "wu-u-a". |
| hunt.13 tell[2] | กล้วย · glûay | glûai | **should fix** | Same as E-I10. |
| hunt.15 tell[0], [1], [2] | yùu dee-dee · mǔu dee-dee · duu dee-dee | yùu dii-dii · mǔu dii-dii · duu dii-dii | **should fix** | ดี = dii. |
| hunt.13 half.en.th | พญานาคากลัวผีเสื้อกลางคืน เลยวิ่งหนีทั้งที่ถือแว่นอยู่… | พญานาคากลัวผีเสื้อกลางคืน เลยถือแว่นวิ่งหนีไป… | **should fix** | ทั้งที่ means "even though / in spite of", which suggests holding glasses should have stopped him running. The English only means "holding his glasses as he ran". |
| hunt.13 tell.th[1] react.th | scared คือคนที่รู้สึกกลัว ส่วนผีเสื้อต่างหากที่ scary | scared แปลว่ากลัว แบบพญานาคา ส่วนผีเสื้อต่างหากที่ scary | **should fix** | As written it says "scared is the person who feels afraid", which defines the word as a person. This line is teaching a meaning, so it must be exact. |
| hunt.8 before.th | ขอให้ข้าวต้มขยับดีๆ ก่อน แล้วพูดคำว่าขุด: | ขอข้าวต้มดีๆ ให้ขยับก่อน แล้วพูดคำว่าขุด: | **should fix** | ดีๆ attaches to the nearest verb, so the current line reads "ask Khao Tom to move properly". The English means "ask nicely": ขอ…ดีๆ. |
| hunt.12 place.th | ข้างม้านั่งฝั่งตรงข้ามลำธารจากวัด | ข้างม้านั่งริมลำธาร ฝั่งตรงข้ามวัด | **should fix** | "ตรงข้าม X จาก Y" is English word order ("across the stream from the temple"). Thai names the bench's side of the stream and what it faces. |
| Level 1 finale.th | ครบห้าอย่างแล้ว! ทำงานเลี้ยงรวมญาติได้แล้ว พาบัดดี้มาศึกมื้อเที่ยงด้วยนะ | ครบห้าอย่างแล้ว! ทำอาหารงานเลี้ยงรวมญาติได้แล้ว พาบัดดี้มาลุยศึกมื้อเที่ยงด้วยนะ | **should fix** | "ทำงานเลี้ยง…" first reads as ทำงาน (to work). The feast is cooked: ทำอาหาร. "มาศึก…" lacks a verb: มาลุยศึก or มาร่วมศึก. |
| Level 2 finale.th | ได้กล้องแบร์รี่คืนแล้ว! พาบัดดี้มาพาเขาไปขึ้นเรือในชั่วโมงเร่งด่วนกัน | ได้กล้องแบร์รี่คืนแล้ว! ชวนบัดดี้มาช่วยกันพาเขาไปขึ้นเรือในชั่วโมงเร่งด่วนกัน | **should fix** | พา…มาพา… back to back is clumsy. ชวน…มาช่วยกันพา… says the same thing smoothly. |
| E-B06 | ผม/ฉันชื่อ [ชื่อ] ครับ/ค่ะ ผม/ฉันมาจาก [ประเทศ] | ผม/ฉันชื่อ [ชื่อ] ครับ/ค่ะ ผม/ฉันมาจาก [ประเทศ] ครับ/ค่ะ · *… maa jàak [country] khráp/khâ* | optional | The very next mission punishes a missing ครับ/ค่ะ (E-B04 ✗), so the model answer should end with one too. |
| E-I13 ✓ and ✗ | ถ้าเป็นผม/ฉัน จะไปพรุ่งนี้เช้าเลย | ถ้าเป็นผม/ฉัน จะไปพรุ่งนี้เช้าเลยครับ/ค่ะ · *… loei khráp/khâ* | optional | Your other lines to Nang Tani (E-I05, E-I09) are polite. Adding ครับ/ค่ะ keeps the register steady. Do the same to the ✗ line. |
| E-X04 | ตอนแรก ผีทุกตนพูดกันสนุก | ตอนแรก ผีทุกตนคุยกันสนุก · *dtorn-râek, phǐi thúk dton khui gan sà-nùk* | optional | For "chatting and having fun", the natural collocation is คุยกันสนุก. พูดกันสนุก is understandable but sounds a little translated. |
| hunt.0 tell[2] | ฝน · fǒn | เปื้อน · bpûean ("stained") | optional | พ่อ and ฝน are real words but not near-misses for เพื่อน. เปื้อน is the aspiration minimal pair (ph/bp), as in เผ็ด/เป็ด. React: "Ploy checks if the scale is dirty." |
| hunt.2 half.th.th | ต้นที่สาม เกล็ดอยู่ใต้รากของมัน | ต้นที่สาม เกล็ดอยู่ใต้รากต้นนั้น | optional | "ของมัน" for a tree is a translation of "its". Thai repeats the noun. |
| hunt.11 tell.th[0] mean | ไป (เมื่อวาน) | ไป (รูปอดีตของ go) | optional | "ไป (เมื่อวาน)" reads as "went (yesterday)". What the Thai player needs to know is that went is the past form of go. |
| hunt.16 half.en.th | ไปถามผีขี้อายแห่งต้นกล้วย… | ไปถามผีสาวขี้อายประจำต้นกล้วย… | optional | แห่ง is bookish. ประจำต้นกล้วย is how Thais talk about a tree's own spirit (นางตานี is a female tree spirit). |
